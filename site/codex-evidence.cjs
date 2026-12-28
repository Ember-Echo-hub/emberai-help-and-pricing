'use strict';

// Each quoted result, HTML table and download describes the same local observations.
const context=require('./codex-context.json');
const rules=require('./codex-instructions.json');
const studies={
  reconnect:{lab:context,file:'codex-context.json',anchor:'retry-context'},
  quality:{lab:rules,file:'codex-instructions.json',anchor:'instruction-size'}
};
function rate(rows,key){
  if(!rows.length)throw Error('Missing observations: '+key);
  return rows.filter(r=>r[key]===true).length+'/'+rows.length;
}
function evidence(id,t){
  if(!Object.hasOwn(studies,id))return null;
  const meta=studies[id],all=meta.lab.versions.flatMap(v=>v.trials);
  if(id==='reconnect'){
    const modes=['fresh','resume','resume-cut-5'];
    const groups=modes.map(mode=>all.filter(r=>r.mode===mode));
    const rows=groups.map(group=>group.flatMap(r=>r.follow));
    const n=groups[2].length,kept=rate(rows[2],'first');
    return {...meta,
      title:t('Codex 重连到 5/5 会丢上下文吗？','Does Codex lose context after Reconnecting 5/5?'),
      label:t('重连会丢上下文吗？','Does a retry lose context?'),
      teaser:t('本机模拟断流，'+kept+' 次追问请求仍带首轮标记。','In a local stream test, '+kept+' follow-up requests carried the first-turn marker.'),
      finding:t(
        '仅凭 Reconnecting 5/5 不能判断 Codex 丢了上下文。两版 Windows CLI 恢复原会话后，在 '+n+' 轮本机模拟断流中，'+kept+' 次追问请求都带着首轮用户标记和上轮模拟回复。这个实验没有调用真实模型。',
        'Reconnecting 5/5 alone does not show that Codex lost context. Across '+n+' local stream tests on two Windows CLI builds, '+kept+' follow-up requests in resumed sessions included the first user marker and the prior mock reply. No live model ran.'),
      cols:t(['追问方式','首轮用户标记','上轮回复','项目规则'],['Follow-up','First user marker','Prior reply','Project rule']),
      rows:rows.map((group,i)=>[t(['同目录新会话','恢复原会话','恢复后连续断流 5 次'],['Fresh, same folder','Resume normally','Resume, cut 5 streams'])[i],rate(group,'first'),rate(group,'reply'),rate(group,'project')])
    };
  }
  const groups=[all.filter(r=>r.fill==='A'&&r.bytes===null),all.filter(r=>r.fill==='中'&&r.bytes===null),all.filter(r=>r.fill==='中'&&r.bytes===65536)];
  const rows=groups.map(group=>group.map(r=>r.present));
  const lost=rate(rows[1],'child'),loaded=rate(rows[2],'child');
  return {...meta,
    title:t('Codex 像是降智了，为什么只漏掉子目录的 AGENTS.md？','Why might Codex skip a subfolder’s AGENTS.md?'),
    label:t('只在一个项目里漏要求？','Only one project fails?'),
    teaser:t('根文件 36,026 字节时，默认设置下子目录标记出现 '+lost+' 次。','With a 36,026-byte root file, the child marker appeared in '+lost+' default inputs.'),
    finding:t(
      'Codex 忽略项目要求时，先看规则有没有进入输入。两版 Windows CLI 实测中，根目录 AGENTS.md 为 36,026 字节时，子目录标记在默认 32 KiB 上限下出现 '+lost+' 次。仅把本次命令的上限调到 64 KiB 后，出现 '+loaded+' 次。实验测的是指令加载，不评估模型能力。',
      'When Codex ignores a project rule, check whether the input contains it. With a 36,026-byte root AGENTS.md on two Windows CLI builds, the child marker appeared in '+lost+' inputs at the default 32 KiB limit and '+loaded+' at 64 KiB. This measures instruction loading, not model quality.'),
    cols:t(['根文件字节数 / 上限','根目录开头','根目录末尾','子目录'],['Root bytes / limit','Root start','Root end','Child']),
    rows:rows.map((group,i)=>[groups[i][0].rootBytes.toLocaleString('en-US')+' / '+(groups[i][0].bytes===null?'32':'64')+' KiB',rate(group,'start'),rate(group,'end'),rate(group,'child')])
  };
}
function dataset(info,page,base,creator){
  const url=page+'#'+info.anchor;
  return {'@type':'Dataset','@id':url,url,name:info.title,description:info.finding,
    creator,datePublished:info.lab.checkedOn,
    distribution:{'@type':'DataDownload',contentUrl:base+'assets/'+info.file,encodingFormat:'application/json'}};
}
function chapter(id,{t,h,p,copy,table,source,asset,a,external,cite,link,esc}){
  const info=evidence(id,t),{anchor,title,finding,lab,cols,rows,file}=info;
  const retry=id==='reconnect';
  const versions=lab.versions.map(v=>v.version).join(t(' 和 ',' and '));
  const data='<a href="'+esc(asset(file))+'" download="'+file+'">'+t('下载逐次记录（JSON）','Download observations (JSON)')+'</a>';
  const code=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('查看复现脚本','Reproduction script'));
  const detail=retry?
    p(t('每格按追问请求计数。断流组有 6 个会话，每个会话包括首次追问和 5 次重试，共 36 次请求。新建会话时，项目规则还在，前一会话的用户标记和回复都没有出现。','Cells count follow-up requests. Each of six interrupted sessions sent one initial follow-up and five retries, giving 36 requests. Fresh sessions retained the project rule but neither the user marker nor the reply from the previous session.'))+
    p(t('如果重连后回答漏了要求，先确认仍在原会话。请它复述一条先前明确写过的验收条件，再对照文件变更。若换到新对话，带上目标、已做改动和验收条件。','If the next answer misses a requirement, check which conversation is open. Ask for one specific acceptance criterion from earlier and compare it with the file diff. In a fresh chat, supply the goal, changes and acceptance criteria.'))+
    p(a(link('quality')+'#compare',t('对照追问与一次写全的题目','Compare an update with a fully restated task'))+' · '+a('#retry-test',t('重试时请求的模型变了吗？','Did the requested model change?'))):
    p(t('两份根文件都在开头和末尾之间放了 12,000 个字符。填入英文字母 A，整个文件是 12,026 字节。改填汉字“中”，文件变成 36,026 字节。默认上限按 UTF-8 字节计算，根文件末尾和子目录的规则都可能排在上限之后。','Both root files held 12,000 characters between two markers. Repeating ASCII A produced a 12,026-byte file. Repeating U+4E2D, a three-byte character in UTF-8, produced 36,026 bytes. A byte limit can exclude both the end of the root file and a later project rule.'))+
    p(t('在出问题的工作目录里运行下方命令，只在本机查看输出。依次搜索根文件开头、末尾和子目录的三条独特规则。若只看到开头，先精简重复说明再复测。三条都在时，检查规则冲突，再做新旧对话对照。','Run the command below in the affected folder and keep the output private. Look for distinct rules at the start and end of the root file and in the child file. If only the start appears, shorten duplicated instructions and repeat. If all three appear, check conflicts and compare chats.'))+
    copy('codex debug prompt-input "OK"',t('本机检查指令输入','Inspect input locally'))+
    p(a(link('agents'),t('检查目录、覆盖文件和读取顺序','Check folders, overrides and precedence'))+' · '+a('#test',t('开始两轮自测','Run the two-turn test')));
  const method=retry?
    t('每轮新建空项目和独立的 CODEX_HOME。首轮返回固定的 OK。追问时，分别新开会话、用 codex exec resume 恢复、恢复后模拟断流。模拟服务在 response.created 后、输出文字前关闭前五条 SSE 流，第六次才返回 OK。只检查标记是否存在，未验证完整历史、桌面端 WebSocket、服务端路由或模型是否遵守要求。',
      'Each pair of turns used a temporary project and CODEX_HOME. The first answer was a fixed OK. We started fresh, ran codex exec resume normally, or resumed with interruptions. The local server ended the first five SSE streams after response.created but before text, then returned OK on the sixth request. Marker checks cannot verify the entire history, desktop WebSockets, server routing or model compliance.'):
    t('在临时 Git 仓库的 app 子目录运行 codex debug prompt-input。根文件使用 UTF-8、无 BOM、换行符 LF。app/AGENTS.md 只有 11 字节。第三组只给这条命令添加 -c project_doc_max_bytes=65536。没有修改用户配置。','We ran codex debug prompt-input in the app subdirectory of a temporary Git repository. The root file used UTF-8 without a BOM and LF line endings. The child app/AGENTS.md was 11 bytes. Only the third command used -c project_doc_max_bytes=65536. No user settings were changed.');
  return h(anchor,title,'<p class="studyFinding">'+esc(finding)+'</p>'+table(cols,rows)+detail+
    p(data+' · '+code+' · '+(retry?source('commands',t('OpenAI 会话命令','OpenAI CLI commands')):source('agents',t('OpenAI 指令读取说明','OpenAI instruction discovery'))))+
    '<details><summary>'+t('实验条件与复现命令','Test conditions and reproduction')+'</summary>'+
    p(lab.checkedOn+' · Windows · Codex CLI '+versions+t('，每版每组 '+lab.roundsPerBuild+' 轮。',', '+lab.roundsPerBuild+' rounds per condition per build.'))+
    p(method)+p(t('在项目源码根目录运行。需 Node.js 24、Git 和可信的本机 Codex CLI。请替换示例路径。脚本一次运行两项实验。','From the repository root, use Node.js 24, Git and a trusted local Codex CLI. Replace the sample path. The script runs both experiments.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('对每个 CLI 版本分别运行','Run once per CLI build'))+'</details>'+cite());
}
module.exports={evidence,dataset,chapter};
