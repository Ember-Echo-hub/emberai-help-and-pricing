'use strict';
// 手工改完 sources 后，在本机生成同一份内容的 HTML 和 Markdown，整个过程不请求网络。
const fs=require('node:fs'),path=require('node:path');
const R=require('./render.cjs'),G=require('./guides.cjs');
const {bundle}=require('./agents.cjs');
const {profiles,packs,rules}=require('../site/agents-profiles.json');
const {validateSnapshot}=require('./sources.cjs');
const {slug}=require('./pages.cjs');
const {documentBase,siteURL}=require('./site-url.cjs');
const {topics}=require('../site/topics.cjs');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
function block(text,id,value){
  const a='<!-- '+id+' -->',b='<!-- /'+id+' -->';
  const i=text.indexOf(a),j=text.indexOf(b);
  if(i<0||j<i||i!==text.lastIndexOf(a)||j!==text.lastIndexOf(b))throw Error('README 缺少唯一区段 '+id);
  return text.slice(0,i+a.length)+'\n\n'+value+'\n\n'+text.slice(j);
}
function launch(base,snap,guides){
  const nav=['**[打开网站 ↗]('+base+')**','**[问题排查]('+base+'?lang=zh#help)**'];
  if(snap)nav.push('**[全球比价地图]('+base+'?lang=zh#global)**');
  nav.push('**[提示词生成器]('+base+'?lang=zh#agents)**','**[Codex Skills]('+base+slug('zh','skills')+')**','[使用指南]('+base+'zh/)');
  const en=['**[English README](./README.en.md)**','[English help]('+base+'?lang=en#help)'];
  if(snap)en.push('[Price map]('+base+'?lang=en#global)');
  en.push('[Prompt builder]('+base+'?lang=en#agents)','[Codex Skills]('+base+slug('en','skills')+')','[Guides]('+base+'en/)');
  return [
    '[![打开 EmberAI 万事屋网站 · Open website](./assets/visit.svg)]('+base+')',
    '**[IP 纯净度检测]('+base+slug('zh','ip')+')** · 在 ProdClub 免费查出口地区、网络类型和代理风险（推广）。关闭检测页，回万事屋看解读。',
    '**[Codex 重连 1/5 → 5/5]('+base+slug('zh','reconnect')+')** · **[正在重新连接到这台电脑]('+base+slug('zh','computer')+')** · **[Codex 降智自测]('+base+slug('zh','quality')+')**',
    fieldChecks(base,false,guides),
    nav.join(' · '),
    en.join(' · '),
    '[查看代充入口 ↗]('+base+'?lang=zh#help)（第三方推广）　进入万事屋后，点击搜索框下方的「前往 ProdClub」。'
  ].join('\n\n');
}
function fieldChecks(base,en,guides){
  const href=(id,section)=>base+slug(en?'en':'zh',id)+'#'+section;
  const error=guides.issues.find(i=>i.id==='reconnect').plans[3].error;
  const quote='> '+error.split('\n').join('<br>\n> ')+'\n\n';
  return en?
    quote+'[Troubleshoot the Codex send error]('+href('reconnect','waiting-for-network')+'). Check task history and changed files before resending. In [six local tests]('+href('reconnect','send-test')+'), the server read the full request and then disconnected. All six still showed a send error.\n\n'+
    '[Server is busy, reconnecting 1/5]('+href('reconnect','server-busy')+') What does 5/5 tell you? Compare three outcomes in a local test. [How to check an incomplete reply]('+href('quality','missing-reply')+')\n\n'+
    '[Resend after 5/5?]('+href('reconnect','receipt-test')+') In one local test condition, 30 POSTs carried the same receipt from a single tool call.\n\n'+
    '[Does Codex switch models after Reconnecting 5/5?]('+href('reconnect','retry-test')+') Two CLI builds, 24 local runs and 108 requests.\n\n'+
    '[Back to the wrong task after 5/5?]('+href('reconnect','resume-last')+') Compare `codex exec resume --last` with the original session ID after testing in a new chat.\n\n'+
    '[Does Codex lose context after a retry?]('+href('reconnect','retry-context')+') All 36 follow-up requests across six interrupted local sessions still carried the first user marker. [Why a child AGENTS.md can be missing]('+href('quality','instruction-size')+') compares two files with the same character count.\n\n'+
    '[Browser works but Codex keeps reconnecting?]('+href('reconnect','proxy-route')+') Compare a stopped provider with a stale proxy setting. Check for old entries without printing their values.\n\n'+
    '[Where did the connection fail?]('+href('reconnect','browser-works')+') Compare sign-in, send errors and interrupted replies in [18 public Codex reports](./CODEX-NETWORK-CASES.md). [Compare new and existing chats by turn]('+href('quality','compare')+'). [Retry or context compaction?]('+href('quality','compaction')+')\n\n'+
    '[Does a retry reload AGENTS.md?]('+href('quality','rule-reload')+') After a mid-turn edit, 0/60 local retries carried the new marker. [Read the experiment log](./CODEX-RECONNECTING.md)\n\n'+
    'See the [Windows proxy comparison]('+href('reconnect','windows-flags')+'), [worked follow-up scores]('+href('quality','scoring')+') and [AGENTS.md loading test]('+href('quality','instructions')+').':
    quote+'[Codex 等待网络，发送请求失败怎么办？]('+href('reconnect','waiting-for-network')+') 重发前先查任务记录和文件变更。[本机对照试验]('+href('reconnect','send-test')+')中，服务器读完请求后再断开，6 次都提示发送失败。\n\n'+
    '[服务器繁忙，正在重新连接 1/5]('+href('reconnect','server-busy')+') 为什么同样到 5/5，可能收到回复、提示满载或中断？[重连后漏了要求，怎么判断是否降智？]('+href('quality','missing-reply')+')\n\n'+
    '[5/5 后要重新提交吗？]('+href('reconnect','receipt-test')+') 本机模拟中，有一组每次运行都有 30 个请求带着同一个回执，工具只执行了一次。\n\n'+
    '[Codex 重连到 5/5 会换模型、降智吗？]('+href('reconnect','retry-test')+') 两版 CLI、24 轮本机模拟、108 次请求，附逐次记录和复现脚本。\n\n'+
    '[重连到 5/5 后，怎么回到原任务？]('+href('reconnect','resume-last')+') 在同目录另开测试后，对照 `codex exec resume --last` 和指定原会话 ID 的结果。\n\n'+
    '[Codex 重连后会丢上下文吗？]('+href('reconnect','retry-context')+') 本机模拟 6 轮断流，36 次追问请求都带着首轮标记。[降智还是项目指令没读到？]('+href('quality','instruction-size')+') 对照同样字符数的两份 AGENTS.md，查看哪条规则消失了。\n\n'+
    '[网页正常，Codex 却一直重连？]('+href('reconnect','proxy-route')+') 对照服务停用与代理失效，检查 .env 旧设置，无需公开配置。\n\n'+
    '[登录、发送还是回答中途断开？]('+href('reconnect','browser-works')+') 按报错对照 [18 份公开报告](./CODEX-NETWORK-CASES.md)。[新旧对话按首轮和追问分别比较]('+href('quality','compare')+')。[重连和上下文压缩有什么区别？]('+href('quality','compaction')+')\n\n'+
    '[重连时改了 AGENTS.md，Codex 会读到新要求吗？]('+href('quality','rule-reload')+') 在本机追问发出后改文件，60 次自动重试都未带上新标记。[查看实验记录](./CODEX-RECONNECTING.md)\n\n'+
    '[Windows 代理开关实测]('+href('reconnect','windows-flags')+') · [为什么追问只得 4/6]('+href('quality','scoring')+') · [换目录后 AGENTS.md 还在吗]('+href('quality','instructions')+')';
}
function diagnosticPreview(base,en){
  const locale=en?'en':'zh',suffix=en?'-en':'';
  const preview=(id,image,label)=>'[!['+label+'](./assets/'+image+suffix+'.png)]('+base+slug(locale,id)+')';
  return '<details><summary>'+(en?'Preview the reconnect guide and quality check':'查看重连排查和降智自测界面')+'</summary>\n\n'+
    preview('reconnect','help',en?'Choose a reconnect symptom':'按现象选择重连步骤')+'\n\n'+
    preview('quality','quality',en?'Test two turns locally':'复制题目，在本机核对回答')+'\n\n</details>';
}
function promptIntro(base,en){
  const url=base+'?lang='+(en?'en':'zh')+'#agents';
  const guide=base+slug(en?'en':'zh','prompts');
  const count=Object.keys(rules).length;
  return en?
    '[Build a Codex prompt]('+url+') from **'+profiles.length+' roles, '+packs.length+' task templates and '+count+' instructions**. Copy it into a chat or download it for your project. [Create and edit AGENTS.md →]('+guide+')':
    '[提示词生成器]('+url+') 提供 **'+profiles.length+' 种职业、'+packs.length+' 个任务模板和 '+count+' 条提示词**。选好后可以直接复制，也可以下载到项目里长期使用。[如何生成和修改 AGENTS.md →]('+guide+')';
}
function englishReadme(md,guides,base){
  const steps=guides.issues.reduce((n,i)=>n+i.plans.length,0);
  md=block(md,'DIAGNOSTIC VIEW',diagnosticPreview(base,true));
  md=block(md,'PROMPT VIEW','[![Select a role and preview your Codex instructions](./assets/prompts-en.png)]('+base+'?lang=en#agents)');
  md=block(md,'SITE LAUNCH',[
    '[中文说明](./README.md) · **[Open EmberAI ↗]('+base+'?lang=en#help)** · [Price map]('+base+'?lang=en#global) · [Prompt builder]('+base+'?lang=en#agents) · [Codex Skills]('+base+slug('en','skills')+') · [Guides]('+base+'en/)',
    '**[Codex Reconnecting 1/5 to 5/5]('+base+slug('en','reconnect')+')** · [Reconnecting to this computer]('+base+slug('en','computer')+') · **[Codex quality check]('+base+slug('en','quality')+')**',
    '**[IP reputation check]('+base+slug('en','ip')+')** · Check your exit region, network type and proxy flags for free on ProdClub (affiliate link). Return to EmberAI for help reading the results.',
    fieldChecks(base,true,guides),
    'Search **'+guides.issues.length+' issues and '+steps+' troubleshooting paths** for ChatGPT, Codex and the API. Compare subscription prices worldwide or put together project instructions for Codex.',
    promptIntro(base,true)
  ].join('\n\n'));
  return block(md,'ONLINE ENTRY',[
    ['reconnect','quality','computer','capacity','prompts','agents'],['prices','plans','payment','paid']
  ].map(ids=>ids.map(id=>'['+topics[id].short[1]+']('+base+slug('en',id)+')').join(' · ')).join('\n\n'));
}
function entries(base,snap){
  const link=(code,id,label)=>'['+label+']('+base+slug(code,id)+')';
  return [
    link('zh','','中文指南')+' · '+link('en','','English guides'),
    ...(snap?['','[全球比价地图]('+base+'?lang=zh#global) · [各洲对比]('+base+'?lang=zh#continents) · [World price map]('+base+'?lang=en#global) · [Compare continents]('+base+'?lang=en#continents)']:[]),
    '',
    '| 中文专题 | English guides |','| --- | --- |',
    ...Object.entries(topics).map(([id,t])=>'| '+link('zh',id,t.short[0])+' | '+link('en',id,t.short[1])+' |')
  ].join('\n');
}
function readme(md,guides,snap,base=documentBase(md)){
  const n=guides.issues.length,steps=guides.issues.reduce((sum,i)=>sum+i.plans.length,0);
  base=siteURL(base);
  md=block(md,'SCOPE','中英文排障工具收录 **'+n+' 个问题、'+steps+' 套处理步骤**。按错误原文搜索，选择实际情况，照着步骤复测。支持复制客服模板和部分问题的本机助手提示词。\n\n'+
    promptIntro(base,false)+'\n\n**English** · Search '+n+' ChatGPT, Codex and API issues or compare subscription prices. '+promptIntro(base,true));
  md=block(md,'SITE LAUNCH',launch(base,snap,guides));
  md=block(md,'DIAGNOSTIC VIEW',diagnosticPreview(base,false));
  md=block(md,'PROMPT VIEW','[![按职业推荐或自由搭配 Codex 提示词](./assets/prompts.png)]('+base+'?lang=zh#agents)');
  md=block(md,'HELP VIEW','[![打开在线排障，搜索错误原文并查看处理步骤](./assets/help.png)]('+base+'#help)');
  md=block(md,'ONLINE ENTRY',entries(base,snap));
  const images=snap?'[![全球视角与报价排序](./assets/preview.png)]('+base+'#global)\n\n[![按大洲查看高低报价](./assets/continents.png)]('+base+'#continents)':
    '[![核对官方参考月费和 App Store 各地原币标价](./assets/preview.png)](./PRICES.md)';
  return R.renderReadme(block(md,'PRICE VIEW',images),snap);
}
function generate(base){
  const guides=JSON.parse(read('guides.json')),old=read('index.html'),snap=R.readSnapshot(old);
  if(snap!==null)validateSnapshot(snap);
  G.validate(guides);
  const md=read('README.md'),site=base===undefined?documentBase(md):siteURL(base);
  return {'README.md':readme(md,guides,snap,site),'README.en.md':englishReadme(read('README.en.md'),guides,site),
    'PRICES.md':R.renderPrices(snap,site),'GUIDES.md':G.manual(guides,site),'index.html':R.embed(G.embed(bundle(old),guides),snap)};
}
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.length&&(args[0]!=='--site'||args.length!==2))throw Error('可选参数 --site https://example.org/');
  const files=generate(args[1]);
  for(const [name,data] of Object.entries(files))if(data!==read(name))fs.writeFileSync(path.join(root,name),data);
  console.log('已离线同步中英文 README、提示词生成器、排障手册、价格和独立网页。');
}
module.exports={readme,documentBase,generate};
