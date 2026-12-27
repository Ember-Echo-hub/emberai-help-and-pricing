// The library, selection logic and two file formats are shared by the offline page and Node tests.
function createAgentsModel(data,catalog) {
  const {rules,packs,refs,aliases={}}=data;
  // Only an exact match with a published line may become a translated, editable choice.
  const knownLines=new Map();
  for(const row of rules){
    const id=row[0],texts=[row[4],row[5],...(aliases[id]||[])];
    texts.forEach((line,i)=>knownLines.set(line,{id,lang:i%2}));
  }
  const byId=new Map(rules.map(row=>[row[0],row]));
  const references=new Map(refs.map(row=>[row[0],row]));
  const groups=[...new Set(rules.map(r=>r[0][0]))];
  const pairs=[['G02','P03'],['P01','P02']];
  const opposite=id=>pairs.find(p=>p.includes(id))?.find(key=>key!==id);
  const title=[['# 个人工作约定','# Personal preferences'],['# 项目约定','# Project guidance']];
  const owner=id=>byId.get(id)[3]==='全局'?0:1;
  const bytes=text=>new TextEncoder().encode(text).length;
  const initial=(pack=4,lang=0)=>({pack,lang,ids:pack===null?[]:packs[pack].slice(3),extra:['','']});
  function toggle(state,id,include){
    const conflict=opposite(id),removed=include&&state.ids.includes(conflict)?conflict:null;
    state.ids=state.ids.filter(key=>key!==id&&key!==removed);
    if(include)state.ids.push(id);
    return removed;
  }
  function list(state,scope){
    return rules.filter(r=>owner(r[0])===scope&&state.ids.includes(r[0]));
  }
  function documentFor(state,scope){
    const extra=state.extra[scope];
    const rows=list(state,scope);
    if(!rows.length)return extra.trim()?extra:'';
    const lines=rows.map(r=>'- '+r[4+state.lang]);
    return [title[scope][state.lang],...lines].join('\n')+(extra.trim()?'\n\n'+extra:'');
  }
  const roles=new Map(catalog.profiles.map(p=>[p.id,p]));
  const roleList=ids=>[...new Set(ids.flatMap(id=>roles.get(id).ids))];
  function recommend(keys,lang=0){
    const state=initial(null,lang);
    state.roles=[...keys];
    state.ids=roleList(keys);
    return state;
  }
  function promptParts(state){
    const {ids,lang,extra,roles:chosen=[]}=state;
    const intro=chosen.length===1?roles.get(chosen[0]).intro[lang]:'';
    const items=ids.map(id=>({id,text:byId.get(id)[lang+4]}));
    const notes=extra.filter(t=>t.trim());
    return {intro,items,notes};
  }
  function prompt(state){
    const {intro,items,notes}=promptParts(state);
    const bullets=items.map(row=>'- '+row.text).join('\n');
    return [intro,bullets,...notes].filter(Boolean).join('\n\n');
  }
  // A prompt downloaded from either view can be opened again as editable choices.
  function readPrompt(text,lang){
    const lines=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
    const role=catalog.profiles.find(r=>r.intro.includes(lines[0])||r.previousIntro?.includes(lines[0]));
    if(role){lines.shift();if(lines[0]==='')lines.shift()}
    const state=initial(null,lang);
    if(role)state.roles=[role.id];
    // Keep edits as personal text while still matching later unmodified bullets.
    // Only inspect the generated list. Blank lines, notes and code below it remain literal.
    let i=0;
    const edits=[];
    while(i<lines.length&&lines[i].startsWith('- ')){
      const line=lines[i++],id=knownLines.get(line.slice(2))?.id;
      if(!id||state.ids.includes(opposite(id)))edits.push(line);
      else if(!state.ids.includes(id))state.ids.push(id);
    }
    if(!state.ids.length)return null;
    if(!edits.length&&lines[i]==='')i++;
    state.extra[1]=edits.concat(lines.slice(i)).join('\n');
    if(bytes(state.extra[1])>524288)return null;
    return state;
  }
  function parsePlan(obj){
    if(!obj||obj.type!=='emberai.agents'||obj.version!==1||(obj.pack!==null&&(!Number.isInteger(obj.pack)||!packs[obj.pack]))||
      ![0,1].includes(obj.lang)||!Array.isArray(obj.ids)||obj.ids.length>rules.length||
      obj.ids.some(id=>!byId.has(id)||obj.ids.includes(opposite(id)))||
      !Array.isArray(obj.extra)||obj.extra.length!==2||obj.extra.some(t=>typeof t!=='string'||bytes(t)>524288))
      throw Error('Invalid EmberAI plan');
    if(obj.roles!==undefined&&(!Array.isArray(obj.roles)||obj.roles.length>roles.size||obj.roles.some(id=>!roles.has(id))))throw Error('Invalid occupations');
    return {pack:obj.pack,lang:obj.lang,ids:[...new Set(obj.ids)],extra:[...obj.extra],...(obj.roles?{roles:[...new Set(obj.roles)]}:{})};
  }
  const serialize=state=>({type:'emberai.agents',version:1,pack:state.pack,lang:state.lang,ids:[...state.ids],extra:[...state.extra],...(state.roles?{roles:[...state.roles]}:{})});
  // Match complete built-in lines only. Leave arbitrary Markdown, indentation and code fences intact.
  function parseMarkdown(text,scope){
    const raw=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const lines=raw.split('\n'), ids=[],rest=[];
    const header=title[scope].indexOf(lines[0]);
    let lang=header, fence='',prefix=header>=0;
    for(const [i,s] of lines.entries()){
      if(i===0&&header>=0)continue;
      const block=s.match(/^ {0,3}(\x60{3,}|~{3,})/);
      if(block){
        if(!fence)fence=block[1];
        else if(block[1][0]===fence[0]&&block[1].length>=fence.length&&!s.slice(block[0].length).trim())fence='';
        rest.push(s);prefix=false;continue;
      }
      const match=!fence&&s.match(/^[-*+] (.+)$/);
      const item=match&&knownLines.get(match[1]);
      if(item&&owner(item.id)===scope&&!ids.includes(opposite(item.id))&&(lang===-1||lang===item.lang)){
        if(!ids.includes(item.id))ids.push(item.id);
        lang=item.lang;
      }else{
        if(!(prefix&&ids.length&&!s))rest.push(s);
        prefix=false;
      }
    }
    return {ids,lang,extra:ids.length?rest.join('\n'):raw};
  }
  // Small STORE-only ZIP. Each path is fixed by the app and both files keep the exact AGENTS.md name.
  function zip(state){
    const files=['global/AGENTS.md','project/AGENTS.md'];
    const chunks=[],index=[],utf8=new TextEncoder();
    let offset=0,centralSize=0;
    const record=(size,fields)=>{
      const b=new Uint8Array(size),v=new DataView(b.buffer);
      for(const [at,val,width] of fields)width===4?v.setUint32(at,val,true):v.setUint16(at,val,true);
      return b;
    };
    for(const [scope,path] of files.entries()){
      const text=documentFor(state,scope);
      if(!text)continue;
      const name=utf8.encode(path),body=utf8.encode(text);
      let crc=-1;
      for(const b of body){
        crc^=b;
        for(let i=0;i<8;i++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1;
      }
      const base=[[4,20],[6,0x800],[12,0x21],[14,~crc,4],[18,body.length,4],[22,body.length,4],[26,name.length]];
      const local=record(30,[[0,0x04034b50,4],...base]);
      const central=record(46,[[0,0x02014b50,4],[4,20],...base.map(([at,n,w])=>[at+2,n,w]),[42,offset,4]]);
      chunks.push(local,name,body);index.push(central,name);offset+=local.length+name.length+body.length;
      centralSize+=central.length+name.length;
    }
    const count=index.length/2,end=record(22,[[0,0x06054b50,4],[8,count],[10,count],[12,centralSize,4],[16,offset,4]]);
    return new Blob([...chunks,...index,end],{type:'application/zip'});
  }
  return {catalog,roles,recommend,promptParts,prompt,readPrompt,rules,packs,byId,references,groups,opposite,title,owner,bytes,initial,toggle,list,documentFor,parsePlan,serialize,parseMarkdown,zip};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createAgentsModel;
