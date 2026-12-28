/* 解題引擎：把任何加減法拆成「算盤上一步一步怎麼撥」，每一步附白話說明。純計算，不連網路。 */
(function () {
  var NAMES = ['個位', '十位', '百位', '千位', '萬位'];
  function dAdd(a, b) { if (a + b > 9) return false; if (b === 0) return true; if (b < 5) return (a % 5) + b <= 4; return a < 5 && a + (b - 5) <= 4; }
  function dSub(a, b) { if (b > a) return false; if (b === 0) return true; if (b < 5) return (a % 5) >= b; return a >= 5 && a >= b; }

  function Sim(rods, val) {
    this.n = rods; this.d = [];
    var s = String(val); while (s.length < rods) s = '0' + s;
    for (var i = 0; i < rods; i++) this.d.push(+s[i]);
    this.steps = [];
  }
  Sim.prototype.val = function () { return parseInt(this.d.join(''), 10); };
  Sim.prototype.name = function (r) { return NAMES[this.n - 1 - r]; };
  /* k＝這一步對應的傳統口訣 {h:'七', p:['去三','進一'], i:0}；i 是現在做到口訣的哪一段 */
  Sim.prototype.push = function (text, kind, k) { this.steps.push({ to: this.val(), text: text, kind: kind, kou: k || null }); };
  var N = '零一二三四五六七八九';
  function K(x, parts) { return { h: N[x], p: parts, i: 0 }; }
  function at(k, i) { return k && { h: k.h, p: k.p, i: i }; }

  /* 在第 r 檔加 x（1–9）。lead 是這一步開頭要講的話 */
  Sim.prototype.add = function (r, x, lead, ok) {
    var a = this.d[r], nm = this.name(r);
    if (r < 0) throw new Error('overflow');
    if (dAdd(a, x)) {
      this.d[r] += x;
      this.push(lead ? lead + '。' : nm + '加 ' + x + '：直接撥上去。', 'direct', ok);
    } else if (a + x <= 9) {
      var f = 5 - x, k = K(x, ['下五', '去' + N[f]]);
      this.d[r] += 5;
      this.push((lead ? lead + '。不過' : nm + '加 ' + x + '：') + '下面的珠子不夠。請 5 幫忙，上面那顆先下來。', 'five', k);
      this.d[r] -= f;
      this.push('5 比 ' + x + ' 多了 ' + f + '，把多的 ' + f + ' 顆撥回去。（' + x + ' 和 ' + f + ' 是 5 的好朋友）', 'five', at(k, 1));
    } else {
      var c = 10 - x, q = dSub(a, c) ? K(x, ['去' + N[c], '進一']) : K(x, ['上' + N[5 - c], '去五', '進一']);
      this.subNoBorrow(r, c, (lead || nm + '加 ' + x) + '：這一位裝不下了。請 10 幫忙，先在' + nm + '撥掉 ' + c + '（' + x + ' 和 ' + c + ' 是 10 的好朋友）', q);
      this.add(r - 1, 1, '再到左邊的' + this.name(r - 1) + '進 1', at(q, q.p.length - 1));
    }
  };
  Sim.prototype.subNoBorrow = function (r, x, lead, k) {
    var a = this.d[r];
    if (dSub(a, x)) { this.d[r] -= x; this.push(lead + '。', 'ten', k); }
    else {
      this.d[r] += 5 - x;
      this.push(lead + '：下面不夠撥。撥掉 ' + x + ' 就是「補 ' + (5 - x) + '、去 5」，先在下面補上 ' + (5 - x) + ' 顆。', 'ten5', k);
      this.d[r] -= 5;
      this.push('再把上面的 5 推回去。', 'ten5', at(k, 1));
    }
  };
  Sim.prototype.addNoCarry = function (r, x, lead, k) {
    var a = this.d[r];
    if (dAdd(a, x)) { this.d[r] += x; this.push(lead + '。', 'ten', k); }
    else {
      var f = 5 - x;
      this.d[r] += 5;
      this.push(lead + '：下面不夠，上面那顆先下來。', 'ten5', k);
      this.d[r] -= f;
      this.push('5 比 ' + x + ' 多了 ' + f + '，撥回 ' + f + ' 顆。', 'ten5', at(k, 2));
    }
  };
  /* skip：連續退位時，中間那些是 0、借不到的位；整串只說一次，不要每退一位就重講一遍 */
  Sim.prototype.sub = function (r, x, lead, skip, head, ok) {
    var a = this.d[r], nm = this.name(r);
    if (r < 0) throw new Error('underflow');
    if (dSub(a, x)) {
      this.d[r] -= x;
      this.push(lead ? lead + '。' : nm + '減 ' + x + '：直接撥回去。', 'direct', ok);
    } else if (a >= x) {
      var f = 5 - x, k = K(x, ['上' + N[f], '去五']);
      this.d[r] += f;
      this.push((lead ? lead + '。不過' : nm + '減 ' + x + '：') + '下面的珠子不夠撥回去。請 5 幫忙：減 ' + x + ' 就是「補 ' + f + '、去 5」，先在下面補上 ' + f + ' 顆。', 'five', k);
      this.d[r] -= 5;
      this.push('再把上面的 5 推回去。（' + x + ' 和 ' + f + ' 是 5 的好朋友）', 'five', at(k, 1));
    } else {
      var c = 10 - x, q = dAdd(a, c) ? K(x, ['退一', '還' + N[c]]) : K(x, ['退一', '還五', '去' + N[5 - c]]);
      if (skip) skip.push(nm); else { skip = []; head = lead || nm + '減 ' + x; }
      this.sub(r - 1, 1, skip.length
        ? head + '：這一位不夠減，左邊的' + skip.join('和') + '是 0，也借不到。先跟' + this.name(r - 1) + '借 1，撥掉 1 顆（1 往右邊一位就是 10）'
        : head + '：這一位不夠減。先跟左邊的' + this.name(r - 1) + '借 1，撥掉 1 顆（借來的 1 到這一位就是 10）', skip, head, skip.length ? ok : q);
      this.addNoCarry(r, c, '借來的 10 減掉 ' + x + ' 還剩 ' + c + '，在' + nm + '加上 ' + c + '（' + x + ' 和 ' + c + ' 是 10 的好朋友）', at(q, 1));
    }
  };

  /* 算 a (+|−) b，回傳步驟 */
  function solve(rods, a, op, b) {
    var s = new Sim(rods, a), y = String(b), n = y.length;
    for (var i = 0; i < n; i++) {
      var x = +y[i], r = rods - n + i;
      if (x === 0) continue;
      if (op === '+') s.add(r, x); else s.sub(r, x);
    }
    return s.steps;
  }

  /* 解析「385+240−120」這種算式 */
  function parse(expr) {
    var m = String(expr).replace(/\s/g, '').replace(/[-–—]/g, '−').match(/^(\d{1,4})((?:[+−]\d{1,4})*)$/);
    if (!m) return null;
    var terms = [{ op: '+', n: parseInt(m[1], 10) }], re = /([+−])(\d{1,4})/g, t;
    while ((t = re.exec(m[2]))) terms.push({ op: t[1], n: parseInt(t[2], 10) });
    return terms;
  }
  /* 回傳 {ok, answer, rods, steps:[關卡步驟]}；steps 可以直接丟給關卡引擎帶著做 */
  function plan(expr) {
    var terms = parse(expr);
    if (!terms || terms.length < 2) return { ok: false, why: '請輸入像 385 + 240 這樣的算式。' };
    var v = 0, max = 0, i;
    for (i = 0; i < terms.length; i++) {
      v = terms[i].op === '+' ? v + terms[i].n : v - terms[i].n;
      if (v < 0) return { ok: false, why: '算到一半不夠減了（會變成負的），檢查一下數字喔。' };
      if (v > max) max = v;
    }
    if (max > 99999) return { ok: false, why: '數字太大了，算盤撥不下。' };
    var rods = Math.max(2, String(max).length), cur = terms[0].n, out = [];
    var full = terms.map(function (t, k) { return (k ? ' ' + t.op + ' ' : '') + t.n; }).join('');
    out.push({ t: 'go', rods: rods, from: 0, to: cur, guide: true, eq: full, live: true, text: '先在算盤上撥出 ' + cur + '。', help: true });
    for (i = 1; i < terms.length; i++) {
      var t = terms[i];
      if (t.n === 0) continue;
      var st = solve(rods, cur, t.op, t.n);
      st.forEach(function (s, k) {
        out.push({ t: 'go', to: s.to, guide: true, eq: full, live: true, help: true, kou: s.kou,
          text: (k === 0 ? '現在' + (t.op === '+' ? '加 ' : '減 ') + t.n + '。' : '') + s.text });
      });
      cur = t.op === '+' ? cur + t.n : cur - t.n;
    }
    out = out.filter(function (s, k) { return !(k === 0 && s.to === 0); });
    out.push({ t: 'say', text: '算好了！' + full + ' = ' + v + '。', eq: full, to: v, solved: true, help: true });
    return { ok: true, answer: v, rods: rods, steps: out, expr: full };
  }

  window.SOLVER = { solve: solve, plan: plan, parse: parse, dAdd: dAdd, dSub: dSub };
  if (typeof module !== 'undefined') module.exports = window.SOLVER;
})();
