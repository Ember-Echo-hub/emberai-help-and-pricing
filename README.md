<!-- SITE LAUNCH -->

[![打开 EmberAI 万事屋网站 · Open website](./assets/visit.svg)](https://ember-echo-hub.github.io/emberai-help-and-pricing/)

**[IP 纯净度检测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/ip-check/)** · 在 ProdClub 免费查出口地区、网络类型和代理风险（推广）。关闭检测页，回万事屋看解读。

**[Codex 重连 1/5 → 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/)** · **[正在重新连接到这台电脑](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-to-this-computer/)** · **[Codex 降智自测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/)**

> Reconnecting... waiting for network<br>
> Connection failed: error sending request

[Codex 等待网络，发送请求失败怎么办？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#waiting-for-network) 重发前先查任务记录和文件变更。[本机对照试验](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#send-test)中，服务器读完请求后再断开，6 次都提示发送失败。

[服务器繁忙，正在重新连接 1/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#server-busy) 为什么同样到 5/5，可能收到回复、提示满载或中断？[重连后漏了要求，怎么判断是否降智？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#missing-reply)

[5/5 后要重新提交吗？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#receipt-test) 本机模拟中，有一组每次运行都有 30 个请求带着同一个回执，工具只执行了一次。

[Codex 重连到 5/5 会换模型、降智吗？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#retry-test) 两版 CLI、24 轮本机模拟、108 次请求，附逐次记录和复现脚本。

[重连到 5/5 后，怎么回到原任务？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#resume-last) 在同目录另开测试后，对照 `codex exec resume --last` 和指定原会话 ID 的结果。

[Codex 重连后会丢上下文吗？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#retry-context) 本机模拟 6 轮断流，36 次追问请求都带着首轮标记。[降智还是项目指令没读到？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#instruction-size) 对照同样字符数的两份 AGENTS.md，查看哪条规则消失了。

[网页正常，Codex 却一直重连？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#proxy-route) 对照服务停用与代理失效，检查 .env 旧设置，无需公开配置。

[登录、发送还是回答中途断开？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#browser-works) 按报错对照 [18 份公开报告](./CODEX-NETWORK-CASES.md)。[新旧对话按首轮和追问分别比较](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#compare)。[重连和上下文压缩有什么区别？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#compaction)

[重连时改了 AGENTS.md，Codex 会读到新要求吗？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#rule-reload) 在本机追问发出后改文件，60 次自动重试都未带上新标记。[查看实验记录](./CODEX-RECONNECTING.md)

[Windows 代理开关实测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#windows-flags) · [为什么追问只得 4/6](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#scoring) · [换目录后 AGENTS.md 还在吗](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#instructions)

**[打开网站 ↗](https://ember-echo-hub.github.io/emberai-help-and-pricing/)** · **[问题排查](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#help)** · **[全球比价地图](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#global)** · **[提示词生成器](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#agents)** · **[Codex Skills](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/skills/)** · [使用指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/)

**[English README](./README.en.md)** · [English help](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#help) · [Price map](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#global) · [Prompt builder](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents) · [Codex Skills](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/skills/) · [Guides](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/)

[查看代充入口 ↗](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#help)（第三方推广）　进入万事屋后，点击搜索框下方的「前往 ProdClub」。

<!-- /SITE LAUNCH -->

# EmberAI 万事屋｜Codex 重连排查、降智自测与 ChatGPT 全球比价

**Codex 一直重连？** 先看消息能不能发出去。发送键变灰，先对照普通聊天和本机任务。发出后从 `Reconnecting 1/5` 重试到 `5/5`，看最后一行是 401、模型满载，还是连接中断。已开始执行的任务，先核对进度再重试。

**感觉 Codex 降智、偷懒或不按指令？** 复制一道固定题，粘贴回答，在本地核对六项要求。再追问一次，检查它能否保留原规则。可在浏览器里保存分数、比较新旧对话，不保存回答，也不需要 API Key。分数只反映这道题的表现。

**English** · Diagnose Codex reconnect loops and test skipped steps or ignored instructions. Follow the [English guide](./README.en.md) for a two-turn check with local scoring.

<!-- DIAGNOSTIC VIEW -->

<details><summary>查看重连排查和降智自测界面</summary>

[![按现象选择重连步骤](./assets/help.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/)

[![复制题目，在本机核对回答](./assets/quality.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/)

</details>

<!-- /DIAGNOSTIC VIEW -->

<!-- SCOPE -->

中英文排障工具收录 **47 个问题、87 套处理步骤**。按错误原文搜索，选择实际情况，照着步骤复测。支持复制客服模板和部分问题的本机助手提示词。

[提示词生成器](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#agents) 提供 **10 种职业、17 个任务模板和 96 条提示词**。选好后可以直接复制，也可以下载到项目里长期使用。[如何生成和修改 AGENTS.md →](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/agents-md-generator/)

**English** · Search 47 ChatGPT, Codex and API issues or compare subscription prices. [Build a Codex prompt](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents) from **10 roles, 17 task templates and 96 instructions**. Copy it into a chat or download it for your project. [Create and edit AGENTS.md →](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-generator/)

<!-- /SCOPE -->

**开源模块 · Open source**　[双语检索](./tools/guide-search.cjs)和[比价计算](./tools/prices.cjs)等模块采用 [MPL-2.0](./LICENSE)。[授权范围与复用示例](./NOTICE.md) · [Runnable examples](./tools/core.test.cjs). The license covers the listed source files. Original site content, artwork and branding are licensed separately.

**[下载单文件离线版](./index.html?raw=true) · [查看排障手册](./GUIDES.md) · [查看订阅标价](./PRICES.md)**

## Codex 提示词生成器

<!-- PROMPT VIEW -->

[![按职业推荐或自由搭配 Codex 提示词](./assets/prompts.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#agents)

<!-- /PROMPT VIEW -->

1. **选一套**　点「按职业推荐」，选一个或多个职业。想自己选，点「自由搭配」，从「按任务选」开始，也可以在「自己写」里补充要求。
2. **用一次**　点「复制提示词」，粘贴到 Codex，再写下这次要做的事。切换页面语言时，内置提示词会一起切换，手写内容保持原样。
3. **长期用**　点「下载 AGENTS.md」，放到项目最外层的文件夹。手机上先点「查看提示词」。已有同名文件时先备份，合并需要的条目，再在项目里新开对话。

**以后怎么改？** 用记事本或 VS Code 打开 `AGENTS.md`，改好后以 UTF-8 保存。也可以点「更多操作」→「导入已有文件」，在「已选」和「自己写」中调整，下载后对照原文件。生成器里的「使用与修改」还会教你把个人偏好和项目要求分开保存。

## 中英文使用指南

首页默认打开问题排查。选择「全球比价」可切换五档套餐、人民币与美元，点击地图查看地区明细，也可筛选后导出 CSV。App Store 标价单独列示。下载单文件后，打开 `index.html` 即可离线排障、查看地图和生成提示词。

<!-- ONLINE ENTRY -->

[中文指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/) · [English guides](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/)

[全球比价地图](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#global) · [各洲对比](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#continents) · [World price map](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#global) · [Compare continents](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#continents)

| 中文专题 | English guides |
| --- | --- |
| [ChatGPT Plus 各国价格](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/prices/chatgpt-plus-by-country/) | [ChatGPT Plus prices by country](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/prices/chatgpt-plus-by-country/) |
| [网页、iPhone 和安卓怎么选？](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/plans/web-vs-app/) | [Web, iPhone or Android?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/plans/web-vs-app/) |
| [付款未获批准或银行卡被拒](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/billing/payment-not-approved/) | [Payment not approved or card declined](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/payment-not-approved/) |
| [扣款了还是免费版](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/billing/charged-still-free/) | [Charged but still on Free](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/charged-still-free/) |
| [Codex 降智自测与排查](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/) | [Codex quality check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/) |
| [提示词生成器与 AGENTS.md](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/agents-md-generator/) | [Codex prompt builder and AGENTS.md](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-generator/) |
| [Codex 反复重连 1/5 到 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/) | [Codex Reconnecting 1/5 to 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/) |
| [看得到历史，启动新任务却失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/invalid-transport/) | [Invalid transport in mcp_servers.codex_app](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/invalid-transport/) |
| [正在重新连接到这台电脑](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-to-this-computer/) | [Reconnecting to this computer](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/) |
| [所选模型已满，换模型仍失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/selected-model-at-capacity/) | [Selected model is at capacity](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/selected-model-at-capacity/) |
| [Work 找不到 Codex 命令行程序](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/managed-execution-cli-path/) | [Work can’t find the Codex CLI](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/managed-execution-cli-path/) |
| [AGENTS.md 不生效或末尾缺失](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/agents-md-not-working/) | [AGENTS.md rules missing or ignored](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-not-working/) |
| [Windows 沙盒启动失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/windows-sandbox-failed/) | [Windows sandbox setup failed](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/windows-sandbox-failed/) |
| [打开旧任务后电脑变卡](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/high-cpu-usage/) | [High CPU usage in an old thread](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/high-cpu-usage/) |
| [MCP 工具连不上或找不到](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/mcp-server-failed-to-start/) | [MCP server failed to start](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/mcp-server-failed-to-start/) |
| [列表里找不到新模型](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/model-not-showing/) | [A model is missing from the picker](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/model-not-showing/) |
| [Codex 提示 401 未授权](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/401-unauthorized/) | [Codex 401 Unauthorized](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/401-unauthorized/) |
| [VS Code 扩展闪退 · 3221225477](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/vscode-exit-code-3221225477/) | [VS Code crash with code 3221225477](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/vscode-exit-code-3221225477/) |
| [ChatGPT 网页白屏或一直转圈](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/blank-screen/) | [ChatGPT is blank or stuck loading](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/blank-screen/) |
| [Windows 桌面版打不开](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/windows-app-not-opening/) | [Windows app won’t open](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/windows-app-not-opening/) |
| [登录后反复跳回登录页](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/login-failed/) | [ChatGPT sign-in keeps looping](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/login-failed/) |
| [生成的文件下载失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/file-download-failed/) | [Can’t download a generated file](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/file-download-failed/) |
| [文件上传失败或达到上限](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/file-upload-failed/) | [File upload failed or limit reached](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/file-upload-failed/) |
| [以前的聊天记录不见了](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/chatgpt/chat-history-missing/) | [Missing ChatGPT history](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/chatgpt/chat-history-missing/) |
| [API 429 · 限速还是额度不足](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/api/error-429/) | [API 429 — rate limit or quota?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/api/error-429/) |
| [API 401 · 密钥验证失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/api/error-401/) | [API 401 — incorrect API key](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/api/error-401/) |

<!-- /ONLINE ENTRY -->

## 问题排查

<!-- HELP VIEW -->

[![打开在线排障，搜索错误原文并查看处理步骤](./assets/help.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/#help)

<!-- /HELP VIEW -->

- **[付款未获批准](./GUIDES.md#issue-payment-not-approved)**　先看有没有扣款或待入账记录，再区分银行卡被拒、验证失败和通用提示。
- **[重复扣款](./GUIDES.md#issue-duplicate-charge)**　核对收据、收款方和结算周期。怀疑同时在网页和手机订阅时，先定位原渠道。
- **[退款与客服沟通](./GUIDES.md#issue-refund)**　按购买平台找官方处理入口。模板中的括号内容由自己填写，避免在公开留言中上传订单、卡号和账号资料。
- **[Codex 重连](./GUIDES.md#issue-reconnect)**　区分首条消息重连和每次请求都失败。若最后出现 401、429 或 `Selected model is at capacity`，优先核对最后一条报错。
- **[Windows 能看历史但新任务失败](./GUIDES.md#issue-invalid-transport)**　搜索 `Invalid transport`，对照启动入口、WSL 和本机文件夹，分开复测新任务和旧任务。
- **[API 额度](./GUIDES.md#issue-api-quota)**　区分组织预算、余额和请求速率。客服模板与排障路径均支持中文和英文。

在带有「复制完整提示词」的问题里，可以把提示词交给出问题电脑上的 Codex 或其他本机助手。先查看操作范围，再决定是否授权改动。首次打开跟随浏览器语言，切换语言保留当前步骤。客服模板也可单独选择语言。

## ChatGPT 全球比价地图与计费口径

<!-- PRICE SNAPSHOT -->

2026-12-25（UTC）网页月付快照，按[同一份汇率](https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2026.12.25/v1/currencies/usd.json)折算为人民币。覆盖 208 个地区，**≈ 为按税率反推的估算价**。未税参考金额与本人实际结账金额可能不同。

| 套餐 | 样本最低地区 | 未税月价（元） | 依据 | 美国未税价（元） | 可比地区 |
| --- | --- | ---: | --- | ---: | ---: |
| Go | [埃及](https://chatgpt.com/backend-api/checkout_pricing_config/configs/EG) | 23.94 | 渠道未税 | 53.48 | 172 |
| Plus | [坦桑尼亚](https://chatgpt.com/backend-api/checkout_pricing_config/configs/TZ) | ≈100.58 | 反推估算 | 133.69 | 200 |
| Pro 100 | [智利](https://chatgpt.com/backend-api/checkout_pricing_config/configs/CL) | 569.55 | 渠道未税 | 668.44 | 194 |
| Pro 200 | [菲律宾](https://chatgpt.com/backend-api/checkout_pricing_config/configs/PH) | 930.25 | 渠道未税 | 1,336.89 | 200 |
| Pro 500 | [智利](https://chatgpt.com/backend-api/checkout_pricing_config/configs/CL) | 2,826.25 | 渠道未税 | 3,342.21 | 198 |

Plus 有 192 个明确未税报价、8 个反推估算，另有 8 个地区缺少依据。

- [坦桑尼亚](https://chatgpt.com/backend-api/checkout_pricing_config/configs/TZ) Plus 原始月价为 49,900 TZS（含税）。按 18% 税率反推，49,900 ÷ 1.18 ≈ 42,288.14 TZS，估算为 **100.58 元/月**。
- [菲律宾](https://chatgpt.com/backend-api/checkout_pricing_config/configs/PH) Plus 原始月价为 1,100 PHP（含税）。支付渠道另列 982.14 PHP 未税价，直接折算为 **102.43 元/月**。

汇率日期为 2026-12-25，每美元兑 6.68442891 元人民币。

<!-- /PRICE SNAPSHOT -->

请分别核对[支持地区](https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories)、[购买渠道与币种](https://help.openai.com/en/articles/10421635-multicurrency-billing)、付款周期、税费和实际结账总额。商店内购列表没有逐项标明周期时，同名金额分开列示。含税金额只有在税率已知时才可反推未税估算。

<!-- PRICE VIEW -->

[![全球视角与报价排序](./assets/preview.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/#global)

[![按大洲查看高低报价](./assets/continents.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/#continents)

<!-- /PRICE VIEW -->

## 本地预览和人工维护

比价地图使用注明日期的网页月付快照，维护者手工核对后更新。校验、打开页面和自动部署均不会刷新报价。完整核验记录可用 `npm run refresh -- --import "快照.json"` 在本机导入。导入前备份原文件，确认原币、税别、汇率和时间。地图与地区表共用同一份数据。

- **使用工具**　用浏览器打开 `index.html`。页面内置排障资料、比价地图和提示词生成器，不需要启动服务器。
- **维护提示词**　[提示词正文与参考资料](./site/agents-library.json)、[职业与任务](./site/agents-profiles.json)、[双语说明](./site/agents-labels.json) 分开维护。修改后运行 `npm run sync`，同步单文件网页、中英文 README 和手册，再运行 `npm test`。
- **检查项目**　Node.js 22 或更新版本可直接运行 `npm test`。校验和静态构建使用内置模块，不需要安装依赖。
- **手工核价**　按 [商店记录](./site/listings.json) 中的地区回查原始页面，在实际核对后更新金额、币种和日期。排障内容维护在 [guides.json](./guides.json)，专题标题和来源在 [site/topics.cjs](./site/topics.cjs)。运行 `npm run sync` 同步网页和手册，再运行 `npm test`。仅修改日期不会让旧数据更准确。
- **本地预览**　运行 `npm run preview`，双击 `.preview/index.html`。运行 `npm run build:seo` 构建可部署的 `_site/`。这两个命令只写本机文件。
- **部署**　将 GitHub Pages 的 Source 设为 GitHub Actions。默认分支收到推送后，工作流校验已提交内容并生成站点，只发布静态网页。工作流不改写仓库，不采集新价格。若更换仓库名或域名，用 `npm run sync -- --site https://example.org/` 同步首页链接，自托管构建时设定 `SITE_URL`。
- **反馈**　可通过 Issues 提供问题、公开来源与核对日期。请先移除账号、订单、凭据和私人路径。

## 版权与使用说明

© 2026 EmberAI 万事屋

- **复用代码**　[授权清单](./NOTICE.md)中的检索、比价、校验、构建工具及测试按 [MPL-2.0](./LICENSE) 开源，允许商用。运行 `npm run test:core` 可用模拟数据试用检索和比价，无需下载网站素材或安装依赖。
- **个人使用**　可免费下载离线网页、复制排障步骤自用、分享本站链接及提交 Issue。
- **网站内容**　原创文章、排障文案、插画、界面设计和品牌标识未随代码开源。除法律和平台条款另有规定外，整站转载、镜像建站或将这些受保护的内容用于商业推广须另获授权。以上限制不适用于已按 MPL-2.0 开源的代码。

第三方资源遵循各自许可。底图来自 [Natural Earth](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-details/)，仅作地理定位示意。旗帜来自 [flag-icons](https://github.com/lipis/flag-icons)，MIT 许可文本随网页保留。本站为独立指南，与 OpenAI 无隶属关系。部分标明推广的第三方链接可能产生佣金。
