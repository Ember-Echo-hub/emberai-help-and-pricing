// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
// 仓库文档共享同一个发布地址。换域名时由 npm run sync -- --site 一起更新。
const fs=require('node:fs'),path=require('node:path');
const defaultSite='https://ember-echo-hub.github.io/emberai-help-and-pricing/';
function siteURL(str){
  if(!str||!/^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9._~-]+)*\/?$/i.test(str)||/\/\.\.?(\/|$)/.test(str))
    throw Error('需要 HTTPS 站点根地址，可含项目子路径');
  const u=new URL(str);
  if(!u.pathname.endsWith('/'))u.pathname+='/';
  return u.href;
}
function documentBase(md){
  const entry=md.split('<!-- ONLINE ENTRY -->')[1]?.split('<!-- /ONLINE ENTRY -->')[0]||'';
  return siteURL(entry.match(/\[中文指南\]\((https:\/\/[^)]+)zh\/\)/)?.[1]||defaultSite);
}
function currentSite(){
  return documentBase(fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8'));
}
module.exports={defaultSite,siteURL,documentBase,currentSite};
