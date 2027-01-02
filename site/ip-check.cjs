'use strict';

const topic={
  path:'ip-check',
  review:'2027-01-02',
  short:['IP 检测','IP check'],
  title:['IP 纯净度检测与出口地区查询，住宅 IP 还是机房 IP？','IP reputation check and VPN exit location'],
  desc:[
    '在 ProdClub 免费检测出口地区、住宅或机房网络和代理标记。用本地工具对比两份报告的 IPv4 或 IPv6 地址，读懂信任分和风险分，排查 ChatGPT 反复验证与 Codex 重连。',
    'Check your VPN exit region and residential or datacenter IP on ProdClub. Compare two IPs locally, interpret trust scores and troubleshoot Codex reconnects.'
  ],
  comparison:['两份报告的 IP 相同吗？','Do the IP addresses match?']
};

// A route illustration, never a score or an observation of the visitor’s connection.
function route(t){
  return `<figure class="ipRoute" aria-label="${t('网站看到的是网络出口地址','Websites see the exit address')}">
    <svg viewBox="0 0 430 148" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <path d="M75 76H164M266 76H355" stroke-dasharray="3 6"/>
      <path d="m115 70 6 6-6 6m192-12 6 6-6 6" stroke-width="2.5"/>
      <g transform="translate(48 76)">
        <rect x="-25" y="-18" width="50" height="36" rx="5"/>
        <path d="M-25-7H25M-18-12h.5m5 0h.5m5 0h.5"/>
        <path d="m-2 1 12 5-6 2-2 6z" fill="currentColor"/>
      </g>
      <g transform="translate(215 76)">
        <circle r="67" opacity=".14" stroke-dasharray="2 6"/>
        <circle r="54" fill="currentColor" fill-opacity=".07" stroke-opacity=".24"/>
        <circle r="40" fill="currentColor" stroke="none"/>
        <g class="ipRoutePin" stroke-width="2.5">
          <path d="M0 21S-16 6-16-5a16 16 0 1 1 32 0C16 6 0 21 0 21Z"/>
          <circle cy="-5" r="6"/>
        </g>
      </g>
      <g transform="translate(382 76)">
        <circle r="24"/><ellipse rx="10" ry="24"/><path d="M-24 0h48M-20-13h40M-20 13h40"/>
      </g>
    </svg>
    <figcaption><span>${t('浏览器','Browser')}</span><b>${t('出口 IP','Exit IP')}</b><span>${t('目标网站','Website')}</span></figcaption>
  </figure>`;
}

