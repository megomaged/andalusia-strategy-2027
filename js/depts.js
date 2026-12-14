/* 08 — Departments: Marketing umbrella → department strategies (draft, in review) → initiatives → pillars.
   Desktop: one SVG connection map + detail panel. Mobile: department chips + a vertical flow for the chosen one.
   Only names, the choice line, objective counts and links are shown (no owners, no numbers, no conflicts). */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var D = S.departments, sel = null, peek = null, svg, panel;
  var W = 1010, ROW = 29, GAP = 18, TOP = 24;
  var X = { um: 22, dp: 168, dpw: 188, in: 452, inw: 290, pl: 812 };
  var inits = [], yInit = {}, yDep = {}, yPil = {};
  var DRAFT = 'Draft — in review';

  function s(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function curve(x1, y1, x2, y2) { var m = (x1 + x2) / 2; return 'M' + x1 + ' ' + y1 + ' C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2; }
  function linked(d) { return d.links.map(function (l) { return l.focus; }); }

  function layout() {
    // initiatives that any department feeds, grouped by pillar
    var ids = {}; D.forEach(function (d) { d.links.forEach(function (l) { ids[l.focus] = 1; }); });
    inits = S.initiatives.filter(function (x) { return ids[x.id]; }).sort(function (a, b) { return U.pillarIndex(a.pillar) - U.pillarIndex(b.pillar) || (a.id < b.id ? -1 : 1); });
    var y = TOP, last = null;
    inits.forEach(function (x) { if (last && x.pillar !== last) y += GAP; yInit[x.id] = y + ROW / 2; y += ROW; last = x.pillar; });
    var H = y + TOP;
    S.pillars.forEach(function (p) { var ys = inits.filter(function (x) { return x.pillar === p.id; }).map(function (x) { return yInit[x.id]; }); yPil[p.id] = ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : H / 2; });
    // departments in the order of the initiatives they feed most (fewer crossings)
    var order = D.slice().sort(function (a, b) {
      var m = function (d) { var v = d.links.filter(function (l) { return l.primary; }).map(function (l) { return yInit[l.focus]; }); return v.reduce(function (s2, q) { return s2 + q; }, 0) / v.length; };
      return m(a) - m(b);
    });
    var step = (H - 2 * TOP) / order.length;
    order.forEach(function (d, i) { yDep[d.id] = TOP + step * (i + 0.5); });
    return H;
  }

  function buildSVG() {
    var H = layout();
    svg = s('svg', { class: 'dn', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Department strategies and the initiatives and pillars they feed' });
    var gL = s('g', { class: 'dn-links' }, svg), gN = s('g', { class: 'dn-nodes' }, svg);
    // umbrella
    var um = s('g', { class: 'dn-um' }, gN);
    s('rect', { x: X.um, y: TOP, width: 44, height: H - 2 * TOP, rx: 22 }, um);
    var ut = s('text', { transform: 'translate(' + (X.um + 27) + ' ' + (H / 2) + ') rotate(-90)', 'text-anchor': 'middle' }, um);
    ut.textContent = 'MARKETING · UMBRELLA STRATEGY';
    D.forEach(function (d) { s('path', { class: 'dl dl-um', 'data-d': d.id, d: curve(X.um + 44, yDep[d.id], X.dp, yDep[d.id]) }, gL); });
    // department → initiative
    D.forEach(function (d) {
      d.links.forEach(function (l) {
        s('path', { class: 'dl dl-di ' + (l.primary ? 'pri' : 'sec'), 'data-d': d.id, 'data-i': l.focus, d: curve(X.dp + X.dpw, yDep[d.id], X.in - 8, yInit[l.focus]) }, gL);
      });
    });
    // initiative → pillar
    inits.forEach(function (x) {
      var pi = U.pillarIndex(x.pillar);
      s('path', { class: 'dl dl-ip p' + (pi + 1), 'data-i': x.id, 'data-p': x.pillar, d: curve(X.in + X.inw + 6, yInit[x.id], X.pl - 26, yPil[x.pillar]) }, gL);
    });
    // department nodes
    D.forEach(function (d) {
      var g = s('g', { class: 'dn-dep', 'data-d': d.id, tabindex: 0, role: 'button', 'aria-label': d.label + ' — ' + DRAFT }, gN);
      s('rect', { x: X.dp, y: yDep[d.id] - 30, width: X.dpw, height: 60, rx: 16 }, g);
      var t = s('text', { x: X.dp + 16, y: yDep[d.id] - 4, class: 'dd-t' }, g); t.textContent = d.label;
      var k = s('text', { x: X.dp + 16, y: yDep[d.id] + 15, class: 'dd-k' }, g); k.textContent = 'DRAFT · ' + d.objectives + ' OBJECTIVES';
    });
    // initiative nodes
    inits.forEach(function (x) {
      var pi = U.pillarIndex(x.pillar);
      var g = s('g', { class: 'dn-in p' + (pi + 1), 'data-i': x.id, tabindex: 0, role: 'button', 'aria-label': x.id + ' ' + x.name }, gN);
      s('rect', { x: X.in - 8, y: yInit[x.id] - 12, width: X.inw + 14, height: 24, rx: 12 }, g);
      var n = s('text', { x: X.in + 4, y: yInit[x.id] + 4, class: 'di-n' }, g); n.textContent = U.num(x.id);
      var t = s('text', { x: X.in + 34, y: yInit[x.id] + 4, class: 'di-t' }, g); t.textContent = x.name;
    });
    // pillar nodes
    S.pillars.forEach(function (p, i) {
      var g = s('g', { class: 'dn-pl p' + (i + 1), 'data-p': p.id }, gN);
      s('circle', { cx: X.pl, cy: yPil[p.id], r: 24 }, g);
      var n = s('text', { x: X.pl, y: yPil[p.id] + 6, class: 'dp-n', 'text-anchor': 'middle' }, g); n.textContent = '0' + (i + 1);
      var r = s('text', { x: X.pl + 34, y: yPil[p.id] - 3, class: 'dp-r' }, g); r.textContent = U.role(p.role).toUpperCase();
      var words = p.name.split(' '), l1 = [], l2 = [];
      words.forEach(function (w) { (l2.length || ((l1.join(' ') + ' ' + w).length > 15 && l1.length) ? l2 : l1).push(w); });
      var t = s('text', { x: X.pl + 34, y: yPil[p.id] + 13, class: 'dp-t' }, g);
      var a1 = s('tspan', { x: X.pl + 34 }, t); a1.textContent = l1.join(' ');
      if (l2.length) { var a2 = s('tspan', { x: X.pl + 34, dy: 15 }, t); a2.textContent = l2.join(' '); }
    });
    $('dn-map').appendChild(svg);

    svg.addEventListener('pointerover', function (e) {
      var dep = e.target.closest('.dn-dep'), ini = e.target.closest('.dn-in');
      if (dep) peekSet({ d: dep.getAttribute('data-d') }); else if (ini) peekSet({ i: ini.getAttribute('data-i') });
    });
    svg.addEventListener('pointerleave', function () { peekSet(null); });
    svg.addEventListener('click', function (e) {
      var dep = e.target.closest('.dn-dep'), ini = e.target.closest('.dn-in');
      if (dep) select(dep.getAttribute('data-d') === sel ? null : dep.getAttribute('data-d'));
      if (ini) window.PORTFOLIO.open(ini.getAttribute('data-i'), ini);
    });
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var dep = e.target.closest('.dn-dep'), ini = e.target.closest('.dn-in'); e.preventDefault();
      if (dep) select(dep.getAttribute('data-d')); if (ini) window.PORTFOLIO.open(ini.getAttribute('data-i'), ini);
    });
  }

  function peekSet(v) { peek = v; paint(); }
  function paint() {
    var focus = peek || (sel ? { d: sel } : null);
    svg.classList.toggle('hl', !!focus);
    var onD = {}, onI = {}, onP = {};
    if (focus && focus.d) {
      onD[focus.d] = 1; var d = D.filter(function (q) { return q.id === focus.d; })[0];
      linked(d).forEach(function (id) { onI[id] = 1; onP[U.init(id).pillar] = 1; });
    } else if (focus && focus.i) {
      onI[focus.i] = 1; onP[U.init(focus.i).pillar] = 1;
      D.forEach(function (q) { if (linked(q).indexOf(focus.i) >= 0) onD[q.id] = 1; });
    }
    [].forEach.call(svg.querySelectorAll('.dl'), function (l) {
      var dd = l.getAttribute('data-d'), ii = l.getAttribute('data-i'), on;
      if (l.classList.contains('dl-um')) on = onD[dd];
      else if (l.classList.contains('dl-di')) on = onD[dd] && onI[ii];
      else on = onI[ii] && (focus && focus.i ? true : true);
      l.classList.toggle('on', !!(focus && on));
    });
    [].forEach.call(svg.querySelectorAll('.dn-dep'), function (n) { n.classList.toggle('on', !!onD[n.getAttribute('data-d')]); n.classList.toggle('sel', n.getAttribute('data-d') === sel); });
    [].forEach.call(svg.querySelectorAll('.dn-in'), function (n) { n.classList.toggle('on', !!onI[n.getAttribute('data-i')]); });
    [].forEach.call(svg.querySelectorAll('.dn-pl'), function (n) { n.classList.toggle('on', !!onP[n.getAttribute('data-p')]); });
  }

  // ---------------------------------------------------------------- detail (shared by desktop panel and mobile)
  function pillChips(d) {
    var c = function (id, k) { var i = U.pillarIndex(id); return '<span class="pchip p' + (i + 1) + '"><b>0' + (i + 1) + '</b>' + U.esc(U.pillar(id).name) + '<em>' + k + '</em></span>'; };
    return d.pillars_primary.map(function (id) { return c(id, 'primary'); }).join('') + d.pillars_secondary.map(function (id) { return c(id, 'secondary'); }).join('');
  }
  function initList(d) {
    return '<ul class="dl-list">' + d.links.slice().sort(function (a, b) { return (b.primary - a.primary) || (a.focus < b.focus ? -1 : 1); }).map(function (l) {
      var x = U.init(l.focus), pi = U.pillarIndex(x.pillar);
      return '<li><button type="button" class="dli p' + (pi + 1) + (l.primary ? ' pri' : '') + '" data-id="' + x.id + '"><span class="dli-n">' + U.num(x.id) + '</span><span class="dli-t">' + U.esc(x.name) + '</span><em>' + (l.primary ? 'Primary' : 'Secondary') + '</em></button></li>';
    }).join('') + '</ul>';
  }
  function detail(d) {
    return '<p class="dd-k"><span class="dd-label">' + U.esc(d.label) + '</span><span class="badge-draft">' + DRAFT + '</span></p>' +
      '<h3>' + U.esc(d.name) + '</h3>' +
      '<div class="dd-ess"><small>Its strategic choice</small><p>' + U.esc(d.essence) + '</p></div>' +
      '<div class="dd-stats"><div><b>' + d.objectives + '</b><small>Objectives</small></div><div><b>' + d.links.length + '</b><small>Initiatives fed</small></div><div><b>' + (d.pillars_primary.length + d.pillars_secondary.length) + '</b><small>Pillars</small></div></div>' +
      '<p class="dd-sub">Pillars it feeds</p><div class="pchips">' + pillChips(d) + '</div>' +
      '<p class="dd-sub">Initiatives it feeds</p>' + initList(d);
  }
  function overview() {
    return '<p class="dd-k"><span class="dd-label">Marketing</span><span class="badge-ok">Umbrella</span></p>' +
      '<h3>One direction. Independent department strategies.</h3>' +
      '<p class="dd-lead">MASTER-2027 is the versioned direction. The Marketing umbrella strategy is its execution plan, and every department strategy contributes to it — many-to-many, across initiatives and pillars.</p>' +
      '<p class="dd-lead soft-s">Primary placement is for navigation; secondary contribution links are allowed and must not duplicate financial outcomes.</p>' +
      '<div class="dd-pick">' + D.map(function (d) { return '<button type="button" class="dpk" data-d="' + d.id + '"><b>' + U.esc(d.label) + '</b><span>' + d.links.length + ' initiatives · ' + d.objectives + ' objectives</span><em class="badge-draft">Draft</em></button>'; }).join('') + '</div>';
  }

  function select(id) {
    sel = id; paint();
    var d = D.filter(function (q) { return q.id === id; })[0];
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    panel.innerHTML = (d ? '<button type="button" class="dd-back" data-back>← All departments</button>' + detail(d) : overview());
    // mobile mirror
    [].forEach.call(document.querySelectorAll('#dm-chips .chip'), function (c) { var on = c.getAttribute('data-d') === (id || D[0].id); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    var md = d || D[0];
    $('dm-body').innerHTML = mobileFlow(md);
  }

  function mobileFlow(d) {
    var by = S.pillars.map(function (p, i) {
      var ls = d.links.filter(function (l) { return U.init(l.focus).pillar === p.id; });
      if (!ls.length) return '';
      return '<div class="dfl-p p' + (i + 1) + '"><p class="dfl-ph"><b>0' + (i + 1) + '</b>' + U.esc(p.name) + '</p>' + initList({ links: ls }) + '</div>';
    }).join('');
    return '<div class="dfl-dep">' + detail(d).replace(/<p class="dd-sub">Initiatives it feeds<\/p><ul class="dl-list">[\s\S]*<\/ul>$/, '') + '</div>' +
      '<p class="dd-sub">Initiatives it feeds, by pillar</p><div class="dfl-flow">' + by + '</div>';
  }

  function build() {
    panel = $('dn-panel');
    buildSVG();
    $('dm-chips').innerHTML = D.map(function (d) { return '<button type="button" class="chip" data-d="' + d.id + '" aria-pressed="false">' + U.esc(d.label) + '</button>'; }).join('');
    $('dm-chips').addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.chip'); if (c) select(c.getAttribute('data-d')); });
    var sec = $('departments');
    sec.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.dli'); if (b) { window.PORTFOLIO.open(b.getAttribute('data-id'), b); return; }
      var k = e.target.closest && e.target.closest('.dpk'); if (k) { select(k.getAttribute('data-d')); return; }
      if (e.target.closest && e.target.closest('[data-back]')) select(null);
    });
    select(null);
  }
  window.DEPTS = { build: build, select: select };
})();
