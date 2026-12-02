# Stats of the Storm 功能架构说明

> 简体中文 | [中文文档索引](zh-CN/README.md)
>
> 版本基线：`3.0.1`（见 [package.json](../package.json)）
>
> 本文基于仓库源码与现有文档整理，描述应用的运行架构、数据模型、核心业务流程与各功能模块的职责边界。业务侧目标与需求见[业务需求说明](business-requirements.md)。

## 1. 项目概览

Stats of the Storm 是一个基于 Electron 的《风暴英雄》(Heroes of the Storm) 战绩统计桌面应用。它以本地数据库为核心，完成以下闭环：

1. 扫描并解析 `.stormreplay` 回放文件；
2. 将比赛与玩家数据写入本地持久化数据库；
3. 基于数据库生成比赛、玩家、战队、英雄、地图、趋势等多维度统计报表；
4. 支持集合（Collection）划分、玩家别名合并、外部数据库对比、JSON/CSV/PDF 导出，以及 HotsAPI/HotsLogs 上传。

应用形态：Windows / macOS（macOS 为实验性支持）的单窗口桌面应用，通过 `electron-builder` 打包分发。界面支持中英文切换，默认中文。

### 1.1 业务分层

按数据流向可把系统划分为五层，各层职责与实现一一对应：

| 层次 | 职责 | 对应实现 |
| --- | --- | --- |
| 采集层 | 发现录像、调用解析器产出比赛与参战记录 | 设置页扫描队列、隐藏解析窗口、`hots-parser` |
| 存储层 | 持久化、去重、集合/别名/标签等组织方式 | `js/database.js`、LinvoDB |
| 分析层 | 按选手/英雄/战队/地图/趋势聚合与派生指标 | `js/database/summarize-*.js` |
| 表现层 | 页面、表格、图表、筛选交互 | `js/*.js` + `templates/` |
| 交付层 | 导出 JSON/CSV/PDF、打印、上传、外部库与对比基线 | `exporters/`、`printToPDF`、`request`、外部缓存库 |

### 1.2 角色与功能映射

| 角色 | 主要场景 | 承载模块 |
| --- | --- | --- |
| 个人玩家 | 单局复盘、英雄池、长期进度 | 对局详情、选手详情、趋势 |
| 车队 / 战队 | 阵容胜率、双人配合、对手针对 | 战队详情、双人组合、选秀优先级 |
| 赛事组织者 | 分级统计、赛季汇总、数据库分发 | 集合、导入集、数据库导出/在线下载 |
| 数据分析者 | 隐藏指标、时间线、与外部基线对比 | 详细统计表、时间线、外部缓存库 |

## 2. 技术栈

| 层次 | 选型 |
| --- | --- |
| 桌面运行时 | Electron 4（`main.js` 主进程 + 渲染进程，启用 `nodeIntegration`） |
| UI 框架 | Semantic UI 2.4 + jQuery 3 |
| 模板 | Handlebars（页面模板通过 HTML Imports 引入） |
| 表格 / 图表 | DataTables、floatThead、tablesort；Chart.js、vis.js |
| 本地存储 | LinvoDB3 + medeadown（持久化文档数据库） |
| 回放解析 | `hots-parser`（内置子模块，底层依赖 Blizzard `heroprotocol`） |
| 静态游戏数据 | `heroes-talents`（英雄、天赋、图片）+ 自维护的 awards / 天赋重命名 / 属性映射 |
| 应用配置 | `electron-settings`（存于系统用户配置目录） |
| 界面本地化 | 自研运行时 i18n（`js/i18n.js` + `js/i18n/zh/*` 词条分片，基于 DOM 遍历与 MutationObserver） |
| 构建 / 维护脚本 | `scripts/build-hero-talents-bundle.js`（英雄数据合并）、`hots-parser/install-protocols.js`（解析协议注入） |
| 其他 | `request`/`form-data`（上传）、`extract-zip`、`jszip`、`node-watch`、`electron-updater` |

## 3. 运行架构

应用采用典型的 Electron 三窗口/双进程模型：

| 角色 | 文件 | 职责 |
| --- | --- | --- |
| 主进程 | [main.js](../main.js) | 创建主窗口（无边框、恢复窗口状态）、监听 `electron-updater` 更新事件并推送到渲染进程、退出清理 |
| 主渲染进程 | [index.html](../index.html) + [js/index.js](../js/index.js) | 全部 UI、页面路由、数据库实例、统计计算、导入调度、导出与打印 |
| 隐藏后台窗口 | [background.html](../background.html) | 400×400 隐藏窗口，接收 IPC `parseReplay`，调用 `Parser.processReplay` 解析回放，再通过 `replayParsed` 广播回所有窗口 |