const style=`
.ipPage :is(section,details,h3)[id]{scroll-margin-top:calc(var(--top) + 18px)}
.ipStartAction .ipSponsor{display:contents}
.ipPage .ipJump,.ipPage .ipDiagnosis a,.ipPage .ipQuestions a,.ipRefs a{color:var(--accent);font-weight:550;text-decoration:underline;text-underline-offset:.21em;text-decoration-thickness:1px}
.ipPage .ipJump{font-size:15px;padding:8px 0;display:inline-flex;align-items:center;gap:5px}
.ipDiagnosis a{display:table;margin-top:4px;max-width:100%;padding-block:5px;line-height:1.5}
.ipPage :is(h2,h3,summary){text-wrap:balance}
.ipCompare{margin-top:30px;border:1px solid var(--rule);background:var(--panel);border-radius:14px;padding:26px 30px}
.ipCompare [hidden]{display:none}
.ipCompare>p,.ipDiagnosis p{font-size:16px;line-height:1.75;margin:9px 0 0;color:var(--body-copy);max-width:88ch;overflow-wrap:anywhere}
.ipPair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:14px;align-items:end;margin-top:20px}
.ipPair label{font-size:14px;font-weight:600;color:var(--title);min-width:0}
.ipPair input{margin-top:8px;display:block;box-sizing:border-box;width:100%;min-width:0;height:46px;background:var(--paper);color:var(--ink);font:400 16px/1.4 var(--face);padding:0 12px;border:1px solid var(--muted);border-radius:8px}
.ipPair input:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.ipPair input[aria-invalid=true]{border:2px solid var(--ink)}
.ipPair .primary{min-height:46px;margin:0;padding-inline:24px;box-shadow:none}
.ipOptions,.ipOptions span{display:flex;align-items:center}
.ipOptions{flex-wrap:wrap;gap:0 18px;margin-top:6px}
.ipOptions span{font-size:13px;color:var(--sub);margin-right:auto;gap:6px;line-height:1.65}
.ipOptions .ico{flex:none;width:15px;height:15px}
.ipOptions button{background:none;color:var(--accent);font-family:inherit;font-size:14px;min-height:42px;padding:4px 0;cursor:pointer;border:0}
.ipOptions button:hover{text-decoration:underline;text-underline-offset:.22em}
.ipOptions button:last-child{color:var(--sub)}
#ipVerdict{margin:7px 0 0;line-height:1.75;padding:12px 16px;border-left:3px solid var(--accent);background:var(--paper);border-radius:0 6px 6px 0;font-size:15px;color:var(--title)}
.ipDiagnosis{margin-top:24px;border-top:1px solid var(--rule);padding-top:30px}
.ipDiagnosis h3{font-size:19px;margin:24px 0 0;color:var(--title);line-height:1.55}
.ipRefs{margin:34px 0 0}
.ipRefs h2{font-size:17px}
.ipRefs p{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;line-height:1.85;color:var(--sub);margin:10px 0 0}
.ipRefs p:last-child{display:block;font-size:13px}
@media(max-width:720px){
 .ipCompare{margin-top:22px;padding:19px 17px 10px}
 .ipPair{grid-template-columns:1fr;gap:14px;margin-top:14px}
 .ipOptions span{width:100%;margin-top:6px}
 .ipOptions button{min-height:44px}
 .ipCompare h2,.ipDiagnosis h2{font-size:20px}
 .ipCompare>p,.ipDiagnosis p{font-size:15px}
 .ipDiagnosis,.ipRefs{margin-inline:5px}
 #ipVerdict{margin-bottom:8px}
 .ipPage .ipJump{min-height:42px;width:100%;justify-content:center}
 .ipDiagnosis a{padding-block:10px}
}
`;

// This comparison is entirely local. Parse literal addresses only. URL is
// used as an IPv6 parser and serializer, never as a network destination.
function compareIP(left,right,details=false){
  function parse(raw){
    const text=raw.trim();
    if(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(text)){
      const octets=text.split('.');
      if(octets.some(s=>Number(s)>255||String(Number(s))!==s))return;
      return {v:4,key:octets.map(s=>Number(s).toString(16).padStart(2,'0')).join('')};
    }
    if(!/^[0-9a-f:.]{2,45}$/i.test(text)||!text.includes(':'))return;
    let key;
    try{key=new URL('http://['+text+']/').hostname.slice(1,-1)}catch{return}
    const mapped=/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(key);
    if(mapped)return {v:4,key:mapped[1].padStart(4,'0')+mapped[2].padStart(4,'0'),mapped:true};
    return {v:6,key};
  }
  // Report a few common special-use ranges. An unclassified address does
  // not establish reachability, a VPN route or a reputation score.
  function scope(value){
    if(!value)return '';
    const k=value.key;
    if(value.v===4){
      const a=parseInt(k.slice(0,2),16),b=parseInt(k.slice(2,4),16),c=parseInt(k.slice(4,6),16);
      if(a===127)return 'loopback';
      if(a===10||(a===172&&b>=16&&b<=31)||(a===192&&b===168))return 'private';
      if(a===100&&b>=64&&b<=127)return 'shared';
      if(a===169&&b===254)return 'link';
      if((a===192&&b===0&&c===2)||(a===198&&b===51&&c===100)||(a===203&&b===0&&c===113))return 'example';
      if(a===0||a>=224||(a===198&&(b===18||b===19)))return 'special';
      return '';
    }
    if(k==='::1')return 'loopback';
    if(/^f[cd][0-9a-f]{2}:/.test(k))return 'unique';
    if(/^fe[89ab][0-9a-f]:/.test(k))return 'link';
    if(k.startsWith('2001:db8:')||/^3fff:[0-9a-f]{0,3}:/.test(k))return 'example';
    if(k==='::'||/^ff[0-9a-f]{2}:/.test(k)||/^2001:2:(?:0:|:)/.test(k))return 'special';
    return '';
  }
  const a=parse(left),b=parse(right);
  function compare(){
    if(!a||!b)return !a&&!b?'both':!a?'left':'right';
    if(a.v!==b.v)return 'mixed';
    if(a.key!==b.key)return 'different';
    if(a.mapped||b.mapped)return 'mapped';
    return a.v===6?'same6':'same4';
  }
  const kind=compare();
  return details?{kind,A:scope(a),B:scope(b)}:kind;
}

