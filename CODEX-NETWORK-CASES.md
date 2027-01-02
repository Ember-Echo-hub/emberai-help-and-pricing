# Codex waiting for network when the browser works · 网页能用，Codex 为什么还在重连？

**先分清卡在哪一步。** 浏览器能打开 ChatGPT，仍可能遇到桌面端连接失败。登录回跳后报错、消息发不出去、输出到一半才断开，需要核对的证据各不相同。如果已看到文件变更，先核对进度，避免重复执行。

[按报错找下一步](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#browser-works) · [检查连接地址](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#proxy-route) · [区分中断与漏步骤](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#compare)

**When does the failure start?** If you see `error sending request` just after browser sign-in, check the sign-in flow. If you see it after sending a task, check what already ran before retrying. If the reply started, inspect partial work and the last error together.

[Match an error to a check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#browser-works) · [Check a local endpoint](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#proxy-route) · [Separate incomplete output from missed instructions](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#compare)

## 同一条提示可能出现在不同环节 · Same wording, different stages

- **登录**　[#41434](https://github.com/openai/codex/issues/41434) 报告的是浏览器回跳后的 OAuth 交换失败。浏览器显示完成时，仍要确认客户端有没有登录成功。The browser returned to the app, but the subsequent exchange failed.
- **发送**　[#42936](https://github.com/openai/codex/issues/42936) 在新对话发送后看到两行报错。[另一次本机对照](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#send-test)里，服务端已读完请求才中断，6 次仍显示发送失败。This separate [local replay](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#send-test) shows why a send error alone cannot establish whether a request reached the receiver.
- **已经开始工作**　[#68259](https://github.com/openai/codex/issues/68259) 的报告提到工具已执行、连接中断以及工作区路由超时。若本机已经有改动，核实哪些完成了再继续。The author reported tool activity and interruptions. Check for completed actions before resuming.

## 18 份报告的逐项核对 · 18 public reports

2026-12-29 核对。10 份提到 `waiting for network`，5 份提到 `error sending request`，9 份写出 `5/5`。其中 3 份同时提到等待网络和 5/5，分别为 [#53222](https://github.com/openai/codex/issues/53222)、[#56594](https://github.com/openai/codex/issues/56594) 和 [#58525](https://github.com/openai/codex/issues/58525)。每份报告可计入多列。没有提及不代表没有发生。

Ten reports mentioned waiting for network, five mentioned error sending request and nine mentioned 5/5. Three mentioned both waiting for network and 5/5. Each column checks the title and opening post. A **1** means the phrase appears at least once. A **0** means we did not find that text. Rows describe what the author reported. They do not establish the underlying cause, frequency among users or the success rate of a fix.

| 来源 / Issue | 发布日 / UTC | waiting for network | error sending request | 5/5 | 首帖线索 / Reported clue |
| --- | --- | ---: | ---: | ---: | --- |
| [#17610](https://github.com/openai/codex/issues/17610) | 2026-04-13 | 0 | 0 | 1 | 重新打开时等待子进程退出超时 · Child process exit timeout on reopen |
| [#18471](https://github.com/openai/codex/issues/18471) | 2026-04-18 | 0 | 0 | 1 | 重试时本地 app-server 连接仍在 · Local app-server transport stays connected |
| [#29169](https://github.com/openai/codex/issues/29169) | 2026-06-20 | 0 | 0 | 1 | 新对话等待几分钟后开始响应 · First turn eventually starts |
| [#41275](https://github.com/openai/codex/issues/41275) | 2026-08-28 | 1 | 0 | 0 | Windows 的 Schannel 证书校验失败 · Schannel certificate validation |
| [#41434](https://github.com/openai/codex/issues/41434) | 2026-08-28 | 0 | 1 | 0 | 浏览器登录已返回，后续 OAuth 交换失败 · OAuth exchange after browser callback |
| [#42936](https://github.com/openai/codex/issues/42936) | 2026-09-05 | 1 | 1 | 0 | Mac 上发出首条消息后报错 · Mac app, first send |
| [#43899](https://github.com/openai/codex/issues/43899) | 2026-09-08 | 1 | 0 | 0 | 一般网页正常，Mac 应用反复重连 · Mac app retries despite general web access |
| [#44517](https://github.com/openai/codex/issues/44517) | 2026-09-10 | 1 | 0 | 0 | 网页可用，Windows 的 .env 留有旧代理，10061 · Stale proxy in .env, Windows error 10061 |
| [#46148](https://github.com/openai/codex/issues/46148) | 2026-09-17 | 1 | 0 | 0 | 网页可用，Mac 桌面端和终端仍失败 · Web works, desktop and terminal fail |
| [#51399](https://github.com/openai/codex/issues/51399) | 2026-10-06 | 1 | 1 | 0 | Mac 浏览器可用，桌面端 WebSocket 1006 · Browser Codex works, desktop WebSocket 1006 |
| [#52749](https://github.com/openai/codex/issues/52749) | 2026-10-10 | 0 | 0 | 0 | 新对话第二轮卡住，记录 10053 和 10054 · Second turn stalls with 10053 and 10054 |
| [#53222](https://github.com/openai/codex/issues/53222) | 2026-10-11 | 1 | 1 | 1 | 自定义地址拒绝连接 · Connection refused at a custom endpoint |
| [#53325](https://github.com/openai/codex/issues/53325) | 2026-10-12 | 0 | 0 | 1 | 网页版成功，Windows 应用报 1006 和 open_timeout · Web works, 1006 and open_timeout on Windows |
| [#56594](https://github.com/openai/codex/issues/56594) | 2026-10-23 | 1 | 0 | 1 | 同一账号在 Chrome 中可以使用 Work · Work succeeds in Chrome |
| [#58525](https://github.com/openai/codex/issues/58525) | 2026-10-31 | 1 | 0 | 1 | 换热点后仍能复现 · Persists on a mobile hotspot |
| [#65462](https://github.com/openai/codex/issues/65462) | 2026-12-03 | 1 | 1 | 0 | 本机转发服务未运行 · Local proxy unavailable |
| [#68259](https://github.com/openai/codex/issues/68259) | 2026-12-15 | 0 | 0 | 1 | 记录了工作区路由超时及断流 · Workspace routing timeout and stream interruption |
| [#68538](https://github.com/openai/codex/issues/68538) | 2026-12-16 | 0 | 0 | 1 | 浏览器可用，桌面端 WebSocket 连接报 HTTP 403 · Web works, HTTP 403 on WebSocket connection |

## 网页能用，Codex 仍连本机地址 · Check the selected endpoint

如果报错里有 `127.0.0.1`，先确认端口属于哪个服务。内置 `openai` 看用户配置中的 `openai_base_url`，自定义提供方看对应的 `[model_providers.<id>]` 下的 `base_url`。[社区用户的 Ollama 案例](https://community.openai.com/t/codex-stuck-on-reconnecting-despite-working-internet/1398443)提到本机服务已经停止，旧地址却还在生效。此案例不计入上面的 18 份报告。

[两版 Windows CLI 的 54 轮本机实测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#provider-check)里，关闭同一类自定义服务，另一地址仍正常。保留默认流式重试时，12 次首错都含 `10061`。将 `stream_max_retries` 设为 0 的 12 次首错都含 `Reconnecting... waiting for network` 和 `Connection failed: error sending request`。调整重试次数不能恢复本机服务。

If a loopback address is refusing connections, check the selected provider before editing any setting. With default retries and the selected endpoint running, all 24 requests reached that endpoint. When it was down, the other listener still answered a local GET, but all 12 first errors included `10061`. The [four retry conditions](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#provider-check) share six runs with this comparison. The 54 trials used local fixtures and stopped at the first error in offline cases. They do not measure browser availability, cloud models or eventual recovery.

[官方配置参考 / Configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) · [原始记录 / Trial data](./site/codex-providers.json) · [复现脚本 / Reproduction script](./tools/codex-provider-check.cjs)

## 取样和复核 · How to check the counts

2026-12-29 10:59–11:00（北京时间），用六道中英文重连问题分别检索。问题覆盖发送失败、浏览器能用、1/5 到 5/5、本机连接和 Windows 首条消息。各题内网址去重后共 77 条链接，保留其中直接指向 `openai/codex` 的 25 条问题链接，按编号去重为 18 份，表内没有剔除不符合预期的案例。报告由用户提交，搜索用词会影响样本，不能据此估计故障发生率。

The six searches produced 77 links after deduplication within each query. Among them, 25 links pointed directly to issues in the public Codex repository, giving 18 distinct issue numbers. We kept the entire set. A fresh search may return different results.

复核时依次打开表内的原始链接，只检查标题和首帖正文，不计评论。两个英文短语忽略大小写。`5/5` 允许斜线前后有空格，两端不能紧邻其他数字。原帖后续可能编辑。表内没有复制日志、账号或设备标识。

To reproduce the fixed sample, open each linked report and search its title and original body, excluding comments. Match the two English phrases case-insensitively. Allow spaces around the slash in 5/5 and exclude adjacent digits. Reports can be edited after the check.

[OpenAI 网络建议 / Network guidance](https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps) · [WebSocket 1006](https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1) · [Windows 10061](https://learn.microsoft.com/en-us/windows/win32/winsock/windows-sockets-error-codes-2) · [HTTP 403](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403)

EmberAI 万事屋独立整理。Independent review by EmberAI.
