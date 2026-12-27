// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const P = require('./prices.cjs');
const R = require('./render.cjs');
const S = require('./sources.cjs');
const {run,targets,commit} = require('./refresh.cjs');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const html=read('index.html'), snapshot=R.readSnapshot(html);
// 只含商店记录的发行包也运行完整地区排序测试。下列连续整数专用于测试，不是报价。
const data=snapshot||{date:'2026-01-01',startedAt:'2026-01-01T00:00:00.000Z',priceTime:'2026-01-01T00:01:00.000Z',
  fxDate:'2026-01-01',rates:{USD:1,CNY:7},regions:Object.fromEntries(P.codes.map((c,n)=>[c,
    {currency:'USD',taxPercent:0,plans:P.keys.map((_,j)=>[n+1+j,'exclusive',null,null])}]))};
const plan=(tuple,taxPercent)=>({plans:[tuple],taxPercent});
const fixture={
  rates:{CNY:7,USD:1,TZS:2500,PHP:60,PKR:280},
  regions:{
    TZ:{...plan([40100,'inclusive',null,null],18),currency:'TZS'},
    PH:{...plan([995,'inclusive',911.49,'exclusive'],12),currency:'PHP'},
    PK:{...plan([5880,'exclusive',null,null],0),currency:'PKR'},
    US:{...plan([20,'exclusive',null,null],null),currency:'USD'}
  }
};
test('模拟计算样例，反推不提前取整，明确未税价不重复扣税',()=>{
  assert.equal(P.quote(fixture,'TZ',0).amount,4010000/118);
  assert.equal(P.quote(fixture,'TZ',0).kind,'estimate');
  assert.deepEqual(P.quote(fixture,'PH',0),{amount:911.49,cents:10634,kind:'channel'});
  assert.deepEqual(R.list(fixture,0).map(r=>[r.code,r.cents]),[['TZ',9515],['PH',10634],['US',14000],['PK',14700]]);
  assert.equal(P.quote(fixture,'US',0,'USD').cents,2000);
});
test('缺少依据、零税率和渠道优先顺序',()=>{
  assert.equal(P.net(plan([50,'inclusive',48,'inclusive'],null),0),null);
  assert.deepEqual(P.net(plan([20,'exclusive',16,'exclusive'],25),0),{amount:20,kind:'direct'});
  assert.deepEqual(P.net(plan([99,'inclusive',null,null],0),0),{amount:99,kind:'estimate'});
  assert.deepEqual(P.net(plan([50,'inclusive',34,'exclusive'],null),0),{amount:34,kind:'channel'});
  assert.throws(()=>P.quote(fixture,'PH',0,'XXX'),/汇率/);
});
test('不接受错地区、缺失月份和错误税别，年付单价不进入月付',()=>{
  const raw={country_code:'US',currency_config:{symbol_code:'USD'}};
  for (const k of P.keys) raw.currency_config[k]={month:{amount:20,tax:'exclusive'},year:{amount:15}};
  assert.equal(S.parseRegion('US',raw).plans[1][0],20);
  assert.throws(()=>S.parseRegion('PH',raw),/地区/);
  raw.currency_config.plus.month.tax='unknown';
  assert.throws(()=>S.parseRegion('US',raw),/月付/);
  delete raw.currency_config.plus.month;
  assert.throws(()=>S.parseRegion('US',raw),/月付/);
});
test('汇率日期、地区和币种必须完整',()=>{
  const now=Date.parse('2026-12-25T08:00:00Z'),regions={US:{currency:'USD'}};
  const check=(date,cny=6.68)=>S.parseRates({date,usd:{usd:1,cny}},regions,now,'2026-12-20');
  assert.equal(check('2026-12-24').fxDate,'2026-12-24');
  assert.throws(()=>check('2026-12-25',0),/有效汇率/);
  assert.throws(()=>check('2026-12-23'),/过旧/);
  assert.throws(()=>check('2026-12-26'),/过旧/);
  assert.throws(()=>S.makeSnapshot(data,regions,{},now,now),/不完整/);
});
test('单页计算、README 和完整地区表来自同一快照',()=>{
  assert.ok(html===R.embed(html,snapshot),'离线网页未同步');
  assert.equal(read('PRICES.md'),R.renderPrices(snapshot));
  assert.equal(read('README.md'),R.renderReadme(read('README.md'),snapshot));
  const urls=html.match(/https:\/\/prodclub\.ai\/r\/[A-Za-z0-9]+/g);
  assert.equal(urls.length,1);
  assert.ok(!read('README.md').includes(urls[0]));
  assert.equal(Object.keys(data.regions).length,208);
  for(const c of Object.keys(data.regions)) for(let i=0;i<5;i++){
    const q=P.quote(data,c,i);
    if(q) assert.ok(q.cents>0 && P.quote(data,c,i,'USD').cents>0);
  }
});
function sandbox(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'price-check-'));
  fs.mkdirSync(path.join(dir,'assets'));
  for(const f of [...targets,'guides.json']) fs.copyFileSync(path.join(root,f),path.join(dir,f));
  t.after(()=>{
    for (const f of [...targets,'guides.json','input.json']) fs.rmSync(path.join(dir,f),{force:true});
    fs.rmdirSync(path.join(dir,'assets'));
    fs.rmdirSync(dir);
  });
  return dir;
}
function newer(dir){
  const value=structuredClone(data);
  const time=Date.parse(data.priceTime)+1;
  value.priceTime=new Date(time).toISOString();
  value.date=value.priceTime.slice(0,10);
  const input=path.join(dir,'input.json');
  fs.writeFileSync(input,JSON.stringify(value));
  return {input,now:time,value};
}
test('无显式导入时经过任意时间也只读，不请求网络或启动浏览器',async t=>{
  const dir=sandbox(t),options={root:dir,log:()=>{},startBrowser:async()=>assert.fail('不应启动浏览器')};
  for(const delay of [0,7,366,3650]){
    const result=await run({...options,now:Date.parse(data.priceTime)+delay*86400000});
    assert.equal(result.updated,false);
    assert.deepEqual(result.data,snapshot);
  }
  for(const f of targets) assert.ok(fs.readFileSync(path.join(root,f)).equals(fs.readFileSync(path.join(dir,f))));
  for(const f of ['tools/refresh.cjs','tools/sources.cjs'])assert.doesNotMatch(read(f),/fetch\s*\(|https?\.get|setInterval|setTimeout/);
});
test('手工报价必须更新、字段完整且可复算，去掉非数据字段',t=>{
  const dir=sandbox(t),{value,now}=newer(dir);
  const check=v=>S.validateSnapshot(v,data,now);
  assert.throws(()=>check(data),/更新/);
  assert.throws(()=>S.validateSnapshot(value,data,now-61000),/UTC/);
  assert.throws(()=>check({...value,regions:{}}),/不完整/);
  assert.throws(()=>check({...value,rates:{}}),/汇率/);
  const broken=structuredClone(value);
  broken.regions.US.plans[1][0]='20';
  assert.throws(()=>check(broken),/字段/);
  const brokenAlt=structuredClone(value);
  brokenAlt.regions.US.plans[0][2]=1;
  brokenAlt.regions.US.plans[0][3]=null;
  assert.throws(()=>check(brokenAlt),/渠道/);
  const clean=check({...value,notes:'private'});
  assert.equal(clean.notes,undefined);
  assert.equal(clean.priceTime,value.priceTime);
  assert.equal(R.list(clean,1).length,R.list(data,1).length);
});
test('人工导入时校验失败不动旧数据，清理互斥锁',async t=>{
  const dir=sandbox(t),{input,now}=newer(dir);
  await assert.rejects(run({root:dir,input,now,startBrowser:async()=>{throw Error('模拟预览失败')}}),/模拟预览失败/);
  assert.equal(fs.existsSync(path.join(dir,'.update-lock')),false);
  for(const f of targets)assert.ok(fs.readFileSync(path.join(root,f)).equals(fs.readFileSync(path.join(dir,f))));
});
test('已有窗口更新或文件变更时停止写入',async t=>{
  const dir=sandbox(t),lock=path.join(dir,'.update-lock'),{input,now}=newer(dir);
  fs.mkdirSync(lock);
  try{await assert.rejects(run({root:dir,input,now}),/另一个窗口/);}
  finally{fs.rmdirSync(lock);}
  assert.throws(()=>commit(dir,dir,{}, {[targets[0]]:Buffer.from('different')}),/已由其他窗口改动/);
});


test('地区清单有唯一大洲，地图为所有报价地区保留独立的边界和标记',()=>{
  const geometry=JSON.parse(html.split('<script id="geometry" type="application/json">')[1].split('</script>')[0]);
  const all=Object.values(P.groups).flat();
  assert.equal(all.length,249);
  assert.equal(new Set(all).size,all.length);
  assert.deepEqual(Object.keys(data.regions).sort(),P.codes);
  assert.equal(P.areas.length,6);
  for(const c of P.codes){
    const k=P.areaOf[c];
    assert.ok(P.areas.includes(k));
    for(const g of [geometry,geometry.focus[k]]){
      const r=g.map[c];
      assert.ok(r?.d && r.d.includes('M'),c);
      assert.ok(r.xy[0]>0 && r.xy[0]<900 && r.xy[1]>0 && r.xy[1]<430,c);
    }
  }
  assert.equal(P.areaOf.GF,'SA');
  assert.equal(P.areaOf.MQ,'NA');
  assert.equal(P.areaOf.TV,'OC');
  assert.equal(P.areaOf.RE,'AF');
  assert.equal(P.areaOf.SJ,'EU');
});
test('各洲高低价取同一份折算结果。同价按代码分开，含税和未列项不参与',()=>{
  for(const currency of ['CNY','USD'])for(let i=0;i<5;i++){
    const rows=P.rows(data,i,currency);
    assert.equal(rows.length,249);
    const count=rows.filter(r=>r.kind==='gross').length;
    assert.equal(P.ranking(rows).length+count,P.codes.length);
    for(const k of P.areas) {
      const sorted=P.ranking(rows,k),e=P.extremes(sorted);
      const expected=P.groups[k].map(code=>[code,P.quote(data,code,i,currency)?.cents])
        .filter(r=>r[1]!=null).sort(([a,x],[b,y])=>x-y||(a<b?-1:1));
      assert.deepEqual(e.low.map(r=>r.code),expected.slice(0,3).map(r=>r[0]));
      assert.deepEqual(e.high.map(r=>r.code),expected.slice(-3).reverse().map(r=>r[0]));
      assert.equal(new Set([...e.low,...e.high].map(r=>r.code)).size,6,k);
      for(const r of [...e.low,...e.high])assert.ok(r.cents>0 && r.area===k);
    }
  }
  const tie=P.extremes(['AA','AB','AC','AD','AE','AF','AG'].map(code=>({code,cents:100})));
  assert.deepEqual(tie.high.map(r=>r.code),['AG','AF','AE']);
});
test('只有含税配置的地区有原价，无未税依据时保持空值',()=>{
  const mock={...fixture,regions:{...fixture.regions,IL:{currency:'ILS',...plan([70,'inclusive',null,null],null)}}};
  const rows=P.rows(mock,0),r=rows.find(r=>r.code==='IL');
  assert.equal(r.kind,'gross');
  assert.equal(r.amount,70);
  assert.equal(r.cents,null);
  assert.equal(rows.find(r=>r.code==='FR').kind,'none');
  assert.deepEqual(P.ranking(rows).map(r=>r.code),['TZ','PH','US','PK']);
});

test('刷新快照后保留两套离线插画、主题选择和地图',()=>{
  const next=R.embed(html,data);
  const artwork=src=>Array.from(src.matchAll(/<img class="(dayArt|nightArt)"[^>]* src="data:image\/webp;base64,([^"]+)"/g),m=>[m[1],m[2]]);
  const initial=artwork(html), after=artwork(next);
  assert.deepEqual(initial.map(([name])=>name),['dayArt','nightArt','dayArt','nightArt']);
  assert.equal(new Set(initial.map(([,src])=>src)).size,4);
  for(const [i,[name,src]] of after.entries()){
    const bytes=Buffer.from(src,'base64');
    assert.ok(bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP');
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
    assert.ok(initial[i][0]===name && initial[i][1]===src);
  }
  assert.equal(after.length,4);
  for(const key of ['data-skin="light"','data-skin="dark"','prefers-reduced-motion','id="goContinents"','id="goGlobal"'])
    assert.ok(next.includes(key),key);
  assert.ok(!/<(?:script|img)\b[^>]*\bsrc=["']https?:/i.test(next));
});