```mermaid
flowchart LR
  A[主进程 main.js] -->|创建窗口/更新事件| B[主渲染进程 index.html]
  A --> C[隐藏窗口 background.html]
  B -->|IPC parseReplay| C
  C -->|IPC replayParsed| B
  B --> D[(LinvoDB 本地库)]
  B --> E[hots-parser / heroprotocol]
  B --> F[HotsAPI / HotsLogs]
  C --> E
```

设计要点：

- **解析与 UI 解耦**：回放解析放在隐藏窗口，避免阻塞主渲染线程；解析结果通过 IPC 广播，由主渲染进程负责落库。
- **重前端计算**：除解析外，统计汇总全部在渲染进程内完成，直接读取已过滤的比赛/玩家文档进行聚合。
- **单窗口 + 分区路由**：所有页面在启动时一次性注入（`loadSections`），通过 `changeSection` 做显示/隐藏与淡入淡出切换，并用 `prevSections` 维护返回栈。
- **主进程极薄**：业务逻辑几乎全部位于渲染进程，主进程只负责窗口与自动更新。

## 4. 目录结构与模块职责

```
main.js                     Electron 主进程
index.html                  主窗口壳、全局菜单、打印容器
background.html             隐藏解析窗口
js/
  index.js                  应用入口、全局 UI、分区路由、公共工具、打印/导出
  i18n.js                   界面本地化运行时（词典加载、DOM 翻译、语言切换）
  i18n/zh/                  中文词条分片（通用词、术语、各页面、英雄名批次）
  database.js               数据库门面（查询、集合、别名、导入导出、外部缓存）
  database/                 汇总计算（hero/player/team/match/map/talent/trend）与迁移
  game-data/                静态游戏元数据（奖项、天赋重命名、详细统计字段、地图统计字段）
  util/                     格式化、Handlebars 封装、表格列定义、数学、CSV
  exporters/                英雄/选禁 CSV 导出
  matches.js                比赛列表页
  match-detail.js           比赛详情页
  player.js                 玩家详情页
  player-ranking.js         玩家排行页
  team-ranking.js           战队排行页
  teams.js                  战队详情页
  hero-collection.js        英雄集合统计页
  hero-trends.js            趋势页
  maps.js                   地图统计页
  settings.js               设置页（解析、集合、缓存、导入集、数据库维护）
  filter-popup-widget.js    通用筛选组件
  heroes-talents.js         heroes-talents 数据加载器
templates/                  各页面 Handlebars 模板（同时通过 <script src> 引入对应页面 JS）
hots-parser/                回放解析子模块（parser.js、constants.js、attr.js、install-protocols.js）
scripts/                    维护与构建脚本（英雄数据 bundle、文档站构建）
assets/                     Semantic UI、CSS、图片、heroes-talents 数据
assets/heroprotocol-patches/ 安装时注入到 heroprotocol 的协议补丁
docs/                       用户文档、业务需求与架构说明（中文版在 docs/zh-CN/）
```

### 4.1 各页面模块职责

| 页面（导航项） | 模块 | 核心内容 |
| --- | --- | --- |
| Matches | [js/matches.js](../js/matches.js) | 比赛检索与分页、模式/地图/补丁/赛季/英雄/玩家/战队筛选、批量选择、标签、集合归属、删除、导出 |
| Match Details | [js/match-detail.js](../js/match-detail.js) | Summary / Talents / Detailed Stats / XP Breakdown / Timeline / Chat & Taunt Log 六个标签页，草稿重建与编辑、队伍统计、图表、打印 |
| Player Details | [js/player.js](../js/player.js) | 英雄与地图汇总、英雄池、天赋与流派、双人组合（With/Against）、奖项追踪、进度趋势、与集合均值对比、别名管理 |
| Team Details | [js/teams.js](../js/teams.js) | 战队总览、阵容名单、双人组合、与平均/指定集合对比、选禁优先级、比赛历史、战队管理 |
| Collection Stats → Heroes | [js/hero-collection.js](../js/hero-collection.js) | 总体胜率/选禁率、Picks & Bans、英雄池、阵容组合、单英雄详情（天赋与流派）、JSON/CSV/PDF 导出 |
| Collection Stats → Players | [js/player-ranking.js](../js/player-ranking.js) | 以玩家为粒度的综合数据排行（可按地图/英雄筛选） |
| Collection Stats → Teams | [js/team-ranking.js](../js/team-ranking.js) | 按综合统计对战队排名，支持两种排名模式与筛选 |
| Collection Stats → Battlegrounds | [js/maps.js](../js/maps.js) | 地图与比赛统计：蓝/红方胜率、首 pick 胜率、首个目标胜率、时长分布 |
| Collection Stats → Trends | [js/hero-trends.js](../js/hero-trends.js) | 两个时间区间内英雄胜率、pick、ban、阵容趋势对比 |
| Settings | [js/settings.js](../js/settings.js) | 回放扫描/解析队列、上传开关、数据库位置与维护、集合、缓存集合、导入集、在线库下载、外部库导入 |
| About | [templates/about-page.html](../templates/about-page.html) | 发布说明与统计项定义 |

