'use strict';

// Local HTTP fixtures only. No real completions, credentials or personal chat records.
// node tools/codex-compact-check.cjs "D:\path\to\codex.exe" [1-5]
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{zstdDecompressSync}=require('node:zlib');
const {execFile,execFileSync}=require('node:child_process');
const run=require('node:util').promisify(execFile);
const {sandbox}=require('./codex-context-check.cjs');
const {mockReply}=require('./codex-retry-check.cjs');
const tag={rule:'DISK_RULE_431',task:'USER_TASK_627',reply:'ASSISTANT_PLAN_274',
  prompt:'REQUEST_SUMMARY_631',summary:'FIXED_SUMMARY_488',ask:'FOLLOWUP_957',final:'FINISHED_713'};
const thresholds={plain:110000,omit:50000,keep:50000};
const reportedInput=70000;

// Inspect only literal markers in the request. Do not output headers, message bodies or identifiers.
function inspect(body){
  if(!body.stream||!Array.isArray(body.input))throw Error('Expected a streaming request');
  const input=JSON.stringify([body.instructions,body.input]);
  const has=key=>input.includes(tag[key]);
  const original=body.input.some(item=>item.role==='assistant'&&JSON.stringify(item.content).includes(tag.reply));
  return {rule:has('rule'),task:has('task'),reply:has('reply'),original,summary:has('summary'),ask:has('ask'),prompt:has('prompt')};
}
function respond(res,n,text,input){
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
  const response={id:'resp_local_'+n,object:'response',model:'gpt-5.4',output:[],status:'in_progress',created_at:Math.floor(Date.now()/1000)};
  const send=(type,data)=>res.write('event: '+type+'\ndata: '+JSON.stringify({type,...data})+'\n\n');
  send('response.created',{response});
  const item={id:'msg_local_'+n,type:'message',status:'completed',role:'assistant',content:[{type:'output_text',text,annotations:[]}]};
  send('response.output_item.done',{output_index:0,item});
  const usage={input_tokens:input,input_tokens_details:{cached_tokens:0},output_tokens:10,
    output_tokens_details:{reasoning_tokens:0},total_tokens:input+10};
  send('response.completed',{response:{...response,status:'completed',output:[item],usage}});
  res.end();
}
async function trial(binary,mode,cut){
  return sandbox(async({env,cwd})=>{
    const initial=[],compact=[],follow=[];
    fs.writeFileSync(path.join(cwd,'AGENTS.md'),tag.rule);
    let broken=false,step=0;
    const server=http.createServer(async(req,res)=>{
      try{
        if(req.method!=='POST'||req.url!=='/v1/responses')throw Error('Unexpected route');
        const chunks=[];let size=0;
        for await(const chunk of req){
          if((size+=chunk.length)>2**20)throw Error('Unexpected input size');
          chunks.push(chunk);
        }
        let data=Buffer.concat(chunks);
        if(req.headers['content-encoding']==='zstd')data=zstdDecompressSync(data,{maxOutputLength:2**20});
        const row=inspect(JSON.parse(data.toString('utf8')));
        const n=initial.length+compact.length+follow.length+1;
        if(step===1&&row.task&&!initial.length){
          initial.push(row);
          // Identical synthetic token usage for all groups. No long conversation is sent.
          respond(res,n,tag.reply,reportedInput);
        }else if(step===2&&row.prompt&&!compact.length&&!follow.length){
          compact.push(row);
          respond(res,n,tag.summary+(mode==='keep'?' '+tag.reply:''),300);
        }else if(step===2&&row.ask&&!row.prompt&&follow.length<2){
          follow.push(row);
          // End the first follow-up after response.created. The summary, if any, already finished.
          if(cut&&follow.length===1)mockReply(res,'sse-cut-all',n);
          else respond(res,n,tag.final,300);
        }else throw Error('Unexpected step');
      }catch{
        broken=true;res.writeHead(400).end();
      }
    });
    try{
      server.listen(0,'127.0.0.1');await once(server,'listening');
      fs.writeFileSync(path.join(env.CODEX_HOME,'config.toml'),[
        'model_provider="lab"','model="gpt-5.4"','model_reasoning_effort="high"',
        'model_auto_compact_token_limit='+thresholds[mode],'compact_prompt="'+tag.prompt+'"',
        'sandbox_mode="read-only"','check_for_update_on_startup=false','[analytics]','enabled=false',
        '[model_providers.lab]','name="Local fixture"','base_url="http://127.0.0.1:'+server.address().port+'/v1"',
        'wire_api="responses"','requires_openai_auth=false','supports_websockets=false',''
      ].join('\n'));
      let id,metadataFallbacks=0;
      const retries=[];
      for(step=1;step<=2;step++){
        const args=['exec','--sandbox','read-only',...(id?['resume']:[]),'--json','--skip-git-repo-check',
          ...(id?[id]:[]),step===1?tag.task:tag.ask];
        const job=run(binary,args,{cwd,env,windowsHide:true,timeout:60000,maxBuffer:2**20});
        job.child.stdin.end();
        const {stdout}=await job;
        const events=stdout.trim().split(/\r?\n/).map(line=>JSON.parse(line));
        const session=events.find(e=>e.type==='thread.started')?.thread_id;
        if(!/^[a-f0-9-]{36}$/i.test(session)||id&&session!==id)throw Error('Session changed');
        id=session;
        if(broken||events.at(-1)?.type!=='turn.completed'||
           !events.some(e=>e.item?.type==='agent_message'&&e.item.text===(step===1?tag.reply:tag.final)))
          throw Error('Missing fixture response');
        if(/fallback metadata/i.test(stdout))metadataFallbacks++;
        for(const e of events){
          const m=e.type==='error'&&/Reconnecting\D{0,5}(\d+\/\d+)/i.exec(e.message);
          if(m)retries.push(m[1]);
        }
      }
      if(initial.length!==1||compact.length!==Number(mode!=='plain')||follow.length!==1+Number(cut)||
         retries.length!==Number(cut))throw Error('The controlled conditions did not occur');
      return {mode,cut,initial:initial[0],compact:compact[0]||null,follow,retries,metadataFallbacks};
    }finally{server.close();server.closeAllConnections()}
  });
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)
    throw Error('Expected absolute path and 1 to 5 rounds');
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Version not recognized');
  const trials=[];
  for(let round=1;round<=rounds;round++){
    for(const mode of Object.keys(thresholds))for(const cut of [false,true])
      trials.push({round,...await trial(binary,mode,cut)});
  }
  console.log(JSON.stringify({version,reportedInput,thresholds,trials},null,2));
}
module.exports={inspect,thresholds,reportedInput};
if(require.main===module)main().catch(()=>{
  console.error('Replay stopped. Check Node.js 24, Git, local provider and CLI compaction support. No private output was stored.');
  process.exitCode=1;
});
