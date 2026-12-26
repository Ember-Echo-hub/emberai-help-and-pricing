'use strict';
// 手工改完 sources 后，在本机生成同一份内容的 HTML 和 Markdown，整个过程不请求网络。
const fs=require('node:fs'),path=require('node:path');
const R=require('./render.cjs'),G=require('./guides.cjs');
const {validateSnapshot}=require('./sources.cjs');
const {siteURL,defaultSite,slug}=require('./pages.cjs');
const {topics}=require('../site/topics.cjs');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
function block(text,id,value){
  const a='<!-- '+id+' -->',b='<!-- /'+id+' -->';
  const i=text.indexOf(a),j=text.indexOf(b);
  if(i<0||j<i||i!==text.lastIndexOf(a)||j!==text.lastIndexOf(b))throw Error('README 缺少唯一区段 '+id);
  return text.slice(0,i+a.length)+'\n\n'+value+'\n\n'+text.slice(j);
}
function documentBase(md){
  const entry=md.split('<!-- ONLINE ENTRY -->')[1]?.split('<!-- /ONLINE ENTRY -->')[0]||'';
  return siteURL(entry.match(/\[中文指南\]\((https:\/\/[^)]+)zh\/\)/)?.[1]||defaultSite);
}
function entries(base,snap){
  const link=(code,id,label)=>'['+label+']('+base+slug(code,id)+')';
  return [
    '**[打开问题排查]('+base+')** · [English help]('+base+'?lang=en#help) · '+link('zh','','中文指南')+' · '+link('en','','English guides'),
    ...(snap?['','**[全球比价地图]('+base+'?lang=zh#global)** · [各洲对比]('+base+'?lang=zh#continents) · [World price map]('+base+'?lang=en#global) · [Compare continents]('+base+'?lang=en#continents)']:[]),
    '',
    '| 中文专题 | English guides |','| --- | --- |',
    ...Object.entries(topics).map(([id,t])=>'| '+link('zh',id,t.short[0])+' | '+link('en',id,t.short[1])+' |')
  ].join('\n');
}
function readme(md,guides,snap,base=documentBase(md)){
  const n=guides.issues.length,steps=guides.issues.reduce((sum,i)=>sum+i.plans.length,0);
  md=block(md,'SCOPE','中英文排障工具收录 **'+n+' 个问题、'+steps+' 套处理步骤**。按错误原文搜索，选择实际情况，照着步骤复测。支持复制客服模板和部分问题的本机助手提示词。\n\n'+
    '**English** · Search '+n+' ChatGPT, Codex and API issues, check subscription prices, and copy bilingual support messages. Select **EN** in the tool. Search runs on your device.');
  base=siteURL(base);
  md=block(md,'ONLINE ENTRY',entries(base,snap));
  const images=snap?'[![全球视角与报价排序](./assets/preview.png)]('+base+'#global)\n\n[![按大洲查看高低报价](./assets/continents.png)]('+base+'#continents)':
    '[![核对官方参考月费和 App Store 各地原币标价](./assets/preview.png)](./PRICES.md)';
  return R.renderReadme(block(md,'PRICE VIEW',images),snap);
}
function generate(base){
  const guides=JSON.parse(read('guides.json')),old=read('index.html'),snap=R.readSnapshot(old);
  if(snap!==null)validateSnapshot(snap);
  G.validate(guides);
  return {'README.md':readme(read('README.md'),guides,snap,base),'PRICES.md':R.renderPrices(snap),
    'GUIDES.md':G.manual(guides),'index.html':R.embed(G.embed(old,guides),snap)};
}
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.length&&(args[0]!=='--site'||args.length!==2))throw Error('可选参数 --site https://example.org/');
  const files=generate(args[1]);
  for(const [name,data] of Object.entries(files))if(data!==read(name))fs.writeFileSync(path.join(root,name),data);
  console.log('已离线同步排障手册、价格、首页和独立网页。没有访问外部报价接口。');
}
module.exports={readme,documentBase,generate};
