var teamRankingMatchFilter = {};
// uh i'm actually not familiar with my own code
// pretty sure teams keys off of the matches so hero filter is probably
// not going to be used
var teamRankingHeroFilter = {};

var teamRankingTable;

// 队伍排行数据缓存：key = filter 签名，value = 原始 teamStats 数组（未应用 mode）
// 避免在同一筛选条件下重复执行 reduceTeams（逐队 DB 查询 + summarizeTeamData）
var teamRankingCache = {};
var teamRankingCacheKey = null;

// 注册到全局缓存清理钩子，collection 切换 / 数据重载时一并失效
if (typeof window.onSummaryCacheCleared === 'function') {
  const prev = window.onSummaryCacheCleared;
  window.onSummaryCacheCleared = function () {
    prev();
    clearTeamRankingCache();
  };
} else {
  window.onSummaryCacheCleared = clearTeamRankingCache;
}

function clearTeamRankingCache() {
  teamRankingCache = {};
  teamRankingCacheKey = null;
}

function getTeamRankingCacheKey(filter) {
  if (typeof window.summaryCacheKey === 'function') return window.summaryCacheKey(filter);
  return JSON.stringify(filter);
}

function initTeamRankingPage(tags) {
  // populate headers
  for (let c of TableDefs.TeamRankingFormat.columns) {
    $('#team-ranking-general-table thead tr').append(`<th>${c.title}</th>`);
  }

  teamRankingTable = new Table('#team-ranking-general-table', TableDefs.TeamRankingFormat);

  // filter popup
  let filterWidget = $(getTemplate('filter', '#filter-popup-widget-template'));
  filterWidget.attr('widget-name', 'team-ranking-filter');
  filterWidget.find('.filter-widget-team').addClass('is-hidden');

  $('#filter-widget').append(filterWidget);
  initPopup(filterWidget, tags);

  bindFilterButton(filterWidget, updateTeamRankingFilter);
  bindFilterResetButton(filterWidget, resetTeamRankingsFilter);
  bindOtherSearchButton(filterWidget, $('#team-ranking-alt-search-button'), updateTeamRankingFilter);

  $('#team-ranking-filter-button').popup({
    popup: '.filter-popup-widget[widget-name="team-ranking-filter"]',
    on: 'click',
    variation: 'fluid',
    closable: false,
  });

  $('#team-ranking-body .buttons .button').click(toggleTeamRankingSection);
  $('#team-ranking-body .top.attached.menu .item').click(function () {
    toggleTeamRankingMode(this);
  });

  $('#team-ranking-file-menu').dropdown({
    onChange: handleTeamRankingAction,
  });

  $('#team-progress-bar').progress({
    text: {
      active: 'Loaded {value} of {total} teams',
      success: 'All Teams Loaded',
    },
  });

  $('#team-ranking-print-sections .ui.dropdown').dropdown();
}

function resetTeamRankingPage() {
  teamRankingMatchFilter = {};
  teamRankingHeroFilter = {};

  // html reset
  $('#team-ranking-body tbody').html('');
}

function showTeamRankingSection() {
  $('#team-ranking-file-menu').removeClass('is-hidden');
}

function updateTeamRankingFilter(map, hero) {
  teamRankingMatchFilter = map;
  teamRankingHeroFilter = hero;

  $('#team-ranking-filter-button').addClass('green');
  updateTeamRanking();
}

function resetTeamRankingsFilter() {
  teamRankingMatchFilter = {};
  teamRankingHeroFilter = {};

  $('#team-ranking-filter-button').removeClass('green');
  updateTeamRanking();
}

function toggleTeamRankingSection() {
  let section = $(this).text();

  if ($(this).hasClass('violet')) {
    return;
  }

  $('#team-ranking-body .buttons .button').removeClass('violet');
  $('#team-ranking-body .section').addClass('is-hidden');
  $('#team-ranking-body .section[table-name="' + section + '"]').removeClass('is-hidden');
  $(this).addClass('violet');
}

function toggleTeamRankingMode(elem) {
  $('#team-ranking-body .top.attached.menu .item').removeClass('active');
  $(elem).addClass('active');
  updateTeamRanking();
}

