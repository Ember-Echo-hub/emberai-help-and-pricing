'use strict';

// Windows CLI only. All listeners and provider addresses are loopback.
// No external relay, real task, credential or user configuration is used.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process');
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
const cases=[
  ['direct',{}],
  ['env-only',{env:'A'}],
  ['file-only',{file:'B'}],
  ['env-A-file-B',{env:'A',file:'B'}],
  ['env-B-file-A',{env:'B',file:'A'}],
  ['env-A-file-B-excluded',{env:'A',file:'B',exclude:true}],
  ['provider-offline',{offline:true}],
  ['file-offline',{file:'closed'}]
];

async function trial(binary,flags){
  return sandbox(async({env,cwd})=>{
    const listeners=[],endpoints={},seen=[];
    let invalid=false;
    try{
      for(const name of ['origin','A','B',...((flags.offline||flags.file==='closed')?['closed']:[])]){
        const s=http.createServer(async(req,res)=>{
          const expected=(name==='origin'?'':endpoints.origin)+'/v1/responses';
          if(req.method!=='POST'||req.url!==expected){
            invalid=true;res.writeHead(400).end();return;
          }
          try{
            let n=0;
            for await(const chunk of req)if((n+=chunk.length)>1024*1024)throw Error();
            if(!n)throw Error();
            seen.push(name);
            // Never forward requests. All three fixtures return the same fixed response.
            mockReply(res,'control',1);
          }catch{invalid=true;res.writeHead(400).end()}
        });
        s.listen(0,'127.0.0.1');await once(s,'listening');
        endpoints[name]='http://127.0.0.1:'+s.address().port;
        listeners.push(s);
      }
      const negative=Boolean(endpoints.closed);
      if(negative){
        // Close our own freshly allocated listener. No external addresses are used.
        const stopped=listeners.pop();
        await new Promise(resolve=>stopped.close(resolve));
      }
      // Direct provider controls explicitly exclude the numeric loopback host.
      // The proxy-only and proxy-conflict cases must allow the local proxy to be selected.
      env.NO_PROXY=(flags.exclude||(!flags.file&&!flags.env))?'localhost,127.0.0.1':'localhost';
      if(flags.env)env.HTTP_PROXY=endpoints[flags.env];
      if(flags.file)fs.writeFileSync(path.join(env.CODEX_HOME,'.env'),'HTTP_PROXY='+endpoints[flags.file]+'\n');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="lab"','model="gpt-5.4"','sandbox_mode="read-only"',
        'check_for_update_on_startup=false','[analytics]','enabled=false',
        '[features]','respect_system_proxy=false','system_proxy_fallback=false','[model_providers.lab]',
        'name="Local test"','base_url="'+(flags.offline?endpoints.closed:endpoints.origin)+'/v1"',
        'wire_api="responses"','requires_openai_auth=false','supports_websockets=false',
        'request_max_retries=0','stream_max_retries=0',''
      ].join('\n'));
      const child=spawn(binary,['exec','--sandbox','read-only','--ephemeral','--skip-git-repo-check',
        '--json','Return only OK. ROUTE_CHECK_13'],{cwd,env,windowsHide:true,timeout:30000,stdio:['ignore','pipe','ignore']});
      // For the two offline cases the endpoint of interest is the FIRST error event.
      // Stop only this isolated child once observed. A timeout with no event is a failed test.
      const lines=require('node:readline').createInterface({input:child.stdout,crlfDelay:Infinity});
      let first=null;
      const events=[];
      lines.on('line',line=>{
        if(first)return;
        let e;
        try{e=JSON.parse(line)}catch{invalid=true;return}
        if(negative&&(e.type==='error'||e.type==='turn.failed')){
          first=String(e.message||e.error?.message||'');
          child.kill();
        }else events.push(e);
      });
      const [code,signal]=await once(child,'close');
      if(negative){
        if(invalid||!first||seen.length)throw Error('Missing initial error');
        return {target:null,waiting:/waiting for network/i.test(first),sendError:/error sending request/i.test(first),
          os10061:/\bos error 10061\b/i.test(first),http502:/\b502 Bad Gateway\b/i.test(first)};
      }
      const terminal=events.at(-1)?.type;
      if(invalid||signal||code!==0||seen.length!==1||terminal!=='turn.completed')throw Error('Unexpected fixture');
      // Only return the listener name and completion. Never store URLs, ports or prompts.
      if(!events.some(e=>e.item?.type==='agent_message'&&e.item.text==='OK'))throw Error('No mock receipt');
      return {target:seen[0],completed:true};
    }finally{
      for(const s of listeners){s.close();s.closeAllConnections()}
    }
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)
    throw Error('Supply a trusted absolute CLI path and 1 to 5 rounds');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Unexpected version');
  const trials=[];
  for(let round=1;round<=rounds;round++){
    for(const [mode,flags]of cases)trials.push({round,mode,...await trial(binary,flags)});
  }
  console.log(JSON.stringify({version,trials},null,2));
}
module.exports={cases};
if(require.main===module)main().catch(()=>{
  console.error('Local route test failed. Check Git, Node.js 24 and the CLI version. No user output was saved.');
  process.exitCode=1;
});
