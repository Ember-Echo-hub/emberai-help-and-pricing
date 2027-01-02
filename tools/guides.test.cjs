// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
const fs=require('node:fs'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');
const G=require('./guides.cjs'),S=require('./guide-search.cjs'),R=require('./render.cjs');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8').replace(/\r\n/g,'\n');
const data=JSON.parse(read('guides.json'));
const html=read('index.html'),index=S.index(data.issues);
const search=(q,t)=>S.match(index,q,t);
const first=(q,t)=>search(q,t)[0]?.id;

test('IP 检测仅匹配明确查询，含 IP 的网络报错仍可正常排障',()=>{
  for(const q of ['IP','我的 IP','IP 检测','ＩＰ 纯净度检测','IP查询','出口 IP','查询IP纯净度','VPN IP 风险','Check my IP','ip reputation check','IP quality'])
    assert.equal(S.ipCheck(q),true,q);
  for(const q of ['', 'zip','API','IP address blocked','VPN 无法连接','IP 纯净度检测失败','API error sending request','价格',...data.issues.flatMap(i=>[i.title,i.error])])
    assert.equal(S.ipCheck(q),false,q);
});

test('排障正文与单文件网页、离线手册和搜索规则同步',()=>{
  G.validate(data);
  assert.ok(G.embed(html,data)===html,'运行 npm run guides 同步内容');
  assert.ok(G.manual(data)===read('GUIDES.md'),'运行 npm run guides 同步手册');
  assert.ok(data.issues.length>=35);
  assert.ok(data.issues.filter(i=>i.example).length>=8);
  assert.ok(data.issues.reduce((n,i)=>n+i.plans.length,0)>=47);
  for(const i of data.issues){
    assert.ok(html.includes('id="i-'+i.icon+'"'));
    assert.equal(first(i.title),i.id,i.id);
    assert.equal(first(i.error),i.id,i.id);
    assert.ok(!i.task.includes('://'));
  }
  assert.ok(!G.dataForBrowser(data).includes('"sources"'));
  assert.ok(!G.dataForBrowser(data).includes('issuecomment-'));
});
test('中文症状、带时间的日志、大小写和混合报错能找到对应问题',()=>{
  const terms={
    '第一次发消息时总是重连五次':'reconnect','Codex 重连5次':'reconnect','Reconnecting 5/5':'reconnect','Ｒｅｃｏｎｎｅｃｔｉｎｇ　１／５':'reconnect',
    'WebSocket prewarm setup failed: request timed out':'reconnect','falling back to HTTP':'reconnect',
    'Selected model is at capacity. Please try a different model.':'capacity','模型繁忙':'capacity','opencode':'capacity',
    '12:28 Reconnecting 5/5 — Selected model is at capacity':'capacity',
    'invalid transport in mcp_servers.codex_app':'invalid-transport','0x80073D19':'sandbox','Windows 沙盒启动失败':'sandbox',
    '启动闪退':'startup','AGENTS.md不生效':'agents','打不开 Codex':'startup','computer use':'computer-use',
    '找不到新模型':'missing-model','ChatGPT一直转圈':'blank','Your access token could not be refreshed':'cli-auth',
    '文件上传失败':'upload','密码登录失败':'login','聊天记录不见了':'history','下载失败':'download',
    '2026-12-01T13:12:09Z error 401 invalid_api_key':'api-key','429 rate_limit_exceeded':'api-rate',
    '429 You exceeded your current quota':'api-quota','429 insufficient_quota':'api-quota',
    '{"error":{"type":"insufficient_quota","code":"api_key_spend_limit_exceeded"}}':'api-quota',
    'API 503 service_unavailable_error':'api-service','404 model_not_found':'api-model','403 Forbidden':'api-model'
  };
  for(const [q,id] of Object.entries(terms))assert.equal(first(q),id,q);
  assert.equal(first('xxxxxqz-no-hit'),undefined);
  assert.equal(first('   '),'reconnect');
  assert.equal(first('123456789050012345'),undefined);
  assert.ok(search('429').some(i=>i.id==='api-rate'));
  assert.ok(search('429').some(i=>i.id==='api-quota'));
});
test('发送前连接本机、发送后重连及最终错误分流，上传状态和上传失败分开处理',()=>{
  const entries=S.index(S.bilingual(data.issues,data.english).zh,data.english);
  for(const [phrase,id] of [
    ['codex正在重新连接','reconnect'],['codex一直重新连接','reconnect'],['codex一直重连','reconnect'],
    ['codex正在重新连接到这台电脑','local-reconnect'],['Work stuck on Reconnecting to this computer…','local-reconnect'],
    ['codex一直在重新连接','reconnect'],['Codex Reconnect to this PC','local-reconnect'],['ChatGPT Work Send is disabled','local-reconnect'],
    ['无法连接到本机','local-reconnect'],['ChatGPT Windows 打不开','startup'],['无法加载对话','something-wrong'],
    ['Reconnecting 5/5: Selected model is at capacity. Please try a different model.','capacity'],
    ['所选模型已满，换模型仍失败','capacity'],['ChatGPT打不开','blank'],['ChatGPT桌面版打不开','startup'],
    ['ChatGPT Windows app not opening','startup'],['登录后反复跳回登录页','login'],
    ['Failed to get upload status for /mnt/data/report.pdf','download'],['无法获取文件的上传状态','download'],
    ['文件上传失败或达到上限','upload'],['API 429 insufficient_quota','api-quota'],['429 rate_limit_exceeded','api-rate']
  ])assert.equal(S.match(entries,phrase)[0]?.id,id,phrase);
  const capacity=entries.find(e=>e.issue.id==='capacity').issue;
  for(const q of ['换模型仍然失败','所有模型都满了','even after switching models'])assert.equal(S.suggest(capacity,q),1,q);
});
test('新问题支持直接贴错误原文、错误码和日常说法',()=>{
  const groups={
    'card-declined':['Your card has been declined','does not support this type of purchase','Your card does not support this type of purchase.',
      '银行卡不支持这种购买','银行卡被拒','续费失败','循环扣款','信用卡付款失败','Your credit card was declined. Try paying with a debit card instead.'],
    'payment-auth':['We are unable to authenticate your payment method.','付款验证打不开','为什么付款没有验证码','3D Secure authentication failed',
      '支付页面弹不出验证','银行卡支付没有弹窗','3ds认证失败','信用卡无法验证','付款验证页打不开'],
    'paid-pending':['扣款了但没开通 Plus','预授权','扣了1美元','扣款后没开通','付款了为什么还是 Free','会员没到账',
      '付费后没有plus','ChatGPT扣款了却没开通','付过钱但还是免费版','购买Plus没有生效','Charged but still on Free'],
    'subscription':['换设备后订阅没了','换手机会员没了','订阅没了','恢复购买','App Store','Google Play'],
    'codex-401':['401 Unauthorized','Codex 401','Codex 提示 401 未授权','Reconnecting 5/5 401 Unauthorized',
      'unexpected status 401 Unauthorized: Your token has expired. Please try signing in again.'],
    'app-limit':['429 / App usage limit','第三方工具提示额度用完但 Codex 还能用','App usage limit','第三方没有额度了','opencode 429',
      'App usage limit reached','app_usage_limit_exceeded','OpenCode 提示额度用完但网页能用','ChatGPT 设置里调高应用额度上限'],
    'extension-crash':['VSCode打开就崩溃','code=3221225477','0xc0000005','Windows 扩展闪退','Windows Codex 插件一闪而过',
      'Codex 运行时发生错误 (code=3221225477, signal=null). Most recent error: None','chatgpt.runCodexInWindowsSubsystemForLinux'],
    'work-cli':['CODEX_CLI_PATH','Work 模式找不到 CLI','Managed execution requires a usable CODEX_CLI_PATH','Work切换本地模式','Work 无法运行命令'],
    'api-key':['API 401 Unauthorized','OpenAI API error 401 Unauthorized','401 unauthorized error invalid_api_key'],
    'api-rate':['429','API 429','HTTP 429','429 rate_limit_exceeded','429 Too Many Requests'],
    'api-quota':['429 insufficient_quota','429 quota exceeded','API credit_balance_exhausted']
  };
  for(const [id,queries] of Object.entries(groups))for(const q of queries)assert.equal(first(q),id,q);
  assert.equal(first('401 Unauthorized','API'),'api-key');
  assert.equal(first('401 Unauthorized','Codex'),'codex-401');
  assert.equal(first('429','Codex'),'app-limit');
  assert.equal(first('429','API'),'api-rate');
  assert.equal(first('扣款了但没开通 Plus','Codex'),undefined);
  assert.equal(first('CODEX_CLI_PATH','ChatGPT'),undefined);
  assert.equal(first('Invalid transport in mcp_servers.codex_app CODEX_CLI_PATH'),'invalid-transport');
  for(const id of ['card-declined','payment-auth','paid-pending','codex-401','app-limit','extension-crash','work-cli']){
    const entry=data.issues.find(i=>i.id===id);
    assert.ok(entry.warning&&entry.refs.length>0);
    assert.deepEqual(entry.products,[['card-declined','payment-auth','paid-pending'].includes(id)?'ChatGPT':'Codex']);
    assert.equal(first(entry.title,entry.products[0]),id);
  }
});
test('文字版保留提醒、每个分支的操作、代码用途和恢复结果',()=>{
  const manual=G.manual(data);
  assert.ok(manual.includes('`%USERPROFILE%\\.codex`'));
  const plain=manual.replaceAll('`','');
  for(const issue of data.issues){
    assert.ok(manual.includes(issue.lead));
    if(issue.warning)assert.ok(manual.includes('**注意**　'+issue.warning));
    for(const p of issue.plans){
      for(const [title,body] of p.steps)assert.ok(plain.includes('**'+title+'**　'+body));
      if(p.snippet)assert.ok(manual.includes(p.snippet.purpose));
      assert.ok(manual.includes((issue.support?'**怎么确认结果**　':'**怎么算修好了**　')+p.check));
    }
  }
});
test('只按明确的分支词定位操作，手动选择保留全部选项',()=>{
  for(const [q,id,n] of [['没有系统代理','reconnect',1],['10061','reconnect',2],['Codex browser (legacy)','capacity',2],
    ['每个模型都报错','capacity',1],['Google Play','subscription',2],['安卓恢复购买','subscription',2],['文件上传次数','upload',1],['403','api-model',1],['Windows 沙盒启动失败','sandbox',1]]){
    const item=search(q)[0];
    assert.equal(item?.id,id,q);
    assert.equal(S.suggest(item,q),n,q);
  }
});
test('各个分类都可检索，实机记录按验证范围标明',()=>{
  for(const topic of ['ChatGPT','Codex','API','case']){
    const expected=data.issues.filter(i=>topic==='case'?!!i.example:i.products.includes(topic));
    assert.deepEqual(search('',topic),expected);
    assert.ok(expected.length>0);
  }
  assert.equal(first('invalid transport','ChatGPT'),undefined);
  assert.equal(first('selected model is at capacity','case'),undefined);
  assert.equal(search('','case').find(i=>i.id==='missing-model').example.state,'部分验证');
});
test('拒绝断裂引用、重复编号、非安全来源及不完整操作',()=>{
  for(const mutate of [
    d=>{d.issues[0].id=d.issues[1].id},
    d=>{d.issues[0].reviewed='2026-02-30'},
    d=>{d.issues[0].plans[0].next='bad-id'},
    d=>{d.issues[0].plans[0].steps.pop()},
    d=>{d.issues[0].plans[0].steps.push(['a','b'],['c','d'])},
    d=>{d.issues[0].plans[0].check=''},
    d=>{d.issues[0].warning=' '},
    d=>{delete d.issues[0].plans[0].snippet.purpose},
    d=>{d.issues[0].plans[0].snippet.after=4},
    d=>{d.issues[0].refs=['missing-source']},
    d=>{d.sources.net[1]='http://example.org/'},
    d=>{d.issues[0].plans[0].snippet.after=7}
  ]){const copy=structuredClone(data);mutate(copy);assert.throws(()=>G.validate(copy))}
  const test=structuredClone(data);
  test.issues[0].title='</script><script>alert(1)</script>';
  const encoded=G.dataForBrowser(test);
  assert.ok(!encoded.includes('<'));
  assert.equal(JSON.parse(encoded).issues[0].title,test.issues[0].title);
});
test('排障更新和价格更新互不改写，未启用页面网络请求',()=>{
  const snap=R.readSnapshot(html);
  assert.deepEqual(R.readSnapshot(G.embed(html,data)),snap);
  assert.ok(R.embed(html,snap).includes(G.dataForBrowser(data)));
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/id="helpSearch"[^>]+autocomplete="off"[^>]+spellcheck="false"/);
  assert.doesNotMatch(JSON.stringify(data.issues),/(?:[A-Za-z]:\\{2}(?:Users|CodexData)|sk-[A-Za-z0-9_-]{20,}|[\w.+-]+@[\w-]+\.[a-z]{2,}|prodclub\.ai)/i);
});
test('人工客服、续费状态、申诉入口及购买渠道可用中文或英文精确检索',()=>{
  const topics=search('','support');
  assert.deepEqual(topics,data.issues.filter(i=>i.support));
  assert.ok(topics.length>=7&&topics.flatMap(i=>i.plans).length>=24);
  assert.equal(first('第一次发消息重连五次','support'),undefined);
  for(const [q,id,b=0] of [
    ['刚充上钱充错了还没用过想要申请退款','refund'],['买错号申请退款','refund'],['误扣费','refund'],
    ['Google Play 申请退款','refund',1],['苹果订阅退款','refund',2],['App Store 订错了','refund',2],
    ['忘关自动续费已经扣款','renewal-refund'],['忘了取消已扣费','renewal-refund'],['忘了关自动续费','renewal-refund'],
    ['谷歌商店自动续费退款','renewal-refund',1],['iPhone 续费退款','renewal-refund',2],
    ['自动续费忘记关了但是卡里没钱','renewal-unpaid'],['宽限期怎么作废订单','renewal-unpaid'],
    ['信用卡余额不足续费失败','renewal-unpaid'],['忘记关自动续费结果扣费失败','renewal-unpaid'],
    ['Past due','renewal-unpaid'],['Auto renewal failed','renewal-unpaid'],['续费还在银行待处理','renewal-unpaid',1],
    ['Apple扣款失败宽限期','renewal-unpaid',2],['Google Play 续费失败','renewal-unpaid',3],
    ['没有破甲或反代的情况下被封号如何申诉','account-appeal'],['封号申诉','account-appeal'],
    ['申诉链接无法打开','account-appeal',1],['没收到封号通知怎么办','account-appeal',2],['没收到封号邮件','account-appeal',2],
    ['账号疑似被盗','account-appeal',3],['警告邮件打不开','account-notice',1],['24小时封禁','account-notice',2],
    ['临时停用期间怎么联系客服','account-notice',3],['support@openai.com','account-notice',3],
    ['封号取消续费','cancel-access'],['取消 Apple 订阅','cancel-access',1],['Apple 订阅如何取消','cancel-access',1],['安卓取消订阅','cancel-access',2],
    ['如何联系人工客服','contact-human'],['ChatGPT support email','contact-human'],['转人工一直是机器人','contact-human',1],
    ['怎么跟进原工单','contact-human',2]
  ]){
    for(const scope of ['all','support']){
      const item=search(q,scope)[0];
      assert.equal(item?.id,id,q);
      assert.equal(S.suggest(item,q),b,q);
    }
  }
  assert.equal(first('信用卡余额不足'),'card-declined');
  assert.equal(first('银行卡续费失败'),'card-declined');
  assert.equal(first('API 额度用完','support'),undefined);
});
test('每个客服场景有对应的官方渠道，三版双语话术均可离线查阅，事实说明单独选择',()=>{
  const browser=JSON.parse(G.dataForBrowser(data)),manual=G.manual(data);
  assert.deepEqual(browser.letters,data.letters);
  assert.deepEqual(browser.clauses,data.clauses);
  const profiles={
    refund:['help','help','appleRefund'],'renewal-refund':['help','help','appleRefund'],
    'renewal-unpaid':['help','help','appleHelp','playHelp'],'account-appeal':['notice','appeal','help','activity'],
    'account-notice':['notice','appeal','notice','mail'],'cancel-access':['help','appleHelp','playHelp'],
    'contact-human':['help','thread','thread']
  };
  assert.equal(browser.channels.mail.address,'support@openai.com');
  assert.equal(browser.channels.appeal.url,'https://openai.com/form/appeal/');
  assert.equal(browser.channels.appleRefund.url,'https://reportaproblem.apple.com/');
  assert.equal(browser.channels.help.url,'https://help.openai.com/');
  assert.ok(!browser.channels.notice.url);
  for(const [id,expected] of Object.entries(profiles)){
    const item=browser.issues.find(i=>i.id===id);
    assert.ok(item.support);
    assert.deepEqual(item.plans.map(p=>p.channel),expected);
    for(const p of item.plans){
      const rule=browser.channels[p.channel],t=browser.letters[p.letter];
      if(rule.url)assert.ok(['help.openai.com','openai.com','support.apple.com','reportaproblem.apple.com','support.google.com'].includes(new URL(rule.url).hostname));
      assert.ok(manual.includes(rule.address||rule.url||rule.label));
      for(const [zh,en] of t.variants){
        assert.ok(manual.includes(zh)&&manual.includes(en));
        assert.match(zh,/人工客服/);assert.match(en,/human support agent/i);
        assert.doesNotMatch(zh+en,/https?:|@|反向代理|未使用|没有使用过|reverse proxy|bypass|haven.t used/i);
      }
    }
  }
  for(const c of Object.values(browser.clauses))for(const text of c.text)assert.ok(manual.includes(text));
  assert.equal((manual.match(/<details><summary>[^<]*展开中英文话术<\/summary>/g)||[]).length,browser.issues.filter(i=>i.support).flatMap(i=>i.plans).length);
  for(const mutate of [
    d=>d.issues.find(i=>i.support).plans[0].channel='https://example.org/',
    d=>d.issues.find(i=>i.support).plans[0].letter='unknown',
    d=>d.letters.unpaid.variants[1][0]='没有请求',
    d=>d.letters.unpaid.variants[2][1]='missing the request',
    d=>d.letters.closure.variants[1]=d.letters.closure.variants[0],
    d=>delete d.clauses.unused
  ]){const copy=structuredClone(data);mutate(copy);assert.throws(()=>G.validate(copy))}
});

