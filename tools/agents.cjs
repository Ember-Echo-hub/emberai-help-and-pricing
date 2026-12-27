'use strict';
// Compile local, auditable sources into the self-contained site. No network or runtime dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replaceAll('\r\n','\n');
function bundle(html=read('index.html')){
  const data=JSON.parse(read('site/agents-library.json'));
  const labels=JSON.parse(read('site/agents-labels.json'));
  const catalog=JSON.parse(read('site/agents-profiles.json'));
  // Keep the reference notes in the source library. The browser uses only the
  // bilingual link labels, target URLs and English examples, alongside the prompt text.
  data.refs=data.refs.map(([id,zh,,url,,,,en])=>[id,zh,en||'',url]);
  const examples=Object.fromEntries(Object.entries(labels.rules).map(([id,row])=>[id,row[3]]));
  const json=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
  const model=read('site/agents-model.js').split("\nif(typeof module")[0];
  const css=read('site/agents.css').trimEnd();
  const js=[model,read('site/agents.js').trimEnd(),'const agents=setupGenerator(createAgentsModel('+json(data)+','+json(catalog)+'),'+json(examples)+');'].join('\n');
  if(!html.includes('/* BEGIN generator skin */')||!html.includes('// BEGIN generator app'))throw Error('Missing generator slots');
  return html.replace(/\/\* BEGIN generator skin \*\/[\s\S]*?\/\* END generator skin \*\//,
    ()=>'/* BEGIN generator skin */\n'+css+'\n/* END generator skin */')
    .replace(/\/\/ BEGIN generator app[\s\S]*?\/\/ END generator app/,
      ()=>'// BEGIN generator app\n'+js+'\n// END generator app');
}
if(require.main===module){
  const html=bundle();
  fs.writeFileSync(path.join(root,'index.html'),html);
  if(process.argv.includes('--local')){
    const direct=html.replace('  document.documentElement.dataset.tool=',()=>[
      "  if(!location.hash)location.hash='agents';",
      '  document.documentElement.dataset.tool='
    ].join('\n')).replace("navigator.languages?.[0]||navigator.language||'en'","'zh'");
    fs.writeFileSync(path.join(root,'本地预览.html'),direct);
  }
}
module.exports={bundle};
