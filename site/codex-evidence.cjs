'use strict';

// Each quoted result, HTML table and download describes the same local observations.
const context=require('./codex-context.json');
const rules=require('./codex-instructions.json');
// The versioned site terms cover these downloads. The repository's MPL only covers listed modules.
const studyTerms='https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/91a0171a4b6a216c7095a3c2a001c27617bb37aa/NOTICE.md';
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
    creator,datePublished:info.lab.checkedOn,license:studyTerms,isAccessibleForFree:true,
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
    p(t('重连过程中改了 AGENTS.md？本机测试中，等追问发出后才改文件，两版 Windows CLI 的 60 次自动重试都没带上新标记。等任务结束，先核对执行进度。','Changed AGENTS.md while Codex was reconnecting? Across two Windows CLI builds, none of the 60 automatic retries in the local late-edit test carried the new marker. Check progress after the turn finishes.')+' '+a(link('quality')+'#rule-reload',t('比较自动重试、恢复和新开会话','Compare a retry, a resume and a fresh session')))+
    p(a(link('quality')+'#compaction',t('旧对话漏了上一步？区分重连和上下文压缩','Lost an earlier detail? Compare a retry with context compaction')))+
    p(a(link('quality')+'#compare',t('对照追问与一次写全的题目','Compare an update with a fully restated task'))+' · '+a('#retry-test',t('重试时请求的模型变了吗？','Did the requested model change?'))):
    p(t('两份根文件都在开头和末尾之间放了 12,000 个字符。填入英文字母 A，整个文件是 12,026 字节。改填汉字“中”，文件变成 36,026 字节。默认上限按 UTF-8 字节计算，根文件末尾和子目录的规则都可能排在上限之后。','Both root files held 12,000 characters between two markers. Repeating ASCII A produced a 12,026-byte file. Repeating U+4E2D, a three-byte character in UTF-8, produced 36,026 bytes. A byte limit can exclude both the end of the root file and a later project rule.'))+
    p(t('在出问题的工作目录里运行下方命令，只在本机查看输出。依次搜索根文件开头、末尾和子目录的三条独特规则。若只看到开头，先精简重复说明再复测。三条都在时，检查规则冲突，再做新旧对话对照。','Run the command below in the affected folder and keep the output private. Look for distinct rules at the start and end of the root file and in the child file. If only the start appears, shorten duplicated instructions and repeat. If all three appear, check conflicts and compare chats.'))+
    copy('codex debug prompt-input "OK"',t('本机检查指令输入','Inspect input locally'))+
    p(a('#rule-reload',t('已经改过规则，为什么还沿用旧要求？','Edited the file but still seeing old instructions?')))+
    p(a(link('agents'),t('检查目录、覆盖文件和读取顺序','Check folders, overrides and precedence'))+' · '+a('#test',t('开始两轮自测','Run the two-turn test')));
  const method=retry?
    t('每轮新建空项目和独立的 CODEX_HOME。首轮返回固定的 OK。追问时，分别新开会话、用 codex exec resume 恢复、恢复后模拟断流。模拟服务在 response.created 后、输出文字前关闭前五条 SSE 流，第六次才返回 OK。只检查标记是否存在，未验证完整历史、桌面端 WebSocket、服务端路由或模型是否遵守要求。',
      'Each pair of turns used a temporary project and CODEX_HOME. The first answer was a fixed OK. We started fresh, ran codex exec resume normally, or resumed with interruptions. The local server ended the first five SSE streams after response.created but before text, then returned OK on the sixth request. Marker checks cannot verify the entire history, desktop WebSockets, server routing or model compliance.'):
    t('在临时 Git 仓库的 app 子目录运行 codex debug prompt-input。根文件使用 UTF-8、无 BOM、换行符 LF。app/AGENTS.md 只有 11 字节。第三组只给这条命令添加 -c project_doc_max_bytes=65536。没有修改用户配置。','We ran codex debug prompt-input in the app subdirectory of a temporary Git repository. The root file used UTF-8 without a BOM and LF line endings. The child app/AGENTS.md was 11 bytes. Only the third command used -c project_doc_max_bytes=65536. No user settings were changed.');
  return h(anchor,title,'<p class="studyFinding">'+esc(finding)+'</p>'+table(cols,rows)+detail+
    p(data+' · '+code+' · '+(retry?source('commands',t('OpenAI 会话命令','OpenAI CLI commands')):source('agents',t('OpenAI 指令读取说明','OpenAI instruction discovery')))+
      ' · '+external(studyTerms,t('数据使用说明','Data use terms')))+
    '<details><summary>'+t('实验条件与复现命令','Test conditions and reproduction')+'</summary>'+
    p(lab.checkedOn+' · Windows · Codex CLI '+versions+t('，每版每组 '+lab.roundsPerBuild+' 轮。',', '+lab.roundsPerBuild+' rounds per condition per build.'))+
    p(method)+p(t('在项目源码根目录运行。需 Node.js 24、Git 和可信的本机 Codex CLI。请替换示例路径。脚本一次运行两项实验。','From the repository root, use Node.js 24, Git and a trusted local Codex CLI. Replace the sample path. The script runs both experiments.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('对每个 CLI 版本分别运行','Run once per CLI build'))+'</details>'+cite());
}

// Keep this offline reader deliberately narrow. It reports names and flags, never their values.
const inspectProxy=String.raw`$codexHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
$dotFile = Join-Path $codexHome '.env'
$exists = Test-Path -LiteralPath $dotFile -PathType Leaf
foreach ($name in 'HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY') {
  $matchLine = '^\s*(?:export\s+)?' + $name + '\s*='
  [pscustomobject]@{
    Name = $name
    Process = [bool][Environment]::GetEnvironmentVariable($name, 'Process')
    DotEnv = $exists -and (Select-String -LiteralPath $dotFile -Pattern $matchLine -Quiet)
  }
}`;
function routeChapter({t,h,p,copy,table,source,asset,a,external,cite,esc}){
  const lab=require('./codex-routes.json');
  const all=lab.versions.flatMap(v=>v.trials);
  const paired=all.filter(r=>['env-A-file-B','env-B-file-A'].includes(r.mode));
  const offline=all.filter(r=>r.mode.endsWith('-offline'));
  const count=(rows,fn)=>rows.filter(fn).length+'/'+rows.length;
  const matches=count(paired,r=>r.target===r.mode.at(-1));
  const failed=count(offline,r=>r.waiting&&r.sendError);
  const summary=t(
    '网页能打开，Codex 仍然重连时，先核对客户端实际使用的地址。两版 Windows CLI 的本机 HTTP 对照中，关闭服务端口和让 .env 指向已关闭的代理端口，都能触发同样的首条报错。'+failed+' 次都出现 waiting for network 和 error sending request。仅凭这两句不能区分故障位置。',
    'When the browser works but Codex keeps reconnecting, check which address the client uses. In a local HTTP test on two Windows CLI builds, an offline provider and an offline proxy in .env produced the same symptoms. In '+failed+' offline trials, the first error included both waiting for network and error sending request. These messages alone do not identify the failing endpoint.');
  const stats=(mode,test)=>count(all.filter(r=>r.mode===mode),test);
  const data='<a href="'+esc(asset('codex-routes.json'))+'" download="codex-routes.json">'+t('下载 '+all.length+' 轮记录（JSON）','Download '+all.length+' trial records (JSON)')+'</a>';
  const code=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('查看测试脚本','Test script'));
  return h('proxy-route',t('网页正常，Codex 还在重连，报 10061 先查哪里？','Browser works, Codex keeps reconnecting. What does 10061 mean?'),
    '<p class="studyFinding">'+esc(summary)+'</p>'+
    p(source('winsock',t('Windows 错误 10061','Windows error 10061'))+t(' 表示目标拒绝了连接。它本身无法说明目标是系统代理、应用指定的代理，还是自定义服务。',' means the target refused a connection. It does not tell you whether the target was a system proxy, an app-specific proxy or a custom provider.'))+
    table(t(['最后一行或日志','先看什么','如何核对'],['Message or log','Check first','How to verify']),[
      ['10061 · 127.0.0.1 / localhost',t('本机目标和端口','Local host and port'),t('对照当前提供方的 base_url 和代理配置，确认相应程序正在监听这个端口。','Compare the provider base_url and proxy settings. Check that the intended service is listening on that port.')],
      ['WebSocket 1006',t('连接异常中断','Abnormal closure'),t('和 10061 分开查。记录发生在建立连接时还是输出中途，再换到获准使用的网络对照。','Different from 10061. Note whether it happened during setup or mid-response. Compare another permitted network.')],
      ['TLS / certificate validation failed',t('证书验证','Certificate validation'),t('保留证书验证。请管理员排查证书信任和网络检查策略。','Keep certificate checks enabled. Ask your administrator to review certificate trust and network inspection.')]
    ])+
    p(t('用户报告中，','In user reports, ')+source('proxyFileCase','#44517')+t(' 发现旧代理写在 .env，',' traced a stale proxy to .env, ')+source('wsCase','#51399')+t(' 记录了 WebSocket 1006，',' logged WebSocket 1006, and ')+source('tlsCase','#41275')+t(' 记录了证书验证失败。请以自己的错误细节为准。',' reported a certificate failure. Compare the details in your own log.'))+
    p(a('#provider-check',t('配置过本地模型？核对 openai_base_url 和 base_url','Used a local model? Check openai_base_url and base_url')))+
    '<h3>'+t('改了代理还重连，.env 里是否有旧设置？','Could .env still point to an old proxy?')+'</h3>'+
    p(t('当进程和 CODEX_HOME/.env 中的 HTTP_PROXY 不一致时，互换两个本机地址，'+matches+' 次请求都到了文件指定的监听端。只在下面的 Windows CLI、HTTP 和开关组合上验证过，不能据此判断桌面端的 HTTPS 或 WebSocket 走了哪条路。',
      'When HTTP_PROXY differed between the process and CODEX_HOME/.env, we swapped the two local addresses. In '+matches+' trials the request went to the listener named by the file. This result applies to the Windows CLI builds, HTTP setup and flags below. It cannot establish the desktop app’s HTTPS or WebSocket route.'))+
    '<details><summary>'+t('PowerShell 只读检查，不打印代理地址和密钥','Read-only PowerShell check without printing addresses or secrets')+'</summary>'+
    p(t('在平时启动 CLI 的 PowerShell 里运行。Process 表示当前终端有非空值，DotEnv 表示文件中找到了赋值行，空值也算。两个 True 只表示两处都写了，不能证明值冲突。窗口已经打开的桌面应用可能继承了另一套环境。','Run this in the PowerShell session used to launch the CLI. Process means a nonempty value in that shell. DotEnv means an assignment line exists, even if empty. Two True flags do not prove a conflict. A running desktop app might have inherited different settings.'))+
    copy(inspectProxy,t('只显示变量名与是否存在','Show names and flags only'))+
    p(t('若确认有失效地址，在本机备份后只修正对应设置，保存任务，完全退出并重开原应用，用空白对话复测。未确认原因时不要清空配置，也不要公开 .env。','If an address is confirmed stale, back up the file and correct only that setting. Save work, fully restart the app and retry in a fresh chat. Keep the rest of the configuration intact and never share .env.'))+'</details>'+
    '<details><summary>'+t('两版 CLI 的 '+all.length+' 轮对照与实验限制',all.length+' trials on two CLI builds and their limits')+'</summary>'+
    p(lab.checkedOn+' · Windows · '+lab.versions.map(v=>v.version).join(' / ')+t('。每版每组 3 次。A、B 是本机两个独立监听端，只返回固定回复，不转发请求。',' · Three runs per build per condition. A and B were independent local listeners. They returned a fixed answer without forwarding requests.'))+
    table(t(['进程 / 文件的 HTTP_PROXY','结果','次数'],['Process / file HTTP_PROXY','Observation','Trials']),[
      ['— / —',t('直达服务','Direct'),stats('direct',r=>r.target==='origin')],
      ['A / —','A',stats('env-only',r=>r.target==='A')],
      ['— / B','B',stats('file-only',r=>r.target==='B')],
      ['A / B','B',stats('env-A-file-B',r=>r.target==='B')],
      ['B / A','A',stats('env-B-file-A',r=>r.target==='A')],
      ['A / B · NO_PROXY',t('匹配本机地址，直达服务','Loopback excluded, direct'),stats('env-A-file-B-excluded',r=>r.target==='origin')],
      [t('直连，服务端口已关闭','Direct, provider offline'),'error sending request',stats('provider-offline',r=>r.sendError)],
      [t('服务正常，文件里的代理端口已关闭','Provider up, file proxy offline'),'error sending request',stats('file-offline',r=>r.sendError)]
    ])+
    p(t('实验仅使用 127.0.0.1 的 HTTP 地址，关闭了 respect_system_proxy 和 system_proxy_fallback。直连组及排除组的 NO_PROXY 包含该地址，其余组只含 localhost。未调用云端模型。','The local provider used HTTP on 127.0.0.1 with respect_system_proxy and system_proxy_fallback disabled. NO_PROXY included the numeric address for the direct and exclusion groups. Other groups used only localhost. No cloud model was called.'))+
    p(t('两个断开组只记录 CLI 的第一条错误，随即停止测试进程。12 次首错都没有明示 10061。另一次未明确排除本机地址的试跑先报 502，条件不同，未计入此表。','The two offline tests ended at the first CLI error. None of those 12 messages explicitly contained 10061. A separate pilot without the numeric loopback exclusion returned 502 and used different conditions. It is excluded from this table.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" 3',t('源码根目录运行，替换为本机 CLI 路径，需 Git 和 Node.js 24','From the repository root with Git and Node.js 24, replace the CLI path'))+'</details>'+
    p(data+' · '+code+' · '+a('#windows-flags',t('系统代理开关实测','System proxy flags')))+cite());
}
function providerChapter({t,h,p,table,copy,asset,external,a,esc,cite}){
  const lab=require('./codex-providers.json'),all=lab.versions.flatMap(v=>v.trials);
  const defaults=all.filter(r=>r.zero==='none');
  const selected=defaults.filter(r=>r.online==='both'||r.online===r.provider);
  const offline=defaults.filter(r=>r.online!=='both'&&r.online!==r.provider);
  const paired=all.filter(r=>r.provider==='lab'&&r.online==='openai');
  const count=(rows,fn)=>rows.filter(fn).length+'/'+rows.length;
  const right=count(selected,r=>r.completed&&r.post===r.provider);
  const refused=count(offline,r=>r.first?.os10061);
  const groups=['none','request','stream','both'].map(key=>paired.filter(r=>r.zero===key));
  const both=count([...groups[2],...groups[3]],r=>r.first.waiting&&r.first.connectionFailed);
  const data='<a href="'+esc(asset('codex-providers.json'))+'" download="codex-providers.json">'+t('下载 '+all.length+' 轮记录（JSON）','Download all '+all.length+' runs (JSON)')+'</a>';
  const script=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('测试脚本','Test script'));
  const config=external('https://learn.chatgpt.com/docs/config-file/config-reference',t('Codex 配置参考','Codex configuration reference'));
  const report=external('https://community.openai.com/t/codex-stuck-on-reconnecting-despite-working-internet/1398443',t('社区中的 Ollama 案例','Ollama report in the OpenAI community'));
  return h('provider-check',t('网页能用，Codex 为什么还在连 127.0.0.1？','Why is Codex still connecting to 127.0.0.1 when the browser works?'),
    p(t('127.0.0.1 指向运行 Codex 的那台机器。若日志显示连接被拒绝，先将端口与当前服务和代理逐一核对。换了网络，已停用的本机服务仍然连不上。',
      '127.0.0.1 points to the machine running Codex. If the log says “connection refused”, match the port to the active provider or proxy. Switching networks cannot restart a stopped local service.'))+
    p(t('先确认当前使用的 <code translate="no">model_provider</code>。用户配置默认在 <code translate="no">~/.codex/config.toml</code>。若设置过 <code translate="no">CODEX_HOME</code>、指定过 <code translate="no">--profile</code> 或用启动参数覆盖过配置，一并核对。',
      'Check the active <code translate="no">model_provider</code> in the user config at <code translate="no">~/.codex/config.toml</code>. Account for a custom <code translate="no">CODEX_HOME</code>, a selected <code translate="no">--profile</code> or command-line overrides.'))+
    table(t(['当前提供方','要核对的地址'],['Selected provider','Address to inspect']),[
      [t('内置 openai','Built-in openai'),t('顶层的 openai_base_url（如果设置过）','Top-level openai_base_url, if set')],
      [t('自定义提供方','Custom provider'),t('[model_providers.lab] 下的 base_url。将示例名称换成实际提供方 ID。','base_url in [model_providers.lab]. Substitute your own provider ID.')]
    ])+
    p(t('仍需使用该本机服务时，确认它正在对应端口运行。确认地址已失效时，先备份，再恢复已知可用的设置。受管理的设备请联系管理员。不要公开配置文件或密钥。',
      'If you still use the local service, confirm it is running on that port. For an obsolete address, back up the file and restore the last working setting. On a managed device, ask IT. Keep configuration files and keys private.'))+
    p(report+t('里，用户停用了本机服务，<code translate="no">openai_base_url</code> 却还指向它。若你只用过普通登录，先查报错中的地址，不必添加这两项配置。',' describes a stopped service still referenced by <code translate="no">openai_base_url</code>. If you only signed in normally, check the address in the error first. Leave unset overrides alone.'))+
    p(config+' · '+a('#proxy-route',t('核对代理和 .env','Check proxies and .env')))+
    '<h3>'+t('同样是本机服务停了，为什么有时显示 10061，有时显示等待网络？','Can a stopped local service trigger 10061 or “waiting for network”?')+'</h3>'+
    '<p class="studyFinding">'+t(
      '两版 Windows CLI 本机实测中，选中的服务关闭、另一个地址仍能响应时，默认重试组 '+refused+' 次首错含 10061。选中的服务在线时，'+right+' 次请求都到了所选地址并收到固定回复。关闭自定义服务并将流式重试次数设为 0 后，另有 '+both+' 次首错同时出现 <code translate="no">waiting for network</code> 和 <code translate="no">error sending request</code>。',
      'In a local test on two Windows CLI builds, another address still responded when the selected service was down. With default retries, '+refused+' first errors included 10061. When the selected service was up, '+right+' requests reached it and received a fixed reply. With the custom service offline and stream retries set to zero, '+both+' first errors contained both <code translate="no">waiting for network</code> and <code translate="no">error sending request</code>.')+'</p>'+
    '<details><summary>'+t('查看四组首错对照和复现方法','Compare four first-error conditions and reproduce the test')+'</summary>'+
    p(t('下表只看自定义服务 <code translate="no">lab</code> 关闭、另一个地址可用的情况。右列统计首条错误中同时出现以下两段原文的次数。',
      'The custom service <code translate="no">lab</code> was offline and the other address worked. The last column counts first errors containing both of these phrases.'))+
    '<p class="literal"><code class="sendError" translate="no" lang="en">Reconnecting... waiting for network\nConnection failed: error sending request</code></p>'+
    table(t(['设为 0 的选项','含 10061','含两段文字'],['Set to zero','Has 10061','Both phrases']),
      groups.map((rows,i)=>[[t('都用默认值','Both defaults'),'request_max_retries','stream_max_retries',t('两项','Both')][i],
        count(rows,r=>r.first.os10061),count(rows,r=>r.first.waiting&&r.first.connectionFailed)]))+
    p(t('这组模拟里，只有把 <code translate="no">stream_max_retries</code> 设为 0 的两组出现了这两段文字。更改重试次数不能让端口恢复，看到这两句也无法反推你的配置。',
      'Only the two groups with <code translate="no">stream_max_retries</code> set to zero showed both phrases in this test. Changing retries cannot reopen a port. The message alone cannot reveal your settings.'))+
    p(lab.checkedOn+' · Windows CLI '+lab.versions.map(v=>v.version).join(' / ')+t(
      '。每版每种条件 3 次。两项均为默认值且自定义服务离线的 6 次在两项对照中共用，合计 '+all.length+' 次。每轮先在本机做 HTTP GET 检查。模拟服务对 WebSocket 升级返回 426，再对 HTTP 请求回复 OK。离线组记录首错后即停止。未测试真实浏览器、桌面端、云端模型或最终恢复率。',
      '. Three trials per condition per build. The six runs with the custom service offline and default retries count in both comparisons, for '+all.length+' runs in total. Each run began with a local HTTP GET. The fixture returned 426 on WebSocket upgrade and OK to a subsequent HTTP POST. Offline tests stopped at the first error. We did not test a real browser, desktop app, cloud model or eventual recovery.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" 3',t('在源码根目录运行，替换为本机 CLI 路径，需 Git 和 Node.js 24','From the repository root with Git and Node.js 24, replace the CLI path'))+'</details>'+
    p(data+' · '+script)+cite());
}
function effortChapter({t,h,p,table,copy,asset,external,a,link,esc,cite}){
  const lab=require('./codex-effort.json'),[older,newer]=lab.versions;
  const rows=lab.versions.flatMap(v=>v.rows);
  const changed=v=>v.rows.filter(r=>r.index>=1&&r.index<=4);
  const count=(group,ok)=>group.filter(ok).length+'/'+group.length;
  const different=v=>count(changed(v),r=>r.fresh.effort!==r.resume.effort);
  const explicit=count(rows.filter(r=>r.plan[3]),r=>r.fresh.effort===r.plan[3]&&r.resume.effort===r.plan[3]);
  const row=(i,label)=>[label,...lab.versions.map(v=>{
    const r=v.rows.find(x=>x.index===i);
    return r.fresh.effort+' / '+r.resume.effort;
  })];
  const data='<a href="'+esc(asset('codex-effort.json'))+'" download="codex-effort.json">'+t('下载 '+rows.length+' 组记录（JSON）','Download '+rows.length+' comparisons (JSON)')+'</a>';
  const script=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Test script'));
  const cli=external('https://learn.chatgpt.com/docs/developer-commands?surface=cli',t('官方 CLI 命令参考','CLI reference'));
  const config=external('https://learn.chatgpt.com/docs/config-file/config-reference',t('推理强度配置','Reasoning effort settings'));
  return h('resume-effort',t('Codex 新对话正常，恢复旧会话后像降智了？','Why does Codex seem worse after resuming an old session?'),
    p(t('用 <code translate="no">codex exec resume</code> 继续旧任务时，先核对两次请求的推理强度。我们把默认值从 low 调到 high 后，'+newer.version+' 的新会话请求用的是 high，恢复旧会话时仍是 low。把默认值从 high 调到 low，旧会话也保留了原先的 high。仅凭回答变短，无法判断模型能力是否下降。',
      'If a new chat works but <code translate="no">codex exec resume</code> seems less capable, check the reasoning effort on both runs. After we raised the default from low to high, '+newer.version+' sent high in a fresh session and kept low on resume. After a change from high to low, the resumed session kept high. A shorter answer alone cannot show that a model got worse.'))+
    '<p class="studyFinding">'+t(
      '在 Windows 的本机模拟中，我们更改了默认推理强度，或取消了首次运行时的临时覆盖。在 '+older.version+' 中，新旧会话的 <code translate="no">reasoning.effort</code> 有 '+different(older)+' 组不同，在 '+newer.version+' 中有 '+different(newer)+' 组不同。模拟服务只回复 OK，没有测试模型回答质量或桌面端。',
      'In a local Windows test, we changed the default effort or dropped an initial one-time override. Fresh and resumed requests differed on <code translate="no">reasoning.effort</code> in '+different(older)+' comparisons on '+older.version+' and '+different(newer)+' on '+newer.version+'. The local server always replied OK. We did not test answer quality or the desktop app.')+'</p>'+
    '<h3>'+t('同一条追问，新会话和旧会话各用了哪一档？','Which effort did each request send?')+'</h3>'+
    p(t('每格按“新会话 / 恢复旧会话”排列。每种条件每版测 4 次，表中列出三种。','Each cell shows fresh / resumed effort. Three conditions are shown here. We ran each four times per build.'))+
    table([t('设置变化','Change'),older.version,newer.version],[
      row(2,t('默认 low → high','Default low → high')),
      row(1,t('默认 high → low','Default high → low')),
      row(6,t('默认 low，本次指定 high','Default low, explicitly request high'))
    ])+
    p(t('先用 <code translate="no">codex --version</code> 记下版本，确认恢复的是原会话 ID。核对 <code translate="no">config.toml</code> 中的 <code translate="no">model_reasoning_effort</code> 和启动命令里的 <code translate="no">-c</code>。新开和恢复时都用 -c 指定模型支持的同一档位，两版合计 '+explicit+' 组都按指定值发送。先用一道不涉及文件操作的小题比较。如果档位相同仍漏要求，再查对话历史和项目指令。',
      'Record <code translate="no">codex --version</code> and confirm the original session ID. Check <code translate="no">model_reasoning_effort</code> in <code translate="no">config.toml</code> and any <code translate="no">-c</code> override. When we used -c to request the same supported level for both runs, both requests used it in '+explicit+' comparisons across the two builds. Try a harmless test. If the levels match and instructions still go missing, check the history and project instructions.'))+
    p(a('#test',t('对比同一题的两次回答','Compare two replies'))+' · '+a(link('reconnect')+'#resume-last',t('确认原会话 ID','Check the session ID'))+' · '+a('#instructions',t('核对项目指令','Check project instructions')))+
    '<details><summary>'+t('查看 7 种测试条件和复现方法','See all seven conditions and reproduce the test')+'</summary>'+
    p(lab.checkedOn+t('。先测默认值不变，再分别测调整默认值、撤掉首次运行的临时参数、只给本次命令加临时参数。后三种都测了调高和调低。两版共 '+rows.length+' 组、'+rows.length*3+' 个本机请求。每组使用独立的临时目录，先发一条带标记的消息，再交替安排新会话与按 ID 恢复的测试顺序。两次追问完全相同，只有恢复的请求带回原标记。请求里的模型名固定为 gpt-5.4。',
      '. For each build we tested an unchanged default, changing it in either direction, dropping an initial override in either direction and applying a new one in either direction. The '+rows.length+' comparisons used '+rows.length*3+' local requests. Each comparison started in a separate temporary directory with a marked message. We alternated the order of fresh and resumed runs by session ID. Both got the same follow-up and only the resumed request carried the original marker. The requested model name was always gpt-5.4.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" 4',t('在源码根目录运行，替换为可信 CLI 路径，需 Git 和 Node.js 24','From the repository root with Git and Node.js 24, substitute a trusted CLI path'))+'</details>'+
    p(data+' · '+script+' · '+cli+' · '+config)+cite());
}
function ruleChapter({t,h,p,copy,table,source,asset,a,external,cite,esc}){
  const lab=require('./codex-rule-edits.json');
  const rows=lab.versions.flatMap(v=>v.trials);
  const group=condition=>rows.filter(r=>r.condition===condition);
  const first=name=>group(name).map(r=>r.follow[0]);
  const retries=name=>group(name).flatMap(r=>[...r.follow.slice(1)]);
  const after=group('mid-retry').map(r=>r.reopen);
  const ratio=(values,codes)=>values.filter(code=>codes.includes(code)).length+'/'+values.length;
  const counts=(name,values)=>[name,ratio(values,'OB'),ratio(values,'NB')];
  const late=retries('mid-retry');
  const finding=t(
    '两版 Windows Codex CLI 的本机测试中，追问发出后才改 AGENTS.md，自动重试带上新标记的次数为 '+ratio(late,'NB')+'。任务结束后再次恢复原会话，'+ratio(after,'B')+' 次同时带有新旧标记。改完直接新开会话，'+ratio(first('fresh'),'N')+' 次只带新标记。实验只检查发送内容，无法判断模型采用了哪条规则。',
    'We edited AGENTS.md after the follow-up was sent. In a local replay on two Windows builds of Codex CLI, '+ratio(late,'NB')+' retries contained the new marker. A later resume carried both markers in '+ratio(after,'B')+' runs. A fresh session after the edit carried only the new marker in '+ratio(first('fresh'),'N')+' runs. Request content alone cannot tell us which rule a model would follow.');
  const linkRoot='https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/';
  const data='<a href="'+esc(asset('codex-rule-edits.json'))+'" download="codex-rule-edits.json">'+t('下载 '+rows.length+' 组记录（JSON）','Download '+rows.length+' trials (JSON)')+'</a>';
  return h('rule-reload',t('Codex 重连会重读 AGENTS.md 吗？','Does Codex reload AGENTS.md when it retries?'),
    '<p class="studyFinding">'+esc(finding)+'</p>'+
    p(t('先确认原任务有没有执行，避免重复操作。想保留进度，等本轮结束后再明确写出哪条新规则替换了旧规则，先做一项只读核对。想单独验证当前文件，在同一目录新开会话，只带上必要的任务背景。','Check what already ran before repeating a task. To preserve progress, wait for this turn to finish and specify which instruction has changed. Start with a read-only check. To isolate the current file, begin a fresh session in the same folder with only the necessary background.'))+
    table([t('检查哪一批请求','Requests checked'),t('含旧标记','Old marker'),t('含新标记','New marker')],[
      counts(t('未改文件，恢复原会话','Unchanged file, resume'),first('unchanged')),
      counts(t('先改文件，新开会话','Edit, start fresh'),first('fresh')),
      counts(t('先改文件，恢复原会话','Edit, resume'),first('resume')),
      counts(t('先改再恢复，后续自动重试','Edit before resume, retries only'),retries('resume-cut')),
      counts(t('追问发出后才改，后续自动重试','Edit after dispatch, retries only'),late),
      counts(t('上一组完成后再次恢复','Resume after the previous test'),after)
    ])+
    p(t('两列可以同时命中。同一次追问的 5 次重试属于同一组。两行重试各有 12 组，都排除了最初那条追问。','A request can contain both markers. Each retry row counts five retries in each of 12 trials, excluding the initial follow-up.'))+
    p(data+' · '+external(linkRoot+'CODEX-RECONNECTING.md',t('查看逐组判读方法','How to read each trial'))+' · '+source('agents',t('OpenAI 项目指令说明','OpenAI instruction discovery')))+
    '<details><summary>'+t('改文件的时机和复现方法','Edit timing and reproduction')+'</summary>'+
    p(lab.checkedOn+' · Windows · Codex CLI '+lab.versions.map(v=>v.version).join(t(' 和 ',' and ')))+
    p(t('每组使用独立的临时项目。有改动的各组都交换两个等长标记的顺序，每个方向每个版本各测 3 轮。通过 codex exec resume 恢复原会话。延迟修改组在本机服务收到追问后、第一次断流前改文件。前五次响应在 response.created 后中断，第六次固定返回 OK。最后再运行一次 resume。只测本机 HTTP 与 SSE，未调用云端模型，也未测试桌面端。','Each trial used a separate temporary project. We swapped two equal-length markers and repeated each direction three times per build. We used codex exec resume. In the late-edit condition the local server changed the file after receiving the follow-up and before cutting the first stream. The first five streams ended after response.created. The sixth returned a fixed OK. We then resumed once more. The fixture used local HTTP and SSE, without a cloud model or desktop app.'))+
    p(external(linkRoot+lab.source,t('查看实验脚本','Read the test script'))+' · '+t('从源码根目录运行，使用 Node.js 24、Git 和可信的本机 CLI。请替换示例路径。','Use Node.js 24, Git and a trusted local CLI from the repository root. Replace the example path.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('每个 CLI 版本分别运行','Run once per build'))+'</details>'+cite());
}

function compactionChapter({t,h,p,table,copy,asset,external,a,link,esc,cite}){
  const file='codex-compaction.json',lab=require('./codex-compaction.json');
  const trials=lab.versions.flatMap(v=>v.trials);
  const pairs=trials.filter(r=>r.cut);
  const flags=['rule','task','reply','original','summary','ask','prompt'];
  const same=pairs.filter(r=>flags.every(k=>r.follow[0][k]===r.follow[1][k])).length;
  const group=(mode,label)=>{
    const first=trials.filter(r=>r.mode===mode).map(r=>r.follow[0]);
    return [label,rate(first,'task'),rate(first,'original'),rate(first,'reply')];
  };
  const builds=lab.versions.map(r=>r.version).join(t(' 和 ',' and '));
  const data='<a href="'+esc(asset(file))+'" download="'+file+'">'+t('下载逐次记录（JSON）','Download the observations (JSON)')+'</a>';
  const code=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Reproduction script'));
  const config=external('https://learn.chatgpt.com/docs/config-file/config-reference',t('压缩阈值说明','Compaction settings'));
  const docs=external('https://learn.chatgpt.com/docs/developer-commands?surface=cli',t('CLI 的 /compact 命令','The /compact command'));
  return h('compaction',t('Codex 重连后忘了上一步，和上下文压缩有关吗？','Can Codex lose track after a retry or context compaction?'),
    '<p class="studyFinding">'+esc(t(
      '单看重连次数，无法判断上下文有没有压缩。两版 Windows CLI 的本机模拟中，'+same+' 次自动重试前后，所查标记都没变。触发压缩时，上一轮助手回复中的细节能否在追问里找到，取决于测试摘要有没有保留它。',
      'A retry count alone cannot tell you whether chat history was compacted. In a local replay on two Windows CLI builds, the markers matched across all '+same+' automatic retries. After compaction, a detail from the previous reply appeared in the follow-up only when the fixed test summary included it.'))+'</p>'+
    p(t('比如你要求“导出表格”，助手随后提出“保留编号前面的零”。如果第二点也必须做到，把它写进验收条件。先核对已生成的文件，再决定是否重跑。','Suppose you asked for a spreadsheet and the assistant proposed preserving leading zeros in IDs. If that matters, state it explicitly and check the exported file before asking for another run.'))+
    copy(t('先只读核对，不改文件。原目标是导出表格，编号前面的零必须保留。请对照现有输出列出已满足、未满足和无法验证的条件，给出各自的依据。','Check the existing spreadsheet without editing it. The export must preserve leading zeros in IDs. List what passes, what fails and what remains unverified, with evidence for each.'),t('把关键条件写回追问的示例','Example follow-up with the missing requirement'))+
    p(t('每组看第一次追问发出的内容。首轮要求和助手细节各用一个不同的标记。','Each row counts the first follow-up per session. We used separate markers for the user’s request and a detail from the assistant’s reply.'))+
    table(t(['模拟条件','用户标记','原助手消息含细节','任意位置含细节'],['Test condition','User marker','Marked assistant message','Reply marker anywhere']),[
      group('plain',t('未压缩','No compaction')),
      group('omit',t('摘要省略细节','Summary omits detail')),
      group('keep',t('摘要保留细节','Summary includes detail'))
    ])+
    p(t('摘要由实验者指定。表格只检查发出的请求，不能用来估计真实摘要遗漏细节的概率，也不能据此判断模型降智。','The summaries were scripted. These counts describe outgoing requests. They cannot measure how often a real summary drops details or whether a model has regressed.'))+
    p(a('#compare',t('对照新旧会话','Compare new and existing chats'))+' · '+a(link('reconnect')+'#retry-context',t('查看连续断流五次的对照','See the five-interruption test'))+' · '+data)+
    '<details><summary>'+t('复核 '+trials.length+' 组本机实验','Review the '+trials.length+' local trials')+'</summary>'+
    p(lab.checkedOn+' · '+builds+' · '+t('每版按压缩条件和是否断流分成六组，每组做三次。每次用 codex exec resume 恢复首轮会话。模拟服务报告的首轮输入用量固定为 70,000，未发送长对话。实验阈值为 110,000 或 50,000。每组一半在追问的 response.created 之后、正文之前断开一次。','Each build ran six combinations of summary and interruption conditions three times each. We resumed each session with codex exec resume. The mock reported 70,000 input tokens without sending a long chat. The test thresholds were 110,000 and 50,000. In half the trials per row, the follow-up stream ended once after response.created and before any text.'))+
    p(t('本机 HTTP 与 SSE，客户端提示使用备用模型元数据。未连接云端模型，未测试桌面端。无需修改自己的压缩阈值。复现时在项目根目录使用 Node.js 24、Git 和可信的 CLI，替换示例程序路径。','This local HTTP and SSE test used fallback model metadata. It did not test a cloud model or desktop app. Leave your personal thresholds unchanged. From the repository root use Node.js 24, Git and a trusted CLI. Substitute your own executable path.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('每个版本分别运行','Run once per build'))+
    p(code+' · '+config+' · '+docs)+'</details>'+cite());
}

function startupChapter({t,h,p,table,copy,asset,external,esc,cite}){
  const file='codex-startup.json',lab=require('./codex-startup.json');
  const trials=lab.versions.flatMap(v=>v.trials);
  const group=mode=>trials.filter(r=>r.mode===mode);
  const reached=rows=>rows.filter(r=>r.posts>0).length;
  const recovered=trials.filter(r=>r.retries.length&&r.completed&&r.ok).length;
  const posts=trials.reduce((n,r)=>n+r.posts,0);
  const must=group('required'),opt=group('optional');
  const builds=lab.versions.map(v=>v.version).join(t(' 和 ',' and '));
  function row(mode,label){
    const subset=group(mode);
    const fraction=n=>n+'/'+subset.length;
    return [label,fraction(reached(subset)),fraction(subset.filter(r=>r.retries.length).length),
      fraction(subset.filter(r=>r.ok&&r.completed).length)];
  }
  const data='<a href="'+esc(asset(file))+'" download="'+file+'">'+t('逐次记录（JSON）','Run data (JSON)')+'</a>';
  const script=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Test script'));
  const config=external('https://learn.chatgpt.com/docs/extend/mcp?surface=cli',t('官方 MCP 启动设置','MCP startup settings'));
  return h('startup-test',t('MCP 启动失败和请求重连，怎么区分？','Did Codex send a request before MCP startup failed?'),
    '<p class="studyFinding">'+esc(t(
      '在两版 Windows CLI 的本机模拟中，同一 MCP 服务启动即退出，设为必需时有 '+reached(must)+'/'+must.length+' 次运行向模拟接口发出完整请求，设为可选时为 '+reached(opt)+'/'+opt.length+'。实验未连接真实模型，也未复现桌面端的 Work 报错。',
      'In a local test on two Windows CLI builds, the same MCP process exited at startup. The local endpoint received a complete request in '+reached(must)+'/'+must.length+' runs with the server required and '+reached(opt)+'/'+opt.length+' with it optional. This test used no live model and did not reproduce the desktop Work error.'
    ))+'</p>'+
    p(t('如果提示 <code>required MCP servers failed to initialize</code>，先检查错误里指明的服务。在已经出现 <code>Reconnecting 1/5</code> 的对话里，另看最后一行连接错误和任务进度。不要为了测试而删除服务或取消项目的必需设置。',
      'For <code>required MCP servers failed to initialize</code>, check the named service first. If you saw <code>Reconnecting 1/5</code>, also check the final connection error and progress on the task. Keep required tools and project settings in place.'))+
    p(t('在 CLI 中可用 <code>codex mcp list</code> 核对服务名。列表只表示已配置。请勿公开粘贴完整输出。本实验未缓存工具目录，使用默认的连接检查。若你的配置允许用缓存目录满足启动条件，结果可能不同。',
      'In the CLI, use <code>codex mcp list</code> to check configured names. A listing alone does not confirm a live connection. Keep the output private. We used the default connection check with no cached tool catalog. A setup that accepts a cached catalog at startup may behave differently.'))+
    table(t(['本机条件','请求到达','出现重试','收到固定回复'],['Local setup','Request arrived','Retried','Received OK']),[
      row('none',t('不配置测试服务','No test server')),
      row('ready',t('必需，正常启动','Required, ready')),
      row('optional',t('可选，启动即退出','Optional, exited')),
      row('required',t('必需，启动即退出','Required, exited'))
    ])+
    p(t('表格按运行次数计。每组一半预设在首次请求后断流一次。接口未收到请求时，断流条件不触发。实际发生的 '+recovered+' 次重试都收到了本机固定回复 OK。',
      'Each column counts runs. Half of each group was set to interrupt the first response once. No request meant no interruption. All '+recovered+' actual retries received the fixed local reply OK.'))+
    p(data+' · '+script+' · '+config+' · '+external(studyTerms,t('使用说明','Terms of use')))+
    '<details><summary>'+t('如何复现这 '+trials.length+' 次运行？','How to reproduce all '+trials.length+' runs')+'</summary>'+
    p(lab.checkedOn+' · Windows · Codex CLI '+esc(builds)+t('。每次新建空项目和临时 CODEX_HOME，用只读模式运行。正常的测试服务返回空工具列表，失败的服务在握手前退出。共有 '+posts+' 次完整的本机 HTTP 请求，含重试。完成的运行均出现备用模型元数据提示，不能据此判断真实模型能力。',' · Each run used a fresh empty project, temporary CODEX_HOME and read-only mode. The ready server returned an empty tool list. The failing process exited before the handshake. There were '+posts+' complete local HTTP requests including retries. Completed runs reported fallback model metadata. No model capability was measured.'))+
    p(t('在仓库根目录使用 Node.js 24、Git 和可信的本机 CLI。替换示例路径，每个版本运行一次。','From the repository root, use Node.js 24, Git and a trusted local CLI. Substitute the path and run once per build.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('本机对照命令','Local test command'))+'</details>'+cite());
}

function receiptChapter({t,h,p,table,copy,asset,external,a,link,esc,cite}){
  const file='codex-receipts.json',lab=require('./codex-receipts.json');
  const rows=lab.versions.flatMap(v=>v.trials),group=k=>rows.filter(r=>r.mode===k);
  const freq=(k,n)=>group(k).filter(r=>r.calls===n).length+'/'+group(k).length;
  const hit=group('fail-late'),again=group('again');
  const posted=hit[0].inputs.filter(x=>x.includes(1)).length;
  const requestCount=rows.reduce((n,r)=>n+r.inputs.length,0);
  const modes=[
    ['fail-early',t('首次请求起就收不到响应头','No headers from the start')],
    ['fail-late',t('工具返回结果后收不到响应头','No headers after the tool result')],
    ['end-all',t('工具返回结果后，后续回复流都中断','Every later stream cut short')],
    ['after',t('返回结果后断一次，随后恢复','One cut after the result, then recovery')],
    ['again',t('恢复后明确再发一个调用指令','New tool call issued on recovery')]
  ];
  const matrix=modes.map(([k,label])=>{
    const row=group(k)[0];
    return [label,row.retries.at(-1)||'0',String(row.inputs.length),String(row.calls)];
  });
  const data='<a href="'+esc(asset(file))+'" download="'+file+'">'+t('逐次记录（JSON）','Run data (JSON)')+'</a>';
  const script=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Reproduction script'));
  return h('receipt-test',t('重连到 5/5，刚才的操作执行过吗？','Did the tool already run before Reconnecting 5/5?'),
    '<p class="studyFinding">'+esc(t(
      '看到 5/5 和 “error sending request”，先查执行记录。两版 Windows CLI 的本机模拟中，工具调用前就断开的 '+freq('fail-early',0)+' 次运行没有执行工具。工具返回结果后才断开的 '+freq('fail-late',1)+' 次运行已执行一次。两组最后的报错相同。',
      'After 5/5 and “error sending request”, check the execution log before resending. In local simulations on two Windows CLI builds, the tool ran zero times in '+freq('fail-early',0)+' runs with an early disconnect and once in '+freq('fail-late',1)+' runs with a disconnect after the tool result. Both groups ended with the same error.'
    ))+'</p>'+
    p(t('如果刚才要求提交代码，先查目标分支和提交记录。上传文件就核对目标位置和文件内容。找不到可靠回执时，把该步标成“待核实”，暂时不要重发。','For a commit, check the target branch and its history. For an upload, check the destination and file contents. If you cannot verify the outcome, leave that step pending.'))+
    p(t('第二组每次运行有 '+posted+' 个请求带着同一个结果编号，工具自己的日志却只记了一次。这种重发与收到新的调用指令不同。','In the second group, '+posted+' requests per run carried the same receipt number. The tool logged a single execution. Sending the result again differs from issuing a new tool call.'))+
    table(t(['模拟条件','末次重连','请求数','执行数'],['Local test','Last retry','POSTs','Tool runs']),matrix)+
    p(t('表中是每次运行的计数，包含首次请求。每组在两版 CLI 上共测 '+hit.length+' 次。最后一组由模拟端明确要求第二次执行，'+again.length+' 次均执行了两次。真实服务是否重复执行还得看实际记录。','Counts are per run and include the initial POST. Each case ran '+hit.length+' times across both builds. In the last case the fixture deliberately requested another call. All '+again.length+' runs logged two executions. Check real actions at their destination.'))+
    p(data+' · '+script+' · '+external(studyTerms,t('使用说明','Terms of use'))+' · '+a(link('quality')+'#verify',t('只说会继续，实际完成了哪些步骤？','What did Codex actually finish?')))+
    '<details><summary>'+t('为什么显示的重连次数和请求数不同？怎样复现？','Why do the counters differ? How to reproduce the test')+'</summary>'+
    p(t('重连列取自客户端最后一次 Reconnecting 事件，请求数按本机接口完整读到的 HTTP POST 计。没有收到响应头和已经收到部分事件流是两种不同条件。表中数字不能套用于其他客户端、网络、扣费或真实服务。','The retry column comes from the last CLI Reconnecting event. The endpoint counts fully received HTTP POSTs. Missing response headers and an incomplete event stream are different conditions. These counts cannot be applied to other clients, networks, charges or production services.'))+
    p(lab.checkedOn+' · Windows · Codex CLI '+lab.versions.map(v=>v.version).join(' / ')+t(
      '。完整记录含正常、调用前中断和工具指令刚发完就中断等 8 个条件，共 '+rows.length+' 次运行，收到 '+requestCount+' 个完整请求。每次用临时项目和空的 CODEX_HOME。仅在本机运行只返回编号的 MCP 工具，模拟端指定调用时机，使用 HTTP 事件流和默认重试设置。没有连接真实模型。两版都使用了备用模型元数据。OK 来自模拟端。',
      '. The 8 cases included a normal run, a cut before a call and a cut just after the call item. The endpoint recorded '+requestCount+' complete requests across '+rows.length+' runs. Each used a temporary project, a fresh CODEX_HOME, a local MCP receipt tool, HTTP event streams and default retry settings. The fixture scripted the calls and the final OK. Both builds reported fallback model metadata. No live model was used.'
    ))+
    p(t('在仓库根目录使用 Node.js 24、Git 和可信的本机 CLI。每个版本各运行一次，替换示例路径。','Use Node.js 24, Git and a trusted CLI. From the repository root, substitute the local path and run once per build.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('工具执行对照','Tool execution test'))+'</details>'+cite());
}

function busyChapter({t,h,p,table,copy,asset,external,a,link,esc,cite}){
  const file='codex-busy.json',lab=require('./codex-busy.json');
  const trials=lab.versions.flatMap(v=>v.trials);
  const group=mode=>trials.filter(r=>r.mode===mode);
  const final=trials.filter(r=>r.retries.at(-1)==='5/5');
  const replies=final.filter(r=>r.ok).length;
  const capacity=final.filter(r=>r.error?.includes('at capacity')).length;
  const cuts=final.filter(r=>r.error?.includes('stream closed')).length;
  const responses=trials.reduce((s,r)=>s+r.posts.length,0);
  const matrix=[
    ['control',t('直接回复','Reply immediately')],
    ['bare',t('报忙，未指定等待时间','Busy without a retry hint')],
    ['recover',t('报忙一次，给出等待时间，随后回复','Busy with a hint, then a reply')],
    ['stop',t('两次报忙，仅第一次给出等待时间','Busy twice, only the first with a hint')],
    ['fifth',t('报忙五次，每次给出等待时间，第六次回复','Five busy events with hints, then a reply')],
    ['full',t('每次报忙并给出等待时间','Busy with a hint every time')],
    ['cut',t('每次都提前结束响应流','Every stream ends early')],
    ['alternate',t('报忙并给出等待时间，和提前结束交替出现','Alternating busy with a hint and early endings')]
  ].map(([key,label])=>{
    const runs=group(key),row=runs[0];
    const outcome=row.ok?t('收到模拟回复','Mock reply'):row.error.includes('at capacity')?t('模型满载','At capacity'):t('流中断','Stream ended early');
    return [label,String(runs.length),String(row.posts.length),row.retries.at(-1)||'—',outcome];
  });
  const repo='https://github.com/openai/codex/';
  const code=repo+'blob/60f833706f78dd3b923817d27484e6c6b1d79684/codex-rs/';
  return h('server-busy',t('Codex 提示 Server is busy, reconnecting，要改网络吗？','Codex says “Server is busy, reconnecting”. Should I change my network?'),
    '<p class="studyFinding">'+esc(t(
      '先别改网络。等当前重试结束，核对任务进度和最后一行提示。两版 Codex CLI 的本机模拟中，'+final.length+' 次走到 5/5，其中 '+replies+' 次收到模拟回复，'+capacity+' 次提示模型满载，'+cuts+' 次提示流中断。5/5 只能说明重试进度。测试条件由脚本指定，次数不代表实际故障概率。',
      'Wait for the last message and check task progress before changing network settings. In local tests of two Codex CLI builds, '+final.length+' runs reached 5/5. Of these, '+replies+' received a simulated reply, '+capacity+' ended at capacity and '+cuts+' reported an interrupted stream. The counter shows retry progress. These scripted cases cannot predict real-world odds.'
    ))+'</p>'+
    p(t('看到 ','If you see ')+'<code>Server is busy, reconnecting 1/5</code>'+t(
      '，不要同时重发任务。若最后显示 ',' avoid sending a duplicate task. If the final message says ')+
      a(link('capacity')+'#usage','Selected model is at capacity')+t(
      '，再看有没有明确的用量上限和重置时间。需要继续工作时，先检查已改文件，再考虑其他可用模型。若最后报 ',
      ', check for a separate usage limit and reset time. Review any changed files before trying another available model. For ')+
      a('#waiting-for-network','waiting for network')+t(' 或 ',' or ')+a('#send-test','error sending request')+
      t('，按发送失败排查。',', follow the connection checks.'))+
    p(t('桌面端提示来自公开报告 ','See the reported wording in ')+external(repo+'issues/68189','#68189')+t(' 和 ',' and ')+external(repo+'issues/68105','#68105')+
      t('。下方只复现 CLI 的重试计数和最终结果，不推定两位用户的故障原因。','. The tests below cover CLI retry counters and outcomes. The cause of either user’s problem is unknown.'))+
    '<details><summary>'+t('为什么有时只到 1/5 就停了？查看八组对照','Why can retries stop at 1/5? Compare eight cases')+'</summary>'+
    p(t('同样返回 server_is_overloaded，首次没有等待提示时，六次都直接以模型满载结束。第一次给出等待时间、第二次不再给时，六次都停在 1/5 并提示模型满载。这说明在这两版 CLI 和本机条件下，5 是重试上限，不保证一定重试五次。',
      'For the same server_is_overloaded error, all six runs without a retry hint ended at capacity immediately. When only the first error included a hint, all six stopped at 1/5 with the capacity message. In this setup, five was a limit. The client could stop sooner.'))+
    table(t(['模拟端的操作','运行次数','每次请求数','最后计数','每次结果'],['Fixture behavior','Runs','Requests per run','Last counter','Outcome per run']),matrix)+
    p(t('“—”表示未显示重连计数。最后一组从报忙开始，以流中断结束。同一轮报错可以变化，保留第一条和最后一条，有助于复查。','A dash means there was no numbered retry. The last row starts busy and ends with a cut stream. Save the first and last messages because the failure can change during a turn.'))+
    p(lab.checkedOn+' · Windows · Codex CLI '+lab.versions.map(v=>v.version).join(' / ')+t(
      '。'+trials.length+' 次独立运行，共 '+responses+' 个完整请求。模拟端都返回 HTTP 200，使用事件流和默认重试次数。报忙时发送 response.failed，等待提示是该事件的 response.error.headers 中的 Retry-After，测试值为 1 秒。断流时只发送 response.created 就结束。模拟回复由脚本生成。未连接真实模型，也未测试桌面端或 WebSocket。',
      '. The local endpoint read '+responses+' complete requests across '+trials.length+' isolated runs. All returned HTTP 200 event streams with default client retry limits. Busy events used response.failed. When present, Retry-After was set to one second in response.error.headers inside the event. Early streams ended after response.created. Replies were scripted. No live model, desktop UI or WebSocket was tested.'
    ))+
    p(external(code+'codex-api/src/sse/responses_error.rs#L55-L82',t('错误事件解析','Error parsing'))+' · '+
      external(code+'protocol/src/error.rs#L546-L556',t('重试条件','Retry policy'))+' · '+
      external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Reproduction script'))+' · '+
      '<a href="'+esc(asset(file))+'" download="'+file+'">'+t('逐次记录（JSON）','Run data (JSON)')+'</a>')+
    p(t('在仓库根目录使用 Node.js 24、Git 和可信的本机 CLI，将示例路径替换为实际路径。','Run from the repository root with Node.js 24, Git and a trusted local CLI. Substitute the executable path.'))+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('重试计数对照','Retry counter test'))+'</details>'+
    p(a(link('quality')+'#missing-reply',t('重连后怀疑 Codex 降智？先区分未收到完整回答和漏掉要求','Does Codex seem worse after reconnecting? Check whether the reply finished')))+cite());
}

function resumeChapter({t,h,p,table,copy,source,asset,external,a,link,esc,cite}){
  const file='codex-resume.json',lab=require('./codex-resume.json');
  const runs=lab.versions.flatMap(v=>v.trials);
  const group=(step,probe,select)=>runs.filter(r=>r.step===step&&r.probe===probe&&r.select===select);
  const selected=(rows,id)=>rows.filter(r=>r.selected===id).length+'/'+rows.length;
  const markers=rows=>rows.filter(r=>r.follow.task&&r.follow.step).length+'/'+rows.length;
  const recent=group('cut','same','last'),original=group('cut','same','id');
  const cases=[
    [t('没开测试会话','No test chat'),'none','last'],
    [t('同目录测试','Test in the same folder'),'same','last'],
    [t('同目录测试','Test in the same folder'),'same','id'],
    [t('另一项目目录测试','Test in another project folder'),'other','last'],
    [t('同目录用 --ephemeral 测试','Same folder with --ephemeral'),'ephemeral','last']
  ];
  const baseline=group('complete','same','last');
  const builds=lab.versions.map(b=>b.version).join(t(' 和 ',' and '));
  return h('resume-last',t('Codex 重连到 5/5 后，怎么继续原来的任务？','How do I resume the right Codex task after Reconnecting 5/5?'),
    p(t('先回到原对话，核对任务记录和文件改动。刚开过新对话测试网络？看看当前对话里有没有原来的要求。确认上一步是否完成，再继续未做的部分。','Return to the original conversation and check the task log and file changes. If you opened a test chat to check the connection, look for the original request in the chat you are about to continue. Verify what finished before restarting work.'))+
    '<p class="studyFinding">'+esc(t(
      '默认情况下，codex exec resume --last 会选择当前目录最近保存的会话。两版 Windows CLI 的本机断流实验中，同目录另开测试后，'+selected(recent,'probe')+' 次选中了测试会话。改用原会话 ID，'+markers(original)+' 次后续请求都带着原任务和中断那一轮的文字标记。',
      'By default, codex exec resume --last selects the most recent saved session in the current directory. In local disconnect tests on two Windows CLI builds, it picked the newer test chat in '+selected(recent,'probe')+' runs. With the original session ID, '+markers(original)+' follow-ups included markers from both the first prompt and the interrupted turn.'
    ))+'</p>'+
    p(t('如果原任务用的是 codex exec --json，请从原输出的 thread.started 事件里找到 thread_id。用它替换下例的 SESSION_ID。命令会发送一次新请求，先核对目录和权限。请勿公开编号或日志。','If you ran the original task with codex exec --json, look for the thread_id in its thread.started event. Replace SESSION_ID below with that value. This sends a new request, so check the working directory and permissions first. Keep the ID and logs private.'))+
    '<p class="literal"><code translate="no">'+esc(t('codex exec --sandbox read-only resume SESSION_ID "只复述原任务和最后一条要求，不执行操作"','codex exec --sandbox read-only resume SESSION_ID "Restate the original task and my last instruction. Take no action."'))+'</code></p>'+
    p(source('commands',t('会话选择规则','Session selection rules'))+' · '+
      external('https://learn.chatgpt.com/docs/non-interactive-mode',t('OpenAI 的命令行事件示例','OpenAI CLI event examples'))+' · '+
      a(link('quality')+'#compare',t('确认在原对话，仍然漏要求？','Still missing instructions in the original chat?')))+
    '<details><summary>'+t('查看 '+runs.length+' 组本机对照与复现方法','Inspect all '+runs.length+' local trials and reproduce the test')+'</summary>'+
    p(t('下表只列出第二轮断流并重试到 5/5 的组。每行记录最后一次恢复选中了哪个会话，以及发出的请求里有没有两轮原文标记。','These rows cover runs where the second turn failed after retry 5/5. We checked the resumed session ID and looked for both original prompt markers in the last request.'))+
    table(t(['断流后','恢复方式','选中原会话','带两轮标记'],['After interruption','Resume with','Original session','Both markers']),
      cases.map(([label,probe,mode])=>{
        const sample=group('cut',probe,mode);
        return [label,mode==='last'?'--last':t('原会话 ID','Original ID'),selected(sample,'task'),markers(sample)];
      }))+
    p(t('另做了不断流的对照。同目录另开测试后，--last 也有 '+selected(baseline,'probe')+' 次选中了测试会话。即使没有重连，也会出现这一结果。','As a control we let the second turn finish normally. After a test in the same folder, --last still picked the test session in '+selected(baseline,'probe')+' runs. The switch also happened without a disconnect.'))+
    p(lab.checkedOn+' · '+builds+' · '+t('每版每种情况做三次，使用独立的临时项目和 CODEX_HOME。模拟服务在 response.created 后结束响应流，正常时固定回复 OK。只核对 codex exec 的会话与请求内容，未测试桌面端或实际模型回答。','Three runs per case per build, each with a fresh project and CODEX_HOME. The mock service ended interrupted streams after response.created and otherwise replied OK. We inspected codex exec session selection and outgoing messages only. The desktop app and live model responses were outside this test.'))+
    p(external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现脚本','Reproduction script'))+' · '+
      '<a href="'+esc(asset(file))+'" download="'+file+'">'+t('逐次记录（JSON）','Run data (JSON)')+'</a>')+
    copy('node '+lab.source+' "D:\\Codex\\codex.exe" '+lab.roundsPerBuild,t('在仓库根目录运行，需 Node.js 24 和 Git，替换为可信的 CLI 路径','Run from the repository root with Node.js 24 and Git. Use your trusted CLI path.'))+
    '</details>'+cite());
}

module.exports={evidence,dataset,chapter,routeChapter,providerChapter,ruleChapter,effortChapter,compactionChapter,startupChapter,receiptChapter,busyChapter,resumeChapter,inspectProxy};