test('双语共用错误、命令、客服渠道与分支顺序，搜索不依赖页面语言',()=>{
  const {issues,english}=JSON.parse(G.dataForBrowser(data));
  const {zh,en}=S.bilingual(issues,english);
  const records=S.index(zh,english);
  assert.deepEqual(en.map(i=>i.id),zh.map(i=>i.id));
  en.forEach((i,n)=>{
    const original=zh[n];
    for(const query of [i.title,original.title,i.error,...i.aliases])
      assert.equal(S.match(records,query)[0]?.id,i.id,query);
    assert.equal(i.error,original.error);
    assert.equal(i.plans.length,original.plans.length);
    i.plans.forEach((p,b)=>{
      const old=original.plans[b];
      for(const key of ['letter','channel','mailHelp','next'])assert.equal(p[key],old[key]);
      assert.equal(p.snippet?.after,old.snippet?.after);
      if(old.snippet&&!/\p{Script=Han}/u.test(old.snippet.value))assert.equal(p.snippet.value,old.snippet.value);
      for(const field of [p.label,p.steps,p.check,p.extra,p.snippet,p.alternative])
        if(field)assert.doesNotMatch(JSON.stringify(field),/\p{Script=Han}/u);
    });
  });
  for(const [query,id,b=0] of [
    ['I paid for Plus but still see Free','paid-pending'],['Google Play refund','refund',1],
    ['forgot to cancel and was charged on Google Play','renewal-refund',1],['refund wrong plan Apple','refund',2],
    ['account deactivated no email','account-appeal',2],['account closed with no notice','account-appeal',2],
    ['suspended and need help','account-notice',3],['cancel subscription on Apple','cancel-access',1],
    ['API 401','api-key'],['model picker','missing-model'],['read only','read-only'],
    ['can’t log in','login'],['contact a human','contact-human'],
    ['Codex 降智','codex-quality'],['5.6 Luna','codex-quality'],['0.177.4','codex-quality',1],
    ['0.180.0-alpha','codex-quality',1],['runtimeSource=override','codex-quality',1],
    ['gpt 5.6 luna rollback','codex-quality',1],['撤销回退 0.177.4','codex-quality',2],
    ['restore latest','codex-quality',2],['取消降级','codex-quality',2],['CODEX_CLI_PATH','work-cli']
  ]){
    const item=S.match(records,query)[0];
    assert.equal(item?.id,id,query);
    assert.equal(S.suggest(item,query),b,query);
    assert.equal(S.suggest(en.find(i=>i.id===id),query),b,query);
  }
});
test('回退提示词区分终端与桌面端，保存原值并允许单独恢复',()=>{
  const doc=G.manual(data);
  const {zh,en}=S.bilingual(data.issues,data.english);
  for(const items of [zh,en]){
    const issue=items.find(i=>i.id==='codex-quality');
    assert.deepEqual(issue.products,['Codex']);
    assert.ok(!issue.example);
    const [check,rollback,restore]=issue.plans.map(p=>p.snippet.value);
    assert.doesNotMatch(check,/npm install/);
    for(const item of ['npm install -g @openai/codex@0.177.4','codex --version','codex.exe','codex.cmd',
      'CODEX_CLI_PATH','chatgpt.cliExecutable','model_reasoning_effort','"high"','runtimeSource=override',
      'AGENTS.md','DO NOT send optional commentary.'])assert.ok(rollback.includes(item),item);
    assert.match(restore,/CODEX_CLI_PATH/);
    assert.match(restore,/npm install -g @openai\/codex@latest/);
    if(items===zh)for(const prompt of [check,rollback,restore])assert.ok(doc.includes('   ~~~\n   '+prompt.replaceAll('\n','\n   ')+'\n   ~~~'));
  }
});
test('缺失英译、错误的代码复制内容或不对应的英文步骤会阻止发布',()=>{
  for(const mutate of [
    d=>delete d.english.reconnect,
    d=>d.english.login.plans.pop(),
    d=>d.english.capacity.title='未翻译',
    d=>d.english['codex-quality'].plans[1].steps.pop(),
    d=>d.english.reconnect.plans[0].snippet.value='replacement',
    d=>delete d.clauses.noProxy.labelEn,
    d=>d.english.refund.plans[0].check=''
  ]){
    const copy=structuredClone(data);
    mutate(copy);
    assert.throws(()=>G.validate(copy));
  }
});


