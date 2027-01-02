# EmberAI | Codex reconnect troubleshooting, quality checks and ChatGPT pricing

<!-- SITE LAUNCH -->

[中文说明](./README.md) · **[Open EmberAI ↗](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#help)** · [Price map](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#global) · [Prompt builder](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents) · [Codex Skills](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/skills/) · [Guides](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/)

**[Codex Reconnecting 1/5 to 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/)** · [Reconnecting to this computer](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/) · **[Codex quality check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/)**

**[IP reputation check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/ip-check/)** · Check your exit region, network type and proxy flags for free on ProdClub (affiliate link). Return to EmberAI for help reading the results.

> Reconnecting... waiting for network<br>
> Connection failed: error sending request

[Troubleshoot the Codex send error](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#waiting-for-network). Check task history and changed files before resending. In [six local tests](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#send-test), the server read the full request and then disconnected. All six still showed a send error.

[Server is busy, reconnecting 1/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#server-busy) What does 5/5 tell you? Compare three outcomes in a local test. [How to check an incomplete reply](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#missing-reply)

[Resend after 5/5?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#receipt-test) In one local test condition, 30 POSTs carried the same receipt from a single tool call.

[Does Codex switch models after Reconnecting 5/5?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#retry-test) Two CLI builds, 24 local runs and 108 requests.

[Back to the wrong task after 5/5?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#resume-last) Compare `codex exec resume --last` with the original session ID after testing in a new chat.

[Does Codex lose context after a retry?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#retry-context) All 36 follow-up requests across six interrupted local sessions still carried the first user marker. [Why a child AGENTS.md can be missing](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#instruction-size) compares two files with the same character count.

[Browser works but Codex keeps reconnecting?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#proxy-route) Compare a stopped provider with a stale proxy setting. Check for old entries without printing their values.

[Where did the connection fail?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#browser-works) Compare sign-in, send errors and interrupted replies in [18 public Codex reports](./CODEX-NETWORK-CASES.md). [Compare new and existing chats by turn](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#compare). [Retry or context compaction?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#compaction)

[Does a retry reload AGENTS.md?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#rule-reload) After a mid-turn edit, 0/60 local retries carried the new marker. [Read the experiment log](./CODEX-RECONNECTING.md)

See the [Windows proxy comparison](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/#windows-flags), [worked follow-up scores](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#scoring) and [AGENTS.md loading test](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/#instructions).

Search **47 issues and 87 troubleshooting paths** for ChatGPT, Codex and the API. Compare subscription prices worldwide or put together project instructions for Codex.

[Build a Codex prompt](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents) from **10 roles, 17 task templates and 96 instructions**. Copy it into a chat or download it for your project. [Create and edit AGENTS.md →](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-generator/)

<!-- /SITE LAUNCH -->

## Codex reconnect loops and quality drops

- **Stuck on Reconnecting 5/5?** Check whether Send is disabled, the first turn eventually succeeds or a reply stops mid-stream. Read the last error before changing settings. Check existing changes before retrying an interrupted write.
- **Skipping steps or ignoring instructions?** Paste the test reply into the quality check to see which of six requirements failed. Repeat in the same chat with two changed inputs, then compare fresh chats. Scores can be saved locally without storing your reply. This exercise cannot identify a backend model.

**[Download the single-file version](./index.html?raw=true)** · [Troubleshooting handbook](./GUIDES.md) · [Price tables](./PRICES.md)

<!-- DIAGNOSTIC VIEW -->

<details><summary>Preview the reconnect guide and quality check</summary>

[![Choose a reconnect symptom](./assets/help-en.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/)

[![Test two turns locally](./assets/quality-en.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/)

</details>

<!-- /DIAGNOSTIC VIEW -->

## Codex prompt builder

<!-- PROMPT VIEW -->

[![Select a role and preview your Codex instructions](./assets/prompts-en.png)](https://ember-echo-hub.github.io/emberai-help-and-pricing/?lang=en#agents)

<!-- /PROMPT VIEW -->

1. **Choose a starting point.** Select **By role** for a ready-to-use prompt. Turn on **Select multiple** to combine roles, or choose **Build my own** → **By task** to start from a task template.
2. **Make it yours.** Select **Customize this prompt** to adjust a recommendation. Remove items under **Picked** and add specific instructions under **Write my own**. Switching languages translates the built-in prompts and leaves your own text intact.
3. **Use it once.** Select **Copy prompt**, paste it into Codex and add your request. On a phone, tap **Preview** to read the full prompt.
4. **Reuse it in a project.** Select **Download AGENTS.md** and put the file in the top folder of your project. If the file already exists, back it up and merge the instructions you need. Open a new Codex chat in that project.

To make a small change, open `AGENTS.md` in a text editor and save it as UTF-8. To rebuild it, choose **More options** → **Import a file**. Review your changes before replacing the original. **Use & edit** explains how to keep shared preferences separate from project instructions.

## Troubleshooting and price comparison

- **Help center** — Paste the exact error or search for terms such as `Reconnecting 5/5` or `at capacity`. Select the closest situation and follow the steps. Switching languages keeps your place. For billing and account issues, you can copy a support message and fill in the details before sending it yourself.
- **Global pricing** — Compare five plans in USD or CNY. Pick a country on the world map, switch to a continent, or filter the table and export it as CSV. An ≈ marks an estimated pre-tax amount. Check the currency, billing period and taxes at checkout. App Store listings are shown separately.
- **Offline use** — Open the downloaded HTML file in a browser to use all three tools. Search and prompt editing run locally. The price table displays the date of its snapshot.

## Selected guides

<!-- ONLINE ENTRY -->

[Codex Reconnecting 1/5 to 5/5](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-5-5/) · [Codex quality check](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/quality-check/) · [Reconnecting to this computer](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/reconnecting-to-this-computer/) · [Selected model is at capacity](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/selected-model-at-capacity/) · [Codex prompt builder and AGENTS.md](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-generator/) · [AGENTS.md rules missing or ignored](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/codex/agents-md-not-working/)

[ChatGPT Plus prices by country](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/prices/chatgpt-plus-by-country/) · [Web, iPhone or Android?](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/plans/web-vs-app/) · [Payment not approved or card declined](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/payment-not-approved/) · [Charged but still on Free](https://ember-echo-hub.github.io/emberai-help-and-pricing/en/billing/charged-still-free/)

<!-- /ONLINE ENTRY -->

## Run and maintain the site

Open `index.html` directly for the single-file version. Tests and static builds use Node.js 22 or later and need no dependency installation.

| Command | Result |
| --- | --- |
| `npm run sync` | Rebuilds the embedded prompts and synchronizes both READMEs, the handbook and price tables from local data. |
| `npm test` | Checks search, pricing, prompts, offline use and bilingual site links. |
| `npm run preview` | Builds a local preview at `.preview/index.html`. |
| `npm run build:seo` | Builds the static website in `_site/`. |

Edit the [prompt library](./site/agents-library.json), [roles and task templates](./site/agents-profiles.json) and [bilingual labels](./site/agents-labels.json) together. The [troubleshooting data](./guides.json) and [guide catalog](./site/topics.cjs) supply the help pages. Run the sync command and tests after edits.

GitHub Actions validates changes to the default branch and publishes the static build to GitHub Pages. Deployment leaves the price data unchanged. For another host, use `npm run sync -- --site https://example.org/` and set `SITE_URL` when building.

## Feedback and reuse

When opening an issue, include the steps to reproduce the problem and remove personal details, order numbers, credentials and private paths.

The source files listed in [NOTICE.md](./NOTICE.md) are available under [MPL 2.0](./LICENSE). Run `npm run test:core` for standalone search and pricing examples. The original guides, prompts, illustrations, interface and branding are covered separately. The map uses [Natural Earth](https://www.naturalearthdata.com/) and [flag-icons](https://github.com/lipis/flag-icons).

EmberAI is an independent guide unaffiliated with OpenAI. The site owner promotes ProdClub. Marked third-party links may earn a commission.
