// Co-located with the guide and price tools. tr, icon, esc, modal and $ are shared site helpers.
function setupGenerator(m,examples){
  const art={
    office:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3',
    study:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
    research:'M9 3h6m-5 0v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8M10 17h.1M14 18h.1',
    data:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
    dev:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    web:'M3 4h18v16H3zM3 9h18M9 9v11M6 6.5h.1M9 6.5h.1',
    creator:'M4 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm12 5 6-4v12l-6-4z',
    finance:'M3 18l7-7 4 4 7-9M15 6h6v6',
    automation:'M13 2 4 14h7l-1 8 10-13h-8z',
    daily:'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-6 4V5a1 1 0 0 1 1-1M8 9h8M8 13h5',
    people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M17 4a4 4 0 0 1 0 8m2 3a5 5 0 0 1 2 4v1',
    adjust:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    more:'M5 12h.01M12 12h.01M19 12h.01',
    import:'M12 16V3m-5 5 5-5 5 5M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5',
    folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 9h18',
    save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v6h9V3M7 21v-7h10v7',
    file:'M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 0v6h5M8 13h7m-7 4h5',
    reset:'M3 5v6h6M3 11a9 9 0 1 1 2.7 8',
    edit:'m15.7 4.3 1.6-1.6a2 2 0 0 1 2.9 0l1.1 1.1a2 2 0 0 1 0 2.9L8 20l-6 2 2-6Zm0 0 4 4',
    trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    archive:'M5 9v11h14V9M3 4h18v5H3ZM10 13h4',
    empty:'M4 6h16M4 12h9M4 18h6m8-5v8m-4-4h8',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    list:'M4 6h.1M4 12h.1M4 18h.1M9 6h11M9 12h11M9 18h11'
  };
  const svg=key=>art[key]?'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+art[key]+'"/></svg>':icon(key);
  const localKey='emberai:agents:plans:v1';
  const active=()=>document.documentElement.dataset.tool==='agents';
  const language=()=>tr(0,1);
  const say=pair=>pair[language()];
  const {catalog,roles}=m;
  const scopeName=s=>[tr('每个项目都用','All projects'),tr('只在这个项目用','This project'),tr('整套提示词','Full prompt')][s];
  const scopePath=s=>s?tr('项目文件夹/AGENTS.md','project/AGENTS.md'):'~/.codex/AGENTS.md';
  const titleOf=id=>say(catalog.rules[id]);
  // Only format our known heading syntax. Imported Markdown and personal notes stay literal.
  const ruleHtml=text=>{
    const parts=text.match(/^\*\*([^*\n]+)\*\* (.+)$/);
    return parts?'<strong>'+esc(parts[1])+'</strong> '+esc(parts[2]):esc(text);
  };
  const groupName=key=>say(catalog.groups[key]);
  const presetName=i=>i===null?tr('我的搭配','My selection'):catalog.packs[i][2*language()];
  const presetIntro=i=>i===null?tr('自己选择想要的内容','Choose your own preferences'):catalog.packs[i][2*language()+1];
  const planName=plan=>plan.roles?.length===1?say(roles.get(plan.roles[0]).name):presetName(plan.pack);
  const words=(s,n)=>s+' <span class="agNum">'+n+'</span>';
  const selected=yes=>' aria-pressed="'+!!yes+'"';
  const button=(action,key,label,css='agBtn',attributes='')=>'<button type="button" class="'+css+'" data-ag="'+action+'"'+attributes+'>'+(key?svg(key):'')+label+'</button>';
  const mini=(action,key,label,attr='')=>button(action,key,'','agSmall',' aria-label="'+esc(label)+'" title="'+esc(label)+'"'+attr);
  const dialog=$('info'),body=$('infoBody'),box=$('agRoot'),hero=$('agHero'),toast=$('agToast');
  const dialogOpen=' aria-haspopup="dialog"';
  let state,draft,mode='roles',picked=['office'],multi=false;
  let scope=2,pane='all',query='',category='',leadingGroup='G',previewMode=false,noticeTimer,undo=null;
  let visibleGroups=new Set(['G']),filteredClosed=new Set(),fileRead=0;
  const isRoles=()=>mode==='roles';
  const textFor=s=>s===2?m.prompt(state):m.documentFor(state,s);
  const scopeCount=s=>m.list(state,s).length+(state.extra[s].trim()?' +':'');
  const selectionName=()=>say(roles.get(picked[0]).name);
  const heading=()=>isRoles()?tr(picked.length>1?'组合提示词':selectionName()+'的提示词',picked.length>1?'Combined prompt':roles.get(picked[0]).heading):tr('我的提示词','My prompt');
  function message(text,restore=null){
    clearTimeout(noticeTimer);
    undo=restore;
    toast.textContent=text;
    if(restore)toast.insertAdjacentHTML('beforeend',button('undo','reset',tr('撤销','Undo'),'agUndo'));
    noticeTimer=setTimeout(clearMessage,restore?8000:3100);
  }
  function clearMessage(){clearTimeout(noticeTimer);toast.textContent='';undo=null}
  function pop(heading,html,mode=''){
    closeMenu();
    dialog.classList.add('agDialog');
    dialog.classList.toggle('agWide',mode==='templates');
    modal(heading,'<div class="agDialogBody" data-screen="'+mode+'">'+html+'</div>');
  }
  dialog.addEventListener('close',()=>{
    if(!dialog.open){
      fileRead++;dialog.classList.remove('agDialog','agWide');
      if(body.firstElementChild?.classList.contains('agDialogBody'))body.replaceChildren();
    }
  });
  function leave(){
    clearMessage();closeMenu();
    if(dialog.classList.contains('agDialog')&&dialog.open)dialog.close();
  }
  function open(){
    clearMessage();
    if(!state)state=m.recommend(picked,language());
    state.lang=language();
    if(draft)draft.lang=language();
    document.title=tr('Codex 提示词生成器 · EmberAI 万事屋','Codex prompt builder · EmberAI');
    const explain=tr('如何使用和修改 AGENTS.md','Use and edit AGENTS.md');
    $('explain').innerHTML=svg('info')+explain;
    $('explain').title=explain;
    $('explain').setAttribute('aria-label',explain);
    $('officialAction').href=m.references.get('A1')[3];
    $('officialAction').innerHTML=tr('官方文档 ','Official docs ')+svg('out');
    $('footInfo').textContent=tr('使用与修改','Use & edit');
    $('footText').textContent=tr('提示词在本机生成，保存的方案留在当前浏览器。','Prompts are created locally. Saved presets stay in this browser.');
    render();
  }
  function changeMode(next){
    if(mode===next)return;
    if(isRoles())state=draft||m.initial(null,language());
    else{draft=state;state=m.recommend(picked,language())}
    state.lang=language();mode=next;scope=2;previewMode=false;
    clearMessage();render();
    control(next,hero)?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  function roleGrid(){
    const options=catalog.profiles.map(p=>{
      const checked=picked.includes(p.id);
      return '<button type="button" class="agRole" data-ag="role" data-role="'+p.id+'"'+selected(checked)+'>'+
        '<span class="agRoleTop">'+svg(p.id)+'<strong>'+esc(say(p.name))+'</strong></span>'+
        '<small>'+esc(say(p.hint))+'</small><span class="agTick">'+svg('check')+'</span></button>';
    }).join('');
    return '<div class="agBetween agRoleHead"><h2>'+tr('选择职业','Choose your role')+'</h2>'+
      button('multi','', '<span class="agMark">'+svg('check')+'</span>'+tr('多选','Select multiple'),'agText agMulti',selected(multi))+'</div>'+
      '<div class="agRoleGrid" role="group" aria-label="'+tr('职业推荐','Role presets')+'">'+options+'</div>';
  }
  function freeEditor(){
    return '<div class="agBetween agLeftTabs"><div class="agTabs" role="group" aria-label="'+tr('选择提示词','Choose prompts')+'">'+
      button('all','',tr('全部','All'),'agTab',selected(pane==='all'))+
      button('chosen','',words(tr('已选','Picked'),state.ids.length),'agTab',selected(pane==='chosen'))+
      button('custom','',tr('自己写','Write my own'),'agTab',selected(pane==='custom'))+'</div>'+
      button('templates','layers',tr('按任务选','By task'),'agText agPickTask',dialogOpen)+'</div>'+
      '<div id="agComposer"></div>';
  }
  function render(){
    const position=$('agGroups')?.scrollTop||0;
    const recommended=isRoles();
    hero.innerHTML='<div class="agIntro"><h1 id="agTitle" tabindex="-1">Codex '+tr('提示词生成器','prompt builder')+'</h1><p>'+
      (recommended?tr('选好职业，复制到 Codex 就能用。','Pick a role, then copy the prompt.'):
        tr('勾选想要的做法，也可以自己写。','Pick options or write your own.'))+'</p></div>'+
      '<div class="agModes" role="group" aria-label="'+tr('选择使用方式','Choose a mode')+'">'+
      button('roles','people',tr('按职业推荐','By role'),'agMode',selected(recommended))+
      button('mix','adjust',tr('自由搭配','Build my own'),'agMode',selected(!recommended))+'</div>';
    box.classList.toggle('agRoles',recommended);
    box.classList.toggle('agPreview',previewMode);
    box.innerHTML='<section id="agEditor" aria-label="'+tr('选择提示词','Choose prompts')+'">'+
      (recommended?roleGrid():freeEditor())+'</section>'+
      '<section id="agPaper" aria-labelledby="agFile"><div class="agBetween agFilebar"><h2 id="agFile">'+esc(heading())+'</h2>'+
      '<div class="agToolbar agActions">'+button('copy','copy',tr('复制提示词','Copy prompt'),'agBtn agPrimary')+
      '<div class="agSplit">'+mini('menu','more',tr('更多操作','More options'),' aria-expanded="false" aria-controls="agMenu"')+
      '<div id="agMenu" hidden></div></div></div></div>'+
      '<div class="agBetween agSettings"'+(scope===2?' hidden':'')+'><div class="agTabs" role="group" aria-label="'+tr('文件用途','File scope')+'">'+
      button('global','',words(scopeName(0),scopeCount(0)),'agTab',selected(scope===0))+
      button('project','',words(scopeName(1),scopeCount(1)),'agTab',selected(scope===1))+'</div>'+
      mini('combined','x',tr('返回整套提示词','Back to full prompt'))+'</div>'+
      '<div id="agOutput" tabindex="0" role="region" aria-label="'+tr('提示词内容','Prompt text')+'"></div>'+
      '<div id="agMeta"></div></section>'+
      '<div id="agMobile">'+button('swap','eye','','agBtn')+button('quickCopy','copy',tr('复制提示词','Copy prompt'),'agBtn agPrimary')+'</div>';
    if(!recommended)compose();
    if($('agGroups'))$('agGroups').scrollTop=position;
    preview();
  }
  function mobileLabel(){
    const name=isRoles()?tr('换个职业','Change role'):tr('继续搭配','Edit choices');
    control('swap').innerHTML=svg(previewMode?'left':'eye')+(previewMode?name:tr('查看提示词','Preview'));
  }
  function refreshRoles(focus){
    state=m.recommend(picked,language());scope=2;
    $('agEditor').innerHTML=roleGrid();
    $('agFile').textContent=heading();$('agOutput').scrollTop=0;
    preview();clearMessage();
    box.querySelector(focus)?.focus({preventScroll:true});
  }
  function selectRole(key){
    if(multi){
      if(!picked.includes(key))picked.push(key);
      else if(picked.length>1)picked=picked.filter(id=>id!==key);
      else{message(tr('请至少保留一个职业','Choose at least one role'));return}
    }else picked=[key];
    refreshRoles('[data-role="'+key+'"]');
  }
  function adjust(merge=false){
    const previous=draft&&structuredClone(draft);
    const chosen=structuredClone(state);
    if(previous&&m.prompt(previous)&&m.prompt(previous)!==m.prompt(chosen)&&!merge){
      pop(tr('继续搭配','Customize this prompt'),'<p>'+tr('你已有一份搭配。要把这套推荐加进去，还是从推荐重新开始？','You already have a draft. Add this recommendation to it or start over with the recommendation?')+'</p>'+
        '<div class="agFoot">'+button('replaceMix','',tr('从推荐开始','Start over'))+
        button('mergeMix','',tr('加入已有搭配','Add to my draft'),'agBtn agPrimary')+'</div>','merge');
      return;
    }
    if(merge==='merge'&&previous){
      // Keep the user's earlier choices in case two preferences are mutually exclusive.
      for(const id of previous.ids)if(!chosen.ids.includes(id))m.toggle(chosen,id,true);
      chosen.extra=previous.extra;
      delete chosen.roles;
    }
    restore(chosen);
    setPane('chosen');
    if(previous&&m.prompt(previous)!==m.prompt(chosen))message(tr('已更新搭配','Selection updated'),previous);
  }
  function compose(){
    const target=$('agComposer');
    if(pane==='custom'){
      target.innerHTML='<div id="agCustom"><p>'+tr('用自己的话补充几句，原文会放在提示词末尾。','Your own words will appear at the end of the prompt.')+'</p>'+
        [0,1].map(i=>'<label for="agExtra'+i+'">'+scopeName(i)+'</label>'+
        '<textarea id="agExtra'+i+'" data-extra="'+i+'" maxlength="524288" spellcheck="false" placeholder="'+
        esc(i?tr('例如，汇报控制在 5 页以内。','For example, keep this presentation under five slides.'):tr('例如，先用一句话告诉我结果。','For example, give me the result in one sentence first.'))+'"></textarea>').join('')+'</div>';
      state.extra.forEach((v,i)=>{$('agExtra'+i).value=v});
    }else{
      const hint=pane==='chosen'?tr('搜索已选内容','Search my choices'):tr('搜索表格、报错等','Search, e.g. tables or errors');
      const options=['',...m.groups].map(k=>{
        const label=k?groupName(k):tr('全部分类','All topics');
        return '<option value="'+k+'"'+(k===category?' selected':'')+'>'+esc(label)+'</option>';
      }).join('');
      target.innerHTML='<div class="agSearch">'+svg('search')+'<input id="agFind" type="search" placeholder="'+hint+'" aria-label="'+hint+'" aria-keyshortcuts="/" spellcheck="false" autocomplete="off" value="'+esc(query)+'">'+
        mini('clear','x',tr('清空搜索','Clear search'),query?'':' hidden')+
        '<div class="agCategoryBox"><select id="agCategory" aria-label="'+tr('按分类筛选','Filter rules by topic')+'">'+options+'</select>'+svg('down')+'</div></div><div id="agGroups"></div>';
      drawRules();
    }
  }
  const control=(action,root=box)=>root.querySelector('[data-ag="'+action+'"]');
  function drawRules(){
    const list=$('agGroups'),needle=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const selector=$('agCategory');
    selector.title=selector.selectedOptions[0].textContent;
    $('agFind').placeholder=category?tr('搜索此分类','Search this topic'):$('agFind').getAttribute('aria-label');
    const results=m.rules.filter(r=>{
      if(category&&r[0][0]!==category)return false;
      if(pane==='chosen'&&!state.ids.includes(r[0]))return false;
      const index=[...r.slice(0,6),...catalog.rules[r[0]],...catalog.groups[r[0][0]],r[3]==='全局'?'global':'project'].join(' ').toLowerCase();
      return needle.every(q=>index.includes(q));
    });
    const previous=list.scrollTop;
    const ordered=[leadingGroup,...m.groups.filter(k=>k!==leadingGroup)];
    const html=ordered.map(k=>{
      const rows=results.filter(r=>r[0][0]===k);
      if(!rows.length)return '';
      const group=groupName(k);
      const expanded=category||needle.length||pane==='chosen'?!filteredClosed.has(k):visibleGroups.has(k);
      const n=rows.filter(r=>state.ids.includes(r[0])).length;
      const items=rows.map(r=>{
        const id=r[0],on=state.ids.includes(id),name=titleOf(id);
        return '<div class="agItem"><label><input type="checkbox" data-rule="'+id+'" aria-label="'+esc(name)+'"'+(on?' checked':'')+'>'+
          '<span class="agMark">'+svg('check')+'</span>'+
          '<span class="agDescription"><strong>'+esc(name)+'</strong></span></label>'+
          mini('detail','info',tr('查看说明和来源','Details and sources')+' · '+name,' data-id="'+id+'" aria-haspopup="dialog"')+'</div>';
      }).join('');
      return '<div class="agGroup" data-group="'+k+'"><button type="button" class="agGroupTitle" data-ag="group" data-key="'+k+'" aria-expanded="'+expanded+'" aria-controls="agGroup'+k+'">'+
        svg('down')+'<b>'+esc(group)+'</b><span>'+(pane==='chosen'?rows.length:n+'/'+rows.length)+'</span></button>'+
        '<div id="agGroup'+k+'"'+(expanded?'':' hidden')+'>'+items+'</div></div>';
    }).join('');
    let customLink='';
    if(pane==='chosen'&&!category&&!needle.length&&state.extra.some(t=>t.trim()))
      customLink=button('custom','edit',tr('查看自己写的内容','View custom text'),'agText agAdded');
    const filtered=category||needle.length;
    list.innerHTML=html+customLink||'<div class="agBlank">'+svg(filtered?'search':'empty')+
      '<strong>'+ (filtered?tr('没找到相关选项','No matches'):tr('还没选内容','Nothing selected yet'))+'</strong>'+
      (filtered?button('unfilter','',tr('清空筛选','Clear filters'),'agText'):button('all','',tr('去选几项','Browse choices'),'agText'))+'</div>';
    list.scrollTop=previous;
    control('clear',$('agComposer')).hidden=!query;
  }
  function preview(highlight=''){
    const out=$('agOutput'),text=textFor(scope),full=scope===2,previousTop=out.scrollTop;
    const isRole=isRoles(),size=m.bytes(text),amount=size>=1024?(size/1024).toFixed(2)+' KiB':size+' B';
    out.lang=tr('zh-CN','en');
    out.classList.toggle('agFull',full);
    box.querySelector('.agSettings').hidden=full;
    $('agFile').textContent=full?heading():'AGENTS.md';
    if(text&&full){
      const {intro,items,notes}=m.promptParts(state);
      out.innerHTML='<div class="agPrompt">'+(intro?'<p class="agLead">'+esc(intro)+'</p>':'')+
        (items.length?'<ul>'+items.map(({id,text})=>'<li data-doc-id="'+id+'"><span>'+ruleHtml(text)+'</span></li>').join('')+'</ul>':'')+
        notes.map(text=>'<div class="agPersonal">'+esc(text)+'</div>').join('')+'</div>';
    }else if(text){
      out.innerHTML='<pre class="agRaw">'+esc(text)+'</pre>';
    }else{
      const empty=full?tr('还没有选择提示词','No instructions selected'):tr('这里还没有内容','This file is empty');
      out.innerHTML='<div class="agBlank">'+svg('empty')+'<strong>'+empty+'</strong><p>'+
        (full?tr('勾选想要的做法，或用自己的话补充。','Pick preferences or write your own.'):(scope?tr('这里放只用于当前项目的要求。','This file is for the current project.'):tr('这里放每个项目都想用的要求。','This file is for all projects.')))+
        '</p>'+button('add','plus',full?tr('从常用任务开始','Browse tasks'):tr('添加内容','Add instructions'),'agBtn')+'</div>';
    }
    out.scrollTop=previousTop;
    const focus=highlight&&out.querySelector('[data-doc-id="'+highlight+'"]');
    if(focus){
      const a=focus.getBoundingClientRect(),b=out.getBoundingClientRect();
      if(a.bottom>b.bottom-26)out.scrollTop+=a.bottom-b.bottom+30;
      if(a.top<b.top+8)out.scrollTop+=a.top-b.top-14;
      focus.classList.add('agFlash');
    }
    for(const action of ['copy','quickCopy']){
      const btn=control(action);btn.disabled=!text;
      btn.innerHTML=svg('copy')+(full?tr('复制提示词','Copy prompt'):tr('复制内容','Copy text'));
    }
    const warn=scope!==0&&size>32768;
    const dl=button('download','download',tr('下载 AGENTS.md','Download AGENTS.md'),'agText',text?'':' disabled');
    const guide=button('install','info',tr('使用与修改','Use & edit'),'agText agEditGuide',dialogOpen+' aria-label="'+tr('如何使用和修改 AGENTS.md','Use and edit AGENTS.md')+'"');
    $('agMeta').innerHTML=(warn?'<p role="status" class="agWarning">'+tr('这份文件已超过项目指令默认的 32 KiB 总额度，建议精简。','This file exceeds the default 32 KiB project budget. Consider shortening it.')+'</p>':'')+
      '<div class="agBetween agMetadata">'+(full?(isRole?button('adjust','adjust',tr('调整这套提示词','Customize this prompt'),'agText agAccent'):
        button('save','save',tr('保存搭配','Save preset'),'agText agAccent',dialogOpen+(m.prompt(state)?'':' disabled'))):
        '<span class="agFileLocation" title="'+size+' bytes">'+scopePath(scope)+' · '+amount+'</span>')+
      '<div class="agDownloadGroup">'+guide+(full&&!text?'':dl)+'</div></div>';
    if(!isRole){
      control('chosen').querySelector('.agNum').textContent=state.ids.length;
      control('custom').classList.toggle('agHasCustom',state.extra.some(t=>t.trim()));
    }
    mobileLabel();
    ['global','project'].forEach((name,i)=>{
      const el=control(name);
      el.setAttribute('aria-pressed',String(i===scope));
      el.querySelector('.agNum').textContent=scopeCount(i);
    });
    const option=(a,k,zh,en,extra='')=>button(a,k,tr(zh,en),'agOption',extra);
    $('agMenu').innerHTML=
      option('saved','folder','我的搭配','My presets',dialogOpen)+
      (isRole?option('save','save','保存这套提示词','Save this prompt',dialogOpen):'')+
      option('import','import','导入已有文件','Import a file',dialogOpen)+
      (!isRole?option('export','file','导出搭配为 JSON','Export preset as JSON',m.prompt(state)?'':' disabled'):'')+
      '<hr>'+(full?option('split','layers','分成两份文件','Split into two files'):option('combined','file','返回整套提示词','Show full prompt'))+
      (!full?option('both','archive','打包下载两份文件','Download both files',m.documentFor(state,0)&&m.documentFor(state,1)?'':' disabled'):'')+
      option('install','info','使用与修改','Use & edit AGENTS.md',dialogOpen)+
      (!isRole?'<hr>'+option('reset','reset','清空重选','Clear selection',m.prompt(state)?'':' disabled'):'');
  }
  function closeMenu(restoreFocus=false){
    if(!$('agMenu')||$('agMenu').hidden)return;
    $('agMenu').hidden=true;control('menu').setAttribute('aria-expanded','false');
    if(restoreFocus)control('menu').focus();
  }
  function setView(view){
    previewMode=view;box.classList.toggle('agPreview',view);mobileLabel();
    if(matchMedia('(max-width:800px)').matches)window.scrollTo({top:0,behavior:'instant'});
  }
  function changeScope(s){
    if(scope===s)return;
    scope=s;$('agOutput').scrollTop=0;
  }
  function setPane(next,group){
    query='';category=group||'';pane=next;filteredClosed.clear();
    if(group)visibleGroups=new Set([group]);
    for(const tab of ['all','chosen','custom'])control(tab).setAttribute('aria-pressed',String(tab===pane));
    compose();
  }
  function updateRule(id,include){
    const before=structuredClone(state);
    const removed=m.toggle(state,id,include);
    if(scope!==2)changeScope(m.owner(id));
    if(state.roles&&!state.ids.some(key=>state.roles.some(role=>roles.get(role).ids.includes(key))))delete state.roles;
    const list=$('agGroups');
    if(list){
      const old=list.querySelector('[data-rule="'+id+'"]');
      const focus=old===document.activeElement;
      const idx=[...list.querySelectorAll('[data-rule]')].indexOf(old);
      drawRules();
      if(focus){
        const inputs=[...list.querySelectorAll('[data-rule]')];
        (list.querySelector('[data-rule="'+id+'"]')||inputs[Math.min(idx,inputs.length-1)]||control('chosen')).focus({preventScroll:true});
      }
    }
    preview(include?id:'');
    if(removed)message(tr('已用「'+titleOf(id)+'」替换「'+titleOf(removed)+'」',titleOf(id)+' replaced '+titleOf(removed)),before);
    else clearMessage();
  }
  function restore(plan,focusProject=false){
    state=structuredClone(plan);state.lang=language();mode='mix';scope=2;previewMode=false;draft=state;
    const relevant=m.list(state,focusProject&&m.list(state,1).length?1:0).map(row=>row[0][0]);
    const frequency=k=>relevant.filter(group=>group===k).length;
    leadingGroup=[...new Set(relevant)].sort((a,b)=>frequency(b)-frequency(a))[0]||'G';
    pane='all';query='';category='';visibleGroups=new Set([leadingGroup]);filteredClosed.clear();
    render();$('agGroups').scrollTop=0;
  }
  function choose(i,reset=false){
    const before=structuredClone(state),next=m.initial(i,state.lang);
    if(!reset)next.extra=[...state.extra];
    restore(next,!reset);
    message(reset?tr('已清空搭配','Selection cleared'):tr('已选「'+presetName(i)+'」','Loaded '+presetName(i)),before);
  }
  function templates(){
    const choices=m.packs.map((pack,i)=>{
      const chosen=state.pack===i;
      return '<button type="button" data-ag="pick" data-pack="'+i+'" class="agChoice"'+selected(chosen)+'>'+
        '<span><strong>'+esc(presetName(i))+'</strong><small>'+esc(presetIntro(i))+'</small></span>'+
        (chosen?svg('check'):'<small>'+words('',pack.length-3)+'</small>')+'</button>';
    }).join('');
    const blank='<button type="button" class="agChoice" data-ag="blank"'+selected(state.pack===null)+'><span><strong>'+presetName(null)+'</strong><small>'+presetIntro(null)+'</small></span>'+svg(state.pack===null?'check':'plus')+'</button>';
    pop(tr('你想做什么？','What are you working on?'),'<div class="agChoices">'+choices+blank+'</div>'+
      '<p class="agNote">'+tr('选择任务会更新勾选项，你自己写的内容会保留。','Picking a task changes the selection and keeps your own text.')+'</p>','templates');
  }
  function detail(id){
    const r=m.byId.get(id),included=state.ids.includes(id),peer=m.opposite(id);
    const sources=r[6].split(/\s+/).map(token=>{
      const [key,range]=token.split('/'),ref=m.references.get(key);
      const url=new URL(ref[3]);
      if(range)url.hash='L'+range.replace('-','-L');
      const name=url.hostname==='github.com'?url.pathname.split('/').slice(1,3).join('/'):url.hostname;
      return '<a class="agRef" href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer"><span>'+esc(tr(ref[1],ref[2]||name))+'</span>'+
        '<small>'+esc(range?'L'+range:key)+'</small>'+svg('out')+'</a>';
    }).join('');
    pop(titleOf(id),'<div class="agKicker">'+esc(groupName(id[0]))+' · '+scopeName(m.owner(id))+'</div>'+
      '<p class="agRuleText">'+ruleHtml(r[4+language()])+'</p><h3>'+tr('举个例子','Example')+'</h3>'+
      '<p>'+esc(tr(r[7],examples[id]))+'</p><h3>'+tr('参考来源','Sources')+'</h3>'+sources+
      (peer&&state.ids.includes(peer)?'<p class="agNote">'+esc(tr('选用后会替换「'+titleOf(peer)+'」。','Selecting this replaces “'+titleOf(peer)+'”.'))+'</p>':'')+
      '<div class="agFoot">'+button('toggle',included?'minus':'plus',included?tr('取消选择','Remove'):tr('选这一项','Select'),'agBtn'+(included?'':' agPrimary'),' data-id="'+id+'"')+'</div>','detail');
  }
  function install(){
    const official=esc(m.references.get('A1')[3]);
    pop(tr('如何使用和修改 AGENTS.md','Use and edit AGENTS.md'),
      '<div class="agGuide"><p>'+tr('把常用要求写进 AGENTS.md，Codex 在这个项目里就能读到。只用一次时，直接复制到对话框即可。','Use AGENTS.md for recurring project instructions. For a single task, paste the prompt into your Codex chat instead.')+'</p>'+
      '<h3>'+tr('1. 找到项目里的文件','1. Find the project file')+'</h3><p>'+
      tr('打开项目最外层的文件夹。已有 <code>AGENTS.md</code> 就先备份一份。没有就把下载的文件放在这里。','Open the top folder of the project. Back up the existing <code>AGENTS.md</code> before editing it. If there is none, put the downloaded file here.')+'</p>'+
      '<h3>'+tr('2. 用自己的话修改','2. Edit the instructions')+'</h3><p>'+
      tr('用记事本或 VS Code 打开文件，直接改写原句，或另起一行加一条要求。保留其他约定，遇到冲突就替换旧句。','Open the file in a plain text editor such as Notepad or VS Code. Rewrite a line or add a new one. Replace conflicting wording and keep unrelated guidance.')+'</p>'+
      '<div class="agExample">'+tr('- 修改表格后，重新计算合计，再独立复算两条明细。','- After editing a spreadsheet, recalculate totals and verify two rows independently.')+'</div>'+
      '<h3>'+tr('3. 保存并开始新对话','3. Save and start a new chat')+'</h3><p>'+
      tr('用 UTF-8 保存，文件名保持 <code>AGENTS.md</code>，末尾别多出 <code>.txt</code>。在这个项目里新开 Codex 对话，问「这个项目有哪些工作约定？」','Save as UTF-8 with the exact name <code>AGENTS.md</code>, without a trailing <code>.txt</code>. Start a new Codex chat in the project and ask which project instructions apply.')+'</p>'+
      '<details><summary>'+tr('想在网页里改？','Prefer to edit on this page?')+'</summary><p>'+
      tr('导入后，在「已选」里增删条目。改写过的内容放在末尾，可在「自己写」中编辑。下载后对照原文件，确认再替换。','Edit imported choices under Picked. Your own wording stays at the end, under Write my own. Download and compare with the original before replacing it.')+'</p>'+
      button('import','folder',tr('导入已有文件','Import a file'),'agBtn',dialogOpen)+'</details>'+
      '<details><summary>'+tr('想让每个项目都用上？','Use the same instructions for every project?')+'</summary><p>'+
      tr('在「更多操作」中选择「分成两份文件」。把通用约定合并到个人主目录下的 <code>.codex/AGENTS.md</code>，把项目约定放回项目文件夹。设置过 <code>CODEX_HOME</code> 时，通用文件放到该目录。','Choose More options → Split into two files. Merge shared preferences into <code>~/.codex/AGENTS.md</code> and keep project guidance in the project. If you set <code>CODEX_HOME</code>, use that folder for shared preferences.')+'</p>'+
      '<p>'+tr('同一目录里有非空的 <code>AGENTS.override.md</code> 时，Codex 优先读取它。','A non-empty <code>AGENTS.override.md</code> takes precedence in the same directory.')+'</p></details></div>'+
      '<div class="agBetween agGuideLinks"><a href="#help/agents" data-ag="help">'+tr('修改后没生效？','Changes missing?')+'</a><a href="'+official+'" target="_blank" rel="noopener noreferrer">'+tr('官方文档','Official guide')+svg('out')+'</a></div>','install');
  }
  function download(blob,filename){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=filename;a.hidden=true;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  }
  function downloadOne(s){
    const text=textFor(s);
    if(!text)return;
    download(new Blob([text],{type:'text/markdown;charset=utf-8'}),'AGENTS.md');
    message(s===2?tr('已下载 AGENTS.md','AGENTS.md downloaded'):tr('保存到 ','Save to ')+scopePath(s));
  }
  function exportPlan(plan){
    download(new Blob([JSON.stringify(m.serialize(plan),null,2)],{type:'application/json'}),'EmberAI-AGENTS.json');
    message(tr('已导出方案，可在其他浏览器导入','Preset exported for import in another browser'));
  }
  async function copy(){
    const text=textFor(scope);
    if(!text)return;
    let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true}catch{
      const input=document.createElement('textarea');
      input.className='agClipboard';input.value=text;document.body.append(input);input.select();
      try{copied=document.execCommand('copy')}catch{}
      input.remove();control('copy')?.focus({preventScroll:true});
    }
    if(copied){message(scope===2?tr('已复制，粘贴到 Codex 就能用','Copied. Paste into Codex to use it.'):tr('文件内容已复制','File contents copied'));return}
    pop(tr('手动复制','Copy manually'),'<p>'+tr('已选中文件内容，请使用系统复制命令。','Use your system’s copy command on the selected text.')+'</p><textarea id="agManual" readonly></textarea>','manual');
    $('agManual').value=text;$('agManual').select();
  }
  function readSaved(){
    const raw=localStorage.getItem(localKey);
    if(!raw)return [];
    const rows=JSON.parse(raw);
    if(!Array.isArray(rows))throw Error('Invalid presets');
    return rows.map(item=>{
      if(typeof item.name!=='string'||!item.name.trim()||item.name.length>60)throw Error('Invalid name');
      return {name:item.name,data:m.serialize(m.parsePlan(item.data))};
    });
  }
  const storageProblem=()=>tr('浏览器存储不可用。可将当前方案导出为 JSON 文件。','Browser storage is unavailable. Export the current preset as JSON.');
  function saveModal(rename=''){
    const label=rename?tr('重命名','Rename'):tr('保存搭配','Save preset');
    let plans;
    try{plans=readSaved()}catch{
      pop(label,'<p>'+storageProblem()+'</p>'+button('export','save',tr('导出方案','Export preset'),'agBtn agPrimary'),'storage');return;
    }
    let name=rename||planName(state),i=2;
    while(!rename&&plans.some(p=>p.name===name))name=planName(state)+' '+i++;
    pop(label,'<form id="agSaveForm"><label for="agName">'+tr('方案名称','Preset name')+'</label>'+
      '<input id="agName" autocomplete="off" maxlength="60" required><p class="agNote">'+svg('shield')+
      tr('仅保存在当前浏览器，可在「我的搭配」中导出。','Saved in this browser. Export a copy from My presets.')+'</p>'+
      '<p id="agError" role="alert"></p><div class="agFoot">'+button('cancel','',tr('取消','Cancel'))+
      '<button type="submit" class="agBtn agPrimary" id="agSaveBtn">'+tr('保存','Save')+'</button></div></form>','save');
    const input=$('agName'),error=$('agError'),submit=$('agSaveBtn');
    let confirmed='';
    function check(){
      confirmed='';error.textContent='';
      const exists=plans.some(p=>p.name===input.value.trim()&&p.name!==rename);
      if(exists)error.textContent=rename?tr('这个名称已被使用。','This name is in use.'):tr('同名方案已存在，保存将更新它。','Saving will replace the existing preset.');
      submit.disabled=!input.value.trim()||!!rename&&exists;
      submit.textContent=exists&&!rename?tr('更新方案','Replace preset'):tr('保存','Save');
    }
    input.value=name;input.oninput=check;check();input.focus();input.select();
    $('agSaveForm').onsubmit=e=>{
      e.preventDefault();
      const nextName=input.value.trim();
      if(!nextName)return;
      try{
        const latest=readSaved();
        const collision=latest.some(p=>p.name===nextName&&p.name!==rename);
        if(collision&&(rename||confirmed!==nextName)){
          if(rename){error.textContent=tr('这个名称已被使用。','This name is in use.');return}
          confirmed=nextName;error.textContent=tr('确认覆盖已保存的同名方案？','Replace the saved preset with this name?');
          submit.textContent=tr('确认覆盖','Confirm');return;
        }
        const old=rename&&latest.find(p=>p.name===rename);
        if(rename&&!old){saved();return}
        const next=[{name:nextName,data:rename?old.data:m.serialize(state)},...latest.filter(p=>p.name!==nextName&&p.name!==rename)];
        localStorage.setItem(localKey,JSON.stringify(next));
      }catch{error.textContent=storageProblem();return}
      dialog.close();message(tr('已保存「'+nextName+'」','Saved “'+nextName+'”'));
    };
  }
  function saved(){
    const heading=tr('我的搭配','My presets');
    let plans;
    try{plans=readSaved()}catch{
      pop(heading,'<p>'+storageProblem()+'</p>'+button('export','save',tr('导出方案','Export preset'),'agBtn agPrimary'),'storage');return;
    }
    const html=plans.map(({name,data},i)=>'<div class="agSaved" data-index="'+i+'">'+
      '<button class="agLoad" type="button" data-ag="load"><strong>'+esc(name)+'</strong><small>'+esc(planName(data))+' · '+
      tr(data.ids.length+' 个选项',data.ids.length+' choices')+'</small></button>'+
      mini('rename','edit',tr('重命名','Rename'))+mini('savefile','download',tr('导出方案','Export preset'))+
      mini('delete','trash',tr('删除方案','Delete preset'))+'</div>').join('');
    pop(heading,(html?'<div id="agSavedList">'+html+'</div><p class="agNote">'+tr('点击方案名称载入。','Select a preset name to load it.')+'</p>':
      '<div class="agBlank">'+svg('folder')+'<strong>'+tr('还没有保存搭配','No saved presets yet')+'</strong><p>'+tr('保存常用组合，下次可以接着编辑。','Save your favorite combinations and edit them later.')+'</p></div>')+
      '<div class="agFoot">'+button('import','import',tr('导入','Import'))+button('save','save',tr('保存当前方案','Save current preset'),'agBtn agPrimary')+'</div>','saved');
    if(!html)return;
    $('agSavedList').onclick=e=>{
      const row=e.target.closest('[data-index]'),a=e.target.closest('[data-ag]')?.dataset.ag;
      if(!row||!a)return;
      const item=plans[Number(row.dataset.index)];
      if(a==='load'){
        const old=isRoles()&&draft?draft:state;dialog.close();restore(m.parsePlan(item.data));
        message(tr('已载入「'+item.name+'」','Loaded “'+item.name+'”'),old);
      }else if(a==='rename')saveModal(item.name);
      else if(a==='savefile'){exportPlan(item.data);dialog.close()}
      else if(a==='delete'){
        pop(tr('删除方案','Delete preset'),'<p>'+esc(tr('从当前浏览器删除「'+item.name+'」？','Delete “'+item.name+'” from this browser?'))+'</p>'+
          '<p id="agError" role="alert"></p><div class="agFoot">'+button('saved','',tr('取消','Cancel'))+
          '<button class="agBtn agDanger" type="button" id="agDelete">'+tr('确认删除','Delete')+'</button></div>','delete');
        $('agDelete').onclick=()=>{
          try{localStorage.setItem(localKey,JSON.stringify(readSaved().filter(p=>p.name!==item.name)))}
          catch{$('agError').textContent=storageProblem();return}
          saved();
        };
      }
    };
  }
  function importer(){
    pop(tr('导入已有提示词','Import a prompt'),
      '<div class="agBetween agImportTop"><label class="agBtn" for="agInputFile">'+svg('folder')+tr('选择文件','Choose file')+
      '<input id="agInputFile" type="file" accept=".md,.markdown,.txt,.json"></label>'+
      '<small id="agFilename">AGENTS.md / JSON</small></div>'+
      '<textarea id="agPaste" spellcheck="false" aria-label="'+tr('粘贴已有规则','Paste existing rules')+'" placeholder="'+tr('也可以在这里粘贴 Markdown 内容…','Or paste Markdown here…')+'"></textarea>'+
      '<div class="agBetween" id="agImportScope"><label for="agScope">'+tr('导入到','Import into')+'</label><select id="agScope"><option value="2">'+scopeName(2)+'</option><option value="0">'+scopeName(0)+'</option><option value="1">'+scopeName(1)+'</option></select></div>'+
      '<p class="agNote" id="agImportHint"></p><p id="agError" role="alert"></p>'+
      '<div class="agFoot">'+button('cancel','',tr('取消','Cancel'))+'<button type="button" class="agBtn agPrimary" id="agApply" disabled>'+tr('导入','Import')+'</button></div>','import');
    const file=$('agInputFile'),input=$('agPaste'),target=$('agScope'),apply=$('agApply'),error=$('agError'),hint=$('agImportHint');
    let pending=null,jsonFile=false;
    target.value=String(scope);
    function validate(detect=false){
      const text=input.value;
      error.textContent='';pending=null;apply.disabled=true;
      const json=jsonFile||/^\s*\{\s*"/.test(text);
      $('agImportScope').hidden=json;
      hint.textContent=tr('只在本机读取，原文件保持不变。','The original file stays on your device and is left unchanged.');
      if(!text.trim())return;
      if(json){
        try{pending=m.parsePlan(JSON.parse(text))}
        catch{error.textContent=tr('请选择由本工具导出的有效 JSON 方案。','Choose a valid JSON preset exported by this tool.');return}
        hint.textContent=tr('已识别 '+pending.ids.length+' 个选项，内置提示词跟随网页语言。','Found '+pending.ids.length+' choices. Built-in prompts use the page language.');
      }else{
        if(m.bytes(text)>524288||text.includes('\0')){error.textContent=tr('请导入 512 KiB 以内的纯文本文件。','Import plain text up to 512 KiB.');return}
        if(detect){
          const first=text.split('\n',1)[0].trim(),s=m.title.findIndex(t=>t.includes(first));
          if(s!==-1)target.value=String(s);
        }
        const s=Number(target.value);
        if(s===2){
          pending=m.readPrompt(text,language());
          if(!pending){pending=m.initial(null,language());pending.extra[1]=text}
          hint.textContent=tr('已识别 '+pending.ids.length+' 个选项，其他文字保留在末尾的「自己写」中。','Found '+pending.ids.length+' choices. Your text stays at the end under Write my own.');
        }else{
          const result=m.parseMarkdown(text,s);
          const base=isRoles()?(draft||m.initial(null,language())):state;
          pending=structuredClone(base);pending.ids=base.ids.filter(id=>m.owner(id)!==s).concat(result.ids);
          pending.extra[s]=result.extra;delete pending.roles;
          hint.textContent=tr('已识别 '+result.ids.length+' 个选项，其余内容保留在「自己写」。','Found '+result.ids.length+' items. Other text stays in Write my own.');
        }
      }
      apply.disabled=false;
    }
    target.onchange=()=>validate();
    input.oninput=()=>{fileRead++;jsonFile=false;file.value='';$('agFilename').textContent='AGENTS.md / JSON';validate(true)};
    file.onchange=async()=>{
      const selected=file.files?.[0];if(!selected)return;
      const token=++fileRead;
      pending=null;apply.disabled=true;input.value='';$('agFilename').textContent=selected.name;
      const isJson=/\.json$/i.test(selected.name);
      if(selected.size>(isJson?6500000:524288)){error.textContent=tr('文件太大，请选择较小的 AGENTS.md 或方案文件。','Choose a smaller AGENTS.md or preset file.');return}
      try{
        const text=new TextDecoder('utf-8',{fatal:true}).decode(await selected.arrayBuffer());
        if(token!==fileRead)return;
        jsonFile=isJson;input.value=text;validate(true);
        if(!text.trim())error.textContent=tr('这个文件是空的。','This file is empty.');
      }catch{if(token===fileRead)error.textContent=tr('读取失败，请使用 UTF-8 文本文件。','Unable to read this file. Use UTF-8 text.')}
    };
    apply.onclick=()=>{
      if(!pending)return;
      const old=isRoles()&&draft?draft:state,s=Number(target.value),isJson=$('agImportScope').hidden;
      dialog.close();restore(pending);
      if(!isJson){
        changeScope(s);preview();
        const extra=s===2?1:s;
        if(state.extra[extra].trim()){setPane('custom');$('agExtra'+extra).focus({preventScroll:true})}
        else setPane('chosen');
      }
      message(tr('已导入，可继续编辑','Imported. Ready to edit.'),old);
    };
    validate();
  }
  function action(e){
    const btn=e.target.closest('[data-ag]');if(!btn||btn.disabled)return;
    const a=btn.dataset.ag;
    if(a!=='menu')closeMenu();
    switch(a){
      case 'roles':case 'mix':changeMode(a);break;
      case 'role':selectRole(btn.dataset.role);break;
      case 'multi':multi=!multi;if(!multi)picked=picked.slice(0,1);refreshRoles('[data-ag=multi]');break;
      case 'adjust':adjust();break;
      case 'replaceMix':case 'mergeMix':dialog.close();adjust(a==='mergeMix'?'merge':'replace');break;
      case 'templates':templates();break;
      case 'pick':dialog.close();choose(Number(btn.dataset.pack));break;
      case 'blank':dialog.close();choose(null);break;
      case 'reset':choose(null,true);break;
      case 'undo':if(undo){restore(undo);message(tr('已撤销','Undone'))}break;
      case 'all':case 'chosen':case 'custom':setPane(a);break;
      case 'group':{
        const k=btn.dataset.key,opening=btn.getAttribute('aria-expanded')==='false';
        const filtered=query.trim()||category||pane==='chosen';
        if(filtered){if(opening)filteredClosed.delete(k);else filteredClosed.add(k)}
        else if(opening)visibleGroups.add(k);else visibleGroups.delete(k);
        btn.setAttribute('aria-expanded',String(opening));$('agGroup'+k).hidden=!opening;
        if(opening){
          const host=$('agGroups'),rect=btn.getBoundingClientRect(),view=host.getBoundingClientRect();
          if(rect.bottom>view.bottom-104)host.scrollTop+=rect.top-view.top;
        }
        break;
      }
      case 'detail':detail(btn.dataset.id);break;
      case 'toggle':dialog.close();updateRule(btn.dataset.id,!state.ids.includes(btn.dataset.id));break;
      case 'unfilter':setPane(pane);$('agFind').focus();break;
      case 'clear':query='';$('agFind').value='';filteredClosed.clear();drawRules();$('agFind').focus();break;
      case 'global':case 'project':changeScope(a==='global'?0:1);preview();break;
      case 'split':changeScope(textFor(0)?0:1);preview();break;
      case 'combined':changeScope(2);preview();break;
      case 'copy':case 'quickCopy':copy();break;
      case 'menu':{
        if(!$('agMenu').hidden){closeMenu();break}
        $('agMenu').hidden=false;btn.setAttribute('aria-expanded','true');
        if(!e.detail)$('agMenu').querySelector('button:enabled')?.focus();
        break;
      }
      case 'download':downloadOne(scope);break;
      case 'both':download(m.zip(state),'AGENTS.zip');message(tr('已打包全局和项目文件','Global and project files exported'));break;
      case 'export':if(dialog.open)dialog.close();exportPlan(state);break;
      case 'install':install();break;
      case 'help':case 'cancel':dialog.close();break;
      case 'save':saveModal();break;
      case 'saved':saved();break;
      case 'import':importer();break;
      case 'swap':setView(!previewMode);break;
      case 'add':{
        if(scope===2){templates();break}
        if(isRoles()){adjust();break}
        const key=scope?(m.packs[state.pack]?.slice(3).find(id=>m.owner(id)===1)?.[0]||'D'):'G';
        setView(false);setPane('all',key);
        box.querySelector('[data-group="'+key+'"] input')?.focus({preventScroll:true});break;
      }
    }
  }
  for(const surface of [box,hero,toast,body])surface.addEventListener('click',e=>{
    if(active()&&(surface!==body||e.target.closest('.agDialogBody')))action(e);
  });
  box.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='agFind'&&!e.isComposing){
      query=el.value;filteredClosed.clear();drawRules();$('agGroups').scrollTop=0;
    }else if(el.dataset.extra!=null){
      const s=Number(el.dataset.extra);
      if(m.bytes(el.value)>524288){el.value=state.extra[s];message(tr('自定义内容请控制在 512 KiB 以内。','Keep custom content under 512 KiB.'));return}
      clearMessage();if(scope!==2)changeScope(s);state.extra[s]=el.value;preview();
      $('agOutput').scrollTop=$('agOutput').scrollHeight;
    }
  });
  box.addEventListener('compositionend',e=>{
    if(e.target.id==='agFind')e.target.dispatchEvent(new Event('input',{bubbles:true}));
  });
  box.addEventListener('change',e=>{
    if(e.target.id==='agCategory'){
      category=e.target.value;filteredClosed.clear();drawRules();$('agGroups').scrollTop=0;
    }
    if(e.target.dataset.rule)updateRule(e.target.dataset.rule,e.target.checked);
  });
  box.addEventListener('focusin',e=>{
    if(scope!==2&&e.target.dataset.extra!=null){changeScope(Number(e.target.dataset.extra));preview()}
  });
  $('goAgents').addEventListener('click',()=>{if(active())window.scrollTo({top:0,behavior:'instant'})});
  for(const evt of ['click','focusin'])document.addEventListener(evt,e=>{
    if(active()&&!e.target.closest('.agSplit'))closeMenu();
  });
  document.addEventListener('keydown',e=>{
    if(!active()||!state||dialog.open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&!$('agMenu').hidden){e.preventDefault();closeMenu(true);return}
    if(e.key==='/'&&!e.target.matches('input,textarea,select,[contenteditable]')){
      e.preventDefault();if(isRoles())changeMode('mix');setView(false);if(pane==='custom')setPane('all');
      $('agFind').focus();$('agFind').select();
    }
  });
  return {active,open,leave,install};
}