test('每道题都有处理判断，双语完整提示词与手动操作、客服话术分开',()=>{
  const doc=G.manual(data),browser=JSON.parse(G.dataForBrowser(data));
  const ids=data.issues.filter(i=>data.agents[i.id].via).map(i=>i.id);
  assert.deepEqual(Object.keys(browser.agentCards),ids);
  assert.ok(ids.length>=31);
  assert.equal((doc.match(/<summary>复制完整提示词 · /g)||[]).length,ids.length);
  for(const i of data.issues){
    const a=data.agents[i.id],cards=browser.agentCards[i.id];
    if(!a.via){
      assert.ok(!cards);
      assert.equal(a.kind,i.support?'support':'manual');
      continue;
    }
    assert.equal(cards.length,i.plans.length);
    assert.ok(doc.includes(cards[0].prompt[0]),i.id+' 手册未同步');
    cards.forEach((c,n)=>{
      assert.deepEqual(c,G.agentCard(data,i,n));
      assert.match(c.via,/^(codex|workbuddy)$/);
      assert.doesNotMatch(JSON.stringify(c),/undefined|\[object Object\]|sk-[\w-]{20,}|prodclub\.ai|[A-Za-z]:\\{2}(?:Users|CodexData)/i);
      assert.doesNotMatch(c.prompt[1]+c.title[1],/\p{Script=Han}/u);
      assert.match(c.prompt[0],/\p{Script=Han}/u);
      for(const lang of [0,1]){
        const p=c.prompt[lang],item=lang?data.english[i.id]:i;
        if(a.restore?.plan===n+1){
          assert.equal(p,item.plans[n].snippet.value);
          continue;
        }
        for(const fragment of [item.title,item.plans[n].label,i.plans[n].error||i.error,...a.actions.map(x=>x[lang]),a.check[lang]]){
          if(fragment)assert.ok(p.includes(fragment),i.id+'/'+n);
        }
        assert.match(p,lang?/Back up settings/:/备份原值/);
        assert.match(p,lang?/how to undo/:/撤销方法/);
      }
    });
  }
  for(const k of ['usage','app-limit','card-declined','paid-pending','history','subscription'])assert.ok(!browser.agentCards[k]);
  for(const k of ['reconnect','capacity','codex-quality','extension-crash','api-key'])assert.equal(browser.agentCards[k][0].via,'codex');
  for(const k of ['codex-official','codex-401','startup','invalid-transport','cli-auth'])assert.equal(browser.agentCards[k][0].via,'workbuddy');
});

