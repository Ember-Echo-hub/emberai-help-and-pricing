'use strict';
const listings=require('./listings.json');
const help='https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus';
const terms='https://help.openai.com/en/articles/10421635-multicurrency-billing';
const storeURL=code=>'https://apps.apple.com/'+code+'/app/chatgpt/id6448311069';
function validate(){
  if(!/^\d{4}-\d\d-\d\d$/.test(listings.reviewed)||new Date(listings.reviewed).toISOString().slice(0,10)!==listings.reviewed||!(Number.isFinite(listings.webUSD)&&listings.webUSD>0))throw Error('请检查核价记录');
  const seen=new Set();
  for(const [code,zh,en,currency,...values] of listings.stores){
    if(!/^[a-z]{2}$/.test(code)||seen.has(code)||!/^[\p{Script=Han}]+$/u.test(zh)||!/^[a-z -]+$/i.test(en)||!/^[A-Z]{3}$/.test(currency)||!values.length||
      !values.every(v=>/^\d{1,3}(,\d{3})*(\.\d{2})?$/.test(v)&&Number(v.replaceAll(',',''))>0))throw Error('请检查商店记录 '+code);
    seen.add(code);
  }
  if(!seen.size)throw Error('缺少核实过的地区');
}
validate();
const webText=['OpenAI 帮助中心列出的 Plus 参考月费为 '+listings.webUSD+' 美元。实际金额取决于购买渠道、地区、币种和税费。','OpenAI lists Plus at US$'+listings.webUSD+' per month. Your total depends on the billing channel, region, currency and taxes.'];
const note=['下表按原币列出 Apple 各地商店中同名的 Plus 内购项目。商店列表没有逐项标明周期，付款前请在确认页核对周期与总额。不能直接拿它们和网页月价排名。','These are separate in-app purchases labeled ChatGPT Plus in each Apple storefront. The public list does not specify the billing period for each item. Confirm the term and total before paying. Do not rank them against web monthly prices.'];
function tableHTML(t){
  const cell=(zh,en)=>'<span data-en="'+en+'">'+zh+'</span>';
  const tx=t||cell;
  const label=tx('App Store 内购标价','App Store in-app prices');
  return '<div class="storeSamples"><h2>'+label+'</h2><p>'+tx(...note)+'</p>'+
    '<div class="tableWrap"><table><thead><tr><th>'+tx('地区与来源','Region & source')+'</th><th>'+tx('币种','Currency')+'</th><th>'+tx('同名项目的标价','Listed amounts')+'</th></tr></thead><tbody>'+
    listings.stores.map(([code,zh,en,currency,...values])=>'<tr><td><a href="'+storeURL(code)+'" target="_blank" rel="noopener noreferrer">'+tx(zh,en)+' ↗</a></td><td>'+currency+'</td><td>'+values.join(' · ')+'</td></tr>').join('')+
    '</tbody></table></div><p class="sampleDate">'+tx('标价核对日期','Listings checked')+' '+listings.reviewed+'</p></div>';
}
function markdown(section=false){
  const intro=section?['## App Store 内购标价','']:['# ChatGPT Plus 订阅价格核对','', '[返回首页](./README.md) · [查看离线工具](./index.html?raw=true)',''];
  return [...intro,
    '核对日期 '+listings.reviewed+' · [官方参考月费]('+help+') · [本地币种与渠道]('+terms+')','',webText[0],'',note[0],'',note[1],'',
    '| 地区与来源 | 币种 | 同名项目的标价 |','| --- | --- | ---: |',
    ...listings.stores.map(([code,zh,en,currency,...values])=>'| ['+zh+' '+en+']('+storeURL(code)+') | '+currency+' | '+values.join(' · ')+' |'),''].join('\n');
}
module.exports={listings,tableHTML,markdown,webText,note,help,terms,storeURL};
