// 文档站交互：暗色模式、全局搜索、目录导航
(function () {
  var root = document.documentElement;
  var pageLang = (root.lang || 'zh-CN').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  var isZh = pageLang === 'zh';

  /* ------------------------------------------------------------------ */
  /* 暗色模式                                                            */
  /* ------------------------------------------------------------------ */

  var themeBtn = document.querySelector('.theme-toggle');

  function themeLabel(theme) {
    if (theme === 'dark') return isZh ? '切换到浅色模式' : 'Switch to light mode';
    return isZh ? '切换暗色模式' : 'Toggle dark mode';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try {
        localStorage.setItem('sots-docs-theme', theme);
      } catch (e) {
        /* 隐私模式下忽略 */
      }
    }
    if (themeBtn) {
      var label = themeLabel(theme);
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
  }

  if (themeBtn) {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  // 用户未手动选择时，跟随系统主题变化
  try {
    if (!localStorage.getItem('sots-docs-theme') && window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onSchemeChange = function (e) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
      else if (mq.addListener) mq.addListener(onSchemeChange);
    }
  } catch (e) {
    /* 忽略不支持的环境 */
  }

  /* ------------------------------------------------------------------ */
  /* 全局搜索                                                            */
  /* ------------------------------------------------------------------ */

  var overlay = document.getElementById('global-search');
  var gsInput = overlay ? overlay.querySelector('.gs-input') : null;
  var gsResults = overlay ? overlay.querySelector('.gs-results') : null;
  var gsCount = overlay ? overlay.querySelector('.gs-count') : null;
  var gsChips = overlay ? Array.prototype.slice.call(overlay.querySelectorAll('.gs-chip')) : [];
  var records = window.__DOC_SEARCH__ || [];
  var scope = 'current';
  var activeIndex = -1;
  var lastFocus = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeReg(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlight(text, terms) {
    var out = esc(text);
    if (!terms.length) return out;
    var re = new RegExp('(' + terms.map(escapeReg).join('|') + ')', 'gi');
    return out.replace(re, '<mark>$1</mark>');
  }

  function snippetFor(text, terms) {
    var lower = text.toLowerCase();
    var idx = -1;
    for (var i = 0; i < terms.length; i++) {
      var pos = lower.indexOf(terms[i]);
      if (pos !== -1 && (idx === -1 || pos < idx)) idx = pos;
    }
    var start = Math.max(0, idx - 50);
    var end = Math.min(text.length, start + 190);
    return (start > 0 ? '…' : '') + highlight(text.slice(start, end), terms);
  }

  // 结果链接：同语言同目录用相对文件名，跨语言/首页补上语言目录
  function linkFor(lang, pageId, anchor) {
    var dir = location.pathname.replace(/[^/]*$/, '');
    var inLangDir = /\/(zh|en)\/$/.test(dir);
    var base = inLangDir ? (lang === pageLang ? '' : '../' + lang + '/') : lang + '/';
    return base + pageId + '.html' + (anchor ? '#' + encodeURIComponent(anchor) : '');
  }

  function isOpen() {
    return Boolean(overlay) && !overlay.hidden;
  }

  function hitEls() {
    return gsResults ? Array.prototype.slice.call(gsResults.querySelectorAll('.gs-hit')) : [];
  }

  function setActive(next) {
    var items = hitEls();
    if (!items.length) return;
    if (activeIndex >= 0 && items[activeIndex]) items[activeIndex].classList.remove('active');
    activeIndex = (next + items.length) % items.length;
    items[activeIndex].classList.add('active');
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  function renderHint() {
    if (!gsResults) return;
    gsResults.innerHTML =
      '<div class="gs-empty">' +
      (isZh ? '输入关键词开始搜索，支持多关键词（空格分隔）' : 'Type to search; separate multiple keywords with spaces') +
      '</div>';
    if (gsCount) gsCount.textContent = '';
    activeIndex = -1;
  }

  function renderGroups(hits, terms) {
    var groups = [];
    var index = {};
    for (var i = 0; i < hits.length; i++) {
      var hit = hits[i];
      var key = hit.record.l + ':' + hit.record.p;
      if (!index[key]) {
        index[key] = { record: hit.record, items: [], total: 0 };
        groups.push(index[key]);
      }
      index[key].total += 1;
      if (index[key].items.length < 3) index[key].items.push(hit.record);
    }

    var shownGroups = groups.slice(0, 10);
    var html = shownGroups
      .map(function (group) {
        var head =
          '<a class="gs-group-head" href="' +
          esc(linkFor(group.record.l, group.record.p, '')) +
          '"><strong>' +
          esc(group.record.t) +
          '</strong><span>' +
          esc(group.record.g) +
          ' · ' +
          (isZh ? group.total + ' 条匹配' : group.total + ' matches') +
          '</span></a>';
        var items = group.items
          .map(function (record) {
            return (
              '<a class="gs-hit" role="option" href="' +
              esc(linkFor(record.l, record.p, record.a)) +
              '"><span class="gs-hit-sec">' +
              highlight(record.h, terms) +
              '</span><span class="gs-hit-snippet">' +
              snippetFor(record.x, terms) +
              '</span></a>'
            );
          })
          .join('');
        return '<div class="gs-group">' + head + items + '</div>';
      })
      .join('');

    gsResults.innerHTML = html || '<div class="gs-empty">' + (isZh ? '没有找到匹配内容' : 'No matches found') + '</div>';
    activeIndex = -1;
  }

  function search() {
    if (!gsInput || !gsResults) return;
    var query = gsInput.value.trim().toLowerCase();
    if (!query) {
      renderHint();
      return;
    }

    var terms = query.split(/\s+/).filter(Boolean);
    var pool = records.filter(function (r) {
      return scope === 'all' || r.l === pageLang;
    });

    var hits = [];
    for (var i = 0; i < pool.length; i++) {
      var r = pool[i];
      var head = (r.h || '').toLowerCase();
      var title = (r.t || '').toLowerCase();
      var body = (r.x || '').toLowerCase();
      var haystack = title + ' ' + head + ' ' + body;

      var matched = true;
      for (var t = 0; t < terms.length; t++) {
        if (haystack.indexOf(terms[t]) === -1) {
          matched = false;
          break;
        }
      }
      if (!matched) continue;

      var score = 0;
      for (var k = 0; k < terms.length; k++) {
        var term = terms[k];
        if (head.indexOf(term) !== -1) score += 14;
        if (title.indexOf(term) !== -1) score += 7;
        score += Math.min(body.split(term).length - 1, 6);
      }
      if (!r.a) score += 1;
      hits.push({ record: r, score: score });
    }

    hits.sort(function (a, b) {
      return b.score - a.score;
    });

    if (gsCount) {
      gsCount.textContent = hits.length
        ? isZh
          ? hits.length + ' 条结果'
          : hits.length + ' results'
        : isZh
          ? '无匹配'
          : 'No matches';
    }
    renderGroups(hits, terms);
  }

  function updateChips() {
    gsChips.forEach(function (chip) {
      chip.classList.toggle('is-on', chip.getAttribute('data-scope') === scope);
    });
  }

  function openSearch() {
    if (!overlay) return;
    if (isOpen()) {
      gsInput.focus();
      gsInput.select();
      return;
    }
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('gs-open');
    gsInput.value = '';
    activeIndex = -1;
    updateChips();
    renderHint();
    gsInput.focus();
  }

  function closeSearch() {
    if (!isOpen()) return;
    overlay.hidden = true;
    document.body.classList.remove('gs-open');
    if (lastFocus && lastFocus.focus) {
      try {
        lastFocus.focus();
      } catch (e) {
        /* 忽略无法恢复焦点的情况 */
      }
    }
  }

  if (overlay) {
    Array.prototype.slice.call(document.querySelectorAll('[data-search-open]')).forEach(function (btn) {
      btn.addEventListener('click', openSearch);
    });
    Array.prototype.slice.call(overlay.querySelectorAll('[data-search-close]')).forEach(function (el) {
      el.addEventListener('click', closeSearch);
    });

    gsInput.addEventListener('input', search);
    gsInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(activeIndex + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Enter') {
        var items = hitEls();
        var target = items[activeIndex >= 0 ? activeIndex : 0];
        if (target) {
          e.preventDefault();
          location.href = target.getAttribute('href');
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    });

    gsChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        scope = chip.getAttribute('data-scope');
        updateChips();
        if (gsInput.value.trim()) search();
        else renderHint();
        gsInput.focus();
      });
    });

    // 点击结果后收起面板（随后跳转）
    gsResults.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.gs-hit, .gs-group-head')) closeSearch();
    });
  }

  // 快捷键：Ctrl/Cmd+K、/ 打开；Esc 关闭
  document.addEventListener('keydown', function (e) {
    var typing = /^(input|textarea|select)$/i.test((document.activeElement || {}).tagName || '');
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      openSearch();
    } else if (e.key === '/' && !typing && !isOpen()) {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && isOpen()) {
      closeSearch();
    }
  });

  /* ------------------------------------------------------------------ */
  /* 目录导航：滚动高亮（同时覆盖右侧目录与窄屏折叠目录）                 */
  /* ------------------------------------------------------------------ */

  var tocAnchors = Array.prototype.slice.call(
    document.querySelectorAll('.toc a[href^="#"], .toc-inline a[href^="#"]'),
  );
  if (!tocAnchors.length) return;

  var anchorsById = {};
  var idOrder = [];
  tocAnchors.forEach(function (a) {
    var id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!anchorsById[id]) {
      anchorsById[id] = [];
      idOrder.push(id);
    }
    anchorsById[id].push(a);
  });

  var currentId = null;
  var ticking = false;

  function keepTocItemVisible(anchor) {
    var box = anchor.closest ? anchor.closest('.toc') : null;
    if (!box) return;
    var linkRect = anchor.getBoundingClientRect();
    var boxRect = box.getBoundingClientRect();
    if (linkRect.top < boxRect.top + 8) box.scrollTop -= boxRect.top + 8 - linkRect.top;
    else if (linkRect.bottom > boxRect.bottom - 8) box.scrollTop += linkRect.bottom - boxRect.bottom + 8;
  }

  function updateActiveHeading() {
    ticking = false;
    var probe = 96;
    var active = idOrder[0];

    for (var i = 0; i < idOrder.length; i++) {
      var el = document.getElementById(idOrder[i]);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= probe) active = idOrder[i];
      else break;
    }

    // 到底部时高亮最后一节
    if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 8) {
      active = idOrder[idOrder.length - 1];
    }

    if (active === currentId) return;
    if (currentId && anchorsById[currentId]) {
      anchorsById[currentId].forEach(function (a) {
        a.classList.remove('active');
      });
    }
    currentId = active;
    var anchors = anchorsById[active] || [];
    anchors.forEach(function (a) {
      a.classList.add('active');
    });
    if (anchors[0]) keepTocItemVisible(anchors[0]);
  }

  function scheduleUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateActiveHeading);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', function () {
    setTimeout(updateActiveHeading, 60);
  });
  updateActiveHeading();
})();