test('中转、CC Switch、WorkBuddy 和手动配置能落到同一题的正确分支',()=>{
  const lib=S.bilingual(data.issues,data.english),records=S.index(lib.zh,data.english);
  for(const [q,n] of [
    ['中转站',0],['workbuddy',0],['让 WorkBuddy 把 CC Switch 切回官方',0],
    ['从 API Key 改回会员',0],['API Key + Base URL',0],['Login with ChatGPT',0],['从 API Key 切回 ChatGPT',0],['Codex 怎么换回官方订阅登录',0],['switch from API key to subscription',0],
    ['CC Switch',1],['CCSwitch 切回官方',1],['OpenAI Official',1],['CC Switch 路由接管怎么关',1],
    ['openai_base_url',2],['终端切回官方',2],['手动清理中转配置',2],['remove relay environment variables',2]
  ]){
    const item=S.match(records,q)[0];
    assert.equal(item?.id,'codex-official',q);
    for(const items of [lib.zh,lib.en])assert.equal(S.suggest(items.find(i=>i.id===item.id),q),n,q);
  }
  for(const [q,k] of [['401 Unauthorized','codex-401'],['API 401 invalid_api_key','api-key'],['API 429','api-rate'],
    ['无反代被封号','account-appeal'],['WorkBuddy 429 App usage limit','app-limit'],
    ['新手机怎么恢复订阅','subscription'],['换手机恢复会员','subscription'],['用 CC Switch 时 5/5','reconnect'],
    ['WorkBuddy 修复闪退','startup'],['WorkBuddy 修复 VS Code 闪退','extension-crash'],['CC Switch 的 Codex 重连5次怎么修复','reconnect'],
    ['WorkBuddy 帮我修复 Codex 401','codex-401'],['CC Switch API 401 invalid_api_key','api-key'],['Work 找不到 CLI','work-cli']])
    assert.equal(S.match(records,q)[0]?.id,k,q);
});

