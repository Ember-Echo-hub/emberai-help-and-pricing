'use strict';

// Local reproducibility check. Synthetic fixtures only. Run with a trusted local Codex CLI.
// node tools/codex-context-check.cjs "D:\path\to\codex.exe" 3
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),{once}=require('node:events');
const {execFile,execFileSync}=require('node:child_process');
const {promisify}=require('node:util'),{zstdDecompressSync}=require('node:zlib');
const {isolatedEnv,mockReply}=require('./codex-retry-check.cjs');
const start=promisify(execFile);
function run(binary,args,options){
  const result=start(binary,args,options);
  // codex exec also checks piped stdin for additional text. Send EOF immediately.
  result.child.stdin.end();
  return result;
}
const tags={project:'PROJECT_RULE_23',first:'INITIAL_NOTE_41',follow:'NEW_NOTE_58'};
const rules={start:'ROOT_HEAD_14',end:'ROOT_TAIL_26',child:'APP_NOTE_39'};

async function sandbox(fn){
  const parent=fs.realpathSync(os.tmpdir());
  const folder=fs.mkdtempSync(path.join(parent,'ember-context-'));
  const env=isolatedEnv(folder),cwd=path.join(folder,'project');
  try{
    fs.mkdirSync(cwd);fs.mkdirSync(env.CODEX_HOME);
    fs.mkdirSync(path.join(cwd,'app'));
    env.GIT_CONFIG_NOSYSTEM='1';
    env.GIT_TERMINAL_PROMPT='0';
    execFileSync('git',['init','-q','--template='],{cwd,env,windowsHide:true,stdio:'ignore',timeout:10000});
    return await fn({env,cwd});
  }finally{
    if(path.dirname(folder)===parent&&/^ember-context-[a-zA-Z0-9]{6}$/.test(path.basename(folder))&&
       !fs.lstatSync(folder).isSymbolicLink()&&fs.realpathSync(folder)===folder)
      fs.rmSync(folder,{recursive:true,force:true,maxRetries:3});
  }
}

async function instructionTest(binary){
  return sandbox(async({env,cwd})=>{
    const child=path.join(cwd,'app'),out=[];
    fs.writeFileSync(path.join(child,'AGENTS.md'),rules.child);
    for(const [fill,bytes] of [['A',null],['中',null],['中',65536]]){
      const data=rules.start+'\n'+fill.repeat(12000)+'\n'+rules.end;
      fs.writeFileSync(path.join(cwd,'AGENTS.md'),data);
      const args=['debug','prompt-input',...(bytes?['-c','project_doc_max_bytes='+bytes]:[]),'Read these project rules.'];
      const {stdout}=await run(binary,args,{env,cwd:child,windowsHide:true,timeout:20000,maxBuffer:2**21});
      // Keep booleans, never the debug output, local paths, or any project instructions.
      const input=JSON.stringify(JSON.parse(stdout));
      const present=Object.fromEntries(Object.entries(rules).map(([key,tag])=>[key,input.includes(tag)]));
      if(!present.start)throw Error('Missing root marker');
      out.push({fill,bytes,rootBytes:Buffer.byteLength(data),childBytes:Buffer.byteLength(rules.child),present});
    }
    return out;
  });
}

function observe(body,markersToCheck=tags){
  if(!body.stream||!Array.isArray(body.input))throw Error('Unsupported request');
  const visible=JSON.stringify([body.instructions,body.input]);
  const markers=Object.fromEntries(Object.entries(markersToCheck).map(([name,tag])=>[name,visible.includes(tag)]));
  const reply=body.input.some(m=>m.role==='assistant'&&Array.isArray(m.content)&&m.content.some(c=>c.text==='OK'));
  return {...markers,reply};
}

