'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const start='<script id="guide-data" type="application/json">';
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const hasText=t=>typeof t==='string'&&!!t.trim();
const hasLines=a=>Array.isArray(a)&&a.length>0&&a.every(hasText);
const allowed=new Set(['github.com','learn.chatgpt.com','developers.openai.com','help.openai.com','status.openai.com',
  'opencode.ai','openai.com','support.stripe.com','code.visualstudio.com','learn.microsoft.com','support.microsoft.com','support.google.com','support.apple.com','www.workbuddy.cn']);
// 入口由构建脚本固定。话术和搜索词只作显示，不能改写收件人或链接。
const channels={
  help:{labelEn:'Open the OpenAI Help Center',label:'打开 OpenAI 帮助中心',url:'https://help.openai.com/'},
  thread:{labelEn:'Return to the conversation',label:'回到原对话',url:'https://help.openai.com/'},
  appleRefund:{labelEn:'Request a refund from Apple',label:'向 Apple 申请退款',url:'https://reportaproblem.apple.com/'},
  appleHelp:{labelEn:'Contact Apple Support',urlEn:'https://support.apple.com/contact',label:'联系 Apple 支持',url:'https://support.apple.com/zh-cn/contact'},
  playHelp:{labelEn:'Open Google Play Help',urlEn:'https://support.google.com/googleplay/answer/2476088?hl=en',label:'打开 Google Play 帮助',url:'https://support.google.com/googleplay/answer/2476088?hl=zh-Hans'},
  appeal:{labelEn:'Open the appeal form',label:'打开 OpenAI 申诉表',url:'https://openai.com/form/appeal/'},
  activity:{labelEn:'Report suspicious activity',label:'报告异常活动',url:'https://openai.com/form/appeal/'},
  notice:{labelEn:'Use the Appeal link in the email about this decision.',label:'用这次通知邮件里的 Appeal 链接提交'},
  mail:{labelEn:'Email for help during a temporary suspension',label:'临时停用期间的账号求助邮箱',address:'support@openai.com'}
};
function validateSupport({issues,letters,clauses,supportReviewed}){
  assert.match(supportReviewed,/^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(supportReviewed).toISOString().slice(0,10),supportReviewed);
  const seen=new Set(),used=new Set(),pair=a=>hasLines(a)&&a.length===2;
  for(const i of issues){
    for(const p of i.plans){
      if(!i.support){
        assert.ok(!p.letter&&!p.channel,i.id+' 非客服问题引用了话术');
        continue;
      }
      assert.ok(Object.hasOwn(channels,p.channel)&&Object.hasOwn(letters,p.letter),i.id+' 客服入口或话术不存在');
      if(p.mailHelp)assert.ok(p.channel==='help'&&issues.find(j=>j.id==='account-notice')?.plans[3]?.channel==='mail','临时停用求助入口已变动');
      const t=letters[p.letter];
      seen.add(p.letter);
      assert.ok(pair(t.subject)&&t.variants.length===3,p.letter+' 需要中英文主题和三组话术');
      for(const body of t.variants){
        assert.ok(pair(body)&&body[0].includes('人工客服')&&/human support agent/i.test(body[1]),p.letter+' 未明确要求人工接手');
        assert.ok(body[0].includes('【')&&body[1].includes('['),p.letter+' 缺少填写提示');
      }
      for(const n of [0,1])assert.equal(new Set(t.variants.map(v=>v[n])).size,3,p.letter+' 话术重复');
      for(const k of t.clauses||[]){
        assert.ok(Object.hasOwn(clauses,k)&&hasText(clauses[k].label)&&pair(clauses[k].text),p.letter+' 可选说明缺失');
        used.add(k);
      }
    }
  }
  assert.deepEqual(new Set(Object.keys(letters)),seen,'存在未引用的话术');
  assert.deepEqual(new Set(Object.keys(clauses)),used,'存在未引用的可选说明');
}
function manualLetter(out,data,p){
  const route=channels[p.channel],t=data.letters[p.letter];
  const entry=route.url?'['+route.label+']('+route.url+')':route.label+(route.address?'　'+route.address:'');
  out.push(entry,'');
  if(p.mailHelp)out.push('临时停用，打不开聊天？请看[停用期间求助](#issue-account-notice)，里面有官方邮箱。','');
  const heading=p.channel==='appleRefund'?'需要向 Apple 支持补充时再用':'联系人工客服';
  out.push('<details><summary>'+heading+' · 展开中英文话术</summary>','',
    '选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。','');
  for(const n of [0,1]){
    out.push('**'+(n?'English':'中文')+'**','');
    if(p.channel!=='thread')out.push('邮件主题　'+t.subject[n],'');
    t.variants.forEach((v,j)=>out.push(['简短说明','说明经过','列出要点'][j],'','~~~text',v[n],'~~~',''));
    if(t.clauses)out.push('以下内容只在属实时补充。','',...t.clauses.map(k=>'- '+data.clauses[k].text[n]),'');
  }
  out.push('</details>','');
}
// 英文只覆盖文案，保留同一组问题、分支、命令、客服入口和关联编号。
function validateEnglish({issues,english,clauses}){
  const text=t=>hasText(t)&&!/\p{Script=Han}/u.test(t);
  assert.deepEqual(Object.keys(english).sort(),issues.map(i=>i.id).sort(),'英文问题编号与中文不一致');
  for(const route of Object.values(channels)){
    assert.ok(text(route.labelEn),'缺少英文客服渠道说明');
    if(route.urlEn)assert.equal(new URL(route.urlEn).origin,new URL(route.url).origin,'英文客服链接域名不一致');
  }
  for(const c of Object.values(clauses))assert.ok(text(c.labelEn)&&text(c.text[1]),'缺少英文事实说明');
  for(const i of issues){
    const t=english[i.id];
    assert.ok(!/\p{Script=Han}/u.test(JSON.stringify(t)),i.id+' 英文内容混入中文');
    assert.ok([t.title,t.lead,t.task].every(text)&&hasLines(t.aliases),i.id+' 缺少英文标题、说明或搜索词');
    for(const key of ['question','warning'])assert.equal(text(t[key]),!!i[key],i.id+' 英文提示不完整 '+key);
    assert.equal(!!t.example,!!i.example,i.id+' 英文案例缺失');
    if(i.example)assert.ok(text(t.example.text)&&t.example.state===(i.example.state==='已复测'?'Retested':'Partially verified'),i.id+' 英文案例状态不一致');
    assert.equal(t.plans.length,i.plans.length,i.id+' 英文分支数量不一致');
    assert.equal(new Set(t.plans.map(p=>p.label)).size,t.plans.length,i.id+' 英文分支重名');
    i.plans.forEach((p,n)=>{
      const e=t.plans[n],tag=i.id+'/'+(n+1);
      assert.ok(text(e.label)===!!p.label&&text(e.check)&&hasLines(e.extra)&&p.extra.length===e.extra.length,tag+' 英文分支不完整');
      assert.ok(e.steps.length===p.steps.length&&e.steps.every(s=>s.length===2&&hasLines(s)),tag+' 英文步骤缺失');
      if(p.anchor){
        assert.ok(i.id==='local-reconnect'&&/^[a-z][a-z-]*$/.test(p.anchor)&&p.error?.startsWith('conversation_execution_target '),tag);
        assert.ok([p.title,p.lead,e.title,e.lead].every(hasText)&&text(e.title)&&text(e.lead),tag);
      }
      if(e.hints)assert.ok(hasLines(e.hints),tag+' 英文搜索词无效');
      assert.equal(!!p.snippet,!!e.snippet,tag+' 英文代码片段不一致');
      if(p.snippet){
        assert.ok(Object.keys(e.snippet).every(k=>['type','purpose','value'].includes(k)),tag+' 英文版不能覆盖代码位置或行为');
        if(p.snippet.prompt)assert.ok(p.snippet.value.includes(i.task)&&e.snippet.value?.includes(t.task),tag+' 专用提示词须包含操作范围');
        assert.ok(text(e.snippet.purpose)&&text(e.snippet.type||p.snippet.type)&&text(e.snippet.value||p.snippet.value),tag+' 英文复制说明缺失');
        if(!/\p{Script=Han}/u.test(p.snippet.value))assert.equal(e.snippet.value,undefined,tag+' 请复用原命令');
      }
      assert.equal(!!p.alternative,!!e.alternative,tag+' 英文备用方案不一致');
      if(p.alternative)assert.ok(['title','intro','value','check'].every(k=>text(e.alternative[k])),tag+' 英文备用步骤缺失');
    });
  }
}
// 每道题都要判定适合谁处理。人工操作和客服申诉不生成代操作按钮。
function validateAgents(data){
  const {issues,agents,agentReviewed}=data;
  assert.match(agentReviewed,/^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(agentReviewed).toISOString().slice(0,10),agentReviewed);
  assert.deepEqual(Object.keys(agents).sort(),issues.map(i=>i.id).sort(),'每个问题都要核对是否适合交给助手');
  const two=x=>Array.isArray(x)&&x.length===2&&x.every(hasText)&&
    /\p{Script=Han}/u.test(x[0])&&!/\p{Script=Han}/u.test(x[1]);
  for(const i of issues){
    const a=agents[i.id], fail=i.id+' 代操作说明不完整';
    assert.equal(a.kind==='support',!!i.support,fail);
    if(i.support||a.kind==='manual'){
      assert.ok(!a.via&&!a.actions&&!a.restore&&(i.support||two(a.reason)),fail);
      continue;
    }
    assert.ok(['fix','assist','resume'].includes(a.kind)&&['codex','workbuddy'].includes(a.via),fail);
    assert.ok(two(a.title)&&two(a.check)&&Array.isArray(a.actions)&&a.actions.length>=3&&a.actions.every(two),fail);
    if(a.restore){
      const n=a.restore.plan-1;
      assert.ok(Number.isInteger(n)&&two(a.restore.title)&&i.plans[n]?.snippet?.prompt&&
        hasText(data.english[i.id].plans[n].snippet?.value),fail);
    }
    assert.doesNotMatch(JSON.stringify(a),/(?:[A-Za-z]:\\{2}(?:Users|CodexData)|sk-[A-Za-z0-9_-]{20,}|[\w.+-]+@[\w-]+\.[a-z]{2,}|prodclub\.ai)/i);
  }
}

