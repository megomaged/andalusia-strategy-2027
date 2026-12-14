/* Hero: direction copy + the living orbit (demand spirals in from business needs to the core, attended patients; the core sends out revenue). */
(function () {
  'use strict';
  var E = window.ENGINE, D = window.STRATEGY.direction;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function copy() {
    $('h-kicker').textContent = 'Marketing Strategy 2027';
    // headline words rise one after another
    var words = D.name.replace(', ', ',\n').split(/(\s+)/);
    $('h-title').innerHTML = words.map(function (w, i) {
      if (w === '\n' || /^\s*\n\s*$/.test(w)) return '<br>';
      if (/^\s+$/.test(w)) return ' ';
      return '<span class="w"><span style="--d:' + (i * 0.045).toFixed(3) + 's">' + esc(w) + '</span></span>';
    }).join('');
    $('h-line').textContent = D.tagline;
    $('h-pair').innerHTML =
      '<div class="kpi kpi-ns"><span class="kpi-k">North Star</span><b>' + esc(D.north_star) + '</b><i class="kpi-orb"></i></div>' +
      '<div class="kpi kpi-fo"><span class="kpi-k">Financial objective</span><b>' + esc(D.financial_objective) + '</b><i class="kpi-orb"></i></div>';
    $('h-vision').textContent = D.vision_ar;
    $('h-meta').innerHTML =
      '<div><dt>Competitive advantage</dt><dd>' + esc(D.competitive_advantage) + '</dd></div>' +
      '<div><dt>Core philosophy</dt><dd>' + esc(D.core_philosophy) + '</dd></div>' +
      '<div><dt>Markets</dt><dd>' + esc(D.scope.replace(', ', ' · ')) + '</dd></div>';
  }

  // ---------------------------------------------------------------- orbit canvas
  // Demand arrives in LANES streams from the outer ring (business needs), spirals in through the demand ring to the core
  // (attended patients); arrivals make the core send out a gold ring (revenue growth).
  var cv, cx, box, labels, W = 0, H = 0, dpr = 1, R = 0, ox = 0, oy = 0, lw = [];
  var parts = [], pulses = [], lastPulse = 0, arrived = 0;
  var TILT = 0.55, LANES = 7, N = 91, TURN = 2.3;
  var LABELS = [
    { k: 'needs', t: 'Business Needs', s: 'From' },
    { k: 'demand', t: 'Demand', s: 'Demand-driven' },
    { k: 'core', t: D.north_star, s: 'To · North Star' },
    { k: 'rev', t: D.financial_objective, s: 'Financial objective' }
  ];
  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }
  function seedParts() {
    parts = [];
    for (var i = 0; i < N; i++) parts.push({ a: (i % LANES) / LANES * Math.PI * 2 + (rnd(i + 2.2) - 0.5) * 0.12, s: rnd(i + 7.3), v: 1 / (10 + rnd(i + 3.1) * 6), z: 0.75 + rnd(i + 9.9) * 0.5 });
  }
  function ease(s) { return s * s * (3 - 2 * s) * 0.5 + s * 0.5; }
  function at(a0, s, spin, tilt) { var r = R * (1 - ease(s) * 0.87), a = a0 + s * TURN + spin; return [ox + Math.cos(a) * r, oy + Math.sin(a) * r * tilt, Math.sin(a)]; }
  function size() {
    var b = box.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    W = b.width; H = b.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    R = E.mobile ? Math.min(W * 0.4, H * 0.72) : Math.min(W * 0.46, H * 0.9);
    lw = [].map.call(labels.children, function (l) { return [l.offsetWidth, l.offsetHeight]; });
  }
  function placeLabels(px, py) {
    var L = labels.children, m = E.mobile;
    var spots = [
      [ox - R * (m ? 0.78 : 0.86), oy - R * TILT * 0.78 - 8],
      [ox + R * (m ? -0.74 : 0.56), oy + R * TILT * 0.8 + (m ? 18 : 10)],
      [ox, oy + R * 0.13 + (m ? 22 : 30)],
      [ox + R * (m ? 0.66 : 0.78), oy - R * TILT * 1.02 - 14]
    ];
    for (var i = 0; i < L.length; i++) {
      var d = (i === 2 ? 0.25 : 1), hw = (lw[i] ? lw[i][0] : 120) / 2 + 6;
      var x = Math.max(hw, Math.min(W - hw, spots[i][0] + px * d)), y = spots[i][1] + py * d;
      E.css(L[i], 'transform', 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)');
    }
  }
  function ell(c, r, t) { c.beginPath(); c.ellipse(ox, oy, r, r * t, 0, 0, Math.PI * 2); }
  function col(g, a) { return 'rgba(' + Math.round(18 + 150 * g) + ',' + Math.round(110 + 11 * g) + ',' + Math.round(92 - 48 * g) + ',' + a.toFixed(3) + ')'; }

  function draw(time, still) {
    var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    var tilt = TILT + E.my * 0.035, spin = time * 0.000035 + E.mx * 0.16;
    var px = E.mx * 10, py = E.my * 6;
    ox = W * 0.5 + px * 0.6; oy = H * (E.mobile ? 0.5 : 0.52) + py * 0.6;

    // the plane: a soft disc, the business-needs ring (dashed), the demand ring
    var g = c.createRadialGradient(ox, oy, 0, ox, oy, R * 1.05);
    g.addColorStop(0, 'rgba(64,255,184,0.13)'); g.addColorStop(0.6, 'rgba(160,255,220,0.08)'); g.addColorStop(1, 'rgba(160,255,220,0)');
    c.save(); c.translate(ox, oy); c.scale(1, tilt); c.translate(-ox, -oy); c.fillStyle = g; c.beginPath(); c.arc(ox, oy, R * 1.05, 0, Math.PI * 2); c.fill(); c.restore();
    c.lineWidth = 1;
    c.setLineDash([2, 7]); c.strokeStyle = 'rgba(2,54,53,0.26)'; ell(c, R, tilt); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(18,110,92,0.22)'; ell(c, R * 0.6, tilt); c.stroke();

    // revenue pulses
    for (var p = pulses.length - 1; p >= 0; p--) {
      var k = (time - pulses[p]) / 5600; if (k >= 1) { pulses.splice(p, 1); continue; }
      var e = 1 - Math.pow(1 - k, 2);
      c.strokeStyle = 'rgba(168,121,44,' + (0.5 * (1 - k) * Math.min(1, k * 8)).toFixed(3) + ')'; c.lineWidth = 1.5;
      ell(c, R * (0.14 + e * 0.95), tilt); c.stroke();
    }

    // the stream lanes, teal outside -> gold near the core
    for (var l = 0; l < LANES; l++) {
      var a0 = l / LANES * Math.PI * 2, prev = at(a0, 0, spin, tilt);
      for (var q = 1; q <= 40; q++) {
        var sq = q / 40, cur = at(a0, sq, spin, tilt), gq = Math.max(0, (sq - 0.5) / 0.5);
        c.strokeStyle = col(gq, (0.05 + 0.2 * Math.sin(sq * Math.PI)) * (cur[2] > 0 ? 1 : 0.6)); c.lineWidth = 1 + sq * 0.6;
        c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(cur[0], cur[1]); c.stroke(); prev = cur;
      }
    }

    var core = R * 0.13, cyCore = oy - core * 0.3;
    function particles(front) {
      for (var i = 0; i < parts.length; i++) {
        var P = parts[i], s = P.s, pt = at(P.a, s, spin, tilt);
        if ((pt[2] > 0) !== front) continue;
        var al = Math.min(1, s / 0.1) * Math.min(1, (1 - s) / 0.08), gold = Math.max(0, (s - 0.5) / 0.5);
        var rr = (1.5 + gold * 1.4) * P.z * (front ? 1.1 : 0.85);
        c.fillStyle = col(gold, al * 0.16); c.beginPath(); c.arc(pt[0], pt[1], rr * 3.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = col(gold, al * (front ? 0.95 : 0.7)); c.beginPath(); c.arc(pt[0], pt[1], rr, 0, Math.PI * 2); c.fill();
      }
    }
    particles(false);

    // the core: attended patients
    var breathe = still ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.0012);
    var halo = c.createRadialGradient(ox, cyCore, core * 0.4, ox, cyCore, core * 3.4);
    halo.addColorStop(0, 'rgba(168,121,44,' + (0.22 + breathe * 0.08).toFixed(3) + ')'); halo.addColorStop(1, 'rgba(168,121,44,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(ox, cyCore, core * 3.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(2,54,53,0.10)'; c.beginPath(); c.ellipse(ox, oy + core * 0.62, core * 0.95, core * 0.2, 0, 0, Math.PI * 2); c.fill();
    var sph = c.createRadialGradient(ox - core * 0.38, cyCore - core * 0.42, core * 0.08, ox, cyCore, core);
    sph.addColorStop(0, '#fffaf0'); sph.addColorStop(0.35, '#ecd5a3'); sph.addColorStop(0.75, '#a8792c'); sph.addColorStop(1, '#6b4a1c');
    c.fillStyle = sph; c.beginPath(); c.arc(ox, cyCore, core, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.arc(ox, cyCore, core - 0.5, Math.PI * 1.05, Math.PI * 1.55); c.stroke();

    particles(true);
    placeLabels(px, py);
  }

  function frame(E2, dt) {
    if (!W) return;
    var b = E.sec('hero'); if (E.y > b.top + b.h + 40) return;          // off screen: rest
    if (E.still) { draw(0, true); return; }
    for (var i = 0; i < parts.length; i++) { var P = parts[i]; P.s += P.v * dt / 1000; if (P.s >= 1) { P.s -= 1; arrived++; } }
    if (arrived >= 6 && E.t - lastPulse > 2600) { pulses.push(E.t); lastPulse = E.t; arrived = 0; }
    draw(E.t, false);
  }

  function build() {
    copy();
    box = $('hero-vis'); cv = $('orbit'); cx = cv.getContext('2d'); labels = $('orbit-labels');
    labels.innerHTML = LABELS.map(function (l) { return '<span class="ol ol-' + l.k + '"><b>' + esc(l.t) + '</b><small>' + esc(l.s) + '</small></span>'; }).join('');
    seedParts();
    if (E.still) { pulses = []; }
    else { pulses = [-1600, -4300]; }
    E.onMeasure(function () { size(); if (E.still) draw(0, true); });
    E.onFrame(frame);
    // hero copy drifts up and fades as you leave the hero (scrubbed)
    var hc = $('hero-copy');
    E.onFrame(function () {
      if (E.mobile || E.still) { E.css(hc, 'transform', ''); E.css(hc, 'opacity', '1'); E.css(box, 'transform', ''); return; }
      var k = E.c01(E.y / (E.vh * 0.9));
      E.css(hc, 'transform', 'translate3d(0,' + (-k * 60).toFixed(1) + 'px,0)'); E.css(hc, 'opacity', (1 - k * 0.9).toFixed(3));
      E.css(box, 'transform', 'translate3d(0,' + (k * 40).toFixed(1) + 'px,0) scale(' + (1 - k * 0.08).toFixed(3) + ')');
    });
  }
  window.HERO = { build: build };
})();
