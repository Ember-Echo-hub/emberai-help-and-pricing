'use strict';

// Offline replay for the Codex reconnect guide. No accounts, API keys or model responses.
// Usage: node tools/codex-retry-check.cjs "D:\path\to\codex.exe" [rounds] [--send-errors]
// --send-errors isolates each failure stage with provider retries disabled. The original replay uses defaults.
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const net=require('node:net'), http=require('node:http'), {once}=require('node:events');
const {spawn,execFileSync}=require('node:child_process');
const {zstdDecompressSync}=require('node:zlib');

const model='gpt-5.4',effort='high',marker='EMBER_CHECK_71';
const cases=['control','http-503-x4','sse-cut-x5','sse-cut-all'];

const sendCases=['close-on-accept','close-after-body','sse-cut-all','control'];
// Only publish known, literal CLI messages. Never dump arbitrary stderr, URLs or credentials.
const allowedErrors=[
  'stream disconnected before completion: error sending request',
  'stream disconnected before completion: stream closed before response.completed'
];

function mockReply(res,scenario,n){
  if(scenario==='close-after-body'){res.socket.destroy();return}
  if(n>8){res.writeHead(400).end();return}
  if(scenario==='http-503-x4'&&n<=4){
    res.writeHead(503,{'Content-Type':'application/json'});
    res.end(JSON.stringify({error:{message:'local test only'}}));
    return;
  }
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
  const response={id:'resp_local_'+n,object:'response',model,output:[],status:'in_progress',created_at:Math.floor(Date.now()/1000)};
  const send=(type,fields)=>res.write('event: '+type+'\ndata: '+JSON.stringify({type,...fields})+'\n\n');
  send('response.created',{response});
  if(scenario==='sse-cut-all'||(scenario==='sse-cut-x5'&&n<=5)){
    // End a valid HTTP response before the terminal SSE event. No partial assistant text.
    res.end();
    return;
  }
  const item={id:'msg_local_'+n,type:'message',status:'completed',role:'assistant',content:[{type:'output_text',text:'OK',annotations:[]}]};
  send('response.output_item.done',{output_index:0,item});
  send('response.completed',{response:{...response,status:'completed',output:[item]}});
  res.end();
}

function isolatedEnv(folder){
  // Pass only runtime essentials, never the caller's service credentials.
  const env={CODEX_HOME:path.join(folder,'home'),HOME:folder,USERPROFILE:folder,TEMP:folder,TMP:folder,
    LOCALAPPDATA:folder,APPDATA:folder,NO_PROXY:'127.0.0.1,localhost',OTEL_SDK_DISABLED:'true',DO_NOT_TRACK:'1'};
  for(const key of ['SystemRoot','WINDIR','COMSPEC','PATH','PATHEXT','SystemDrive','ProgramFiles','ProgramData']){
    if(process.env[key])env[key]=process.env[key];
  }
  return env;
}

