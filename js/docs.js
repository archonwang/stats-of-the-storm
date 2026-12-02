// 应用内文档调阅：把构建好的 docs/html 挂载到侧边栏、各页面帮助按钮与 F1 快捷键
// 文档源由 `node scripts/build-docs.js` 生成，按当前界面语言选择 zh / en 目录
(function () {
  const path = require('path');
  const url = require('url');
  const fs = require('fs');
  const settings = require('electron-settings');
  const remote = require('electron').remote;
  const BrowserWindow = remote.BrowserWindow;

  const DOC_ROOT = path.join(__dirname, 'docs', 'html');

  // 功能总览页在中英文档中文件名不同（中文 README 已合并功能详解）
  const FEATURE_TOUR = { zh: 'readme.html', en: 'overview.html' };

  // 页面分区 → 对应文档（file 为同语言目录下的文件名；feature 表示功能总览页 + 锚点）
  const SECTION_DOCS = {
    matches: { file: 'filters.html' },
    'match-detail': { feature: true, anchor: 'matchDetails' },
    player: { feature: true, anchor: 'playerDetails' },
    teams: { file: 'teams.html' },
    'team-ranking': { file: 'teams.html' },
    'hero-collection': { file: 'stat-defs.html' },
    'player-ranking': { file: 'stat-defs.html' },
    maps: { feature: true, anchor: 'collection' },
    trends: { feature: true, anchor: 'collection' },
    settings: { file: 'parser.html' },
    about: { feature: true },
  };

  let docsWindow = null;

  function translate(text) {
    return typeof t === 'function' ? t(text) : text;
  }

  function docsLanguage() {
    return settings.get('language') === 'en' ? 'en' : 'zh';
  }

  function docsPath(file) {
    const lang = docsLanguage();
    if (!file) {
      return lang === 'en' ? path.join(DOC_ROOT, 'en', 'index.html') : path.join(DOC_ROOT, 'index.html');
    }
    return path.join(DOC_ROOT, lang, file);
  }

  function toFileUrl(filePath, anchor) {
    return url.format({
      protocol: 'file:',
      slashes: true,
      pathname: filePath,
      hash: anchor ? '#' + anchor : '',
    });
  }

  // 打开文档窗口；已打开时复用并切换页面
  function openDocs(file, anchor) {
    if (!fs.existsSync(DOC_ROOT)) {
      showMessage(
        translate('Documentation Not Found'),
        translate('Run "node scripts/build-docs.js" to generate the docs/html folder.'),
        { class: 'negative', sticky: true },
      );
      return;
    }

    let target = docsPath(file);
    let targetAnchor = anchor;
    if (!fs.existsSync(target)) {
      // 指定页面缺失时回退到文档中心
      target = docsPath(null);
      targetAnchor = '';
    }

    const href = toFileUrl(target, targetAnchor);

    if (docsWindow && !docsWindow.isDestroyed()) {
      docsWindow.loadURL(href);
      if (docsWindow.isMinimized()) docsWindow.restore();
      docsWindow.show();
      docsWindow.focus();
      return;
    }

    docsWindow = new BrowserWindow({
      width: 1280,
      height: 900,
      minWidth: 900,
      minHeight: 600,
      backgroundColor: '#0c1116',
      title: 'Stats of the Storm - ' + translate('Documentation'),
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        devTools: true,
      },
    });

    docsWindow.loadURL(href);
    docsWindow.on('closed', () => {
      docsWindow = null;
    });
  }

  function currentSection() {
    const $page = $('.is-page.visible');
    return $page.length ? $page.attr('section-name') : 'matches';
  }

  function openForSection(section) {
    const doc = SECTION_DOCS[section];
    if (!doc) {
      openDocs(null);
      return;
    }
    if (doc.feature) {
      openDocs(FEATURE_TOUR[docsLanguage()], doc.anchor);
      return;
    }
    openDocs(doc.file, doc.anchor);
  }

  $(document).ready(function () {
    $('#main-menu-docs').click(function () {
      $('#main-menu').sidebar('hide');
      openDocs(null);
    });

    $('#section-menu-help-button').click(function () {
      openForSection(currentSection());
    });

    $(document).keydown(function (e) {
      if (e.key === 'F1') {
        e.preventDefault();
        openForSection(currentSection());
      }
    });
  });

  // 供页面脚本按需调用
  window.AppDocs = {
    open: openDocs,
    openCenter: function () {
      openDocs(null);
    },
    openSection: openForSection,
  };
})();
