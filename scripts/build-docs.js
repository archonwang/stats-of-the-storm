#!/usr/bin/env node
/**
 * 将 docs 下的 Markdown 文档构建为统一风格的静态 HTML 文档站。
 *
 * 用法：
 *   node scripts/build-docs.js
 *
 * 输出：
 *   docs/html/index.html      文档中心首页
 *   docs/html/zh/*.html       中文文档
 *   docs/html/en/*.html       英文文档
 *   docs/html/assets/*        统一样式与交互脚本
 *
 * 说明：不依赖任何第三方包，自带一个覆盖本项目文档所需的 Markdown 子集渲染器。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'html');
const ASSETS_SRC = path.join(__dirname, 'docs-assets');

const PAGES = [
  // ---------- 中文 ----------
  {
    lang: 'zh',
    id: 'readme',
    src: 'README.zh-CN.md',
    title: '项目总览',
    group: '入门与总览',
    desc: '安装、开发环境、功能详解、常见问题与第三方库。',
  },
  {
    lang: 'zh',
    id: 'requirements',
    src: 'docs/business-requirements.md',
    title: '业务需求说明',
    group: '入门与总览',
    desc: '产品定位、用户角色、业务场景、功能清单、业务规则与验收口径。',
  },
  {
    lang: 'zh',
    id: 'architecture',
    src: 'docs/function-architecture.md',
    title: '功能架构说明',
    group: '入门与总览',
    desc: '运行架构、数据模型、模块职责、核心流程与架构约束。',
  },
  {
    lang: 'zh',
    id: 'overview',
    src: 'docs/zh-CN/README.md',
    title: '文档索引',
    group: '入门与总览',
    desc: '全部中文文档的分类索引、术语约定与阅读顺序。',
  },
  {
    lang: 'zh',
    id: 'parser',
    src: 'docs/zh-CN/parser.md',
    title: '解析录像',
    group: '使用指南',
    desc: '设置录像目录、扫描解析、导入集与上传开关。',
  },
  {
    lang: 'zh',
    id: 'collections',
    src: 'docs/zh-CN/collections.md',
    title: '使用集合',
    group: '使用指南',
    desc: '把对局划分到集合，切换统计范围与导入归集。',
  },
  {
    lang: 'zh',
    id: 'teams',
    src: 'docs/zh-CN/teams.md',
    title: '创建战队',
    group: '使用指南',
    desc: '战队的统计口径与两种建队方式。',
  },
  {
    lang: 'zh',
    id: 'filters',
    src: 'docs/zh-CN/filters.md',
    title: '使用筛选器',
    group: '使用指南',
    desc: '按模式、地图、补丁、日期、英雄与战队筛选数据。',
  },
  {
    lang: 'zh',
    id: 'alias',
    src: 'docs/zh-CN/alias.md',
    title: '使用别名',
    group: '使用指南',
    desc: '合并同一选手多个账号的统计。',
  },
  {
    lang: 'zh',
    id: 'external-db',
    src: 'docs/zh-CN/external-db.md',
    title: '外部数据库',
    group: '使用指南',
    desc: '加载他人数据库、缓存对比基线与目录结构要求。',
  },
  {
    lang: 'zh',
    id: 'uninstall',
    src: 'docs/zh-CN/uninstall.md',
    title: '彻底卸载',
    group: '使用指南',
    desc: '卸载应用并清理残留的用户数据。',
  },
  {
    lang: 'zh',
    id: 'stat-defs',
    src: 'docs/zh-CN/stat-defs.md',
    title: '统计项定义',
    group: '参考资料',
    desc: '每个统计项的含义、计算方式、使用场景与展示位置。',
  },
  {
    lang: 'zh',
    id: 'replay-data',
    src: 'docs/zh-CN/hots-replay-data.md',
    title: '录像文件格式参考',
    group: '参考资料',
    desc: '回放容器、字段位置、Tracker/Message/Game 事件与地图机制解析。',
  },

  // ---------- English ----------
  {
    lang: 'en',
    id: 'readme',
    src: 'README.md',
    title: 'Project Overview',
    group: 'Getting Started',
    desc: 'Installation, development setup, features and FAQ.',
  },
  {
    lang: 'en',
    id: 'overview',
    src: 'docs/README.md',
    title: 'Documentation Index',
    group: 'Getting Started',
    desc: 'Feature tour and links to every guide.',
  },
  {
    lang: 'en',
    id: 'parser',
    src: 'docs/parser.md',
    title: 'Replay Parser',
    group: 'Guides',
    desc: 'Replay folder setup, scanning, import sets and uploads.',
  },
  {
    lang: 'en',
    id: 'collections',
    src: 'docs/collections.md',
    title: 'Collections',
    group: 'Guides',
    desc: 'Split matches into collections and switch scopes.',
  },
  {
    lang: 'en',
    id: 'teams',
    src: 'docs/teams.md',
    title: 'Teams',
    group: 'Guides',
    desc: 'Team matching rules and how to create a team.',
  },
  {
    lang: 'en',
    id: 'filters',
    src: 'docs/filters.md',
    title: 'Filters',
    group: 'Guides',
    desc: 'Mode, map, patch, date, hero and team filters.',
  },
  {
    lang: 'en',
    id: 'alias',
    src: 'docs/alias.md',
    title: 'Aliases',
    group: 'Guides',
    desc: 'Combine stats across multiple accounts.',
  },
  {
    lang: 'en',
    id: 'external-db',
    src: 'docs/external-db.md',
    title: 'External Databases',
    group: 'Guides',
    desc: 'Load shared databases and cache comparison baselines.',
  },
  {
    lang: 'en',
    id: 'uninstall',
    src: 'docs/uninstall.md',
    title: 'Uninstalling',
    group: 'Guides',
    desc: 'Remove the app and its leftover user data.',
  },
  {
    lang: 'en',
    id: 'stat-defs',
    src: 'docs/stat-defs.md',
    title: 'Stat Definitions',
    group: 'Reference',
    desc: 'Meaning, calculation and usage of every statistic.',
  },
  {
    lang: 'en',
    id: 'replay-data',
    src: 'docs/hots-replay-data.md',
    title: 'Replay Data Reference',
    group: 'Reference',
    desc: 'Containers, fields, tracker events and map objectives.',
  },
];

const LANG_META = {
  zh: { label: '中文', htmlLang: 'zh-CN', site: 'Stats of the Storm 文档中心', docs: '文档' },
  en: { label: 'English', htmlLang: 'en', site: 'Stats of the Storm Docs', docs: 'Documentation' },
};

// 源文件 → { lang, id }，用于把 Markdown 内部链接改写到 HTML
const PAGE_BY_SRC = {};
for (const p of PAGES) PAGE_BY_SRC[p.src] = { lang: p.lang, id: p.id };

/* ------------------------------------------------------------------ */
/* 工具函数                                                            */
/* ------------------------------------------------------------------ */

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function slugify(text) {
  return String(text)
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function splitHash(href) {
  const i = href.indexOf('#');
  if (i === -1) return [href, ''];
  return [href.slice(0, i), href.slice(i)];
}

/* ------------------------------------------------------------------ */
/* 行内渲染                                                            */
/* ------------------------------------------------------------------ */

function renderInline(text, ctx) {
  const stash = [];
  const keep = (html) => `\u0000${stash.push(html) - 1}\u0000`;

  let s = text;

  // 1) 行内代码
  s = s.replace(/(`+)([\s\S]*?)\1/g, (m, ticks, code) => keep('<code>' + esc(code) + '</code>'));

  // 2) 行内原生 HTML（<a name>、<br> 等）
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => keep(m));

  // 3) 图片
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) =>
    keep('<img src="' + esc(rewriteHref(src, ctx)) + '" alt="' + esc(alt) + '">'),
  );

  // 4) 链接（链接文字中可能含有图片占位符）
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) =>
    keep('<a href="' + esc(rewriteHref(href, ctx)) + '">' + esc(txt) + '</a>'),
  );

  // 5) 转义剩余文本
  s = esc(s);

  // 6) 粗体 / 斜体 / 删除线
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^\w*])\*([^*\n]+)\*(?=[^\w*]|$)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^\w])_([^_\n]+)_(?=[^\w]|$)/g, '$1<em>$2</em>');

  // 7) 还原占位符（可能嵌套，循环直到稳定）
  let prev = null;
  while (prev !== s) {
    prev = s;
    s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[Number(i)]);
  }

  return s;
}

/* ------------------------------------------------------------------ */
/* 链接改写                                                            */
/* ------------------------------------------------------------------ */

function rewriteHref(href, ctx) {
  if (!href) return href;
  if (/^(https?:|mailto:|tel:|data:)/i.test(href)) return href;
  if (href.startsWith('#')) return href;

  const [rawPath, hash] = splitHash(href);
  if (!rawPath) return href;

  const srcAbs = path.join(ROOT, ctx.srcPath);
  const targetAbs = path.resolve(path.dirname(srcAbs), rawPath);
  const relRoot = path.relative(ROOT, targetAbs).split(path.sep).join('/');

  const page = PAGE_BY_SRC[relRoot];
  let url;
  if (page) {
    url = (page.lang === ctx.lang ? '' : '../' + page.lang + '/') + page.id + '.html';
  } else {
    const langDir = path.join(OUT, ctx.lang);
    url = path.relative(langDir, targetAbs).split(path.sep).join('/');
  }

  return url + hash;
}

/* ------------------------------------------------------------------ */
/* 块级渲染                                                            */
/* ------------------------------------------------------------------ */

const RE_FENCE = /^\s*(```|~~~)\s*([\w+-]*)\s*$/;
const RE_HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
const RE_HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const RE_TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function isBlockStart(line) {
  return (
    RE_FENCE.test(line) ||
    RE_HEADING.test(line) ||
    RE_LIST.test(line) ||
    RE_HR.test(line) ||
    /^>\s?/.test(line) ||
    /^\s*</.test(line)
  );
}

function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}

function renderMarkdown(md, ctx) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const usedIds = {};

  const uniqueId = (base) => {
    let id = base || 'section';
    let n = 2;
    while (usedIds[id]) id = base + '-' + n++;
    usedIds[id] = true;
    return id;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // 跳过本工具注入的语言导航行（页头已有切换器）
    if (/^>\s*(简体中文|English)\s*\|/.test(line)) {
      i++;
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    // 代码块
    const fence = line.match(RE_FENCE);
    if (fence) {
      const mark = fence[1];
      const lang = fence[2] || 'text';
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(mark)) {
        buf.push(lines[i]);
        i++;
      }
      i++; // 跳过结束围栏
      out.push(
        '<div class="codeblock"><span class="code-lang">' +
          esc(lang) +
          '</span><pre><code>' +
          esc(buf.join('\n')) +
          '</code></pre></div>',
      );
      continue;
    }

    // 水平线
    if (RE_HR.test(line)) {
      out.push('<hr>');
      i++;
      continue;
    }

    // 标题
    const h = line.match(RE_HEADING);
    if (h) {
      const level = h[1].length;
      const raw = h[2];
      const anchor = raw.match(/<a\s+name="([^"]+)"\s*><\/a>/);
      let text = raw.replace(/<a\s+name="[^"]+"\s*><\/a>/g, '').trim();
      const id = uniqueId(anchor ? anchor[1] : slugify(text));
      out.push(
        '<h' + level + ' id="' + esc(id) + '">' + renderInline(text, ctx) + '</h' + level + '>',
      );
      if (level === 2 || level === 3) {
        headings.push({
          id,
          level,
          text: text
            .replace(/`/g, '')
            .replace(/\*\*/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .trim(),
        });
      }
      i++;
      continue;
    }

    // 表格
    if (line.includes('|') && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1])) {
      const header = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      let html = '<div class="table-scroll"><table><thead><tr>';
      for (const cell of header) html += '<th>' + renderInline(cell, ctx) + '</th>';
      html += '</tr></thead><tbody>';
      for (const row of rows) {
        html += '<tr>';
        const width = Math.max(header.length, row.length);
        for (let c = 0; c < width; c++) html += '<td>' + renderInline(row[c] || '', ctx) + '</td>';
        html += '</tr>';
      }
      html += '</tbody></table></div>';
      out.push(html);
      continue;
    }

    // 引用
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      const inner = renderMarkdown(buf.join('\n'), ctx).html;
      out.push('<blockquote>' + inner + '</blockquote>');
      continue;
    }

    // 列表
    if (RE_LIST.test(line)) {
      const items = [];
      let inList = true;
      while (i < lines.length && inList) {
        const l = lines[i];
        if (!l.trim()) {
          // 后面还是列表项则继续，否则结束
          let j = i + 1;
          while (j < lines.length && !lines[j].trim()) j++;
          if (j < lines.length && RE_LIST.test(lines[j])) {
            i = j;
            continue;
          }
          break;
        }
        const m = l.match(RE_LIST);
        if (m) {
          items.push({ indent: m[1].replace(/\t/g, '  ').length, ordered: /\d/.test(m[2]), text: m[3] });
          i++;
        } else if (!isBlockStart(l) && items.length) {
          items[items.length - 1].text += '\n' + l.trim();
          i++;
        } else {
          inList = false;
        }
      }

      // 构建层级树：root 视为 level 0，子列表挂在上一级节点上
      const root = { level: 0, items: [] };
      const stack = [root];
      for (const item of items) {
        const level = Math.floor(item.indent / 2);
        const node = { ordered: item.ordered, text: item.text, children: [] };
        while (stack.length > 1 && level < stack[stack.length - 1].level) stack.pop();
        let cur = stack[stack.length - 1];
        if (level > cur.level && cur.items.length > 0) {
          const sub = { level, items: [] };
          cur.items[cur.items.length - 1].children.push(sub);
          stack.push(sub);
          cur = sub;
        }
        cur.items.push(node);
      }

      const renderList = (list) => {
        if (!list.length) return '';
        const tag = list[0].ordered ? 'ol' : 'ul';
        let html = '<' + tag + '>';
        for (const node of list) {
          html += '<li>' + renderInline(node.text, ctx);
          for (const sub of node.children) html += renderList(sub.items);
          html += '</li>';
        }
        return html + '</' + tag + '>';
      };
      out.push(renderList(root.items));
      continue;
    }

    // 段落
    const buf = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      buf.push(lines[i].trim());
      i++;
    }
    if (buf.length) {
      out.push('<p>' + renderInline(buf.join(' '), ctx) + '</p>');
    } else {
      // 防御：避免死循环
      out.push('<p>' + renderInline(lines[i].trim(), ctx) + '</p>');
      i++;
    }
  }

  return { html: out.join('\n'), headings };
}

/* ------------------------------------------------------------------ */
/* 页面模板                                                            */
/* ------------------------------------------------------------------ */

function themeToggle(isZh) {
  const label = isZh ? '切换暗色模式' : 'Toggle dark mode';
  return (
    '<button class="theme-toggle" type="button" aria-label="' +
    label +
    '" title="' +
    label +
    '">' +
    '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
    '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>' +
    '</button>'
  );
}

// 在首屏渲染前应用主题，避免闪白
const THEME_BOOT =
  '<script>(function(){try{var s=localStorage.getItem("sots-docs-theme");' +
  'var d=s?s==="dark":window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;' +
  'document.documentElement.setAttribute("data-theme",d?"dark":"light");}' +
  'catch(e){document.documentElement.setAttribute("data-theme","light");}})();</script>';

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

// 侧边栏中的搜索入口（点击或 Ctrl+K 打开全局面板）
function searchTrigger(isZh) {
  const label = isZh ? '搜索文档' : 'Search docs';
  return (
    '<button class="side-search-trigger" type="button" data-search-open aria-label="' +
    label +
    '">' +
    SEARCH_ICON +
    '<span>' +
    (isZh ? '搜索文档…' : 'Search docs…') +
    '</span><kbd>Ctrl K</kbd></button>'
  );
}

function searchButton(isZh) {
  const label = isZh ? '全局搜索' : 'Global search';
  return (
    '<button class="icon-button" type="button" data-search-open aria-label="' +
    label +
    '" title="' +
    label +
    ' (Ctrl+K)">' +
    SEARCH_ICON +
    '</button>'
  );
}

// 全局面板：跨文档检索，可切换当前语言 / 中英双语
function searchOverlay(isZh) {
  const t = isZh
    ? {
        title: '全局搜索',
        ph: '搜索标题、章节与正文…',
        cur: '中文文档',
        all: '中英双语',
        hint1: '↑↓ 选择',
        hint2: 'Enter 打开',
        hint3: 'Esc 关闭',
        empty: '输入关键词开始搜索，支持多关键词（空格分隔）',
      }
    : {
        title: 'Global search',
        ph: 'Search titles, sections and content…',
        cur: 'English docs',
        all: 'Both languages',
        hint1: '↑↓ to select',
        hint2: 'Enter to open',
        hint3: 'Esc to close',
        empty: 'Type to search; separate multiple keywords with spaces',
      };
  return `<div class="gs" id="global-search" hidden>
  <div class="gs-backdrop" data-search-close></div>
  <div class="gs-dialog" role="dialog" aria-modal="true" aria-label="${t.title}">
    <div class="gs-head">
      ${SEARCH_ICON}
      <input class="gs-input" type="search" autocomplete="off" spellcheck="false" placeholder="${t.ph}" aria-label="${t.ph}">
      <button class="gs-close" type="button" data-search-close aria-label="${isZh ? '关闭' : 'Close'}">Esc</button>
    </div>
    <div class="gs-filters">
      <button class="gs-chip is-on" type="button" data-scope="current">${t.cur}</button>
      <button class="gs-chip" type="button" data-scope="all">${t.all}</button>
      <span class="gs-count"></span>
    </div>
    <div class="gs-results" role="listbox"></div>
    <div class="gs-foot"><span>${t.hint1}</span><span>${t.hint2}</span><span>${t.hint3}</span></div>
  </div>
</div>`;
}

function navHtml(activePage) {
  const groups = [];
  for (const p of PAGES) {
    if (p.lang !== activePage.lang) continue;
    let g = groups.find((x) => x.name === p.group);
    if (!g) {
      g = { name: p.group, items: [] };
      groups.push(g);
    }
    g.items.push(p);
  }
  return groups
    .map(
      (g) =>
        '<div class="nav-group"><div class="nav-group-title">' +
        esc(g.name) +
        '</div>' +
        g.items
          .map(
            (p) =>
              '<a class="nav-link' +
              (p.id === activePage.id ? ' active' : '') +
              '" href="' +
              p.id +
              '.html">' +
              esc(p.title) +
              '</a>',
          )
          .join('') +
        '</div>',
    )
    .join('');
}

function langSwitch(activePage) {
  const otherLang = activePage.lang === 'zh' ? 'en' : 'zh';
  const otherPage = PAGES.find((p) => p.lang === otherLang && p.id === activePage.id);
  const zhItem =
    activePage.lang === 'zh'
      ? '<span class="on">中文</span>'
      : '<a href="../zh/' + activePage.id + '.html">中文</a>';
  const enItem =
    activePage.lang === 'en'
      ? '<span class="on">English</span>'
      : otherPage
        ? '<a href="../en/' + activePage.id + '.html">English</a>'
        : '<a href="../en/readme.html">English</a>';
  return '<div class="lang-switch">' + zhItem + enItem + '</div>';
}

// 组装两级目录树；标题过多时（如回放字段参考）只保留 h2，避免目录失控
function buildToc(headings) {
  const useSub = headings.length <= 40;
  const tree = [];
  let parent = null;
  for (const h of headings) {
    if (h.level === 2) {
      parent = { id: h.id, text: h.text, children: [] };
      tree.push(parent);
    } else if (h.level === 3 && useSub) {
      if (!parent) {
        parent = { id: h.id, text: h.text, children: [] };
        tree.push(parent);
      } else {
        parent.children.push({ id: h.id, text: h.text });
      }
    }
  }
  return tree;
}

function tocItems(tree) {
  return tree
    .map((node) => {
      let html = '<li><a href="#' + esc(node.id) + '">' + esc(node.text) + '</a>';
      if (node.children.length) {
        html +=
          '<ul class="toc-sub">' +
          node.children
            .map((child) => '<li><a href="#' + esc(child.id) + '">' + esc(child.text) + '</a></li>')
            .join('') +
          '</ul>';
      }
      return html + '</li>';
    })
    .join('');
}

// 同语言内按声明顺序生成上一篇 / 下一篇
function pagerHtml(page) {
  const isZh = page.lang === 'zh';
  const same = PAGES.filter((p) => p.lang === page.lang);
  const index = same.findIndex((p) => p.id === page.id);
  const prev = same[index - 1];
  const next = same[index + 1];
  const link = (target, dir) => {
    if (!target) return '<span class="pager-link ' + dir + ' empty"></span>';
    const label =
      dir === 'prev' ? (isZh ? '← 上一篇' : '← Previous') : isZh ? '下一篇 →' : 'Next →';
    return (
      '<a class="pager-link ' +
      dir +
      '" href="' +
      target.id +
      '.html"><span class="pager-label">' +
      label +
      '</span><span class="pager-title">' +
      esc(target.title) +
      '</span></a>'
    );
  };
  return (
    '<nav class="pager" aria-label="' +
    (isZh ? '文档翻页' : 'Pagination') +
    '">' +
    link(prev, 'prev') +
    link(next, 'next') +
    '</nav>'
  );
}

function pageHtml(page, body, headings) {
  const meta = LANG_META[page.lang];
  const isZh = page.lang === 'zh';
  const homeHref = isZh ? '../index.html' : '../en/index.html';
  const tree = buildToc(headings);
  const items = tree.length ? tocItems(tree) : '';
  const toc = tree.length
    ? '<nav class="toc"><div class="toc-title">' +
      (isZh ? '本页目录' : 'On this page') +
      '</div><ul class="toc-list">' +
      items +
      '</ul></nav>'
    : '';
  const inlineToc = tree.length
    ? '<details class="toc-inline"><summary>' +
      (isZh ? '本页目录' : 'On this page') +
      '</summary><ul class="toc-list">' +
      items +
      '</ul></details>'
    : '';

  // 移动端目录放在正文一级标题之后
  let content = body;
  if (inlineToc) {
    const cut = body.indexOf('</h1>');
    content = cut === -1 ? inlineToc + body : body.slice(0, cut + 5) + inlineToc + body.slice(cut + 5);
  }

  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)} · ${meta.site}</title>
<meta name="description" content="${esc(page.desc || page.title)}">
<link rel="stylesheet" href="../assets/doc.css">
${THEME_BOOT}
</head>
<body>
<div class="layout">
  <aside class="sidebar">
    <a class="brand" href="${homeHref}">
      <span class="brand-mark">S</span>
      <span class="brand-text">
        <span class="brand-name">Stats of the Storm</span>
        <span class="brand-sub">${esc(meta.docs)}</span>
      </span>
    </a>
    <div class="side-tools">
      ${searchTrigger(isZh)}
    </div>
    <nav class="side-nav">${navHtml(page)}</nav>
    <div class="side-foot">
      <div>v3.0.0 · Markdown</div>
      <div><a href="https://github.com/ebshimizu/stats-of-the-storm">GitHub</a></div>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <div class="crumbs">
        <a href="${homeHref}">${isZh ? '文档中心' : 'Docs Home'}</a><span class="sep">/</span>${esc(page.group)}<span class="sep">/</span><strong>${esc(page.title)}</strong>
      </div>
      ${searchButton(isZh)}
      ${themeToggle(isZh)}
      ${langSwitch(page)}
    </header>
    <div class="content-wrap">
      <article class="article">
        <div class="doc-meta">
          <span class="chip">${esc(meta.label)}</span>
          <span class="chip muted">${esc(page.group)}</span>
        </div>
${content}
        ${pagerHtml(page)}
        <footer class="doc-foot">
          <span>${isZh ? '源文件' : 'Source'} <code>${esc(page.src)}</code></span>
          <span>${isZh ? '运行' : 'Rebuild with'} <code>node scripts/build-docs.js</code></span>
        </footer>
      </article>
      ${toc}
    </div>
  </div>
</div>
${searchOverlay(isZh)}
<script src="../assets/search-index.js"></script>
<script src="../assets/doc.js"></script>
</body>
</html>
`;
}

function indexHtml(lang) {
  const isZh = lang === 'zh';
  const assetPrefix = isZh ? '' : '../';
  const cardPrefix = isZh ? 'zh/' : '';
  const groups = [];
  for (const p of PAGES) {
    if (p.lang !== lang) continue;
    let g = groups.find((x) => x.name === p.group);
    if (!g) {
      g = { name: p.group, items: [] };
      groups.push(g);
    }
    g.items.push(p);
  }

  const sections = groups
    .map(
      (g) =>
        '<div class="group-head"><h2>' +
        esc(g.name) +
        '</h2><span>' +
        g.items.length +
        (isZh ? ' 篇</span></div><div class="card-grid">' : ' docs</span></div><div class="card-grid">') +
        g.items
          .map(
            (p) =>
              '<a class="doc-card" href="' +
              cardPrefix +
              p.id +
              '.html"><h3>' +
              esc(p.title) +
              '</h3><p>' +
              esc(p.desc) +
              '</p><span class="file">' +
              esc(p.src) +
              '</span></a>',
          )
          .join('') +
        '</div>',
    )
    .join('');

  const total = PAGES.filter((p) => p.lang === lang).length;

  return `<!DOCTYPE html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${isZh ? 'Stats of the Storm 文档中心' : 'Stats of the Storm Docs'}</title>
<link rel="stylesheet" href="${assetPrefix}assets/doc.css">
${THEME_BOOT}
</head>
<body>
<div class="layout">
  <aside class="sidebar">
    <a class="brand" href="${isZh ? 'index.html' : '../index.html'}">
      <span class="brand-mark">S</span>
      <span class="brand-text">
        <span class="brand-name">Stats of the Storm</span>
        <span class="brand-sub">${isZh ? '文档中心' : 'Docs'}</span>
      </span>
    </a>
    <div class="side-tools">
      ${searchTrigger(isZh)}
    </div>
    <nav class="side-nav">
      <div class="nav-group"><div class="nav-group-title">${isZh ? '全部文档' : 'All docs'}</div>
        <a class="nav-link active" href="index.html">${isZh ? '文档中心' : 'Docs Home'}</a>
        ${PAGES.filter((p) => p.lang === lang)
          .map((p) => '<a class="nav-link" href="' + cardPrefix + p.id + '.html">' + esc(p.title) + '</a>')
          .join('\n        ')}
      </div>
      <div class="nav-group"><div class="nav-group-title">${isZh ? 'English' : '中文'}</div>
        <a class="nav-link" href="${isZh ? 'en/index.html' : '../index.html'}">${isZh ? 'English Docs' : '中文文档'}</a>
      </div>
    </nav>
    <div class="side-foot">
      <div>v3.0.0 · Markdown 构建</div>
      <div><a href="https://github.com/ebshimizu/stats-of-the-storm">GitHub 仓库</a></div>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <div class="crumbs"><strong>${isZh ? '文档中心' : 'Docs Home'}</strong><span class="sep">/</span>${isZh ? '全部文档' : 'All docs'}</div>
      ${searchButton(isZh)}
      ${themeToggle(isZh)}
      <div class="lang-switch">
        ${isZh ? '<span class="on">中文</span><a href="en/index.html">English</a>' : '<a href="../index.html">中文</a><span class="on">English</span>'}
      </div>
    </header>
    <section class="hero">
      <h1>${isZh ? 'Stats of the Storm 文档' : 'Stats of the Storm Docs'}</h1>
      <p class="lead">${
        isZh
          ? '《风暴英雄》战绩统计工具的业务需求、功能架构与使用手册。全部内容由 <code>docs/</code> 下的 Markdown 源文件构建生成，样式与导航统一。'
          : 'Business requirements, architecture and user guides for the Heroes of the Storm stat tracker. Every page is built from the Markdown sources under <code>docs/</code> with shared styling and navigation.'
      }</p>
      <div class="hero-meta">
        <span class="chip">${total} ${isZh ? '篇文档' : 'documents'}</span>
        <span class="chip muted">${isZh ? 'Markdown 源文件' : 'Markdown sources'}</span>
        <span class="chip muted">v3.0.0</span>
      </div>
    </section>
    ${sections}
    <div class="build-note">
      ${isZh ? '重新生成：在仓库根目录执行 <code>node scripts/build-docs.js</code>。源文件位于 <code>README.zh-CN.md</code>、<code>docs/</code> 与 <code>docs/zh-CN/</code>。' : 'Rebuild with <code>node scripts/build-docs.js</code> from the repository root. Sources live in <code>README.md</code> and <code>docs/</code>.'}
    </div>
  </div>
</div>
${searchOverlay(isZh)}
<script src="${assetPrefix}assets/search-index.js"></script>
<script src="${assetPrefix}assets/doc.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* 搜索索引                                                            */
/* ------------------------------------------------------------------ */

function stripHtml(html) {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// 按 h2/h3 把正文切分为可检索片段，块级标签之前的位置归属上一节
function buildSearchRecords(page, bodyHtml) {
  const headingRe = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
  const marks = [];
  let m;
  while ((m = headingRe.exec(bodyHtml))) {
    marks.push({ id: m[2], text: stripHtml(m[3]), start: m.index, end: m.index + m[0].length });
  }

  const chunks = [];
  let cursor = 0;
  let current = { heading: page.title, anchor: '' };
  for (const mark of marks) {
    chunks.push({ ...current, text: bodyHtml.slice(cursor, mark.start) });
    current = { heading: mark.text, anchor: mark.id };
    cursor = mark.end;
  }
  chunks.push({ ...current, text: bodyHtml.slice(cursor) });

  return chunks
    .map((chunk) => ({
      p: page.id,
      l: page.lang,
      g: page.group,
      t: page.title,
      h: chunk.heading,
      a: chunk.anchor,
      x: stripHtml(chunk.text).slice(0, 8000),
    }))
    .filter((record) => record.x.length > 12 || record.a);
}

/* ------------------------------------------------------------------ */
/* 构建                                                                */
/* ------------------------------------------------------------------ */

function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  for (const dir of ['zh', 'en']) fs.mkdirSync(path.join(OUT, dir), { recursive: true });

  for (const file of ['doc.css', 'doc.js']) {
    fs.copyFileSync(path.join(ASSETS_SRC, file), path.join(OUT, 'assets', file));
  }

  let built = 0;
  const searchIndex = [];
  for (const page of PAGES) {
    const srcPath = path.join(ROOT, page.src);
    if (!fs.existsSync(srcPath)) {
      console.warn('[skip] 源文件不存在：' + page.src);
      continue;
    }
    const md = fs
      .readFileSync(srcPath, 'utf8')
      // 英文文档使用 Jekyll 的 absolute_url 图片语法，构建时转为站点绝对地址
      .replace(/\{\{\s*"([^"]+)"\s*\|\s*absolute_url\s*\}\}/g, 'https://ebshimizu.github.io/stats-of-the-storm$1');
    const ctx = { lang: page.lang, srcPath: page.src };
    const { html, headings } = renderMarkdown(md, ctx);
    fs.writeFileSync(path.join(OUT, page.lang, page.id + '.html'), pageHtml(page, html, headings), 'utf8');
    searchIndex.push(...buildSearchRecords(page, html));
    built++;
  }

  // 以 JS 文件提供索引，便于通过 file:// 直接打开时也能检索（fetch 在 file:// 下会被拦截）
  const payload = JSON.stringify(searchIndex)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  fs.writeFileSync(
    path.join(OUT, 'assets', 'search-index.js'),
    '/* 由 scripts/build-docs.js 自动生成，请勿手动修改 */\nwindow.__DOC_SEARCH__ = ' + payload + ';\n',
    'utf8',
  );

  fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml('zh'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'en', 'index.html'), indexHtml('en'), 'utf8');

  console.log(
    '文档构建完成：' +
      built +
      ' 页 + 首页，检索片段 ' +
      searchIndex.length +
      ' 条 → ' +
      path.relative(ROOT, OUT),
  );
}

main();
