// 界面本地化：英文为源语言，中文通过字典翻译（运行时应用于 DOM / 图表）
// 注意：本文件以 <script> 标签方式加载，顶层 const/let 与其它脚本共享全局词法作用域，
// 变量名不得与 js/index.js 等文件冲突（如 settings/path/fs）
const i18nSettings = require('electron-settings');

const SUPPORTED_LANGUAGES = ['zh-CN', 'en'];
const DEFAULT_LANGUAGE = 'zh-CN';

function currentLanguage() {
  const value = i18nSettings.get('language');
  return SUPPORTED_LANGUAGES.indexOf(value) === -1 ? DEFAULT_LANGUAGE : value;
}

const language = currentLanguage();
const enabled = language === 'zh-CN';

// 各页面的中文词条，按模块拆分，便于维护
// 相对 require 以 index.html 所在目录（应用根目录）为基准，需带 js/ 前缀
const chunks = [
  './js/i18n/zh/common',
  './js/i18n/zh/terms',
  './js/i18n/zh/filter',
  './js/i18n/zh/matches',
  './js/i18n/zh/maps',
  './js/i18n/zh/match-detail',
  './js/i18n/zh/player',
  './js/i18n/zh/teams',
  './js/i18n/zh/ranking',
  './js/i18n/zh/collection',
  './js/i18n/zh/trends',
  './js/i18n/zh/settings',
  './js/i18n/zh/messages',
  './js/i18n/zh/about-release-a',
  './js/i18n/zh/about-release-b',
  './js/i18n/zh/about-statdefs',
  './js/i18n/zh/heroes-names',
  './js/i18n/zh/heroes-batch-01',
  './js/i18n/zh/heroes-batch-02',
  './js/i18n/zh/heroes-batch-03',
  './js/i18n/zh/heroes-batch-04',
  './js/i18n/zh/heroes-batch-05',
  './js/i18n/zh/heroes-batch-06',
  './js/i18n/zh/heroes-batch-07',
  './js/i18n/zh/heroes-batch-08',
  './js/i18n/zh/heroes-batch-09',
  './js/i18n/zh/heroes-batch-10',
  './js/i18n/zh/heroes-batch-11',
  './js/i18n/zh/heroes-batch-12',
  './js/i18n/zh/heroes-batch-13',
  './js/i18n/zh/heroes-batch-14',
  './js/i18n/zh/heroes-batch-15',
  './js/i18n/zh/heroes-batch-16',
  './js/i18n/zh/heroes-batch-17',
  './js/i18n/zh/heroes-batch-18',
  './js/i18n/zh/heroes-batch-19',
];

const dictionary = {};
if (enabled) {
  for (const chunk of chunks) {
    try {
      Object.assign(dictionary, require(chunk));
    } catch (err) {
      console.log('i18n: failed to load ' + chunk + ': ' + err.message);
    }
  }
}

let patterns = [];
if (enabled) {
  try {
    patterns = require('./js/i18n/zh/patterns');
  } catch (err) {
    console.log('i18n: failed to load ./js/i18n/zh/patterns: ' + err.message);
  }
}

// 更新日志等条目以 "Parser: ..." 开头，前缀单独翻译
const prefixes = {
  Parser: '解析器',
  App: '应用',
  'heroes-talents': '英雄天赋库',
};

const TRANSLATED_ATTRIBUTES = ['placeholder', 'title', 'data-content', 'alt', 'aria-label'];
const SKIP_TAGS = ['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT'];
const SKIP_SELECTOR = '[data-i18n-ignore], .no-i18n';

