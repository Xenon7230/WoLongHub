# WolongHub · 卧龙图鉴

《卧龙：苍天陨落》本篇与三部扩展的非官方中文资料库。Alpha 01 收录 13 类 139 个中英实体。首页可按名词、效果、分类和范围检索，右侧查看关联、比较和依据。配点与成就清单使用同一份目录。数据有明确缺口，详见[验收报告](research/alpha01.md)。

## 本机使用

Node.js 22.9 以上。在项目根目录执行以下命令。

```powershell
npm.cmd ci --offline --no-audit --no-fund
npm.cmd run build
npm.cmd test
npm.cmd start
```

访问 [127.0.0.1:4173](http://127.0.0.1:4173/)，Ctrl+C 停止。端口冲突可提前在 PowerShell 中设 `$env:PORT=4180`。静态托管只需 dist 目录，需通过 HTTP 访问并为 .mjs 设置 JavaScript 类型。工程无运行时第三方依赖，外部网页只在点开引用时访问。

- 图鉴中搜索 Ice Weapon，选择冰仗术。展开证据，对照漫天冰雨咒，或进入配点。当前水德 8、木德 1，再选摄活术，合计需 6 点。复制方案得到带所选术、五德和目标行的链接。只在同一站点可用，本机地址无法供远程朋友打开。
- 成就清单选择 DLC2，勾选焚舟燃舰，点击“仅未勾选”查漏。状态按站点地址保存在 localStorage，清理站点数据会丢失。它不会读取存档。
- 静态数据核对命令为 `npm.cmd run data:check`。可选的 `npm.cmd run test:browser` 需要本机 Edge 和 Node 能解析的 playwright 包（本轮 1.62.1，通过 NODE_PATH 使用机器预置版本）。测试启用隔离的临时浏览器，覆盖 research/acceptance 下同名截图。

## 维护入口

[规范](AGENTS.md) · [章程](research/charter.md) · [领域](research/domain.md) · [产品实访](research/products.md) · [社区调研](research/community.md) · [来源清单](research/sources.md) · [数据与规则](research/schema.md) · [覆盖和下一步](research/alpha01.md)
