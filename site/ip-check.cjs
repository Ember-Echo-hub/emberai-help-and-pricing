'use strict';

const topic={
  path:'ip-check',
  review:'2027-01-02',
  short:['IP 检测','IP check'],
  title:['IP 纯净度检测与出口地区查询','IP reputation and exit location check'],
  desc:[
    '使用 VPN 后，了解浏览器的出口地区、住宅或机房网络、代理标记和滥用记录。前往 ProdClub 免费检测，返回万事屋查看评分解读和排查建议。',
    'Check the exit region, network type and proxy flags seen by websites. Run a free IP check on ProdClub and return to EmberAI to interpret the trust score.'
  ]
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

function render({t,glyph,link,referral,check}){
  const code=referral.split('/').at(-1);
  if(check!=='https://prodclub.ai/check/ip?pc='+code)throw Error('IP 检测与订阅推广码不一致');
  const external='target="_blank" rel="sponsored nofollow noopener noreferrer"';
  const item=(icon,label,body)=>`<div>${glyph(icon)}<h3>${label}</h3><p>${body}</p></div>`;
  return `<div class="ipPage"><article>
    <section class="ipStart">
      <div class="ipExplain">
        <h1>${t('IP 纯净度检测','IP reputation check')}</h1>
        <p>${t('连上 VPN 后，网站看到的是哪个地区的 IP？检测可以帮你核对浏览器的出口地区、网络类型和代理风险，排查地区提示或反复验证的原因。','Which region do websites see when you use a VPN? Check your browser’s exit region, network type and proxy flags when a site shows the wrong location or keeps asking for verification.')}</p>
        <div class="ipStartAction" data-nosnippet>
          <a class="btn primary" id="runIPCheck" href="${check}" ${external}>${t('去 ProdClub 免费检测','Check my IP on ProdClub')}${glyph('out')}</a>
          <span>${t('推广链接 · 关闭检测页即可返回','Affiliate link · Close the new tab to return')}</span>
        </div>
        <p class="ipPrivacy">${glyph('lock')}${t('检测由 ProdClub 完成。万事屋不读取你的检测结果。','ProdClub runs the check. EmberAI does not receive your results.')}</p>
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
    <aside class="ipDeal" data-nosnippet>
      <div><b>${t('ProdClub 订阅','ProdClub subscriptions')}</b><small>${t('推广','Ad')}</small></div>
      <div class="copyBox">${t('优惠码','Promo code')} <code>${code}</code><button type="button" class="copy" hidden aria-live="polite">${t('复制','Copy')}</button></div>
      <a href="${referral}" ${external}>${t('前往 ProdClub','Visit ProdClub')}${glyph('out')}</a>
    </aside>
    <section class="ipQuestions">
      <h2>${t('常见问题','Common questions')}</h2>
      <details><summary>${t('浏览器检测正常，为什么 Codex 还在重连？','Why does Codex keep reconnecting if the browser check looks fine?')}${glyph('down')}</summary>
        <p>${t('浏览器和桌面应用可能走不同的网络出口。先保留未提交的内容，再核对应用的代理设置和最后一行报错。','A browser and a desktop app may use different network routes. Save any unsent work, then check your app’s proxy settings and the last error message.')} <a href="${link('reconnect')}#proxy-route">${t('查看 Codex 重连排查','Troubleshoot Codex reconnects')} →</a></p>
      </details>
      <details><summary>${t('暂时无法评分怎么办？','What if no score is available?')}${glyph('down')}</summary>
        <p>${t('没有评分不代表风险高。确认网络能正常访问网页后，在 ProdClub 检测页点「重新检测」。如果仍无结果，稍后再试。','A missing score is not a high-risk rating. Check your connection, then retry on the ProdClub tab. If the service is still unavailable, try again later.')}</p>
      </details>
    </section>
  </article></div>`;
}
module.exports={topic,render};
