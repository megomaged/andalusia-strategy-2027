/* 09 — How the Strategy OS runs it: a looping cycle Build → Approve → Act → Weekly review → Decide → Value & executive view → (Build).
   A light travels the ring; while the section is on screen the active step advances on its own until the visitor picks one.
   Arabic lines are from 06_walkthrough_video/01_script/SCRIPT_AR.md (verbatim). */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var R = S.rhythm, N = R.length, C = 300, RAD = 206;
  var active = 0, picked = false, comet, cometTail, nodes = [], arcs = [], head = 0, timer = 0, DWELL = 5200, panel;
  var ICONS = {
    build: 'M7 17V7h10v10H7zM10 10h4M10 13h4',
    approve: 'M6.5 12.5l3.5 3.5 7.5-8',
    act: 'M12 4v4M12 16v4M4 12h4M16 12h4M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0',
    review: 'M5 6h14v12H5zM5 10h14M9 6V4M15 6V4',
    decide: 'M12 4v6M12 10l-6 7M12 10l6 7',
    value: 'M5 18V10M10 18V6M15 18v-5M20 18H4'
  };

  function ang(i) { return -Math.PI / 2 + i / N * Math.PI * 2; }
  function pt(a, r) { return [C + Math.cos(a) * (r || RAD), C + Math.sin(a) * (r || RAD)]; }
  function s(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }

  function buildRing() {
    var svg = s('svg', { class: 'ry', viewBox: '0 0 600 600', 'aria-hidden': 'true' });
    s('circle', { class: 'ry-halo', cx: C, cy: C, r: RAD + 34 }, svg);
    s('circle', { class: 'ry-base', cx: C, cy: C, r: RAD }, svg);
    for (var i = 0; i < N; i++) {
      var a0 = ang(i) + 0.2, a1 = ang(i + 1) - 0.2, p0 = pt(a0), p1 = pt(a1);
      arcs.push(s('path', { class: 'ry-arc', d: 'M' + p0[0] + ' ' + p0[1] + ' A' + RAD + ' ' + RAD + ' 0 0 1 ' + p1[0] + ' ' + p1[1] }, svg));
    }
    // arrow heads on the ring (direction of travel)
    for (var j = 0; j < N; j++) {
      var am = ang(j + 0.5), pm = pt(am), deg = am * 180 / Math.PI + 90;
      s('path', { class: 'ry-chev', d: 'M-5 -4 L1 0 L-5 4', transform: 'translate(' + pm[0] + ' ' + pm[1] + ') rotate(' + (deg - 90) + ')' }, svg);
    }
    cometTail = s('path', { class: 'ry-tail' }, svg);
    comet = s('circle', { class: 'ry-comet', r: 7 }, svg);
    var core = s('g', { class: 'ry-core' }, svg);
    s('circle', { cx: C, cy: C, r: 104 }, core);
    var t1 = s('text', { x: C, y: C - 10, class: 'ry-ck' }, core); t1.textContent = 'STRATEGY OS';
    var t2 = s('text', { x: C, y: C + 20, class: 'ry-ct' }, core); t2.textContent = 'Weekly rhythm';
    var t3 = s('text', { x: C, y: C + 44, class: 'ry-cs' }, core); t3.textContent = 'evidence → decision';
    R.forEach(function (r, i) {
      var p = pt(ang(i));
      var g = s('g', { class: 'ry-node', 'data-i': i, transform: 'translate(' + p[0] + ' ' + p[1] + ')' }, svg);
      s('circle', { class: 'ry-o', r: 40 }, g);
      s('circle', { class: 'ry-ball', r: 31 }, g);
      s('path', { class: 'ry-ic', d: ICONS[r.key], transform: 'translate(-12 -12)' }, g);
      nodes.push(g);
    });
    $('ry-ring').appendChild(svg);
    // labels as HTML buttons around the ring (accessible, crisp)
    var labs = $('ry-labels');
    labs.innerHTML = R.map(function (r, i) {
      var p = pt(ang(i));                                  // under its node
      return '<button type="button" class="ry-lab" data-i="' + i + '" style="--x:' + (p[0] / 6).toFixed(2) + '%;--y:' + ((p[1] + 48) / 6).toFixed(2) + '%"><small>0' + (i + 1) + '</small><b>' + U.esc(r.name) + '</b></button>';
    }).join('');
  }

  function detail(r, i) {
    var extra = '';
    if (r.steps_ar) extra = '<ol class="ry-steps" lang="ar" dir="rtl">' + r.steps_ar.map(function (t, k) { return '<li><b>' + (k + 1) + '</b>' + U.esc(t) + '</li>'; }).join('') + '</ol>';
    if (r.states) extra = '<p class="ry-states">' + r.states.map(function (t) { return '<span>' + t + '</span>'; }).join('<i aria-hidden="true">→</i>') + '</p>';
    if (r.key === 'decide') extra = '<p class="ry-dec">' + S.decisions.map(function (t) { return '<span>' + U.esc(t) + '</span>'; }).join('') + '</p>';
    return '<p class="ry-k"><span class="ry-n">0' + (i + 1) + '<small>/0' + N + '</small></span><span class="ry-line">' + U.esc(r.line) + '</span></p>' +
      '<h3>' + U.esc(r.name) + '</h3>' +
      '<div class="ry-ar" lang="ar" dir="rtl">' + r.ar.map(function (t) { return '<p>' + U.esc(t) + '</p>'; }).join('') + '</div>' + extra +
      '<div class="ry-nav"><button type="button" class="ry-prev" aria-label="Previous step">←</button><span class="ry-dots">' + R.map(function (q, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</span><button type="button" class="ry-next" aria-label="Next step">→</button></div>';
  }

  function set(i, byUser) {
    i = (i + N) % N;
    if (byUser) picked = true;
    if (i === active && panel.innerHTML) return;
    active = i; timer = 0;
    nodes.forEach(function (n, k) { n.classList.toggle('on', k === i); n.classList.toggle('done', false); });
    arcs.forEach(function (a, k) { a.classList.toggle('on', k === (i + N - 1) % N); });
    [].forEach.call(document.querySelectorAll('.ry-lab'), function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    panel.innerHTML = detail(R[i], i);
  }

  function frame(e, dt) {
    var sc = E.sec('rhythm'); if (E.y + E.vh < sc.top || E.y > sc.top + sc.h) return;
    var b = $('ry-ring').getBoundingClientRect(), vis = b.top < E.vh * 0.7 && b.bottom > E.vh * 0.25;
    if (!E.still && vis && !picked) { timer += dt; if (timer > DWELL) set(active + 1); }
    // the comet eases toward the active node, always moving forward around the ring
    var target = active;
    var d = ((target - head) % N + N) % N;
    head = E.still ? target : (head + d * (1 - Math.exp(-3.2 * dt / 1000))) % N;
    if (Math.abs(((target - head) % N + N) % N) < 0.002) head = target;
    var a = ang(head), p = pt(a);
    comet.setAttribute('cx', p[0].toFixed(1)); comet.setAttribute('cy', p[1].toFixed(1));
    var a0 = a - 0.55, p0 = pt(a0);
    cometTail.setAttribute('d', 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + RAD + ' ' + RAD + ' 0 0 1 ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1));
  }

  function build() {
    panel = $('ry-panel');
    buildRing();
    set(0);
    var sec = $('rhythm');
    sec.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.ry-lab, .ry-node, .ry-prev, .ry-next'); if (!t) return;
      if (t.classList.contains('ry-prev')) set(active - 1, true);
      else if (t.classList.contains('ry-next')) set(active + 1, true);
      else set(+t.getAttribute('data-i'), true);
    });
    E.onFrame(frame);
  }
  window.RHYTHM = { build: build, set: function (i) { set(i, true); } };
})();
