// showMessage 应用内提示（标题与正文）
module.exports = {
  // 应用更新 / 启动 / 数据库加载
  "Update Ready!": "更新已就绪！",
  "Downloading Update...": "正在下载更新…",
  "Reverted to Default DB Location": "已恢复默认数据库位置",
  "Database Load Error, Some App Functions May Not Work": "数据库加载出错，部分功能可能无法使用",

  // 导出 / 打印
  "Export Error": "导出出错",
  "Export Complete": "导出完成",
  "Print Error": "打印出错",
  "Print Success": "打印成功",
  "CSV Export Error": "CSV 导出出错",
  "CSV Export Complete": "CSV 导出完成",
  "JSON Export Error": "JSON 导出出错",
  "JSON Export Complete": "JSON 导出完成",
  "Exporting Database": "正在导出数据库",
  "This may take a little bit. A message will display here when the operation is complete.":
    "这可能需要一点时间。操作完成后会在此处显示提示。",
  "Database Export Complete": "数据库导出完成",

  // 对局详情 / BP
  "Match Metadata Error": "对局元数据错误",
  "A hero name in this match's metadata is invalid. This only affects the ability to search for a hero in this match on the Matches page. If the missing hero is newly released, the app should update within a few days with talent info and icons.":
    "此对局的元数据中存在无效的英雄名称。这只会影响在“对局”页面按英雄搜索该对局。如果缺失的英雄是新上线的，应用会在几天内更新天赋信息与图标。",
  "Outdated Replay!": "回放版本过旧！",
  "Draft Picks have been added to version 0.2.0 but you will need to re-import your replays to see the pick order.":
    "0.2.0 版本已加入 BP 选用数据，但需要重新导入回放才能查看选人顺序。",
  "Missing Draft Data": "缺少 BP 数据",
  "This replay has corrupted draft data, or was not played in a draft mode (custom game). No draft data is available. You can add draft info using File > Modify Draft...":
    "此回放的 BP 数据已损坏，或该对局并非在 BP 模式下进行（自定义游戏）。没有可用的 BP 数据。可以通过“文件 > 修改 BP…”添加 BP 信息。",
  "This replay has corrupted draft data, or was not played in a draft mode (custom game). No draft data is available.":
    "此回放的 BP 数据已损坏，或该对局并非在 BP 模式下进行（自定义游戏）。没有可用的 BP 数据。",
  "Unable to Edit Draft": "无法编辑 BP",
  "Quick Match games are a non-draft queue. Draft data cannot be added.":
    "快速比赛为非 BP 队列，无法添加 BP 数据。",
  "Draft Updated": "BP 已更新",
  "Draft on matches list will update when reloaded.": "对局列表中的 BP 将在重新加载后更新。",
  "Match Deleted": "对局已删除",
  "Matches Deleted": "对局已删除",
  "No Matches Selected": "未选择对局",
  "No matches deleted because no matches are selected": "未删除任何对局，因为未选择对局",

  // 数据库迁移
  "Parser Updated to Version 2": "解析器已更新至版本 2",
  "Parser Updated to Version 3": "解析器已更新至版本 3",
  "Parser Updated to Version 7": "解析器已更新至版本 7",
  "Parser and Database Updated to Version 4": "解析器与数据库已更新至版本 4",
  "Parser and Database Updated to Version 5": "解析器与数据库已更新至版本 5",
  "Parser and Database Updated to Version 6": "解析器与数据库已更新至版本 6",
  "Unable to Backup Version 3 Database. Aborting.": "无法备份版本 3 数据库，正在中止。",
  "Unable to Backup Version 4 Database. Aborting.": "无法备份版本 4 数据库，正在中止。",
  "Unable to Backup Version 5 Database. Aborting.": "无法备份版本 5 数据库，正在中止。",
  "Warning: Loading Newer Database in Older App": "警告：在旧版应用中加载较新的数据库",
  "The app should function normally, however the database is newer than the app, and some unexpected errors may occur.":
    "应用应能正常运行，但数据库版本比应用新，可能会出现一些意外错误。",
  "Match length corrected to estimate from last XP Breakdown. Additional database fields added. You do not need to re-import your matches. However, if you feel that the match lengths are still incorrect, you may want to re-create (not re-import) the entire database.":
    "已根据最后一次经验明细修正对局时长的估算值，并新增了数据库字段。无需重新导入对局。不过，如果你认为对局时长仍然不正确，可以重新创建（不是重新导入）整个数据库。",
  "Added 6 additional stats to the database. No re-import is necessary.":
    "数据库中新增了 6 项统计。无需重新导入。",
  "Date format updates, two additional match flags added.":
    "日期格式已更新，并新增了两项对局标记。",
  "An error involving import sets and collections has been corrected. If you notice any problems, you are encouraged to delete the matches and re-import them.":
    "已修复一个涉及导入集与合集的错误。如果你发现任何问题，建议删除这些对局并重新导入。",
  "First Objective Winner flags have been updated.": "首个地图目标获胜方标记已更新。",
  "Running \"Compact Database\" from settings is recommended after an update.":
    "更新后建议在“设置”中运行“压缩数据库”。",
  "Version 7 of the parser adds additional stats (mostly related to teams) and contains additional location information for heroes and mercs. In order to utilize this data, you will need to":
    "版本 7 的解析器新增了额外统计（主要与战队相关），并加入了英雄和雇佣兵的位置信息。要使用这些数据，你需要",
  "re-parse": "重新解析",
  "your matches.": "你的对局。",
  "If you have teams that you would like to save, the recommended process is to make a new database, re-parse the matches, then import only the teams from the old database using the Database Import feature in settings.":
    "如果你想保留已有战队，建议新建数据库、重新解析对局，然后通过“设置”中的数据库导入功能只从旧数据库导入战队。",

  // 玩家别名 / 昵称 / 对比
  "Nickname Updated": "昵称已更新",
  "Aliases Update": "别名更新",
  "Alias Update Complete": "别名更新完成",
  "Alias Update Failed": "别名更新失败",
  "No Comparison Data Found": "未找到对比数据",
  "Compare to Collection Average panel has no data to compare to.":
    "“与合集平均值对比”面板没有可供对比的数据。",

  // 设置：玩家菜单 / 外部数据库 / 导入集 / 回放监视
  "Player Menu Result Limit Updated": "玩家菜单结果数量上限已更新",
  "External Database Load Complete": "外部数据库加载完成",
  "Unable to Update Cache": "无法更新缓存",
  "External Database Update Complete": "外部数据库更新完成",
  "Failed to Add Folder to Import Set": "无法将文件夹加入导入集",
  "Folder is already in the import set": "该文件夹已在导入集中",
  "Started watching replay folder": "已开始监视回放文件夹",
  "New files will be automatically imported": "新文件将被自动导入",
  "Stopped watching replay folder": "已停止监视回放文件夹",
  "New files will not be automatically imported": "新文件将不会被自动导入",
  "External DB download failed": "外部数据库下载失败",
  "External DB copy failed": "外部数据库复制失败",
  "Missing expected files. Database may be in inconsistent state":
    "缺少预期文件。数据库可能处于不一致状态",
  "External DB Downloaded": "外部数据库已下载",
  "Successfully updated database.": "数据库更新成功。",

  // 数据库迁移过程中的加载提示
  "Compacting Database": "正在压缩数据库",
  "Compacting DB": "正在压缩数据库",
  "Updating DB Version 2 to Version 3": "正在更新数据库：版本 2 → 版本 3",
  "Updating DB Version 3 to Version 4": "正在更新数据库：版本 3 → 版本 4",
  "Updating DB Version 4 to Version 5": "正在更新数据库：版本 4 → 版本 5",
  "Updating DB to Version 6": "正在更新数据库至版本 6",
  "Backing up existing database": "正在备份现有数据库",
  "Version 3 Upgrade Complete": "版本 3 升级完成",
  "Version 4 Upgrade Complete": "版本 4 升级完成",
  "Version 5 Upgrade Complete": "版本 5 升级完成",
  "Version 6 Upgrade Complete": "版本 6 升级完成",
  "Version 7 Upgrade Complete": "版本 7 升级完成",
  "DO NOT CLOSE THE APP": "请勿关闭应用",
  "The parser has been updated to version 2, which means that you will need to re-import your matches to use the latest features. You can force the database to re-import duplicate matches by using the Import Duplicates option, or you can delete the database and just re-import everything. Note that importing duplicates will reset their membership in collections, so if you use that feature, remember to set the Import to Collection option accordingly.":
    "解析器已更新至版本 2，这意味着需要重新导入对局才能使用最新功能。你可以通过“导入重复对局”选项强制数据库重新导入重复对局，也可以删除数据库后重新导入全部对局。注意，导入重复对局会重置这些对局在合集中的归属；如果使用该功能，请记得相应设置“导入到合集”选项。",
};
