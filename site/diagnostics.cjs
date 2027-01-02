'use strict';
// 新专题复用 guides.json 的步骤。标题、搜索摘要、目录提示和导语各有自己的用途。
const checked='2026-12-27';
const diagnostics={
  computer:{
    path:'codex/reconnecting-to-this-computer',review:'2027-01-02',tool:'local-reconnect',icon:'link',related:['reconnect','workCli','transport'],
    title:['Codex 卡在“正在重新连接到这台电脑”，发送键灰了怎么办？','ChatGPT Work Stuck on “Reconnecting to This Computer” on Windows'],
    short:['正在重新连接到这台电脑','Reconnecting to this computer'],
    hint:['发送键变灰，普通聊天却能用','Send is disabled in Work, but regular chat works.'],
    desc:['ChatGPT Work 或 Codex 借助本机工作时，发送键灰色且一直显示“正在重新连接到这台电脑”？对照普通聊天、新旧本地任务与运行位置，附反馈模板。','If Send stays disabled in a local task, compare regular Chat, Work and Codex on Windows. Check new and existing tasks, then copy a report for support.'],
    lead:["看到“正在重新连接到这台电脑”，能输入却发不出去，先复制草稿，确认任务选中了这台电脑。用同一账号分别试普通聊天和新建本机任务。若消息已经发出，之后才重试到 5/5，按发送后的重连排查。","If “Reconnecting to this computer” leaves Send disabled, copy your draft and confirm the task targets this computer. Compare regular chat and a new local task on the same account. For retries that start after sending, use the 5/5 guide."],
    refs:['local','windows','app','net','workLocal','workSend','support','studyMode','studyWork']
  },
  capacity:{
    path:'codex/selected-model-at-capacity',review:'2026-12-31',tool:'capacity',icon:'layers',related:['reconnect','model','auth'],
    title:['Codex 报 Selected model is at capacity，换模型仍然失败怎么办？','Codex “Selected Model Is at Capacity” Even After Switching Models'],
    short:['所选模型已满，换模型仍失败','Selected model is at capacity'],
    hint:['分清模型繁忙、用量限制和多模型报错','Check model availability, usage limits and retries.'],
    desc:['看到 Selected model is at capacity. Please try a different model. 怎么办？区分单个模型繁忙、切换后仍失败与用量已满，附 Codex 续做提示词和反馈模板。','Seeing “Selected model is at capacity. Please try a different model.” in Codex? Check for a usage reset, test a new thread and resume without repeating changes.'],
    lead:['先保留任务进度。能换模型时，选一个可用的模型试一条短消息。如果每个模型都失败，再检查用量提示、工作区和服务状态。','Save your progress. If another model is available, try a short message with it. If every model fails, check for a usage notice, confirm the workspace and review service status.'],
    refs:['use','busy','status','modeIncident','capacityAll','capacityRetry','support']
  },
  workCli:{
    path:'codex/managed-execution-cli-path',tool:'work-cli',icon:'terminal',related:['computer','transport','model'],
    title:['Work 提示找不到 CODEX_CLI_PATH，Windows 上怎么排查？','Work on Windows Can’t Find a Usable CODEX_CLI_PATH'],
    short:['Work 找不到 Codex 命令行程序','Work can’t find the Codex CLI'],
    hint:['比较系统启动入口和原来失败的工具','Compare the Start menu launch with the failing tool.'],
    desc:['遇到 Managed execution requires a usable CODEX_CLI_PATH，先确认失败的是 Work 托管执行还是本地命令，再用同一个工具复测。','Check “Managed execution requires a usable CODEX_CLI_PATH” in Work. Compare launch paths, try a read-only local task and retest the original tool.'],
    lead:['先记下哪个工具报错。单独打开终端能运行 Codex，只能说明这个终端找到了程序。要确认 Work 是否恢复，最后还得回到同一个工具复测。','Write down which tool failed. The CLI you can run in a terminal may differ from the one Work starts. Retest the original tool in Work before closing the issue.'],
    refs:['workPath','local','windows','app']
  },
  agents:{
    path:'codex/agents-md-not-working',review:'2026-12-28',tool:'agents',icon:'book',related:['quality','prompts','mcp','sandbox','model'],
    title:['Codex 没有遵守 AGENTS.md？检查读取路径、覆盖和截断','Codex Ignoring AGENTS.md? Check Paths, Overrides and Truncation'],
    short:['AGENTS.md 不生效或末尾缺失','AGENTS.md rules missing or ignored'],
    hint:['检查指令文件顺序和实际读到的最后一条','Check file precedence and the final instruction loaded.'],
    desc:['AGENTS.md 写了却没生效？从实际工作目录检查 AGENTS.override.md、32 KiB 默认上限和命令行输入，附六个目录复测的案例。','Check which AGENTS.md file Codex loads, the effect of AGENTS.override.md and the default 32 KiB project limit. Includes a six-directory retest.'],
    lead:['先找一条只出现在文件末尾的规则。确认当前目录实际读到了它，再让新会话执行一个能看出差别的小任务。','Pick a rule that appears only at the end of the file. Check whether it reached the current session, then give a new chat a small task that makes the rule easy to verify.'],
    refs:['agents','commands']
  },
  sandbox:{
    path:'codex/windows-sandbox-failed',tool:'sandbox',icon:'shield',related:['workCli','computer','auth'],
    title:['Codex 的 Windows 沙盒启动失败，怎么检查 Protected Core？','Codex Windows Sandbox Setup Failed — Check Protected Core and MXC'],
    short:['Windows 沙盒启动失败','Windows sandbox setup failed'],
    hint:['区分应用更新失败和命令无法执行','Separate installation errors from command failures.'],
    desc:['Protected Core registration is missing or out of date 怎么处理？区分安装更新与运行命令两个阶段，附 Windows 11 的 MXC 检查与原项目复测。','Troubleshoot “Protected Core registration is missing or out of date” in Codex. Check the Windows app, run an MXC test if supported and retry in the original project.'],
    lead:['先确定错误在哪一步出现。安装和更新失败时先查应用状态。只有执行命令时报错时，用一条只输出 OK 的命令比较两个工作目录。','Start with the point of failure. Check installation or updates if the app cannot start. If only commands fail, compare two folders using a command that prints OK.'],
    refs:['winbox','windows','repairWin','featureList']
  },
  slow:{
    path:'codex/high-cpu-usage',tool:'slow',icon:'bolt',related:['desktop','workCli','transport'],
    title:['Codex 打开旧对话后 CPU 占用很高，怎么找原因？','High CPU Usage in Codex When Opening an Old Thread on Windows'],
    short:['打开旧任务后电脑变卡','High CPU usage in an old thread'],
    hint:['在相同负载下对照空白对话和原任务','Compare idle CPU in a new chat and the original task.'],
    desc:['Windows 上 Codex 打开长对话就卡顿？对照空白对话、旧任务和进程占用，区分后台工作和空闲时的持续高 CPU，附复测记录表。','Compare idle CPU use in an empty Codex chat and a long thread on Windows. Identify the busy process, preserve work and record a repeatable comparison.'],
    lead:['先等当前命令完成。保持其他程序和项目不变，分别打开新对话和原来的长对话，观察任务管理器里持续占用 CPU 的进程。','Let active commands finish. Keep the project and other apps unchanged while comparing a new chat with the original thread. Watch which process stays busy in Task Manager.'],
    refs:['windows','app','support']
  },
  mcp:{
    path:'codex/mcp-server-failed-to-start',tool:'mcp',icon:'terminal',related:['transport','auth','agents'],
    title:['Codex 报 MCP server failed to start，先查哪一项？','Codex MCP Server Failed to Start — Local Command or Remote URL?'],
    short:['MCP 工具连不上或找不到','MCP server failed to start'],
    hint:['按本地命令或远程地址检查连接','Check a local command or a remote server URL.'],
    desc:['Codex 找不到 MCP 工具或提示 MCP startup failed？按 command 和 url 区分本地程序与远程服务，核对配置、授权和一次只读调用。','Troubleshoot MCP startup errors in Codex. Identify stdio or HTTP configuration, check the affected server and confirm it works with a read-only request.'],
    lead:['从报错中找出服务名称，再看它是靠本地命令启动，还是通过网址连接。两种方式检查的位置不同。','Find the server named in the error. Check whether Codex starts it with a local command or connects to a URL. Each path has different failure points.'],
    refs:['mcp','app','featureList']
  },
  model:{
    path:'codex/model-not-showing',tool:'missing-model',icon:'layers',related:['quality','capacity','auth','workCli'],
    title:['Codex 里找不到新模型？对照桌面端、网页和 CLI','New Model Missing in Codex? Compare Desktop, Web and CLI'],
    short:['列表里找不到新模型','A model is missing from the picker'],
    hint:['核对工作区、客户端版本和登录方式','Check your workspace, app version and sign-in method.'],
    desc:['新模型已发布但 Codex 列表没有？对照网页、Windows 桌面端和独立 CLI，检查实际运行版本、账号、工作区和模型可用范围。','When a model appears in the CLI but not in the desktop picker, compare sign-in methods, workspaces and versions. Verify access from the affected client.'],
    lead:['先确定是列表里根本没有这个型号，还是能选择却发不出消息。前者要对照账号、工作区和客户端，后者应记录发送后的完整报错。','Check whether the model is absent or selectable but unable to reply. Compare accounts, workspaces and clients for a missing option. For a failed request, save the exact error.'],
    refs:['model','busy','auth','windows','modelCase']
  },
  auth:{
    path:'codex/401-unauthorized',tool:'codex-401',icon:'lock',related:['key','reconnect','model'],
    title:['Codex 报 401 Unauthorized，网页还能用怎么办？','Codex 401 Unauthorized While ChatGPT Still Works'],
    short:['Codex 提示 401 未授权','Codex 401 Unauthorized'],
    hint:['区分 ChatGPT 登录、终端授权和 API 密钥','Identify ChatGPT sign-in, CLI or API credentials.'],
    desc:['Codex 反复重连后出现 401 Unauthorized？在桌面应用、VS Code 或命令行核对实际登录入口，避免误删配置或误换 API 密钥。','If Codex retries and ends with 401 Unauthorized, identify how the affected desktop app, extension or CLI signs in and test the same client again.'],
    lead:['先看哪个入口返回 401。浏览器能用时，桌面应用、编辑器或命令行仍可能需要单独完成授权。','Check which client returned 401. A working browser session can coexist with a desktop app, extension or terminal that needs to sign in again.'],
    refs:['auth','codexAccount','app','api']
  },
  extension:{
    path:'codex/vscode-exit-code-3221225477',tool:'extension-crash',icon:'box',related:['desktop','sandbox','transport'],
    title:['VS Code 的 Codex 扩展闪退，退出码 3221225477 怎么查？','Codex Exits with Code 3221225477 in VS Code on Windows'],
    short:['VS Code 扩展闪退 · 3221225477','VS Code crash with code 3221225477'],
    hint:['核对 Windows 本地窗口和 WSL 窗口','Compare local Windows and WSL windows.'],
    desc:['Codex exited with code=3221225477, signal=null 时，确认崩溃的进程，对照 Windows 与 WSL 窗口，记录扩展版本和退出前的错误。','Diagnose Codex exit code 3221225477 (0xC0000005). Compare Windows and WSL, record the last output and reverse any setting that did not help.'],
    lead:['在 Windows 上，3221225477 对应 0xC0000005。这个代码说明发生了内存访问异常。还要查明退出的是哪个进程，以及问题能在哪个窗口复现。','On Windows, 3221225477 corresponds to 0xC0000005, an access violation. Identify which process exited and which type of window reproduces the crash before changing settings.'],
    refs:['extCrash','winCode','ideSettings','wslWindow']
  },
  blank:{
    path:'chatgpt/blank-screen',tool:'blank',icon:'loader',related:['login','desktop','history'],
    title:['ChatGPT 网页打不开、白屏或一直转圈怎么办？','ChatGPT Blank Screen or Stuck Loading in Your Browser'],
    short:['ChatGPT 网页白屏或一直转圈','ChatGPT is blank or stuck loading'],
    hint:['用隐私窗口区分浏览器、网络和单条对话问题','Compare a private window, another network and a fresh chat.'],
    desc:['ChatGPT 打不开或网页一直加载？先保留草稿，用隐私窗口和空白新聊天作对照，再检查扩展、站点数据与网络。','If ChatGPT stays blank or keeps spinning, test a private window and a new conversation. Narrow down extensions, site data or network issues without losing drafts.'],
    lead:['先复制还没发出的草稿，再打开一个隐私窗口访问 ChatGPT。这个测试能帮你决定下一步查浏览器设置、某条对话，还是服务状态。','Save any unsent text and open ChatGPT in a private window. The result helps you decide whether to check browser settings, a specific conversation or the service itself.'],
    refs:['errors','net','status']
  },
  desktop:{
    path:'chatgpt/windows-app-not-opening',tool:'startup',icon:'box',related:['blank','extension','computer'],
    title:['ChatGPT 网页正常，Windows 桌面版却打不开怎么办？','ChatGPT Works on the Web but the Windows App Won’t Open'],
    short:['Windows 桌面版打不开','Windows app won’t open'],
    hint:['区分窗口没显示、快捷方式失效和启动闪退','Look for a hidden window, a stale shortcut or a crash.'],
    desc:['点了 ChatGPT 或 Codex 图标没反应？在 Windows 上找回移出屏幕的窗口、对照开始菜单入口，检查应用修复选项和可靠性记录。','Find a missing ChatGPT window on Windows, compare shortcuts with the Start menu and inspect the reliability history if the desktop app closes at launch.'],
    lead:['先按 Alt + Tab 看看窗口是否已经打开。窗口还在、点旧图标没反应和打开后立刻退出，是三种不同情况。','Press Alt + Tab to see if the window already exists. A hidden window, a broken shortcut and an app that closes immediately call for different checks.'],
    refs:['appWindows','windows','repairWin','perfmon']
  },
  login:{
    path:'chatgpt/login-failed',tool:'login',icon:'lock',related:['blank','history','auth'],
    title:['ChatGPT 无法登录，一直跳回登录页怎么办？','ChatGPT Login Loop or Wrong Authentication Method'],
    short:['登录后反复跳回登录页','ChatGPT sign-in keeps looping'],
    hint:['核对登录方式、浏览器设置和工作区','Check the sign-in method and browser settings.'],
    desc:['ChatGPT 登录不上，或提示 Wrong authentication method？核对注册方式、Apple 隐藏邮箱和浏览器 Cookie，区分账号错误与登录循环。','Fix a ChatGPT sign-in loop by checking your original sign-in method, Apple Hide My Email and browser cookies. Verify the account and workspace after a refresh.'],
    lead:['先用已经为这个账号启用的登录方式。若完成验证后又回到了登录页，在隐私窗口做一次对照，再决定是否需要改浏览器设置。','Use a sign-in method already enabled for the account. If verification returns you to the login screen, try a private window before changing browser settings.'],
    refs:['signIn','errors','support']
  },
  download:{
    path:'chatgpt/file-download-failed',tool:'download',icon:'download',related:['upload','blank','history'],
    title:['ChatGPT 生成的文件下载失败，提示“无法获取上传状态”怎么办？','ChatGPT File Download Failed or File Not Found'],
    short:['生成的文件下载失败','Can’t download a generated file'],
    hint:['检查链接过期、文件生成和浏览器下载记录','Check the file, link expiry and download history.'],
    desc:['ChatGPT 生成的 Word、Excel 或 PDF 无法下载，显示 File not found 或 Failed to get upload status？附重新生成提示词与文件完整性检查。','Troubleshoot “Failed to get upload status” or “File not found” when downloading a ChatGPT result. Copy a regeneration prompt and verify the new document.'],
    lead:['如果你点的是 ChatGPT 给出的文件链接，即使提示里写着“上传状态”，也先按下载失败排查。回到原对话重新生成文件，然后尽快保存新副本。','If the error appeared when you clicked a generated file, treat it as a download problem even if it mentions upload status. Regenerate the file in the original conversation and save the new copy promptly.'],
    refs:['errors','net','support']
  },
  upload:{
    path:'chatgpt/file-upload-failed',tool:'upload',icon:'box',related:['download','blank','login'],
    title:['ChatGPT 文件上传失败或提示已达上限，怎么办？','ChatGPT File Upload Failed or Upload Limit Reached'],
    short:['文件上传失败或达到上限','File upload failed or limit reached'],
    hint:['对照文件大小、上传次数和存储空间','Check file size, upload frequency and storage.'],
    desc:['ChatGPT 上传图片、PDF 或 Excel 失败？按单个文件和全部文件分开检查，核对文档、表格、图片限制及上传次数，减少无效重试。','Check ChatGPT document, spreadsheet and image limits. Separate a single large upload from account limits and connection failures before retrying.'],
    lead:['先读提示里是否有恢复时间。明确提示次数用完时先等重置。没有限额提示时，再对照一个不含隐私的小文件和原文件。','Look for a reset time first. If you have hit the upload limit, wait for it to reset. Otherwise compare the original file with a small sample containing no private information.'],
    refs:['files','net','status']
  },
  history:{
    path:'chatgpt/chat-history-missing',tool:'history',icon:'clock',related:['login','blank','transport'],
    title:['ChatGPT 聊天记录不见了？先查工作区、搜索和归档','ChatGPT History Missing? Check Workspaces, Search and Archives'],
    short:['以前的聊天记录不见了','Missing ChatGPT history'],
    hint:['区分侧栏隐藏、归档、临时聊天和删除','Distinguish archived, temporary and deleted chats.'],
    desc:['ChatGPT 侧边栏空了，换设备后找不到历史记录？核对原账号、工作区和归档，弄清哪些聊天可以找回，哪些情况应联系支持。','Find an old ChatGPT conversation after switching devices. Check the workspace, search and archived chats, and understand which conversations can be restored.'],
    lead:['先确认当前账号和工作区。侧栏看不到某个标题时，试着搜索对话里的一段独特短语，再检查归档。','Start with the account and workspace. If a title is missing from the sidebar, search for a distinctive phrase from the conversation and check the archive.'],
    refs:['history','errors','status','support']
  },
  rate:{
    path:'api/error-429',tool:'api-rate',also:['api-quota'],icon:'bolt',related:['key','capacity','auth'],
    title:['OpenAI API 报 429，怎么区分限速和额度不足？','OpenAI API Error 429 — Rate Limit or Insufficient Quota?'],
    short:['API 429 · 限速还是额度不足','API 429 — rate limit or quota?'],
    hint:['对照 rate_limit_exceeded 和 insufficient_quota','Compare rate_limit_exceeded and insufficient_quota.'],
    desc:['OpenAI API 429 怎么处理？根据错误正文区分 rate_limit_exceeded、insufficient_quota 和支出上限，确定应该降并发还是核对账单。','Read the OpenAI API 429 error body to distinguish rate_limit_exceeded from insufficient_quota. Check retry timing, token limits and project billing.'],
    lead:['只看 429 无法决定要不要重试。先读错误正文里的 code 和 message，确认是单位时间内请求太多，还是项目没有可用额度。','Read the code and message in the error body before retrying. A 429 can indicate a rate limit or a quota problem, and the two require different actions.'],
    refs:['api','rate','billing','support']
  },
  key:{
    path:'api/error-401',tool:'api-key',icon:'lock',related:['auth','rate','mcp'],
    title:['OpenAI API 报 401 Incorrect API key provided 怎么办？','OpenAI API 401 — Incorrect API Key Provided'],
    short:['API 401 · 密钥验证失败','API 401 — incorrect API key'],
    hint:['确认服务商、项目和实际使用的密钥来源','Verify the provider, project and credential source.'],
    desc:['遇到 invalid_api_key 或 Incorrect API key provided，核对当前服务商、组织和项目，确认运行中的工具已加载正确密钥，全程无需展示密钥。','Trace invalid_api_key or Incorrect API key provided to the provider, project and running process. Verify the fix without pasting a secret into a chat or log.'],
    lead:['先确认请求发往哪家服务商，再核对实际运行的程序从哪里读取密钥。只记录项目名称和密钥状态，别把密钥贴进搜索框或截图。','Confirm which provider receives the request and where the running process reads its credentials. Use the project name and key status for comparison. Keep secrets out of screenshots and searches.'],
    refs:['api','key','billing']
  }
};
for(const entry of Object.values(diagnostics)){
  entry.review??=checked;
  entry.tip=true;
}
const labels={
  studyMode:'OpenAI study mode availability',studyWork:'User report on Study in Work #63787',
  workLocal:'User report on local connections #66690',workSend:'User report on a disabled Send button #65661',
  modeIncident:'OpenAI incident on June 16, 2026 (resolved)',capacityAll:'User report across models #66017',capacityRetry:'User report on retries #67459',
  appWindows:'ChatGPT Windows app',repairWin:'Microsoft app repair',local:'Choose a run location',windows:'Windows desktop app',
  app:'Desktop troubleshooting',support:'Contact support',use:'ChatGPT and Codex usage limits',busy:'Model feature access',
  workPath:'Managed execution report #70249',agents:'Project instructions',commands:'CLI developer commands',
  winbox:'Windows sandbox',mcp:'MCP configuration',model:'Available models',auth:'Sign-in methods',
  modelCase:'Windows model picker report #67357',codexAccount:'Using Codex with ChatGPT',api:'OpenAI API errors',
  extCrash:'VS Code crash report #18816',winCode:'Microsoft access violation reference',ideSettings:'Extension settings',
  wslWindow:'VS Code in WSL',errors:'ChatGPT errors',perfmon:'Microsoft Reliability Monitor',signIn:'Sign-in troubleshooting',
  files:'File upload limits',history:'Archived and deleted chats',rate:'API rate limits',billing:'ChatGPT and API billing',
  key:'API key safety',proxyPolicy:'Codex proxy selection'
};
module.exports={diagnostics,checked,labels};
