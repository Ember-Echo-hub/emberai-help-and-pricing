'use strict';

// Windows only. Two loopback fixtures, one dummy key and a temporary CODEX_HOME.
// A 426 on the WebSocket handshake permits a scripted HTTP reply. Never proxy requests.
// Stop only this isolated child on its first JSON error. A timeout is not an observation.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process');
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
// The last three conditions change only the lab retry options with lab offline.
const cases=[
  ['openai','both'],['lab','both'],['openai','lab'],['lab','openai'],
  ['openai','openai'],['lab','lab'],
  ['lab','openai','request'],['lab','openai','stream'],['lab','openai','both']
];

async function trial(binary,provider,online,zero='none'){
  return sandbox(async({env,cwd})=>{
    const live=[],urls={},seen=[],upgrades=[];
    const failed=online!=='both'&&online!==provider;
    let invalid=false;
    try{
      for(const name of ['openai','lab']){
        const s=http.createServer(async(req,res)=>{
          if(req.method==='GET'&&req.url==='/check'){res.end('OK');return}
          if(req.method!=='POST'||req.url!=='/v1/responses'){
            invalid=true;
            res.writeHead(404).end();return;
          }
          try{
            let n=0;
            for await(const chunk of req)if((n+=chunk.length)>1024*1024)throw Error();
            if(!n)throw Error();
            seen.push(name);
            mockReply(res,'control',1);
          }catch{invalid=true;res.writeHead(400).end()}
        });
        s.on('upgrade',(req,socket)=>{
          if(req.method!=='GET'||req.url!=='/v1/responses'||req.headers.upgrade?.toLowerCase()!=='websocket')invalid=true;
          upgrades.push(name);
          socket.end('HTTP/1.1 426 Upgrade Required\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
        });
        s.listen(0,'127.0.0.1');await once(s,'listening');
        urls[name]='http://127.0.0.1:'+s.address().port;
        live.push(s);
      }
      if(online!=='both'){
        const [off]=live.splice(online==='lab'?0:1,1);
        await new Promise(resolve=>off.close(resolve));
      }
      // Only a local readiness control. No browser request or live ChatGPT session.
      const check=online==='both'?(provider==='lab'?'openai':'lab'):online;
      const probe=await fetch(urls[check]+'/check',{redirect:'error',signal:AbortSignal.timeout(3000)});
      if(probe.status!==200||await probe.text()!=='OK')throw Error('Control offline');
      env.CODEX_API_KEY='local-fixture-only';
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="'+provider+'"','model="gpt-5.4"','sandbox_mode="read-only"',
        'openai_base_url="'+urls.openai+'/v1"','cli_auth_credentials_store="file"',
        'check_for_update_on_startup=false','[analytics]','enabled=false',
        '[features]','respect_system_proxy=false','system_proxy_fallback=false','[model_providers.lab]',
        'name="Local test"','base_url="'+urls.lab+'/v1"',
        'wire_api="responses"','requires_openai_auth=false','supports_websockets=true',
        ...(['request','both'].includes(zero)?['request_max_retries=0']:[]),
        ...(['stream','both'].includes(zero)?['stream_max_retries=0']:[]),''
      ].join('\n'));
      const child=spawn(binary,['exec','--sandbox','read-only','--ephemeral','--skip-git-repo-check',
        '--json','Return only OK. PROVIDER_CHECK_04'],{cwd,env,windowsHide:true,timeout:30000,stdio:['ignore','pipe','ignore']});
      const lines=require('node:readline').createInterface({input:child.stdout,crlfDelay:Infinity});
      let first=null,receipt=false,terminal=null;
      lines.on('line',line=>{
        if(first)return;
        let e;
        try{e=JSON.parse(line)}catch{invalid=true;return}
        terminal=e.type;
        if(e.type==='error'||e.type==='turn.failed'){
          first=String(e.message||e.error?.message||'');
          child.kill();
        }else if(e.item?.type==='agent_message'&&e.item.text==='OK')receipt=true;
      });
      const [code,signal]=await once(child,'close');
      const test={provider,online,zero,probe:check,upgrade:upgrades[0]||null,post:seen[0]||null};
      if(invalid||seen.length>1||upgrades.length>1)throw Error('Unexpected endpoint');
      if(failed){
        if(!first||seen.length||upgrades.length||receipt)throw Error('Missing initial error');
        return {...test,completed:false,first:{
          reconnecting:/Reconnecting/i.test(first),waiting:first.includes('Reconnecting... waiting for network'),
          connectionFailed:first.includes('Connection failed: error sending request'),
          os10061:/\bos error 10061\b/i.test(first)
        }};
      }
      if(signal||code!==0||!receipt||terminal!=='turn.completed'||test.upgrade!==provider||test.post!==provider)
        throw Error('Unexpected completion');
      return {...test,completed:true};
    }finally{
      for(const s of live){s.close();s.closeAllConnections()}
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
    for(const args of cases)trials.push({round,...await trial(binary,...args)});
  }
  console.log(JSON.stringify({version,trials},null,2));
}
module.exports={cases};
if(require.main===module)main().catch(()=>{
  console.error('Local provider test failed. Check the CLI version, Git and Node.js 24.');
  process.exitCode=1;
});
