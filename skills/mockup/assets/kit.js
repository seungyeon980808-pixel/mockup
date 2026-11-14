/* mockup kit — 시안용 공용 부품
 * 뱃지(data-badge) · 뱃지 설명 표 · 부위별 코멘트 · 안 고르기(data-option) · 화면 전환(data-show/data-view)
 * · 하단 「Claude에게 보낼 내용 복사」 단추. 의존성 없음. 시안 HTML 끝에 그대로 넣어 쓴다. */
(() => {
  if (window.__mkKit) return; window.__mkKit = true;
  const EN = /^en/i.test(document.documentElement.lang || '');
  const T = EN ? {
    comment: 'Comment', commenting: 'Click any part · Esc to stop', general: 'Overall note',
    copy: 'Copy for Claude', copyShort: 'Copy',copied: 'Copied — paste it into your Claude chat', clear: 'Clear all',
    clearQ: 'Delete all comments and picks on this page?', save: 'Save', cancel: 'Cancel', del: 'Delete',
    ph: 'What should change here?', phGeneral: 'Overall feedback on this mockup', legend: 'What changes (badges)',
    no: '#', where: 'Where', what: 'What changes', pick: 'Pick this', picked: 'Picked', empty: 'No comments yet',
    copyFail: 'Copy was blocked — select all and copy this text', close: 'Close',
    head: 'Mockup feedback', picks: 'Picks', comments: 'Comments', overall: 'Overall', badge: 'badge',
    view: 'view', option: 'option', hint: 'Revise the mockup with this feedback (or implement it if everything is approved).'
  } : {
    comment: '코멘트', commenting: '아무 곳이나 누르세요 · Esc로 끝', general: '전체 의견',
    copy: 'Claude에게 보낼 내용 복사', copyShort: '복사',copied: '복사했어요 — Claude 대화창에 붙여 넣으세요', clear: '모두 지우기',
    clearQ: '이 시안의 코멘트와 고른 안을 모두 지울까요?', save: '저장', cancel: '취소', del: '삭제',
    ph: '여기를 어떻게 바꿀까요?', phGeneral: '시안 전체에 대한 의견', legend: '바뀌는 곳 (뱃지 설명)',
    no: '번호', where: '어디', what: '무엇이 바뀌나', pick: '이 안으로', picked: '고름', empty: '아직 코멘트가 없어요',
    copyFail: '복사가 막혔어요 — 아래 글을 모두 골라 복사하세요', close: '닫기',
    head: '시안 피드백', picks: '고른 안', comments: '코멘트', overall: '전체 의견', badge: '뱃지',
    view: '화면', option: '안', hint: '이 피드백대로 시안을 고쳐 주세요(모두 승인이면 구현).'
  };
  const KEY = 'mk:' + location.pathname;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const S = Object.assign({ comments: [], general: '', picks: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'text' ? (e.textContent = v) : e.setAttribute(k, v);
    kids.forEach(k => e.append(k)); return e;
  };
  const isKit = el => !!(el && el.closest && el.closest('.mk-ui'));
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();

  /* ---------- 위치·문맥 ---------- */
  const heads = () => $$('h1,h2,h3').filter(x => !isKit(x));
  function headingOf(el) {
    let last = null;
    for (const hd of heads()) {
      if (hd === el || hd.contains(el)) return clean(hd.textContent);
      if (hd.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) last = hd; else break;
    }
    return last ? clean(last.textContent) : '';
  }
  function labelOf(el) {
    const a = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt');
    let t = clean(a || el.innerText || el.value || '');
    if (!t) t = '<' + el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '') + '>';
    return t.length > 48 ? t.slice(0, 47) + '…' : t;
  }
  function selectorOf(el) {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const parts = [];
    while (el && el.nodeType === 1 && el !== document.body) {
      if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) { parts.unshift('#' + CSS.escape(el.id)); break; }
      let i = 1, s = el; while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
      parts.unshift(el.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); el = el.parentElement;
    }
    return (parts[0] && parts[0][0] === '#' ? '' : 'body > ') + parts.join(' > ');
  }
  function contextOf(el) {
    const b = el.closest('[data-badge]'), v = el.closest('[data-view]'), o = el.closest('[data-option]');
    const col = el.closest('[data-label]');
    return {
      heading: headingOf(el), badge: b ? b.dataset.badge : '', view: v ? v.dataset.view : '',
      option: o ? o.dataset.option : '', col: col ? col.dataset.label : '', label: labelOf(el), sel: selectorOf(el)
    };
  }
  const visible = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

  /* ---------- 겹침 층 (뱃지·핀) ---------- */
  const layer = h('div', { class: 'mk-ui mk-layer' });
  const pop = h('div', { class: 'mk-ui mk-pop', hidden: '' });
  let raf = 0;
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  function pos(el, node, corner) {
    if (!visible(el)) { node.style.display = 'none'; return; }
    const r = el.getBoundingClientRect(); node.style.display = '';
    const x = (corner.includes('r') ? r.right : r.left) + scrollX, y = (corner.includes('b') ? r.bottom : r.top) + scrollY;
    node.style.left = x + 'px'; node.style.top = y + 'px';
  }
  const badgeNodes = new Map();
  function buildBadges() {
    badgeNodes.forEach(n => n.remove()); badgeNodes.clear();
    $$('[data-badge]').forEach(el => {
      if (isKit(el)) return;
      const n = h('button', { class: 'mk-badge', type: 'button', text: el.dataset.badge });
      if (el.dataset.note) n.title = el.dataset.note;
      n.addEventListener('click', e => { e.stopPropagation(); showNote(el, n); });
      layer.append(n); badgeNodes.set(el, n);
    });
  }
  const pinNodes = [];
  function buildPins() {
    pinNodes.splice(0).forEach(n => n.remove());
    S.comments.forEach((c, i) => {
      let el = null; try { el = document.querySelector(c.sel); } catch (e) {}
      const n = h('button', { class: 'mk-pin', type: 'button', text: String(i + 1), title: c.text });
      n._el = el; n.addEventListener('click', e => { e.stopPropagation(); if (el) openEditor(el, c); });
      layer.append(n); pinNodes.push(n);
    });
  }
  function place() {
    badgeNodes.forEach((n, el) => pos(el, n, el.dataset.badgePos || 'tl'));
    pinNodes.forEach(n => n._el ? pos(n._el, n, 'tr') : (n.style.display = 'none'));
    renderOptionButtons();
  }
  function showNote(el, anchor) {
    closePop();
    const ctx = headingOf(el);
    pop.replaceChildren(h('div', { class: 'mk-pop-k', text: (EN ? 'Badge ' : '뱃지 ') + el.dataset.badge + (ctx ? ' · ' + ctx : '') }),
      h('div', { class: 'mk-pop-t', text: el.dataset.note || '' }));
    openPop(anchor);
  }
  function openPop(anchor) {
    pop.hidden = false;
    const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    pop.style.width = w + 'px';
    pop.style.left = Math.max(12, Math.min(r.left + scrollX, scrollX + innerWidth - w - 12)) + 'px';
    pop.style.top = (r.bottom + scrollY + 8) + 'px';
  }
  function closePop() { pop.hidden = true; pop.replaceChildren(); }

  /* ---------- 뱃지 설명 표 ---------- */
  function buildLegend() {
    const items = new Map();
    $$('[data-badge]').forEach(el => {
      if (isKit(el)) return; const k = el.dataset.badge;
      if (!items.has(k)) items.set(k, { el, where: headingOf(el), note: el.dataset.note || '' });
      else if (!items.get(k).note && el.dataset.note) items.get(k).note = el.dataset.note;
    });
    if (!items.size) return;
    let box = $('[data-mk-legend]');
    if (!box) { box = h('section', { 'data-mk-legend': '', class: 'mk-sec' }); ($('.mk-page') || document.body).append(box); }
    const tb = h('tbody');
    [...items.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).forEach(([k, it]) => {
      const tr = h('tr', {}, h('td', {}, h('span', { class: 'mk-badge mk-badge-inline', text: k })),
        h('td', { text: it.where }), h('td', { text: it.note }));
      tr.addEventListener('click', () => { it.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(it.el); });
      tb.append(tr);
    });
    box.replaceChildren(h('h2', { text: T.legend }),
      h('table', { class: 'mk-legend' }, h('thead', {}, h('tr', {}, h('th', { text: T.no }), h('th', { text: T.where }), h('th', { text: T.what }))), tb));
  }
  function flash(el) { el.classList.remove('mk-flash'); void el.offsetWidth; el.classList.add('mk-flash'); }

  /* ---------- 화면 전환 data-show="묶음:이름" ↔ data-view="묶음:이름" ---------- */
  function show(key) {
    const g = key.split(':')[0];
    $$('[data-view]').forEach(v => { if (v.dataset.view.split(':')[0] === g) v.hidden = v.dataset.view !== key; });
    $$('[data-show]').forEach(b => { if (b.dataset.show.split(':')[0] === g) b.classList.toggle('mk-on', b.dataset.show === key); });
    sched();
  }
  function initViews() {
    const groups = new Map();
    $$('[data-show]').forEach(b => { const g = b.dataset.show.split(':')[0]; if (!groups.has(g) || b.classList.contains('mk-on')) groups.set(g, b.dataset.show); });
    groups.forEach(k => show(k));
  }
  document.addEventListener('click', e => {
    if (commenting) return; const b = e.target.closest && e.target.closest('[data-show]');
    if (b && !isKit(b)) show(b.dataset.show);
  });

  /* ---------- 안 고르기 data-options="묶음" > data-option="안 A" ---------- */
  const optBtns = new Map();
  function renderOptionButtons() {
    $$('[data-option]').forEach(el => {
      const grp = el.closest('[data-options]'); if (!grp) return;
      const g = grp.dataset.options, o = el.dataset.option;
      let b = optBtns.get(el);
      if (!b) {
        b = h('button', { class: 'mk-opt', type: 'button' });
        b.addEventListener('click', e => { e.stopPropagation(); S.picks[g] = S.picks[g] === o ? undefined : o; if (!S.picks[g]) delete S.picks[g]; save(); renderOptionButtons(); updateBar(); });
        layer.append(b); optBtns.set(el, b);
      }
      const on = S.picks[g] === o;
      b.textContent = on ? '✓ ' + T.picked : T.pick; b.classList.toggle('mk-on', on); el.classList.toggle('mk-picked', on);
      pos(el, b, 'tr');
    });
  }

  /* ---------- 코멘트 ---------- */
  let commenting = false; const hover = h('div', { class: 'mk-ui mk-hover', hidden: '' });
  function setCommenting(on) {
    commenting = on; document.documentElement.classList.toggle('mk-commenting', on);
    hover.hidden = true; btnC.classList.toggle('mk-on', on); hint.hidden = !on; if (!on) closePop();
  }
  document.addEventListener('mousemove', e => {
    if (!commenting || !pop.hidden) return; const el = e.target;
    if (isKit(el) || el === document.documentElement || el === document.body) { hover.hidden = true; return; }
    const r = el.getBoundingClientRect(); hover.hidden = false;
    Object.assign(hover.style, { left: r.left + scrollX + 'px', top: r.top + scrollY + 'px', width: r.width + 'px', height: r.height + 'px' });
  }, true);
  document.addEventListener('click', e => {
    if (!commenting || isKit(e.target)) return;
    e.preventDefault(); e.stopPropagation(); hover.hidden = true; openEditor(e.target, null);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.target.closest && (e.target.closest('textarea,input,[contenteditable]'))) {
      if (e.key === 'Escape') { closePop(); e.target.blur(); }
      return;
    }
    if (e.key === 'Escape') { closePop(); setCommenting(false); }
    if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey) setCommenting(!commenting);
  });
  function openEditor(el, existing) {
    closePop();
    const ctx = existing || contextOf(el);
    const ta = h('textarea', { placeholder: T.ph, rows: '3' }); ta.value = existing ? existing.text : '';
    const where = [ctx.heading, ctx.col, ctx.badge && T.badge + ' ' + ctx.badge, ctx.view && T.view + ' ' + ctx.view].filter(Boolean).join(' › ');
    const done = () => {
      const v = ta.value.trim();
      if (existing) { if (v) existing.text = v; else S.comments.splice(S.comments.indexOf(existing), 1); }
      else if (v) S.comments.push(Object.assign(ctx, { text: v, at: Date.now() }));
      save(); closePop(); buildPins(); sched(); updateBar();
    };
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) done(); });
    const btns = h('div', { class: 'mk-pop-btns' });
    if (existing) { const d = h('button', { type: 'button', class: 'mk-ghost', text: T.del }); d.onclick = () => { ta.value = ''; done(); }; btns.append(d); }
    const c = h('button', { type: 'button', class: 'mk-ghost', text: T.cancel }); c.onclick = closePop;
    const s = h('button', { type: 'button', class: 'mk-primary', text: T.save + ' ⌘↵' }); s.onclick = done;
    btns.append(c, s);
    pop.replaceChildren(h('div', { class: 'mk-pop-k', text: where || T.comment }), h('div', { class: 'mk-pop-t mk-quote', text: '“' + ctx.label + '”' }), ta, btns);
    openPop(el); ta.focus();
  }
  function openGeneral() {
    closePop();
    const ta = h('textarea', { placeholder: T.phGeneral, rows: '5' }); ta.value = S.general || '';
    const s = h('button', { type: 'button', class: 'mk-primary', text: T.save }); const c = h('button', { type: 'button', class: 'mk-ghost', text: T.cancel });
    s.onclick = () => { S.general = ta.value.trim(); save(); closePop(); updateBar(); }; c.onclick = closePop;
    pop.replaceChildren(h('div', { class: 'mk-pop-k', text: T.general }), ta, h('div', { class: 'mk-pop-btns' }, c, s));
    openPop(btnG); pop.style.top = ''; pop.style.position = 'fixed'; pop.style.bottom = '72px';
    pop.style.left = Math.max(12, (innerWidth - parseFloat(pop.style.width)) / 2) + 'px'; ta.focus();
  }

  /* ---------- 내보내기 ---------- */
  function exportText() {
    const file = decodeURIComponent(location.pathname.split('/').pop() || '');
    const L = ['# ' + T.head + ': ' + (document.title || file), (EN ? 'File: ' : '파일: ') + file, ''];
    const picks = Object.entries(S.picks);
    if (picks.length) { L.push('## ' + T.picks); picks.forEach(([g, o]) => L.push('- ' + g + ': ' + o)); L.push(''); }
    if (S.comments.length) {
      L.push('## ' + T.comments);
      S.comments.forEach((c, i) => {
        const where = [c.heading, c.col, c.badge && T.badge + ' ' + c.badge, c.view && T.view + ' ' + c.view, c.option && T.option + ' ' + c.option].filter(Boolean).join(' › ');
        L.push((i + 1) + '. [' + where + '] “' + c.label + '”', '   → ' + c.text.replace(/\n/g, '\n     '), '   (' + c.sel + ')');
      });
      L.push('');
    }
    if (S.general) L.push('## ' + T.overall, S.general, '');
    L.push('---', T.hint);
    return L.join('\n');
  }
  async function copyAll() {
    const txt = exportText();
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = h('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
    }
    if (ok) return toast(T.copied);
    const ta = h('textarea', { rows: '12', readonly: '' }); ta.value = txt;
    const c = h('button', { type: 'button', class: 'mk-primary', text: T.close }); c.onclick = closePop;
    pop.replaceChildren(h('div', { class: 'mk-pop-k', text: T.copyFail }), ta, h('div', { class: 'mk-pop-btns' }, c));
    openPop(btnCopy); Object.assign(pop.style, { position: 'fixed', top: '', bottom: '72px', width: Math.min(560, innerWidth - 24) + 'px', left: Math.max(12, (innerWidth - Math.min(560, innerWidth - 24)) / 2) + 'px' });
    ta.select();
  }
  function toast(msg) { const t = h('div', { class: 'mk-ui mk-toast', text: msg }); document.body.append(t); setTimeout(() => t.remove(), 2400); }

  /* ---------- 하단 막대 ---------- */
  const btnC = h('button', { type: 'button', title: 'C' }, '💬 ' + T.comment);
  const btnG = h('button', { type: 'button' }, T.general);
  const btnCopy = h('button', { type: 'button', class: 'mk-primary' });
  const btnX = h('button', { type: 'button', class: 'mk-icon', title: T.clear, 'aria-label': T.clear }, '⌫');
  const hint = h('span', { class: 'mk-hint', hidden: '' }, T.commenting);
  const bar = h('div', { class: 'mk-ui mk-bar' }, btnC, btnG, h('span', { class: 'mk-sep' }), btnCopy, btnX, hint);
  btnC.onclick = () => setCommenting(!commenting); btnG.onclick = openGeneral; btnCopy.onclick = copyAll;
  btnX.onclick = () => { if (confirm(T.clearQ)) { S.comments = []; S.general = ''; S.picks = {}; save(); buildPins(); sched(); updateBar(); } };
  function updateBar() {
    const n = S.comments.length + (S.general ? 1 : 0) + Object.keys(S.picks).length;
    btnCopy.replaceChildren(h('span', { class: 'mk-long', text: T.copy }), h('span', { class: 'mk-short', text: T.copyShort }), n ? ' · ' + n : '');
    btnG.classList.toggle('mk-has', !!S.general);
  }
  document.addEventListener('mousedown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.mk-badge,.mk-pin')) closePop(); }, true);

  /* ---------- 시작 ---------- */
  function init() {
    document.body.append(layer, hover, pop, bar);
    initViews(); buildLegend(); buildBadges(); buildPins(); updateBar(); place();
    addEventListener('resize', sched); addEventListener('scroll', sched, true); addEventListener('load', sched);
    document.addEventListener('transitionend', sched, true); document.addEventListener('click', () => setTimeout(sched, 30));
    if ('ResizeObserver' in window) new ResizeObserver(sched).observe(document.body);
    document.fonts && document.fonts.ready.then(sched);
    let mt = 0; new MutationObserver(ms => {
      if (ms.every(m => isKit(m.target))) return;
      clearTimeout(mt); mt = setTimeout(() => { if ($$('[data-badge]').length !== badgeNodes.size) { buildBadges(); buildLegend(); } sched(); }, 60);
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'open'] });
  }
  window.mockupKit = { show, exportText, refresh: () => { buildBadges(); buildLegend(); buildPins(); sched(); } };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
