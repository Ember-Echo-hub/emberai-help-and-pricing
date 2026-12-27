# EmberAI 万事屋 · 授权范围与复用示例

© 2026 EmberAI 万事屋

## 开源代码 · Mozilla Public License 2.0

下列源码文件标有 `SPDX-License-Identifier: MPL-2.0`，适用 [Mozilla Public License 2.0 全文](./LICENSE)。可以使用、修改、分发这些代码，也可以用于商业项目。分发时请保留许可与版权声明。修改后分发受许可文件，须按 MPL-2.0 向接收者提供相应源代码。分发编译或打包版本时，须告知接收者如何取得其中受许可部分的源码。具体条件见许可证第 3 节。

| 模块 | 源文件 |
| --- | --- |
| 双语检索与分支推荐 | [tools/guide-search.cjs](./tools/guide-search.cjs) |
| 税费换算、报价比较与排名 | [tools/prices.cjs](./tools/prices.cjs) |
| 报价校验与手工导入 | [tools/sources.cjs](./tools/sources.cjs) · [tools/refresh.cjs](./tools/refresh.cjs) |
| 站点地址与静态文件输出 | [tools/site-url.cjs](./tools/site-url.cjs) · [tools/site-output.cjs](./tools/site-output.cjs) |
| 独立示例与集成测试 | [tools/core.test.cjs](./tools/core.test.cjs) · [tools/guides.test.cjs](./tools/guides.test.cjs) · [tools/prices.test.cjs](./tools/prices.test.cjs) |

在 Node.js 22 或更高版本中运行 `npm run test:core`。也可把 `guide-search.cjs`、`prices.cjs`、`sources.cjs` 和 `core.test.cjs` 放入同一空目录，运行 `node --test core.test.cjs`。两个示例使用虚构的任务和金额，不依赖本站数据、模板或网络。完整站点的集成测试另需仓库中的网站文件。

首页和离线版的 `PRICE ENGINE` 与 `GUIDE SEARCH` 注释区段分别内嵌完整的比价和检索源码。指南生成的 `assets/site.js` 在 `GUIDE SEARCH` 区段内包含同一份检索源码。两端的 `BEGIN` 和 `END` 标明范围。页面页脚的保留权利声明不限制这些模块的 MPL 权利。

## 网站内容、品牌与第三方资源

- 个人可免费使用网站，下载离线版并复制排障步骤自用。欢迎分享链接、反馈问题，并按 GitHub 平台条款在站内 Fork。
- 除上述许可、第三方许可及法律另有规定外，权利人保留其他权利。原创排障步骤、提示词及话术、专题文章、插画、界面和站点模板不随模块开源。这包括 `guides.json`、`GUIDES.md`、`site/`、`assets/` 及网站成品中相应的原创内容。未经授权，不得将这些受保护的内容整站镜像、换域名或替换推广链接后重新发布，也不得将其用于商业推广。可用开源模块搭配自己的内容和设计独立建站。
- 本许可不授予以 EmberAI 万事屋的名称、标志或宣传素材冒充本站或暗示官方合作的权利。品牌与第三方推广素材的权利归各自权利人。保留法定使用及履行许可声明所需的权利。
- 价格、汇率、日期等事实可独立核对和使用。对 `PRICES.md`、`site/listings.json` 和网页报价表中的原创说明、选择与编排，仅在法律保护范围内保留权利。
- 底图来自 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)，属公有领域。旗帜来自 [flag-icons](https://github.com/lipis/flag-icons)，原有 MIT 声明随网页保留。其他第三方作品及依赖适用各自许可。

## English summary

The nine source files listed above are available under the [MPL 2.0](./LICENSE), including for commercial use. Retain notices and make the covered source, including distributed changes, available to recipients under the MPL. The marked `PRICE ENGINE` and `GUIDE SEARCH` blocks contain the full source of the embedded modules. Run `npm run test:core` with Node.js 22 or later for two offline examples with synthetic data.

You can build a separate site with the modules and your own materials. The original guides, articles, templates, illustrations, visual design and branding remain outside the MPL grant. Personal offline use and sharing links are welcome. Republishing the site with its protected content requires permission unless otherwise allowed by law or applicable terms. Third-party rights and licenses remain in effect. No exclusive rights are claimed over price facts.
