'use strict';
const fs=require('node:fs'),path=require('node:path');
const folder=path.join(__dirname,'skills');
const home='https://github.com/Ember-Echo-hub/EmberAI-Codex-Skills';
const icons=['layers','code','terminal','wrench','book','shield','box','check','clock','loop','lock','bolt','alert','atlas','source'];

// One bilingual record per published skill. Never resolve /latest at install time.
function prepare(records){
  const ids=new Set();
  if(!records.length)throw Error('缺少技能数据');
  return records.map(item=>{
    const {id,version,repo,digest,date,demo,examples,faq}=item;
    const check=(ok,key)=>{if(!ok)throw Error('Invalid skill '+id+' / '+key)};
    check(/^[a-z][a-z0-9-]{0,63}$/.test(id)&&!ids.has(id),'id');
    ids.add(id);
    check(/^https:\/\/github\.com\/Ember-Echo-hub\/[\w.-]+$/.test(repo),'repository');
    check(/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(version)&&/^[a-f0-9]{64}$/.test(digest),'release');
    check(/^\d{4}-\d\d-\d\d$/.test(date)&&new Date(date).toISOString().slice(0,10)===date,'date');
    const expand=s=>s.replaceAll('{id}',id).replaceAll('{version}',version);
    const tag=expand(item.tag),asset=expand(item.asset),source=expand(item.source);
    check([tag,asset,...source.split('/')].every(p=>/^[\w-][\w.-]*$/.test(p))&&tag.includes(version)&&asset.endsWith('.zip'),'paths');
    const archive=repo+'/releases/download/'+tag+'/'+asset;
    check(icons.includes(item.icon)&&demo.results.length&&demo.results.every(r=>icons.includes(r.icon)),'icons');
    check(examples.length&&faq.length&&demo.before.length,'content');
    for(const pair of [item.name,item.tagline,item.description,item.prompt,demo.from,demo.to,...demo.before,
      ...demo.results.map(r=>r.text),...[...examples,...faq].flatMap(s=>[s.title,s.text])])
      check(Array.isArray(pair)&&pair.length===2&&pair.every(x=>typeof x==='string'&&x.trim()),'translations');
    const install=item.prompt.map(s=>{
      check(s.includes('{url}')&&s.includes('{sha256}')&&s.includes('{id}'),'install prompt');
      return expand(s).replaceAll('{url}',archive).replaceAll('{sha256}',digest);
    });
    return {...item,tag,asset,source,archive,install};
  }).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
const catalog=prepare(fs.readdirSync(folder).filter(f=>f.endsWith('.json')).map(f=>{
  const item=JSON.parse(fs.readFileSync(path.join(folder,f),'utf8'));
  if(f!==item.id+'.json')throw Error('技能文件名必须匹配 id '+f);
  return item;
}));
const topic={
  path:'codex/skills',short:['Codex Skills','Codex Skills'],review:catalog[0].date,
  title:['Codex Skills · 安装与使用示例','Codex Skills · Installation and examples'],
  desc:['复制安装指令，让 Codex 配置双对话协作或无损交接。查看执行与审计的配对示例、权限和下载包校验值。','Copy an install prompt for Codex Duo or Codex Handoff. Explore worker and reviewer prompts, permissions and package checksums.']
};
function render(t,g,escape,items=catalog,referral=''){
  const a=(href,text,icon='out')=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+text+g(icon)+'</a>';
  const text=pair=>escape(t(...pair));
  const copy=(id,label,primary=false)=>'<button type="button" class="skCopy'+(primary?' skPrimary':'')+'" data-clip="'+id+'" hidden>'+g('copy')+'<span>'+label+'</span></button>';
  const example=(id,title,body)=>'<div class="skExample"><div class="skRow"><h3>'+text(title)+'</h3>'+copy(id,t('复制示例','Copy example'))+'</div><p id="'+id+'">'+text(body)+'</p></div>';
  const option=(title,body)=>'<details><summary>'+title+g('down')+'</summary><p>'+body+'</p></details>';
  const label=t('选择技能','Choose a skill');
  const promo=referral?`<div class="skPromo" data-nosnippet>
    <small>${t('推广','Ad')}</small><span>${t('ChatGPT 订阅代充','ChatGPT plan top-ups')}</span>
    <a href="${escape(referral)}" target="_blank" rel="sponsored nofollow noopener noreferrer">${t('前往 ProdClub','Visit ProdClub')}${g('out')}</a>
  </div>`:'';
  const directory=items.length===1?'':`
    <aside class="skDirectory" aria-label="${label}">
      <details class="skPicker" open>
        <summary>${g('layers')}<span>${t('切换技能','Switch skill')}</span><small>${t('共 '+items.length+' 款',items.length+' skills')}</small>${g('down')}</summary>
        <div class="skList">
          <div class="skRow"><b>${t('全部技能','All skills')}</b><small>${items.length}</small></div>
          ${items.length<6?'':'<input type="search" hidden id="skFind" autocomplete="off" aria-label="'+t('搜索技能','Find a skill')+'" placeholder="'+t('搜索技能或用途','Search skills')+'">'}
          <div class="skEntries">${items.map(s=>`<a href="#${s.id}" data-skill="${s.id}">${g(s.icon)}<span>${text(s.name)}<small>${s.id}</small></span></a>`).join('')}</div>
          <p role="status" hidden id="skEmpty">${t('没有匹配项，试试其他关键词。','No matches. Try another keyword.')}</p>
        </div>
      </details>
      ${promo}
    </aside>`;
  function panel(s){
    const {id,repo,demo}=s;
    return `<div id="${id}" class="skPanel" data-skill-panel tabindex="-1">
<div class="skFeature">
  <div class="skLead">
    <div class="skName"><div class="skMark">${g(s.icon)}</div><h2>${text(s.name)}</h2><span>v${s.version}</span></div>
    <p class="skBenefit">${text(s.tagline)}</p>
    <p>${text(s.description)}</p>
    <div class="skActions">${copy(id+'-install',t('复制安装提示词','Copy install prompt'),true)}${a(s.archive,t('下载 ZIP','Download ZIP'),'download')}</div>
    <p class="skTip" role="status">${t('复制后发给 Codex，自动安装并检查结果。','Send it to Codex to install and verify.')}</p>
  </div>
  <div class="skDemo" aria-label="${t('使用示例','Example')}" role="group">
    <div class="skThread"><b>${g('clock')}${text(demo.from)}</b>${demo.before.map((pair,i)=>'<p'+(!i&&demo.revised?' class="skOld"':'')+'>'+text(pair)+'</p>').join('')}</div>
    <div class="skFlow">${g('down')}<span>$${id}</span></div>
    <div class="skThread skNew"><b>${g('terminal')}${text(demo.to)}</b>
      ${demo.results.map(r=>'<div>'+g(r.icon)+text(r.text)+'</div>').join('')}
    </div>
  </div>
</div>
<details class="skPrompt"><summary>${g('code')}${t('查看完整安装提示词','View full install prompt')}${g('down')}</summary>
<pre tabindex="0" id="${id}-install">${text(s.install)}</pre></details>
<noscript><p>${t('展开安装提示词，复制全文发给 Codex。','Expand the prompt and send the full text to Codex.')}</p></noscript>
<section><h2>${t('装好后怎么用','How to use it')}</h2>
<div class="skExamples">${s.examples.map((e,i)=>example(id+'-example-'+i,e.title,e.text)).join('')}</div>
<p class="skExampleStatus" role="status"></p></section>
<section class="skSources"><h2>${t('安装与权限','Setup and permissions')}</h2>
${s.faq.map(e=>option(text(e.title),text(e.text).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>'))).join('')}
${option(t('下载包校验值与源码','Checksum and source'),t('请使用发行版中的指定 ZIP，GitHub 自动生成的源码包校验值不同。','Use the named release ZIP. Auto-generated source archives have different checksums.')+'<br>SHA-256 <code>'+s.digest+'</code><br>'+a(repo+'/releases/tag/'+s.tag,t('发行说明','Release notes'))+'　'+a(repo+'/tree/'+s.tag+'/'+s.source,t('技能源码','Skill source')))}
</section></div>`;
  }
  return `<div class="skillsPage${directory?' skMulti':''}"><article>
<div class="skRow skHead"><h1>Codex Skills</h1>${a(home,t('GitHub 仓库','GitHub repository'))}</div>
<div class="skBody">${directory}<div class="skPanels">${items.map(panel).join('')}${directory?'':promo}</div></div>
</article></div>`;
}
module.exports={topic,render,catalog,prepare};