async function trial(binary,scenario,sendErrors){
  const parent=fs.realpathSync(os.tmpdir());
  const folder=fs.mkdtempSync(path.join(parent,'ember-retry-'));
  const env=isolatedEnv(folder),cwd=path.join(folder,'fixture');
  const requests=[];
  let invalid=false,accepted=0;
  // In this branch the listener never reads or parses HTTP. No claim about bytes in the OS buffer.
  const beforeRead=scenario==='close-on-accept';
  const server=beforeRead?net.createServer(socket=>socket.destroy()):http.createServer(async(req,res)=>{
    if(req.method!=='POST'||req.url!=='/v1/responses'){res.writeHead(404).end();return}
    try{
      const chunks=[];
      let size=0;
      for await(const chunk of req){
        if((size+=chunk.length)>2**20)throw Error('Request too large');
        chunks.push(chunk);
      }
      let data=Buffer.concat(chunks);
      if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
      const body=JSON.parse(data.toString('utf8'));
      if(!body.stream||!JSON.stringify(body.input).includes(marker))throw Error('Unexpected fixture');
      // Keep only the two observed model settings. No headers, prompts, paths or session IDs.
      requests.push([body.model??null,body.reasoning?.effort??null]);
      mockReply(res,scenario,requests.length);
    }catch{
      invalid=true;
      res.writeHead(400).end();
    }
  });
  server.on('connection',()=>{accepted++});
  try{
    fs.mkdirSync(cwd);
    fs.mkdirSync(env.CODEX_HOME);
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const endpoint='http://127.0.0.1:'+server.address().port+'/v1';
    fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
      'model_provider="lab"','model="'+model+'"','model_reasoning_effort="'+effort+'"',
      'check_for_update_on_startup=false','[analytics]','enabled=false',
      '[model_providers.lab]','name="Local replay"','base_url="'+endpoint+'"',
      'wire_api="responses"','requires_openai_auth=false','supports_websockets=false',
      ...(sendErrors?['request_max_retries=0','stream_max_retries=0']:[]),''
    ].join('\n'));
    const child=spawn(binary,['exec','--sandbox','read-only','--ephemeral','--skip-git-repo-check',
      '--json','Return only OK. '+marker],{cwd,env,stdio:['ignore','pipe','ignore'],timeout:90000,windowsHide:true});
    let stdout='';
    child.stdout.setEncoding('utf8').on('data',str=>stdout+=str);
    const [exitCode,signal]=await once(child,'close');
    if(invalid||!accepted||(!beforeRead&&!requests.length)||signal||exitCode===null)throw Error('No valid replay. Check the CLI version and local provider settings.');
    const events=stdout.trim().split(/\r?\n/).map(line=>JSON.parse(line));
    const reconnecting=events.filter(e=>e.type==='error').flatMap(e=>{
      const m=/Reconnecting\D{0,5}(\d+\/\d+)/i.exec(e.message);
      return m?[m[1]]:[];
    });
    if(sendErrors){
      const last=events.at(-1),error=last?.error?.message??null;
      if(!['turn.completed','turn.failed'].includes(last?.type)||
        (last.type==='turn.failed'?!allowedErrors.includes(error):error!==null))
        throw Error('Unexpected CLI response. Omitted unrecognized output.');
      return {scenario,accepted,parsedPosts:requests.length,terminal:last.type,error,exitCode,
        receivedMockOK:events.some(e=>e.item?.type==='agent_message'&&e.item.text==='OK'),
        fallbackMetadata:/fallback metadata/i.test(stdout)};
    }
    return {scenario,requests,reconnecting,exitCode,
      terminal:events.at(-1).type,
      receivedMockOK:events.some(e=>e.item?.type==='agent_message'&&e.item.text==='OK'),
      fallbackMetadata:/fallback metadata/i.test(stdout)};
  }finally{
    server.close();
    if(!beforeRead)server.closeAllConnections();
    // Only the freshly created scratch folder is eligible for cleanup.
    if(path.dirname(folder)===parent&&/^ember-retry-[a-zA-Z0-9]{6}$/.test(path.basename(folder))&&
       !fs.lstatSync(folder).isSymbolicLink()&&fs.realpathSync(folder)===folder){
      fs.rmSync(folder,{recursive:true,force:true,maxRetries:3});
    }
  }
}
async function main(){
  const binary=process.argv[2],args=process.argv.slice(3);
  const sendErrors=args.at(-1)==='--send-errors';
  if(sendErrors)args.pop();
  const rounds=Number(args[0]||1);
  if(args.length>1||!binary||!path.isAbsolute(binary)||!/^codex(?:\.exe)?$/i.test(path.basename(binary))||
      !Number.isInteger(rounds)||rounds<1||rounds>5)throw Error('Supply the absolute path of your trusted Codex binary, then optionally 1 to 5 rounds and --send-errors.');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Unexpected Codex version');
  const trials=[];
  for(let round=1;round<=rounds;round++){
    for(const scenario of (sendErrors?sendCases:cases))trials.push({round,...await trial(binary,scenario,sendErrors)});
  }
  console.log(JSON.stringify({version,trials},null,2));
}
if(require.main===module)main().catch(err=>{console.error(err.message);process.exitCode=1});
module.exports={mockReply,isolatedEnv,cases,sendCases};