test('切回订阅会查服务商和登录状态，版本回退与恢复不会混用',()=>{
  const cards=JSON.parse(G.dataForBrowser(data)).agentCards;
  for(const card of cards['codex-official']){
    for(const p of card.prompt){
      for(const term of ['CC Switch','OpenAI Official','CODEX_HOME','config.toml','model_provider','base_url','OPENAI_BASE_URL',
        'OPENAI_API_KEY','env_key','codex login status','codex logout','codex login','auth.json','ChatGPT','OK'])assert.ok(p.includes(term),term);
      assert.doesNotMatch(p,/\b(?:rm -rf|Remove-Item|setx|del auth)\b/i);
    }
    assert.match(card.prompt[0],/保留全局值/);
    assert.match(card.prompt[1],/Keep shared keys intact/);
  }
  const [check,compare,restore]=cards['codex-quality'];
  for(const p of [...check.prompt,...compare.prompt]){
    for(const term of ['CODEX_CLI_PATH','0.177.4','codex.exe','codex.cmd','runtimeSource=override',
      'model_reasoning_effort','chatgpt.cliExecutable','AGENTS.md','DO NOT send optional commentary.'])assert.ok(p.includes(term),term);
  }
  for(const p of restore.prompt)assert.doesNotMatch(p,/@openai\/codex@0\.177\.4|DO NOT send optional commentary/);
  assert.ok(cards.reconnect.every(c=>c.prompt.every(p=>['respect_system_proxy = true','system_proxy_fallback = true','NO_PROXY'].every(k=>p.includes(k)))));
});

