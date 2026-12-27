// SPDX-FileCopyrightText: 2026 EmberAI 万事屋
// SPDX-License-Identifier: MPL-2.0
// Mozilla Public License 2.0 — https://www.mozilla.org/MPL/2.0/
'use strict';
// 可独立运行的合成示例，不读取网站、排障文案或真实报价。
const test = require('node:test');
const assert = require('node:assert/strict');
const Search = require('./guide-search.cjs');
const Prices = require('./prices.cjs');
const {parseRegion} = require('./sources.cjs');

test('双语检索 / Search a local catalogue by error, alias and product', () => {
  const item = {
    id: 'demo', title: '任务已暂停', error: 'DEMO_PAUSED',
    products: ['Demo'], aliases: ['暂停任务'], plans: [{hints: ['继续执行']}]
  };
  const english = {title: 'Job paused', aliases: ['job on hold'], plans: [{hints: ['resume job']}]};
  const records = Search.index([item], {demo: english});
  for (const query of ['[10:20] DEMO_PAUSED', '暂停任务', 'JOB ON HOLD', '继续执行', 'resume job']) {
    assert.deepEqual(Search.match(records, query, 'Demo'), [item]);
  }
  assert.deepEqual(Search.match(records, 'DEMO_PAUSED', 'Other'), []);
});

test('比价 / Convert a synthetic tax-inclusive amount and flag missing evidence', () => {
  const plans = Object.fromEntries(Prices.keys.map(key =>
    [key, {month: {amount: 120, tax: 'inclusive'}}]));
  const region = parseRegion('US', {
    country_code: 'US', currency_config: {symbol_code: 'USD', tax_percent: 20, ...plans}
  });
  const data = {rates: {USD: 1, CNY: 7}, regions: {US: region}};
  assert.deepEqual(Prices.quote(data, 'US', 0), {amount: 100, kind: 'estimate', cents: 70000});
  region.taxPercent = null;
  assert.equal(Prices.quote(data, 'US', 0), null);
});
