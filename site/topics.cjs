'use strict';
// 每个主题只维护一个路径。两种语言共享链接关系与工具条目编号。
const review='2026-12-26';
const {diagnostics,checked,labels}=require('./diagnostics.cjs');
const topics={
 prices:{
  path:'prices/chatgpt-plus-by-country',icon:'globe',tool:'global',related:['plans','payment'],
  title:['ChatGPT Plus 各国价格对比，含税与未税怎么算？','ChatGPT Plus Price by Country: Web and App Store'],
  short:['ChatGPT Plus 各国价格','ChatGPT Plus prices by country'],
  desc:['按地区查看 ChatGPT Plus 原币标价，分清网页月付、App Store 内购和税后账单。用本地计算器核对含税金额与税前估算。','Check ChatGPT Plus prices by country, compare currencies and billing periods, and calculate a before-tax estimate from your own checkout.'],
  lead:['先看收款方和扣费周期。网页月价、应用内购标价和银行卡入账金额可能各不相同。只有币种、周期和税费口径一致时，比较才有意义。','Start with the billing platform and period. A web monthly price, an in-app purchase and a bank charge can all differ. Match the currency, billing period and tax basis before comparing.'],
  keywords:'价格 各国 全球比价 月费 多少钱 税费 Philippines India Japan US UK cost price by country tax VAT PHP INR',
  refs:['plus','currency','countries']
 },
 plans:{
  path:'plans/web-vs-app',icon:'layers',tool:'subscription',related:['prices','paid'],
  title:['ChatGPT Plus 怎么订阅？网页、iPhone 与安卓的区别','How to Subscribe to ChatGPT Plus on Web, iPhone or Android'],
  short:['网页、iPhone 和安卓怎么选？','Web, iPhone or Android?'],
  desc:['按购买渠道比较 ChatGPT Plus 的价格显示、收据、自动续费与退款入口。换设备或换平台前先确认原订阅，避免多付一份月费。','Compare ChatGPT Plus billing on the web, iOS and Android. Find receipts, check renewal settings and avoid paying twice when switching platforms.'],
  lead:['已有订阅，换设备只要登录原来的 ChatGPT 账号。第一次订阅，先看你希望在哪里管理账单。想换收款平台，先确认旧订阅已结束。','Moving to a new device? Sign in with the ChatGPT account you used to subscribe. For a first purchase, choose where to manage billing. To change platforms, check that the old paid period has ended first.'],
  keywords:'怎么订阅 购买 开通 支付方式 官网 安卓 苹果 商店 自动续费 Android subscribe iPhone iOS web google play app store subscription',
  refs:['countries','currency','overlap','cancel','appleCancel','playCancel','refund']
 },
 payment:{
  path:'billing/payment-not-approved',icon:'alert',tool:'payment-not-approved',related:['paid','plans'],
  title:['ChatGPT 付款未获批准怎么办？银行卡被拒与验证失败排查','ChatGPT Payment Was Not Approved: Card or 3D Secure?'],
  short:['付款未获批准或银行卡被拒','Payment not approved or card declined'],
  desc:['看到 Payment was not approved，先查是否扣款。再按银行卡被拒、银行验证页打不开、付款待处理等情况选择下一步。','Check for pending charges before retrying ChatGPT checkout. Distinguish a card decline, a failed 3D Secure challenge and a generic payment error.'],
  lead:['先查银行或应用商店有没有这笔交易。有扣款或待处理记录，先核对收据。只有“未获批准”这句提示，还无法判断银行是否拒付。','Check your bank or store for a transaction before trying again. If a charge is pending or posted, find the receipt. The message alone does not show that your bank declined the card.'],
  keywords:'payment was not approved 付款失败 付款未获批 银行卡被拒绝 3DS 3D Secure unable to authenticate declined 验证',
  refs:['cards','countries','overlap','paid','support']
 },
 paid:{
  path:'billing/charged-still-free',icon:'loader',tool:'paid-pending',related:['payment','plans'],
  title:['ChatGPT Plus 扣款了还是免费版？按收据找回订阅','Paid for ChatGPT Plus but Still on Free? Check Your Receipt'],
  short:['扣款了还是免费版','Charged but still on Free'],
  desc:['Plus 没到账、手机上找不到会员时，核对银行交易、网页发票、Apple 或 Google Play 收据，再确认购买账号、工作区和恢复购买入口。','If ChatGPT Plus is not showing in the app, distinguish a temporary hold from a posted payment, then check the account, workspace and receipt.'],
  lead:['收到银行通知后，先看交易是否入账，再找正式收据。换设备后找不到 Plus，先核对 ChatGPT 登录账号和个人工作区。不要为了恢复会员再订一次。','A bank alert can arrive before a payment settles. Check the receipt, the ChatGPT account used at purchase and the personal workspace. Do not start another subscription to restore access.'],
  keywords:'没开通 订阅未生效 恢复购买 扣款没到账 free paid but still free plus not showing in app restore purchases 重复扣款 charged twice duplicate charge',
  refs:['plus','paid','invoices','overlap','refund','support']
 },
 quality:{
  path:'codex/quality-check',icon:'code',tool:'codex-quality',review:'2026-12-29',tip:true,related:['agents','reconnect','prompts'],
  title:["Codex 降智怎么办？用两轮自测排查漏步骤和不听指令","Codex quality drop? Test ignored instructions and missed updates"],
  short:['Codex 降智自测与排查','Codex quality check'],
  hint:['复制测试题，核对六项要求并对比新旧对话','Check six requirements and compare new and existing chats.'],
  desc:["Codex 突然降智、越用越笨，还是旧对话漏了新要求？两轮固定题、本地六项评分和新旧会话对照，附追问漏改实例及两版 CLI 的 AGENTS.md 加载实测。","Is Codex skipping steps or ignoring instructions in long chats? Compare the same two prompts, score six checks locally and verify which AGENTS.md files loaded."],
  lead:["觉得 Codex 降智了，先确认回复没有中断。保持模型、推理强度和工作目录不变，把同一道题发到新旧对话，再各追问一次。只有旧对话漏要求，先带着目标和验收条件新开对话。只在一个项目出错，先查项目指令。","If Codex skips instructions, first check that the reply finished. Keep the model, reasoning effort and folder fixed. Run both turns in a fresh chat and the affected chat. If only the old thread misses updates, start fresh with the goal and acceptance criteria. If only one project fails, check its instructions."],
  refs:['agents','config','effort','model','status']
 },
 prompts:{
  path:'codex/agents-md-generator',icon:'code',review:'2026-12-27',related:['agents','workCli','mcp'],
  title:['怎么用提示词生成器写好 AGENTS.md？','How to Create and Edit AGENTS.md with the Codex Prompt Builder'],
  short:['提示词生成器与 AGENTS.md','Codex prompt builder and AGENTS.md'],
  hint:['按职业选一套提示词，学会保存和修改','Choose a role, save your instructions and edit them later.'],
  desc:['按职业选取 Codex 提示词，或按任务自由搭配。查看 AGENTS.md 应放在哪个文件夹、如何修改已有内容，以及怎样将个人偏好与项目要求分开保存。','Pick a role or build a custom prompt for Codex. Learn where to save AGENTS.md, how to update an existing file and when to split personal and project instructions.'],
  lead:['只用一次，复制提示词，接着写下这次的任务。想让 Codex 在同一个项目里沿用这些要求，就把它们存进 AGENTS.md。','For a single task, paste the prompt into Codex and add your request. To reuse the instructions across conversations in a project, save them in AGENTS.md.'],
  refs:['agents']
 },
 reconnect:{
  path:'codex/reconnecting-5-5',icon:'loop',tool:'reconnect',related:['computer','quality','capacity','transport'],review:'2026-12-29',tip:true,
  title:['Codex 一直重连怎么办？等待网络与 Reconnecting 5/5 排查','Codex stuck on “waiting for network” or Reconnecting 5/5?'],
  short:['Codex 反复重连 1/5 到 5/5','Codex Reconnecting 1/5 to 5/5'],
  desc:['Codex 卡在 Reconnecting... waiting for network，接着显示 Connection failed: error sending request？先确认任务进度，再对照网页和桌面端。另附 Reconnecting 1/5 到 5/5 排查和两版 CLI 实测。','“Reconnecting... waiting for network” then “Connection failed: error sending request”? Check progress before retrying. See Reconnecting 1/5 to 5/5 tests.'],
  lead:['发送后看到“等待网络”或 error sending request，先核对文件和任务进度，避免重复提交。新建 Codex 对话，只发“只回复 OK”，再对照同一网络下的网页聊天。若重连到 5/5 后能回复，重点看是否只有首条慢。','If Codex shows “Connection failed: error sending request”, check task progress before resending. Try “Reply only OK” in a fresh Codex chat and compare with web chat on the same network. If 5/5 ends in a full reply, check whether only the first turn stalls.'],
  keywords:'重连五次 reconnecting 5/5 1/5 waiting for network connection failed error sending request 等待网络 发送请求失败 Windows 系统代理 WebSocket HTTP stream disconnected before completion 重连后降智 重连换模型',
  refs:['status','net','sendCase','networkCase','app','reconnect','proxyFlags','featureList','proxyPolicy','effort','commands','winsock','proxyFileCase','tlsCase','wsCase']
 },
 transport:{
  path:'codex/invalid-transport',icon:'terminal',tool:'invalid-transport',related:['reconnect'],
  title:['Codex 能看历史却建不了新任务？排查 Invalid transport','Codex Invalid Transport in mcp_servers.codex_app on Windows'],
  short:['看得到历史，启动新任务却失败','Invalid transport in mcp_servers.codex_app'],
  desc:['Windows 报 invalid transport in mcp_servers.codex_app 时，对照启动入口、实际程序路径与 WSL 环境。附本机案例的复测范围。','When Codex can read history but cannot start a task, compare launch paths, check CODEX_CLI_PATH and isolate WSL-specific failures.'],
  lead:['先用开始菜单和原快捷方式分别打开同一项目。能读历史只说明旧记录可见。要验证新任务是否恢复，需要在相同项目里单独发起一次新对话。','Open the same project from the Start menu and the shortcut you normally use. Seeing old threads only proves that history loads. Start a new conversation separately to test task creation.'],
  keywords:'无法新建任务 能看历史 invalid transport mcp_servers.codex_app Windows WSL new thread CODEX_CLI_PATH',
  refs:['transportWindows','transportWSLExample','transportWSL','config']
 },
 ...diagnostics
};
const refEnglish={sendCase:'Send error report #42936',networkCase:'Desktop and browser comparison #46148',effort:'Reasoning effort settings',plus:'ChatGPT Plus plan',currency:'Multi-currency billing',countries:'Supported regions',overlap:'Prevent duplicate billing',cancel:'Cancel a subscription',appleCancel:'Apple subscriptions',playCancel:'Google Play subscriptions',refund:'Refund requests',cards:'Declines and verification',paid:'Subscription access',support:'Contact support',invoices:'Find invoices',status:'Service status',net:'Network checks',reconnect:'Codex issue #24045',proxyFlags:'Feature definitions',featureList:'Check available CLI features',transportWindows:'Windows issue #40715',transportWSLExample:'WSL issue #40881',transportWSL:'Resume issue #40819',config:'Configuration basics'};
Object.assign(refEnglish,labels,{
  winsock:'Microsoft Windows socket error codes',proxyFileCase:'.env proxy report #44517',
  tlsCase:'Certificate validation report #41275',wsCase:'WebSocket closure report #51399'
});
module.exports={review,topics,refEnglish};
