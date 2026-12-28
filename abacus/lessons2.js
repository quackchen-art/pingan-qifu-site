/* 第 6 站以後：好朋友（補數）、進位退位、連加、找錢、二位數乘除。題目隨機產生，步驟說明由 solver.js 產生。 */
(function () {
  var L = window.LESSONS, U = window.LUTIL, SV = window.SOLVER, R = U.R, pick = U.pick, shuffle = U.shuffle;
  var ALL = ['direct', 'five', 'ten', 'ten5'];

  function kinds(rods, a, op, b) { var k = {}; SV.solve(rods, a, op, b).forEach(function (s) { k[s.kind] = 1; }); return k; }
  /* 產生一題：用到的撥法都在 allow 裡，而且至少用到 need */
  function gen(rods, op, ar, br, allow, need, fb, ok) {
    for (var g = 0; g < 6000; g++) {
      var a = R(ar[0], ar[1]), b = R(br[0], br[1]);
      if (op === '+') { if (a + b >= Math.pow(10, rods)) continue; } else if (b >= a) continue;
      if (ok && !ok(a, b)) continue;
      var k = kinds(rods, a, op, b), bad = false, key;
      for (key in k) if (allow.indexOf(key) < 0) bad = true;
      if (bad || (need && !k[need])) continue;
      if (!U.fresh(eqOf(a, op, b), g)) continue;
      return [a, b];
    }
    return fb;
  }
  function eqOf(a, op, b) { return a + ' ' + op + ' ' + b; }
  /* 帶著做：每一步亮哪顆點哪顆 */
  function walk(rods, a, op, b, o) {
    o = o || {};
    var st = SV.solve(rods, a, op, b), out = [], eq = o.eq || eqOf(a, op, b);
    U.fresh(eqOf(a, op, b), 9999);
    st.forEach(function (s, i) {
      out.push({ t: 'go', rods: rods, from: i === 0 && o.from !== false ? a : undefined, to: s.to, guide: true, eq: o.eqraw ? undefined : eq, eqraw: o.eqraw,
        ans: i === st.length - 1 && o.ans !== false, res: o.res, story: o.story, kou: s.kou, text: (i === 0 && o.lead ? o.lead : '') + s.text });
    });
    return out;
  }
  function free(rods, a, op, b, text, o) {
    o = o || {};
    return { t: 'go', rods: rods, from: o.keep ? undefined : a, to: op === '+' ? a + b : a - b, eq: o.eqraw ? undefined : (o.eq || eqOf(a, op, b)), eqraw: o.eqraw,
      ans: o.ans !== false, res: o.res, story: o.story, text: text, sub: o.sub };
  }
  function near(v, lo, hi, n) {
    var c = shuffle([v + 1, v - 1, v + 2, v - 2, v + 10, v - 10, v + 3, v - 3]), out = [], seen = {};
    c.forEach(function (x) { if (out.length < (n || 3) && x >= lo && x <= hi && x !== v && !seen[x]) { seen[x] = 1; out.push(x); } });
    var g = 0; while (out.length < (n || 3) && g++ < 100) { var x = R(lo, hi); if (x !== v && !seen[x]) { seen[x] = 1; out.push(x); } }
    out.push(v);
    return shuffle(out);
  }
  function mental(rods, a, op, b, ms) {
    return { t: 'flash', rods: rods, val: a, ans: op === '+' ? a + b : a - b, ms: ms || 1900, eq: eqOf(a, op, b), res: op === '+' ? a + b : a - b,
      text: '珠子隱形了！在腦袋裡' + (op === '+' ? '加 ' : '減 ') + b + '，是多少？' };
  }
  function price(lo, hi, step) { return Math.round(R(lo, hi) / step) * step; }
  function items(list, n) { var a = shuffle(list.slice()).slice(0, n); return a; }
  /* 連加情境：一樣一樣加起來 */
  function storySum(list, prices, rods) {
    var it = items(list, prices.length), who = pick(U.WHO), eq = prices.join(' + '), sum = 0, out = [];
    var text = it.map(function (x, i) { return x[0] + ' ' + x[1] + ' ' + prices[i] + ' 元'; }).join('、') + '。' + who + '問：一共多少錢？';
    prices.forEach(function (p, i) {
      out.push({ t: 'go', rods: rods, from: i === 0 ? 0 : undefined, to: sum + p, eq: eq, res: prices.reduce(function (x, y) { return x + y; }, 0),
        ans: i === prices.length - 1, story: true, text: text, sub: (i === 0 ? '先撥出' : '再加上') + it[i][1] + '的 ' + p + ' 元。' });
      sum += p;
    });
    return out;
  }

  /* ---------- 找錢：前面湊 9，最後一位湊 10 ---------- */
  var PLACE = ['個位', '十位', '百位', '千位'];
  function changeSteps(pay, x, guide) {
    var five = pay === 500, n = five ? 3 : String(pay).length - 1, xs = String(x), eq = pay + ' − ' + x, ans = pay - x, out = [], cur = 0, i, j;
    while (xs.length < n) xs = '0' + xs;
    for (j = n - 1; j > 0 && xs[j] === '0'; j--) { }
    var carryText = '';
    for (i = 0; i <= j; i++) {
      var d = +xs[i], base = i === j ? 10 : 9, nm = PLACE[n - 1 - i];
      if (five && i === 0) base = i === j ? 5 : 4;
      var v = base - d, t = nm + '：' + d + ' 湊 ' + base + ' 是 ' + v + (v ? '，撥 ' + v + '。' : '，不用撥。');
      if (!v) { carryText += t; continue; }
      cur += v * Math.pow(10, n - 1 - i);
      out.push({ t: 'go', rods: n, from: out.length ? undefined : 0, to: cur, guide: true, eq: eq, res: ans, text: carryText + t });
      carryText = '';
    }
    if (j < n - 1 && out.length) out[out.length - 1].text += '後面的 0 照抄，不用撥。';
    if (out.length) out[out.length - 1].ans = true;
    if (!guide) return [{ t: 'go', rods: n, from: 0, to: ans, eq: eq, ans: true, res: ans, text: out.length > 1 || j < n - 1 ? '換你！直接撥出要找的錢。' : '換你！' , sub: five ? '百位湊 4，中間湊 9，最後湊 10。' : '前面湊 9，最後一個不是 0 的湊 10。' }];
    return out;
  }
  function storyChange(pay, x) {
    var it = pick(U.SHOP.concat(U.FOOD)), st = changeSteps(pay, x, false)[0];
    st.story = true;
    st.text = '買 ' + it[0] + ' ' + it[1] + ' ' + x + ' 元，付 ' + pay + ' 元。要找多少錢？';
    return st;
  }

  /* ---------- 乘法：拆開來乘，加起來 ---------- */
  function mulSteps(A, B, guide, story) {
    var rods = String(A * B).length < 3 ? 3 : String(A * B).length, eq = A + ' × ' + B, res = A * B, out = [], cur = 0;
    var aT = Math.floor(A / 10), aO = A % 10, bT = Math.floor(B / 10), bO = B % 10, parts = [];
    /* 順序照珠算課本的「空盤前乘法」：被乘數從左邊那一位開始，依序乘乘數的十位、個位；再換被乘數的下一位 */
    [aT * 10, aO].forEach(function (x) { [bT * 10, bO].forEach(function (y) { if (x && y) parts.push([x, y]); }); });
    var intro = bT
      ? (A === B ? '兩個 ' + A + ' 都拆成 ' + aT * 10 + ' 和 ' + aO : '把 ' + A + ' 拆成 ' + aT * 10 + ' 和 ' + aO + '，把 ' + B + ' 拆成 ' + bT * 10 + ' 和 ' + bO) + '。一塊一塊乘，全部加起來！'
      : '把 ' + A + ' 拆成 ' + aT * 10 + ' 和 ' + aO + '。分開乘，再加起來！';
    out.push({ t: 'say', rods: rods, from: 0, eq: eq, res: res, text: story || intro, sub: story ? intro : undefined });
    parts.forEach(function (p, i) {
      var x = p[0], y = p[1], dx = +String(x)[0], dy = +String(y)[0], pp = x * y, lab = x + ' × ' + y;
      if (dx > 1 && dy > 1) out.push({ t: 'pick', eq: eq, res: res, text: '先想九九乘法：' + dx + ' × ' + dy + ' = ？', opts: near(dx * dy, 2, 81), ans: dx * dy });
      var lead = lab + ' = ' + pp + '。' + (i === 0 ? '在算盤上撥出來。' : '加到算盤上。');
      if (i === 0) out.push({ t: 'go', rods: rods, from: 0, to: pp, guide: guide, eq: eq, res: res, text: lead, ans: parts.length === 1 });
      else if (guide) out = out.concat(walk(rods, cur, '+', pp, { eq: eq, res: res, from: false, ans: i === parts.length - 1, lead: lead }));
      else out.push({ t: 'go', rods: rods, to: cur + pp, eq: eq, res: res, ans: i === parts.length - 1, text: lead });
      cur += pp;
    });
    return out;
  }

  /* ---------- 除法：裝得下幾個 ---------- */
  function divSteps(N, d, guide, story) {
    var q = N / d, t = Math.floor(N / 10), out = [], cur = N, eq = N + ' ÷ ' + d;
    out.push({ t: 'say', rods: 2, from: N, eq: eq, res: q, text: story || (N + ' ÷ ' + d + '：就是「' + N + ' 裡面裝得下幾個 ' + d + '」。'), sub: '從左邊的十位開始分。' });
    function take(amount, lead, last) {
      if (guide) out = out.concat(walk(2, cur, '−', amount, { eq: eq, res: q, from: false, ans: last, lead: lead }));
      else out.push({ t: 'go', rods: 2, to: cur - amount, eq: eq, res: q, ans: last, text: lead });
      cur -= amount;
    }
    if (t >= d) {
      var q1 = Math.floor(t / d);
      out.push({ t: 'pick', eq: eq, res: q, text: '十位是 ' + t + '。' + t + ' 裡面裝得下幾個 ' + d + '？', opts: near(q1, 1, 9), ans: q1 });
      take(q1 * d * 10, '答案的十位是 ' + q1 + '。' + q1 + ' 個 ' + d + ' 是 ' + q1 * d + '，從十位拿走 ' + q1 * d + '。', cur - q1 * d * 10 === 0);
      if (cur > 0) {
        out.push({ t: 'pick', eq: eq, res: q, text: '還剩 ' + cur + '。' + cur + ' 裡面裝得下幾個 ' + d + '？', opts: near(cur / d, 1, 9), ans: cur / d });
        take(cur, '答案的個位是 ' + cur / d + '。把 ' + cur + ' 全部拿走，剛好分完！', true);
      }
    } else {
      out.push({ t: 'pick', eq: eq, res: q, text: '十位的 ' + t + ' 不夠裝一個 ' + d + '，直接看 ' + N + '。' + N + ' 裡面裝得下幾個 ' + d + '？', opts: near(q, 1, 9), ans: q });
      take(N, q + ' 個 ' + d + ' 剛好是 ' + N + '。全部拿走，分完了！', true);
    }
    return out;
  }
  /* 除以兩位數：一次拿走一份，數拿了幾次 */
  function takeAway(N, D, guide) {
    var q = N / D, out = [], cur = N, eq = N + ' ÷ ' + D, k;
    out.push({ t: 'say', rods: 2, from: N, eq: eq, res: q, text: N + ' ÷ ' + D + '：一次拿走一份 ' + D + '，看可以拿幾次。' });
    for (k = 1; k <= q; k++) {
      var lead = '第 ' + k + ' 次：拿走 ' + D + '。';
      if (guide) out = out.concat(walk(2, cur, '−', D, { eq: eq, res: q, from: false, ans: false, lead: lead }));
      else out.push({ t: 'go', rods: 2, to: cur - D, eq: eq, res: q, text: lead });
      cur -= D;
    }
    out.push({ t: 'pick', eq: eq, res: q, done: true, text: '拿光了！一共拿了幾次？', opts: near(q, 1, 9), ans: q });
    return out;
  }
  function divPair() { for (var g = 0; g < 500; g++) { var d = R(2, 9), q = R(11, 49); if (d * q <= 99 && d * q >= 24) return [d * q, d]; } return [84, 4]; }
  function mulPair1() { var A = R(12, 98); if (A % 10 === 0) A += R(2, 8); return [A, R(2, 9)]; }
  function mulPair2() { var A = R(11, 45); if (A % 10 === 0) A += 2; var B = R(11, 29); if (B % 10 === 0) B += 3; return [A, B]; }

  /* 只看數字、不給算盤（算盤是空的框）：在腦袋裡撥 */
  function think(rods, a, op, b, text, o) {
    o = o || {};
    return { t: 'flash', blind: true, rods: rods, val: a, ans: op === '+' ? a + b : a - b, ms: 2600, eq: o.eq || eqOf(a, op, b), res: op === '+' ? a + b : a - b, story: o.story,
      text: text || '算盤隱形了！在腦袋裡撥出 ' + a + '，再' + (op === '+' ? '加 ' : '減 ') + b + '。', sub: o.sub };
  }
  /* 閃算：數字一個一個閃過去，在腦袋裡一路加 */
  function anzan(nums, ms, rods) {
    return { t: 'anzan', rods: rods || String(nums.reduce(function (x, y) { return x + y; }, 0)).length, nums: nums, ans: nums.reduce(function (x, y) { return x + y; }, 0), ms: ms || 1600, from: 0,
      text: '答案是多少？' };
  }
  function thinkSum(list, prices, rods) {
    var it = items(list, prices.length), sum = prices.reduce(function (x, y) { return x + y; }, 0);
    return { t: 'flash', blind: true, rods: rods, val: prices[0], ans: sum, ms: 2600, eq: prices.join(' + '), res: sum, story: true,
      text: it.map(function (x, i) { return x[0] + ' ' + x[1] + ' ' + prices[i] + ' 元'; }).join('、') + '。手邊沒有算盤，在腦袋裡算：一共多少？' };
  }
  function thinkChange(pay, x) {
    var it = pick(U.SHOP.concat(U.FOOD));
    return { t: 'flash', blind: true, rods: String(pay - x).length < 2 ? 2 : String(pay - 1).length, val: 0, ans: pay - x, ms: 0, noPeek: true, eq: pay + ' − ' + x, res: pay - x, story: true,
      text: '買 ' + it[0] + ' ' + it[1] + ' ' + x + ' 元，付 ' + pay + ' 元。在腦袋裡算：要找多少？', sub: '前面湊 9，最後一個不是 0 的湊 10。' };
  }

  /* ---------- 心算關：加到原有的站 ---------- */
  L[2].levels.push({ id: '3-5', title: '心算：腦袋裡的算盤', make: function () {
    var out = [{ t: 'say', rods: 1, from: 0, text: '真正的高手不用算盤，因為算盤在腦袋裡！看一眼，然後在腦袋裡撥。' }];
    for (var i = 0; i < 3; i++) { var p = U.pairAdd(1, 1, 8, 1); out.push(mental(1, p[0], '+', p[1])); }
    for (i = 0; i < 3; i++) { p = U.pairAdd(2, 11, 60, 11); out.push(mental(2, p[0], '+', p[1], 2600)); }
    return out;
  } });
  L[3].levels.push({ id: '4-5', title: '心算：減法', make: function () {
    var out = [{ t: 'say', rods: 1, from: 0, text: '腦袋裡的算盤也可以減：想像把珠子撥回去。' }];
    for (var i = 0; i < 3; i++) { var p = U.pairSub(1, 3, 9, 1); out.push(mental(1, p[0], '−', p[1])); }
    for (i = 0; i < 3; i++) { p = U.pairSub(2, 30, 99, 11); out.push(mental(2, p[0], '−', p[1], 2600)); }
    return out;
  } });

  L.push(
    {
      id: 's6', title: '5 的好朋友', icon: '🤝', medal: '5 的好朋友', levels: [
        { id: '6-1', title: '誰是好朋友', make: function () {
          var out = [{ t: 'say', rods: 1, from: 0, text: '有些數字是好朋友：合起來剛好是 5。1 和 4 是好朋友，2 和 3 也是好朋友。' }];
          shuffle([1, 2, 3, 4]).forEach(function (n) { out.push({ t: 'pick', rods: 1, from: n, text: n + ' 的好朋友是誰？', sub: '合起來要剛好是 5。', opts: shuffle([1, 2, 3, 4]), ans: 5 - n }); });
          out.push({ t: 'say', from: 0, text: '記起來：1 找 4，2 找 3。等一下馬上用到！' });
          return out;
        } },
        { id: '6-2', title: '下面不夠，請 5 幫忙', make: function () {
          var out = [
            { t: 'say', rods: 1, from: 4, eq: '4 + 1', res: 5, text: '現在是 4，要加 1。可是下面已經沒有珠子可以推了！怎麼辦？' },
            { t: 'say', text: '請 5 幫忙！先讓上面的 5 下來，再把多出來的撥回去。', eq: '4 + 1', res: 5 }
          ];
          [[4, 1], [3, 2], [4, 3], [2, 4]].forEach(function (p) { out = out.concat(walk(1, p[0], '+', p[1])); });
          for (var i = 0; i < 4; i++) { var p = gen(1, '+', [1, 4], [1, 4], ['direct', 'five'], 'five', [3, 4]); out.push(free(1, p[0], '+', p[1], '換你！加 ' + p[1] + '。', { sub: p[1] + ' 的好朋友是 ' + (5 - p[1]) + '：5 下來，撥回 ' + (5 - p[1]) + '。' })); }
          return out;
        } },
        { id: '6-3', title: '兩位數也請 5 幫忙', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩位數一樣：哪一位不夠撥，那一位就請 5 幫忙。' }];
          var p = gen(2, '+', [11, 44], [11, 44], ['direct', 'five'], 'five', [34, 13]);
          out = out.concat(walk(2, p[0], '+', p[1]));
          for (var i = 0; i < 3; i++) { p = gen(2, '+', [11, 80], [11, 44], ['direct', 'five'], 'five', [42, 13]); out.push(free(2, p[0], '+', p[1], '換你！從十位開始。')); }
          for (i = 0; i < 2; i++) { p = gen(2, '+', [15, 60], [11, 44], ['direct', 'five'], 'five', [24, 32]); out = out.concat(U.storyAdd(U.SHOP, p[0], p[1], 2, false)); }
          return out;
        } },
        { id: '6-4', title: '減法也請 5 幫忙', make: function () {
          var out = [
            { t: 'say', rods: 1, from: 5, eq: '5 − 1', res: 4, text: '現在是 5，要減 1。可是下面沒有珠子可以撥回去！' },
            { t: 'say', eq: '5 − 1', res: 4, text: '一樣請 5 幫忙。減 1 就是「補 4、去 5」：先在下面補上好朋友 4，再把上面的 5 推回去。' }
          ];
          [[5, 1], [6, 3], [7, 4]].forEach(function (p) { out = out.concat(walk(1, p[0], '−', p[1])); });
          for (var i = 0; i < 3; i++) { var p = gen(1, '−', [5, 8], [1, 4], ['direct', 'five'], 'five', [6, 2]); out.push(free(1, p[0], '−', p[1], '換你！減 ' + p[1] + '。', { sub: '先補 ' + (5 - p[1]) + '，再把 5 推回去。' })); }
          for (i = 0; i < 3; i++) { p = gen(2, '−', [25, 99], [11, 44], ['direct', 'five'], 'five', [67, 24]); out.push(free(2, p[0], '−', p[1], '兩位數也一樣，從十位開始。')); }
          return out;
        } }
      ]
    },
    {
      id: 's7', title: '10 的好朋友：進位', icon: '🔟', medal: '進位小高手', levels: [
        { id: '7-1', title: '誰是 10 的好朋友', make: function () {
          var out = [{ t: 'say', rods: 1, from: 0, text: '10 也有好朋友：1 和 9、2 和 8、3 和 7、4 和 6、5 和 5。合起來剛好是 10。' }];
          U.distinct(6, 1, 9).forEach(function (n) { out.push({ t: 'pick', rods: 1, from: n, text: n + ' 的好朋友是誰？', sub: '合起來要剛好是 10。', opts: near(10 - n, 1, 9), ans: 10 - n }); });
          return out;
        } },
        { id: '7-2', title: '滿了就進位', make: function () {
          var out = [
            { t: 'say', rods: 2, from: 9, eq: '9 + 1', res: 10, text: '個位是 9，要加 1。這一根已經裝滿了！' },
            { t: 'say', eq: '9 + 1', res: 10, text: '請 10 幫忙：先撥掉好朋友，再到左邊進 1。加 1 就是「撥掉 9，進 1」。' }
          ];
          [[9, 1], [8, 3], [7, 5], [4, 9]].forEach(function (p) { out = out.concat(walk(2, p[0], '+', p[1])); });
          for (var i = 0; i < 4; i++) { var p = gen(2, '+', [2, 9], [1, 9], ['direct', 'ten'], 'ten', [8, 4]); out.push(free(2, p[0], '+', p[1], '換你！加 ' + p[1] + '。', { sub: '撥掉 ' + (10 - p[1]) + '，左邊進 1。' })); }
          return out;
        } },
        { id: '7-3', title: '兩位數進位', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩位數的進位：一樣從十位開始，個位滿了就往左邊進 1。' }];
          var p = gen(2, '+', [15, 60], [12, 38], ['direct', 'ten'], 'ten', [28, 14]);
          out = out.concat(walk(2, p[0], '+', p[1]));
          for (var i = 0; i < 5; i++) { p = gen(2, '+', [12, 70], [3, 28], ['direct', 'ten', 'five'], 'ten', [37, 14]); out.push(free(2, p[0], '+', p[1], '換你！', { sub: '個位滿了：撥掉好朋友，進 1。' })); }
          return out;
        } },
        { id: '7-4', title: '早餐店：真的算帳', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '學會進位，早餐店什麼價錢都難不倒你了！' }];
          for (var i = 0; i < 5; i++) { var p = gen(3, '+', [25, 95], [25, 95], ['direct', 'ten', 'five'], 'ten', [45, 65], function (a, b) { return a % 5 === 0 && b % 5 === 0; }); out = out.concat(U.storyAdd(U.FOOD, p[0], p[1], 3, i >= 3)); }
          return out;
        } },
        { id: '7-5', title: '兩個好朋友一起幫忙', make: function () {
          var out = [{ t: 'say', rods: 2, from: 6, eq: '6 + 7', res: 13, text: '6 加 7：要撥掉 7 的好朋友 3，可是 6 的下面只有 1 顆。這時候 5 和 10 兩個好朋友一起幫忙：補 2、去 5、進 1！' }];
          [[6, 7], [5, 6], [7, 6], [46, 7]].forEach(function (p) { out = out.concat(walk(2, p[0], '+', p[1])); });
          for (var i = 0; i < 5; i++) { var p = gen(2, '+', [5, 80], [6, 19], ALL, 'ten5', [26, 8]); out.push(free(2, p[0], '+', p[1], '換你！卡住就按提示。')); }
          return out;
        } },
        { id: '7-6', title: '心算：進位', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '腦袋裡的算盤也會進位！看一眼，在腦袋裡撥掉好朋友、進 1。' }];
          for (var i = 0; i < 6; i++) { var p = gen(2, '+', [3, 9], [2, 9], ['direct', 'ten'], 'ten', [8, 5]); out.push(mental(2, p[0], '+', p[1], 2000)); }
          return out;
        } }
      ]
    },
    {
      id: 's8', title: '餐廳點餐：連加', icon: '🍽️', medal: '點餐算帳王', levels: [
        { id: '8-1', title: '三位數進位', make: function () {
          var out = [{ t: 'say', rods: 4, from: 0, text: '三位數也一樣：百位、十位、個位，哪一位滿了，就往左邊進 1。' }];
          var p = gen(4, '+', [150, 480], [150, 480], ['direct', 'ten', 'five'], 'ten', [280, 150], function (a, b) { return a % 10 === 0 && b % 10 === 0; });
          out = out.concat(walk(4, p[0], '+', p[1]));
          for (var i = 0; i < 4; i++) { p = gen(4, '+', [120, 880], [120, 880], ALL, 'ten', [365, 280], function (a, b) { return a % 5 === 0 && b % 5 === 0; }); out.push(free(4, p[0], '+', p[1], '換你！從百位開始。')); }
          return out;
        } },
        { id: '8-2', title: '一樣一樣加起來', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '點了好幾樣怎麼辦？不用怕，一樣一樣加上去就好。' }];
          for (var i = 0; i < 3; i++) out = out.concat(storySum(U.FOOD, [price(25, 75, 5), price(25, 75, 5), price(20, 60, 5)], 3));
          return out;
        } },
        { id: '8-3', title: '餐廳結帳', make: function () {
          var out = [{ t: 'say', rods: 4, from: 0, text: '全家到餐廳吃飯，點了三道菜。幫爸媽算算看要付多少！' }];
          for (var i = 0; i < 3; i++) out = out.concat(storySum(U.DISH, [price(120, 380, 10), price(120, 380, 10), price(80, 260, 10)], 4));
          return out;
        } },
        { id: '8-4', title: '大餐挑戰', make: function () {
          var out = [{ t: 'say', rods: 4, from: 0, text: '親戚聚餐點了四道菜！這是大人也要想一下的題目，你一定可以。' }];
          for (var i = 0; i < 3; i++) out = out.concat(storySum(U.DISH, [price(280, 880, 10), price(180, 680, 10), price(120, 480, 10), price(60, 220, 5)], 4));
          return out;
        } }
      ]
    },
    {
      id: 's9', title: '10 的好朋友：退位', icon: '↩️', medal: '退位小高手', levels: [
        { id: '9-1', title: '不夠減，跟左邊借', make: function () {
          var out = [
            { t: 'say', rods: 2, from: 12, eq: '12 − 5', res: 7, text: '12 減 5：個位只有 2，不夠減！' },
            { t: 'say', eq: '12 − 5', res: 7, text: '跟左邊借 1。借來的 1 到個位就是 10；10 減 5 還剩 5，把剩下的 5 加到個位。' }
          ];
          [[12, 5], [21, 8], [30, 4], [41, 7]].forEach(function (p) { out = out.concat(walk(2, p[0], '−', p[1])); });
          for (var i = 0; i < 4; i++) { var p = gen(2, '−', [11, 98], [2, 9], ['direct', 'ten'], 'ten', [32, 7]); out.push(free(2, p[0], '−', p[1], '換你！減 ' + p[1] + '。', { sub: '十位借 1，個位加上 ' + (10 - p[1]) + '。' })); }
          return out;
        } },
        { id: '9-2', title: '兩位數退位', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩位數的退位：從十位開始減，個位不夠就跟十位借。' }];
          var p = gen(2, '−', [40, 95], [13, 38], ['direct', 'ten'], 'ten', [62, 17]);
          out = out.concat(walk(2, p[0], '−', p[1]));
          for (var i = 0; i < 5; i++) { p = gen(2, '−', [30, 99], [6, 48], ALL, 'ten', [53, 28]); out.push(free(2, p[0], '−', p[1], '換你！卡住就按提示。')); }
          return out;
        } },
        { id: '9-3', title: '花掉多少、還剩多少', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '買東西算「還剩多少」，就是退位減法。' }];
          for (var i = 0; i < 2; i++) { var p = gen(2, '−', [50, 99], [15, 65], ALL, 'ten', [80, 35], function (a, b) { return a % 10 === 0 && b % 5 === 0; }); out = out.concat(U.storySub(p[0], p[1], 2, false)); }
          for (i = 0; i < 3; i++) { p = gen(3, '−', [200, 900], [45, 480], ALL, 'ten', [300, 135], function (a, b) { return a % 100 === 0 && b % 5 === 0; }); out = out.concat(U.storySub(p[0], p[1], 3, i >= 2)); }
          return out;
        } }
      ]
    },
    {
      id: 's10', title: '找錢高手', icon: '💰', medal: '找錢高手', levels: [
        { id: '10-1', title: '付 100 元找多少', make: function () {
          var out = [
            { t: 'say', rods: 2, from: 0, eq: '100 − 36', res: 64, text: '付 100 元會找多少？有一招超快：十位湊 9，個位湊 10！' },
            { t: 'say', eq: '100 − 36', res: 64, text: '例如買 36 元：3 湊 9 是 6，6 湊 10 是 4。所以找 64 元。不用借位！' }
          ];
          out = out.concat(changeSteps(100, 36, true), changeSteps(100, 72, true));
          U.distinct(4, 12, 98, function (v) { return v % 10 !== 0; }).forEach(function (x) { out = out.concat(changeSteps(100, x, false)); });
          return out;
        } },
        { id: '10-2', title: '付 1000 元找多少', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, eq: '1000 − 368', res: 632, text: '付 1000 元也是同一招：前面都湊 9，最後一位湊 10。' }];
          out = out.concat(changeSteps(1000, 368, true));
          U.distinct(4, 112, 988, function (v) { return v % 10 !== 0; }).forEach(function (x) { out = out.concat(changeSteps(1000, x, false)); });
          return out;
        } },
        { id: '10-3', title: '尾巴是 0 的價錢', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, eq: '1000 − 350', res: 650, text: '價錢的尾巴常常是 0。0 不用管，照抄就好；最後一個「不是 0」的數字湊 10，它前面的湊 9。' }];
          out = out.concat(changeSteps(1000, 350, true), changeSteps(100, 30, true));
          U.distinct(3, 12, 98, function (v) { return true; }).forEach(function (x) { out = out.concat(changeSteps(1000, x * 10, false)); });
          out = out.concat(changeSteps(1000, pick([200, 300, 400, 600, 700]), false));
          return out;
        } },
        { id: '10-4', title: '付 500 元找多少', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, eq: '500 − 135', res: 365, text: '付 500 元：百位改成湊 4，後面一樣（中間湊 9，最後湊 10）。' }];
          out = out.concat(changeSteps(500, 135, true));
          U.distinct(4, 105, 485, function (v) { return v % 5 === 0 && v % 100 !== 0; }).forEach(function (x) { out = out.concat(changeSteps(500, x, false)); });
          return out;
        } },
        { id: '10-5', title: '買東西找錢', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '實戰！幫爸媽看看店員找的錢對不對。' }];
          out.push(storyChange(100, price(25, 95, 5)), storyChange(100, R(12, 98)), storyChange(500, price(120, 480, 5)), storyChange(1000, price(150, 950, 10)), storyChange(1000, R(112, 988)));
          return out;
        } }
      ]
    },
    {
      id: 's11', title: '二位數乘法', icon: '✖️', medal: '乘法驗算王', levels: [
        { id: '11-1', title: '拆開乘，加起來', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '乘法的秘密：把大數字拆開，一塊一塊乘，再用你最厲害的加法加起來！學校的作業就可以用這招驗算。' }];
          out = out.concat(mulSteps(23, 4, true), mulSteps(36, 7, true));
          for (var i = 0; i < 2; i++) { var p = mulPair1(); out = out.concat(mulSteps(p[0], p[1], false)); }
          return out;
        } },
        { id: '11-2', title: '兩位數 × 兩位數', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '兩位數乘兩位數：兩邊都拆開，變成四小塊。一塊一塊乘完加起來就好！' }];
          out = out.concat(mulSteps(23, 14, true));
          for (var i = 0; i < 2; i++) { var p = mulPair2(); out = out.concat(mulSteps(p[0], p[1], false)); }
          return out;
        } },
        { id: '11-3', title: '生活裡的乘法', make: function () {
          var out = [], T = [
            function (a, b) { return '一盒鉛筆有 ' + a + ' 枝，老師買了 ' + b + ' 盒。一共幾枝？'; },
            function (a, b) { return '一排椅子有 ' + a + ' 張，禮堂有 ' + b + ' 排。一共幾張？'; }
          ];
          var p = mulPair1(); out = out.concat(mulSteps(p[0], p[1], false, T[0](p[0], p[1])));
          p = [R(2, 9) * 10 + 5, R(3, 6)]; out = out.concat(mulSteps(p[0], p[1], false, '一張門票 ' + p[0] + ' 元，全家 ' + p[1] + ' 個人去玩。一共多少錢？'));
          p = mulPair2(); out = out.concat(mulSteps(p[0], p[1], false, T[1](p[0], p[1])));
          return out;
        } }
      ]
    },
    {
      id: 's12', title: '二位數除法', icon: '➗', medal: '除法驗算王', levels: [
        { id: '12-1', title: '裝得下幾個', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '除法就是「分東西」。84 ÷ 4，就是問：84 裡面裝得下幾個 4？' }];
          out = out.concat(divSteps(84, 4, true), divSteps(72, 3, true));
          for (var i = 0; i < 2; i++) { var p = divPair(); out = out.concat(divSteps(p[0], p[1], false)); }
          return out;
        } },
        { id: '12-2', title: '除以兩位數', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '除以兩位數：一次拿走一份，數數看可以拿幾次。' }];
          out = out.concat(takeAway(84, 21, true));
          for (var i = 0; i < 2; i++) { var D = R(11, 32), q = R(2, 4); if (D * q > 99) q = 2; out = out.concat(takeAway(D * q, D, false)); }
          out.push({ t: 'say', text: '小秘訣：數字大的時候，用乘法猜更快。例如 96 ÷ 12，就想「12 乘幾會是 96」。' });
          return out;
        } },
        { id: '12-3', title: '生活裡的除法', make: function () {
          var out = [], T = [
            function (n, d) { return n + ' 顆糖果平分給 ' + d + ' 個人。每個人幾顆？'; },
            function (n, d) { return n + ' 元的披薩，' + d + ' 個人平分。每個人要出多少錢？'; },
            function (n, d) { return n + ' 本書，每個書架放 ' + d + ' 本。需要幾個書架？'; }
          ];
          T.forEach(function (f) { var p = divPair(); out = out.concat(divSteps(p[0], p[1], false, f(p[0], p[1]))); });
          return out;
        } }
      ]
    },
    {
      id: 's13', title: '畢業大挑戰', icon: '🎓', medal: '珠心算小達人', levels: [
        { id: '13-1', title: '出門一天', make: function () {
          var out = [{ t: 'say', rods: 4, from: 0, text: '最後一關！今天跟爸媽出門一整天，每一站都靠你算。' }];
          out = out.concat(storySum(U.FOOD, [price(35, 75, 5), price(25, 65, 5), price(20, 50, 5)], 3));
          out.push(storyChange(500, price(130, 480, 5)));
          out = out.concat(storySum(U.DISH, [price(180, 480, 10), price(150, 380, 10), price(120, 320, 10)], 4));
          out.push(storyChange(1000, price(520, 950, 10)));
          var p = mulPair1(); out = out.concat(mulSteps(p[0], p[1], false, '回家寫功課：' + p[0] + ' × ' + p[1] + '，用算盤驗算看看。'));
          p = divPair(); out = out.concat(divSteps(p[0], p[1], false, '最後一題：' + p[0] + ' ÷ ' + p[1] + '。'));
          return out;
        } }
      ]
    }
  );

  function lv(stId) { for (var i = 0; i < L.length; i++) if (L[i].id === stId) return L[i].levels; return null; }
  lv('s6').push({ id: '6-5', title: '心算：請 5 幫忙', make: function () {
    var out = [{ t: 'say', rods: 1, from: 0, text: '腦袋裡的算盤也可以請 5 幫忙。看一眼，珠子隱形之後，在腦袋裡撥。' }];
    for (var i = 0; i < 3; i++) { var p = gen(1, '+', [1, 4], [1, 4], ['direct', 'five'], 'five', [3, 4]); out.push(mental(1, p[0], '+', p[1])); }
    for (i = 0; i < 3; i++) { p = gen(2, '+', [11, 60], [11, 34], ['direct', 'five'], 'five', [24, 13]); out.push(mental(2, p[0], '+', p[1], 2600)); }
    return out;
  } });
  lv('s8').push({ id: '8-5', title: '心算：早餐店不用算盤', make: function () {
    var out = [{ t: 'say', rods: 3, from: 0, text: '到早餐店不會帶算盤。這一關算盤是隱形的：看著價錢，在腦袋裡一樣一樣加。', sub: '卡住可以按「偷看一下算盤」。' }];
    for (var i = 0; i < 3; i++) out.push(thinkSum(U.FOOD, [price(25, 65, 5), price(20, 45, 5)], 3));
    for (i = 0; i < 2; i++) out.push(thinkSum(U.FOOD, [price(30, 60, 10), price(20, 50, 10), price(15, 35, 5)], 3));
    return out;
  } });
  lv('s9').push({ id: '9-4', title: '心算：退位', make: function () {
    var out = [{ t: 'say', rods: 2, from: 0, text: '腦袋裡的算盤也會借位：十位撥掉 1，個位加上好朋友。' }];
    for (var i = 0; i < 6; i++) { var p = gen(2, '−', [11, 60], [2, 9], ['direct', 'ten'], 'ten', [32, 7]); out.push(mental(2, p[0], '−', p[1], 2200)); }
    return out;
  } });
  lv('s10').push({ id: '10-6', title: '心算：找錢不用算盤', make: function () {
    var out = [{ t: 'say', rods: 2, from: 0, text: '找錢這一招最適合心算，因為不用借位。看著價錢，直接在腦袋裡湊 9、湊 10。' }];
    out.push(thinkChange(100, R(12, 98)), thinkChange(100, price(25, 95, 5)), thinkChange(1000, price(150, 950, 10)), thinkChange(1000, R(112, 988)), thinkChange(500, price(120, 480, 5)));
    return out;
  } });

  /* 心算道場：把算盤搬進腦袋。放在畢業大挑戰前面 */
  L.splice(L.length - 1, 0, {
    id: 's14', title: '心算道場', icon: '🧠', medal: '心算高手', levels: [
      { id: 'm-1', title: '把算盤搬進腦袋', make: function () {
        var out = [
          { t: 'say', rods: 2, from: 23, text: '考試和餐廳都不能帶算盤。高手的秘密是：把算盤「搬進腦袋」。分三步練。' },
          { t: 'say', text: '第一步「看」：盯著算盤，把珠子的樣子拍照存進腦袋。現在是 23，看 3 秒。' },
          { t: 'flash', rods: 2, val: 23, ms: 3000, text: '第二步「想」：閉上眼睛還看得到嗎？剛剛是多少？' },
          { t: 'say', from: 23, text: '第三步「空中撥」：手指伸出來，對著空氣照樣撥。腦袋裡的珠子會跟著動！', sub: '下一題請真的把手指伸出來撥撥看。' }
        ];
        [[23, '+', 5], [41, '+', 3], [36, '+', 12], [58, '−', 5], [64, '−', 12], [25, '+', 50]].forEach(function (p) { out.push(mental(2, p[0], p[1], p[2], 2600)); });
        return out;
      } },
      { id: 'm-2', title: '只看數字，不看珠子', make: function () {
        var out = [{ t: 'say', rods: 2, from: 0, text: '再升級：這次連珠子都不給看，只給數字。自己在腦袋裡把珠子撥出來，手指可以在空中幫忙。', sub: '真的想不出來，可以按「偷看一下算盤」。' }];
        for (var i = 0; i < 2; i++) { var p = U.pairAdd(2, 11, 60, 11); out.push(think(2, p[0], '+', p[1])); }
        for (i = 0; i < 2; i++) { p = gen(2, '+', [12, 60], [3, 9], ['direct', 'ten'], 'ten', [28, 5]); out.push(think(2, p[0], '+', p[1])); }
        for (i = 0; i < 2; i++) { p = gen(2, '−', [30, 99], [11, 45], ['direct', 'five'], null, [68, 25]); out.push(think(2, p[0], '−', p[1])); }
        return out;
      } },
      { id: 'm-3', title: '閃算：數字一個一個來', make: function () {
        var out = [{ t: 'say', rods: 2, from: 0, text: '閃算：數字會一個一個閃過去。每看到一個，就在腦袋裡的算盤加上去，不要等到最後才算。' }];
        function seq(n, lo, hi, step) { var a = []; for (var i = 0; i < n; i++) a.push(Math.max(step, Math.round(R(lo, hi) / step) * step)); return a; }
        out.push(anzan(seq(3, 1, 4, 1), 1800), anzan(seq(3, 2, 9, 1), 1800), anzan(seq(4, 2, 9, 1), 1600));
        out.push(anzan(seq(3, 10, 40, 10), 1800), anzan(seq(3, 15, 45, 5), 2000), anzan(seq(4, 10, 60, 5), 2000));
        return out;
      } },
      { id: 'm-4', title: '餐廳算帳不用算盤', make: function () {
        var out = [{ t: 'say', rods: 4, from: 0, text: '實戰！在餐廳，爸媽問你「一共多少」。沒有算盤，只有你的腦袋。' }];
        out.push(thinkSum(U.DISH, [price(120, 280, 10), price(100, 220, 10)], 4), thinkSum(U.DISH, [price(150, 350, 50), price(100, 300, 50), price(50, 150, 50)], 4));
        out.push(thinkSum(U.DISH, [price(180, 320, 10), price(120, 260, 10), price(60, 120, 10)], 4));
        out.push(thinkChange(1000, price(450, 950, 10)), thinkChange(500, price(160, 480, 10)));
        return out;
      } },
      { id: 'm-5', title: '考卷心算', make: function () {
        var out = [{ t: 'say', rods: 3, from: 0, text: '寫考卷也用得上：題目看一眼，腦袋裡的算盤撥一撥，答案就出來了。乘法一樣拆開乘、加起來。' }];
        var p = gen(3, '+', [120, 480], [110, 380], ['direct', 'five', 'ten'], null, [235, 142]); out.push(think(3, p[0], '+', p[1], '考卷第 1 題：' + p[0] + ' + ' + p[1] + '。在腦袋裡從百位開始加。'));
        p = gen(3, '−', [300, 900], [110, 280], ['direct', 'five', 'ten'], null, [586, 243]); out.push(think(3, p[0], '−', p[1], '考卷第 2 題：' + p[0] + ' − ' + p[1] + '。'));
        for (var i = 0; i < 3; i++) {
          var A = R(12, 49), B = R(2, 6); if (A % 10 === 0) A += 3;
          out.push({ t: 'flash', blind: true, noPeek: true, rods: 3, val: 0, ans: A * B, ms: 0, eq: A + ' × ' + B, res: A * B,
            text: '考卷第 ' + (i + 3) + ' 題：' + A + ' × ' + B + '。', sub: '拆開：' + Math.floor(A / 10) * 10 + ' × ' + B + ' 和 ' + A % 10 + ' × ' + B + '，在腦袋裡加起來。' });
        }
        return out;
      } }
    ]
  });
  /* 畢業大挑戰最後兩題不給算盤 */
  (function () {
    var g = lv('s13')[0], old = g.make;
    g.make = function () {
      var out = old();
      out.push({ t: 'say', text: '最後兩題：收起算盤，用腦袋裡的那一個！' });
      out.push(thinkSum(U.DISH, [price(150, 320, 10), price(110, 240, 10)], 4), thinkChange(1000, price(350, 950, 10)));
      return out;
    };
  })();
})();
