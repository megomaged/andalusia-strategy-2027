/* The system: 4 pillars as one diagram. Desktop: a pinned stage, each pillar lights up in turn as you scroll.
   Mobile: stacked steps, each with its own small diagram.
   Geometry (viewBox 640x640): core at the centre (north star + financial objective), the 3 engines around it,
   the enabler as the ring that holds them. Each initiative is a satellite of its pillar. */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var NS = 'http://www.w3.org/2000/svg';
  var STEP = 0.95;                      // viewport heights of scroll per pillar
  var C = 320, ENG_R = 172, RING_R = 284, NODE_R = 46, SAT_R = 62;
  var ANG = [-90, 30, 150];             // engines: top, lower right, lower left
  var engines = S.pillars.filter(function (p) { return p.role !== 'strategic_enabler'; });
  var enabler = S.pillars.filter(function (p) { return p.role === 'strategic_enabler'; })[0];

  function s(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function lines(name, max) {           // wrap a name into lines of about `max` characters
    var w = name.split(' '), out = [], cur = '';
    w.forEach(function (x) { if ((cur + ' ' + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); });
    if (cur) out.push(cur); return out;
  }

  // ---------------------------------------------------------------- the diagram
  var uid = 0;
  function diagram(host, mini) {
    var id = 'd' + (++uid);
    var svg = s('svg', { viewBox: '0 0 640 640', class: 'dg' + (mini ? ' dg-mini' : ''), role: 'group', 'aria-label': 'The four pillars around the North Star' }, host);
    var defs = s('defs', {}, svg);
    defs.innerHTML =
      '<radialGradient id="' + id + 'core" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".38" stop-color="#ecd5a3"/><stop offset=".78" stop-color="#a8792c"/><stop offset="1" stop-color="#6b4a1c"/></radialGradient>' +
      '<radialGradient id="' + id + 'halo"><stop offset="0" stop-color="rgba(168,121,44,.30)"/><stop offset="1" stop-color="rgba(168,121,44,0)"/></radialGradient>' +
      '<radialGradient id="' + id + 'node" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6f4ee"/></radialGradient>' +
      '<radialGradient id="' + id + 'on" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#2b8a73"/><stop offset="1" stop-color="#0a5249"/></radialGradient>' +
      '<radialGradient id="' + id + 'field"><stop offset="0" stop-color="rgba(64,255,184,.16)"/><stop offset=".7" stop-color="rgba(160,255,220,.08)"/><stop offset="1" stop-color="rgba(160,255,220,0)"/></radialGradient>' +
      '<path id="' + id + 'arc" d="M ' + (C - RING_R - 22) + ' ' + C + ' A ' + (RING_R + 22) + ' ' + (RING_R + 22) + ' 0 0 0 ' + (C + RING_R + 22) + ' ' + C + '"/>' +
      '<path id="' + id + 'carc" d="M ' + (C - 89) + ' ' + C + ' A 89 89 0 0 0 ' + (C + 89) + ' ' + C + '"/>';

    s('circle', { cx: C, cy: C, r: RING_R + 30, fill: 'url(#' + id + 'field)' }, svg);

    // enabler ring
    var en = s('g', { class: 'en', 'data-i': 3 }, svg);
    s('circle', { cx: C, cy: C, r: RING_R, class: 'en-ring' }, en);
    s('circle', { cx: C, cy: C, r: RING_R, class: 'en-glow' }, en);
    var enRot = s('g', { class: 'en-rot' }, en);
    var enSats = U.byPillar(enabler.id).map(function (x, j, all) {
      var a = (j / all.length) * Math.PI * 2 - Math.PI / 2 + 0.2;
      var g = s('g', { class: 'sat', 'data-id': x.id, transform: 'translate(' + (C + Math.cos(a) * RING_R).toFixed(1) + ',' + (C + Math.sin(a) * RING_R).toFixed(1) + ')' }, enRot);
      s('circle', { r: 7, class: 'sat-dot' }, g); s('title', {}, g).textContent = x.id + ' · ' + x.name;
      return g;
    });
    var enLab = s('text', { class: 'en-label' }, en);
    var tp = s('textPath', { href: '#' + id + 'arc', startOffset: '50%', 'text-anchor': 'middle' }, enLab);
    tp.textContent = '04  ·  ' + enabler.name.toUpperCase();

    // spokes engine -> core (demand flowing in)
    var spokes = engines.map(function (p, i) {
      var a = ANG[i] * Math.PI / 180, x1 = C + Math.cos(a) * (ENG_R - NODE_R - 6), y1 = C + Math.sin(a) * (ENG_R - NODE_R - 6), x2 = C + Math.cos(a) * 64, y2 = C + Math.sin(a) * 64;
      var g = s('g', { class: 'spoke', 'data-i': i }, svg);
      s('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'sp-base' }, g);
      s('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'sp-flow' }, g);
      return g;
    });
    // enabler links: ring -> engines
    var links = engines.map(function (p, i) {
      var a = ANG[i] * Math.PI / 180, x1 = C + Math.cos(a) * (RING_R - 10), y1 = C + Math.sin(a) * (RING_R - 10), x2 = C + Math.cos(a) * (ENG_R + NODE_R + 8), y2 = C + Math.sin(a) * (ENG_R + NODE_R + 8);
      return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'en-link' }, svg);
    });

    // core
    var core = s('g', { class: 'core' }, svg);
    s('circle', { cx: C, cy: C, r: 120, fill: 'url(#' + id + 'halo)', class: 'core-halo' }, core);
    s('circle', { cx: C, cy: C, r: 76, class: 'core-orbit' }, core);
    var ct = s('text', { class: 'core-arc' }, core);
    var ctp = s('textPath', { href: '#' + id + 'carc', startOffset: '50%', 'text-anchor': 'middle' }, ct); ctp.textContent = S.direction.financial_objective.toUpperCase();
    s('circle', { cx: C, cy: C, r: 58, fill: 'url(#' + id + 'core)', class: 'core-ball' }, core);
    var t1 = s('text', { x: C, y: C - 4, class: 'core-t' }, core);
    lines(S.direction.north_star, 9).forEach(function (l, k) { var sp = s('tspan', { x: C, dy: k ? 17 : 0 }, t1); sp.textContent = l; });
    var t2 = s('text', { x: C, y: C - 24, class: 'core-k' }, core); t2.textContent = 'NORTH STAR';

    // engines
    var nodes = engines.map(function (p, i) {
      var a = ANG[i] * Math.PI / 180, x = C + Math.cos(a) * ENG_R, y = C + Math.sin(a) * ENG_R;
      var g = s('g', { class: 'node', 'data-i': i, transform: 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')' }, svg);
      var orbit = s('g', { class: 'orbit' }, g);
      s('circle', { r: SAT_R, class: 'orbit-line' }, orbit);
      var rot = s('g', { class: 'orbit-rot' }, orbit);
      var sats = U.byPillar(p.id).map(function (x2, j, all) {
        var b = (j / all.length) * Math.PI * 2 + i;
        var sg = s('g', { class: 'sat', 'data-id': x2.id, transform: 'translate(' + (Math.cos(b) * SAT_R).toFixed(1) + ',' + (Math.sin(b) * SAT_R).toFixed(1) + ')' }, rot);
        s('circle', { r: 6.5, class: 'sat-dot' }, sg); s('title', {}, sg).textContent = x2.id + ' · ' + x2.name;
        return sg;
      });
      var body = s('g', { class: 'node-body' }, g);
      s('circle', { r: NODE_R + 9, class: 'node-ring' }, body);
      s('circle', { r: NODE_R, fill: 'url(#' + id + 'node)', class: 'node-ball' }, body);
      s('circle', { r: NODE_R, fill: 'url(#' + id + 'on)', class: 'node-ball-on' }, body);
      var n = s('text', { y: -6, class: 'node-n' }, body); n.textContent = '0' + (i + 1);
      var r = s('text', { y: 14, class: 'node-r' }, body); r.textContent = U.role(p.role).replace(/ engine$/, '').toUpperCase();
      // the full name outside the node
      // the top engine is labelled at its side, the lower two under their orbit (clear of the satellites and the ring)
      var side = y < C, ls = lines(p.name, side ? 14 : 20), lx = side ? SAT_R + 20 : 0;
      var lab = s('text', { class: 'node-label' + (side ? ' side' : ''), y: side ? 5 - (ls.length - 1) * 8.5 : SAT_R + 22 }, g);
      ls.forEach(function (l, k) { var sp = s('tspan', { x: lx, dy: k ? 17 : 0 }, lab); sp.textContent = l; });
      return { g: g, rot: rot, sats: sats };
    });

    var api = {
      svg: svg, nodes: nodes, enRot: enRot, active: -2,
      set: function (i) {
        if (i === api.active) return; api.active = i;
        svg.setAttribute('data-active', i);
        nodes.forEach(function (n, k) { n.g.classList.toggle('on', k === i); n.g.classList.toggle('dim', i >= 0 && i !== k && i !== 3); });
        spokes.forEach(function (sp, k) { sp.classList.toggle('on', k === i || i === 3); });
        en.classList.toggle('on', i === 3); en.classList.toggle('dim', i >= 0 && i < 3);
        links.forEach(function (l) { l.classList.toggle('on', i === 3); });
      },
      spin: function (t, k) {
        nodes.forEach(function (n, i) { n.rot.setAttribute('transform', 'rotate(' + ((t * (i % 2 ? -1 : 1) * (api.active === i ? 9 : 4)) % 360).toFixed(2) + ')'); });
        enRot.setAttribute('transform', 'rotate(' + ((t * (api.active === 3 ? 3.2 : 1.3)) % 360).toFixed(2) + ' ' + C + ' ' + C + ')');
      }
    };
    // satellites open their initiative
    svg.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.sat'); if (g && window.PORTFOLIO) window.PORTFOLIO.open(g.getAttribute('data-id'), g); });
    return api;
  }

  // ---------------------------------------------------------------- the copy for one pillar
  function panel(p, i) {
    var inits = U.byPillar(p.id);
    var row = function (k, txt) { return '<div class="pr"><span class="pr-k">' + k + '</span><p class="ar" lang="ar" dir="rtl">' + U.esc(txt) + '</p></div>'; };
    return '<p class="pc-k"><span class="pc-n">0' + (i + 1) + '<small>/04</small></span><span class="pc-role">' + U.role(p.role) + '</span><span class="pc-id">' + p.id + '</span></p>' +
      '<h3>' + U.esc(p.name) + '</h3>' +
      '<div class="pc-rows">' + row('Problem', p.problem_ar) + row('Strategic choice', p.choice_ar) + row('Outcome', p.outcome_ar) + '</div>' +
      '<p class="pc-ik">Initiatives under this pillar <b>' + inits.length + '</b></p>' +
      '<ul class="pc-inits">' + inits.map(function (x) {
        return '<li><button type="button" class="ichip" data-id="' + x.id + '"><span class="ichip-n">' + U.num(x.id) + '</span><span class="ichip-t">' + U.esc(x.name) + '</span></button></li>';
      }).join('') + '</ul>';
  }

  // ---------------------------------------------------------------- build
  var D, panels = [], rail = [], stepDiagrams = [], sec, active = -1;
  function build() {
    sec = document.getElementById('system');
    D = diagram(document.getElementById('diagram'), false);
    var copy = document.getElementById('stage-copy'), railBox = document.getElementById('stage-rail'), steps = document.getElementById('steps');
    S.pillars.forEach(function (p, i) {
      panels.push(U.el('article', 'pc', copy, panel(p, i)));
      var li = U.el('li', '', railBox, '<button type="button"><span class="rn">0' + (i + 1) + '</span><span class="rt">' + U.esc(p.name) + '</span><i><b></b></i></button>');
      li.firstChild.addEventListener('click', function () { var st = E.sec('system'); E.scrollTo(st.top + (i + 0.45) * STEP * E.vh); });
      rail.push(li);
      // mobile: a stacked step with its own small diagram
      var st = U.el('article', 'step', steps);
      st.setAttribute('data-rise', '');
      var dh = U.el('div', 'step-dg', st);
      var d2 = diagram(dh, true); d2.set(i); stepDiagrams.push(d2);
      U.el('div', 'pc pc-static', st, panel(p, i));
    });
    // initiative chips open the sheet
    sec.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.ichip'); if (b && window.PORTFOLIO) window.PORTFOLIO.open(b.getAttribute('data-id'), b); });

    E.onMeasure(function () {
      sec.style.height = E.mobile ? '' : Math.round(E.vh * (1 + S.pillars.length * STEP)) + 'px';
    });
    E.onFrame(render);
  }

  function render() {
    if (E.mobile) return;
    var st = E.sec('system'); if (E.y < st.top - E.vh * 1.2 || E.y > st.top + st.h + 20) return;
    var p = E.progress('system'), f = p * S.pillars.length, i = Math.min(S.pillars.length - 1, Math.floor(f));
    if (i !== active) { active = i; D.set(i); rail.forEach(function (li, k) { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); }); }
    // panels crossfade, scrubbed: fade out over the last 14% of a step, the next fades in over the first 14% of its own
    panels.forEach(function (el, k) {
      var local = f - k, vin = k === 0 ? 1 : E.smooth(local / 0.14), vout = k === panels.length - 1 ? 0 : E.smooth((local - 0.86) / 0.14);
      var v = local < 0 ? (k === 0 ? 1 : 0) : local > 1 ? (k === panels.length - 1 ? 1 : 0) : Math.min(vin, 1 - vout);
      if (E.still) v = k === i ? 1 : 0;
      var dy = local < 0.5 ? (1 - v) * 28 : -(1 - v) * 28;
      E.css(el, 'opacity', v.toFixed(3)); E.css(el, 'transform', 'translate3d(0,' + dy.toFixed(1) + 'px,0)');
      E.css(el, 'visibility', v < 0.01 ? 'hidden' : 'visible'); E.css(el, 'pointer-events', v > 0.5 ? 'auto' : 'none');
    });
    rail.forEach(function (li, k) { E.css(li.querySelector('b'), 'transform', 'scaleX(' + E.c01(f - k).toFixed(3) + ')'); });
    // the diagram turns a little toward the active pillar and leans with the pointer
    var tilt = 'perspective(1400px) rotateX(' + (E.my * -3).toFixed(2) + 'deg) rotateY(' + (E.mx * 4).toFixed(2) + 'deg)';
    E.css(D.svg, 'transform', tilt);
    if (!E.still) D.spin(E.t / 1000, i);
  }

  window.SYSTEM = { build: build, diagram: diagram };
})();
