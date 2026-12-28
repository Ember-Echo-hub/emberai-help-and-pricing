'use strict';

// Isolated Windows CLI study. Each turn talks only to its own loopback HTTP fixture.
// The output lists synthetic marker presence, never a prompt, path, thread ID or port.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const {contextTest}=require('./codex-context-check.cjs');
const plans=[
  ['unchanged','resume','unchanged'],
  ['fresh','fresh','before'],
  ['resume','resume','before'],
  ['resume-cut','resume-cut-5','before'],
  ['mid-retry','resume-cut-5','during']
];
const labels=['PROJECT_RULE_23','PROJECT_RULE_77'];

function encode(row){
  if(typeof row.project!=='boolean'||typeof row.revised!=='boolean')throw Error('Missing observation');
  return row.project?(row.revised?'B':'O'):(row.revised?'N':'-');
}

async function study(binary,rounds){
  const version=execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim().replace(/^codex-cli /,'');
  if(!/^\d+\.\d+\.\d+[-.a-z0-9]*$/i.test(version))throw Error('Unexpected version');
  const trials=[];
  for(let round=1;round<=rounds;round++){
    for(const [condition,mode,when] of plans){
      for(const direction of (when==='unchanged'?[0]:[0,1])){
        const edit={when,old:labels[direction],next:labels[1-direction]};
        const r=await contextTest(binary,mode,edit);
        const drops=mode==='resume-cut-5'?5:0;
        const resumed=mode!=='fresh';
        if(!r.initial.first||r.initial.reply||r.initial.follow||r.initial.after||encode(r.initial)!=='O')
          throw Error('Wrong starting state');
        if(r.follow.length!==drops+1||r.retries.length!==drops||
          r.retries.some((v,k)=>v!==(k+1)+'/5'))throw Error('Unexpected retry count');
        if(!r.follow.every(f=>f.follow&&!f.after&&f.first===resumed&&f.reply===resumed))
          throw Error('Unexpected message history');
        if(when==='during'&&(!r.after?.after||!r.after.follow||!r.after.first||!r.after.reply))
          throw Error('Unverified third turn');
        trials.push({round,condition,direction:direction?'77-23':'23-77',first:encode(r.initial),
          follow:r.follow.map(encode).join(''),retries:r.retries.length,
          ...(r.after?{reopen:encode(r.after)}:{})});
      }
    }
  }
  return {version,trials};
}
async function main(){
  const binary=process.argv[2],rounds=Number(process.argv[3]||1);
  if(!binary||!path.isAbsolute(binary)||!Number.isInteger(rounds)||rounds<1||rounds>5||process.argv.length>4)
    throw Error('Supply a trusted absolute CLI path and 1 to 5 rounds');
  console.log(JSON.stringify(await study(binary,rounds),null,2));
}
module.exports={plans,encode};
if(require.main===module)main().catch(()=>{
  console.error('Local instruction replay failed. Check Node.js 24, Git and the CLI build. No user output was saved.');
  process.exitCode=1;
});