### 4.2 公共组件

| 组件 | 文件 | 说明 |
| --- | --- | --- |
| 筛选弹窗 | [js/filter-popup-widget.js](../js/filter-popup-widget.js) | 生成 NeDB 查询对象对：`map`（比赛查询）与 `hero`（玩家数据查询）；支持模式、地图、补丁、日期、赛季、英雄类型、英雄、战队、玩家、标签、英雄是否在队 |
| 表格列定义 | [js/util/table-defs.js](../js/util/table-defs.js) | 统一 DataTables 列定义、渲染器、英雄/奖项表头、玩家与战队统计格式 |
| 格式化 | [js/util/formatters.js](../js/util/formatters.js) | 秒/百分比/KDA/差值/HTML 转义 |
| 模板助手 | [js/util/handlebars.js](../js/util/handlebars.js) | 从 HTML Import 中提取 Handlebars 模板 |
| 高级分析 | [js/util/advanced-analysis.js](../js/util/advanced-analysis.js) | 特定地图的进阶判定（如天空殿第二阶段胜负） |
| 界面本地化 | [js/i18n.js](../js/i18n.js) | 词典翻译：按模块加载中文词条，翻译 DOM 文本与指定属性，跳过 script/style/code 节点 |

### 4.3 界面本地化机制

- **源语言与默认语言**：英文为源语言，中文为默认界面语言；可选语言 `zh-CN` / `en`，选择结果持久化在 `electron-settings` 的 `language` 键。
- **词条组织**：`js/i18n/zh/` 按模块拆分（通用词、术语、筛选、各页面、消息、关于页、英雄名批次），`js/i18n.js` 在启动时加载全部词条并建立归一化词典。
- **翻译方式**：`t()` / `tContext()` 供图表配置、动态提示等非 DOM 场景使用；页面文本走 DOM 遍历翻译，并跳过 `script`/`style`/`code` 等节点，避免破坏数据。
- **动态内容**：通过 `MutationObserver` 监听新增节点与属性变更，实现表格、下拉、提示等运行时渲染内容的增量翻译。
- **对照保留**：关于页的统计口径名称在中文后附英文原名，便于与录像字段对照。
- **回退策略**：词条缺失时保留英文原文，因此新增界面文案需同步补充词条。

## 4.4 数据与构建产物

- `assets/heroes-talents/` 为英雄数据子模块，启动时优先读取由脚本生成的 `bundle.json`（一次 IO），当文件数与 bundle 记录的 `fileCount` 不一致时自动回退为逐文件读取。
- `assets/heroprotocol-patches/` 存放随版本发布的协议补丁，`postinstall` 由 `hots-parser/install-protocols.js` 复制到 `node_modules/heroprotocol/lib/`，使应用在游戏更新后仍能解析新录像。
- `scripts/build-hero-talents-bundle.js` 负责重建 bundle，英雄数据更新后需手动执行。

## 5. 启动与初始化流程

入口位于 [js/index.js](../js/index.js)：

1. `$(document).ready(initApp)` → `showLoader()`；
2. `convertNeDB(dbPath)`：兼容旧 NeDB 数据库的转换（[js/database/convertNeDB.js](../js/database/convertNeDB.js)）；
3. 绑定自定义窗口按钮（最大化/最小化/退出）、显示版本号；
4. `createBGWindow()` 创建隐藏解析窗口；
5. `loadDatabase()`：确保 `dbPath` 存在，处理"在线数据库下载完成"的续传状态，实例化 `HeroesDatabase` 并 `DB.load()`；
6. `migrateDatabase(DB, resumeInitApp)`：按数据库版本逐级迁移（[js/database/migrate.js](../js/database/migrate.js)）；
7. `resumeInitApp()`：
   - `initGlobalUIHandlers()`：侧边栏、返回按钮、集合切换、外链、玩家/英雄/战队跳转；
   - `DB.getVersions()` 获取补丁版本列表，`DB.getTags()` 获取标签；
   - `loadSections(tags)`：注入并初始化所有页面模板，注册 `sections` 路由表；
   - `globalDBUpdate()`：刷新补丁下拉、统计菜单；
   - 默认显示 `matches` 分区，移除加载遮罩。
