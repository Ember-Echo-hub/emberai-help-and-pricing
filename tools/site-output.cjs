// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
const fs=require('node:fs');
const path=require('node:path');

function save(dir,files){
  // 禁止跟随链接，避免无关内容混入静态发布目录。
  function check(name){
    const abs=path.join(dir,name),stat=fs.lstatSync(abs,{throwIfNoEntry:false});
    if(!stat)return;
    if(stat.isSymbolicLink())throw Error('不允许链接 '+name);
    if(stat.isDirectory()){
      if(name&&!Object.keys(files).some(f=>f.startsWith(name+'/')))throw Error('无关目录 '+name);
      for(const child of fs.readdirSync(abs))check(name?name+'/'+child:child);
    }else if(!stat.isFile()||!Object.hasOwn(files,name)||stat.nlink!==1)throw Error('无关文件 '+name);
  }
  check('');
  for(const [name,content] of Object.entries(files)){
    const dest=path.join(dir,name);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,content);
  }
}
module.exports={save};
