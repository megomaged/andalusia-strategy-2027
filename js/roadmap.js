/* 06 — Indicative roadmap Q1–Q4: 15 items on a timeline. The first item of a quarter carries the quarter theme
   ("Align & Prove — …"): the text is split at " — " for display only. Items linked to a FOCUS open the sheet. */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var fill, cols = [], sec;

  function card(r) {
    var parts = r.label.split(' — '), lab = parts.length > 1 ? parts.slice(1).join(' — ') : r.label;
    if (!r.focus) {
      return '<li class="rc rc-theme" data-rise><span class="rc-k">' + r.id + '</span><span class="rc-t">' + U.esc(lab) + '</span><span class="rc-f">Quarter theme · no single initiative</span></li>';
    }
    var x = U.init(r.focus), pi = U.pillarIndex(x.pillar);
    return '<li class="rc-li" data-rise><button type="button" class="rc rc-p' + (pi + 1) + '" data-id="' + x.id + '" data-pillar="' + x.pillar + '">' +
      '<span class="rc-k">' + r.id + '<i>' + U.num(x.id) + '</i></span>' +
      '<span class="rc-t">' + U.esc(lab) + '</span>' +
      '<span class="rc-f"><em class="dot"></em>' + U.esc(x.name) + '</span>' +
      '<span class="rc-go" aria-hidden="true"><svg viewBox="0 0 20 20" width="12" height="12"><path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '</button></li>';
  }

  function build() {
    sec = document.getElementById('roadmap');
    var qs = ['Q1', 'Q2', 'Q3', 'Q4'];
    document.getElementById('rm-legend').innerHTML = S.pillars.map(function (p, i) {
      return '<span class="lg lg-p' + (i + 1) + '"><em class="dot"></em><b>0' + (i + 1) + '</b> ' + U.esc(p.name) + '</span>';
    }).join('');
    var tl = document.getElementById('rm-grid');
    tl.innerHTML = '<div class="rm-track" aria-hidden="true"><i class="rm-line"></i><i class="rm-fill" id="rm-fill"></i></div>' + qs.map(function (q, i) {
      var items = S.roadmap.filter(function (r) { return r.quarter === q; });
      var theme = items[0].label.split(' — ')[0];
      return '<section class="rq" data-q="' + q + '"><header class="rq-h"><span class="rq-node" aria-hidden="true"></span><p class="rq-q">' + q + '</p>' +
        '<h3>' + U.esc(theme) + '</h3><p class="rq-c"><b>' + items.length + '</b> ' + (items.length === 1 ? 'item' : 'items') + '</p></header>' +
        '<ol class="rq-list">' + items.map(card).join('') + '</ol></section>';
    }).join('');
    fill = document.getElementById('rm-fill');
    cols = [].slice.call(tl.querySelectorAll('.rq'));
    tl.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button.rc'); if (b) window.PORTFOLIO.open(b.getAttribute('data-id'), b); });
    // hover: the same pillar stays lit, others step back
    tl.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('button.rc'); tl.setAttribute('data-hl', b ? b.getAttribute('data-pillar') : ''); });
    tl.addEventListener('pointerleave', function () { tl.setAttribute('data-hl', ''); });
    E.onFrame(frame);
  }

  function frame() {
    var s = E.sec('roadmap'); if (E.y + E.vh < s.top || E.y > s.top + s.h) return;
    var g = document.getElementById('rm-grid').getBoundingClientRect();
    // the timeline draws itself as the grid passes the reading line
    var p = E.still ? 1 : E.c01((E.vh * 0.75 - g.top) / Math.max(1, g.height * 0.7));
    E.css(fill, 'transform', E.mobile ? 'scaleY(' + p.toFixed(4) + ')' : 'scaleX(' + p.toFixed(4) + ')');
    cols.forEach(function (c, i) { c.classList.toggle('lit', p >= (E.mobile ? i / 4 : i / 4 + 0.02)); });
  }
  window.ROADMAP = { build: build };
})();
