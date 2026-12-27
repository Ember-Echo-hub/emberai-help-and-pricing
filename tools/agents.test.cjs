'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {crc32}=require('node:zlib');
const {bundle}=require('./agents.cjs');
const library=require('../site/agents-library.json');
const labels=require('../site/agents-labels.json');
const model=require('../site/agents-model.js')(library,require('../site/agents-profiles.json'));

test('指令库的场景、双语条目、分类与可追溯来源一一对应',()=>{
  const {rules,packs,byId,references,groups}=model;
  assert.equal(rules.length,96);
  assert.equal(byId.size,96);
  assert.equal(groups.length,12);
  assert.equal(packs.length,17);
  assert.equal(labels.packs.length,packs.length);
  const inPacks=new Set(packs.flatMap(p=>p.slice(3)));
  for(const key of Object.keys(library.aliases))assert.ok(inPacks.has(key),key);
  assert.deepEqual(new Set([...inPacks,...model.catalog.profiles.flatMap(p=>p.ids)]),new Set(byId.keys()));
  for(const [id,name,cat,scope,zh,en,sources,example] of rules){
    assert.match(id,/^[A-Z][0-9]{2}$/);
    assert.ok([name,cat,zh,en,example,labels.titles[id[0]],...labels.rules[id]].every(x=>typeof x==='string'&&x.trim()),id);
    assert.equal(scope,'GP'.includes(id[0])?'全局':'项目');
    assert.equal(labels.rules[id].length,4);
    for(const token of sources.split(/\s+/)){
      assert.match(token,/^[A-Z]\d+(?:\/\d+(?:-\d+)?)?$/);
      const [ref,range]=token.split('/');
      const url=new URL(references.get(ref)[3]);
      assert.equal(url.protocol,'https:');
      if(range)assert.match(url.pathname,/\/blob\/[0-9a-f]{40}\//);
    }
  }
});

test('17 个模板按原规则库的顺序生成中英双语全局与项目文件',()=>{
  let files=0;
  for(const [i,pack] of model.packs.entries()){
    assert.equal(new Set(pack.slice(3)).size,pack.length-3);
    for(const lang of [0,1]){
      const state=model.initial(i,lang);
      assert.deepEqual(model.parsePlan(model.serialize(state)),state);
      for(const scope of [0,1]){
        const ids=pack.slice(3).filter(id=>model.owner(id)===scope);
        const lines=ids.map(id=>'- '+model.byId.get(id)[4+lang]);
        const expected=ids.length?[model.title[scope][lang],...lines].join('\n'):'';
        const output=model.documentFor(state,scope);
        assert.equal(output,expected,pack[0]);
        assert.equal(Buffer.byteLength(output,'utf8'),model.bytes(output));
        if(!output)continue;
        assert.deepEqual(model.parseMarkdown(output.replaceAll('\n','\r\n'),scope),{ids,lang,extra:''});
        files++;
      }
    }
  }
  assert.equal(files,64);
  // Keep validating the original two export formats as well as updated instructions.
  for(const [scope,size] of [797,752].entries()){
    const ids=model.list(model.initial(4),scope).map(r=>r[0]);
    const oldText=[model.title[scope][0],...ids.map(id=>'- '+library.aliases[id][0])].join('\n');
    assert.equal(model.bytes(oldText),size);
    assert.deepEqual(model.parseMarkdown(oldText,scope),{ids,lang:0,extra:''});
  }
});

test('互斥选择可以双向替换，其他规则不受影响',()=>{
  const state=model.initial();
  assert.equal(model.toggle(state,'P03',true),'G02');
  assert.equal(model.toggle(state,'G02',true),'P03');
  assert.equal(model.toggle(state,'P02',true),null);
  assert.equal(model.toggle(state,'P01',true),'P02');
  model.toggle(state,'P01',true);
  assert.equal(state.ids.filter(id=>id==='P01').length,1);
  assert.equal(model.toggle(state,'P02',true),'P01');
  model.toggle(state,'P02',false);
  assert.equal(model.documentFor(state,0),model.documentFor(model.initial(),0));
  assert.equal(model.documentFor(state,1),model.documentFor(model.initial(),1));
});

test('导入保留自定义文本、代码块、换行及特殊字符，手写内容不参与翻译',()=>{
  const state=model.initial();
  const extra='## Local\n\n~~~markdown\n- '+model.byId.get('G01')[4]+'\n~~~\n\n- <example> & 中文 🛠️\n';
  state.extra[0]=extra;
  const file=model.documentFor(state,0);
  const doc=model.parseMarkdown('\uFEFF'+file,0);
  assert.deepEqual(doc,{lang:0,ids:state.ids.filter(id=>id.startsWith('G')),extra});
  assert.equal(model.parseMarkdown(extra,0).extra,extra);
  state.lang=1;
  assert.ok(model.documentFor(state,0).endsWith(extra));
  state.ids=[];
  assert.equal(model.documentFor(state,0),extra);
  assert.equal(model.documentFor(state,1),'');
});

test('方案导入限定版本、规则、语言与文本大小，识别重复条目',()=>{
  const plan=model.serialize(model.initial());
  const broken=[null,{},false,{...plan,type:'test'},{...plan,pack:-1},{...plan,version:2},{...plan,ids:['Z00']},
    {...plan,ids:['G02','P03']},{...plan,ids:['P01','P02']},{...plan,lang:4},{...plan,extra:['','文'.repeat(175000)]}];
  for(const invalid of broken)assert.throws(()=>model.parsePlan(invalid));
  assert.deepEqual(model.parsePlan({...plan,ids:['G01','G01']}).ids,['G01']);
});

test('ZIP 两个目录下均为 AGENTS.md，UTF-8 正文、CRC 与中央目录一致',async()=>{
  const state=model.initial(7,1);state.extra[1]='## 附加说明\n- 保留注释 🪴';
  const bytes=Buffer.from(await model.zip(state).arrayBuffer());
  const eocd=bytes.length-22;
  assert.equal(bytes.readUInt32LE(eocd),0x06054b50);
  assert.equal(bytes.readUInt16LE(eocd+10),2);
  let offset=0,central=bytes.readUInt32LE(eocd+16);
  for(const [scope,name] of ['global/AGENTS.md','project/AGENTS.md'].entries()){
    assert.equal(bytes.readUInt32LE(offset),0x04034b50);
    assert.equal(bytes.readUInt32LE(central),0x02014b50);
    assert.equal(bytes.readUInt32LE(central+42),offset);
    const n=bytes.readUInt16LE(offset+26),size=bytes.readUInt32LE(offset+22);
    assert.equal(bytes.toString('utf8',offset+30,offset+30+n),name);
    assert.equal(bytes.toString('utf8',central+46,central+46+n),name);
    const start=offset+30+n;
    const data=bytes.subarray(start,start+size);
    assert.equal(crc32(data),bytes.readUInt32LE(offset+14));
    assert.equal(data.toString('utf8'),model.documentFor(state,scope));
    offset=start+size;central+=46+n;
  }
  assert.equal(central,eocd);
  assert.equal(offset,bytes.readUInt32LE(eocd+16));
});

test('离线工具与生成器源文件同步，应用脚本保留本机处理方式',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replaceAll('\r\n','\n');
  assert.ok(html===bundle(html),'请运行 npm run agents，同步离线页面');
  const source=fs.readFileSync(path.join(__dirname,'../site/agents.js'),'utf8');
  assert.doesNotMatch(source,/fetch\s*\(|XMLHttpRequest|sendBeacon|eval\s*\(|new Function/);
  assert.match(html,/id="goAgents" href="#agents"/);
  assert.match(html,/id="agRoot" aria-labelledby="agTitle"/);
});

test('从空白方案开始时没有预选条目，可按项目独立保存和恢复',()=>{
  const state=model.initial(null);
  assert.deepEqual(state.ids,[]);
  assert.equal(model.documentFor(state,0),'');
  assert.equal(model.documentFor(state,1),'');
  model.toggle(state,'W05',true);
  const next=model.parsePlan(model.serialize(state));
  assert.deepEqual(next,state);
  assert.equal(model.documentFor(next,1),'# 项目约定\n- '+model.byId.get('W05')[4]);
});

test('推荐页提供十种身份，所有搭配只引用已有条目，且每种语言都有完整提示词',()=>{
  const {catalog,roles,byId}=model;
  assert.equal(roles.size,10);
  assert.deepEqual(Object.keys(catalog.rules).sort(),[...byId.keys()].sort());
  assert.deepEqual(Object.keys(catalog.groups).sort(),[...model.groups].sort());
  for(const [id,p] of roles){
    assert.equal(p.ids.length,new Set(p.ids).size,id);
    assert.ok(p.ids.every(key=>byId.has(key)));
    assert.ok([p.heading,...p.name,...p.hint,...p.intro].every(v=>v.trim().length>0));
    for(const lang of [0,1]){
      const state=model.recommend([id],lang);
      const prompt=model.prompt(state);
      assert.equal(prompt,p.intro[lang]+'\n\n'+p.ids.map(key=>'- '+byId.get(key)[lang+4]).join('\n'));
      assert.deepEqual(model.parsePlan(model.serialize(state)),state);
      assert.doesNotMatch(prompt,lang?/\p{Script=Han}/u:/通用边界|授权内继续|高影响操作|据实交付/);
      const converted=model.readPrompt(prompt,1-lang);
      assert.deepEqual(converted,model.recommend([id],1-lang));
    }
  }
});
test('多选职业按选择顺序合并，重复内容只出现一次',()=>{
  const all=[...model.roles.keys()];
  const result=model.recommend(all);
  assert.equal(result.ids.length,new Set(result.ids).size);
  assert.ok(result.ids.every(id=>!result.ids.includes(model.opposite(id))));
  assert.deepEqual(model.parsePlan(model.serialize(result)),result);
  const pair=model.recommend(['research','data']);
  assert.equal(pair.ids.filter(id=>id==='R04').length,1);
  assert.equal(model.promptParts(pair).intro,'');
  assert.throws(()=>model.parsePlan({...model.serialize(pair),roles:['unknown']}));
});
test('全部 96 个选项都是双语，语言切换不改变选择和手写内容',()=>{
  for(const [key,row] of Object.entries(model.catalog.rules)){
    assert.ok(row.length===2&&row.every(v=>typeof v==='string'&&v.trim()),key);
    const [,zhTitle,,,zh,en]=model.byId.get(key);
    assert.match(row[0],/\p{Script=Han}/u);assert.match(zh,/\p{Script=Han}/u);
    assert.ok(zh.startsWith('**'+zhTitle+'** '),key);
    assert.ok(en.startsWith('**'+labels.rules[key][0]+'** '),key);
    assert.doesNotMatch(row[1]+en,/\p{Script=Han}/u);
  }
  for(let i=0;i<model.packs.length;i++){
    const state=model.initial(i,0),ids=[...state.ids];
    state.extra=['我自己写的项目名','my-command --flag'];
    const original=model.prompt(state);
    state.lang=1;
    const en=model.prompt(state);
    assert.deepEqual(state.ids,ids);
    assert.notEqual(original,en);
    assert.ok([original,en].every(text=>text.endsWith('我自己写的项目名\n\nmy-command --flag')));
    assert.deepEqual(model.readPrompt(en,0).ids,ids);
    state.lang=0;assert.equal(model.prompt(state),original);
  }
});
test('旧版个人搭配继续可用，职业提示词可以重新导入并保留手写文字',()=>{
  const previous={type:'emberai.agents',version:1,pack:4,lang:0,ids:['G02','W02'],extra:['Example','我的项目']};
  assert.deepEqual(model.serialize(model.parsePlan(previous)),previous);
  const current=model.recommend(['study'],0);
  current.extra[1]='我用的是 Windows。\n请保留 C++ 代码原文。';
  const imported=model.readPrompt(model.prompt(current),1);
  assert.deepEqual(imported.ids,current.ids);assert.equal(imported.extra[1],current.extra[1]);
  assert.ok(model.prompt(imported).startsWith(model.roles.get('study').intro[1]));
});

test('每种职业均包含可核对的专业要求，职业推荐与两种下载格式共用正文',()=>{
  const keyChecks={
    office:['O09','O06','O07'],study:['L03','L05','L04'],
    research:['R03','R11','R12'],data:['R09','R05','R10'],
    dev:['D06','T05','T07'],web:['W04','W05','W02'],
    creator:['M05','M03','M06'],finance:['F01','F05','F06','F07'],
    automation:['D09','D10','T09'],daily:['P06','P09','P10']
  };
  for(const [key,items] of Object.entries(keyChecks)){
    const selected=model.recommend([key]);
    for(const check of items)assert.ok(selected.ids.includes(check),key+' / '+check);
    for(const lang of [0,1]){
      selected.lang=lang;
      const prompt=model.prompt(selected);
      for(const id of selected.ids){
        const line='- '+model.byId.get(id)[4+lang];
        assert.ok(prompt.split('\n').includes(line),key+' / '+id);
        assert.ok(model.documentFor(selected,model.owner(id)).split('\n').includes(line));
        assert.ok(!model.documentFor(selected,1-model.owner(id)).includes(line));
      }
    }
  }
});

test('旧版的 80 个选项、双语职业开场和未改动的历史文件可继续编辑',()=>{
  assert.equal(Object.keys(library.aliases).length,80);
  for(const [key,old] of Object.entries(library.aliases)){
    assert.equal(old.length,4);
    for(const [i,line] of old.entries()){
      const parsed=model.readPrompt('- '+line+'\n\n自定义行',1-i%2);
      assert.deepEqual(parsed.ids,[key]);
      assert.equal(parsed.extra[1],'自定义行');
      assert.ok(model.prompt(parsed).includes(model.byId.get(key)[4+parsed.lang]));
      const target=model.owner(key);
      const file=model.title[target][i%2]+'\n- '+line;
      assert.deepEqual(model.parseMarkdown(file,target),{lang:i%2,ids:[key],extra:''});
    }
  }
  for(const p of model.roles.values()){
    for(const lang of [0,1]){
      const body=p.previousIntro[lang]+'\r\n\r\n- '+library.aliases.G01[lang+2]+'\r\n\r\n- 我的补充 **原样保留**';
      const state=model.readPrompt('\uFEFF'+body,1-lang);
      assert.deepEqual(state.roles,[p.id]);
      assert.ok(model.prompt(state).startsWith(p.intro[1-lang]));
      assert.equal(state.extra[1],'- 我的补充 **原样保留**');
    }
  }
});

test('文本导入只匹配完整内置句，手动改过的行和代码块归个人内容',()=>{
  const changed='- '+model.byId.get('O05')[4]+' 月报币种固定为人民币。';
  const prefix='- '+model.byId.get('O01')[4];
  const text=prefix+'\n'+changed+'\n\n~~~\n'+prefix+'\n~~~';
  const parsed=model.parseMarkdown(text,1);
  assert.deepEqual(parsed.ids,['O01']);
  assert.equal(parsed.extra,changed+'\n\n~~~\n'+prefix+'\n~~~');
  const read=model.readPrompt(text,1);
  assert.deepEqual(read.ids,['O01']);
  assert.equal(read.extra[1],parsed.extra);
  assert.ok(model.prompt(read).includes(changed));
});

test('所有内置条目合并后仍在默认文件预算内，不向正文附加推广或界面内容',()=>{
  const all=model.initial(null);
  for(const [id] of model.byId)model.toggle(all,id,true);
  assert.equal(all.ids.length,model.rules.length-2);
  for(const lang of [0,1]){
    all.lang=lang;
    const main=model.prompt(all);
    assert.ok(model.bytes(main)<=32768);
    for(const txt of [main,...[0,1].map(s=>model.documentFor(all,s))]){
      assert.doesNotMatch(txt,/prodclub|KZGN86|站长推广|Affiliate link|agPromoIntro|data-ag=/i);
    }
    assert.deepEqual(model.readPrompt(main,1-lang).ids,all.ids);
  }
});

test('导入时单独编辑列表中的一条，保留改写内容并继续识别后续原句',()=>{
  const office=model.recommend(['office'],0),rows=model.prompt(office).split('\n');
  for(const i of [0,2,office.ids.length-1]){
    const changed=rows.slice();
    const personal=changed[i+2]+' 额外约定，每次核对报表月份。';
    changed[i+2]=personal;
    const note='## 我的补充\n\n~~~\n'+rows[3]+'\n~~~';
    const imported=model.readPrompt(changed.join('\n')+'\n\n'+note,1);
    assert.deepEqual(imported.ids,office.ids.filter((_,j)=>j!==i));
    assert.equal(imported.extra[1],personal+'\n\n'+note);
    const final=model.prompt(imported);
    assert.ok(final.endsWith(imported.extra[1]));
    for(const id of imported.ids)assert.ok(final.includes(model.byId.get(id)[5]));
    assert.deepEqual(model.readPrompt(final,0).extra,imported.extra);
  }
});
