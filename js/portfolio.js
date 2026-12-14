/* The portfolio: 21 initiatives as a map, one lane per pillar, grouped by portfolio type inside the lane.
   Filter chips (pillar / type family). Click a tile -> side sheet (desktop) / bottom sheet (mobile) with the Arabic explanation. */
(function () {
  'use strict';
  var E = window.ENGINE, S = window.STRATEGY, U = window.U, L = S.labels_ar;
  var $ = function (id) { return document.getElementById(id); };
  var F = { pillar: 'all', family: 'all' };
  var tiles = [], lanes = [];

  function famCount(f) { return S.initiatives.filter(function (x) { return U.family(x.type) === f; }).length; }
  function chip(group, val, label, count) {
    return '<button type="button" class="chip" data-g="' + group + '" data-v="' + val + '" aria-pressed="false">' + label + (count != null ? '<em>' + count + '</em>' : '') + '</button>';
  }

  function buildFilters() {
    $('f-pillar').innerHTML = '<span class="chips-k">Pillar</span>' + chip('pillar', 'all', 'All pillars', S.initiatives.length) +
      S.pillars.map(function (p, i) { return chip('pillar', p.id, '<b>0' + (i + 1) + '</b>' + U.role(p.role), U.byPillar(p.id).length); }).join('');
    var fams = U.FAMILY_ORDER.filter(function (f) { return famCount(f); });
    $('f-type').innerHTML = '<span class="chips-k">Type</span>' + chip('family', 'all', 'All types', S.initiatives.length) +
      fams.map(function (f) { return chip('family', f, U.words(f), famCount(f)); }).join('');
    document.querySelector('.filters').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.chip'); if (!b) return;
      F[b.getAttribute('data-g')] = b.getAttribute('data-v'); apply();
      var row = b.parentNode; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: E.still ? 'auto' : 'smooth' });
    });
  }

  function tile(x) {
    var intent = x.intent_ar;            // clamped to two lines by CSS; the sheet shows it in full
    return '<button type="button" class="tile" data-id="' + x.id + '">' +
      '<span class="t-top"><span class="t-id">' + U.num(x.id) + '</span><span class="t-go" aria-hidden="true"><svg viewBox="0 0 20 20" width="13" height="13"><path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>' +
      '<span class="t-name">' + U.esc(x.name) + '</span>' +
      (x.sub_ar ? '<span class="t-sub" lang="ar" dir="rtl">' + U.esc(x.sub_ar) + '</span>' : '') +
      '<span class="t-intent" lang="ar" dir="rtl">' + U.arNote(intent) + '</span>' +
      '<span class="t-type">' + U.words(x.type) + '</span>' +
      '</button>';
  }

  function buildMap() {
    var map = $('map');
    S.pillars.forEach(function (p, i) {
      var inits = U.byPillar(p.id).slice().sort(function (a, b) {
        var fa = U.FAMILY_ORDER.indexOf(U.family(a.type)), fb = U.FAMILY_ORDER.indexOf(U.family(b.type));
        return fa - fb || (a.id < b.id ? -1 : 1);
      });
      var lane = U.el('section', 'lane lane-' + (i + 1), map);
      lane.setAttribute('data-pillar', p.id); lane.setAttribute('data-rise', '');
      lane.innerHTML =
        '<header class="lane-h"><span class="lane-n">0' + (i + 1) + '</span><div><p class="lane-role">' + U.role(p.role) + ' · ' + p.id + '</p>' +
        '<h3>' + U.esc(p.name) + '</h3><p class="lane-c"><b>' + inits.length + '</b> initiatives</p></div></header>' +
        '<div class="lane-tiles">' + inits.map(tile).join('') + '</div>';
      lanes.push(lane);
    });
    tiles = [].slice.call(map.querySelectorAll('.tile'));
    map.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.tile'); if (t) open(t.getAttribute('data-id'), t); });
    // hover depth: the tile leans toward the pointer
    if (E.fine && !E.still) {
      map.addEventListener('pointermove', function (e) {
        var t = e.target.closest && e.target.closest('.tile'); if (!t) return;
        var b = t.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        t.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); t.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        t.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%'); t.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      map.addEventListener('pointerout', function (e) { var t = e.target.closest && e.target.closest('.tile'); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); } });
    }
  }

  function apply() {
    var shown = 0;
    [].forEach.call(document.querySelectorAll('.filters .chip'), function (b) { var on = F[b.getAttribute('data-g')] === b.getAttribute('data-v'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    tiles.forEach(function (t) {
      var x = U.init(t.getAttribute('data-id'));
      var ok = (F.pillar === 'all' || x.pillar === F.pillar) && (F.family === 'all' || U.family(x.type) === F.family);
      t.classList.toggle('off', !ok); t.tabIndex = ok ? 0 : -1; if (ok) shown++;
    });
    lanes.forEach(function (l) { l.classList.toggle('off', !l.querySelector('.tile:not(.off)')); });
    $('f-status').innerHTML = shown === S.initiatives.length ? 'Showing all <b>' + shown + '</b>' : 'Showing <b>' + shown + '</b> of ' + S.initiatives.length;
  }

  // ---------------------------------------------------------------- the sheet
  var sheet, body, scrim, lastFocus = null, current = null;
  function sheetHTML(x) {
    var p = U.pillar(x.pillar), pi = U.pillarIndex(x.pillar);
    var idx = S.initiatives.indexOf(x), prev = S.initiatives[(idx + S.initiatives.length - 1) % S.initiatives.length], next = S.initiatives[(idx + 1) % S.initiatives.length];
    var A = x.ar;
    return '<header class="sh-h">' +
      '<p class="sh-k"><span class="sh-id">' + x.id + '</span><span class="sh-type">' + U.words(x.type) + '</span></p>' +
      '<h2 id="sh-title">' + U.esc(x.name) + '</h2>' +
      (x.sub_ar ? '<p class="sh-sub" lang="ar" dir="rtl">«' + U.esc(x.sub_ar) + '»</p>' : '') +
      '</header>' +
      '<section class="sh-block sh-intent">' +
      '<p class="sh-lab">Strategic intent' + (x.intent_draft ? ' <span class="badge-draft">Draft</span>' : '') + '</p>' +
      '<p class="ar" lang="ar" dir="rtl">' + U.arNote(x.intent_ar) + '</p></section>' +
      '<section class="sh-block sh-ar" lang="ar" dir="rtl">' +
      '<div class="ar-sec"><h4>' + L.idea + '</h4><p>' + U.md(A.idea) + '</p></div>' +
      '<div class="ar-sec"><h4>' + L.goal + '</h4><p>' + U.md(A.goal) + '</p></div>' +
      '<div class="ar-sec"><h4>' + L.how + '</h4><ol>' + A.how.map(function (h, k) { return '<li><span class="li-n">' + (k + 1) + '</span><span>' + U.md(h) + '</span></li>'; }).join('') + '</ol></div>' +
      '<div class="ar-sec"><h4>' + L.signals + '</h4><p>' + U.md(A.signals) + '</p></div>' +
      '<div class="ar-sec ar-links"><h4>' + L.links + '</h4><p>' + U.md(A.links) + '</p></div>' +
      '</section>' +
      '<section class="sh-block sh-pillar"><p class="sh-lab">Linked pillar</p>' +
      '<button type="button" class="pl-card" data-pi="' + pi + '"><span class="pl-n">0' + (pi + 1) + '</span><span class="pl-t"><small>' + U.role(p.role) + ' · ' + p.id + '</small><b>' + U.esc(p.name) + '</b></span>' +
      '<span class="pl-go">See in the system<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button></section>' +
      '<nav class="sh-nav" aria-label="Other initiatives">' +
      '<button type="button" class="sh-step" data-id="' + prev.id + '"><small>Previous</small><span>' + U.num(prev.id) + ' · ' + U.esc(prev.name) + '</span></button>' +
      '<button type="button" class="sh-step sh-next" data-id="' + next.id + '"><small>Next</small><span>' + U.num(next.id) + ' · ' + U.esc(next.name) + '</span></button>' +
      '</nav>';
  }
  function open(id, from) {
    var x = U.init(id); if (!x) return;
    if (!current) lastFocus = from || document.activeElement;
    current = id;
    body.innerHTML = sheetHTML(x); body.scrollTop = 0;
    scrim.hidden = false; sheet.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('sheet-open'); E.lock = true;
    requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); });
    setTimeout(function () { $('sheet-x').focus({ preventScroll: true }); }, 30);
  }
  function close() {
    if (!current) return; current = null;
    scrim.classList.remove('on'); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('sheet-open'); E.lock = false;
    setTimeout(function () { if (!current) scrim.hidden = true; }, 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function buildSheet() {
    sheet = $('sheet'); body = $('sheet-body'); scrim = $('scrim');
    $('sheet-x').addEventListener('click', close); scrim.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!current) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {                                // keep focus inside the sheet
        var f = sheet.querySelectorAll('button'); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    body.addEventListener('click', function (e) {
      var st = e.target.closest && e.target.closest('.sh-step'); if (st) { open(st.getAttribute('data-id')); return; }
      var pl = e.target.closest && e.target.closest('.pl-card');
      if (pl) {
        var pi = +pl.getAttribute('data-pi'); close();
        var sec = E.sec('system');
        if (E.mobile) { var stp = document.querySelectorAll('#steps .step')[pi]; if (stp) E.scrollTo(stp.getBoundingClientRect().top + window.scrollY - 70); }
        else E.scrollTo(sec.top + (pi + 0.45) * 0.95 * E.vh);
      }
    });
    // mobile: drag the grip down to close
    var grip = sheet.querySelector('.sheet-grip'), y0 = null;
    grip.addEventListener('pointerdown', function (e) { y0 = e.clientY; grip.setPointerCapture(e.pointerId); sheet.style.transition = 'none'; });
    grip.addEventListener('pointermove', function (e) { if (y0 == null) return; var d = Math.max(0, e.clientY - y0); sheet.style.transform = 'translate3d(0,' + d + 'px,0)'; });
    grip.addEventListener('pointerup', function (e) { if (y0 == null) return; var d = e.clientY - y0; y0 = null; sheet.style.transition = ''; sheet.style.transform = ''; if (d > 90) close(); });
  }

  function build() { buildFilters(); buildMap(); buildSheet(); apply(); $('pf-count').textContent = S.initiatives.length; }
  window.PORTFOLIO = { build: build, open: open, close: close };
})();
