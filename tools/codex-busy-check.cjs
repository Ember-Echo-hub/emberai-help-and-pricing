'use strict';
// Local HTTP/SSE fixtures for two different causes of numbered retries.
// Node.js 24 and Git. Use your own trusted binary. No account or model is required.
// node tools/codex-busy-check.cjs "D:\path\to\codex.exe" 3
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process');
const {zstdDecompressSync}=require('node:zlib');
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
const marker='BUSY_CHECK_213',model='gpt-5.4',effort='high';
// The server repeats the final entry if the client asks again.
const plans={
  control:['ok'],
  bare:['busy'],
  recover:['wait','ok'],
  stop:['wait','busy'],
  fifth:['wait','wait','wait','wait','wait','ok'],
  full:['wait'],
  cut:['cut'],
  alternate:['wait','cut','wait','cut','wait','cut']
};
const errors=[
  'Selected model is at capacity. Please try a different model.',
  'stream disconnected before completion: stream closed before response.completed'
];
function overload(res,n,wait){
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
  const response={id:'resp_local_'+n,object:'response',model,output:[],status:'in_progress',created_at:Math.floor(Date.now()/1000)};
  // A one-second hint inside the SSE error, not an HTTP response header.
  const error={code:'server_is_overloaded',...(wait?{headers:{'Retry-After':'1'}}:{})};
  for(const data of [{type:'response.created',response},{type:'response.failed',response:{...response,status:'failed',error}}]){
    res.write('event: '+data.type+'\ndata: '+JSON.stringify(data)+'\n\n');
  }
  res.end();
}
function metrics(lines,exit,posts){
  const last=lines.at(-1),end=last?.type,error=last?.error?.message??null;
  if(!(end==='turn.completed'&&exit===0&&error===null||end==='turn.failed'&&exit!==0&&errors.includes(error)))
    throw Error('Unrecognized outcome');
  const retries=lines.filter(e=>e.type==='error').flatMap(e=>/Reconnecting\D{0,5}(\d+\/\d+)/i.exec(e.message)?.[1]||[]);
  const ok=lines.some(e=>e.item?.type==='agent_message'&&e.item.text==='OK');
  return {posts,retries,end,error,ok,exit};
}
async function trial(binary,mode){
  return sandbox(async({env,cwd})=>{
    const plan=plans[mode],posts=[];
    let invalid=false;
    const server=http.createServer(async(req,res)=>{
      try{
        if(req.method!=='POST'||req.url!=='/v1/responses')throw Error('Unexpected request');
        const chunks=[];let size=0;
        for await(const chunk of req){
          if((size+=chunk.length)>2**20)throw Error('Oversized request');
          chunks.push(chunk);
        }
        let bytes=Buffer.concat(chunks);
        if(req.headers['content-encoding']==='zstd')bytes=zstdDecompressSync(bytes,{maxOutputLength:2**20});
        const b=JSON.parse(bytes.toString('utf8'));
        if(!b.stream||b.model!==model||b.reasoning?.effort!==effort||!Array.isArray(b.input)||
           !JSON.stringify(b.input).includes(marker)||posts.length>=10)throw Error('Unexpected fixture');
        // Only keep the synthetic action after a complete request passes the checks.
        const action=plan[posts.length]??plan.at(-1);
        posts.push(action);
        if(action==='wait'||action==='busy')overload(res,posts.length,action==='wait');
        else mockReply(res,action==='cut'?'sse-cut-all':'control',posts.length);
      }catch{invalid=true;res.writeHead(400).end()}
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="fixture"','model="'+model+'"','model_reasoning_effort="'+effort+'"',
        'check_for_update_on_startup=false','[analytics]','enabled=false',
        '[model_providers.fixture]','name="Local only"','wire_api="responses"',
        'base_url="http://127.0.0.1:'+server.address().port+'/v1"',
        'requires_openai_auth=false','supports_websockets=false',''
      ].join('\n'));
      const proc=spawn(binary,['exec','--json','--ephemeral','--skip-git-repo-check','--sandbox','read-only',
        'Reply only OK. '+marker],{cwd,env,stdio:['ignore','pipe','ignore'],windowsHide:true,timeout:90000});
      let text='';
      proc.stdout.setEncoding('utf8').on('data',s=>{text+=s});
      const [exit,signal]=await once(proc,'close');
      if(invalid||!posts.length||signal||!Number.isInteger(exit))throw Error('Incomplete trial');
      return metrics(text.trim().split(/\r?\n/).map(JSON.parse),exit,posts);
    }finally{server.close();server.closeAllConnections()}
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!/^codex(\.exe)?$/i.test(path.basename(binary))||
     !Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)throw Error('Arguments');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Version');
  const trials=[];
  for(let round=1;round<=rounds;round++)for(const mode of Object.keys(plans)){
    trials.push({round,mode,...await trial(binary,mode)});
    console.error('Round '+round+': '+mode);
  }
  console.log(JSON.stringify({version,trials},null,2));
}
if(require.main===module)main().catch(()=>{console.error('Unexpected local result. Check Node.js, Git and the Codex version. No CLI output retained.');process.exitCode=1});
module.exports={plans,metrics,overload};
