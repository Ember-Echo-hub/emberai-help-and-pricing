'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash,randomBytes}=require('node:crypto');
const {isDeepStrictEqual}=require('node:util');
const R=require('./render.cjs');
const G=require('./guides.cjs');
const Search=require('./guide-search.cjs');
const {validateSnapshot}=require('./sources.cjs');
const {topics:guidesByKey,review,refEnglish}=require('../site/topics.cjs');
const Skills=require('../site/skills.cjs');
const IP=require('../site/ip-check.cjs');
const topics={...guidesByKey,skills:Skills.topic,ip:IP.topic};
const {articles}=require('../site/articles.cjs');
const {evidence,dataset}=require('../site/codex-evidence.cjs');
const {listings}=require('../site/listings.cjs');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const {defaultSite,siteURL}=require('./site-url.cjs');
const {save}=require('./site-output.cjs');
const keys=Object.keys(guidesByKey);
const featured=['reconnect','quality','computer','capacity','prompts','prices','plans','payment','paid'];
const otherGuides=keys.filter(k=>!featured.includes(k));
const guideByIssue=Object.fromEntries(keys.filter(k=>topics[k].tool).flatMap(k=>[topics[k].tool,...(topics[k].also||[])].map(id=>[id,k])));
// 同一篇指南可能解释多种付款提示。保留原有的已付费订阅入口。
Object.assign(guideByIssue,{'card-declined':'payment','payment-auth':'payment','duplicate-charge':'paid',subscription:'paid'});
const languages={zh:'zh-Hans',en:'en'};
// Keep one canonical guide per problem. The smaller sitemap lets the owner inspect these pages as a group.
const codexFocus={
  reconnect:{published:'2026-12-26',links:[
    ['waiting-for-network','等待网络','Waiting for network'],['compare','5/5 复测','Test 5/5'],['retry-test','5/5 会换模型吗','Does 5/5 switch models?'],['windows-flags','代理开关实测','Windows flags'],['case-3','最后一行报错','Final error']
  ]},
  computer:{published:'2026-12-27',links:[
    ['case-1','本机对照','Local test'],['compare','结果解读','Results'],['evidence','公开案例','Reports']
  ]},
  quality:{published:'2026-12-27',links:[
    ['test','开始自测','Start test'],['scoring','分数解读','Scores'],['instructions','指令加载实测','Instruction loading']
  ]}
};
const slug=(locale,id)=>locale?locale+'/'+(id?topics[id].path+'/':''):'';
const routes=[['',''],...Object.keys(languages).flatMap(locale=>['',...keys,'skills','ip'].map(id=>[locale,id]))];
const ext=(url,label)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+' <span aria-hidden="true">↗</span></a>';
// 直接打开预览文件时，浏览器可能直接显示磁盘中的同一份离线工具。
const offlineLabel=(en,local)=>en?'Offline HTML':local?'离线工具':'下载离线版';
function readInputs(){
  const html=read('index.html'),guides=JSON.parse(read('guides.json')),snap=R.readSnapshot(html);
  if(snap!==null&&!isDeepStrictEqual(snap,validateSnapshot(snap)))
    throw Error('快照中有不属于公开报价的额外字段，请重新导入核验数据');
  if(R.embed(html,snap)!==html||G.embed(html,guides)!==html||read('PRICES.md')!==R.renderPrices(snap)||read('GUIDES.md')!==G.manual(guides))
    throw Error('工具、价格或手册未同步，停止构建');
  const lib=Search.bilingual(guides.issues,guides.english);
  const logo=html.match(/id="siteIcon"[^>]*?href="data:image\/svg\+xml;base64,([^"]+)"/);
  if(!logo)throw Error('缺少 EmberAI 标志');
  return {html,guides,snap,lib,logo:Buffer.from(logo[1],'base64')};
}
// 指南只复用工具的外观、图标和操作，不加载交互地图。
function guideAppearance(html){
  function take(re,label){
    const m=re.exec(html);
    if(!m)throw Error('找不到工具的'+label);
    return m[1];
  }
  const skin=take(/<style id="skin">([\s\S]+?)<\/style>/,'样式');
  const core=skin.replaceAll('[data-tool=help]','[data-tool=guides]');
  const automatic=take(/:root\[data-theme=dark\]\{([^}]+)\}/,'深色主题');
  const appearance=take(/\/\/ BEGIN shared appearance\n([\s\S]+?)\/\/ END shared appearance/,'主题切换');
  const css=core+'\n@media(prefers-color-scheme:dark){:root:not([data-theme]){'+automatic+'}}\n'+read('site/site.css');
  const theme="'use strict';\n(()=>{\n  const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];\n"+appearance+"\n})();\n";
  const pitch=take(/<div class="pitch">[\s\S]*?<span data-en="([^"]+">[^<]+)<\/span>/,'比价提示').split('">');
  return {
    css,theme,pitch,
    favicon:take(/(<meta name="theme-color"[^>]*>\s*<link id="siteIcon"[^>]*>)/,'双主题图标'),
    sprite:take(/(<svg [^>]*class="sprite"[^>]*>[\s\S]+?<\/svg>)/,'图标集'),
    logo:take(/<a class="brand"[^>]+>(<svg[^>]*>[\s\S]+?<\/svg>)/,'站标'),
    globe:take(/<button[^>]+id="languageSwitch"[^>]*>\s*(<svg[^>]*>[\s\S]+?<\/svg>)/,'语言图标')
  };
}
const glyph=(name,style='')=>'<svg class="ico'+(style?' '+style:'')+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
// 仅拆分线上首页。静态目录和价格快照仍在 HTML 内，离线文件保留内嵌的工具和数据。
function splitHome(page,files){
  const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const data=page.match(/<script id="guide-data" type="application\/json">([\s\S]*?)<\/script>/);
  const noScriptStyle=page.match(/<noscript>(<style>[\s\S]*?<\/style>)/);
  if(scripts.length!==2||!data||!noScriptStyle)throw Error('首页的工具或静态目录结构已改变');
  const [early,main]=scripts;
  // 和离线版共用同一份工具代码、许可证和 JSON。保留初始化顺序及原有 DOM 接口。
  const app='"use strict";\ndocument.getElementById("guide-data").textContent='+JSON.stringify(data[1])+';\n'+
    main[1]+'\ndocument.currentScript.dataset.ready="1";\n';
  files['assets/home.js']=app;
  const fingerprint=createHash('sha256').update(app).digest();
  const url='./assets/home.js?v='+fingerprint.toString('hex').slice(0,16);
  const script='<script id="home-app" defer src="'+url+'" integrity="sha256-'+fingerprint.toString('base64')+'"></script>';
  // 假如下载、校验或初始化失败，两种语言的文章和离线工具仍可从原目录打开。
  const notice='<template id="home-unavailable">'+noScriptStyle[1]+
    '<style>.plainIntro [role=heading]{font-size:24px;line-height:1.35;font-weight:700;margin-bottom:12px}'+
    'html:lang(en) .plainIntro [lang=zh-Hans],html:lang(zh) .plainIntro [lang=en]{display:none}</style>'+
    '<section class="plainIntro">'+
    '<div lang="zh-Hans"><div role="heading" aria-level="1">EmberAI 万事屋 · ChatGPT 与 Codex 问题排查</div>'+
    '<p>交互工具暂时无法加载。可直接阅读下方指南或下载离线版。</p></div>'+
    '<div lang="en"><div role="heading" aria-level="1">EmberAI · ChatGPT and Codex help</div>'+
    '<p>The interactive tools could not load. Browse the guides below or download the offline edition.</p></div></section></template>';
  const init=early[1]+'\ndocument.addEventListener("DOMContentLoaded",()=>{\n'+
    '  if(document.getElementById("home-app").dataset.ready)return;\n'+
    '  const notice=document.getElementById("home-unavailable");\n'+
    '  document.documentElement.dataset.tool="help";\n'+
    '  if(document.documentElement.lang==="en")notice.after(document.querySelector(".guideShelf[lang=en]"));\n'+
    '  notice.replaceWith(notice.content);\n'+
    '},{once:true});\n';
  const hash=createHash('sha256').update(init).digest('base64');
  return page.replace(main[0],'')
    .replace(data[0],'<script id="guide-data" type="application/json">{}</script>')
    .replace('</noscript>',()=>'</noscript>'+notice)
    .replace(early[0],()=>'<script>'+init+'</script>'+script)
    .replace("script-src 'unsafe-inline';","script-src 'self' 'sha256-"+hash+"';");
}

