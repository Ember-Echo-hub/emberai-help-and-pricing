'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const P = require('./prices.cjs');
const Samples = require('../site/listings.cjs');
const digits = n => n.toLocaleString('en-US',{maximumFractionDigits:2});
const money = n => (n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const display = q => !q ? '—' : (q.kind === 'estimate' ? '≈' : '')+money(q.cents);
const name = P.title;
const link = (code,extra='') => '['+name(code)+extra+']('+P.source(code)+')';
const snapStart = '<script id="snapshot" type="application/json">';
const start = '<!-- PRICE SNAPSHOT -->', end = '<!-- /PRICE SNAPSHOT -->';
function bounds(s,a,b) {
  const i=s.indexOf(a), j=s.indexOf(b,i+a.length);
  if (i<0 || j<0 || s.indexOf(a,i+1)!==-1) throw Error('找不到唯一更新区段 '+a);
  return [i+a.length,j];
}
function readSnapshot(html) {
  const [i,j] = bounds(html,snapStart,'</script>');
  return JSON.parse(html.slice(i,j));
}
function replace(s,a,b,middle) {
  const [i,j] = bounds(s,a,b);
  return s.slice(0,i)+middle+s.slice(j);
}
function embed(html,data) {
  const engine = fs.readFileSync(path.join(__dirname,'prices.cjs'),'utf8').replace(/\r\n/g,'\n').trim();
  const sheet='<div id="storeSheet" class="surface"><p><span data-en="'+Samples.webText[1]+'">'+Samples.webText[0]+'</span> <a href="'+Samples.help+'" rel="noopener noreferrer" target="_blank" data-en="Source">来源</a></p>'+Samples.tableHTML()+
    '<p><a href="https://chatgpt.com/pricing/" rel="noopener noreferrer" target="_blank" data-en="Check official plans">查看官方套餐</a></p></div>';
  const stores=data?'<details id="storePricing" class="surface"><summary data-en="Compare App Store prices separately">查看 App Store 各地内购标价</summary>'+sheet+'</details>':sheet;
  html=replace(html,'<!-- STORE SHEET -->','<!-- /STORE SHEET -->',stores);
  const updated = replace(html,snapStart,'</script>', JSON.stringify(data).replaceAll('<','\\u003c'));
  return replace(updated,'/* BEGIN PRICE ENGINE */','/* END PRICE ENGINE */','\n'+engine+'\n');
}
function list(data,i) {
  return Object.keys(data.regions).map(code=>({code,...P.quote(data,code,i)}))
    .filter(row=>row.cents).sort(P.byPrice);
}
function example(data,code) {
  const r=data.regions[code], q=P.quote(data,code,1);
  if (!q) return '';
  const [amount,tax]=r.plans[1];
  let line='- '+link(code)+' Plus 原始月价为 '+digits(amount)+' '+r.currency+'（'+(tax==='inclusive'?'含税':'未税')+'）。';
  if (q.kind==='estimate') line+='按 '+r.taxPercent+'% 税率反推，'+digits(amount)+' ÷ '+Number((1+r.taxPercent/100).toFixed(5))+' ≈ '+digits(q.amount)+' '+r.currency+'，估算为 **'+money(q.cents)+' 元/月**。';
  if (q.kind==='channel') line+='支付渠道另列 '+digits(q.amount)+' '+r.currency+' 未税价，直接折算为 **'+money(q.cents)+' 元/月**。';
  if (q.kind==='direct') line+='直接折算为 **'+money(q.cents)+' 元/月**。';
  return line;
}
function summary(data) {
  if(!data)return Samples.webText[0]+' 核对日期 '+Samples.listings.reviewed+'。[查看各地区商店标价与来源](./PRICES.md)。';
  const count=Object.keys(data.regions).length;
  const lines=[
    data.date+'（UTC）网页月付快照，按[同一份汇率]('+P.fxSource(data.fxDate)+')折算为人民币。覆盖 '+count+' 个地区，**≈ 为按税率反推的估算价**。未税参考金额与本人实际结账金额可能不同。','',
    '| 套餐 | 样本最低地区 | 未税月价（元） | 依据 | 美国未税价（元） | 可比地区 |',
    '| --- | --- | ---: | --- | ---: | ---: |'
  ];
  P.names.forEach((name,i)=>{
    const ranked=list(data,i), best=ranked[0];
    lines.push('| '+[name,link(best.code),display(best),P.labels[best.kind],display(P.quote(data,'US',i)),ranked.length].join(' | ')+' |');
  });
  const plus=list(data,1), est=plus.filter(r=>r.kind==='estimate').length;
  lines.push('','Plus 有 '+(plus.length-est)+' 个明确未税报价、'+est+' 个反推估算，另有 '+(count-plus.length)+' 个地区缺少依据。','',
    example(data,'TZ'),example(data,'PH'),'',
    '汇率日期为 '+data.fxDate+'，每美元兑 '+data.rates.CNY+' 元人民币。');
  return lines.join('\n');
}
function renderReadme(text,data) {
  return replace(text,start,end,'\n\n'+summary(data)+'\n\n');
}
function renderPrices(data,base=require('./site-url.cjs').currentSite()) {
  if(!data)return Samples.markdown();
  const codes=Object.keys(data.regions);
  const lines=[
    '# ChatGPT 网页月付未税参考价','',
    '**[打开全球比价地图 ↗]('+base+'?lang=zh#global)** · [各洲对比]('+base+'?lang=zh#continents) · [Price map]('+base+'?lang=en#global)','',
    '[返回仓库首页](./README.md) · [下载离线比价器](./index.html?raw=true)','',
    '**'+data.date+'（UTC） · '+codes.length+' 个地区 · 人民币元 / 月**','',
    '按 Plus 未税月价从低到高排列。直接列出的未税金额无标记，**渠** 表示支付渠道列出的未税金额，**≈** 表示根据含税价和税率反推，**—** 表示缺少依据。未纳入年付、优惠或应用商店价格。','',
    '点击地区可查看当前配置。汇率采用 ['+data.fxDate+' 快照]('+P.fxSource(data.fxDate)+')。公开配置可能变化，实际税费与购买资格以本人结账页为准。','',
    '| 地区 | 币种 | Go | Plus | Pro 100 | Pro 200 | Pro 500 |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: |'
  ];
  const rows=list(data,1).map(r=>r.code);
  rows.push(...codes.filter(code=>!rows.includes(code)).sort());
  for(const code of rows){
    const values=P.keys.map((_,i)=>{
      const q=P.quote(data,code,i);
      return display(q)+(q?.kind==='channel'?' 渠':'');
    });
    lines.push('| '+[link(code,' '+code),data.regions[code].currency,...values].join(' | ')+' |');
  }
  lines.push('',Samples.markdown(true).trim());
  return lines.join('\n')+'\n';
}
async function screens(browser,file,data) {
  const page=await browser.newPage({locale:'zh-CN',offline:true,colorScheme:'dark',reducedMotion:'reduce',viewport:{width:1448,height:1086},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  try {
    await page.goto(pathToFileURL(file).href+'#global');
    const best=list(data,1)[0], leader=page.locator('#leaders button').first();
    if(await leader.getAttribute('data-region')!==best.code ||
       !(await leader.locator('strong').innerText()).includes(money(best.cents))) throw Error('地图首位与地区表不一致');
    await page.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.images,im=>im.decode())]));
    async function capture(mode) {
      if(await page.locator('html').getAttribute('data-theme')!==mode)throw Error('预览主题未生效');
      const last=await page.locator('#rows tr').nth(2).boundingBox();
      return page.screenshot({animations:'disabled',clip:{x:0,y:0,width:1448,height:Math.min(1086,Math.ceil(last.y+last.height))}});
    }
    const preview=await capture('dark');
    await page.locator('[data-skin="light"]').click();
    await page.locator('#goContinents').click();
    await page.locator('#summary .areaRow').first().waitFor({state:'visible'});
    await page.mouse.move(6,8);
    if(await page.locator('#rankPins [data-pin]').count()!==36) throw Error('各洲高低价标记不完整');
    if(await page.locator('#map .land.available').count()!==P.codes.length) throw Error('地图报价覆盖不完整');
    const continents=await capture('light');
    if(errors.length) throw Error(errors.join('\n'));
    return {'assets/preview.png':preview,'assets/continents.png':continents};
  } finally {
    await page.close();
  }
}
module.exports={readSnapshot,embed,list,renderReadme,renderPrices,screens};
