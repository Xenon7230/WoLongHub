# 青龙 · D 版核查记录

2026-12-13　[预览](http://127.0.0.1:4175/#D/qinglong) · [朱雀样板规范](../page-standard.md)

本机编辑样板，未实机复测。下列攻略未注明适用补丁，页面仅作阅读参考，未更改数据包、正式规则或发布状态。来源留在本文件。

## 玩法和故事

- 名称、木行、第二节与 valley 的关联来自 data/beasts.json 的 qinglong 记录，沿用其中 identity 与 unlock 的来源组。[官方游戏系统](https://teamninja-studio.com/wolong/sch/system/)（简中，本篇）神兽与结义。[完全版动作](https://www.gamecity.com.tw/manual/wolong/sc/3000.html)、[量表](https://www.gamecity.com.tw/manual/wolong/sc/4000.html)、[牙旗](https://www.gamecity.com.tw/manual/wolong/sc/5000.html)（简中）与朱雀共用的操作依据。
- [Game8 青龍](https://game8.jp/wolong/516138)（日文，2025-11-21 更新）性能与效果、解放条件。即时回复后留场，士气等级达到 10 时扩大范围、追加强化、使待救援同伴复归，不补写强化种类或时长。共鸣附雷、增加攻击所得气势、减伤。两者均不被相克抵消。四项加护按该页顺序为木术气势消耗 −3% 至 −6%、体力 +18、回复 +2.4%、仙气获得量 +9.6%。不推断区间成长公式。
- 游民星空图文攻略（简中，2023-03-02，同一来源）[相遇](https://www.gamersky.com/handbook/202302/1571115_7.shtml)、[暗渡鬼哭谷](https://www.gamersky.com/handbook/202302/1571115_9.shtml)末段，关张同行、张宝败后取得青龙。[横刀望白马](https://www.gamersky.com/handbook/202302/1571115_68.shtml)刘备战末段，袁绍注入魔气、战后恢复并追加加护。
- 本篇成就 goal-brothers 和 goal-liu 分别记录关张、刘备结义。[PowerPyx](https://www.powerpyx.com/wo-long-fallen-dynasty-trophy-guide-roadmap/)（英文，本篇）故事奖杯说明可对读。两次指主角的结义节点。
- [《三国志》卷三十六·关羽传](https://zh.wikisource.org/zh-hans/三國志/卷36)（古汉语，简体转写）以「恩若兄弟」写三人关系。史书没有记载玩家参与的结义。
- [官方更新](https://teamninja-studio.com/wolong/sch/update/)（简中，多版本）本轮未定位到青龙专属调整，数据记录也没有 balance，省略该节。

## 原型与取景

- [《淮南子·天文训》](https://zh.wikisource.org/wiki/淮南子/天文訓)「何谓五星」段，东方、木、春、苍龙。[《史记·天官书》](https://zh.wikisource.org/zh-hant/史記/卷027)「東宮蒼龍」段提及房、心。均为古汉语，正文短引转简。
- [北京日报采访北京天文馆，首都之窗](https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202302/t20230220_2920035.html)（简中，2023-02-20）四象、七宿次序、龙角先升。仅作顺序示意，不表示恒星位置或游戏美术的设计依据。
- 仅本机数字画集（无语言、补丁未标），文件均指 01_数字画集/art_编号.png。129 为完整立绘，130 为设定，034 竹林只作衬景。05_神兽/01_06_icon_shinjyu_03.png 为游戏纹章。逐图来源与 SHA-256 按本机清单及 serve.mjs 白名单核验。离线导出不带私有图。
- 关羽 121，腰侧垂带旁。张飞 042，胸前编绳上方。刘备 118 作人物卡，120 正面设定图取腰间流苏上方局部。只描述画面可见细节，结义由关卡及成就确认。像素框坐标见 preview.js。
- [中国科学报天文短讯](https://www.sinap.cas.cn/xwzx/cmsm/201608/P020160815473421424000.pdf#page=1)（简中，2016-08）心宿二古称大火。[紫金山天文台](https://pmo.cas.cn/xwdt2019/kpdt2019/201909/t20190915_5385879.html)（简中，科普活动报道）「七月流火」中的大火星西沉。
