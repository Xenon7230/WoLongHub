# 竞品实访与图像规范

[返回方案](README.md) · [神兽逐条审计](audit.md) · 2026-12-12

调研读取了公开页面的正文、目录、链接和图片标注。下列日期按页面或出版信息记录，未知补丁不补写。没有复刻外站画面、转存截图或逐站测试手机交互。竞品只支持对应的设计观察，不能证明卧龙的具体游戏数据。

## 一、哪些结构值得借鉴

| 实访入口、语言和定位 | 观察 | 采用的细节与舍弃的做法 |
|---|---|---|
| [Game8 神獣一覧](https://game8.jp/wolong/510769) → [朱雀](https://game8.jp/wolong/516142) · 日文 · 2025-11-21 · 性能と効果、解放条件と加護追加 | 从总表可到单体。详情列属性、加护、招来、共鸣。获得与追加加护落在两个进度点 | 分开记录两种进度。画廊只显示大致章节，不把多条加护塞入每张卡 |
| [攻略データ](https://dswiipspwikips3.jp/game-walkthroughs/wo-long-fallen-dynasty/beast.html) · 日文 · 2023-05-17 · 概要、朱雀 | 先说通用规则，再逐兽列图和能力。士气强化紧随召唤 | 条件跟随对应效果。通用规则只留短句和详细入口 |
| [神ゲー攻略 乗黄](https://kamigame.jp/wo-long/page/299503193371481170.html) · 日文 · 2025-03-06 · 性能と解放条件、神獣招来モーション | 属性和效果有概览，另设召唤动作段 | 骑乘等特例占明显位置。未验证该段视频可播放，不把标题当作已有演示 |
| [完全版手册](https://www.gamecity.ne.jp/manual/wolong/en/3000.html) · 英文 · Divine Beast Summons & Resonation | 从同一量表出发解释两个主动选项及量表消耗 | 两项并读，再说明加护。应龙等特殊触发另列 |
| [PowerPyx](https://www.powerpyx.com/wo-long-fallen-dynasty-all-divine-beasts/) · 英文 · 2023-03-02 · Zhuque、Xiezhi、Yinglong | 相同栏目下可辨认同属性不同召唤方式和应龙的例外 | 图卡提炼有用差异。详细分项留在单体与对比，未知版本数值不做强弱排名 |
| [黑神话悟空影神图](https://wiki.biligame.com/wukong/影神图) → [金池长老](https://wiki.biligame.com/wukong/金池长老) · 简中 · 目录、信息栏、参考 | 按类别和章节查阅，区分影神图与实机图，文末可追溯参考 | 同一形象下区分原画和实机。玩家可绕过长篇故事直达获取 |
| [Bulbapedia 凤王](https://bulbapedia.bulbagarden.net/wiki/Ho-Oh_%28Pok%C3%A9mon%29) · 英文 · Concept and development、Origin、Name origin | 设计沿革、原型与词源分层 | 古籍描述与开发者意图分开。只有原典时不编写设计史 |
| [宝可梦中文图鉴 喷火龙](https://dex.pokemon.cn/play/pokedex/0006) · 简中 · 属性、特性、样子 | 身份、固定属性、特性说明、形态各有位置 | 属性和一句差异与主图并读。不同图像来源不能直接当成不同形态 |
| [英雄联盟 Anivia](https://www.leagueoflegends.com/en-us/champions/anivia/) · 英文 · Abilities、Available Skins | 技能图标与具体技能名称逐个配对，其他视觉内容单独成组 | 图标要有明确指代。无可靠技能图标时保留中文名，不用系统分类符号顶替 |
| [Kiranico 火龙](https://mhworld.kiranico.com/en/monsters/BnetX/rathalos) · 英文 · MHW Iceborne · Carves、Rewards | 同一类数据按等级条件分组 | 仅在条件确实改变结果时分层，避免将固定信息重复铺表 |

[卧龙 Fextralife 朱雀](https://wolong.wiki.fextralife.com/Zhuque)和 [Fandom 乘黄](https://wo-long-fallen-dynasty.fandom.com/wiki/Chenghuang)本轮未能读取，未据其版面下结论。没有把同一站点总表与详情计成两份独立证据。

### 设计样例的核对边界

- Game8 的「獲得」和「加護追加」分别列出「王朝の澱み」与「水都に潜む暗流」。这里记录日文线索，不直接填入简中追加条件或推断触发时点。
- Game8 朱雀共鸣栏与攻略データ 朱雀分节分别写「朱雀共鳴」和「朱鳥共鳴」。先用通用的「神兽共鸣」，待明确版本的游戏文字核对。
- [Team NINJA 简中更新页](https://teamninja-studio.com/wolong/sch/update/) Ver. 1.200 的白泽、朱雀、应龙各有调整。版本模块提供完整记录，能力旁只引相应变化。不能据此承诺已覆盖后续所有版本。

## 二、图像从哪里来

现有[素材台账](../beasts.md)按神兽列外链。13 张游戏主题 WebP 共约 6.40 MiB，均为 1536 × 1024 的 AI 示意图。26 次媒体引用对应 16 个不同网址。本篇 10 个演示入口来自同一视频的不同起点，DLC 三只未登记演示。当前没有已确认可自托管的游戏原画、单体头像或技能图标。

| 优先调查的用途 | 具体来源与可用边界 |
|---|---|
| 原画与设定图 | [GAMECITY 画集目录](https://shop.gamecity.ne.jp/sp/goods/305425313600003001.htm)（日文，2023-07-13）第二章点名麒麟、青龙、朱雀，第五章涉及符号和道具图标。[KADOKAWA 介绍](https://group.kadokawa.co.jp/information/promotional_topics/article-8046.html)可查样张。不能确认有可独立使用的朱雀原画文件或完整神兽图标套件 |
| 游戏形象 | [官方系统页](https://teamninja-studio.com/wolong/sch/system/)（简中，神兽 → 朱雀，开发中版本）及[游民星空图鉴](https://www.gamersky.com/handbook/202302/1570682_5.shtml)（简中，2023-03-03，第五页）。DLC 可追踪 PlayStation 日文的[飞廉](https://blog.ja.playstation.com/2023/06/29/20230629-wolong/)与[乘黄](https://blog.ja.playstation.com/2023/12/12/20231212-wolong/)各自「新たな神獣」段。当前仅外链 |
| 游戏界面与演示 | [官方手册 Battle Screen](https://www.gamecity.ne.jp/manual/wolong/en/4000.html)（英文，完全版，Divine Beast Gauge）适合核对量表语义。[Hopezera Gaming](https://www.youtube.com/watch?v=zZNdIU6T4PA&t=224s)（英文，2023-03-03）简介列朱雀 03:44。未逐帧确认剪辑、士气和补丁，不能当作技能实测 |
| 历史实物 | [大都会艺术博物馆 18.56.31](https://www.metmuseum.org/art/collection/search/49529)（英文，西汉瓦当，页面标 Public Domain）和[同组 18.56.30](https://www.metmuseum.org/art/collection/search/49528)合述南方朱鸟、西方白虎。选图时还要逐件核对图像与编号。[东汉四神镜](https://www.metmuseum.org/art/collection/search/44313)可作专题候选。文物只作图证 |
| 古籍图像 | [乘黄图文件页](https://commons.wikimedia.org/wiki/File:海外西經-乘黃.svg)（中英，2011 年上传）标公版，系 SVG 转制。刻本、卷页及转制信息仍需核对 |

[光荣特库摩投稿指引](https://www.gamecity.ne.jp/info/videopolicy.html)（日文，対象となる動画・画像、対象となる動画配信サイト、その他）区分个人游玩、投稿场景和二次利用。现有记录不足以确认独立 Wiki 对第三方攻略图、画集、提取图标或视频截图的自托管与加工权限。先保留原页链接。本次未下载、热链、购买、上传或重绘素材。

## 三、把每种图片放在正确的位置

| 位置 | 优先资源及规格建议 | 资源缺失时 |
|---|---|---|
| 详情主图 | 有明确展示依据的官方原画，其次为可用实机形象。原比例完整预览，桌面约半幅。不同类别图逐张标注 | 保留现有插画，图注固定「AI 神话示意插画」。加载失败仍显示名称和文字档案 |
| 列表图卡 | 建议 3∶2，记录每只神兽的视觉中心。裁切前检查头冠、翼、长尾与多形态 | 目前沿用现有示意图并标识。无图则回到文字条目 |
| 速查与对比 | 40–48 像素辨认头像，优先使用有依据的游戏神兽图标 | 用中文名，避免把大图硬裁成徽章或拿五行代替个体 |
| 能力与属性 | 游戏原生图标 24–32 像素，保留颜色与比例，旁边有清晰中文名。演示紧贴对应能力 | 只用文字。五行颜色辅以文字。缺图不引入新图腾 |
| 文化图证 | 古籍插图、馆藏实物随段落出现，附时代、出处、馆藏号和图注 | 保留原典与释义，不借用游戏立绘作为古代图像证据 |
| 网站操作 | 链接、搜索、放大、对比使用统一的站内线框符号及可访问名称 | 图标不显示仍可阅读和操作 |

当前 [icons.svg](../../dist/icons.svg) 的 22 个符号以分类、五行和操作为主。[页面](../../dist/beasts.mjs)用五行或神兽分类标指示召唤，用 virtue 指示共鸣，用 system 指示加护。[样式](../../dist/atlas.css)给对比候选图 55 × 48 的裁切框。原型应先撤下未核实的能力图标，再用有具体语义的资源逐项替换。

每项候选登记实体 ID、图像类别、出处原页、发布者或作者、语言、版本或年代、定位、核对日、允许用途及依据、裁切限制、图注、替代文字和回退内容。来源已找到、形象已核对、可站内展示三项分别记录。私人截图不传给外部服务。
