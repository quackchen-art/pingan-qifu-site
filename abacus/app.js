/* 珠珠學算盤：關卡引擎 */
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

  var FLAT = [];
  L.forEach(function (st) { st.levels.forEach(function (lv) { lv.st = st; FLAT.push(lv); }); });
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
    tick: function () { tone(520, 0, 0.06, 'triangle', 0.25); tone(260, 0, 0.05, 'square', 0.05); },
    bad: function () { tone(190, 0, 0.16, 'sine', 0.18); },
    ok: function () { tone(660, 0, 0.12, 'sine', 0.2); tone(990, 0.1, 0.2, 'sine', 0.2); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.25, 'triangle', 0.22); }); }
  };
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      if (S.mute || !text) return;
      var u = new SpeechSynthesisUtterance(String(text).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/−/g, '減').replace(/\+/g, '加'));
      u.lang = 'zh-TW'; u.rate = 0.95; u.pitch = 1.15;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- 畫面切換 ---------- */
  function show(v) {
    ['v-home', 'v-play', 'v-done', 'v-calc'].forEach(function (id) { $(id).classList.toggle('on', id === v); });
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
    else c.innerHTML = '<div>▶ ' + (ni === 0 ? '開始' : '繼續') + '<small>' + FLAT[ni].st.title + '：' + FLAT[ni].title + '</small></div>';
    c.onclick = function () { play(ni < 0 ? 0 : ni); };
    $('medals').innerHTML = S.medals.map(function (id) {
      var st = L.filter(function (x) { return x.id === id; })[0];
      return st ? '<div class="md">🏅 ' + st.medal + '</div>' : '';
    }).join('');
    var h = '';
    L.forEach(function (st) {
      var got = 0;
      st.levels.forEach(function (lv) { got += S.stars[lv.id] || 0; });
      h += '<div class="st"><h2><i>' + st.icon + '</i>' + st.title + '<b>★ ' + got + ' / ' + st.levels.length * 3 + '</b></h2><div class="lvs">';
      st.levels.forEach(function (lv) {
        var i = idxOf(lv.id), un = unlocked(i), cls = !un ? 'lock' : (i === ni ? 'next' : '');
        h += '<button class="lv ' + cls + '" data-i="' + i + '"><span class="n">' + (un ? '' : '🔒 ') + lv.title + '</span><span class="s">' + starStr(S.stars[lv.id] || 0) + '</span></button>';
      });
      h += '</div></div>';
    });
    $('map').innerHTML = h;
    Array.prototype.forEach.call($('map').querySelectorAll('.lv'), function (b) {
      b.onclick = function () { var i = +b.getAttribute('data-i'); if (unlocked(i)) play(i); else { snd.bad(); b.classList.remove('shakeit'); } };
    });
    $('soon').innerHTML = '<h2><i>🚧</i>接下來會學到</h2>' + window.SOON.map(function (r) { return '<div class="row"><i>' + r[0] + '</i><div>' + r[1] + '<span>' + r[2] + '</span></div></div>'; }).join('');
    show('v-home');
  }

  /* ---------- 上課 ---------- */
  var ab = null, cur = null, timers = [], idleT = null;
  function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    clearTimeout(idleT);
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    hideFinger();
  }

  function play(i, custom) {
    stopAll();
    var lv = custom || FLAT[i];
    cur = { i: i, lv: lv, steps: lv.make(), k: -1, miss: 0, useN: 0, done: false };
    $('pm').innerHTML = mascot('normal');
    $('snd').textContent = S.mute ? '🔇' : '🔊';
    ab = new window.Abacus($('ab'), { rods: cur.steps[0].rods || 1 });
    show('v-play');
    ctx();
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
    if (p) later(function () { placeFinger(p); }, 230);
  }
  function toast(t) {
    var e = $('toast'); e.textContent = t; e.classList.add('on');
    later(function () { e.classList.remove('on'); }, 750);
  }
  var USE = {
    add1: ['這就是算「兩樣東西一共幾個」的方法！', '買 {a} 顆糖再買 {b} 顆，就是這樣算！'],
    add2: ['早餐店 {a} 元加 {b} 元，就是這樣算！', '買兩樣文具要付多少錢，就是這一招！', '這就是結帳算總價的方法！'],
    add3: ['餐廳點兩道菜 {a} 元和 {b} 元，就是這樣算！', '買衣服 {a} 元加褲子 {b} 元，你已經會算了！', '全家出去吃飯算總共多少，就是這一招！'],
    add4: ['出門旅行兩筆大花費加起來，就是這樣算！', '連四位數都難不倒你，結帳算總價沒問題！'],
    sub1: ['有 {a} 顆吃掉 {b} 顆還剩幾顆，就是這樣算！'],
    sub2: ['帶 {a} 元花掉 {b} 元還剩多少，就是這樣算！', '這就是算「找回多少錢」的方法！', '零用錢花掉一些還剩多少，你會算了！'],
    sub3: ['付 {a} 元買 {b} 元的東西會找多少，就是這一招！']
  };
  function useLine(st) {
    if (!st.eq || !st.ans || st.story) return '';
    var m = st.eq.split(' '), key = (m[1] === '+' ? 'add' : 'sub') + Math.max(m[0].length, m[2].length), list = USE[key];
    if (!list) return '';
    return list[U.R(0, list.length - 1)].replace('{a}', m[0]).replace('{b}', m[2]);
  }
  var PRAISE = ['答對了！', '好厲害！', '就是這樣！', '太棒了！', '完全正確！', '讚！'];
  function showNum(st) {
    var n = $('num'), live = st.live || (st.t === 'go' && st.guide);
    n.classList.toggle('off', !live);
    n.textContent = ab.value();
  }
  function eqHTML(st, solved) {
    if (st.eq) return '<span class="box">' + st.eq + ' = ' + (solved ? '<span class="a">' + st.to + '</span>' : '<span class="q">？</span>') + '</span>';
    if (st.big !== undefined) return '<span class="lab">目標</span><span class="box">' + st.big + '</span>';
    return '';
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
    $('bub').innerHTML = st.text + (st.sub ? '<small>' + st.sub + '</small>' : '');
    $('eq').innerHTML = eqHTML(st, !!st.solved);
    $('eq').className = st.eq && st.eq.length > 22 ? 'xs' : st.eq && st.eq.length > 12 ? 'sm' : '';
    $('act').innerHTML = '';
    showNum(st);
    $('v-play').classList.toggle('quiz', st.t === 'read' || st.t === 'flash');
    speak(st.text + (st.sub ? '。' + st.sub : ''));
    ({ say: stepSay, go: stepGo, read: stepRead, flash: stepFlash })[st.t](st);
  }

  function success(st) {
    if (cur.done) return;
    ab.locked = true; ab.clearHint(); hideFinger(); clearTimeout(idleT);
    snd.ok(); ab.pop();
    $('pm').innerHTML = mascot('happy');
    if (st.ans || st.t !== 'go') { toast(PRAISE[U.R(0, PRAISE.length - 1)]); }
    if (st.eq && st.ans) $('eq').innerHTML = eqHTML(st, true);
    var use = useLine(st), wait = st.ans || st.t !== 'go' ? 1050 : 650;
    if (use && cur.useN < 3 && (cur.useN === 0 || Math.random() < 0.6)) {
      cur.useN++; wait = 2600;
      var sm = $('bub').querySelector('small'); if (sm) sm.remove();
      var u = document.createElement('span'); u.id = 'use'; u.textContent = '💡 ' + use; $('bub').appendChild(u);
      speak(use);
    }
    var n = $('num'); n.textContent = ab.value(); if (st.t === 'go') n.classList.remove('off');
    later(next, wait);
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
    var hinted = false;
    function armIdle() {
      clearTimeout(idleT);
      if (st.guide) return;
      idleT = setTimeout(function () { if (!ab.locked) guideTo(to); }, 9000);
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
  function showOptions(st, onRight) {
    var box = document.createElement('div'); box.className = 'opts';
    options(st.val, ab.rods).forEach(function (x) {
      var b = document.createElement('button'); b.textContent = x; b.setAttribute('data-v', x);
      b.onclick = function () {
        if (b.classList.contains('no') || cur.answered) return;
        if (x === st.val) { cur.answered = true; b.classList.add('yes'); onRight(); }
        else { b.classList.add('no'); snd.bad(); cur.miss++; }
      };
      box.appendChild(b);
    });
    cur.answered = false;
    $('act').appendChild(box);
  }
  function stepRead(st) {
    ab.set(st.val);
    showOptions(st, function () { success(st); });
  }
  function stepFlash(st) {
    ab.set(st.val);
    $('bub').innerHTML = '看仔細喔…';
    function hide() {
      ab.hideBeads(true);
      $('bub').innerHTML = st.text;
      $('act').innerHTML = '';
      showOptions(st, function () { ab.hideBeads(false); success(st); });
      var a = document.createElement('button'); a.className = 'ghostb'; a.textContent = '👀 再看一次';
      a.onclick = function () { if (cur.answered) return; cur.miss++; $('act').innerHTML = ''; ab.hideBeads(false); $('bub').innerHTML = '看仔細喔…'; later(hide, st.ms + 400); };
      $('act').appendChild(a);
    }
    later(hide, st.ms);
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
      modal('<div class="ico">🏅</div><h3>拿到勳章！</h3><p>「' + st.medal + '」<br>' + st.icon + ' ' + st.title + ' 全部完成</p><div class="row"><button class="pri" id="mok">太好了！</button></div>');
      snd.win();
      $('mok').onclick = closeModal;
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
    $('cbub').textContent = '答案先給你！想知道怎麼算出來的，我帶你撥一次。';
    speak('答案是 ' + pl.answer);
    calcShow();
    $('cwalk').onclick = function () { play(-1, { id: 'help', title: '幫我算', help: true, plan: pl, make: function () { return window.SOLVER.plan(e).steps; } }); };
  }
  function calc(done) {
    stopAll();
    $('cm').innerHTML = mascot(done ? 'happy' : 'normal');
    if (done && done.ok) {
      $('cbub').textContent = '你自己把它撥出來了！下次遇到一樣的，就會算了。';
      $('cres').innerHTML = '<div class="ans">' + done.expr + ' = <b>' + done.answer + '</b></div>';
    } else if (!done) { $('cbub').textContent = '把題目按出來，我撥給你看！加法、減法都可以。'; $('cres').innerHTML = ''; }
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

  /* ---------- 其他按鈕 ---------- */
  $('quit').onclick = function () { snd.tick(); if (cur && cur.lv.help) calc(); else home(); };
  $('snd').onclick = function () {
    S.mute = !S.mute; save();
    $('snd').textContent = S.mute ? '🔇' : '🔊';
    if (S.mute) { try { speechSynthesis.cancel(); } catch (e) {} } else if (cur && cur.st) speak(cur.st.text);
  };
  $('reset').onclick = function () {
    modal('<h3>重設進度？</h3><p>星星和勳章都會清掉，從第一關重新開始。</p><div class="row"><button id="mno">不要</button><button class="pri" id="myes">重設</button></div>');
    $('mno').onclick = closeModal;
    $('myes').onclick = function () { S = { stars: {}, medals: [], mute: S.mute }; save(); closeModal(); home(); };
  };
  window.addEventListener('resize', function () { if (ab && cur && cur.st && cur.st.t === 'go' && !ab.locked) { var p = ab.svg.querySelector('.hint'); if (p) guideTo(cur.st.to); } });

  window.__t = {
    get S() { return S; }, get cur() { return cur; }, get ab() { return ab; }, FLAT: FLAT, play: play, home: home, calc: calc, calcKey: calcKey, calcGo: calcGo,
    nextBead: function () { return cur && cur.st && cur.st.t === 'go' ? ab.next(cur.st.to) : null; }
  };
  home();
})();