function formatComparison(result,messages){
  const {kind,A,B}=result;
  if(!A&&!B)return messages[kind];
  const parts=[messages.short[kind]||messages[kind]];
  if(A&&A===B)parts.push(messages.pair+messages.ranges[A]);
  else{
    if(A)parts.push(messages.A+messages.ranges[A]);
    if(B)parts.push(messages.B+messages.ranges[B]);
  }
  parts.push(messages.exit);
  return parts.join(messages.space);
}

function startComparison(compare,format,messages){
  const block=document.getElementById('ipInputs');
  const fields=Array.from(block.querySelectorAll('input'));
  const output=document.getElementById('ipVerdict');
  function reset(){
    for(const field of fields)field.removeAttribute('aria-invalid');
    output.hidden=true;
    output.textContent='';
  }
  function run(){
    reset();
    const result=compare(fields[0].value,fields[1].value,true);
    const {kind}=result;
    const invalid=kind==='both'||kind==='left'||kind==='right';
    if(invalid){
      if(kind!=='right')fields[0].setAttribute('aria-invalid','true');
      if(kind!=='left')fields[1].setAttribute('aria-invalid','true');
      fields[kind==='right'?1:0].focus();
    }
    output.hidden=false;
    output.textContent=format(result,messages);
  }
  function clear(){
    for(const field of fields)field.value='';
    reset();
  }
  block.addEventListener('input',reset);
  block.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&fields.includes(e.target)){
      e.preventDefault();
      run();
    }
  });
  document.getElementById('ipCompare').addEventListener('click',run);
  document.getElementById('ipClear').addEventListener('click',()=>{clear();fields[0].focus()});
  document.getElementById('ipExample').addEventListener('click',()=>{
    fields[0].value='2001:db8:0:0:0:0:0:1';
    fields[1].value='2001:db8::1';
    run();
  });
  window.addEventListener('pagehide',clear);
  block.hidden=false;
}

