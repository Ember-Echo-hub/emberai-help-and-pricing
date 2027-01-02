// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
// Module source included here in full | tools/guide-search.cjs
'use strict';

// 只索引事先写好的标题、错误和别名。不会把输入拼到 HTML、网址或复制内容中。
const GuideSearch=(()=>{
  function clean(value) {
    return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  }
  // A pasted error that merely mentions IP should still open troubleshooting.
  function ipCheck(query){
    const q=clean(query);
    return /^(?:vpn|出口|公网|我的|当前)?ip(?:检测|查询|风险|纯净度(?:检测|查询)?|评分|地址|质量|归属地)?$/.test(q)||
      /^(?:(?:检测|查询|查看)ip(?:纯净度)?|纯净度(?:检测)?)$/.test(q)||
      /^(?:check(?:my)?ip|ip(?:check|reputation|purity|quality|risk)(?:check)?)$/.test(q);
  }
  // 两种语言复用问题编号和操作指令。匹配提示合并后，换语言仍能落在同一分支。
  function bilingual(issues,translations){
    const zh=[],en=[];
    for(const item of issues){
      const t=translations[item.id],plans=[],translated=[];
      item.plans.forEach((p,n)=>{
        const e=t.plans[n],hints=[...new Set([...(p.hints||[]),...(e.hints||[])])];
        plans.push({...p,hints});
        const plan={...p,label:e.label,steps:e.steps,check:e.check,extra:e.extra,hints};
        if(p.anchor)Object.assign(plan,{title:e.title,lead:e.lead});
        if(p.snippet)plan.snippet={...p.snippet,...e.snippet,after:p.snippet.after};
        if(p.alternative)plan.alternative=e.alternative;
        translated.push(plan);
      });
      zh.push({...item,plans});
      en.push({...item,title:t.title,short:t.short||item.short,lead:t.lead,warning:t.warning,question:t.question,example:t.example,
        task:t.task,aliases:t.aliases,plans:translated});
    }
    return {zh,en};
  }
  function index(issues,translations={}) {
    return issues.map(issue=>{
      const en=translations[issue.id];
      const terms=[issue.title,issue.error,issue.short||'',...issue.aliases,...issue.plans.flatMap(p=>p.hints||[])];
      if(en)terms.push(en.title,...en.aliases,...en.plans.flatMap(p=>p.hints||[]));
      return {issue,words:[...new Set(terms.map(clean).filter(Boolean))],products:issue.products.map(clean)};
    });
  }
  // A busy notice alone is different from a final network, sign-in or usage error.
  const hasBusy=q=>/server(?:is)?busyreconnecting|服务(?:器|端)?(?:繁忙|忙|正忙)(?:正在)?(?:重新连接|重连)/.test(q);
  const endedStream=q=>/streamdisconnected|streamclosed|回答中断|输出中断|流中断/.test(q);
  const limited=q=>/usagelimit|用量上限|用量限制|额度用完|应用限额/.test(q);
  function busyRetry(query){
    const q=clean(query);
    return hasBusy(q)&&
      !endedStream(q)&&!limited(q)&&
      !/waitingfornetwork|errorsendingrequest|等待网络|发送请求(?:失败|时出错|时发生错误)|atcapacity|模型已满|模型满载|容量上限|容量已满|unauthorized|invalidapikey|tokenexchangefailed|insufficientquota|ratelimitexceeded/.test(q)&&
      !/(?:^|\D)(?:401|429)(?!\d)/.test(query.normalize('NFKC'));
  }
  // 先用完整错误代码和短语定位。带时间戳的日志也可命中，泛化词权重更低。
  // Only a specific target error selects these steps. Keep generic setup and model searches unchanged.
  function targetPlan(issue,q){
    if(issue?.id!=='local-reconnect')return 0;
    const prefix='conversationexecutiontarget';
    let at=-1,pick=0;
    issue.plans.forEach((p,i)=>{
      if(!p.anchor||!p.error)return;
      const code=clean(p.error),detail=code.slice(prefix.length);
      if(!code.startsWith(prefix)||!detail)return;
      let pos=q.lastIndexOf(code);
      if(pos<0&&(q===detail||q.includes('codex')||q.includes('chatgpt')||q.startsWith('work')))pos=q.lastIndexOf(detail);
      if(pos>at){at=pos;pick=i}
    });
    return pick;
  }
  function match(records,query,group='all') {
    const raw=query.trim(), q=clean(raw);
    const filter=({issue})=>group==='all'||(group==='case'?!!issue.example:group==='support'?!!issue.support:issue.products.includes(group));
    const candidates=records.filter(filter);
    if(!raw)return candidates.map(r=>r.issue);
    if(!q)return [];
    const computer=candidates.find(r=>r.issue.id==='local-reconnect')?.issue;
    if(targetPlan(computer,q))return [computer];
    const hint=/^(chatgpt|codex|api|gpt)/.exec(q)?.[0]||'';
    const rest=hint?q.slice(hint.length):q;
    const product=hint==='gpt'?'chatgpt':hint;
    // 同一个状态码可能出现在不同产品，优先看错误正文和用户指定的入口。
    const apiAuth=/apikey|密钥|invalidapitoken|ipnotauthorized|apiauth|openaiapi/.test(q)||product==='api'||group==='API';
    const appLimit=/appusage|applimit|应用(限额|额度|上限)|codex还能用/.test(q)||
      (/(第三方|opencode|thirdparty)/.test(q)&&/(429|用量|额度|限额|上限|limit|quota)/.test(q));
    const payment=/(支付|付款|银行|信用卡|借记卡|扣款|payment|bank|carddeclined|creditcard|debitcard|3ds|3dsecure)/.test(q);
    const charged=/(扣了?款|钱扣了|扣了钱|付款了|付[费过]了?|支付[了成]|买了plus|购买plus|已订阅|paid|charged|paymentwentthrough|subscribed)/.test(q)&&
      /(开通|到账|免费|free|会员|生效|没有plus|未收到|没收到|noplus|notactivated|stillfree|didntgetplus|notactive|notupgraded|stillonfree)/.test(q);
    // 同样是“忘了关续费”，先按扣款结果分流，再看收据渠道。单独的支付报错仍按原路径排查。
    const renew=/续[订费]|续了|自动扣|忘(记|了)?(关|取消)|renew(al|ed)|forgottocancel|recurringcharge/.test(q);
    const refund=/退款|退费|退钱|退回|refund|买错|充错|订错|误购|误买|boughtbymistake|accidentalpurchase|wrongplan|moneyback/.test(q);
    const unpaid=/宽限|没钱|没余额|余额不足|未付|未支付|待付|未结清|没(有)?扣|未扣|作废|补扣|欠费|失信|pastdue|graceperiod|unpaidinvoice|outstandinginvoice|voidinvoice|unpaidrenewal|notcharged|wasntcharged|insufficientfunds/.test(q);
    const failed=/续费(扣款|扣费)?失败|扣[费款](没成功|失败|未成功|不成功)|没扣成|renewal(payment)?(failed|declined)|failedrenewal|paymentfailed/.test(q);
    const store=/googleplay|谷歌商店|appstore|苹果|iphone|安卓|android|apple|ios/.test(q);
    const paid=/已(经)?(扣|付)|扣(了|款成功|费成功)|续费成功|已入账|扣掉|被扣|charged|renewed/.test(q);
    const stop=/关(掉|闭)?(自动)?续费|停(止)?(自动)?续费|取消.{0,13}(订阅|续费)|(订阅|续费).{0,8}取消|cancel.{0,12}(subscription|plan|renewal)|(?:turnoff|stop|disable)auto(?:matic)?renew|unsubscribe/.test(q);
    const hold=/待处理|待入账|冻结款|pending/.test(q);
    const suspend=/临时停用|暂时停用|临时封禁|停用期间|(?:24|48)小时封禁|suspension|suspended|temporaryban/.test(q);
    const notice=/警告|警示|warning/.test(q);
    const appeal=/封号|误封|解封|被封|关闭邮件|关闭通知|账号关闭|被停用|账号停用|deactivated|accountclosed|申诉链接|无反代|账号被盗|deactivation|accountban|banned|appeal|accountdisabled/.test(q);
    const duplicate=/重复(扣款|缴费|付费|订阅)|扣(款|了|费)?(两|2)次|两笔扣款|双扣|(?:charged|billed)(?:me)?twice|doublecharg|duplicate(?:subscription)?charg|chargedme(?:eventhoughicancelled|aftericancel)/.test(q);
    const notApproved=/付款未获批|付款未被批准|支付未获批|付款不被批准|payment(?:was)?notapproved/.test(q);
    let intent;
    if(duplicate)intent='duplicate-charge';
    else if(notApproved&&!charged&&!/3ds|authenticate|验证|declined|被拒/.test(q))intent='payment-not-approved';
    else if(q==='supportopenaicom'||((suspend||notice)&&!refund))intent='account-notice';
    else if((renew||stop||store||/账单|发票|invoice/.test(q))&&(unpaid||hold||failed&&(store||stop||/忘|自动|renewal/.test(q))))intent='renewal-unpaid';
    else if(!renew&&!stop&&/余额不足/.test(q)&&/信用卡|银行卡|支付|付款/.test(q))intent='card-declined';
    else if(renew&&(refund||paid||/忘(记|了)?(关|取消)|自动扣(款|费)|forgottocancel/.test(q)))intent='renewal-refund';
    else if(refund||/误扣费|误扣款/.test(q))intent='refund';
    else if(stop||/(无法访问|无法登录|登不进|被封|停用|封号).{0,12}(还在扣|续费|扣钱|扣款)/.test(q))intent='cancel-access';
    else if(appeal)intent='account-appeal';
    else if(/转人工|人工客服|真人客服|客服邮箱|联系客服|怎么联系|发邮件|supportopenai|supportemail|人工支持|工单|humansupport|talkto(?:a)?human|reach(?:a)?human|speakto(?:a)?person|humanagent|contactsupport|contactopenai|supportticket/.test(q))intent='contact-human';
    // 助手或供应商名称只作线索。没明确要求切回官方时，具体报错优先。
    const restorePurchase=/(?:恢复|找回)(?:订阅|会员)|restore(?:my)?subscription/.test(q)&&!/ccswitch|中转|api|codex/.test(q);
    const backToOfficial=!restorePurchase&&/切回直连|(?:取消|关闭|停用|关掉|退出|断开|不用|不走|去掉)中转|(?:恢复|换回|回到|改回|切回|切换到|改成|换成|改用|换回到)(?:chatgpt|官方|官网|订阅|账号登录|会员)|from(?:an)?(?:apikey|relay).*(?:subscription|chatgpt|official)|(?:switch|goback|return)(?:back)?to(?:chatgpt|official)|(?:remove|disable|stopusing)(?:relay|customprovider)/.test(q);
    const relay=/ccswitch|中转站|apikeybaseurl|openai官方直连|openai官方登录|openaiofficial/.test(q);
    const viaTool=relay||q.includes('workbuddy');
    const reconnecting=/重连|重新连接|reconnecting|websocket/.test(q)||/[1-5]\s*\/\s*5/.test(raw.normalize('NFKC'));
    const busy=busyRetry(raw);
    const startProblem=/闪退|无法启动|启动不了|打不开codex|codex打不开|wontopen|crash(?:es)?(?:onstartup)?/.test(q);
    const extension=/插件|扩展|vscode|extension|3221225477|0xc0000005/.test(q);
    const sendFailure=/waitingfornetwork|errorsendingrequest|等待网络|发送请求(?:时出错|时发生错误|失败)/.test(q);
    // The last explicit error is more specific than a generic "waiting for network" banner.
    let sendCause;
    if(sendFailure||hasBusy(q)){
      const status=raw.normalize('NFKC');
      if(q.includes('tokenexchangefailed'))sendCause='cli-auth';
      else if(/(?:incorrect|invalid)apikey/.test(q))sendCause='api-key';
      else if(/(?:^|\D)401(?!\d)/.test(status)||q.includes('unauthorized'))sendCause=apiAuth?'api-key':'codex-401';
      else if(q.includes('insufficientquota'))sendCause='api-quota';
      else if(!appLimit&&(/(?:^|\D)429(?!\d)/.test(status)||q.includes('ratelimitexceeded')))sendCause='api-rate';
      else if(hasBusy(q)&&appLimit)sendCause='app-limit';
      else if(hasBusy(q)&&limited(q))sendCause='usage';
      else if(hasBusy(q)&&!sendFailure&&endedStream(q))sendCause='stream';
    }
    const concreteError=sendFailure||reconnecting||startProblem||/401|403|404|429|atcapacity|unauthorized|invalidapikey|额度|降智|56luna|codexclipath|invalidtransport|登录失败|无法登录|用量/.test(q);
    const hits=[];
    for(const {issue,words,products} of candidates){
      const same=products.includes(product);
      let score=0;
      if(hint&&!rest&&same)score=25;
      for(const term of words){
        if(term===q || (same&&term===rest))score=Math.max(score,2000+term.length);
        else if(term.includes(q)||(rest.length>1&&term.includes(rest)))score=Math.max(score,75+Math.round(25*(rest||q).length/term.length));
        else if(term.length>=2&&q.includes(term)){
          if(/^\d{3}$/.test(term)&&!new RegExp('(^|[^0-9])'+term+'([^0-9]|$)').test(raw))continue;
          score=Math.max(score,120+Math.min(42,term.length)*5);
        }
      }
      // 同时出现重连次数和最终错误时，优先最后的错误性质。
      if(issue.id==='capacity'&&(busy||/(atcapacity|容量上限|容量已满|模型已满|模型满载)/.test(q)))score+=500;
      // 发送前连接本机、发送后倒数重试，以及下载时的“上传状态”提示容易被通用词盖过。
      if(issue.id==='local-reconnect'&&/连接到?(?:这台电脑|这台计算机|此电脑|此计算机|本机)|reconnect(?:ing)?to(?:thiscomputer|thispc)|worklocalstuck/.test(q))score+=650;
      if(issue.id==='download'&&/无法获取.*上传状态|failedtogetuploadstatus/.test(q))score+=600;
      if(issue.id==='startup'&&/(桌面版|桌面端|客户端|windowsapp|desktopapp).{0,10}(打不开|启动不了|wontopen|notopening|notlaunching)/.test(q))score+=450;
      if(score&&q.includes('401')){
        if(apiAuth&&issue.id==='api-key')score+=420;
        if(!apiAuth&&issue.id==='codex-401')score+=220;
      }
      if(issue.id==='app-limit'&&appLimit)score+=500;
      if(issue.id==='api-rate'&&score&&q.includes('429')&&!appLimit)score+=45;
      if(issue.id==='payment-auth'&&payment&&/验证|认证|弹窗|弹出|authentication|authenticate|verification|3ds|3dsecure/.test(q))score+=420;
      if(issue.id==='card-declined'&&payment&&/被拒|拒付|不支持|拒绝|declined|rejected|doesnotsupport/.test(q))score+=400;
      if(issue.id==='paid-pending'&&charged)score+=460;
      if(issue.id==='subscription'&&restorePurchase&&!intent)score+=750;
      if(issue.id==='codex-official'&&!intent){
        if(backToOfficial||(!concreteError&&relay))score+=820;
        else if(viaTool&&concreteError)score=0;
      }
      if(viaTool&&!intent&&!backToOfficial){
        if(startProblem&&issue.id===(extension?'extension-crash':'startup'))score+=390;
        if(reconnecting&&!busy&&issue.id==='reconnect'&&!/401|429|atcapacity/.test(q))score+=370;
      }
      if(issue.id==='agents'&&/agentsmd/.test(q)&&/忽略|没照做|不听|不按|不生效|不遵|ignor|notfollow/.test(q))score+=1000;
      if(issue.id==='codex-quality'&&(/降智|降质|变笨|偷懒|不按指令|不听指令|质量下降|56luna|runtimesourceoverride|codexrollback|downgradecodex/.test(q)||/(?:^|[^0-9])0\.(?:177\.4|180\.0-alpha)(?!\d)/i.test(raw)))score+=750;
      if(issue.id==='work-cli'&&q.includes('codexclipath')&&!q.includes('invalidtransport'))score+=520;
      if(issue.id==='extension-crash'&&/3221225477|0xc0000005/.test(q))score+=520;
      if(issue.id==='api-quota'&&/(insufficientquota|spendlimitexceeded|creditbalanceexhausted|organizationusagelimitexceeded)/.test(q))score+=520;
      if(issue.id==='api-rate'&&/(ratelimitexceeded|slowdown)/.test(q))score+=400;
      if(issue.id==='api-model'&&q.includes('modelnotfound'))score+=500;
      if(issue.id==='invalid-transport'&&q.includes('invalidtransport'))score+=450;
      if(sendCause&&issue.id===sendCause)score+=550;
      if(issue.id==='reconnect'&&score&&!sendCause&&
        (q.includes('reconnecting')||q.includes('streamdisconnectedbeforecompletionerrorsendingrequest')))score+=165;
      if(!intent&&issue.id==='subscription'&&/^(appstore|googleplay|苹果|ios|安卓|android|iphone)$/.test(rest))score+=300;
      if(issue.id===intent)score+=duplicate?2600:850;
      if(score)hits.push({issue,score:score+(same?24:0)});
    }
    return hits.sort((a,b)=>b.score-a.score).map(h=>h.issue);
  }
  function suggest(item,query){
    if(!item||!query)return 0;
    const q=clean(query);
    if(item.id==='local-reconnect')return targetPlan(item,q);
    if(item.id==='reconnect'&&busyRetry(query))return 2;
    if(item.id==='capacity'&&/所有模型|每个模型|换了?模型(也|仍)|allmodels|everymodel|afterswitchingmodels/.test(q))return 1;
    if(item.id==='payment-not-approved'){
      if(/已扣款|有扣款|已入账|pendingcharge|haveacharge|alreadypaid|charged/.test(q))return 1;
      if(/被拒|declined/.test(q))return 2;
      if(/3ds|验证|authenticate/.test(q))return 3;
    }
    if(item.id==='codex-official'){
      if(/workbuddy|代操作|不会命令行|无需命令|帮我操作|withoutaterminal|nocommandline|doitforme/.test(q))return 0;
      if(/ccswitch|openaiofficial|直连|聚合|路由模式|接管|directmode|restorepreset/.test(q))return 1;
      if(/命令行|手动|环境变量|启动脚本|终端|powershell|terminal|commandline|environmentvariable|manualsetup|modelprovider|openaibaseurl/.test(q))return 2;
      return 0;
    }
    if(item.id==='codex-quality'){
      if(/(?:撤销|还原|取消降级|恢复(?:新版|最新|内置|原设)|undo(?:rollback|downgrade)|restore(?:settings|latest|bundled)|removeoverride|returntolatest)/.test(q))return 2;
      if(/(?:回退|回滚|降级|01774|01800alpha|runtimesourceoverride|rollback|downgrade|chatgptcliexecutable)/.test(q))return 1;
    }
    if(item.id==='account-appeal'){
      if(/(?:没|未|无|收不到|没有收到|没有收到过)(?:有|收到|收到过)?(?:封号|停用|关闭|官方|申诉|账号关闭|任何)?(?:通知|邮件)|no(?:closure|deactivation|appeal)?(?:email|notice|notification)|never(?:got|received)(?:an?)?(?:email|notice)/.test(q))return 2;
      if(/链接.*(打不开|无法打开|失效|过期)|打不开.*(链接|邮件)|无法访问.*(链接|邮箱)|link(?:has)?(?:expired|broken|wontopen|doesntwork)|(?:cannotopen|cantopen|expired|broken)(?:appeal)?link/.test(q))return 1;
    }
    if(item.id==='account-notice'){
      if(q==='supportopenaicom')return 3;
      if(/(?:24|48)小时封禁/.test(q))return 2;
      if(/警告|warning/.test(q)&&/失效|打不开|无法访问|expired|broken|cantopen/.test(q))return 1;
      if(/停用期间|临时停用|suspension|suspended/.test(q)&&/求助|客服|联系|邮件求助|发邮件|续费|账单|邮箱|support|billing|contact|cancel|helpduring|needhelp/.test(q))return 3;
    }
    let size=0,choice=0;
    item.plans.forEach((p,n)=>{
      for(const word of p.hints||[]){
        const hint=clean(word);
        if(hint.length>size&&q.includes(hint)){size=hint.length;choice=n}
      }
    });
    return choice;
  }
  return {bilingual,index,match,suggest,clean,busyRetry,ipCheck};
})();
if(typeof module!=='undefined')module.exports=GuideSearch;
