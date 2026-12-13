# 数据、判定与技术决策

## 输入和存档

- data/sources.json 以短键登记一手说明和社区资料。title、language、edition、url、locator、publisher、checked 依次为标题、语言、发布版本或已知日期范围、原链接、页内定位、发布主体、检查日。相同 publisher 的多个译本合并看待。定位配合行内版本和中英文名使用，缺少精确版本的攻略明示“补丁未标”。
- combat、world、goals 为 UTF-8 竖线分隔文件。首行列名。每行一个实体，id 仅限小写英文起始的字母数字连字符，zh/en 为术语，scope 为本篇、DLC1–3 或进阶的索引分组，version 为证据版本，summary 为自写短释义，links 由逗号分开的“关系:目标ID”组成，sources 为空格分隔的来源键，note 为分歧和限制。禁用字段内换行、竖线和 HTML。反向引用按目标动态计算。部分收集目标沿用公告分组，不能据此推断购买资格。成就与相关人物分别计数。
- spells 按中文目录、日语术名及效果、英语术名及效果三方定位。jp 与 pp 分开记录门槛，分别对应 Game8 与 PowerPyx，extra 补充资料键。role 是编辑按效果归纳的用途，非官方分类。检索中文名用 cn，门槛用 jp、pp，官方中英名补证见额外来源。两份相符的原始页面必须来自不同发布方，人工排除转载。若两数不一致，编译拒绝发布，原始分歧留在 research 复查。另有争议则填写 note，使 cost 为 null。严禁以空值代替 0。
- scripts/compile.mjs 规范化空白与 NFC，核对列数、主键、双语来源、HTTPS、关系、属性和五行方向，将结果写到 dist/catalog.json。顶层 schema=1，game=wolong-1，sources、entities 供本地只读查询。输入包、产物与变动一起入 Git。改包后依次运行 npm run data:build、npm test、npm run data:check。核对差异后提交。规则无法证明原文真实性，仍需逐项打开证据。
- official 表示官方明载。community-verified 表示不同发布主体的独立资料复核，不能推断双方独立实测。community-pending 不参与求解。官方文本有出入时在 note 公开列出，不判断分歧字段。游戏内观察、控制实验 experiment、假设 hypothesis 和未审社区线索只在 research 保存，先增加平台、版本、步骤、样本、反例、审阅字段与 UI 再考虑上线。

## 神兽档案

- `data/beast-sources.json` 与原来源表合并，重复键拒绝构建。先登记来源再写 `data/beasts.json`。一条神兽档案对应唯一 id，已有官方摘要照原样保留。附加档案按字段组列证据，原摘要的 official 限于摘要。新增本篇摘要取自两份独立攻略的共同记载。
- refs.identity 核对名称与五行，refs.summon 核对召唤、士气变化和共鸣，refs.favor 核对加护摘选，refs.unlock 核对获取线索。每组至少两个不同发布方和网址。人工检查同源转载，独立性不能仅凭域名断定。待查项用 null 和 note，差异不参与判断。balance 只收录有明确版本的官方调整，中英双语互校属于同一来源。
- field 指向已有同范围战场，按引用生成反向关系。intro 用于档案导语和检索，book 指向古籍原文或类书的引文，story 是对读。可选 moreLore 按段记录标题、正文和古籍来源。balance.date 对应公告日期，采用 YYYY-MM-DD。tags 和 tip 是便于选择的归纳，均不参与数值计算。神兽对比暂缓。原有链接保留神兽 ID 和列表筛选条件，忽略 compare 与 pick。
- media 是外部参考网页列表。source 引用具有 mediaType 的已登记来源，视频的 start 为作者给出的章节起点秒数。媒体和原始链接作为研究资料保留，神兽页暂不展示来源区、外链及演示。演示或画集不得作为玩法依据。图鉴类媒体来源可供 identity 核对形象和名称，不参与战斗效果判断。插画保留在 dist，素材来历及替换方式见[专题记录](beasts.md)。

## 一代规则

dist/wolong1.mjs 仅接受显式值。整套方案最多八术的上限来自 growth 的 Learn Wizardry Spells，五行反查来自 combat 的 Five Phases Affinities。当前五德顺序为木火土金水。方案最多八种不同术，当前面板须为五个正安全整数。各德需求为同德已选门槛的最大值，无选择则无需求。分别累计 max(需求 − 当前, 0)。反查入边得到克制行，逐个将同一行合格术加入当前方案，取新旧合计差的最小值并保留并列。槽位满时仅考虑已选，已选不重复收费。未同时优化多个敌方属性。零额外投入只说明不增加方案预算，不保证已学会或一定能相克。

## 决策记录

1. 原生模块、CSS 和本地 SVG 允许单目录托管。数据一次加载，搜索和反链在内存计算。上千条后应实测查询耗时，再考虑预建词典、引用索引与分包。
2. Hash 保存筛选、详情或构筑，静态服务器无需回退路由。只将清单存在本机；站点地址或端口变化会产生另一份状态。先解决清单导出、迁移与冲突再考虑同步。
3. Node 内置测试与可选 Playwright 分开。浏览器脚本需要本机测试环境。接入另一代时按 game 分包并选择新规则，URL 和本地进度也须分开。数据授权和字段稳定性尚不足以承诺外部 API 或 MCP。