function updateTeamRanking() {
  teamRankingTable.clear();

  const key = getTeamRankingCacheKey(teamRankingMatchFilter);

  // 缓存命中：直接用缓存的原始 teamStats 重建表格，跳过逐队 DB 查询
  if (teamRankingCache[key]) {
    const cached = teamRankingCache[key];
    for (let i = 0; i < cached.length; i++) {
      applyTeamRankingMode(cached[i]);
    }
    teamRankingTable.draw();
    return;
  }

  // 缓存未命中：逐队查询并汇总
  teamRankingCacheKey = key;
  teamRankingCachePending = [];

  disableWidget('team-ranking-filter');
  $('#team-ranking-alt-search-button').addClass('disabled');
  $('#team-progress-bar').transition('scale');
  $('#team-progress-bar').progress('reset');

  DB.reduceTeams(teamRankingMatchFilter, initTeamRankingData, updateTeamRankingData, finalizeTeamRankingData);
}

// 暂存当前轮次收集到的原始 teamStats，finalize 时写入缓存
var teamRankingCachePending = null;

function initTeamRankingData(teams) {
  $('#team-progress-bar').progress('set total', teams.length);
}

function finalizeTeamRankingData() {
  // 将本轮收集的原始 teamStats 写入缓存
  if (teamRankingCacheKey && teamRankingCachePending) {
    teamRankingCache[teamRankingCacheKey] = teamRankingCachePending;
    teamRankingCachePending = null;
  }
  setTimeout(() => {
    $('#team-progress-bar').transition('scale');
  }, 2000);
  enableWidget('team-ranking-filter');
  $('#team-ranking-alt-search-button').removeClass('disabled');
  teamRankingTable.draw();
}

// 应用 mode 相关的派生统计到 teamStats（不修改可缓存的原始数值）
function applyTeamRankingMode(teamStats) {
  let mode = $('#team-ranking-body .top.attached.menu .active.item').attr('data-mode');

  if (mode === 'averages' || mode === 'total') {
    teamStats.stats.total.totalKDA = teamStats.takedowns.total / teamStats.deaths.total;
  } else {
    teamStats.stats.total.totalKDA = teamStats.stats[mode].KDA;
  }
  teamStats.matchLength.val = teamStats.matchLength[mode];

  for (let t in teamStats.tierTimes) {
    teamStats.tierTimes[t].average = teamStats.tierTimes[t][mode];
  }

  for (let l in teamStats.endOfGameLevels) {
    teamStats.endOfGameLevels[l].average = teamStats.endOfGameLevels[l][mode];
  }

  teamStats.selectedStats = teamStats.stats[mode];
  teamStats.selectedStats.totalKDA = teamStats.stats.total.totalKDA;

  teamStats.selectedStats.Takedowns = teamStats.takedowns[mode];
  teamStats.selectedStats.Deaths = teamStats.deaths[mode];

  // 用局部变量计算，避免破坏缓存中的原始 first 值
  const fortFirst = teamStats.structures.Fort.first / Math.max(1, teamStats.structures.Fort.gamesWithFirst);
  const keepFirst = teamStats.structures.Keep.first / Math.max(1, teamStats.structures.Keep.gamesWithFirst);
  teamStats.structures.Fort.formatFirst = formatSeconds(fortFirst);
  teamStats.structures.Keep.formatFirst = formatSeconds(keepFirst);

  teamRankingTable.addRow(teamStats);
}

function updateTeamRankingData(err, matches, team) {
  $('#team-progress-bar').progress('increment', 1);

  // skip teams with no data
  if (matches.length === 0) return;

  // 计算原始汇总（可缓存部分）
  let teamStats = summarizeTeamData(team, matches, Heroes);
  teamStats.name = team.name;
  teamStats.id = team._id;
  teamStats.winPercent = teamStats.wins / teamStats.totalMatches;

  // 存入待缓存列表（原始数据，未应用 mode）
  if (teamRankingCachePending) teamRankingCachePending.push(teamStats);

  applyTeamRankingMode(teamStats);
}

function handleTeamRankingAction(value, text, $elem) {
  if (value === 'csv') {
    teamRankingTable.table.DataTable().button('0').trigger();
  } else if (value === 'excel') {
    teamRankingTable.table.DataTable().button('1').trigger();
  }
}