test('拒绝缺项、错误分派、无英文操作、将客服及个人事务错误委托的修改',()=>{
  for(const mutate of [
    d=>delete d.agents.blank,
    d=>d.agents.reconnect.via='unknown',
    d=>d.agents.reconnect.actions[0][1]='',
    d=>d.agents['codex-quality'].restore.plan=9,
    d=>d.agents['codex-official'].title[1]='中文',
    d=>d.agents.refund=d.agents.reconnect,
    d=>d.agents.history.via='codex',
    d=>d.agents['fake-id']={kind:'manual'}
  ]){
    const copy=structuredClone(data);mutate(copy);assert.throws(()=>G.validate(copy));
  }
});

test('中英文搜索区分未批准、银行拒付、扣款未生效和重复订阅',()=>{
  const combined=S.index(data.issues,data.english);
  const cases={
    'payment-not-approved':['付款未获批准','chatgpt plus payment was not approved'],
    'duplicate-charge':['chatgpt charged me twice','重复扣款','charged twice on web and apple'],
    subscription:['chatgpt plus not showing in app','恢复购买'],
    reconnect:['codex reconnecting五次','codex reconnecting 5/5'],
    'card-declined':['chatgpt 银行卡被拒绝','chatgpt card declined','ChatGPT was declined by bank'],
    refund:['chatgpt refund request','chatgpt退款要多久'],
    capacity:['codex selected model is at capacity'],
    'invalid-transport':['codex invalid transport'],
    'paid-pending':['付款未获批准 已经扣款但没开通','paid but still free'],
    'payment-auth':['付款未获批准 3DS']
  };
  for(const [id,phrases] of Object.entries(cases))for(const query of phrases)
    assert.equal(S.match(combined,query)[0]?.id,id,query);
  const item=data.issues.find(i=>i.id==='payment-not-approved');
  assert.equal(S.suggest(item,'付款未获批准 已扣款'),1);
  assert.equal(S.suggest(item,'payment was not approved but I have a charge'),1);
  assert.equal(S.suggest(item,'Payment declined'),2);
  assert.equal(S.suggest(item,'3DS'),3);
});

