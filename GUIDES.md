# ChatGPT 与 Codex 问题排查

**[打开在线排障 ↗](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#help)** · [English troubleshooting](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#help) · [下载离线版](./index.html?raw=true)

**[Codex 重连分诊](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/)** · **[Codex 降智自测](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/quality-check/)** · [Reconnect help](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/) · [Quality check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/)

[等待网络与发送失败](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-5-5/#waiting-for-network) · [Reconnecting... waiting for network](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#waiting-for-network) · [Error sending request](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#send-test)

**[提示词生成器](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=zh#agents)**　按职业推荐或自由搭配。点「使用与修改」查看文件放在哪里、怎样合并已有约定。[如何修改 AGENTS.md](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/agents-md-generator/)

**[Prompt builder](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents)**　Choose a role or build your own prompt. Select **Use & edit** to save or merge your instructions. [How to edit AGENTS.md](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-generator/)

在万事屋的搜索框里粘贴报错，就能查找对应步骤。在这份文字版里按 Ctrl + F（Mac 用 ⌘ + F）打开搜索框，粘贴错误原文查找。

部分问题提供完整提示词。请先用出问题电脑上的 Codex。Codex 无法工作时，粘贴给 [WorkBuddy](https://www.workbuddy.cn/) 或其他可在本机操作的助手。代操作指引核对于 2026-12-26。

基础排障内容核对于 2026-12-25，客服申诉核对于 2026-12-26。后续核对日期见各条目。实机案例只说明当时重测的结果。

遇到退款、续费或账号问题？下方带「客服申诉」的条目有中英文模板。用自己的账号联系官方，别在公开留言中提供账单或个人资料。

- [Codex 一直重连，等待网络或卡在 5/5](#issue-reconnect) · Codex
- [提示所选模型已满](#issue-capacity) · ChatGPT / Codex
- [Codex 降智？漏步骤、不听指令](#issue-codex-quality) · Codex
- [Codex 用过中转站，怎么切回 ChatGPT 登录？](#issue-codex-official) · Codex
- [回答到一半突然中断](#issue-stream) · ChatGPT / Codex
- [提示已达到使用上限](#issue-usage) · ChatGPT / Codex
- [第三方工具提示额度用完](#issue-app-limit) · Codex
- [Codex 提示 401 未授权](#issue-codex-401) · Codex
- [付款未获批准，下一步查什么？](#issue-payment-not-approved) · ChatGPT
- [付款时提示银行卡被拒](#issue-card-declined) · ChatGPT
- [付款验证页打不开](#issue-payment-auth) · ChatGPT
- [扣款了但没开通 Plus](#issue-paid-pending) · ChatGPT
- [ChatGPT 重复扣款或同月扣了两次](#issue-duplicate-charge) · ChatGPT
- [刚买错账号或套餐，怎么退款](#issue-refund) · ChatGPT · 客服申诉
- [忘关自动续费，已经扣款](#issue-renewal-refund) · ChatGPT · 客服申诉
- [续费没扣成，宽限期怎么停](#issue-renewal-unpaid) · ChatGPT · 客服申诉
- [账号被封了，怎么申诉](#issue-account-appeal) · ChatGPT / Codex · 客服申诉
- [收到警告或被临时停用](#issue-account-notice) · ChatGPT / Codex · 客服申诉
- [登不进去，怎么关自动续费](#issue-cancel-access) · ChatGPT · 客服申诉
- [怎么联系 OpenAI 人工客服](#issue-contact-human) · ChatGPT / Codex / API · 客服申诉
- [找不到刚发布的新模型](#issue-missing-model) · ChatGPT / Codex
- [打开 ChatGPT 后白屏或一直转圈](#issue-blank) · ChatGPT
- [无法登录或反复跳回登录页](#issue-login) · ChatGPT
- [Codex 能看历史，却开不了新任务](#issue-invalid-transport) · Codex
- [点了图标，桌面端没弹出窗口](#issue-startup) · Codex / ChatGPT
- [Windows 上的 Codex 扩展闪退](#issue-extension-crash) · Codex
- [Work 找不到 Codex 命令行程序](#issue-work-cli) · Codex
- [打开旧任务后电脑很卡](#issue-slow) · Codex
- [Windows 沙盒启动失败](#issue-sandbox) · Codex
- [Skydive 打不开或连不上](#issue-skydive) · Codex / ChatGPT
- [MCP 工具连不上或找不到](#issue-mcp) · Codex
- [写了 AGENTS.md，Codex 没照做](#issue-agents) · Codex
- [开了电脑操控，仍然点不了](#issue-computer-use) · Codex / ChatGPT
- [能读项目，却不能改文件](#issue-read-only) · Codex
- [终端登录后仍提示未登录](#issue-cli-auth) · Codex
- [长对话提示上下文已满](#issue-context) · Codex / ChatGPT
- [以前的聊天记录不见了](#issue-history) · ChatGPT
- [文件上传失败或提示次数已满](#issue-upload) · ChatGPT
- [生成的文件点不开或下载失败](#issue-download) · ChatGPT
- [换设备后，原来的订阅不见了](#issue-subscription) · ChatGPT
- [发送后提示“出了点问题”](#issue-something-wrong) · ChatGPT
- [API 返回 401，密钥验证失败](#issue-api-key) · API
- [API 返回 429，请求太快](#issue-api-rate) · API
- [API 返回 429，额度不足](#issue-api-quota) · API
- [API 返回 5xx 或请求超时](#issue-api-service) · API
- [API 找不到模型或返回 403](#issue-api-model) · API
- [一直显示「正在重新连接到这台电脑」](#issue-local-reconnect) · ChatGPT / Codex

<a id="issue-reconnect"></a>

## Codex 一直重连，等待网络或卡在 5/5

> Reconnecting 1/5 … Reconnecting 5/5

发送后停在 waiting for network，先核对任务进度，再用空白对话测试。若首条重试后能回复，或输出中途断开，按实际现象分开排查。

内容核对 · 2026-12-29

**注意**　先保存未发送的文字。仅在 Windows 确实使用系统代理、当前版本支持对应选项时，才考虑修改配置。

<details><summary>复制完整提示词 · 先核对任务进度，再排查连接</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Codex 一直重连，等待网络或卡在 5/5 · Windows 系统代理」。
问题线索　Reconnecting 1/5 … Reconnecting 5/5

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 如果看到 Reconnecting... waiting for network 或 Connection failed: error sending request，先只读核对任务进度和已有变更。不要重发原任务。先区分发送前、请求中和部分输出后断线。核对本机转发仅限已配置的服务，不能凭报错判定代理故障。

2. 先确认出问题的是桌面应用、扩展还是命令行，以及系统和启动入口。只看最近一次首条消息重连的错误类型和时间。若最后是 401、用量上限或 at capacity，转到登录、用量或模型选择，不改网络。

3. 查当前客户端实际用的 CODEX_HOME 和 config.toml。只核对该目录 .env 中代理项是否存在，不展示值。对照应用继承的 HTTP_PROXY、HTTPS_PROXY、ALL_PROXY、NO_PROXY 与系统代理。仅判断来源、是否生效和本机端口能否连接。区分 WebSocket 握手超时、回退 HTTP 和服务端报错。先确认端口类型，不猜端口号。

4. Windows 确实在用可达的系统代理、客户端没读到并且该版本支持时（若能运行对应 CLI，可用 codex features list 核实），备份实际配置，在唯一的 [features] 下按支持情况设置 respect_system_proxy = true 和 system_proxy_fallback = true。保留其他键，验证 TOML 和启动结果。不支持的开关别写。若是失效的自定义启动参数，只修这个客户端的来源。

5. 没有系统代理就跳过这些开关。检查到 chatgpt.com 的 443 连接和长连接拦截。需要时让我换一条获准网络对照。若只是公司网关拦截，给我一句能交给网管的话，不修改全局代理、防火墙或证书。

在原场景复测
等我保存工作后重开原客户端。两个新对话各发一次「只回复 OK」，两次都直接收到完整回复且不再从 1/5 数到 5/5。若失败，撤回无效改动并指出停在哪一段。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### Windows 系统代理

1. **用记事本打开配置**　先确认使用 Windows 系统代理。安装了 CLI 时可用 codex features list 核对该 CLI 的开关，桌面端可能使用另一版本。若不能确认支持，先选「没用系统代理」做对照。确认后按 Win + R 打开 `%USERPROFILE%\.codex`（自定义过 CODEX_HOME 则用实际目录），备份 config.toml，再用记事本打开。
2. **找到 [features]**　搜索 [features]。只对已确认支持且尚未开启的选项做对照，已是 true 的不用再写。已有同名键就修改原值，不要重复。缺少分区时在文件末尾另起一行写 [features]。

   这是 [features] 下的两个独立选项。先核对 respect_system_proxy 是否读取系统代理。system_proxy_fallback 若已开启就保持原样。每次只试一项，无改善则还原。

   ~~~
   respect_system_proxy = true
   system_proxy_fallback = true
   ~~~

3. **保存后重开 Codex**　在记事本点「文件 → 保存」。保存任务，右键点任务栏右下角的应用图标，退出后从开始菜单重开。

**怎么算修好了**　连续新建两个对话，各发一次「只回复 OK」，两次都直接收到 OK，没有再从 1/5 数到 5/5。

**还没解决？**

- 如果这个版本提示「未知功能」或不支持某一项，就撤回该项。装过命令行的用户可按 Win + R，输入 powershell 后回车，再输入 codex features list 并回车，只核对当前命令行支持的开关。
- 没有 config.toml 时，在记事本首行写 [features]，下一行只填本次要验证的选项。「文件 → 另存为」选「所有文件」，以 config.toml 保存到已确认的配置目录。
- 自定义过 CODEX_HOME 的话，在文件资源管理器地址栏粘贴实际目录后按回车。若新配置报错，换回备份，按原安装渠道更新客户端。

#### 只在命令行里重连，已装本机代理

先打开自己的代理软件，找到 HTTP 或混合端口。按 Win + R 打开「运行」，输入 powershell 后按回车。粘贴下面整段，按回车，再按提示填端口并回车。这段命令只让这个窗口启动的 Codex 使用该端口，关掉窗口就失效。

~~~powershell
$port = [int](Read-Host '本机 HTTP 代理端口')
if ($port -ge 1 -and $port -le 65535) {
  $env:HTTP_PROXY = "http://127.0.0.1:$port"
  $env:HTTPS_PROXY = $env:HTTP_PROXY
  codex
} else { Write-Error '端口要填 1 到 65535 之间的整数' }
~~~

在新打开的 Codex 发「只回复 OK」。若首条消息正常，核对旧启动器的端口。请勿填写 SOCKS 专用端口或别人的地址。

### 没用系统代理

1. **换个网络试一句**　保存任务。如果条件允许，把电脑连到手机热点。新建对话，发「只回复 OK」。
2. **只有原网络会重连**　把下面这段话复制给负责网络的人。在家用网络上，可以先用刚才测试正常的网络继续。

   这段话请对方检查聊天连接有没有被提前切断，不需要自己运行。

   ~~~
   请检查到 wss://chatgpt.com/ 的 TCP 443 连接，允许 Upgrade: websocket 握手，并检查网关是否提前关闭长连接。
   ~~~

3. **换网也一样**　从原安装渠道更新应用，保存任务后完全退出再开。重连五次仍没回复，点上方「五次后仍失败」。

**怎么算修好了**　把电脑连回原网络，连续开两次新对话，第一条消息都能直接发出去并收到回复。

**还没解决？**

- 以前用过代理的，在 Windows 开始菜单打开「设置 → 网络和 Internet → 代理」，核对是否还指向已停用的程序。公司电脑先让管理员核对。
- 如果能收到开头，写到一半才掉线，按下方的回答中断处理。

### 五次后仍失败

1. **先读最后一行**　展开报错。WebSocket 1006 表示异常关闭，记下是在连接建立前还是输出中途发生。若显示 workspace routing discovery timed out，先核对已执行的操作，再在同一工作区新开空白对话，只发“回复 OK”。看到 at capacity 就按下方「提示所选模型已满」处理。有用量重置时间就等到那个时间再试。
2. **看到 401 就重新登录**　在报错的应用里点头像 → 退出登录，再用原账号登录。用命令行的，搜「终端登录」。
3. **10061 是哪个地址拒绝了连接？**　先看报错里的地址和端口。若指向本机，核对自定义服务的 base_url、CODEX_HOME 下 .env 中的代理和系统代理，确认对应服务在运行。只显示超时就先做网络对照。不要公开配置内容。

**怎么算修好了**　回到原来的应用，新对话第一条消息能收到完整回复，末尾不再出现报错。

**还没解决？**

- 如果任务已经改过文件，点开变更列表，先核对已完成的部分，再让它继续。
- 把最后一行英文报错粘贴到上面的搜索框，通常比搜「重连」更准。

### 等待网络，发送失败

~~~
Reconnecting... waiting for network
Connection failed: error sending request
~~~

1. **重发前核对任务**　看到 Connection failed: error sending request，先看任务记录、文件变更和外部操作是否完成。这条提示无法证明请求没到达。不要重复提交原任务。
2. **用空白对话做对照**　查看 OpenAI 服务状态。在原应用新建 Codex 对话，只发“只回复 OK”。再用同一账号、同一网络试普通网页聊天。网页可用也要单独核对 Codex。
3. **只换一个条件**　若仍失败，在允许使用的另一网络用同一应用再试一次。若仅原网络失败，请管理员核对 HTTPS 和 WebSocket 升级。两边都失败且曾配置本机转发时，核对客户端实际使用的地址和本机服务是否运行。
4. **核对应用并记录结果**　核对应用版本和近期配置变动。记录时间与时区、客户端版本、两行报错和对照结果。仍然失败时只提供脱敏信息，不附密钥、完整地址或原始日志。

**怎么算修好了**　回到原应用和原网络，新对话能收到完整的 OK，末尾没有连接错误。确认原任务进度后，只继续未完成的步骤。

**还没解决？**

- 若还没发出，发送键就是灰色，查“正在重新连接到这台电脑”。
- 若已收到部分输出，查“回答中断”。看到 401 或 at capacity 时，优先按最后一行的具体报错处理。

<a id="issue-capacity"></a>

## 提示所选模型已满

> Selected model is at capacity. Please try a different model.

你选的模型现在太忙，暂时接不了新任务，可以换个可用的模型继续。

**注意**　别同时开多个窗口重试，尤其是已经改过文件的任务。

<details><summary>复制完整提示词 · 保留进度，换可用模型接着做</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「提示所选模型已满 · 先把任务做完」。
问题线索　Selected model is at capacity. Please try a different model.

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 查看最后一条报错，区分模型繁忙、账号用量耗尽、401 和网络重连。如果只显示 at capacity，不要重装或反复重试。核对原任务是否仍在执行。只查看当前会话、我指定的项目和已有改动。

2. 能换模型就告诉我在哪切换到已有权限的模型。命令行可用 /model。若所有模型都失败，请我对照同一工作区的网页、用量和服务状态。只有提示给出恢复时间才引用它。

3. 若我已换到能工作的 Codex、WorkBuddy 或 OpenCode，在当前工具里接手即可，不要再安装别的客户端。看不到原任务时，只问我要目标和最后完成的事。核对已写入的文件和未决操作，再做原授权范围内剩下的部分，别重复提交、发布或付款。

4. 无法在这里继续时，给我一段能直接粘贴到下一段对话的交接文字，列出目标、已完成、剩余步骤和限制。不要声称能给原模型扩容。

在原场景复测
验证下一步实际完成且没有重复执行。原模型能否使用单独标明，等我切回来在新对话里发「只回复 OK」收到回复才算恢复。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 先把任务做完

1. **记下做到哪一步**　复制没发出去的内容。如果在用 Codex，先点开「变更」，看看哪些文件已经改过。
2. **切换模型**　点输入框旁的模型名，选另一个可以用的模型。命令行用户在 Codex 对话框输入 /model 后按回车，选择模型再按回车确认。
3. **接着做**　在原对话发下面这句话。如果只能新建对话，把原任务目标和剩下的要求一起贴过去。

   这句话让它先核对已有进度，避免从头再做一遍。

   ~~~
   先核对文件和现有进度，只做剩余步骤。已完成的操作不要重复。
   ~~~

**怎么算修好了**　替代模型能接着完成任务。要确认原模型也恢复了，切回原模型发「只回复 OK」，能收到 OK 即可。

**还没解决？**

- 必须用原模型时，等提示的倒计时结束再发一次。没显示时间就稍后再试。
- 如果只有旧对话出错，把原任务目标、已完成的内容和剩下的要求带到新对话。

### 每个模型都报错

1. **先用新对话测试**　保持原账号和工作区，新建对话发「只回复 OK」。能收到回复，就把进度带到新对话。
2. **看清是繁忙还是限额**　点 ChatGPT 头像 → 设置 → 用量。有 Usage limit reached 或重置时间，就按下方「提示已达到使用上限」处理。
3. **对照网页和应用**　用同一账号在网页上试同一个模型。只有应用失败就更新后重开。两边都失败，点本站顶部「服务状态」，有故障就等恢复后再试。

**怎么算修好了**　同一账号下，原来报错的模型能连续回答两条短消息。

**还没解决？**

- 服务恢复后若只有一个工作区仍报错，记下模型名、当地时间和时区、客户端版本和错误原文，交给工作区管理员或官方支持。

### 用 OpenCode 继续

1. **打开 OpenCode**　还没安装时，在浏览器地址栏输入 opencode.ai/download 后按回车，选桌面版。打开 OpenCode，在输入框键入 /connect 并回车，选 OpenAI。
2. **用自己的账号授权**　选「Sign in with ChatGPT」。如果列表里有「Codex browser (legacy)」，也可以选它。只在官方登录页完成授权，再回到 OpenCode。
3. **选项目和可用模型**　打开原项目文件夹。在 OpenCode 输入框键入 /models 并按回车，选一个能用的模型。把下面这句和剩下的任务一起发给它。

   这句话只让它先看进度。先确认原客户端已停止修改文件，再让它接手。

   ~~~
   请先查看这个目录中的现有改动。我接下来会补充目标和剩余要求，确认进度前先不要改文件。
   ~~~

**怎么算修好了**　OpenCode 能读到原来的文件，并接着完成下一步。换客户端后，原模型是否有空位仍要单独测试。

**还没解决？**

- 也可以打开「设置 → 提供商 → OpenAI → 连接」。
- 它和原客户端共用套餐额度。看到正在重试时先等这一轮结束，仍提示繁忙就换模型。

<a id="issue-codex-quality"></a>

## Codex 降智？漏步骤、不听指令

> Codex · Instruction following & response quality

先在相同模型、推理强度和工作区里做两次对照。记下漏掉的要求，再比较新旧对话或不同版本。

内容核对 · 2026-12-27

**注意**　一次答错、回复变短或出现陌生的模型名，都不足以证明后台切换了模型。先自测，无需回退版本。

<details><summary>复制完整提示词 · 一次检查版本、对比效果并准备还原</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Codex 降智？漏步骤、不听指令 · 先查模型」。
问题线索　Codex · Instruction following & response quality

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先核对模型、工作区和推理档位。查明桌面端、独立 CLI、VS Code 实际使用的程序和版本，区分本机显示与服务端分配。检查实际 CODEX_HOME、config.toml、AGENTS.md、AGENTS.override.md 和项目覆盖项。先在两个新会话用同一道有标准答案的题建立对照，不凭语气判断后台模型。

2. 如果是选错模型或推理档位，先让我选回原来的设置再测。正常就停止。若我只想检查，停在诊断结果。若确实要对比 Windows 上的 0.180.0-alpha 和 0.177.4，先列出回退影响，备份所有将改的文件与环境变量原值，记下哪些原本不存在，等我明确同意。

3. 只在 Windows 上的全局 CLI 确由 npm 管理、官方包版本存在、客户端兼容且能复原时，运行 npm install -g @openai/codex@0.177.4。等原生包安装完，用 npm ls -g @openai/codex --depth=0、codex --version 和实际 codex.exe --version 核对三者均为 0.177.4。不一致时先查 PATH。

4. 仅在桌面端支持时，将用户级 CODEX_CLI_PATH 指向匹配系统架构的原生 codex.exe 绝对路径，不能是 codex.cmd 或 .ps1。不要覆盖内置文件。让我保存工作并完全重开客户端，再按新进程或启动日志核对真实路径和版本。runtimeSource=override 只作辅助。VS Code 仅在我选用该开发选项且扩展支持时，单独备份并把 chatgpt.cliExecutable 指向同一文件。

5. 先保持同一模型、同一档位，复测相同任务。之后每次只试一项。经我选择且模型支持时，将实际配置顶层 model_reasoning_effort 设为 "high"，不降低已有更高档位。若我想减少进度消息，先检查覆盖规则，再把下面两行各追加一次到生效的用户 AGENTS.md，保留原文。这只是回复偏好。
Spend time on thinking; you do not need to use the commentary channel to report progress to me.
DO NOT send optional commentary.

6. 如无改善或启动异常，按备份先恢复路径和编辑器设置，再恢复原 CLI 版本、推理档位和这次追加的两行。保留后续改动。需要新版时再明确区分原版与 npm install -g @openai/codex@latest。若操作会中断你当前的会话，先交给我重开后的复查说明。

在原场景复测
列出原版与测试版的实际运行路径、版本、两次任务结果和逐项还原方法。无法核实的单独列出，不把客户端回退说成能固定服务端模型。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 先查模型

1. **看新对话选了什么**　打开 Codex，新建对话，点输入框下方的模型和推理选项。看到 Power 滑杆就点「高级」。记下模型全名和推理档位。
2. **用同一道题试两次**　选回你要用的模型，保持原来的推理档位。开两个新对话，各发一次同样的短任务。比如让它从一段文字里找出三个日期，按时间排序，再核对有没有漏项。
3. **查更新前后的差别**　只想检查时，把下方「检查提示词」发给本机 Codex 或 WorkBuddy。想一次查完并准备版本对比，用上方「复制完整提示词」。

   这段话只让 Codex 查版本、模型和配置，不会要求它安装软件或改设置。

   ~~~
   我在 Codex 更新后遇到回答变浅、漏步骤或显示 GPT-5.6 Luna 的情况。请只读排查，不要改任何设置。先核对实际使用的程序和配置，不改账号，不打断正在运行的任务。
   1. 记录操作系统、Codex 桌面版、全局 npm CLI、VS Code 扩展各自的版本和安装来源。区分终端命令、桌面端实际启动的程序和扩展进程。只看与版本和路径有关的信息。
   2. 核对当前账号所在工作区、模型选择器和推理强度。检查 CODEX_HOME、CODEX_CLI_PATH、用户及项目 config.toml、AGENTS.md 和 AGENTS.override.md 有没有覆盖选项。只列相关项，不输出密钥、聊天或完整日志。
   3. 把确认的模型名、配置值、客户端版本和无法核实的部分分开写。给我一条可以在两次新对话里原样复用的小测试，写清合格标准。不要根据回答风格猜后台型号。
   ~~~

**怎么算修好了**　两次新对话都显示你选的模型，答案都包含三个正确日期且顺序一致。已经恢复就不用换版本。

**还没解决？**

- 想单独试高推理，在模型菜单里选 High，再用原题对比。这个选项会增加思考时间和用量，不能指定后台路由。
- 模型列表里找不到原来的型号？先看下方「找不到刚发布的新模型」。

### 试用 0.177.4

1. **先让 Codex 做备份**　在这台 Windows 电脑上打开 Codex，打不开就用 WorkBuddy。把下方回退提示词发过去。等它列出当前版本、备份位置和恢复办法，再决定是否继续。

   这段话让 Codex 先备份再试旧版。VS Code、High 和减少进度消息是单独的可选项。

   ~~~
   我想在 Windows 上对比 Codex 0.180.0-alpha 和 0.177.4，看看更新后漏步骤、显示 GPT-5.6 Luna 的现象有没有变化。先核对实际使用的程序和配置，不改账号，不打断正在运行的任务。
   1. 先查全局 npm 包 @openai/codex、PATH 中所有 codex 命令、桌面端和 VS Code 扩展的版本与实际运行路径。检查 CODEX_HOME（未设置时用 ~/.codex）、config.toml、AGENTS.md、AGENTS.override.md 及项目覆盖项。记录 CODEX_CLI_PATH 的旧值和作用范围，分清“未设置”和“已有值”。只看相关字段，不输出密钥或完整日志。
   2. 把要改的文件和设置原值备份到项目外，记录哪些文件原先不存在。列出恢复步骤，等我确认后再改。先单独测试版本，不同时改模型、推理强度或指令。若版本低于客户端要求、受组织策略限制、已有其他工具接管或不能可靠恢复，说明原因并停止。
   3. 仅在确认使用 npm 管理全局 CLI 后，通过官方 npm 注册表核对 @openai/codex@0.177.4，再运行 npm install -g @openai/codex@0.177.4。原生包较大，请等待安装结束。用 npm ls -g @openai/codex --depth=0、codex --version 以及原生文件的 --version 分别核对，三处都应显示 0.177.4。若不一致，先查 PATH 冲突，先别改桌面端。
   4. 从这个包的实际安装目录找到匹配本机架构的原生 codex.exe，不能用 codex.cmd、.ps1 或其他包装程序。桌面端支持覆盖时，仅将用户级 CODEX_CLI_PATH 指向已核实的绝对路径。不要替换应用内置文件。VS Code 是单独的可选测试。只有我确认要测、扩展支持且在本地 Windows 运行时，才备份并把用户 settings.json 中的 chatgpt.cliExecutable 指向同一文件，保留其他设置和注释。
   5. 让我保存工作、完全退出并重开客户端。若重启会中断本次对话，先给我接续说明。核对新启动的桌面进程或启动日志里实际加载的文件路径，再用该文件的 --version 验证 0.177.4。日志若有 runtimeSource=override，连同路径一起核对。单看该标记或终端版本都不足以确认。扩展单独验证，无法核实就写“未验证”。
   6. 用同一模型、同一强度及同一任务开新对话对比。之后再单独试偏好设置。模型支持且我选择 High 时，备份后将生效的 config.toml 顶层 model_reasoning_effort 设为 "high"，不重复添加，不降低已有更高档位。若我还想减少进度消息，才向生效的用户 AGENTS.md 末尾各追加一次下面两行，保留原文，有覆盖文件时先说明。
   Spend time on thinking; you do not need to use the commentary channel to report progress to me.
   DO NOT send optional commentary.
   这两行只表达回复偏好。每次只改一项，用新会话复测。最后列出修改项、验证结果、备份位置和逐项还原方法。启动异常或功能失效时优先恢复原值。
   ~~~

2. **先对比客户端版本**　确认原来用 npm 安装后，再让它试 0.177.4。原生程序下载较大，等安装完成。先保留相同模型和推理强度，VS Code 扩展可先不改。
3. **重新打开，核对实际版本**　保存工作，退出任务栏右下角的 Codex，再从「开始」打开。新对话里让它核对实际启动的程序和版本。下方「还没解决」里有现成的提问。
4. **换新对话做对比**　用相同模型、相同推理档位，把原来的题再测两次。想试 High 或减少进度消息，就一次只改一项。没改善或功能异常，点上方「恢复原设置」。

**怎么算修好了**　桌面端实际使用的 codex.exe 报出 0.177.4，才算回退成功。再看两次对比是否更少漏项，单次答得好不能证明路由改变。

**还没解决？**

- 重开后，发给 Codex「请只读检查这次启动的桌面端实际加载了哪个 codex.exe，用这个文件的 --version 核对版本。若有 runtimeSource=override，请一并核对路径。不要改设置。」
- 单看 codex --version 只能确认终端版本。Windows 要指向原生 codex.exe，不能选 codex.cmd。路径覆盖属于社区试法，更新后路径可能失效。
- chatgpt.cliExecutable 是 VS Code 的开发选项，覆盖后部分功能可能失效。AGENTS.md 里的两句只表达少发进度消息的偏好。

### 恢复原设置

1. **找出备份和改动清单**　在之前做版本对比的对话里找到备份位置。把下面的恢复提示词发给本机 Codex 或 WorkBuddy。只撤销本次改动，别覆盖后来改过的文件。

   按原值逐项撤销这次改动。原来就有的设置会保留，只有测试时新增的值才移除。

   ~~~
   请帮我撤销这次 Codex 0.177.4 对比测试。先核对实际使用的程序和配置，不改账号，不打断正在运行的任务。
   1. 找到当时的备份和改动清单，先对比现状。缺少原值时不要猜，也不要用旧文件覆盖我后来的修改。先列出计划，等我确认。
   2. 先撤回用户级 CODEX_CLI_PATH 和 VS Code 用户 settings.json 中的 chatgpt.cliExecutable。原来有值就恢复并确认路径存在，原来没有才移除本次新增项。不要动系统级设置或其他工具的路径。先验证客户端不再依赖测试文件，再调整 npm。
   3. 如果当时只更换过 npm 版本，按记录安装原版本。若我明确想用最新稳定版，且原来由 npm 管理，执行 npm install -g @openai/codex@latest。只还原本次改过的 model_reasoning_effort 和 AGENTS.md 新增行，保留其他改动。
   4. 让我保存工作、完全退出并重新打开受影响的应用。分别检查终端、桌面和扩展实际加载的文件与版本，确认新对话和原功能可用。列出已还原、保留及未验证的项目，不输出凭据。
   ~~~

2. **先撤回路径，再恢复版本**　先恢复 CODEX_CLI_PATH 和 VS Code 的原设置。终端可以恢复测试前的版本，也可以明确告诉 Codex 要用 npm 最新稳定版。两者可能不同。
3. **重开后再确认**　保存工作，完全退出并重新打开 Codex 和改过设置的编辑器。新建对话，核对模型与推理档位，发一遍之前的测试题。

**怎么算修好了**　终端显示你选的版本，桌面端和扩展使用各自原来的程序，新对话正常回复，其他配置还在。

**还没解决？**

- 如果桌面端打不开，点 Windows「开始」，搜索并打开「编辑帐户的环境变量」。在上方「用户变量」里找到 CODEX_CLI_PATH，按备份恢复原值。只有确认它是本次新增的，才删除这一项。
- 如果只剩 VS Code 异常，在 VS Code 里按 Ctrl + Shift + P 打开命令面板，选择「首选项：打开用户设置(JSON)」。找到 chatgpt.cliExecutable，按备份恢复该项并保存，再重开编辑器。

<a id="issue-codex-official"></a>

## Codex 用过中转站，怎么切回 ChatGPT 登录？

> CC Switch · API Key + Base URL

退出账号后，Codex 可能还在用中转站的地址。想用订阅额度，先把连接切回官方，再用购买订阅的 ChatGPT 账号登录。通常不用重装。

**注意**　只处理 Codex 用的中转设置。别删整个 .codex 文件夹，也别把密钥或验证码发给别人。

<details><summary>复制完整提示词 · 清理中转设置，登录这一步你来</summary>

建议发给 WorkBuddy 或另一款能在本机操作的独立助手。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Codex 用过中转站，怎么切回 ChatGPT 登录？ · WorkBuddy 代操作」。
问题线索　CC Switch · API Key + Base URL

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 目标是让这台电脑的 Codex 用 ChatGPT 订阅直连官方。先分清是桌面端、终端、VS Code 还是 WSL，以及是否由 CC Switch 管理。若当前会话依赖待切换的中转或登录，先给我交接文字，交给独立的本机助手完成后续，别让自己中途掉线。

2. 只检查实际使用的 CODEX_HOME（默认 ~/.codex）、用户 config.toml、启动参数、所选配置档和相关环境变量来源。不要打开、复制或手删 auth.json。只报告来源和是否匹配，不展示密钥、完整地址或登录文件。若是组织强制的网关或登录方式，停下告诉我找谁核对。

3. 先在本机私有目录备份会改的配置，记录原有模式和哪些变量原本不存在。用过 CC Switch 时只切换 Codex，回到「直连」，选择 OpenAI Official，实际点「切换」或「回到直连并使用」，必要时从内置预设恢复。核实当前模式已生效，不要只关窗口，不改其他应用。没法操作界面时，告诉我具体点哪里，等我点完再继续。

4. 复查有无手动中转覆盖。只处理确定属于旧中转的 model_provider、活动 model_providers 下的 base_url、openai_base_url、启动脚本或配置档。检查 OPENAI_BASE_URL、OPENAI_API_KEY 及供应商指定的 env_key 是否确实被这个启动器使用。仅撤回 Codex 专用注入。若密钥为其他工具共用，保留全局值，仅在 Codex 启动范围隔离。不要撤销密钥或清空其他工具的配置。不要清空所有变量、删除其他供应商、历史、项目、MCP 或更改系统代理。

5. 确认地址已经恢复官方、配置能加载后，等我保存工作并完全重开原客户端。装有 CLI 时，在同一用户和环境内用 codex login status 看登录方式，不输出凭据。正确的 ChatGPT 登录可保留。若为 API Key 或错误账号，说明影响，经我确认再用应用菜单退出或运行 codex logout。已退出时通过「使用 ChatGPT 登录」或 codex login 打开官方登录页。不要索取或代填验证码，暂停等我回复「已登录」。

6. 我回复后接着核对原客户端与工作区。确认是 ChatGPT 登录，生效的服务商、地址和重开后的模式均不再指向中转，再让我新建对话发「只回复 OK」。如果仍走中转，找出重写配置的来源，不反复退出登录。

在原场景复测
分别报告登录方式、实际连接和新对话结果。只凭头像、一次回复或 codex login status 不能断言已切回订阅。给出备份位置和恢复方法，未验证的项目说清楚。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### WorkBuddy 代操作

1. **打开 WorkBuddy**　在出问题的电脑上打开 WorkBuddy。没装就点下方官网下载安装。登录后新建本地任务，保留默认权限。
2. **把上面的完整提示词发过去**　点「复制完整提示词」，粘贴到 WorkBuddy 后发送。它会先查 CC Switch 和手动配置，再备份并处理确认属于中转站的设置。
3. **自己完成 ChatGPT 登录**　等它告诉你可以登录，保存手头的工作，完全退出再重开 Codex。若仍是旧登录，点头像退出，再选「使用 ChatGPT 登录」。在浏览器里选购买订阅的账号。
4. **回到 WorkBuddy 复查**　登录后告诉它「我已登录，请继续核对」。确认不再指向中转站，再到 Codex 新建对话，发「只回复 OK」。

**怎么算修好了**　Codex 显示通过 ChatGPT 登录，当前连接已切回官方，新对话能收到 OK。只看到头像或收到回复，还不能确认用的是订阅。

**还没解决？**

- 如果 WorkBuddy 无权查看设置，按它指出的位置自己确认即可。装过 CC Switch 的，直接选上面的「CC Switch」。
- 如果刚重开又变回中转，检查 CC Switch 里 Codex 当前生效的模式和原来的启动快捷方式。别反复退出账号。

### CC Switch

1. **切到 Codex 的直连页**　打开 CC Switch，先选 Codex，再点「直连」。这里只是查看，下一步才会真正切换。
2. **启用 OpenAI Official**　找到 OpenAI Official，点「切换」或「回到直连并使用」。没看到这张卡，就点添加供应商，从预设里选 OpenAI Official。确认「直连」已生效，官方卡显示「使用中」。
3. **重开原来的客户端**　等手头的任务结束。Windows 从右下角托盘退出 Codex，Mac 在 Codex 按 ⌘ + Q。再从应用菜单打开。用编辑器就重开对应窗口，终端用户重开终端。
4. **选回订阅账号**　如果已显示正确的 ChatGPT 账号，就直接新建对话测试。仍显示 API Key、未登录或账号不对时，点头像退出，再选「使用 ChatGPT 登录」，由你在浏览器里授权。

**怎么算修好了**　重开后，CC Switch 里 Codex 仍是直连 OpenAI Official，Codex 里显示 ChatGPT 登录，新对话可以正常回复。

**还没解决？**

- 只关闭 CC Switch，下一次启动时可能又会启用原来的路由。请在应用里实际切换。
- 还用过手动配置或启动脚本？选「命令行」检查旧地址。只有一台电脑出错时，先核对那台电脑的实际配置目录。

### 命令行

1. **打开配置，先备份**　用过 CC Switch 就先切回官方直连。Windows 按 Win + R，输入 `%USERPROFILE%\.codex` 后回车。Mac 在访达按 ⌘ + Shift + G，输入 ~/.codex 后回车。设置过 CODEX_HOME 就打开那个目录。把 config.toml 复制一份，存在本机私有目录。
2. **取消旧地址和供应商**　用记事本或文本编辑器打开原文件。只移除指向旧中转的 model_provider 和 openai_base_url 设置，核对正在用的配置档及其中的 base_url。若中转地址或密钥由启动脚本、环境变量注入，只撤回 Codex 专用的那一项。分不清就用第一种方法。
3. **打开终端查登录状态**　Windows 按 Win + R，输入 powershell 后回车。Mac 按 ⌘ + 空格，输入「终端」后回车。回到当初运行 Codex 的同一环境，粘贴下方命令后回车。

   只查看这个终端用哪种方式登录，不会退出账号，也不能单独证明连接地址已切回。

   ~~~
   codex login status
   ~~~

4. **按结果登录**　显示旧账号或 API Key 时，保存任务，输入 codex logout 后回车。显示未登录时，输入 codex login 后回车，用浏览器完成 ChatGPT 登录。再运行一次上面的检查。已经是正确的 ChatGPT 登录就直接重开 Codex。

**怎么算修好了**　终端显示已用 ChatGPT 登录，当前供应商和地址没有再指向中转。重新打开原应用，新对话能正常回复。

**还没解决？**

- Windows 上手动配过变量？按 Win 键，搜索「编辑帐户的环境变量」并打开。在上半部分查看 OPENAI_BASE_URL、OPENAI_API_KEY 或当时自定义的变量名。只改确认专供旧中转的项，共用的留着。不要把值截图发出去。
- Mac 如果是在终端里临时设置的变量，关闭那个终端窗口后新开一个再查。每次打开都出现时，让助手核对启动脚本。
- 提示找不到 codex 命令时，不用为了切换专门安装命令行。关闭再打开桌面应用，点头像退出旧账号，选择 ChatGPT 登录。
- 若系统提示公司策略指定了登录方式或服务商，请联系管理员。不要直接删 auth.json，也别清空全局 API Key。

<a id="issue-stream"></a>

## 回答到一半突然中断

> Stream disconnected before completion

回复只传过来一部分，可能是网络中断了，已经写进文件的内容通常还在。

**注意**　先看任务有没有在继续，别重复提交或发布。

<details><summary>复制完整提示词 · 找到中断位置，只补没完成的部分</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「回答到一半突然中断 · 聊天或写长文」。
问题线索　Stream disconnected before completion

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先判断中断的是文字回复还是正在执行的任务。查看当前对话最后一句完整内容或我指定的文件和变更。缺少上下文就问我要原目标和最后一句，不读取其他聊天。

2. 写作时沿用原口吻，从最后完整段落往下写，补完缺失的一节，别重复上文。任务中断时先核对已有输出、仍在运行的进程和实际完成的步骤。能继续的本地工作只做剩余部分。

3. 提交、付款或发送没有回执时，等我核实结果，不能重新执行。若连接反复在相近时间断开，对照时间和网络错误，查长连接是否被中途断开，保留现有草稿。

在原场景复测
逐项检查文字衔接、文件是否重复及原有测试。若旧客户端仍断开，提供一小段进度供我另开对话继续。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 聊天或写长文

1. **找到最后一句**　打开刚才的对话，复制最后一句完整的话，记下还缺哪一段。
2. **从断点续写**　在同一对话里发「接着这句往下写，只写下一节」，再贴上刚才复制的那句。
3. **总在中途停下**　点本站顶部「服务状态」看看有没有故障。服务正常时，用允许使用的另一条网络再试一次。

**怎么算修好了**　能收到接下来的完整段落，跟前文连得上，下一条消息也能正常回复。

**还没解决？**

- 如果每次都在差不多的时间断开，请网管检查聊天长连接是否被提前关闭。

### Codex 执行任务

1. **打开任务记录**　看最后一条完成的操作和仍在运行的命令。任务还在执行时，先等它结束。
2. **检查实际文件**　点任务里的「变更」，对照文件名和修改内容。刚才如果点过提交或发布，先去目标页面核对结果。
3. **只做没做完的部分**　回到原任务发「先告诉我哪些已完成，哪些还没做，确认后再继续」。核对无误后，再让它继续。

**怎么算修好了**　缺的改动已经补齐，文件里没有重复内容，原来要跑的检查也通过了。

**还没解决？**

- 每次都断开时，记下最后一句报错。若出现 Reconnecting，打开下方「首次发消息时反复重连」。

<a id="issue-usage"></a>

## 提示已达到使用上限

> Usage limit reached

当前模型或功能的用量到顶了，可以等它重置，或先换还有余量的选项。

**注意**　反复刷新和新建对话都不会重置额度。

1. **看清谁用完了**　点开提示，看看写的是模型名称、上传次数，还是整个套餐。记下显示的恢复时间。
2. **核对剩余用量**　在 ChatGPT 点头像 → 设置 → 用量，确认选的是平常用的账号和工作区。只有一个功能受限，就先用别的功能。
3. **等重置后再试**　只限制一个模型时，点输入框旁的模型名换一个。到了重置时间，再选回原模型发一条短消息。

**怎么算修好了**　原先受限的模型或功能重新可选，而且能成功完成一次请求。

**还没解决？**

- 如果原话是 App usage limit，搜「应用限额」单独看那个工具分到的份额。
- 如果只写 at capacity，就按下方「提示所选模型已满」更换模型。

<a id="issue-app-limit"></a>

## 第三方工具提示额度用完

> 429 / App usage limit

Codex 还能用，可能是这个工具先用完了你分给它的本周额度。

**注意**　调高比例会多用共享额度，套餐总量不会增加。

1. **确认工具怎么登录**　打开工具的账号设置。用 ChatGPT 登录并选择使用套餐额度，才需要改应用限额。填了 API 密钥的，先搜「API 429」。
2. **找到报错的工具**　用同一账号打开 ChatGPT 网页，点头像 → 设置 → 用量（Usage）→ 应用限额（App limits），找到报错的工具。
3. **调高每周上限**　确认套餐还有剩余。点应用旁的「管理限额」或百分比，选一个高于已用比例的新上限。回到工具发一条短消息。

**怎么算修好了**　用量页显示新上限，原来报错的第三方工具能收到回复，不再提示 App usage limit。

**还没解决？**

- 列表里没有该工具，先核对它绑定的账号、登录方式和自己的额度。只看到 429，不能确定是应用限额。
- 套餐总量已用完就等页面标明的时间重置。团队账号若受管理员限制，请管理员核对可分配的额度。

<a id="issue-codex-401"></a>

## Codex 提示 401 未授权

> 401 Unauthorized

服务已经收到请求，但没认出这次登录，多半是登录过期了。

**注意**　别把登录文件、验证码或浏览器授权链接发给别人。

<details><summary>复制完整提示词 · 查清 401，帮你走到重新登录这一步</summary>

建议发给 WorkBuddy 或另一款能在本机操作的独立助手。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Codex 提示 401 未授权」。
问题线索　401 Unauthorized

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 确认哪个客户端报 401、使用的是 ChatGPT 登录还是 API。看脱敏错误类型和当前工作区。若写的是 invalid_api_key，转到密钥配置检查，不要注销 ChatGPT。若还在用中转站，先让我确认想用哪种登录方式。

2. 对照原客户端的用户、启动入口和 CODEX_HOME。装了 CLI 才在同一环境运行 codex login status，只判断登录方式，不打开 auth.json。网页已登录不代表扩展或终端也有授权。

3. 若原登录过期，确认工作已保存且不会让当前助手断线后，引导我在原应用退出，点「使用 ChatGPT 登录」。终端才用 codex logout 和 codex login。让我在浏览器选择原账号、授权并回到原工作区，等我说已完成再继续。

在原场景复测
在原客户端新对话试「只回复 OK」，再确认旧任务能继续。若仍报 401，区分不同登录目录和组织限制，别反复登出。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **在报错的地方退出**　保存任务。桌面端点头像 → 退出登录。用 VS Code 的话，点左侧 Codex 图标，打开面板里的账号菜单，选「退出登录（Sign out）」。
2. **用原账号重新登录**　点「使用 ChatGPT 登录」。在弹出的浏览器里选原来用的 Google、Apple、Microsoft 或邮箱账号，完成授权后回到 Codex。
3. **在原入口试一句**　选回原来的工作区，新建对话，发「只回复 OK」。收到回复后再回旧任务继续。

**怎么算修好了**　刚才报错的客户端能收到 OK，回到旧任务继续时也不再显示 401。

**还没解决？**

- 用黑色终端窗口登录的，按下方「终端登录」一步步重新授权。
- 如果错误里还有 invalid_api_key 或 Incorrect API key，搜「API 密钥」。这种情况要检查工具的密钥设置。

<a id="issue-payment-not-approved"></a>

## 付款未获批准，下一步查什么？

> Your payment was not approved.

先核对银行或商店有没有这笔记录。只有“未获批准”这一句，无法判断是银行拒绝、验证中断还是结账资格问题。

内容核对 · 2026-12-26

**注意**　有待处理或已入账的记录时，先停下，不要再买一次。

### 只有通用提示

1. **看账单状态**　查银行 App 和原购买渠道的收据。有待处理或已入账记录时，切到「已有扣款」。
2. **核对购买条件**　确认所在地和发卡地均在支持范围内。网页与应用商店的付款方式可能不同，只在原渠道核对。
3. **确认银行是否收到请求**　若银行没有记录，保留提示原文、时间和时区，在帮助中心联系支持。不要把它直接当成银行拒付。

**怎么算修好了**　已确认本次付款是否发生，并找到负责的渠道。订阅是否生效以账号中实际显示的套餐为准。

**还没解决？**

- 若出现明确拒付或银行验证提示，选对应分支继续。

### 已有扣款

1. **暂停付款**　暂时不要换卡、换设备或改走其他渠道下单。
2. **区分待处理和已入账**　在银行或商店看交易状态。预授权不代表月费已经入账。
3. **按收据核对**　确认收据上的购买平台、账号和账期。两笔都入账时请搜「重复扣款」。

**怎么算修好了**　已区分待处理、已入账和重复记账，能找到原购买渠道。

**还没解决？**

- 已入账但仍显示 Free，可继续查下方的套餐恢复步骤。

### 银行卡被拒

1. **确认没有已入账交易**　先看原购买渠道的订单状态和银行记录。
2. **检查基本信息**　在受信的结账页核对卡片有效期、账单地址和含税金额。
3. **向发卡行核实**　确认网上、跨境和周期性付款是否受限。只在确认可用且未扣款后再决定是否继续。

**怎么算修好了**　已核实银行是否拒付，并了解下一步处理方式。

**还没解决？**

- 银行看不到这笔请求时联系原购买渠道。

### 验证没完成

1. **核对待确认请求**　仅在银行官方应用或页面核对商户和金额。
2. **检查原窗口**　不要关闭原结账标签。查看验证窗口或跳转是否被拦截。
3. **回到原渠道**　核对订单和实际扣款状态，再决定是否需要帮助。

**怎么算修好了**　确认了验证结果及交易状态，不存在未查明的待处理付款。

**还没解决？**

- 不要向他人提供卡号、安全码或短信验证码。

<a id="issue-card-declined"></a>

## 付款时提示银行卡被拒

> Your card has been declined / Your card does not support this type of purchase.

这次付款被拦下了，常见原因是可用余额不足、银行临时风控，或这张卡不支持按月扣款。

**注意**　连续两次被拒就停手，别反复点付款。

1. **先查有没有扣款**　打开银行 App → 这张卡 → 交易明细。若已有整笔月费入账或待处理，先查「扣款了但没开通 Plus」。
2. **看可用余额**　按结账页含税总额准备余额，再留一点余量。银行可能还会临时冻结约 1 美元验卡，这叫预授权。
3. **问银行什么时候能再试**　拨卡背面的客服电话，问「这张卡能在线支付、跨境付款和按月自动扣款吗？如果触发了风控，冷却到什么时候？」
4. **等银行放行后再付**　核对卡号、有效期、账单地址和邮编。确认没有扣款或待处理的月费，银行也已放行，再回原结账页试一次。

**怎么算修好了**　在 ChatGPT 点头像 → 设置 → 账单，能看到新套餐和下次续费日期，银行只有一笔对应的订阅款。

**还没解决？**

- 银行查不到拒付记录时，核对当前所在地和发卡地区是否受支持。卡本身不支持周期扣款时，改用支持订阅的付款方式。
- 如果页面只提示卡或设备关联的订阅过多，按页面提示联系支持，别继续换账号试。

<a id="issue-payment-auth"></a>

## 付款验证页打不开

> We are unable to authenticate your payment method.

付款卡在银行验证这一步，通常是广告拦截插件挡住了验证页，或银行 App 里还有一笔等你确认。

**注意**　只在银行自己的页面确认金额，别把验证码发给任何人。

<details><summary>复制完整提示词 · 只检查浏览器有没有挡住验证页</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「付款验证页打不开」。
问题线索　We are unable to authenticate your payment method.

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 请在我的浏览器设置页检查，不接管付款页或银行页面。先问我用的是哪个浏览器、是否刚出现待确认付款。若银行已有待处理交易，停止重试，只让我核实状态。

2. 核对结账站点是否被禁止弹窗、跳转或加载验证脚本，检查广告拦截扩展是否对该站点生效。只查相关站点的规则，不读取历史、Cookie 或表单。

3. 确认确有拦截时，经我同意仅对可信结账站点暂时放行对应规则，或打开空白无痕窗口让我自己登录。不要替我再下单、填卡号、看验证码或操作银行 App。

在原场景复测
让我核实银行验证能否出现并返回原页面，验证后恢复临时设置。如未出现且没有拦截证据，给我一条询问银行 3D Secure 的简短问题。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **先看手机**　保留付款页面，打开银行 App 看有没有待确认的付款。核对商户和金额后按银行提示操作，再回原页面等结果。
2. **放行验证窗口**　若页面没有跳转，点浏览器地址栏右侧的弹窗拦截图标，允许该站点弹窗和跳转。点工具栏的扩展图标，只对这个站点暂停广告拦截。
3. **用无痕窗口再试**　先确认上次付款失败且没有待处理的月费。点 Chrome 右上角「⋮ → 打开新的无痕窗口」，或 Edge「… → 新建 InPrivate 窗口」。登录原账号再试一次。

**怎么算修好了**　银行验证完成后能自动回到 ChatGPT，结账页显示付款成功，设置里的「账单」能看到套餐。

**还没解决？**

- 仍然没有验证页或短信，拨卡背面电话，问银行是否为这张卡开通了线上订阅的 3D Secure 验证。
- 如果银行已扣款，搜「扣款了但没开通 Plus」，先查收据。

<a id="issue-paid-pending"></a>

## 扣款了但没开通 Plus

> Payment pending / Charged but still on Free

收到扣款通知却没看到 Plus，可能只是银行在验卡，也可能已付全款，开通结果还没同步到账号。

**注意**　月费已入账或还在处理中，都别再订一次。

1. **看金额和交易状态**　打开银行 App → 这张卡 → 交易明细。只有约 1 美元且显示「待处理」，通常是临时验卡的预授权，不等于已付月费。
2. **查有没有正式收据**　网页购买就点 ChatGPT 头像 → 设置 → 账单 → 发票。手机购买就查苹果或 Google Play 的订单。全款待处理又没有收据，先等交易结果。
3. **有收据就重新登录**　点头像 → 设置 → 账号，核对登录邮箱。保存草稿，退出后按购买时的方式重新登录，切回个人工作区。
4. **全款已入账仍是免费版**　在浏览器打开 help.openai.com，点右下角对话按钮，提交购买日期、渠道和遮住敏感信息的收据，说明是否有重复扣款。

**怎么算修好了**　原账号显示 Plus 有效，且只有一笔月费。若只有验卡预授权，等银行解除冻结后核实没有收取月费。

**还没解决？**

- 只有验卡记录时，先向银行核对有没有另一笔待处理的月费。确认没有有效订阅也没有未决订单，再考虑重新购买。
- 已有有效订阅、换设备才变成免费版，按下方购买渠道找回。

<a id="issue-duplicate-charge"></a>

## ChatGPT 重复扣款或同月扣了两次

> ChatGPT charged me twice

先看两笔交易的状态、收据来源和账期。银行待处理加一笔入账，和两份独立订阅要分开处理。

内容核对 · 2026-12-26

**注意**　核对完成前不要再次订阅，也不要公开完整账单。

1. **逐笔记下交易状态**　在本地给两笔交易分别记下日期、金额、币种、待处理或已入账，区分预授权和已入账交易。
2. **找出谁在收款**　查网页「设置 → 账单」、Apple 订阅和 Google Play 订阅。对照 ChatGPT 登录账号、收据和服务周期。
3. **排查跨渠道续订**　Apple 续费失败后仍可能重试。如果两个渠道都有有效订阅，确定要保留哪一份，在另一份的原渠道取消后续续费。
4. **单独核查退款**　同一账期两笔都已入账时，向对应收款方提交脱敏收据核对。Apple 购买向 Apple 申请，个人网页和 Google Play 购买按 OpenAI 退款指引办理。

**怎么算修好了**　每笔入账都有对应渠道与账期，只保留所需的续费。退款以收款方确认或实际到账为准。

**还没解决？**

- 取消只影响后续续费，不保证退回本期费用。只有一笔已入账却没有会员，请查下方问题。

<a id="issue-refund"></a>

## 刚买错账号或套餐，怎么退款

> Refund for an accidental purchase

先找这笔订阅的收据。官网和 Google Play 付款可找 OpenAI 申请退款，Apple 付款找 Apple。

**注意**　别在另一个账号再买一遍。选错账号或套餐就按误购说，别把自己的付款说成盗刷。

### ChatGPT 官网

1. **找到这笔购买**　点 ChatGPT 头像 → 设置 → 账单（Billing）→ 发票（Invoices）→ 查看，记下这笔款的日期、金额和币种。
2. **说明哪里买错了**　本期个人订阅没用过，尽量在扣款后 7 天内申请。写清是登错账号、选错套餐，还是其他情况。最终要看审核结果和所在地区的规则。
3. **申请人工审核**　先在 ChatGPT 登录购买时的账号，再用同一账号登录帮助中心。点右下角聊天气泡，输入「申请退款」。看完初步结果，把下方正文发给客服，请求人工核对。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请人工审核一笔误购的 ChatGPT 订阅 · ChatGPT 官网

简短说明

~~~text
你好，能请人工客服帮我核对一笔误购吗？我在 ChatGPT 官网购买时【写明选错的账号或套餐】，想申请退回这笔费用。付款信息是【日期、金额和币种】。我明白，退款后这笔订阅的付费权限通常会结束。
~~~

说明经过

~~~text
您好，我想退回在 ChatGPT 官网买错的那笔 ChatGPT 订阅。原本打算【原计划】，付款后发现【实际买成了什么】。
付款记录为【日期、金额和币种】。能请人工客服核对一下，符合条件的话帮我退款吗？我知道退款后通常就不能继续用这期的付费功能了。
~~~

列出要点

~~~text
请人工客服帮我核对这笔误购，符合退款条件的话请帮我办理。
购买渠道：ChatGPT 官网
付款记录：【日期、金额和币种】
误购经过：【一句话说明】
我知道退款后相应的订阅权限通常会终止。如需其他信息，请告诉我。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Refund review for an accidental ChatGPT purchase via the ChatGPT website

简短说明

~~~text
Hi, could a human support agent review my refund request? I subscribed through the ChatGPT website and [describe the mistake]. Payment details: [date, amount and currency]. I understand that a refund would normally end my paid access for this period.
~~~

说明经过

~~~text
Hello, I meant to [intended purchase], but I [what happened] when subscribing through the ChatGPT website.
Payment details: [date, amount and currency]. Could you pass this to a human support agent to check whether it can be refunded? I understand that I would normally lose the paid access covered by that charge.
~~~

列出要点

~~~text
Please ask a human support agent to review this accidental purchase and issue a refund if eligible.
Purchased through the ChatGPT website
Payment: [date, amount and currency]
What went wrong: [brief explanation]
I understand that a refund would normally end my access for this period. Please let me know if you need anything else.
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　在原对话或邮箱查看审核结果。获批后 OpenAI 通常用 5～7 个工作日处理，再核对退款收据和实际到账金额。

**还没解决？**

- 看到 requires_login 或查不到订单？在帮助中心点 Log in，换成购买时的账号，再打开聊天。
- 如实说明本期用过哪些功能。OpenAI 会看使用情况和退款记录等，银行还在处理同一笔付款争议时不能另行退款。
- 欧盟、英国和土耳其居民在购买后 14 天内取消，可按比例申请退款。韩国、巴西另有规则，请在原申请中写明适用地区。
- 如果不打算续费，打开 ChatGPT，点头像 → 设置 → 账单（Billing）→ 取消套餐（Cancel plan），按提示确认。

### Google Play

1. **对照实付订单**　打开 Google Play，点头像 → 付款和订阅 → 预算与历史记录，找到实际扣款的 ChatGPT 订单。别选金额为 0 的记录。
2. **准备订单信息**　本期没用过，尽量在扣款后 7 天内提出，能否退款要审核。抄下实付日期、金额和币种，能找到的话带上 GPA 开头的订单号。
3. **找 OpenAI 核对**　先在 ChatGPT 登录购买时的账号，再用同一账号登录帮助中心。点右下角聊天气泡，输入「申请退款」。看完初步结果，把下方正文发给客服，请求人工核对。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请人工审核一笔误购的 ChatGPT 订阅 · Google Play

简短说明

~~~text
你好，能请人工客服帮我核对一笔误购吗？我在 Google Play 购买时【写明选错的账号或套餐】，想申请退回这笔费用。付款信息是【日期、实付金额和币种，若有请附 GPA 订单号】。我明白，退款后这笔订阅的付费权限通常会结束。
~~~

说明经过

~~~text
您好，我想退回在 Google Play 买错的那笔 ChatGPT 订阅。原本打算【原计划】，付款后发现【实际买成了什么】。
付款记录为【日期、实付金额和币种，若有请附 GPA 订单号】。能请人工客服核对一下，符合条件的话帮我退款吗？我知道退款后通常就不能继续用这期的付费功能了。
~~~

列出要点

~~~text
请人工客服帮我核对这笔误购，符合退款条件的话请帮我办理。
购买渠道：Google Play
付款记录：【日期、实付金额和币种，若有请附 GPA 订单号】
误购经过：【一句话说明】
我知道退款后相应的订阅权限通常会终止。如需其他信息，请告诉我。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Refund review for an accidental ChatGPT purchase via Google Play

简短说明

~~~text
Hi, could a human support agent review my refund request? I subscribed through Google Play and [describe the mistake]. Payment details: [date, amount, currency and GPA order number if available]. I understand that a refund would normally end my paid access for this period.
~~~

说明经过

~~~text
Hello, I meant to [intended purchase], but I [what happened] when subscribing through Google Play.
Payment details: [date, amount, currency and GPA order number if available]. Could you pass this to a human support agent to check whether it can be refunded? I understand that I would normally lose the paid access covered by that charge.
~~~

列出要点

~~~text
Please ask a human support agent to review this accidental purchase and issue a refund if eligible.
Purchased through Google Play
Payment: [date, amount, currency and GPA order number if available]
What went wrong: [brief explanation]
I understand that a refund would normally end my access for this period. Please let me know if you need anything else.
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　查原对话或收件箱。获批后 OpenAI 通常在 10 个工作日内处理，到账时间还取决于付款机构。

**还没解决？**

- 看到 requires_login 或查不到订单？在帮助中心点 Log in，换成购买时的账号，再打开聊天。
- 如实说明本期用过哪些功能。OpenAI 会看使用情况和退款记录等，银行还在处理同一笔付款争议时不能另行退款。
- 欧盟、英国和土耳其居民在购买后 14 天内取消，可按比例申请退款。韩国、巴西另有规则，请在原申请中写明适用地区。
- 如果不打算续费，在 Google Play 点头像 → 付款和订阅 → 订阅 → ChatGPT → 取消订阅，按提示确认。
- 找不到 GPA 订单号，先提供实付日期、金额和币种，删掉模板里的订单号提示。

### Apple

1. **认准 Apple 收据**　在邮箱里搜 Apple 收据，核对购买账号和金额。银行仍显示待处理、Apple 还没出收据时，先等款项结算。
2. **确认申请的订单**　对照收据选对 Apple 账户。用手机打开网页版购买、收据由 OpenAI 开具的，请切到「ChatGPT 官网」。
3. **向 Apple 申请**　用收据上的 Apple 账户打开下方入口。点「我需要」→「请求退款」，按实际情况选原因，再点「下一步」，勾选 ChatGPT 订单并提交。没有输入框就不用粘贴话术。

[向 Apple 申请退款](https://reportaproblem.apple.com/)

<details><summary>需要向 Apple 支持补充时再用 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核对误购的 ChatGPT 订阅

简短说明

~~~text
你好，请帮我转接 Apple 人工客服。我误购了 ChatGPT 订阅，收据是【日期、金额和币种】。当时【说明选错了什么】，麻烦核对这笔款能否退回，以及我还要做什么。
~~~

说明经过

~~~text
您好，我本来想【原计划】，却在 App Store 买成了【实际购买内容】。收据显示【日期、金额和币种】。退款页面现在显示【当前情况】，能请人工客服告诉我该怎么处理这笔误购吗？
~~~

列出要点

~~~text
请 Apple 人工客服帮我核对这笔 ChatGPT 订单。
收据：【日期、金额和币种】
买错的地方：【简述】
退款页面的提示：【原文】
希望退回这一笔。如需补充信息，请告诉我从哪里提交。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Apple refund enquiry for an accidental ChatGPT purchase

简短说明

~~~text
Hi, could a human support agent at Apple check a ChatGPT purchase I made by mistake? My receipt shows [date, amount and currency]. I [describe the mistake]. Can this charge be refunded, and what should I do next?
~~~

说明经过

~~~text
Hello, I meant to [intention], but I bought [actual purchase] through the App Store. My receipt shows [date, amount and currency], and the refund page says [status]. Could a human support agent advise me on this accidental purchase?
~~~

列出要点

~~~text
Please connect me with a human support agent at Apple about this ChatGPT order.
Receipt: [date, amount and currency]
Purchase error: [what happened]
Refund page: [message shown]
I’d like a refund for this order. Where can I provide any missing details?
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　在 Apple 的「查看请求状态」里核对这笔申请的结果。若获批，再查原付款方式的退款记录。

**还没解决？**

- 找不到订单，先核对收据上的 Apple 账户。如果已经提交，到原申请看进度。
- 以后不再订阅，在 iPhone 打开「设置」→ 你的名字 → 订阅 → ChatGPT → 取消订阅。
- 如果页面提示有未支付的订单，先向 Apple 查清未付余额和处理方法。

<a id="issue-renewal-refund"></a>

## 忘关自动续费，已经扣款

> Charged for an unwanted renewal

先关下次续费，再单独申请退回本期费用。官网或 Google Play 的个人订阅，本期没用过就尽量在扣款后 7 天内申请。

**注意**　忘记取消不代表一定能退。若还没扣成功，请改看「续费没扣成，宽限期怎么停」。

### ChatGPT 官网

1. **找到这次续费**　点 ChatGPT 头像 → 设置 → 账单（Billing）→ 发票（Invoices）→ 查看，记下这笔款的日期、金额和币种。
2. **关掉下次续费**　打开 ChatGPT，点头像 → 设置 → 账单（Billing）→ 取消套餐（Cancel plan），按提示确认。 已经取消的，核对页面上的到期日即可。
3. **申请人工审核**　先在 ChatGPT 登录购买时的账号，再用同一账号登录帮助中心。点右下角聊天气泡，输入「申请退款」。看完初步结果，把下方正文发给客服，请求人工核对。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　申请退回本次 ChatGPT 自动续费 · ChatGPT 官网

简短说明

~~~text
你好，我忘了在到期前取消，ChatGPT 官网自动续费了。能请人工客服审核这笔续费，符合条件的话帮我退回吗？付款记录为【日期、金额和币种】。我明白，退款后这期订阅权益通常会结束。也请帮我确认下次还会不会扣款。
~~~

说明经过

~~~text
您好，收到 ChatGPT 官网的续费通知时，我才发现忘了关自动续费。我只想申请退回最近这一期，扣款是【日期、金额和币种】。
请转交人工客服核对本期使用情况和退款资格，也请告诉我是否还需要操作才能停掉下次续费。我知道退款通常会终止本期权益。
~~~

列出要点

~~~text
请安排人工客服核对最近一次 ChatGPT 续费。
扣款渠道：ChatGPT 官网
扣款记录：【日期、金额和币种】
原因：忘记在到期前取消
当前订阅页显示：【照抄续费状态】
如符合条件，请退回本次费用，并确认后续扣款安排。我了解退款后本期付费权限通常会结束。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Request to refund the latest ChatGPT renewal via the ChatGPT website

简短说明

~~~text
Hi, I missed the cancellation date and my ChatGPT subscription renewed through the ChatGPT website. Could a human support agent check whether the latest charge ([date, amount and currency]) can be refunded? I understand access for this period would normally end. Please also confirm whether another renewal is scheduled.
~~~

说明经过

~~~text
Hello, the receipt from the ChatGPT website reminded me that I’d forgotten to turn off automatic renewal. I’m requesting a refund for the latest period only. Payment details: [date, amount and currency].
Please have a human support agent review my usage and eligibility, and let me know if I need to do anything else to stop future charges. I understand this period’s paid access would normally end with a refund.
~~~

列出要点

~~~text
Could a human support agent review my most recent ChatGPT renewal?
Billed through the ChatGPT website
Payment: [date, amount and currency]
Reason: I forgot to cancel before renewal.
Current subscription status: [as shown]
Please refund this period if eligible and confirm whether any future charge is scheduled. I understand a refund would normally end this period’s access.
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　在原对话或邮箱查看审核结果。获批后 OpenAI 通常用 5～7 个工作日处理，再核对退款收据和实际到账金额。

**还没解决？**

- 看到 requires_login 或查不到订单？在帮助中心点 Log in，换成购买时的账号，再打开聊天。
- 如实说明本期用过哪些功能。OpenAI 会看使用情况和退款记录等，银行还在处理同一笔付款争议时不能另行退款。
- 欧盟、英国和土耳其居民在购买后 14 天内取消，可按比例申请退款。韩国、巴西另有规则，请在原申请中写明适用地区。

### Google Play

1. **对照实付订单**　打开 Google Play，点头像 → 付款和订阅 → 预算与历史记录，找到实际扣款的 ChatGPT 订单。别选金额为 0 的记录。
2. **关掉下次续费**　在 Google Play 点头像 → 付款和订阅 → 订阅 → ChatGPT → 取消订阅，按提示确认。
3. **找 OpenAI 核对**　先在 ChatGPT 登录购买时的账号，再用同一账号登录帮助中心。点右下角聊天气泡，输入「申请退款」。看完初步结果，把下方正文发给客服，请求人工核对。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　申请退回本次 ChatGPT 自动续费 · Google Play

简短说明

~~~text
你好，我忘了在到期前取消，Google Play 自动续费了。能请人工客服审核这笔续费，符合条件的话帮我退回吗？付款记录为【日期、实付金额和币种，若有请附 GPA 订单号】。我明白，退款后这期订阅权益通常会结束。也请帮我确认下次还会不会扣款。
~~~

说明经过

~~~text
您好，收到 Google Play 的续费通知时，我才发现忘了关自动续费。我只想申请退回最近这一期，扣款是【日期、实付金额和币种，若有请附 GPA 订单号】。
请转交人工客服核对本期使用情况和退款资格，也请告诉我是否还需要操作才能停掉下次续费。我知道退款通常会终止本期权益。
~~~

列出要点

~~~text
请安排人工客服核对最近一次 ChatGPT 续费。
扣款渠道：Google Play
扣款记录：【日期、实付金额和币种，若有请附 GPA 订单号】
原因：忘记在到期前取消
当前订阅页显示：【照抄续费状态】
如符合条件，请退回本次费用，并确认后续扣款安排。我了解退款后本期付费权限通常会结束。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Request to refund the latest ChatGPT renewal via Google Play

简短说明

~~~text
Hi, I missed the cancellation date and my ChatGPT subscription renewed through Google Play. Could a human support agent check whether the latest charge ([date, amount, currency and GPA order number if available]) can be refunded? I understand access for this period would normally end. Please also confirm whether another renewal is scheduled.
~~~

说明经过

~~~text
Hello, the receipt from Google Play reminded me that I’d forgotten to turn off automatic renewal. I’m requesting a refund for the latest period only. Payment details: [date, amount, currency and GPA order number if available].
Please have a human support agent review my usage and eligibility, and let me know if I need to do anything else to stop future charges. I understand this period’s paid access would normally end with a refund.
~~~

列出要点

~~~text
Could a human support agent review my most recent ChatGPT renewal?
Billed through Google Play
Payment: [date, amount, currency and GPA order number if available]
Reason: I forgot to cancel before renewal.
Current subscription status: [as shown]
Please refund this period if eligible and confirm whether any future charge is scheduled. I understand a refund would normally end this period’s access.
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　查原对话或收件箱。获批后 OpenAI 通常在 10 个工作日内处理，到账时间还取决于付款机构。

**还没解决？**

- 看到 requires_login 或查不到订单？在帮助中心点 Log in，换成购买时的账号，再打开聊天。
- 如实说明本期用过哪些功能。OpenAI 会看使用情况和退款记录等，银行还在处理同一笔付款争议时不能另行退款。
- 欧盟、英国和土耳其居民在购买后 14 天内取消，可按比例申请退款。韩国、巴西另有规则，请在原申请中写明适用地区。
- 找不到 GPA 订单号，先提供实付日期、金额和币种，删掉模板里的订单号提示。

### Apple

1. **认准 Apple 收据**　在邮箱里搜 Apple 收据，核对购买账号和金额。银行仍显示待处理、Apple 还没出收据时，先等款项结算。
2. **关闭下次续费**　在 iPhone 打开「设置」→ 你的名字 → 订阅 → ChatGPT → 取消订阅。
3. **向 Apple 申请**　用收据上的 Apple 账户打开下方入口。点「我需要」→「请求退款」，按实际情况选原因，再点「下一步」，勾选 ChatGPT 订单并提交。没有输入框就不用粘贴话术。

[向 Apple 申请退款](https://reportaproblem.apple.com/)

<details><summary>需要向 Apple 支持补充时再用 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核对 App Store 的 ChatGPT 自动续费

简短说明

~~~text
您好，我忘了及时取消 ChatGPT 订阅。请 Apple 人工客服核对【日期、金额和币种】这笔自动续费，帮我确认是否能退回本期费用、下次续费是否已关。
~~~

说明经过

~~~text
你好，收到 Apple 收据后才发现 ChatGPT 又续了一期，扣款是【日期、金额和币种】。退款页面显示【实际提示】。能否请人工客服看一下我还需要补充什么，才能申请退回这次续费？
~~~

列出要点

~~~text
麻烦转给 Apple 人工客服处理。
项目：ChatGPT 本期自动续费
收据：【日期、金额和币种】
原因：忘记提前取消
当前申请状态：【页面显示】
请帮我核实这笔续费能否退款。我只申请最近一期。
~~~

以下内容只在属实时补充。

- 这次扣款后，我还没用过任何付费功能。

**English**

邮件主题　Apple refund enquiry for a ChatGPT renewal

简短说明

~~~text
Hello, I forgot to cancel ChatGPT in time. Could a human support agent at Apple review the renewal for [date, amount and currency] and confirm whether a refund is possible and future renewals are off?
~~~

说明经过

~~~text
Hi, I only noticed the ChatGPT renewal when the Apple receipt arrived for [date, amount and currency]. The refund page shows [message]. Could a human support agent let me know what else is needed to request a refund for that renewal?
~~~

列出要点

~~~text
Please pass this to a human support agent at Apple.
Item: Latest ChatGPT renewal
Receipt: [date, amount and currency]
Reason: I missed the cancellation date.
Current request status: [as shown]
Could you check refund eligibility for this renewal only?
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since this charge.

</details>

**怎么确认结果**　在 Apple 的「查看请求状态」里核对这笔申请的结果。若获批，再查原付款方式的退款记录。

**还没解决？**

- 找不到订单，先核对收据上的 Apple 账户。如果已经提交，到原申请看进度。
- 如果页面提示有未支付的订单，先向 Apple 查清未付余额和处理方法。

<a id="issue-renewal-unpaid"></a>

## 续费没扣成，宽限期怎么停

> Payment failed · Past due / Grace period

余额不足时，扣款失败后会员可能暂时还能用。先关下次续费，再请人工核实这张未付账单。

**注意**　一次扣款失败不能说明账号已「失信」。别反复点付款，先问清账单能否作废、还会不会再扣。

### 官网未付

1. **看本期账单**　点 ChatGPT 头像 → 设置 → 账单（Billing）→ 发票（Invoices）→ 查看。Open 或 Past due 表示仍未结清。Paid（已付）和 Void（已作废）都不用再付。
2. **先关下次续费**　在账单页点「取消套餐」并确认。找不到按钮就把当前状态写给客服。取消是否成功、旧账单是否结清，要分开看。
3. **请人工核对这笔账**　点下方帮助中心，登录原账号，点右下角聊天气泡。发账单日期和状态，请客服尽快确认能否作废、是否还会扣款、是否影响使用。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核对未付续费账单及后续扣款

简短说明

~~~text
你好，我忘了关自动续费，续费时没扣成功。账单【日期和金额】现在显示【页面状态】。能请人工客服尽快帮我关掉后续续费，看看这张未付账单能否作废、还会不会再扣款吗？如果仍要付款，请告诉我应付多少、怎么处理，以及是否影响账号使用。
~~~

说明经过

~~~text
您好，这期我原本不打算续订，收到扣款失败的通知才发现忘了取消。现在账单显示【日期、金额和状态】，订阅页显示【当前状态】。
我担心之后还会自动扣款，想请人工客服帮忙确认续费已关。如果可以，请将这张未付账单作废。如果不能，也请写明应付余额、后续扣款安排和对账号的影响，我好及时处理。
~~~

列出要点

~~~text
请安排人工客服尽快帮我核对这笔续费。
账单：【日期、金额、币种及状态】
订阅页：【当前状态】
我不打算续订，想确认三件事。
1. 请帮我关闭后续续费，或确认已经关闭。
2. 这笔未付账单能否作废？还会再扣款吗？
3. 如仍需付款，应付多少、如何处理，会不会影响账号使用？
麻烦在这条对话里确认结果。
~~~

以下内容只在属实时补充。

- 这次续费失败后，我没有再使用付费功能。

**English**

邮件主题　Please review an unpaid renewal invoice and future charges

简短说明

~~~text
Hi, I forgot to cancel and my renewal payment failed. The invoice for [date and amount] shows [status]. Could a human support agent turn off future renewals and check whether this invoice can be voided? Will you try to charge me again? If I still owe anything, please tell me how much, how to pay it and whether it affects my account access.
~~~

说明经过

~~~text
Hello, I meant to let my subscription end but missed the cancellation date. The invoice shows [date, amount and status], and my subscription page says [current status].
Could you refer this to a human support agent? Please confirm that renewal is off, or turn it off if needed. Can the open invoice be voided? If not, please explain any balance, planned retries, effects on account access and what I should do next.
~~~

列出要点

~~~text
Please ask a human support agent to review this renewal as soon as possible.
Invoice: [date, amount, currency and status]
Subscription page: [current status]
I don’t want to renew.
1. Please turn off future renewals if they’re still on.
2. Can this unpaid invoice be voided? Will the charge be retried?
3. If a balance remains, how much is due, how do I pay it and does it affect access?
Please confirm the outcome in this thread.
~~~

以下内容只在属实时补充。

- I haven’t used any paid features since the failed renewal attempt.

</details>

**怎么确认结果**　在原工单拿到答复，再回账单页核对续费状态、本期应付余额和扣款安排。只看到「已取消」还得再查本期账单。

**还没解决？**

- 客服确认不能作废时，问清原因、还需支付的金额和官方处理入口。若账单已变成 Paid，按已扣款处理。

### 银行待处理

1. **先查收据**　在银行 App 打开这笔交易，看是待入账（Pending）还是已入账。再查官网发票。收款方是 Apple 或 Google Play 时，切到对应选项。
2. **停止后续续费**　打开 ChatGPT，点头像 → 设置 → 账单（Billing）→ 取消套餐（Cancel plan），按提示确认。 这一步不会立即解除银行冻结。
3. **请双方核对**　在帮助中心右下角请人工查有无已付发票、是否还会扣款。再用银行 App 内的客服，确认这笔是冻结还是实际扣款、何时更新。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　银行显示待处理，请核对续费状态

简短说明

~~~text
你好，银行里【日期、金额和币种】这笔 ChatGPT 续费还在待处理，官网账单显示【状态】。请转人工客服帮我确认是否已实际收款、还会不会重试。我不想继续订阅，也请确认下次续费已关。
~~~

说明经过

~~~text
您好，我想停掉 ChatGPT 续费，但银行 App 里还有一笔待入账交易【日期和金额】。能请人工客服对照原发票【状态或编号】，查一下是否已收款、还有没有未付金额？也请告诉我是否会再次尝试扣款。
~~~

列出要点

~~~text
请人工客服核对同一笔交易的两处记录。
银行：【日期和金额】，待入账
ChatGPT 账单：【原文】
请确认收款结果、下一次扣款安排和取消状态。如有未付账单，烦请说明可选的处理办法。
~~~

**English**

邮件主题　Pending renewal on my bank statement

简短说明

~~~text
Hi, my bank shows a pending ChatGPT renewal for [date, amount and currency]. My invoice says [status]. Could a human support agent check whether you’ve received the payment, whether it will be retried and whether future renewals are off? I don’t want to renew.
~~~

说明经过

~~~text
Hello, I want to stop my ChatGPT renewal, but there’s a pending transaction for [date and amount]. Could a human support agent compare it with invoice [status or reference] and confirm whether payment was received, whether anything is due and whether you’ll retry the charge?
~~~

列出要点

~~~text
Please have a human support agent reconcile these two records.
Bank: [date and amount], pending
ChatGPT invoice: [status shown]
Could you confirm the payment status, any further attempts and whether renewal is off? Please explain my options if there’s an outstanding invoice.
~~~

</details>

**怎么确认结果**　银行明细显示冻结已解除或交易已入账，且与官网账单相符。已入账想退，改走已扣款流程。

**还没解决？**

- 如果银行已入账，官网却还显示未付，保留日期、金额和交易状态，在原工单补充差异。别再试付。

### Apple

1. **确认谁收款**　在 iPhone 打开「设置」→ 你的名字 → 订阅 → ChatGPT。若这里没有，先在邮箱搜 Apple 收据核对购买账号。
2. **关闭续费**　点「取消订阅」并确认。若显示到期日且已无取消按钮，核对到期信息。付款失败后 Apple 仍可能尝试收款。
3. **联系 Apple 人工客服**　打开下方 Apple 支持，选账单或订阅问题。问清未付余额、是否会重试及如何处理。补交前先核对具体是哪笔。

[联系 Apple 支持](https://support.apple.com/zh-cn/contact)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核对 ChatGPT 续费失败后的订单状态

简短说明

~~~text
你好，Apple 提示 ChatGPT 续费失败。我不准备再订阅，请转人工客服核对【日期、金额、页面状态】这笔订单。麻烦确认后续续费是否已关、这笔是否仍需付款、还会不会再扣。
~~~

说明经过

~~~text
您好，我忘了关 ChatGPT 续费。收到付款失败通知后，Apple 的订阅页显示【页面原文】，对应【日期和金额】。能请人工客服确认，这笔订单现在能否取消？如果还需要处理，请说明余额和扣款安排。
~~~

列出要点

~~~text
请把这笔 Apple 订阅问题转给人工客服。
项目：ChatGPT
续费记录：【日期、金额和币种】
当前状态：【页面原文】
我希望停止后续续费。请明确还有没有应付余额、是否会重试扣款，以及我还要做什么。
~~~

**English**

邮件主题　ChatGPT payment status after a failed renewal

简短说明

~~~text
Hi, Apple shows a failed ChatGPT renewal for [date, amount and status]. I don’t want to renew. Could a human support agent confirm whether renewal is off, whether I owe anything on this order and whether another charge will be attempted?
~~~

说明经过

~~~text
Hello, I forgot to turn off my ChatGPT subscription. After a failed payment of [amount] on [date], Apple now shows [exact status]. Could a human support agent check if this order can still be canceled? Please explain any balance and further payment attempts.
~~~

列出要点

~~~text
Please refer this Apple subscription issue to a human support agent.
Subscription: ChatGPT
Renewal: [date, amount and currency]
Current status: [as shown]
I’d like to stop renewals. Is anything still due, will the charge be retried and is any action required on my part?
~~~

</details>

**怎么确认结果**　Apple 订阅页显示不再续费，未付订单也有明确的处理结果。若后来扣款成功，向 Apple 单独申请退款。

**还没解决？**

- Apple 显示有未支付订单时，通常要先结清才能申请退款。不要同时又在官网订阅。

### Google Play

1. **找原来的订阅**　打开 Google Play，点头像 → 付款和订阅 → 订阅 → ChatGPT。没找到就核对右上角的 Google 账号。
2. **点「取消订阅」**　按提示确认，记下页面写的结束日期。宽限期内 Google Play 可能多次尝试扣款，卸载应用不会取消。
3. **请 Google Play 核对**　打开下方 Google Play 帮助，滑到页尾点「与我们联系」，选订阅付款问题。请人工确认是否还会重试、是否仍需付款。

[打开 Google Play 帮助](https://support.google.com/googleplay/answer/2476088?hl=zh-Hans)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核对 ChatGPT 续费失败后的订单状态

简短说明

~~~text
你好，Google Play 提示 ChatGPT 续费失败。我不准备再订阅，请转人工客服核对【日期、金额、页面状态】这笔订单。麻烦确认后续续费是否已关、这笔是否仍需付款、还会不会再扣。
~~~

说明经过

~~~text
您好，我忘了关 ChatGPT 续费。收到付款失败通知后，Google Play 的订阅页显示【页面原文】，对应【日期和金额】。能请人工客服确认，这笔订单现在能否取消？如果还需要处理，请说明余额和扣款安排。
~~~

列出要点

~~~text
请把这笔 Google Play 订阅问题转给人工客服。
项目：ChatGPT
续费记录：【日期、金额和币种】
当前状态：【页面原文】
我希望停止后续续费。请明确还有没有应付余额、是否会重试扣款，以及我还要做什么。
~~~

**English**

邮件主题　ChatGPT payment status after a failed renewal

简短说明

~~~text
Hi, Google Play shows a failed ChatGPT renewal for [date, amount and status]. I don’t want to renew. Could a human support agent confirm whether renewal is off, whether I owe anything on this order and whether another charge will be attempted?
~~~

说明经过

~~~text
Hello, I forgot to turn off my ChatGPT subscription. After a failed payment of [amount] on [date], Google Play now shows [exact status]. Could a human support agent check if this order can still be canceled? Please explain any balance and further payment attempts.
~~~

列出要点

~~~text
Please refer this Google Play subscription issue to a human support agent.
Subscription: ChatGPT
Renewal: [date, amount and currency]
Current status: [as shown]
I’d like to stop renewals. Is anything still due, will the charge be retried and is any action required on my part?
~~~

</details>

**怎么确认结果**　原订阅不再显示下一次续费，客服已明确本期是否待付。后来收到实付订单，按 Google Play 已扣款处理。

**还没解决？**

- 没有取消按钮就把当前订阅状态和订单日期补充到原对话。不要另开一份订阅。

<a id="issue-account-appeal"></a>

## 账号被封了，怎么申诉

> Account deactivated / Account closed

收到关闭通知，优先用通知里的申诉链接。如果只是登不进去，先请人工查清原因。

**注意**　申诉时要说清自己做了什么、哪里被误解。只提示年龄或身份验证的，先按页面要求完成验证。

### 有关闭邮件

1. **找对那封通知**　打开注册邮箱，在收件箱和垃圾邮件搜 OpenAI。确认写的是账号关闭。只收到警告或暂时停用的，请看下方相关问题。
2. **写清当时的操作**　写明时间和时区、当时的操作和目的。例如，当时在改写一段引用的文字，就说清哪部分是引文、你想怎么改。
3. **从原通知提交**　核实邮件来自官方，点对应决定的 Appeal（申诉）链接。把下方文字改成自己的经历，请人工结合前后文复核。

用这次通知邮件里的 Appeal 链接提交

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请求人工复核账号关闭决定

简短说明

~~~text
您好，我在【时间和时区】得知账号已被关闭。当时我用【产品】做的是【具体任务】。我认为这次关闭可能有误，因为【具体事实】。能请人工客服结合当时的上下文复核一下吗？如果确实弄错了，麻烦恢复我的账号。
~~~

说明经过

~~~text
你好，能请人工客服帮我重新核对一次账号关闭决定吗？通知时间是【时间和时区】。
我当时在【产品】里【说明实际操作和目的】。我注意到【通知提到的具体问题】，但这里有个细节可能被忽略了：【可核实的上下文】。
麻烦结合这段记录再看一下。若判断有误，希望能恢复账号。
~~~

列出要点

~~~text
请转交人工客服复核账号关闭决定。
相关时间：【日期、时间、时区】
通知内容：【与本次决定有关的一句话】
实际操作：【产品、具体操作及用途】
希望复核的地方：【事实与通知的差异】
如果复核发现有误，请恢复账号。需要我再提供哪些信息，也请告诉我。
~~~

以下内容只在属实时补充。

- 我没有尝试绕过平台的安全限制。
- 这段时间我没有通过反向代理访问服务。

**English**

邮件主题　Request for human review of my account closure

简短说明

~~~text
Hello, I learned that my account had been closed on [date, time and time zone]. I was using [product] to [specific task]. I believe the account was closed in error because [specific fact]. Could a human support agent review the activity in context and restore access if there was a mistake?
~~~

说明经过

~~~text
Hi, could a human support agent arrange another look at my account closure? I received the notice on [date, time and time zone].
I was using [product] for [task and purpose]. I understand the concern about [point in the notice]. One detail that may matter is [relevant context].
Please take that into account and restore access if the decision was made in error.
~~~

列出要点

~~~text
Please ask a human support agent to review my account closure. 
When: [date, time and time zone]
Notice: [relevant wording]
Activity: [product, action and purpose]
Reason for review: [specific discrepancy]
Please restore access if the closure was in error, or let me know what I need to verify.
~~~

以下内容只在属实时补充。

- I haven’t tried to bypass the platform’s safety controls.
- I didn’t use a reverse proxy to access the service during that period.

</details>

**怎么确认结果**　在原邮件或工单查看复核决定。若确认恢复，用原来的登录方式重新登录，检查能否正常发一条消息。

**还没解决？**

- 如果邮件打不开，切到「打不开邮件」。已经提交过就留好回执，有新证据再从原工单补充。
- 有用户或组织编号的话，可在官方表单补充。怀疑别人用过账号，请选「疑似被盗」。

### 打不开邮件

1. **确认是哪次决定**　已知道账号被关闭，但打不开原通知或对应入口时，用官方申诉表。如果从没收到通知，改选「没收到通知」。
2. **准备可核对的信息**　写下收到通知的时间和时区、当时用的产品、具体任务，以及你认为哪里被误解。能找到用户或组织编号，可在官方表单里补充。
3. **填写官方表单**　点下方入口，选择账号关闭对应的申诉类型，按页面填原账号和能接收回复的邮箱。说明原入口为何不可用，请人工复核。

[打开 OpenAI 申诉表](https://openai.com/form/appeal/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请求人工复核账号关闭决定

简短说明

~~~text
您好，我无法使用原通知中的入口，原因是【具体提示】。我在【时间和时区】得知账号已被关闭。当时我用【产品】做的是【具体任务】。我认为这次关闭可能有误，因为【具体事实】。能请人工客服结合当时的上下文复核一下吗？如果确实弄错了，麻烦恢复我的账号。
~~~

说明经过

~~~text
你好，能请人工客服帮我重新核对一次账号关闭决定吗？我无法使用原通知中的入口，原因是【具体提示】。通知时间是【时间和时区】。
我当时在【产品】里【说明实际操作和目的】。我注意到【通知提到的具体问题】，但这里有个细节可能被忽略了：【可核实的上下文】。
麻烦结合这段记录再看一下。若判断有误，希望能恢复账号。
~~~

列出要点

~~~text
请转交人工客服复核账号关闭决定。我无法使用原通知中的入口，原因是【具体提示】。
相关时间：【日期、时间、时区】
通知内容：【与本次决定有关的一句话】
实际操作：【产品、具体操作及用途】
希望复核的地方：【事实与通知的差异】
如果复核发现有误，请恢复账号。需要我再提供哪些信息，也请告诉我。
~~~

以下内容只在属实时补充。

- 我没有尝试绕过平台的安全限制。
- 这段时间我没有通过反向代理访问服务。

**English**

邮件主题　Request for human review of my account closure

简短说明

~~~text
Hello, I can’t use the link in the notice because [what happened]. I learned that my account had been closed on [date, time and time zone]. I was using [product] to [specific task]. I believe the account was closed in error because [specific fact]. Could a human support agent review the activity in context and restore access if there was a mistake?
~~~

说明经过

~~~text
Hi, could a human support agent arrange another look at my account closure? I can’t use the link in the notice because [what happened]. I received the notice on [date, time and time zone].
I was using [product] for [task and purpose]. I understand the concern about [point in the notice]. One detail that may matter is [relevant context].
Please take that into account and restore access if the decision was made in error.
~~~

列出要点

~~~text
Please ask a human support agent to review my account closure. I can’t use the link in the notice because [what happened]. 
When: [date, time and time zone]
Notice: [relevant wording]
Activity: [product, action and purpose]
Reason for review: [specific discrepancy]
Please restore access if the closure was in error, or let me know what I need to verify.
~~~

以下内容只在属实时补充。

- I haven’t tried to bypass the platform’s safety controls.
- I didn’t use a reverse proxy to access the service during that period.

</details>

**怎么确认结果**　在原邮件或工单查看复核决定。若确认恢复，用原来的登录方式重新登录，检查能否正常发一条消息。

**还没解决？**

- 原工单有回信时，按回信指引补充资料。自己永久删除的账号无法通过停用申诉恢复。

### 没收到通知

1. **对照登录提示**　记下完整提示、出现时间和时区。核对登录方式，比如原来用 Google 登录，就仍点「使用 Google 继续」。
2. **再找一次通知**　检查实际注册邮箱和垃圾邮件。若是本人删除账号的确认信，已删除的账号无法恢复。
3. **请客服先查状态**　打开帮助中心右下角对话，说明无法登录也没收到通知，请人工查明限制原因并提供相应的验证或申诉入口。

[打开 OpenAI 帮助中心](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　无法登录，未收到账号通知

简短说明

~~~text
你好，我从【时间和时区】开始无法登录【产品】，页面提示【原文】。注册邮箱和垃圾邮件里都没找到相关通知。请转人工客服帮我核实账号状态，并告诉我该完成验证还是提交申诉。
~~~

说明经过

~~~text
您好，最后一次正常登录是在【时间和时区】。现在我用【登录方式】进入【产品】时会看到【提示】，没有收到解释原因的邮件。可以转人工客服，帮我查一下账号状态吗？如果需要申诉，麻烦提供对应的官方入口。
~~~

列出要点

~~~text
请人工客服帮我查一下登录问题。
产品及登录方式：【填写】
首次出现时间：【时间和时区】
页面提示：【原文】
通知邮件：未收到
麻烦确认当前限制和下一步。如果有对应通知，能否补发？
~~~

**English**

邮件主题　Unable to sign in and no account notice received

简短说明

~~~text
Hi, I haven’t been able to sign in to [product] since [date, time and time zone]. The message is “[exact text]”. I can’t find a notice in my inbox or spam folder. Could a human support agent check my account status and let me know whether I need verification or an appeal?
~~~

说明经过

~~~text
Hello, I last signed in successfully on [date, time and time zone]. Now when I use [sign-in method] for [product], I see “[message]”. No email has arrived explaining why. Could a human support agent look into this and point me to the appropriate appeal channel if one is needed?
~~~

列出要点

~~~text
Please connect me with a human support agent about this sign-in issue.
Product and sign-in method: [details]
First seen: [date, time and time zone]
Message: [exact text]
Email notice: none received
Could you confirm what’s blocking access and resend any relevant notice or next steps?
~~~

</details>

**怎么确认结果**　客服说明账号的实际状态。需要验证就完成验证，确认是关闭决定再用对应入口申诉。

**还没解决？**

- 收到补发的关闭通知，切回「有关闭邮件」。仅提示密码或登录方式错误，按登录问题排查。

### 疑似被盗

1. **先保护账号**　用密码登录的，在登录页输入邮箱，点「忘记密码」重设。用 Google、Apple 或 Microsoft 登录的，先去对应账号的安全设置改密码。
2. **结束陌生登录**　还能登录就点 ChatGPT 头像 → 设置 → 安全 → 退出所有设备。用过 API 且密钥疑似泄露的，到 API Keys 页面撤销旧密钥并更换。
3. **报告异常活动**　点下方入口，选「Report fraudulent activity involving my account」（报告账号异常）。写清可疑时段、陌生操作和已做的保护措施。

[报告异常活动](https://openai.com/form/appeal/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请核查账号中的异常活动

简短说明

~~~text
您好，我发现账号里有【无法辨认的操作】，时间大约是【起止时间和时区】。我已采取【实际采取的措施】。请转给人工客服核查这段活动，并告诉我还需做什么才能保护账号。
~~~

说明经过

~~~text
你好，能请人工客服帮忙查看【起止时间和时区】的使用记录吗？我当时在【本人实际操作】，但账号里还出现了【陌生活动】。我不确定原因，希望能核实是否有他人访问，以及该怎样安全恢复使用。
~~~

列出要点

~~~text
麻烦将这份异常活动报告转给人工客服。
可疑时段：【时间范围和时区】
不认识的记录：【简述】
目前能否登录：【现状】
已做的保护措施：【如实填写】
请核查相关记录，告诉我如何进一步保护账号。
~~~

**English**

邮件主题　Please investigate unfamiliar activity on my account

简短说明

~~~text
Hello, I noticed [unrecognized activity] during [date range, times and time zone]. So far I’ve taken these steps: [actions actually taken]. Could a human support agent investigate and advise me on protecting my account?
~~~

说明经过

~~~text
Hi, could a human support agent check activity between [dates, times and time zone]? I was [my activity], but I also noticed [unfamiliar action]. I’m not sure what caused it. Please help me check for unauthorized access and confirm how to use my account safely again.
~~~

列出要点

~~~text
Please route this report to a human support agent.
Time window: [range and time zone]
Unrecognized activity: [details]
Current access: [status]
Security steps taken: [actual steps]
Could you review the activity and tell me how to secure my account?
~~~

</details>

**怎么确认结果**　原工单有处理结果。恢复登录后检查设备、对话和账单，确认不再出现陌生操作。

**还没解决？**

- 如另有关闭通知，按那封通知里的链接申诉，说明异常活动的时间段及已提交的报告编号。

<a id="issue-account-notice"></a>

## 收到警告或被临时停用

> Account warning / Temporary suspension

警告、临时停用和账号关闭是三种不同的通知。按邮件里的决定和期限处理。

**注意**　收到多封通知时，点你想复核的那一封。别用一份申诉同时处理退款和账号问题。

### 警告

1. **先看要求**　打开警告邮件，找出涉及的行为和截止时间。核对最近的操作，需要调整的先按通知处理。
2. **说明分歧**　如果你认为有误，举一个具体例子，写出当时的目的、操作和容易引起误解的地方。
3. **请求复核警告**　点警告邮件中的 Appeal 链接，请人工核对这条警告。打不开原邮件时，切到「警告邮件打不开」。

用这次通知邮件里的 Appeal 链接提交

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请求人工复核账号警告通知

简短说明

~~~text
您好，我在【时间和时区】收到账号警告通知。当时我在【产品】做【具体任务】。请转人工客服复核这次决定，特别是【希望核对的上下文】。如果确有误判，请撤回这条警告。
~~~

说明经过

~~~text
你好，我想补充一下【日期和时区】那次操作的背景。通知提到【相关内容】，当时我的实际目的是【目的】，具体做了【操作】。能否请人工客服结合这些情况重新核对警告决定，并告知结果？
~~~

列出要点

~~~text
请人工客服复核这次警告。
通知时间：【时间和时区】
相关操作：【产品及具体操作】
申请理由：【可核对的事实】
如判断有误，请撤回这条警告。如需我采取其他措施，也请说明。
~~~

以下内容只在属实时补充。

- 我没有尝试绕过平台的安全限制。
- 这段时间我没有通过反向代理访问服务。

**English**

邮件主题　Request for human review of my account warning

简短说明

~~~text
Hello, I received a warning notice on [date, time and time zone]. I was using [product] for [specific task]. Could a human support agent review this decision, especially [relevant context]? If it was made in error, please withdraw the warning.
~~~

说明经过

~~~text
Hi, I’d like to add context about the activity on [date and time zone]. The notice mentions [specific concern]. My goal was [purpose], and what I actually did was [action]. Could a human support agent reconsider the warning with this context and let me know the outcome?
~~~

列出要点

~~~text
Please have a human support agent review this warning.
Notice received: [date, time and time zone]
Activity: [product and action]
Reason for review: [verifiable details]
If the decision was incorrect, please withdraw the warning. Please advise if I need to take any further steps.
~~~

以下内容只在属实时补充。

- I haven’t tried to bypass the platform’s safety controls.
- I didn’t use a reverse proxy to access the service during that period.

</details>

**怎么确认结果**　查看官方对该条警告的答复，核对是否撤回或仍需完成哪些操作。

**还没解决？**

- 之后若另收到了关闭通知，请改用关闭通知中的链接。

### 警告邮件打不开

1. **确认是警告**　确认你收到的是警告，而非暂时限制访问。记下通知时间和能看到的内容。
2. **说明哪一步卡住**　在申诉理由中写明原邮件无法访问，并附上你认为警告有误的具体原因。
3. **走官方申诉表**　打开下方表单，选与警告对应的类型，填入原账号信息，粘贴复核请求并保留回执。

[打开 OpenAI 申诉表](https://openai.com/form/appeal/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请求人工复核账号警告通知

简短说明

~~~text
您好，我在【时间和时区】收到账号警告通知。当时我在【产品】做【具体任务】。请转人工客服复核这次决定，特别是【希望核对的上下文】。如果确有误判，请撤回这条警告。
~~~

说明经过

~~~text
你好，我想补充一下【日期和时区】那次操作的背景。通知提到【相关内容】，当时我的实际目的是【目的】，具体做了【操作】。能否请人工客服结合这些情况重新核对警告决定，并告知结果？
~~~

列出要点

~~~text
请人工客服复核这次警告。
通知时间：【时间和时区】
相关操作：【产品及具体操作】
申请理由：【可核对的事实】
如判断有误，请撤回这条警告。如需我采取其他措施，也请说明。
~~~

以下内容只在属实时补充。

- 我没有尝试绕过平台的安全限制。
- 这段时间我没有通过反向代理访问服务。

**English**

邮件主题　Request for human review of my account warning

简短说明

~~~text
Hello, I received a warning notice on [date, time and time zone]. I was using [product] for [specific task]. Could a human support agent review this decision, especially [relevant context]? If it was made in error, please withdraw the warning.
~~~

说明经过

~~~text
Hi, I’d like to add context about the activity on [date and time zone]. The notice mentions [specific concern]. My goal was [purpose], and what I actually did was [action]. Could a human support agent reconsider the warning with this context and let me know the outcome?
~~~

列出要点

~~~text
Please have a human support agent review this warning.
Notice received: [date, time and time zone]
Activity: [product and action]
Reason for review: [verifiable details]
If the decision was incorrect, please withdraw the warning. Please advise if I need to take any further steps.
~~~

以下内容只在属实时补充。

- I haven’t tried to bypass the platform’s safety controls.
- I didn’t use a reverse proxy to access the service during that period.

</details>

**怎么确认结果**　收到针对该条警告的复核答复，并按要求完成仍需处理的事项。

**还没解决？**

- 如果找回了邮件且已经提交过表单，请沿用原申请。

### 临时停用

1. **看通知期限**　从注册邮箱打开临时停用通知，核对开始时间、结束时间及要求。时长以你收到的通知为准。
2. **整理事情经过**　记下被限制前做的具体事情、时间和时区，说明你希望人工重新查看哪一段上下文。
3. **用这封邮件申诉**　点停用通知中的 Appeal 链接提交。若打不开链接，切到「停用期间求助」询问入口，别回复不能收信的通知地址。

用这次通知邮件里的 Appeal 链接提交

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请求人工复核账号临时停用通知

简短说明

~~~text
您好，我在【时间和时区】收到账号临时停用通知。当时我在【产品】做【具体任务】。请转人工客服复核这次决定，特别是【希望核对的上下文】。如果确有误判，请解除临时限制。
~~~

说明经过

~~~text
你好，我想补充一下【日期和时区】那次操作的背景。通知提到【相关内容】，当时我的实际目的是【目的】，具体做了【操作】。能否请人工客服结合这些情况重新核对临时停用决定，并告知结果？
~~~

列出要点

~~~text
请人工客服复核这次临时停用。
通知时间：【时间和时区】
相关操作：【产品及具体操作】
申请理由：【可核对的事实】
如判断有误，请解除临时限制。如需我采取其他措施，也请说明。
~~~

以下内容只在属实时补充。

- 我没有尝试绕过平台的安全限制。
- 这段时间我没有通过反向代理访问服务。

**English**

邮件主题　Request for human review of my account temporary suspension

简短说明

~~~text
Hello, I received a temporary suspension notice on [date, time and time zone]. I was using [product] for [specific task]. Could a human support agent review this decision, especially [relevant context]? If it was made in error, please lift the temporary restriction.
~~~

说明经过

~~~text
Hi, I’d like to add context about the activity on [date and time zone]. The notice mentions [specific concern]. My goal was [purpose], and what I actually did was [action]. Could a human support agent reconsider the temporary suspension with this context and let me know the outcome?
~~~

列出要点

~~~text
Please have a human support agent review this temporary suspension.
Notice received: [date, time and time zone]
Activity: [product and action]
Reason for review: [verifiable details]
If the decision was incorrect, please lift the temporary restriction. Please advise if I need to take any further steps.
~~~

以下内容只在属实时补充。

- I haven’t tried to bypass the platform’s safety controls.
- I didn’t use a reverse proxy to access the service during that period.

</details>

**怎么确认结果**　查看复核结果。限制解除或期限结束后，用原账号登录，试发一条普通消息。

**还没解决？**

- 到期仍进不去，在原申请中给出通知写的时间和当前的登录提示。
- 只是要问账单或找不到原入口，可在本条切到「停用期间求助」。

### 停用期间求助

1. **分清要办的事**　临时停用期间无法使用支持聊天。想查账单、停续费或问申诉入口，可以用下方邮箱。复核停用决定仍走原通知链接。
2. **从自己的邮箱发信**　打开注册邮箱，点「写邮件」。点下方「复制邮箱」，把地址粘贴到收件人一栏。再分别复制主题和正文，写清一件要解决的事。
3. **请人工接手**　把括号里的提示换成真实情况，请人工在邮件里回复。确认收件人和内容后，点「发送」。

临时停用期间的账号求助邮箱　support@openai.com

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　临时停用期间需要账号帮助

简短说明

~~~text
您好，我的账号正处于临时停用期，无法打开支持聊天。请转人工客服帮我处理【具体事项】。相关时间和情况是【时间、时区和当前状态】。能否通过这封邮件回复我下一步该怎么做？谢谢。
~~~

说明经过

~~~text
你好，我在【时间和时区】收到临时停用通知，目前不能用聊天联系支持。我想单独问一下【现在想解决的问题】，页面显示【实际提示】。麻烦请人工客服核实，并在这封邮件里告诉我处理办法。
~~~

列出要点

~~~text
请将这封邮件转给人工客服。我在临时停用期间无法使用聊天。
需要帮助的事项：【只写一件事】
发生时间：【时间和时区】
当前状态：【实际情况】
希望得到的结果：【具体请求】
如需补充信息，请直接回复这封邮件。
~~~

**English**

邮件主题　Account help during a temporary suspension

简短说明

~~~text
Hello, I can’t use support chat during my temporary suspension. Could a human support agent help me with [specific account issue]? The relevant details are [date, time zone and current status]. Please let me know by email what I should do next.
~~~

说明经过

~~~text
Hi, I received a temporary suspension notice on [date, time and time zone] and can’t use support chat. I have a separate question about [issue]. The page says “[message]”. Could a human support agent look into this and reply here with the next steps?
~~~

列出要点

~~~text
Please forward this email to a human support agent. I can’t access chat during my temporary suspension.
Account issue: [one issue]
When: [date, time and time zone]
Current status: [details]
Requested outcome: [specific request]
Please reply to this email if you need more information.
~~~

</details>

**怎么确认结果**　收到人工回复，确认所问事项的处理结果或下一步。邮件已发出不等于订阅已取消或账号已恢复。

**还没解决？**

- 检查垃圾邮件。收到可以回复的工单邮件后，沿用原邮件补充，不另起同一请求。

<a id="issue-cancel-access"></a>

## 登不进去，怎么关自动续费

> Cancel a subscription without account access

先看最近一张收据。官网订阅由 OpenAI 处理，手机商店订阅可以直接用原商店账号取消。

**注意**　卸载应用不会取消订阅。尽量提前至少 24 小时处理，离下次扣款太近可能已经开始扣费。

### ChatGPT 官网

1. **能进账单页就直接关**　打开 ChatGPT，点头像 → 设置 → 账单（Billing）→ 取消套餐（Cancel plan），按提示确认。 只有取消按钮不见了，可以换个浏览器登录同一账号再看。
2. **登录不了就找人工**　点下方帮助中心右下角对话。原邮箱已无法使用时，在官方窗口提供原账号或账单邮箱，再给两项核验信息，例如最近的扣款日期和卡号末四位。
3. **要一份取消确认**　写明只想停掉后续扣款，保留账号。请客服回复生效日和是否已经产生下一笔账单。

[打开 OpenAI 帮助中心](https://help.openai.com/)

临时停用，打不开聊天？请看[停用期间求助](#issue-account-notice)，里面有官方邮箱。

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　无法登录，申请停止 ChatGPT 自动续费

简短说明

~~~text
你好，我现在无法登录订阅 ChatGPT 的账号【原账号或账单邮箱】。请转人工客服帮我关掉自动续费，保留账号，并确认取消生效日期。最近一次扣款日期是【日期】，付款卡末四位是【末四位】。
~~~

说明经过

~~~text
您好，我想停止官网订阅，但因为【具体困难】没法自己取消。订阅邮箱是【原账号或账单邮箱】，最近一次扣款是【日期】，卡号末四位是【末四位】。能否请人工客服帮忙取消后续续费，并告知下一笔是否已扣？请保留我的账号。
~~~

列出要点

~~~text
请人工客服协助取消官网订阅的后续续费。
原账号或账单邮箱：【邮箱】
最近扣款日期：【日期】
付款卡末四位：【末四位】
目前无法登录，烦请回复取消生效日和是否还有已产生的账单。请勿删除账号。
~~~

**English**

邮件主题　Please stop renewals for a ChatGPT account I can’t access

简短说明

~~~text
Hi, I can’t access my ChatGPT account under [account or billing email]. Could a human support agent stop automatic renewals without deleting my account and confirm the effective date? The last charge was on [date], and the card ends in [last four digits].
~~~

说明经过

~~~text
Hello, I’d like to cancel my web subscription, but [reason] prevents me from doing it myself. The account or billing email is [email]. My last charge was on [date], and my card ends in [last four digits]. Could a human support agent turn off renewal and check whether the next charge has already gone through? Please keep my account open.
~~~

列出要点

~~~text
Please assign a human support agent to cancel future renewals for my web subscription.
Account or billing email: [email]
Most recent charge: [date]
Last four digits of the card: [last four digits]
I can’t sign in. Please confirm when cancellation takes effect and whether a charge is already pending. Please keep the account open.
~~~

</details>

**怎么确认结果**　收到取消确认，并能核对生效日期及后续扣款安排。已经扣掉的费用要另行申请退款。

**还没解决？**

- 没有银行卡或不清楚末四位时，可向官方客服询问还可以提供哪两项账单信息。不要发完整卡号。

### Apple

1. **核对商店账号**　在邮箱搜 Apple 收据，确认购买时用的 Apple 账户。无需先登录 ChatGPT。
2. **从 Apple 关闭**　在 iPhone 打开「设置」→ 你的名字 → 订阅 → ChatGPT → 取消订阅。 若已显示到期日期且没有取消按钮，先核对是否已取消。
3. **原商店账号也进不去**　通过下方 Apple 支持说明购买日期和登录问题，先找回 Apple 账户或请人工协助查订阅。

[联系 Apple 支持](https://support.apple.com/zh-cn/contact)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请协助找到并取消 ChatGPT 订阅

简短说明

~~~text
你好，我想停止通过 Apple 订阅的 ChatGPT，目前卡在【具体问题】。收据显示【日期和金额】。请转人工客服协助我找到这份订阅，确认怎么取消下次续费。
~~~

说明经过

~~~text
您好，收据显示我在【日期】通过 Apple 支付了【金额和币种】。现在我想关掉 ChatGPT 自动续费，商店里却显示【提示原文】。能否请人工客服帮我确认该从哪里操作，是否还会扣款？
~~~

列出要点

~~~text
请 Apple 人工客服协助。
订阅：ChatGPT
最近付款：【日期和金额】
无法取消的原因：【实际情况】
我希望停止续费，麻烦告知需要哪些核验步骤以及取消生效日。
~~~

**English**

邮件主题　Help locating and canceling a ChatGPT subscription

简短说明

~~~text
Hi, I want to cancel a ChatGPT subscription purchased through Apple, but [what’s blocking me]. My receipt shows [date and amount]. Could a human support agent help me find this subscription and stop the next renewal?
~~~

说明经过

~~~text
Hello, my Apple receipt shows [amount and currency] on [date]. I’m trying to stop my ChatGPT renewal, but the store says “[message]”. Could a human support agent tell me where to cancel and whether any further charge is scheduled?
~~~

列出要点

~~~text
Please refer this to a human support agent at Apple.
Subscription: ChatGPT
Latest payment: [date and amount]
Reason I can’t cancel: [what happened]
I’d like to stop renewal. Please explain any verification needed and when cancellation will take effect.
~~~

</details>

**怎么确认结果**　订阅详情显示到期日，不再显示下次续费。

**还没解决？**

- 如果收到的是 OpenAI 网页收据，改选「ChatGPT 官网」。

### Google Play

1. **先核对 Google 账号**　查收实付订单邮件的 Google 账号，打开 Google Play，点右上角头像切换到该账号。
2. **从商店关闭**　在 Google Play 点头像 → 付款和订阅 → 订阅 → ChatGPT → 取消订阅，按提示确认。
3. **找不到订阅或账号**　通过下方 Google Play 帮助页底部点「与我们联系」，说明登录或订单问题，请人工协助找回购买账号和取消入口。

[打开 Google Play 帮助](https://support.google.com/googleplay/answer/2476088?hl=zh-Hans)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请协助找到并取消 ChatGPT 订阅

简短说明

~~~text
你好，我想停止通过 Google Play 订阅的 ChatGPT，目前卡在【具体问题】。收据显示【日期和金额】。请转人工客服协助我找到这份订阅，确认怎么取消下次续费。
~~~

说明经过

~~~text
您好，收据显示我在【日期】通过 Google Play 支付了【金额和币种】。现在我想关掉 ChatGPT 自动续费，商店里却显示【提示原文】。能否请人工客服帮我确认该从哪里操作，是否还会扣款？
~~~

列出要点

~~~text
请 Google Play 人工客服协助。
订阅：ChatGPT
最近付款：【日期和金额】
无法取消的原因：【实际情况】
我希望停止续费，麻烦告知需要哪些核验步骤以及取消生效日。
~~~

**English**

邮件主题　Help locating and canceling a ChatGPT subscription

简短说明

~~~text
Hi, I want to cancel a ChatGPT subscription purchased through Google Play, but [what’s blocking me]. My receipt shows [date and amount]. Could a human support agent help me find this subscription and stop the next renewal?
~~~

说明经过

~~~text
Hello, my Google Play receipt shows [amount and currency] on [date]. I’m trying to stop my ChatGPT renewal, but the store says “[message]”. Could a human support agent tell me where to cancel and whether any further charge is scheduled?
~~~

列出要点

~~~text
Please refer this to a human support agent at Google Play.
Subscription: ChatGPT
Latest payment: [date and amount]
Reason I can’t cancel: [what happened]
I’d like to stop renewal. Please explain any verification needed and when cancellation will take effect.
~~~

</details>

**怎么确认结果**　打开原订阅，确认已取消并显示使用截止日期。

**还没解决？**

- 在其他平台付款的订阅不会出现在这里。核对收据后再决定找谁。

<a id="issue-contact-human"></a>

## 怎么联系 OpenAI 人工客服

> Contact Support · Human review

普通问题从帮助中心右下角聊天开始。先说明遇到的事，再明确说希望人工处理。已经有工单就接着原对话写。

**注意**　由账号本人联系。别把密码、验证码、完整卡号、安全码或登录凭据发给任何人，截图先遮掉这些内容。

### 第一次联系

1. **选入口**　打开下方帮助中心，尽量用出问题的账号登录，点右下角聊天气泡。临时停用时可以发邮件求助，点下方「查看求助邮箱」。
2. **用三句话说明**　说明什么时间、在哪个产品、遇到了什么。写上已经试过的办法和希望人工查的那一件事。需要核验的账号信息只在官方窗口里填。
3. **明确要求转人工**　按实际情况回答自动助手的提问。还没解决就用下方模板请求人工接手，留好原对话。中文也可以。

[打开 OpenAI 帮助中心](https://help.openai.com/)

临时停用，打不开聊天？请看[停用期间求助](#issue-account-notice)，里面有官方邮箱。

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

邮件主题　请人工客服协助处理【具体问题】

简短说明

~~~text
你好，能帮我转人工客服吗？我在【日期、时间和时区】使用【产品】时遇到了【具体问题】。我试过【做过的操作】，现在还是【实际结果】。想请你们帮我查一下【需要核对的一件事】。谢谢。
~~~

说明经过

~~~text
您好，我想请人工客服帮忙看一下【具体事项】。事情发生在【时间和时区】，当时我在【产品】里【操作】，结果出现【实际提示】。我希望能【具体请求】，需要我补充哪些信息？
~~~

列出要点

~~~text
请把这条请求转给人工客服。
产品：【产品和使用平台】
时间：【日期、时间和时区】
问题：【现象或报错】
尝试过的办法：【实际操作和结果】
希望协助：【一件具体的事】
~~~

**English**

邮件主题　Request for help with [specific issue]

简短说明

~~~text
Hi, could you connect me with a human support agent? On [date, time and time zone], I ran into [issue] in [product]. I tried [steps], but [current result]. Could you check [one specific question]? Thanks.
~~~

说明经过

~~~text
Hello, I’d appreciate help from a human support agent with [issue]. On [date, time and time zone], I was [action] in [product] when I saw “[message]”. I’d like to [specific goal]. What information would help you check this?
~~~

列出要点

~~~text
Please route this request to a human support agent.
Product and platform: [details]
When: [date, time and time zone]
Issue: [symptom or error]
What I tried: [steps and results]
What I need help with: [specific request]
~~~

</details>

**怎么确认结果**　查看原对话或回复邮件，确认有人针对你的具体问题给出处理结果或要求补充的资料。自动回执只说明收到了申请。

**还没解决？**

- 要申诉账号决定，优先点通知邮件中的 Appeal 链接。普通客服对话先由自动助手接待，不保证马上有人工加入。

### 一直是机器人

1. **回到原来的聊天**　打开帮助中心右下角聊天，选之前那条对话。看清最后一个问题，先补齐还缺的信息。
2. **告诉它哪一步没解决**　写清已经按建议做了什么、现在具体卡在哪里。需要核对订单时，带上日期、金额和币种。
3. **请人工处理具体事项**　粘贴下方正文，把希望客服做的事写成一句话。比如「请人工查这笔账单还会不会重试扣款」。

[回到原对话](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

简短说明

~~~text
谢谢，我试了【建议的步骤】，但仍然【具体结果】。能请人工客服接手这条对话，帮我核对【还没解决的事】吗？
~~~

说明经过

~~~text
你好，我现在需要确认的是【具体问题】，刚才的自动回复里没提到这一点。页面仍然显示【提示原文】。麻烦把这条对话转给人工客服，帮我看一下接下来该怎么办。
~~~

列出要点

~~~text
请安排人工客服继续处理。
系统建议：【收到的建议】
实际情况：【做过什么，或为什么没法做】
还需核实：【具体请求】
如果需要其他信息，我可以在这里补充。
~~~

**English**

简短说明

~~~text
Thanks. I tried [suggested steps], but [what still happens]. Could a human support agent take over this conversation and check [unresolved issue]?
~~~

说明经过

~~~text
Hi, I’m trying to confirm [specific question]. The automated reply didn’t cover this, and the page still says “[message]”. Could you pass this conversation to a human support agent who can help me with the next step?
~~~

列出要点

~~~text
Please connect me to a human support agent in this conversation.
Suggestion received: [suggestion]
What happened: [result or reason I couldn’t proceed]
What I still need checked: [specific request]
I can add more details here if needed.
~~~

</details>

**怎么确认结果**　原对话有针对这件事的答复，或明确告诉你需要补充什么。请求转人工不保证马上接通。

**还没解决？**

- 已经转交的，留意原会话和邮箱。有新信息就在同一条对话里补充。

### 已有工单

1. **找到原工单**　打开帮助中心原聊天，或点开可以回复的官方工单邮件，点「回复」。不要回复标有 no-reply 的自动通知。
2. **只补充新的信息**　说明上次回复里还有哪个问题没解决，加上新的收据状态、复测结果或遗漏的事实。
3. **问清下一步**　请人工在原工单里回复处理结论、下一步和还缺什么。保留原邮件主题，不用重新发一封。

[回到原对话](https://help.openai.com/)

<details><summary>联系人工客服 · 展开中英文话术</summary>

选一版，换掉括号里的提示，删掉不符合的内容。聊天只贴正文，已有工单在原对话补充。

**中文**

简短说明

~~~text
您好，我想在原工单里补充一点：【新情况和时间】。这和上次回复中的【未解决的部分】有关。能请人工客服根据这条信息再核实一下【具体问题】吗？谢谢。
~~~

说明经过

~~~text
谢谢上次的回复。我在【时间和时区】重新核对了【项目】，发现【具体差异】。请把这个情况转给处理原工单的人工客服，麻烦确认是否会影响之前的处理结果。
~~~

列出要点

~~~text
请人工客服在原工单里继续核对。
尚未解决：【具体问题】
新增信息：【之前没提供的事实和时间】
希望确认：【下一步或处理结果】
还缺什么材料，请在这里告诉我。
~~~

**English**

简短说明

~~~text
Hello, I have an update for this case: [new information and date]. It relates to [outstanding point from your reply]. Could a human support agent review this detail and check [specific question]? Thank you.
~~~

说明经过

~~~text
Thanks for your reply. I checked [item] again on [date, time and time zone] and noticed [specific difference]. Could the human support agent handling this case confirm whether that changes the earlier outcome?
~~~

列出要点

~~~text
Could a human support agent follow up on this existing case?
Open question: [specific issue]
New evidence: [new detail and date]
Requested clarification: [next step or outcome]
Please let me know here if anything else is needed.
~~~

</details>

**怎么确认结果**　原工单出现针对补充信息的明确答复，再核对账号或账单实际状态。

**还没解决？**

- 没有新情况时保留原工单，别用不同版本重复发同一请求。

<a id="issue-missing-model"></a>

## 找不到刚发布的新模型

> Model unavailable

模型列表会随账号权限、工作区和应用版本变化，所以同一台电脑的网页、桌面应用和命令行可能显示不同选项。

**注意**　别复制别人的模型缓存，先查自己入口里的列表。

<details><summary>复制完整提示词 · 对照网页、桌面端和终端的模型列表</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「找不到刚发布的新模型 · 桌面端或网页」。
问题线索　Model unavailable

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先问我缺哪个型号、在哪个入口。我来确认是否同一账号、套餐和工作区。分别核对网页、桌面应用、IDE 与 CLI 可用的模型，不拿其中一处证明其他入口也有。

2. 查明应用安装渠道、实际运行的内核及有无自定义路径。终端可用时查 codex --version 和 codex login status。Windows 用 Get-Command codex -All 找多份安装，其他系统用对应命令。不要读取令牌，也别替换模型缓存。

3. 若仅某个入口缺失，检查它是否指向旧程序或自定义供应商。先从正确的官方入口复测，再按原渠道处理更新或撤回失效的本地覆盖。若各处都没有，给出需要账号所有者或管理员确认的具体条件，不伪造型号。

在原场景复测
重开原入口的新对话，让我在模型菜单或 CLI 的 /model 中选中目标模型，发「只回复 OK」。列清哪个入口能用，只有列表可见时不要当成已验证可用。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 桌面端或网页

1. **核对账号和工作区**　点头像，确认邮箱、个人或团队工作区和套餐。团队账号先问管理员是否开放这个模型。
2. **更新看不到模型的应用**　网页点浏览器左上角「刷新」。Windows 商店版打开开始菜单 → Microsoft Store → 库 → 获取更新，保存任务并退出应用后再打开。
3. **在新对话里看**　新建对话，点输入框旁的模型名。用网页对照桌面应用，只有其中一边缺少时，先从显示模型的那一边继续。

**怎么算修好了**　原来没有这个模型的入口，现在能在新对话里选到它，发一句话也能收到回复。

**还没解决？**

- 同一账号的网页和应用都没有时，请核对这个型号对你的套餐和工作区是否开放。命令行里能用，只能说明那个入口正常。

### 终端 CLI

1. **打开 Windows 命令行**　按 Win + R 打开「运行」，输入 powershell 后按回车。复制下面两行，粘贴到打开的窗口，按回车。

   第一行显示版本，第二行列出电脑上能找到的 Codex，两个命令都只查看信息。

   ~~~
   codex --version
   Get-Command codex -All
   ~~~

2. **核对账号和版本**　在同一窗口输入 codex login status 后按回车，查看登录方式。若有多个安装路径，先查清正在用的是哪一个，再从原安装渠道更新。
3. **重开并选择模型**　重新打开 PowerShell，输入 codex 后按回车。在出现的 Codex 对话框输入 /model 并按回车，在列表里选择模型。

**怎么算修好了**　新会话中能选到目标模型，用它发「只回复 OK」能收到 OK。

**还没解决？**

- 如果看到「无法识别 codex」，可能只装了桌面应用，选上方「桌面端或网页」检查。
- 用的是其他服务商时，先看它实际提供的模型列表。

**实机案例 · 部分验证**　一台 Windows 电脑上，独立 CLI 更新后能调用新模型。当时未验证桌面选择器，所以只确认了 CLI 恢复。

<a id="issue-blank"></a>

## 打开 ChatGPT 后白屏或一直转圈

> Blank screen

浏览器没能把页面加载完，常见原因是扩展挡住了网页内容或本地保存的数据出了错。

**注意**　先保存能看见的草稿，别清空整个浏览器的记录。

<details><summary>复制完整提示词 · 找出白屏原因，只改出问题的站点设置</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「打开 ChatGPT 后白屏或一直转圈」。
问题线索　Blank screen

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先让我保存草稿，再检查 ChatGPT 是否能加载。用空白隐私窗口和原窗口对照，不打开其他标签页的内容。登录由我操作。确认是整站白屏还是只有一个旧对话卡住。

2. 若隐私窗口能用，一次检查一个广告拦截、隐私或翻译扩展对该站点的影响。确认后只暂停导致故障的站点规则，复测后还原无关改动。只有某个旧对话卡住时先用新对话对照。

3. 两边都不行时，核对服务状态、失败资源的域名和网络错误类型。清理站点数据会退出账号，只在确定能重新登录且经我同意后处理 chatgpt.com。不要读取 Cookie 或清空整个浏览器。

在原场景复测
请我在常用窗口打开对话列表和原对话，再试一条短消息。若不能操控浏览器，给我明确的菜单路径，等我反馈再继续。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **开一个干净的窗口**　点 Chrome 右上角「⋮ → 打开新的无痕窗口」，或 Edge「… → 新建 InPrivate 窗口」。在地址栏输入 chatgpt.com 后按回车，登录原账号。
2. **无痕窗口能打开**　回普通窗口，点工具栏的扩展图标，只在 ChatGPT 暂停广告拦截或网页翻译，点地址栏旁的刷新按钮。每次只暂停一个。
3. **无痕窗口也打不开**　点本站顶部「服务状态」。服务正常时，换浏览器或用允许的另一条网络试试。只有旧对话卡住，就开新对话试一句。

**怎么算修好了**　常用浏览器里能看到聊天列表，打开旧对话和发送新消息都正常。

**还没解决？**

- 只有普通窗口出问题且暂停扩展仍无效时，确认能重新登录。打开浏览器设置，搜索「网站数据」，找到并只移除 chatgpt.com 对应的数据，再重新登录。

<a id="issue-login"></a>

## 无法登录或反复跳回登录页

> Login failed

登录后又回到起点，多半是选错了登录方式，或浏览器没有保存登录状态。

**注意**　收到可疑登录提示就先停，按页面给出的时间再试。

<details><summary>复制完整提示词 · 检查登录跳转，账号验证由你完成</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「无法登录或反复跳回登录页」。
问题线索　Login failed

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先确认登录循环发生在哪个浏览器。让我自己选注册时用的 Google、Apple、Microsoft 或邮箱入口。若是账号停用、可疑尝试或已出现冷却时间，停止尝试，按页面处理。

2. 对照普通和隐私窗口，只检查 chatgpt.com 与 auth.openai.com 的站点规则、Cookie 是否被禁止、脚本或跳转是否被扩展阻止。不要读取 Cookie 内容、密码、验证码、邮件或登录回调地址。

3. 找到具体拦截后只恢复相关站点的必要权限，保留其他网站的设置。让我在官方页面登录并完成验证，等我回来再复查。没收到邮件时提醒我检查垃圾邮件并只使用最新验证码。

在原场景复测
回到正确工作区，刷新原页面后仍保持登录。若失败，说明卡在哪一步并还原无效的临时更改。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **用最初注册的入口**　在浏览器地址栏输入 chatgpt.com 后按回车，点「登录」。以前点 Google、Microsoft 或 Apple 注册的，继续点同一个入口并选原账号。
2. **在无痕窗口登录一次**　点 Chrome 右上角「⋮ → 打开新的无痕窗口」，或 Edge「… → 新建 InPrivate 窗口」。在新窗口打开 ChatGPT，按原方式登录。
3. **只有普通窗口失败**　点浏览器的扩展图标，对登录页面暂停拦截扩展。在浏览器设置里搜索「Cookie」，检查 chatgpt.com 和 auth.openai.com 是否被单独禁止保存数据。

**怎么算修好了**　能回到正确的账号和工作区，点浏览器的刷新按钮后仍然保持登录。

**还没解决？**

- 收不到验证码时，查垃圾邮件和邮件过滤规则，收到多封只用最新一封。使用过 Apple 隐藏邮箱的，请继续点「使用 Apple 登录」。
- 若提示账号已停用，查找官方通知邮件里的申诉入口。

<a id="issue-invalid-transport"></a>

## Codex 能看历史，却开不了新任务

> Invalid transport · mcp_servers.codex_app

还能看旧记录却开不了新任务，可能是旧快捷方式启动了不匹配的程序，导致内置工具没连上。

**注意**　别删历史记录，也别给内置工具随手填网址或密钥。

<details><summary>复制完整提示词 · 对比新旧启动入口，修复新任务报错</summary>

建议发给 WorkBuddy 或另一款能在本机操作的独立助手。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Codex 能看历史，却开不了新任务」。
问题线索　Invalid transport · mcp_servers.codex_app

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 按错误原文确认是内置 mcp_servers.codex_app 的 Invalid transport，还是其他自定义工具。记录原来的打开方式、桌面版本、运行程序和 WSL 或本机环境。保护未完成任务与历史记录。

2. 对比系统应用菜单和旧快捷方式的目标、参数及各自继承的 CODEX_CLI_PATH。Windows 可用 Test-Path Env:CODEX_CLI_PATH 判断当前终端中是否存在覆盖，但还要单独查启动器。不要靠终端版本推断桌面版本。

3. 若官方入口可以新建任务，只在备份后修正这个旧快捷方式或确定失效的专用路径覆盖。若配置把内置服务误写成外部 MCP，先按当前版本的官方配置核对，只恢复出错项。别给内置服务编造 URL、令牌或传输方式。

在原场景复测
等我保存后重开，在同一项目新建任务测试「只回复 OK」，再让我打开原任务确认也能继续。若两个入口都失败，列出最后的脱敏报错和仍待检查的项目。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **从开始菜单试一次**　先保存任务并退出桌面应用。点 Windows 开始菜单，搜平常使用的正式版应用，打开同一个项目，新建对话发「只回复 OK」。
2. **检查有没有指定程序**　如果用过自定义启动方式，按 Win + R 打开「运行」，输入 powershell，回车后粘贴下方命令，再按回车。

   这条命令只查当前窗口有没有指定 Codex 的程序路径。True 表示有，False 表示没有。

   ~~~
   Test-Path Env:CODEX_CLI_PATH
   ~~~

3. **用能正常启动的入口**　开始菜单能用、旧图标不行时，右键点任务栏里正在运行的正式版，选「固定到任务栏」。把旧启动方式交给设置它的人核对。

**怎么算修好了**　用正式版新建任务能收到回复，打开旧任务后也能接着对话。

**还没解决？**

- 结果为 True 时，先请维护启动器的人核对是否指定了旧版。False 只说明这个窗口没有指定，旧的启动脚本仍可能有。
- 如果只在 WSL 项目中出错，先用 Windows 本地文件夹做同样的测试，记下哪种窗口会失败。

**实机案例 · 已复测**　有台电脑的启动器指定了旧测试版。改回配套版本后，新任务、历史读取和工具检查都通过了。旧任务续跑当时没测。

<a id="issue-startup"></a>

## 点了图标，桌面端没弹出窗口

> Window missing after launch

点了图标却没看到窗口，应用可能还在后台、跑到另一块屏幕上，或旧快捷方式已经失效。

**注意**　别连续点图标，先看看有没有任务正在运行。

<details><summary>复制完整提示词 · 找回窗口，修正失效的启动方式</summary>

建议发给 WorkBuddy 或另一款能在本机操作的独立助手。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「点了图标，桌面端没弹出窗口」。
问题线索　Window missing after launch

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先确认应用名称和操作系统。查当前用户下这个应用的进程、可见窗口、屏幕边界和托盘，分清窗口被隐藏、移到屏幕外、入口过期还是启动就崩溃。先确认它有无运行中的任务，不重复打开。

2. 有窗口就尝试聚焦或移回当前显示器。在 Windows 可让我按 Alt + Tab 选中它，按 Win + Shift + 左右方向键移动。若只在托盘，先尝试从托盘显示，不要结束进程。

3. 没有活动任务时，对照系统开始菜单和自定义快捷方式，验证正确的启动目标。仅在能复现旧入口失效时备份并修正快捷方式。闪退则只查对应时间的应用故障记录，给出原渠道更新或「修复」入口。不要重置、卸载、清空应用数据或强行结束程序。

在原场景复测
在原来的打开方式下能看见窗口，最小化再点击能回到同一个窗口。如果涉及退出，等我确认保存后再复测冷启动。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **找回已有窗口**　按住 Alt，再按 Tab 打开窗口列表，选中应用后松开。刚拔掉显示器时，按 Win + Shift + 左方向键或右方向键把窗口移回来。
2. **从开始菜单重开**　检查任务栏右下角的隐藏图标。若应用还在运行，先保存工作，右键图标退出，再从 Windows 开始菜单搜索应用名并打开。
3. **修复应用**　打开 Microsoft Store → 库 → 获取更新。仍打不开时，进 Windows 设置 → 应用 → 已安装的应用，点应用旁的「… → 高级选项」。有「修复」就点它，别点「重置」。

**怎么算修好了**　完全退出后能正常打开，最小化后再点图标也能调回同一个窗口。

**还没解决？**

- 开始菜单能打开时，右键点任务栏里正确的应用，选「固定到任务栏」。
- 仍然闪退时，按 Win + R 打开「运行」，输入 perfmon /rel 后按回车。这会打开 Windows 故障记录，选出错日期查看应用名和错误代码。

**实机案例 · 部分验证**　一次自定义启动器误关了预热后的窗口。改正关闭条件后能调回现有窗口，当时没测完全退出后再启动。

<a id="issue-extension-crash"></a>

## Windows 上的 Codex 扩展闪退

> Codex exited with code=3221225477, signal=null

这个数字表示扩展意外退出，如果是开启 WSL（在 Windows 里跑 Linux）后才闪退，先切回 Windows。

**注意**　先保存文件，切换设置会重载编辑器。

<details><summary>复制完整提示词 · 检查 VS Code 闪退，先试本地窗口</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Windows 上的 Codex 扩展闪退」。
问题线索　Codex exited with code=3221225477, signal=null

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 确认是 Windows 的 VS Code 扩展报 code=3221225477（0xC0000005）。记录 OpenAI 扩展版本、报错前最后一个错误类型，以及窗口是否连接 WSL。错误码本身不能证明是 WSL。

2. 保留原窗口，用一个 Windows 本地测试文件夹对照。不移动 Linux 项目。核对用户、工作区和远程设置哪个生效。仅当扩展仍支持且证据指向 WSL 时，备份原值，将本地生效的 chatgpt.runCodexInWindowsSubsystemForLinux 设为 false，保留其他设置和注释。

3. 若原本未启用、设置不存在或对照无效，跳过或还原。检查扩展是否有官方更新及路径覆盖是否失效。先等我保存再更新或重载，别卸载 WSL、重装系统或重置整个编辑器。

在原场景复测
分别在 Windows 本机窗口和原来的项目打开扩展，用「只回复 OK」验证。只在本地能用时，明确写成临时办法，告诉我怎样恢复原选项。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **打开 Windows 本地窗口**　打开 VS Code。左下角如果写着 WSL，点「文件 → 新建窗口」，再点「文件 → 打开文件夹」，选一个 Windows 本机文件夹。
2. **查看 WSL 开关**　点左下角齿轮 → 设置，把下面这行粘贴到设置页上方的搜索框。若已勾选，取消勾选。原本就没勾或找不到这一项，直接做下一步。

   这行只是用来找设置的。取消勾选后，扩展会在 Windows 下运行，电脑里的 Linux 文件会保留。

   ~~~
   chatgpt.runCodexInWindowsSubsystemForLinux
   ~~~

3. **重开扩展**　点左侧「扩展」，搜索 Codex，找到 OpenAI 发布的版本。有「更新」就点一下，再按提示重新加载，点左侧 Codex 图标。

**怎么算修好了**　在 Windows 本地窗口打开 Codex，发「只回复 OK」能收到回复，面板不再自动关闭。

**还没解决？**

- 这个错误码本身看不出是哪一项设置造成的。若开关改后仍闪退，恢复原值，点「查看 → 输出」，在右侧列表中选 Codex，记下退出前的最后一条错误。
- 如果项目只在 Linux 里，先用 Windows 空文件夹测试。能打开只说明本地模式可用，原来的 WSL 项目需要单独复测。

<a id="issue-work-cli"></a>

## Work 找不到 Codex 命令行程序

> Managed execution requires a usable CODEX_CLI_PATH

Work 没能启动自带的命令行工具，更新后仍在找旧版本时就可能遇到这个提示。

**注意**　别照抄别人电脑上的路径。

<details><summary>复制完整提示词 · 核对 Work 用的程序，先恢复本地任务</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Work 找不到 Codex 命令行程序」。
问题线索　Managed execution requires a usable CODEX_CLI_PATH

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 确认是 Work 报 Managed execution requires a usable CODEX_CLI_PATH，记下失败工具、启动方式及安装渠道。分别查桌面配套程序、实际启动的进程、终端命令和应用继承的 CODEX_CLI_PATH，验证路径、可执行性、架构和版本。

2. 若自定义快捷方式指定了已移走的程序，对照正式入口，备份并撤回这个过期覆盖。不要把 npm 路径写给所有应用，不照抄别人的路径或改系统 PATH。内置程序缺失时按原渠道核对更新。

3. 保存进度后，用应用菜单的 Codex → 此电脑或本地模式打开原项目，只列出当前文件夹文件名。若工具不能操作界面，告诉我点哪里。确认目录和进度后才在本地继续未完成任务。

在原场景复测
回到 Work，用原来失败的工具做同一项只读测试。分别记录本地模式和 Work 的结果，只有前者成功时按临时方案交接。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **先保留原任务**　记下目标和进度。等 Work 停止写入文件，保存后退出桌面应用。从 Windows 开始菜单打开正式版，重试刚才失败的工具。
2. **切到本机继续**　仍报错时，点桌面应用顶部的模式菜单 → Codex → 新建对话。在「运行位置（Work in）」里选「此电脑（This computer）」或「本地（Local）」。
3. **先检查文件夹**　选原项目文件夹，发「只列出当前文件夹的文件名，不要修改」。能列出来再贴上任务目标和进度，继续剩下的事。

**怎么算修好了**　本地对话列出了正确的文件名就可以先继续工作。回到 Work，原先报错的工具也能执行，才算 Work 恢复。

**还没解决？**

- 看不到 Codex 或本地选项时，先核对当前工作区是否开放。Windows 商店版可打开 Microsoft Store → 库 → 获取更新，更新后再试原工具。
- 只有自定义快捷方式失败时，先沿用开始菜单入口。如果本地模式正常、只有 Work 失败，向支持提供应用版本、工具名和错误原文，别改全局设置。

<a id="issue-slow"></a>

## 打开旧任务后电脑很卡

> High CPU usage

打开旧任务后电脑变卡，可能是后台检查还没跑完，也可能是应用在反复处理同一个错误。

**注意**　先保存工作，别在任务管理器里一口气结束所有进程。

<details><summary>复制完整提示词 · 找出哪个进程一直占用 CPU</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「打开旧任务后电脑很卡」。
问题线索　High CPU usage

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 请分开记录空闲、新对话和原任务三种情况下的 CPU 与内存。在相近负载下各采几次，按进程号、父进程和应用区分正在运行的任务与空闲后台。不记录私密命令参数。

2. 确认高占用是否只跟一个旧任务有关。任务仍在计算就等它完成。反复出现同一错误时，只看该进程最近的错误类型和频率，定位具体扩展、文件监视或启动配置。

3. 只对已确认的单项原因做可撤销的处理。若只有旧任务卡顿，先给我一份交接摘要在新会话继续。不结束其他程序、不删除旧对话、不全局关闭同步或安全功能。

在原场景复测
用相同场景和相近负载重测，列出前后 CPU、进程号和输入响应差异。若只绕开旧任务就说明旧任务是否仍卡顿。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **看谁最占电脑**　按 Ctrl + Shift + Esc 打开任务管理器，点「进程」里的 CPU 列，让占用高的排在前面。记下持续排在前面的应用。
2. **对照新旧对话**　等正在跑的任务结束，先打开空白对话，再打开原来的旧任务。比较两次空闲时的 CPU 数字。
3. **只在旧任务里卡**　把目标、已完成的事和下一步复制到新对话继续。若每个对话都卡，保存任务，更新桌面应用后从开始菜单重开。

**怎么算修好了**　重新打开原任务，在没有运行命令时 CPU 占用能回落，打字和滚动也都顺畅。

**还没解决？**

- 若别的程序一直排在前面，先看它是否还在完成必要的工作。若应用反复显示同一条错误，复制其中一条到本站搜索即可。

**实机案例 · 已复测**　一次版本混用让同一条错误反复写入日志。换回匹配的运行程序后，重新打开原来的长任务，CPU 占用降了下来。

<a id="issue-sandbox"></a>

## Windows 沙盒启动失败

> Protected Core registration is missing or out of date

Windows 没能准备好让 Codex 安全运行命令的独立环境，常见原因是系统组件没装好，或项目文件夹权限不足。

**注意**　别为了跑通一条命令就关掉沙盒或安全防护。

<details><summary>复制完整提示词 · 区分安装故障和沙盒权限，保留安全设置</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Windows 沙盒启动失败 · 安装或更新应用」。
问题线索　Protected Core registration is missing or out of date

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先确认 Windows 版本、客户端和失败阶段。记录 Protected Core 注册、商店安装、更新或单个项目的原始错误类型，检查是否受管理员策略管理。不要绕过组织策略。

2. 若商店或系统组件注册失败，核实安装渠道和待更新状态。引导我使用原渠道更新及「应用 → 高级选项 → 修复」。需要管理员或重启就停下说明。不要点重置。

3. 若仅运行命令失败，在原客户端的原项目和普通本地测试目录分别尝试 cmd.exe /d /c echo OK。若只有一个目录失败，检查实际工作目录和授权。Windows 11 上已安装 CLI 且当前版本帮助明确支持时，可按官方参数在保留托管设置的沙盒内测试 echo MXC_OK。绝不关闭沙盒、安全防护或改为无限权限。

在原场景复测
回到原客户端、原项目测试能否输出 OK。若你的会话本身不能运行命令，给我一条可以交给独立本机助手的复查说明，区分 CLI 成功和应用修复。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 安装或更新应用

1. **记下哪一步出错**　打开 Microsoft Store → 库，看看失败的是应用安装、更新还是启动。记下应用名和错误代码。
2. **先完成系统更新**　保存工作并退出应用。在商店点「获取更新」，再打开 Windows 设置 → Windows 更新 → 检查更新。如需重启，先保存其他任务。
3. **用系统的修复按钮**　打开 Windows 设置 → 应用 → 已安装的应用，找到出错的应用。点「… → 高级选项 → 修复」。没有这个选项就回原安装渠道检查更新。

**怎么算修好了**　商店显示已安装或已更新，重新打开应用后，刚才失败的命令可以正常执行。

**还没解决？**

- 若页面写着组织策略限制安装，请把应用名和错误代码交给管理员。只有运行命令时出错，选上方「运行命令」。

### 运行命令

1. **在原项目试一句**　在 Codex 对话里发「请在 Windows 命令提示符运行 echo OK，只显示结果」。这只会打印 OK，不会修改文件。换个普通本地文件夹再试一次。
2. **两个文件夹都失败**　先按应用提示完成沙盒设置。没装命令行时，点上方「安装或更新应用」先修复。下面的测试只适用于 Windows 11 和已装 Codex 命令行的电脑。
3. **检查命令行能否运行**　在文件资源管理器打开项目文件夹，点地址栏输入 powershell 后回车。输入 codex --version 回车查看版本，达到 0.162.0 再粘贴下方命令并回车。

   这条命令只借用 Windows 的另一种隔离环境打印 MXC_OK，不会改掉保存的设置。

   ~~~
   codex -c windows.sandbox=mxc sandbox --include-managed-config --permission-profile :workspace -- cmd.exe /d /c echo MXC_OK
   ~~~

4. **回到原应用验证**　看到 MXC_OK 就回原项目，再试第一步。若提示不支持或无法启动，按上方「安装或更新应用」修复后重试。

**怎么算修好了**　原来报错的应用能在原项目里输出 OK，之前要执行的操作也能继续。

**还没解决？**

- 只有一个文件夹失败，搜「不能改文件」检查它的写入权限。若系统要求组织批准，把提示交给管理员。命令行测试通过不代表桌面应用也已修好。

**实机案例 · 部分验证**　一次“注册过期”出在 Windows 组件注册环节。还要回到原客户端跑通命令，才能判断沙盒是否恢复。

<a id="issue-skydive"></a>

## Skydive 打不开或连不上

> Skydive unavailable

Skydive 没有正常启动或连接，常见原因是桌面应用入口不对，或还没有获得需要的权限。

**注意**　测试时先收起带有账号、支付信息或聊天记录的窗口。

<details><summary>复制完整提示词 · 核对桌面入口和连接权限</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「Skydive 打不开或连不上」。
问题线索　Skydive unavailable

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 区分找不到入口、点击没反应、15700、能打开但连不上和只有声音异常。核对应用版本、正式启动入口和安装包身份，别用测试快捷方式推断正式版状态。

2. 等我保存工作后，用系统应用菜单重新打开。对照设置里的 Skydive、工作区开放状态和系统授权。只指出缺少的具体权限，由我决定是否授予。不读取账户内容或自动开启摄像头、麦克风。

3. 让我收起敏感窗口，打开一个无个人信息的测试页面。只在我同意后用 Skydive 识别标题。若只有语音异常，核对所选输入设备，不录音。

在原场景复测
重新打开后能连上并准确说出测试窗口标题。没有功能入口时给出需要核对的客户端或工作区信息，不把按钮出现当作连接成功。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **从正常入口启动**　保存工作后退出应用。在 Windows 开始菜单搜索 ChatGPT 并打开。看到 15700 时尤其要用这个入口，先别用旧快捷方式。
2. **找头像旁的 Skydive**　点侧边栏头像旁的 Skydive，跟着提示完成设置。没找到时，先更新桌面应用，核对套餐和工作区是否开放。
3. **用空白页面试试**　打开一张空白网页，再点 Skydive，让它说出当前窗口标题。要用语音时，只在系统弹窗里允许所需的麦克风权限。

**怎么算修好了**　退出后重新打开应用，Skydive 仍能连接，并能说出测试窗口的标题。

**还没解决？**

- 打开桌面应用「设置 → 集成 → Skydive」查看快捷键。Windows 默认同时按 Ctrl + Shift + 空格键可重新打开它。
- 只有声音不正常时，打开 Windows 设置 → 系统 → 声音 → 输入，确认当前选的是你在用的麦克风。

**实机案例 · 部分验证**　一次自定义启动绕开了应用的程序包身份。改用系统入口后身份检查通过，重启后的实际连接还没验证。

<a id="issue-mcp"></a>

## MCP 工具连不上或找不到

> MCP server failed to start

Codex 没连上某个外接工具，常见原因是本机找不到启动程序，或远程服务的登录过期了。

**注意**　只检查报错点名的那个工具，别把整份配置和密钥发出去。

<details><summary>复制完整提示词 · 只修连不上的那个工具</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「MCP 工具连不上或找不到 · 本机程序」。
问题线索　MCP server failed to start

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先确认是哪个 MCP 服务、哪种客户端和实际配置目录。只检查该服务。CLI 支持时用 codex mcp list 核对名称和状态，只保留必要信息，过滤参数里的密钥、请求头及私人地址。

2. 本地程序先分开检查 command、args、工作目录和应用实际继承的 PATH。验证程序确实已安装且来源可信，必要时只修正已确认错误的路径或参数。不要随意下载或运行未知程序。

3. 远程服务核对提供方给的工具地址和当前授权。过期时只引导我在对应入口登录。支持 OAuth 的 CLI 可对正确的服务用 codex mcp login，由我完成浏览器授权。遇到 403 请列出需要管理员核对的权限。

在原场景复测
在原客户端的新对话列出该工具并做一次不涉及私人资料的只读测试。列出成功但查询失败时，分别报告原因。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 本机程序

1. **看哪个工具启动失败**　在桌面应用的设置里找「MCP」并点出错的服务。用 Windows 命令行的话，按 Win + R 打开「运行」，输入 powershell 回车，粘贴下面这行再回车。

   这行会列出当前配置的工具和状态。只在自己电脑上看结果。

   ~~~
   codex mcp list
   ~~~

2. **核对程序装在哪里**　打开 Windows 开始菜单，搜索对应软件。用文件资源管理器打开设置里写的文件夹，检查程序还在不在，是否移动或卸载过。
3. **重开应用**　如果刚装完工具，先保存任务，再完全退出桌面应用或原来的终端。重新打开，新建对话让 Codex 列出可用工具。

**怎么算修好了**　能看到原来缺少的工具，要求它只列出一项内容时也能返回结果。

**还没解决？**

- 设置里的 command 是要启动的程序，args 是交给它的选项。安装位置变过时，先对照工具提供的安装说明，别把整个程序地址和参数填在同一栏。

### 远程服务

1. **核对服务地址**　打开桌面应用的设置，找到「MCP」里报错的服务。对照提供方给的连接地址，确认填的是工具地址，不是它的网站首页。
2. **重新授权**　在这项服务旁边点「登录」或「连接」，用有权限的账号完成授权。若显示 403，请管理员核对你的工作区权限。
3. **回到新对话**　完成授权后，打开新对话，请 Codex 列出这个服务能提供的工具，再试一次只读查询。

**怎么算修好了**　新对话能列出工具，实际查询也能返回内容，不再跳回登录页。

**还没解决？**

- 只有命令行入口时，按 Win + R 打开「运行」，输入 powershell 后按回车。输入 codex mcp list 并回车查看服务名。支持网页登录的工具可再输入 codex mcp login 服务名，把「服务名」换成刚看到的名字，回车后按浏览器提示授权。
- 一直超时时，先核对服务是否正常，换一条允许访问该服务的网络再试。

<a id="issue-agents"></a>

## 写了 AGENTS.md，Codex 没照做

> AGENTS.md ignored

Codex 可能从别的文件夹启动了，或项目说明太长，后面的规则没读进去。

**注意**　先备份原文件，别为了缩短文档删掉必要规则。

<details><summary>复制完整提示词 · 检查 AGENTS.md 读到了哪里</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「写了 AGENTS.md，Codex 没照做」。
问题线索　AGENTS.md ignored

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 从当前项目的真实启动目录向上核对项目根、用户 CODEX_HOME、文件名、.txt 后缀和同目录 AGENTS.override.md。按读取顺序记录文件路径、字节数、项目文档上限和更近目录的覆盖。

2. 用无敏感内容的末尾规则测试是否生效。若本机 CLI 支持 codex debug prompt-input，只在本地筛选必要的命中结果，不回显完整提示词、私密内容或内部指令。区分根本没读到、截断和规则冲突。

3. 备份需要调整的文件。仅修明确的文件名、目录或覆盖问题。若超长，保留安全、业务和验收要求，把冗长历史与例子移到同项目可查阅的文档并补索引，不擅自删除或放宽约束。

在原场景复测
在同一目录新开对话，用一条能判断对错的小任务验证末尾规则。报告实际命中的文件、前后长度和复测结果。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **看项目文件夹**　点 Codex 里的项目名，打开对应文件夹。确认文件名是 AGENTS.md，且没有多出 .txt。若同目录还有 AGENTS.override.md，Codex 会优先读那份。
2. **把长资料单独放**　用记事本打开说明文件。把历史记录和长示例另存到单独文档，留下关键规则和查阅位置，让末尾规则也能被读到。保存后新建对话。
3. **检查最后一条**　在新对话让它按最后一条规则做个小测试。装了命令行的用户还可在文件资源管理器打开项目文件夹，点地址栏输入 powershell 后回车，粘贴下面这行再回车。

   这行会显示启动时读到的内容，可在本机核对末尾规则。输出可能带私人信息，请勿贴到网上。

   ~~~
   codex debug prompt-input
   ~~~

**怎么算修好了**　从这个项目新开的对话能按文件末尾的要求完成一次小任务。

**还没解决？**

- 从项目根目录到当前文件夹的项目说明合计默认最多读取 32 KiB。下一级文件夹的规则还可能覆盖上一级。
- 若提示没有这个命令，用新对话里的实际操作结果判断即可。

**实机案例 · 已复测**　项目下多个指令文件合起来超长，尾部被截断。移走历史记录后，在六个目录重新检查，末尾规则都能读到。

<a id="issue-computer-use"></a>

## 开了电脑操控，仍然点不了

> Computer Use unavailable

能看到「电脑操控」开关，不代表这个对话已能控制窗口，常见原因是插件没装完或应用还没授权。

**注意**　先用空白窗口测试，只给本次需要的应用授权。

<details><summary>复制完整提示词 · 用空白窗口检查电脑操控</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「开了电脑操控，仍然点不了」。
问题线索　Computer Use unavailable

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 确认当前客户端、工作区、插件安装状态和当前对话可用的工具。分清没有入口、插件未就绪、没有授权或既有会话尚未刷新。

2. 核对目标应用特定权限。若缺少权限，请明确告诉我在哪一页勾哪一项，等我自己批准。不要要求全盘访问、关闭防护或打开无关窗口。

3. 保留现有标签。我会开一个无敏感内容的测试页。先让原工具读出标题，得到我同意后只操作测试页里的一个无副作用按钮，不读取其他标签或聊天。

在原场景复测
核对点击前后页面状态确实改变，并让原应用再试一次。另一个助手能执行点击，不代表原来的电脑操控已经恢复。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **看工具是否已装好**　打开桌面应用的设置或插件页，找到「电脑操控（Computer use）」。如果显示「安装」，点开并按提示完成。
2. **打开一个测试窗口**　在 Windows 开始菜单搜索「记事本」并打开，写上「测试」。在 Codex 新建对话，请它只读记事本窗口标题。
3. **试一次点击**　把记事本放在屏幕上，请它只点一下空白处。出现授权框时，核对是记事本再允许操作。

**怎么算修好了**　能说对窗口标题，而且授权后完成了刚指定的点击。

**还没解决？**

- 看不到入口时，检查应用更新和工作区权限。macOS 在苹果菜单 → 系统设置 → 隐私与安全性中，核对屏幕录制和辅助功能授权。
- 能看到窗口却点不了时，检查有没有等待确认的授权框，先用普通权限打开的应用测试。

**实机案例 · 部分验证**　有次插件页已经启用，但新会话里仍然没有操控工具。那次只确认了开关状态，没有确认点击恢复。

<a id="issue-read-only"></a>

## 能读项目，却不能改文件

> Permission denied · Read-only file system

Codex 能读文件却保存不了，通常是打开的项目范围不对，或者这个目录只允许读取。

**注意**　只给当前项目需要的写入权限，别把整台电脑都开放。

<details><summary>复制完整提示词 · 定位只读原因，用临时文件验证</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「能读项目，却不能改文件」。
问题线索　Permission denied · Read-only file system

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 核对目标文件的真实路径、当前工作目录、符号链接、项目授权范围、只读标记和占用情况。分清系统文件权限、编辑器锁定与 Codex 的会话权限。不要覆盖已有内容。

2. 越出项目时只让我重新打开正确目录。会话只读时，指出输入框旁的项目编辑权限或 CLI 中的 /status，让我选择所需范围。文件被占用先提醒保存副本。不要全盘提权、递归改权限或关闭沙盒。

3. 允许写入后，在目标文件夹新建一个不重名的临时文本文件，写入「测试」，重新打开核对。仅清理本次创建的测试文件。若仍失败，请保留脱敏错误并停止。

在原场景复测
让原来的客户端也做同一目录的写入和读回测试。只有新助手能写时，请明确原会话仍需授权，不直接修改我的正式文件。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **确认是哪一个文件**　点开错误里的文件名，在编辑器中右键文件标签 → 在文件资源管理器中显示。核对它是否真的在当前项目里。
2. **查看写入权限**　在 Codex 输入框旁打开权限菜单，确认允许编辑当前项目。用命令行时，在 Codex 对话里输入 /status 后按回车，查看当前权限和目录。
3. **用一个新文件测试**　在同一文件夹新建一个空白文本文件，让 Codex 只在里面写「测试」。如果你自己也无法新建，先核对文件夹权限或请管理员处理。

**怎么算修好了**　重新打开测试文件能看到「测试」，原来要修改的文件也能按预期保存。

**还没解决？**

- 只有一个文件失败时，先把未保存的内容另存为副本，再关闭正在占用它的程序。快捷方式指向其他文件夹时，直接打开真正的项目目录。

<a id="issue-cli-auth"></a>

## 终端登录后仍提示未登录

> Not logged in · Token expired

浏览器登录了，运行 Codex 的那个终端可能还没收到授权，或者之前的登录已过期。

**注意**　别复制其他电脑的登录文件，也别把授权码交给别人。

<details><summary>复制完整提示词 · 找准原终端，完成登录后再验一次</summary>

建议发给 WorkBuddy 或另一款能在本机操作的独立助手。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「终端登录后仍提示未登录」。
问题线索　Not logged in · Token expired

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 找出原来报错的终端环境。Windows、WSL、远程主机和不同系统用户分别核对，查实际 codex 路径、版本、CODEX_HOME 和凭据存储方式。不要打开或复制 auth.json。

2. 在同一环境运行 codex login status，报告方式和是否已登录。若已有 ChatGPT 登录却仍失败，先比较路径、用户与工作区，排除第三方服务覆盖。未登录才用 codex login。仅在确认旧授权过期、保存工作且不会中断当前助手后，经我同意运行 codex logout 再登录。

3. 登录页面由我自己操作。无浏览器环境且当前版本支持时，指导我在原终端亲自运行 codex login --device-auth。不要读取、转发或代填验证码，等我说完成。

在原场景复测
再次在原终端和新开的同环境终端运行 codex login status。让我在原环境发「只回复 OK」确认能用。若只在重开后失效，定位启动目录或凭据存储差异，不反复登录。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **打开报错的终端**　用 Windows 的话，按 Win + R 打开「运行」，输入 powershell 后回车。粘贴下方命令再按回车。原来用 WSL 或远程终端，就回原窗口操作。

   这行只查看登录状态和登录方式，不会退出账号。

   ~~~
   codex login status
   ~~~

2. **重新授权**　显示未登录时，输入 codex login 并按回车启动登录。若明确提示登录过期，先保存任务，输入 codex logout 按回车退出旧登录，再用 codex login 登录。
3. **等终端也显示成功**　在浏览器里选原账号确认，回到刚才的终端，等它显示完成。再运行第一步的命令，核对登录方式。

**怎么算修好了**　原终端显示已用正确方式登录，输入 codex 并回车开启对话后，能发消息并收到回复。

**还没解决？**

- 远程终端打不开浏览器时，在原终端输入 codex login --device-auth 后按回车。它会提示你在另一台设备完成授权，只输入自己刚发起的验证码。
- 若每次打开新终端都要重新登录，先确认 Windows 用户和终端环境是否一致。

<a id="issue-context"></a>

## 长对话提示上下文已满

> Context window exceeded

这段聊天太长了，前面的消息和附件已经占满了模型一次能读的内容。

**注意**　先留下进度，别直接删掉原对话。

<details><summary>复制完整提示词 · 整理一份能接着做的交接内容</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「长对话提示上下文已满」。
问题线索　Context window exceeded

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 只根据这段可见对话、我提供的说明和选定项目里的现有文件核实进度。看不到旧聊天就只问我要目标和最后完成的事，不浏览其他会话。

2. 区分已经完成、有待核实、正在运行和还没做的事。保留关键文件、原有改动、不能变的要求和真实失败信息，不附带私人资料。

3. 给我一段可直接贴到新对话的简短交接，尽量在 300 字内。若我已经在新会话，请先核对文件，再接着做确定未完成的部分。不要重复提交或执行结果不明的操作。

在原场景复测
用一句话复述目标与第一步，说明如何验证。新对话能按原要求继续，且不再提示超长才算接上。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **把进度记下来**　还能发消息就把下面这句话发进原对话。已经发不出去，就自己记下目标、做到了哪一步、哪些要求不能改、接下来要做什么。

   这句话会生成一份简短的进度说明，方便带到新对话。

   ~~~
   请在 300 字内整理交接内容，包含目标、已完成的工作、必须保留的约束和下一步。不要附上账号、密钥或个人信息。
   ~~~

2. **另开一个对话**　点「新建聊天」，贴上刚才的进度。用 Codex 命令行的，也可以在它的对话框输入 /compact 后回车，让它先压缩这段聊天。
3. **确认后再继续**　先问「下一步要做什么？」如果涉及文件，请它先核对已有文件和修改记录，确认没有遗漏再往下做。

**怎么算修好了**　新对话能准确说出目标和下一步，并能继续完成任务，不再提示内容过长。

**还没解决？**

- ChatGPT 网页上也可以在较早的回复下点「… → 在新聊天中分支」。
- 新对话也超长时，先只发简短说明，再分章节补充材料。

<a id="issue-history"></a>

## 以前的聊天记录不见了

> Chat history missing

侧边栏没显示旧聊天，可能是切错了账号或工作区，也可能只是把聊天归档了。

**注意**　先查归档，别误点「删除」，删除的聊天无法恢复。

1. **核对当前账号**　点头像确认邮箱和工作区。原来在个人账号聊天，就先切回个人工作区。
2. **搜聊天里的一句话**　点侧边栏的搜索图标，输入对话里出现过的专有名词或完整短语，点开匹配的结果。
3. **检查归档**　网页点头像 → 设置 → 已归档的聊天。手机在设置 → 数据控制里找「已归档的聊天」。找到目标对话后，选「取消归档」。

**怎么算修好了**　用刚才的关键词能搜到原对话，点开后能读到原来的消息。

**还没解决？**

- 临时聊天不会进入普通历史。若列表突然全部变空，先点本站顶部「服务状态」核对是否有故障，再刷新页面。

<a id="issue-upload"></a>

## 文件上传失败或提示次数已满

> File upload failed

附件传不上去，常见原因是文件太大、格式读不了，或这一段时间的上传次数用完了。

**注意**　看到次数限制就停，失败的上传也可能占用次数。

<details><summary>复制完整提示词 · 检查附件，必要时只拆分副本</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「文件上传失败或提示次数已满 · 只有某个文件失败」。
问题线索　File upload failed

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先问我是单个文件失败还是全部失败。若提示上传次数、恢复时间或存储上限，停止重试，告诉我该核对哪一项。不要自行上传或删除资料。

2. 只有一个文件失败时，请我选定文件。检查格式、大小、能否打开以及是否加密。对照当前限制，必要时在本机另建副本，按章节、页码或工作表拆分。保留原件、顺序、标题、表头和数据，不能无损转换就先说明。不要只改后缀。

3. 全部失败且没有限额提示时，生成一个不含个人信息的小测试文件，让我用普通和隐私窗口对照。只在有证据时检查站点拦截、服务状态和上传域名。不要把原文件传往任何服务。

在原场景复测
打开处理后的副本，核对页数或行数并告诉我先试哪一份。上传由我自己操作，我确认能读出第一句或表头后才算恢复。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 只有某个文件失败

1. **先在电脑上打开**　双击文件确认没有损坏。若是加密文件，请文件所有者提供能正常打开的副本。
2. **查看文件大小**　在 Windows 里右键文件 → 属性，查看大小。图片每张最多 20 MB，表格通常约 50 MB，文档每份最多 512 MB。长文档还受文字量限制。
3. **用副本分开传**　在原软件里点「文件 → 另存为」，按章节拆成小文档，表格按工作表导出。回到 ChatGPT 输入框点「+」，先上传其中一份。

**怎么算修好了**　能看到附件名，让它读出文档第一句或表格列名，和原件对得上。

**还没解决？**

- 普通文字可以另存为 TXT 或 PDF，表格可导出 CSV。只改文件名后缀不能转换格式。
- 文本文档即便没到 512 MB，超过 200 万个文本单位（token）也要拆开。扫描件传上去却没有文字时，先用本机的文字识别功能处理副本。

### 所有文件都失败

1. **看提示写的是哪种限制**　有恢复时间就等到那个时间。若提示存储空间已满，先在资料库核对文件占用，别把两种限制弄混。
2. **用小文件测试**　点 Chrome 右上角「⋮ → 打开新的无痕窗口」，登录 ChatGPT，点输入框的「+」，上传一个不含个人信息的小文本文件。
3. **对照原来的窗口**　若无痕窗口正常，回原窗口点扩展图标，逐个暂停会拦截网页的扩展。两个窗口都失败，就查看本站顶部「服务状态」。

**怎么算修好了**　常用窗口能上传测试文件，再换回目标文件也能传完。

**还没解决？**

- 只有公司网络传不上去时，把报错里显示的上传域名交给网管核对。若含 oaiusercontent.com，提醒网管检查文件上传是否被拦截。

<a id="issue-download"></a>

## 生成的文件点不开或下载失败

> Download failed · File not found

文件链接可能已经过期，也可能是文件没有生成完整，所以旧链接一直打不开。

**注意**　浏览器提示文件有风险时，别强行跳过警告。

<details><summary>复制完整提示词 · 检查下载文件，区分拦截和链接过期</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「生成的文件点不开或下载失败」。
问题线索　Download failed · File not found

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 只检查我指定的文件名、下载位置和这一项的失败信息。区分未保存、未下载完、浏览器拦截、生成失败和旧链接过期。不查看整份下载记录或带令牌的链接。

2. 如果文件在本机，检查大小、内容类型和能否正常打开。确认保存路径、磁盘空间和目录权限。保留原文件，不绕开安全警告，不运行未知程序。

3. 若链接过期或生成不完整，给我一句能直接发到原 ChatGPT 对话的重建请求，要求它先验证文件再给新链接。只有在我明确选定原始素材和格式时才在本机另做副本。不要编造下载地址。

在原场景复测
核对实际文件可以打开、内容和页数或行数符合要求。必须回原会话重新生成的，告诉我下一步该粘贴什么。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **回到生成文件的对话**　把下面这句话发给 ChatGPT。若提示生成文件的会话已过期，按需要重新附上原始材料。

   这句话请它重新生成文件并给出新链接，原来的链接可能已经失效。

   ~~~
   请重新生成上一个文件，确认文件存在且可以打开后，给我新的下载链接。
   ~~~

2. **尽快点新链接**　看到新的文件名就点下载。过大的文件可以让它按章节或工作表拆成小文件再发。
3. **检查下载结果**　Windows 上在 Chrome 或 Edge 按 Ctrl + J 打开下载记录，点文件旁的文件夹图标，查看保存位置和失败原因。手机可用系统浏览器登录原账号再试。

**怎么算修好了**　在下载目录里能打开刚保存的文件，内容和页数或表格行数符合预期。

**还没解决？**

- 如果只需要很短的内容，可以让它直接发在对话里。表格也可以让它贴出带表头的 CSV 文本。

<a id="issue-subscription"></a>

## 换设备后，原来的订阅不见了

> Subscription not showing

订阅跟购买时用的 ChatGPT 账号绑定，换设备后显示免费版，常见原因是登录了另一个账号或工作区。

内容核对 · 2026-12-26

**注意**　先找原账号，换手机或换商店账号不会把订阅转过来。

### 网页

1. **找到原来的账号**　在旧设备打开 ChatGPT，点头像 → 设置 → 账号，记下登录邮箱。没有旧设备时，在常用邮箱搜 ChatGPT 的第一封登录邮件。
2. **按原方式登录**　保存草稿，退出新设备上当前的账号。以前用 Google、Apple 或 Microsoft 登录，现在继续点原入口，选同一个账号。
3. **查看个人账单**　点头像，切到个人工作区。进「设置 → 账单」看套餐和发票。付款邮箱和登录邮箱可能不同，以账号里的套餐为准。

**怎么算修好了**　新设备登录原账号后能看到正确的套餐和有效期，原本受限的订阅功能也能使用。

**还没解决？**

- 网页里没有发票时，核对当初是否通过苹果或安卓商店购买。若刚刚扣了款，按下方「扣款了但没开通 Plus」核对交易。

### iPhone / iPad

1. **查苹果订阅**　在 iPhone 或 iPad 打开系统设置 → 你的姓名 → 订阅，点 ChatGPT，确认仍在有效期内。
2. **登录购买时的账号**　打开 ChatGPT 应用，按当时的方式登录。用过 Apple 隐藏邮箱的，请继续点「使用 Apple 登录」。
3. **恢复购买**　打开 ChatGPT 设置，点「恢复购买（Restore purchases）」。这一页没有时，再进「账号」里找。

**怎么算修好了**　重新打开 ChatGPT，原账号显示有效套餐，功能也能使用。

**还没解决？**

- 如果提示订阅已关联其他账号，先找回购买时登录的 ChatGPT 账号。恢复购买无法把订阅转给另一个账号。

### Android

1. **查 Google Play 订阅**　打开 Google Play，点右上角头像 → 付款和订阅 → 订阅，找 ChatGPT。没找到时，先切换到付款时的 Google 账号。
2. **核对 ChatGPT 账号**　打开 ChatGPT 应用，点头像 → 设置 → 账号，核对当时的登录邮箱。商店账号和 ChatGPT 账号可以不同。
3. **用原账号重新登录**　先保存草稿，再退出应用里的当前账号。按购买时的登录方式重新登录，回到个人工作区看套餐。

**怎么算修好了**　Google Play 里的订阅有效，原 ChatGPT 账号在手机和网页上显示相同的付费套餐。

**还没解决？**

- 商店显示有效但原账号仍是免费版时，打开 help.openai.com，点右下角的对话按钮，提供购买日期和遮住敏感信息的订单收据。

<a id="issue-something-wrong"></a>

## 发送后提示“出了点问题”

> Something went wrong

这是一条通用失败提示，可能是这次请求、某个附件或页面连接出了问题。

**注意**　先复制没发出去的内容，别连续点重试。

<details><summary>复制完整提示词 · 查清是哪条消息、附件或浏览器出了问题</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「发送后提示“出了点问题”」。
问题线索　Something went wrong

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先保留草稿和已经生成的文件。只看最近一次错误类型，确认请求是否仍在处理、是否已有结果。不要重复发送。

2. 让我在新对话试「只回复 OK」，再分段增加原内容和附件，一次只变一个条件。不读取未指定的聊天，不替我上传文件。

3. 若只有一份附件失败，检查我选定文件的格式和大小。只有普通窗口失败时，逐项核对当前站点的扩展拦截，优先用临时例外测试。多个入口都失败时先核对服务状态和连接错误，不重置浏览器。

在原场景复测
找出最小失败条件，在原窗口由我试回原操作。刷新后结果仍存在且只出现一次才算成功。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **刷新前先留底**　复制草稿，点浏览器地址栏旁的刷新按钮，再看原对话最后一条消息。有附件时，先看文件是否已生成。
2. **发一句短消息**　点「新建聊天」，先发「只回复 OK」。能回复就分段贴回原内容，附件也一次只加一个。
3. **新对话也出错**　点本站顶部「服务状态」。若服务正常，点 Chrome 右上角「⋮ → 打开新的无痕窗口」，登录原账号再试。

**怎么算修好了**　在常用窗口发送原来出错的内容能收到完整回复，刷新后仍然能看见。

**还没解决？**

- 只有某个附件一加就出错，搜「文件上传失败」。若只在普通窗口报错，按下方白屏问题检查扩展。

<a id="issue-api-key"></a>

## API 返回 401，密钥验证失败

> 401 · Incorrect API key provided

调用接口的程序没通过身份验证，常见原因是密钥填错、已经失效，或用错了服务商。

**注意**　别把完整密钥粘贴到聊天、搜索框或截图里。

<details><summary>复制完整提示词 · 修正密钥加载和请求配置，不查看密钥</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「API 返回 401，密钥验证失败」。
问题线索　401 · Incorrect API key provided

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 定位报错工具、实际运行环境和脱敏的 401 类型。区分 invalid_api_key、缺少认证、组织成员限制和 IP not authorized。确认目标服务商、接口、组织与项目匹配。

2. 在我选定的代码或工具设置里检查变量名、加载顺序、服务是否继承配置及认证头构造。密钥只判断是否存在，不读出、不打印、不复制到代码或日志，不列出整份环境变量。不要打开密钥管理页。

3. 修复已证实的变量引用、配置覆盖或请求头错误。密钥过期时告诉我在哪个安全入口由本人替换。组织或网络限制交给管理员，不换别人的密钥。

在原场景复测
用假凭据和本地模拟验证请求构造，覆盖缺失与成功情况。不要实际调用付费接口。区分本地检查通过和原服务中 401 真正消失。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **看工具连的是谁**　打开报错工具的「设置 → 模型」或「服务商」，核对接口地址和服务商是否一致。ChatGPT 账号密码不能当 API 密钥。
2. **核对密钥状态**　在浏览器打开 platform.openai.com，切到实际用的组织和项目，进 API keys 查看密钥是否仍有效。只看名称和状态，不展示密钥内容。
3. **让原工具用对密钥**　若密钥已经失效，由项目负责人替换到工具的密钥设置里，保存后重开该工具。团队使用的服务请负责人更新，别把密钥写进网页。

**怎么算修好了**　原工具在同一个项目里能通过身份验证，不再返回 401。若变成 403，接着检查权限。

**还没解决？**

- 报错里有 IP not authorized 时，交给管理员检查服务所在网络是否获准访问。
- 如果只用 ChatGPT 账号登录 Codex，没有填过密钥，搜「Codex 401」重新登录。

<a id="issue-api-rate"></a>

## API 返回 429，请求太快

> 429 · Rate limit reached

程序在短时间内发了太多请求，或者一次处理的文字太多，服务暂时让它慢下来。

**注意**　先暂停批量任务，连续重试也会占用次数。

<details><summary>复制完整提示词 · 限制并发，修掉重复重试</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「API 返回 429，请求太快」。
问题线索　429 · Rate limit reached

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 先核对错误里的 error.code、error.type 和限流响应头，区分 rate_limit_exceeded、slow_down 与余额或支出限制。额度类不要继续排队重试，告诉我该核对哪一层。

2. 沿请求链检查队列、并发数、SDK 自动重试和业务重试是否叠加。区分每分钟请求量和文本量，只在目标工具或项目修改。先将并发控制到能验证的范围，必要时给长输入分批并保持顺序。

3. 对可以安全重复的请求优先遵守 Retry-After。没有提示时用带随机抖动的指数退避，设最大次数与总时长，并允许取消。不要对结果不明且有副作用的操作自动重放。

在原场景复测
本地模拟 429 后成功、持续 429、不可重试和用户取消。核对等待时间、调用次数和结果去重。不要打真实接口压测，列出恢复正常速度的步骤。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **认准限速提示**　打开工具的失败记录，点「详细信息」。看到 rate_limit_exceeded 或 slow_down 才按这里处理。若写 insufficient_quota，点下方「额度不足」。
2. **把任务分小一点**　在工具设置里把「并发任务数」暂时改成 1，让它一件件做。若限制的是文字量（TPM），把长文拆成几段，减少一次处理的内容。
3. **等提示的时间再试**　若有 Retry-After，就等满指定时间。没有时先停一会儿，只试一件能安全重复的小任务，成功后再逐步恢复。

**怎么算修好了**　一条小任务能返回完整结果，逐步恢复平常的发送速度后也不再报 429。

**还没解决？**

- RPM 是每分钟发送次数，TPM 是每分钟处理的文字量。工具已经自动重试时，先别手动加一轮。
- 如果提示 App usage limit，搜「应用限额」看第三方应用的单独上限。

<a id="issue-api-quota"></a>

## API 返回 429，额度不足

> 429 · You exceeded your current quota

先查 API 组织余额、项目和支出上限。ChatGPT Plus 不会自动给 API 项目充值。符合条件的 Pro 或 Business 用户可核对是否已领取 API 额度、关联到了哪个组织。

内容核对 · 2026-12-26

**注意**　先停掉自动重试，核对是哪一项超限再决定要不要付费。

<details><summary>复制完整提示词 · 找出哪项额度用完，停掉无效重试</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「API 返回 429，额度不足」。
问题线索　429 · You exceeded your current quota

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 只看脱敏的 error.code 与 error.type。区分 credit_balance_exhausted、organization_spend_limit_exceeded、project_spend_limit_exceeded、api_key_spend_limit_exceeded 和 organization_usage_limit_exceeded。只有 insufficient_quota 时说明还缺什么证据，别直接认定余额不足。

2. 对照报错工具实际使用的组织和项目来源，不查看密钥值或打开账单。只要是额度限制，就指出应由谁核对哪一级限制。ChatGPT 订阅与 API 账单分开。

3. 在有权限且有对应项目代码时，把这类错误设为不自动重试，保留队列与可恢复的任务状态，和可退避的 rate_limit_exceeded 分开处理。没有代码权限就给我明确的客户端暂停位置。不要付费、改上限或换密钥。

在原场景复测
用本地模拟确认配额错误只请求一次，普通限流仍按策略处理。告诉我管理员确认解决后如何小规模恢复，未实际复测时不声称余额已恢复。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **找完整错误**　在工具的失败记录点「详细信息」，看错误代码。insufficient_quota 通常要查余额或上限，rate_limit_exceeded 则按下方限速处理。
2. **核对实际项目**　在浏览器打开 platform.openai.com，切到工具所用的组织和项目。点设置里的 Billing 看余额，点 Limits 看上限。看不到这两项就请管理员核对。
3. **只复查一条**　等管理员确认余额或权限已经更新，经允许后让原工具只处理一条小任务。API 调用可能计费，不要直接重跑整批。

**怎么算修好了**　原项目能完成一次请求，返回结果中没有额度不足提示，原来的任务没有被重复执行。

**还没解决？**

- credit_balance_exhausted 查余额。organization_spend_limit_exceeded、project_spend_limit_exceeded 和 api_key_spend_limit_exceeded 分别查组织、项目和密钥的支出上限。
- organization_usage_limit_exceeded 需要组织管理员核对获批用量。

<a id="issue-api-service"></a>

## API 返回 5xx 或请求超时

> 500 / 502 / 503 / 504 · Server error

这次请求没能及时拿到结果，可能是服务临时繁忙，也可能是中途的连接先断了。

**注意**　会扣费、写文件或发消息的操作，没查清结果前别重发。

<details><summary>复制完整提示词 · 修复超时重试，防止重复执行</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「API 返回 5xx 或请求超时」。
问题线索　500 / 502 / 503 / 504 · Server error

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 核对原请求最后的时间、脱敏状态码、请求编号和服务状态。分清客户端超时、网关超时和后端 5xx。先确认目标文件、任务或操作是否已有结果。

2. 检查连接、读取、整体超时和各层重试设置。只调整证据指向的超时层和重复重试。对 x-should-retry: false 停止重试。仅在可安全重复时遵循 Retry-After 或有上限的退避。

3. 写入、付款、发布或发送超时且结果未知时，保留原操作标识，先只读核对，不能重新发起。只有服务明确支持时才使用它的幂等机制，不臆造保证。

在原场景复测
本地模拟 503 后成功、持续超时、明确不可重试和服务端已完成但客户端没收到回执。验证一项业务操作只生效一次，不向真实服务提交。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

1. **先核对有没有做完**　打开工具的任务记录，到目标页面看结果。若已经生成文件或出现成功记录，保留结果，不要再提交。
2. **查是不是服务故障**　点本站顶部「服务状态」。若只有大任务超时，先把内容拆小，一次处理一件。
3. **只重试能安全重复的任务**　确认前一次没有完成后，按提示时间等待，再试一次。若详细信息写着 x-should-retry: false，就停止重试。

**怎么算修好了**　工具能收到完整回复，目标页面或文件夹里也只有一份对应的结果。

**还没解决？**

- 若持续报错，点失败记录的「详细信息」，记下时间、时区、状态码和请求编号（x-request-id），交给工具维护者。504 超时后，后台仍可能在运行。

<a id="issue-api-model"></a>

## API 找不到模型或返回 403

> 404 · model_not_found / 403 · Permission denied

工具找不到你填的模型，或当前项目没有使用它的权限，先看报错是 404 还是 403。

**注意**　别借别人的 API 密钥测试。

<details><summary>复制完整提示词 · 核对模型名、接口地址和权限</summary>

优先发给本机 Codex。发不出消息时，把同一段发给 WorkBuddy。 复制整段到出问题的电脑上运行，按提示亲自完成登录。

~~~text
请在这台电脑上帮我处理「API 找不到模型或返回 403 · 404 找不到模型」。
问题线索　404 · model_not_found / 403 · Permission denied

请先检查，按实际情况直接处理。遇到需要我操作的地方，告诉我点哪里、完成后怎么继续。
仅处理我授权的范围。改设置前备份原值，不输出密钥或私人日志。安装、退出账号、对外发送、重启或中断任务前先问我。登录、验证和付款由我自己完成。

1. 根据脱敏错误区分模型不存在、文件不存在和无权访问。检查当前工具的服务商、实际拼接的接口路径、模型 ID 和所选项目，不输出认证头或完整私人地址。

2. 404 时查有没有重复拼接 /v1、接口类型不符、展示名称被当成模型 ID 或文件编号用错。对照该项目已知可用的型号与功能，只修已证实的拼写和路径问题。需要换型号先告诉我差异，别静默切换。

3. 403 时核对项目、角色和所需权限。明确是地区或组织限制时停止请求，给我一条请管理员核查的短消息。不要更换身份、借用密钥或规避限制。

在原场景复测
本地模拟正确路径、404 和 403，检查提示能指向正确原因。真实访问需要由获授权的账号在原项目验证，未恢复的权限单独说明。

最后简要列出已做的事、验证结果、还没确认的部分和撤销方法。
~~~

</details>

### 404 找不到模型

1. **核对模型名称**　打开工具的「设置 → 模型」，用服务商实际列出的完整型号。网页菜单里的显示名未必能直接填进工具。
2. **检查服务地址**　点工具的服务商设置，核对填写的接口地址。请维护者看实际请求里有没有把 /v1 重复拼了两次，这会让请求走错地址。
3. **换成项目能用的模型**　在同一项目的模型列表里选一个支持当前功能的型号。找不到原型号，请管理员确认是否已经开放。

**怎么算修好了**　原工具能选中该项目可用的模型，发一条短消息不再出现 model_not_found。

**还没解决？**

- 若 404 后面写的是文件名或文件编号，先查这个文件是否还在当前项目中。换模型不能恢复已丢失的文件。

### 403 无权访问

1. **看具体拒绝原因**　展开报错详情。明确提示所在地区不受支持时，先停止请求，向服务商核实可用地区。
2. **核对账号和项目**　在浏览器打开 platform.openai.com，选择工具实际使用的组织和项目。打开项目设置，请管理员核对成员角色和该密钥的使用权限。
3. **只申请缺少的权限**　告诉管理员需要哪个模型和哪项功能。确认权限已生效，再回原工具测试一次。

**怎么算修好了**　原项目能访问获准使用的功能，不再返回 403。

**还没解决？**

- 团队其他人能用时，核对的是这次请求使用的项目和密钥权限。别只看自己网页登录后默认显示的项目。

<a id="issue-local-reconnect"></a>

## 一直显示「正在重新连接到这台电脑」

> Reconnecting to this computer…

还没发出消息，发送键就是灰色的。先确认任务选的是这台电脑，再对照普通聊天和新建的本地任务。

内容核对 · 2026-12-31

**注意**　先保留草稿和已有任务。不要反复提交，也不要清空本地应用数据。

### 正在连接这台电脑

1. **对照普通聊天**　复制未发送的文字。在同一账号和工作区打开普通聊天，发一句「只回复 OK」。如果这里也失败，先查看服务状态。
2. **新建本机任务**　回到出问题的模式，新建空白任务，确认运行位置是这台电脑。选一个有权使用的本地文件夹，输入「只回复 OK」，看发送键能否使用。
3. **对照已有任务**　打开同一模式下已完成的本机任务，查看是否也在等连接。输入一行测试文字，观察发送键后清除文字，不必发送。没有旧任务可以跳过。
4. **只在本机卡住**　等现有任务结束，保存工作并完全退出应用，从开始菜单重新打开。检查原安装渠道的更新。若组织允许，可换一条可信网络做同样的对照。

**怎么算修好了**　在原模式和同一台电脑上，能够新建本机任务并收到回复。若旧任务仍打不开，单独记录旧任务的问题。

**还没解决？**

- 只有网页能用时，先确认任务是否依赖本地文件。网页能回答问题，不能证明本机文件已经可以访问。
- 若已成功发送，之后才出现 Reconnecting 1/5 到 5/5，请打开「首次发消息时反复重连」。

### 提示需要 Work 模型，先查什么？

先记录报错发生在普通聊天、Work 还是 Codex，以及任务是在这台电脑还是云端运行。这行提示本身无法证明模型降级。

[查看对应指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-to-this-computer/#work-model) · [English guide](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/#work-model)

~~~
conversation_execution_target requires a Work model
~~~

1. **保留原任务**　记下报错和时间。查看任务列表和文件改动，避免重复发送原操作。
2. **对照普通聊天**　在同一账号和工作区新开普通聊天，发送「只回复 OK」。记录它能否正常回复。
3. **核对运行位置**　如果只在 Work 出错，记下本机或云端。若同时看到必需的 MCP 服务启动失败，单独记录脱敏后的服务错误。

**怎么算修好了**　原先报错的模式和运行位置也能回复测试消息。

**还没解决？**

- 仍失败时，向支持提供应用版本、时区、出错模式和两次对照结果，去掉账号和私人路径。

### 提示 installation is not registered，先查哪台电脑？

先保存草稿，找到存放项目文件的那台电脑。这句提示不足以判断安装损坏，先保留应用数据。

[查看对应指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-to-this-computer/#installation) · [English guide](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/#installation)

~~~
conversation_execution_target installation is not registered
~~~

1. **核对设备**　在项目电脑上打开桌面应用，确认电脑在线，登录的是原账号和工作区。
2. **比较新旧任务**　保留原会话。用同一运行位置新建空白任务，只发「只回复 OK」，记录是只有旧任务失败，还是两边都失败。
3. **单独检查文件访问**　需要本机文件时，选一个已获授权的测试目录，只读核对一个已知文件名。云端能回复不代表能访问该目录。

**怎么算修好了**　原先出错的任务能够继续，需要本机文件时也能看到预期文件。

**还没解决？**

- 公开排障说明未给出这句提示的唯一原因。向支持提供脱敏原文、时间、系统和应用版本，以及旧任务和新任务的结果。

### Work 里选了学习模式却发不出去？

如果选了「学习」才出现这条提示，请在普通聊天或临时聊天里使用学习模式。OpenAI 列出的可用范围不包含 Work。

[查看对应指南](https://ember-echo-hub.github.io/emberai-help-and-pricing/zh/codex/reconnecting-to-this-computer/#study-mode) · [English guide](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/#study-mode)

~~~
conversation_execution_target requires Codex harness routing
~~~

1. **确认触发条件**　记下提示出现前是否开启了「学习」。没开启时，先记录实际使用的模式，不要把这条报错直接归因给学习功能。
2. **换到聊天入口**　需要学习模式时，在普通聊天或临时聊天选择「学习」，用一道无需文件的例题试发。
3. **保留项目任务**　原 Work 任务继续保留。新聊天不会自动获得任务的本机文件，不要为了复测上传项目资料。

**怎么算修好了**　聊天入口能在学习模式下发出例题并收到引导式回复。

**还没解决？**

- 普通聊天也报错时，记录应用版本、时间和两个入口的结果，向支持提供脱敏提示。
