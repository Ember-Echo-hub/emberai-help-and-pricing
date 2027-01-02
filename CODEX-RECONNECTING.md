# Codex 重连时会重新读取 AGENTS.md 吗？

在两版 Windows CLI 的本机对照里，追问发出后才修改文件，**60 次自动重试都没有带上新标记**。同一任务完成后，再运行一次 `codex exec resume`，12 组请求都同时带着新旧标记。改完文件直接另开会话，12 组都只带新标记。

[按症状排查 Reconnecting 1/5 到 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/) · [查看完整对照表](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#rule-reload) · [做两轮降智自测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#test)

> **Does a Codex retry reload AGENTS.md?** In a local Windows CLI replay, 0/60 automatic retries contained a marker added after dispatch. After completion, 12/12 resumed sessions contained both markers. In the separate fresh-session group, 12/12 contained only the new one. These counts describe outgoing requests. They cannot establish instruction priority or model quality. [Reconnect guide](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/) · [Methods and results](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#rule-reload)

## 读懂一次重连

这一组的记录是 `mid-retry`。把 [JSON 明细](./site/codex-rule-edits.json) 里的 `first`、`follow`、`reopen` 连起来，可以还原改动发生的时机。

| 顺序 | 发生了什么 | 请求中看到的标记 |
|---|---|---|
| 1 | 新项目只写旧标记，首轮收到固定的 OK | `O` |
| 2 | 恢复原会话，追问到达本机服务 | `O` |
| 3 | 此时才替换文件内容，再让第一次响应中断 | 这一步没有发请求 |
| 4 | CLI 从 1/5 重试到 5/5，最后一次收到 OK | `OOOOO` |
| 5 | 保留改后的文件，重新运行 resume | `B` |

所以 `follow: "OOOOOO"` 中，第一位是改文件前的追问，后面五位才是改完后的重试。另一个条件 `resume-cut` 把改动提前到恢复会话之前，两个条件各测 12 组，分别得到 `OOOOOO` 和 `BBBBBB`。

## 如何核对 54 组记录

2026-12-28 在 Windows 上分别运行 Codex CLI `0.177.3` 与 `0.180.0-alpha.5.1`。每组重新创建临时 Git 项目和空的 `CODEX_HOME`。项目根目录只放一个 15 字节的标记。把 `PROJECT_RULE_23` 和 `PROJECT_RULE_77` 互换，各方向每版重复 3 次。未改动对照每版只跑 3 次。

`O` 只含原标记，`N` 只含新标记，`B` 两者都有，`-` 两者都没有。脚本仅在请求的 `instructions` 和 `input` 中检查标记。旧内容可能来自会话历史，不能据此推断两条规则的优先级。

| 条件 | 组数 | 每组 follow | 每组 reopen | 含首轮的请求总数 |
|---|---:|---|---|---:|
| 原文件不动，恢复会话，unchanged | 6 | `O` | 无 | 12 |
| 先改文件再新开，fresh | 12 | `N` | 无 | 24 |
| 先改文件再恢复，resume | 12 | `B` | 无 | 24 |
| 先改再恢复，模拟断流，resume-cut | 12 | `BBBBBB` | 无 | 84 |
| 追问发出才改，模拟断流，mid-retry | 12 | `OOOOOO` | `B` | 96 |

合计 240 次 POST，包括 54 次首轮、54 次首次追问、120 次重试和 12 次再恢复。每组的 5 次重试属于同一段会话，不能当作 5 个独立用户。

## 复现与边界

在源码根目录使用 Node.js 24、Git 和可信的本机 CLI。把示例路径替换为实际程序路径，每个版本分别运行一次。下列命令输出该版本的 27 组结果。

```powershell
node tools/codex-rule-check.cjs "D:\Codex\codex.exe" 3
```

[实验入口](./tools/codex-rule-check.cjs) · [会话与临时目录](./tools/codex-context-check.cjs) · [本机 SSE 响应](./tools/codex-retry-check.cjs) · [OpenAI 项目规则读取说明](https://developers.openai.com/codex/guides/agents-md/)

模拟服务只监听本机回环地址。在断流组，前五次响应均在 `response.created` 之后、正文之前结束，第六次返回固定的 OK。实验没有调用云端模型，也没有检测桌面端 WebSocket、服务端路由或模型能力。

如果界面显示 `waiting for network` 或 `error sending request`，先[核对原请求是否已经执行](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#send-test)。如果在新会话里也看不到新规则，再查[目录层级和文件字节上限](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#instruction-size)。

## Codex 重连和上下文压缩有什么区别？ · Retry or compaction?

**先核对漏掉的是谁说的。** 如果关键条件只出现在助手之前的计划里，把它明确写进下一次要求，再对照文件和测试结果。单独出现 `Reconnecting` 不能证明历史已压缩。

[中文实验与追问示例](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#compaction) · [English results and example](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#compaction) · [逐次记录 / Observations](./site/codex-compaction.json) · [脚本 / Script](./tools/codex-compact-check.cjs)

2026-12-29，Windows CLI 0.177.3 和 0.180.0-alpha.5.1 各运行 18 个独立会话。下表只统计每个会话首次发出的追问。首轮用户消息和助手回复各有一个不同的标记。

| 条件 / Condition | 用户标记 / User marker | 原助手消息中有回复标记 / In assistant message | 任何位置有回复标记 / Anywhere |
|---|---:|---:|---:|
| 不压缩 / No compaction | 12/12 | 12/12 | 12/12 |
| 摘要省略回复标记 / Summary omits marker | 12/12 | 0/12 | 0/12 |
| 摘要保留回复标记 / Summary keeps marker | 12/12 | 0/12 | 12/12 |

每行有 6 个会话在追问流开始后、收到正文前断开一次。18 次自动重试与各自断开前的请求相比，七个标记检查值均未变化。总计 114 个 HTTP 请求，包含 36 次首轮、24 次生成指定摘要的请求、36 次首次追问和 18 次重试。

Each trial used a new project and a temporary home. On the follow-up, the CLI resumed the same session. The local fixture supplied the summary text. All 18 retries matched their initial follow-ups on the seven marker checks. This measures the client's outgoing request content. It cannot establish how often real summaries omit details or how a model uses its context.

模拟服务报告首轮输入 70,000、输出 10 个 token，实际消息很短。实验用 110,000 和 50,000 两个阈值控制是否压缩。两版均提示使用备用模型元数据。没有连接云端模型，也没有评估桌面端或真实长对话。复现时无需改动个人配置，使用仓库根目录、Node.js 24、Git 和可信的本机 CLI。每个版本运行一次，替换下方程序路径。

```powershell
node tools/codex-compact-check.cjs "D:\Codex\codex.exe" 3
```

[官方配置说明](https://learn.chatgpt.com/docs/config-file/config-reference) · [CLI 压缩命令](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

## 为什么 Codex 新对话正常，恢复旧会话却像降智了？

在命令行里，先确认恢复的是原会话，再核对两次请求使用的推理强度。2027-01-03，我们在 Windows 上用同一条追问比较新会话与 `codex exec resume`。默认值从 low 改为 high 后，0.177.3 两边都发出 high，0.180.0-alpha.5.1 的新会话发出 high，旧会话仍发出 low。反方向的结果见[中文实测与复现方法](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/#resume-effort)。

### Does Codex keep the old reasoning effort on resume?

When we changed the default or dropped the initial override, the fresh and resumed requests sent different `reasoning.effort` values in 0/16 comparisons on 0.177.3 and 16/16 on 0.180.0-alpha.5.1. With the same explicit override on both runs, all 16 pairs across both builds matched the requested level. These are Windows CLI requests to a local server that always returned OK. We did not evaluate model quality, the desktop app or automatic retries.

[English results and test design](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#resume-effort) · [56 组本地请求记录 / Trial data](./site/codex-effort.json) · [复现脚本 / Reproduce locally](./tools/codex-effort-check.cjs) · [官方命令参考 / CLI commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

测试仅核对两版非交互式 CLI 发出的参数。本机服务固定回复 OK，没有评估模型能力、桌面端或自动重试。
