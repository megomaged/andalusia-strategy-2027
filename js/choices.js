/* 04 — Strategic choices (9, numbered set) and trade-offs (12, a balance that tips toward what we choose).
   Text is exact from MASTER_2027_REFERENCE; "X before Y" choices only get typographic emphasis on "before". */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U;
  var $ = function (id) { return document.getElementById(id); };

  function choiceHTML(c) {
    var m = c.text.match(/^(.*?) before (.*)$/);
    var t = m ? '<b>' + U.esc(m[1]) + '</b> <em>before</em> <span>' + U.esc(m[2]) + '</span>' : '<b>' + U.esc(c.text) + '</b>';
    return '<li class="ch" data-rise><span class="ch-n">' + U.num(c.id) + '</span><p class="ch-t">' + t + '</p><span class="ch-id">' + c.id + '</span></li>';
  }

  // ---------------------------------------------------------------- the balance
  var rows = [], active = -1, hover = -1, held = -1, heldY = 0, beam, panL, panR, labL, labR, cnt, scale;
  var th = 0, tv = 0, TARGET = -11;          // beam angle (deg), velocity; negative = left (we choose) goes down
  var W = 560, CX = 280, CY = 120, ARM = 205, HANG = 96;

  function scaleSVG() {
    return '<svg class="tb-svg" viewBox="0 0 ' + W + ' 330" aria-hidden="true">' +
      '<defs><radialGradient id="tbW" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#3a8f7c"/><stop offset=".55" stop-color="#0a5249"/><stop offset="1" stop-color="#023635"/></radialGradient>' +
      '<radialGradient id="tbG" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".45" stop-color="#e9cf98"/><stop offset="1" stop-color="#a8792c"/></radialGradient></defs>' +
      '<path class="tb-post" d="M' + CX + ' ' + (CY + 6) + ' L' + CX + ' 300"/>' +
      '<path class="tb-base" d="M' + (CX - 70) + ' 304 Q' + CX + ' 292 ' + (CX + 70) + ' 304"/>' +
      '<g id="tb-beam"><line class="tb-bar" x1="' + (CX - ARM) + '" y1="' + CY + '" x2="' + (CX + ARM) + '" y2="' + CY + '"/>' +
      '<circle class="tb-end" cx="' + (CX - ARM) + '" cy="' + CY + '" r="4"/><circle class="tb-end" cx="' + (CX + ARM) + '" cy="' + CY + '" r="4"/></g>' +
      '<circle class="tb-pivot" cx="' + CX + '" cy="' + CY + '" r="9"/>' +
      '<g id="tb-panL" class="tb-pan tb-pan-l"><path class="tb-str" d="M0 0 L-46 ' + HANG + ' M0 0 L46 ' + HANG + '"/><path class="tb-dish" d="M-58 ' + HANG + ' Q0 ' + (HANG + 30) + ' 58 ' + HANG + ' Z"/><circle class="tb-wt" cx="0" cy="' + (HANG - 18) + '" r="19" fill="url(#tbW)"/></g>' +
      '<g id="tb-panR" class="tb-pan tb-pan-r"><path class="tb-str" d="M0 0 L-46 ' + HANG + ' M0 0 L46 ' + HANG + '"/><path class="tb-dish" d="M-58 ' + HANG + ' Q0 ' + (HANG + 30) + ' 58 ' + HANG + ' Z"/><circle class="tb-wt tb-wt-x" cx="0" cy="' + (HANG - 12) + '" r="13"/></g>' +
      '</svg>';
  }

  function setActive(i, kick) {
    if (i === active || i < 0) return;
    active = i;
    var t = S.tradeoffs[i];
    rows.forEach(function (r, k) { r.classList.toggle('on', k === i); });
    labL.querySelector('b').textContent = t.choose;
    labR.querySelector('b').textContent = t.expense;
    cnt.innerHTML = '<b>' + U.num(t.id) + '</b> / ' + S.tradeoffs.length + ' · ' + t.id;
    scale.classList.remove('swap'); void scale.offsetWidth; scale.classList.add('swap');
    if (kick !== false && !E.still) tv += 140;          // the beam lifts a little, then settles back to the chosen side
  }

  function place() {
    var a = th * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    var lx = CX - ARM * cos, ly = CY - ARM * sin, rx = CX + ARM * cos, ry = CY + ARM * sin;
    beam.setAttribute('transform', 'rotate(' + th.toFixed(2) + ' ' + CX + ' ' + CY + ')');
    panL.setAttribute('transform', 'translate(' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')');
    panR.setAttribute('transform', 'translate(' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ')');
    // HTML labels follow the pans (in % of the svg box)
    E.css(labL, 'transform', 'translate3d(0,' + ((ly - CY) / 330 * scale.querySelector('.tb-svg').clientHeight).toFixed(1) + 'px,0)');
    E.css(labR, 'transform', 'translate3d(0,' + ((ry - CY) / 330 * scale.querySelector('.tb-svg').clientHeight).toFixed(1) + 'px,0)');
  }

  function frame(e, dt) {
    var s = E.sec('choices'); if (E.y + E.vh < s.top || E.y > s.top + s.h) return;
    // which trade-off is active: hover wins, else the row nearest the reading line
    if (held >= 0 && Math.abs(E.y - heldY) > 140) held = -1;
    if (hover >= 0) setActive(hover);
    else if (held >= 0) setActive(held);
    else {
      var line = E.vh * (E.mobile ? 0.62 : 0.5), best = -1, bd = 1e9;
      for (var k = 0; k < rows.length; k++) { var b = rows[k].getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - line); if (d < bd) { bd = d; best = k; } }
      setActive(best);
    }
    if (E.still) { th = TARGET; tv = 0; }
    else {
      var k2 = 60, c = 9, h = Math.min(dt, 32) / 1000;
      tv += (-k2 * (th - TARGET) - c * tv) * h; th += tv * h;
      th = E.clamp(th, -20, 14);
    }
    place();
  }

  function build() {
    $('ch-list').innerHTML = S.choices.map(choiceHTML).join('');
    scale = $('tb-scale');
    scale.innerHTML = '<p class="tb-cnt" id="tb-cnt"></p>' + scaleSVG() +
      '<div class="tb-lab tb-lab-l" id="tb-labL"><small>We choose</small><b></b></div>' +
      '<div class="tb-lab tb-lab-r" id="tb-labR"><small>At the expense of</small><b></b></div>';
    beam = $('tb-beam'); panL = $('tb-panL'); panR = $('tb-panR'); labL = $('tb-labL'); labR = $('tb-labR'); cnt = $('tb-cnt');
    var list = $('tb-list');
    list.innerHTML = S.tradeoffs.map(function (t, i) {
      return '<li><button type="button" class="tr" data-i="' + i + '"><span class="tr-n">' + U.num(t.id) + '</span>' +
        '<span class="tr-c"><small>We choose</small><b>' + U.esc(t.choose) + '</b></span>' +
        '<span class="tr-v" aria-hidden="true"><i></i></span>' +
        '<span class="tr-x"><small>At the expense of</small><s>' + U.esc(t.expense) + '</s></span></button></li>';
    }).join('');
    rows = [].slice.call(list.querySelectorAll('.tr'));
    rows.forEach(function (r, i) {
      r.addEventListener('mouseenter', function () { if (E.fine) hover = i; });
      r.addEventListener('mouseleave', function () { if (hover === i) hover = -1; });
      r.addEventListener('focus', function () { if (r.matches(':focus-visible')) hover = i; });
      r.addEventListener('blur', function () { if (hover === i) hover = -1; });
      r.addEventListener('click', function () { held = i; heldY = E.y; setActive(i); });
    });
    setActive(0, false); th = TARGET; place();
    E.onFrame(frame);
  }
  window.CHOICES = { build: build, select: function (i) { held = i; heldY = E.y; setActive(i); } };
})();