8. 启动时同步加载 `heroes-talents` 数据（[js/heroes-talents.js](../js/heroes-talents.js)）：优先读取 `bundle.json`，过期时回退逐文件读取；应用启动依赖该数据可用。
9. `js/i18n.js` 随 `index.html` 一同加载，在 `zh-CN` 下启动 DOM 翻译与 `MutationObserver`。

## 6. 数据层设计

### 6.1 存储引擎

使用 LinvoDB3，默认存储引擎为 medeadown。数据库由四个持久化集合文件组成，位于 `settings.dbPath`（默认 Electron `userData` 目录）：

| 文件 | 集合 | 内容 |
| --- | --- | --- |
| `matches.ldb` | `_db.matches` | 每场比赛一条文档 |
| `hero.ldb` | `_db.heroData` | 每场比赛每名玩家一条参战记录 |
| `players.ldb` | `_db.players` | 玩家档案（以 ToonHandle 为 `_id`） |
| `settings.ldb` | `_db.settings` | 集合、战队、数据库版本、外部缓存元数据等 |

索引：`matches.map`、`heroData.hero`、`players.hero`（见 [js/database.js](../js/database.js#L111-L127)）。

### 6.2 核心数据模型

**比赛文档（matches）**：由 `hots-parser` 的 `match` 对象生成，关键字段包括

- 标识与元信息：`_id`、`date`、`rawDate`（Windows 时间）、`length`、`map`、`mode`/`type`、`version.m_build`、`region`
- 队伍与结果：`winner`（0=蓝方 / 1=红方）、`teams[0/1]`（`heroes`、玩家列表、队伍统计）、`playerIDs`、`winningPlayers`
- 选禁：`bans[0/1][]`（`hero` 属性 ID、`order`）、`picks`（完整选秀顺序，2.25+ 回放可用）、`firstPickWin`
- 过程数据：`levelTimes`、`XPBreakdown`、`takedowns`、`mercs`、`structures`、`objective`、`messages`
- 地图目标：`firstObjectiveWin`、`firstFortWin`、`firstKeepWin`
- 归属与标记：`collection[]`（所属集合）、`tags[]`

**参战记录（heroData）**：以玩家 ToonHandle 关联 `matchID`，包含 `hero`、`win`、`team`、`gameStats`（含 `awards`）、`talents`、`skin`、`votes`、`heroLevel`、`globes`、`bsteps`/`dances`/`sprays`/`taunts`/`voiceLines`、`with`/`against` 等，是玩家/英雄粒度统计的主要输入。

**玩家档案（players）**：`_id`（ToonHandle）、`name`、`tag`、`region`、`realm`、`uuid`、`matches`（累计场次）、`nickname`、`aliasedTo`、`aliases[]`。

**设置集合（settings）**：以 `type: 'collection'` 存放集合，`type: 'team'` 存放战队，`type: 'version'` 存放数据库版本，并保存外部缓存集合元数据。标签不单独建表，而是冗余存储于 `matches.tags` 与 `heroData.tags`，`getTags` 通过扫描比赛文档去重汇总。

### 6.3 Database 门面职责分组

[js/database.js](../js/database.js) 中的 `Database` 类是所有读写入口，按职责可分为：

| 分组 | 代表方法 | 说明 |
| --- | --- | --- |
| 生命周期 | `load`、`close`、`destroy`、`compactDB`、`compactAndReload`、`deleteDB` | 打开/关闭/销毁/压缩四个集合 |
| 集合管理 | `getCollections`、`addCollection`、`deleteCollection`、`renameCollection`、`setCollection`、`getCollection`、`addMatchToCollection`、`removeMatchFromCollection`、`dump` | 集合 CRUD 与当前集合上下文 |
| 解析入库 | `addReplayToDatabase`、`insertReplay`、`checkDuplicate`、`deleteReplay` | 去重、比赛 upsert、玩家档案累计 |
| 标签 | `tagReplay(s)`、`untagReplay(s)`、`getTags` | 批量标签增删 |
| 战队 | `addTeam`、`deleteTeam`、`changeTeamName`、`updateTeamPlayers`、`addPlayerToTeam`、`removePlayerFromTeam`、`getAllTeams`、`getTeam`、`getTeamByPlayers`、`getPlayerTeams`、`getTeamData`、`reduceTeams` | 战队 CRUD 与按战队聚合比赛/参战数据 |
| 查询 | `getMatches`、`getMatchPage`、`countMatches`、`getMatchesByID`、`getHeroData`、`getHeroDataForID`、`getHeroDataForPlayer(WithFilter)`、`getHeroDataForMatches`、`getMatchesFromComplexQuery`、`getPlayers`、`getPlayer` | 集合自动约束 + 别名解析 |
| 别名 | `updatePlayerAliases`、`getAliasedPlayers`、`aliasResolutionUpdater`、`resolveMatchFilterAliases`、`resolveHeroFilterAliases` | 查询期把被合并玩家替换为其主账号 |
| 版本/缓存 | `getVersions`、`getDBVersion`、`setDBVersion`、`getCachedCollectionHeroStats`、`getExternalCacheCollections`、`cacheExternalDatabase`、`deleteExternalCache` | 补丁版本与外部对比库缓存 |
| 导入导出 | `importDB`、`importTeams`、`importCollections`、`importPlayers`、`importMatches`、`dump` | 跨库导入与数据库导出 |

### 6.4 集合（Collection）机制

- 集合是"数据视图"而非独立数据库。比赛文档的 `collection` 数组记录归属，参战记录在入库时同步复制该值。
- `DB.setCollection(id)` 后，`preprocessQuery()` 会为所有比赛/玩家查询自动追加 `collection` 条件（[js/database.js](../js/database.js#L657-L663)），实现全应用范围内的作用域切换。
- 顶栏集合菜单切换后调用 `resetAllSections()`，各页面通过注册的 `reset` 回调重新加载。
- 集合内比赛仍存在于全局库，切回"All Matches"即恢复全量视图。

### 6.5 别名（Alias）机制

- 玩家档案支持 `aliasedTo`（主账号）与 `aliases[]`（被合并账号）。
- 所有玩家搜索、排行、战队名单默认过滤掉被合并账号（`aliasedTo` 非空即隐藏）。
- 查询时 `resolveMatchFilterAliases`、`resolveHeroFilterAliases` 会把查询中的玩家 ID 展开为主账号 + 所有别名，使统计合并；汇总函数（如 `summarizePlayerData`）也会按别名映射归并。
- 被合并账号不会出现在任何页面，主账号在玩家详情页显示别名图标。

### 6.6 数据库版本与迁移

[js/database/migrate.js](../js/database/migrate.js) 通过 `getDBVersion/setDBVersion` 驱动逐级迁移：

- v1→v2：解析器升级，提示重新导入；
- v2→v3、v3→v4、v4→v5：字段结构升级（迁移前会备份为 `db3-backup` / `db4-backup`）；
- 迁移完成后进入 `resumeInitApp`。

同时支持"加载外部数据库"：只要目标目录包含四个 `.ldb` 文件即可直接作为当前库（见 [docs/external-db.md](external-db.md)）；也支持"外部对比库缓存"：将外部库导入为缓存集合并按集合读取英雄统计，用于对比页。

## 7. 回放解析与导入管线

```mermaid
flowchart TD
  S[设置页 Start] --> SCAN[递归扫描 replayPath<br/>按 .stormreplay + 修改时间过滤]
  SCAN --> LIST[填充回放列表<br/>Assign id]
  LIST --> Q[构建解析队列]
  Q --> DUP{checkDuplicate<br/>map+type+10名玩家+±1分钟}
  DUP -->|重复且未强制| SKIP[标记 Duplicate]
  DUP -->|非重复| UP[可选: 上传 HotsAPI]
  UP --> IPC[IPC parseReplay 到隐藏窗口]
  IPC --> PARSE[Parser.processReplay<br/>legacyTalentKeys + overrideVerifiedBuild]
  PARSE --> BC[广播 replayParsed]
  BC --> INS[DB.insertReplay<br/>按 map+date+type upsert]
  INS --> PLAYER[玩家档案 upsert / matches+1]
  PLAYER --> NEXT{队列还有?}
  NEXT -->|是| Q
  NEXT -->|否| DONE[刷新界面]
```

关键实现点：

- **扫描**：`startReplayScan` → `addReplaysToList`，支持递归目录、按文件创建时间起始过滤、按日期排序；使用"导入集"时按每个目录的配置绑定集合（[js/settings.js](../js/settings.js#L366-L441)）。
- **去重**：`DB.checkDuplicate(path)` 读取回放头部，比较 `type`、`map`、全部 `playerIDs` 与 `rawDate`（±1 分钟）；可勾选"Import Duplicates"强制导入（[js/database.js](../js/database.js#L607-L645)）。
- **解析选项**：隐藏窗口固定传入 `{ legacyTalentKeys: true, overrideVerifiedBuild: true }`，以兼容本应用使用的旧天赋键并绕过未验证补丁拦截（[background.html](../background.html)）。
- **状态机**：`ReplayStatus`（OK / Unsupported / Duplicate / Failure / UnsupportedMap / ComputerPlayerFound / Incomplete / TooOld）；UI 展示 Processing / Success / Duplicate / Unsupported Map / Missing Replay Protocol / Internal Exception。
- **入库**：`insertReplay` 以 `map + date + type` 做 upsert，重复时跳过玩家更新；新文档生成后写入 10 条 `heroData` 并关联 `matchID`、`collection`，同时 upsert 玩家档案并 `matches+1`（[js/database.js](../js/database.js#L244-L304)）。
- **上传**：`uploadReplayToHotsAPI` 以 multipart 上传到 `http://hotsapi.net/api/v1/replays`，可附带 `uploadToHotslogs`；支持"仅上传不入库"模式。
- **实时监听**：`startWatcher/stopWatcher` 基于 `node-watch` 监听回放目录新增文件（过滤 `.stormreplay`），`liveAddReplay` 自动加入队列。
- **导入其他数据库**：`importDB` 按类型（比赛/集合/战队）逐项复制并重建关联。
- **在线下载数据库**：`startUpdateFromUrl` → `downloadZipFromUrl` → `extractZipFromUrl` → `copyZipContents`，并用 `completeDownload` 标记支持中断续传（[js/settings.js](../js/settings.js#L1022-L1223)）。

## 8. 统计汇总层

所有汇总函数位于 `js/database/`，输入为已过滤的比赛/参战文档，输出供表格与图表直接消费：

| 文件 | 主要输出 |
| --- | --- |
| [summarize-hero-data.js](../js/database/summarize-hero-data.js) | 按英雄/地图聚合：场次、胜负、平均/最大/最小/中位数/总计统计、天赋、皮肤、奖项、双人组合、嘲讽行为、死亡与击杀分布 |
| [summarize-player-data.js](../js/database/summarize-player-data.js) | 玩家粒度聚合，别名归并，并计算派生指标（DDRatio、DPct、DTPct、HPct、CCPct） |
| [summarize-match-data.js](../js/database/summarize-match-data.js) | 全库英雄 pick/ban/胜率、选秀轮次统计、阵容组合胜率 |
| [summarize-team-data.js](../js/database/summarize-team-data.js) | 战队英雄统计、首 pick、选禁优先级、对位、逐英雄先后手 |
| [summarize-map-data.js](../js/database/summarize-map-data.js) | 地图统计：时长 min/max/median/average、蓝红方胜率、首目标/首 pick/首堡垒/首要塞胜率、阵容场次 |
| [summarize-talent-data.js](../js/database/summarize-talent-data.js) | 天赋层级选择率与胜率、完整 build 组合统计 |
| [summarize-trend-data.js](../js/database/summarize-trend-data.js) | 两个时间区间的英雄胜率/pick/ban/热度增量对比 |

统计字段定义集中在：

- [js/game-data/detail-stat-list.js](../js/game-data/detail-stat-list.js)：详细统计字段清单
- [js/game-data/map-stats.js](../js/game-data/map-stats.js)：按地图追加字段
- [js/game-data/computed-stats-list.js](../js/game-data/computed-stats-list.js)：派生字段
- [js/game-data/detail-stat-string.js](../js/game-data/detail-stat-string.js)：字段显示名/说明
- [js/util/formatters.js](../js/util/formatters.js)：数值格式化规则
- [docs/stat-defs.md](stat-defs.md)：面向用户的统计定义

## 9. 前端功能架构

### 9.1 导航与路由

- 左侧边栏（`#main-menu`）包含：Matches、Player Details、Team Details、Collection Stats（Heroes/Players/Teams/Battlegrounds/Trends）、Settings、About。
- `sections` 路由表在 [js/index.js](../js/index.js#L315-L376) 中注册，每项包含：容器 id、标题、是否显示返回按钮、`onShow`、`reset`。
- `changeSection(to, overrideBack, action)`：隐藏所有分区 → 显示目标分区 → 执行 `onShow`；需要返回栈时压入 `prevSections`。
- 常用于跨页跳转：`.link-to-player`、`.link-to-hero`、`.link-to-team` 绑定统一事件，跳转后自动定位到目标实体。

### 9.2 页面能力明细

| 页面 | 功能点 |
| --- | --- |
| Matches | 卡片式比赛列表；分页；按模式/地图/补丁/赛季/英雄/玩家/战队筛选；以玩家 ID 高亮"我的 ID"；批量选择、加入/移出集合、打标签、删除；导出比赛 JSON；分页大小与排序 |
| Match Details | Summary（终局统计、ban、奖项、天赋）；Talents；Detailed Stats（含隐藏回放统计）；XP Breakdown（总 XP、等级、小兵 soak、XP 贡献）；Timeline（团灭、等级差、建筑、目标、雇佣兵及其存活时长，按地图定制事件）；Chat & Taunt Log（聊天、喷漆/舞蹈/嘲讽/语音/b-step 及期间的击杀/死亡）；草稿重建与"Change Draft"手工修正；战队创建入口；集合与标签操作；PDF/JSON 导出 |
| Player Details | 玩家选择与搜索；英雄/地图汇总；英雄池；天赋选择率与流派；与/对阵英雄及玩家双人数据；皮肤与嘲讽统计；奖项追踪；进度图（月/周/补丁/赛季）；与全库或指定集合均值对比；别名管理；昵称设置；JSON/CSV/PDF 导出；玩家搜索菜单按 "Player Menu Threshold" 限制候选数量 |
| Team Details | 战队选择/新建/编辑/删除；总览（英雄、ban、选秀、地图、队伍统计）；阵容名单；双人组合；与全库/集合均值对比；选秀优先级；比赛历史；从比赛详情快速建队；PDF 导出 |
| Heroes（集合） | 总体胜率/ban/热度；按角色过滤；Picks & Bans（轮次、先后手、首 pick）；英雄池（从未被选/禁）；阵容组合；单英雄详情（天赋/流派/对位）；JSON/CSV/PDF 导出 |
| Players 排行 | 全体玩家综合数据排行，可按地图/英雄筛选，支持切换统计维度 |
| Teams 排行 | 按平均统计对战队排名，提供多种排名模式与筛选 |
| Battlegrounds | 地图维度比赛统计与整体汇总，支持打印 |
| Trends | 选择两个区间，对比英雄胜率/pick/ban/热度与阵容趋势，支持打印 |
| Settings | 回放扫描与解析队列、上传配置、数据库路径、导入集、集合管理、缓存集合管理、压缩/删除/导入/导出/在线下载数据库、玩家菜单阈值、开发者工具入口 |
| About | 发布说明、统计定义 |

### 9.3 通用交互与展示

- **筛选**：每个页面独立的筛选弹窗，点击 Search 才生效；绿色按钮表示已应用。筛选条件被翻译为两组 NeDB 查询（比赛维度 + 参战数据维度），由各页面分别消费。
- **表格**：DataTables + floatThead（表头浮动）+ tablesort；列定义集中在 `table-defs.js`，统一处理空值与格式化。
- **图表**：Chart.js 绘制 XP、队伍伤害/治疗、CC、进度趋势；vis.js 用于时间线/关系类可视化。
- **加载与提示**：Dimmer 加载遮罩（`showLoader`/`removeLoader`）、`showMessage` 统一消息提示、解析进度逐行显示。
- **图标与游戏元数据**：`HeroesTalents` 提供英雄/天赋名称、图标、描述、角色分组、奖项信息与"已移除天赋"兼容。

## 10. 导出与打印

| 能力 | 入口 | 实现 |
| --- | --- | --- |
| JSON 导出 | 比赛/玩家/英雄集合/趋势菜单 | `exportMatch`、`exportPlayer`、`exportHeroCollection*JSON`（[js/index.js](../js/index.js#L773-L803)、[js/hero-collection.js](../js/hero-collection.js#L723-L746)） |
| CSV 导出 | 英雄集合、玩家详情 | [js/exporters/hero-csv.js](../js/exporters/hero-csv.js)、[js/exporters/hero-draft-csv.js](../js/exporters/hero-draft-csv.js) |
| PDF 打印 | 各页面 File → Export PDF | `layout*Print` 将当前表格/图表复制到 `#print-window`，再由 `renderAndPrint` 调用 `webContents.printToPDF`（[js/index.js](../js/index.js#L932-L963)） |
| 上传 | 解析流程中自动触发 | `uploadReplayToHotsAPI`（[js/settings.js](../js/settings.js#L598-L624)） |

打印注意事项：PDF 是当前视图快照，表格排序需先调整；打印时临时切换浅色布局，完成后恢复。

## 11. 配置项

配置由 `electron-settings` 持久化，主要键：

| 键 | 用途 |
| --- | --- |
| `dbPath` | 数据库目录（默认 Electron `userData`） |
| `replayPath` | 回放目录 |
| `lastReplayDate` | 扫描起始日期 |
| `selectedPlayerID` | "我的 ID"，用于高亮 focus player |
| `playerThreshold` | 玩家搜索菜单最多显示的候选数量（默认 5） |
| `uploadToHotsAPI` / `sendCopyToHotsLogs` / `uploadOnly` | 上传行为 |
| `recursiveReplaySearch` | 是否递归扫描回放目录 |
| `usingImportSet` / `importSets` | 导入集开关与按数据库保存的目录-集合映射 |
| `watchDirs` | 已启用实时监听的目录 |
| `updateURL` | 在线数据库下载地址列表 |
| `completeDownload` | 在线库下载续传标记 |

## 12. 构建与发布

- 开发：`yarn install` → `yarn protocol`（初始化 heroprotocol）→ `yarn app`（`electron ./`）。
- 安装阶段：`postinstall` 执行 `hots-parser/install-protocols.js`，把 `assets/heroprotocol-patches/` 中的协议补丁复制到 `heroprotocol`。
- 英雄数据：`node scripts/build-hero-talents-bundle.js` 重建 `assets/heroes-talents/bundle.json`（启动性能优化，过期会自动回退）。
- 文档：`node scripts/build-docs.js` 将 `docs/` 下的 Markdown 构建为统一风格的静态 HTML 文档站（输出到 `docs/html/`）。
- 代码规范：`yarn test` 运行 ESLint + Prettier 检查；`yarn format` 自动格式化 `js/**/*.js` 与 `main.js`。
- 打包：`electron-builder`，`yarn dist` 生成安装包；Windows 使用 NSIS 一键安装，macOS 使用 dmg/zip；发布通道为 GitHub Releases（[package.json](../package.json#L76-L91)）。
- 自动更新：`electron-updater` 在主进程检查更新，并通过 `updateStatus` / `updateNotify` / `updateReady` 通知渲染进程。
- 安装包会打入 `hots-parser` 的 `parser.js`、`constants.js`、`attrs.js`、模板、`js`、`assets`（见 `package.json` 的 `files`）。

## 13. 架构特点与约束

**特点**

1. **本地优先**：无需服务端，所有统计在本地库上实时计算；支持导入他人数据库与外部对比库。
2. **模块化汇总**：解析、存储、汇总、展示四层边界清晰；汇总函数纯函数化，便于复用与对比。
3. **统一的查询约束**：集合与别名在数据库门面层统一处理，页面无需重复实现作用域逻辑。
4. **多维度统计模型**：比赛 / 参战记录双表设计，既能做比赛级分析，也能做玩家、英雄、战队、地图级聚合。
5. **运行时本地化**：以英文为源语言、中文词条分片维护，界面与动态内容统一翻译，无需为每个页面复制模板。

**约束与风险**

1. **性能**：大量页面在渲染进程原地聚合全量数据，大库（数百名玩家以上）需先加筛选，否则响应缓慢；玩家页默认以阈值限制菜单规模。
2. **安全模型**：`nodeIntegration: true`、页面直接使用 `fs`/`child_process`，属于旧版 Electron 安全模型，升级 Electron 时需整体重构。
3. **解析依赖**：回放解析强依赖 `heroprotocol` 与 `hots-parser` 的版本跟进；新补丁/新英雄需要同步更新 heroprotocol 与 heroes-talents 数据。
4. **数据库形态固定**：必须是四个 `.ldb` 文件；损坏或缺失无法自动恢复，只能重导。
5. **前端加载方式**：使用已废弃的 HTML Imports 一次性装载全部页面，首屏成本较高；页面间共享全局变量与函数，模块耦合较深。
6. **地图/模式限制**：乱斗等不支持的地图无法解析；AI 对局、未完成回放会被拒绝。
7. **重复导入语义**：强制导入重复比赛会重置其集合归属，需谨慎使用。
8. **本地化维护成本**：界面文案以英文原文为键，新增或修改文案时必须同步更新词条，否则该处回退显示英文；含变量的句子需要 pattern 支持。

## 14. 关键调用链速查

```text
启动
  index.js:initApp → convertNeDB → createBGWindow → loadDatabase
  → DB.load → migrateDatabase → resumeInitApp → loadSections → changeSection('matches')

导入回放
  settings.js:parseReplays → parseReplaysAsync → DB.checkDuplicate
  → [可选] uploadReplayToHotsAPI
  → bgWindow 'parseReplay' → background.html:Parser.processReplay
  → 'replayParsed' → settings.js:loadReplay → DB.insertReplay
  → matches upsert + heroData insert + players upsert

查询与展示
  页面 filter widget → { mapQuery, heroQuery }
  → DB.getMatches / DB.getHeroData(ForPlayer/Matches)
  → preprocessQuery(集合) + resolve*Aliases(别名)
  → summarize-*.js → table-defs / Chart.js / Handlebars 渲染

导出
  JSON: fs.writeFile
  CSV: exporters/* → fs.writeFile
  PDF: layout*Print → #print-window → webContents.printToPDF → fs.writeFileSync
```

---

参考：项目总览见 [README.zh-CN.md](../README.zh-CN.md)，业务需求见 [business-requirements.md](business-requirements.md)，用户手册见 [docs/README.md](README.md)，中文文档索引见 [docs/zh-CN/README.md](zh-CN/README.md)。
