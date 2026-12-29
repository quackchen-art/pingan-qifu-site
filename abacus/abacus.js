/* 算盤元件：可點、有動畫。每根檔：上珠 1 顆（當 5）、下珠 4 顆（各當 1）。靠到橫樑才算數。 */
(function () {
  var W = 92, H = 44, TR = 36, TOP = 18, BEAM = 12, PAD = 24, LAB = 34;
  var BEAMY = TOP + H + TR;            // 橫樑上緣
  var LOWY = BEAMY + BEAM;             // 下珠區上緣
  var BOTY = LOWY + 4 * H + TR;        // 下框上緣
  var NS = 'http://www.w3.org/2000/svg';
  var NAMES = L10.lang === 'zh' ? ['個位', '十位', '百位', '千位', '萬位'] : ['1', '10', '100', '1000', '10000'];

  function el(n, a, p) {
    var e = document.createElementNS(NS, n);
    for (var k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function beadPath(cx, y) {
    var m = y + H / 2, a = 37, b = 15, t = y + 3, u = y + H - 3;
    return 'M' + (cx - a) + ' ' + m + ' L' + (cx - b) + ' ' + t + ' L' + (cx + b) + ' ' + t + ' L' + (cx + a) + ' ' + m +
      ' L' + (cx + b) + ' ' + u + ' L' + (cx - b) + ' ' + u + ' Z';
  }

  function Abacus(host, opt) {
    this.host = host;
    this.onTap = null;
    this.locked = false;
    this.build((opt && opt.rods) || 1, opt && opt.labels);
  }
  var P = Abacus.prototype;

  P.build = function (rods, labels) {
    this.rods = rods;
    this.d = [];
    for (var i = 0; i < rods; i++) this.d.push(0);
    var showLab = labels === undefined ? rods > 1 : labels;
    this.showLab = showLab;
    var w = PAD * 2 + rods * W, h = BOTY + TOP + (showLab ? LAB : 0);
    this.host.innerHTML = '';
    var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, 'class': 'abacus', role: 'img', 'aria-label': '算盤' }, this.host);
    this.svg = svg;
    // 外框
    el('rect', { x: 3, y: 3, width: w - 6, height: BOTY + TOP - 6, rx: 16, fill: '#FFF3DC', stroke: '#8A5626', 'stroke-width': 12 }, svg);
    this.beads = [];
    for (var r = 0; r < rods; r++) {
      var cx = PAD + r * W + W / 2;
      el('rect', { x: cx - 3, y: TOP - 4, width: 6, height: BOTY - TOP + 8, rx: 3, fill: '#C9A36E' }, svg);
    }
    this.beam = el('rect', { x: 8, y: BEAMY, width: w - 16, height: BEAM, rx: 4, fill: '#6B3E16', 'class': 'beam' }, svg);
    for (r = 0; r < rods; r++) {
      cx = PAD + r * W + W / 2;
      el('circle', { cx: cx, cy: BEAMY + BEAM / 2, r: 2.6, fill: '#FFE9B8' }, svg);
      var set = { up: null, lo: [] };
      set.up = this.mk(svg, r, 'up', 0, cx, TOP);
      for (var k = 0; k < 4; k++) set.lo.push(this.mk(svg, r, 'lo', k, cx, LOWY + TR + k * H));
      this.beads.push(set);
      if (showLab) {
        var t = el('text', { x: cx, y: BOTY + TOP + 24, 'text-anchor': 'middle', 'class': 'rodlab' }, svg);
        t.textContent = NAMES[rods - 1 - r] || '';
      }
    }
    this.paint();
  };

  P.mk = function (svg, rod, kind, k, cx, y) {
    var self = this;
    var g = el('g', { 'class': 'bead ' + kind, 'data-rod': rod, 'data-kind': kind, 'data-k': k }, svg);
    var inner = el('g', { 'class': 'bi' }, g);
    el('path', { d: beadPath(cx, y), 'class': 'body', 'stroke-linejoin': 'round', 'stroke-width': 7 }, inner);
    el('ellipse', { cx: cx - 6, cy: y + 13, rx: 15, ry: 4.5, 'class': 'shine' }, inner);
    el('rect', { x: cx - 46, y: y - 1, width: 92, height: H + 2, fill: 'transparent', 'class': 'hit' }, g);
    g.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (self.locked) return;
      if (self.onTap) self.onTap(rod, kind, k, g); else self.tap(rod, kind, k);
    });
    return g;
  };

  P.paint = function () {
    for (var r = 0; r < this.rods; r++) {
      var v = this.d[r], up = v >= 5, n = v % 5, s = this.beads[r];
      s.up.style.transform = 'translateY(' + (up ? TR : 0) + 'px)';
      s.up.classList.toggle('on', up);
      for (var k = 0; k < 4; k++) {
        var on = k < n;
        s.lo[k].style.transform = 'translateY(' + (on ? -TR : 0) + 'px)';
        s.lo[k].classList.toggle('on', on);
      }
    }
  };

  /* 實際撥一顆珠子（照真的算盤：推一顆，擋在前面的也一起動） */
  P.tap = function (rod, kind, k) {
    var v = this.d[rod], up = v >= 5, n = v % 5;
    if (kind === 'up') up = !up;
    else n = (k < n) ? k : k + 1;
    this.d[rod] = (up ? 5 : 0) + n;
    this.paint();
  };

  P.value = function () { return parseInt(this.d.join(''), 10); };
  P.digitsOf = function (val) {
    var s = String(val);
    while (s.length < this.rods) s = '0' + s;
    return s.slice(-this.rods).split('').map(Number);
  };
  P.set = function (val, instant) {
    if (instant) this.svg.classList.add('noanim');
    this.d = this.digitsOf(val);
    this.paint();
    if (instant) { var s = this.svg; s.getBoundingClientRect(); setTimeout(function () { s.classList.remove('noanim'); }, 30); }
  };

  /* 從現在的樣子到目標數字，下一顆該點哪一顆（從左邊的檔開始；同一檔先動上珠） */
  P.next = function (val) {
    var t = this.digitsOf(val);
    for (var r = 0; r < this.rods; r++) {
      var a = this.d[r], b = t[r];
      if (a === b) continue;
      var au = a >= 5, bu = b >= 5, an = a % 5, bn = b % 5;
      if (au !== bu) return { rod: r, kind: 'up', k: 0, dir: bu ? 'down' : 'up' };
      if (bn > an) return { rod: r, kind: 'lo', k: bn - 1, dir: 'up' };
      return { rod: r, kind: 'lo', k: bn, dir: 'down' };
    }
    return null;
  };
  P.beadEl = function (p) { return p.kind === 'up' ? this.beads[p.rod].up : this.beads[p.rod].lo[p.k]; };
  P.hint = function (p) {
    this.clearHint();
    if (!p) return;
    this.beadEl(p).classList.add('hint');
  };
  P.clearHint = function () {
    var a = this.svg.querySelectorAll('.hint');
    for (var i = 0; i < a.length; i++) a[i].classList.remove('hint');
  };
  P.shake = function (g) {
    g.classList.remove('shake'); g.getBoundingClientRect(); g.classList.add('shake');
    setTimeout(function () { g.classList.remove('shake'); }, 400);
  };
  P.hideBeads = function (on) { this.svg.classList.toggle('ghost', !!on); };
  P.glowBeam = function (on) { this.beam.classList.toggle('glow', !!on); };
  P.pop = function () {
    var s = this.svg; s.classList.remove('pop'); s.getBoundingClientRect(); s.classList.add('pop');
  };

  Abacus.TR = TR;
  window.Abacus = Abacus;
})();
