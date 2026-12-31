'use strict';
// Read-only, local HTTP/SSE fixtures. Node.js 24, Git and a trusted Codex CLI.
// node tools/codex-resume-check.cjs "D:\path\to\codex.exe" 3
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process');
const {zstdDecompressSync}=require('node:zlib');
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
const fixture={task:'FIRST_TASK_943',step:'SECOND_STEP_816',probe:'PROBE_ONLY_234',follow:'CONTINUE_572'};
const plans=[
  {step:'complete',probe:'same',select:'last'},
  {step:'cut',probe:'none',select:'last'},
  {step:'cut',probe:'same',select:'last'},
  {step:'cut',probe:'same',select:'id'},
  {step:'cut',probe:'other',select:'last'},
  {step:'cut',probe:'ephemeral',select:'last'}
];
// Record flags in user messages only. No real project, saved credentials, log or thread ID is exported.
function observe(body){
  if(body.model!=='gpt-5.4'||body.reasoning?.effort!=='high'||!body.stream||!Array.isArray(body.input))
    throw Error('Unknown request format');
  const users=body.input.filter(v=>v.role==='user').map(v=>JSON.stringify(v.content));
  const markers=Object.fromEntries(Object.entries(fixture).map(([k,v])=>[k,users.some(s=>s.includes(v))]));
  return {markers,last:Object.keys(fixture).find(k=>users.at(-1)?.includes(fixture[k]))};
}
async function measure(binary,plan){
  return sandbox(async({cwd,env})=>{
    let active,invalid=false;
    const server=http.createServer(async(req,res)=>{
      try{
        if(!active||req.method!=='POST'||req.url!=='/v1/responses')throw Error('Unexpected request');
        const parts=[];let size=0;
        for await(const part of req){
          if((size+=part.length)>2**20)throw Error('Request too large');
          parts.push(part);
        }
        let data=Buffer.concat(parts);
        if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
        const {markers,last}=observe(JSON.parse(data.toString('utf8')));
        if(active.label!==last||active.marks.length>=8)throw Error('Unknown turn');
        active.marks.push(markers);
        const seq={task:0,step:active.marks.length,probe:7,follow:8};
        mockReply(res,active.cut?'sse-cut-all':'control',seq[last]);
      }catch{invalid=true;res.writeHead(400).end()}
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="fixture"','model="gpt-5.4"','model_reasoning_effort="high"',
        'sandbox_mode="read-only"','check_for_update_on_startup=false','[analytics]','enabled=false',
        '[model_providers.fixture]','name="Local only"','wire_api="responses"',
        'base_url="http://127.0.0.1:'+server.address().port+'/v1"',
        'requires_openai_auth=false','supports_websockets=false',''
      ].join('\n'));
      async function turn(label,session=null){
        const cut=label==='step'&&plan.step==='cut';
        active={label,cut,marks:[]};
        const work=label==='probe'&&plan.probe==='other'?path.join(path.dirname(cwd),'other'):cwd;
        if(work!==cwd){
          fs.mkdirSync(work);
          execFileSync('git',['init','-q','--template='],{env,cwd:work,windowsHide:true,stdio:'ignore',timeout:10000});
        }
        const args=['exec','--sandbox','read-only',...(session?['resume']:[]),'--json','--skip-git-repo-check',
          ...(label==='probe'&&plan.probe==='ephemeral'?['--ephemeral']:[]),
          ...(session?[session]:[]),'Reply only OK. '+fixture[label]];
        const proc=spawn(binary,args,{env,cwd:work,stdio:['ignore','pipe','ignore'],windowsHide:true,timeout:90000});
        let out='';
        proc.stdout.setEncoding('utf8').on('data',s=>{out+=s});
        const [exit,signal]=await once(proc,'close');
        const marks=active.marks;active=null;
        if(invalid||signal||!Number.isInteger(exit)||!marks.length)throw Error('Unknown fixture result: '+label);
        const events=out.trim().split(/\r?\n/).map(s=>JSON.parse(s));
        const id=events.find(v=>v.type==='thread.started')?.thread_id;
        const state=events.at(-1)?.type;
        const ok=events.some(v=>v.item?.type==='agent_message'&&v.item.text==='OK');
        const retries=events.filter(v=>v.type==='error').map(v=>/Reconnecting\D{0,5}(\d+\/\d+)/i.exec(v.message)?.[1]).filter(Boolean);
        if(!/^[0-9a-f-]{36}$/i.test(id||'')||(cut
          ? exit===0||state!=='turn.failed'||ok||!retries.length||!events.at(-1)?.error?.message?.includes('stream closed before response.completed')
          : exit!==0||state!=='turn.completed'||!ok||marks.length!==1))throw Error('Unexpected CLI events: '+label);
        return {id,marks,state,retries};
      }
      const first=await turn('task');
      const step=await turn('step',first.id);
      const probe=plan.probe!=='none'?await turn('probe'):null;
      if(first.id!==step.id||probe?.id===first.id||!step.marks.every(x=>x.task&&x.step)||probe?.marks[0].task)
        throw Error('Invalid setup');
      const follow=await turn('follow',plan.select==='id'?first.id:'--last');
      const selected=follow.id===first.id?'task':follow.id===probe?.id?'probe':'other';
      return {...plan,stepState:step.state,retries:step.retries,stepPosts:step.marks.length,
        posts:first.marks.length+step.marks.length+(probe?.marks.length||0)+follow.marks.length,
        selected,follow:follow.marks[0]};
    }finally{server.close();server.closeAllConnections()}
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)
    throw Error('Supply an absolute binary path and 1 to 5 rounds');
  const version=await sandbox(async({env,cwd})=>execFileSync(binary,['--version'],{env,cwd,encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,''));
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Unknown build');
  const trials=[];
  for(let n=1;n<=rounds;n++){
    // Rotate the starting case. Each case has a fresh CODEX_HOME and Git project.
    const start=(2*(n-1))%plans.length;
    for(const plan of plans.slice(start).concat(plans.slice(0,start)))trials.push({round:n,...await measure(binary,plan)});
  }
  console.log(JSON.stringify({version,trials},null,2));
}
module.exports={plans,observe,measure};
if(require.main===module)main().catch(()=>{
  console.error('Local check incomplete. Check Node.js 24, Git and the CLI build. No private output saved.');
  process.exitCode=1;
});
