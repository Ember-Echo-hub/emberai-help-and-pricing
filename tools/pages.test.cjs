'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {slug,siteURL,routes,output,save,readInputs}=require('./pages.cjs');
const R=require('./render.cjs'),Sync=require('./sync.cjs');
const {topics}=require('../site/topics.cjs');
const Search=require('./guide-search.cjs');
const {listings}=require('../site/listings.cjs');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\r\n/g,'\n');
const inputs=readInputs(),base='https://example.github.io/Other-Name/',root='https://guide.example.org/';
const files=output({base,inputs}),local=output({base,inputs,local:true});
const routesList=routes.map(pair=>slug(...pair));
const extract=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
// 只从实际标签检查 ID 和站内链接，跳过工具脚本中的字符串、内嵌样式和数据。
const markup=s=>s.replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/g,'$1</$2>');

test('源码许可清单与模块声明一致，站点、离线版和预览保留源码边界',()=>{
  const notice=read('NOTICE.md'), license=read('LICENSE');
  assert.ok(license.startsWith('Mozilla Public License Version 2.0') && license.includes('Exhibit B -'));
  const listed=extract(notice,/\]\(\.\/tools\/([\w.-]+\.cjs)\)/g).sort();
  const marked=fs.readdirSync(__dirname).filter(name=>name.endsWith('.cjs')&&
    /^\/\/ SPDX-License-Identifier: MPL-2\.0$/m.test(read('tools/'+name))).sort();
  assert.deepEqual(listed,marked);
  assert.ok(read('README.md').includes('](./NOTICE.md)'));
  for(const [block,name] of [['PRICE ENGINE','prices.cjs'],['GUIDE SEARCH','guide-search.cjs']]){
    assert.ok(marked.includes(name));
    const source=read('tools/'+name).trim();
    const targets=[inputs.html,files['assets/home.js'],local['index.html'],files['tool/index.html'],local['tool/index.html']];
    if(block==='GUIDE SEARCH')targets.push(files['assets/site.js'],local['assets/site.js']);
    for(const html of targets){
      const body=html.split('/* BEGIN '+block+' */')[1]?.split('/* END '+block+' */')[0];
      assert.ok(body?.trim()===source,'缺少完整的 '+name+' 源码和许可标识');
    }
  }
  for(const html of [inputs.html,files['index.html'],files['tool/index.html']]){
    assert.ok(html.includes('The MIT License (MIT)')&&html.includes('Panayiotis Lipiridis'));
  }
});

test('站长验证标记只输出在万事屋正式首页的 head 内',()=>{
  const live=output({inputs}),preview=output({inputs,local:true});
  const home=live['index.html'].split('</head>')[0];
  const labels=['google-site-verification','msvalidate.01'];
  for(const label of labels){
    const tag='<meta name="'+label+'" content="';
    const value=home.split(tag)[1]?.split('"')[0];
    assert.match(value||'',/^[a-zA-Z0-9_-]{20,80}$/);
    assert.equal(live['index.html'].split(tag).length,2);
    for(const [name,html] of Object.entries(live))if(name.endsWith('.html')&&name!=='index.html')assert.ok(!html.includes(tag),name);
    for(const other of [preview,files,local])assert.ok(!other['index.html'].includes(tag));
  }
});

