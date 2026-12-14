/* Strategy 2027 site — scroll engine. Vanilla, classic script, works from file://.
   One requestAnimationFrame loop. Each frame: E.y (eased scroll), E.t (ms clock), E.mx/E.my (eased pointer -1..1), then every E.onFrame(fn).
   - Wheel on a fine pointer is eased (the page still scrolls natively via scrollTo). Touch, keys and scrollbar stay native.
   - Sections: E.sec(id) -> {top,h}; E.progress(id) -> 0..1 through a pinned section.
   - [data-rise] elements rise into place, scrubbed by scroll.
   - prefers-reduced-motion or ?static=1: no easing, no ambient motion (E.still = true).
*/
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var E = {
    reduced: mq.matches || Q.get('reduced') === '1', STATIC: Q.get('static') === '1',
    fine: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    vw: 0, vh: 0, max: 0, y: 0, t: 0, mx: 0, my: 0, mobile: false,
    sections: [], frames: [], measures: [], started: false, lock: false
  };
  E.still = E.reduced || E.STATIC;
  window.ENGINE = E;

  E.c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  E.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  E.lerp = function (a, b, t) { return a + (b - a) * t; };
  E.smooth = function (t) { t = E.c01(t); return t * t * (3 - 2 * t); };
  E.out = function (t) { t = E.c01(t); return 1 - Math.pow(1 - t, 3); };
  E.io = function (t) { t = E.c01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  E.damp = function (a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt / 1000)); };
  E.css = function (el, prop, val) { var c = el.__c || (el.__c = {}); if (c[prop] !== val) { c[prop] = val; if (prop.charCodeAt(0) === 45) el.style.setProperty(prop, val); else el.style[prop] = val; } };
  E.onFrame = function (fn) { E.frames.push(fn); };
  E.onMeasure = function (fn) { E.measures.push(fn); };

  // ---------------------------------------------------------------- measuring
  var rises = [];
  function measure() {
    E.vw = document.documentElement.clientWidth; E.vh = window.innerHeight; E.mobile = E.vw <= 760;
    for (var i = 0; i < E.measures.length; i++) E.measures[i](E);
    E.sections = [].map.call(document.querySelectorAll('main > .sec'), function (el) { return { id: el.id, el: el, top: el.offsetTop, h: el.offsetHeight }; });
    E.max = Math.max(0, document.documentElement.scrollHeight - E.vh);
    for (var r = 0; r < rises.length; r++) { var R = rises[r], b = R.el.getBoundingClientRect(); R.top = b.top + window.scrollY - (R.dy || 0); R.v = -1; }
  }
  E.measure = measure;
  E.sec = function (id) { for (var i = 0; i < E.sections.length; i++) if (E.sections[i].id === id) return E.sections[i]; return { top: 0, h: 0 }; };
  E.progress = function (id) { var s = E.sec(id); return E.c01((E.y - s.top) / Math.max(1, s.h - E.vh)); };
  E.addRise = function (el) { rises.push({ el: el, top: 0, v: -1, dy: 0 }); };

  function riseFrame() {
    var vh = E.vh, y = E.y;
    for (var r = 0; r < rises.length; r++) {
      var R = rises[r], rel = R.top - y;
      if (rel > vh * 1.4 || rel < -vh * 1.6) continue;
      var v = E.still ? 1 : E.out((vh * 0.98 - rel) / (vh * 0.32));
      if (v === R.v) continue; R.v = v; R.dy = (1 - v) * 40;
      R.el.style.opacity = v.toFixed(3);
      R.el.style.transform = v === 1 ? '' : 'translate3d(0,' + R.dy.toFixed(1) + 'px,0)';
    }
  }

  // ---------------------------------------------------------------- scrolling
  var target = 0, pos = 0, wheeling = false, lastSet = -1, tween = null;
  function setScroll(v) { lastSet = Math.round(v); window.scrollTo(0, v); }
  function onWheel(e) {
    if (e.ctrlKey || e.metaKey || E.still || E.lock) return;
    if (e.target && e.target.closest && e.target.closest('[data-native-scroll]')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    var d = e.deltaY; if (e.deltaMode === 1) d *= 34; else if (e.deltaMode === 2) d *= E.vh;
    if (!wheeling) { target = pos = window.scrollY; wheeling = true; }
    tween = null; target = E.clamp(target + d, 0, E.max);
  }
  function onScroll() { if (Math.abs(window.scrollY - lastSet) > 2) { wheeling = false; tween = null; target = pos = window.scrollY; } }
  E.scrollTo = function (y) {
    y = E.clamp(y, 0, E.max); wheeling = false;
    if (E.still) { tween = null; setScroll(y); target = pos = y; return; }
    var from = window.scrollY, dist = Math.abs(y - from);
    tween = { from: from, to: y, t0: E.t, dur: E.clamp(520 + dist * 0.25, 600, 1700) };
  };
  E.toSection = function (id, off) { E.scrollTo(E.sec(id).top + (off || 0)); };
  function step(dt) {
    if (tween) {
      var k = (E.t - tween.t0) / tween.dur;
      if (k >= 1) { setScroll(tween.to); target = pos = tween.to; tween = null; } else { pos = E.lerp(tween.from, tween.to, E.io(k)); setScroll(pos); }
    } else if (wheeling) {
      pos = E.damp(pos, target, 8.5, dt);
      if (Math.abs(target - pos) < 0.35) { pos = target; wheeling = false; }
      setScroll(pos);
    }
    var sy = window.scrollY;
    E.y = E.still ? sy : E.damp(E.y, sy, (wheeling || tween) ? 40 : 16, dt);
    if (Math.abs(E.y - sy) < 0.05) E.y = sy;
  }

  // ---------------------------------------------------------------- pointer + chrome
  var pmx = 0, pmy = 0;
  function onMove(e) { pmx = (e.clientX / E.vw) * 2 - 1; pmy = (e.clientY / E.vh) * 2 - 1; }
  var navs = [], bar, prog, active = '';
  function chrome() {
    var mid = E.y + E.vh * 0.45, cur = navs.length ? navs[0].id : '';
    navs.forEach(function (n) { if (E.sec(n.id).top <= mid) cur = n.id; });
    if (cur !== active) {
      active = cur;
      navs.forEach(function (n) {
        n.a.classList.toggle('on', n.id === cur);
        if (n.id === cur) {
          n.a.setAttribute('aria-current', 'true');
          var nav = n.a.parentNode;                         // a scrolling nav (mobile) keeps the active link in view
          if (nav.scrollWidth > nav.clientWidth + 2) nav.scrollTo({ left: n.a.offsetLeft - nav.clientWidth / 2 + n.a.offsetWidth / 2, behavior: E.still ? 'auto' : 'smooth' });
        } else n.a.removeAttribute('aria-current');
      });
    }
    if (prog) E.css(prog, 'transform', 'scaleX(' + (E.max ? E.c01(E.y / E.max) : 0).toFixed(4) + ')');
    if (bar) bar.classList.toggle('scrolled', E.y > 24);
  }

  var last = 0;
  function frame(dt) {
    E.t += dt; step(dt);
    E.mx = E.still ? 0 : E.damp(E.mx, pmx, 4, dt); E.my = E.still ? 0 : E.damp(E.my, pmy, 4, dt);
    chrome(); riseFrame();
    for (var i = 0; i < E.frames.length; i++) E.frames[i](E, dt);
  }
  function loop(now) { var dt = last ? now - last : 16.7; last = now; frame(Math.min(dt, 50)); requestAnimationFrame(loop); }

  E.start = function () {
    if (E.started) return; E.started = true;
    [].forEach.call(document.querySelectorAll('[data-rise]'), E.addRise);
    bar = document.getElementById('bar'); prog = document.getElementById('progress');
    navs = [].map.call(document.querySelectorAll('[data-nav]'), function (a) { return { a: a, id: a.getAttribute('data-nav') }; });
    measure();
    var id = location.hash.slice(1); if (id && document.getElementById(id)) setScroll(E.sec(id).top);
    target = pos = E.y = window.scrollY;
    window.addEventListener('resize', function () { measure(); target = pos = window.scrollY; });
    if (window.ResizeObserver) new ResizeObserver(function () { var h = document.documentElement.scrollHeight; if (Math.abs(h - E.vh - E.max) > 2) measure(); }).observe(document.getElementById('main'));
    window.addEventListener('scroll', onScroll, { passive: true });
    if (E.fine) { window.addEventListener('wheel', onWheel, { passive: false }); window.addEventListener('mousemove', onMove, { passive: true }); }
    mq.addEventListener && mq.addEventListener('change', function () { E.reduced = mq.matches; E.still = E.reduced || E.STATIC; });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href').slice(1); if (!id || !document.getElementById(id)) return;
      e.preventDefault(); E.toSection(id); if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
    document.documentElement.classList.add('is-ready');
    requestAnimationFrame(loop);
  };
  window.__site = { engine: E };
})();