// 预览、剪贴板和文字版都从同一份流程生成。只使用写好的问题数据，绝不拼接搜索框或用户输入。
function agentCard(data,i,n){
  const a=data.agents[i.id];
  if(!a.via)return null;
  const restore=a.restore?.plan===n+1;
  const prompt=[0,1].map(lang=>{
    const item=lang?data.english[i.id]:i, p=item.plans[n],error=i.plans[n].error||i.error;
    if(restore)return p.snippet.value;
    const title=item.title+(p.label?' · '+p.label:'');
    const header=lang?
      'Help me with “'+title+'” on this computer.\nReference: '+error:
      '请在这台电脑上帮我处理「'+title+'」。\n问题线索　'+error;
    const scope=lang?
      'Check the actual situation first. Use the matching steps below, not every alternative. Carry out the work you can verify and tell me exactly where I need to take over.':
      '请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。';
    const limits=lang?
      'Work only within the authorized scope. Back up settings before edits. Keep secrets and private logs out of replies. Ask before installing, signing out, sending anything, restarting or interrupting work. I handle sign-in, verification and payments.':
      '仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。';
    const steps=a.actions.map((pair,index)=>(index+1)+'. '+pair[lang]).join('\n\n');
    const test=(lang?'How to verify\n':'在原场景复测\n')+a.check[lang];
    const result=lang?'Finish with what changed, what passed, what is still unverified and how to undo any changes.':
      '最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。';
    return [header,scope+'\n'+limits,steps,test,result].join('\n\n');
  });
  return {via:a.via,kind:a.kind,title:restore?a.restore.title:a.title,prompt};
}
function agentLibrary(data){
  const items=data.issues.filter(i=>data.agents[i.id].via);
  return Object.fromEntries(items.map(i=>[i.id,i.plans.map((p,n)=>agentCard(data,i,n))]));
}
function manualAgent(out,data,i){
  const card=agentCard(data,i,0);
  if(!card)return;
  const target=card.via==='codex'?'优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。':'建议发给 WorkBuddy 或另一款能在本机操作的独立助手。';
  out.push('<details><summary>复制完整提示词 · '+card.title[0]+'</summary>','',target+' 复制整段到出问题的电脑上运行，按提示亲自完成登录。','',
    '~~~text',card.prompt[0],'~~~','','</details>','');
}

