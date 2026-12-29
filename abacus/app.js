/* 珠珠學珠心算：關卡引擎 */
(function () {
  'use strict';
  var KEY = 'abacus1';
  var $ = function (id) { return document.getElementById(id); };
  var L = window.LESSONS, U = window.LUTIL;

  /* ---------- 存檔 ---------- */
  var S = { stars: {}, medals: [], mute: false };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && o.stars) S = o; } } catch (e) {}
  if (!S.medals) S.medals = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* 買斷解鎖：預設關閉。開啟前要使用者同意價格和畫面。網址加 ?pay=preview 只是預覽畫面，不能購買。 */
  var PAY = { on: /[?&]pay=preview/.test(location.search), preview: true, price: 'NT$170', free: 5 };
  var PB = window.PayBridge || null;   // 共用結帳元件（shared/pay）；建置時沒放或沒開就是 null／on=false
  function payState() { try { return PB ? JSON.parse(PB.state()) : null; } catch (e) { return null; } }
  (function () {
    var st = payState();
    if (!st || !st.on) return;
    PAY.on = true; PAY.preview = false;
    if (st.price) PAY.price = st.price;
    if (!!S.full !== !!st.owned) { S.full = !!st.owned; save(); }
  })();
  function payLocked(i) { return PAY.on && !S.full && L.indexOf(FLAT[i].st) >= PAY.free; }
  var FLAT = [];
  /* 每次出題：同一關不要有重複的題目。最多重抽 20 次，挑重複最少的一組 */
  function dupCount(m) {
    var seen = {}, d = 0, last = '';
    m.forEach(function (s) {
      var k = s.t === 'say' ? '' : s.eq || (s.t === 'read' || s.t === 'flash' ? 'v' + s.val : '');
      if (!k) { last = ''; return; }
      if (k === last && s.from === undefined) return;
      if (seen[k] && k !== last) d++;
      seen[k] = 1; last = k;
    });
    return d;
  }
  L.forEach(function (st) { st.levels.forEach(function (lv) {
    var mk = lv.make;
    lv.make = function () {
      var best = null, bd = 1e9;
      for (var i = 0; i < 20 && bd > 0; i++) { U.resetUsed(); var m = mk(), d = dupCount(m); if (d < bd) { bd = d; best = m; } }
      return best;
    };
    lv.st = st; FLAT.push(lv);
  }); });
  function idxOf(id) { for (var i = 0; i < FLAT.length; i++) if (FLAT[i].id === id) return i; return -1; }
  function unlocked(i) { return i === 0 || !!S.stars[FLAT[i - 1].id]; }
  function nextIdx() { for (var i = 0; i < FLAT.length; i++) if (!S.stars[FLAT[i].id]) return i; return -1; }

  /* ---------- 珠珠（吉祥物） ---------- */
  function mascot(mood) {
    var eye = mood === 'happy'
      ? '<path d="M35 50 q6 -8 12 0" stroke="#4A2E12" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M63 50 q6 -8 12 0" stroke="#4A2E12" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="41" cy="48" r="5" fill="#4A2E12"/><circle cx="69" cy="48" r="5" fill="#4A2E12"/><circle cx="43" cy="46" r="1.6" fill="#fff"/><circle cx="71" cy="46" r="1.6" fill="#fff"/>';
    var mouth = mood === 'happy'
      ? '<path d="M44 60 q11 14 22 0 z" fill="#B3301F"/>'
      : '<path d="M46 61 q9 8 18 0" stroke="#4A2E12" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 110 100" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M8 52 L38 18 L72 18 L102 52 L72 86 L38 86 Z" fill="#F58A1F" stroke="#F58A1F" stroke-width="14" stroke-linejoin="round"/>' +
      '<ellipse cx="44" cy="24" rx="20" ry="5" fill="#fff" opacity=".4"/>' +
      '<circle cx="30" cy="60" r="6" fill="#FFB38A" opacity=".8"/><circle cx="80" cy="60" r="6" fill="#FFB38A" opacity=".8"/>' + eye + mouth + '</svg>';
  }

  /* ---------- 聲音 ---------- */
  var AC = null;
  function ctx() {
    if (S.mute) return null;
    try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; }
    return AC;
  }
  function tone(f, t0, dur, type, vol) {
    var c = ctx(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (t0 || 0);
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var snd = {
    tick: function () { tone(520, 0, 0.06, 'triangle', 0.25); tone(260, 0, 0.05, 'square', 0.05); try { if (B && B.buzz) B.buzz(12, 70); } catch (e) {} },
    bad: function () { tone(190, 0, 0.16, 'sine', 0.18); },
    ok: function () { tone(660, 0, 0.12, 'sine', 0.2); tone(990, 0.1, 0.2, 'sine', 0.2); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.25, 'triangle', 0.22); }); }
  };
  var B = window.AndroidBridge || null;
  function clean(text) {
    if (L10.lang !== 'zh') return cleanX(text);
    return String(text).replace(/<[^>]+>/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/−/g, '減').replace(/\+/g, '加').replace(/×/g, '乘').replace(/÷/g, '除以').replace(/=\s*？/g, '等於多少').replace(/=/g, '等於').replace(/[？?]/g, '。'); }
  /* 外語：算式的符號改成念得出來的字 */
  var SAY = L10.pick({}, { '−': ' minus ', '+': ' plus ', '×': ' times ', '÷': ' divided by ', '=': ' equals ' }, { '−': ' ひく ', '+': ' たす ', '×': ' かける ', '÷': ' わる ', '=': ' は ' }, { '−': ' 빼기 ', '+': ' 더하기 ', '×': ' 곱하기 ', '÷': ' 나누기 ', '=': ' 은 ' });
  function cleanX(text) {
    return String(text).replace(/<[^>]+>/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/=\s*[？?]/g, L10.pick('', ' equals what?', ' は、いくつ？', ' 은 얼마일까요?')).replace(/[−+×÷=]/g, function (c) { return SAY[c]; }).replace(/\s+/g, ' ').trim();
  }
  var TS = L10.ts;
  function shush() { try { if (B && B.stopSpeak) B.stopSpeak(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function speak(text) {
    try {
      if (B && B.speak) { if (S.mute || !text) B.stopSpeak(); else B.speak(clean(TS(text))); return; }
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      if (S.mute || !text) return;
      var u = new SpeechSynthesisUtterance(clean(TS(text)));
      u.lang = L10.locale; u.rate = 0.95; u.pitch = 1.15;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- 畫面切換 ---------- */
  function show(v) {
    ['v-home', 'v-play', 'v-done', 'v-calc', 'v-award'].forEach(function (id) { $(id).classList.toggle('on', id === v); });
    window.scrollTo(0, 0);
  }
  function modal(html) { $('modc').innerHTML = html; $('mod').classList.add('on'); }
  function closeModal() { $('mod').classList.remove('on'); }

  /* ---------- 首頁 ---------- */
  function starStr(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '<b>★</b>' : '★'; return s; }
  function home() {
    stopAll();
    $('hm').innerHTML = mascot('normal');
    var ni = nextIdx(), c = $('cta');
    if (ni < 0) c.innerHTML = '<div>🎉 全部過關！<small>再挑戰一次，拿滿三顆星</small></div>';
    else if (payLocked(ni)) c.innerHTML = '<div>🔓 解鎖完整課程<small>前 5 站完成了！接下來：' + FLAT[ni].st.title + '</small></div>';
    else c.innerHTML = '<div>▶ ' + (ni === 0 ? '開始' : '繼續') + '<small>' + FLAT[ni].st.title + '：' + FLAT[ni].title + '</small></div>';
    c.onclick = function () { play(ni < 0 ? 0 : ni); };
    $('medals').innerHTML = S.medals.map(function (id) {
      var st = L.filter(function (x) { return x.id === id; })[0];
      return st ? '<div class="md" data-m="' + st.id + '">🏅 ' + st.medal + '</div>' : '';
    }).join('');
    Array.prototype.forEach.call($('medals').querySelectorAll('.md'), function (e) { e.onclick = function () { snd.tick(); award(e.getAttribute('data-m')); }; });
    var h = '';
    L.forEach(function (st) {
      var got = 0;
      st.levels.forEach(function (lv) { got += S.stars[lv.id] || 0; });
      var pl = PAY.on && !S.full && L.indexOf(st) >= PAY.free;
      h += '<div class="st' + (pl ? ' paid' : '') + '"><h2><i>' + st.icon + '</i>' + st.title + '<b>' + (pl ? '🔒 完整課程' : '★ ' + got + ' / ' + st.levels.length * 3) + '</b></h2><div class="lvs">';
      st.levels.forEach(function (lv) {
        var i = idxOf(lv.id), un = unlocked(i) && !pl, cls = pl ? 'lock pay' : !un ? 'lock' : (i === ni ? 'next' : '');
        h += '<button class="lv ' + cls + '" data-i="' + i + '"><span class="n">' + (un ? '' : '🔒 ') + lv.title + '</span><span class="s">' + starStr(S.stars[lv.id] || 0) + '</span></button>';
      });
      h += '</div></div>';
    });
    $('map').innerHTML = h;
    Array.prototype.forEach.call($('map').querySelectorAll('.lv'), function (b) {
      b.onclick = function () { var i = +b.getAttribute('data-i'); if (payLocked(i)) { snd.tick(); paywall(); } else if (unlocked(i)) play(i); else snd.bad(); };
    });
    $('soon').style.display = window.SOON.length ? '' : 'none';
    $('soon').innerHTML = '<h2><i>🚧</i>接下來會學到</h2>' + window.SOON.map(function (r) { return '<div class="row"><i>' + r[0] + '</i><div>' + r[1] + '<span>' + r[2] + '</span></div></div>'; }).join('');
    show('v-home');
  }

  /* ---------- 上課 ---------- */
  var ab = null, cur = null, timers = [], idleT = null;
  function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    clearTimeout(idleT);
    shush();
    hideFinger();
    $('toast').className = '';   // 提早換題時，上一題的稱讚不要留在畫面上
  }

  function play(i, custom) {
    if (!custom && payLocked(i)) { paywall(); return; }
    stopAll();
    var lv = custom || FLAT[i];
    cur = { i: i, lv: lv, steps: lv.make(), k: -1, miss: 0, useN: 0, used: {}, done: false };
    $('pm').innerHTML = mascot('normal');
    $('snd').textContent = S.mute ? '🔇' : '🔊';
    ab = new window.Abacus($('ab'), { rods: cur.steps[0].rods || 1 });
    show('v-play');
    ctx();
    reserve();
    next();
  }

  function hideFinger() { var f = $('finger'); if (f) f.style.display = 'none'; }
  function placeFinger(p) {
    var f = $('finger');
    if (!p || !ab) { f.style.display = 'none'; return; }
    var g = ab.beadEl(p), wr = $('abwrap').getBoundingClientRect(), r = g.querySelector('.hit').getBoundingClientRect();
    var up = p.dir === 'up';
    f.textContent = up ? '👆' : '👇';
    f.className = up ? 'up' : 'down';
    f.style.display = 'block';
    var fw = f.offsetWidth || 40, fh = f.offsetHeight || 40;
    f.style.left = (r.left - wr.left + r.width / 2 - fw / 2 + r.width * 0.3) + 'px';
    f.style.top = (up ? r.bottom - wr.top - fh * 0.15 : r.top - wr.top - fh * 0.85) + 'px';
  }
  function guideTo(to) {
    var p = ab.next(to);
    ab.hint(p);
    hideFinger();
    if (p) later(function () { if (!ab.locked) placeFinger(p); }, 230);   // 已經點完就不要再冒出手指
  }
  function toast(t, c) {
    var e = $('toast'); e.textContent = t; e.className = 'on' + (c ? ' ' + c : '');
    later(function () { e.classList.remove('on'); }, 750);
  }
  /* 答對後說「這可以用在哪裡」。要短（念完約 3 秒），孩子才不用等 */
  var USE = {
    add1: ['算一共有幾個，就是這樣！', '{a} 顆糖加 {b} 顆糖，就是這樣！'],
    add2: ['早餐 {a} 元加 {b} 元，就是這樣算！', '買兩樣文具，就是這樣算！', '結帳算總價，就用這一招！'],
    add3: ['兩道菜 {a} 元和 {b} 元，就是這樣算！', '買衣服和褲子，就是這樣算！', '餐廳結帳，就用這一招！'],
    add4: ['旅行的兩筆花費，就是這樣加！', '四位數的帳，你也會算了！'],
    sub1: ['{a} 顆吃掉 {b} 顆，就是這樣算！'],
    sub2: ['{a} 元花掉 {b} 元，就是這樣算！', '算找回多少錢，就是這樣！', '零用錢剩多少，你會算了！'],
    sub3: ['付 {a} 元找多少，就是這樣算！'],
    sub4: ['付千元鈔票找多少，你會算了！'],
    mul: ['驗算乘法作業，就用這一招！', '{b} 個 {a} 元，就是這樣算！'],
    div: ['{a} 元 {b} 個人分，就是這樣算！', '驗算除法作業，就用這一招！']
  };
  /* 這一步是不是整題的最後一步（最後一步才揭曉答案）。選擇題的 ans 只是小題答案，要有 done 才算 */
  function isFinal(st) { return st.t === 'pick' ? !!st.done : !!st.ans; }
  /* 一句話大約要念幾毫秒 */
  function sayMs(t) { t = clean(TS(t || '')); if (L10.lang === 'en') return (t.length / 14 + (t.match(/[.!?:]/g) || []).length * 0.3) * 1000; return (t.replace(/[\s。！，、：「」（）…]/g, '').length / 4.5 + (t.match(/[。！，：…]/g) || []).length * 0.3) * 1000; }
  function useLine(st) {
    if (!st.eq || !isFinal(st) || st.story) return '';
    var m = st.eq.split(' ');
    if (m.length !== 3) return '';
    var key = m[1] === '×' ? 'mul' : m[1] === '÷' ? 'div' : (m[1] === '+' ? 'add' : 'sub') + Math.max(m[0].length, m[2].length), list = USE[key];
    if (!list) return '';
    list = list.filter(function (x) { return !cur.used[x]; });   // 同一關不說兩次一樣的
    if (!list.length) return '';
    var u = list[U.R(0, list.length - 1)]; cur.used[u] = 1;
    return u.replace('{a}', m[0]).replace('{b}', m[2]);
  }
  var PRAISE = ['答對了！', '好厲害！', '就是這樣！', '太棒了！', '完全正確！', '讚！'];
  /* 傳統口訣：做到哪一段，那一段就變色 */
  function kouHTML(st) {
    if (!st.kou || L10.lang !== 'zh') return '';   // 口訣是中文的，別的語言不顯示也不念
    return '<span class="kou"><i>口訣</i>' + st.kou.h + st.kou.p.map(function (x, i) { return i === st.kou.i ? '<b>' + x + '</b>' : x; }).join('') + '</span>';
  }
  function showNum(st) {
    var n = $('num'), live = st.live || (st.t === 'go' && st.guide);
    n.classList.toggle('off', !live);
    n.textContent = ab.value();
  }
  function eqHTML(st, solved) {
    if (st.eqraw) return '<span class="box">' + st.eqraw + '</span>';
    if (st.eq) return '<span class="box">' + st.eq + ' = ' + (solved ? '<span class="a">' + (st.res !== undefined ? st.res : st.to) + '</span>' : '<span class="q">？</span>') + '</span>';
    if (st.big !== undefined) return '<span class="lab">目標</span><span class="box">' + st.big + '</span>';
    return '';
  }

  /* 算式太長就縮小字，不換行也不超出畫面 */
  function fitEq() {
    var e = $('eq'), b = e.querySelector('.box');
    e.style.fontSize = '';
    if (!b) return;
    var fs = parseFloat(getComputedStyle(e).fontSize) || 38, g = 0;
    while (b.offsetWidth > e.clientWidth - 2 && fs > 13 && g++ < 30) { fs -= 2; e.style.fontSize = fs + 'px'; }
  }
  function next() {
    stopAll();
    cur.k++;
    $('pg').style.width = Math.round(cur.k / cur.steps.length * 100) + '%';
    if (cur.k >= cur.steps.length) return finish();
    var st = cur.steps[cur.k];
    cur.st = st;
    var rebuilt = false;
    if (st.rods && st.rods !== ab.rods) { var keep = ab.value(); ab.build(st.rods); if (st.from === undefined && st.val === undefined) ab.set(keep, true); rebuilt = true; }
    ab.hideBeads(false); ab.glowBeam(false); ab.clearHint(); ab.locked = true; ab.onTap = null;
    if (st.from !== undefined) ab.set(st.from, rebuilt);
    $('pm').innerHTML = mascot('normal');
    $('bub').innerHTML = TS(st.text) + (st.sub ? '<small>' + TS(st.sub) + '</small>' : '') + kouHTML(st);
    $('bub').classList.toggle('long', (TS(st.text) + TS(st.sub || '')).length > (L10.lang === 'en' ? 105 : 56));
    $('eq').innerHTML = eqHTML(st, !!st.solved);
    fitEq();
    $('act').innerHTML = '';
    showNum(st);
    $('v-play').classList.toggle('quiz', st.t === 'read' || st.t === 'flash' || st.t === 'pick' || st.t === 'anzan');
    /* 珠子隱形（先看、藏起來才問）和閃算（閃完才問）：題目等珠子藏好／數字閃完再念，這裡先不念，免得同一句念兩次 */
    if ((st.t === 'flash' && !st.blind) || st.t === 'anzan') shush();
    else if (L10.lang !== 'zh') speak(TS(st.text) + (st.sub ? ' ' + TS(st.sub) : ''));
    else speak(st.text + (st.sub ? (/[。！？?…]\s*$/.test(st.text) ? '' : '。') + st.sub : '') + (st.kou && st.kou.i === 0 ? '口訣：' + st.kou.h + st.kou.p.join('') + '。' : ''));   // 口訣只在第一步念，後面的步驟只用顏色標出做到哪一段
    ({ say: stepSay, go: stepGo, read: stepRead, flash: stepFlash, pick: stepPick, anzan: stepAnzan })[st.t](st);
  }

  function success(st) {
    if (cur.done) return;
    ab.locked = true; ab.clearHint(); hideFinger(); clearTimeout(idleT);
    snd.ok(); ab.pop();
    $('pm').innerHTML = mascot('happy');
    if (st.ans || st.t !== 'go') { toast(PRAISE[U.R(0, PRAISE.length - 1)]); }
    if (st.eq && isFinal(st)) { $('eq').innerHTML = eqHTML(st, true); fitEq(); }
    var use = cur.useN < 3 && (cur.useN === 0 || Math.random() < 0.6) ? useLine(st) : '', wait = st.ans || st.t !== 'go' ? 1050 : 650;
    if (use) {
      /* 放在下方按鈕的位置：不會把算盤擠小；念完自動繼續，想快一點可以直接點 */
      cur.useN++; wait = Math.max(2600, sayMs(use) + 700);
      note('💡 ' + use + ' ▶', next).id = 'use';
      speak(use);
    }
    var n = $('num'); n.textContent = ab.value(); if (st.t === 'go') n.classList.remove('off');
    later(next, wait);
  }

  /* 下方的小卡片（取代提示／再看一次按鈕的位置） */
  function note(html, fn) {
    var old = $('act').querySelector('.ghostb,.note'); if (old) old.remove();
    var n = document.createElement(fn ? 'button' : 'div'); n.className = 'note'; n.textContent = html;
    if (fn) n.onclick = function () { snd.tick(); fn(); };
    $('act').appendChild(n);
    return n;
  }
  /* 進關卡時先量好這一關最長的說明、有沒有算式和選項，把位置留好，算盤在整關裡就不會忽大忽小 */
  function reserve() {
    var tk = document.querySelector('#v-play .talk'), b = $('bub'), vp = $('v-play'), act = $('act'), mx = 0, opt = false, eq = false;
    tk.style.minHeight = ''; vp.classList.remove('keq'); vp.style.removeProperty('--acth'); vp.style.removeProperty('--actq');
    cur.steps.forEach(function (st) {
      b.innerHTML = TS(st.text) + (st.sub ? '<small>' + TS(st.sub) + '</small>' : '') + kouHTML(st);
      b.classList.toggle('long', (TS(st.text) + TS(st.sub || '')).length > (L10.lang === 'en' ? 105 : 56));
      if (st.t !== 'say') mx = Math.max(mx, tk.offsetHeight);   // 純講解的畫面不算，不然整關都被一段長說明擠小
      if (st.eq || st.eqraw || st.big !== undefined || st.t === 'anzan') eq = true;
      if (st.t === 'read' || st.t === 'flash' || st.t === 'pick' || st.t === 'anzan') opt = true;
    });
    if (eq) vp.classList.add('keq');
    if (opt) {
      act.innerHTML = '<div class="opts"><button>1</button><button>1</button><button>1</button><button>1</button></div><button class="ghostb">👀 1</button>';
      var h = act.offsetHeight; act.innerHTML = '';
      vp.style.setProperty('--actq', h + 'px'); vp.style.setProperty('--acth', Math.max(0, h - 46) + 'px');
    }
    tk.style.minHeight = mx + 'px';
    var room = function () { return $('abwrap').offsetHeight; };
    vp.classList.toggle('quiz', false); $('eq').innerHTML = '';
    act.innerHTML = '<div style="height:1px"></div>';
    if (room() < 250) { tk.style.minHeight = Math.min(mx, 96) + 'px'; }
    if (room() < 220) { tk.style.minHeight = ''; vp.style.removeProperty('--acth'); }
    act.innerHTML = '';
  }

  function stepSay(st) {
    if (st.beam) ab.glowBeam(true);
    var b = document.createElement('button');
    b.className = 'big'; b.id = 'nextb'; b.textContent = st.solved ? '好了 ✓' : '下一步 ▶';
    b.onclick = function () { snd.tick(); next(); };
    $('act').appendChild(b);
  }

  function stepGo(st) {
    var to = st.to;
    if (ab.value() === to) { later(function () { success(st); }, 500); return; }
    ab.locked = false;
    var hinted = false, first = true;
    function armIdle() {
      clearTimeout(idleT);
      if (st.guide) return;
      idleT = setTimeout(function () { if (!ab.locked) guideTo(to); }, first ? Math.max(9000, sayMs(st.text + (st.sub || '')) + 7000) : 9000);   // 題目長就等念完再多給 7 秒想
      first = false;
    }
    ab.onTap = function (rod, kind, k, g) {
      var p = ab.next(to);
      if (st.guide || hinted) {
        if (!p || p.rod !== rod || p.kind !== kind || p.k !== k) { ab.shake(g); snd.bad(); cur.miss++; return; }
      }
      ab.tap(rod, kind, k); snd.tick(); hinted = false;
      $('num').textContent = ab.value();
      ab.clearHint(); hideFinger();
      if (ab.value() === to) return success(st);
      if (st.guide) guideTo(to); else armIdle();
    };
    if (st.guide) guideTo(to);
    else {
      var h = document.createElement('button');
      h.className = 'ghostb'; h.id = 'hintb'; h.textContent = '💡 給我提示';
      h.onclick = function () { if (ab.locked) return; cur.miss++; hinted = true; guideTo(to); };
      $('act').appendChild(h);
      armIdle();
    }
  }

  function options(v, rods) {
    var max = Math.pow(10, rods) - 1, c = [v + 1, v - 1, v + 5, v - 5], s = String(v);
    if (rods >= 2) { c.push(v + 10, v - 10, parseInt(s.split('').reverse().join(''), 10), v + 50, v - 50); }
    if (rods >= 3) { c.push(v + 100, v - 100, v + 500, v - 500); }
    if (rods >= 4) { c.push(v + 1000, v - 1000); }
    var seen = {}, out = [];
    U.shuffle(c).forEach(function (x) { if (x > 0 && x <= max && x !== v && !seen[x] && String(x).length === s.length) { seen[x] = 1; out.push(x); } });
    var g = 0;
    while (out.length < 3 && g++ < 200) { var x = U.R(Math.pow(10, s.length - 1), max); if (x !== v && !seen[x]) { seen[x] = 1; out.push(x); } }
    out = out.slice(0, 3); out.push(v);
    return U.shuffle(out);
  }
  function showOptions(list, right, onRight) {
    var box = document.createElement('div'); box.className = 'opts';
    cur.right = right;
    list.forEach(function (x) {
      var b = document.createElement('button'); b.textContent = x; b.setAttribute('data-v', x);
      b.onclick = function () {
        if (b.classList.contains('no') || cur.answered) return;
        if (x === right) { cur.answered = true; b.classList.add('yes'); onRight(); }
        else {
          b.classList.add('no'); snd.bad(); cur.miss++; cur.wrong++;
          toast(cur.wrong === 1 ? '再想一想' : '差一點，再看仔細', 'soft');
          var pk = $('peek'); if (pk) pk.classList.add('nudge');
          else if (cur.wrong === 2 && cur.st.t === 'read') { note('上面一顆是 5，下面一顆是 1'); speak('上面一顆是 5，下面一顆是 1。'); }
        }
      };
      box.appendChild(b);
    });
    cur.answered = false; cur.wrong = 0;
    $('act').appendChild(box);
  }
  function stepRead(st) {
    ab.set(st.val);
    showOptions(options(st.val, ab.rods), st.val, function () { success(st); });
  }
  function stepPick(st) {
    showOptions(st.opts, st.ans, function () { if (st.done && st.eq) $('eq').innerHTML = eqHTML(st, true); success(st); });
  }
  function stepFlash(st) {
    var right = st.ans !== undefined ? st.ans : st.val, full = TS(st.text) + (st.sub ? '<small>' + TS(st.sub) + '</small>' : '');
    function hide() {
      ab.hideBeads(true);
      $('bub').innerHTML = full;
      if (!st.blind) speak(st.text);
      $('act').innerHTML = '';
      showOptions(options(right, ab.rods), right, function () {
        if (st.ans !== undefined) { ab.set(st.ans, true); if (st.eq) { $('eq').innerHTML = eqHTML(st, true); fitEq(); } }
        ab.hideBeads(false); success(st);
      });
      if (st.noPeek) return;
      var a = document.createElement('button'); a.className = 'ghostb'; a.id = 'peek'; a.textContent = st.blind ? '👀 偷看一下算盤' : '👀 再看一次';
      a.onclick = function () { if (cur.answered) return; cur.miss++; $('act').innerHTML = ''; ab.hideBeads(false); $('bub').innerHTML = '看仔細喔…'; later(hide, (st.ms || 2600) + 400); };
      $('act').appendChild(a);
    }
    ab.set(st.val, !!st.blind);
    if (st.blind) { hide(); return; }
    $('bub').innerHTML = '看仔細喔…';
    later(hide, st.ms);
  }
  /* 閃算：數字一個一個閃過去 */
  var HOLD = '<span class="box anz" style="visibility:hidden">0</span>';
  function stepAnzan(st) {
    ab.set(0, true); ab.hideBeads(true);
    function ask() {
      $('eq').innerHTML = '<span class="box"><span class="q">？</span></span>'; fitEq();
      $('bub').innerHTML = TS(st.text); speak(st.text);
      $('act').innerHTML = '';
      showOptions(options(st.ans, Math.max(ab.rods, String(st.ans).length)), st.ans, function () {
        $('eq').innerHTML = '<span class="box">' + st.nums.join(' + ') + ' = <span class="a">' + st.ans + '</span></span>'; fitEq();
        ab.set(st.ans, true); ab.hideBeads(false); success(st);
      });
      var a = document.createElement('button'); a.className = 'ghostb'; a.id = 'peek'; a.textContent = '🔁 再閃一次';
      a.onclick = function () { if (cur.answered) return; cur.miss++; run(); };
      $('act').appendChild(a);
    }
    function run() {
      $('act').innerHTML = ''; shush();
      $('bub').innerHTML = '看好囉，一個一個加上去！';
      $('eq').innerHTML = HOLD;
      st.nums.forEach(function (n, i) {
        later(function () { snd.tick(); $('eq').innerHTML = '<span class="box anz">' + (i ? '+ ' : '') + n + '</span>'; fitEq(); }, 700 + i * (st.ms + 250));
        later(function () { $('eq').innerHTML = HOLD; }, 700 + i * (st.ms + 250) + st.ms);
      });
      later(ask, 700 + st.nums.length * (st.ms + 250));
    }
    run();
  }

  /* ---------- 過關 ---------- */
  function finish() {
    cur.done = true;
    if (cur.lv.help) { snd.win(); return calc(cur.lv.plan); }
    var lv = cur.lv, stars = cur.miss === 0 ? 3 : cur.miss <= 3 ? 2 : 1;
    var first = !S.stars[lv.id];
    S.stars[lv.id] = Math.max(S.stars[lv.id] || 0, stars);
    var st = lv.st, medalNew = false;
    if (st.levels.every(function (x) { return S.stars[x.id]; }) && S.medals.indexOf(st.id) < 0) { S.medals.push(st.id); medalNew = true; }
    save();
    $('dm').innerHTML = mascot('happy');
    $('dt').textContent = stars === 3 ? '完美過關！' : '過關！';
    $('dp').textContent = lv.title + (stars === 3 ? '　一次都沒錯' : '');
    $('ds').innerHTML = starStr(stars);
    var ni = cur.i + 1;
    $('dnext').style.display = ni < FLAT.length ? '' : 'none';
    $('dnext').onclick = function () { play(ni); };
    $('dagain').onclick = function () { play(cur.i); };
    $('dhome').onclick = home;
    show('v-done');
    snd.win(); confetti();
    speak(stars === 3 ? '完美過關！' : '過關！');
    if (medalNew) later(function () {
      modal('<div class="ico">🏅</div><h3>拿到勳章！</h3><p>「' + st.medal + '」<br>' + st.icon + ' ' + st.title + ' 全部完成</p><div class="row"><button id="mok">等一下</button><button class="pri" id="maw">做獎狀 📸</button></div>');
      snd.win();
      $('mok').onclick = closeModal;
      $('maw').onclick = function () { closeModal(); award(st.id); };
    }, 1100);
    return first;
  }
  function confetti() {
    var host = $('v-done'), em = ['🎉', '⭐', '🎊', '✨', '🧡'];
    Array.prototype.forEach.call(host.querySelectorAll('.conf'), function (e) { e.remove(); });
    for (var i = 0; i < 16; i++) {
      var s = document.createElement('span'); s.className = 'conf'; s.textContent = em[i % em.length];
      s.style.left = (Math.random() * 94) + '%'; s.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; s.style.animationDelay = (Math.random() * 0.5) + 's';
      host.appendChild(s);
    }
  }

  /* ---------- 幫我算 ---------- */
  var cexp = '';
  function fmt(e) { return e.replace(/([+−])/g, ' $1 '); }
  function calcShow() {
    $('cexp').textContent = fmt(cexp);
    $('cdisp').className = cexp.length > 16 ? 'xs' : cexp.length > 9 ? 'sm' : '';
    $('chips').style.display = cexp ? 'none' : '';
    $('v-calc').classList.toggle('res', !!$('cres').querySelector('.ans'));
  }
  function calcKey(k) {
    snd.tick();
    $('cres').innerHTML = '';
    if (k === 'del') cexp = cexp.slice(0, -1);
    else if (k === 'clr') cexp = '';
    else if (k === '+' || k === '−') {
      if (!cexp) return;
      if (/[+−]$/.test(cexp)) cexp = cexp.slice(0, -1);
      if ((cexp.match(/[+−]/g) || []).length >= 5) return;
      cexp += k;
    } else {
      var last = cexp.split(/[+−]/).pop();
      if (last.length >= 4) return;
      if (last === '0') cexp = cexp.slice(0, -1);
      cexp += k;
    }
    calcShow();
  }
  function calcGo() {
    var e = cexp.replace(/[+−]$/, ''), pl = window.SOLVER.plan(e);
    if (!pl.ok) { snd.bad(); $('cres').innerHTML = '<div class="err">' + pl.why + '</div>'; return; }
    cexp = e; calcShow(); snd.ok();
    $('cres').innerHTML = '<div class="ans">答案是 <b>' + pl.answer + '</b></div><button class="big" id="cwalk">看算盤怎麼撥 ▶</button>';
    $('cbub').textContent = TS('答案先給你！想知道怎麼算出來的，我帶你撥一次。');
    speak('答案是 ' + pl.answer);
    calcShow();
    $('cwalk').onclick = function () { play(-1, { id: 'help', title: '幫我算', help: true, plan: pl, make: function () { return window.SOLVER.plan(e).steps; } }); };
  }
  function calc(done) {
    stopAll();
    $('cm').innerHTML = mascot(done ? 'happy' : 'normal');
    if (done && done.ok) {
      $('cbub').textContent = TS('你自己把它撥出來了！下次遇到一樣的，就會算了。');
      $('cres').innerHTML = '<div class="ans">' + done.expr + ' = <b>' + done.answer + '</b></div>';
    } else if (!done) { $('cbub').textContent = TS('把題目按出來，我撥給你看！加法、減法都可以。'); $('cres').innerHTML = ''; }
    calcShow();
    show('v-calc');
  }
  (function () {
    var keys = ['7', '8', '9', 'del', '4', '5', '6', '+', '1', '2', '3', '−', 'clr', '0'];
    var h = '';
    keys.forEach(function (k) {
      var lab = k === 'del' ? '⌫' : k === 'clr' ? '清除' : k, cls = k === '+' || k === '−' ? 'op' : (k === 'del' || k === 'clr') ? 'del' : '';
      h += '<button data-k="' + k + '" class="' + cls + '"' + (k === '0' ? ' style="grid-column:span 3"' : '') + '>' + lab + '</button>';
    });
    h += '<button class="go" id="cgo">算給我看 ▶</button>';
    $('pad').innerHTML = h;
    Array.prototype.forEach.call($('pad').querySelectorAll('[data-k]'), function (b) { b.onclick = function () { calcKey(b.getAttribute('data-k')); }; });
    $('cgo').onclick = calcGo;
    var ex = [['🍜 點餐', '385+240+120'], ['💰 一千元找錢', '1000−745'], ['🛒 買兩樣', '68+57']];
    $('chips').innerHTML = ex.map(function (x, i) { return '<button data-i="' + i + '">' + x[0] + '　' + fmt(x[1]) + '</button>'; }).join('');
    Array.prototype.forEach.call($('chips').querySelectorAll('button'), function (b) { b.onclick = function () { snd.tick(); cexp = ex[+b.getAttribute('data-i')][1]; $('cres').innerHTML = ''; calcShow(); }; });
    $('cquit').onclick = function () { snd.tick(); home(); };
    $('tohelp').onclick = function () { ctx(); cexp = ''; calc(); };
  })();

  /* ---------- 獎狀 ---------- */
  var AW = { id: null, frame: 1, photo: null };
  var BLESS = ['出門算帳我最行！', '算盤高手就是我！', '越算越厲害！', '爸媽的算帳小幫手！'];
  function gtoast(t) { var e = $('gt'); e.textContent = t; e.classList.add('on'); setTimeout(function () { e.classList.remove('on'); }, 1800); }
  function today() { var d = new Date(); return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(); }
  function awDraw() {
    var st = L.filter(function (x) { return x.id === AW.id; })[0];
    if (!st) return;
    window.Award.draw($('acv'), { frame: AW.frame, title: st.medal, name: S.name || '', photo: AW.photo, bless: BLESS[idxOf(st.levels[0].id) % BLESS.length], date: today(), sub: '珠珠學珠心算・榮譽獎狀' });
    $('frames').innerHTML = window.Award.frames.map(function (f, i) { return '<button data-f="' + i + '" class="' + (i === AW.frame ? 'on' : '') + '" style="background:linear-gradient(135deg,' + f.sw[0] + ' 50%,' + f.sw[1] + ' 50%)" aria-label="' + f.name + '"></button>'; }).join('');
    Array.prototype.forEach.call($('frames').querySelectorAll('button'), function (b) { b.onclick = function () { snd.tick(); AW.frame = +b.getAttribute('data-f'); awDraw(); }; });
  }
  function award(id, keepPhoto) {
    stopAll();
    if (!keepPhoto || AW.id !== id) AW.photo = null;
    AW.id = id;
    try { localStorage.setItem(KEY + '_aw', id); } catch (e) {}
    awDraw();
    show('v-award');
    awFit();
  }
  function awFit() {
    var w = $('awrap'), c = $('acv'), k = Math.min(w.clientWidth / 1080, w.clientHeight / 1350);
    if (k > 0) { c.style.width = Math.floor(1080 * k) + 'px'; c.style.height = Math.floor(1350 * k) + 'px'; }
  }
  function awLeave() { AW.photo = null; try { localStorage.removeItem(KEY + '_aw'); } catch (e) {} home(); }
  function setPhoto(url) {
    if (!url) return;
    var im = new Image();
    im.onload = function () { AW.photo = im; if ($('v-award').classList.contains('on')) awDraw(); };
    im.src = url;
  }
  window.__photo = function (kind, url) { if (url) setPhoto(url); };
  function awData() { return $('acv').toDataURL('image/jpeg', 0.9); }
  /* 家長閘門：把東西傳出去之前，請大人按住 */
  function gate(then, head) {
    modal((head || '<h3>請爸爸媽媽幫忙</h3><p>要把獎狀傳出去，請大人按住下面的按鈕。</p>') + '<button class="hold" id="hold"><i></i><span>大人按住 2 秒再放開</span></button><div class="row"><button id="mno">取消</button></div>');
    var h = $('hold'), t0 = 0, tm = null;
    /* 放開手指的那一下才往下走：系統的分享視窗要由「使用者的動作」直接觸發才打得開 */
    function down(ev) { ev.preventDefault(); t0 = Date.now(); h.classList.add('go'); h.querySelector('span').textContent = '繼續按住…'; clearTimeout(tm); tm = setTimeout(function () { h.querySelector('span').textContent = '可以放開了 ✓'; }, 1500); }
    function up() { var held = t0 && Date.now() - t0 >= 1500; clearTimeout(tm); t0 = 0; h.classList.remove('go'); if (held) { closeModal(); then(); } else h.querySelector('span').textContent = '大人按住 2 秒再放開'; }
    function cancel() { clearTimeout(tm); t0 = 0; h.classList.remove('go'); h.querySelector('span').textContent = '大人按住 2 秒再放開'; }
    h.addEventListener('pointerdown', down); h.addEventListener('pointerup', up); h.addEventListener('pointerleave', cancel); h.addEventListener('pointercancel', cancel);
    h.__go = function () { closeModal(); then(); };
    $('mno').onclick = closeModal;
  }
  function awFile() {
    var url = awData(), bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], L10.pick('珠珠學珠心算獎狀', 'Abacus-certificate', 'そろばん賞状', '주산-상장') + '.jpg', { type: 'image/jpeg' });
  }
  function awShare() {
    if (B && B.shareImage) { B.shareImage(awData().split(',')[1], '', true); return; }
    try {
      var f = awFile();
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') awSave(); }); return; }
    } catch (e) {}
    awSave();
  }
  function awSave() {
    if (B && B.saveImage) { gtoast(B.saveImage(awData().split(',')[1]) ? '已經存到相簿了' : '沒有存成功，再試一次'); return; }
    try {
      var u = URL.createObjectURL(awFile()), a = document.createElement('a');
      a.href = u; a.download = L10.pick('珠珠學珠心算獎狀', 'Abacus-certificate', 'そろばん賞状', '주산-상장') + '.jpg'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      gtoast('已經下載獎狀');
    } catch (e) { gtoast('沒有存成功，再試一次'); }
  }
  $('aquit').onclick = function () { snd.tick(); awLeave(); };
  $('aline').onclick = function () { snd.tick(); gate(awShare); };
  $('asave').onclick = function () { snd.tick(); awSave(); };
  $('aphoto').onclick = function () { snd.tick(); if (B && B.takePhoto) B.takePhoto('award', true); else $('afile').click(); };
  $('afile').onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { setPhoto(r.result); }; r.readAsDataURL(f); this.value = '';
  };
  $('aname').onclick = function () {
    snd.tick();
    modal('<h3>獎狀上的名字</h3><p>可以不寫。只會留在這台裝置上。</p><input id="nm" maxlength="8" placeholder="小名或名字" value="' + (S.name || '').replace(/"/g, '') + '"><div class="row"><button id="mno">取消</button><button class="pri" id="myes">好</button></div>');
    $('mno').onclick = closeModal;
    $('myes').onclick = function () { S.name = $('nm').value.replace(/[<>&"]/g, '').trim().slice(0, 8); save(); closeModal(); awDraw(); };
  };

  /* ---------- 買斷解鎖 ---------- */
  function paywall() {
    stopAll();
    modal('<div class="ico">🔓</div><h3>這裡是完整課程</h3><p>後面還有進位、找錢、乘除和心算道場！<br>請爸爸媽媽幫你打開。</p><div class="row"><button id="mno">先不要</button><button class="pri" id="mpar">請爸媽來</button></div>');
    speak('這裡是完整課程，請爸爸媽媽幫你打開。');
    $('mno').onclick = closeModal;
    $('mpar').onclick = function () { closeModal(); gate(paySheet, '<h3>請爸爸媽媽幫忙</h3><p>接下來是給家長看的購買說明，請大人按住下面的按鈕。</p>'); };
  }
  function paySheet() {
    var paidSt = L.slice(PAY.free), n = 0;
    paidSt.forEach(function (st) { n += st.levels.length; });
    modal('<h3>解鎖完整課程</h3>' +
      '<p class="pl">' + paidSt.map(function (st) { return st.icon + ' ' + st.title; }).join('<br>') + '</p>' +
      '<p>共 ' + paidSt.length + ' 站 ' + n + ' 小關，學完能心算餐廳帳單和找錢。</p>' +
      '<div class="price">' + PAY.price + '<small>一次買斷・不是訂閱・沒有廣告</small></div>' +
      '<div class="row"><button class="pri" id="pbuy">購買</button></div>' +
      '<div class="row" style="margin-top:8px"><button id="prest">我買過了，恢復購買</button><button id="mno">關閉</button></div>');
    $('mno').onclick = closeModal;
    $('pbuy').onclick = function () { snd.tick(); if (PB && !PAY.preview) PB.buy(); else gtoast('這是預覽畫面，還不能購買'); };
    $('prest').onclick = function () { snd.tick(); if (PB && !PAY.preview) PB.restore(); else gtoast('這是預覽畫面，還不能購買'); };
  }
  /* 購買完成或恢復成功 */
  window.__paid = function (ok) { if (!ok) return; S.full = true; save(); closeModal(); gtoast('完整課程打開了！'); home(); };
  /* 結帳元件回報：ok 買到／pending 付款處理中／cancel 取消／offline 連不上／none 沒有購買紀錄／error 失敗／空字串＝只是更新狀態 */
  window.__money = function (ev) {
    var st = payState();
    if (st && st.price) PAY.price = st.price;
    if (ev === 'ok') return window.__paid(true);
    if (ev === 'pending') gtoast('付款處理中，完成後會自動打開');
    else if (ev === 'offline') gtoast('連不上 Google Play，請確認網路後再試');
    else if (ev === 'none') gtoast('這個帳號沒有購買紀錄');
    else if (ev === 'error') gtoast('沒有完成，請再試一次');
    if (st && st.on && !!S.full !== !!st.owned) { S.full = !!st.owned; save(); if ($('v-home').classList.contains('on')) home(); }
  };

  /* 手機的返回鍵 */
  window.__back = function () {
    if ($('mod').classList.contains('on')) { closeModal(); return true; }
    if ($('v-award').classList.contains('on')) { awLeave(); return true; }
    if ($('v-play').classList.contains('on')) { if (cur && cur.lv.help) calc(); else home(); return true; }
    if ($('v-done').classList.contains('on') || $('v-calc').classList.contains('on')) { home(); return true; }
    return false;
  };
  window.__stop = function () { shush(); };

  /* ---------- 其他按鈕 ---------- */
  L10.picker($('lgs'), 'lg');
  $('quit').onclick = function () { snd.tick(); if (cur && cur.lv.help) calc(); else home(); };
  $('snd').onclick = function () {
    S.mute = !S.mute; save();
    $('snd').textContent = S.mute ? '🔇' : '🔊';
    if (S.mute) shush(); else if (cur && cur.st && !(((cur.st.t === 'flash' && !cur.st.blind) || cur.st.t === 'anzan') && !document.querySelector('#act .opts'))) speak(cur.st.text);
  };
  $('reset').onclick = function () {
    modal('<h3>重設進度？</h3><p>星星和勳章都會清掉，從第一關重新開始。</p><div class="row"><button id="mno">不要</button><button class="pri" id="myes">重設</button></div>');
    $('mno').onclick = closeModal;
    $('myes').onclick = function () { S = { stars: {}, medals: [], mute: S.mute, name: S.name, full: S.full }; save(); closeModal(); home(); };
  };
  window.addEventListener('resize', function () { if ($('v-award').classList.contains('on')) awFit(); if ($('v-play').classList.contains('on')) fitEq(); if (ab && cur && cur.st && cur.st.t === 'go' && !ab.locked) { var p = ab.svg.querySelector('.hint'); if (p) guideTo(cur.st.to); } });

  window.__t = { isFinal: isFinal, sayMs: sayMs, USE: USE, clean: clean, PRAISE: PRAISE,
    get S() { return S; }, get cur() { return cur; }, get ab() { return ab; }, FLAT: FLAT, PAY: PAY, paywall: paywall, paySheet: paySheet, play: play, home: home, calc: calc, award: award, AW: AW, setPhoto: setPhoto, calcKey: calcKey, calcGo: calcGo,
    nextBead: function () { return cur && cur.st && cur.st.t === 'go' ? ab.next(cur.st.to) : null; }
  };
  home();
  try {
    var pend = localStorage.getItem(KEY + '_aw');
    if (pend && S.medals.indexOf(pend) >= 0 && B && B.takePending) {
      var ph = B.takePending();
      if (ph) { award(pend); setPhoto(ph); } else localStorage.removeItem(KEY + '_aw');
    } else if (pend) localStorage.removeItem(KEY + '_aw');
  } catch (e) {}
})();
