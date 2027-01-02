'use strict';
(()=>{
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const en=document.documentElement.lang==='en', t=(zh,english)=>en?english:zh;
  const lab=$('#qualityLab'),route=$('#reconnectRoute');
  if(lab){
    CodexCheck.mount(lab,en);
    $('#restated a[href="#test"]')?.addEventListener('click',e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)lab.querySelector('[data-q="control"]')?.click();
    });
    $('#missing-reply a[href="#test"]')?.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||lab.querySelector('textarea').value)return;
      lab.querySelector('[data-q="follow"]')?.click();
    });
    const openControl=()=>{if(location.hash==='#restated')$('#restated').open=true};
    openControl();
    addEventListener('hashchange',openControl);
  }
  if(route)CodexCheck.route(route,en,(id,n)=>id==='reconnect'&&n===3?
    '#waiting-for-network':route.dataset.help+'/'+id+(n?'/'+(n+1):''));
  // 保留浏览器原生的同题链接和下载。手动换语言时记住选择，并尽量留在同一节。
  const lang=$('#languageSwitch'),info=$('#info');
  const updateLink=()=>{
    const url=new URL(lang.href);
    url.hash=location.hash && ($('.reader') || $('.skillsPage')) && document.getElementById(location.hash.slice(1))?location.hash:'';
    lang.href=url.href;
  };
  updateLink();
  addEventListener('hashchange',updateLink);
  // 只暂存分类和章节位置，不记录搜索内容。跨页切换使用真实语言链接，保留浏览器后退。
  const switchKey='emberai:guide-language';
  const topLine=()=>$('header').getBoundingClientRect().bottom+30;
  lang.addEventListener('click',event=>{
    if(event.button||event.metaKey||event.altKey||event.ctrlKey||event.shiftKey||event.defaultPrevented)return;
    const locale=en?'zh':'en';
    try{localStorage.setItem('emberai:language',locale)}catch{}
    const current=all('article .chapter').findLast(el=>el.getBoundingClientRect().top<=topLine()+1);
    const state={page:document.body.dataset.guide,locale,at:Date.now(),group:$('[data-group][aria-pressed=true]')?.dataset.group};
    if(current){
      const rect=current.getBoundingClientRect();
      state.section=current.id;
      state.fraction=Math.max(0,Math.min(1,(topLine()-rect.top)/Math.max(1,rect.height)));
    }
    try{sessionStorage.setItem(switchKey,JSON.stringify(state))}catch{}
  });
  function resumeLanguage(){
    let state;
    try{
      const stored=sessionStorage.getItem(switchKey);
      if(!stored)return;
      sessionStorage.removeItem(switchKey);
      state=JSON.parse(stored);
    }catch{return}
    if(!state||state.page!==document.body.dataset.guide||state.locale!==(en?'en':'zh')||Date.now()-state.at>15000)return;
    const group=all('[data-group]').find(b=>b.dataset.group===state.group);
    if(group)group.click();
    const target=state.section&&document.getElementById(state.section);
    if(target?.matches('article .chapter')&&Number.isFinite(state.fraction)){
      const restore=()=>{
        const r=target.getBoundingClientRect();
        scrollBy({top:r.top+r.height*state.fraction-topLine(),behavior:'instant'});
      };
      restore();
      if(location.hash)window.addEventListener('load',restore,{once:true});
    }
    document.dispatchEvent(new Event('ember-language'));
  }
  document.addEventListener('DOMContentLoaded',resumeLanguage,{once:true});
  for(const button of [$('#explain'),$('#footInfo')])button.onclick=()=>info.showModal();
  $('#info [data-close]').onclick=()=>info.close();
  info.addEventListener('click',event=>{
    if(event.target===info){
      const r=info.getBoundingClientRect(),{clientX:x,clientY:y}=event;
      if(x<r.left||x>r.right||y<r.top||y>r.bottom)info.close();
    }
  });
  $('#toTop').onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});

  // Keep every section readable without JavaScript. Enhance only multi-skill catalogs.
  const picker=$('.skPicker');
  if(picker){
    const narrow=matchMedia('(max-width:940px)');
    const links=all('[data-skill]'),panels=all('[data-skill-panel]'),find=$('#skFind');
    const promo=$('.skPromo');
    function positionPromo(panel){
      if(promo)(narrow.matches?panel.querySelector('.skPrompt'):picker).after(promo);
    }
    const fit=()=>{
      picker.open=!narrow.matches;
      positionPromo(panels.find(p=>!p.hidden)||panels[0]);
    };
    fit();
    narrow.addEventListener('change',fit);
    function showSkill(){
      const target=document.getElementById(location.hash.slice(1))?.closest('[data-skill-panel]')||panels[0];
      for(const p of panels)p.hidden=p!==target;
      positionPromo(target);
      for(const link of links){
        if(link.dataset.skill===target.id)link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
      if(narrow.matches)picker.open=false;
      if(location.hash==='#'+target.id){
        target.scrollIntoView({block:'start'});
        target.focus({preventScroll:true});
      }
    }
    showSkill();
    addEventListener('hashchange',showSkill);
    for(const link of links)link.addEventListener('click',e=>{
      if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&link.hash===location.hash){
        e.preventDefault();showSkill();
      }
    });
    if(find){
      find.hidden=false;
      const targets=links.map(link=>[link,(link.textContent+' '+document.getElementById(link.dataset.skill).querySelector('.skLead').textContent).toLowerCase()]);
      const filter=()=>{
        const q=find.value.trim().toLowerCase();
        for(const [link,words] of targets)link.hidden=!words.includes(q);
        $('#skEmpty').hidden=links.some(link=>!link.hidden);
      };
      find.addEventListener('input',filter);
      addEventListener('pageshow',filter);
    }
  }
  // Clipboard access always follows a deliberate click. Keep the full text usable offline.
  for(const button of all('[data-clip]')){
    const text=document.getElementById(button.dataset.clip);
    const isInstall=button.classList.contains('skPrimary');
    const feedback=button.closest('[data-skill-panel]').querySelector(isInstall?'.skTip':'.skExampleStatus');
    const label=button.querySelector('span'),original=label.textContent;
    let restore;
    button.hidden=false;
    button.addEventListener('click',async()=>{
      clearTimeout(restore);
      label.textContent=original;
      button.style.minWidth='';
      try{
        await navigator.clipboard.writeText(text.textContent);
        button.style.minWidth=button.offsetWidth+'px';
        label.textContent=t('已复制','Copied');
        restore=setTimeout(()=>{label.textContent=original;button.style.minWidth=''},2500);
        feedback.textContent=isInstall?t('已复制。粘贴到 Codex，发送后按提示确认。','Copied. Paste into Codex, send and review any prompts.'):
          t('示例已复制。粘贴到对应窗口，按需修改。','Example copied. Paste it into the relevant chat and edit as needed.');
      }catch{
        const panel=text.closest('details');
        if(panel)panel.open=true;
        const range=document.createRange();
        range.selectNodeContents(text);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        text.scrollIntoView({block:'nearest'});
        feedback.textContent=t('请手动复制选中的文字。','Copy the selected text manually.');
      }
    });
  }
  const ipLink=$('#runIPCheck');
  if(ipLink){
    // Keep the referral and code in view on return, including in single-tab webviews.
    const showOffer=()=>$('.ipStart').after($('.ipDeal'));
    function leaveForCheck(){
      showOffer();
      try{history.replaceState({...history.state,ipOffer:true},'')}catch{}
    }
    if(history.state?.ipOffer)showOffer();
    ipLink.addEventListener('click',leaveForCheck);
    ipLink.addEventListener('auxclick',e=>{if(e.button===1)leaveForCheck()});
  }
  const box=$('#search');
  if(box){
    const {topics,issues,main,names}=JSON.parse($('#catalog').textContent);
    const hits=$('#hits');
    function find(){
      const raw=box.value.trim(),q=GuideSearch.clean(raw);
      hits.replaceChildren();
      $('#results').hidden=!raw;
      $('#clearHelp').hidden=!raw;
      $('#helpShortcut').hidden=!!raw;
      $('.directory').hidden=!!raw;
      if(!raw)return;
      const matches=GuideSearch.match(issues,raw);
      const results=[];
      if(GuideSearch.ipCheck(raw)){
        results.push([$('#goIP').href,t('IP 纯净度检测','IP reputation check')]);
      }
      const add=(k,anchor='')=>{
        const topic=topics[k];
        if(topic&&!results.some(([url])=>url.split('#')[0]===topic[0]))results.push([topic[0]+anchor,topic[1]]);
      };
      const first=matches[0];
      const target=first?.id==='local-reconnect'&&first.plans[GuideSearch.suggest(first,raw)];
      if(target?.anchor)results.push([topics.computer[0]+'#'+target.anchor,target.title]);
      if(Object.hasOwn(names,q))add(names[q]);
      if(/agents?md/.test(q)&&/不生效|没生效|没照做|不遵守|忽略|没读|未加载|截断|缺失|notworking|notload|notread|ignor|truncat|missing/.test(q))add('agents');
      if(/提示词|职业推荐|自由搭配|prompt|^agents?md$|(?:编辑|写|生成|修改|导入|下载|保存|edit|create|generate|write).*agents?md|agents?md.*(?:生成|修改|怎么写|放哪|编辑|generator|builder|template|location)/.test(q))add('prompts');
      if(/unabletoloadconversation|无法(?:载入|加载)(?:对话|会话)/.test(q))add('history','#load');
      if(/各国|比价|价格|多少钱|月费|含税|税率|未税|pric|monthlycost|howmuch|vat|税费|taxrate|cny|usd|php|inr|philippines|japan|india|菲律宾|印度|日本/.test(q))add('prices');
      if(/怎么订阅|怎么买|购买渠道|怎么开通|webvs|vsapp|howtosubscribe|billingplatform|支付方式|订阅渠道|appl[e]?vs|googleplayvs/.test(q))add('plans');
      const id=matches[0]?.id;
      const anchor=id==='reconnect'&&GuideSearch.suggest(matches[0],raw)===3?'#waiting-for-network':
        {'duplicate-charge':'#twice','payment-auth':'#case-4','card-declined':'#case-3','api-quota':'#quota'}[id];
      const retrying=GuideSearch.busyRetry(raw);
      if((id==='capacity'||id==='reconnect')&&retrying)add('reconnect','#server-busy');
      if(id)add(main[id],anchor);
      if(q.includes('agentsmd'))add('prompts');
      if(/webvs|appstore|googleplay|iphone|android|苹果|安卓|官网|subscription|开通/.test(q))add('plans');
      for(const item of matches){
        if(item.id==='capacity'&&retrying){
          results.push([item.url.replace('#help/capacity','#help/server-busy'),t('核对重试结果','Check the retry outcome')]);
          continue;
        }
        const index=GuideSearch.suggest(item,raw);
        const label=item.plans[index]?.anchor?t('查看分步检查','Step-by-step checks'):item.title;
        results.push([item.url+(index?'/'+(index+1):''),label]);
      }
      $('#found').textContent=results.length?t('最相关的结果','Top matches'):t('没有匹配项，请缩短关键词或查看下方分类。','No match. Try fewer words or browse the topics below.');
      $('.directory').hidden=!!results.length;
      for(const [url,label] of results.slice(0,6)){
        const a=document.createElement('a'),detail=document.createElement('small');
        a.href=url;
        a.textContent=url.endsWith('#server-busy')?
          t('Codex 服务器繁忙，正在重新连接','Codex · Server is busy, reconnecting'):
          url.endsWith('#waiting-for-network')?
          t('Codex 等待网络，发送请求失败','Codex waiting for network · Error sending request'):label;
        detail.textContent=url===$('#goIP').href?t('工具 · 推广','Tool · Ad'):
          url.includes('#help')?t('工具','Tool'):t('指南','Guide');
        a.append(detail);
        hits.append(a);
      }
    }
    box.addEventListener('input',find);
    $('#clearHelp').onclick=()=>{box.value='';find();box.focus()};
    $('.catalogRail').hidden=false;
    const groups=all('[data-group]');
    function showCategory(button){
      const id=button.dataset.group;
      for(const item of groups)item.setAttribute('aria-pressed',String(item===button));
      $('#categoryTitle').textContent=button.querySelector('.wide').textContent;
      for(const item of all('[data-section]'))item.hidden=id!=='all'&&item.dataset.section!==id;
      if(box.value){box.value='';find()}
    }
    for(const button of groups)button.onclick=()=>showCategory(button);
    document.addEventListener('keydown',e=>{
      if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||info.open)return;
      if(e.key==='/'&&e.target!==box){e.preventDefault();box.focus();}
      if(e.target!==box)return;
      if(e.key==='Enter'){e.preventDefault();hits.querySelector('a')?.click();}
      if(e.key==='Escape'){box.value='';find();}
    });
    addEventListener('pageshow',find);
  }
  for(const btn of all('.copy')){
    btn.hidden=false;
    btn.addEventListener('click',async()=>{
      const code=btn.closest('.copyBox').querySelector('code');
      try{
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent=t('已复制','Copied');
      }catch{
        const range=document.createRange();
        range.selectNodeContents(code);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        btn.textContent=t('已选中，请手动复制','Selected — copy manually');
      }
      setTimeout(()=>btn.textContent=t('复制','Copy'),2600);
    });
  }
  // Only share the published article and its stable section ID. Do not copy URL parameters or local paths.
  for(const button of all('.citeSection')){
    const group=button.closest('.citeGuide'),section=button.closest('.chapter');
    const status=group.querySelector('[role="status"]');
    const page=document.querySelector('link[rel=canonical]').href;
    const finding=section.querySelector('.studyFinding')?.textContent;
    if(finding)button.textContent=t('复制结论和出处','Copy finding and source');
    const citation=(finding?finding+'\n':'')+$('article .byline').textContent+' · '+$('article h1').textContent+
      ' — '+section.querySelector('h2').textContent+' ('+$('article time').dateTime+')\n'+page+'#'+section.id;
    group.hidden=false;
    button.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(citation);
        status.textContent=finding?t('已复制结论、核对日期和本节链接','Copied the finding, review date and section link.'):t('已复制标题、核对日期和本节链接','Copied the title, review date and section link.');
      }catch{
        status.textContent=citation;
        const range=document.createRange();
        range.selectNodeContents(status);
        const selection=window.getSelection();
        selection.removeAllRanges();selection.addRange(range);
      }
    });
  }
  const calc=$('.calc');
  if(calc){
    const a=$('#gross'),r=$('#tax-rate');
    function update(){
      const n=a.valueAsNumber/(1+r.valueAsNumber/100);
      $('#net-value').textContent=a.validity.valid&&r.validity.valid&&Number.isFinite(n)?n.toLocaleString(en?'en-US':'zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
    }
    calc.hidden=false;
    calc.addEventListener('input',update);
    addEventListener('pageshow',update);
  }
  const filter=$('#only-explicit');
  if(filter){
    $('.exact').hidden=false;
    const filterPrices=()=>all('#web-prices [data-kind="estimate"]').forEach(row=>row.hidden=filter.checked);
    filter.addEventListener('change',()=>{filterPrices();$('.prices').open=true;});
    addEventListener('pageshow',filterPrices);
  }
  const anchors=all('.toc a');
  if(anchors.length){
    const chapters=anchors.map(a=>$(a.hash));
    function mark(){
      const threshold=$('header').getBoundingClientRect().bottom+44;
      const nearest=Math.max(0,chapters.findLastIndex(ch=>ch.getBoundingClientRect().top<=threshold));
      anchors.forEach((a,i)=>i===nearest?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    mark();
    addEventListener('scroll',mark,{passive:true});
    addEventListener('resize',mark);
    addEventListener('pageshow',mark);
  }
})();
