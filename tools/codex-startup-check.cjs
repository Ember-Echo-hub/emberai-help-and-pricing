'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{execFile,execFileSync}=require('node:child_process');
const run=require('node:util').promisify(execFile);
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
// Run with Node.js 24, Git and a trusted local CLI. No chat history or account credentials.
// node tools/codex-startup-check.cjs "D:\path\to\codex.exe" [1-5]
// Readiness control: stdio with an empty tool list. The failure fixture exits before initialization.
function fakeServer(){
  const status=flag=>require('node:fs').writeFileSync(require('node:path').join(__dirname,flag),'1');
  status('started');
  if(process.argv[2]==='exit')process.exit(3);
  const rl=require('node:readline').createInterface({input:process.stdin});
  rl.on('line',line=>{
    const {id,method,params}=JSON.parse(line);if(id===undefined)return;
    let result={};
    if(method==='initialize'){
      result={protocolVersion:params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'test',version:'1'}};
    }
    if(method==='tools/list'){result={tools:[]};status('listed')}
    process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,result})+'\n');
  });
}
async function trial(binary,mode,cut){
  return sandbox(async({env,cwd})=>{
    const file=path.join(cwd,'local-mcp.cjs');
    fs.writeFileSync(file,'('+fakeServer.toString()+')();');
    const config=mode==='none'?[]:['[mcp_servers.fixture]','command='+JSON.stringify(process.execPath),
      'args='+JSON.stringify([file,mode==='ready'?'ok':'exit']),'required='+(mode!=='optional'),'startup_timeout_sec=5'];
    let posts=0,invalid=false;
    const server=http.createServer((req,res)=>{
      req.resume();req.on('end',()=>{
        if(req.method!=='POST'||req.url!=='/v1/responses'){invalid=true;res.writeHead(404);res.end();return}
        const n=++posts;mockReply(res,cut&&n===1?'sse-cut-all':'control',n);
      });
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="fixture"','model="gpt-5.4"','sandbox_mode="read-only"','check_for_update_on_startup=false',
        '[analytics]','enabled=false','[model_providers.fixture]','name="Local only"',
        'base_url="http://127.0.0.1:'+server.address().port+'/v1"','wire_api="responses"',
        'requires_openai_auth=false','supports_websockets=false',...config,''
      ].join('\n'));
      const job=run(binary,['exec','--sandbox','read-only','--json','--skip-git-repo-check','Reply only OK.'],
        {cwd,env,windowsHide:true,timeout:40000,maxBuffer:2**20});
      job.child.stdin.end();
      const out=await job.catch(e=>{if(!Number.isInteger(e.code)||e.killed)throw e;return e});
      const lines=out.stdout.trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
      const row={mode,cut,started:fs.existsSync(path.join(cwd,'started')),listed:fs.existsSync(path.join(cwd,'listed')),
        posts,retries:lines.filter(x=>x.type==='error').flatMap(x=>/Reconnecting\D*(\d+\/\d+)/i.exec(x.message)?.[1]||[]),
        fallback:/fallback metadata/i.test(out.stdout),
        requiredFailure:/required MCP servers? failed to initialize/i.test(out.stdout+out.stderr),
        completed:lines.some(x=>x.type==='turn.completed'),ok:lines.some(x=>x.item?.type==='agent_message'&&x.item.text==='OK'),exit:out.code||0};
      if(invalid||row.started!==(mode!=='none')||row.listed!==(mode==='ready'))throw Error('Unexpected fixture state');
      return row;
    }finally{server.close();server.closeAllConnections()}
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)throw Error('Expected a path and 1 to 5 rounds');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Version not recognized');
  const trials=[];
  for(let round=1;round<=rounds;round++)for(const mode of ['none','ready','optional','required'])for(const cut of [false,true])
    trials.push({round,...await trial(binary,mode,cut)});
  console.log(JSON.stringify({version,trials},null,2));
}
if(require.main===module)main().catch(()=>{console.error('Local trial stopped. Check Node 24, Git and the CLI.');process.exitCode=1});