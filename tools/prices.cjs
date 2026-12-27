// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
// Module source included here in full | tools/prices.cjs
'use strict';
// 此段也内嵌进 index.html，地图、分洲排行和地区表共用一个算法。
const Prices = (() => {
  const keys = ['go','plus','prolite','pro','promax'];
  const names = ['Go','Plus','Pro 100','Pro 200','Pro 500'];
  // 按联合国 M49 分组。中美洲和加勒比地区归入北美洲，中国台湾按网页报价单列于亚洲。
  const namesByArea = {AS:'亚洲', EU:'欧洲', NA:'北美洲', SA:'南美洲', AF:'非洲', OC:'大洋洲', AN:'南极洲'};
  const groups = {
    AS:'AE AF AM AZ BD BH BN BT CN CY GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE'.split(' '),
    EU:'AD AL AT AX BA BE BG BY CH CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA'.split(' '),
    NA:'AG AI AW BB BL BM BQ BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM KN KY LC MF MQ MS MX NI PA PM PR SV SX TC TT US VC VG VI'.split(' '),
    SA:'AR BO BR BV CL CO EC FK GF GS GY PE PY SR UY VE'.split(' '),
    AF:'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW IO KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TF TG TN TZ UG YT ZA ZM ZW'.split(' '),
    OC:'AS AU CC CK CX FJ FM GU HM KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV UM VU WF WS'.split(' '),
    AN:'AQ'.split(' ')
  };
  const areas=Object.keys(groups).filter(k=>k!=='AN');
  const areaOf=Object.fromEntries(Object.entries(groups).flatMap(([k,v])=>v.map(c=>[c,k])));
  const supportURL='https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories';
  const supportDate='2026-12-25';
  const codes='AD AE AF AG AL AM AO AR AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BR BS BT BW BZ CA CD CF CG CH CI CL CM CO CR CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FO FR GA GB GD GE GF GH GL GM GN GP GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IS IT JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MQ MR MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NZ OM PA PE PF PG PH PK PL PM PS PT PW PY QA RE RO RS RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SZ TD TF TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VN VU WF WS YE YT ZA ZM ZW'.split(' ');
  const regionNames=new Intl.DisplayNames('zh-CN',{type:'region'});
  const localNames={TW:'中国台湾',HK:'中国香港',MO:'中国澳门',CD:'刚果（金）',CG:'刚果（布）',PS:'巴勒斯坦',VA:'梵蒂冈',TR:'土耳其'};
  const title=code=>localNames[code]||regionNames.of(code);
  const labels = {none:'暂无报价',gross:'仅含税',direct:'直接未税', channel:'渠道未税', estimate:'反推估算'};
  const source = code => 'https://chatgpt.com/backend-api/checkout_pricing_config/configs/' + code;
  function fxSource(day) {
    const version = day ? day.split('-').map(Number).join('.') : 'latest';
    return 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@'+version+'/v1/currencies/usd.json';
  }
  function positive(n) {
    return Number.isFinite(n) && n > 0;
  }
  function net(region, plan) {
    const [amount, tax, alt, altTax] = region.plans[plan];
    if (tax === 'exclusive' && positive(amount)) return {amount,kind:'direct'};
    if (altTax === 'exclusive' && positive(alt)) return {amount:alt,kind:'channel'};
    const rate = region.taxPercent;
    if (tax === 'inclusive' && positive(amount) && Number.isFinite(rate) && rate >= 0 && rate <= 100)
      return {amount:amount * 100 / (100 + rate), kind:'estimate'};
    return null;
  }
  function quote(data, code, index, currency='CNY') {
    const region = data.regions[code];
    if (!region) return null;
    const result = net(region, index);
    if (!result) return null;
    const from = data.rates[region.currency], to = data.rates[currency];
    if (!positive(from) || !positive(to)) throw Error('缺少汇率 '+region.currency+' / '+currency);
    // 反推值不在原币阶段取整。只在最终显示币种取到分。
    const cents = Math.round(result.amount / from * to * 100);
    if (!Number.isSafeInteger(cents) || cents < 1) throw Error('折算结果异常 '+code);
    return {...result,cents};
  }
  function byPrice(a,b) {
    return a.cents - b.cents || a.code.localeCompare(b.code);
  }
  // 仅含税及未列地区可以查到原始状态，但不能生成未税排名。
  function rows(data,index,currency='CNY'){
    return Object.keys(areaOf).map(code=>{
      const r=data.regions[code],q=quote(data,code,index,currency);
      const status=r?'gross':'none';
      return {code,area:areaOf[code],name:title(code),cur:r?.currency||'',
        ...(q || {kind:status,cents:null,amount:r?.plans[index][0]??null})};
    });
  }
  function ranking(rows,area){
    return rows.filter(r=>r.cents!=null&&(!area||r.area===area)).sort(byPrice);
  }
  // 同价按代码排序，价格两端各取三项，避免大量同价的地区在两边重复出现。
  function extremes(ordered,n=3){
    return {low:ordered.slice(0,n),high:ordered.slice(-n).reverse()};
  }
  return {keys,names,labels,source,fxSource,positive,net,quote,byPrice,
    groups,areas,areaOf,namesByArea,title,supportURL,supportDate,codes,rows,ranking,extremes};
})();
if (typeof module !== 'undefined') module.exports = Prices;