function comparison(t,glyph){
  const hint=t('请只填 IP 地址，去掉端口、网址和斜线后的数字。','Enter just the address, without a port, URL or prefix length.');
  const messages={
    space:t('',' '),
    A:t('A 是','A is '),B:t('B 是','B is '),pair:t('两栏都是','Both entries use '),
    exit:t('要比较纯净度，请用两个检测网站实际显示的公网出口地址。','For reputation checks, compare the public exit addresses displayed by the two testing sites.'),
    short:{
      mixed:t('一份是 IPv4，另一份是 IPv6。','One address is IPv4 and the other is IPv6.'),
      same4:t('是同一个 IPv4 地址。','Same IPv4 address.'),
      same6:t('是同一个 IPv6 地址。','Same IPv6 address.'),
      mapped:t('同一个 IPv4 地址，其中有 IPv4 映射的 IPv6 写法。','Same IPv4 address, with at least one IPv4-mapped IPv6 representation.'),
      different:t('两个 IP 不同。','These are different IPs.')
    },
    ranges:{
      loopback:t('回环地址，只指向本机。','a loopback address pointing to the device itself.'),
      private:t('私有 IPv4 地址，用于内部网络。','a private IPv4 address for an internal network.'),
      unique:t('IPv6 唯一本地地址，供内部网络使用。','a unique local IPv6 address for internal use.'),
      shared:t('共享地址，常见于运营商级 NAT。','an address from shared space, often used for carrier-grade NAT.'),
      link:t('链路本地地址，仅在当前链路上使用。','a link-local address for the local link.'),
      example:t('文档示例地址，用来演示写法。','a documentation address used in examples.'),
      special:t('特殊用途地址，不适合用来判断出口信誉。','a special-use address unsuitable for an exit reputation check.')
    },
    both:t('请核对两栏。','Check both fields. ')+hint,
    left:t('请核对报告 A。','Check report A. ')+hint,
    right:t('请核对报告 B。','Check report B. ')+hint,
    mixed:t('一份是 IPv4，另一份是 IPv6。同一网络可以同时使用两种地址。请在两份报告中选同一版本再比。','One is IPv4 and one is IPv6. A network can use both. Compare two IPv4 addresses or two IPv6 addresses before comparing scores.'),
    different:t('两个 IP 不同。先核对检测时间和浏览器的分流设置。两份分数对应不同地址，不能据此判断哪家评分更准。','These are different IPs. Check when each test ran and how the browser was routed. Scores for different addresses cannot tell you which service is more accurate.'),
    mapped:t('两者表示同一个 IPv4 地址，其中有 IPv4 映射的 IPv6 写法。再看评分名称和统计时间。','Both represent the same IPv4 address. At least one uses IPv4-mapped IPv6 notation. Next, compare the score labels and reporting periods.'),
    same6:t('是同一个 IPv6 地址。大小写、前导零和连续零的缩写都不影响地址值。再核对报告的评分方向和日期。','Same IPv6 address. Letter case, leading zeros and compressed runs of zeros do not change its value. Check the score definitions and dates next.'),
    same4:t('是同一个 IPv4 地址。分数不同，先看高分表示信任还是风险，再核对两份报告的统计时间。','Same IPv4 address. Check whether a high score means trust or risk, then compare the reporting periods.')
  };
  const field=letter=>`<label>${t('报告 ','Report ')}${letter}${t(' 的 IP',' IP')}<input type="text" autocomplete="off" spellcheck="false" autocapitalize="none" dir="ltr" aria-describedby="ipPrivate" placeholder="${t('输入 IPv4 或 IPv6','Enter IPv4 or IPv6')}"></label>`;
  return `<section id="compare-ip" class="ipCompare" aria-labelledby="ipCompareTitle">
    <h2 id="ipCompareTitle">${t(...topic.comparison)}</h2>
    <p>${t('先比地址，再比分数。IPv6 中连续的零可以缩写，所以写法不同也可能是同一个地址。','Compare addresses before scores. A run of zeros in IPv6 can be shortened, so two different strings can represent the same address.')}</p>
    <div id="ipInputs" hidden>
      <div class="ipPair">${field('A')}${field('B')}
        <button type="button" class="btn primary" id="ipCompare">${t('对比 IP','Compare IPs')}</button>
      </div>
      <div class="ipOptions">
        <span id="ipPrivate">${glyph('lock')}${t('仅在本页比较，不上传、不保存。','Compared in this tab. Nothing is sent or saved.')}</span>
        <button type="button" id="ipExample">${t('试用 IPv6 示例','Try an IPv6 example')}</button>
        <button type="button" id="ipClear">${t('清空','Clear')}</button>
      </div>
      <p id="ipVerdict" role="status" aria-live="polite" hidden></p>
    </div>
    <noscript><p>${t('手动核对时，先把两份报告都切到 IPv4 或都切到 IPv6。例如 2001:db8::1 和 2001:db8:0:0:0:0:0:1 是同一地址。','Compare IPv4 with IPv4 or IPv6 with IPv6. For example, 2001:db8::1 and 2001:db8:0:0:0:0:0:1 are the same address.')}</p></noscript>
  </section>
  <script>(${startComparison})(${compareIP},${formatComparison},${JSON.stringify(messages).replaceAll('<','\\u003c')})</script>`;
}

