// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
const P = require('./prices.cjs');
const DAY = 86400000;
const day = ms => new Date(ms).toISOString().slice(0,10);
function check(ok,message) {
  if (!ok) throw new Error(message);
}
function parseRegion(code,raw) {
  const c = raw?.currency_config;
  check(raw?.country_code === code && c && /^[A-Z]{3}$/.test(c.symbol_code), code+' 地区或币种不符');
  const taxPercent = c.tax_percent ?? null;
  check(taxPercent === null || (Number.isFinite(taxPercent) && taxPercent >= 0 && taxPercent <= 100), code+' 税率异常');
  const parse = (m,key) => {
    check(m && P.positive(m.amount) && ['inclusive','exclusive'].includes(m.tax),code+' '+key+' 月付字段异常');
    return [m.amount,m.tax];
  };
  const plans = P.keys.map(key => {
    const m = c[key]?.month, base = parse(m,key);
    return [...base,...(m.psp_override == null ? [null,null] : parse(m.psp_override,key+' 渠道'))];
  });
  return {currency:c.symbol_code,taxPercent,plans};
}
function parseRates(raw,regions,now,oldDate) {
  const date = raw?.date;
  check(/^\d{4}-\d{2}-\d{2}$/.test(date) && [day(now),day(now-DAY)].includes(date) &&
    date >= oldDate && raw.usd?.usd === 1,'汇率日期过旧、异常或美元基准不符');
  const rates = {};
  for (const symbol of ['CNY','USD',...Object.values(regions).map(r => r.currency)]) {
    const rate = raw.usd[symbol.toLowerCase()];
    check(P.positive(rate),symbol+' 缺少有效汇率');
    rates[symbol] = rate;
  }
  return {fxDate:date,rates};
}
function makeSnapshot(old,regions,fx,started,finished) {
  const codes = P.codes;
  check(codes.includes('US') && codes.includes('TZ') && codes.includes('PH') && codes.length === Object.keys(regions).length && codes.every(k => regions[k]),'地区清单不完整');
  const sorted = Object.fromEntries(codes.map(c => [c,regions[c]]));
  check(finished >= Date.parse(old.priceTime) && started <= finished,'请检查本机日期和时间');
  const data = {date:day(finished),priceTime:new Date(finished).toISOString(),startedAt:new Date(started).toISOString(),
    ...parseRates(fx,sorted,finished,old.fxDate),regions:sorted};
  for (const code of codes) {
    P.keys.forEach((key,i) => {
      const current = P.quote(data,code,i);
      if (code === 'US' || (old.regions[code] && P.net(old.regions[code],i))) check(current,code+' '+key+' 缺少未税依据，保留旧版待核对');
      if (current) P.quote(data,code,i,'USD');
    });
  }
  return data;
}

// 同一套约束用于手动导入和无网络构建。只接收已有快照的字段，不把原始响应或私人备注写入网页。
function validateSnapshot(input,old=null,now=Date.now()) {
  const end=Date.parse(input?.priceTime), start=Date.parse(input?.startedAt);
  check(Number.isFinite(start)&&Number.isFinite(end)&&start<=end&&end<=now+60000&&
    input.date===day(end)&&input.priceTime===new Date(end).toISOString()&&
    input.startedAt===new Date(start).toISOString(),'快照日期或 UTC 起止时间无效');
  check(!old||end>Date.parse(old.priceTime),'仅接受比当前快照更新的核对记录');
  const regions=input.regions;
  check(regions&&Object.keys(regions).length===P.codes.length&&P.codes.every(c=>Object.hasOwn(regions,c)),'地区清单不完整');
  const clean={};
  for (const code of P.codes) {
    const r=regions[code];
    check(r&&typeof r.currency==='string'&&/^[A-Z]{3}$/.test(r.currency)&&Array.isArray(r.plans)&&r.plans.length===P.keys.length,code+' 币种或套餐数量错误');
    const ct={symbol_code:r.currency,tax_percent:r.taxPercent};
    for(const [i,k] of P.keys.entries()){
      const parts=r.plans[i];
      check(Array.isArray(parts)&&parts.length===4&&((parts[2]===null)===(parts[3]===null)),code+' '+k+' 渠道字段异常');
      const [amount,tax,alt,altTax]=parts;
      ct[k]={month:{amount,tax,psp_override:alt===null?null:{amount:alt,tax:altTax}}};
    }
    clean[code]=parseRegion(code,{country_code:code,currency_config:ct});
  }
  const fx={date:input.fxDate,usd:{}};
  for(const [key,value] of Object.entries(input.rates||{})){
    check(/^[A-Z]{3}$/.test(key),'汇率币种无效');
    fx.usd[key.toLowerCase()]=value;
  }
  return makeSnapshot(old||{regions:{},priceTime:input.priceTime,fxDate:input.fxDate},clean,fx,start,end);
}
module.exports={parseRegion,parseRates,makeSnapshot,validateSnapshot};
