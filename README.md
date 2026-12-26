# EmberAI 万事屋｜ChatGPT 订阅比价与 Codex 报错排查

ChatGPT Plus 多少钱、付款后还是免费版、Codex 一直重连到 5/5，都可以从这里查起。

**[下载单文件离线版](./index.html?raw=true) · [查看排障手册](./GUIDES.md) · [查看订阅标价](./PRICES.md)**

<!-- SCOPE -->

中英文排障工具收录 **46 个问题、82 套处理步骤**。按错误原文搜索，选择实际情况，照着步骤复测。支持复制客服模板和部分问题的本机助手提示词。

**English** · Search 46 ChatGPT, Codex and API issues, check subscription prices, and copy bilingual support messages. Select **EN** in the tool. Search runs on your device.

<!-- /SCOPE -->

## 中英文使用指南

网站首页直接进入问题排查。首次访问跟随浏览器语言，顶部可切换中英文、查看各地标价或打开使用指南。以下在线链接在首次部署成功后可用。本机直接打开 `index.html` 即可离线使用。

<!-- ONLINE ENTRY -->

**[打开问题排查](https://ember-echo-hub.github.io/emberai-help-and-pricing/)** · [English help](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#help) · [中文指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/) · [English guides](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/)

| 中文专题 | English guides |
| --- | --- |
| [ChatGPT Plus 各国价格](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/prices/chatgpt-plus-by-country/) | [ChatGPT Plus prices by country](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/prices/chatgpt-plus-by-country/) |
| [网页、iPhone 和安卓怎么选？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/plans/web-vs-app/) | [Web, iPhone or Android?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/plans/web-vs-app/) |
| [付款未获批准或银行卡被拒](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/billing/payment-not-approved/) | [Payment not approved or card declined](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/payment-not-approved/) |
| [扣款了还是免费版](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/billing/charged-still-free/) | [Charged but still on Free](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/charged-still-free/) |
| [Windows 反复重连 1/5 到 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/) | [Reconnecting 1/5 to 5/5 on Windows](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/) |
| [看得到历史，启动新任务却失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/invalid-transport/) | [Invalid transport in mcp_servers.codex_app](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/invalid-transport/) |

<!-- /ONLINE ENTRY -->

## 问题排查

[![万事屋离线工具，左侧选择报错，右侧查看步骤](./assets/help.png)](./GUIDES.md)

- **[付款未获批准](./GUIDES.md#issue-payment-not-approved)**　先看有没有扣款或待入账记录，再区分银行卡被拒、验证失败和通用提示。
- **[重复扣款](./GUIDES.md#issue-duplicate-charge)**　核对收据、收款方和结算周期。怀疑同时在网页和手机订阅时，先定位原渠道。
- **[退款与客服沟通](./GUIDES.md#issue-refund)**　按购买平台找官方处理入口。模板中的括号内容由自己填写，避免在公开留言中上传订单、卡号和账号资料。
- **[Codex 重连](./GUIDES.md#issue-reconnect)**　区分首条消息重连和每次请求都失败。若最后出现 401、429 或 `Selected model is at capacity`，优先核对最后一条报错。
- **[Windows 能看历史但新任务失败](./GUIDES.md#issue-invalid-transport)**　搜索 `Invalid transport`，对照启动入口、WSL 和本机文件夹，分开复测新任务和旧任务。
- **[API 额度](./GUIDES.md#issue-api-quota)**　区分组织预算、余额和请求速率。客服模板与排障路径均支持中文和英文。

在带有「复制完整提示词」的问题里，可以把提示词交给出问题电脑上的 Codex 或其他本机助手。先查看操作范围，再决定是否授权改动。首次打开跟随浏览器语言，切换语言保留当前步骤。客服模板也可单独选择语言。

## ChatGPT Plus 价格与计费口径

<!-- PRICE SNAPSHOT -->

OpenAI 帮助中心列出的 Plus 参考月费为 20 美元。实际金额取决于购买渠道、地区、币种和税费。 核对日期 2026-12-26。[查看各地区商店标价与来源](./PRICES.md)。

<!-- /PRICE SNAPSHOT -->

请分别核对[支持地区](https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories)、[购买渠道与币种](https://help.openai.com/en/articles/10421635-multicurrency-billing)、付款周期、税费和实际结账总额。商店内购列表没有逐项标明周期时，同名金额分开列示。含税金额只有在税率已知时才可反推未税估算。

<!-- PRICE VIEW -->

[![核对官方参考月费和 App Store 各地原币标价](./assets/preview.png)](./PRICES.md)

<!-- /PRICE VIEW -->

## 本地预览和人工维护

- **使用工具**　用浏览器打开 `index.html`。页面包含排障资料、搜索逻辑与核价记录，不需要启动服务器。
- **检查项目**　Node.js 22 或更新版本可直接运行 `npm test`。校验和静态构建使用内置模块，不需要安装依赖。
- **手工核价**　按 [商店记录](./site/listings.json) 中的地区回查原始页面，在实际核对后更新金额、币种和日期。排障内容维护在 [guides.json](./guides.json)，专题标题和来源在 [site/topics.cjs](./site/topics.cjs)。运行 `npm run sync` 同步网页和手册，再运行 `npm test`。仅修改日期不会让旧数据更准确。
- **本地预览**　运行 `npm run preview`，双击 `.preview/index.html`。运行 `npm run build:seo` 构建可部署的 `_site/`。这两个命令只写本机文件。
- **部署**　将 GitHub Pages 的 Source 设为 GitHub Actions。默认分支收到推送后，工作流校验已提交内容并生成站点，只发布静态网页。工作流不改写仓库，不采集新价格。若更换仓库名或域名，用 `npm run sync -- --site https://example.org/` 同步首页链接，自托管构建时设定 `SITE_URL`。
- **反馈**　可通过 Issues 提供问题、公开来源与核对日期。请先移除账号、订单、凭据和私人路径。

## 版权与使用说明

**© 2026 EmberAI万事屋 · 保留所有权利**

本项目免费供个人使用，允许下载离线网页、复制排障步骤自用，欢迎分享本站链接及提交 Issue。

除法律及平台条款另有规定外，未经授权，禁止将本站享有著作权的原创代码、设计及内容用于整站搬运、二次建站或商业推广。第三方资源遵循其原有许可。

底图来自 [Natural Earth](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-details/)，仅作地理定位示意。旗帜来自 [flag-icons](https://github.com/lipis/flag-icons)，MIT 许可文本随网页保留。本站为独立指南，与 OpenAI 无隶属关系。部分标明推广的第三方链接可能产生佣金。