function validate(data){
  validateAgents(data);
  validateEnglish(data);
  const {sources,issues,reviewed}=data;
  validateSupport(data);
  assert.match(reviewed,/^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(reviewed).toISOString().slice(0,10),reviewed,'无效日期');
  const ids=new Set(issues.map(i=>i.id));
  assert.equal(issues.length,ids.size,'问题编号重复');
  assert.ok(ids.has('reconnect')&&ids.has('capacity'),'常见问题缺失');
  for(const [key,[title,url]] of Object.entries(sources)){
    const u=new URL(url);
    assert.ok(hasText(title)&&allowed.has(u.hostname)&&u.protocol==='https:'&&!u.username&&!u.password,'请核对来源 '+key);
  }
  const valid=refs=>hasLines(refs)&&refs.every(r=>Object.hasOwn(sources,r));
  for(const i of issues){
    assert.match(i.id,/^[a-z][a-z0-9-]*$/);
    if(i.reviewed!==undefined){
      assert.match(i.reviewed,/^\d{4}-\d\d-\d\d$/);
      assert.equal(new Date(i.reviewed).toISOString().slice(0,10),i.reviewed,i.id+' 核对日期无效');
    }
    assert.ok([i.title,i.error,i.lead,i.task].every(hasText)&&hasLines(i.aliases),i.id+' 缺少检索字段或处理指令');
    if(i.warning!==undefined)assert.ok(hasText(i.warning),i.id+' 提醒不能为空');
    assert.match(i.icon,/^(loop|layers|bolt|alert|box|loader|lock|terminal|shield)$/);
    assert.ok(hasLines(i.products)&&i.products.every(p=>['ChatGPT','Codex','API'].includes(p)),i.id);
    assert.ok(valid(i.refs),i.id+' 缺少来源');
    if(i.example)assert.ok(['已复测','部分验证'].includes(i.example.state)&&hasText(i.example.text),i.id);
    assert.ok(i.plans.length>=1&&(i.plans.length===1||hasText(i.question)),i.id);
    assert.equal(new Set(i.plans.map(p=>p.label)).size,i.plans.length,i.id+' 分支重名');
    if(i.next)assert.ok(ids.has(i.next)&&i.id!==i.next,i.id+' 关联编号错误');
    for(const p of i.plans){
      if(p.next)assert.ok(ids.has(p.next)&&i.id!==p.next,i.id+' 关联编号错误');
      if(p.refs)assert.ok(valid(p.refs),i.id+' 来源错误');
      if(i.plans.length>1)assert.ok(hasText(p.label),i.id);
      assert.ok(Array.isArray(p.steps)&&p.steps.length>=3&&p.steps.length<=4&&p.steps.every(s=>s.length===2&&hasLines(s)),i.id+' 检查步骤');
      assert.ok(hasText(p.check)&&hasLines(p.extra||i.extra),i.id+' 缺少复测或补充步骤');
      if(p.alternative)assert.ok(['title','intro','value','check'].every(k=>hasText(p.alternative[k])),i.id+' 备用步骤缺少说明');
      if(p.snippet)assert.ok(Number.isInteger(p.snippet.after)&&p.snippet.after>=1&&p.snippet.after<=p.steps.length&&
        [p.snippet.value,p.snippet.type,p.snippet.purpose].every(hasText),i.id+' 代码段错误');
    }
  }
}
// 出处和核对记录保留在 guides.json。网页只内嵌搜索和操作需要的字段。
function dataForBrowser(data){
  validate(data);
  const clean=JSON.stringify({reviewed:data.reviewed,supportReviewed:data.supportReviewed,agentReviewed:data.agentReviewed,agentCards:agentLibrary(data),channels,letters:data.letters,clauses:data.clauses,issues:data.issues,english:data.english},(key,value)=>key==='refs'?undefined:value);
  return clean.replaceAll('<','\\u003c');
}
function replace(html,a,b,body){
  const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
  assert.ok(i>=0&&i===html.lastIndexOf(a)&&j>i,'网页缺少唯一区段 '+a);
  return html.slice(0,i+a.length)+body+html.slice(j);
}
function embed(html,data){
  const search=read('tools/guide-search.cjs').trim();
  const skin=replace(html,'/* BEGIN codex checks */','/* END codex checks */','\n'+read('site/codex-check.css').trim()+'\n');
  const app=replace(skin,'// BEGIN codex checks','// END codex checks','\n'+read('site/codex-check.js').trim()+'\n');
  const page=replace(app,start,'</script>',dataForBrowser(data));
  return replace(page,'/* BEGIN GUIDE SEARCH */','/* END GUIDE SEARCH */','\n'+search+'\n');
}
function manual(data,base=require('./site-url.cjs').currentSite()){
  validate(data);
  const {topics}=require('../site/topics.cjs');
  const prompts=topics.prompts.path+'/';
  const anchor=i=>'issue-'+i.id;
  // 用行内代码保护 Windows 路径，避免 Markdown 把反斜杠当成转义符。
  const inline=text=>text.replace(/%[A-Z_]+%(?:\\[\w.-]+)+/g,'`$&`');
  const out=['# ChatGPT 与 Codex 问题排查','',
    '**[打开在线排障 ↗]('+base+'?lang=zh#help)** · [English troubleshooting]('+base+'?lang=en#help) · [下载离线版](./index.html?raw=true)','',
    '**[Codex 重连分诊]('+base+'zh/'+topics.reconnect.path+'/)** · **[Codex 降智自测]('+base+'zh/'+topics.quality.path+'/)** · [Reconnect help]('+base+'en/'+topics.reconnect.path+'/) · [Quality check]('+base+'en/'+topics.quality.path+'/)','',
    '[等待网络与发送失败]('+base+'zh/'+topics.reconnect.path+'/#waiting-for-network) · [Reconnecting... waiting for network]('+base+'en/'+topics.reconnect.path+'/#waiting-for-network) · [Error sending request]('+base+'en/'+topics.reconnect.path+'/#send-test)','',
    '**[提示词生成器]('+base+'?lang=zh#agents)**　按职业推荐或自由搭配。点「使用与修改」查看文件放在哪里、怎样合并已有约定。[如何修改 AGENTS.md]('+base+'zh/'+prompts+')','',
    '**[Prompt builder]('+base+'?lang=en#agents)**　Choose a role or build your own prompt. Select **Use & edit** to save or merge your instructions. [How to edit AGENTS.md]('+base+'en/'+prompts+')','',
    '在万事屋的搜索框里粘贴报错，就能查找对应步骤。在这份文字版里按 Ctrl + F（Mac 用 ⌘ + F）打开搜索框，粘贴错误原文查找。','',
    '部分问题提供完整提示词。请先用出问题电脑上的 Codex。Codex 无法工作时，粘贴给 [WorkBuddy](https://www.workbuddy.cn/) 或其他可在本机操作的助手。代操作指引核对于 '+data.agentReviewed+'。','',
    '基础排障内容核对于 '+data.reviewed+'，客服申诉核对于 '+data.supportReviewed+'。后续核对日期见各条目。实机案例只说明当时重测的结果。','',
    '遇到退款、续费或账号问题？下方带「客服申诉」的条目有中英文模板。用自己的账号联系官方，别在公开留言中提供账单或个人资料。','',
    ...data.issues.map(i=>'- ['+i.title+'](#'+anchor(i)+') · '+i.products.join(' / ')+(i.support?' · 客服申诉':'')),''];
  for(const i of data.issues){
    out.push('<a id="'+anchor(i)+'"></a>','','## '+i.title,'','> '+i.error,'',i.lead,'');
    if(i.reviewed&&i.reviewed>data.reviewed)out.push('内容核对 · '+i.reviewed,'');
    if(i.warning)out.push('**注意**　'+i.warning,'');
    manualAgent(out,data,i);
    for(const p of i.plans){
      if(p.label)out.push('### '+(p.title||p.label),'');
      if(p.anchor)out.push(p.lead,'','[查看对应指南]('+base+'zh/'+topics.computer.path+'/#'+p.anchor+') · [English guide]('+base+'en/'+topics.computer.path+'/#'+p.anchor+')','');
      if(p.error)out.push('~~~',p.error,'~~~','');
      p.steps.forEach(([title,desc],n)=>{
        out.push((n+1)+'. **'+title+'**　'+inline(desc));
        if(p.snippet?.after===n+1)out.push('','   '+p.snippet.purpose,'','   ~~~',...p.snippet.value.split('\n').map(l=>'   '+l),'   ~~~','');
      });
      if(p.letter){out.push('');manualLetter(out,data,p)}
      out.push('',(p.letter?'**怎么确认结果**　':'**怎么算修好了**　')+p.check,'');
      if(p.extra)out.push('**还没解决？**','',...p.extra.map(t=>'- '+t),'');
      if(p.alternative){
        const a=p.alternative;
        out.push('#### '+a.title,'',a.intro,'','~~~powershell',a.value,'~~~','',a.check,'');
      }
    }
    if(i.example)out.push('**实机案例 · '+i.example.state+'**　'+i.example.text,'');
    if(i.extra)out.push('**还没解决时**','',...i.extra.map(t=>'- '+t),'');
  }
  return out.join('\n').replace(/\n{3,}/g,'\n\n');
}
function run(){
  const data=JSON.parse(read('guides.json'));
  const page=embed(read('index.html'),data),doc=manual(data);
  fs.writeFileSync(path.join(root,'index.html'),page);
  fs.writeFileSync(path.join(root,'GUIDES.md'),doc);
  console.log('已同步 '+data.issues.length+' 个问题和 '+data.issues.reduce((n,i)=>n+i.plans.length,0)+' 套处理步骤。');
}
if(require.main===module)run();
module.exports={validate,embed,manual,dataForBrowser,agentCard};