const sources=[
  ['https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml','IANA 特殊用途 IPv4 地址','IANA special-purpose IPv4 addresses'],
  ['https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml','IANA 特殊用途 IPv6 地址','IANA special-purpose IPv6 addresses'],
  ['https://www.rfc-editor.org/rfc/rfc6598.html#section-2','共享地址与运营商级 NAT','Shared address space and carrier-grade NAT'],
  ['https://support.maxmind.com/knowledge-base/articles/maxmind-geolocation-accuracy','MaxMind 地理定位精度','MaxMind on IP geolocation'],
  ['https://support.maxmind.com/knowledge-base/articles/anonymizer-and-proxy-data-maxmind','MaxMind 网络与代理标记','MaxMind on proxy types'],
  ['https://www.rfc-editor.org/rfc/rfc4291.html#section-2.2','IPv6 地址写法','IPv6 address notation'],
  ['https://docs.abuseipdb.com/api/v2','AbuseIPDB 评分含义','AbuseIPDB scoring'],
  ['https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps','OpenAI 网络要求','OpenAI network requirements'],
  ['https://help.openai.com/en/articles/7996703-troubleshooting-chatgpt-error-messages','ChatGPT 错误排查','ChatGPT troubleshooting']
];

function reading(t,link,glyph,ext){
  const question=(id,title,text)=>`<details id="${id}"><summary>${title}${glyph('down')}</summary><p>${text}</p></details>`;
  const guide=(target,id,label)=>`<a href="${link(target)}#${id}">${label} →</a>`;
  return `<section class="ipQuestions" id="ip-questions">
    <h2>${t('IP 检测常见问题','IP check questions')}</h2>
    ${question('score-direction',t('为什么同一个 IP，两个网站的评分相反？','Why do two sites give the same IP opposite scores?'),
      t('先看分数的名称。信任分越高通常表示越可信，有些风险评分则正好相反。例如 AbuseIPDB 的 0–100 分表示它根据举报判断地址存在恶意活动的把握。即使两个工具都打 90 分，含义也可能相反。再看统计日期、举报记录和数据来源。','Read the scale first. Higher trust usually means less concern. A high risk score can mean the opposite. For example, AbuseIPDB scores confidence in malicious activity from 0 to 100 based on reports. Two scores of 90 can mean opposite things. Check dates, reports and data sources.'))}
    ${question('residential-ip',t('怎么看是住宅 IP 还是机房 IP？住宅 IP 也会标为代理吗？','How can a residential IP also be flagged as a proxy?'),
      t('看报告的网络类型字段。住宅或机房描述地址所在的网络，代理标记描述该地址可能怎样被使用。住宅网络也能转发代理流量。只看到运营商名称或 ASN（自治系统号）时，还无法确定这条连接来自家庭宽带。','Look for a residential or hosting label under network type. A proxy flag describes how the address may be used. A residential connection can relay traffic too. An ISP name or autonomous system number (ASN) alone cannot establish that a connection comes from a home.'))}
    ${question('local-or-public',t('电脑显示 192.168.1.8，为什么网页查到的 IP 不一样？','Why does my device show 192.168.1.8 while an IP checker shows a different address?'),
      t('192.168.1.8 是内网地址。网页看到的是这次访问的出口，经过路由器或 VPN 后，两者可以不同。仅凭这个差异无法判断 VPN 是否泄漏。Codex 报错里的 127.0.0.1 或 ::1 指向本机，先核对本地代理或服务是否在运行。','192.168.1.8 is a private address. A site sees the exit address for that visit, which can differ after traffic passes through a router or VPN. That difference alone cannot establish a VPN leak. In a Codex error, 127.0.0.1 or ::1 points back to the device. Check whether the configured local proxy or service is running.'))}
    ${question('shared-ip',t('路由器上的 100.64 开头的地址是公网 IP 吗？','Is the 100.64 address on my router a public IP?'),
      t('100.64.0.0 到 100.127.255.255 属于共享地址空间，常用于运营商级网络地址转换（CGNAT）。它和家庭局域网的私有地址用途不同。查 IP 纯净度时，请核对检测页看到的出口。其他以 100 开头的地址需要另行判断。','The range 100.64.0.0 to 100.127.255.255 is shared address space, often used for carrier-grade NAT (CGNAT). It has a different purpose from private addressing on a home network. For reputation checks, use the exit address the site sees. The first number, 100, is not enough to identify the range.'))}
    ${question('vpn-exit',t('连了 VPN，为什么出口 IP 的城市和节点名不同？','Why does my VPN exit city differ from the server name?'),
      t('先核对两份报告的完整地址。一个是 IPv4、另一个是 IPv6 时，先用同一版本复查。地址相同但城市不同，可能与定位范围或数据库更新时间有关。IP 定位只能估计网络出口的位置。','Compare the full addresses first. If one is IPv4 and the other IPv6, compare the same version. For identical addresses, city estimates can vary by accuracy radius and database date. IP geolocation estimates the location of the network exit.'))}
    ${question('verification',t('IP 纯净度高，为什么 ChatGPT 还让我反复验证？','Why does ChatGPT keep asking for verification despite a high trust score?'),
      t('第三方评分无法显示 ChatGPT 的验证状态。先看服务状态，用无痕窗口重试一次。若只有原窗口反复验证，检查 Cookie 设置和拦截脚本的扩展。若同一网络下多台设备都受影响，记下提示和时间，向网络管理员或官方支持反馈。','An IP score cannot tell you why ChatGPT requested verification. Check service status and try a private window. If only the original window loops, review cookie settings and script-blocking extensions. If several devices on one network are affected, note the message and time for your network administrator or support.'))}
    ${question('missing-score',t('暂时无法评分怎么办？','What if no score is available?'),
      t('没有评分不代表风险高。确认网页能正常访问，再回到 ProdClub 点「重新检测」。如果仍无结果，稍后再试。','A missing score does not indicate high risk. Check that the page loads, then retry in the ProdClub tab. If the service is unavailable, try again later.'))}
  </section>
  <section class="ipDiagnosis" id="codex-network">
    <h2>${t('IP 检测正常，为什么 Codex 还在重连？','Why does Codex keep reconnecting when the browser IP check looks fine?')}</h2>
    <p>${t('检测页只看到了浏览器访问它时使用的出口。Codex 可能使用不同的代理或服务地址，部分功能还依赖 WebSocket 长连接。先保存未提交的内容，核对任务是否已执行，再看最后一行报错。','A browser IP check covers one request. Codex may use a different proxy or service address, and some features need a persistent WebSocket connection. Save unsent work, check whether the task ran, then read the last error.')} ${guide('reconnect','proxy-route',t('核对代理与连接','Check your proxy and connection'))}</p>
    <p>${t('报错出现 127.0.0.1 或 10061 时，先核对配置中的服务地址。我们在两版 Windows Codex CLI 上做了本机对照。另一个测试地址能访问，但选中的端口已关闭，保留默认重试设置的 12 次测试中，首条错误都包含 10061。实验没有测量公网 IP 信誉。','If you see 127.0.0.1 or 10061, check the configured endpoint. In a local test with two Windows Codex CLI versions, a second endpoint worked while the selected port was closed. With default retries, all 12 first errors included 10061. This experiment did not measure public IP reputation.')} ${guide('reconnect','provider-check',t('查看 54 轮实验和数据','Review all 54 trials'))}</p>
    <h3 id="ip-quality">${t('IP 纯净度能判断 ChatGPT 或 Codex 是否降智吗？','Can IP reputation explain a drop in ChatGPT or Codex answer quality?')}</h3>
    <p>${t('单凭 IP 分数无法判断模型能力。如果回复中断，先查连接。如果回复完整却漏掉要求，固定模型和任务，在新旧对话各问同一道题。用同一份验收清单比较漏项。','An IP score cannot measure model ability. Check connectivity if the reply cuts off. For complete answers that miss instructions, keep the model and task fixed. Ask the same question in a new and an existing chat, then compare both against one checklist.')} ${guide('quality','test',t('做两轮 Codex 自测','Run the two-turn Codex test'))}</p>
  </section>
  <section class="ipRefs" id="sources">
    <h2>${t('参考来源','Sources')}</h2>
    <p>${sources.map(([url,zh,en])=>ext(url,t(zh,en))).join(' ')}</p>
    <p>${t('内容核对','Reviewed')} <time datetime="${topic.review}">${topic.review}</time> · <span class="byline">${t('EmberAI 万事屋','EmberAI')}</span></p>
  </section>`;
}

