/* 關卡內容。題目全部由程式依規則隨機產生，保證只用到已經教過的撥法。 */
(function () {
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[R(0, a.length - 1)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function distinct(n, lo, hi, ok) {
    var out = [], guard = 0;
    while (out.length < n && guard++ < 2000) { var v = R(lo, hi); if (out.indexOf(v) < 0 && (!ok || ok(v))) out.push(v); }
    return out;
  }
  /* 同一關出過的題目不要再出（試 2000 次還是沒有新的才放行） */
  var used = {};
  function fresh(key, g) { if (used[key] && g < 2000) return false; used[key] = 1; return true; }
  function resetUsed() { used = {}; }
  /* 一個位數能不能「直接撥」（不用找好朋友、不用進位退位） */
  function dAdd(a, b) { if (a + b > 9) return false; if (b === 0) return true; if (b < 5) return (a % 5) + b <= 4; return a < 5 && a + (b - 5) <= 4; }
  function dSub(a, b) { if (b > a) return false; if (b === 0) return true; if (b < 5) return (a % 5) >= b; return a >= 5 && a >= b; }
  function digs(v, n) { var s = String(v); while (s.length < n) s = '0' + s; return s.split('').map(Number); }
  function allDigits(a, b, n, f) { var x = digs(a, n), y = digs(b, n); for (var i = 0; i < n; i++) if (!f(x[i], y[i])) return false; return true; }
  function pairAdd(n, lo, hi, minB) {
    for (var g = 0; g < 5000; g++) {
      var a = R(lo, hi), b = R(minB || lo, hi);
      if (a + b < Math.pow(10, n) && allDigits(a, b, n, dAdd) && b % 10 !== 0 && a % 10 !== 0 && fresh(a + ' + ' + b, g)) return [a, b];
    }
    return n === 1 ? [2, 5] : n === 2 ? [21, 53] : n === 3 ? [215, 531] : [1205, 2531];
  }
  function pairSub(n, lo, hi, minB) {
    for (var g = 0; g < 5000; g++) {
      var a = R(lo, hi), b = R(minB || lo, a);
      if (a - b > 0 && allDigits(a, b, n, dSub) && b % 10 !== 0 && fresh(a + ' − ' + b, g)) return [a, b];
    }
    return n === 1 ? [7, 5] : n === 2 ? [74, 53] : [786, 235];
  }
  function split5(n) { return n > 5 ? '（' + n + ' 是 5 和 ' + (n - 5) + '）' : ''; }

  /* 兩步帶著做：先十位、再個位 */
  function guidedAdd2(a, b) {
    var tb = Math.floor(b / 10), ob = b % 10, eq = a + ' + ' + b, out = [];
    out.push({ t: 'go', rods: 2, from: a, to: a + tb * 10, guide: true, eq: eq, text: '先看十位：加 ' + tb + split5(tb) + '。' });
    out.push({ t: 'go', to: a + b, guide: true, eq: eq, ans: true, text: '再看個位：加 ' + ob + split5(ob) + '。' });
    return out;
  }
  function guidedSub2(a, b) {
    var tb = Math.floor(b / 10), ob = b % 10, eq = a + ' − ' + b, out = [];
    out.push({ t: 'go', rods: 2, from: a, to: a - tb * 10, guide: true, eq: eq, text: '先看十位：減 ' + tb + split5(tb) + '，撥回去。' });
    out.push({ t: 'go', to: a - b, guide: true, eq: eq, ans: true, text: '再看個位：減 ' + ob + split5(ob) + '。' });
    return out;
  }

  var FOOD = [['🥞', '蛋餅'], ['🥤', '奶茶'], ['🍙', '飯糰'], ['🥪', '三明治'], ['🍔', '漢堡'], ['🥛', '豆漿'], ['🍞', '吐司'], ['🥟', '煎餃'], ['🍳', '荷包蛋'], ['🧋', '紅茶']];
  var SHOP = [['✏️', '鉛筆'], ['📒', '筆記本'], ['🍬', '糖果'], ['🧃', '果汁'], ['🍪', '餅乾'], ['🖍️', '蠟筆'], ['🍙', '飯糰'], ['🧻', '面紙']];
  var DISH = [['🍜', '牛肉麵'], ['🍛', '咖哩飯'], ['🍕', '披薩'], ['🍝', '義大利麵'], ['🥘', '火鍋'], ['🍣', '壽司'], ['🍗', '炸雞'], ['🥗', '沙拉'], ['🍲', '海鮮粥'], ['🥩', '牛排']];
  var WHO = ['爸爸', '媽媽', '阿公', '阿嬤'];
  function two(list) { var a = pick(list), b = pick(list), g = 0; while (b === a && g++ < 20) b = pick(list); return [a, b]; }

  function storyAdd(list, a, b, rods, selfSet) {
    var it = two(list), who = pick(WHO), eq = a + ' + ' + b;
    var text = it[0][0] + ' ' + it[0][1] + ' ' + a + ' 元，' + it[1][0] + ' ' + it[1][1] + ' ' + b + ' 元。' + who + '問：一共多少錢？';
    if (!selfSet) return [{ t: 'go', rods: rods, from: a, to: a + b, eq: eq, ans: true, story: true, text: text, sub: '算盤上已經有 ' + a + ' 了，再加 ' + b + '。' }];
    return [
      { t: 'go', rods: rods, from: 0, to: a, eq: eq, text: text, sub: '先撥出' + it[0][1] + '的 ' + a + ' 元。' },
      { t: 'go', to: a + b, eq: eq, ans: true, story: true, text: text, sub: '再加上' + it[1][1] + '的 ' + b + ' 元。' }
    ];
  }
  function storySub(a, b, rods, selfSet) {
    var it = pick(SHOP), who = pick(WHO), eq = a + ' − ' + b;
    var text = who + '給你 ' + a + ' 元，買 ' + it[0] + ' ' + it[1] + ' 花了 ' + b + ' 元。還剩多少？';
    if (!selfSet) return [{ t: 'go', rods: rods, from: a, to: a - b, eq: eq, ans: true, story: true, text: text, sub: '算盤上有 ' + a + '，把 ' + b + ' 撥回去。' }];
    return [
      { t: 'go', rods: rods, from: 0, to: a, eq: eq, text: text, sub: '先撥出身上的 ' + a + ' 元。' },
      { t: 'go', to: a - b, eq: eq, ans: true, story: true, text: text, sub: '再把花掉的 ' + b + ' 元撥回去。' }
    ];
  }

  var L = [
    {
      id: 's1', title: '認識算盤', icon: '🧮', medal: '算盤新朋友', levels: [
        { id: '1-1', title: '一顆是 1', make: function () {
          return [
            { t: 'say', rods: 1, from: 0, text: '嗨！我是珠珠。這是算盤的一根棒子，上面串著珠子。' },
            { t: 'say', beam: true, text: '秘密只有一個：珠子要「靠到中間的橫桿」，才算數！' },
            { t: 'go', to: 1, guide: true, live: true, text: '下面的珠子，一顆是 1。點發亮的那顆，把它推上去！' },
            { t: 'go', to: 2, guide: true, live: true, text: '再推一顆上去，變成 2！' },
            { t: 'go', to: 3, guide: true, live: true, text: '再一顆，3！' },
            { t: 'go', to: 4, guide: true, live: true, text: '最後一顆，4！下面最多就是 4。' },
            { t: 'go', to: 2, guide: true, live: true, text: '想變少？點這顆，把它推回去。4 變成 2。' },
            { t: 'go', to: 0, guide: true, live: true, text: '全部推回去，就是 0。' },
            { t: 'go', to: 3, live: true, big: 3, text: '換你了！撥出 3。', sub: '小秘訣：直接點第 3 顆，一次就能推 3 顆。' },
            { t: 'go', to: 1, live: true, big: 1, text: '撥出 1。' },
            { t: 'go', to: 4, live: true, big: 4, text: '撥出 4。' }
          ];
        } },
        { id: '1-2', title: '上面那顆是 5', make: function () {
          return [
            { t: 'say', rods: 1, from: 0, text: '上面只有一顆珠子，可是它很厲害：一顆就是 5！' },
            { t: 'go', to: 5, guide: true, live: true, text: '點它，讓它下來靠著橫桿。' },
            { t: 'go', to: 6, guide: true, live: true, text: '5 再加下面 1 顆，就是 6。' },
            { t: 'go', to: 7, guide: true, live: true, text: '再 1 顆，7。' },
            { t: 'go', to: 8, guide: true, live: true, text: '8！' },
            { t: 'go', to: 9, guide: true, live: true, text: '9！一根棒子最多就是 9。' },
            { t: 'say', from: 0, text: '記住囉：上面一顆是 5，下面一顆是 1。', sub: '用真的算盤時：拇指把下面的珠子往上推；食指負責把珠子往下撥，還有撥上面那一顆。' },
            { t: 'go', to: 5, live: true, big: 5, text: '自己來：撥出 5。' },
            { t: 'go', to: 7, live: true, big: 7, text: '撥出 7。', sub: '7 是 5 和 2。' },
            { t: 'go', to: 9, live: true, big: 9, text: '撥出 9。' },
            { t: 'go', to: 6, live: true, big: 6, text: '撥出 6。' }
          ];
        } },
        { id: '1-3', title: '看珠子說數字', make: function () {
          var out = [{ t: 'say', rods: 1, from: 0, text: '我來撥，你來說！看看算盤上是多少。' }];
          distinct(6, 1, 9).forEach(function (v) { out.push({ t: 'read', rods: 1, val: v, text: '這是多少？' }); });
          return out;
        } },
        { id: '1-4', title: '我會撥數字', make: function () {
          var out = [];
          distinct(6, 1, 9).forEach(function (v, i) { out.push({ t: 'go', rods: 1, from: i ? undefined : 0, to: v, big: v, text: i ? '現在把它變成 ' + v + '。' : '撥出 ' + v + '。' }); });
          return out;
        } },
        { id: '1-5', title: '珠子隱形術', make: function () {
          var out = [{ t: 'say', rods: 1, from: 0, text: '珠子隱形術！看一眼，把算盤記在腦袋裡。準備好了嗎？' }];
          distinct(5, 1, 9).forEach(function (v, i) { out.push({ t: 'flash', rods: 1, val: v, ms: 1700 - i * 150, text: '剛剛是多少？' }); });
          return out;
        } }
      ]
    },
    {
      id: 's2', title: '兩位數', icon: '🔟', medal: '兩位數小專家', levels: [
        { id: '2-1', title: '左邊是十位', make: function () {
          return [
            { t: 'say', rods: 2, from: 0, text: '多了一根棒子！右邊是「個位」，左邊是「十位」。' },
            { t: 'go', to: 10, guide: true, live: true, text: '十位的珠子，一顆是 10。推一顆上去！' },
            { t: 'go', to: 20, guide: true, live: true, text: '再一顆，20。' },
            { t: 'go', to: 70, guide: true, live: true, text: '十位上面那顆是 50。讓它下來：50 加 20 是 70！' },
            { t: 'go', to: 0, guide: true, live: true, text: '全部推回去，歸零。' },
            { t: 'go', to: 30, live: true, big: 30, text: '換你：撥出 30。' },
            { t: 'go', to: 60, live: true, big: 60, text: '撥出 60。' },
            { t: 'go', to: 90, live: true, big: 90, text: '撥出 90。' }
          ];
        } },
        { id: '2-2', title: '撥出兩位數', make: function () {
          var out = [
            { t: 'say', rods: 2, from: 0, text: '兩位數怎麼撥？從左邊開始：先撥十位，再撥個位。' },
            { t: 'go', to: 20, guide: true, live: true, big: 23, text: '撥 23：先在十位撥 2。' },
            { t: 'go', to: 23, guide: true, live: true, big: 23, text: '再在個位撥 3。23 完成！' },
            { t: 'go', from: 0, to: 50, guide: true, live: true, big: 57, text: '撥 57：十位撥 5。' },
            { t: 'go', to: 57, guide: true, live: true, big: 57, text: '個位撥 7（5 和 2）。' }
          ];
          distinct(4, 11, 99, function (v) { return v % 10 !== 0; }).forEach(function (v) { out.push({ t: 'go', rods: 2, from: 0, to: v, big: v, text: '撥出 ' + v + '。' }); });
          return out;
        } },
        { id: '2-3', title: '看珠子說數字', make: function () {
          var out = [];
          distinct(6, 11, 99, function (v) { return v % 10 !== 0 && v % 11 !== 0; }).forEach(function (v) { out.push({ t: 'read', rods: 2, val: v, text: '這是多少？' }); });
          return out;
        } },
        { id: '2-4', title: '隱形術：兩位數', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩根棒子的隱形術！先看十位，再看個位。' }];
          distinct(5, 11, 99, function (v) { return v % 10 !== 0; }).forEach(function (v, i) { out.push({ t: 'flash', rods: 2, val: v, ms: 2300 - i * 150, text: '剛剛是多少？' }); });
          return out;
        } }
      ]
    },
    {
      id: 's3', title: '早餐店：加法', icon: '🥞', medal: '二位數加法 初體驗', levels: [
        { id: '3-1', title: '加，就是再撥上去', make: function () {
          var out = [
            { t: 'say', rods: 1, from: 0, text: '加法超簡單：要加多少，就再撥多少上去！' },
            { t: 'go', from: 2, to: 3, guide: true, eq: '2 + 1', ans: true, text: '現在是 2。加 1，就再推 1 顆。' },
            { t: 'go', from: 1, to: 4, guide: true, eq: '1 + 3', ans: true, text: '加 3：點第 4 顆，一次推 3 顆上去。' },
            { t: 'go', from: 2, to: 7, guide: true, eq: '2 + 5', ans: true, text: '加 5：請上面那顆下來。' },
            { t: 'go', from: 1, to: 8, guide: true, eq: '1 + 7', ans: true, text: '加 7：7 是 5 和 2。上面下來，下面再推 2 顆。' }
          ];
          for (var i = 0; i < 4; i++) { var p = pairAdd(1, 1, 8, 1); out.push({ t: 'go', rods: 1, from: p[0], to: p[0] + p[1], eq: p[0] + ' + ' + p[1], ans: true, text: '換你！加 ' + p[1] + '。' }); }
          return out;
        } },
        { id: '3-2', title: '兩位數也一樣', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩位數的加法也一樣：十位加十位，個位加個位。從左邊開始！' }];
          out = out.concat(guidedAdd2(21, 53), guidedAdd2(12, 36));
          for (var i = 0; i < 4; i++) { var p = pairAdd(2, 11, 88, 11); out.push({ t: 'go', rods: 2, from: p[0], to: p[0] + p[1], eq: p[0] + ' + ' + p[1], ans: true, text: '換你！從十位開始。' }); }
          return out;
        } },
        { id: '3-3', title: '早餐店算帳', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '到早餐店了！幫忙算一下要付多少錢。' }];
          for (var i = 0; i < 5; i++) { var p = pairAdd(2, 15, 70, 11); out = out.concat(storyAdd(FOOD, p[0], p[1], 2, i >= 3)); }
          return out;
        } },
        { id: '3-4', title: '加法小高手', make: function () {
          var out = [];
          for (var i = 0; i < 5; i++) {
            var p = pairAdd(2, 11, 88, 11), eq = p[0] + ' + ' + p[1];
            if (i < 3) out.push({ t: 'go', rods: 2, from: p[0], to: p[0] + p[1], eq: eq, ans: true, text: '加 ' + p[1] + '。' });
            else { out.push({ t: 'go', rods: 2, from: 0, to: p[0], eq: eq, text: '這次全部自己來：先撥出 ' + p[0] + '。' }); out.push({ t: 'go', to: p[0] + p[1], eq: eq, ans: true, text: '再加 ' + p[1] + '。' }); }
          }
          return out;
        } }
      ]
    },
    {
      id: 's4', title: '買東西：減法', icon: '🛒', medal: '二位數減法 初體驗', levels: [
        { id: '4-1', title: '減，就是撥回去', make: function () {
          var out = [
            { t: 'say', rods: 1, from: 0, text: '減法就是反過來：要減多少，就把多少撥回去！' },
            { t: 'go', from: 4, to: 3, guide: true, eq: '4 − 1', ans: true, text: '現在是 4。減 1，把 1 顆推回去。' },
            { t: 'go', from: 3, to: 1, guide: true, eq: '3 − 2', ans: true, text: '減 2：推回 2 顆。' },
            { t: 'go', from: 7, to: 2, guide: true, eq: '7 − 5', ans: true, text: '減 5：把上面那顆推回去。' },
            { t: 'go', from: 9, to: 3, guide: true, eq: '9 − 6', ans: true, text: '減 6：6 是 5 和 1。上面回去，下面也回去 1 顆。' }
          ];
          for (var i = 0; i < 4; i++) { var p = pairSub(1, 2, 9, 1); out.push({ t: 'go', rods: 1, from: p[0], to: p[0] - p[1], eq: p[0] + ' − ' + p[1], ans: true, text: '換你！減 ' + p[1] + '。' }); }
          return out;
        } },
        { id: '4-2', title: '兩位數的減法', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '兩位數的減法：十位減十位，個位減個位。一樣從左邊開始！' }];
          out = out.concat(guidedSub2(74, 53), guidedSub2(68, 15));
          for (var i = 0; i < 4; i++) { var p = pairSub(2, 22, 99, 11); out.push({ t: 'go', rods: 2, from: p[0], to: p[0] - p[1], eq: p[0] + ' − ' + p[1], ans: true, text: '換你！從十位開始。' }); }
          return out;
        } },
        { id: '4-3', title: '還剩多少錢', make: function () {
          var out = [{ t: 'say', rods: 2, from: 0, text: '到便利商店了！買完東西，算算看還剩多少錢。' }];
          for (var i = 0; i < 5; i++) { var p = pairSub(2, 35, 99, 11); out = out.concat(storySub(p[0], p[1], 2, i >= 3)); }
          return out;
        } },
        { id: '4-4', title: '加加減減', make: function () {
          var out = [];
          for (var i = 0; i < 6; i++) {
            if (i % 2) { var q = pairSub(2, 22, 99, 11); out.push({ t: 'go', rods: 2, from: q[0], to: q[0] - q[1], eq: q[0] + ' − ' + q[1], ans: true, text: '減 ' + q[1] + '。' }); }
            else { var p = pairAdd(2, 11, 88, 11); out.push({ t: 'go', rods: 2, from: p[0], to: p[0] + p[1], eq: p[0] + ' + ' + p[1], ans: true, text: '加 ' + p[1] + '。' }); }
          }
          return out;
        } }
      ]
    },
    {
      id: 's5', title: '餐廳：百位和千位', icon: '🍜', medal: '大數字不怕', levels: [
        { id: '5-1', title: '百位、千位也一樣', make: function () {
          var out = [
            { t: 'say', rods: 3, from: 0, text: '餐廳的價錢常常是三位數。再多一根棒子就好：最左邊是「百位」！' },
            { t: 'go', to: 100, guide: true, live: true, text: '百位的珠子，一顆是 100。' },
            { t: 'go', to: 600, guide: true, live: true, text: '上面那顆是 500。500 加 100 是 600！' },
            { t: 'go', from: 0, to: 200, guide: true, live: true, big: 235, text: '撥 235：百位撥 2。' },
            { t: 'go', to: 230, guide: true, live: true, big: 235, text: '十位撥 3。' },
            { t: 'go', to: 235, guide: true, live: true, big: 235, text: '個位撥 5。235 完成！' }
          ];
          distinct(2, 111, 999, function (v) { return v % 10 !== 0; }).forEach(function (v) { out.push({ t: 'go', rods: 3, from: 0, to: v, big: v, text: '撥出 ' + v + '。' }); });
          out.push({ t: 'say', rods: 4, from: 0, text: '四位數？再一根就是「千位」。規則完全一樣！' });
          out.push({ t: 'go', rods: 4, from: 0, to: 1000, guide: true, live: true, text: '千位的一顆是 1000。' });
          distinct(2, 1111, 9999, function (v) { return v % 10 !== 0; }).forEach(function (v) { out.push({ t: 'go', rods: 4, from: 0, to: v, big: v, text: '撥出 ' + v + '。' }); });
          return out;
        } },
        { id: '5-2', title: '看珠子說數字', make: function () {
          var out = [];
          distinct(4, 111, 999, function (v) { return v % 10 !== 0; }).forEach(function (v) { out.push({ t: 'read', rods: 3, val: v, text: '這是多少？' }); });
          distinct(2, 1111, 9999, function (v) { return v % 10 !== 0; }).forEach(function (v) { out.push({ t: 'read', rods: 4, val: v, text: '這是多少？' }); });
          return out;
        } },
        { id: '5-3', title: '三位數的加法', make: function () {
          var out = [
            { t: 'say', rods: 3, from: 0, text: '三位數的加法：百位、十位、個位，一位一位加，從左邊開始。' },
            { t: 'go', from: 215, to: 715, guide: true, eq: '215 + 531', text: '先看百位：加 5。' },
            { t: 'go', to: 745, guide: true, eq: '215 + 531', text: '再看十位：加 3。' },
            { t: 'go', to: 746, guide: true, eq: '215 + 531', ans: true, text: '最後個位：加 1。' }
          ];
          for (var i = 0; i < 4; i++) { var p = pairAdd(3, 111, 888, 111); out.push({ t: 'go', rods: 3, from: p[0], to: p[0] + p[1], eq: p[0] + ' + ' + p[1], ans: true, text: '換你！從百位開始。' }); }
          return out;
        } },
        { id: '5-4', title: '餐廳算帳', make: function () {
          var out = [{ t: 'say', rods: 3, from: 0, text: '全家到餐廳吃飯！幫忙算一下一共多少錢。' }];
          for (var i = 0; i < 3; i++) { var p = pairAdd(3, 120, 700, 110); out = out.concat(storyAdd(DISH, p[0], p[1], 3, i >= 2)); }
          for (i = 0; i < 2; i++) { p = pairAdd(4, 1100, 6000, 1100); out = out.concat(storyAdd([['🎂', '生日蛋糕'], ['🍱', '合菜'], ['🦞', '海鮮大餐'], ['🍲', '年菜']], p[0], p[1], 4, false)); }
          return out;
        } }
      ]
    }
  ];

  window.LESSONS = L;
  window.SOON = [];
  window.LUTIL = { fresh: fresh, resetUsed: resetUsed, dAdd: dAdd, dSub: dSub, pairAdd: pairAdd, pairSub: pairSub, shuffle: shuffle, R: R, pick: pick, distinct: distinct,
    FOOD: FOOD, SHOP: SHOP, DISH: DISH, WHO: WHO, two: two, storyAdd: storyAdd, storySub: storySub };
})();
