// 动态拼接文案的规则翻译（按空白归一化后的整段文本匹配）
module.exports = [
  // 对局卡片 / 筛选器
  { re: /^Level (\S+)$/, value: '等级 $1' },
  { re: /^Level (\S+) (\S+)$/, value: '等级 $1 $2' },
  { re: /^Patch (\S+)$/, value: '版本 $1' },
  { re: /^Version (\S+)$/, value: '版本 $1' },
  { re: /^Season:? (\S+)$/, value: '赛季 $1' },
  { re: /^Game % (\d+) Heroes Alive$/, value: '游戏时间占比（$1 名英雄存活）' },
  { re: /^% of Game w\/ (\d+) Heroes$/, value: '游戏时间占比（$1 名英雄存活）' },
  { re: /^Time @ Level (\d+)$/, value: '等级 $1 时长' },
  { re: /^Time to Level (\d+)$/, value: '升至 $1 级用时' },
  { re: /^Pick R(\d+)$/, value: '第 $1 轮选用' },
  { re: /^R(\d+) %$/, value: '第 $1 轮选用率' },
  { re: /^R(\d+) Ban %$/, value: '第 $1 轮禁用率' },
  { re: /^Avg\. ([A-Za-z].+)$/, value: '平均 $1' },

  // 应用内提示（动态拼接）
  { re: /^Caching External Database (.+)$/, value: '正在缓存外部数据库 $1' },
  { re: /^Updating External Database (.+)$/, value: '正在更新外部数据库 $1' },
  { re: /^Reading from (.+)$/, value: '正在读取 $1' },
  { re: /^Deleting (\d+) Matches$/, value: '正在删除 $1 场对局' },
  { re: /^Menus will now show (\d+) players maximum when searching\.$/, value: '菜单搜索现在最多显示 $1 名玩家。' },
  { re: /^(.+)'s nickname updated to "(.+)"$/, value: '$1 的昵称已更新为“$2”' },
  { re: /^Error copying (.+)\. Database may be in inconsistent state\.$/, value: '复制 $1 时出错，数据库可能处于不一致状态。' },
  { re: /^Exported (\d+) files to (.+)\.$/, value: '已将 $1 个文件导出至 $2。' },
  { re: /^Selected folder (.+) has no valid database\.$/, value: '所选文件夹 $1 中没有有效的数据库。' },
  {
    re: /^Failed to load database at (.+)\. The Database location was reset\. You may change the Database location in settings$/,
    value: '无法从以下位置加载数据库：$1。已重置数据库位置，可在“设置”中修改数据库位置',
  },
  {
    re: /^Try restarting the app, and if the issue persists, please file a bug report with this message: "(.+)"$/,
    value: '请尝试重启应用；如果问题仍然存在，请附上以下信息提交错误报告：“$1”',
  },
  {
    re: /^A backup was created at (.+)\. If the database updated correctly, you can safely delete this folder\.?$/,
    value: '已在 $1 创建备份。如果数据库更新成功，可以安全删除该文件夹。',
  },
  { re: /^(\d+) matches left$/, value: '剩余 $1 场对局' },
  { re: /^(\d+) entries left$/, value: '剩余 $1 条记录' },
  { re: /^Database and Parser Version (\S+)$/, value: '数据库与解析器版本 $1' },

  // 导入 / 导出 / 打印提示
  { re: /^Match (.+) saved to (.+)$/, value: '对局 $1 已保存至 $2' },
  { re: /^Player (.+) saved to (.+)$/, value: '玩家 $1 已保存至 $2' },
  { re: /^Exported to (.+)$/, value: '已导出至 $1' },
  { re: /^Printed to (.+)$/, value: '已打印至 $1' },
  { re: /^Printed on (.+)$/, value: '打印时间：$1' },
  { re: /^Database path: (.+)$/, value: '数据库路径：$1' },
  { re: /^Failed to load database at (.+)$/, value: '无法从 $1 加载数据库' },
  { re: /^Downloading (.+)$/, value: '正在下载 $1' },
  { re: /^Uploading (.+)$/, value: '正在上传 $1' },

  // 关于页更新日志中的固定句式
  { re: /^Updated for patch (\S+)$/, value: '已更新至版本 $1' },
  { re: /^Updated for patch (\S+) hotfix$/, value: '已更新至版本 $1 热修复' },
  { re: /^Updated for hotfix build (\S+)$/, value: '已更新至热修复版本 $1' },
  { re: /^Updated for hotfix (\S+)$/, value: '已更新至热修复版本 $1' },
  { re: /^Updated for (\S+)$/, value: '已更新至版本 $1' },
  { re: /^Update for (\S+)$/, value: '已更新至版本 $1' },
  { re: /^updated for patch (\S+)$/, value: '已更新至版本 $1' },
  { re: /^updated for (\S+)$/, value: '已更新至版本 $1' },
  { re: /^Metadata updated for (\S+)$/, value: '元数据已更新至版本 $1' },
  { re: /^Updated to current \((\S+)\)$/, value: '更新至当前版本（$1）' },
];