function render({t,glyph,link,referral,check,ext}){
  const code=referral.split('/').at(-1);
  if(check!=='https://prodclub.ai/check/ip?pc='+code)throw Error('IP 检测与订阅推广码不一致');
  const external='target="_blank" rel="sponsored nofollow noopener noreferrer"';
  const item=(icon,label,body)=>`<div>${glyph(icon)}<h3>${label}</h3><p>${body}</p></div>`;
  return `<div class="ipPage"><article>
    <section class="ipStart">
      <div class="ipExplain">
        <h1>${t('IP 纯净度检测','IP reputation check')}</h1>
        <p>${t('IP 纯净度通常指检测工具对出口 IP 的风险评估。连上 VPN 后，先查浏览器的出口地区、住宅或机房网络，再看代理标记和滥用记录。','An IP reputation check estimates the risk associated with your network exit. If you use a VPN, check the region websites see, whether the IP is residential or hosted in a data center, and any proxy flags or abuse reports.')}</p>
        <div class="ipStartAction">
          <div class="ipSponsor" data-nosnippet>
            <a class="btn primary" id="runIPCheck" href="${check}" ${external}>${t('去 ProdClub 免费检测','Check my IP on ProdClub')}${glyph('out')}</a>
            <span>${t('推广链接 · 关闭检测页即可返回','Affiliate link · Close the new tab to return')}</span>
          </div>
          <a class="ipJump" href="#compare-ip">${t('已有报告？对比两个 IP','Compare two IPs')} ${glyph('down')}</a>
        </div>
        <p class="ipPrivacy">${glyph('lock')}${t('检测由 ProdClub 完成。万事屋不会自动读取检测结果。','ProdClub runs the check. EmberAI does not receive your results.')}</p>
      </div>
      ${route(t)}
    </section>
    <section class="ipRead" id="results-guide">
      <h2>${t('检测结果怎么看？','How to read your results')}</h2>
      <div class="ipReadGrid">
        ${item('globe',t('出口地区','Exit region'),t('对照你预期的国家或地区。如果不一致，先确认浏览器是否使用了 VPN，再检查分流设置。','Compare the reported country or region with the one you expected. If they differ, check whether your VPN routes this browser’s traffic.'))}
        ${item('layers',t('住宅还是机房','Network type'),t('住宅和机房描述的是地址所属的网络。代理、VPN 和 Tor 是单独的标记，建议分开看。','Residential and data center describe the network behind the address. Read proxy, VPN and Tor flags separately.'))}
        ${item('shield',t('信任评分','Trust score'),t('结合代理标记和滥用记录一起看。高分不保证账号能正常使用，低分也不能证明账号已受限。','Read the score alongside proxy flags and abuse history. A high score does not guarantee access, and a low score alone cannot tell you if an account is restricted.'))}
      </div>
    </section>
    <div data-nosnippet>
      <aside class="ipDeal">
        <div><b>${t('ProdClub 订阅','ProdClub subscriptions')}</b><small>${t('推广','Ad')}</small></div>
        <div class="copyBox">${t('优惠码','Promo code')} <code>${code}</code><button type="button" class="copy" hidden aria-live="polite">${t('复制','Copy')}</button></div>
        <a href="${referral}" ${external}>${t('前往 ProdClub','Visit ProdClub')}${glyph('out')}</a>
      </aside>
    </div>
    ${comparison(t,glyph)}
    ${reading(t,link,glyph,ext)}
  </article></div>`;
}
module.exports={topic,render,style,sources,compareIP};