async function contextTest(binary,mode,edit=null){
  return sandbox(async({env,cwd})=>{
    const rulesPath=path.join(cwd,'AGENTS.md');
    const markers=edit?{...tags,project:edit.old,revised:edit.next,after:'REOPEN_NOTE_89'}:tags;
    fs.writeFileSync(rulesPath,markers.project);
    const setup=[],follow=[],after=[];
    let invalid=false;
    const server=http.createServer(async(req,res)=>{
      if(req.method!=='POST'||req.url!=='/v1/responses'){res.writeHead(404).end();return}
      try{
        const chunks=[];let size=0;
        for await(const chunk of req){
          if((size+=chunk.length)>2**20)throw Error('Oversized request');
          chunks.push(chunk);
        }
        let data=Buffer.concat(chunks);
        if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
        const record=observe(JSON.parse(data.toString('utf8')),markers);
        if(!record.first&&!record.follow&&!record.after)throw Error('Missing fixture');
        // A resumed input can also contain markers from earlier messages.
        const rows=record.after?after:record.follow?follow:setup;
        rows.push(record);
        if(rows===follow&&edit?.when==='during'&&rows.length===1){
          // The first follow-up has already arrived. Change disk BEFORE sending the first cut.
          fs.writeFileSync(rulesPath,edit.next);
          if(fs.readFileSync(rulesPath,'utf8')!==edit.next)throw Error('Edit failed');
        }
        // Only cut the follow-up, after response.created but before any answer.
        const scenario=rows===follow&&mode==='resume-cut-5'?'sse-cut-x5':'control';
        mockReply(res,scenario,rows===setup?0:rows===after?7:rows.length);
      }catch{
        invalid=true;res.writeHead(400).end();
      }
    });
    try{
      server.listen(0,'127.0.0.1');
      await once(server,'listening');
      const endpoint='http://127.0.0.1:'+server.address().port+'/v1';
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="lab"','model="gpt-5.4"','model_reasoning_effort="high"',
        'sandbox_mode="read-only"','check_for_update_on_startup=false','[analytics]','enabled=false',
        '[model_providers.lab]','name="Local fixture"','base_url="'+endpoint+'"',
        'wire_api="responses"','requires_openai_auth=false','supports_websockets=false',''
      ].join('\n'));
      async function turn(text,session){
        const args=['exec','--sandbox','read-only',...(session?['resume']:[]),'--json','--skip-git-repo-check',
          ...(session?[session]:[]),'Return only OK. '+text];
        const {stdout}=await run(binary,args,{env,cwd,windowsHide:true,timeout:90000,maxBuffer:2**20});
        const events=stdout.trim().split(/\r?\n/).map(line=>JSON.parse(line));
        if(invalid||events.at(-1)?.type!=='turn.completed'||!events.some(e=>e.item?.type==='agent_message'&&e.item.text==='OK'))
          throw Error('Incomplete mock turn');
        const retries=events.filter(e=>e.type==='error').map(e=>/Reconnecting\D{0,5}(\d+\/\d+)/i.exec(e.message)?.[1]).filter(Boolean);
        return {id:events.find(e=>e.type==='thread.started')?.thread_id,retries};
      }
      const initial=await turn(tags.first);
      if(!/^[a-f0-9-]{36}$/i.test(initial.id)||setup.length!==1)throw Error('No local session');
      if(edit?.when==='before')fs.writeFileSync(rulesPath,edit.next);
      const second=await turn(tags.follow,mode==='fresh'?null:initial.id);
      if(!follow.length||!second.id||(mode==='fresh')===(initial.id===second.id))throw Error('Session mismatch');
      const result={mode,initial:setup[0],retries:second.retries,follow};
      if(edit){
        if(edit.when==='during'){
          const third=await turn(markers.after,second.id);
          if(third.id!==second.id||third.retries.length||after.length!==1)throw Error('Invalid third turn');
          result.after=after[0];
        }
        if(fs.readFileSync(rulesPath,'utf8')!==(edit.when==='unchanged'?edit.old:edit.next))
          throw Error('Unexpected project file');
      }
      return result;
    }finally{
      server.close();server.closeAllConnections();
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
    const budget=await instructionTest(binary);
    const context=[];
    for(const mode of ['fresh','resume','resume-cut-5'])context.push(await contextTest(binary,mode));
    trials.push({round,budget,context});
  }
  console.log(JSON.stringify({version,trials},null,2));
}
module.exports={sandbox,contextTest};
if(require.main===module)main().catch(()=>{
  console.error('Offline check failed. Check Node.js 24, Git, the CLI build and local fixture support. No private output was saved.');
  process.exitCode=1;
});
