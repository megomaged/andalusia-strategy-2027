/* 05 — Manifesto: the Arabic lines light up one by one as you scroll (pinned on desktop, by position on mobile).
   The English triple at the end of the manifesto is the site's closing line (section "close"). */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var lines = [], sec, bar, head, STEP = 0.5;

  function build() {
    var M = S.manifesto;
    sec = document.getElementById('manifesto');
    var t = M.title.split(' — ');
    head = document.getElementById('mf-head');
    head.innerHTML = '<p class="eyebrow"><b>05</b> Manifesto</p>' +
      '<p class="mf-kick">' + U.esc(t[0]) + '</p>' +
      '<h2 class="mf-title">' + U.esc(t[1] || '').split('. ').map(function (w, i, a) { return '<span>' + w + (i < a.length - 1 ? '.' : '') + '</span>'; }).join(' ') + '</h2>';
    var box = document.getElementById('mf-lines');
    box.innerHTML = M.lines_ar.map(function (l, i) { return '<p class="mf-l" style="--i:' + i + '">' + U.esc(l) + '</p>'; }).join('');
    lines = [].slice.call(box.querySelectorAll('.mf-l'));
    bar = document.getElementById('mf-bar');
    E.onMeasure(function () { sec.style.height = E.mobile ? '' : Math.round(E.vh * (1 + M.lines_ar.length * STEP)) + 'px'; });
    E.onFrame(frame);
  }

  function frame() {
    var s = E.sec('manifesto'); if (E.y + E.vh < s.top - 40 || E.y > s.top + s.h + 40) return;
    var n = lines.length, f;
    if (E.mobile) {
      lines.forEach(function (el) {
        var b = el.getBoundingClientRect(), v = E.still ? 1 : E.smooth((E.vh * 0.78 - b.top) / (E.vh * 0.22));
        E.css(el, '--v', v.toFixed(3));
      });
      return;
    }
    f = E.still ? n : E.progress('manifesto') * (n + 0.4);      // f: how many lines are lit (fractional)
    lines.forEach(function (el, i) {
      var v = E.smooth(f - i);                                    // 0 -> 1 while this line is being read
      var past = E.smooth(f - i - 1.4);                           // the line steps back a little once the next one is read
      E.css(el, '--v', (v * (1 - past * 0.35)).toFixed(3));
    });
    E.css(bar, 'transform', 'scaleY(' + E.c01(f / n).toFixed(4) + ')');
  }
  window.MANIFESTO = { build: build };
})();
