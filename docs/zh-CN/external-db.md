# 使用外部数据库

默认情况下，Stats of the Storm 会在 `/Users/[USERNAME]/%APPDATA%/Roaming/stats-of-the-storm` 目录下创建一组数据库文件。你可以在设置（Settings）面板中修改数据库位置。

![数据库位置](https://ebshimizu.github.io/stats-of-the-storm/images/external-db.png)

从 2.0 版本开始，Stats of the Storm 需要四个数据库文件夹，每个文件夹中应包含：

- hero.ldb
- matches.ldb
- players.ldb
- settings.ldb

如果缺少其中某个文件夹，你应该新建一个数据库并重新导入文件，因为 Stats of the Storm 无法从损坏的数据库中恢复缺失的数据。

如果你选择的目录中已经存在这四个数据库文件夹，Stats of the Storm 会直接加载该数据库中已有的数据，而不会在该目录新建数据库。

试试看！下面是一些为 Stats of the Storm 准备的外部数据库：

- [Heroes Lounge 第 1 赛季](https://www.dropbox.com/s/sn7hgclon2v959e/hl-na-season1.zip?dl=0) —— Heroes Lounge 是一个 EU/NA 的社区联赛，详情见其[官网](https://heroeslounge.gg/)
- [NGS 第 5 赛季](https://www.dropbox.com/s/4namw8915vl4mfi/NGS_s5.zip?dl=0) —— Nexus Gaming Series 是一个北美社区联赛，详情见[官网](https://nexusgamingseries.com)。
- [NGS 第 4 赛季](https://www.dropbox.com/s/1gyhc89lafrfzbl/NGS_s4.zip?dl=0)
- [NGS 第 3 赛季](https://www.dropbox.com/s/302ll6d7l4lqpti/NGS_Season3.zip?dl=0)
- [2018 HGC 第一阶段](https://www.dropbox.com/s/6oib7or3n6oknev/HGC_2018.zip?dl=0) —— 包含所有区域、常规赛与锦标赛对局，会随录像的发布持续更新。
- [2018 HGC 第二阶段](https://www.dropbox.com/s/9taqybb7m22dylg/HGC_2018_Phase2.zip?dl=0) —— 包含所有区域，包含第二阶段常规赛与锦标赛对局。之后可能会发布一个合并版数据库。

解压下载的目录，然后把数据库路径设置为包含所有 `.ldb` 文件夹的那一层目录。恭喜，你现在也是一名数据高手了。

## 加载对比数据库

从 Stats of the Storm 0.5.0 起，你可以加载外部数据库中的数据来对比自己的统计，而无需把自己的数据导入该数据库。例如，你可以在不把自身数据写入 HGC 数据库的前提下，将自己的统计与 HGC 选手数据库中的统计进行比较。

具体做法：在设置页面的"External Comparison DB（外部对比数据库）"下点击 Import 按钮，选择一个数据库文件夹并为其指定名称。导入成功后，该数据库会出现在设置页面的"Cached Collections（缓存集合）"列表中，你可以在那里更新或删除它。如果你在更新源数据库后想重新导入，请使用对应的 Update 按钮。

缓存数据库中的集合随后会作为选项出现在"选手详情 > 与集合平均值对比（Compare To Collection Average）"面板中。

[返回](https://ebshimizu.github.io/stats-of-the-storm/)
