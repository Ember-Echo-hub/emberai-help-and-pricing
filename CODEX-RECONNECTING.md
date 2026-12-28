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
