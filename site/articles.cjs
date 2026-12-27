'use strict';
const P=require('../tools/prices.cjs');
const R=require('../tools/render.cjs');
const S=require('./listings.cjs');
const {troubleshooting}=require('./troubleshooting.cjs');

function articles({t,esc,tool,builder,items,link,external,snap,isEn,source,asset}){
  const h=(id,name,body)=>'<section class="chapter" id="'+id+'"><h2>'+esc(name)+'</h2>'+body+'</section>';
  const p=s=>'<p>'+s+'</p>';
  const note=(s,cls='notice')=>'<p class="'+cls+'">'+s+'</p>';
  const button=(url,text)=>'<a class="primary" href="'+esc(url)+'">'+esc(text)+' <span aria-hidden="true">→</span></a>';
  function copy(value,label){
    return '<div class="copyBox"><div><b>'+esc(label)+'</b><button class="copy" type="button" hidden>'+t('复制','Copy')+'</button></div><pre><code>'+esc(value)+'</code></pre></div>';
  }
  const table=(cols,rows)=>'<div class="tableWrap"><table><thead><tr>'+cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr>'+r.map((x,i)=>'<td data-col="'+esc(cols[i])+'">'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  function steps(id,index,overrides={}){
    const plan=items.get(id).plans[index];
    let body='<ol class="steps">';
    plan.steps.forEach(([name,detail],i)=>{
      if(overrides[i])detail=overrides[i];
      body+='<li><strong>'+esc(name)+'</strong>'+p(esc(detail));
      if(plan.snippet?.after===i+1)body+=copy(plan.snippet.value,plan.snippet.type)+p(esc(plan.snippet.purpose));
      body+='</li>';
    });
    body+='</ol>'+note('<b>'+t('核对结果','Check the result')+'</b> '+esc(plan.check),'check');
    if(plan.extra?.length)body+='<details><summary>'+t('还有问题？','Still stuck?')+'</summary>'+plan.extra.map(s=>p(esc(s))).join('')+'</details>';
    return body;
  }
  function branches(id,resolve){
    return items.get(id).plans.map((plan,n)=>h('case-'+(n+1),plan.label,steps(id,n)+(resolve?resolve(n):''))).join('');
  }
  const official=()=>external('https://chatgpt.com/pricing/',t('查看 ChatGPT 官方套餐','View official ChatGPT plans'));
  const billingLimit=()=>note(t('先核对服务支持范围、发卡地和账户资格。价格表不能证明可以在某地购买。','Check service availability, the card issuer’s region and your account eligibility. A price listing does not establish eligibility.')+' '+external('https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories',t('支持清单','Supported regions')));
  function calculator(){
    return '<div class="calc" hidden><label>'+t('含税金额','Amount including tax')+'<input inputmode="decimal" id="gross" type="number" min="0" step="any" placeholder="—"></label>'+
      '<label>'+t('已知税率（%）','Known tax rate (%)')+'<input inputmode="decimal" id="tax-rate" type="number" min="0" max="100" step="any" placeholder="—"></label>'+
      '<div><span>'+t('估计未税金额','Before tax, estimated')+'</span><output id="net-value" for="gross tax-rate">—</output></div></div>'+
      p(t('未税估算 = 含税金额 ÷（1 + 税率）。仅在确认含税、税率已知且没有额外费用时使用。若已明确列出未税额，直接采用，不再扣一次税。输入只在本页计算。','Divide a tax-inclusive total by 1 + the tax rate as a decimal. Only use this when the rate is known and other fees are excluded. Use an explicit pre-tax quote as given. Inputs stay on this page.'));
  }
  function snapshot(){
    if(!snap)return '';
    const all=R.list(snap,1),exact=all.filter(x=>x.kind!=='estimate'),estimate=all.length-exact.length;
    const region=new Intl.DisplayNames(isEn?'en':'zh-CN',{type:'region'});
    const price=x=>'¥'+(x.cents/100).toFixed(2);
    const low=x=>region.of(x.code)+' '+(x.kind==='estimate'?'≈ ':'')+price(x);
    const head=t('网页月付快照','Web monthly snapshot')+' · '+snap.date;
    const desc=t('同一汇率日下，含估算的样本最低为 ','Including estimates, the lowest sample is ')+low(all[0])+t('。只看明确未税价，最低为 ','. With explicit pre-tax quotes only, it is ')+low(exact[0])+t('。下表使用人民币，按原币未税金额折算。','. Converted from local pre-tax amounts to CNY.');
    const rows=all.map(x=>{
      const r=snap.regions[x.code],raw=r.plans[1],kind=t(P.labels[x.kind],{estimate:'Estimated',channel:'Processor',direct:'Explicit'}[x.kind]);
      return '<tr data-kind="'+x.kind+'"><td><a href="'+P.source(x.code)+'" target="_blank" rel="nofollow noopener noreferrer">'+esc(region.of(x.code))+'</a> '+x.code+'</td><td>'+raw[0].toLocaleString('en-US')+' '+r.currency+' '+(raw[1]==='inclusive'?t('含税','incl. tax'):t('未税','excl. tax'))+'</td><td>'+esc(kind)+'</td><td>'+(x.kind==='estimate'?'≈ ':'')+price(x)+'</td></tr>';
    });
    const info=t('明确未税 ','Explicit ')+exact.length+t(' · 估算 ',' · Estimated ')+estimate+t(' · 无未税依据 ',' · Not comparable ')+(Object.keys(snap.regions).length-all.length);
    return h('web',head,p(esc(desc))+p(esc(info)+' · '+external(P.fxSource(snap.fxDate),t('汇率 ','FX ')+snap.fxDate))+
      '<label hidden class="exact"><input type="checkbox" id="only-explicit"> '+t('只看明确未税报价','Only explicit pre-tax prices')+'</label>'+
      '<details class="prices"><summary>'+t('展开网页月价表','View web prices')+'</summary><div class="tableWrap" tabindex="0"><table id="web-prices"><thead><tr>'+
      t(['地区','原始标价','依据','未税折算'],['Region','Local list','Basis','Pre-tax']).map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div></details>'+
      button(tool('continents'),t('查看各洲高低价','Compare prices by continent')));
  }
  return {
    prompts(){
      return button(builder,t('打开提示词生成器','Open the prompt builder'))+
        h('choose',t('选一套适合你的提示词','Choose a starting point'),
          p(t('点「按职业推荐」，选择最接近你工作的职业。比如平时做报表，就选「办公人员」。还要分析数据时，打开「多选」，再加上「数据分析师」。',
            'Choose <b>By role</b> and pick the closest match. For reports, start with <b>Office staff</b>. If you also analyze the data, turn on <b>Select multiple</b> and add <b>Data analyst</b>.'))+
          p(t('想在推荐的基础上增删要求，点「调整这套提示词」。想从具体任务开始，点「自由搭配」→「按任务选」→「做文档和表格」。在「已选」里取消不需要的条目，在「自己写」里补充具体要求。','To refine the recommendation, choose <b>Customize this prompt</b>. To start with a task, choose <b>Build my own</b> → <b>By task</b> → <b>Prepare documents</b>. Remove items under <b>Picked</b> and add your own instructions under <b>Write my own</b>.'))+
          copy(t('- 每月汇总销售额时，按订单号去重。把重复订单单独列出，并核对各地区小计之和与总额是否一致。','- For monthly sales reports, count each order ID once. List duplicate orders separately and check that regional subtotals add up to the grand total.'),t('可添加到「自己写」的例子','Example for Write my own'))+
          p(t('切换中英文时，内置提示词会一起切换，你自己写的文字保持原样。','Switching languages updates the built-in prompts and keeps your own wording intact.')))+
        h('save',t('复制一次，或保存到项目里','Copy once or save for the project'),
          p(t('手机上先点「查看提示词」。临时使用时，点「复制提示词」，粘贴到 Codex，再补上本次任务和要处理的文件。','On a phone, tap <b>Preview</b> first. For a one-off task, select <b>Copy prompt</b>, paste it into Codex and add your request and the files to work on.'))+
          p(t('想长期使用，点「下载 AGENTS.md」。打开 Codex 里的项目文件夹，把文件放在最外层。有 README.md 的项目通常就放在它旁边。','For recurring tasks, choose <b>Download AGENTS.md</b>. Put the file at the top level of the project you open in Codex, usually next to README.md.'))+
          note(t('<b>已经有 AGENTS.md？</b> 先备份原文件，比较两份内容。只合并需要的条目，保留项目原有约定。','<b>Already have AGENTS.md?</b> Back it up and compare the two files. Merge the lines you need and keep existing project guidance.')))+
        h('edit',t('以后怎么改 AGENTS.md？','Edit existing instructions'),
          p(t('<b>只改一两句</b>　用记事本或 VS Code 打开项目里的 AGENTS.md，直接改写对应的句子。比如把「检查表格」改成上面的核对要求，删掉互相矛盾的旧句。','<b>For a small change</b>, open AGENTS.md in a text editor. Replace a vague line such as “Check the spreadsheet” with the specific checks above. Remove any conflicting instructions.'))+
          p(t('<b>重新搭配</b>　在生成器里点「更多操作」→「导入已有文件」。选择文件或粘贴内容，点「导入」。在「已选」里调整识别出的条目，其余文字可在「自己写」中修改。文件在本机读取，下载后核对内容再替换。','<b>To rebuild a prompt</b>, choose <b>More options</b> → <b>Import a file</b>. Choose a file or paste its contents, then select <b>Import</b>. Adjust recognized items under <b>Picked</b> and edit other text under <b>Write my own</b>. The file is read locally. Compare the download with the original before replacing it.'))+
          p(t('用 UTF-8 保存，文件名保持 <code>AGENTS.md</code>，检查末尾有没有多出 <code>.txt</code>。在同一项目里新开对话，试着问「做月报时，你会怎么处理重复订单？」','Save as UTF-8 with the exact name <code>AGENTS.md</code>. Check for an extra <code>.txt</code> extension. Start a new conversation in the same project and ask, “How will you handle duplicate orders in the monthly report?”'))+
          p('<a href="'+link('agents')+'">'+t('修改后没生效？检查文件位置和优先级','Changes missing? Check file locations and precedence')+' →</a>'))+
        h('split',t('多个项目怎么共用偏好？','Share preferences across projects'),
          p(t('在「更多操作」中选「分成两份文件」。把语言、回复习惯等通用偏好合并到个人主目录的 <code>~/.codex/AGENTS.md</code>。如果设置了 <code>CODEX_HOME</code>，就用该目录下的 AGENTS.md。','Choose <b>More options</b> → <b>Split into two files</b>. Merge shared preferences, such as response language, into <code>~/.codex/AGENTS.md</code>. If you set <code>CODEX_HOME</code>, use AGENTS.md in that directory.'))+
          p(t('月报去重方式、交付文件名等只适用于当前项目的要求，留在项目文件夹的 AGENTS.md 里。','Keep requirements specific to the project, such as how to count orders or name reports, in the project’s AGENTS.md.')));
    },
    prices(){
      const map=snap?button(tool('global'),t('打开全球比价地图','Open the world price map'))+
        p(t('地图覆盖 '+P.codes.length+' 个地区，可切换五档套餐、人民币与美元，筛选后可导出 CSV。网页报价日期为 '+snap.date+'。','Switch between five plans and CNY or USD across '+P.codes.length+' regions, then export a filtered CSV. Web prices are from '+snap.date+'.')):'';
      return map+h('basis',t('网页月费怎么看？','Read the web price'),p(esc(t(...S.webText)))+p(official()+' · '+external(S.help,t('Plus 月费说明','Plus pricing')))+billingLimit())+
        snapshot()+'<section class="chapter" id="stores">'+S.tableHTML(t)+'</section>'+
        h('estimate',t('从含税金额反推未税金额','Estimate the pre-tax amount'),calculator())+
        h('compare',t('付款之前，再核对三项','Before checkout'),p(t('用同一档套餐、同一账期、同一币种比较。汇率和发卡行费用会改变最终入账金额。已有移动端订阅时，先确认原始收据和续费状态。','Compare the same plan, term and currency. Exchange rates and issuer fees can change the statement total. Check existing store subscriptions first.'))+button(link('plans'),t('比较三个订阅入口','Compare billing channels')));
    },
    plans(){
      const headers=t(['核对项目','网页','iPhone / iPad','安卓'],['Check','Web','iPhone / iPad','Android']);
      const rows=t([
       ['购买入口','chatgpt.com 套餐页','在应用内确认 Apple 订阅','在应用内确认 Google Play 订阅'],
       ['价格依据','网页结账币种和税费','App Store 确认页','Google Play 确认页'],
       ['收据位置','设置 → 账单 → 发票','Apple 购买记录','Play 订单记录'],
       ['关闭续费','设置 → 账单 → 管理订阅','系统设置 → 姓名 → 订阅','Play → 付款和订阅 → 订阅'],
       ['个人退款','OpenAI 帮助中心','Apple 报告问题','按 OpenAI 的 Google Play 指引']
      ],[
       ['Buy','Plans at chatgpt.com','Confirm with Apple in the app','Confirm with Google Play in the app'],
       ['Price','Web checkout, currency and taxes','App Store confirmation','Play confirmation'],
       ['Receipt','Settings → Billing → Invoices','Apple purchase history','Play order history'],
       ['Stop renewal','Settings → Billing → Manage','Settings → your name → Subscriptions','Play → Payments & subscriptions → Subscriptions'],
       ['Individual refunds','OpenAI Help Center','Report a Problem at Apple','OpenAI instructions for Google Play']
      ]);
      return h('where',t('谁负责这笔账单？','Who manages the subscription?'),table(headers,rows)+note(t('以收据上的收款方为准。用手机浏览器购买仍可能由网页计费，设备类型不能单独判断渠道。','Use the provider on the receipt. A browser purchase made on a phone can still be web-billed.')))+
       h('first',t('第一次订阅','First purchase'),billingLimit()+p(t('先登录以后要使用的账号。确认套餐、币种、扣费周期、税后总额和自动续费日期，付款后保留收据并核对个人工作区。','Sign in with the account you intend to keep. Check the plan, currency, billing period, total and renewal date. After purchase, keep the receipt and verify your personal workspace.'))+p(official()))+
       h('moving',t('换手机和换平台有什么区别？','New device or new billing platform?'),p(t('换手机时直接登录原账号。要改由另一个渠道收费，先在原平台取消后续续费，等已付周期结束再改订。卸载应用不会取消订阅。','On a new device, sign in with the original account. To change who bills you, cancel at the original provider and wait for the paid period to end. Uninstalling the app does not cancel a subscription.'))+
       note(t('Apple 续费失败后仍可能重试。先核对 Apple 订阅状态，再决定是否需要新订单。','Apple may retry a failed renewal. Check the subscription in Apple settings before starting another order.'))+
       button(tool('subscription'),t('按渠道核查原订阅','Find an existing subscription')));
    },
    payment(){
      return billingLimit()+branches('payment-not-approved',i=>{
        const item=items.get('payment-not-approved').plans[i];
        return p(i===1?'<a href="'+link('paid')+'">'+t('按收据找回订阅','Check your receipt and plan')+' →</a>':button(tool(item.next),items.get(item.next).title));
      })+h('support',t('准备给客服的信息','Prepare a support message'),p(t('只填写确认过的事实，在官方窗口替换括号内容。不要发送卡号、验证码或密码。','Replace the brackets in the official support window using verified details only. Never send card numbers, one-time codes or passwords.'))+
      copy(t('我在【日期、时间和时区】通过【购买渠道】订阅时看到【提示原文】。银行记录为【无记录 / 待处理 / 已入账】，收据状态为【实际情况】。请帮我核查这笔订单是否已生成，以及下一步应联系哪一方。','At [date, time and time zone], I saw [exact error] while subscribing via [platform]. My bank shows [no record / pending / posted] and the receipt status is [details]. Could you check whether an order was created and who should review it?'),t('订单核查模板','Order review template')));
    },
    paid(){
      return h('receipt',t('先核对这笔扣款','Check the transaction first'),steps('paid-pending',0))+
        branches('subscription',i=>p(button(tool('subscription',i),t('在工具里核对这条路径','Open this path in the tool'))))+
        h('twice',t('同月扣了两次怎么办？','ChatGPT charged me twice'),steps('duplicate-charge',0)+button(tool('duplicate-charge'),t('打开重复扣款排查','Open duplicate billing checks')));
    },
    ...troubleshooting({t,esc,tool,items,link,external,h,p,note,button,copy,table,steps,source,asset}),
    transport(){
      const it=items.get('invalid-transport');
      return h('check',t('对照启动入口','Compare launch paths'),p('<code>Invalid transport · mcp_servers.codex_app</code>')+steps(it.id,0))+
        h('wsl',t('只有 WSL 项目报错','If only WSL projects fail'),p(t('保留原配置，用 Windows 本地文件夹做同样的最小测试，记录系统、应用版本、工作目录类型和错误原文。只有 WSL 失败时，单独报告环境差异，不要直接删除 MCP 配置或历史记录。','Keep the original configuration. Run the same small test in a Windows folder and record the OS, app version, workspace type and exact error. If only WSL fails, report that difference without deleting MCP configuration or history.')))+
        h('case',t('实机案例与复测范围','What the local retest covered'),note(esc(it.example.text),'check')+p(t('分别验证新任务、旧任务读取、受信工具可用性和旧任务续跑。缺少哪项测试就保留为未验证。','Check new tasks, history, trusted tools and resuming prior work separately. Mark any untested step as unverified.'))+button(tool(it.id),t('打开本机排查工具','Open the diagnostic guide')));
    }
  };
}
module.exports={articles};
