// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {validateSnapshot} = require('./sources.cjs');
const R = require('./render.cjs');
const ROOT = path.resolve(__dirname,'..');
const read = (root,file) => fs.readFileSync(path.join(root,file),'utf8');
const targets = ['assets/preview.png','assets/continents.png','PRICES.md','README.md','index.html'];

// 先在同一卷内完成所有生成和浏览器校验。首页最后替换，普通写入错误时原路还原。
function commit(root,tmp,files,previous) {
  const changed=[];
  try {
    for (const file of targets) {
      const dest=path.join(root,file);
      if (!previous[file].equals(fs.readFileSync(dest))) throw Error(file+' 已由其他窗口改动，停止更新');
      fs.writeFileSync(path.join(tmp,'old-'+path.basename(file)),previous[file]);
      fs.writeFileSync(path.join(tmp,'new-'+path.basename(file)),files[file]);
    }
    for (const file of targets) {
      fs.renameSync(path.join(tmp,'new-'+path.basename(file)),path.join(root,file));
      changed.push(file);
    }
  } catch (error) {
    for (const file of changed.reverse()) fs.renameSync(path.join(tmp,'old-'+path.basename(file)),path.join(root,file));
    throw error;
  }
}
function launch() {
  let chromium;
  try { ({chromium}=require('playwright-core')); }
  catch { throw Error('请先在完整项目目录中运行 npm ci --ignore-scripts 安装更新工具。'); }
  return chromium.launch({channel:'msedge',headless:true});
}
async function run({root=ROOT,input,now=Date.now(),startBrowser=launch,log=console.log}={}) {
  const oldHtml=read(root,'index.html'), old=R.readSnapshot(oldHtml);
  if(old!==null)validateSnapshot(old,null,now);
  if(!input) {
    log((old?'已核对本地快照 '+old.date:'当前使用人工核验的商店标价')+'。未指定人工核验文件，不访问网络，不更新报价。');
    return {updated:false,data:old};
  }
  const data=validateSnapshot(JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'')),old,now);
  const lock=path.join(root,'.update-lock');
  try { fs.mkdirSync(lock); }
  catch (error) {
    if(error.code==='EEXIST') throw Error('另一个窗口正在更新。若上次异常中断，请核对后移除空的 .update-lock 目录。');
    throw error;
  }
  let tmp, browser;
  try {
    const previous=Object.fromEntries(targets.map(f=>[f,fs.readFileSync(path.join(root,f))]));
    if (previous['index.html'].toString('utf8')!==oldHtml) throw Error('快照已变化，请重新打开。');
    browser=await startBrowser();
    const sync=require('./sync.cjs'),md=previous['README.md'].toString('utf8');
    const files={
      'index.html': R.embed(oldHtml,data),
      'PRICES.md': R.renderPrices(data,sync.documentBase(md)),
      'README.md': sync.readme(md,JSON.parse(read(root,'guides.json')),data)
    };
    tmp=fs.mkdtempSync(path.join(root,'.update-'));
    const preview=path.join(tmp,'index.html');
    fs.writeFileSync(preview,files['index.html']);
    Object.assign(files,await R.screens(browser,preview,data));
    await browser.close(); browser=null;
    commit(root,tmp,files,previous);
    log('已更新网页、地区表、README 和预览图。报价日期 '+data.date+'，汇率日期 '+data.fxDate+'。');
    return {updated:true,data};
  } finally {
    if (browser) await browser.close().catch(()=>{});
    if (tmp) {
      // 这里只处理本次 mkdtemp 创建的临时目录中的已知文件。
      for (const file of ['index.html',...targets.flatMap(f=>['old-'+path.basename(f),'new-'+path.basename(f)])]) {
        fs.rmSync(path.join(tmp,file),{force:true});
      }
      fs.rmdirSync(tmp);
    }
    fs.rmdirSync(lock);
  }
}
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.length && (args.length!==2 || args[0]!=='--import')) {
    console.error('仅支持 npm run refresh -- --import <人工核验的快照.json>');
    process.exitCode=1;
  } else run({input:args[1]}).catch(error=>{
    console.error('更新未完成，请使用本地快照。'+error.message);
    process.exitCode=1;
  });
}
module.exports={run,commit,targets};