// 从同一份交互工具生成首页。目录和专题在构建时写入，禁用脚本也可以阅读。
function renderHome({html,local,snap,atlasHash},metadata){
  const file=local?'index.html':'';
  const shelf=Object.entries(languages).map(([lang,tag])=>{
    const en=lang==='en',prefix='./'+lang+'/';
    const links=ids=>'<div class="shelfLinks">'+ids.map(key=>'<a href="./'+slug(lang,key)+file+'">'+escape(topics[key].short[Number(en)])+'<span aria-hidden="true">›</span></a>').join('')+'</div>';
    const experiment='./'+slug(lang,'reconnect')+file+'#send-test';
    const qualityTest='./'+slug(lang,'quality')+file+'#test';
    const checks='<div class="shelfLinks" role="group" aria-label="'+(en?'Before you retry':'重试前先核对')+'">'+[
      ['reconnect','waiting-for-network','发送请求失败，要重发吗？','A send error. Should I retry?',en?
        'Check changed files and commits first. In <a href="'+experiment+'">six local Codex CLI trials</a>, the receiver read the full request before disconnecting. All six showed “error sending request”.':
        '先查文件和提交记录。两版 Codex CLI 的<a href="'+experiment+'">本机对照</a>中，模拟端读完请求后断开，6 次都报了 error sending request。'],
      ['reconnect','browser-works','网页能用，为什么应用一直重连？','Why does the app retry when the web works?',en?
        'The browser and app can use different connections. If Codex stalls at “waiting for network”, try “Reply only OK” in a fresh app chat and note the final error.':
        '网页能用，应用的长连接仍可能中断。Codex 卡在 waiting for network 时，在应用新对话里发“只回复 OK”，记下最后一行报错。'],
      ['quality','missing-reply','重连后漏了要求，算降智吗？','Did a retry cut the reply short?',en?
        'Check that the reply finished. Run <a href="'+qualityTest+'">the same test</a> in the old and new chats with the same model and reasoning effort. Compare which instructions each missed.':
        '先确认回答完整。保持模型和推理强度一致，在新旧对话做<a href="'+qualityTest+'">同一道自测题</a>，逐项比较哪些要求被漏掉。']
    ].map(([key,id,zh,english,answer])=>'<div class="shelfAnswer"><a href="./'+slug(lang,key)+file+'#'+id+'">'+escape(en?english:zh)+'<span aria-hidden="true">›</span></a><p>'+answer+'</p></div>').join('')+'</div>';
    return '<section class="guideShelf" lang="'+tag+'"><div><h2>'+(en?'Popular guides':'常用指南')+'</h2>'+
      '<a href="./tool/index.html" download="EmberAI.html">'+offlineLabel(en,local)+'</a>'+
      '<a href="'+prefix+file+'">'+(en?'All guides':'全部指南')+' →</a></div>'+links(['ip',...featured,'skills'])+checks+
      '<details><summary>'+(en?'More troubleshooting guides ('+otherGuides.length+')':'更多排障指南（'+otherGuides.length+'）')+'</summary>'+links(otherGuides)+'</details></section>';
  }).join('');
  const fallback='<noscript><style>header,footer,main>.page{display:none!important}.guideShelf{display:block!important}.plainIntro{padding-block:32px 8px}.plainIntro h2{font-size:24px;margin-bottom:12px}</style>'+
    '<section class="plainIntro"><h2 role="heading" aria-level="1">EmberAI 万事屋 · ChatGPT 与 Codex 问题排查</h2><p>无需开启脚本即可阅读下方中英文指南。启用 JavaScript 后可搜索报错、选择场景或复制步骤。</p>'+
    '<p lang="en">Browse the guides below without JavaScript, or enable it to search errors and copy troubleshooting steps.</p></section></noscript>';
  let page=html.replace('<html lang="zh-CN">','<html lang="zh-Hans">')
    .replace(/<meta name="description"[^>]*>\s*<title>[^<]*<\/title>/,()=>metadata+
      '<meta name="ember-guides" content="'+(local?'local':'site')+'" data-home>')
    .replace('id="goSkills" href="#help"','id="goSkills" href="./'+slug('zh','skills')+file+'"')
    .replace('id="goIP" href="#ip-check"','id="goIP" href="./'+slug('zh','ip')+file+'"')
    .replace('id="goDocs" href="#help"','id="goDocs" href="./zh/'+file+'"')
    .replace(/<noscript>[\s\S]*?<\/noscript>/,()=>fallback)
    .replace('</head>','<style>'+
      '.shelfAnswer{border-top:1px solid var(--rule);margin-top:10px;padding-block:4px 10px;overflow-wrap:anywhere}'+
      '.guideShelf .shelfAnswer>a{color:var(--title);font-weight:600}'+
      '.shelfAnswer p{margin:0;color:var(--sub);line-height:1.7}'+
      '.guideShelf .shelfAnswer p a{display:inline-block;min-height:0;max-width:100%;line-height:inherit;color:var(--accent);text-decoration:underline;text-underline-offset:3px}'+
      '</style></head>')
    .replace('</main>',()=>shelf+'</main>');
  // 线上仅在首次打开比价时加载同站的底图和旗帜。报价始终保留在 HTML 中。
  if(!snap||atlasHash)page=page.replace(/(<script id="(?:flags|geometry)" type="application\/json">)[\s\S]*?<\/script>/g,'$1{}</script>');
  if(atlasHash)page=page.replace("connect-src 'none'", "connect-src 'self'")
    .replace('id="geometry" type="application/json"','id="geometry" type="application/json" data-integrity="'+atlasHash+'"');
  if(!local){
    // The offline file keeps its inline skin. The public site can cache it across visits.
    page=page.replace(/<style id="skin">[\s\S]*?<\/style>/,'<link id="skin" rel="stylesheet" href="./assets/home.css">')
      .replace("style-src 'unsafe-inline';","style-src 'self' 'unsafe-inline';")
      .replace('img-src data:;', "img-src 'self' data:;")
      .replace(/<div class="landscape (skyline|valley)"[^>]*>[\s\S]*?<\/div>/g,(block,part)=>
        block.replace(/(<img class="(day|night)Art"[^>]*?) src="data:image\/webp;base64,[^"]+"/g,
          (_,img,mode)=>img+' loading="lazy" src="./assets/'+(part==='valley'?'valley-':'')+mode+'.webp"'));
  }
  return page;
}
function renderPage(ctx,locale,id){
  const {html,base,local,lib,guides,snap}=ctx;
  const isEn=locale==='en',t=(zh,en)=>isEn?en:zh,tr=pair=>pair[Number(isEn)],esc=escape;
  const isRoot=!locale,here=slug(locale,id),prefix='../'.repeat(here.split('/').filter(Boolean).length)||'./';
  const file=local?'index.html':'';
  const url=(lang,key)=>prefix+slug(lang,key)+file;
  const link=key=>url(locale,key);
  const tool=(key='',choice=0,lang=locale||'zh')=>prefix+file+'?lang='+lang+'#'+(['global','continents'].includes(key)?key:'help'+(key?'/'+key+(choice?'/'+(choice+1):''):''));
  const builder=prefix+file+'?lang='+locale+'#agents';
  const brand=t('EmberAI 万事屋','EmberAI');
  const topicsHere=lib[locale||'zh'],items=new Map(topicsHere.map(i=>[i.id,i]));
  const entry=topics[id],canon=base+here;
  const homeTitle=t('ChatGPT 与 Codex 使用指南、AGENTS.md 和常见报错','ChatGPT and Codex Guides, AGENTS.md and Troubleshooting');
  const title=isRoot?'Codex 重连排查、降智自测与 ChatGPT 全球比价 | EmberAI 万事屋':(entry?tr(entry.title):homeTitle)+' | '+brand;
  const mapDescription=snap&&id==='prices'?t('用全球比价地图查看 ChatGPT Plus 各国网页月价，按人民币或美元比较未税报价，区分估算价与 App Store 标价，可导出 CSV。','Explore the ChatGPT Plus world price map. Compare monthly web prices in USD or CNY, check tax estimates and App Store listings, and export a CSV.'):'';
  const desc=mapDescription||(isRoot?'排查 Codex 重连 1/5 到 5/5、降智和不按指令，在线自测回答质量，比较 ChatGPT 全球订阅价格，生成 AGENTS.md。Codex reconnect and quality checks, pricing and prompts.':entry?tr(entry.desc):t('查找 ChatGPT 订阅价格与付款渠道，排查扣款、登录和 Codex 重连问题，学习如何生成、保存和修改 AGENTS.md。','Compare ChatGPT prices and billing options, troubleshoot sign-in and Codex reconnect loops, or learn how to create and edit AGENTS.md.'));
  const modified=[entry?.review||review,
    ...(id==='reconnect'?[require('../site/codex-providers.json').checkedOn]:[]),
    ...(id==='quality'?[require('../site/codex-effort.json').checkedOn]:[]),
    ...(!id||id==='prices'?[listings.reviewed,snap?.date||'']:[])].sort().at(-1);
  const alts=Object.entries(languages).map(([lang,tag])=>[tag,base+slug(lang,id)]);
  alts.push(['x-default',id?base+slug('en',id):base]);
  const ld=entry?{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:id==='ip'?brand:t('指南','Guides'),item:id==='ip'?base:base+slug(locale)},
    {'@type':'ListItem',position:2,name:tr(entry.short),item:canon}
  ]}:{'@context':'https://schema.org','@type':isRoot?'WebSite':'CollectionPage',name:isRoot?'EmberAI 万事屋':homeTitle,url:canon,inLanguage:isRoot?['zh-Hans','en']:languages[locale]};
  const shareImage=(id==='prompts'||id==='quality'?id:'help')+(isEn?'-en':'');
  const focus=codexFocus[id],study=evidence(id,t);
  // 必应提示英文重点页标题过长时，只省略站名后缀，保留完整问题和分享标题。
  const pageTitle=isEn&&focus&&title.length>=70?tr(entry.title):title;
  const referenceUrl=key=>{
    const href=guides.sources[key][1];
    return isEn?href.replace('/zh-cn/','/').replace('/zh-hans-cn/','/en/').replace('hl=zh-Hans','hl=en'):href;
  };
  const jsonLd=value=>'<script type="application/ld+json">'+JSON.stringify(value).replaceAll('<','\\u003c')+'</script>\n';
  if(id==='ip')ld['@id']=canon+'#breadcrumb';
  const structured=id==='ip'?{
    '@context':'https://schema.org','@type':'WebPage','@id':canon+'#page',
    url:canon,name:tr(entry.title),description:desc,inLanguage:languages[locale],
    datePublished:'2027-01-02',dateModified:modified,author:{'@type':'Organization',name:brand,url:base},
    breadcrumb:{'@id':ld['@id']},citation:IP.sources.map(([url])=>url),
    hasPart:{'@type':'WebPageElement',name:tr(entry.comparison),url:canon+'#compare-ip'}
  }:focus?{
    '@context':'https://schema.org','@type':'Article','@id':canon+'#article',
    url:canon,mainEntityOfPage:canon,headline:tr(entry.title),description:desc,inLanguage:languages[locale],
    datePublished:focus.published,dateModified:modified,author:{'@type':'Organization',name:brand,url:base},
    ...(id==='computer'?{}:{image:base+'assets/'+shareImage+'.png'}),
    citation:entry.refs.map(referenceUrl)
  }:null;
  if(study)structured.hasPart=dataset(study,canon,base,structured.author);
  const metadata=
    '<title>'+esc(pageTitle)+'</title>\n<meta name="description" content="'+esc(desc)+'">\n<link rel="canonical" href="'+canon+'">\n'+
    alts.map(([tag,u])=>'<link rel="alternate" hreflang="'+tag+'" href="'+u+'">').join('\n')+'\n'+
    '<meta property="og:type" content="'+(entry&&id!=='ip'?'article':'website')+'"><meta property="og:site_name" content="'+brand+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+canon+'"><meta property="og:image" content="'+base+'assets/'+shareImage+'.png"><meta name="twitter:card" content="summary_large_image">\n'+
    jsonLd(ld)+(structured?jsonLd(structured):'');
  if(isRoot){
    // 站长平台的公开验证标记仅属于这个项目的线上首页。
    const proof=!local&&base===defaultSite ? [
      '<meta name="google-site-verification" content="LW--D45YQC8X1r2V0_4XPGnxR6TgeDp1iMDlDOyReQY" />',
      '<meta name="msvalidate.01" content="E90BF7B55162EB601A76EECBD761492A" />'
    ].join('\n')+'\n' : '';
    return renderHome(ctx,proof+metadata);
  }
  const {shared}=ctx;
  const wordmark=t('EmberAI万事屋','EmberAI');
  const brandLink='<a class="brand" href="'+tool()+'" aria-label="'+t('EmberAI万事屋，返回问题目录','EmberAI, back to the issue list')+'">'+shared.logo+wordmark+'</a>';
  const alternate=isEn?'zh':'en',switchLabel=t('Switch to English','切换到中文');
  const switchLang='<span class="actions"><a id="languageSwitch" lang="'+languages[alternate]+'" hreflang="'+languages[alternate]+'" href="'+url(alternate,id)+'" title="'+switchLabel+'" aria-label="'+switchLabel+'">'+shared.globe+'<span>'+t('EN','中文')+'</span></a></span>';
  const download='<a class="download copyBtn" href="'+prefix+'tool/index.html" download="EmberAI.html">'+glyph('download')+offlineLabel(isEn,local)+'</a>';
  const how=t('使用说明','How to use');
  const themeButton=(mode,iconName,label,tip)=>'<button type="button" data-skin="'+mode+'" aria-label="'+label+'" title="'+tip+'" aria-pressed="false">'+glyph(iconName,iconName)+'</button>';
  const header='<header><div class="wrap topbar bar">'+brandLink+
    '<nav aria-label="'+t('工具','Tools')+'"><a id="goGuide" href="'+tool()+'">'+glyph('wrench')+t('问题排查','Help center')+'</a>'+
    '<a id="goIP" href="'+link('ip')+'"'+(id==='ip'?' aria-current="page"':'')+'>'+glyph('shield')+t('IP 检测','IP check')+'</a>'+
    '<a id="goPrices" href="'+tool('global')+'">'+glyph('globe')+t('全球比价','Global pricing')+'</a>'+
    '<a id="goAgents" href="'+builder+'">'+glyph('code')+t('提示词生成器','Prompts')+'</a>'+
    '<a id="goSkills" href="'+link('skills')+'"'+(id==='skills'?' aria-current="page"':'')+'>'+glyph('layers')+'<span><span class="skPrefix">Codex </span>Skills</span></a>'+
    '<a id="goDocs" href="'+url(locale)+'"'+(id==='skills'||id==='ip'?'':' aria-current="'+(id?'location':'page')+'"')+'>'+glyph('book')+t('使用指南','Guides')+'</a></nav>'+
    '<div class="headLinks"><button id="explain" type="button" aria-haspopup="dialog" aria-label="'+how+'" title="'+how+'">'+glyph('info')+how+'</button>'+
    '<a id="officialAction" href="https://status.openai.com/" rel="noopener noreferrer" target="_blank">'+t('服务状态 ','Service status ')+glyph('out')+'</a></div>'+
    switchLang+'<div class="themeSwitch" role="group" aria-label="'+t('外观模式','Appearance')+'">'+
    themeButton('light','sun',t('白天模式','Light mode'),t('切换到白天模式','Switch to light mode'))+
    themeButton('dark','moon',t('夜间模式','Dark mode'),t('切换到夜间模式','Switch to dark mode'))+'</div></div></header>';
  function home(){
    const fields='<div class="guideSearch">'+glyph('search')+'<input id="search" aria-label="'+t('搜索指南或报错','Find a guide or error')+'" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="512" placeholder="'+
      t('搜索提示词、订阅或报错原文','Search prompts, subscriptions or errors')+'" aria-controls="results" aria-describedby="localNote" aria-keyshortcuts="/">'+
      '<kbd id="helpShortcut" aria-hidden="true">/</kbd><button id="clearHelp" type="button" aria-label="'+t('清空搜索','Clear search')+'" hidden>'+glyph('x')+'</button></div>';
    const records={topics:Object.fromEntries(keys.map(k=>[k,[link(k),tr(topics[k].short)]])),main:guideByIssue,
      names:Object.fromEntries(keys.flatMap(k=>[...topics[k].short,...topics[k].title].map(s=>[Search.clean(s),k]))),
      issues:Search.index(lib.zh,guides.english).map(({issue,words,products},n)=>({words,products,
        issue:{id:issue.id,products:issue.products,title:topicsHere[n].title,url:tool(issue.id),plans:topicsHere[n].plans.map(p=>p.anchor?
          {anchor:p.anchor,error:p.error,title:p.title}:{hints:p.hints})}}))};
    const byPath=area=>keys.filter(k=>topics[k].path.startsWith(area+'/'));
    const groups=[
      ['all','book',t('全部指南','All guides'),t('全部','All'),keys],
      ['pricing','globe',t('订阅与价格','Plans & pricing'),t('订阅与价格','Pricing'),['prices','plans']],
      ['billing','mail',t('付款与账单','Payments & billing'),t('付款与账单','Billing'),['payment','paid']],
      ['codex','terminal',t('Codex 使用与排障','Using Codex'),'Codex',byPath('codex')],
      ['chatgpt','box',t('ChatGPT 故障','ChatGPT troubleshooting'),'ChatGPT',byPath('chatgpt')],
      ['api','bolt',t('API 报错','API errors'),'API',byPath('api')]
    ];
    const hints={
      prices:snap?t('查看五档订阅地图、未税月价和 App Store 标价','Compare five plans on a world map, plus web and App Store prices.'):t('核对网页月费、App Store 标价和税费','Check the web price, App Store listings and taxes.'),
      plans:t('对比付款方式、续费和取消入口','Compare payment options and find where to cancel.'),
      payment:t('排查拒付、验证失败和扣款限制','Check card limits and verification errors.'),
      paid:t('核对扣款记录，找回已购订阅','Check the charge and restore your subscription.'),
      reconnect:t('等待网络、发送请求失败，或重试到 5/5 才有回复','Waiting for network, error sending request or a late first reply.'),
      transport:t('检查启动方式、WSL 和本地文件夹','Check the launch mode, WSL and local folders.')
    };
    const rail='<aside id="guideIndex" class="catalogRail" hidden><div class="guideHead"><h2>'+t('指南分类','Categories')+'</h2></div>'+
      '<div class="guideFilters" role="group" aria-label="'+t('指南分类','Guide categories')+'">'+
      groups.map(([name,ico,title,compact,items])=>'<button type="button" data-group="'+name+'" aria-pressed="'+(name==='all')+'" aria-controls="guideRows">'+
        glyph(ico)+'<span class="wide">'+title+'</span><span class="narrow">'+compact+'</span><small>'+items.length+'</small></button>').join('')+'</div></aside>';
    const rows=groups.slice(1).flatMap(([name,,,,ids])=>ids.map(k=>{
      const page=topics[k];
      return '<a class="guideRow" href="'+link(k)+'" data-section="'+name+'">'+glyph(k==='paid'?'clock':page.icon)+
        '<span><b>'+esc(tr(page.short))+'</b><small>'+esc(page.hint?tr(page.hint):hints[k])+'</small></span>'+glyph('right')+'</a>';
    })).join('');
    const heading=t('ChatGPT 与 Codex 使用指南','ChatGPT &amp; Codex guides');
    const intro='<div class="mast"><div class="guideHero finder"><h1>'+heading+'</h1>'+fields+
      '<p id="localNote">'+glyph('shield')+t('仅在本机搜索，不上传也不保存输入内容','Local search. Nothing is sent or saved.')+'</p></div></div>';
    const results='<section id="results" hidden><h2 id="found" role="status"></h2><div id="hits"></div></section>';
    const db='<script type="application/json" id="catalog">'+JSON.stringify(records).replaceAll('<','\\u003c')+'</script>';
    const support='<section class="toolLink"><div><h2>'+t('还有其他报错？','Looking for another error?')+'</h2><p>'+
      t('排障工具收录 '+topicsHere.length+' 个问题、'+topicsHere.reduce((n,i)=>n+i.plans.length,0)+' 套步骤，支持离线搜索。','Search '+topicsHere.length+' issues offline or copy a support message.')+'</p></div>'+
      '<a class="openHelp" href="'+tool()+'">'+t('打开排障工具','Open the full tool')+glyph('arrow')+'</a></section>';
    return intro+'<div id="guidePanel" class="library">'+rail+'<div id="guideReader">'+results+
      '<section class="directory home"><div class="detailHead"><h2 id="categoryTitle">'+groups[0][2]+'</h2>'+download+'</div>'+
      '<div id="guideRows">'+rows+'</div></section>'+support+'</div></div>'+db;
  }
  const adURL=html.match(/href="(https:\/\/prodclub\.ai\/r\/[A-Za-z0-9]+)"/)?.[1];
  function detail(){
    const titleText=esc(tr(entry.title));
    // 在能容纳整句的屏幕上，优先按前后两句换行，保留英文报错的连续性。
    const heading=entry.tip&&!isEn?titleText.replace(/^(.+?[，？])(.+)$/u,'<span>$1</span><span>$2</span>'):titleText;
    function source(key,label){
      if(!entry.refs.includes(key))throw Error('Missing source for '+id+': '+key);
      return ext(referenceUrl(key),label);
    }
    const article=articles({t,esc,tool,builder,items,link,external:ext,snap,isEn,source,asset:name=>prefix+'assets/'+name})[id]();
    const sections=[...article.matchAll(/<section class="chapter" id="([a-z0-9-]+)">(?:<div class="storeSamples">)?<h2>([^<]+)<\/h2>/g)];
    const toc='<aside id="guideIndex"><div class="toc guideRail"><b>'+t('本页目录','On this page')+'</b>'+sections.map(([,k,label])=>'<a href="#'+k+'">'+label+'</a>').join('')+'<a href="#sources">'+t('参考来源','Sources')+'</a></div></aside>';
    const refs=entry.refs.map(k=>source(k,t(guides.sources[k][0],refEnglish[k]))).join('');
    const shortcuts=focus?'<nav class="jumpLinks" aria-label="'+t('直接查看','Jump to')+'">'+
      focus.links.map(([name,zh,en])=>'<a href="#'+name+'">'+t(zh,en)+'</a>').join('')+'</nav>':'';
    const finding=study?'<p class="studyLink"><a href="#'+study.anchor+'">'+esc(study.label)+'</a> '+esc(study.teaser)+'</p>':'';
    const related=entry.related.map(k=>'<a href="'+link(k)+'">'+esc(tr(topics[k].short))+glyph('right')+'</a>').join('');
    const tip=adURL&&entry.tip?'<div class="partnerTip" data-nosnippet><small>'+t('推广','Ad')+'</small>'+
      '<a href="'+adURL+'" target="_blank" rel="sponsored nofollow noopener noreferrer">'+t('需要 ChatGPT 订阅代充？去 ProdClub 看看','ChatGPT subscription top-ups at ProdClub')+glyph('out')+'</a></div>':'';
    const callout=adURL&&['prices','plans'].includes(id)?'<aside class="ad"><div>'+glyph('plane')+'<span>'+esc(shared.pitch[isEn?0:1])+'</span><small>'+t('推广','Ad')+'</small></div>'+
      '<a href="'+adURL+'" target="_blank" rel="sponsored nofollow noopener noreferrer">'+t('前往 ProdClub','Visit ProdClub')+glyph('out')+'</a></aside>':'';
    const crumbs='<div class="crumbs"><div><a href="'+url(locale)+'">'+glyph('left')+t('全部指南','All guides')+'</a>'+glyph('right')+
      '<span>'+esc(tr(entry.short))+'</span></div>'+download+'</div>';
    return crumbs+'<div id="guidePanel" class="reader">'+toc+'<div id="guideReader"><article><h1'+(focus?' id="article"':'')+'>'+heading+'</h1>'+
      '<p class="date">'+glyph('clock')+t('内容核对','Reviewed')+' <time datetime="'+modified+'">'+modified+'</time> · <span class="byline">'+brand+'</span></p><p class="lead">'+esc(tr(entry.lead))+'</p>'+shortcuts+finding+tip+article+
      '<section class="chapter" id="sources"><h2>'+t('参考来源','Sources')+'</h2><div class="refs">'+refs+'</div></section><div class="related"><b>'+t('继续阅读','Related guides')+'</b>'+related+'</div>'+callout+'</article></div></div>';
  }
  const content=id==='ip'?IP.render({t,glyph,link,ext,referral:adURL,check:html.match(/id="ipCheck"[^>]+href="([^"]+)"/)?.[1]}):
    id==='skills'?Skills.render(t,glyph,esc,Skills.catalog,adURL):entry?detail():home();
  const officialHelp=ext('https://help.openai.com/',t('官方帮助','OpenAI Help'));
  const footer='<footer><div class="wrap"><div class="footerRow"><div class="brand">'+glyph('logo')+wordmark+'</div>'+
    '<div class="footLinks"><button id="footInfo" type="button" aria-haspopup="dialog">'+how+'</button>'+
    '<a href="https://openai.com/policies/terms-of-use/" target="_blank" rel="noopener noreferrer">'+t('查看 OpenAI 使用条款 ','OpenAI terms ')+glyph('out')+'</a>'+
    '<button id="toTop" type="button">'+t('回到顶部 ','Back to top ')+glyph('arrow')+'</button></div></div>'+
    '<div class="footerMeta"><p id="footText">'+t('独立指南，与 OpenAI 无隶属关系。站内查询只在本机处理。','Independent guide, unaffiliated with OpenAI. Search stays on your device.')+'</p>'+
    '<!-- The site copyright notice excludes MPL-2.0 modules and third-party works. -->'+
    '<small>© 2026 '+wordmark+t('　·　保留所有权利','  ·  All rights reserved')+'</small></div></div>'+
    '<div class="landscape valley" aria-hidden="true"></div></footer>';
  const dialog='<dialog id="info" class="modal" aria-labelledby="infoTitle"><div class="sectionHead"><h2 id="infoTitle">'+how+'</h2>'+
    '<button class="iconBtn" type="button" data-close aria-label="'+t('关闭','Close')+'">'+glyph('x')+'</button></div><div id="infoBody">'+
    (id==='ip'?'<p>'+t('点击「去 ProdClub 免费检测」，在新标签页查看结果。关闭检测页或返回本页，按出口地区、网络类型和信任评分逐项核对。','Open ProdClub in a new tab to check your IP. Return here to interpret the exit region, network type and trust score.')+'</p>':'')+
    (id==='skills'?'<p>'+t('点击「复制安装提示词」，粘贴到 Codex 并发送。安装后，在新对话里试用示例。','Copy the install prompt and paste it into Codex. Check the source and permissions, then try an example in a new chat. Expand the prompt to review it first.')+'</p>':'')+
    '<p>'+t('在「使用指南」按 / 开始搜索。输入问题或粘贴报错，按回车打开第一条结果，按 Esc 清空。','Press / in Guides to search. Paste an error, press Enter to open the first result or Esc to clear it.')+'</p>'+
    '<p>'+t('下载离线版，双击文件就能排查问题、查看地图或生成提示词。','Open the offline file in a browser to troubleshoot, compare prices or build prompts.')+'</p>'+
    '<p><a href="'+link('prompts')+'">'+t('如何生成提示词和修改 AGENTS.md','How to build prompts and edit AGENTS.md')+' →</a></p>'+
    '<p class="guideActions">'+download+'<a href="'+tool()+'">'+t('返回问题排查','Back to help')+'</a>'+officialHelp+'</p></div></dialog>';
  // 文件预览内嵌样式，保证未支持原生视图过渡的浏览器也能生成翻页快照。部署后跨专题复用静态缓存。
  // In a local preview the stylesheet is inline, so resolve the art from the page instead.
  const skin=local?'<style id="skin">'+shared.css.replaceAll('url(valley-','url('+prefix+'assets/valley-')+'</style>':
    '<link id="skin" rel="stylesheet" href="'+prefix+'assets/site.css">';
  const early='<script>(()=>{let mode;try{mode=localStorage.getItem("jiaprice:theme")}catch{}document.documentElement.dataset.theme=mode==="dark"||mode!=="light"&&matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"})()</script>';
  return '<!doctype html>\n<html lang="'+languages[locale]+'" data-tool="guides"><head>\n'+
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">\n'+
    metadata+shared.favicon+early+skin+(id==='ip'?'<style>'+IP.style+'</style>':'')+
    '<script src="'+prefix+'assets/appearance.js" defer></script><script src="'+prefix+'assets/site.js" defer></script>\n'+
    '<noscript><style>.themeSwitch,#explain,#footInfo,#toTop,.guideSearch,#localNote{display:none!important}#main .guideHero{display:block}#main .guideHero h1{position:static;clip-path:none;width:auto;height:auto;font-size:20px;white-space:normal}#guidePanel.library{display:block}#guidePanel.library .directory{display:block}</style></noscript>'+
    '</head>\n<body data-guide="'+(id||'catalog')+'">'+shared.sprite+'<a class="skip" href="#main">'+t('跳至正文','Skip to content')+'</a>'+header+
    '<main id="main" class="wrap">'+content+'</main>'+footer+dialog+'</body></html>\n';
}

