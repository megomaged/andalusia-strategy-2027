/* Boot: build every part from window.STRATEGY, wait for the fonts, then start the engine. */
(function () {
  'use strict';
  // the close: the manifesto's last line, the Arabic line that ends the walkthrough, and the North Star
  function buildClose() {
    var S = window.STRATEGY, U = window.U, D = S.direction;
    document.getElementById('cl-lines').innerHTML = S.manifesto.close.split('. ').map(function (l, i, a) {
      var t = l.replace(/\.$/, '').split(' Must ');
      return '<p class="cl-l" data-rise style="--i:' + i + '"><span>' + U.esc(t[0]) + '</span> <em>Must</em> <span>' + U.esc(t[1]) + '.</span></p>';
    }).join('');
    document.getElementById('cl-ar').textContent = S.closing.ar;
    document.getElementById('cl-ns').innerHTML = '<div class="kpi kpi-ns"><i class="kpi-orb"></i><span class="kpi-k">North Star</span><b>' + U.esc(D.north_star) + '</b></div>' +
      '<span class="cl-arrow" aria-hidden="true">→</span>' +
      '<div class="kpi kpi-fo"><i class="kpi-orb"></i><span class="kpi-k">Financial objective</span><b>' + U.esc(D.financial_objective) + '</b></div>' +
      '<p class="cl-tag">' + U.esc(D.name) + ' · ' + U.esc(D.tagline) + '</p>';
  }
  function boot() {
    window.HERO.build();
    window.SYSTEM.build();
    window.PORTFOLIO.build();
    window.CHOICES.build();
    window.MANIFESTO.build();
    window.ROADMAP.build();
    window.MEASURE.build();
    window.DEPTS.build();
    window.RHYTHM.build();
    buildClose();
    var go = function () { window.ENGINE.start(); };
    if (document.fonts && document.fonts.ready) {
      var done = false, once = function () { if (!done) { done = true; go(); } };
      document.fonts.ready.then(once); setTimeout(once, 1200);
    } else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
