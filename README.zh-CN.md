# Stats of the Storm

> 简体中文 | [English](README.md) | [中文文档索引](docs/zh-CN/README.md) | [HTML 文档站](docs/html/index.html)

Stats of the Storm 是一款面向《风暴英雄》（Heroes of the Storm）的灵活战绩统计工具，可以追踪个人战绩、联赛中的战队战绩，以及整个联赛的总体统计。

它使用本地数据库生成详细的[对局概要](#matchDetails)报告、[选手表现](#playerDetails)报告，以及针对你的数据库的整体[英雄统计](#collection)。你也可以用它生成[战队表现](#teamDetails)报告，并把对局整理成[集合](docs/zh-CN/collections.md)，用来区分联赛中的不同级别。

应用还内置了 [HotsAPI](http://hotsapi.net/)/[HotsLogs](https://www.hotslogs.com/) 上传器。

功能列表和更多安装说明可参见[项目页面](https://ebshimizu.github.io/stats-of-the-storm/)。

## 安装

Stats of the Storm 提供 Windows 和 macOS（实验性）版本。你可以从 [Releases 页面](https://github.com/ebshimizu/stats-of-the-storm/releases)下载最新的安装包。

Windows 用户：下载 `stats-of-the-storm-setup-x.x.x.exe` 文件。

Mac 用户：下载 `stats-of-the-storm-x.x.x.dmg` 或 `stats-of-the-storm-x.x.x-mac.zip` 文件。

### 初始设置

首先要做的是在设置（Settings）菜单中配置好解析器，你可以通过应用左上角的菜单进入该页面。应用本身未签名，因此你需要让操作系统允许安装它。

安装完成后，你可以开始解析自己的对局，也可以浏览他人创建的数据库。我们为 2018 年 HGC 第一阶段和 [NGS](https://nexusgamingseries.com) 第四赛季制作了示例数据库，相关说明见[这里](docs/zh-CN/external-db.md)。

目前 macOS 版本仍应视为_实验性_版本。我是在虚拟机上测试该应用的，因此在真实硬件上的表现可能有所不同。遇到任何问题都请告诉我。

想参与开发？发现了缺陷？请查看[项目仓库](https://github.com/ebshimizu/stats-of-the-storm/)。

## 开发

你需要安装 node.js，并（可选）安装 yarn。如果你不想使用 yarn，可以直接改用标准的 `npm` 命令。

* 克隆仓库并初始化子模块
  * 先运行 `git submodule init`，再运行 `git submodule update` 完成子模块初始化。拉取本项目的更新时，别忘了同步更新这些子模块。
* 在仓库根目录（包含 `package.json` 的目录）运行 `yarn install`
* 运行 `yarn protocol` 初始化解析器。
* 在根目录运行 `yarn app`

## 功能特性

* [对局数据库](#matchDB)
* [对局详情](#matchDetails)
* [选手详情](#playerDetails)
* [战队详情](#teamDetails)
* [集合统计](#collection)
* [上传器](#uploader)
* [导出 JSON 与 PDF 数据](#exporter)

## 使用指南

* [解析录像](docs/zh-CN/parser.md)
* [创建战队](docs/zh-CN/teams.md)
* [使用筛选器](docs/zh-CN/filters.md)
* [使用集合](docs/zh-CN/collections.md)
* [使用别名](docs/zh-CN/alias.md)
* [加载外部数据库](docs/zh-CN/external-db.md)
* [彻底卸载](docs/zh-CN/uninstall.md)

## 参考资料

* [录像文件格式参考](docs/zh-CN/hots-replay-data.md)
* [统计项定义](docs/zh-CN/stat-defs.md)
* [业务需求说明](docs/business-requirements.md)
* [功能架构说明](docs/function-architecture.md)
* [HTML 文档站](docs/html/index.html)（统一风格的静态站点）

## 常见问题

**为什么没有 [x] 功能？**

它要么已经在[待办列表](https://github.com/ebshimizu/stats-of-the-storm/projects/2)中，要么是我还没有想到。如果你需要 [x] 功能，请告诉我，或者试着提交一个拉取请求。

**为什么不直接上传到 HotsLogs？**

说实话，交给 HotsAPI 来做更省事，因为它本身就提供了这个选项。

**程序崩溃了，能帮帮我吗？**

请在 [issues 页面](https://github.com/ebshimizu/stats-of-the-storm/issues)提交缺陷报告，我会尽力处理。请尽可能提供详细的信息，并到开发控制台（`Ctrl+Shift+I`）中查看错误。

**我能怎么帮忙？**

请按仓库 readme 中的说明搭建开发环境，然后查看开放的 [issues](https://github.com/ebshimizu/stats-of-the-storm/issues)，尝试修复或实现其中一个！准备好之后提交拉取请求，我们就会把这个功能合并进去。

**《风暴英雄》更新了，但解析器不能用了？**

本应用的解析器依赖暴雪的 [heroprotocol](https://github.com/Blizzard/heroprotocol) 库。该库更新后，我会尽快为应用推送更新。如果新增了英雄，更新可能需要更长时间，因为我还要确认 heroes-talents 仓库也已同步更新。

**为什么选手详情页面里看不到全部选手？**

个人数据库中会有大量只出现过一两次的选手。为了让应用保持响应速度，数据库中少于 5 场对局的选手会被自动排除在选手详情页面之外。你可以在设置页面的 Player Menu Threshold 选项中调整这一阈值。

## 功能详解

### <a name="matchDB"></a>对局数据库

![对局数据库](https://ebshimizu.github.io/stats-of-the-storm/images/matches.png)

可以按游戏模式、地图、补丁、赛季、英雄出场、选手出场或战队来搜索对局。

### <a name="matchDetails"></a>对局详情

![对局概要](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-01.PNG)

标准的对局结束统计、禁用、奖项详情和天赋。

![完整选人](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-10.png)

完整的对局选人过程，而不只是禁用。适用于《风暴英雄》2.0 或更新版本（v2.25.0）的录像。

![统计图表](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-02.png)

团队总伤害/治疗、团战伤害/治疗以及控制（CC）时间的交互式图表。

![团队统计](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-03.png)

10 级与 20 级时的团队综合统计、雇佣兵以及建筑统计。

![详细统计](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-04.png)

详细统计表格（包含关键治疗、逃脱等在录像中隐藏的统计项）。

#### 经验值图表

![团队经验](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-07.png)

团队总经验值。

![小兵经验](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-05.png)

团队小兵经验获取量与地图上理论可获得的最大小兵经验值之间的对比。

![经验贡献图表](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-06.png)

经验贡献图表。

#### 完整对局时间线

![对局时间线](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-08.png)

列出重要对局事件的发生时间，包括团队击杀、等级、等级优势、被摧毁的建筑、目标点、雇佣兵占领，以及每个雇佣兵单位的存活时长。

#### 嘲讽与聊天

![嘲讽与聊天](https://ebshimizu.github.io/stats-of-the-storm/images/match-details-09.png)

团队聊天记录（如果是自定义游戏则为全体聊天），以及对局中使用过的每一次喷漆、跳舞、嘲讽、语音台词，当然还有 bstep，并附带统计在嘲讽期间发生的击杀或死亡次数。

### <a name="playerDetails"></a>选手详情

Stats of the Storm 会为数据库中的每位选手生成报告。

![选手详情](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-01.png)

每位选手的英雄概要、地图概要和汇总数据。

![选手英雄详情](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-02.png)

每位选手的英雄详情和天赋选择。

![选手英雄池](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-09.png)

每位选手的英雄池详情。

![选手英雄流派](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-07.png)

整体以及每位选手的天赋流派。

![选手对比](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-08.png)

与整个数据库或指定集合中大量统计项的平均值进行对比。

![英雄协同](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-03.png)

与特定英雄同队时以及对抗该英雄时的胜率。

![皮肤与嘲讽](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-04.png)

使用各款皮肤时的胜率，以及最重要的：嘲讽动作次数、嘲讽附近的击杀数和嘲讽附近的死亡数。此外还会显示奖项统计。

![选手英雄详情](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-05.png)

选手所用全部英雄的详细平均统计表，包含仅能从录像中获取的隐藏统计项。可查看平均值、最小值、最大值、中位数和总计。

![选手战绩走势](https://ebshimizu.github.io/stats-of-the-storm/images/player-details-06.png)

胜率、KDA 和获奖率随时间变化的图表。可选的时间间隔包括月、周、补丁和赛季。

### <a name="teamDetails"></a>战队详情

要使用战队功能，首先需要定义战队成员，详见[战队创建说明](docs/zh-CN/teams.md)。

战队英雄概要和战队地图概要提供的信息与选手详情相同。

![战队统计](https://ebshimizu.github.io/stats-of-the-storm/images/team-details-01.png)

战队统计还包括禁用情况、对特定英雄的胜率、到达 10 级和 20 级的平均时间、平均雇佣兵统计、建筑统计总计以及团队整体平均伤害统计。

![战队选人优先级](https://ebshimizu.github.io/stats-of-the-storm/images/teams-03.png)

战队选人优先级，包括选择与禁用。

![战队与平均值对比](https://ebshimizu.github.io/stats-of-the-storm/images/team-details-03.png)

在整个数据库或指定集合范围内对战队平均统计进行比较。

![阵容统计](https://ebshimizu.github.io/stats-of-the-storm/images/team-details-02.png)

平均阵容统计摘要，并附有跳转到选手个人资料的链接以查看更多详情。

### <a name="collection"></a>集合统计

针对整个数据库（或当前集合）的聚合数据。

![整体英雄统计](https://ebshimizu.github.io/stats-of-the-storm/images/collection-01.png)

英雄统计，包括胜率、禁用率和出场热度。可按定位筛选，也可在英雄详情标签页中查看（所有选手的）详细平均统计。

![整体英雄选择与禁用统计](https://ebshimizu.github.io/stats-of-the-storm/images/hero-stats-01.png)

整个集合的英雄选择率和禁用率统计。

![整体英雄阵容统计](https://ebshimizu.github.io/stats-of-the-storm/images/hero-stats-02.png)

阵容组合统计。

![整体英雄池统计](https://ebshimizu.github.io/stats-of-the-storm/images/hero-stats-03.png)

整体英雄池统计。可以了解有多少英雄从未被选择或禁用、从未被使用或从未被禁用。

![整体战队统计](https://ebshimizu.github.io/stats-of-the-storm/images/collection-02.png)

按平均统计为战队排名，提供四个类别供浏览。

![整体英雄趋势](https://ebshimizu.github.io/stats-of-the-storm/images/trends-01.png)

查看每个英雄在两个指定时间间隔内的胜率、选择率和禁用率。

![整体选手统计](https://ebshimizu.github.io/stats-of-the-storm/images/collection-03.png)

**重要提示：如果你使用的是大型数据库（超过 500 名选手），请在运行查询前先设置筛选条件，否则需要等待很长时间应用才能响应。**

显示整体个人选手统计，可按英雄筛选。

![整体地图统计](https://ebshimizu.github.io/stats-of-the-storm/images/maps-01.png)

整体地图与对局统计，包括蓝方/红方优势、先选方胜率统计，以及首个目标点胜率统计（在数据可得时）。

### <a name="uploader"></a>内置 HotsAPI 上传器

![内置上传器](https://ebshimizu.github.io/stats-of-the-storm/images/uploader.png)

导入对局时，可以把对局自动上传到 HotsAPI（如果你愿意，也可以上传到 HotsLogs）。目前 Stats of the Storm 不会主动监控你的录像文件夹，所以暂时还需要你记得手动上传。

### <a name="exporter"></a>导出数据

应用支持以 JSON 和 PDF 格式导出数据。

使用 JSON 可以导出对局数据和选手数据。

使用 PDF 可以为应用的大部分模块创建可打印的报告。请注意，PDF 打印会截取当前区块的快照，这意味着在使用打印功能前，你需要确保表格已按期望的顺序排序。打印过程中应用会临时改变布局和配色，完成后恢复正常。如果没有恢复正常，请告诉我。

## 反馈

有缺陷？想提功能建议？请在 GitHub 上提交 issue，或发送邮件至 falindrith@gmail.com。

如果你愿意慷慨解囊，也可以在 Ko-fi 上打赏（虽然我个人更爱喝茶）。

[![ko-fi](https://www.ko-fi.com/img/donate_sm.png)](https://ko-fi.com/E1E2KHZ3)

## 第三方库

* [hots-parser](https://github.com/ebshimizu/hots-parser)（严格来说不算第三方，因为也是我写的，但值得一提）
* [heroprotocol.js](https://github.com/nydus/heroprotocol)
* [heroes-talents](https://github.com/heroespatchnotes/heroes-talents)
* [LinvoDB](https://github.com/Ivshti/linvodb3)
* [Semantic UI](https://semantic-ui.com/)
* [datepicker](https://github.com/fengyuanchen/datepicker)
* [jquery.floatThead](https://github.com/mkoryak/floatThead)
* [jquery.tablesort](https://github.com/kylefox/jquery-tablesort)
* [jquery](https://jquery.com/)
* [electron](https://electronjs.org/)
* [datatables.net](https://datatables.net/)
