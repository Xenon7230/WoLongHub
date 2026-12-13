# WolongHub · 卧龙图鉴

《卧龙：苍天陨落》本篇与三部扩展的非官方中文资料库。当前收录 13 类 148 个中英实体。首页可检索全站，按图鉴、工具、收集与研究进入不同页面。首个专题收录 13 只神兽，详情展示玩法、版本与故事，出处留在研究档案。详见[神兽专题](research/beasts.md)与[早期 Alpha 01 记录](research/alpha01.md)。

## 本机使用

Node.js 22.9 以上。在项目根目录执行以下命令。

```powershell
npm.cmd ci --offline --no-audit --no-fund
npm.cmd run build
npm.cmd test
npm.cmd start
```

访问 [127.0.0.1:4173](http://127.0.0.1:4173/)，Ctrl+C 停止。端口冲突可提前在 PowerShell 中设 `$env:PORT=4180`。静态托管只需 dist 目录，需通过 HTTP 访问并为 .mjs 设置 JavaScript 类型。工程无运行时第三方依赖，外部网页只在点开引用时访问。

- 打开[神兽图鉴](http://127.0.0.1:4173/#view=beasts)，试试按木行筛选青龙与辟邪，切换数据表后查看召唤与加护。点开[青龙档案](http://127.0.0.1:4173/#view=beasts&id=qinglong)可查看神兽能力，展开获取战场或阅读[四象专题](http://127.0.0.1:4173/#view=study)。站内配图为早期 AI 神话示意插画。
- 图鉴中搜索 Ice Weapon，选择冰仗术。展开证据，对照漫天冰雨咒，或进入配点。当前水德 8、木德 1，再选摄活术，合计需 6 点。复制方案得到带所选术、五德和目标行的链接。只在同一站点可用，本机地址无法供远程朋友打开。
- 成就清单选择 DLC2，勾选焚舟燃舰，点击“仅未勾选”查漏。状态按站点地址保存在 localStorage，清理站点数据会丢失。它不会读取存档。
- 静态数据核对命令为 `npm.cmd run data:check`。可选的 `npm.cmd run test:browser` 需要本机 Edge 和 Node 能解析的 playwright 包（本轮 1.62.1，通过 NODE_PATH 使用机器预置版本）。测试启用隔离的临时浏览器，覆盖 research/acceptance 下同名截图。

## 神兽详情预览

在项目根目录运行 `node research/beast-redesign/preview/serve.mjs`，即可打开 [朱雀](http://127.0.0.1:4174/#D/zhuque) 或 [青龙](http://127.0.0.1:4174/#D/qinglong) 的本机评审版。仓库不包含游戏原画集、提取素材或使用原画的评审截图。缺少本机素材时，预览使用已标注的 AI 示意图，并隐藏依赖本机原图的人物放大功能。详见[页面规范](research/beast-redesign/page-standard.md)。

## 维护入口

[规范](AGENTS.md) · [章程](research/charter.md) · [领域](research/domain.md) · [产品实访](research/products.md) · [社区调研](research/community.md) · [来源清单](research/sources.md) · [数据与规则](research/schema.md) · [覆盖和下一步](research/alpha01.md)
