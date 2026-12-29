/* 撞球軍師：影像處理（在手機上跑，不上傳）
 * 1. 找球檯綠布的四個角（建議值，使用者可拖曳修正）
 * 2. 用球檯 2:1 的已知比例算出相機角度（單應矩陣＋焦距估計）
 * 3. 找球：非綠布的圓形區塊 → 依相機高度換算成球心在檯面上的位置
 * 4. 認球：白（母球）、黑（8 號）、全色／花色與顏色 → 估計號碼 */
(function (root) {
  'use strict';
  var BALL_R = 0.028575, CUSHION = 0.05, CUSHION_H = 0.037;

  /* ── 小工具 ── */
  function rgb2hsv(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d > 0) {
      if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, mx ? d / mx : 0, mx / 255];
  }
  function hueDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

  /* 解線性方程 Ax=b（高斯消去，n 小） */
  function solve(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.slice().concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-12) return null;
      var tmp = M[c]; M[c] = M[piv]; M[piv] = tmp;
      for (r = 0; r < n; r++) if (r !== c) {
        var f = M[r][c] / M[c][c];
        for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map(function (r, i) { return r[n] / r[i]; });
  }

  /* 單應矩陣：src[i] → dst[i]（各 4 點） */
  function homography(src, dst) {
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var h = solve(A, b);
    if (!h) return null;
    return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
  }
  function applyH(H, x, y) {
    var w = H[6] * x + H[7] * y + H[8];
    return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w];
  }
  function invH(H) {
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7], i = H[8];
    var A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
    var det = a * A + b * B + c * C;
    return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det,
      B / det, (a * i - c * g) / det, -(a * f - c * d) / det,
      C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
  }

  /* ── 1. 找綠布四角（建議值） ── */
  function autoQuad(img) {
    var W = img.width, H = img.height, d = img.data;
    var sc = Math.max(1, Math.round(Math.max(W, H) / 420));
    var w = Math.floor(W / sc), h = Math.floor(H / sc);
    var hue = new Float32Array(w * h), sat = new Float32Array(w * h), val = new Float32Array(w * h);
    var hist = new Float32Array(36);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var o = ((y * sc) * W + x * sc) * 4, hsv = rgb2hsv(d[o], d[o + 1], d[o + 2]), k = y * w + x;
      hue[k] = hsv[0]; sat[k] = hsv[1]; val[k] = hsv[2];
      if (x > w * 0.2 && x < w * 0.8 && y > h * 0.2 && y < h * 0.8 && hsv[1] > 0.22 && hsv[2] > 0.12) hist[Math.floor(hsv[0] / 10) % 36] += 1;
    }
    var best = 0, bi = 0;
    for (var i = 0; i < 36; i++) { var s = hist[i] + 0.5 * (hist[(i + 35) % 36] + hist[(i + 1) % 36]); if (s > best) { best = s; bi = i; } }
    var fh = bi * 10 + 5;
    // 綠布顏色：中間區域、色相接近的像素取中位數（綠布很均勻；地毯、看板通常比較暗或花）
    var ss = [], vs2 = [], hs2 = [];
    for (y = Math.floor(h * 0.25); y < h * 0.75; y += 2) for (x = Math.floor(w * 0.25); x < w * 0.75; x += 2) {
      k = y * w + x; if (hueDist(hue[k], fh) < 15 && sat[k] > 0.22 && val[k] > 0.12) { ss.push(sat[k]); vs2.push(val[k]); hs2.push(hue[k]); }
    }
    function medA(a) { a = a.slice().sort(function (p, q) { return p - q; }); return a[Math.floor(a.length / 2)] || 0; }
    var fs = medA(ss), fv0 = medA(vs2);
    if (hs2.length) { var sx2 = 0, sy2 = 0; hs2.forEach(function (hh) { sx2 += Math.cos(hh * Math.PI / 180); sy2 += Math.sin(hh * Math.PI / 180); }); fh = (Math.atan2(sy2, sx2) * 180 / Math.PI + 360) % 360; }
    var m0 = new Uint8Array(w * h), m = new Uint8Array(w * h);
    for (k = 0; k < w * h; k++) m0[k] = hueDist(hue[k], fh) < 22 && sat[k] > Math.max(0.12, fs * 0.5) && val[k] > fv0 * 0.42 && val[k] < Math.min(1, fv0 * 1.6) ? 1 : 0;
    // 斷開細的連接（地毯花紋、看板）：侵蝕 2 次再膨脹 2 次
    function morph(src, dst, erode) {
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
        var kk = yy * w + xx, v0 = src[kk];
        if (erode) { if (v0) v0 = (xx > 0 ? src[kk - 1] : 0) & (xx < w - 1 ? src[kk + 1] : 0) & (yy > 0 ? src[kk - w] : 0) & (yy < h - 1 ? src[kk + w] : 0); }
        else if (!v0) v0 = (xx > 0 ? src[kk - 1] : 0) | (xx < w - 1 ? src[kk + 1] : 0) | (yy > 0 ? src[kk - w] : 0) | (yy < h - 1 ? src[kk + w] : 0);
        dst[kk] = v0;
      }
    }
    morph(m0, m, true); morph(m, m0, true); morph(m0, m, false); morph(m, m0, false);
    m = m0;
    // 最大的連通區塊
    var lab = new Int32Array(w * h), cur = 0, bestLab = 0, bestN = 0, bestCnt = 0, stack = new Int32Array(w * h);
    function centerW(lb) {   // 這一塊的重心離畫面中心越近越好；貼邊的像素越多越扣分
      var sx = 0, sy = 0, cnt = 0, edge = 0;
      for (var yy = 0; yy < h; yy += 2) for (var xx = 0; xx < w; xx += 2) if (lab[yy * w + xx] === lb) {
        sx += xx; sy += yy; cnt++; if (xx < 2 || yy < 2 || xx > w - 3 || yy > h - 3) edge++;
      }
      if (!cnt) return 0;
      var dx = sx / cnt / w - 0.5, dy = sy / cnt / h - 0.5;
      return Math.max(0.15, 1 - 1.6 * Math.hypot(dx, dy)) * Math.max(0.2, 1 - edge / Math.sqrt(cnt) * 0.5);
    }
    for (k = 0; k < w * h; k++) {
      if (!m[k] || lab[k]) continue;
      cur++; var sp = 0, n = 0; stack[sp++] = k; lab[k] = cur;
      while (sp) {
        var q = stack[--sp]; n++;
        var qx = q % w, qy = (q - qx) / w;
        if (qx > 0 && m[q - 1] && !lab[q - 1]) { lab[q - 1] = cur; stack[sp++] = q - 1; }
        if (qx < w - 1 && m[q + 1] && !lab[q + 1]) { lab[q + 1] = cur; stack[sp++] = q + 1; }
        if (qy > 0 && m[q - w] && !lab[q - w]) { lab[q - w] = cur; stack[sp++] = q - w; }
        if (qy < h - 1 && m[q + w] && !lab[q + w]) { lab[q + w] = cur; stack[sp++] = q + w; }
      }
      // 分數：大、靠中間、不要大量貼著畫面邊緣
      var sc0 = n * centerW(cur);
      if (sc0 > bestN) { bestN = sc0; bestLab = cur; bestCnt = n; }
    }
    bestN = bestCnt;
    if (bestN < w * h * 0.04) return null;
    var pts = [];
    for (y = 0; y < h; y++) {
      var lo = -1, hi = -1;
      for (x = 0; x < w; x++) if (lab[y * w + x] === bestLab) { if (lo < 0) lo = x; hi = x; }
      if (lo >= 0) { pts.push([lo, y]); pts.push([hi + 1, y]); }
    }
    // 欄的上下端也加入（左右邊比較準）
    for (x = 0; x < w; x++) {
      var t0 = -1, t1 = -1;
      for (y = 0; y < h; y++) if (lab[y * w + x] === bestLab) { if (t0 < 0) t0 = y; t1 = y; }
      if (t0 >= 0) { pts.push([x, t0]); pts.push([x, t1 + 1]); }
    }
    var hull = convexHull(pts);
    var quad = maxQuad(hull);
    if (!quad) return null;
    quad = orderQuad(quad);
    var fitted = fitEdges(quad, pts);
    if (fitted) quad = fitted;
    quad = orderQuad(quad.map(function (p) { return [p[0] * sc, p[1] * sc]; }));
    return { quad: quad, feltHue: fh, longFirst: sidePocketHint(img, quad) };
  }
  function convexHull(p) {
    p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }
  /* 中袋在長邊的正中間：看四條邊的中點附近哪兩邊比較黑。回傳 true＝第 0-1、2-3 邊是長邊；false＝另一組；null＝看不出來 */
  function sidePocketHint(img, q) {
    var W = img.width, H = img.height, d = img.data, diag = Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]);
    // 透視下的位置用正方形 → 四邊形的單應矩陣換算；看邊上「中點」和「四分之一點」附近綠布裡有多少深色（袋口缺口）
    var Hq = homography([[0, 0], [1, 0], [1, 1], [0, 1]], q);
    if (!Hq) return null;
    function darkAt(u, v, rad) {
      var n = 0, k = 0, st = Math.max(1, rad / 6);
      for (var dy = -rad; dy <= rad; dy += st) for (var dx = -rad; dx <= rad; dx += st) {
        var x = Math.round(u + dx), y = Math.round(v + dy);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        var o = (y * W + x) * 4; n++;
        if (Math.max(d[o], d[o + 1], d[o + 2]) < darkT) k++;
      }
      return n ? k / n : 0;
    }
    // 「暗」的門檻：綠布中間亮度的 45%
    var cp = applyH(Hq, 0.5, 0.5), vs3 = [];
    for (var yy = -3; yy <= 3; yy++) for (var xx = -3; xx <= 3; xx++) { var pp = applyH(Hq, 0.5 + xx * 0.06, 0.5 + yy * 0.06), ox = Math.round(pp[0]), oy = Math.round(pp[1]); if (ox >= 0 && oy >= 0 && ox < W && oy < H) { var oo = (oy * W + ox) * 4; vs3.push(Math.max(d[oo], d[oo + 1], d[oo + 2])); } }
    vs3.sort(function (a, b) { return a - b; });
    var darkT = Math.max(40, 0.45 * (vs3[vs3.length >> 1] || 120));
    var edges = [[[0.5, 0], [0.25, 0], [0.75, 0], [0, 1]], [[1, 0.5], [1, 0.25], [1, 0.75], [-1, 0]], [[0.5, 1], [0.25, 1], [0.75, 1], [0, -1]], [[0, 0.5], [0, 0.25], [0, 0.75], [1, 0]]];
    var score = edges.map(function (e) {
      var inw = e[3], acc = [];
      for (var j = 0; j < 3; j++) {
        // 在綠布裡、靠邊 2%～5% 的地方取樣
        var s2 = 0, cnt = 0;
        for (var t = 0.015; t <= 0.05; t += 0.0175) {
          var p = applyH(Hq, e[j][0] + inw[0] * t, e[j][1] + inw[1] * t);
          s2 += darkAt(p[0], p[1], Math.max(3, diag * 0.012)); cnt++;
        }
        acc.push(s2 / cnt);
      }
      return acc[0] - (acc[1] + acc[2]) / 2;
    });
    var a1 = score[0] + score[2], a2 = score[1] + score[3];
    if (typeof module !== 'undefined' && process.env.HINTDBG) console.log('hint scores', score.map(function (x) { return x.toFixed(3); }).join(','));
    if (Math.abs(a1 - a2) < 0.04) return null;
    return a1 > a2;
  }
  /* 四邊各自用邊界點擬合直線（避開角落的袋口缺角），再求交點 */
  function fitEdges(q, pts) {
    var lines = [];
    for (var e = 0; e < 4; e++) {
      var a = q[e], b = q[(e + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (L < 10) return null;
      // 外法向量（遠離四邊形中心）
      var nx = -dy / L, ny = dx / L, qcx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, qcy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
      if ((a[0] - qcx) * nx + (a[1] - qcy) * ny < 0) { nx = -nx; ny = -ny; }
      var cand = [], diag = Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (L * L);
        if (t < 0.2 || t > 0.8) continue;
        var sd = (p[0] - a[0]) * nx + (p[1] - a[1]) * ny;   // 往外為正
        if (sd > -diag * 0.08 && sd < diag * 0.08) cand.push([p, sd]);
      }
      if (cand.length < 6) return null;
      // 邊界是最外側那一圈：取外側 85 百分位附近的點
      var sds = cand.map(function (c) { return c[1]; }).sort(function (u, v) { return u - v; });
      var edgeOff = sds[Math.floor(sds.length * 0.85)], band = Math.max(2.5, diag * 0.012);
      var sel = cand.filter(function (c) { return Math.abs(c[1] - edgeOff) <= band; }).map(function (c) { return c[0]; });
      if (sel.length < 6) return null;
      // 再去掉離群點後做總最小平方
      for (var pass = 0; pass < 2; pass++) {
        var mx = 0, my = 0; sel.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= sel.length; my /= sel.length;
        var sxx = 0, syy = 0, sxy = 0; sel.forEach(function (p) { sxx += (p[0] - mx) * (p[0] - mx); syy += (p[1] - my) * (p[1] - my); sxy += (p[0] - mx) * (p[1] - my); });
        var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(ang), uy = Math.sin(ang);
        var line = { px: mx, py: my, ux: ux, uy: uy };
        if (pass === 0) {
          var ds = sel.map(function (p) { return Math.abs((p[0] - mx) * -uy + (p[1] - my) * ux); }).sort(function (u, v) { return u - v; });
          var lim = Math.max(1.5, ds[Math.floor(ds.length * 0.8)] * 1.5);
          sel = sel.filter(function (p) { return Math.abs((p[0] - mx) * -uy + (p[1] - my) * ux) <= lim; });
          if (sel.length < 6) return null;
        }
      }
      lines.push(line);
    }
    var out = [];
    for (e = 0; e < 4; e++) {
      var l1 = lines[(e + 3) % 4], l2 = lines[e];
      var det = l1.ux * -l2.uy + l2.ux * l1.uy;
      if (Math.abs(det) < 1e-6) return null;
      var tt = ((l2.px - l1.px) * -l2.uy + l2.ux * (l2.py - l1.py)) / det;
      out.push([l1.px + l1.ux * tt, l1.py + l1.uy * tt]);
    }
    // 跟原本的角差太多就不用
    for (e = 0; e < 4; e++) if (Math.hypot(out[e][0] - q[e][0], out[e][1] - q[e][1]) > 0.2 * Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1])) return null;
    return out;
  }
  function area(q) { var s = 0; for (var i = 0; i < q.length; i++) { var a = q[i], b = q[(i + 1) % q.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; }
  function maxQuad(h) {
    if (h.length < 4) return null;
    if (h.length > 60) { var st = h.length / 60, hh = []; for (var t = 0; t < h.length; t += st) hh.push(h[Math.floor(t)]); h = hh; }
    var n = h.length, best = -1, bq = null;
    for (var i = 0; i < n; i++) for (var j = i + 2; j < n; j++) {
      var a1 = -1, k1 = -1, a2 = -1, k2 = -1, k;
      for (k = i + 1; k < j; k++) { var A = area([h[i], h[k], h[j]]); if (A > a1) { a1 = A; k1 = k; } }
      for (k = j + 1; k < n + i; k++) { var B = area([h[j], h[k % n], h[i]]); if (B > a2) { a2 = B; k2 = k % n; } }
      if (k1 >= 0 && k2 >= 0 && a1 + a2 > best) { best = a1 + a2; bq = [h[i], h[k1], h[j], h[k2]]; }
    }
    return bq;
  }
  /* 依順時針排，從左上開始 */
  function orderQuad(q) {
    var cx = 0, cy = 0; q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
    q = q.slice().sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });
    var s = 0, bi = 0; for (var i = 0; i < 4; i++) { var v = q[i][0] + q[i][1]; if (i === 0 || v < s) { s = v; bi = i; } }
    return q.slice(bi).concat(q.slice(0, bi));
  }

  /* ── 2. 相機角度 ── */
  function focalFrom(Hc) {   // Hc：檯面公尺 → 置中的影像座標
    var h1 = [Hc[0], Hc[3], Hc[6]], h2 = [Hc[1], Hc[4], Hc[7]], c = [];
    var den1 = h1[2] * h2[2];
    if (Math.abs(den1) > 1e-12) { var f1 = -(h1[0] * h2[0] + h1[1] * h2[1]) / den1; if (f1 > 0) c.push(f1); }
    var den2 = h1[2] * h1[2] - h2[2] * h2[2];
    if (Math.abs(den2) > 1e-12) { var f2 = (h2[0] * h2[0] + h2[1] * h2[1] - h1[0] * h1[0] - h1[1] * h1[1]) / den2; if (f2 > 0) c.push(f2); }
    if (!c.length) return null;
    return Math.sqrt(c.reduce(function (a, b) { return a + b; }, 0) / c.length);
  }

  /* quad：影像上四角（順時針，第 0 點起）；tb：{L,W}；swap：長短邊對調；outer：四角是外圈綠布（含庫邊） */
  function solveTable(quad, imgW, imgH, tb, opts) {
    opts = opts || {};
    var cx = imgW / 2, cy = imgH / 2, longSide = Math.max(imgW, imgH), prior = 0.76 * longSide;
    function build(q, Wd, Ld, swap) {
      // 檯面座標：x 短邊（0..W），y 長邊（0..L）
      var tbl = swap ? [[0, 0], [Wd, 0], [Wd, Ld], [0, Ld]] : [[0, Ld], [0, 0], [Wd, 0], [Wd, Ld]];
      var cen = q.map(function (p) { return [p[0] - cx, p[1] - cy]; });
      var Hc = homography(tbl, cen);
      if (!Hc) return null;
      var f = focalFrom(Hc);
      return { Hc: Hc, f: f, tbl: tbl, swap: swap };
    }
    function edgeLen(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    var cands = [build(quad, 1, 1, false)];   // 先只為了決定方向
    var Wd = tb.W, Ld = tb.L;
    if (opts.outer) { Wd += 2 * CUSHION; Ld += 2 * CUSHION; }
    var A = build(quad, Wd, Ld, false), B = build(quad, Wd, Ld, true), pick;
    if (opts.swap === true) pick = B; else if (opts.swap === false) pick = A;
    else {
      var okA = A && A.f && A.f > 0.35 * longSide && A.f < 3 * longSide, okB = B && B.f && B.f > 0.35 * longSide && B.f < 3 * longSide;
      if (okA && okB) pick = Math.abs(Math.log(A.f / prior)) <= Math.abs(Math.log(B.f / prior)) ? A : B;
      else if (okA) pick = A; else if (okB) pick = B;
      else {   // 幾乎正上方拍：看哪組對邊比較長
        var e01 = edgeLen(quad[0], quad[1]) + edgeLen(quad[2], quad[3]), e12 = edgeLen(quad[1], quad[2]) + edgeLen(quad[3], quad[0]);
        pick = e01 > e12 ? A : B;
      }
    }
    if (!pick) return null;
    var f = opts.f || (pick.f && pick.f > 0.35 * longSide && pick.f < 3 * longSide ? pick.f : prior);
    var Hc = pick.Hc;
    if (opts.outer) {
      // 外圈 → 內圈（庫邊內緣）
      // 外圈綠布在庫邊頂（約高 3.7 公分）；先求出相機，再把檯面內緣四角投回影像
      var fo = opts.f || (pick.f && pick.f > 0.35 * longSide && pick.f < 3 * longSide ? pick.f : prior);
      var Po = makePose(Hc, fo, cx, cy, { W: Wd, L: Ld }, pick.swap, quad);
      var inner = [[CUSHION, CUSHION], [Wd - CUSHION, CUSHION], [Wd - CUSHION, Ld - CUSHION], [CUSHION, Ld - CUSHION]];
      var map = inner.map(function (p) { var r = project(Po, p[0], p[1], -CUSHION_H); return [r[0], r[1]]; });
      // 依原本 quad 的點順序重排（找最近的）
      var q2 = quad.map(function (qp) {
        var bi = 0, bd = 1e18; map.forEach(function (m, i) { var dd = Math.hypot(m[0] - qp[0], m[1] - qp[1]); if (dd < bd) { bd = dd; bi = i; } });
        return map[bi];
      });
      var res = solveTable(q2, imgW, imgH, tb, { swap: pick.swap, f: opts.f });
      if (res) res.innerQuad = q2;
      return res;
    }
    return makePose(Hc, f, cx, cy, tb, pick.swap, quad);
  }

  function makePose(Hc, f, cx, cy, tb, swap, quad) {
    // M = K^-1 Hc（Hc 已經是置中座標）
    var m1 = [Hc[0] / f, Hc[3] / f, Hc[6]], m2 = [Hc[1] / f, Hc[4] / f, Hc[7]], m3 = [Hc[2] / f, Hc[5] / f, Hc[8]];
    var n1 = Math.hypot(m1[0], m1[1], m1[2]), n2 = Math.hypot(m2[0], m2[1], m2[2]), lam = 2 / (n1 + n2);
    if (m3[2] * lam < 0) lam = -lam;
    var r1 = m1.map(function (x) { return x * lam; }), r2 = m2.map(function (x) { return x * lam; }), t = m3.map(function (x) { return x * lam; });
    var r3 = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]];
    // 檯面 z 朝上：相機要在檯面上方（相機座標中的 z 軸朝前）。r3 指向相機外側時翻轉
    var camC = camCenter(r1, r2, r3, t);
    if (camC[2] < 0) r3 = r3.map(function (x) { return -x; });
    var pose = { f: f, cx: cx, cy: cy, r1: r1, r2: r2, r3: r3, t: t, tb: tb, swap: swap, quad: quad,
      H: [Hc[0] + cx * Hc[6], Hc[1] + cx * Hc[7], Hc[2] + cx * Hc[8], Hc[3] + cy * Hc[6], Hc[4] + cy * Hc[7], Hc[5] + cy * Hc[8], Hc[6], Hc[7], Hc[8]] };
    pose.Hinv = invH(pose.H);
    pose.cam = camCenter(pose.r1, pose.r2, pose.r3, pose.t);
    pose.elevDeg = Math.atan2(pose.cam[2], Math.hypot(pose.cam[0] - tb.W / 2, pose.cam[1] - tb.L / 2)) * 180 / Math.PI;
    return pose;
  }
  function camCenter(r1, r2, r3, t) {   // C = -R^T t
    return [-(r1[0] * t[0] + r1[1] * t[1] + r1[2] * t[2]), -(r2[0] * t[0] + r2[1] * t[1] + r2[2] * t[2]), -(r3[0] * t[0] + r3[1] * t[1] + r3[2] * t[2])];
  }
  function camPt(P, X, Y, Z) {
    return [X * P.r1[0] + Y * P.r2[0] + Z * P.r3[0] + P.t[0], X * P.r1[1] + Y * P.r2[1] + Z * P.r3[1] + P.t[1], X * P.r1[2] + Y * P.r2[2] + Z * P.r3[2] + P.t[2]];
  }
  function project(P, X, Y, Z) {
    var c = camPt(P, X, Y, Z || 0);
    return [P.f * c[0] / c[2] + P.cx, P.f * c[1] / c[2] + P.cy, c[2]];
  }
  /* 影像點 → 檯面上高度 Z 的點 */
  function unproject(P, u, v, Z) {
    var a = (u - P.cx) / P.f, b = (v - P.cy) / P.f;
    // (X r1 + Y r2 + Z r3 + t)_x - a (..)_z = 0
    var A11 = P.r1[0] - a * P.r1[2], A12 = P.r2[0] - a * P.r2[2], B1 = -(Z * P.r3[0] + P.t[0] - a * (Z * P.r3[2] + P.t[2]));
    var A21 = P.r1[1] - b * P.r1[2], A22 = P.r2[1] - b * P.r2[2], B2 = -(Z * P.r3[1] + P.t[1] - b * (Z * P.r3[2] + P.t[2]));
    var det = A11 * A22 - A12 * A21;
    if (Math.abs(det) < 1e-12) return null;
    return [(B1 * A22 - A12 * B2) / det, (A11 * B2 - B1 * A21) / det];
  }
  function ballRadiusPx(P, X, Y) { var c = camPt(P, X, Y, BALL_R); return P.f * BALL_R / c[2]; }

  /* ── 3. 找球 ── */
  function detectBalls(img, P, opts) {
    opts = opts || {};
    var W = img.width, H = img.height, d = img.data, tb = P.tb;
    // 綠布顏色：檯面上取樣，用中位數
    var cr = [], cg = [], vv = [];
    for (var gy = 0.06; gy < 0.95; gy += 0.045) for (var gx = 0.06; gx < 0.95; gx += 0.09) {
      var ip = project(P, gx * tb.W, gy * tb.L, 0), x = Math.round(ip[0]), y = Math.round(ip[1]);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      var o = (y * W + x) * 4, s = d[o] + d[o + 1] + d[o + 2] + 1;
      cr.push(d[o] / s); cg.push(d[o + 1] / s); vv.push(Math.max(d[o], d[o + 1], d[o + 2]));
    }
    function med(a) { a = a.slice().sort(function (p, q) { return p - q; }); return a[Math.floor(a.length / 2)] || 0; }
    var fr = med(cr), fg = med(cg), fv = Math.max(20, med(vv));
    // 範圍：外圈綠布（含庫邊）
    var outer = [[-CUSHION, -CUSHION], [tb.W + CUSHION, -CUSHION], [tb.W + CUSHION, tb.L + CUSHION], [-CUSHION, tb.L + CUSHION]].map(function (p) { return project(P, p[0], p[1], 0); });
    var x0 = W, x1 = 0, y0 = H, y1 = 0;
    outer.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var rmax = 0;
    [[0, 0], [tb.W, 0], [0, tb.L], [tb.W, tb.L]].forEach(function (c) { rmax = Math.max(rmax, ballRadiusPx(P, c[0], c[1])); });
    x0 = Math.max(0, Math.floor(x0 - 2 * rmax)); y0 = Math.max(0, Math.floor(y0 - 2 * rmax));
    x1 = Math.min(W - 1, Math.ceil(x1 + 2 * rmax)); y1 = Math.min(H - 1, Math.ceil(y1 + 2 * rmax));
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    var inside = function (u, v) {   // 在外圈四邊形內？
      var s = 0;
      for (var i = 0; i < 4; i++) { var a = outer[i], b = outer[(i + 1) % 4]; var c2 = (b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0]); if (i === 0) s = Math.sign(c2); else if (Math.sign(c2) !== s && c2 !== 0) return false; }
      return true;
    };
    var mask = new Uint8Array(bw * bh), I = new Float64Array((bw + 1) * (bh + 1));
    var chromaT = opts.chromaT || 0.05;
    // 局部綠布顏色：球檯切成 6×12 格，每格取中位數（磨損、燈光不均時比較準）
    var GX = 6, GY = 12, cell = [];
    for (var cy2 = 0; cy2 < GY; cy2++) for (var cx2 = 0; cx2 < GX; cx2++) {
      var lr = [], lg = [], lv = [];
      for (var sy = 0; sy < 6; sy++) for (var sx = 0; sx < 6; sx++) {
        var X0 = (cx2 + (sx + 0.5) / 6) / GX * tb.W, Y0 = (cy2 + (sy + 0.5) / 6) / GY * tb.L;
        var q0 = project(P, X0, Y0, 0), qx = Math.round(q0[0]), qy = Math.round(q0[1]);
        if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
        var oq = (qy * W + qx) * 4, sq = d[oq] + d[oq + 1] + d[oq + 2] + 1;
        lr.push(d[oq] / sq); lg.push(d[oq + 1] / sq); lv.push(Math.max(d[oq], d[oq + 1], d[oq + 2]));
      }
      var cr0 = lr.length ? med(lr) : fr, cg0 = lg.length ? med(lg) : fg, cv0 = lv.length ? med(lv) : fv;
      // 跟整體差太多（那格大半是球）就用整體
      if (Math.abs(cr0 - fr) + Math.abs(cg0 - fg) > 0.12) { cr0 = fr; cg0 = fg; cv0 = fv; }
      cell.push([cr0, cg0, Math.max(20, cv0)]);
    }
    // 影像上每 8 像素查一次是哪一格
    var CS = 8, cmW = Math.ceil(bw / CS) + 1, cmH = Math.ceil(bh / CS) + 1, cmap = new Int16Array(cmW * cmH);
    for (var my = 0; my < cmH; my++) for (var mx = 0; mx < cmW; mx++) {
      var tq = unproject(P, x0 + mx * CS, y0 + my * CS, 0), ci0 = -1;
      if (tq) { var gx0 = Math.max(0, Math.min(GX - 1, Math.floor(tq[0] / tb.W * GX))), gy0 = Math.max(0, Math.min(GY - 1, Math.floor(tq[1] / tb.L * GY))); ci0 = gy0 * GX + gx0; }
      cmap[my * cmW + mx] = ci0;
    }
    for (y = 0; y < bh; y++) {
      var rowSum = 0;
      for (x = 0; x < bw; x++) {
        var u = x + x0, v = y + y0, m = 0;
        if (inside(u, v)) {
          o = (v * W + u) * 4;
          var R0 = d[o], G0 = d[o + 1], B0 = d[o + 2], S0 = R0 + G0 + B0 + 1, V0 = Math.max(R0, G0, B0);
          var ci1 = cmap[(y / CS | 0) * cmW + (x / CS | 0)], cc = ci1 >= 0 ? cell[ci1] : null;
          var lfr = cc ? cc[0] : fr, lfg = cc ? cc[1] : fg, lfv = cc ? cc[2] : fv;
          var dc = Math.abs(R0 / S0 - lfr) + Math.abs(G0 / S0 - lfg);
          if (V0 < 0.3 * lfv) m = 1;                             // 很暗：8 號球（綠布的影子不會這麼暗）
          else if (dc > chromaT * (V0 < 0.4 * lfv ? 2.2 : 1)) m = 1;   // 顏色不像綠布（暗處放寬，避免影子）
          else if (V0 > 1.6 * lfv) m = 1;                        // 比綠布亮很多：白球、反光
        }
        mask[y * bw + x] = m;
        rowSum += m;
        I[(y + 1) * (bw + 1) + x + 1] = I[y * (bw + 1) + x + 1] + rowSum;
      }
    }
    function boxSum(ax, ay, bx, by) {   // 含 a、不含 b（相對 bbox）
      ax = Math.max(0, Math.min(bw, ax)); bx = Math.max(0, Math.min(bw, bx)); ay = Math.max(0, Math.min(bh, ay)); by = Math.max(0, Math.min(bh, by));
      if (bx <= ax || by <= ay) return [0, 1];
      return [I[by * (bw + 1) + bx] - I[ay * (bw + 1) + bx] - I[by * (bw + 1) + ax] + I[ay * (bw + 1) + ax], (bx - ax) * (by - ay)];
    }
    // 候選：每個點當球心，看周圍方框有多少非綠布
    var rmin = 1e9;
    [[0, 0], [tb.W, 0], [0, tb.L], [tb.W, tb.L]].forEach(function (c) { rmin = Math.min(rmin, ballRadiusPx(P, c[0], c[1])); });
    var step = Math.max(1, Math.floor(rmin / 4)), cands = [], R = BALL_R, tol = 0.25 * R;
    for (y = 0; y < bh; y += step) for (x = 0; x < bw; x += step) {
      var uu = x + x0, vv2 = y + y0, tp = unproject(P, uu, vv2, R);
      if (!tp || tp[0] < R - tol || tp[0] > tb.W - R + tol || tp[1] < R - tol || tp[1] > tb.L - R + tol) continue;
      var r = ballRadiusPx(P, tp[0], tp[1]), hs = Math.max(1, Math.round(0.68 * r));
      var bs = boxSum(x - hs, y - hs, x + hs + 1, y + hs + 1), sc = bs[0] / bs[1];
      if (sc > 0.7) {
        // 外圈（1.25r～1.5r 的方框環）大多是綠布才像一顆球；一大片都不是綠布（磨損、反光、看板）就跳過
        var ho = Math.round(1.5 * r), hi2 = Math.round(1.25 * r);
        var bo = boxSum(x - ho, y - ho, x + ho + 1, y + ho + 1), bi2 = boxSum(x - hi2, y - hi2, x + hi2 + 1, y + hi2 + 1);
        var ringF = (bo[0] - bi2[0]) / Math.max(1, bo[1] - bi2[1]);
        if (ringF < 0.62) cands.push({ u: uu, v: vv2, s: sc - 0.3 * ringF, r: r });
      }
    }
    // 細修：在附近找「圓內滿、圓外空」最好的位置
    function diskScore(u, v, r) {
      var inN = 0, inM = 0, rgN = 0, rgM = 0, r1 = r * 0.92, r2a = r * 1.18, r2b = r * 1.45;
      var ux = Math.round(u) - x0, vy = Math.round(v) - y0, rr = Math.ceil(r2b);
      var st = Math.max(1, Math.floor(r / 10));
      for (var dy = -rr; dy <= rr; dy += st) for (var dx = -rr; dx <= rr; dx += st) {
        var px = ux + dx, py = vy + dy;
        if (px < 0 || py < 0 || px >= bw || py >= bh) continue;
        var dd = Math.sqrt(dx * dx + dy * dy), mm = mask[py * bw + px];
        if (dd <= r1) { inN++; inM += mm; } else if (dd >= r2a && dd <= r2b) { rgN++; rgM += mm; }
      }
      var fill = inN ? inM / inN : 0, ring = rgN ? rgM / rgN : 1;
      return { fill: fill, ring: ring, s: fill - 0.35 * ring };
    }
    cands.sort(function (a, b) { return b.s - a.s; });
    var refined = [];
    for (var ci = 0; ci < cands.length && refined.length < 1200; ci++) {
      var c = cands[ci], skip = false;
      for (var k = 0; k < refined.length; k++) if (Math.hypot(refined[k].u - c.u, refined[k].v - c.v) < 0.35 * c.r) { skip = true; break; }
      if (skip) continue;
      var bu = c.u, bv = c.v, bsx = diskScore(bu, bv, c.r), sstep = Math.max(1, c.r / 6);
      for (var it = 0; it < 3; it++) {
        var improved = false;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) {
          if (!dx2 && !dy2) continue;
          var nu = bu + dx2 * sstep, nv = bv + dy2 * sstep, tp2 = unproject(P, nu, nv, R);
          if (!tp2) continue;
          var rr2 = ballRadiusPx(P, tp2[0], tp2[1]), sc2 = diskScore(nu, nv, rr2);
          if (sc2.s > bsx.s + 1e-4) { bsx = sc2; bu = nu; bv = nv; improved = true; }
        }
        if (!improved) sstep /= 2;
      }
      var tp3 = unproject(P, bu, bv, R);
      refined.push({ u: bu, v: bv, r: ballRadiusPx(P, tp3[0], tp3[1]), fill: bsx.fill, ring: bsx.ring, s: bsx.s, X: tp3[0], Y: tp3[1] });
    }
    // 檯面上互斥：兩顆球中心距離不可能小於 2R
    refined.sort(function (a, b) { return b.s - a.s; });
    var balls = [];
    for (ci = 0; ci < refined.length; ci++) {
      var q = refined[ci];
      if (q.fill < 0.8 || q.s < 0.55) continue;
      if (q.X < R * 0.7 || q.X > tb.W - R * 0.7 || q.Y < R * 0.7 || q.Y > tb.L - R * 0.7) continue;
      // 袋口的黑洞不是球
      var pkd = 1e9;
      [[0, 0], [tb.W, 0], [0, tb.L], [tb.W, tb.L], [0, tb.L / 2], [tb.W, tb.L / 2]].forEach(function (pp) { pkd = Math.min(pkd, Math.hypot(q.X - pp[0], q.Y - pp[1])); });
      if (pkd < 0.1) { var cl = classify(img, q.u, q.v, q.r, fv); if (cl.num === 8 || cl.dark > 0.3) continue; }
      var near = false;
      for (k = 0; k < balls.length; k++) if (Math.hypot(balls[k].X - q.X, balls[k].Y - q.Y) < 1.7 * R) { near = true; break; }
      if (!near) balls.push(q);
      if (balls.length >= 22) break;
    }
    // 外圈檢查：扣掉旁邊其他球之後，外圈應該大多是綠布；一大片非綠布（手、球桿、反光、磨損）不是球
    for (var pass2 = 0; pass2 < 2; pass2++) {
      balls = balls.filter(function (b) {
        // 實際半徑：圓周上大多還是非綠布的最大半徑（球檯尺寸選錯、角度誤差時，球會比預估大）
        var ra = b.r;
        for (var kk = 1.0; kk <= 1.7; kk += 0.1) {
          var cn = 0, cm = 0;
          for (var a = 0; a < 24; a++) { var ax = Math.round(b.u + Math.cos(a / 24 * 6.283) * b.r * kk) - x0, ay = Math.round(b.v + Math.sin(a / 24 * 6.283) * b.r * kk) - y0; if (ax < 0 || ay < 0 || ax >= bw || ay >= bh) continue; cn++; cm += mask[ay * bw + ax]; }
          if (cn && cm / cn > 0.7) ra = b.r * kk; else break;
        }
        if (ra > b.r * 1.65) return false;   // 太大的一片，不是球
        b.ra = ra;
        var n = 0, mm = 0, tot = 0, st = Math.max(1, ra / 8), r2a = ra * 1.2, r2b = ra * 1.5;
        for (var dy = -r2b; dy <= r2b; dy += st) for (var dx = -r2b; dx <= r2b; dx += st) {
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < r2a || dd > r2b) continue;
          tot++;
          var pu = b.u + dx, pv = b.v + dy, inOther = false;
          for (var j = 0; j < balls.length; j++) { var o2 = balls[j]; if (o2 !== b && Math.hypot(o2.u - pu, o2.v - pv) < (o2.ra || o2.r) * 1.15) { inOther = true; break; } }
          if (inOther) continue;
          var px = Math.round(pu) - x0, py = Math.round(pv) - y0;
          if (px < 0 || py < 0 || px >= bw || py >= bh) continue;
          n++; mm += mask[py * bw + px];
        }
        if (n < tot * 0.25) return true;   // 被別的球包圍，看不出來，先留著
        return mm / n < 0.42;
      });
    }
    // 量實際半徑（給「球檯尺寸」建議用）：由內往外，圓周上非綠布少於一半的位置就是球的邊
    balls.forEach(function (b) {
      var edge = null;
      for (var kk = 0.6; kk <= 2.0; kk += 0.04) {
        var cn = 0, cm = 0;
        for (var a = 0; a < 48; a++) {
          var px = Math.round(b.u + Math.cos(a / 48 * 6.283) * b.r * kk) - x0, py = Math.round(b.v + Math.sin(a / 48 * 6.283) * b.r * kk) - y0;
          if (px < 0 || py < 0 || px >= bw || py >= bh) continue;
          var inOther = false;
          for (var j = 0; j < balls.length; j++) { var o2 = balls[j]; if (o2 !== b && Math.hypot(o2.u - px - x0, o2.v - py - y0) < o2.r * 1.1) { inOther = true; break; } }
          if (inOther) continue;
          cn++; cm += mask[py * bw + px];
        }
        if (cn > 12 && cm / cn < 0.5) { edge = kk; break; }
      }
      b.edgeRatio = edge;
    });
    var ers = balls.map(function (b) { return b.edgeRatio; }).filter(function (x) { return x; }).sort(function (p, q) { return p - q; });
    var sizeRatio = ers.length >= 2 ? ers[Math.floor(ers.length / 2)] : null;
    balls.forEach(function (b) {
      b.X = Math.max(R, Math.min(tb.W - R, b.X)); b.Y = Math.max(R, Math.min(tb.L - R, b.Y));
      Object.assign(b, classify(img, b.u, b.v, b.r, fv, [fr, fg, feltHueOf(fr, fg)]));
    });
    return { balls: resolveIds(balls), felt: { r: fr, g: fg, v: fv }, sizeRatio: sizeRatio };
  }

  function feltHueOf(r, g) { var b = 1 - r - g; return rgb2hsv(r * 255, g * 255, b * 255)[0]; }
  /* ── 4. 認球 ── */
  var COLORS = [   // 號碼、名稱、色相中心、顯示色
    { n: 1, name: '黃', h: 50, css: '#F2C230' }, { n: 2, name: '藍', h: 220, css: '#2453C4' },
    { n: 3, name: '紅', h: 0, css: '#D3302A' }, { n: 4, name: '紫', h: 280, css: '#6B3FA0' },
    { n: 5, name: '橘', h: 25, css: '#EE7A22' }, { n: 6, name: '綠', h: 145, css: '#1E8A4C' },
    { n: 7, name: '酒紅', h: 355, css: '#7A1E22' }];
  function classify(img, u, v, r, feltV, feltC) {
    var W = img.width, H = img.height, d = img.data;
    var nW = 0, nB = 0, nC = 0, nG = 0, nX = 0, n = 0, hs = [], sr = 0, sg = 0, sb = 0, vs = [];
    var rr = r * 0.78, st = Math.max(1, Math.floor(r / 8));
    for (var dy = -rr; dy <= rr; dy += st) for (var dx = -rr; dx <= rr; dx += st) {
      if (dx * dx + dy * dy > rr * rr) continue;
      var x = Math.round(u + dx), y = Math.round(v + dy);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      var o = (y * W + x) * 4, hsv = rgb2hsv(d[o], d[o + 1], d[o + 2]);
      if (feltC) {   // 球上反射的綠布顏色（中等亮度）不算
        var s0 = d[o] + d[o + 1] + d[o + 2] + 1;
        if (Math.abs(d[o] / s0 - feltC[0]) + Math.abs(d[o + 1] / s0 - feltC[1]) < 0.04 && hsv[2] * 255 < 1.3 * feltV) continue;
      }
      n++;
      var vv = hsv[2] * 255;
      if (hsv[1] < 0.25 && (hsv[2] > 0.5 || vv > 0.95 * feltV)) nW++;
      else if (hsv[2] < 0.22 && vv < 0.6 * feltV) nB++;
      else if (hsv[1] < 0.25) nG++;
      else if (hsv[1] > 0.3) { nC++; if (!feltC || hueDist(hsv[0], feltC[2]) > 28) nX++; hs.push(hsv[0]); vs.push(hsv[2]); sr += d[o]; sg += d[o + 1]; sb += d[o + 2]; }
    }
    if (!n) return { cue: false, num: 0, stripe: false, dark: 0 };
    var fw = nW / n, fb = nB / n, fc = nC / n;
    var feat = { fw: fw, fb: fb, fc: fc, fg: nG / n, fx: nX / n };
    var fg = nG / n, fx = nX / n;
    // 門檻用公開資料集（pix2pockets，247 張真實比賽畫面）調過
    if (fb > 0.3 && fx < 0.15) return { cue: false, num: 8, stripe: false, css: '#151515', conf: fb, dark: fb, white: fw, feat: feat };
    if (fw > 0.15 && fc < 0.15 && fx < 0.15) return { cue: true, num: 0, stripe: false, css: '#F7F4EA', conf: fw + fg * 0.5 + (0.15 - fc), dark: fb, white: fw + fg, feat: feat };
    // 主要色相（圓形平均）
    var sx = 0, sy = 0; hs.forEach(function (h) { sx += Math.cos(h * Math.PI / 180); sy += Math.sin(h * Math.PI / 180); });
    var hm = (Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360;
    vs.sort(function (a, b) { return a - b; });
    var vm = vs[Math.floor(vs.length / 2)] || 0;
    var best = null, bd = 1e9;
    COLORS.forEach(function (c) {
      var dd = hueDist(hm, c.h);
      if (c.n === 3 && vm < 0.5) dd += 30;      // 暗紅偏向酒紅（7）
      if (c.n === 7 && vm >= 0.5) dd += 30;
      if (dd < bd) { bd = dd; best = c; }
    });
    var stripe = fw > 0.1 && fx > 0.02 && fw > 0.12 * (fc + 0.2);
    var num = best ? best.n + (stripe ? 8 : 0) : 0;
    var css = nC ? 'rgb(' + Math.round(sr / nC) + ',' + Math.round(sg / nC) + ',' + Math.round(sb / nC) + ')' : '#999';
    return { cue: false, num: num, stripe: stripe, css: best ? best.css : css, conf: fc, dark: fb, white: fw + fg, feat: feat };
  }
  /* 同號碼只留一顆最像的；母球只留一顆最白的 */
  function resolveIds(balls) {
    var cues = balls.filter(function (b) { return b.cue; });
    if (cues.length > 1) { cues.sort(function (a, b) { return b.conf - a.conf; }); cues.slice(1).forEach(function (b) { b.cue = false; b.num = 0; }); }
    if (!cues.length) {   // 沒有明確的母球：最白的那顆先當母球，標成不確定
      var bw = null; balls.forEach(function (b) { if (b.num !== 8 && (b.white || 0) > 0.45 && (!bw || b.white > bw.white)) bw = b; });
      if (bw) { bw.cue = true; bw.num = 0; bw.cueGuess = true; }
    }
    // 號碼重複時標記「不確定」，讓使用者點一下改
    var cnt = {};
    balls.forEach(function (b) { if (!b.cue && b.num) cnt[b.num] = (cnt[b.num] || 0) + 1; });
    balls.forEach(function (b) { b.unsure = b.cueGuess || (!b.cue && (!b.num || cnt[b.num] > 1)); });
    return balls;
  }

  var api = { autoQuad: autoQuad, solveTable: solveTable, detectBalls: detectBalls, project: project, unproject: unproject,
    ballRadiusPx: ballRadiusPx, homography: homography, applyH: applyH, orderQuad: orderQuad, COLORS: COLORS, BALL_R: BALL_R, CUSHION: CUSHION, classify: classify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CV = api;
})(this);