function normalize(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

// 翻译结果记忆化缓存：相同文本只需查一次字典/跑一次 patterns，
// 表格批量渲染时大量重复文本（列头、英雄名、数值标签等）可直接命中缓存。
const translateCache = Object.create(null);

function translateNormalized(norm, depth) {
  if (!norm) return null;
  if (depth === 0 && Object.prototype.hasOwnProperty.call(translateCache, norm)) {
    return translateCache[norm];
  }
  if (Object.prototype.hasOwnProperty.call(dictionary, norm)) {
    const result = dictionary[norm];
    if (depth === 0) translateCache[norm] = result;
    return result;
  }

  // "Parser: Updated for 2.53.1" → "解析器：已更新至版本 2.53.1"
  const prefixMatch = norm.match(/([^:]{1,24}):\s*(.*)/);
  if (prefixMatch && depth < 3) {
    const key = prefixMatch[1];
    if (Object.prototype.hasOwnProperty.call(prefixes, key) && prefixMatch[2]) {
      const inner = translateNormalized(prefixMatch[2], depth + 1);
      if (inner) {
        const result = prefixes[key] + '：' + inner;
        if (depth === 0) translateCache[norm] = result;
        return result;
      }
      const fallback = prefixes[key] + '：' + prefixMatch[2];
      if (depth === 0) translateCache[norm] = fallback;
      return fallback;
    }
  }

  if (depth < 3) {
    for (const pattern of patterns) {
      if (pattern.re.test(norm)) {
        const result = norm.replace(pattern.re, pattern.value);
        if (depth === 0) translateCache[norm] = result;
        return result;
      }
    }
  }

  if (depth === 0) translateCache[norm] = null;
  return null;
}

function clearTranslateCache() {
  for (const k in translateCache) delete translateCache[k];
}

// 供 JS 调用的翻译函数（图表标签、原生对话框等）
function t(text) {
  if (!enabled || typeof text !== 'string') return text;
  const translated = translateNormalized(normalize(text), 0);
  return translated === null ? text : translated;
}

// 带语境的翻译：同一英文原文在不同页面可能有不同译名（如奖项与英雄天赋同名），
// 优先查 "语境|原文" 词条，没有则回退到通用词条。
function tContext(context, text) {
  if (!enabled || typeof text !== 'string') return text;
  const translated = translateNormalized(context + '|' + normalize(text), 0);
  return translated === null ? t(text) : translated;
}

function translateTextNode(node) {
  if (!enabled) return;
  const raw = node.nodeValue;
  if (!raw || !(/[A-Za-z]/).test(raw)) return;

  const lead = raw.match(/^\s*/)[0];
  const trail = raw.match(/\s*$/)[0];
  const norm = normalize(raw);
  if (!norm) return;

  const translated = translateNormalized(norm, 0);
  if (translated !== null && translated !== norm) {
    // “关于”页的统计口径名称同时保留中英文标识
    const value = isStatDefinitionName(node) ? translated + '（' + norm + '）' : translated;
    node.nodeValue = lead + value + trail;
  }
}

// 统计口径名称：关于页“统计口径说明”标签下列表项的标题
const STAT_DEF_NAME_SELECTOR = '#about-page-content .ui.tab[data-tab="stat-defs"] .list .item';

function isStatDefinitionName(node) {
  const parent = node.parentNode;
  if (!parent || parent.nodeType !== 1 || !parent.classList || !parent.classList.contains('header')) return false;
  return Boolean(parent.closest && parent.closest(STAT_DEF_NAME_SELECTOR));
}

function translateAttributes(element) {
  if (!enabled || element.nodeType !== 1) return;
  for (const attr of TRANSLATED_ATTRIBUTES) {
    if (!element.hasAttribute || !element.hasAttribute(attr)) continue;
    const raw = element.getAttribute(attr);
    if (!raw || !(/[A-Za-z]/).test(raw)) continue;
    const translated = translateNormalized(normalize(raw), 0);
    // 自映射词条（如 "D.Va": "D.Va"）若原样写回，setAttribute 仍会触发 attributes 变更，
    // 导致 MutationObserver 反复回调形成死循环，这里只在真正发生变化时才写回。
    if (translated !== null && translated !== normalize(raw)) element.setAttribute(attr, translated);
  }
}

function shouldSkip(element) {
  if (!element || element.nodeType !== 1) return false;
  if (SKIP_TAGS.indexOf(element.nodeName) !== -1) return true;
  if (element.matches && element.matches(SKIP_SELECTOR)) return true;
  return false;
}

function walk(node) {
  if (!enabled || !node) return;
  if (node.nodeType === 3) {
    translateTextNode(node);
    return;
  }
  if (node.nodeType !== 1) return;
  if (shouldSkip(node)) return;

  translateAttributes(node);
  for (let child = node.firstChild; child; child = child.nextSibling) {
    walk(child);
  }
}

let observer = null;

function startObserver() {
  if (!enabled || observer) return;

  observer = new MutationObserver(function (mutations) {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        translateTextNode(mutation.target);
      } else if (mutation.type === 'childList') {
        for (const node of mutation.addedNodes) walk(node);
      } else if (mutation.type === 'attributes') {
        translateAttributes(mutation.target);
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATED_ATTRIBUTES,
  });
}

function translateDocument() {
  if (!enabled) return;
  walk(document.body);
}

function setLanguage(nextLanguage) {
  i18nSettings.set('language', nextLanguage);
  window.location.reload();
}

function locale() {
  return enabled ? 'zh-CN' : 'en-US';
}

// DataTables / Semantic UI 的内置文案
function applyTableDefaults() {
  if (!enabled || typeof $.fn.dataTable === 'undefined') return;

  $.extend(true, $.fn.dataTable.defaults, {
    language: {
      emptyTable: '暂无数据',
      info: '显示第 _START_ 至 _END_ 条，共 _TOTAL_ 条',
      infoEmpty: '没有可显示的数据',
      infoFiltered: '（从 _MAX_ 条记录中筛选）',
      lengthMenu: '每页显示 _MENU_ 条',
      loadingRecords: '加载中…',
      processing: '处理中…',
      search: '搜索：',
      zeroRecords: '未找到匹配的记录',
      thousands: ',',
      decimal: '.',
      paginate: {
        first: '第一页',
        last: '最后一页',
        next: '下一页',
        previous: '上一页',
      },
      aria: {
        sortAscending: '：升序排列',
        sortDescending: '：降序排列',
      },
    },
  });
}

function applySemanticDefaults() {
  if (!enabled || typeof $.fn.dropdown === 'undefined') return;
  if (!$.fn.dropdown.settings) return;

  $.fn.dropdown.settings.message = $.extend({}, $.fn.dropdown.settings.message, {
    addResult: '添加 <b>{term}</b>',
    count: '已选择 {count} 项',
    maxSelections: '最多选择 {maxCount} 项',
    noResults: '未找到结果',
  });
}

function applyDatepickerDefaults() {
  if (!enabled || typeof $.fn.datepicker === 'undefined') return;

  $.fn.datepicker.setDefaults({
    months: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
    monthsShort: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    weekStart: 1,
  });
}

function translateChart(chart) {
  if (!enabled || !chart || !chart.data) return;
  const data = chart.data;

  if (Array.isArray(data.labels)) {
    data.labels = data.labels.map(function (label) {
      return typeof label === 'string' ? t(label) : label;
    });
  }

  if (Array.isArray(data.datasets)) {
    for (const dataset of data.datasets) {
      if (dataset && typeof dataset.label === 'string') {
        dataset.label = t(dataset.label);
      }
    }
  }
}

// 原生对话框标题 / 按钮文案
function translateDialogArgs(args) {
  for (const arg of args) {
    if (!arg || typeof arg !== 'object' || Array.isArray(arg)) continue;
    // 跳过 BrowserWindow 实例（它也有 title 属性）
    if (typeof arg.getTitle === 'function') continue;
    for (const key of ['title', 'message', 'detail', 'buttonLabel']) {
      if (typeof arg[key] === 'string') arg[key] = t(arg[key]);
    }
    for (const key of ['buttons', 'buttonLabels']) {
      if (Array.isArray(arg[key])) arg[key] = arg[key].map((value) => t(value));
    }
  }
  return args;
}

function patchNativeDialogs() {
  if (!enabled) return;
  let remote;
  try {
    remote = require('electron').remote;
  } catch (err) {
    return;
  }
  if (!remote || !remote.dialog) return;

  const dialog = remote.dialog;
  for (const name of ['showOpenDialog', 'showSaveDialog', 'showMessageBox']) {
    const original = dialog[name];
    if (typeof original !== 'function') continue;
    dialog[name] = function () {
      return original.apply(dialog, translateDialogArgs(Array.prototype.slice.call(arguments)));
    };
  }
}

function registerChartPlugin() {
  if (!enabled || typeof Chart === 'undefined' || typeof Chart.plugins === 'undefined') return;

  Chart.plugins.register({
    afterInit: translateChart,
    beforeUpdate: translateChart,
  });
}

const I18n = {
  language,
  enabled,
  locale,
  t,
  setLanguage,
  translateDocument,
  translateChart,
  applyTableDefaults,
  applySemanticDefaults,
  applyDatepickerDefaults,
  registerChartPlugin,
  patchNativeDialogs,
  // 便于测试/覆盖率检查
  _dictionary: dictionary,
  _normalize: normalize,
  _translateNormalized: translateNormalized,
};

patchNativeDialogs();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function () {
    translateDocument();
    startObserver();
  });
} else {
  translateDocument();
  startObserver();
}

module.exports = I18n;
window.I18n = I18n;