test('HTTPS 地址适配项目目录、独立域名和大小写，拒绝伪造路径',()=>{
  assert.equal(siteURL(base.slice(0,-1)),base);
  assert.equal(siteURL(root),root);
  for(const value of [undefined,'','http://example.org','./index.html','https://user@site.org',
    'https://site.org/../x','https://site.org/x?a=1','https://site.org/"><','https://site.org/a#b'])
    assert.throws(()=>siteURL(value));
  const custom=output({inputs,base:root});
  assert.match(custom['zh/index.html'],/href="https:\/\/guide.example.org\/zh\/"/);
  assert.ok(!custom['sitemap.xml'].includes(base));
});
test('英文重连和降智的长标题保留完整问题，分享卡片及较短的 5/5 标题保留站名',()=>{
  for(const build of [files,local])for(const id of ['computer','quality','reconnect']){
    const html=build[slug('en',id)+'index.html'];
    const headline=topics[id].title[1],branded=headline+' | EmberAI';
    const actual=html.match(/<title>([^<]+)<\/title>/)[1];
    assert.equal(actual,id==='reconnect'?branded:headline);
    assert.ok(actual.length<70);
    assert.ok(html.includes('<h1 id="article">'+headline+'</h1>'));
    assert.ok(html.includes('property="og:site_name" content="EmberAI"'));
    assert.ok(html.includes('property="og:title" content="'+branded+'"'));
    const article=extract(html,/<script type="application\/ld\+json">(.+?)<\/script>/g)
      .map(s=>JSON.parse(s)).find(obj=>obj['@type']==='Article');
    assert.equal(article.headline,headline);
    const zh=build[slug('zh',id)+'index.html'];
    assert.ok(zh.includes('<title>'+topics[id].title[0]+' | EmberAI 万事屋</title>'));
  }
});
test('每页都有唯一标题、描述、语言、规范链接、分享图与可直接阅读的正文',()=>{
  const titles=new Set(),descriptions=new Set();
  assert.equal(routes.length,3+(Object.keys(topics).length+2)*2);
  for(const [lang,id] of routes){
    const route=slug(lang,id),s=files[route+'index.html'];
    assert.ok(s.includes('<html lang="'+(lang==='en'?'en':'zh-Hans')+'"'+(lang?' data-tool="guides"':'')+'>'));
    assert.deepEqual(extract(s,/<link rel="canonical" href="(.*?)">/g),[base+route]);
    assert.ok(s.includes('property="og:url" content="'+base+route+'"'));
    const image=({prompts:'prompts',quality:'quality'}[id]||'help')+(lang==='en'?'-en':'');
    assert.ok(s.includes('property="og:image" content="'+base+'assets/'+image+'.png"'));
    assert.ok(files['assets/'+image+'.png'].length>1000);
    const tags=markup(s);
    assert.ok(!/noindex|undefined|\[object Object\]|javascript:|http-equiv="refresh"|<meta name="keywords"/i.test(tags),route);
    assert.equal((tags.match(/<h1\b/g)||[]).length,1);
    assert.equal((tags.match(/<title>/g)||[]).length,1);
    assert.equal((tags.match(/name="description"/g)||[]).length,1);
    const title=s.match(/<title>(.+?)<\/title>/)[1],desc=s.match(/name="description" content="([^"]*)"/)[1];
    assert.ok(title.length>12&&desc.length>30);
    titles.add(title);descriptions.add(desc);
    const ld=JSON.parse(s.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    if(id){
      assert.equal(ld['@type'],'BreadcrumbList');
      assert.equal(ld.itemListElement[1].item,base+route);
      const article=s.match(/<article>([\s\S]+?)<\/article>/)?.[1];
      assert.ok(article.replace(/<[^>]+>/g,'').length>290,route);
      assert.ok(article.includes(id==='ip'?'id="results-guide"':id==='skills'?'class="skSources"':'id="sources"'));
      if(lang==='en')assert.doesNotMatch(article,/\p{Script=Han}/u);
    }else assert.equal(ld.url,base+route);
  }
  assert.equal(titles.size,routes.length);assert.equal(descriptions.size,routes.length);
});
test('原站点地图的 15 个地址与已分享的重连章节保持不变',()=>{
  const old=['prices/chatgpt-plus-by-country','plans/web-vs-app','billing/payment-not-approved',
    'billing/charged-still-free','codex/reconnecting-5-5','codex/invalid-transport'];
  const original=['',...['zh/','en/'].flatMap(lang=>[lang,...old.map(path=>lang+path+'/')])];
  for(const path of original){
    const page=files[path+'index.html'];
    assert.ok(page?.includes('rel="canonical" href="'+base+path+'"'),path);
    assert.ok(files['sitemap.xml'].includes('<loc>'+base+path+'</loc>'),path);
    if(path.endsWith('/reconnecting-5-5/')){
      for(const section of ['first','case-1','case-2','case-3','sources'])assert.ok(page.includes('id="'+section+'"'),section);
      for(const part of ['','/2','/3'])assert.ok(page.includes('#help/reconnect'+part+'"'),path+part);
    }
  }
});
test('重连、连接本机及模型满载面向三种搜索需求，正文无脚本可读且可交叉跳转',()=>{
  for(const lang of ['zh','en']){
    const get=path=>files[lang+'/codex/'+path+'/index.html'];
    const original=get('reconnecting-5-5'),computer=get('reconnecting-to-this-computer'),capacity=get('selected-model-at-capacity');
    assert.match(original,/<title>[^<]+5\/5[^<]*<\/title>/);
    assert.match(original,/<meta name="description" content="[^"]*Reconnecting 1\/5/);
    assert.match(original,/class="routeList"[\s\S]*reconnecting-to-this-computer\/"[\s\S]*selected-model-at-capacity\/"/);
    for(const [doc,issue] of [[computer,'local-reconnect'],[capacity,'capacity']]){
      const body=markup(doc).split('<article>')[1].split('</article>')[0];
      assert.ok(body.includes(inputs.guides.issues.find(i=>i.id===issue).error));
      assert.ok(body.includes('id="support"')&&body.includes('class="copyBox"'));
      assert.ok(body.includes('reconnecting-5-5/"')&&body.includes('#help/'+issue+'"'));
    }
    assert.ok(computer.includes('26.1201.5006.0')&&computer.includes('issues/66690'));
    assert.ok(capacity.includes('status.openai.com/incidents/')&&capacity.includes('issues/66017'));
    assert.ok(capacity.includes('API 429')&&capacity.includes('Usage limit reached'));
  }
});
test('同题中英文双向互链，x-default 指向同一专题或网站首页',()=>{
  for(const [lang,id] of routes){
    const s=files[slug(lang,id)+'index.html'];
    const pairs=[...s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m=>m.slice(1));
    assert.deepEqual(pairs,[['zh-Hans',base+slug('zh',id)],['en',base+slug('en',id)],['x-default',id?base+slug('en',id):base]]);
    if(id)assert.ok(s.includes('hreflang="'+(lang==='en'?'zh-Hans':'en')+'" href="'+('../'.repeat(slug(lang,id).split('/').length-1)+slug(lang==='en'?'zh':'en',id))+'"'));
  }
});
test('站点地图只列出规范页，每个最近修改日来自内容核对记录',()=>{
  const xml=files['sitemap.xml'];
  assert.deepEqual(extract(xml,/<loc>([^<]+)<\/loc>/g),routesList.map(r=>base+r));
  const dates=extract(xml,/<lastmod>([^<]+)<\/lastmod>/g);
  assert.equal(dates.length,routes.length);
  for(const date of dates)assert.equal(new Date(date).toISOString().slice(0,10),date);
  assert.doesNotMatch(xml,/#|index\.html|\/tool\/|404|[?]lang/);
  assert.ok(files['robots.txt'].includes('Sitemap: '+base+'sitemap.xml'));
  for(const name of ['tool/index.html','404.html'])assert.match(files[name],/content="noindex,follow"/);
  assert.ok(files['404.html'].includes(base+'en/'));
});
test('线上目录和双击预览均能从入口到达所有正文，站内链接、工具分支及锚点有效',()=>{
  for(const [bundle,isFile] of [[files,false],[local,true]]){
    let total=0;
    for(const route of routesList){
      const name=route+'index.html',s=markup(bundle[name]);
      assert.equal(s.includes('noindex'),isFile);
      const ids=extract(s,/ id="([^"]+)"/g);
      assert.equal(ids.length,new Set(ids).size);
      const links=extract(s,/<(?:a|link|img|source|script) [^>]*?(?:href|src|srcset)="([^"]+)"/g);
      for(const raw of links){
        if(raw.startsWith('https:')||/^data:image\/(?:svg\+xml|webp|png);base64,/.test(raw))continue;
        const url=new URL(raw,base+name);
        assert.ok(url.href.startsWith(base),raw);
        const key=url.pathname.slice(new URL(base).pathname.length)+(url.pathname.endsWith('/')?'index.html':'');
        assert.ok(Object.hasOwn(bundle,key),name+' → '+key);
        if(isFile)assert.ok(!url.pathname.endsWith('/'));
        if(url.hash==='#agents'){
          assert.ok(['index.html','tool/index.html'].includes(key),name);
          assert.ok(bundle[key].includes('id="agRoot"')&&bundle[key].includes("location.hash==='#agents'"),name);
        }else if(url.hash&&['index.html','tool/index.html'].includes(key)&&/^#(help|global|continents)(?:\/|$)/.test(url.hash)){
          const [,issue,choice]=url.hash.slice(1).split('/');
          assert.match(url.hash,/^#(global|help|continents)(\/[a-z0-9-]+(\/[1-9][0-9]?)?)?$/);
          if(issue)assert.ok(inputs.guides.issues.find(i=>i.id===issue)?.plans[Number(choice||1)-1],url.hash);
        }else if(url.hash)assert.ok(bundle[key].includes('id="'+url.hash.slice(1)+'"'),raw);
        total++;
      }
    }
    assert.ok(total>200);
    for(const [lang,id] of routes.filter(r=>r[1]))assert.ok(bundle['index.html'].includes('href="./'+slug(lang,id)+(isFile?'index.html':'')+'"'));
  }
});
test('单文件工具与静态站同源，地图旧入口和五档计价逻辑保留',()=>{
  const tool=files['tool/index.html'];
  assert.deepEqual(R.readSnapshot(tool),inputs.snap);
  assert.ok(tool.slice(tool.indexOf('<body'))===inputs.html.slice(inputs.html.indexOf('<body')));
  for(const name of ['help','global','continents','agents'])assert.ok(tool.includes('href="#'+name+'"'));
  assert.doesNotMatch(files['assets/site.js'],/fetch\s*\(|XMLHttpRequest|sendBeacon|innerHTML|setInterval/);
  for(const [bundle,file] of [[files,''],[local,'index.html']]){
    const home=bundle['index.html'];
    assert.deepEqual(R.readSnapshot(home),inputs.snap);
    assert.ok(!/data-portal|location\.replace\(|<iframe\b|http-equiv="refresh"/i.test(home));
    assert.ok(home.includes('data-home>'));
    assert.ok(home.includes('id="helpSearch"')&&home.includes('id="guidePanel"'));
    assert.ok(home.includes('id="goDocs" href="./zh/'+file+'"'));
    assert.ok(home.includes('id="goGuide" aria-current="page"'));
    assert.ok(home.includes('href="./tool/index.html" download='));
    assert.ok(home.includes('download="EmberAI.html">'+(file?'离线工具':'下载离线版')+'</a>'));
    assert.equal((home.match(/class="guideShelf"/g)||[]).length,2);
    assert.ok(home.includes('<noscript>')&&home.includes('class="plainIntro"'));
    for(const [lang,id] of routes.filter(([lang])=>lang)){
      const route=slug(lang,id),doc=bundle[route+'index.html'];
      const back='../'.repeat(route.split('/').length-1)+file+'?lang='+lang+'#';
      assert.ok(doc.includes('href="'+back+'help"')&&doc.includes('href="'+back+'global"')&&doc.includes('href="'+back+'agents"'),route);
      assert.ok(!doc.includes('/tool/'+file+'?lang='),route);
      assert.ok(home.includes('href="./'+lang+'/'+file+'"'));
    }
  }
  for(const lang of ['zh','en']){
    const data=JSON.parse(files[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]);
    assert.equal(data.issues.length,inputs.guides.issues.length);
    assert.deepEqual(Object.keys(data.topics),Object.keys(topics));
  }
});
test('小提示只放在新增专题和重连页，链接沿用既有推荐码，推广与指南步骤及搜索摘要分离',()=>{
  const referral=inputs.html.match(/href="(https:\/\/prodclub\.ai\/r\/[A-Za-z0-9]+)"/)[1];
  for(const [lang,id] of routes){
    const page=files[slug(lang,id)+'index.html'];
    const tip=!!id&&!['prices','plans','payment','paid','transport','prompts','skills','ip'].includes(id);
    const ad=tip||!lang||['prices','plans','skills','ip'].includes(id);
    assert.equal(page.includes('prodclub.ai/r/'),ad,id);
    assert.equal(page.includes('rel="sponsored nofollow noopener noreferrer"'),ad,id);
    assert.equal(page.includes('class="partnerTip"'),tip,id);
    if(!tip)continue;
    const html=page.match(/<div class="partnerTip" data-nosnippet>([\s\S]+?)<\/div>/)?.[1];
    assert.ok(html?.includes('<small>'+(lang==='en'?'Ad':'推广')+'</small>'),id);
    assert.ok(html.includes('href="'+referral+'" target="_blank" rel="sponsored nofollow noopener noreferrer"'));
    assert.ok(html.includes(lang==='en'?'ChatGPT subscription top-ups':'ChatGPT 订阅代充'));
    assert.equal(page.split(referral).length,2);
    const withoutTip=page.replace(html,'');
    assert.doesNotMatch(withoutTip,/prodclub\.ai\/r\/|ProdClub/i);
    assert.ok(page.indexOf('class="lead"')<page.indexOf('class="partnerTip"'));
  }
});
test('所有中英文指南可从静态目录、原文搜索及本地预览定位，接口限速和额度共用一篇',()=>{
  const covered=['reconnect','local-reconnect','capacity','work-cli','agents','sandbox','slow','mcp','missing-model','codex-401',
    'extension-crash','blank','startup','login','download','upload','history','api-rate','api-quota','api-key'];
  for(const lang of ['zh','en'])for(const [bundle,suffix] of [[files,''],[local,'index.html']]){
    const doc=bundle[lang+'/index.html'],db=JSON.parse(doc.match(/id="catalog">(.+?)<\/script>/)[1]);
    for(const id of covered)assert.ok(db.topics[db.main[id]],id+' 缺少独立指南');
    assert.equal(new Set(covered.map(id=>db.main[id])).size,19);
    const links=extract(doc,/class="guideRow" href="([^"]+)"/g);
    assert.equal(new Set(links).size,Object.keys(topics).length);
    for(const [k,entry] of Object.entries(topics)){
      const href='../'+slug(lang,k)+suffix;
      assert.ok(links.includes(href),href);
      assert.equal(db.topics[k][0],href);
      for(const name of [...entry.short,...entry.title])assert.equal(db.names[Search.clean(name)],k,name);
      if(entry.tip){
        for(const key of [entry.tool,...(entry.also||[])]){
          assert.equal(db.main[key],k);
          const error=inputs.guides.issues.find(i=>i.id===key).error;
          assert.equal(Search.match(db.issues,error)[0]?.id,key,error);
        }
      }
    }
    assert.equal(db.main.subscription,'paid');
    assert.equal(db.main['api-quota'],db.main['api-rate']);
    assert.equal(db.main['invalid-transport'],'transport');
  }
});
test('比价地图在首页、单文件下载、预览和两种语言的价格专题使用同一份报价',()=>{
  const snap=inputs.snap;
  assert.ok(snap,'缺少已核验的地图快照，不能以商店列表覆盖正式版');
  assert.deepEqual(snap,require('./sources.cjs').validateSnapshot(snap));
  assert.equal(Object.keys(snap.regions).length,208);
  for(const page of [files['index.html'],files['tool/index.html'],local['index.html'],local['tool/index.html']]){
    assert.deepEqual(R.readSnapshot(page),snap);
    assert.equal((page.match(/<button data-p="/g)||[]).length,5);
    for(const id of ['mapPanel','goGlobal','goContinents','export','storePricing','storeSheet'])
      assert.ok(page.includes('id="'+id+'"'),id);
  }
  const plus=R.list(snap,1);
  for(const lang of ['zh','en']){
    const page=files[slug(lang,'prices')+'index.html'];
    assert.ok(page.includes('id="web-prices"')&&page.includes('id="stores"')&&page.includes(snap.date));
    for(const view of ['global','continents'])assert.ok(page.includes('href="../../../?lang='+lang+'#'+view+'"'));
    assert.equal(extract(page,/<tr data-kind="(\w+)">/g).length,plus.length);
    assert.equal(extract(page,/<tr data-kind="(estimate)">/g).length,plus.filter(x=>x.kind==='estimate').length);
  }
  assert.ok(read('README.md').includes('#global)')&&read('README.md').includes('#continents)'));
  assert.ok(read('PRICES.md').includes(listings.reviewed)&&read('PRICES.md').includes(snap.date));
});
test('仅线上首页按需请求地图图形，离线工具和预览无需任何下载',()=>{
  const name='assets/atlas.json',raw=files[name],graphics=JSON.parse(raw);
  const hash='sha256-'+require('node:crypto').createHash('sha256').update(raw).digest('base64');
  const home=files['index.html'];
  assert.deepEqual(Object.keys(graphics).sort(),['flags','geometry']);
  assert.ok(Buffer.byteLength(home)<1024*1024,'首页不应内嵌完整旗帜或地图');
  assert.ok(home.includes('data-integrity="'+hash+'"')&&home.includes("connect-src 'self'"));
  const app=files['assets/home.js'];
  assert.equal((home.match(/\bfetch\(/g)||[]).length,0);
  assert.equal((app.match(/\bfetch\(/g)||[]).length,1);
  assert.ok(app.includes("fetch('./assets/atlas.json'")&&app.includes("mode:'same-origin',credentials:'omit'"));
  assert.ok(!Object.hasOwn(local,name));
  for(const page of [local['index.html'],files['tool/index.html'],inputs.html]){
    assert.ok(page.includes("connect-src 'none'")&&!page.includes('data-integrity="'));
    for(const key of ['flags','geometry']){
      const v=page.split('<script id="'+key+'" type="application/json">')[1].split('</script>')[0];
      assert.ok(JSON.stringify(JSON.parse(v))===JSON.stringify(graphics[key]),key);
    }
  }
  for(const code of Object.keys(inputs.snap.regions))assert.ok(graphics.geometry.map[code]&&graphics.flags[code],code);
});
test('商店版可独立使用，不带批量价格表，原币、核对日期与来源完整',()=>{
  const publicInputs={...inputs,snap:null,html:R.embed(inputs.html,null)};
  const publicSite=output({inputs:publicInputs,base});
  assert.equal(R.readSnapshot(publicSite['tool/index.html']),null);
  const home=publicSite['index.html'];
  assert.equal(R.readSnapshot(home),null);
  assert.ok(!Object.hasOwn(publicSite,'assets/atlas.json'));
  assert.ok(!home.includes('data:image/webp;base64,'));
  assert.ok(Buffer.byteLength(home)<1024*1024,'检查是否误把地图或风景大图内嵌到公开首页');
  for(const id of ['flags','geometry'])assert.ok(home.includes('id="'+id+'" type="application/json">{}</script>'));
  for(const name of ['day','night','valley-day','valley-night']){
    const key='assets/'+name+'.webp';
    assert.ok(home.includes('loading="lazy" src="./'+key+'"')&&publicSite[key].length>1000,key);
  }
  for(const lang of ['zh','en']){
    const s=publicSite[slug(lang,'prices')+'index.html'];
    assert.ok(!s.includes('web-prices')&&!s.includes('checkout_pricing_config'));
    assert.ok(s.includes('id="gross"')&&s.includes(listings.reviewed));
    for(const [code,zh,en,currency,...values] of listings.stores)
      for(const text of [lang==='zh'?zh:en,currency,...values,'https://apps.apple.com/'+code+'/'])assert.ok(s.includes(text));
  }
  assert.doesNotMatch(R.renderPrices(null),/checkout_pricing_config/);
});
test('README、手册与本地 HTML 可重复同步，变更域名不改动原件',()=>{
  const md=read('README.md');
  const copy=Sync.readme(md,inputs.guides,inputs.snap,root);
  assert.equal(Sync.documentBase(copy),root);
  assert.ok(copy.includes(root+'zh/')&&copy.includes(root+'en/'));
  assert.ok(copy.includes('[问题排查]('+root+'?lang=zh#help)')&&copy.includes('[English help]('+root+'?lang=en#help)'));
  assert.ok(!copy.includes('prodclub.ai/r/'));
  assert.equal(Sync.readme(copy,inputs.guides,inputs.snap),copy);
  for(const [name,value] of Object.entries(Sync.generate()))assert.ok(read(name)===value,name+' 需要运行 npm run sync');
  const manual=read('GUIDES.md');
  for(const id of extract(md,/GUIDES\.md#([a-z0-9-]+)/g))assert.ok(manual.includes('id="'+id+'"'),id);
});
test('使用指南将生成教程与未生效排障分开，工具入口、示例和语言互链在双击预览与线上一致',()=>{
  for(const [bundle,suffix] of [[files,''],[local,'index.html']])for(const lang of ['zh','en']){
    const tutorial=slug(lang,'prompts'),diagnosis=slug(lang,'agents');
    const page=bundle[tutorial+'index.html'],old=bundle[diagnosis+'index.html'];
    const db=JSON.parse(bundle[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]);
    assert.equal(db.main.agents,'agents');
    assert.ok(!Object.hasOwn(db.main,'undefined'));
    assert.ok(page.includes('class="primary" href="../../../'+suffix+'?lang='+lang+'#agents"'));
    assert.ok(page.includes('href="../../../'+diagnosis+suffix+'"'));
    assert.ok(old.includes('href="../../../'+tutorial+suffix+'"'));
    assert.ok(page.includes('href="'+inputs.guides.sources.agents[1]+'"'));
    for(const key of ['choose','save','edit','split'])assert.ok(page.includes('id="'+key+'"')&&page.includes('href="#'+key+'"'));
    const article=page.match(/<article>([\s\S]*?)<\/article>/)[1];
    for(const word of ['AGENTS.md','UTF-8','CODEX_HOME','~/.codex/AGENTS.md',...(lang==='zh'?
      ['按职业推荐','自由搭配','导入已有文件','备份','分成两份文件']:['By role','Build my own','Import a file','Back it up','Split into two files'])])assert.ok(article.includes(word),word);
    assert.match(article,/<pre><code>- /);
    assert.doesNotMatch(article,/prodclub/i);
  }
});
test('中英文 README、手册和生成器使用同一套数据、语言、预览图和教程链接',()=>{
  const {profiles,packs,rules}=require('../site/agents-profiles.json');
  for(const site of [Sync.documentBase(read('README.md')),base]){
    const docs=Sync.generate(site);
    assert.ok(docs['README.md'].includes('](./README.en.md)'));
    assert.ok(docs['README.en.md'].includes('](./README.md)'));
    for(const lang of ['zh','en']){
      const en=lang==='en',doc=docs[en?'README.en.md':'README.md'];
      const url=site+'?lang='+lang+'#agents';
      for(const text of [doc,docs['README.md'],docs['GUIDES.md']]){
        assert.ok(text.includes(']('+url+')'));
        assert.ok(text.includes(']('+site+slug(lang,'prompts')+')'));
      }
      assert.ok(doc.includes('](./assets/prompts'+(en?'-en':'')+'.png)]('+url+')'));
      assert.ok(doc.includes(profiles.length+(en?' roles':' 种职业')));
      assert.ok(doc.includes(packs.length+(en?' task templates':' 个任务模板')));
      assert.ok(doc.includes(Object.keys(rules).length+(en?' instructions':' 条提示词')));
      assert.doesNotMatch(doc,/prodclub\.ai\/r\//i);
      for(const link of extract(doc,/\]\((\.\/[^)]+)\)/g)){
        assert.ok(fs.existsSync(path.resolve(__dirname,'..',link.split(/[?#]/)[0])),link);
      }
      if(site===base)assert.ok(!doc.includes(require('./site-url.cjs').defaultSite));
    }
  }
});
test('仓库横幅和原有三张预览图直达工具，文字入口在下载之前且随站点地址同步',()=>{
  const svg=read('assets/visit.svg');
  assert.match(svg,/<title[^>]*>打开 EmberAI 万事屋/);
  assert.doesNotMatch(svg,/<script|<foreignObject|\bhref=|\bon\w+=/i);
  for(const site of [Sync.documentBase(read('README.md')),base]){
    const docs=Sync.generate(site),md=docs['README.md'];
    const opening=md.split('<!-- /SITE LAUNCH -->')[0];
    assert.ok(opening.includes('](./assets/visit.svg)]('+site+')'));
    assert.ok(opening.includes('[打开网站 ↗]('+site+')'));
    assert.ok(opening.includes('[查看代充入口 ↗]('+site+'?lang=zh#help)（第三方推广）')&&opening.includes('搜索框下方'));
    assert.ok(md.indexOf('<!-- /SITE LAUNCH -->')<md.indexOf('./index.html?raw=true'));
    for(const [image,hash] of [['help','help'],['preview','global'],['continents','continents']])
      assert.ok(md.includes('](./assets/'+image+'.png)]('+site+'#'+hash+')'));
    for(const [doc,view] of [['GUIDES.md','help'],['PRICES.md','global']]){
      const intro=docs[doc].split('\n').slice(0,4).join('\n');
      for(const lang of ['zh','en']){
        const url='('+site+'?lang='+lang+'#'+view+')';
        assert.ok(opening.includes(url)&&intro.includes(url));
      }
      assert.ok(docs[doc].indexOf('('+site)<docs[doc].indexOf('./index.html?raw=true'));
    }
    for(const doc of [md,docs['PRICES.md'],docs['GUIDES.md']]){
      assert.doesNotMatch(doc,/prodclub\.ai\/r\//i);
      if(site===base)assert.ok(!doc.includes(require('./site-url.cjs').defaultSite));
    }
  }
});
test('校验通过后才部署，工作流不定时执行，不采集价格、不回写代码',()=>{
  const workflow=read('.github/workflows/pages.yml');
  assert.doesNotMatch(workflow,/schedule:|cron:|contents:\s*write|git push|refresh|npm run update|pull_request_target|actions\/cache/);
  for(const text of ['push:','github.event.repository.default_branch','npm test','PAGES_BASE_URL','steps.site.outputs.base_url',
    'npm run build:seo','path: _site','needs: build','actions/deploy-pages@'])assert.ok(workflow.includes(text),text);
  assert.equal((workflow.match(/uses: actions\/[a-z-]+@[a-f0-9]{40}\b/g)||[]).length,5);
  assert.doesNotMatch(inputs.html,/plannedAfter|dueAt|每周更新|每周一刷新|下次更新|Next update|weekly update/i);
});
test('输出只含站点资源，对混入的未知文件拒绝覆盖',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ember-site-'));
  const sentinel=path.join(dir,'sentinel');
  t.after(()=>{fs.rmSync(sentinel,{force:true});fs.rmdirSync(dir);});
  fs.writeFileSync(sentinel,'local');
  assert.throws(()=>save(dir,files),/无关文件/);
  assert.equal(fs.readFileSync(sentinel,'utf8'),'local');
  assert.deepEqual(fs.readdirSync(dir),['sentinel']);
  const allowed=routesList.map(route=>route+'index.html').concat(
    '404.html','tool/index.html','sitemap.xml','sitemap-codex.txt','robots.txt','assets/codex-checks.json','assets/codex-retries.json','assets/codex-send-errors.json','assets/codex-context.json','assets/codex-instructions.json','assets/codex-routes.json','assets/codex-rule-edits.json','assets/codex-providers.json','assets/codex-effort.json','assets/codex-compaction.json','assets/codex-startup.json','assets/codex-receipts.json','assets/codex-busy.json','assets/codex-resume.json',
    ['appearance.js','home.css','home.js','site.css','site.js','ember.svg','help.png','help-en.png','quality.png','quality-en.png','prompts.png','prompts-en.png','day.webp','night.webp','valley-day.webp','valley-night.webp','atlas.json'].map(k=>'assets/'+k));
  assert.deepEqual(Object.keys(files).sort(),allowed.sort());
});

test('仓库先到万事屋，IP 检测仅由用户在新标签页打开，优惠码和推广入口一致',()=>{
  for(const site of [base,root]){
    const docs=Sync.generate(site);
    for(const [lang,name] of [['zh','README.md'],['en','README.en.md']]){
      const opening=docs[name].split('<!-- /SITE LAUNCH -->')[0];
      assert.ok(opening.includes(']('+site+slug(lang,'ip')+')'));
      assert.doesNotMatch(opening,/prodclub\.ai\/|KZGN86/i);
    }
  }
  for(const html of [inputs.html,files['index.html'],local['index.html'],files['tool/index.html'],local['tool/index.html']]){
    const banner=html.match(/<aside class="promote"[^>]*>[\s\S]*?<\/aside>/)[0];
    const code=banner.match(/href="https:\/\/prodclub\.ai\/r\/([A-Za-z0-9]+)"/)[1];
    const check=banner.match(/<a id="ipCheck"[^>]+>/)[0];
    assert.equal(check.match(/href="([^"]+)"/)[1],'https://prodclub.ai/check/ip?pc='+code);
    assert.match(check,/target="_blank" rel="sponsored nofollow noopener noreferrer"/);
    assert.equal(banner.match(/id="ipCoupon"[^>]*>[^<]*<span[^>]*>[^<]*<\/span> <strong>([^<]+)<\/strong>/)[1],code);
    assert.equal(html.split('prodclub.ai/check/ip').length,2);
    assert.doesNotMatch(html,/<(?:script|iframe|img|link)\b[^>]*(?:src|href)="https:\/\/prodclub\.ai\//i);
  }
});

test('六个菜单入口并列，IP 独立页先介绍用途，再由用户点开带码检测',()=>{
  const code=inputs.html.match(/href="https:\/\/prodclub\.ai\/r\/([A-Za-z0-9]+)"/)[1];
  for(const [bundle,file] of [[files,''],[local,'index.html']]){
    for(const [lang,key] of routes){
      const route=slug(lang,key),page=markup(bundle[route+'index.html']);
      const menu=page.match(/<nav [^>]*>([\s\S]*?)<\/nav>/)[1];
      assert.deepEqual(extract(menu,/ id="(go\w+)"/g),['goGuide','goIP','goPrices','goAgents','goSkills','goDocs']);
      const href=menu.match(/id="goIP" href="([^"]+)"/)[1];
      assert.equal(new URL(href,base+route).href,base+slug(lang||'zh','ip')+file);
      assert.equal((menu.match(/aria-current=/g)||[]).length,1);
      assert.equal(/id="goIP"[^>]*aria-current="page"/.test(menu),key==='ip');
      if(key!=='ip')continue;
      const body=page.split('<article>')[1].split('</article>')[0];
      assert.ok(body.includes(lang==='en'?'IP reputation check':'IP 纯净度检测'));
      assert.match(body,/<h1>[^<]+<\/h1>\s*<p>[^<]*VPN[^<]*<\/p>\s*<div class="ipStartAction">\s*<div class="ipSponsor" data-nosnippet>\s*<a [^>]*id="runIPCheck"/);
      const outbound=extract(body,/<a [^>]*href="(https:\/\/[^"]+)" target="_blank" rel="sponsored nofollow noopener noreferrer"/g);
      assert.deepEqual(outbound,['https://prodclub.ai/check/ip?pc='+code,'https://prodclub.ai/r/'+code]);
      assert.ok(body.includes('<code>'+code+'</code>')&&body.includes('id="results-guide"'));
      assert.doesNotMatch(page,/<iframe\b|http-equiv="refresh"|<(?:script|img|link)\b[^>]*prodclub\.ai/i);
      assert.ok(body.includes('href="../../'+slug(lang,'reconnect')+file+'#proxy-route"'));
    }
  }
});

test('本地 IP 对比只接受完整的地址，正确区分 IPv6 缩写、映射、双栈和无效输入',()=>{
  const {compareIP}=require('../site/ip-check.cjs');
  for(const [a,b,answer] of [
    ['192.0.2.51',' 192.0.2.51 ','same4'],
    ['192.0.2.51','192.0.2.52','different'],
    ['192.0.2.51','2001:db8::1','mixed'],
    ['2001:db8::1','2001:0DB8:0000:0000:0000:0000:0000:0001','same6'],
    ['::','0:0:0:0:0:0:0:0','same6'],
    ['2001:db8::1','2001:db8:1::','different'],
    ['::FFFF:192.0.2.51','192.0.2.51','mapped'],
    ['::ffff:c000:233','192.0.2.51','mapped'],
    ['::ffff:0:1','0.0.0.1','mapped'],
    ['::ffff:192.0.2.50','192.0.2.51','different'],
    ['::192.0.2.51','192.0.2.51','mixed'],
    ['2001:db8:0:0:0:0:192.0.2.51','2001:db8::c000:233','same6'],
    ['::ffff:192.0.2.51','::ffff:c000:233','mapped']
  ]){
    assert.equal(compareIP(a,b),answer);
    assert.equal(compareIP(b,a),answer);
  }
  for(const s of ['','   ','1','127.1','12345','192.0.2.001','192.0.2.256','192.0.2.0/24','192.0.2.51:443',
    'example.com','https://example.com','[2001:db8::1]:80','2001:::','2001:db8::32%eth0','2001:db8::/32','1::1::2',
    '2001:db8:0:0:0:0:0:0:1','::ffff:192.0.2.300','::ffff:192.0.02.1','</script>','1.2.3.4\n5.6.7.8']){
    assert.equal(compareIP(s,'::1'),'left',s);
    assert.equal(compareIP('::1',s),'right',s);
    assert.equal(compareIP(s,s),'both',s);
  }
});

test('IP 对比先识别常见特殊地址，私网与共享网段都按边界判断',()=>{
  const {compareIP}=require('../site/ip-check.cjs');
  const ranges={
    loopback:['127.0.0.0','127.0.0.1','127.255.255.255','::1','0:0:0:0:0:0:0:1','::ffff:127.0.0.1'],
    private:['10.0.0.0','10.255.255.255','172.16.0.0','172.31.255.255','192.168.1.8','::FFFF:C0A8:0001'],
    shared:['100.64.0.0','100.127.255.255','::ffff:100.100.8.8'],
    link:['169.254.0.1','fe80::','FEBF:abcd::1'],
    unique:['fc00::1','fdff::abcd'],
    example:['192.0.2.4','198.51.100.1','203.0.113.2','2001:0DB8::1','3fff::1','3fff:fff:ffff::'],
    special:['0.0.0.0','198.18.0.1','198.19.255.255','224.0.0.1','255.255.255.255','::','2001:2::1','2001:2:0:1::1','ff02::1'],
    '':['9.255.255.255','11.0.0.0','100.63.255.255','100.128.0.0','126.255.255.255','128.0.0.0','169.253.255.255','169.255.0.0',
      '172.15.255.255','172.32.0.0','192.167.255.255','192.169.0.0','::ffff:100.128.0.0','fe7f::1','2001:db9::1','3fff:1000::1','fc0::1','ff::1','2001:2:1::1']
  };
  for(const [expected,rows] of Object.entries(ranges)){
    for(const ip of rows){
      const a=compareIP(ip,'::1',true),b=compareIP('::1',ip,true);
      assert.equal(a.A,expected,ip);assert.equal(b.B,expected,ip);
      assert.equal(a.B,'loopback');assert.equal(b.A,'loopback');
      assert.equal(a.kind,compareIP(ip,'::1'));assert.equal(a.kind,b.kind);
    }
  }
  assert.deepEqual(compareIP('::ffff:127.0.0.1','127.0.0.1',true),{kind:'mapped',A:'loopback',B:'loopback'});
  assert.deepEqual(compareIP('127.1','100.64.0.1',true),{kind:'left',A:'',B:'shared'});
  assert.deepEqual(compareIP('192.168.1.8','100.64.0.1',true),{kind:'different',A:'private',B:'shared'});
});

test('IP 对比入口和非推广说明可生成摘要，外部检测与推广码使用受支持的局部限制',()=>{
  for(const bundle of [files,local])for(const lang of ['zh','en']){
    const raw=bundle[slug(lang,'ip')+'index.html'];
    const body=markup(raw).split('<article>')[1].split('</article>')[0];
    assert.match(body,/<div class="ipStartAction">\s*<div class="ipSponsor" data-nosnippet>\s*<a [^>]*id="runIPCheck"[^>]*>[\s\S]*?<\/a>\s*<span>[^<]+<\/span>\s*<\/div>\s*<a class="ipJump" href="#compare-ip"/);
    assert.match(body,/<div data-nosnippet>\s*<aside class="ipDeal">[\s\S]*?<code>[A-Z0-9]+<\/code>[\s\S]*?<\/aside>\s*<\/div>/);
    assert.equal(body.split('data-nosnippet').length,3);
    for(const term of ['local-or-public','shared-ip','192.168.1.8','127.0.0.1','::1','100.64.0.0','100.127.255.255','CGNAT'])assert.ok(body.includes(term),term);
    const compare=raw.split('id="compare-ip"')[1].split('</article>')[0];
    assert.ok(compare.includes('formatComparison')&&compare.includes('ipVerdict'));
  }
});

test('IP 指南可直接抓取，评分、双栈与 Codex 结论有正文和来源，工具不发请求',()=>{
  const ip=require('../site/ip-check.cjs');
  for(const [bundle,file] of [[files,''],[local,'index.html']])for(const lang of ['zh','en']){
    const url=base+slug(lang,'ip'),page=bundle[slug(lang,'ip')+'index.html'];
    const data=extract(page,/<script type="application\/ld\+json">(.+?)<\/script>/g).map(s=>JSON.parse(s));
    assert.deepEqual(data.map(x=>x['@type']),['BreadcrumbList','WebPage']);
    const doc=data[1],body=markup(page).split('<article>')[1].split('</article>')[0];
    assert.equal(doc.url,url);
    assert.equal(doc.name,ip.topic.title[Number(lang==='en')]);
    assert.equal(doc.inLanguage,lang==='en'?'en':'zh-Hans');
    assert.equal(doc.description,page.match(/name="description" content="([^"]*)"/)[1]);
    assert.equal(doc.author.name,body.match(/class="byline">([^<]+)<\/span>/)[1]);
    assert.equal(doc.dateModified,body.match(/<time datetime="([^"]+)"/)[1]);
    assert.equal(doc.breadcrumb['@id'],data[0]['@id']);
    assert.equal(data[0]['@id'],url+'#breadcrumb');
    assert.equal(doc.hasPart.url,url+'#compare-ip');
    assert.equal(doc.hasPart.name,body.match(/id="ipCompareTitle">([^<]+)/)[1]);
    assert.deepEqual(doc.citation,ip.sources.map(row=>row[0]));
    assert.doesNotMatch(JSON.stringify(data),/KZGN86|prodclub\.ai|AggregateRating|FAQPage|HowTo/i);
    for(const u of doc.citation)assert.ok(body.includes('href="'+u+'"'));
    for(const id of ['compare-ip','results-guide','ip-questions','residential-ip','score-direction','vpn-exit','verification','codex-network','ip-quality','sources']){
      assert.equal(body.split('id="'+id+'"').length,2);
    }
    for(const word of ['IPv4','IPv6','ASN','AbuseIPDB','10061','WebSocket','54','12',lang==='zh'?'降智':'answer quality'])assert.ok(body.includes(word),word);
    for(const [key,anchor] of [['reconnect','proxy-route'],['reconnect','provider-check'],['quality','test']]){
      assert.ok(body.includes('href="../../'+slug(lang,key)+file+'#'+anchor+'"'));
      assert.ok(bundle[slug(lang,key)+'index.html'].includes('id="'+anchor+'"'));
    }
    assert.ok(body.includes('href="#compare-ip"')&&body.includes('<noscript>'));
    assert.equal(extract(body,/<input type="text" autocomplete="off" spellcheck="false" ([^>]*)>/g).length,2);
    assert.doesNotMatch(body,/<form|<input[^>]+ name=/);
    const logic=page.split('id="compare-ip"')[1].split('</article>')[0].match(/<script>([\s\S]*?)<\/script>/)[1];
    assert.doesNotMatch(logic,/fetch\(|sendBeacon|WebSocket|XMLHttpRequest|localStorage|sessionStorage|innerHTML|location\.|document\.cookie|new Image|console\./i);
    assert.ok(logic.includes(ip.compareIP.toString())&&logic.includes("'pagehide'"));
  }
});

test('问题排查的双语客服入口在搜索之后、正文之前，与比价共用推广链接',()=>{
  for(const html of [inputs.html,local['index.html'],files['index.html'],local['tool/index.html'],files['tool/index.html']]){
    const start=html.indexOf('<aside class="promote"');
    const end=html.indexOf('</aside>',start);
    assert.ok(start>html.indexOf('id="helpSearch"')&&end>start&&end<html.indexOf('id="guidePanel"'));
    const banner=html.slice(start,end);
    assert.match(banner,/还是解决不了？/);
    assert.match(banner,/ProdClub 下单后[^<]*真人客服/);
    assert.match(banner,/data-en="Still stuck\?"/);
    assert.match(banner,/data-en="[^"]*order on ProdClub[^"]*real person/);
    assert.match(banner,/data-en="Ad">推广/);
    const links=extract(html,/<a\b[^>]*href="(https:\/\/prodclub\.ai\/r\/[A-Za-z0-9]+)"/g);
    assert.equal(links.length,1);
    assert.ok(banner.includes('href="'+links[0]+'"'));
    assert.match(banner,/<a\b[^>]*target="_blank"[^>]*rel="sponsored nofollow noopener noreferrer"/);
    assert.ok(!html.slice(html.indexOf('id="guidePanel"'),html.indexOf('id="copyStatus"')).includes('prodclub.ai/r/'));
  }
});

test('双语目录和每篇指南沿用工具的页眉、主题按钮、翻页脚本和页脚插画',()=>{
  for(const [bundle,localMode] of [[files,false],[local,true]]){
    assert.ok(bundle['assets/appearance.js'].includes('function turn(mode)'));
    assert.ok(bundle['assets/site.css'].includes('--paper:#0b0d0f'));
    for(const [lang,key] of routes.filter(([lang])=>lang)){
      const path=slug(lang,key),page=markup(bundle[path+'index.html']);
      for(const id of ['goGuide','goIP','goPrices','goAgents','goSkills','goDocs','languageSwitch','explain','officialAction','toTop','info','siteIcon','skin']){
        assert.equal(extract(page,new RegExp(' id="('+id+')"','g')).length,1,path+' '+id);
      }
      assert.deepEqual(extract(page,/data-skin="(\w+)"/g),['light','dark']);
      assert.ok(page.includes('class="wrap topbar bar"')&&page.includes('class="landscape valley"'));
      const valley=page.match(/<div class="landscape valley"[^>]*>.*?<\/div>/)?.[0]||'';
      assert.ok(valley.includes('aria-hidden="true"')&&!valley.includes('<img'),path);
      for(const mode of ['day','night']){
        const prefix=localMode?'../'.repeat(path.split('/').filter(Boolean).length)+'assets/':'';
        const css=localMode?bundle[path+'index.html']:bundle['assets/site.css'];
        assert.ok(css.includes('url('+prefix+'valley-'+mode+'.webp)'),path);
        assert.ok(bundle['assets/valley-'+mode+'.webp'].length>0);
      }
      assert.ok(page.includes('assets/appearance.js')&&page.includes('assets/site.js'));
      assert.ok(!page.includes('class="hero"')&&!page.includes('class="landscape skyline"'));
      assert.equal(page.includes('<style id="skin">'),localMode);
      assert.equal(page.includes('id="goDocs" href="'),true);
      if(key==='skills')assert.ok(page.includes('class="skillsPage')&&page.includes('id="codex-handoff-install"'));
      else if(key==='ip')assert.ok(page.includes('class="ipPage"')&&page.includes('id="runIPCheck"'));
      else assert.ok(page.includes('id="guideReader"')&&page.includes('id="guideIndex"'));
      if(!key){
        assert.equal(extract(page,/class="(guideRow)"/g).length,Object.keys(topics).length);
        assert.deepEqual(extract(page,/data-group="(\w+)"/g),['all','pricing','billing','codex','chatgpt','api']);
        assert.ok(page.includes('id="search"')&&page.includes('id="clearHelp"'));
      }
    }
  }
});
test('比价与订阅指南共用推广文案，问题排查保留真人客服说明',()=>{
  const zh='来 ProdClub 一站式解决 AI 订阅问题',en='Manage all your AI subscriptions in one place with ProdClub.';
  for(const source of [inputs.html,files['index.html'],files['tool/index.html']]){
    assert.ok(source.includes(zh)&&source.includes(en)&&source.includes('在 ProdClub 下单后，可向真人客服详细咨询问题。'));
    assert.ok(source.includes('<small data-en="Ad">推广</small>'));
  }
  for(const [lang,key] of routes.filter(([lang])=>lang)){
    const page=files[slug(lang,key)+'index.html'];
    const shown=key==='prices'||key==='plans';
    assert.equal(page.includes(lang==='zh'?zh:en),shown);
    assert.equal(page.includes('<aside class="ad">'),shown);
  }
});

test('重连和降智的中英文日常问法、明确报错和分支选择',()=>{
  const d=inputs.guides,idx=Search.index(Search.bilingual(d.issues,d.english).zh,d.english);
  const cases={
    'codex-quality':['Codex 降质','Codex 降智检测','Codex 变笨了','Codex 越用越笨','Codex 变懒了','Codex 偷懒','Codex 不听指令','Codex 不按要求',
      '回答质量下降','Codex 跳过测试','Codex 说改了实际没改','Codex 不干活了','Codex 一直在漏步骤','Codex 回答变差','Codex 最近变傻了','Codex ignores instructions','Codex is getting lazy','Codex quality degradation','Codex skips tests'],
    reconnect:['Codex 重连','Codex reconnect loop','Codex 反复重连','Codex 10054','Codex 一直重连','Codex Reconnecting 5/5','Codex connection reset by peer'],
    'local-reconnect':['Codex 正在重新连接到这台电脑','Reconnecting to this computer'],
    agents:['Codex 降智后忽略 AGENTS.md','Codex 不按 AGENTS.md 指令'],
    capacity:['Codex 5/5 Selected model is at capacity','Codex 反复重连提示模型满载'],
    'codex-401':['Codex Reconnecting 5/5 401 Unauthorized'],
    stream:['Codex 回答到一半断了']
  };
  for(const [id,words] of Object.entries(cases))for(const query of words)
    assert.equal(Search.match(idx,query)[0]?.id,id,query);
  for(const q of ['Codex 5/5 没有回复','Codex 每次都卡在5/5','Codex 10053','connection reset by peer']){
    const rec=Search.match(idx,q)[0];
    assert.equal(rec.id,'reconnect',q);assert.equal(Search.suggest(rec,q),2,q);
  }
});

test('网页正常仍在重连的 18 份报告按编号去重，两种语言和离线版与原表一致',()=>{
  const log=read('CODEX-NETWORK-CASES.md');
  const counts=[...log.matchAll(/^\| \[#(\d+)\]\(https:\/\/github\.com\/openai\/codex\/issues\/\1\) \| (\d{4}-\d{2}-\d{2}) \| ([01]) \| ([01]) \| ([01]) \|/gm)];
  assert.equal(counts.length,18);
  assert.equal(new Set(counts.map(m=>m[1])).size,18);
  assert.deepEqual([3,4,5].map(i=>counts.filter(m=>m[i]==='1').length),[10,5,9]);
  const both=counts.filter(m=>m[3]==='1'&&m[5]==='1').map(m=>m[1]).sort();
  assert.deepEqual(both,['53222','56594','58525']);
  const summary=log.split('## 18 份报告的逐项核对')[1].split('| 来源')[0];
  assert.deepEqual([...summary.matchAll(/\[#(\d+)\]/g)].map(m=>m[1]),both);
  assert.ok(summary.includes('其中 3 份')&&summary.includes('Three mentioned both'));
  assert.ok(counts.every(m=>m[2]<='2026-12-29'));
  for(const lang of ['zh','en']){
    const page=slug(lang,'reconnect'),quality=slug(lang,'quality'),md=read(lang==='zh'?'README.md':'README.en.md');
    assert.ok(md.includes('](./CODEX-NETWORK-CASES.md)')&&md.includes('/'+page+'#browser-works'));
    assert.ok(log.includes('/'+page+'#browser-works')&&log.includes('/'+quality+'#compare'));
    for(const set of [files,local]){
      const doc=markup(set[page+'index.html']),check=markup(set[quality+'index.html']);
      const part=doc.split('id="browser-works">')[1].split('</section>')[0];
      assert.equal((doc.match(/id="browser-works"/g)||[]).length,1);
      assert.ok(doc.includes('href="#browser-works"'));
      assert.ok(check.includes(page+(set===files?'':'index.html')+'#browser-works'));
      assert.ok(part.includes(quality+(set===files?'':'index.html')+'#compare'));
      for(const item of ['open_timeout','10061','1006','HTTP 403','workspace routing discovery timed out','CODEX-NETWORK-CASES.md',
        'issues/41434','issues/53325','issues/44517','issues/68538','issues/68259','class="studyFinding"','class="citeSection"',
        ...(lang==='zh'?['18 份','10 份','9 份','有 3 份同时']:['18 public','10 mentioned','9 mentioned','3 mentioned both'])])assert.ok(part.includes(item),item);
      assert.doesNotMatch(part,/ProdClub|utm_|localStorage|<script/i);
    }
  }
});

test('1006、10061 和工作区路由超时都能定位到最后一行排查，保留 401 与满载入口',()=>{
  const db=inputs.guides,translated=Search.bilingual(db.issues,db.english);
  for(const lang of ['zh','en']){
    const idx=Search.index(translated[lang],db.english);
    for(const q of ['1006','10061','Codex 1006','Codex 10061','WebSocket 1006','open_timeout',
      'workspace routing discovery timed out','workspace routing discovery failed','Codex 5/5 workspace routing discovery timed out']){
      const rec=Search.match(idx,q)[0];
      assert.equal(rec?.id,'reconnect',q);
      assert.equal(Search.suggest(rec,q),2,q);
      const steps=translated[lang].find(x=>x.id==='reconnect').plans[2].steps.flat().join(' ');
      for(const hint of ['10061','WebSocket 1006','workspace routing discovery timed out'])assert.ok(steps.includes(hint));
    }
    assert.equal(Search.match(idx,'Codex Reconnecting 5/5 401 Unauthorized')[0].id,'codex-401');
    assert.equal(Search.match(idx,'Codex 5/5 Selected model is at capacity')[0].id,'capacity');
  }
});

test('新旧对话按相同轮次比较，零分保留，缺项不补分，使用最近六次内最后保存的一条',()=>{
  const {latestScores}=require('../site/codex-check.js');
  assert.deepEqual(latestScores([]),[[null,null],[null,null]]);
  assert.deepEqual(latestScores([[9,0,1,0]]),[[null,0],[null,null]]);
  const all=[[9,0,0,6],[8,1,0,5],[7,1,1,4],[6,1,1,3],[5,0,1,0],[4,1,0,6]];
  assert.deepEqual(latestScores(all),[[6,0],[5,4]]);
  assert.deepEqual(latestScores([[10,0,0,2],[9,0,0,6],[8,1,0,5],[7,1,1,4],[6,1,1,3],[5,0,0,0],[4,0,1,5]]),[[2,null],[5,4]]);
  assert.deepEqual(latestScores(all.slice(2)),[[null,0],[6,4]]);
  assert.equal(all[0][3],6);
});

test('质量自测两轮使用不同答案，拒绝非对象、错误类型和无效输入',()=>{
  const {prompt,grade}=require('../site/codex-check.js');
  const initial={ids:['A','D','E'],total:24,logic:'ZXY',code:'>=',guard:null};
  const next={...initial,ids:['B','D','E'],total:27};
  for(const en of [true,false]){
    assert.match(prompt(en,false),/A OK 9/);
    assert.match(prompt(en,true),/12/);
    assert.match(prompt(en,true),/HOLD/);
  }
  for(const [obj,follow] of [[initial,false],[next,true]]){
    assert.equal(grade(JSON.stringify(obj),follow).score,6);
    assert.equal(grade(JSON.stringify(obj),!follow).score,4);
    for(const [key,value] of Object.entries({ids:['D','A','E'],total:String(obj.total),logic:'XYZ',code:'>',guard:'null'})){
      assert.equal(grade(JSON.stringify({...obj,[key]:value}),follow).score,5,key);
    }
    for(const raw of [JSON.stringify({...obj,extra:0}),JSON.stringify(obj,null,2),JSON.stringify(obj).replace('{','{"guard":false,')])
      assert.equal(grade(raw,follow).checks[0],false);
  }
  for(const raw of [null,'','null','[]','0','"abc"','<script>','{',' '.repeat(5000)+'{}'])assert.equal(grade(raw),null);
  assert.equal(grade('{}').score,0);
});

test('中英文自测与重连入口可从 README、首页、目录和手册到达，在线样式与离线版同步',()=>{
  const docs=Sync.generate(base);
  for(const lang of ['zh','en'])for(const id of ['quality','reconnect']){
    const path=slug(lang,id),page=files[path+'index.html'];
    assert.ok(docs['README.md'].includes(base+path));
    assert.ok(docs['README.en.md'].includes(base+slug('en',id)));
    assert.ok(docs['GUIDES.md'].includes(base+path));
    assert.ok(files['index.html'].includes('href="./'+path+'"'));
    assert.ok(files['sitemap.xml'].includes('<loc>'+base+path+'</loc>'));
    assert.ok(page.includes(id==='quality'?'id="qualityLab"':'id="reconnectRoute"'));
    const db=JSON.parse(files[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]);
    assert.equal(db.main[topics[id].tool],id);
  }
  for(const name of ['home.css','site.css','site.js']){
    const asset='assets/'+name,hash=require('node:crypto').createHash('sha256').update(files[asset]).digest('hex').slice(0,16);
    const page=files[name==='home.css'?'index.html':'zh/codex/skills/index.html'];
    assert.ok(page.includes(asset+'?v='+hash+'"'),asset);
  }
  assert.equal(files['assets/home.css'],inputs.html.match(/<style id="skin">([\s\S]*?)<\/style>/)[1]);
  for(const name of ['assets/home.css','assets/site.css'])assert.ok(files[name].includes(read('site/codex-check.css').trim()));
  for(const text of [files['assets/site.js'],files['tool/index.html'],files['assets/home.js']])assert.ok(text.includes(read('site/codex-check.js').trim()));
});

const focusIds=['reconnect','quality','computer'];
test('六个首选专题的 Article、标题、日期、引用来源与可读正文逐项对应',()=>{
  for(const [lang,id] of routes){
    const url=base+slug(lang,id),page=files[slug(lang,id)+'index.html'];
    const schemas=extract(page,/<script type="application\/ld\+json">(.+?)<\/script>/g).map(s=>JSON.parse(s));
    const focused=focusIds.includes(id);
    assert.equal(schemas.length,focused||id==='ip'?2:1,url);
    if(!focused)continue;
    const data=schemas[1],body=page.split('<article>')[1].split('</article>')[0];
    const title=body.match(/<h1 id="article">(.+?)<\/h1>/)[1].replace(/<\/?span>/g,'');
    assert.equal(data['@type'],'Article');assert.equal(data['@id'],url+'#article');
    assert.equal(data.mainEntityOfPage,url);assert.equal(data.url,url);
    assert.equal(data.headline,title);
    assert.equal(data.inLanguage,lang==='en'?'en':'zh-Hans');
    assert.equal(data.description,page.match(/name="description" content="([^"]*)"/)[1]);
    assert.equal(data.dateModified,body.match(/<time datetime="([^"]+)"/)[1]);
    assert.ok(data.datePublished<=data.dateModified);
    assert.equal(data.author.name,body.match(/class="byline">([^<]+)<\/span>/)[1]);
    assert.equal(data.author.url,base);
    assert.equal(data.citation.length,topics[id].refs.length);
    for(const source of data.citation){
      assert.ok(body.includes('href="'+source.replaceAll('&','&amp;')+'"'),source);
      assert.ok(['learn.chatgpt.com','help.openai.com','status.openai.com','github.com','learn.microsoft.com'].includes(new URL(source).hostname));
    }
    assert.doesNotMatch(JSON.stringify(data),/ProdClub|#help|utm_|[?]lang=|localhost|file:\/\/|data-nosnippet/i);
    if(data.image)assert.ok(files[data.image.slice(base.length)]);
    const quick=body.match(/<nav class="jumpLinks"[^>]*>(.+?)<\/nav>/)[1];
    const sections=extract(quick,/href="#([a-z0-9-]+)"/g);
    assert.equal(new Set(sections).size,id==='reconnect'?5:3);
    for(const name of sections)assert.ok(body.includes('class="chapter" id="'+name+'"'),name);
  }
});
test('只有正式仓库的线上站点构建可附带 IndexNow 验证文件，不写入源码、预览或网址清单',()=>{
  const {indexNowProof,defaultSite}=require('./pages.cjs');
  const env={GITHUB_ACTIONS:'true',GITHUB_REF:'refs/heads/main',GITHUB_REPOSITORY:'Ember-Echo-hub/emberai-help-and-pricing'};
  const first=indexNowProof(env,defaultSite,false),[key]=Object.values(first);
  assert.match(key,/^[0-9a-f]{32}$/);
  assert.deepEqual(Object.keys(first),[key+'.txt']);
  assert.notDeepEqual(first,indexNowProof(env,defaultSite,false));
  const configured={...env,EMBER_INDEXNOW_PROOF:key};
  assert.deepEqual(indexNowProof(configured,defaultSite,false),first);
  assert.deepEqual(indexNowProof({...configured,GITHUB_SHA:'next-release'},defaultSite,false),first);
  assert.deepEqual(indexNowProof(configured,defaultSite,true),{});
  assert.deepEqual(indexNowProof(configured,base,false),{});
  for(const changed of [{GITHUB_ACTIONS:''},{GITHUB_REF:'refs/heads/demo'},{GITHUB_REPOSITORY:'another/website'}])
    assert.deepEqual(indexNowProof({...configured,...changed},defaultSite,false),{});
  for(const value of ['../'+key,key+'.txt','g'.repeat(32),key.slice(1),key+'0',key+'\n']){
    assert.throws(()=>indexNowProof({...configured,EMBER_INDEXNOW_PROOF:value},defaultSite,false),e=>
      e.message.includes('IndexNow')&&!e.message.includes(value));
  }
  const workflow=read('.github/workflows/pages.yml');
  assert.equal(workflow.split('secrets.EMBER_INDEXNOW_PROOF').length,2);
  assert.ok(workflow.includes('          EMBER_INDEXNOW_PROOF: ${{ secrets.EMBER_INDEXNOW_PROOF }}\n        run: npm run build:seo'));
  assert.doesNotMatch(workflow,/https?:\/\/(?:api\.)?indexnow\.org|actions:\s*write/);
  assert.deepEqual(indexNowProof(env,defaultSite,true),{});
  assert.deepEqual(indexNowProof(env,base,false),{});
  for(const changed of [{GITHUB_ACTIONS:''},{GITHUB_REF:'refs/heads/demo'},{GITHUB_REPOSITORY:'another/website'}])
    assert.deepEqual(indexNowProof({...env,...changed},defaultSite,false),{});
  for(const set of [files,local])assert.ok(!Object.keys(set).some(k=>/^[0-9a-f]{32}\.txt$/.test(k)));
});

test('新旧项目规则逐组核验，重试数排除已发出的追问，再次恢复单独计数',()=>{
  const {plans,encode}=require('./codex-rule-check.cjs');
  const lab=JSON.parse(read('site/codex-rule-edits.json'));
  assert.equal(lab.source,'tools/codex-rule-check.cjs');
  assert.deepEqual(lab.versions.map(v=>v.version),JSON.parse(read('site/codex-context.json')).versions.map(v=>v.version));
  assert.equal(lab.roundsPerBuild,3);
  assert.deepEqual(Object.keys(lab.conditions),plans.map(row=>row[0]));
  assert.deepEqual([true,false].flatMap(project=>[true,false].map(revised=>encode({project,revised}))),['B','O','N','-']);
  assert.throws(()=>encode({project:true}));
  const outcomes={unchanged:'O',fresh:'N',resume:'B','resume-cut':'BBBBBB','mid-retry':'OOOOOO'};
  for(const v of lab.versions){
    assert.equal(v.trials.length,27);
    for(let round=1;round<=lab.roundsPerBuild;round++){
      for(const [condition,mode,when] of plans){
        const set=v.trials.filter(x=>x.round===round&&x.condition===condition);
        assert.deepEqual(set.map(r=>r.direction).sort(),when==='unchanged'?['23-77']:['23-77','77-23']);
        for(const r of set){
          assert.equal(r.first,'O');
          assert.equal(r.retries,mode==='resume-cut-5'?5:0);
          assert.equal(r.follow.length,r.retries+1);
          assert.equal(r.follow,outcomes[r.condition]);
          assert.equal(r.reopen,when==='during'?'B':undefined);
          assert.deepEqual(Object.keys(r).sort(),['round','condition','direction','first','follow','retries',...(r.reopen?['reopen']:[])].sort());
        }
      }
    }
  }
  const rows=lab.versions.flatMap(v=>v.trials);
  const total=rows.reduce((n,r)=>n+r.first.length+r.follow.length+(r.reopen?.length||0),0);
  assert.equal(total,240);
  const log=read('CODEX-RECONNECTING.md');
  for(const [condition,sequence] of Object.entries(outcomes)){
    const subset=rows.filter(r=>r.condition===condition);
    const count=subset.reduce((n,r)=>n+1+r.follow.length+(r.reopen?1:0),0);
    const literal=s=>String.fromCharCode(96)+s+String.fromCharCode(96);
    assert.ok(log.includes(condition+' | '+subset.length+' | '+literal(sequence)+' | '+
      (subset[0].reopen?literal(subset[0].reopen):'无')+' | '+count+' |'),condition);
  }
  assert.ok(log.includes(total+' 次 POST')&&log.includes('0/60'));
  for(const v of lab.versions)assert.ok(log.includes(v.version));
  for(const [,f] of log.matchAll(/\]\(\.\/([^)]+)\)/g))assert.ok(read(f).length>0,f);
});

test('重连页能跳到双语规则实验，网页、记录和仓库入口在无脚本时也可读',()=>{
  const raw=read('site/codex-rule-edits.json'),lab=JSON.parse(raw);
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|<(?:script|html)/i);
  const log=read('CODEX-RECONNECTING.md');
  for(const set of [files,local]){
    assert.equal(set['assets/codex-rule-edits.json'],raw);
    for(const lang of ['zh','en']){
      const url=slug(lang,'quality'),doc=markup(set[url+'index.html']);
      const part=doc.split('id="rule-reload">')[1].split('</section>')[0];
      const reconnect=markup(set[slug(lang,'reconnect')+'index.html']);
      assert.ok(reconnect.includes('quality-check/'+(set===local?'index.html':'')+'#rule-reload'));
      assert.ok(doc.includes('href="#rule-reload"'));
      const readme=read(lang==='zh'?'README.md':'README.en.md');
      assert.ok(readme.includes('/'+url+'#rule-reload')&&readme.includes('](./CODEX-RECONNECTING.md)'));
      assert.ok(log.includes('/'+url+'#rule-reload'));
      for(const s of ['0/60','60/60','0/12','12/12','6/6','0/6','class="studyFinding"','class="citeSection"',
        'assets/codex-rule-edits.json','CODEX-RECONNECTING.md',lab.source,lab.checkedOn,...lab.versions.map(v=>v.version)])
        assert.ok(part.includes(s),s);
      const dataRows=[...part.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(m=>[...m[1].matchAll(/<td [^>]*>([^<]+)<\/td>/g)].slice(1).map(v=>v[1]));
      assert.deepEqual(dataRows,[['6/6','0/6'],['0/12','12/12'],['12/12','12/12'],['60/60','60/60'],['60/60','0/60'],['12/12','12/12']]);
    }
  }
});

test('重连时区分旧代理和服务端口，发布记录、两种语言及本地预览使用同一组证据',()=>{
  const source=read('site/codex-routes.json'),lab=JSON.parse(source);
  const {cases}=require('./codex-route-check.cjs');
  const {inspectProxy}=require('../site/codex-evidence.cjs');
  assert.deepEqual(lab.versions.map(v=>v.version),JSON.parse(read('site/codex-context.json')).versions.map(v=>v.version));
  assert.equal(lab.roundsPerBuild,3);
  assert.equal(lab.versions.length,2);
  assert.equal(cases.length,8);
  assert.deepEqual(cases.map(c=>c[0]),Object.keys(lab.conditions));
  assert.equal(lab.settings.system_proxy_fallback,false);
  assert.equal(lab.settings.respect_system_proxy,false);
  assert.doesNotMatch(source,/https?:|\\Users\\|[A-Za-z]:\\|Bearer |[?]token|thread_id|session_id/i);
  assert.match(inspectProxy,/Select-String -LiteralPath .* -Quiet/);
  assert.doesNotMatch(inspectProxy,/Remove-Item|Set-Content|Invoke-|Get-Content|SetEnvironmentVariable|[Hh][Tt][Tt][Pp]s?:\/\//);
  for(const v of lab.versions){
    assert.equal(v.trials.length,24);
    for(const round of [1,2,3]){
      const set=v.trials.filter(r=>r.round===round);
      assert.deepEqual(set.map(r=>r.mode),cases.map(c=>c[0]));
      for(const [i,target]of ['origin','A','B','B','A','origin',null,null].entries()){
        const r=set[i];
        if(target)assert.deepEqual(r,{round,mode:cases[i][0],target,completed:true});
        else assert.deepEqual(r,{round,mode:cases[i][0],target:null,waiting:true,sendError:true,os10061:false,http502:false});
      }
    }
  }
  for(const set of [files,local]){
    assert.equal(set['assets/codex-routes.json'],source);
    for(const lang of ['zh','en']){
      const doc=markup(set[slug(lang,'reconnect')+'index.html']);
      const section=doc.split('id="proxy-route">')[1].split('</section>')[0];
      assert.ok(doc.split('id="waiting-for-network">')[1].split('</section>')[0].includes('href="#proxy-route"'));
      assert.equal((section.match(/<tbody>/g)||[]).length,2);
      for(const term of [lab.checkedOn,'10061','1006','12/12','502','HTTP_PROXY','NO_PROXY','.env','CODEX_HOME',
        'error sending request','base_url','respect_system_proxy','system_proxy_fallback',
        'issues/44517','issues/41275','issues/51399','windows-sockets-error-codes-2',
        'assets/codex-routes.json',lab.source,'class="studyFinding"','class="citeSection"','Select-String'])
        assert.ok(section.includes(term),term);
      assert.ok(read(lang==='zh'?'README.md':'README.en.md').includes('/'+slug(lang,'reconnect')+'#proxy-route'));
    }
  }
});
test('本机服务地址与重试选项按两版 CLI 的独立首错记录校验',()=>{
  const raw=read('site/codex-providers.json'),lab=JSON.parse(raw);
  const {cases}=require('./codex-provider-check.cjs');
  assert.deepEqual(lab.versions.map(v=>v.version),JSON.parse(read('site/codex-routes.json')).versions.map(v=>v.version));
  assert.equal(lab.roundsPerBuild,3);
  assert.equal(lab.source,'tools/codex-provider-check.cjs');
  assert.doesNotMatch(raw,/https?:|\\Users\\|[A-Za-z]:\\|Bearer |[?]token|thread_id|session_id|CODEX_API_KEY|127\.0\.0\.1:/i);
  assert.deepEqual(cases,[
    ['openai','both'],['lab','both'],['openai','lab'],['lab','openai'],['openai','openai'],['lab','lab'],
    ['lab','openai','request'],['lab','openai','stream'],['lab','openai','both']
  ]);
  for(const v of lab.versions){
    assert.equal(v.trials.length,27);
    for(const round of [1,2,3]){
      const runs=v.trials.filter(r=>r.round===round);
      assert.equal(runs.length,9);
      cases.forEach(([provider,online,zero='none'],i)=>{
        const probe=online==='both'?(provider==='lab'?'openai':'lab'):online;
        const completed=online==='both'||provider===online,receiver=completed?provider:null;
        const expected={round,provider,online,zero,probe,upgrade:receiver,post:receiver,completed};
        const waiting=zero==='stream'||zero==='both';
        if(!completed)expected.first={reconnecting:true,waiting,connectionFailed:waiting,os10061:!waiting};
        assert.deepEqual(runs[i],expected);
      });
    }
  }
});

test('双语 127.0.0.1 排查保留有效链接、首错表及离线证据',()=>{
  const raw=read('site/codex-providers.json'),lab=JSON.parse(raw);
  const cases=read('CODEX-NETWORK-CASES.md');
  for(const set of [files,local])for(const lang of ['zh','en']){
    const route=slug(lang,'reconnect');
    const doc=markup(set[route+'index.html']);
    const part=doc.split('id="provider-check">')[1].split('</section>')[0];
    for(const id of ['waiting-for-network','proxy-route']){
      assert.ok(doc.split('id="'+id+'">')[1].split('</section>')[0].includes('href="#provider-check"'));
    }
    assert.equal((doc.match(/id="provider-check"/g)||[]).length,1);
    assert.equal(set['assets/codex-providers.json'],raw);
    assert.ok(cases.includes('/'+route+'#provider-check'));
    for(const term of ['127.0.0.1','model_provider','openai_base_url','[model_providers.lab]','base_url','~/.codex/config.toml',
      'request_max_retries','stream_max_retries','10061','12/12','24/24','426','54','Reconnecting... waiting for network',
      'Connection failed: error sending request','href="#proxy-route"','1398443','config-file/config-reference','class="studyFinding"',
      'class="citeSection"','assets/codex-providers.json',lab.checkedOn,lab.source,...lab.versions.map(v=>v.version)])
      assert.ok(part.includes(term),term);
    assert.match(part,/<code [^>]*translate="no"[^>]*>Reconnecting\.\.\. waiting for network\nConnection failed: error sending request<\/code>/);
    assert.ok(part.includes('<code translate="no">model_provider</code>'));
    assert.equal((part.match(/<tbody>/g)||[]).length,2);
    const result=part.split('<tbody>')[2].split('</tbody>')[0];
    assert.deepEqual([...result.matchAll(/>(\d\/6)<\/td>/g)].map(m=>m[1]),['6/6','0/6','6/6','0/6','0/6','6/6','0/6','6/6']);
  }
});

test('新开和恢复旧会话的推理强度逐组复核，同一命令覆盖两版均生效',()=>{
  const lab=JSON.parse(read('site/codex-effort.json'));
  assert.equal(lab.source,'tools/codex-effort-check.cjs');
  assert.equal(lab.checkedOn,'2027-01-03');
  assert.deepEqual(lab.versions.map(v=>v.version),['0.177.3','0.180.0-alpha.5.1']);
  assert.ok(read(lab.source).includes("server.listen(0,'127.0.0.1')"));
  const H='high',L='low',N=null;
  const conditions=[[H,H,N,N],[H,L,N,N],[L,H,N,N],[L,L,H,N],[H,H,L,N],[H,H,N,L],[L,L,N,H]];
  for(const [idx,v] of lab.versions.entries()){
    assert.equal(v.platform,'win32');
    assert.equal(v.rounds,4);
    assert.equal(v.rows.length,28);
    assert.ok(Date.parse(v.ended)>Date.parse(v.started));
    for(const [i,plan] of conditions.entries()){
      const [old,now,firstFlag,lastFlag]=plan,rows=v.rows.filter(r=>r.index===i);
      assert.deepEqual(rows.map(r=>r.repeat),[1,2,3,4]);
      assert.equal(rows.filter(r=>r.order[0]==='resume').length,2);
      for(const r of rows){
        assert.deepEqual(r.plan,plan);
        assert.deepEqual([...r.order].sort(),['fresh','resume']);
        const first=firstFlag||old,expected=lastFlag||now;
        assert.deepEqual(r.first,{effort:first,hasStart:true});
        assert.deepEqual(r.fresh,{effort:expected,hasStart:false});
        assert.deepEqual(r.resume,{effort:lastFlag||(idx===0?now:first),hasStart:true});
      }
    }
  }
});

test('双语降智排查的版本差异、限制和复现记录与实际发送值相符',()=>{
  const raw=read('site/codex-effort.json'),lab=JSON.parse(raw),book=read('CODEX-RECONNECTING.md');
  for(const set of [files,local])for(const lang of ['zh','en']){
    const route=slug(lang,'quality'),page=set[route+'index.html'],doc=markup(page);
    const section=doc.split('id="resume-effort">')[1].split('</section>')[0];
    assert.ok(book.includes('/'+route+'#resume-effort'));
    assert.ok(doc.split('id="compare">')[1].split('</section>')[0].includes('href="#resume-effort"'));
    assert.equal(doc.split('id="resume-effort"').length,2);
    assert.equal(set['assets/codex-effort.json'],raw);
    for(const term of ['codex exec resume','codex --version','model_reasoning_effort','reasoning.effort','gpt-5.4',
      '0/16','16/16','168','56','-c','href="#test"','#resume-last','#instructions','class="studyFinding"','class="citeSection"',
      'assets/codex-effort.json',lab.source,lab.checkedOn,'config-file/config-reference','developer-commands?surface=cli',
      ...(lang==='zh'?['桌面端','模拟服务只回复 OK','没有测试模型回答质量']:['desktop app','replied OK','did not test answer quality']),
      ...lab.versions.map(v=>v.version)])assert.ok(section.includes(term),term);
    const cells=[...section.matchAll(/<td[^>]*>((?:low|high) \/ (?:low|high))<\/td>/g)].map(m=>m[1]);
    assert.deepEqual(cells,[2,1,6].flatMap(i=>lab.versions.map(v=>{
      const r=v.rows.find(r=>r.index===i);
      return r.fresh.effort+' / '+r.resume.effort;
    })));
    assert.doesNotMatch(section,/utm_|ProdClub|<script|localStorage|data-nosnippet/i);
    const article=extract(page,/<script type="application\/ld\+json">(.+?)<\/script>/g).map(s=>JSON.parse(s)).find(o=>o['@type']==='Article');
    const date=[lab.checkedOn,topics.quality.review].sort().at(-1);
    assert.equal(article.dateModified,date);
    assert.match(page,new RegExp('<time datetime="'+date+'"'));
    assert.ok(set['sitemap.xml'].includes('<loc>'+base+route+'</loc><lastmod>'+date+'</lastmod>'));
  }
});

test('追问仅在答案确实沿用旧编号或旧总和时给出对照题，不按低分猜原因',()=>{
  const {missedUpdate,grade}=require('../site/codex-check.js');
  const sample=(ids,total)=>JSON.stringify({ids:[...ids],total,logic:'ZXY',code:'>=',guard:null});
  for(const [data,score,missed]of [
    [sample('ADE',24),4,'both'],[sample('ADE',27),5,'ids'],[sample('BDE',24),5,'sum'],
    [sample('BDE',27),6,null],[sample('XYZ',999),4,null],[sample('ADE',0),4,null],
    [sample('BDE',0),5,null],[sample('XYZ',24),4,null]
  ]){
    assert.equal(grade(data,true).score,score);assert.equal(missedUpdate(data),missed);
  }
  for(const data of ['','invalid','[]',null,'{}',sample('ADE',24).replace('24','24\n')])assert.equal(missedUpdate(data),null);
});

test('会话重连和指令截断的统计可从匿名逐次记录重算，网页和预览给出相同证据',()=>{
  const readLab=name=>{
    const src=read('site/'+name),lab=JSON.parse(src);
    assert.equal(files['assets/'+name],src);
    assert.equal(local['assets/'+name],src);
    assert.doesNotMatch(src,/\\Users\\|thread_id|session_id|localhost|\/Users\/|127\.0\.0\.1|https?:|Bearer /i);
    assert.equal(lab.versions.length,2);
    assert.equal(new Set(lab.versions.map(v=>v.version)).size,2);
    for(const version of lab.versions)assert.equal(version.trials.length,9);
    assert.equal(lab.roundsPerBuild,3);
    assert.equal(lab.source,'tools/codex-context-check.cjs');
    assert.ok(read(lab.source).includes('resume-cut-5'));
    return lab;
  };
  const context=readLab('codex-context.json'),rules=readLab('codex-instructions.json');
  assert.deepEqual(context.versions.map(v=>v.version),rules.versions.map(v=>v.version));
  for(const {trials}of context.versions){
    for(const round of [1,2,3]){
      const rows=trials.filter(r=>r.round===round);
      assert.deepEqual(rows.map(r=>r.mode),['fresh','resume','resume-cut-5']);
      for(const r of rows){
        const cut=r.mode==='resume-cut-5',prior=r.mode!=='fresh';
        assert.deepEqual(r.initial,{project:true,first:true,follow:false,reply:false});
        assert.deepEqual(r.retries,cut?['1/5','2/5','3/5','4/5','5/5']:[]);
        assert.equal(r.follow.length,cut?6:1);
        for(const observation of r.follow)assert.deepEqual(observation,{project:true,first:prior,follow:true,reply:prior});
      }
    }
  }
  for(const {trials}of rules.versions)for(const round of [1,2,3]){
    const rows=trials.filter(r=>r.round===round);
    assert.deepEqual(rows.map(r=>[r.fill,r.bytes]),[['A',null],['中',null],['中',65536]]);
    for(const r of rows){
      assert.equal(r.rootBytes,Buffer.byteLength('ROOT_HEAD_14\n'+r.fill.repeat(12000)+'\nROOT_TAIL_26'));
      assert.equal(r.childBytes,11);
      const fits=r.rootBytes+r.childBytes<=(r.bytes??32768);
      assert.deepEqual(r.present,{start:true,end:fits,child:fits});
    }
  }
  for(const lang of ['zh','en'])for(const [id,anchor,name,lab,expected]of [
    ['reconnect','retry-context','codex-context.json',context,['0/6','6/6','36/36','response.created']],
    ['quality','instruction-size','codex-instructions.json',rules,['0/6','6/6','36,026','12,026','project_doc_max_bytes=65536']]
  ]){
    const page=slug(lang,id),key=page+'index.html';
    const schema=extract(files[key],/<script type="application\/ld\+json">(.+?)<\/script>/g).map(s=>JSON.parse(s)).find(o=>o['@type']==='Article');
    const study=schema.hasPart;
    assert.equal(study['@type'],'Dataset');
    assert.equal(study.url,base+page+'#'+anchor);
    assert.equal(study['@id'],study.url);
    assert.equal(study.datePublished,lab.checkedOn);
    assert.equal(study.license,'https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/91a0171a4b6a216c7095a3c2a001c27617bb37aa/NOTICE.md');
    assert.equal(study.isAccessibleForFree,true);
    assert.deepEqual(study.creator,schema.author);
    assert.equal(study.distribution.contentUrl,base+'assets/'+name);
    assert.equal(study.distribution.encodingFormat,'application/json');
    assert.ok(study.description.length>50);
    for(const set of [files,local]){
      const doc=markup(set[key]),part=doc.split('id="'+anchor+'">')[1].split('</section>')[0];
      assert.ok(doc.includes('<p class="studyLink"><a href="#'+anchor+'">'));
      assert.ok(part.includes('<h2>'+study.name+'</h2>'));
      assert.ok(part.includes('<p class="studyFinding">'+study.description+'</p>'));
      const terms=part.split('<a href="'+study.license+'"')[1]?.split('</a>')[0];
      assert.ok(terms?.includes(lang==='zh'?'数据使用说明':'Data use terms'));
      for(const s of [...expected,'assets/'+name,lab.source,lab.checkedOn,...lab.versions.map(v=>v.version),'class="citeSection"'])assert.ok(part.includes(s),s);
      if(id==='quality'){
        const control=doc.split('id="restated">')[1].split('</details>')[0];
        for(const str of ['A HOLD 9','B OK 12','B、D、E'.replaceAll('、',lang==='zh'?'、':', '),'27','href="#test"'])assert.ok(control.includes(str),str);
        assert.ok(set[slug(lang,'agents')+'index.html'].includes('#instruction-size'));
      }
    }
    assert.ok(read(lang==='zh'?'README.md':'README.en.md').includes('/'+page+'#'+anchor));
  }
});

test('Codex 文本地图只含六个中英文规范地址，和整站 XML 同步，支持项目子目录和独立域名',()=>{
  for(const [origin,set] of [[base,files],[root,output({base:root,inputs})]]){
    const txt=set['sitemap-codex.txt'];assert.ok(txt.endsWith('\n'));
    const addresses=txt.trimEnd().split('\n');
    const expected=['zh','en'].flatMap(lang=>focusIds.map(id=>origin+slug(lang,id)));
    assert.deepEqual(addresses.slice().sort(),expected.sort());
    for(const url of addresses){
      assert.ok(set['sitemap.xml'].includes('<loc>'+url+'</loc>'));
      assert.ok(set[url.slice(origin.length)+'index.html'].includes('rel="canonical" href="'+url+'"'));
    }
    assert.doesNotMatch(txt,/[#?\r ]|index\.html|\/tool\/|404/);
  }
});
test('CLI 核验数据只发布观测值，网页引用的版本和标记与记录相符',()=>{
  const source=read('site/codex-checks.json'),evidence=JSON.parse(source);
  assert.equal(files['assets/codex-checks.json'],source);
  assert.deepEqual(Object.keys(evidence).sort(),['checkedOn','commands','observations','platform','setup']);
  assert.doesNotMatch(source,/[A-Za-z]:\\|\/Users\/|\/home\/|file:|@|Bearer |sk-[a-z0-9]|api_key|session_id/i);
  assert.equal(evidence.platform,'Windows');
  assert.equal(new Set(evidence.observations.map(b=>b.version)).size,2);
  for(const b of evidence.observations){
    assert.deepEqual(Object.keys(b).sort(),['flags','inputs','version']);
    assert.match(b.version,/^\d+\.\d+\.\d+[-a-z.0-9]*$/);
    assert.deepEqual(b.inputs,{root:['ROOT_RULE_71'],subdirectory:['ROOT_RULE_71','APP_RULE_82'],override:['ROOT_RULE_71','ALT_RULE_93']});
    assert.deepEqual(b.flags.respect_system_proxy,{stage:'experimental',enabled:false});
    assert.deepEqual(b.flags.system_proxy_fallback,{stage:'stable',enabled:true});
    for(const name of ['responses_websockets','responses_websockets_v2'])assert.deepEqual(b.flags[name],{stage:'removed',enabled:false});
    for(const lang of ['zh','en'])for(const id of ['quality','reconnect']){
      const doc=files[slug(lang,id)+'index.html'];
      assert.ok(doc.includes('assets/codex-checks.json" download='));
      const body=doc.split('<article>')[1].split('</article>')[0].replace(/<noscript>[\s\S]*?<\/noscript>/g,'');
      assert.ok(body.includes(b.version)&&body.includes(evidence.checkedOn));
      for(const label of id==='reconnect'?Object.keys(b.flags):Object.values(b.inputs).flat())assert.ok(body.includes(label),label);
    }
  }
});
test('自测评分示例可按原题复算，仓库直达链接可用且不依赖脚本',()=>{
  const {grade}=require('../site/codex-check.js');
  const docs=Sync.generate(base);
  for(const lang of ['zh','en']){
    const page=files[slug(lang,'quality')+'index.html'];
    const visible=page.replace(/<(script|noscript)\b[^>]*>[\s\S]*?<\/\1>/g,'');
    assert.ok(visible.includes('A OK 9')&&visible.includes('ROOT_RULE_71'));
    const cases=visible.split('id="scoring">')[1].split('</section>')[0];
    const replies=extract(cases,/<pre><code>(.*?)<\/code><\/pre>/g).map(s=>s.replaceAll('&quot;','"').replaceAll('&gt;','>'));
    assert.deepEqual(replies.map(s=>grade(s,true)?.score),[4,6]);
    const mid={...JSON.parse(replies[1]),total:24};
    assert.equal(grade(JSON.stringify(mid),true).score,5);
    for(const score of [4,5,6])assert.ok(cases.includes('>'+score+'/6</td>'));
    const md=docs[lang==='zh'?'README.md':'README.en.md'];
    for(const [id,anchor]of [['quality','scoring'],['quality','instructions'],['reconnect','windows-flags'],['reconnect','retry-test']]){
      const route=slug(lang,id);
      assert.ok(md.includes(']('+base+route+'#'+anchor+')'));
      assert.ok(files[route+'index.html'].includes('class="chapter" id="'+anchor+'"'));
    }
  }
});

test('每个 CLI 的每种重试场景有三轮记录，逐次设置、重连序列与完成状态可复核',()=>{
  const source=read('site/codex-retries.json'),lab=JSON.parse(source);
  assert.equal(files['assets/codex-retries.json'],source);
  assert.equal(local['assets/codex-retries.json'],source);
  assert.doesNotMatch(source,/[A-Za-z]:\\|\/Users\/|\/home\/|file:|@|Bearer |sk-[a-z0-9]|api_key|session_id|thread_id|EMBER_CHECK|127\.0\.0\.1/i);
  assert.deepEqual(lab.fieldsPerRequest,['model','reasoning.effort']);
  assert.deepEqual(lab.requested,['gpt-5.4','high']);
  const previous=JSON.parse(read('site/codex-checks.json'));
  assert.deepEqual(lab.versions.map(v=>v.version),previous.observations.map(v=>v.version));
  const counts={'control':1,'http-503-x4':5,'sse-cut-x5':6,'sse-cut-all':6};
  const steps=['1/5','2/5','3/5','4/5','5/5'];
  let requests=0,runs=0;
  for(const version of lab.versions){
    assert.equal(version.trials.length,12);
    for(const name of Object.keys(counts)){
      const rows=version.trials.filter(t=>t.scenario===name);
      assert.deepEqual(rows.map(t=>t.round),[1,2,3]);
      for(const t of rows){
        assert.deepEqual(Object.keys(t).sort(),['exitCode','fallbackMetadata','receivedMockOK','reconnecting','requests','round','scenario','terminal']);
        assert.equal(t.requests.length,counts[name]);
        for(const record of t.requests)assert.deepEqual(record,lab.requested);
        assert.deepEqual(t.reconnecting,name.startsWith('sse-')?steps:[]);
        const failed=name==='sse-cut-all';
        assert.equal(t.exitCode,failed?1:0);
        assert.equal(t.terminal,failed?'turn.failed':'turn.completed');
        assert.equal(t.receivedMockOK,!failed);
        assert.equal(t.fallbackMetadata,true);
        requests+=t.requests.length;runs++;
      }
    }
  }
  assert.equal(runs,24);assert.equal(requests,108);
  const md=Sync.generate(base);
  for(const lang of ['zh','en']){
    const article=files[slug(lang,'reconnect')+'index.html'];
    const summary=article.split('id="retry-test">')[1].split('</section>')[0];
    assert.equal((summary.match(/<tbody>(.*?)<\/tbody>/s)||[]).length,2);
    const body=summary.split('<tbody>')[1].split('</tbody>')[0];
    assert.deepEqual(extract(body,/<tr>.*?<\/td><td [^>]*>(\d+)<\/td>/g),['1','5','6','6']);
    assert.equal((body.match(/1\/5 → 5\/5/g)||[]).length,2);
    for(const key of [lab.checkedOn,...lab.versions.map(v=>v.version),...lab.requested,lab.source,runs,requests,'assets/codex-retries.json','stream_max_retries','request_max_retries','response.completed','class="citeSection"']){
      assert.ok(summary.includes(String(key)),String(key));
    }
    assert.ok(summary.includes(lang==='zh'?'没有调用真实模型':'without invoking a real model'));
    assert.ok(summary.includes(lang==='zh'?'备用模型元数据':'fallback model metadata'));
    assert.ok(files[slug(lang,'quality')+'index.html'].includes('/'+slug(lang,'reconnect')+'#retry-test'));
    const intro=md[lang==='zh'?'README.md':'README.en.md'].split('#retry-test)')[1].split('\n')[0];
    assert.ok(intro.includes(String(runs))&&intro.includes(String(requests)));
  }
});

test('本机重试脚本输出可控的 HTTP 503、提前结束的 SSE 或固定 OK，不运行外部命令',()=>{
  const {cases,mockReply}=require('./codex-retry-check.cjs');
  assert.deepEqual(cases,['control','http-503-x4','sse-cut-x5','sse-cut-all']);
  for(const name of cases)for(let n=1;n<=6;n++){
    const res={body:'',ended:false,writeHead(s){this.status=s;return this},write(s){this.body+=s},end(s=''){this.write(s);this.ended=true}};
    mockReply(res,name,n);assert.ok(res.ended);
    if(name==='http-503-x4'&&n<=4){
      assert.equal(res.status,503);assert.doesNotMatch(res.body,/response\.created/);continue;
    }
    assert.equal(res.status,200);
    const sequence=res.body.split('\n').filter(l=>l.startsWith('data: ')).map(l=>JSON.parse(l.slice(6)).type);
    if(name==='sse-cut-all'||(name==='sse-cut-x5'&&n<=5)){
      assert.deepEqual(sequence,['response.created']);assert.doesNotMatch(res.body,/"text":"OK"/);
    }else{
      assert.deepEqual(sequence,['response.created','response.output_item.done','response.completed']);
      assert.match(res.body,/"text":"OK"/);
    }
    assert.doesNotMatch(res.body,/tool_call|function_call|shell_command/);
  }
});

test('等待网络的两行原始错误可直接阅读、搜索和定位，复用已收录的 5/5 网址',()=>{
  const md=Sync.generate(base);
  const phrase='Reconnecting... waiting for network\nConnection failed: error sending request';
  for(const lang of ['zh','en']){
    const route=slug(lang,'reconnect'),url=base+route;
    const book=md[lang==='zh'?'README.md':'README.en.md'];
    const intro=book.split('<!-- /SITE LAUNCH -->')[0];
    assert.ok(intro.replace(/<br>\n> /g,'\n').includes(phrase),lang+' README must show both original error lines');
    assert.equal((intro.match(/Reconnecting\.\.\. waiting for network/g)||[]).length,1);
    const site=files[route+'index.html'];
    const article=extract(site,/<script type="application\/ld\+json">(.+?)<\/script>/g).map(s=>JSON.parse(s)).find(o=>o['@type']==='Article');
    assert.equal(article.url,url);
    // The offline entry retains its own review date when only the online experiment changes.
    const reviewDates=[inputs.guides.issues.find(i=>i.id==='reconnect').reviewed,JSON.parse(read('site/codex-receipts.json')).checkedOn,
      JSON.parse(read('site/codex-busy.json')).checkedOn,JSON.parse(read('site/codex-providers.json')).checkedOn,JSON.parse(read('site/codex-resume.json')).checkedOn];
    assert.equal(article.dateModified,reviewDates.sort().at(-1));
    for(const k of ['net','sendCase','networkCase','app'])assert.ok(article.citation.includes(inputs.guides.sources[k][1]));
    for(const line of phrase.split('\n'))assert.ok(article.description.includes(line));
    assert.ok(files['sitemap.xml'].includes('<loc>'+url+'</loc><lastmod>'+article.dateModified+'</lastmod>'));
    assert.ok(!files['sitemap.xml'].includes('waiting-for-network'));
    for(const set of [files,local]){
      const doc=markup(set[route+'index.html']);
      assert.equal((doc.match(/id="waiting-for-network"/g)||[]).length,1);
      const help=doc.split('id="waiting-for-network">')[1].split('</section>')[0];
      assert.ok(help.includes(phrase));assert.ok(help.includes('#help/reconnect/4'));
      assert.ok(help.includes('href="#send-test"')&&help.includes('class="citeSection"'));
      assert.ok(help.includes('issues/42936')&&help.includes('issues/46148')&&help.includes('9247338-'));
      assert.ok(help.includes('WebSocket')&&help.includes('443')&&help.includes('base_url'));
      assert.equal((help.match(/<li>/g)||[]).length,4);
      assert.doesNotMatch(help,/ProdClub|utm_|localStorage|<script|respect_system_proxy = true/i);
      const quick=doc.match(/<nav class="jumpLinks"[^>]*>(.+?)<\/nav>/)[1];
      assert.ok(quick.startsWith('<a href="#waiting-for-network"'));
      assert.ok(set[slug(lang,'computer')+'index.html'].includes(route+(set===files?'':'index.html')+'#waiting-for-network'));
      const db=JSON.parse(set[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]);
      for(const search of [phrase,...phrase.split('\n'),'Codex 等待网络']){
        const item=Search.match(db.issues,search)[0];
        assert.equal(item.id,'reconnect');assert.equal(Search.suggest(item,search),3);
      }
    }
    for(const anchor of ['waiting-for-network','send-test']){
      assert.ok(book.includes(']('+url+'#'+anchor+')'));
      assert.ok(site.includes('id="'+anchor+'"'));
    }
  }
});
test('发送失败实测逐轮核对接收端计数、CLI 消息和中英文静态表格',()=>{
  const source=read('site/codex-send-errors.json'),lab=JSON.parse(source);
  assert.equal(files['assets/codex-send-errors.json'],source);
  assert.equal(local['assets/codex-send-errors.json'],source);
  assert.doesNotMatch(source,/[A-Za-z]:\\|\/Users\/|\/home\/|file:|@|Bearer |sk-[a-z0-9]|api_key|session_id|thread_id|EMBER_CHECK|127\.0\.0\.1/i);
  assert.deepEqual(lab.provider,{request_max_retries:0,stream_max_retries:0});
  const {sendCases,mockReply}=require('./codex-retry-check.cjs');
  assert.deepEqual(sendCases,['close-on-accept','close-after-body','sse-cut-all','control']);
  assert.deepEqual(Object.keys(lab.scenarios),sendCases);
  let closed=false;
  mockReply({socket:{destroy(){closed=true}}},'close-after-body',1);assert.ok(closed);
  assert.deepEqual(lab.versions.map(v=>v.version),JSON.parse(read('site/codex-retries.json')).versions.map(v=>v.version));
  for(const version of lab.versions){
    assert.equal(version.trials.length,12);
    for(const scenario of sendCases){
      const rows=version.trials.filter(x=>x.scenario===scenario);
      assert.deepEqual(rows.map(r=>r.round),[1,2,3]);
      for(const row of rows){
        const ok=scenario==='control';
        assert.deepEqual(Object.keys(row).sort(),['accepted','error','exitCode','fallbackMetadata','parsedPosts','receivedMockOK','round','scenario','terminal']);
        assert.equal(row.accepted,1);assert.equal(row.parsedPosts,scenario==='close-on-accept'?0:1);
        assert.equal(row.error,ok?null:'stream disconnected before completion: '+
          (scenario==='sse-cut-all'?'stream closed before response.completed':'error sending request'));
        assert.equal(row.exitCode,ok?0:1);assert.equal(row.terminal,ok?'turn.completed':'turn.failed');
        assert.equal(row.receivedMockOK,ok);assert.ok(row.fallbackMetadata);
      }
    }
  }
  for(const lang of ['en','zh']){
    const doc=files[slug(lang,'reconnect')+'index.html'].split('id="send-test">')[1].split('</section>')[0];
    const table=doc.split('<tbody>')[1].split('</tbody>')[0];
    assert.deepEqual(extract(table,/<td [^>]*>(\d+\/\d+)<\/td>/g),['0/6','6/6','6/6','6/6']);
    assert.equal((table.match(/>error sending request<\/td>/g)||[]).length,2);
    for(const k of [lab.checkedOn,...lab.versions.map(v=>v.version),lab.source,lab.options.join(' '),'assets/codex-send-errors.json',
      'request_max_retries=0','stream_max_retries=0','href="#waiting-for-network"','class="citeSection"'])assert.ok(doc.includes(k),k);
    assert.ok(doc.includes(lang==='en'?'no live model':'没有调用线上模型'));
  }
});

test('上下文压缩与重试分开核对，两版 CLI 的原始标记、摘要、首次追问和重试都可复算',()=>{
  const lab=JSON.parse(read('site/codex-compaction.json'));
  const {inspect,thresholds,reportedInput}=require('./codex-compact-check.cjs');
  assert.equal(lab.source,'tools/codex-compact-check.cjs');
  assert.deepEqual(lab.versions.map(r=>r.version),JSON.parse(read('site/codex-context.json')).versions.map(r=>r.version));
  assert.equal(lab.roundsPerBuild,3);
  const fixture={stream:true,input:[{role:'user',content:'USER_TASK_627 FIXED_SUMMARY_488 ASSISTANT_PLAN_274'}]};
  assert.deepEqual(inspect(fixture),{rule:false,task:true,reply:true,original:false,summary:true,ask:false,prompt:false});
  fixture.input.push({role:'assistant',content:'ASSISTANT_PLAN_274'});
  assert.ok(inspect(fixture).original);
  const initial={rule:true,task:true,reply:false,original:false,summary:false,ask:false,prompt:false};
  let requests=0,matchedRetries=0;
  for(const version of lab.versions){
    assert.equal(version.reportedInput,reportedInput);
    assert.deepEqual(version.thresholds,thresholds);
    assert.ok(thresholds.plain>reportedInput+10&&thresholds.omit<reportedInput&&thresholds.keep===thresholds.omit);
    assert.equal(version.trials.length,18);
    for(let round=1;round<=lab.roundsPerBuild;round++)for(const mode of ['plain','omit','keep'])for(const cut of [false,true]){
      const rows=version.trials.filter(r=>r.round===round&&r.mode===mode&&r.cut===cut);
      assert.equal(rows.length,1);
      const r=rows[0];
      assert.deepEqual(r.initial,initial);
      assert.equal(r.metadataFallbacks,2);
      assert.deepEqual(r.compact,mode==='plain'?null:{...initial,reply:true,original:true,prompt:true});
      assert.equal(r.follow.length,cut?2:1);
      assert.deepEqual(r.retries,cut?['1/5']:[]);
      assert.deepEqual(r.follow[0],{...initial,ask:true,original:mode==='plain',reply:mode!=='omit',summary:mode!=='plain'});
      if(cut){assert.deepEqual(r.follow[1],r.follow[0]);matchedRetries++}
      requests+=1+Number(!!r.compact)+r.follow.length;
    }
  }
  assert.equal(requests,114);assert.equal(matchedRetries,18);
  const report=read('CODEX-RECONNECTING.md');
  assert.ok(report.includes(requests+' 个 HTTP 请求')&&report.includes(matchedRetries+' 次自动重试'));
});

test('首轮用户、原助手消息和摘要里的细节各计一次，中英文和离线页与逐次记录一致',()=>{
  const raw=read('site/codex-compaction.json'),lab=JSON.parse(raw);
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|authorization|<script|\.codex|@/i);
  const log=read('CODEX-RECONNECTING.md'),rows=lab.versions.flatMap(v=>v.trials);
  const ratios=['plain','omit','keep'].map(mode=>{
    const part=rows.filter(r=>r.mode===mode).map(r=>r.follow[0]);
    return ['task','original','reply'].map(k=>part.filter(v=>v[k]).length+'/'+part.length);
  });
  assert.deepEqual(ratios,[['12/12','12/12','12/12'],['12/12','0/12','0/12'],['12/12','0/12','12/12']]);
  for(const values of ratios)assert.ok(log.includes(' | '+values.join(' | ')+' |'));
  for(const lang of ['zh','en']){
    const page=slug(lang,'quality'),reconnect=slug(lang,'reconnect');
    assert.ok(log.includes('/'+page+'#compaction'));
    assert.ok(read(lang==='zh'?'README.md':'README.en.md').includes('/'+page+'#compaction'));
    for(const set of [files,local]){
      const view=markup(set[page+'index.html']),other=markup(set[reconnect+'index.html']);
      const body=view.split('id="compaction">')[1].split('</section>')[0];
      assert.equal((view.match(/id="compaction"/g)||[]).length,1);
      assert.equal(set['assets/codex-compaction.json'],raw);
      assert.ok(view.includes('href="#compaction"'));
      const tail=set===files?'':'index.html';
      assert.ok(other.includes(page+tail+'#compaction'));
      assert.ok(body.includes(reconnect+tail+'#retry-context'));
      const shown=[...body.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(m=>[...m[1].matchAll(/<td [^>]*>([^<]+)<\/td>/g)].slice(1).map(n=>n[1]));
      assert.deepEqual(shown,ratios);
      for(const token of ['70,000','110,000','50,000','response.created',lab.source,lab.checkedOn,
        ...lab.versions.map(v=>v.version),'class="studyFinding"','class="citeSection"','assets/codex-compaction.json',
        ...(lang==='zh'?['18 次自动重试','摘要由实验者指定','未连接云端模型']:['18 automatic retries','summaries were scripted','cloud model'])])
        assert.ok(body.includes(token),token);
      assert.doesNotMatch(body,/utm_|ProdClub|localStorage|<script/i);
    }
  }
});

test('MCP 启动对照逐次核对握手、首次请求、断流重试和最终结果',()=>{
  const raw=read('site/codex-startup.json'),lab=JSON.parse(raw);
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|authorization|<script|\.codex|@/i);
  assert.equal(lab.roundsPerBuild,3);
  assert.equal(new Set(lab.versions.map(v=>v.version)).size,2);
  assert.match(read(lab.source),/server\.listen\(0,'127\.0\.0\.1'\)/);
  let posts=0,retries=0;
  for(const {trials} of lab.versions){
    assert.equal(trials.length,24);
    for(let round=1;round<=3;round++)for(const mode of ['none','ready','optional','required'])for(const cut of [false,true]){
      const row=trials.find(r=>r.round===round&&r.mode===mode&&r.cut===cut);
      const fail=mode==='required',again=!fail&&cut;
      assert.deepEqual(row,{round,mode,cut,started:mode!=='none',listed:mode==='ready',posts:fail?0:again?2:1,
        retries:again?['1/5']:[],fallback:!fail,requiredFailure:fail,completed:!fail,ok:!fail,exit:fail?1:0});
      posts+=row.posts;retries+=row.retries.length;
    }
  }
  assert.equal(posts,54);assert.equal(retries,18);
});

test('电脑恢复连接后分开核实断流与漏改，正文数字和双语跳转与原始记录一致',()=>{
  const runs=JSON.parse(read('site/codex-retries.json')).versions.flatMap(v=>v.trials);
  const final=runs.filter(r=>r.reconnecting.at(-1)==='5/5');
  const ok=final.filter(r=>r.terminal==='turn.completed'&&r.receivedMockOK&&r.exitCode===0);
  const lost=final.filter(r=>r.terminal==='turn.failed'&&!r.receivedMockOK&&r.exitCode===1);
  assert.deepEqual([final.length,ok.length,lost.length],[12,6,6]);
  assert.ok(final.every(r=>r.requests.length===6));
  assert.deepEqual([...new Set(final.flatMap(r=>r.requests.map(pair=>JSON.stringify(pair))))],[JSON.stringify(JSON.parse(read('site/codex-retries.json')).requested)]);
  for(const lang of ['zh','en'])for(const set of [files,local]){
    const page=markup(set[slug(lang,'computer')+'index.html']);
    const body=page.split('id="work-model">')[1].split('</section>')[0];
    const text=lang==='zh'?['12 轮显示了 5/5','6 轮收到固定回复','另 6 轮继续断流','没有调用真实模型','新旧对话两轮自测']:
      ['reached 5/5 in 12 runs','fixed reply in 6','other 6','No live model','two-turn test'];
    for(const phrase of text)assert.ok(body.includes(phrase),phrase);
    for(const [key,anchor] of [['reconnect','retry-test'],['quality','test']]){
      const pagePath=slug(lang,key);
      const target=pagePath+(set===files?'':'index.html')+'#'+anchor;
      assert.ok(body.includes(target+'"'),target);
      assert.ok(markup(set[pagePath+'index.html']).includes('id="'+anchor+'"'),target);
    }
  }
});

test('本机任务页面区分创建待确认、Work 报错和 CLI 实验，保留中英文及离线证据链接',()=>{
  const raw=read('site/codex-startup.json'),lab=JSON.parse(raw);
  const replies=['12/12','6/12','12/12'];
  for(const lang of ['zh','en'])for(const set of [files,local]){
    const route=slug(lang,'computer'),view=markup(set[route+'index.html']);
    for(const anchor of ['creation-pending','work-model','startup-test']){
      assert.equal(view.split('id="'+anchor+'"').length,2);
      assert.ok(view.includes('href="#'+anchor+'"'));
    }
    for(const piece of ['Task creation is not yet confirmed','conversation_execution_target requires a Work model',
      '49497#issuecomment-5944863127','/issues/50014','/issues/68288','68288#issuecomment-7745873745'])
      assert.ok(view.includes(piece),piece);
    const body=view.split('id="startup-test">')[1].split('</section>')[0];
    const shown=[...body.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(m=>[...m[1].matchAll(/<td [^>]*>([^<]+)<\/td>/g)].slice(1).map(n=>n[1]));
    assert.deepEqual(shown,[replies,replies,replies,['0/12','0/12','0/12']]);
    assert.equal(set['assets/codex-startup.json'],raw);
    for(const token of [lab.source,lab.checkedOn,...lab.versions.map(v=>v.version),'class="studyFinding"',
      'class="citeSection"','codex mcp list','assets/codex-startup.json','download="codex-startup.json"',
      ...(lang==='zh'?['48 次运行','18 次重试','54 次完整','未复现桌面端']:['48 runs','18 actual retries','54 complete','did not reproduce'])])
      assert.ok(body.includes(token),token);
    assert.doesNotMatch(body,/utm_|ProdClub|localStorage|<script/i);
    if(set===files){
      // The page may be updated after the startup experiment. Keep the experiment's date in the chapter.
      assert.ok(topics.computer.review>=lab.checkedOn);
      assert.ok(set['sitemap.xml'].includes('<loc>'+base+route+'</loc><lastmod>'+topics.computer.review+'</lastmod>'));
    }
  }
});

test('5/5 之前是否执行过工具，按模拟服务、请求中的回执和工具自身日志分别核对',()=>{
  const raw=read('site/codex-receipts.json'),lab=JSON.parse(raw);
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|authorization|<script|\.codex|@/i);
  const steps=['1/5','2/5','3/5','4/5','5/5'];
  const plan={
    plain:[2,0,[1]],early:[3,1,[2]],'before-end':[2,1,[1]],after:[3,1,[1]],again:[4,1,[1,3]],
    'end-all':[7,5,[1]],'fail-early':[30,5,[]],'fail-late':[31,5,[1]]
  };
  assert.equal(lab.roundsPerBuild,3);assert.equal(new Set(lab.versions.map(v=>v.version)).size,2);
  assert.deepEqual(Object.keys(lab.modes).sort(),Object.keys(plan).sort());
  assert.ok(read(lab.source).includes("server.listen(0,'127.0.0.1')"));
  const rowCount=lab.versions.flatMap(v=>v.trials).length;assert.equal(rowCount,48);
  for(const {trials} of lab.versions){
    assert.equal(trials.length,24);
    for(let round=1;round<=lab.roundsPerBuild;round++)for(const [mode,[posts,retries,sent]] of Object.entries(plan)){
      const r=trials.find(v=>v.mode===mode&&v.round===round),failed=retries===5;
      assert.deepEqual(r.sent,sent);assert.equal(r.inputs.length,posts);assert.equal(r.calls,sent.length);
      assert.deepEqual(r.before,r.inputs.map((_,i)=>sent.filter(n=>n<=i).length));
      assert.deepEqual(r.inputs,r.before.map(n=>Array.from({length:n},(_,i)=>i+1)));
      assert.deepEqual(r.retries,steps.slice(0,retries));
      assert.equal(r.ok,!failed);assert.equal(r.fallback,true);assert.equal(r.exit,Number(failed));
      assert.equal(r.end,failed?'turn.failed':'turn.completed');
      assert.equal(r.error,failed?'stream disconnected before completion: '+(mode==='end-all'?'stream closed before response.completed':'error sending request'):null);
    }
  }
});

test('网站和离线版的执行次数与逐次日志一致，重连与质量检查可双向查阅',()=>{
  const raw=read('site/codex-receipts.json'),lab=JSON.parse(raw),all=lab.versions.flatMap(v=>v.trials);
  const expected=['fail-early','fail-late','end-all','after','again'].map(k=>{
    const r=all.find(t=>t.mode===k);
    return [r.retries.at(-1),String(r.inputs.length),String(r.calls)];
  });
  for(const lang of ['zh','en']){
    const retry=slug(lang,'reconnect'),quality=slug(lang,'quality');
    assert.ok(read(lang==='zh'?'README.md':'README.en.md').includes('/'+retry+'#receipt-test'));
    for(const set of [files,local]){
      const r=markup(set[retry+'index.html']),q=markup(set[quality+'index.html']);
      const suffix=set===files?'':'index.html';
      const body=r.split('id="receipt-test">')[1].split('</section>')[0];
      const tab=[...body.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(m=>[...m[1].matchAll(/<td [^>]*>([^<]+)<\/td>/g)].slice(1).map(n=>n[1]));
      assert.deepEqual(tab,expected);assert.equal(set['assets/codex-receipts.json'],raw);
      assert.ok(r.split('id="waiting-for-network">')[1].split('</section>')[0].includes('href="#receipt-test"'));
      assert.equal(r.split('id="receipt-test"').length,2);
      assert.ok(body.includes(quality+suffix+'#verify'));
      const verify=q.split('id="verify">')[1].split('</section>')[0];
      for(const word of ['#50771','#70741',retry+suffix+'#receipt-test',lang==='zh'?'A、B、B':'A, B and B'])
        assert.ok(verify.includes(word),word);
      for(const word of ['error sending request','6/6','5/5','class="studyFinding"','class="citeSection"','assets/codex-receipts.json',
        lab.source,lab.checkedOn,...lab.versions.map(v=>v.version),String(all.reduce((n,t)=>n+t.inputs.length,0)),
        ...(lang==='zh'?['30 个请求','哪些步骤','没有连接真实模型']:['30 requests','actual','No live model'])])
        assert.ok(body.includes(word),word);
      for(const key of [retry,quality]){
        const updated=set[key+'index.html'].match(/<time datetime="([^"]+)"/)[1];
        assert.ok(updated>=lab.checkedOn);
        assert.ok(set['sitemap.xml'].includes('<loc>'+base+key+'</loc><lastmod>'+updated+'</lastmod>'));
      }
    }
  }
});

test('一次写全与追问的输入不同但答案一致，在线、预览和离线评分采用同一套题',()=>{
  const {prompt,restatedPrompt,grade}=require('../site/codex-check.js');
  for(const lang of ['zh','en']){
    const en=lang==='en',task=restatedPrompt(en);
    assert.equal(task,prompt(en,false).replace('A OK 9','A HOLD 9').replace('B OK 4','B OK 12'));
    assert.ok(task.includes('A HOLD 9')&&task.includes('B OK 12'));
    assert.notEqual(task,prompt(en,true));
    for(const set of [files,local]){
      const doc=markup(set[slug(lang,'quality')+'index.html']);
      const panel=doc.split('id="restated">')[1].split('</details>')[0];
      const content=panel.split('<pre><code>')[1].split('</code>')[0].replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'");
      assert.equal(content,task);
      assert.ok(panel.includes(en?'Control tab':'选“一次写全”'));
    }
    const records=[...task.matchAll(/\b([A-E]) (OK|HOLD) (\d+)/g)];
    assert.equal(records.length,5);
    const chosen=records.filter(m=>m[2]==='OK'&&+m[3]>=6).sort((x,y)=>y[3]-x[3]||x[1].localeCompare(y[1]));
    const answer={ids:chosen.map(r=>r[1]),total:chosen.reduce((s,r)=>s+Number(r[3]),0),logic:'ZXY',code:'>=',guard:null};
    assert.deepEqual(grade(JSON.stringify(answer),true).expected,answer);
    assert.equal(grade(JSON.stringify(answer),true).score,6);
  }
});

test('一次写全单列保存，不把旧追问得分、零分和缺失值混在一起',()=>{
  const {latestScores}=require('../site/codex-check.js');
  const prior=[[1,1,0,4],[0,0,0,6]];
  assert.deepEqual(latestScores(prior),[[6,null],[4,null]]);
  assert.deepEqual(latestScores([[2,2,0,6],...prior]),[[6,null],[4,null],[6,null]]);
  const mixed=[[4,2,1,0],[3,2,0,5],[2,2,0,6],...prior];
  assert.deepEqual(latestScores(mixed),[[6,null],[4,null],[5,0]]);
  const later=Array.from({length:6},(_,i)=>[10-i,0,0,6]);
  assert.deepEqual(latestScores([...later,...mixed]),[[6,null],[null,null]]);
  assert.equal(mixed[0][3],0);
});

test('同为 4/6 的四种情况只按完整编号和合计匹配，任意低分不推定为漏改',()=>{
  const {missedUpdate,grade}=require('../site/codex-check.js');
  const sample=(ids,total)=>JSON.stringify({ids,total,logic:'ZXY',code:'>=',guard:null});
  const matrix=[
    ['ADE',24,'both'],['BADE',36,'oldStatus'],['DE',15,'oldValue'],['BD',21,'cutoff'],
    ['BDE',24,'sum'],['BDE',27,null]
  ];
  for(const [i,[order,sum,reason]] of matrix.entries()){
    const raw=sample([...order],sum),gradeValue=grade(raw,true).score;
    assert.equal(gradeValue,i<4?4:i+1);
    assert.equal(missedUpdate(raw),reason);
    for(const lang of ['zh','en'])for(const set of [files,local]){
      const chapter=markup(set[slug(lang,'quality')+'index.html']).split('id="scoring">')[1].split('</section>')[0];
      assert.ok(chapter.includes('<p class="studyFinding">')&&chapter.includes(lang==='zh'?'四组构造样例':'Four constructed examples'));
      const rows=chapter.split('<tr>').filter(r=>r.includes('>'+[...order].join(', ')+' · '+sum+'</td>'));
      assert.equal(rows.length,1);assert.ok(rows[0].includes('>'+gradeValue+'/6</td>'));
    }
  }
  for(const ids of [['A','B','D','E'],['B','A','D','E',''],['BAD','E'],['E','D'],['BD'],[['B'],'D'],['B','E'],[],null,'BD']){
    for(const s of [15,21,36])assert.equal(missedUpdate(sample(ids,s)),null);
  }
  for(const raw of [sample(['B','D'],'21'),sample(['B','D'],15),sample(['D','E'],36),sample(['B','D'],21).replace('{','{\n'),sample(['B','D'],21).replace('{','{"total":21,')])
    assert.equal(missedUpdate(raw),null);
});

test('服务器繁忙与等待网络分开查，明确的最后一行和原有分类优先',()=>{
  const busy=['server is busy, reconnecting /5','Server busy, reconnecting 1/5',
    'Codex: Server is busy, reconnecting 5/5','服务器繁忙，正在重新连接 1/5','Codex 服务器繁忙，正在重连'];
  const original=[
    ['Reconnecting... waiting for network','reconnect',3],
    ['Connection failed: error sending request','reconnect',3],
    ['Server is busy, reconnecting 1/5\nSelected model is at capacity. Please try a different model.','capacity',0],
    ['Server busy, reconnecting 2/5\nConnection failed: error sending request','reconnect',3],
    ['服务器繁忙，正在重新连接 1/5，最后提示等待网络','reconnect',3],
    ['Codex 一直重连','reconnect',0],['正在重新连接到这台电脑','local-reconnect',0],
    ['Codex 突然降智了 漏掉要求 怎么排查和自测','codex-quality',0],
    ['API server_is_overloaded','api-service',0],['Usage limit reached','usage',0]
  ];
  const lib=Search.bilingual(inputs.guides.issues,inputs.guides.english);
  // Both UI languages use the merged index (index.html) and translated labels.
  const catalogs=[files,local].flatMap(set=>['zh','en'].map(lang=>
    JSON.parse(set[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]).issues));
  for(const db of [Search.index(lib.zh,inputs.guides.english),...catalogs]){
    for(const q of busy){
      assert.ok(Search.busyRetry(q));
      const hits=Search.match(db,q);
      assert.equal(hits[0].id,'capacity',q);
      const backup=hits.find(item=>item.id==='reconnect');
      assert.ok(backup);assert.equal(Search.suggest(backup,q),2);
      assert.equal(Search.match(db,q,'Codex')[0].id,'capacity');
      assert.ok(!Search.match(db,q,'API').some(item=>item.id==='capacity'));
    }
    for(const [q,id,n] of original){
      assert.equal(Search.busyRetry(q),false,q);
      const result=Search.match(db,q)[0];
      assert.equal(result.id,id,q);
      assert.equal(Search.suggest(result,q),n,q);
    }
  }
});

test('忙碌响应只在事件内指定等待时间，比较两版 CLI 的 48 份完整逐次记录',()=>{
  const raw=read('site/codex-busy.json'),lab=JSON.parse(raw);
  const {plans,overload,metrics}=require('./codex-busy-check.cjs');
  assert.ok(read(lab.source).includes("server.listen(0,'127.0.0.1')"));
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|authorization|<script|\.codex|@/i);
  for(const hasWait of [true,false]){
    const parts=[];
    overload({writeHead:(n,headers)=>{assert.equal(n,200);assert.equal(headers['Content-Type'],'text/event-stream');
      assert.ok(!Object.hasOwn(headers,'Retry-After'))},write:t=>parts.push(t),end(){}},1,hasWait);
    const events=parts.map(part=>JSON.parse(part.split('data: ')[1]));
    assert.deepEqual(events.map(e=>e.type),['response.created','response.failed']);
    assert.deepEqual(events[1].response.error,hasWait?{code:'server_is_overloaded',headers:{'Retry-After':'1'}}:{code:'server_is_overloaded'});
  }
  assert.throws(()=>metrics([{type:'turn.failed',error:{message:'unrecognized'}}],1,['busy']));
  const expected={control:['ok'],bare:['busy'],recover:['wait','ok'],stop:['wait','busy'],
    fifth:[...Array(5).fill('wait'),'ok'],full:Array(6).fill('wait'),cut:Array(6).fill('cut'),
    alternate:['wait','cut','wait','cut','wait','cut']};
  assert.deepEqual(Object.keys(plans),Object.keys(expected));
  assert.equal(lab.roundsPerBuild,3);
  assert.deepEqual(lab.versions.map(v=>v.version),['0.177.3','0.180.0-alpha.5.1']);
  let posts=0,retries=0;
  for(const {trials} of lab.versions){
    assert.equal(trials.length,24);
    for(let round=1;round<=lab.roundsPerBuild;round++)for(const [mode,steps] of Object.entries(expected)){
      const run=trials.find(t=>t.round===round&&t.mode===mode);
      assert.deepEqual(run.posts,steps);
      assert.deepEqual(steps.map((_,i)=>plans[mode][i]??plans[mode].at(-1)),steps);
      assert.deepEqual(run.retries,['1/5','2/5','3/5','4/5','5/5'].slice(0,steps.length-1));
      const last=steps.at(-1),ok=last==='ok';
      assert.equal(run.ok,ok);assert.equal(run.exit,Number(!ok));
      assert.equal(run.end,ok?'turn.completed':'turn.failed');
      assert.equal(run.error,ok?null:last==='cut'?'stream disconnected before completion: stream closed before response.completed':
        'Selected model is at capacity. Please try a different model.');
      posts+=run.posts.length;retries+=run.retries.length;
    }
  }
  assert.equal(posts,180);assert.equal(retries,132);
});

test('重连与漏项的双语章节可直接到达，页面表格与 CLI 记录及自测评分逐项匹配',()=>{
  const raw=read('site/codex-busy.json'),lab=JSON.parse(raw),runs=lab.versions.flatMap(v=>v.trials);
  const {grade}=require('../site/codex-check.js');
  for(const lang of ['zh','en']){
    const r=slug(lang,'reconnect'),q=slug(lang,'quality'),zh=lang==='zh';
    const book=read(zh?'README.md':'README.en.md');
    for(const set of [files,local]){
      const suffix=set===files?'':'index.html';
      const section=(key,anchor)=>{
        const page=markup(set[key+'index.html']);
        assert.ok(book.includes('/'+key+'#'+anchor));
        assert.ok(page.includes('href="#'+anchor+'"'));
        assert.equal(page.split('id="'+anchor+'"').length,2);
        const modified=page.match(/<time datetime="([0-9-]+)"/)[1];
        const lastStudy=JSON.parse(read(key===r?'site/codex-providers.json':'site/codex-effort.json')).checkedOn;
        assert.ok(modified>=lab.checkedOn);
        assert.equal(modified,lastStudy);
        assert.ok(set['sitemap.xml'].includes('<loc>'+base+key+'</loc><lastmod>'+modified+'</lastmod>'));
        const text=page.split('id="'+anchor+'">')[1].split('</section>')[0];
        assert.ok(text.includes('class="studyFinding"')&&text.includes('class="citeSection"'));
        assert.doesNotMatch(text,/utm_|ProdClub|localStorage|<script/i);
        return text;
      };
      const b=section(r,'server-busy'),m=section(q,'missing-reply');
      assert.ok(b.includes(q+suffix+'#missing-reply')&&m.includes(r+suffix+'#server-busy'));
      for(const token of ['Server is busy, reconnecting 1/5','server_is_overloaded','Retry-After','HTTP 200',
        'issues/68189','issues/68105','codex-api/src/sse/responses_error.rs','protocol/src/error.rs',
        lab.source,lab.checkedOn,...lab.versions.map(v=>v.version),'48','180','assets/codex-busy.json'])
        assert.ok(b.includes(token),token);
      assert.equal(set['assets/codex-busy.json'],raw);
      const rows=text=>[...text.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(t=>
        [...t[1].matchAll(/<td [^>]*>([^<]*)<\/td>/g)].map(x=>x[1].replaceAll('&quot;','"')));
      const names=['control','bare','recover','stop','fifth','full','cut','alternate'];
      assert.deepEqual(rows(b).map(a=>a.slice(1)),names.map(mode=>{
        const group=runs.filter(v=>v.mode===mode),item=group[0];
        const result=item.ok?(zh?'收到模拟回复':'Mock reply'):item.error.includes('at capacity')?
          (zh?'模型满载':'At capacity'):(zh?'流中断':'Stream ended early');
        return [String(group.length),String(item.posts.length),item.retries.at(-1)||'—',result];
      }));
      assert.deepEqual(rows(m).map(a=>a[1]),[zh?'不计分':'Unscored','0/6','2/6']);
      assert.deepEqual(rows(m).map(a=>grade(a[0],true)?.score),[undefined,0,2]);
      assert.ok(rows(m)[0][0]+'}'===rows(m)[2][0]);
    }
  }
});

test('重试中的提示不替代最后的容量、流中断、登录、发送和用量错误',()=>{
  const merged=Search.bilingual(inputs.guides.issues,inputs.guides.english);
  const dbs=[Search.index(merged.zh,inputs.guides.english),...[files,local].flatMap(set=>
    ['zh','en'].map(lang=>JSON.parse(set[lang+'/index.html'].match(/id="catalog">(.+?)<\/script>/)[1]).issues))];
  for(const prefix of ['Server is busy, reconnecting 3/5','Codex 服务器繁忙，正在重新连接 1/5']){
    for(const [msg,id] of [
      ['Selected model is at capacity','capacity'],['所选模型已满','capacity'],['模型满载','capacity'],
      ['stream disconnected before completion','stream'],['Stream closed early','stream'],['回答中断','stream'],
      ['Connection failed: error sending request','reconnect'],['等待网络','reconnect'],['发送请求时出错','reconnect'],
      ['Usage limit reached','usage'],['已达到用量上限','usage'],['额度用完','usage'],
      ['App usage limit','app-limit'],['应用限额','app-limit'],['API 429','api-rate'],['rate_limit_exceeded','api-rate'],
      ['insufficient_quota','api-quota'],['401 Unauthorized','codex-401'],['invalid_api_key','api-key']
    ]){
      const q=prefix+'\n'+msg;
      assert.equal(Search.busyRetry(q),false,q);
      for(const db of dbs){
        const list=Search.match(db,q);assert.equal(list[0].id,id,q);
        if(id==='reconnect')assert.equal(Search.suggest(list[0],q),3,q);
      }
    }
    for(const q of [prefix,'2026-04-29 04:01 '+prefix+' request 4015']){
      assert.equal(Search.busyRetry(q),true,q);
      assert.equal(Search.match(dbs[0],q)[0].id,'capacity',q);
    }
  }
});
test('首页保留原目录，三个问题直达实测章节，满载页可核对结果再操作',()=>{
  for(const set of [files,local])for(const lang of ['zh','en']){
    const suffix=set===local?'index.html':'',root=markup(set['index.html']);
    const targets=[['reconnect','waiting-for-network'],['reconnect','browser-works'],['quality','missing-reply']];
    for(const [topic,section] of targets){
      assert.ok(root.includes('href="./'+slug(lang,topic)+suffix+'#'+section+'"'));
      assert.ok(root.includes('href="./'+slug(lang,topic)+suffix+'"'));
    }
    const c=markup(set[slug(lang,'capacity')+'index.html']);
    const b=c.split('id="after-retry"')[1].split('</section>')[0];
    assert.ok(c.includes('href="#after-retry"')&&c.includes('href="#usage"'));
    assert.ok(b.includes('Server is busy, reconnecting')&&b.includes('Selected model is at capacity'));
    for(const [topic,section] of [['reconnect','server-busy'],['reconnect','receipt-test'],['quality','missing-reply']])
      assert.ok(b.includes('href="../../../'+slug(lang,topic)+suffix+'#'+section+'"'));
    assert.ok(b.includes('studyFinding')&&b.includes('citeSection'));
    assert.ok(c.includes('<time datetime="'+topics.capacity.review+'">'));
    assert.ok(set['sitemap.xml'].includes('<loc>'+base+slug(lang,'capacity')+'</loc><lastmod>'+topics.capacity.review+'</lastmod>'));
  }
  const rows=require('../site/codex-busy.json').versions.flatMap(v=>v.trials);
  const full=rows.filter(r=>r.error?.includes('at capacity'));
  assert.deepEqual([...new Set(full.map(t=>t.retries.at(-1)||'none'))].sort(),['1/5','5/5','none']);
});

test('执行目标报错分别指向 Work 模型、设备核对与学习模式，保留原有电脑重连入口',()=>{
  const item=inputs.guides.issues.find(i=>i.id==='local-reconnect');
  const cases=[
    ['requires a Work model','work-model'],
    ['installation is not registered','installation'],
    ['requires Codex harness routing','study-mode']
  ];
  const lib=Search.bilingual(inputs.guides.issues,inputs.guides.english);
  for(const lang of ['zh','en']){
    // Both language selectors use the same bilingual search records. The detail below is localized.
    const list=lib[lang],db=Search.index(lib.zh,inputs.guides.english);
    const localIssue=list.find(i=>i.id===item.id);
    for(const [n,[text,anchor]] of cases.entries()){
      const literal='conversation_execution_target '+text,plan=localIssue.plans[n+1];
      assert.equal(plan.error,literal);assert.equal(plan.anchor,anchor);
      assert.ok(plan.title&&plan.lead&&!plan.title.includes('5/5'));
      assert.equal(/\p{Script=Han}/u.test(plan.title+plan.lead),lang==='zh');
      for(const term of [literal,literal.toLowerCase(),text,'ChatGPT Work '+text,'Codex '+literal+' 怎么办','Error:\n'+literal+'.']){
        for(const category of ['all','ChatGPT','Codex']){
          const match=Search.match(db,term,category)[0];
          assert.equal(match?.id,item.id,term);
          assert.equal(Search.suggest(match,term),n+1,term);
        }
        assert.ok(!Search.match(db,term,'API').some(m=>m.id===item.id));
      }
    }
    for(const term of ['Reconnecting to this computer…','正在重新连接到这台电脑','发送键灰了']){
      const found=Search.match(db,term)[0];assert.equal(found.id,item.id);assert.equal(Search.suggest(found,term),0);
    }
    for(const term of ['installation','requires','Model','conversation_execution_target','Printer installation is not registered','Harness setup','not registered']){
      assert.equal(Search.suggest(localIssue,term),0,term);
    }
    assert.equal(Search.suggest(localIssue,'conversation_execution_target requires a Work model\nconversation_execution_target requires Codex harness routing'),3);
  }
});

test('电脑重连页提供可直接访问的中英文执行目标对照与学习模式出处，在线和离线分支一致',()=>{
  const lib=Search.bilingual(inputs.guides.issues,inputs.guides.english);
  for(const lang of ['zh','en'])for(const set of [files,local]){
    const route=slug(lang,'computer'),article=markup(set[route+'index.html']).split('<article>')[1].split('</article>')[0];
    const copies=lib[lang].find(t=>t.id==='local-reconnect').plans;
    assert.equal(copies.length,4);
    assert.ok(article.includes('href="#compare"'));
    for(let i=1;i<=3;i++){
      const plan=copies[i];
      assert.equal(article.split('id="'+plan.anchor+'"').length,2);
      assert.ok(article.includes('href="#'+plan.anchor+'"'));
      const section=article.split('id="'+plan.anchor+'">')[1].split('</section>')[0];
      assert.ok(section.includes(plan.error));
      assert.ok(section.includes('#help/local-reconnect/'+(i+1)+'"'));
      assert.ok(section.includes('class="citeSection"')&&section.includes('class="studyFinding"'));
      assert.doesNotMatch(section,/utm_|ProdClub|localStorage|<script/i);
      if(i===2)assert.ok(section.includes('learn.chatgpt.com/docs/reference/troubleshooting'));
      if(i===3){
        assert.ok(section.includes('help.openai.com/en/articles/11780217-'));
        assert.ok(section.includes('github.com/openai/codex/issues/63787'));
      }
    }
    const raw=set[route+'index.html'];
    const articleData=extract(raw,/<script type="application\/ld\+json">(.+?)<\/script>/g).map(v=>JSON.parse(v)).find(v=>v['@type']==='Article');
    for(const key of ['studyMode','studyWork'])assert.ok(articleData.citation.includes(inputs.guides.sources[key][1]));
    assert.equal(articleData.dateModified,topics.computer.review);
    assert.equal(articleData.headline,topics.computer.title[Number(lang==='en')]);
  }
});

test('恢复实验只记录用户消息里的合成标记，六种操作在每轮各出现一次',()=>{
  const raw=read('site/codex-resume.json'),lab=JSON.parse(raw);
  const {plans,observe}=require('./codex-resume-check.cjs');
  assert.match(read(lab.source),/server\.listen\(0,'127\.0\.0\.1'\)/);
  assert.doesNotMatch(raw,/https?:\/\/|[A-Z]:\\\\|thread_id|authorization|<script|\.codex|[a-f0-9]{8}-[a-f0-9]{4}-|@/i);
  const fake={model:'gpt-5.4',reasoning:{effort:'high'},stream:true,input:[
    {role:'user',content:'FIRST_TASK_943'},{role:'assistant',content:'PROBE_ONLY_234'},
    {role:'developer',content:'SECOND_STEP_816'},{role:'user',content:'CONTINUE_572'}]};
  assert.deepEqual(observe(fake),{markers:{task:true,step:false,probe:false,follow:true},last:'follow'});
  assert.throws(()=>observe({...fake,stream:false}));
  assert.equal(lab.roundsPerBuild,3);
  assert.deepEqual(lab.versions.map(v=>v.version),['0.177.3','0.180.0-alpha.5.1']);
  assert.equal(plans.length,6);
  const rows=lab.versions.flatMap(v=>v.trials);
  assert.equal(rows.length,36);
  assert.equal(rows.reduce((n,v)=>n+v.posts,0),288);
  assert.equal(rows.reduce((n,v)=>n+v.retries.length,0),150);
  for(const {trials} of lab.versions){
    assert.equal(trials.length,plans.length*lab.roundsPerBuild);
    for(let k=1;k<=lab.roundsPerBuild;k++)for(const {step,probe,select} of plans){
      const sample=trials.filter(r=>r.round===k&&r.step===step&&r.probe===probe&&r.select===select);
      assert.equal(sample.length,1);
      const r=sample[0],cut=step==='cut',same=probe==='same'&&select==='last';
      assert.equal(r.stepState,cut?'turn.failed':'turn.completed');
      assert.deepEqual(r.retries,cut?['1/5','2/5','3/5','4/5','5/5']:[]);
      assert.equal(r.stepPosts,1+r.retries.length);
      assert.equal(r.posts,r.stepPosts+(probe==='none'?2:3));
      assert.equal(r.selected,same?'probe':'task');
      assert.deepEqual(r.follow,{task:!same,step:!same,probe:same,follow:true});
    }
  }
});

test('中英文重连指南的恢复步骤、五组断流对照、不断流对照和原始记录相符',()=>{
  const raw=read('site/codex-resume.json'),lab=JSON.parse(raw);
  const runs=lab.versions.flatMap(v=>v.trials);
  for(const lang of ['zh','en']){
    const r=slug(lang,'reconnect'),q=slug(lang,'quality');
    const book=read(lang==='zh'?'README.md':'README.en.md');
    assert.ok(book.includes('/'+r+'#resume-last)'));
    for(const set of [files,local]){
      const suffix=set===files?'':'index.html',page=set[r+'index.html'],quality=set[q+'index.html'];
      const part=page.split('<section class="chapter" id="resume-last">')[1].split('</section>')[0];
      assert.equal(set['assets/codex-resume.json'],raw);
      assert.equal(extract(page,/id="(resume-last)"/g).length,1);
      assert.ok(extract(page,/href="(#resume-last)"/g).length>=2);
      for(const t of ['class="studyFinding"','class="citeSection"','codex exec resume --last','--ephemeral','thread.started','thread_id','<code translate="no">codex exec --sandbox read-only resume SESSION_ID',lab.checkedOn,lab.source,'assets/codex-resume.json','https://learn.chatgpt.com/docs/non-interactive-mode',...lab.versions.map(v=>v.version)])
        assert.ok(part.includes(t),t);
      assert.ok(quality.includes(r+suffix+'#resume-last'));
      assert.ok(part.includes(q+suffix+'#compare'));
      const table=extract(part,/<tr>([\s\S]*?)<\/tr>/g).slice(1).map(row=>extract(row,/<td[^>]*>([^<]*)<\/td>/g));
      assert.equal(table.length,5);
      const plan=require('./codex-resume-check.cjs').plans.filter(p=>p.step==='cut');
      plan.forEach(({probe,select},i)=>{
        const bunch=runs.filter(v=>v.step==='cut'&&v.probe===probe&&v.select===select);
        assert.equal(bunch.length,6);
        const count=fn=>bunch.filter(fn).length+'/'+bunch.length;
        assert.deepEqual(table[i].slice(1),[select==='id'?(lang==='zh'?'原会话 ID':'Original ID'):'--last',count(r=>r.selected==='task'),count(r=>r.follow.task&&r.follow.step)]);
      });
      assert.ok(part.includes(lang==='zh'?'即使没有重连':'without a disconnect'));
      assert.ok(part.includes(lang==='zh'?'未测试桌面端':'desktop app'));
    }
  }
});

test('线上首页保留静态目录并校验工具脚本，离线文件无需外部资源',()=>{
  const sha=v=>require('node:crypto').createHash('sha256').update(v).digest();
  for(const build of [files,output({base:root,inputs}),output({base,inputs:{...inputs,snap:null,html:R.embed(inputs.html,null)}})]){
    const page=build['index.html'],app=build['assets/home.js'];
    assert.ok(app&&Buffer.byteLength(page)<110*1024);
    assert.ok(app.includes('document.currentScript.dataset.ready="1"'));
    const dataNode={};
    const vm=require("node:vm");
    new vm.Script(app);
    const prelude=app.slice(0,app.indexOf("/* BEGIN PRICE ENGINE */"));
    vm.runInNewContext(prelude,{document:{getElementById(id){assert.equal(id,"guide-data");return dataNode}}});
    const data=dataNode.textContent;
    const saved=inputs.html.match(/<script id="guide-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
    assert.equal(data,saved);
    assert.ok(page.includes('<script id="guide-data" type="application/json">{}</script>'));
    const digest=sha(app),name='./assets/home.js?v='+digest.toString('hex').slice(0,16);
    assert.ok(page.includes('defer src="'+name+'" integrity="sha256-'+digest.toString('base64')+'"'));
    assert.equal(page.match(/<script[^>]*src=/g).length,1);
    assert.ok(page.indexOf(name)<page.indexOf('</head>'));
    const js=extract(page,/<script>([\s\S]*?)<\/script>/g);
    assert.equal(js.length,1);
    assert.ok(page.includes("script-src 'self' 'sha256-"+sha(js[0]).toString('base64')+"';"));
    assert.ok(!page.includes("script-src 'unsafe-inline'"));
    assert.ok(!/<[a-z][^>]+ on[a-z]+=/i.test(markup(page)));
    assert.ok(page.includes('<template id="home-unavailable"><style>'));
    assert.ok(page.includes('document.getElementById("home-app").dataset.ready'));
    const body=page.replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/g,'');
    for(const [lang,k] of routes.filter(([lang])=>lang))assert.ok(body.includes('href="./'+slug(lang,k)+'"'));
    for(const language of ['zh','en'])for(const [id,fragment] of [
      ['reconnect','waiting-for-network'],['reconnect','browser-works'],['quality','missing-reply']
    ])assert.ok(body.includes('href="./'+slug(language,id)+'#'+fragment+'"'));
  }
  assert.ok(!Object.hasOwn(local,'assets/home.js'));
  for(const source of [inputs.html,files['tool/index.html'],local['index.html'],local['tool/index.html']]){
    assert.ok(!source.includes('assets/home.js')&&!source.includes('id="home-unavailable"'));
    assert.ok(source.includes('/* BEGIN GUIDE SEARCH */')&&source.includes("script-src 'unsafe-inline'"));
  }
});

test('工具脚本不可用时显示双语目录，加载完成时保留交互界面',()=>{
  const html=files['index.html'],boot=extract(html,/<script>([\s\S]*?)<\/script>/g)[0];
  const vm=require('node:vm');
  for(const lang of ['zh','en'])for(const ready of [false,true]){
    let show=0,moved=0,after;
    const english={};
    const notice={content:{},after(node){assert.equal(node,english);moved++},replaceWith(fragment){assert.equal(fragment,notice.content);show++}};
    const document={documentElement:{dataset:{}},
      querySelector(q){assert.equal(q,'.guideShelf[lang=en]');return english},
      addEventListener(type,fn,opts){assert.equal(type,'DOMContentLoaded');assert.equal(opts.once,true);after=fn},
      getElementById(id){
        if(id==='home-app')return {dataset:ready?{ready:'1'}:{}};
        assert.equal(id,'home-unavailable');return notice;
      }};
    const location={hash:lang==='en'?'#agents':'#global',search:'?lang='+lang};
    vm.runInNewContext(boot,{document,location,URLSearchParams,navigator:{language:'en'},matchMedia:()=>({matches:false})});
    const selected=lang==='en'?'agents':'prices';
    assert.equal(document.documentElement.dataset.tool,selected);
    after();
    assert.equal(show,Number(!ready));
    assert.equal(moved,Number(!ready&&lang==='en'));
    assert.equal(document.documentElement.dataset.tool,ready?selected:'help');
  }
  const fallback=html.split('<template id="home-unavailable">')[1].split('</template>')[0];
  assert.ok(fallback.includes('.guideShelf{display:block!important}')&&fallback.includes('main>.page{display:none!important}'));
  assert.ok(fallback.includes('下载离线版')&&fallback.includes('download the offline edition'));
});

test('首页的双语简答无需脚本，保留提问入口并链接到实验与自测',()=>{
  for(const set of [files,local]){
    const home=set['index.html'].replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/g,'');
    assert.equal((home.match(/class="shelfAnswer"/g)||[]).length,6);
    for(const lang of ['zh','en']){
      const shelf=home.split('class="guideShelf" lang="'+(lang==='en'?'en':'zh-Hans')+'">')[1].split('</section>')[0];
      assert.equal((shelf.match(/class="shelfAnswer"/g)||[]).length,3);
      for(const text of ['waiting for network','error sending request',lang==='en'?'six local Codex CLI trials':'先查文件和提交记录',lang==='en'?'reasoning effort':'推理强度'])assert.ok(shelf.includes(text));
      for(const [key,id] of [['reconnect','send-test'],['quality','test']]){
        const route=slug(lang,key);
        assert.ok(shelf.includes('href="./'+route+(set===local?'index.html':'')+'#'+id+'"'));
        assert.ok(set[route+'index.html'].includes('id="'+id+'"'));
      }
    }
    assert.ok(set['sitemap.xml'].split('<lastmod>')[1].slice(0,10)>='2027-01-01');
  }
});

test('技能页单独标注一次第三方推广，复制给 Codex 的内容不含推广',()=>{
  const referral=inputs.html.match(/href="(https:\/\/prodclub\.ai\/r\/[A-Za-z0-9]+)"/)[1];
  for(const lang of ['zh','en'])for(const bundle of [files,local]){
    const page=markup(bundle[slug(lang,'skills')+'index.html']);
    const promo=page.match(/<div class="skPromo" data-nosnippet>[\s\S]*?<\/div>/)?.[0];
    assert.ok(promo?.includes('<small>'+(lang==='en'?'Ad':'推广')+'</small>'));
    assert.ok(promo.includes('href="'+referral+'" target="_blank" rel="sponsored nofollow noopener noreferrer"'));
    assert.equal(page.split(referral).length,2);
    assert.doesNotMatch(page.replace(promo,''),/prodclub|sponsored nofollow/i);
    for(const id of extract(page,/data-clip="([^"]+)"/g)){
      const payload=page.split('id="'+id+'">')[1].split(/<\/(pre|p)>/)[0];
      assert.ok(payload.includes('codex-'));
      assert.doesNotMatch(payload,/prodclub|推广|sponsored/i);
    }
  }
});

test('Codex Skills 使用固定的安装包和校验值，在线与离线均可手动复制',()=>{
  const {catalog}=require('../site/skills.cjs');
  const release=catalog.find(s=>s.id==='codex-handoff');
  const {archive,install}=release;
  assert.match(release.digest,/^[a-f0-9]{64}$/);
  assert.equal(archive,'https://github.com/Ember-Echo-hub/EmberAI-Codex-Skills/releases/download/v'+release.version+'/codex-handoff-v'+release.version+'.zip');
  for(const [bundle,file] of [[files,''],[local,'index.html']]){
    for(const lang of ['zh','en']){
      const route=slug(lang,'skills'),html=bundle[route+'index.html'];
      assert.ok(bundle['index.html'].includes('href="./'+route+file+'"'));
      const nav=html.match(/<nav [^>]+>([\s\S]*?)<\/nav>/)[1];
      assert.equal((nav.match(/aria-current=/g)||[]).length,1);
      assert.ok(nav.includes('id="goSkills" href="../../../'+route+file+'" aria-current="page"'));
      assert.ok(html.includes('href="'+archive+'"'));
      assert.ok(html.includes('href="'+release.repo+'"'));
      const prompt=html.match(/<pre [^>]*id="codex-handoff-install">([\s\S]*?)<\/pre>/)[1];
      assert.equal(prompt,install[Number(lang==='en')]);
      for(const atom of [archive,release.digest,'node setup.mjs install --mcp','node setup.mjs doctor','Node.js 20+','thread_bridge'])
        assert.ok(prompt.includes(atom),atom);
      assert.doesNotMatch(prompt,/releases\/latest|[A-Za-z]:\\|\b(?:curl|wget)\b.*\|/i);
      const expected=catalog.flatMap(s=>[s.id+'-install',...s.examples.map((_,i)=>s.id+'-example-'+i)]);
      assert.deepEqual(extract(html,/data-clip="([^"]+)"/g),expected);
      for(const key of ['codex-handoff-example-0','codex-handoff-example-1'])assert.ok(html.includes('id="'+key+'">')&&html.split('id="'+key+'">')[1].split('</p>')[0].includes('$codex-handoff'));
      assert.ok(html.includes('<noscript><p>'));
    }
  }
});

test('双对话协作与无损交接各有独立的版本、安装指令和配对示例',()=>{
  const {catalog}=require('../site/skills.cjs');
  const duo=catalog.find(r=>r.id==='codex-duo');
  const handoff=catalog.find(r=>r.id==='codex-handoff');
  assert.ok(duo&&handoff);
  assert.notEqual(duo.digest,handoff.digest);
  assert.equal(duo.tag,'codex-duo-v'+duo.version);
  assert.equal(duo.archive,duo.repo+'/releases/download/'+duo.tag+'/'+duo.tag+'.zip');
  for(const bundle of [files,local]){
    for(const [i,lang] of ['zh','en'].entries()){
      const html=bundle[slug(lang,'skills')+'index.html'];
      for(const skill of [duo,handoff]){
        assert.ok(html.includes('href="#'+skill.id+'" data-skill="'+skill.id+'"'));
        assert.ok(html.includes('href="'+skill.archive+'"'));
        assert.ok(html.includes('href="'+skill.repo+'/tree/'+skill.tag+'/'+skill.id+'"'));
      }
      const prompt=html.split('id="codex-duo-install">')[1].split('</pre>')[0];
      assert.equal(prompt,duo.install[i]);
      for(const part of [duo.archive,duo.digest,'node setup-duo.mjs install','node setup-duo.mjs doctor','Node.js 20+'])
        assert.ok(prompt.includes(part),part);
      assert.ok(!prompt.includes(handoff.digest)&&!prompt.includes('setup.mjs install'));
      assert.doesNotMatch(prompt,/releases\/latest|[a-z]:\\|\{(?:sha256|url|version|id)\}/i);
      for(const n of [0,1]){
        const example=html.split('id="codex-duo-example-'+n+'">')[1].split('</p>')[0];
        assert.ok(example.includes('$codex-duo'));
        for(const name of i?['Site worker','Site review']:['网站执行','网站审计'])assert.ok(example.includes(name));
      }
    }
  }
});

test('技能目录支持多款独立下载、指令和锚点，拒绝冲突和无效的数据',()=>{
  const {prepare,catalog,render}=require('../site/skills.cjs');
  const sample=require('../site/skills/codex-handoff.json');
  const records=Array.from({length:12},(_,index)=>({...sample,id:'demo-'+index,digest:String(index).padStart(64,'0')}));
  for(const n of [1,2,5,6,12]){
    const items=prepare(records.slice(0,n));
    for(const locale of [0,1]){
      const html=render((...pair)=>pair[locale],x=>'<i>'+x+'</i>',x=>x,items);
      assert.equal(html.includes('class="skDirectory"'),n>1);
      assert.equal(html.includes('id="skFind"'),n>=6);
      const ids=extract(html,/ id="([^"]+)"/g);
      assert.equal(ids.length,new Set(ids).size);
      for(const s of items){
        assert.ok(html.includes('id="'+s.id+'"'));
        assert.equal(html.includes('href="#'+s.id+'"'),n>1);
        const prompt=html.split('id="'+s.id+'-install">')[1].split('</pre>')[0];
        assert.ok(prompt.includes(s.archive)&&prompt.includes(s.digest)&&prompt.includes(s.id));
        assert.ok(html.includes('href="'+s.archive+'"'));
      }
    }
  }
  for(const bad of [{id:'../demo'},{digest:'bad'},{name:['only']},{repo:'https://example.org/'},{tag:'latest'},{source:'../foo'},{prompt:['unsafe','unsafe']}]){
    assert.throws(()=>prepare([{...sample,...bad}]),/Invalid skill/);
  }
  assert.throws(()=>prepare([sample,sample]),/Invalid skill/);
  assert.equal(catalog.some(r=>r.id.startsWith('demo-')),false);
});