function output({base=defaultSite,local=false,inputs=readInputs()}={}){
  base=siteURL(base);
  const ctx={...inputs,base,local,shared:guideAppearance(inputs.html)};
  const files={};
  if(!local&&ctx.snap){
    const graphics={};
    for(const id of ['geometry','flags']){
      const raw=ctx.html.split('<script id="'+id+'" type="application/json">')[1]?.split('</script>')[0];
      if(!raw)throw Error('缺少地图资源 '+id);
      graphics[id]=JSON.parse(raw);
    }
    const data=JSON.stringify(graphics);
    files['assets/atlas.json']=data;
    ctx.atlasHash='sha256-'+createHash('sha256').update(data).digest('base64');
  }
  // Shared index content has its own review date. Updating an article alone does not change the directories.
  const indexModified=['2026-12-29',review,listings.reviewed,ctx.snap?.date||''].sort().at(-1);
  const entries=[];
  for(const [locale,key] of routes){
    const route=slug(locale,key);
    let s=renderPage(ctx,locale,key);
    if(!route&&!local)s=splitHome(s,files);
    if(local)s=s.replace('</head>','<meta name="robots" content="noindex,follow"></head>');
    files[route+'index.html']=s;
    const lastmod=key==='skills'||key==='ip'?topics[key].review:s.match(/<time datetime="([\d-]+)"/i)?.[1]||(route?indexModified:([indexModified,IP.topic.review].sort().at(-1)));
    entries.push('  <url><loc>'+base+route+'</loc><lastmod>'+lastmod+'</lastmod></url>');
  }
  files['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.join('\n')+'\n</urlset>\n';
  files['sitemap-codex.txt']=routes.filter(([,id])=>Object.hasOwn(codexFocus,id))
    .map(([lang,id])=>base+slug(lang,id)+'\n').join('');
  for(const file of ['codex-checks.json','codex-retries.json','codex-send-errors.json','codex-context.json','codex-instructions.json','codex-routes.json','codex-providers.json','codex-effort.json','codex-rule-edits.json','codex-compaction.json','codex-startup.json','codex-receipts.json','codex-busy.json','codex-resume.json'])files['assets/'+file]=read('site/'+file);
  files['robots.txt']='User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n';
  files['404.html']='<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>404 | EmberAI 万事屋</title><style>body{margin:16vh auto;padding:24px;max-width:560px;font:17px/1.7 system-ui;color:#182724}a{color:#047655}</style><h1>404 · 找不到这个页面</h1><p lang="en">This guide could not be found.</p><a href="'+(local?'./index.html':base)+'">返回首页 / Home</a>　<a href="'+(local?'./zh/index.html':base+'zh/')+'">中文指南</a>　<a lang="en" href="'+(local?'./en/index.html':base+'en/')+'">English guides</a></html>\n';
  // 旧 /tool/ 书签和下载地址继续可用。这个副本不单独收录。
  files['tool/index.html']=ctx.html.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="robots" content="noindex,follow"><meta name="ember-guides" content="'+(local?'local':'site')+'">');
  if(!local)files['assets/home.css']=ctx.html.match(/<style id="skin">([\s\S]*?)<\/style>/)[1];
  files['assets/site.css']=ctx.shared.css;
  files['assets/appearance.js']=ctx.shared.theme;
  // 搜索模块与站点脚本各自保留授权，合并后仍标明源码边界。
  files['assets/site.js']='/* BEGIN GUIDE SEARCH */\n'+read('tools/guide-search.cjs')+
    '\n/* END GUIDE SEARCH */\n'+read('site/codex-check.js')+'\n'+read('site/site.js');
  files['assets/ember.svg']=ctx.logo;
  for(const img of ['help','help-en','quality','quality-en','prompts','prompts-en']){
    const name='assets/'+img+'.png';
    files[name]=fs.readFileSync(path.join(root,name));
  }
  // 顶部与页尾分别使用两组原画，在线按需加载，离线版仍内嵌在文件里。
  for(const part of ['skyline','valley']){
    const start=ctx.html.indexOf('<div class="landscape '+part+'"');
    if(start<0)throw Error('找不到原画区域 '+part);
    const block=ctx.html.slice(start,ctx.html.indexOf('</div>',start));
    for(const mode of ['day','night']){
      const match=block.match(new RegExp('<img class="'+mode+'Art"[^>]* src="data:image/webp;base64,([^"]+)"'));
      if(!match)throw Error('缺少日夜原画 '+mode);
      files['assets/'+(part==='valley'?'valley-':'')+mode+'.webp']=Buffer.from(match[1],'base64');
    }
  }
  // Prevent a cached four-tab stylesheet or old copy handler from serving new markup.
  if(!local)for(const name of ['home.css','site.css','site.js']){
    const asset='assets/'+name;
    const hash=createHash('sha256').update(files[asset]).digest('hex').slice(0,16);
    for(const pair of routes){
      const path=slug(...pair)+'index.html';
      files[path]=files[path].replace(asset+'"',asset+'?v='+hash+'"');
    }
  }
  return files;
}
// Only the production Pages artifact gets an unlisted IndexNow proof. No network
// calls or URL submissions in the build. Keep the existing proof across deploys
// when configured. The generated fallback retains the original setup behavior.
function indexNowProof(env,base,local){
  if(local||env.GITHUB_ACTIONS!=='true'||env.GITHUB_REF!=='refs/heads/main'||
     env.GITHUB_REPOSITORY!=='Ember-Echo-hub/emberai-help-and-pricing'||siteURL(base)!==defaultSite)return {};
  const key=env.EMBER_INDEXNOW_PROOF||randomBytes(16).toString('hex');
  if(!/^[0-9a-f]{32}$/.test(key))throw Error('IndexNow 验证文件格式不正确');
  return {[key+'.txt']:key};
}
function build({local=false,base=process.env.PAGES_BASE_URL||process.env.SITE_URL||defaultSite,dir=path.join(root,local?'.preview':'_site')}={}){
  const files=output({local,base});
  if(require.main===module)Object.assign(files,indexNowProof(process.env,base,local));
  save(dir,files);
  return dir;
}
if(require.main===module){
  const local=process.argv.includes('--preview');
  if(process.env.GITHUB_ACTIONS==='true'&&!local&&!process.env.PAGES_BASE_URL&&!process.env.SITE_URL)throw Error('缺少真实 Pages 地址');
  console.log('已生成 '+routes.length+' 个首页与指南网址，另含离线工具与 404 页。'+build({local}));
}
module.exports={defaultSite,indexNowProof,slug,routes,readInputs,output,save,siteURL,build};