test('“等待网络”和发送失败原文单独或合并搜索，都打开第四组步骤，保留更具体的最终错误',()=>{
  const input='Reconnecting... waiting for network\nConnection failed: error sending request';
  const cases=[input,input.toLowerCase().replace('\n',' '),...input.split('\n'),
    'Codex Reconnecting… waiting for network','error sending request','Waiting for network after send',
    'Codex 卡在等待网络','连接失败：发送请求时出错','Codex 正在等待网络','发送请求失败',
    'Codex stuck on waiting for network but browser works','Stream disconnected before completion: error sending request'];
  const paired=S.bilingual(data.issues,data.english);
  for(const db of [index,S.index(paired.zh,data.english),S.index(paired.en,data.english)]){
    for(const str of cases){
      const top=S.match(db,str)[0];assert.equal(top?.id,'reconnect',str);
      assert.equal(S.suggest(top,str),3,str);
      assert.equal(top.plans[3].error,input);
      assert.match(top.plans[3].steps[0][1],/error sending request/);
    }
    for(const [q,expected] of [
      [input+'\n401 Unauthorized','codex-401'],['API key '+input+' 401','api-key'],
      [input+' 429 Too Many Requests','api-rate'],[input+' 429','api-rate'],[input+' 401','codex-401'],
      [input+' 429 insufficient_quota','api-quota'],[input+' 4017','reconnect'],[input+' Selected model is at capacity','capacity'],
      ['Token exchange failed: error sending request for url','cli-auth'],
      ['error sending request invalid API key','api-key'],
      ['Reconnecting to this computer...','local-reconnect'],['Stream disconnected before completion','stream'],
      ['Codex 重连 5/5 降智','codex-quality']
    ])assert.equal(S.match(db,q)[0]?.id,expected,q);
  }
});
