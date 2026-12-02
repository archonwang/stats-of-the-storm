# 解析器

Stats of the Storm 使用暴雪的 [heroprotocol](https://github.com/Blizzard/heroprotocol) 库读取录像数据。应用内嵌了该解析脚本的打包版本，因此你的电脑上不需要安装 Python 也能解析录像。

要使用解析器，请先进入设置菜单：点击应用左上角的三线图标即可打开。右侧会显示如下控制面板：

![解析器设置](https://ebshimizu.github.io/stats-of-the-storm/images/parser-settings.png)

开始解析前，先点击蓝色的 Set 按钮把你的《风暴英雄》录像文件夹设为录像目录；然后指定希望开始解析的日期，关闭日期选择器，再点击开始。找到的录像会显示在屏幕左侧。如果某个录像的状态显示为 `Error: Internal Exception`，请提交缺陷报告，并附上导致该错误的录像文件。

其他设置项：

- **Database Folder（数据库文件夹）** —— 设置或重置数据库位置。你也可以通过这里加载[外部数据库](external-db.md)。
- **Refresh（刷新）** —— 重新加载并重置解析器找到的录像文件状态。
- **Stop（停止）** —— 停止解析。解析会在处理完当前标记为"Processing"的对局后停止。
- **Import to Collection（导入到集合）** —— 自动把导入的对局放入指定集合。集合的更多说明见[此页面](collections.md)。
- **Upload to HotsAPI / HotsLogs（上传）** —— 勾选后同时把录像文件上传到 HotsAPI 与 HotsLogs。不能只上传到 HotsLogs，因此如果 HotsLogs 上传不生效，请确认 HotsAPI 选项已勾选。
- **Delete Database（删除数据库）** —— 删除当前加载的数据库，请谨慎使用。

你还可以用 My ID 设置需要聚焦的选手 ID。设置后，浏览对局时该选手会被高亮显示。

## 使用导入集

导入集让你预先定义要导入哪些文件夹，并为每个文件夹中的录像指定应加入的集合。导入集__按数据库__保存在本地（因此切换到别人的数据库时，这些设置不会带入）。要启用导入集，点击录像文件夹选项右侧的齿轮菜单，然后打开 `Use Replay Set` 设置。

[返回](https://ebshimizu.github.io/stats-of-the-storm/)
