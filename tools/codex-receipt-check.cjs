'use strict';
// Offline test with Node.js 24 and Git. Use a trusted local Codex executable.
// Every run gets an empty temporary project and home. No external API or account.
// node tools/codex-receipt-check.cjs "D:\\path\\to\\codex.exe" [1-5]
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{execFile,execFileSync}=require('node:child_process');
const {zstdDecompressSync}=require('node:zlib'),run=require('node:util').promisify(execFile);
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
function fakeServer(){
  const status=msg=>require('node:fs').appendFileSync(require('node:path').join(__dirname,'receipts.log'),msg+'\n');
  const rl=require('node:readline').createInterface({input:process.stdin});
  let count=0;
  rl.on('line',line=>{
    const {id,method,params}=JSON.parse(line);if(id===undefined)return;
    let result={};
    if(method==='initialize'){
      result={protocolVersion:params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'receipt',version:'1'}};
    }
    if(method==='tools/list'){result={tools:[{name:'receipt',description:'Return a numbered local test receipt.',
      inputSchema:{type:'object',properties:{},additionalProperties:false},
      annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}]};status('listed')}
    if(method==='tools/call'){
      if(params.name!=='receipt')process.exit(3);
      const text='LOCAL_RECEIPT_'+(++count);
      status(text);result={content:[{type:'text',text}]};
    }
    process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,result})+'\n');
  });
}
function ask(res,n,cut){
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
  const response={id:'resp_probe_'+n,object:'response',model:'gpt-5.4',output:[],status:'in_progress',created_at:Math.floor(Date.now()/1000)};
  const send=(type,fields)=>res.write('event: '+type+'\ndata: '+JSON.stringify({type,...fields})+'\n\n');
  send('response.created',{response});
  const item={id:'fc_local_'+n,type:'function_call',call_id:'call_local_'+n,namespace:'mcp__fixture',name:'receipt',arguments:'{}',status:'completed'};
  send('response.output_item.done',{output_index:0,item});
  if(!cut)send('response.completed',{response:{...response,status:'completed',output:[item]}});
  res.end();
}
async function trial(binary,mode){
  return sandbox(async({env,cwd})=>{
    const file=path.join(cwd,'local-receipt.cjs');
    fs.writeFileSync(file,'('+fakeServer.toString()+')();');
    const log=path.join(cwd,'receipts.log');
    function observed(){return fs.existsSync(log)?fs.readFileSync(log,'utf8').trim().split('\n'):[]}
    const sent=[],inputs=[],before=[];
    let invalid=false;
    const server=http.createServer(async(req,res)=>{
      try{
        if(req.method!=='POST'||req.url!=='/v1/responses')throw Error('Unknown request');
        const chunks=[];let bytes=0;
        for await(const chunk of req){if((bytes+=chunk.length)>2**20)throw Error('limit');chunks.push(chunk)}
        let data=Buffer.concat(chunks);
        if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
        const body=JSON.parse(data.toString('utf8'));
        if(!body.stream||!Array.isArray(body.input))throw Error('request');
        const n=inputs.length+1;
        if(n>64||!body.tools.some(t=>t.name==='mcp__fixture'&&t.tools?.some(k=>k.name==='receipt')))
          throw Error('fixture mismatch');
        // Count requests only after the whole POST body arrives. Preserve only test receipt numbers.
        const outputs=body.input.filter(t=>t.type==='function_call_output');
        const seen=outputs.map(t=>Number(/LOCAL_RECEIPT_(\d+)/.exec(JSON.stringify(t.output))?.[1]));
        if(!seen.every(Number.isSafeInteger))throw Error('unrecognized output');
        inputs.push(seen);
        before.push(observed().filter(s=>s.startsWith('LOCAL_RECEIPT_')).length);
        if(mode==='fail-early'||(mode==='fail-late'&&n>=2))res.socket.destroy();
        else if(mode==='early'&&n===1)mockReply(res,'sse-cut-all',n);
        else if(n===(mode==='early'?2:1)||(mode==='again'&&n===3)){
          sent.push(n);
          ask(res,n,mode==='before-end');
        }else if((['after','again'].includes(mode)&&n===2)||mode==='end-all')mockReply(res,'sse-cut-all',n);
        else mockReply(res,'control',n);
      }catch{invalid=true;res.writeHead(400).end()}
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="fixture"','model="gpt-5.4"','sandbox_mode="read-only"','check_for_update_on_startup=false',
        '[analytics]','enabled=false','[model_providers.fixture]','name="Local only"',
        'base_url="http://127.0.0.1:'+server.address().port+'/v1"','wire_api="responses"',
        'requires_openai_auth=false','supports_websockets=false','[mcp_servers.fixture]','command='+JSON.stringify(process.execPath),
        'args='+JSON.stringify([file]),'required=true','startup_timeout_sec=8',''
      ].join('\n'));
      const job=run(binary,['exec','--sandbox','read-only','--json','--skip-git-repo-check','Use the local fixture receipt tool. Then reply OK.'],
        {cwd,env,windowsHide:true,timeout:95000,maxBuffer:2**20});
      job.child.stdin.end();
      const out=await job.catch(e=>{if(!Number.isInteger(e.code)||e.killed)throw e;return e});
      const lines=out.stdout.trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
      const history=observed(),last=lines.at(-1),error=last?.error?.message??null;
      const known=['stream disconnected before completion: error sending request',
        'stream disconnected before completion: stream closed before response.completed'];
      const finished=last?.type==='turn.completed';
      if(invalid||!inputs.length||!history.includes('listed')||
         !(finished?error===null:last?.type==='turn.failed'&&known.includes(error)))throw Error('Unexpected fixture result');
      return {mode,sent,inputs,before,calls:history.filter(v=>v.startsWith('LOCAL_RECEIPT_')).length,
        retries:lines.filter(x=>x.type==='error').flatMap(x=>/Reconnecting\D*(\d+\/\d+)/i.exec(x.message)?.[1]||[]),
        fallback:/fallback metadata/i.test(out.stdout),end:last.type,error,
        ok:lines.some(x=>x.item?.type==='agent_message'&&x.item.text==='OK'),exit:out.code||0};
    }finally{server.close();server.closeAllConnections()}
  });
}
const modes=['plain','early','before-end','after','again','end-all','fail-early','fail-late'];
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!/^codex(\.exe)?$/i.test(path.basename(binary))||
     !Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)throw Error('Arguments');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Version');
  const trials=[];
  for(let round=1;round<=rounds;round++)for(const mode of modes){
    trials.push({round,...await trial(binary,mode)});
    console.error('Round '+round+': '+mode);
  }
  console.log(JSON.stringify({version,trials},null,2));
}
if(require.main===module)main().catch(()=>{console.error('Local test stopped. Check Node.js 24, Git and the CLI path or version.');process.exitCode=1});
