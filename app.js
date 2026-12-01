(function () {
  'use strict';

  var NAV = window.PHYSREF_NAV || [];
  var body = document.body;
  var ROOT = body.getAttribute('data-root') || './';
  var CURRENT = body.getAttribute('data-topic') || '';
  var REPO_URL = 'https://github.com/baranyerlikaya/Ema';
  var STORE_KEY = 'physref.open-sections';

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] == null) continue;
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function href(file) { return ROOT + file; }

  var TOPICS = [];
  NAV.forEach(function (section) {
    section.topics.forEach(function (t) { TOPICS.push({ topic: t, section: section }); });
  });
  var CURRENT_ENTRY = null;
  for (var ci = 0; ci < TOPICS.length; ci++) if (TOPICS[ci].topic.id === CURRENT) CURRENT_ENTRY = TOPICS[ci];

  function loadOpen() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  }
  function saveOpen(ids) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(ids)); } catch (e) {}
  }

  var ICON_CHEVRON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_MENU = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  var ICON_SEARCH = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  function buildHeader() {
    var mount = document.getElementById('site-header');
    if (!mount) return;
    var menuBtn = el('button', {
      class: 'icon-btn menu-btn', type: 'button',
      'aria-label': 'Open topics', 'aria-controls': 'sidebar', 'aria-expanded': 'false',
      html: ICON_MENU
    });
    var header = el('header', { class: 'topbar' }, [
      el('div', { class: 'topbar-inner' }, [
        menuBtn,
        el('a', { class: 'logo', href: ROOT + 'index.html', text: 'Newt' }),
        el('nav', { class: 'topbar-links', 'aria-label': 'Site' }, [
          el('a', { href: ROOT + 'index.html#sections', text: 'Mechanics' }),
          el('a', { href: ROOT + 'playground.html', text: 'Playground' }),
          el('a', { href: ROOT + 'sources.html', text: 'Sources' })
        ]),
        el('div', { class: 'topbar-right' }, [
          el('a', { class: 'topbar-link', href: REPO_URL, text: 'GitHub' })
        ])
      ])
    ]);
    mount.replaceWith(header);
    menuBtn.addEventListener('click', function () { setDrawer(true); });
  }

  var sidebarEl, scrollEl, treeEl, glideEl, overlayEl, searchInput, clearBtn, emptyMsg;
  var SCROLL_KEY = 'physref.sidebar-scroll';
  var SMOOTH = 'cubic-bezier(0.32, 0.72, 0, 1)';
  var EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
  var EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function isRemembered(sectionId) {
    return loadOpen().indexOf(sectionId) !== -1 || !!(CURRENT_ENTRY && CURRENT_ENTRY.section.id === sectionId);
  }

  function setSectionOpen(sec, open, animate) {
    var panel = sec.querySelector('.tree-panel');
    var wasOpen = sec.classList.contains('is-open');
    var from = panel.getBoundingClientRect().height;
    if (panel._anim) { panel._anim.cancel(); panel._anim = null; }

    sec.classList.toggle('is-open', open);
    sec.querySelector('.tree-toggle').setAttribute('aria-expanded', String(open));
    if (open) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');

    if (!animate || reduceMotion || !panel.animate || wasOpen === open) return;
    var to = open ? panel.scrollHeight : 0;
    panel._anim = panel.animate(
      [{ height: from + 'px' }, { height: to + 'px' }],
      { duration: open ? 460 : 340, easing: open ? SMOOTH : EASE_IN_OUT }
    );
    panel._anim.onfinish = function () { panel._anim = null; };

    if (open) {
      var rows = panel.querySelectorAll('li:not([hidden])');
      for (var i = 0; i < rows.length; i++) {
        rows[i].animate(
          [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 420, delay: Math.min(i * 30, 240), easing: SMOOTH, fill: 'backwards' }
        );
      }
    } else {
      panel.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: EASE_IN });
    }
    hideGlide();
  }

  var glideTarget = null, glideFrame = 0;

  function placeGlide(target, instant) {
    var r = target.getBoundingClientRect(), t = treeEl.getBoundingClientRect();
    if (instant) glideEl.classList.add('is-instant');
    glideEl.style.transform = 'translate(' + (r.left - t.left) + 'px,' + (r.top - t.top) + 'px)';
    glideEl.style.width = r.width + 'px';
    glideEl.style.height = r.height + 'px';
    if (instant) { glideEl.getBoundingClientRect(); glideEl.classList.remove('is-instant'); }
    glideEl.classList.add('is-on');
  }

  function hideGlide() {
    glideTarget = null;
    if (glideEl) glideEl.classList.remove('is-on');
  }

  function onPointerOver(e) {
    var target = e.target.closest('a.tree-link:not(.is-active), .tree-toggle');
    if (!target || !treeEl.contains(target)) { hideGlide(); return; }
    if (target === glideTarget) return;
    var wasOn = glideEl.classList.contains('is-on');
    glideTarget = target;
    placeGlide(target, !wasOn);
  }

  function followGlide() {
    if (!glideTarget || glideFrame) return;
    glideFrame = requestAnimationFrame(function () {
      glideFrame = 0;
      if (glideTarget) placeGlide(glideTarget, true);
    });
  }

  function buildSidebar() {
    var mount = document.getElementById('site-sidebar');
    if (!mount) return;

    searchInput = el('input', {
      type: 'search', id: 'sidebar-search', class: 'search-input',
      placeholder: 'Search', autocomplete: 'off', spellcheck: 'false',
      'aria-label': 'Search topics'
    });
    clearBtn = el('button', { class: 'search-clear', type: 'button', 'aria-label': 'Clear search', hidden: '', html: ICON_CLOSE });

    glideEl = el('div', { class: 'tree-glide', 'aria-hidden': 'true' });
    treeEl = el('div', { class: 'tree' }, [glideEl]);

    NAV.forEach(function (section, si) {
      var listId = 'tree-' + section.id;
      var ready = section.topics.filter(function (t) { return t.status === 'ready'; }).length;
      var toggle = el('button', { class: 'tree-toggle', type: 'button', 'aria-controls': listId }, [
        el('span', { class: 'tree-num', text: String(si + 1) }),
        el('span', { class: 'tree-title', text: section.title }),
        el('span', { class: 'tree-count', 'aria-label': ready + ' of ' + section.topics.length + ' ready', text: ready + '/' + section.topics.length }),
        el('span', { class: 'tree-chevron', html: ICON_CHEVRON })
      ]);
      var list = el('ul', { class: 'tree-list', id: listId });

      section.topics.forEach(function (t, ti) {
        var num = el('span', { class: 'tree-num', text: (si + 1) + '.' + (ti + 1) });
        var label = el('span', { class: 'tree-link-text', text: t.title });
        var item;
        if (t.status === 'ready') {
          item = el('a', { class: 'tree-link', href: href(t.file) }, [num, label]);
          if (t.id === CURRENT) { item.classList.add('is-active'); item.setAttribute('aria-current', 'page'); }
        } else {
          item = el('span', { class: 'tree-link is-soon', 'aria-disabled': 'true' }, [num, label, el('span', { class: 'tree-soon', text: 'soon' })]);
        }
        list.appendChild(el('li', { 'data-title': t.title }, [item]));
      });

      var sec = el('div', { class: 'tree-section', 'data-section': section.id }, [
        toggle,
        el('div', { class: 'tree-panel' }, [list])
      ]);
      setSectionOpen(sec, isRemembered(section.id), false);

      toggle.addEventListener('click', function () {
        var nowOpen = !sec.classList.contains('is-open');
        setSectionOpen(sec, nowOpen, true);
        if (searchInput.value) return;
        var ids = loadOpen().filter(function (id) { return id !== section.id; });
        if (nowOpen) ids.push(section.id);
        saveOpen(ids);
      });

      treeEl.appendChild(sec);
    });

    emptyMsg = el('p', { class: 'tree-empty', hidden: '', text: 'No matching topics' });

    scrollEl = el('div', { class: 'sidebar-scroll' }, [treeEl, emptyMsg]);
    sidebarEl = el('aside', { class: 'sidebar', id: 'sidebar', 'aria-label': 'Topics', tabindex: '-1' }, [
      el('div', { class: 'sidebar-inner' }, [
        el('div', { class: 'sidebar-head' }, [
          el('a', { class: 'sidebar-brand', href: ROOT + 'index.html', text: 'Newt' }),
          el('button', { class: 'drawer-close', type: 'button', 'aria-label': 'Close topics', html: ICON_CLOSE })
        ]),
        el('div', { class: 'search' }, [
          el('span', { class: 'search-icon', html: ICON_SEARCH }),
          searchInput,
          el('kbd', { class: 'search-key', text: '/' }),
          clearBtn
        ]),
        scrollEl
      ])
    ]);
    overlayEl = el('div', { class: 'drawer-overlay', 'aria-hidden': 'true' });

    mount.replaceWith(sidebarEl);
    sidebarEl.after(overlayEl);

    if (canHover) {
      treeEl.addEventListener('pointerover', onPointerOver);
      treeEl.addEventListener('pointerleave', hideGlide);
      treeEl.addEventListener('pointermove', followGlide);
      scrollEl.addEventListener('scroll', followGlide, { passive: true });
    }

    searchInput.addEventListener('input', function () { filterTree(searchInput.value); });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && searchInput.value) { e.stopPropagation(); clearSearch(); }
      if (e.key === 'Enter') {
        var first = scrollEl.querySelector('li:not([hidden]) a.tree-link');
        if (first) first.click();
      }
    });
    clearBtn.addEventListener('click', function () { clearSearch(); searchInput.focus(); });
    sidebarEl.querySelector('.drawer-close').addEventListener('click', function () { setDrawer(false); });
    overlayEl.addEventListener('click', function () { setDrawer(false); });

    var saved = null;
    try { saved = sessionStorage.getItem(SCROLL_KEY); } catch (e) {}
    var active = scrollEl.querySelector('.is-active');
    if (saved !== null) scrollEl.scrollTop = +saved;
    if (active) {
      var a = active.getBoundingClientRect(), s = scrollEl.getBoundingClientRect();
      if (saved === null || a.top < s.top || a.bottom > s.bottom) {
        scrollEl.scrollTop += a.top - s.top - (s.height - a.height) / 2;
      }
    }
    window.addEventListener('pagehide', function () {
      try { sessionStorage.setItem(SCROLL_KEY, String(scrollEl.scrollTop)); } catch (e) {}
    });

  }

  function clearSearch() {
    searchInput.value = '';
    filterTree('');
  }

  function highlight(span, text, q) {
    var i = q ? text.toLowerCase().indexOf(q) : -1;
    if (i === -1) { span.textContent = text; return; }
    span.textContent = '';
    span.appendChild(document.createTextNode(text.slice(0, i)));
    span.appendChild(el('mark', { text: text.slice(i, i + q.length) }));
    span.appendChild(document.createTextNode(text.slice(i + q.length)));
  }

  function fadeIn(node) {
    if (reduceMotion || !node.animate) return;
    node.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: SMOOTH });
  }

  function filterTree(query) {
    var q = query.trim().toLowerCase();
    var anyVisible = false;
    clearBtn.hidden = !query;
    hideGlide();
    sidebarEl.querySelectorAll('.tree-section').forEach(function (sec) {
      var title = sec.querySelector('.tree-title');
      var sectionMatch = !!q && title.textContent.toLowerCase().indexOf(q) !== -1;
      var hits = 0;
      highlight(title, title.textContent, sectionMatch ? q : '');
      sec.querySelectorAll('li').forEach(function (li) {
        var text = li.getAttribute('data-title');
        var own = !!q && text.toLowerCase().indexOf(q) !== -1;
        var match = !q || sectionMatch || own;
        var appearing = match && li.hidden;
        li.hidden = !match;
        highlight(li.querySelector('.tree-link-text'), text, own ? q : '');
        if (appearing && sec.classList.contains('is-open')) fadeIn(li);
        if (match) hits++;
      });
      var secAppearing = sec.hidden && !(q && hits === 0);
      sec.hidden = !!q && hits === 0;
      if (secAppearing) fadeIn(sec);
      setSectionOpen(sec, q ? hits > 0 : isRemembered(sec.getAttribute('data-section')), !q);
      if (hits) anyVisible = true;
    });
    emptyMsg.hidden = anyVisible;
    if (q) scrollEl.scrollTop = 0;
  }

  var lastFocus = null;

  function setDrawer(open, focusSearch) {
    if (!sidebarEl) return;
    var btn = document.querySelector('.menu-btn');
    body.classList.toggle('drawer-open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (open) {
      lastFocus = document.activeElement;
      (focusSearch ? searchInput : sidebarEl).focus({ preventScroll: true });
      if (reduceMotion || !sidebarEl.animate) return;
      var rows = sidebarEl.querySelectorAll('.search, .tree-section');
      for (var i = 0; i < rows.length; i++) {
        rows[i].animate(
          [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 560, delay: 60 + i * 40, easing: SMOOTH, fill: 'backwards' }
        );
      }
    } else if (lastFocus) {
      lastFocus.focus({ preventScroll: true });
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('drawer-open')) setDrawer(false);
    if (e.key === '/' && searchInput && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      var hidden = getComputedStyle(sidebarEl).visibility === 'hidden';
      if (hidden) setDrawer(true, true); else searchInput.focus();
    }
  });

  function buildBreadcrumb() {
    var nav = document.querySelector('.breadcrumb');
    var current = CURRENT_ENTRY;
    if (!nav || !current) return;
    nav.appendChild(el('a', { href: ROOT + 'index.html', text: 'Home' }));
    nav.appendChild(el('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }));
    nav.appendChild(el('a', { href: ROOT + 'index.html#section-' + current.section.id, text: current.section.title }));
    nav.appendChild(el('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }));
    nav.appendChild(el('span', { 'aria-current': 'page', text: current.topic.title }));
  }

  var MODE_KEY = 'newt.mode';

  function setMode(mode) {
    var root = document.documentElement;
    if (mode === 'basic') root.setAttribute('data-mode', 'basic'); else root.removeAttribute('data-mode');
    root.style.background = '';
    root.style.colorScheme = '';
    try { localStorage.setItem(MODE_KEY, mode); } catch (e) {}
    document.querySelectorAll('.mode-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode));
    });
  }

  function liquidPolygon(cx, cy, radius, wobble, phase) {
    var pts = [], n = 96;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var k = 1 + wobble * (
        0.55 * Math.sin(3 * a + phase * 1.3) +
        0.3 * Math.sin(5 * a - phase * 1.7 + 1.1) +
        0.15 * Math.sin(7 * a + phase * 2.1 + 2.3));
      pts.push((cx + Math.cos(a) * radius * k).toFixed(1) + 'px ' + (cy + Math.sin(a) * radius * k).toFixed(1) + 'px');
    }
    return 'polygon(' + pts.join(',') + ')';
  }

  function liquidSwitch(origin, apply) {
    var root = document.documentElement;
    if (reduceMotion || !document.startViewTransition) { apply(); return; }
    var r = origin.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 1.18;
    root.classList.add('vt-liquid');
    var vt = document.startViewTransition(apply);
    vt.ready.then(function () {
      var frames = [];
      for (var f = 0; f <= 60; f++) {
        var p = f / 60;
        frames.push({ clipPath: liquidPolygon(cx, cy, far * p, 0.2 * Math.sin(Math.PI * Math.min(p * 1.2, 1)), p * 3.5) });
      }
      root.animate(frames, { duration: 900, easing: 'cubic-bezier(0.4, 0.1, 0.2, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
    vt.finished.finally(function () { root.classList.remove('vt-liquid'); });
  }

  var DEFS_KEY = 'newt.defs';

  function pageText() {
    var parts = [];
    document.querySelectorAll('.doc-lede, .doc-section:not(#definitions):not(#references)').forEach(function (n) {
      var c = n.cloneNode(true);
      c.querySelectorAll('.katex, .srcrefs').forEach(function (k) { k.remove(); });
      parts.push(c.textContent);
    });
    return parts.join(' ');
  }

  function buildDefinitions() {
    var G = window.NEWT_GLOSSARY || [];
    var text = pageText();
    var hits = [];
    G.forEach(function (g) {
      var words = [g[0]].concat(g.slice(2)).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[–-]/g, '[–-]'); });
      var m = new RegExp('(^|[^\\p{L}\\p{N}])(' + words.join('|') + ')(?![\\p{L}\\p{N}])', 'iu').exec(text);
      if (m) hits.push({ at: m.index, g: g });
    });
    hits.sort(function (a, b) { return a.at - b.at; });
    var list = el('dl', { class: 'defs' });
    hits.forEach(function (h) {
      list.appendChild(el('div', { class: 'def' }, [el('dt', { text: h.g[0] }), el('dd', { text: h.g[1] })]));
    });
    if (!hits.length) list.appendChild(el('p', { text: 'No glossary terms found on this page.' }));
    return el('section', { class: 'doc-section', id: 'definitions', 'aria-labelledby': 'definitions-h' }, [
      el('h2', { id: 'definitions-h', text: 'Definitions' }),
      list
    ]);
  }

  function setDefinitions(on) {
    var old = document.getElementById('definitions');
    var oldToc = document.querySelector('.toc li[data-defs]');
    if (old) old.remove();
    if (oldToc) oldToc.remove();
    try { localStorage.setItem(DEFS_KEY, on ? '1' : '0'); } catch (e) {}
    document.querySelectorAll('.defs-toggle').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    if (!on) return;
    var first = document.querySelector('.doc .doc-section');
    if (!first) return;
    var sec = buildDefinitions();
    first.parentNode.insertBefore(sec, first);
    var toc = document.querySelector('.toc ul');
    if (toc) toc.insertBefore(el('li', { 'data-defs': '' }, [el('a', { href: '#definitions', text: 'Definitions' })]), toc.firstChild);
    // During load, render-math.js typesets the whole page on DOMContentLoaded, this section included.
    if (document.readyState !== 'loading' && typeof renderMathInElement === 'function') {
      renderMathInElement(sec, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
    }
  }

  function buildModeSwitch() {
    var header = document.querySelector('.doc-header');
    var crumbs = header && header.querySelector('.breadcrumb');
    if (!crumbs) return;
    var current = document.documentElement.getAttribute('data-mode') === 'basic' ? 'basic' : 'full';
    var group = el('div', { class: 'mode-switch', role: 'group', 'aria-label': 'Reading level' }, [
      el('span', { class: 'mode-thumb', 'aria-hidden': 'true' })
    ]);
    [['full', 'Full'], ['basic', 'Basic']].forEach(function (m) {
      var b = el('button', { type: 'button', 'data-mode': m[0], 'aria-pressed': String(current === m[0]), text: m[1] });
      b.addEventListener('click', function () {
        var now = document.documentElement.getAttribute('data-mode') === 'basic' ? 'basic' : 'full';
        if (now === m[0]) return;
        liquidSwitch(b, function () { setMode(m[0]); });
      });
      group.appendChild(b);
    });
    var defsOn = false;
    try { defsOn = localStorage.getItem(DEFS_KEY) === '1'; } catch (e) {}
    var defsBtn = el('button', { type: 'button', class: 'defs-toggle', 'aria-pressed': 'false', text: 'Definitions' });
    defsBtn.addEventListener('click', function () {
      setDefinitions(defsBtn.getAttribute('aria-pressed') !== 'true');
    });
    var top = el('div', { class: 'doc-topline' });
    header.insertBefore(top, crumbs);
    top.appendChild(crumbs);
    top.appendChild(el('div', { class: 'doc-controls' }, [defsBtn, group]));
    if (defsOn) setDefinitions(true);
  }

  // Brand marks from simple-icons (CC0), drawn in the page ink colour.
  var AI_MARKS = [
    ['Claude', 'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z'],
    ['Gemini', 'M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81'],
    ['Perplexity', 'M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z'],
    ['DeepSeek', 'M23.748 4.651c-.254-.124-.364.113-.512.233-.051.04-.094.09-.137.137-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.155-.708-.311-.955-.65-.172-.24-.219-.509-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.094.172.187.129.323-.082.28-.18.553-.266.833-.055.179-.137.218-.328.14a5.5 5.5 0 0 1-1.737-1.179c-.857-.828-1.631-1.743-2.597-2.46a12 12 0 0 0-.689-.47c-.985-.957.13-1.743.387-1.836.27-.098.094-.433-.778-.428-.872.003-1.67.295-2.687.685a3 3 0 0 1-.465.136 9.6 9.6 0 0 0-2.883-.101c-1.885.21-3.39 1.1-4.497 2.622C.082 8.776-.231 10.854.152 13.02c.403 2.284 1.568 4.175 3.36 5.653 1.857 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.132-.284 4.994-1.86.47.234.962.328 1.78.398.629.058 1.235-.031 1.705-.129.735-.155.684-.836.418-.961-2.155-1.004-1.682-.595-2.112-.926 1.095-1.295 2.768-3.598 3.284-6.733.05-.346.115-.834.108-1.114-.004-.171.035-.238.23-.257a4.2 4.2 0 0 0 1.545-.475c1.397-.763 1.96-2.016 2.093-3.517.02-.23-.004-.467-.247-.588M11.58 18.168c-2.088-1.642-3.101-2.183-3.52-2.16-.39.024-.32.472-.234.763.09.288.207.487.371.74.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.168-1.361-.801-2.5-1.86-3.301-3.306-.775-1.393-1.225-2.888-1.299-4.482-.02-.385.094-.522.477-.592a4.7 4.7 0 0 1 1.53-.038c2.131.311 3.946 1.264 5.467 2.774.868.86 1.525 1.887 2.202 2.89.72 1.066 1.494 2.082 2.48 2.915.348.291.626.513.892.677-.802.09-2.14.109-3.055-.615zm1.001-6.44a.306.306 0 0 1 .415-.287.3.3 0 0 1 .113.074.3.3 0 0 1 .086.214c0 .17-.136.307-.308.307a.303.303 0 0 1-.306-.307m3.11 1.596c-.2.081-.4.151-.591.16a1.25 1.25 0 0 1-.798-.254c-.274-.23-.47-.358-.551-.758a1.7 1.7 0 0 1 .015-.588c.07-.327-.007-.537-.238-.727-.188-.156-.426-.199-.689-.199a.6.6 0 0 1-.254-.078.253.253 0 0 1-.114-.358 1 1 0 0 1 .192-.21c.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.392.451.462.576.685.915.176.264.336.536.446.848.066.194-.02.353-.25.45']
  ];

  function buildAiCard() {
    var header = document.querySelector('.doc-header');
    var title = header && header.querySelector('.doc-title');
    if (!title) return;
    var prompt = 'Open ' + location.href.split('#')[0] + ' and teach me this topic. Use that page as your source and follow its structure. Check its claims against its references before relying on them, and tell me if anything looks wrong.';
    var btn = el('button', { type: 'button', class: 'ai-card-copy', text: 'Copy prompt' });
    btn.addEventListener('click', function () {
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy prompt'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(prompt).then(done, function () {});
      else { var ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = prompt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
    });
    var mark = el('span', { class: 'ai-mark', 'aria-hidden': 'true' });
    AI_MARKS.forEach(function (m) {
      mark.appendChild(el('span', { class: 'ai-mark-item', title: m[0], html: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="' + m[1] + '"/></svg>' }));
    });
    var idx = 0;
    function show() { Array.prototype.forEach.call(mark.children, function (c, i) { c.classList.toggle('is-on', i === idx); }); }
    show();
    if (!window.matchMedia || !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(function () { idx = (idx + 1) % AI_MARKS.length; show(); }, 2200);
    }
    var card = el('aside', { class: 'ai-card', 'aria-label': 'Learn this page with AI' }, [
      mark,
      el('span', { class: 'ai-card-text' }, [
        el('span', { class: 'ai-card-label', text: 'Learn this page with AI' }),
        el('span', { class: 'ai-card-hint', text: 'Paste the prompt into any AI chat' })
      ]),
      btn
    ]);
    header.insertBefore(card, title);
  }

  function buildPrevNext() {
    var nav = document.querySelector('.prevnext');
    if (!nav) return;
    var list = TOPICS;
    var idx = list.indexOf(CURRENT_ENTRY);
    if (idx === -1) return;

    function seek(step) {
      for (var j = idx + step; j >= 0 && j < list.length; j += step) {
        if (list[j].topic.status === 'ready') return list[j];
      }
      return null;
    }

    function card(entry, dir) {
      var label = dir === 'prev' ? 'Previous' : 'Next';
      if (!entry) return el('span', { class: 'pn-card pn-' + dir + ' is-empty', 'aria-hidden': 'true' });
      return el('a', { class: 'pn-card pn-' + dir, href: href(entry.topic.file), rel: dir }, [
        el('span', { class: 'pn-label', text: label }),
        el('span', { class: 'pn-title', text: entry.topic.title }),
        el('span', { class: 'pn-section', text: entry.section.title })
      ]);
    }

    nav.appendChild(card(seek(-1), 'prev'));
    nav.appendChild(card(seek(1), 'next'));
  }

  function buildHome() {
    var grid = document.getElementById('section-grid');
    if (!grid) return;

    var count = document.getElementById('topic-count');
    if (count) count.textContent = TOPICS.length + ' topics in ' + NAV.length + ' sections';

    var start = document.getElementById('start-link');
    var firstReady = TOPICS.filter(function (e) { return e.topic.status === 'ready'; })[0];
    if (start && firstReady) start.setAttribute('href', href(firstReady.topic.file));

    var frame = document.getElementById('preview');
    if (frame && firstReady) {
      document.getElementById('preview-link').setAttribute('href', href(firstReady.topic.file));
      frame.src = href(firstReady.topic.file);
      var win = frame.parentNode;
      var fit = function () {
        var scale = win.clientWidth / 1440;
        win.style.setProperty('--preview-scale', scale);
        win.style.setProperty('--preview-h', Math.round(560 * scale) + 'px');
      };
      fit();
      if (window.ResizeObserver) new ResizeObserver(fit).observe(win);
    } else if (frame) {
      frame.closest('.preview').hidden = true;
    }

    NAV.forEach(function (section, i) {
      var list = el('ul', { class: 'card-list' });
      section.topics.forEach(function (t) {
        var inner = t.status === 'ready'
          ? el('a', { href: href(t.file), text: t.title })
          : el('span', { class: 'is-soon' }, [el('span', { text: t.title }), el('span', { class: 'badge', text: 'soon' })]);
        list.appendChild(el('li', { 'data-status': t.status }, [inner]));
      });
      grid.appendChild(el('article', { class: 'section-card', id: 'section-' + section.id }, [
        el('p', { class: 'card-label', text: 'Section ' + (i + 1) }),
        el('h3', { class: 'card-title', text: section.title }),
        el('p', { class: 'card-meta', text: section.topics.length + ' topics' }),
        list
      ]));
    });

    var currentFilter = 'all';
    var tabs = document.querySelectorAll('.tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var f = tab.getAttribute('data-filter');
        currentFilter = f;
        tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
        var shown = 0;
        grid.querySelectorAll('.card-list li').forEach(function (li) {
          var hide = f !== 'all' && li.getAttribute('data-status') !== f;
          var appearing = !hide && li.hidden;
          if (hide && !li.hidden && li.animate && !reduceMotion) {
            li.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 200, easing: EASE_IN })
              .onfinish = function () { if (li.getAttribute('data-status') !== currentFilter && currentFilter !== 'all') li.hidden = true; };
            return;
          }
          li.hidden = hide;
          if (appearing && li.animate && !reduceMotion) {
            li.animate(
              [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }],
              { duration: 480, delay: Math.min(shown++ * 30, 300), easing: SMOOTH, fill: 'backwards' }
            );
          }
        });
        moveTabIndicator();
        grid.querySelectorAll('.section-card').forEach(function (card) {
          var visible = f === 'all' ? 1 : card.querySelectorAll('li[data-status="' + f + '"]').length;
          card.classList.toggle('is-dim', visible === 0);
        });
      });
    });
  }

  var ICON_ARROW_RIGHT = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function topicNumber(entry) {
    var si = NAV.indexOf(entry.section);
    return (si + 1) + '.' + (entry.section.topics.indexOf(entry.topic) + 1);
  }

  function workLabel(span) {
    var c = span.cloneNode(true);
    c.querySelectorAll('a').forEach(function (a) { a.remove(); });
    var html = c.innerHTML.trim();
    var cut = html.search(/[,.;]?\s*(§|Worked Example|Example\s|Examples\s|Lectures? \d)/);
    if (cut > 20) html = html.slice(0, cut);
    return html.replace(/[\s.,;:]+$/, '') + '.';
  }

  function trackIndex(links, marker) {
    if (!window.IntersectionObserver) return;
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var on = links.filter(function (a) { return visible[a.getAttribute('href').slice(1)]; })[0];
      if (!on) return;
      links.forEach(function (a) { a.classList.toggle('is-active', a === on); });
      if (marker) {
        marker.style.transform = 'translateY(' + on.offsetTop + 'px) scaleY(' + on.offsetHeight + ')';
        marker.classList.add('is-on');
      }
      if (getComputedStyle(on.closest('.src-index')).overflowX === 'auto') {
        var box = on.closest('.src-index');
        box.scrollTo({ left: on.offsetLeft - 16, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }, { rootMargin: '-96px 0px -60% 0px' });
    links.forEach(function (a) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (t) io.observe(t);
    });
  }

  function buildSources() {
    var section = document.getElementById('sources');
    var holder = section && section.querySelector('.grey-card');
    if (!holder) return;

    var byTitle = {};
    TOPICS.forEach(function (e) { byTitle[e.topic.title] = e; });
    var blocks = [];
    holder.querySelectorAll('h2').forEach(function (h) {
      var list = h.nextElementSibling;
      if (!list || !list.matches('ol')) return;
      blocks.push({ title: h.textContent.trim(), entry: byTitle[h.textContent.trim()] || null, list: list });
    });
    if (!blocks.length) return;
    blocks.sort(function (a, b) { return (a.entry ? TOPICS.indexOf(a.entry) : 1e3) - (b.entry ? TOPICS.indexOf(b.entry) : 1e3); });

    var refCount = 0, works = [], workByKey = {};
    var byTopic = el('div', { class: 'src-view', 'data-view': 'topic' });
    blocks.forEach(function (bk) {
      var id = 'src-' + (bk.entry ? bk.entry.topic.id : bk.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      var heading = bk.entry && bk.entry.topic.status === 'ready'
        ? el('a', { href: href(bk.entry.topic.file) }, [
            el('span', { class: 'src-num', text: topicNumber(bk.entry) }),
            el('span', { class: 'src-title', text: bk.title }),
            el('span', { class: 'src-go', html: ICON_ARROW_RIGHT })
          ])
        : el('span', {}, [
            el('span', { class: 'src-num', text: bk.entry ? topicNumber(bk.entry) : '' }),
            el('span', { class: 'src-title', text: bk.title })
          ]);
      byTopic.appendChild(el('section', { class: 'src-topic', id: id }, [el('h2', {}, [heading]), bk.list]));
      bk.id = id;
      bk.list.querySelectorAll('li').forEach(function (li) {
        refCount++;
        var span = li.querySelector('span') || li;
        var link = span.querySelector('a');
        var key = link ? link.getAttribute('href') : span.textContent.trim();
        var w = workByKey[key];
        if (!w) { w = workByKey[key] = { label: workLabel(span), link: link, topics: [] }; works.push(w); }
        if (w.topics.indexOf(bk) === -1) w.topics.push(bk);
      });
    });

    var bySource = el('div', { class: 'src-view', 'data-view': 'source', hidden: '' });
    var workList = el('ol', { class: 'src-works' });
    works.sort(function (a, b) { return b.topics.length - a.topics.length; });
    works.forEach(function (w) {
      var used = el('div', { class: 'src-used' }, [el('span', { class: 'src-used-label', text: 'Used in' })]);
      w.topics.forEach(function (bk) {
        used.appendChild(el('a', { class: 'src-chip', href: '#' + bk.id, 'data-view-link': 'topic' }, [
          el('span', { class: 'src-num', text: bk.entry ? topicNumber(bk.entry) : '' }),
          el('span', { text: bk.title })
        ]));
      });
      var title = el('p', { class: 'src-work-title', html: w.label });
      if (w.link) title.appendChild(w.link.cloneNode(true));
      workList.appendChild(el('li', { class: 'src-work' }, [title, used]));
    });
    bySource.appendChild(workList);

    var thumb = el('span', { class: 'mode-thumb', 'aria-hidden': 'true' });
    var views = el('div', { class: 'mode-switch src-switch', role: 'group', 'aria-label': 'Group sources' }, [thumb]);
    var meta = el('p', { class: 'src-meta' });
    function setView(v, animate) {
      views.classList.toggle('is-second', v === 'source');
      views.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
      meta.textContent = v === 'topic'
        ? refCount + ' references across ' + blocks.length + ' topics'
        : works.length + ' works, ' + refCount + ' citations';
      [byTopic, bySource].forEach(function (pane) {
        var show = pane.getAttribute('data-view') === v;
        if (show === !pane.hidden) return;
        pane.hidden = !show;
        if (show && animate && !reduceMotion && pane.animate) {
          pane.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SMOOTH });
        }
      });
      index.classList.toggle('is-muted', v === 'source');
    }
    [['topic', 'By topic'], ['source', 'By source']].forEach(function (m) {
      var b = el('button', { type: 'button', 'data-view': m[0], text: m[1] });
      b.addEventListener('click', function () { setView(m[0], true); });
      views.appendChild(b);
    });

    var index = el('nav', { class: 'src-index', 'aria-label': 'Topics' });
    var marker = el('span', { class: 'toc-marker', 'aria-hidden': 'true' });
    var indexLinks = [];
    var groups = el('div', { class: 'src-index-groups' }, [marker]);
    NAV.forEach(function (sec) {
      var mine = blocks.filter(function (bk) { return bk.entry && bk.entry.section === sec; });
      if (!mine.length) return;
      var ul = el('ul', {});
      mine.forEach(function (bk) {
        var a = el('a', { href: '#' + bk.id }, [el('span', { class: 'src-num', text: topicNumber(bk.entry) }), el('span', { text: bk.title })]);
        indexLinks.push(a);
        ul.appendChild(el('li', {}, [a]));
      });
      groups.appendChild(el('div', { class: 'src-index-group' }, [el('p', { class: 'src-index-label', text: sec.title }), ul]));
    });
    index.appendChild(groups);

    document.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-view-link]');
      if (chip) setView('topic', true);
    });

    var page = el('div', { class: 'src-page' }, [
      index,
      el('div', { class: 'src-main' }, [
        el('header', { class: 'src-head' }, [
          el('div', {}, [el('h1', { class: 'src-h1', text: 'Sources' }), meta]),
          views
        ]),
        byTopic,
        bySource
      ])
    ]);
    section.replaceWith(page);
    page.id = 'sources';
    setView('topic', false);
    trackIndex(indexLinks, marker);
  }

  function buildFooter() {
    var mount = document.getElementById('site-footer');
    if (!mount) return;
    var footer = el('footer', { class: 'footer' }, [
      el('div', { class: 'footer-inner' }, [
        el('a', { class: 'footer-logo', href: ROOT + 'index.html', text: 'Newt' }),
        el('nav', { class: 'footer-links', 'aria-label': 'Footer' }, [
          el('a', { href: ROOT + 'index.html#sections', text: 'Mechanics' }),
          el('a', { href: ROOT + 'playground.html', text: 'Playground' }),
          el('a', { href: ROOT + 'sources.html', text: 'Sources' }),
          el('a', { href: REPO_URL, text: 'GitHub' })
        ]),
        el('p', { class: 'footer-credit' }, [
          document.createTextNode('Built with '),
          el('a', { href: 'https://katex.org', text: 'KaTeX' }),
          document.createTextNode(' and '),
          el('a', { href: 'https://github.com/Instrument/instrument-sans', text: 'Instrument Sans' })
        ])
      ])
    ]);
    mount.replaceWith(footer);
  }

  function watchScroll() {
    var update = function () { body.classList.toggle('is-scrolled', window.scrollY > 4); };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  var tabIndicator = null;

  function moveTabIndicator(instant) {
    var tabsEl = document.querySelector('.tabs');
    var active = tabsEl && tabsEl.querySelector('[aria-selected="true"]');
    if (!active) return;
    if (!tabIndicator) {
      tabIndicator = el('span', { class: 'tabs-indicator', 'aria-hidden': 'true' });
      tabsEl.appendChild(tabIndicator);
      instant = true;
    }
    if (instant) tabIndicator.classList.add('is-instant');
    tabIndicator.style.transform = 'translateX(' + active.offsetLeft + 'px) scaleX(' + active.offsetWidth + ')';
    if (instant) { tabIndicator.getBoundingClientRect(); tabIndicator.classList.remove('is-instant'); }
  }

  function animateHero() {
    var title = document.querySelector('.hero-title');
    if (!title || reduceMotion) return;
    var words = title.textContent.trim().split(/\s+/);
    title.textContent = '';
    words.forEach(function (w, i) {
      var span = el('span', { class: 'hero-word', text: w });
      span.style.animationDelay = (80 + i * 40) + 'ms';
      title.appendChild(span);
      if (i < words.length - 1) title.appendChild(document.createTextNode(' '));
    });
    var after = 80 + words.length * 40;
    body.style.setProperty('--hero-after', after + 'ms');
    body.classList.add('hero-anim');
  }

  function setupReveal() {
    if (reduceMotion || !window.IntersectionObserver) return;
    var groups = [
      ['.preview-frame'],
      ['.section-head > *', 50],
      ['.section-card', 50],
      ['.doc-header > *', 50],
      ['.doc-section > h2'],
      ['.subsection'],
      ['.callout', 50],
      ['.formula', 50],
      ['.viz'],
      ['.example'],
      ['.steps > li', 50],
      ['.example-check'],
      ['.refs > li', 50],
      ['.pn-card', 50],
      ['.src-topic'],
      ['.src-work', 30],
    ];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    groups.forEach(function (g) {
      var counters = new Map();
      document.querySelectorAll(g[0]).forEach(function (node) {
        var n = counters.get(node.parentNode) || 0;
        counters.set(node.parentNode, n + 1);
        node.classList.add('reveal');
        if (g[1]) node.style.setProperty('--reveal-delay', Math.min(n * g[1], 400) + 'ms');
        io.observe(node);
      });
    });
  }

  function setupTocTracking() {
    var toc = document.querySelector('.toc ul');
    if (!toc || !window.IntersectionObserver) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var marker = el('span', { class: 'toc-marker', 'aria-hidden': 'true' });
    toc.appendChild(marker);
    var visible = {};

    function setActive(id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) {
          marker.style.transform = 'translateY(' + a.offsetTop + 'px) scaleY(' + a.offsetHeight + ')';
          marker.classList.add('is-on');
        }
      });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var first = links.map(function (a) { return a.getAttribute('href').slice(1); })
        .filter(function (id) { return visible[id]; })[0];
      if (first) setActive(first);
    }, { rootMargin: '-88px 0px -55% 0px' });
    links.forEach(function (a) {
      var sec = document.getElementById(a.getAttribute('href').slice(1));
      if (sec) io.observe(sec);
    });
  }

  buildHeader();
  buildSidebar();
  buildBreadcrumb();
  buildModeSwitch();
  buildAiCard();
  buildPrevNext();
  buildHome();
  buildSources();
  buildFooter();
  watchScroll();
  animateHero();
  setupReveal();
  setupTocTracking();
  moveTabIndicator(true);
  if (document.fonts) document.fonts.ready.then(function () { moveTabIndicator(true); });
  window.addEventListener('resize', function () { moveTabIndicator(true); });
})();
