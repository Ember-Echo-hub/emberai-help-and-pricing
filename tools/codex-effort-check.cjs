'use strict';
// Read-only fixture for Codex CLI. No model or login. Only run a trusted local binary.
// node tools/codex-effort-check.cjs "D:\path\to\codex.exe" 3
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process');
const {zstdDecompressSync}=require('node:zlib');
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
const levels=['low','medium','high'];
// Each row is [initial config, current config, initial override, current override].
const plans=[
  ['high','high',null,null],
  ['high','low',null,null],
  ['low','high',null,null],
  ['low','low','high',null],
  ['high','high','low',null],
  ['high','high',null,'low'],
  ['low','low',null,'high']
];
const start='EMBER_OPEN_615',next='EMBER_NEXT_924';
async function pair(binary,plan,order){
  return sandbox(async({cwd,env})=>{
    let active=null,invalid=false;
    const server=http.createServer(async(req,res)=>{
      try{
        if(!active||req.url!=='/v1/responses'||req.method!=='POST'||active.report)throw Error('request');
        const chunks=[];let bytes=0;
        for await(const buf of req){
          if((bytes+=buf.length)>2**20)throw Error('limit');
          chunks.push(buf);
        }
        let data=Buffer.concat(chunks);
        if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
        const body=JSON.parse(data.toString('utf8'));
        if(body.model!=='gpt-5.4'||!body.stream||!Array.isArray(body.input))throw Error('format');
        const effort=body.reasoning?.effort??null;
        if(effort!==null&&!levels.includes(effort))throw Error('level');
        const user=body.input.filter(v=>v.role==='user').map(v=>JSON.stringify(v.content));
        if(!user.at(-1)?.includes(active.name==='first'?start:next))throw Error('prompt');
        const hasStart=user.some(x=>x.includes(start));
        if(hasStart!==(active.name!=='fresh'))throw Error('history');
        active.report={effort,hasStart};
        mockReply(res,'control',active.n);
      }catch{
        invalid=true;res.writeHead(400).end();
      }
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      function configure(level){
        fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
          'model_provider="fixture"','model="gpt-5.4"','model_reasoning_effort="'+level+'"',
          'sandbox_mode="read-only"','check_for_update_on_startup=false','[analytics]','enabled=false',
          '[model_providers.fixture]','name="Local only"','wire_api="responses"',
          'base_url="http://127.0.0.1:'+server.address().port+'/v1"',
          'requires_openai_auth=false','supports_websockets=false',''
        ].join('\n'));
      }
      async function turn(name,n,override,id){
        active={name,n};
        const args=['exec','--sandbox','read-only',...(override?['-c','model_reasoning_effort="'+override+'"']:[]),
          ...(id?['resume']:[]),'--json','--skip-git-repo-check',...(id?[id]:[]),'Reply only OK. '+(name==='first'?start:next)];
        const proc=spawn(binary,args,{env,cwd,stdio:['ignore','pipe','ignore'],windowsHide:true,timeout:45000});
        let out='';
        proc.stdout.setEncoding('utf8').on('data',s=>{out+=s});
        const [exit,signal]=await once(proc,'close');
        const row=active.report;active=null;
        if(invalid||signal||exit!==0||!row)throw Error('Invalid local run: '+name);
        const events=out.trim().split(/\r?\n/).map(x=>JSON.parse(x));
        const session=events.find(v=>v.type==='thread.started')?.thread_id;
        if(!/^[0-9a-f-]{36}$/i.test(session||'')||events.at(-1)?.type!=='turn.completed'||
          !events.some(v=>v.item?.type==='agent_message'&&v.item.text==='OK')||
          (id&&id!==session))throw Error('Unexpected CLI events: '+name);
        return {session,row};
      }
      const [oldLevel,newLevel,oldFlag,newFlag]=plan;
      configure(oldLevel);
      const first=await turn('first',1,oldFlag);
      configure(newLevel);
      const runs={first:first.row};
      for(const [i,name] of order.entries()){
        const result=await turn(name,2+i,newFlag,name==='resume'?first.session:null);
        if(name==='fresh'&&result.session===first.session)throw Error('Fresh run reused thread');
        runs[name]=result.row;
      }
      return {plan,order,first:runs.first,fresh:runs.fresh,resume:runs.resume};
    }finally{server.closeAllConnections();server.close()}
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||3);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>10)throw Error('Provide trusted absolute CLI path and 1 to 10 rounds');
  const version=await sandbox(async({env,cwd})=>execFileSync(binary,['--version'],{env,cwd,windowsHide:true,encoding:'utf8',timeout:12000,stdio:['ignore','pipe','ignore']}).trim().replace(/^codex-cli /,''));
  if(!/^[0-9][0-9.a-z-]+$/.test(version))throw Error('CLI version');
  const started=new Date().toISOString(),out=[];
  for(let repeat=0;repeat<rounds;repeat++){
    for(let j=0;j<plans.length;j++){
      const index=(j+repeat)%plans.length;
      const order=(index+repeat)%2?['resume','fresh']:['fresh','resume'];
      out.push({repeat:repeat+1,index,...await pair(binary,plans[index],order)});
    }
  }
  console.log(JSON.stringify({version,platform:process.platform,started,ended:new Date().toISOString(),rounds,rows:out},null,2));
}
if(require.main===module)main().catch(err=>{console.error('Local test stopped:',err.message?.startsWith('Invalid local run:')?err.message:'check CLI compatibility');process.exitCode=1});
