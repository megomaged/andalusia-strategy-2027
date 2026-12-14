/* 07 — How value is measured.
   (a) the value chain, lit node by node as it crosses the reading line
   (b) the North Star definition + attribution window + "Not Yet Measured"
   (c) Scoring Model V0.1 explainer: hard gates, then weights; a sandbox (no real opportunity, starts Unscored)
   (d) the 90-day test for AI initiatives
   Rules and labels come from window.STRATEGY.measure (each string verified verbatim at build time). */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U, M = S.measure;
  var $ = function (id) { return document.getElementById(id); };
  var CHAIN = ['Business need', 'Opportunity', 'Strategy', 'Action', 'Outcome', 'Attended Patients', 'Revenue'];   // ticket wording
  var chainNodes = [], chainFill;

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var ARROW = '<svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true"><path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // ---------------------------------------------------------------- (a) chain
  function buildChain() {
    var box = $('vc-chain');
    box.innerHTML = '<div class="vc-track" aria-hidden="true"><i class="vc-line"></i><i class="vc-fill" id="vc-fill"></i></div>' +
      '<ol class="vc-nodes">' + CHAIN.map(function (c, i) {
        var cls = i === 5 ? ' vc-ns' : i === 6 ? ' vc-rev' : '';
        var k = i === 5 ? 'North Star' : i === 6 ? 'Financial objective' : 'Step ' + (i + 1);
        return '<li class="vc' + cls + '"><span class="vc-dot" aria-hidden="true"><i></i></span><small>' + k + '</small><b>' + c + '</b></li>';
      }).join('') + '</ol>';
    chainNodes = [].slice.call(box.querySelectorAll('.vc'));
    chainFill = $('vc-fill');
    $('vc-trace').innerHTML = '<span class="vt-k">Traceability, for every department strategy and initiative</span><span class="vt-p">' +
      M.traceability.split(' → ').map(function (t) { return '<em>' + U.esc(t) + '</em>'; }).join('<i aria-hidden="true">→</i>') + '</span>';
  }
  function chainFrame() {
    var b = $('vc-chain').getBoundingClientRect();
    var p = E.still ? 1 : E.c01((E.vh * 0.82 - b.top) / (E.vh * 0.5));
    if (E.mobile) p = E.still ? 1 : E.c01((E.vh * 0.8 - b.top) / Math.max(1, b.height + E.vh * 0.1));
    E.css(chainFill, 'transform', (E.mobile ? 'scaleY(' : 'scaleX(') + p.toFixed(4) + ')');
    chainNodes.forEach(function (n, i) { n.classList.toggle('on', p >= i / (CHAIN.length - 1) - 0.001); });
  }

  // ---------------------------------------------------------------- (b) north star
  function buildNorthStar() {
    var N = M.north_star;
    $('ns-def').innerHTML =
      '<p class="mk">The North Star, defined</p>' +
      '<h3>Attended Patients</h3>' +
      '<div class="ns-two">' +
        '<div class="ns-m"><small>Measure 1</small><b>' + U.esc(N.measures[0]) + '</b><p>' + U.esc(cap(N.unique_note)) + '</p></div>' +
        '<div class="ns-plus" aria-hidden="true">+</div>' +
        '<div class="ns-m"><small>Measure 2</small><b>' + U.esc(N.measures[1]) + '</b><p>Counted alongside, as its own measure</p></div>' +
      '</div>' +
      '<div class="ns-split"><span class="ns-sp ns-new">New</span><span class="ns-sp ns-ret">Returning</span><em>' + U.esc(cap(N.split)) + '</em></div>' +
      '<p class="ns-src">' + ARROW + U.esc(cap(N.aggregates)) + ' · definition ' + U.esc(N.pending) + '</p>';

    // attribution window: touches inside 30 days before the qualified booking; the last eligible one gets the credit
    var touches = [{ d: 4, kind: 'out' }, { d: 9, kind: 'el' }, { d: 15, kind: 'view' }, { d: 21, kind: 'el' }, { d: 26, kind: 'view' }, { d: 31.5, kind: 'el', last: true }];
    var X0 = 60, X1 = 520, xb = function (d) { return X0 + (d - 2) / 34 * (X1 - X0); };   // day 2..36 on the axis; booking at day 33.5
    var BOOK = 33.5, W0 = BOOK - 30;
    $('ns-attr').innerHTML =
      '<p class="mk">Who gets the credit <span class="badge-draft">Proposal</span></p>' +
      '<h3>' + U.esc(cap(N.attribution.replace(' (proposal)', ''))) + '</h3>' +
      '<svg class="at-svg" viewBox="0 0 640 150" role="img" aria-label="Attribution window: thirty days before the qualified booking; the last eligible marketing touch is credited; view-only touches are not counted">' +
        '<rect class="at-win" x="' + xb(W0) + '" y="34" width="' + (xb(BOOK) - xb(W0)) + '" height="62" rx="12"/>' +
        '<text class="at-wl" x="' + (xb(W0) + 12) + '" y="52">30-day lookback</text>' +
        '<line class="at-axis" x1="' + X0 + '" y1="82" x2="600" y2="82"/>' +
        touches.map(function (t) {
          var x = xb(t.d);
          return '<g class="at-t at-' + t.kind + (t.last ? ' at-last' : '') + '"><line x1="' + x + '" y1="70" x2="' + x + '" y2="82"/><circle cx="' + x + '" cy="' + (t.last ? 66 : 66) + '" r="' + (t.last ? 8 : 5.5) + '"/></g>';
        }).join('') +
        '<g class="at-book"><line x1="' + xb(BOOK) + '" y1="28" x2="' + xb(BOOK) + '" y2="100"/><text x="' + xb(BOOK) + '" y="20">Qualified booking</text></g>' +
        '<path class="at-arc" d="M' + xb(BOOK) + ' 100 Q' + ((xb(BOOK) + 590) / 2) + ' 140 590 100"/>' +
        '<g class="at-att"><circle cx="596" cy="82" r="11"/><text x="596" y="122">Attendance</text></g>' +
        '<text class="at-cap" x="' + (xb(31.5) + 6) + '" y="112" text-anchor="end">Last eligible touch</text>' +
      '</svg>' +
      '<ul class="at-rules">' + N.attribution_detail.map(function (r) { return '<li>' + U.esc(cap(r)) + '</li>'; }).join('') + '</ul>' +
      '<p class="at-legend"><span><i class="lg-el"></i>Eligible marketing touch</span><span><i class="lg-view"></i>View-only</span><span><i class="lg-out"></i>Outside the window</span></p>';

    $('ns-empty').innerHTML =
      '<p class="mk">Until a source exists</p>' +
      '<div class="nym"><span class="nym-k"><i class="kpi-orb-s"></i>Attended Patients</span><b>' + U.esc(N.empty) + '</b><small>' + U.esc(cap(N.empty_rule)) + '</small></div>' +
      '<ol class="nym-st">' + N.states.map(function (s, i) { return '<li class="' + (i === 0 ? 'on' : '') + '"><i></i>' + U.esc(s) + '</li>'; }).join('') + '</ol>';

    $('ns-cats').innerHTML = '<p class="mk">Kept apart, never added together</p>' +
      '<ul class="cats">' + M.value_categories.replace(' are separate categories', '').split(', ').map(function (c) { return '<li>' + U.esc(cap(c)) + '</li>'; }).join('') + '</ul>';
  }

  // ---------------------------------------------------------------- (c) scoring sandbox
  var vals = [];
  function buildScoring() {
    var Sc = M.scoring;
    $('sc-gates').innerHTML = '<p class="mk"><b class="sc-step">1</b>Hard gates first</p><h3>An opportunity that fails a gate is not scored — it is routed.</h3>' +
      '<ul class="gates">' + Sc.gates.map(function (g) { return '<li><span class="g-when">' + U.esc(cap(g.when)) + '</span><span class="g-arr" aria-hidden="true">' + ARROW + '</span><span class="g-then">' + U.esc(g.then) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="sc-note">' + U.esc(cap(Sc.scope)) + '.</p>';
    vals = Sc.factors.map(function () { return null; });
    var opts = [null, 0, 1, 2, 3, 4, 5];
    $('sc-weights').innerHTML = '<p class="mk"><b class="sc-step">2</b>Then the weights <span class="badge-ver">' + U.esc(Sc.name) + '</span></p>' +
      '<div class="wbar" aria-hidden="true">' + Sc.factors.map(function (f, i) { return '<span class="wb wb-' + i + '" style="flex:' + f.weight + '"><b>' + f.weight + '</b></span>'; }).join('') + '</div>' +
      '<div class="sc-rows">' + Sc.factors.map(function (f, i) {
        return '<div class="sc-r" data-f="' + i + '"><span class="sc-name"><i class="wb-' + i + '"></i>' + U.esc(f.name) + '<em>' + f.weight + '%</em></span>' +
          '<span class="seg" role="radiogroup" aria-label="' + U.esc(f.name) + ', 0 to 5">' + opts.map(function (o) {
            return '<button type="button" role="radio" aria-checked="' + (o === null) + '" class="' + (o === null ? 'on u' : '') + '" data-v="' + (o === null ? '' : o) + '">' + (o === null ? '?' : o) + '</button>';
          }).join('') + '</span></div>';
      }).join('') + '</div>' +
      '<p class="sc-note">' + U.esc(cap(Sc.scale)) + ' · <b>?</b> = no evidence yet</p>';
    $('sc-result').innerHTML = '<p class="mk"><b class="sc-step">3</b>The tier</p>' +
      '<div class="sr-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="sr-bg" cx="60" cy="60" r="50"/><circle class="sr-fg" id="sr-fg" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="0 100"/></svg>' +
      '<div class="sr-c"><b id="sr-score">—</b><small id="sr-sub">score</small></div></div>' +
      '<p class="sr-tier" id="sr-tier" aria-live="polite"></p>' +
      '<ol class="tiers">' + Sc.tiers.map(function (t) { return '<li data-t="' + t.tier + '"><b>' + t.tier + '</b><span>' + (t.tier === 'P3' ? '< 50' : t.min + '–' + t.max) + '</span></li>'; }).join('') + '<li data-t="U"><b>Unscored</b><span>unknown ≠ 0</span></li></ol>' +
      '<p class="sc-demo">Explainer only — not a real opportunity. No opportunity is scored on this page.</p>' +
      '<div class="sc-act"><button type="button" class="btn-ghost" id="sc-reset">Reset to unknown</button><button type="button" class="btn-ghost" id="sc-try">Try an example</button></div>';
    $('sc-weights').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.seg button'); if (!b) return;
      var r = b.closest('.sc-r'), i = +r.getAttribute('data-f'), v = b.getAttribute('data-v');
      vals[i] = v === '' ? null : +v; renderScore();
    });
    $('sc-reset').addEventListener('click', function () { vals = vals.map(function () { return null; }); renderScore(); });
    $('sc-try').addEventListener('click', function () { vals = [4, 4, 3, 3, 3, 2]; renderScore(); });
    renderScore();
  }
  function renderScore() {
    var Sc = M.scoring;
    [].forEach.call(document.querySelectorAll('#sc-weights .sc-r'), function (r, i) {
      [].forEach.call(r.querySelectorAll('button'), function (b) {
        var v = b.getAttribute('data-v'), on = (v === '' ? null : +v) === vals[i];
        b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      r.classList.toggle('known', vals[i] !== null);
    });
    var unknown = vals.some(function (v) { return v === null; });
    var score = 0; Sc.factors.forEach(function (f, i) { score += f.weight * (vals[i] || 0) / 5; });
    score = Math.round(score);
    var tier = unknown ? 'U' : Sc.tiers.filter(function (t) { return score >= t.min && score <= t.max; })[0].tier;
    $('sr-score').textContent = unknown ? '—' : score;
    $('sr-sub').textContent = unknown ? 'no score' : 'of 100';
    $('sr-fg').setAttribute('stroke-dasharray', (unknown ? 0 : score) + ' 100');
    $('sc-result').setAttribute('data-tier', tier);
    var n = vals.filter(function (v) { return v === null; }).length;
    $('sr-tier').innerHTML = unknown ? '<b>Unscored</b> · ' + n + ' of ' + vals.length + ' factors have no evidence — unknown is not 0'
      : '<b>' + tier + '</b> · weighted score ' + score;
    [].forEach.call(document.querySelectorAll('#sc-result .tiers li'), function (li) { li.classList.toggle('on', li.getAttribute('data-t') === tier); });
  }

  // ---------------------------------------------------------------- (d) the 90-day test
  var trialFill, trialDots, outcome = 'none';
  function buildTrial() {
    var T = M.trial;
    $('tr90').innerHTML =
      '<div class="t9-head"><p class="mk">AI initiatives · the 90-day test</p><h3>' + U.esc(T.choice) + '.</h3></div>' +
      '<div class="t9-track"><div class="t9-bar"><i class="t9-fill" id="t9-fill"></i><i class="t9-block" title="Blocked period"></i></div>' +
      [0, 30, 60, 90].map(function (d) { return '<span class="t9-cp" style="--x:' + (d / 90 * 100) + '%" data-d="' + d + '"><i></i><b>Day ' + d + '</b></span>'; }).join('') +
      '<span class="t9-bl">Blocked period · captured separately</span></div>' +
      '<div class="t9-grid">' +
        '<div class="t9-c"><small>Clock starts</small><p>' + U.esc(cap(T.start)) + '.</p></div>' +
        '<div class="t9-c"><small>Blocked time</small><p>' + U.esc(cap(T.blocked)) + '.</p></div>' +
        '<div class="t9-c"><small>Evidence</small><p>' + U.esc(T.unknown) + '.</p></div>' +
      '</div>' +
      '<div class="t9-gate"><div class="t9-q"><small>At day 90</small><div class="t9-tg" role="group" aria-label="Outcome at the gate">' +
        '<button type="button" data-o="none" class="on">No demonstrated value</button><button type="button" data-o="value">Value demonstrated</button></div></div>' +
        '<div class="t9-out" id="t9-out" aria-live="polite"></div></div>' +
      '<p class="t9-never">' + U.esc(T.never) + '.</p>';
    trialFill = $('t9-fill'); trialDots = [].slice.call(document.querySelectorAll('#tr90 .t9-cp'));
    $('tr90').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.t9-tg button'); if (b) { outcome = b.getAttribute('data-o'); renderTrial(); } });
    renderTrial();
  }
  function renderTrial() {
    var T = M.trial;
    [].forEach.call(document.querySelectorAll('#tr90 .t9-tg button'), function (b) { b.classList.toggle('on', b.getAttribute('data-o') === outcome); b.setAttribute('aria-pressed', b.getAttribute('data-o') === outcome ? 'true' : 'false'); });
    $('tr90').setAttribute('data-o', outcome);
    $('t9-out').innerHTML = outcome === 'none'
      ? '<p class="t9-r"><b>No automatic continuation.</b> ' + U.esc(cap(T.gate.split(': ')[1])) + '.</p><p class="t9-opts"><span class="o-stop">Stop · reallocate</span><span class="o-alt">or documented exceptional reauthorization</span></p>'
      : '<p class="t9-r"><b>A decision with evidence.</b> Recommendations are drafts; authorized humans approve:</p><p class="t9-opts">' + S.decisions.map(function (d) { return '<span>' + U.esc(d) + '</span>'; }).join('') + '</p>';
  }
  function trialFrame() {
    var b = $('tr90').getBoundingClientRect();
    var p = E.still ? 1 : E.c01((E.vh * 0.8 - b.top) / (E.vh * 0.45));
    E.css(trialFill, 'transform', 'scaleX(' + p.toFixed(4) + ')');
    trialDots.forEach(function (d) { d.classList.toggle('on', p * 90 >= +d.getAttribute('data-d') - 0.5); });
  }

  function build() {
    buildChain(); buildNorthStar(); buildScoring(); buildTrial();
    $('vm-quote').innerHTML = '<p>' + M.philosophy.split('. ').map(function (s, i, a) { return '<span>' + U.esc(s) + (i < a.length - 1 ? '.' : '') + '</span>'; }).join(' ') + '</p>';
    E.onFrame(function () {
      var s = E.sec('value'); if (E.y + E.vh < s.top || E.y > s.top + s.h) return;
      chainFrame(); trialFrame();
    });
  }
  window.MEASURE = { build: build, score: function (v) { vals = v.slice(); renderScore(); }, outcome: function (o) { outcome = o; renderTrial(); } };
})();
