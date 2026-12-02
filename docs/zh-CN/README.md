# Stats of the Storm 中文文档

> 简体中文 | [English](../README.md) | [项目主页](https://ebshimizu.github.io/stats-of-the-storm/)

本目录是 Stats of the Storm 全部项目文档的中文版本。英文原文保留在 `docs/` 目录下，中文文档按相同结构对应存放，文件名一致，便于对照阅读。

> 除 Markdown 外，所有文档还会构建为统一风格的静态 HTML：[打开文档中心](../html/index.html)。修改 Markdown 后在仓库根目录执行 `node scripts/build-docs.js` 即可重新生成。
>
> 应用内调阅：侧边栏底部的「文档」打开文档中心；任意页面顶栏右侧的 `?` 按钮或按 `F1` 打开当前页面对应的文档（按界面语言自动选择中文 / 英文版本）。

## 文档索引

### 入门与总览

| 文档 | 中文版 | 英文原文 | 内容 |
| --- | --- | --- | --- |
| 项目说明 | [README.zh-CN.md](../../README.zh-CN.md) | [README.md](../../README.md) | 安装、开发环境、功能总览、常见问题、第三方库 |
| 业务需求说明 | [business-requirements.md](../business-requirements.md) | — | 产品定位、用户角色、业务场景、功能清单、业务规则、验收口径（纯中文原创） |
| 功能架构说明 | [function-architecture.md](../function-architecture.md) | — | 运行架构、数据模型、模块职责、核心业务流程、架构约束（纯中文原创） |

### 使用指南

| 文档 | 中文版 | 英文原文 | 内容 |
| --- | --- | --- | --- |
| 解析录像 | [parser.md](parser.md) | [parser.md](../parser.md) | 设置录像目录、开始/停止解析、导入集合、导入集、上传开关 |
| 创建战队 | [teams.md](teams.md) | [teams.md](../teams.md) | 战队的统计口径、从对局详情建队、从零建队 |
| 使用筛选器 | [filters.md](filters.md) | [filters.md](../filters.md) | 模式、地图、补丁、日期、英雄类型、战队等筛选项 |
| 使用集合 | [collections.md](collections.md) | [collections.md](../collections.md) | 创建与切换集合、把对局加入/移出集合 |
| 使用别名 | [alias.md](alias.md) | [alias.md](../alias.md) | 合并同选手多账号的统计、别名的显示与取消 |
| 加载外部数据库 | [external-db.md](external-db.md) | [external-db.md](../external-db.md) | 四个 `.ldb` 目录结构、公开数据库下载、对比库缓存 |
| 彻底卸载 | [uninstall.md](uninstall.md) | [uninstall.md](../uninstall.md) | 卸载后残留用户数据的清理位置 |

### 参考资料

| 文档 | 中文版 | 英文原文 | 内容 |
| --- | --- | --- | --- |
| 录像文件格式参考 | [hots-replay-data.md](hots-replay-data.md) | [hots-replay-data.md](../hots-replay-data.md) | 回放容器与字段位置、Tracker/Message/Game 事件、特殊地图目标解析方法 |
| 统计项定义 | [stat-defs.md](stat-defs.md) | [stat-defs.md](../stat-defs.md) | 参与击杀、KDA、攻城伤害、控制时间、首目标胜率等统计口径 |

## 术语约定

翻译时对高频术语做了统一，阅读时可按下表理解：

| 英文 | 中文 | 说明 |
| --- | --- | --- |
| match | 对局 | 也译作"比赛"，指一场完整的游戏记录 |
| replay | 录像 | `.stormreplay` 文件 |
| player | 选手 | 架构文档中亦用"玩家"，两者同义 |
| team | 战队 | 应用内由用户定义的选手组合 |
| collection | 集合 | 对局的分组视图，不是独立数据库 |
| ban / pick | 禁用 / 选择 | 选人阶段的两个动作 |
| draft | 选人 / 阵容 | 完整选人流程 |
| talent | 天赋 | 含天赋层级（Tier）与流派（build） |
| patch | 补丁 | 游戏版本，对应 `version.m_build` |
| objective | 目标点 | 地图机制目标 |
| takedown | 参与击杀 | 击杀 + 助攻 |
| award | 奖项 | 对局结束时的 MVP 类荣誉 |
| alias | 别名 | 把多个账号合并到同一选手 |

产品名、库名与接口标识符不做翻译，例如 Stats of the Storm、HotsAPI、HotsLogs、heroprotocol、heroes-talents、LinvoDB、Electron、`matches.ldb`、`m_unitTagIndex` 等。

## 范围说明

- 本目录覆盖第一方文档，即仓库根目录 README、`docs/` 与 `docs/zh-CN/` 下的全部文档。
- 业务需求与架构说明为中文原创文档，无英文对应版本。
- 全部文档会同步构建为 HTML（[docs/html](../html/index.html)），样式与导航统一，可直接在浏览器中浏览或打印为 PDF。
- 第三方子模块（`hots-parser/`、`assets/heroes-talents/`、`assets/semantic/`）的 README 与贡献指南属于各自上游仓库，未翻译，以免子模块更新时产生冲突。
- 文档中的截图链接指向项目主页 `https://ebshimizu.github.io/stats-of-the-storm/images/`，原文档使用 Jekyll 的 `absolute_url` 语法，中文版已转换为标准 Markdown 绝对链接，可直接在编辑器或 Git 页面中显示。
- 原文中的"返回"链接保持指向项目主页；原文中的 `<a name="...">` 锚点与内部跳转链接全部保留，以确保目录与交叉引用可用。

[返回项目主页](https://ebshimizu.github.io/stats-of-the-storm/)
