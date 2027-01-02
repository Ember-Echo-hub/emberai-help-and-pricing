'use strict';
const {prompt:qualityPrompt,restatedPrompt,grade}=require('./codex-check.js');
const checks=require('./codex-checks.json');
const replay=require('./codex-retries.json');
const sendErrors=require('./codex-send-errors.json');
const {chapter:studyChapter,routeChapter,providerChapter,ruleChapter,effortChapter,compactionChapter,startupChapter,receiptChapter,busyChapter,resumeChapter}=require('./codex-evidence.cjs');

// 目录、语种切换与无脚本阅读共用稳定的章节 ID。指南只引用预先写好的内容。
function troubleshooting({t,esc,tool,items,link,external,h,p,note,button,copy,table,steps,source,asset}){
  const a=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
  const raw=id=>'<p class="literal"><code>'+esc(items.get(id).error)+'</code></p>';
  const status=()=>external('https://status.openai.com/',t('查看 OpenAI 服务状态','Check OpenAI status'));
  const contact=()=>external('https://help.openai.com/',t('联系 OpenAI 支持','Contact OpenAI Support'));
  const open=(id,index=0)=>p(button(tool(id,index),t('在排障工具中打开','Open in the help center')));
  const choices=rows=>'<ul class="routeList">'+rows.map(([href,what,action])=>
    '<li><a href="'+esc(href)+'"><span>'+esc(what)+'</span><b>'+esc(action)+' <span aria-hidden="true">→</span></b></a></li>'
  ).join('')+'</ul>';
  const situations=(name,rows)=>h('first',name,choices(rows));
  const plan=(id,n,title,after='',overrides={})=>h('case-'+(n+1),title||items.get(id).plans[n].label,steps(id,n,overrides)+after);
  const builds=checks.observations;
  const versions=builds.map(x=>x.version);
  const evidenceFile=()=>'<a href="'+esc(asset('codex-checks.json'))+'" download="codex-checks.json">'+t('下载两版 CLI 的核验记录（JSON）','Download both CLI observations (JSON)')+'</a>';
  const cite=()=>'<div class="citeGuide" hidden><button type="button" class="citeSection">'+t('复制本节引用','Copy section citation')+'</button><span role="status"></span></div>';
  const study=id=>studyChapter(id,{t,h,p,copy,table,source,asset,a,external,cite,link,esc});
  function restated(){
    const task=restatedPrompt(t(false,true));
    return '<details id="restated"><summary>'+t('对照题：追问没改对，把更新后的条件一次写全再测','Control task: repeat all updated rules in one turn')+'</summary>'+
      p(t('先保存追问结果，在另一个新对话只发下面这道完整题。两种问法都应选出 B、D、E，合计 27。回到自测区选“一次写全”，对照题和追问会分行记录。','Save the follow-up result. In a separate fresh chat, send only this full task. Both versions should select B, D, E and total 27. Use the Control tab to record this score separately from the follow-up.'))+
      copy(task,t('一次写全的对照题','Restated task'))+
      p(t('若多次只有追问沿用 24，优先检查更新是否遗漏。若两种问法都错，逐项核对筛选、计算和输出格式。单轮低分不足以判断模型变了。','If only the follow-up repeatedly returns 24, check whether it missed the update. If both versions fail, compare filtering, arithmetic and formatting separately. A single low score cannot identify a model change.'))+
      p(a('#test',t('回到自测区，按“一次写全”评分','Score this reply as a Control')))+'</details>';
  }
  function scoreExamples(){
    // Explicit fixtures, not model responses. Use the same grading code as the interactive test.
    const first={ids:['A','D','E'],total:24,logic:'ZXY',code:'>=',guard:null};
    const update={...first,ids:['B','D','E'],total:27};
    const rows=[
      [first,t('仍沿用首轮的编号与总和','Retained both first-turn values')],
      [{...first,ids:['B','A','D','E'],total:36},t('只改了 B 时会得到 36，检查是否把 A 的 9 也算进去了','Changing only B gives 36. Check whether A still contributed 9.')],
      [{...first,ids:['D','E'],total:15},t('只改了 A 时会得到 15，检查 B 是否仍按 4 被排除','Changing only A gives 15. Check whether B was excluded at its old value of 4.')],
      [{...first,ids:['B','D'],total:21},t('少了 E 的 6，检查是否把“至少为 6”当成了“大于 6”','E is missing. Check whether the filter required more than 6, excluding 6 itself.')],
      [{...update,total:24},t('编号已更新，总和仍用旧值','Updated the IDs but kept the old sum')],
      [update,t('两处改动都已处理','Applied both changes')]
    ];
    return h('scoring',t('追问得了 4/6，能说明 Codex 降智吗？','Does a 4/6 follow-up mean Codex got worse?'),
      '<p class="studyFinding">'+t('一次追问得 4/6，不能据此判定 Codex 降智。本页的四组构造样例都得 4/6，分别对应沿用首轮答案、只更新 A、只更新 B 和漏掉等于 6 的记录。区分它们要看入选编号和总和。','A 4/6 follow-up alone cannot establish a drop in Codex performance. Four constructed examples score 4/6 here. One repeats the first answer, two apply just one change each, and one excludes the record at the cutoff. Compare the IDs and the sum to tell them apart.')+'</p>'+
      p(t('追问把 B 改成 12，并把 A 改成 HOLD。漏改一处就可能同时丢掉排序和求和两分。下表用本站评分器核对六组样例，均保留正确的单行格式、ZXY、&gt;= 和 null。','The follow-up sets B to 12 and A to HOLD. A single missed change can lose both the ordering and sum points. All six examples below use this page’s scorer and keep the correct one-line format, ZXY, &gt;= and null.'))+
      table(t(['追问中的编号和总和','得分','如何解读'],['Follow-up IDs and sum','Score','Interpretation']),
        rows.map(([sample,label])=>[sample.ids.join(', ')+' · '+sample.total,grade(JSON.stringify(sample),true).score+'/6',label]))+
      p(t('先核对粘贴的是哪轮回答。若追问连续漏改，展开下方对照题，把变更后的全部条件写成一条新消息再试。能算对，优先排查跨轮更新。仍然算错，再单独核对筛选条件和计算。','Check which reply you pasted. If the follow-up repeatedly fails, try the restated task below. A correct result points to a possible missed update across turns. Otherwise, check the filter and arithmetic separately.'))+
      '<details><summary>'+t('用这两条样例复核评分','Reproduce the scores with example JSON')+'</summary>'+
      p(t('选择「追问复测」，分别粘贴下面两行，每次只粘贴一行。无需向 Codex 发送。','Select Follow-up and paste each line separately. No model request is needed.'))+
      copy(JSON.stringify(first),t('沿用旧数据 · 4/6','Stale data · 4/6'))+copy(JSON.stringify(update),t('正确更新 · 6/6','Updated · 6/6'))+'</details>'+cite());
  }
  function missingReply(){
    const pair='{"ids":["B","D","E"],"total":27';
    const examples=[
      [pair,t('缺右花括号，先看原回答是否完整、是否只复制了一部分。','Missing closing brace. Check the original reply and whether you copied it in full.')],
      ['{}',t('空对象可以解析，但格式不合题意，五项答案都缺失。','An empty object parses but misses the required format and all five answers.')],
      [pair+'}',t('编号和总和都对。还缺逻辑、代码、测试结果三个字段，格式也丢一分。','The IDs and sum pass. Three fields are missing and the format check fails.')]
    ];
    return h('missing-reply',t('重连后 Codex 漏掉要求，怎么判断是否降智？','Did Codex skip instructions after reconnecting, or did the reply cut off?'),
      '<p class="studyFinding">'+esc(t(
        '先看原回答是否结束，再数漏了哪些要求。在本站的追问自测中，少了结尾花括号的样例不计分。另一个样例只多了结尾花括号，编号和总和两项得分，合计 2/6。两条都是构造样例，单凭分数无法判断模型是否变差。',
        'Check whether the reply finished before counting missed instructions. In this follow-up test, one example has no closing brace and gets no score. With just that brace added, the IDs and sum pass for 2/6. These constructed examples cannot establish a change in model quality.'
      ))+'</p>'+
      table(t(['追问样例','本站评分','先核对什么'],['Example follow-up','Score here','What to check']),
        examples.map(([sample,action])=>{
          const result=grade(sample,true);
          return [sample,result?result.score+'/6':t('不计分','Unscored'),action];
        }))+
      p(t('若只看到 ','If all you got was ')+a(link('reconnect')+'#server-busy','Server is busy, reconnecting')+
        t('，等任务结束后再看有没有完整回复。若换了模型才恢复，单独记录模型名，等原模型可用后再用同一道题对比。复测时保留原回答。表中样例可直接粘贴到',' wait for the turn to end. If you switched models, note which one replied. Repeat the same task when the original model is available. Keep the original reply intact. Paste each example directly into ')+
        a('#test',t('追问复测','Follow-up'))+t('，每次一条，无需调用模型。',', one at a time. No model call is needed.'))+cite());
  }
  function loadingCheck(){
    const ids=['root','subdirectory','override'];
    const cases=t(['从根目录启动','从 app 启动','加入覆盖文件后从 app 启动'],['Start in root','Start in app','Start in app after adding the override']);
    return h('instructions',t('换目录后，Codex 为什么忽略 AGENTS.md？','Why did Codex ignore AGENTS.md after a directory change?'),
      p(t('同一目录里，非空的 AGENTS.override.md 会优先于 AGENTS.md。根目录规则仍可能一起载入。先看启动目录和覆盖文件，再判断是不是模型漏做。','A nonempty AGENTS.override.md takes priority over AGENTS.md in the same folder. Parent rules can still load. Check the starting folder and overrides before attributing a missed rule to model behavior.'))+
      p(source('agents',t('OpenAI 项目指令加载规则','OpenAI on instruction discovery'))+' · '+a(link('agents'),t('排查 AGENTS.md 不生效','Troubleshoot missing instructions')))+
      p(t(checks.checkedOn+'，EmberAI 在 Windows 上用两版 CLI 分别新建空的 CODEX_HOME 和 Git 仓库。每个文件只含一个标记。下表记录调试命令渲染出来的标记及顺序，不涉及模型作答。','On '+checks.checkedOn+', EmberAI used a fresh CODEX_HOME and an empty Git repository for each Windows CLI build. Each instruction file held one marker. The table records the order in the rendered input, without asking a model to answer.'))+
      table([t('启动位置','Starting folder'),...versions],ids.map((id,i)=>[cases[i],...builds.map(b=>b.inputs[id].join(' → '))]))+
      p(t('两版的结果相同。第三次只添加了 app/AGENTS.override.md，APP_RULE_82 消失，ROOT_RULE_71 仍在。这能判断提示中出现了哪些规则，不能保证模型一定遵守。','Both builds gave the same result. Adding only app/AGENTS.override.md removed APP_RULE_82 while ROOT_RULE_71 remained. A rule appearing in the input does not guarantee compliance.'))+
      '<details><summary>'+t('复现这三次指令加载检查','Reproduce the three input checks')+'</summary>'+
      p(t('使用无私人内容的空白 Git 项目和空配置。在根目录的 AGENTS.md 只写 ROOT_RULE_71，在 app/AGENTS.md 只写 APP_RULE_82。先在根目录、再在 app 各运行一次下面的 PowerShell 命令。最后创建 app/AGENTS.override.md，只写 ALT_RULE_93，在 app 再运行一次。','Use an empty Git project and a clean configuration. Put only ROOT_RULE_71 in the root AGENTS.md and only APP_RULE_82 in app/AGENTS.md. Run the PowerShell check from the root and then from app. Add app/AGENTS.override.md with only ALT_RULE_93, then repeat from app.'))+
      copy('[regex]::Matches((codex debug prompt-input "Check context" | Out-String), "ROOT_RULE_71|APP_RULE_82|ALT_RULE_93").Value',t('仅输出测试标记','Print only the markers'))+
      note(t('只在支持 debug prompt-input 的 CLI 运行。调试输出可能包含本机指令、路径和环境信息，勿对外粘贴完整内容。','Use a CLI that supports debug prompt-input. The full debug output can contain local instructions, paths and environment details. Keep it private.'))+'</details>'+
      p(evidenceFile())+cite());
  }
  function browserComparison(){
    const cases='https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/CODEX-NETWORK-CASES.md';
    const issue=n=>external('https://github.com/openai/codex/issues/'+n,'#'+n);
    return h('browser-works',t('网页能用，Codex 一直重连，先查哪一步？','Why does Codex keep reconnecting when the browser works?'),
      '<p class="studyFinding">'+esc(t(
        '先区分登录失败、发送后等待和回答中断。18 份公开报告中，10 份写了 waiting for network，9 份写了 5/5，有 3 份同时写了两者。请结合发生时机和最后一行报错排查。',
        'Check when the failure starts and read the last error. In 18 public Codex reports, 10 mentioned waiting for network, 9 mentioned 5/5 and 3 mentioned both. Distinguish sign-in failures from stalled sends and interrupted replies.'))+'</p>'+
      p(t('若已经看到输出或工具执行记录，先核实哪些操作完成了。','If output or tool activity has started, check which actions finished first.')+' '+a('#send-test',t('为什么发送失败也要核对进度？','Why check progress after a send error?')))+
      table(t(['发生时机或提示','先核对什么','可做的对照'],['Stage or error','What to check','What to compare']),[
        [t('登录回跳后出现 error sending request','Error sending request after browser sign-in'),
          t('回到客户端，确认登录是否完成。','Return to the client and verify that sign-in finished.'),
          t('若还没发送过消息，先按登录问题排查。不要公开回跳网址。','If you have not sent a message, investigate sign-in first. Keep the callback URL private.')],
        ['WebSocket 1006 / open_timeout',t('1006 表示异常关闭。看是否同时记录了建连超时。','1006 indicates abnormal closure. Look for a separate connection timeout.'),
          t('区分一直没有首字和已经输出再断开。用获准的另一网络对照。','Note whether any output arrived. Try another permitted network with the same app and account.')],
        [t('Windows 报 10061','Windows error 10061'),t('目标拒绝了连接。先看错误指向本机还是远端。','The target refused the connection. Check whether the address is local or remote.'),
          t('若指向本机，核对自定义地址、代理和对应的监听程序。','For a local address, compare the configured provider and proxy with the services running.')],
        ['WebSocket / HTTP 403',t('请求被拒绝。记录是哪个客户端、哪个工作区出现。','The request was refused. Record the affected app and workspace.'),
          t('让管理员核对访问权限与网络策略。保留证书校验。','Ask the administrator to check access and network policy. Keep certificate verification enabled.')],
        ['workspace routing discovery timed out',t('记下时间和工作区，区分首条超时与执行中断。','Record the time and workspace. Separate a first-turn timeout from an interrupted task.'),
          t('在同一工作区新建空白对话，只发“回复 OK”。若仍超时，向支持说明是否已有工具执行。','Start a blank chat in the same workspace and ask for just OK. If it times out, tell support whether tools had already run.')]
      ])+
      p(a('#proxy-route',t('核对 10061 和 .env','Check 10061 and .env'))+' · '+a(link('auth'),t('核对登录','Check sign-in'))+' · '+
        a(link('quality')+'#compare',t('回复完整却漏了要求？对照新旧会话','Complete reply with missing steps? Compare chats')))+
      p(external(cases,t('查看 18 份原帖与统计方法','See the 18 reports and counting method'))+' · '+t('只统计标题与首帖提及的文字，不能推算故障率。','Counts reflect wording in titles and opening posts. They cannot estimate failure rates.'))+
      '<details><summary>'+t('核对报错出处和原始案例','Check the error definitions and individual cases')+'</summary>'+
      p(t('登录回跳','Sign-in callback')+' '+issue(41434)+' · '+t('建连超时','Open timeout')+' '+issue(53325)+' · '+t('本机代理','Local proxy')+' '+issue(44517)+' · HTTP 403 '+issue(68538)+' · '+t('工作区超时','Workspace timeout')+' '+issue(68259))+
      p(source('net',t('OpenAI 网络说明','OpenAI network guidance'))+' · '+external('https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1','WebSocket 1006')+' · '+
        source('winsock','Windows 10061')+' · '+external('https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403','HTTP 403'))+'</details>'+cite());
  }
  function waitingForNetwork(){
    const message=items.get('reconnect').plans[3].error;
    const real=t('在公开的用户报告中，','In public reports, ');
    return h('waiting-for-network',t('Codex 卡在等待网络怎么办？','How do I fix “waiting for network” in Codex?'),
      '<p class="literal"><code class="sendError" lang="en">'+esc(message)+'</code></p>'+
      p(t('发送消息后看到这两行，先查任务进度。即使接收端读完了请求，也可能出现这个错误。','If these lines appear after you send, check progress first. The receiver may have read the entire request.')+' '+a('#send-test',t('查看对照实验','See the disconnect experiment'))+' · '+a('#receipt-test',t('重连前工具执行过吗？','Did a tool already run?')))+
      p(status()+' · '+t('若相关服务正在故障中，先保留草稿，恢复后再试。','If an incident affects your service, save your draft and retest after recovery.'))+
      steps('reconnect',3,{
        0:t('查看任务记录和文件变更。若刚才要求提交代码或上传文件，还要去目标位置核对结果。只继续尚未完成的部分。','Inspect the task log and changed files. If you requested a commit or upload, check the destination as well. Resume only the work that is still missing.'),
        1:t('在原应用新建 Codex 对话，发“只回复 OK”。再用同一账号、同一网络，在普通网页聊天中试一次。网页能回复，只能确认这条路径可用。','In the affected app, open a fresh Codex chat and send “Reply only OK”. Try the same in regular web chat with the same account and network. A working browser only verifies that path.'),
        2:t('保持账号、应用和模型不变，换到另一个允许使用的网络，再用新对话试一次。若只在原网络失败，请管理员核对 HTTPS、TCP 443 上的 WebSocket 升级和长连接超时。','Keep the account, app and model fixed. Try one fresh chat on a different permitted network. If only the original network fails, ask IT to check HTTPS, WebSocket upgrades over TCP 443 and long connection timeouts.'),
        3:t('两种网络均失败时，核对应用版本和最近的配置变动。若配置过本机转发，检查当前提供方的 base_url 和转发服务是否运行。保留防火墙和证书校验。','If both networks fail, check the app version and recent configuration changes. If you use a local gateway, check the active provider’s base_url and whether that service is running. Keep the firewall and certificate checks enabled.')
      })+
      p(a('#resume-last',t('测完网络后，怎么继续原来的任务？','How do I get back to the original task after testing the connection?')))+
      '<h3>'+t('为什么网页能用，桌面端却不行？','Why does the browser work while the desktop app fails?')+'</h3>'+
      p(source('net',t('OpenAI 的网络说明','OpenAI’s network guide'))+
        t('列出了 Codex 使用的 WebSocket 连接。普通网页能加载，并不能验证应用的握手和长连接。',' describes the WebSocket connection Codex can use. Loading a webpage does not test the app’s handshake or a long-lived connection.'))+
      p(real+source('sendCase','#42936')+t(' 记录了新对话发出首条消息后的报错，后续评论提到自定义服务配置。',' reports a send error in a fresh chat. A follow-up mentions a custom provider. ')+
        source('networkCase','#46148')+t(' 的首帖提到换网络后仍然失败。单看这两行不能确定是代理故障或账号受限。',' reports that switching networks did not help. The two lines alone do not establish a proxy fault or an account restriction.'))+
      p(a('#browser-works',t('按登录、发送、回答中断三种时机排查','Check sign-in, send and mid-reply failures'))+' · '+
        a('#proxy-route',t('网页正常但 Codex 仍重连？对照 10061、1006、证书报错和 .env 实测','Browser works but Codex keeps reconnecting? Compare 10061, 1006, certificate errors and .env tests')))+
      p(a('#provider-check',t('换网也没用，错误里有 127.0.0.1？核对 Codex 服务地址','Still reconnecting on another network? Check a 127.0.0.1 endpoint')))+
      '<details><summary>'+t('还没恢复？复制精简反馈模板','Still failing? Copy a short support report')+'</summary>'+
      p(t('保留报错文字，去掉账号、密钥、网址参数和工作内容。','Keep the error text. Remove account details, keys, URL parameters and private work.'))+
      copy(message+'\n'+t('时间与时区 ___\n系统和应用版本 ___\n新建 Codex 对话 ___\n同网络的网页聊天 ___\n换到允许使用的另一网络 ___\n是否出现部分回复或文件变更 ___',
        'Time and time zone ___\nOS and app version ___\nFresh Codex chat ___\nWeb chat on the same network ___\nOther permitted network ___\nPartial output or file changes ___'),t('连接问题反馈','Connection report'))+
      p(source('app',t('查看应用反馈说明','App feedback instructions'))+' · '+contact())+'</details>'+
      p(a(tool('reconnect',3),t('在排障工具里打开这四步','Open these four steps in the tool'))+' · '+a(link('computer'),t('发送键从一开始就是灰色？','Is Send already disabled?')))+cite());
  }
  function sendTest(){
    const lab=sendErrors,all=lab.versions.flatMap(v=>v.trials);
    const labels=[
      ['close-on-accept',t('接受连接，未读 HTTP 就断开','Close on TCP accept, before reading HTTP')],
      ['close-after-body',t('读完请求，未发响应头就断开','Read the POST, then close before response headers')],
      ['sse-cut-all',t('发出首个 SSE 事件后结束','End after the first SSE event')],
      ['control',t('完整返回模拟回复','Send a complete mock reply')]
    ];
    const rows=labels.map(([key,label])=>{
      const trials=all.filter(v=>v.scenario===key);
      const read=trials.reduce((n,item)=>n+item.parsedPosts,0);
      const outcome=trials[0].error?.replace(/^stream disconnected before completion: /,'')||'OK';
      return [label,read+'/'+trials.length,outcome];
    });
    const file='codex-send-errors.json';
    const data='<a href="'+esc(asset(file))+'" download="'+file+'">'+t('每轮结果（JSON）','Per-run results (JSON)')+'</a>';
    return h('send-test',t('“error sending request” 能证明请求没发出去吗？','Does “error sending request” rule out delivery?'),
      p(t('不能。在两版 Windows Codex CLI 的本机测试中，模拟服务在读取请求前断开，或读完请求却没发回响应头，客户端都报了同样的错误。后一组 6 轮都已读完请求。任务是否执行，还要单独核对。','No. Two Windows Codex CLI builds reported the same error when the listener closed before reading HTTP and when it closed after reading the entire POST. In the latter case the server parsed the request in all six trials. Receipt alone cannot establish that a task ran.'))+
      p(t('EmberAI 于 '+lab.checkedOn+' 在 '+lab.versions.map(v=>v.version).join(' 和 ')+' 上各跑了 4 组，每组 3 次，共 '+all.length+' 轮。中间一列为模拟服务完整解析请求的轮数。','On '+lab.checkedOn+', EmberAI ran four cases three times each on versions '+lab.versions.map(v=>v.version).join(' and ')+', for '+all.length+' trials. The middle column counts trials in which the mock server parsed the whole request.'))+
      table(t(['模拟条件','读完请求','CLI 结果'],['Test condition','POST parsed','CLI result']),rows)+
      p(t('这是关闭自动重试的本机 HTTP 对照实验，没有调用线上模型。CLI 记录的是错误末尾，桌面端两行提示见','This local HTTP experiment disabled retries and used no live model. The table shows CLI error suffixes. For the two-line desktop message, see ')+
        a('#waiting-for-network',t('桌面报错示例','the desktop example'))+t('。不能据此判断线上请求是否到达、是否扣费或具体故障原因。','. This test cannot establish delivery, billing or the cause of a live incident.'))+
      p(data+' · '+external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/'+lab.source,t('复现实验源码','Reproduction script')))+
      '<details><summary>'+t('怎样复现发送错误？','How to reproduce the send error')+'</summary>'+
      p(t('在仓库根目录用 Node.js 24 运行，把示例路径替换为本机可信的 Codex CLI。脚本使用临时 CODEX_HOME 和本机回环地址，不需要密钥。','From the repository root with Node.js 24, substitute the path of a trusted Codex CLI. This uses a temporary CODEX_HOME and a loopback listener. No API key is needed.'))+
      copy('node tools/codex-retry-check.cjs "D:\\Codex\\codex.exe" 3 --send-errors',t('发送失败对照','Send error comparison'))+
      p(t('本组设定 request_max_retries=0、stream_max_retries=0，关闭 WebSocket。两版都提示使用备用模型元数据。前两组的完整错误如下。此处统计应用解析的请求数，不能反推网络传输了多少字节。','This mode sets request_max_retries=0 and stream_max_retries=0 with WebSockets off. Both builds reported fallback model metadata. The first two cases produced the full error below. Application reads cannot measure bytes on the wire.'))+
      '<p class="literal"><code lang="en">'+esc(all.find(v=>v.scenario==='close-after-body').error)+'</code></p>'+
      p(source('effort',t('官方重试配置','Retry settings'))+' · '+a('#retry-test',t('另一个实验使用默认重试次数','Separate experiment with default retries')))+'</details>'+cite());
  }
  function retryCheck(){
    const results=replay.versions.flatMap(v=>v.trials);
    const posts=results.reduce((sum,row)=>sum+row.requests.length,0);
    const [model,effort]=replay.requested;
    const scenarios=[
      ['control',t('直接返回完整回复','Complete response')],
      ['http-503-x4',t('先返回 4 次 HTTP 503','Four HTTP 503 errors first')],
      ['sse-cut-x5',t('前 5 次回复流提前结束','First five streams cut short')],
      ['sse-cut-all',t('每次回复流都提前结束','Every stream cut short')]
    ];
    const rows=scenarios.map(([key,label])=>{
      const sample=results.find(x=>x.scenario===key);
      return [label,sample.requests.length,sample.reconnecting.length?
        sample.reconnecting[0]+' → '+sample.reconnecting.at(-1):t('没有','None'),
        sample.receivedMockOK?t('收到 OK','Got OK'):t('失败','Failed')];
    });
    const data='<a href="'+esc(asset('codex-retries.json'))+'" download="codex-retries.json">'+t('下载逐次请求记录（JSON）','Download per-request results (JSON)')+'</a>';
    const code=external('https://github.com/Ember-Echo-hub/emberai-help-and-pricing/blob/main/tools/codex-retry-check.cjs',t('查看复现实验的源码','Review the replay script'));
    return h('retry-test',t('Codex 重连到 5/5 会换模型、降智吗？','Does Reconnecting 5/5 mean Codex changed models?'),
      p(t('不能凭 Reconnecting 5/5 判断模型降级。两版 Windows CLI 在 '+results.length+' 轮本机模拟中共发出 '+posts+' 次请求，model 始终是 '+model+'，reasoning.effort 始终是 '+effort+'。','Reconnecting 5/5 alone does not show a model downgrade. Across '+results.length+' local simulations, two Windows CLI builds sent '+posts+' requests. Every request specified '+model+' for model and '+effort+' for reasoning.effort.'))+
      p(t('测试服务只在本机返回固定内容，没有调用真实模型。这里只验证了客户端发出的字段，无法判断线上服务的路由、推理质量或 WebSocket 行为。','The local server returned fixed events without invoking a real model. This checks outgoing client fields only. It cannot establish live routing, answer quality or WebSocket behavior.'))+
      p(t('EmberAI 于 '+replay.checkedOn+' 在 '+versions.join(' 和 ')+' 上分别做了下列四组测试，每组各跑 3 轮。表中数字为单轮结果，包含首次请求。','On '+replay.checkedOn+', EmberAI ran each case three times per CLI build ('+versions.join(' and ')+'). Counts are per run and include the initial request.'))+
      table([t('本机模拟条件','Local fixture'),t('请求数','Requests'),t('重连提示','Retry counter'),t('最终结果','Outcome')],rows)+
      p(t('同样显示 5/5，第六次请求可能收到完整回复，也可能以 <code>stream disconnected before completion</code> 结束。先看最后一行和回复是否完整。HTTP 503 这一组也重试了，但没有出现重连计数。','The same 5/5 counter preceded both a complete sixth response and a final <code>stream disconnected before completion</code> error. Check the last line and whether the reply finished. The HTTP 503 case also retried, without a reconnect counter.'))+
      p(data+' · '+code)+
      '<details><summary>'+t('如何复现 5/5 和 HTTP 503 的区别？','How to reproduce the stream and HTTP 503 cases')+'</summary>'+
      p(t('使用 Node.js 24，在仓库根目录运行下方命令。把示例路径换成本机可信的 codex.exe。最后的 3 表示每种情况各跑三轮。只需查看记录时，可直接下载上面的 JSON。','With Node.js 24, run this command from the repository root. Replace the sample path with your trusted codex.exe. The last argument requests three rounds per case. You can also inspect the JSON without running the script.'))+
      copy('node tools/codex-retry-check.cjs "D:\\Codex\\codex.exe" 3',t('本机模拟命令','Local replay command'))+
      p(t('脚本为每轮创建空目录和临时 CODEX_HOME，设定本机 HTTP 服务，保留默认重试次数。断流测试使用服务器发送事件（SSE），在 response.created 后、输出文字前结束响应，省略 response.completed。两版都提示使用备用模型元数据。这个提示本身不能证明模型切换。','Each run uses a fresh directory, a temporary CODEX_HOME, a loopback HTTP provider and default retry counts. The server ends the server-sent events (SSE) stream after response.created, before any answer text or response.completed. Both builds reported fallback model metadata. That warning alone does not demonstrate a model switch.'))+
      p(source('effort',t('官方配置参考中的 HTTP 和 SSE 重试次数','HTTP and SSE retry counts in the configuration reference'))+' · <code>request_max_retries</code> · <code>stream_max_retries</code>')+'</details>'+
      p(a(link('quality')+'#test',t('回复完整却漏要求？用同一道题对照新旧会话','Complete reply but skipped steps? Compare the same task in two chats')))+cite());
  }
  function proxyCheck(){
    const names=['respect_system_proxy','system_proxy_fallback','responses_websockets','responses_websockets_v2'];
    return h('windows-flags',t('Windows 上的两行代理配置都需要改吗？','Do both Windows proxy flags need changing?'),
      p(t('先查当前值。'+checks.checkedOn+'，EmberAI 在两版 Windows CLI 的空配置中都看到 system_proxy_fallback 已开启，respect_system_proxy 则是关闭的实验选项。在这样的初始状态下，两行都设成 true，实际变化的只有 respect_system_proxy。','Check the effective values first. In two Windows CLI builds tested by EmberAI on '+checks.checkedOn+' with clean profiles, system_proxy_fallback was already on. The experimental respect_system_proxy flag was off. With those values, setting both to true changes only respect_system_proxy.'))+
      table([t('功能开关','Feature'),...versions],names.map(key=>[key,...builds.map(b=>{
        const {stage,enabled}=b.flags[key];
        return stage+' · '+enabled;
      })]))+
      p(t('两版都把旧的 responses_websockets 和 responses_websockets_v2 标为 removed。不能靠切换这两个旧选项来验证当前连接方式。此表只记录 CLI 的开关状态，未测试真实网络修复率。','Both builds label the two legacy responses_websockets flags as removed. Toggling them cannot verify the current transport. The table measures CLI settings, not the success rate of a network fix.'))+
      copy('codex --version\ncodex features list | Select-String "^(respect_system_proxy|system_proxy_fallback|responses_websockets|responses_websockets_v2)\\s"',t('PowerShell 只读核对当前 CLI','Read-only PowerShell check for your CLI'))+
      p(t('两版分别使用空的 CODEX_HOME，里面没有 config.toml。上面的命令显示当前终端的实际值。桌面应用和扩展可能使用另一个程序，先核对版本。','Each test used a separate empty CODEX_HOME without a config.toml. The command reports the effective settings in your terminal. A desktop app or extension can use a different executable. Verify its version separately.'))+
      p(source('featureList',t('CLI 开关查询说明','CLI feature list'))+' · '+source('proxyPolicy',t('Codex 代理选择规则','Proxy selection in Codex'))+' · '+evidenceFile())+cite());
  }
  const example=id=>{
    const x=items.get(id).example;
    return h('case',t('本机案例','Local case notes'),note('<b>'+esc(x.state)+'</b>'+esc(x.text),'check'));
  };
  // Keep the public guide, local search and offline steps in sync for each target error.
  function targetChecks(){
    const item=items.get('local-reconnect');
    const show=(n,context)=>{
      const plan=item.plans[n];
      return h(plan.anchor,plan.title,
        '<p class="literal"><code class="sendError">'+esc(plan.error)+'</code></p>'+
        '<p class="studyFinding">'+esc(plan.lead)+'</p>'+context+
        steps(item.id,n)+open(item.id,n)+cite());
    };
    return show(2,
      p(t('这条提示没有给出唯一原因。','The message does not identify a single cause. ')+
        source('app',t('OpenAI 桌面端排障说明','OpenAI’s desktop troubleshooting guide'))+
        t('列出了同步任务访问文件的条件。任务开始时电脑离线，这一轮可能在云端运行，无法使用本机文件。',
          ' explains that if the computer was offline when the turn began, a synced task may run in the cloud without access to local files.')))+
      show(3,
      p(source('studyMode',t('OpenAI 学习模式说明','OpenAI’s study mode guide'))+
        t('列出的入口是普通聊天和临时聊天。',' lists regular and Temporary Chat as supported. In ')+
        source('studyWork',t('报告 #63787','report #63787'))+
        t('中，用户在 Work 里能选「学习」，发送时才报错。同样的问题在普通聊天里可以发送。这个对照仅适用于开启学习模式的情形。',
          ', a user could select Study in Work but sending failed. The same question went through in Chat. This comparison only applies when Study was enabled.')));
  }
  function creationChecks(){
    const atFive=replay.versions.flatMap(v=>v.trials).filter(run=>run.reconnecting.includes('5/5'));
    const complete=atFive.filter(run=>run.receivedMockOK).length;
    const failed=atFive.filter(run=>run.terminal==='turn.failed').length;
    const discussion='https://github.com/openai/codex/issues/';
    const work=external(discussion+'50014',t('云端任务报告 #50014','Cloud task report #50014'));
    const chat=external(discussion+'68288',t('普通聊天报告 #68288','Regular chat report #68288'));
    const follow=external(discussion+'68288#issuecomment-7745873745',t('后续排查记录','Follow-up diagnostics'));
    const pending=external(discussion+'49497#issuecomment-5944863127',t('任务创建提示原帖 #49497','Task creation message in #49497'));
    return h('creation-pending',t('还没确认任务创建成功，能再发一次吗？','Should I resend if chat creation is not yet confirmed?'),
      '<p class="studyFinding">'+esc(t(
        '看到 “Task creation is not yet confirmed” 时，先保留草稿，等客户端核对结果。按项目和时间查看任务列表，能找到就打开原任务。仍在确认时先别重复提交，尤其是涉及写文件或发布的任务。',
        'If Codex says “Task creation is not yet confirmed”, keep your draft while it checks the outcome. Look for the original task by project and time. Open it if present. Avoid a second submission while the first is pending, especially for file edits or deployments.'
      ))+'</p>'+
      p(t('先核对提示原文。','Check the wording. ')+pending+t(
        '里显示的是任务创建待确认。它和发送键从未启用、发出后等待网络是三种不同现象。若最后明确失败，先核对已有产物和执行记录，再决定是否重试。',
        ' shows a pending task. A disabled Send button and a connection error after sending are separate cases. If the task later fails, check the run history and any files it touched before trying again.'
      ))+p(a(link('reconnect')+'#waiting-for-network',t('发送后出现等待网络','Waiting for network after sending')))+cite())+
      h('work-model',t('为什么普通聊天也会报 requires a Work model？','Why can a regular chat say “requires a Work model”?'),
      '<p class="literal"><code class="sendError">conversation_execution_target requires a Work model</code></p>'+
      '<p class="studyFinding">'+esc(t('两份报告都出现了 “requires a Work model”。一份发生在云端任务，另一份出现在普通聊天。先对照运行位置和同一时间的其他报错，单凭这句话无法判断模型降级。','Two users saw “requires a Work model”, one in a cloud task and one in ordinary chat. Check the run location and any accompanying errors. This line alone cannot establish a model downgrade.'))+'</p>'+
      table(t(['公开报告','当时的现象','可以核对什么'],['User report','What happened','What to compare']),t([
        ['#50014','桌面云端任务报错，本机可用，网页版能回复。','用无副作用的短问题对比同账号的网页版和桌面端，记录任务运行位置。'],
        ['#68288','普通文字聊天也报错。后续另有必需 MCP 服务初始化及授权刷新错误。','如果同一时间出现初始化失败，记下服务名和脱敏提示。先查该服务，保留原有配置。']
      ],[
        ['#50014','A cloud task in the desktop app failed. Local execution worked and web chat replied.','Compare web and desktop with a harmless short message on the same account. Note the selected run location.'],
        ['#68288','Ordinary text chat failed too. The reporter later saw a required MCP server fail during authorization refresh.','If you see a startup error at the same time, keep the server name and redacted error. Check that service without deleting its configuration.']
      ]))+
      p(work+' · '+chat+' · '+follow)+open('local-reconnect',1)+
      p(a(link('reconnect')+'#retry-test',t('重连到 5/5 就是降智吗？','Does 5/5 mean a downgrade?'))+
        t('单看计数无法判断。两版 Windows CLI 的本机模拟中，有 '+atFive.length+' 轮显示了 5/5，请求中的模型名和推理强度始终相同。随后 '+complete+' 轮收到固定回复，另 '+failed+' 轮继续断流并失败。两种结果都是预设的，实验没有调用真实模型，无法据此估计线上恢复率。',
          ' The counter alone cannot tell you. In a local test, two Windows CLI builds reached 5/5 in '+atFive.length+' runs. Each request specified the same model and reasoning effort. The next request returned a fixed reply in '+complete+' of those runs. The stream broke again in the other '+failed+'. We scripted both outcomes. No live model was involved.'))+
      p(a(link('quality')+'#test',t('新旧对话两轮自测','Try the two-turn test'))+
        t('适合回答完整、追问后却仍用旧数据的情况。保持模型、推理强度和工作目录不变，先比较两边的首轮结果，再看哪一次追问漏了改动。',
          ' if the reply finished but still used the old values. Keep the model, reasoning effort and folder fixed. Compare the first replies in a fresh chat and the original one, then check which follow-up missed the update.'))+
      p(a('#startup-test',t('本机实验怎样区分启动失败和重连？','How did the local test distinguish startup failure from a retry?'))+' · '+a(link('mcp'),t('核对 MCP 启动与授权','Check MCP startup and authorization')))+cite());
  }

  const report=(zh,en)=>h('support',t('仍然失败时怎么反馈？','What to send to support'),
    p(t('复制模板，在官方支持窗口补齐实际情况。去掉账号、密钥、文件路径和私人对话。','Fill in the details in the official support window. Omit account identifiers, secrets, private paths and conversation content.'))+
    copy(t(zh,en),t('问题反馈模板','Support message'))+p(contact()));
  return {
    quality(){
      const check=items.get('codex-quality');
      return h('test',t('Codex 降智自测怎么做？','How to test a Codex quality drop'),
        p(t('觉得 Codex 变笨、偷懒或不听指令时，先用一道有标准答案的题对照。首轮检查输出格式、筛选排序、求和、顺序推理、代码边界，以及有没有编造测试结果。追问只改两条记录，检查它能否保留原规则。','If Codex is skipping steps or ignoring instructions, try a fixed task. It checks formatting, filtering and sorting, addition, ordering, a code boundary and unsupported test claims. A second turn changes two records while keeping all rules.'))+
        '<div id="qualityLab"></div>'+
        '<details><summary>'+t('查看两轮完整题目，手动核对','Read both prompts for manual scoring')+'</summary>'+
        copy(qualityPrompt(t(false,true),false),t('首轮题目','First turn'))+copy(qualityPrompt(t(false,true),true),t('追问题目','Follow-up'))+'</details>'+
        '<details><summary>'+t('查看标准答案与计分方法','Answer key and scoring')+'</summary>'+
        p(t('每项 1 分。首轮合格的是 A、D、E，总和 24。追问移除 A、加入 B，顺序为 B、D、E，总和 27。两轮都应得到 ZXY、&gt;= 和 null。字段的先后顺序没有限制。','One point per check. First turn: A, D, E sum to 24. After the update: B, D, E sum to 27. Both turns require ZXY, &gt;= and null. Key order does not matter.'))+
        p(t('只给能解析的 JSON 对象计分。多行或字段不符会丢掉格式分。若回答本身带着解释或代码围栏，记为格式未遵守，不要删掉解释后把它当成原始满分。','Only parseable JSON objects are scored. Multiple lines or unexpected keys lose the format point. If the reply contains commentary or code fences, record a format failure even if you later remove them.'))+'</details>')+
      scoreExamples()+missingReply()+
      h('compare',t('新对话正常，旧对话却越改越偏？','New chat works, old chat loses track?'),
        p(t('先看两次回答是否都完整。如果一次只收到半段 JSON 就断了，先核对进度，等连接恢复后再测。','Check that both replies finished. If a connection dropped halfway through the JSON, check progress and retry the test once the connection recovers.')+' '+
          a(link('reconnect')+'#browser-works',t('按最后一行报错排查','Check the final connection error')))+
        p(a('#test',t('在自测区保存对照记录','Save runs in the response check'))+' · '+t('每次选好“新对话”或“已有对话”。最近 6 条记录按首轮、追问和一次写全分行，每格显示该组最后保存的一次。“—”表示还缺记录。旧版中按追问保存的对照成绩仍留在原行，比较前请按新标签复测。','Choose New chat or Existing chat for each run. The last six runs show the latest score in each group, with a separate row for controls. A dash means a missing run. Control scores saved under Follow-up in earlier versions remain there. Retest using the new tab before comparing.'))+
        p(t('先记下客户端版本、工作区、模型和推理强度。在两个新对话里分别完成首轮和追问。再用相同题目测一次出现问题的旧对话。一次只改一个条件，首轮只和首轮比。','Record the app version, workspace, selected model and reasoning effort. Run both turns in two fresh chats. Repeat in the affected chat. Change one variable at a time and compare like turns.'))+
        p(t('做完自测，先回到原任务。比如原要求是“导出时保留编号前面的零”，在测试对话里只说“继续”，这条要求可能根本没传过去。','Return to the original task after the test. If you asked to keep leading zeros in exported IDs, a new test chat may never have received that requirement. ')+
          a(link('reconnect')+'#resume-last',t('命令行里，为什么 --last 选中了测试对话？','Why did --last reopen the test session?')))+
        table([t('复测现象','Observation'),t('下一步','Next check')],[
          [t('新对话两次正常，旧对话漏要求','Only the older chat misses constraints'),t('另起对话，只带入目标、已完成的改动和验收条件。对涉及文件的任务，核对实际文件差异。','Start fresh with the goal, completed changes and acceptance criteria. Inspect the actual file diff.')],
          [t('首轮正确，追问仍用旧数据','Follow-up keeps old values'),t('检查追问是否发在同一对话。用一条消息写全更新后的规则再测，区分更新遗漏与计算错误。','Verify the thread, then repeat all updated instructions in one message to separate missed updates from arithmetic errors.')],
          [t('换项目后才不按指令','Only one project fails'),t('核对工作目录、AGENTS.md 与更近的覆盖文件。用一条容易核验的规则测试。','Check the working directory, AGENTS.md and closer overrides with one verifiable rule.')],
          [t('回答中断，提示重连或模型已满','Incomplete reply, retries or capacity error'),t('先处理连接或容量提示。被截断的回答不能作为能力下降的证据。','Resolve connectivity or capacity first. An interrupted response is not evidence of a quality drop.')]
        ])+restated()+p(a('#resume-effort',t('CLI 恢复旧会话后沿用哪一档推理强度？','Which effort does the CLI use on resume?'))+' · '+a('#instructions',t('查看项目指令加载实测','Check instruction loading'))+' · '+a(link('reconnect')+'#retry-test',t('重连 5/5 会切换模型吗？','Can retries change the model?'))+' · '+a(link('capacity'),t('模型满载','At capacity'))))+
      effortChapter({t,h,p,table,copy,asset,external,a,link,esc,cite})+
      compactionChapter({t,h,p,table,copy,asset,external,a,link,esc,cite})+
      loadingCheck()+study('quality')+
      ruleChapter({t,h,p,copy,table,source,asset,a,external,cite,esc})+
      h('verify',t('说完成了，代码却没改？','Claims completion without changes?'),
        p(t('先核对工作区和分支，查看改动文件、测试命令、退出状态和失败项。没有运行结果就标为未验证。下面这段可以直接发回原对话。','Check the workspace, branch, changed files, test commands, exit status and failures. Treat missing evidence as unverified. Send this in the original chat.'))+
        copy(t('只读复核上一次任务，不改文件，不重新执行有副作用的操作。逐条列出我的要求、实际改动路径、现有验证结果和未完成项。没有证据的写“未验证”。','Review the last task read-only. Do not edit files or repeat side effects. For each requirement list changed paths, existing verification results and remaining work. Mark anything without evidence as unverified.'),t('核对任务完成情况','Verify completion'))+
        '<h3>'+t('为什么总要我说“继续”？怎样判断漏了步骤？','Why do I keep having to say “continue”?')+'</h3>'+
        p(t('把“准备做”“运行过”和“已验收”分开记录。用户报告 ','Separate a plan from an attempt and a verified result. In ')+
          external('https://github.com/openai/codex/issues/50771','#50771')+t(' 提到承诺继续后对话就结束了。另一份 ',' a user reported the turn ending after a promise to continue. In ')+
          external('https://github.com/openai/codex/issues/70741','#70741')+t(' 提到成批处理时漏掉记录。两种现象都值得核对，单凭报告无法判定模型能力下降。',' a user reported missing records in a batch. Neither report alone measures a model regression.'))+
        p(t('例如，要求核对 A、B、C 三份材料，却收到了 A、B、B。总数仍是 3，实际漏了 C。按唯一编号核对输入和结果，再抽查每份结果的证据。若中间重连，先确认已经落地的动作。','For example, a request for A, B and C might yield A, B and B. The count is still three, but C is missing. Match each input ID to its output and check the evidence. After a disconnect, first verify what ran.'))+
        p(a(link('reconnect')+'#receipt-test',t('看本机实测，重连 5/5 前工具可能已执行','Local test of tool execution before retry 5/5')))+
        copy(t('先核对原任务的输入清单和已有结果，列出漏项与重复项。只继续已经授权、尚未完成且不会造成重复提交的部分。逐项附上可核对的结果，无法确认的单列。','Match the original input list to existing results. Identify missing and duplicate items. Continue only unfinished, authorized steps that cannot repeat a submission. Include evidence for each result and flag anything still uncertain.'),t('继续未完成的步骤','Resume unfinished steps'))+
        note(t('这是短任务对照练习。无法据此测量整体智能、判断服务端路由或证明版本回退有效。不要为了一个低分更改全局配置。','This short exercise cannot measure overall intelligence, identify server routing or prove that a rollback helps. Avoid global changes based on a low score.'))+
        p(button(tool(check.id),t('核对模型和工作区设置','Check model and workspace settings'))))+
      report('客户端和版本：___。模型与推理强度：___。同一题目在新旧对话中的结果：___。稳定漏掉的要求：___。已去除私密信息的复现步骤：___。','Client/version: ___. Model and effort: ___. Results in fresh versus existing chats: ___. Repeatedly missed requirement: ___. Redacted reproduction steps: ___.');
    },
    reconnect(){
      const more=n=>p(button(tool('reconnect',n),t('查看完整提示词与复测','Open the full prompt and retest')));
      return '<div id="reconnectRoute" data-help="'+esc(tool())+'"></div>'+situations(t('按现象查找对应步骤','Which symptom matches your case?'),[
        ['#waiting-for-network',t('发送后卡在 waiting for network','Waiting for network after I send'),t('检查发送失败','Check the send error')],
        ['#browser-works',t('网页能用，桌面端却重连','Browser works, desktop keeps reconnecting'),t('按报错对照','Match the error')],
        [link('computer'),t('还没发出，提示“正在重新连接到这台电脑”','Send is disabled before the first message'),t('检查本机连接','Check the local connection')],
        ['#network',t('第一条慢，重试后能收到回复','The first reply arrives after a delay'),t('对照网络设置','Compare network settings')],
        ['#case-3',t('重试到 5/5 仍没有回复','No reply after 5/5'),t('看最后一行报错','Read the last error')],
        [tool('stream',1),t('已经开始回答，随后连接中断','A reply starts but cuts off'),t('检查未完成的操作','Review unfinished work')],
        ['#retry-test',t('重连后怀疑模型变了','Worried the model changed after a retry'),t('看两版 CLI 断流实测','See the retry experiment')],
        [link('auth'),t('出现 401 Unauthorized','The final error is 401 Unauthorized'),t('核对登录','Check sign-in')],
        ['#server-busy',t('服务器繁忙，正在重新连接 1/5','Server is busy, reconnecting 1/5'),t('看重试结果','Read the outcome')],
        [link('capacity'),t('最后提示 Selected model is at capacity','The last error says “at capacity”'),t('检查模型与用量','Check model access')]
      ])+
      waitingForNetwork()+sendTest()+browserComparison()+
      busyChapter({t,h,p,table,copy,asset,external,a,link,esc,cite})+
      receiptChapter({t,h,p,table,copy,asset,external,a,link,esc,cite})+
      resumeChapter({t,h,p,table,copy,source,asset,external,a,link,esc,cite})+
      routeChapter({t,h,p,copy,table,source,asset,a,external,cite,esc})+
      providerChapter({t,h,p,table,copy,asset,external,a,esc,cite})+
      h('compare',t('新对话首条消息重连五次，怎么定位？','Why does the first message retry five times?'),
        p(t('保存草稿，先看服务状态。保持账号、模型、工作目录和网络不变，新建对话 A，发“只回复 OK”。收到完整回复后再发一次。在新对话 B 重复同样操作，分别记录首条和第二条是否重连。若首条一直失败，不必继续发送，直接看最后一行。','Save the draft and check service status. Keep the account, model, working directory and network fixed. In new chat A, send “Reply only OK” and repeat after a complete reply. Do the same in new chat B. Record retries on each turn. If the first message never completes, stop and check the final error.'))+
        table([t('观察结果','Observation'),t('优先检查','Next check')],[
          [t('A、B 都只有首条慢，之后能回','Only the first turn in A and B stalls'),t('记录重试后是否恢复，有没有 WebSocket 超时或回退到 HTTP 的提示。不能只凭 5/5 判断代理失效。','Check for WebSocket timeouts or an HTTP fallback before success. The retry counter alone cannot identify a proxy failure.')],
          [t('每条都失败，或最后有明确错误','Every turn fails or ends in an explicit error'),t('401 先核对登录，at capacity 先核对模型可用性。若明确显示用量重置时间，按该时间再试。','Check sign-in for 401 and model availability for at capacity. Follow a displayed usage reset time if present.')],
          [t('有部分输出，随后断开','A partial reply, then a disconnect'),t('先检查文件和任务进度，再要求从未完成的步骤继续，避免重复写入。','Inspect the files and task progress before resuming unfinished steps. Avoid repeating a write.')],
          [t('只在某个网络失败','Only one network fails'),t('请管理员核对 HTTPS 和 WebSocket 升级请求，检查安全网关是否提前关闭长连接。不要关闭防火墙。','Ask the administrator to check HTTPS, WebSocket upgrades and gateway timeouts. Keep firewall protections on.')],
          [t('出现 10053、10054 或 connection reset','10053, 10054 or connection reset'),t('记录发生时间和最后一行错误，换用获准的网络复测。单凭错误码无法确认是哪一端断开。','Record the time and final error. Compare another permitted network. The code alone cannot identify which side closed the connection.')],
          [t('能稳定回复，但漏步骤或答非所问','Replies finish but miss requirements'),t('保留模型和推理档位，用同题对照新旧会话。','Keep model and effort fixed and compare the same task across chats.')]
        ])+p(a(link('quality'),t('能正常回复？做一次 Codex 降智自测','Replies complete? Check Codex quality')))+
        copy(t('时间和时区：___。客户端与版本：___。发送前／首条／每条／中途：___。最后一行错误（去掉账号、路径和令牌）：___。新对话及网络对照：___。','Time and timezone: ___. Client/version: ___. Before sending / first / every / mid-reply: ___. Final error without identifiers, paths or secrets: ___. Fresh chat and network comparison: ___.'),t('复制复测记录模板','Retest notes')))+
      retryCheck()+study('reconnect')+
      h('network',t('只有第一条慢，先查什么？','If only the first message is slow'),
        p(t('网页能打开，为什么 Codex 还在重连？部分 Codex 请求还要用安全 WebSocket。若只有一条网络出现问题，请管理员核对到 chatgpt.com 的 TCP 443、Upgrade: websocket 握手和长连接超时。','Why can a web page load while Codex reconnects? Some Codex requests also need a secure WebSocket. If only one network is affected, ask its administrator to check TCP 443 to chatgpt.com, the Upgrade: websocket handshake and timeouts on long connections.')+' '+source('net',t('OpenAI 网络要求','OpenAI network requirements')))+
        p(source('reconnect',t('用户报告 #24045','User report #24045'))+t(' 描述了新开或恢复对话时首条重试到 5/5，随后通过 HTTP 回退完成的现象。只有日志明确出现回退信息，才把它记为回退。不要从重试次数推断协议。',' describes a new or resumed conversation that completed after retries and an HTTP fallback. Record a fallback only if there is a supporting message or log entry. The counter alone does not identify the protocol.'))+
        p(status()+' · '+a(tool('stream',1),t('回复到一半才中断','Reply interrupted mid-stream')))+
        p(t('在 Windows 设置中打开「网络和 Internet → 代理」，按当前实际设置选择。','Open Windows Settings → Network & Internet → Proxy. Choose the path that matches the current setup.'))+
        choices([['#case-1',t('确认正在使用系统代理','I use a Windows system proxy'),t('核对配置','Check the settings')],
          ['#case-2',t('没有使用，或暂时不能确认','No system proxy, or I’m not sure'),t('先做网络对照','Compare networks first')]])+
        note(t('只有确实使用系统代理、当前版本支持相关开关时才调整配置。先备份，若提示未知配置项或毫无改善，就恢复原文件。','Only change proxy settings if you use a system proxy and your version supports these flags. Back up the file and restore it if a flag is unknown or the change does not help.')))+
      proxyCheck()+
      plan('reconnect',0,null,more(0))+
      plan('reconnect',1,null,p(a(tool('stream',1),t('回答到一半突然中断','Interrupted reply guide')))+more(1),{
        2:t('从原安装渠道更新应用，保存任务后完全退出再开。重试五次仍没回复，继续看下一节。','Update from the original installation channel, save your work, quit the app and reopen it. If five retries still produce no reply, continue to the next section.')
      })+
      plan('reconnect',2,null,p(a('#browser-works',t('1006、403 和工作区路由超时','1006, 403 and workspace routing timeouts'))+' · '+a('#proxy-route',t('10061 与 .env 只读检查','10061 and read-only .env check')))+p(a(link('auth'),'401 Unauthorized')+' · '+a(link('capacity'),'Selected model is at capacity')+' · '+a(tool('usage'),'Usage limit reached'))+
        p(t('只有 API 请求返回 429 时，才按 API 错误正文区分限速和额度。','For an API request that returns 429, use the error body to tell a rate limit from a quota issue.'))+
        p(a(link('rate'),t('查看 API 429 排查','Check API error 429'))+' · '+a(tool('capacity'),t('打开模型满载工具','Open the capacity tool')))+more(2),{
          0:t('展开报错。看到 at capacity 就看本节末尾的模型满载指南。如果有明确的用量重置时间，等到那个时间再试。','Expand the last error. For “at capacity”, open the model guide at the end of this section. If the error lists a usage reset time, wait until then.')
        });
    },
    computer(){
      return raw('local-reconnect')+situations(t('先确认消息能否发出','Can you send the message?'),[
        ['#case-1',t('能打字，但发送键一直是灰色的','I can type, but Send stays disabled'),t('对照本机任务','Test a local task')],
        [link('reconnect')+'#waiting-for-network',t('发送后出现 error sending request','I get “error sending request” after sending'),t('核对任务与网络','Check progress and network')],
        [link('reconnect'),t('已发出，随后从 1/5 数到 5/5','It sends, then retries from 1/5 to 5/5'),t('排查重试','Check retries')],
        ['#creation-pending',t('任务还在确认是否创建成功','Task creation is not yet confirmed'),t('核对原任务','Check the original task')],
        ['#work-model',t('提示 requires a Work model','It says “requires a Work model”'),t('对照运行位置','Compare run locations')],
        ['#installation',t('提示 installation is not registered','It says “installation is not registered”'),t('核对设备与工作区','Check device and workspace')],
        ['#study-mode',t('选择学习后提示 requires Codex harness routing','Study returns “requires Codex harness routing”'),t('核对聊天模式','Check the chat mode')],
        ['#startup-test',t('必需 MCP 服务启动失败','Required MCP service failed to start'),t('区分启动和重连','Compare startup and retries')],
        [link('workCli'),t('运行工具时才提示 CODEX_CLI_PATH','A tool reports CODEX_CLI_PATH'),t('检查程序路径','Check the launch path')]
      ])+
      plan('local-reconnect',0,t('同一账号做三次对照','Compare three cases with one account'),open('local-reconnect'))+
      h('compare',t('普通聊天正常，为什么发送键还是灰的？','Why can regular chat work when Send is disabled?'),
        p(t('普通聊天能收到回复，不能证明本机任务已经连上项目目录。查看运行位置，分开记录普通聊天、Work 和 Codex，不要用网页能否回答来判断本机文件是否可用。','A reply in regular chat does not establish a working local project connection. Check the selected run location and distinguish regular chat, Work and Codex. A web reply alone cannot verify local file access.')+' '+source('local',t('OpenAI 运行位置说明','OpenAI environment guide')))+
        table(t(['观察到的现象','下一步'],['What you see','Next check']),t([
          ['普通聊天也发不出','先看服务状态。网络或登录也可能影响多个模式。'],
          ['普通聊天正常，只有工作模式发不出','检查当前选中的运行位置。分别记录 Work 和 Codex 的表现。'],
          ['旧任务能继续，新任务连不上','保留旧任务。用同一个本地文件夹再试新任务，记下失败时间。'],
          ['新任务能发送，但不能读取文件','核对项目文件夹和授权范围，连接恢复与文件权限分开验证。']
        ],[
          ['Regular chat fails too','Check service status, network access and sign-in across modes.'],
          ['Chat works, but Work cannot send','Check where the task runs. Record Work and Codex results separately.'],
          ['An old task works, a new task stalls','Keep the old task. Try a new one in the same local folder and record the time.'],
          ['Send works, but files are unavailable','Check the selected project and permissions separately.']
        ]))+p(status()+' · '+a(tool('read-only'),t('文件只读或不能修改','File access checks'))))+
      creationChecks()+targetChecks()+startupChapter({t,h,p,table,copy,asset,external,esc,cite})+
      h('evidence',t('相同提示，不同环境','Reports from other Windows users'),
        p(t('以下是两位 Windows 用户的公开反馈。用它们对照现象，不能单凭版本号判断原因。','Two Windows users reported these symptoms. Their version numbers alone do not establish the cause.'))+
        table(t(['反馈日期与版本','用户观察到的现象'],['Date and app version','What the user observed']),t([
          ['2026-12-09 · 26.1201.5006.0','Windows 10 上普通聊天和本地 Codex 正常，Work 连接本机时卡住（#66690）。'],
          ['2026-12-04 · 26.1123.13983.0','Windows 10 上 Work 里能输入文字，选择项目后发送键仍不可用（#65661）。']
        ],[
          ['Dec 9, 2026 · 26.1201.5006.0','On Windows 10, regular chat and local Codex worked while Work stalled on the local connection (#66690).'],
          ['Dec 4, 2026 · 26.1123.13983.0','On Windows 10, the user could type in Work. Selecting a project left Send disabled (#65661).']
        ]))+
        p(source('workLocal',t('原始反馈 #66690','Original report #66690'))+' · '+source('workSend',t('原始反馈 #65661','Original report #65661')))+cite()+
        note(t('不要清空应用数据或删除项目。切到网页临时工作之前，先确认是否需要读取本机文件。','Keep app data and project files intact. Before moving work to the web, check whether it needs files on this computer.')))+
      report('Windows 版本【 】，桌面应用版本【 】。在【当地时间和时区】新建【Work / Codex】本机任务时，发送键不可用，显示 Reconnecting to this computer。普通聊天【 】，原有本机任务【 】，新建本机任务【 】。请协助检查本机连接。','On Windows [version], app [version], I see “Reconnecting to this computer” when starting a local [Work / Codex] task at [time and time zone]. Send is disabled. Regular chat [result]. Existing local task [result]. New local task [result]. Could you check the local connection?');
    },
    capacity(){
      return raw('capacity')+situations(t('换模型后发生了什么？','What happens after you switch?'),[
        ['#after-retry',t('先出现 Server is busy，最后提示模型满载','Retries ended at capacity'),t('核对原任务','Check the original task')],
        ['#case-1',t('另一个模型能正常回复','Another model replies'),t('接着做原任务','Resume the task')],
        ['#case-2',t('换了模型或新对话仍然失败','Other models or new chats also fail'),t('对照账号与服务','Check scope and status')],
        ['#usage',t('有 Usage limit reached 或重置时间','I see a usage limit or a reset time'),t('核对剩余用量','Check usage')]
      ])+
      h('after-retry',t('先重连，最后提示模型满载，要重发任务吗？','Retries ended at capacity. Should I resend the task?'),
        '<p class="studyFinding">'+t(
          '先等重试结束，再检查原任务。Server is busy, reconnecting 只表示还在尝试。最后出现 Selected model is at capacity 时，也要核对已经执行的操作。',
          'Wait for retries to finish and check the original task. “Server is busy, reconnecting” means a retry is underway. Even if the final message is “Selected model is at capacity”, check what already ran.')+'</p>'+
        p(t('两版 Windows CLI 的本机模拟里，同一个满载提示既可能直接出现，也可能在 1/5 或 5/5 后出现。只看最后的提示，无法还原尝试次数。真实服务的执行结果要另查。',
          'In local tests on two Windows CLI builds, the same capacity message appeared immediately, after 1/5 or after 5/5. The last message alone cannot tell you how many retries occurred. Check the actual result separately.'))+
        choices([
          [link('reconnect')+'#server-busy',t('还在从 1/5 重试到 5/5','Retries are still in progress'),t('对照三种结果','Compare outcomes')],
          [link('reconnect')+'#receipt-test',t('文件已改，或者已有提交回执','A file changed or a submission has a receipt'),t('核对已做的操作','Verify prior actions')],
          [link('quality')+'#missing-reply',t('恢复后只回答了一部分','Part of the reply is missing'),t('区分中断和漏项','Check the reply')]
        ])+cite())+
      plan('capacity',0,t('换模型后安全续做','Resume without repeating changes'),open('capacity'))+
      plan('capacity',1,t('每个模型都报错','If every model fails'),
        p(status()+' · '+a(tool('capacity',1),t('打开多模型排查','Open checks for all models')))+
        p(t('2026 年 6 月 16 日，OpenAI 记录过一次相同报错，涉及桌面端、网页、CLI、API 和 VS Code 扩展。该事件已恢复。判断这次是否有服务故障，请看当前状态和报错时间是否吻合。','OpenAI recorded this error on June 16, 2026 across desktop, web, CLI, API and the VS Code extension. That incident was resolved. Compare the time of your error with the current status page.'))+
        p(t('另有用户在 2026 年 12 月 6 日反馈，Codex 桌面版 26.1205.12249 切换多个模型仍失败，但普通聊天能用（#66017）。#67459 也提到了反复重试。反馈时请分别写明失败的模式和模型。','On December 6, 2026 a user of Codex desktop 26.1205.12249 reported that regular chat worked but switching models in Codex did not help (#66017). Report #67459 also mentions retries. Record the mode and model for each failure.')))+
      h('usage',t('模型繁忙和额度用完怎么分？','Model availability or usage limit?'),
        table(t(['看到的提示','如何处理'],['Message','What to check']),t([
          ['Selected model is at capacity','单靠这句不能判断额度用完。先测试其他可用模型。'],
          ['Usage limit reached','查看「设置 → 用量」和提示里的重置时间，确认受限的是哪个功能。'],
          ['App usage limit','核对报错应用的单独用量。'],
          ['API 429','看 API 响应里的 code 和 message，再决定是否重试。']
        ],[
          ['Selected model is at capacity','This alone does not establish a usage limit. Test another available model.'],
          ['Usage limit reached','Open Settings → Usage and check the affected feature and reset time.'],
          ['App usage limit','Check the allowance for the named app.'],
          ['API 429','Read code and message in the API response before retrying.']
        ]))+p(a(tool('usage'),t('用量上限','Usage limits'))+' · '+a(tool('app-limit'),t('应用限额','App limits'))+' · '+a(link('rate'),'API 429'))+
        note(t('先等当前重试结束。购买订阅或重复付款都不能保证解除模型繁忙。','Wait for the current retry to finish. A subscription purchase cannot guarantee that a busy model becomes available.')))+
      report('我在【日期、时间和时区】使用【客户端和版本】时看到 Selected model is at capacity. Please try a different model. 原模型【 】，换用【 】后【 】，新对话【 】，用量提示【 】，网页对照【 】。请协助核查。','At [time and time zone] in [client and version], I saw “Selected model is at capacity. Please try a different model.” Original model [name]. Alternate model [name and result]. Fresh chat [result]. Usage notice [details]. Web comparison [result]. Could you investigate?');
    },
    workCli(){
      return raw('work-cli')+h('first',t('先分清两个入口','Identify the failing launcher'),
        p(t('如果终端能运行、Work 一调用工具就失败，先比较系统入口和旧快捷方式。旧启动器里保存的路径可能已经变化。公开反馈 #70249 也记录了内置程序存在但托管执行仍报错的情况。','If a terminal works but a Work tool fails, compare the standard app launch with your usual shortcut. A custom launcher may still refer to an old path. Report #70249 describes this error even with a bundled CLI present.'))+
        note(t('不要复制其他电脑的安装目录或改全局环境变量。','Avoid copying an installation path from another PC or changing global environment variables.')))+
      plan('work-cli',0,t('先验证一个只读工具','Test a read-only tool'),open('work-cli'))+
      h('verify',t('回到原来的 Work 任务','Retest the original Work task'),
        copy(t('请只列出工作目录第一层的文件名，不读取内容，不修改文件。','List only the top-level file names in the working folder. Do not read file contents or make changes.'),t('只读复测','Read-only test'))+
        p(t('如果只有本机对话成功，把应用版本、出错的工具名和两个入口的结果交给支持。','If only the local chat works, send support the app version, affected tool and the result for each launch path.'))+p(contact()));
    },
    agents(){
      return h('first',t('规则从哪个目录读入？','Where does the rule come from?'),
        p(t('先从项目根目录沿路径查到当前工作目录。每层优先选 AGENTS.override.md，其次是 AGENTS.md，再看配置的备用文件名。子目录里更具体的规则可能覆盖上层规则。','Follow the path from the project root to your working directory. At each level, check AGENTS.override.md first, then AGENTS.md and any configured fallback names. A rule closer to the working directory can take precedence.'))+
        p(t('项目说明的合计读取上限由 project_doc_max_bytes 控制，默认 32 KiB。若多份文件都很长，检查靠后的规则是否还在。','The project_doc_max_bytes setting caps the combined project instructions at 32 KiB by default. With several long files, check that the final rules still appear.'))+
        p(a(link('quality')+'#instruction-size',t('对照 12,026 和 36,026 字节的根文件，查看子目录读取实测','Compare child instructions with 12,026- and 36,026-byte root files'))))+
      plan('agents',0,t('核对末尾规则','Check the last rule'),
        note(t('命令输出可能包含私人路径和项目说明。只在本机搜索关键句，不要公开整份输出。','Command output can contain private paths and project details. Search it locally for the rule and keep the full output private.'))+open('agents'))+
      h('interpret',t('读到了，却没有照做？','What if the rule is present?'),
        p(t('如果输出里确实有这条规则，下一步检查同层覆盖文件、子目录和当前任务有没有冲突要求。用一条可观察的规则做新会话测试，例如要求按项目约定列出测试命令，但不实际运行。','If the rule is present, compare it with overrides, subdirectory rules and the current task. Start a fresh session and test an observable result, such as naming the project’s test command without running it.')))+example('agents');
    },
    sandbox(){
      return raw('sandbox')+situations(t('错误发生在哪一步？','When does setup fail?'),[
        ['#case-1',t('应用装不上或更新报错','The app fails to install or update'),t('检查安装','Check installation')],
        ['#case-2',t('能聊天，但运行命令失败','Chat works but commands fail'),t('验证命令执行','Test a command')],
        [tool('read-only'),t('只有特定目录不能写入','Only one folder is read-only'),t('检查写入权限','Check permissions')]
      ])+note(esc(items.get('sandbox').warning))+
      plan('sandbox',0,null,open('sandbox'))+plan('sandbox',1,null,open('sandbox',1))+example('sandbox');
    },
    slow(){
      return h('first',t('记录三次空闲占用','Record three idle readings'),
        p(t('暂停新的测试操作。每次切换后给界面相同的稳定时间，记录进程名和 CPU 大致范围。如果后台正在构建、索引或渲染，等它完成再比较。','Use the same settling time after each switch. Note the process name and its CPU range. If a build, indexing job or render is running, wait for it to finish before comparing.'))+
        copy(t('应用版本【 】   项目【代号】\n空白对话  进程【 】 CPU【 】\n原长对话  进程【 】 CPU【 】\n回到空白  进程【 】 CPU【 】\n是否还在执行命令【 】','App version [ ]   Project [alias]\nNew chat    Process [ ] CPU [ ]\nOld thread  Process [ ] CPU [ ]\nNew again   Process [ ] CPU [ ]\nAny commands still active? [ ]'),t('对照记录','Comparison notes')))+
      plan('slow',0,t('定位占用高的进程','Identify the busy process'),open('slow'))+
      h('interpret',t('只在原任务里变慢怎么办？','What if only the old thread is slow?'),
        p(t('把任务目标、已完成事项、改动文件和下一步列成简短交接，再用新对话继续。保留旧对话。若切回空白对话仍然卡，先查持续占用最高的进程。','Carry the goal, completed work, changed files and next step into a new chat. Keep the old thread. If the new chat still lags, investigate the process that remains busy.'))+
        note(esc(items.get('slow').warning)))+example('slow');
    },
    mcp(){
      return raw('mcp')+situations(t('配置里写的是什么？','What does the configuration contain?'),[
        ['#case-1',t('command 和 args，本地启动','command and args for a local process'),t('核对程序位置','Check the binary')],
        ['#case-2',t('url，远程 HTTP 服务','url for an HTTP server'),t('核对授权','Check access')],
        [link('transport'),'Invalid transport in mcp_servers.codex_app',t('查看特定报错','Check this error')]
      ])+plan('mcp',0,null,open('mcp'))+plan('mcp',1,null,open('mcp',1))+
      h('verify',t('有配置，但看不到工具？','Configured but still missing?'),
        p(t('列表里有服务名只能说明保存了配置。重新打开对应客户端，先确认它发现了工具，再做一次已获授权的只读查询。若查询失败，记录工具名和脱敏错误，保留现有配置。','A server in the configuration list may still fail to connect. Reopen the client, check whether the tool appears and try an authorized read-only query. Keep the current configuration and record any redacted error.'))+
        note(esc(items.get('mcp').warning)));
    },
    model(){
      return situations(t('哪个入口少了模型？','Where is the model missing?'),[
        ['#case-1',t('桌面应用或网页没有这个选项','Missing on desktop or web'),t('核对工作区','Check workspace')],
        ['#case-2',t('独立命令行里找不到','Missing from the standalone CLI'),t('核对运行版本','Identify the CLI')],
        [link('capacity'),t('能选，但一发送就提示满载','Selectable, but at capacity'),t('检查可用性','Check availability')]
      ])+plan('missing-model',0,null,open('missing-model'))+plan('missing-model',1,null,open('missing-model',1))+
      h('scope',t('如何确认已经恢复？','Confirm access in the right client'),
        p(t('按顺序记下原入口、版本、登录方式、工作区、能否选择以及能否完成请求。每次只改一项，避免把网页版的成功当成桌面端恢复。','Record the original client, version, sign-in method, workspace, model visibility and request result. Change one thing at a time and verify the result where the problem started.'))+
        note(esc(items.get('missing-model').warning)))+example('missing-model');
    },
    auth(){
      return situations(t('你是怎么登录的？','How did you sign in?'),[
        ['#case-1',t('桌面端或 VS Code 使用 ChatGPT 登录','ChatGPT sign-in on desktop or in VS Code'),t('检查当前会话','Check the session')],
        ['#terminal',t('在终端中使用 Codex','Codex in a terminal'),t('查看登录状态','Check CLI sign-in')],
        [link('key'),'Incorrect API key provided',t('核对 API 密钥','Check API credentials')]
      ])+plan('codex-401',0,t('在原客户端重新授权','Sign in again in the affected client'),open('codex-401'))+
      h('terminal',t('命令行单独检查','Check the terminal separately'),
        copy('codex login status',t('查看当前 CLI 的登录方式','Check the current CLI sign-in'))+
        p(t('在刚才报错的终端运行。如果使用的是 API 密钥，就核对该项目的凭据。如果是 ChatGPT 登录并且会话已失效，在这个终端重新授权。','Run this in the terminal that failed. For API key sign-in, check the project credentials. For an expired ChatGPT session, sign in again in that terminal.'))+
        note(esc(items.get('codex-401').warning))+p(a(tool('cli-auth'),t('终端登录后仍提示未登录','CLI still signed out'))));
    },
    extension(){
      return raw('extension-crash')+h('first',t('先确定闪退的位置','Identify what closed'),
        p(t('如果关闭的是独立桌面应用，先看 Windows 应用启动排查。VS Code 仍在，只有 Codex 面板关闭或一直加载时，记录窗口左下角是否显示 WSL。','If the standalone app closed, start with the Windows app guide. If VS Code stays open but its Codex panel closes or keeps loading, check the lower-left corner for a WSL indicator.'))+
        p(a(link('desktop'),t('Windows 应用打不开','Windows app won’t open'))))+
      plan('extension-crash',0,t('在本地窗口做一次对照','Compare with a local window'),open('extension-crash'))+
      h('log',t('保留哪些错误信息？','What to record'),
        p(t('在「查看 → 输出」里找 Codex。保留退出前的一条错误，同时记录扩展版本、Windows 版本和窗口类型。若本地窗口正常、原 WSL 项目仍失败，仅能确认本地窗口恢复。','Choose Codex under View → Output. Record the last error before exit, extension version, Windows version and window type. If only the local window works, retest the original WSL project separately.'))+
        note(t('如果切换设置没有改善，恢复原值。敏感路径和私有仓库名要从截图中移除。','Restore the previous setting if the test did not help. Remove private paths and repository names from screenshots.')));
    },
    blank(){
      return situations(t('在哪儿打不开？','Where does it fail?'),[
        ['#case-1',t('网页版白屏或持续转圈','Blank page or spinner on the web'),t('检查浏览器','Check the browser')],
        [link('desktop'),t('网页能用，只有应用打不开','The web works, but the app won’t open'),t('检查桌面应用','Check the app')],
        [link('login'),t('每次都回到登录页','Redirected to sign-in every time'),t('排查登录循环','Check sign-in')]
      ])+plan('blank',0,t('先用隐私窗口做对照','Test a private window first'),open('blank'))+
      h('compare',t('一条对话还是所有页面？','One conversation or the whole site?'),
        p(t('如果新对话能用，只有一条旧对话一直加载，先保留原对话，记录最后能看到的消息。若多个浏览器和设备同时出错，查看服务状态，避免反复清除数据。','If only one old conversation stalls, keep it and note the last message you can read. If several browsers and devices fail at once, check service status before clearing any data.'))+
        p(status()+' · '+a(tool('context'),t('长对话的上下文限制','Long conversation limits'))));
    },
    desktop(){
      return situations(t('点开图标之后呢？','What happens after you click?'),[
        ['#case-1',t('任务栏有图标，屏幕没有窗口','There’s a taskbar icon but no window'),t('找回窗口','Locate the window')],
        ['#crash',t('窗口刚出现就消失','The app opens and closes immediately'),t('检查崩溃记录','Check crash history')],
        [link('computer'),t('能看到窗口，但本机任务连不上','The window opens but a local task won’t connect'),t('检查本机任务','Check local tasks')]
      ])+
      plan('startup',0,t('从窗口和启动入口查起','Check the window and launch path'),
        note(t('还有任务在运行时先别退出。应用有“修复”选项时先用它，保留现有数据。','Let running tasks finish. Use Repair when available to keep your existing app data.'))+open('startup'))+
      h('crash',t('查看 Windows 可靠性记录','Check Windows reliability history'),
        copy('perfmon /rel',t('按 Win + R，输入此命令','Enter in the Win + R dialog'))+
        p(t('选择闪退当天的应用故障记录，核对应用名、版本、故障模块和发生时间。旧日期的记录不能证明这次仍是同一个原因。','Look for an application failure at the time of this crash. Compare the app, version and faulting module. An older entry may describe a different failure.')))+example('startup');
    },
    login(){
      return h('first',t('先看登录页的具体提示','Check the sign-in message'),
        table(t(['表现','先查什么'],['Symptom','First check']),t([
          ['Wrong authentication method','用最初注册的入口或已为账号启用的方式。'],
          ['验证完成后又回到登录页','比较隐私窗口和日常窗口的 Cookie 设置。'],
          ['出现临时限制或可疑登录提示','先停止尝试，按页面指引等待或验证。'],
          ['账号被停用','核对官方通知和申诉入口。']
        ],[
          ['Wrong authentication method','Use the original or another enabled sign-in method.'],
          ['Verification returns to sign-in','Compare cookie settings with a private window.'],
          ['Temporary restriction or suspicious activity','Pause attempts and follow the on-screen instructions.'],
          ['Deactivated account','Check for an official notice and an appeal option.']
        ])))+
      plan('login',0,t('回到原来的账号','Return to your original account'),open('login'))+
      h('after',t('登录后订阅或对话不见了','If a subscription or chats are missing'),
        p(t('先看头像下的邮箱和个人或团队工作区。曾使用 Apple 隐藏邮箱时，原账号可能显示中转地址。没找到原账号之前，先不要重复购买。','Check the email and workspace shown in your profile. Apple Hide My Email can show a relay address. Find the original account before making another purchase.'))+
        p(a(link('history'),t('找回历史记录','Find chats'))+' · '+a(link('paid'),t('订阅未显示','Missing subscription'))+' · '+a(tool('account-appeal'),t('账号申诉','Account appeal'))));
    },
    download(){
      return situations(t('文件在哪一步出了问题？','Which step failed?'),[
        ['#case-1','Download failed / File not found',t('生成新链接','Get a fresh link')],
        ['#case-1','Failed to get upload status',t('核实生成结果','Verify the output')],
        [link('upload'),t('选择本机附件后就失败','Attaching my own file fails'),t('检查上传','Check uploads')]
      ])+plan('download',0,t('重新生成并保存到本机','Regenerate and save the file'),open('download'))+
      h('verify',t('文件下载了，怎么判断内容完整？','Did the whole file arrive?'),
        p(t('Word 或 PDF 检查末页和插图。Excel 检查工作表名称、表头和最后一行。若原材料已经过期，请重新提供必要文件，避免让模型猜测缺失内容。','For a document or PDF, check the last page and any figures. For a spreadsheet, check sheet names, headers and the last row. If the original material expired, provide the necessary source files again.'))+
        note(t('浏览器发出安全警告时先停。请求帮助时删除私人文件名和完整下载地址。','Stop if the browser displays a security warning. Omit private filenames and full download links when asking for help.')));
    },
    upload(){
      return h('first',t('先看文件类型和限制','Check the file type and limit'),
        table(t(['文件','大小或内容限制'],['File','Size or content limit']),t([
          ['图片','每张 20 MB'],['CSV 或电子表格','约 50 MB，取决于每行数据量'],['文档和演示文稿','每份 512 MB，文本和文档另有 200 万 token 限制']
        ],[
          ['Image','20 MB per image'],['CSV or spreadsheet','About 50 MB, depending on row size'],['Documents and presentations','512 MB per file. Text and documents also have a 2 million token cap.']
        ]))+p(t('大小合规仍可能遇到次数或存储限制。失败的尝试也可能计入次数。','Files within these limits can still hit a frequency or storage cap. Failed attempts can count.'))+
        p(a('#case-1',t('只有某个文件失败','One file fails'))+' · '+a('#case-2',t('所有文件都失败','Every file fails'))))+
      plan('upload',0,null,open('upload'))+plan('upload',1,null,open('upload',1));
    },
    history(){
      return h('first',t('先确认少了哪些记录','Identify what is missing'),
        p(t('只有一条对话找不到时，先搜独特短语。全部记录在换设备后消失时，先核对登录方式和工作区。能读历史却建不了 Codex 新任务时，检查新任务的错误原文。','For one missing chat, search for a distinctive phrase. If everything vanished after changing devices, compare accounts and workspaces. If Codex can read history but cannot start a task, inspect the new task error.'))+
        p(a(link('transport'),t('能读历史但建不了任务','Can read history but not start a task'))))+
      plan('history',0,t('检查账号、搜索和归档','Check account, search and archives'),open('history'))+
      h('load',t('标题还在，点开却提示 Unable to load conversation','Unable to load conversation even though the title is visible'),
        p(t('先保存没发出的文字，刷新页面，再打开同一工作区的另一条聊天。若只有一条加载失败，在无痕窗口登录同一账号、选回同一工作区，用搜索重新打开这条聊天。保留原记录。','Save any unsent text. Refresh and open a different chat in the same workspace. If only one chat fails, sign in to the same account in a private window, select the same workspace and search for that chat. Keep the original conversation.'))+
        p(t('多条聊天都无法载入时，检查服务状态。只有这一条持续失败时，记下时间、设备和报错，通过官方支持反馈。','If several chats fail, check service status. If only one stays unavailable, record the time, device and error for official support.'))+
        p(status()+' · '+a(tool('something-wrong'),t('排查通用加载错误','Troubleshoot loading errors'))))+
      h('limits',t('哪些对话能找回？','What can you recover?'),
        note(t('归档的对话可以取消归档。已删除的聊天无法恢复，临时聊天也不会进入普通历史。','You can unarchive an archived conversation. Deleted chats cannot be restored, and temporary chats do not appear in regular history.'))+
        p(t('若同一工作区中大量对话突然消失，记下大致时间、时区和受影响的设备。查看服务状态后，仍有问题再向支持提供这些信息。','If many chats vanish from the same workspace, note the approximate time, time zone and affected devices. Check service status and share those details with support if it persists.'))+p(status()+' · '+contact()));
    },
    rate(){
      return situations(t('先看错误正文','Read the error body'),[
        ['#limit','rate_limit_exceeded / slow_down',t('放慢请求','Slow down requests')],
        ['#quota','insufficient_quota / credit_balance_exhausted',t('检查额度','Review quota')],
        [link('capacity'),'Selected model is at capacity',t('查看模型满载','Check model availability')]
      ])+
      h('limit',t('请求过快或 token 超限','Request or token rate limit'),steps('api-rate',0)+open('api-rate'))+
      h('quota',t('余额不足或达到支出上限','Credit or spending limit'),steps('api-quota',0,{
        0:t('查看请求失败的详细信息。insufficient_quota 和 credit_balance_exhausted 需要核对额度。若是 rate_limit_exceeded，请回到上一节。','Inspect the failed request. Check credits for insufficient_quota or credit_balance_exhausted. For rate_limit_exceeded, return to the rate limit section.')
      })+open('api-quota'))+
      h('billing',t('有 ChatGPT 会员也会报错吗？','What if I have a ChatGPT plan?'),
        p(t('会。API 请求要核对实际组织和项目的可用余额、限额及适用权益。只看 ChatGPT 的订阅状态无法确定 API 请求是否能执行。','Yes. Check the balance, applicable credits and limits of the actual API organization and project. ChatGPT subscription status alone cannot confirm that the API request can run.')));
    },
    key(){
      return situations(t('错误里还写了什么？','What else does the error say?'),[
        ['#case-1','invalid_api_key / Incorrect API key provided',t('检查密钥来源','Check credentials')],
        ['#access','IP not authorized',t('核对网络权限','Check network access')],
        [link('auth'),t('在 Codex 中使用 ChatGPT 登录','Signed in to Codex with ChatGPT'),t('检查登录','Check sign-in')]
      ])+plan('api-key',0,t('在原来的工具里检查','Check the original client'),open('api-key'))+
      h('access',t('同一项目里只有一个服务失败','When only one service fails'),
        p(t('核对出错服务加载凭据的方式。新开的终端、已运行的服务和部署环境可能读到不同配置。如果提示 IP not authorized，让管理员检查项目允许的出口网络。','Compare where the failing process gets its credentials. A fresh terminal, a running service and a deployed app can use different settings. For IP not authorized, ask the administrator to check the project’s allowed egress network.'))+
        note(t('完整密钥一旦暴露，按组织流程撤销并轮换。不要将密钥写入浏览器脚本、公开仓库或支持工单。','If a key was exposed, revoke and replace it using your organization’s process. Keep keys out of browser scripts, public repositories and support tickets.')));
    }
  };
}
module.exports={troubleshooting};
