/* Shared helpers: escaping, labels derived from the data ids (no new content), the bold marks the catalogue uses. */
(function () {
  'use strict';
  var S = window.STRATEGY;
  var U = {};
  U.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // the catalogue marks a few terms **bold** — keep the text, render the mark
  U.md = function (s) { return U.esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); };
  // an Arabic text that ends with an English note in brackets: the note is isolated as LTR so bidi cannot reorder it (text unchanged)
  U.arNote = function (s) {
    var m = String(s).match(/^([\s\S]*?)\s*(\([A-Za-z][^()]*\))$/);
    if (!m) return U.esc(s);
    return U.esc(m[1]) + ' <bdi class="ltr-note" dir="ltr">' + U.esc(m[2]) + '</bdi>';
  };
  // snake_case ids -> words (growth_engine -> Growth engine)
  U.words = function (s) { s = String(s).replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
  U.role = function (r) { return U.words(r); };
  U.num = function (id) { return id.replace(/^\D+-/, ''); };
  // a portfolio type's family is the last word of its type (transformation_program -> program)
  U.family = function (type) { var p = type.split('_'); return p[p.length - 1]; };
  U.FAMILY_ORDER = ['program', 'capability', 'strategy', 'framework', 'system', 'platform', 'project'];
  U.pillar = function (id) { for (var i = 0; i < S.pillars.length; i++) if (S.pillars[i].id === id) return S.pillars[i]; return null; };
  U.pillarIndex = function (id) { for (var i = 0; i < S.pillars.length; i++) if (S.pillars[i].id === id) return i; return -1; };
  U.byPillar = function (id) { return S.initiatives.filter(function (x) { return x.pillar === id; }); };
  U.init = function (id) { for (var i = 0; i < S.initiatives.length; i++) if (S.initiatives[i].id === id) return S.initiatives[i]; return null; };
  U.el = function (tag, cls, parent, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (parent) parent.appendChild(n); return n; };
  window.U = U;
})();
