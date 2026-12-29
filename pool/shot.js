/* 撞球軍師：擊球計算（純數學，不碰畫面）
 * 座標：公尺。x 是球檯短邊方向（0～W），y 是長邊方向（0～L），原點在一個角落的綠布內緣。
 * 參考：Dr. Dave Alciatore（Colorado State）容錯角分析、90°／30° 法則；滑動與滾動用一般摩擦模型。
 * 都是估計值：球檯、球布、球況與出桿都會影響實際結果。 */
(function (root) {
  'use strict';
  var R = 0.028575;              // 球半徑（2.25 吋球）
  var G = 9.81, MU_S = 0.2, MU_R = 0.016, E_RAIL = 0.7;
  var TABLES = {                 // 打球區（庫邊內緣）長、寬
    '9': { L: 2.54, W: 1.27, name: '9 呎（標準比賽）' },
    '8': { L: 2.24, W: 1.12, name: '8 呎' },
    '7': { L: 1.98, W: 0.99, name: '7 呎（小台）' }
  };
  var CORNER_MOUTH = 0.117, SIDE_MOUTH = 0.132;   // 袋口寬（約 4.6 吋、5.2 吋）
  var SKILL = { beginner: 0.32, mid: 0.18, pro: 0.10 };   // 母球出桿方向的誤差（度，1 個標準差）

  function v(x, y) { return { x: x, y: y }; }
  function sub(a, b) { return v(a.x - b.x, a.y - b.y); }
  function add(a, b) { return v(a.x + b.x, a.y + b.y); }
  function mul(a, k) { return v(a.x * k, a.y * k); }
  function dot(a, b) { return a.x * b.x + a.y * b.y; }
  function cross(a, b) { return a.x * b.y - a.y * b.x; }
  function len(a) { return Math.hypot(a.x, a.y); }
  function unit(a) { var l = len(a) || 1; return v(a.x / l, a.y / l); }
  function rot(a, ang) { var c = Math.cos(ang), s = Math.sin(ang); return v(a.x * c - a.y * s, a.x * s + a.y * c); }
  var DEG = Math.PI / 180;

  function erf(x) {      // Abramowitz-Stegun 7.1.26
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  function pockets(tb) {
    var W = tb.W, L = tb.L, k = Math.SQRT1_2;
    return [
      { id: 'tl', name: '左上角袋', p: v(0, 0), inn: v(k, k), corner: true },
      { id: 'tr', name: '右上角袋', p: v(W, 0), inn: v(-k, k), corner: true },
      { id: 'ml', name: '左邊中袋', p: v(-0.012, L / 2), inn: v(1, 0), corner: false },
      { id: 'mr', name: '右邊中袋', p: v(W + 0.012, L / 2), inn: v(-1, 0), corner: false },
      { id: 'bl', name: '左下角袋', p: v(0, L), inn: v(k, -k), corner: true },
      { id: 'br', name: '右下角袋', p: v(W, L), inn: v(-k, -k), corner: true }
    ];
  }

  /* 袋口對這個進袋方向的有效半寬（公尺）。a：球的行進方向和袋口中線的夾角 */
  function effHalf(pk, a) {
    var mouth = pk.corner ? CORNER_MOUTH : SIDE_MOUTH;
    var lim = pk.corner ? 72 * DEG : 62 * DEG;
    if (a >= lim) return 0;
    var h = (mouth / 2) * Math.cos(a) - R * (pk.corner ? 0.62 : 0.78);
    // 中袋角度一大就很難進；角袋貼庫進袋（約 45°）仍可進
    return Math.max(0, h);
  }

  /* 點到線段距離 */
  function segDist(p, a, b) {
    var ab = sub(b, a), t = dot(sub(p, a), ab) / (dot(ab, ab) || 1);
    t = Math.max(0, Math.min(1, t));
    return len(sub(p, add(a, mul(ab, t))));
  }

  /* 母球沿 dir 前進，第一次碰到目標球 o 時，目標球被撞出去的方向 */
  function obDir(cb, dir, o) {
    var w = sub(o, cb), along = dot(w, dir), perp = cross(dir, w);   // perp：目標球離母球行進線的有號距離
    if (Math.abs(perp) >= 2 * R) return null;
    var back = Math.sqrt(4 * R * R - perp * perp);
    var hit = add(cb, mul(dir, along - back));          // 接觸瞬間母球中心
    return unit(sub(o, hit));
  }

  /* 一桿的分析：母球 cb、目標球 ob、袋口 pk、其他球 others */
  function analyse(cb, ob, pk, others, tb, sigmaDeg) {
    var toP = sub(pk.p, ob.p), dp = len(toP);
    if (dp < R) return null;
    var obD = unit(toP);
    var ghost = sub(ob.p, mul(obD, 2 * R));
    var aim = sub(ghost, cb.p), dAim = len(aim);
    if (dAim < 0.2 * R) return null;
    var aimD = unit(aim);
    var cutCos = Math.max(-1, Math.min(1, dot(aimD, obD)));
    var cut = Math.acos(cutCos);
    if (cut > 84 * DEG) return null;
    // 進袋角度
    var a = Math.acos(Math.max(-1, Math.min(1, dot(obD, mul(pk.inn, -1)))));
    var half = effHalf(pk, a);
    if (half <= 0.002) return null;
    // 路線上有沒有球擋住（目標球到袋口、母球到假想球）
    var blocked = null;
    for (var i = 0; i < others.length; i++) {
      var o = others[i];
      if (o === ob || o === cb) continue;
      if (segDist(o.p, ob.p, pk.p) < 2 * R * 0.98) { blocked = { ball: o, leg: 'ob' }; break; }
      if (segDist(o.p, cb.p, ghost) < 2 * R * 0.98) { blocked = { ball: o, leg: 'cb' }; break; }
    }
    // 袋口邊（庫邊尖角）擋住：目標球路線離庫邊太近又不是貼庫進角袋
    var dTheta = Math.atan2(half, dp);          // 目標球方向可容許的偏差（單邊）
    // 母球方向的敏感度：轉動一點點，目標球方向變多少（數值微分）
    var eps = 0.02 * DEG;
    var d1 = obDir(cb.p, rot(aimD, eps), ob.p), d2 = obDir(cb.p, rot(aimD, -eps), ob.p);
    var sens;
    if (!d1 || !d2) sens = 200;
    else sens = Math.abs(Math.atan2(cross(d2, d1), dot(d2, d1))) / (2 * eps);
    var dAlpha = dTheta / Math.max(sens, 1e-6);  // 母球方向可容許偏差（弧度）
    var sigma = (sigmaDeg || SKILL.mid) * DEG;
    // 遠距離出桿更難：每多 1 公尺，誤差多 15%
    sigma *= 1 + 0.15 * Math.max(0, dAim - 0.5);
    var p = erf(dAlpha / (sigma * Math.SQRT2));
    // 母球貼庫（架桿困難）、大切角打薄，再打個折
    var railGap = Math.min(cb.p.x, tb.W - cb.p.x, cb.p.y, tb.L - cb.p.y) - R;
    var notes = [];
    if (railGap < 0.03) { p *= 0.8; notes.push('母球貼庫，架桿較難'); }
    if (cut > 60 * DEG) notes.push('切角很大，要打很薄');
    // 大切角時目標球會被母球「帶」一點（throw），要瞄厚一點
    var throwDeg = Math.min(3.5, 9 * Math.sin(cut) * Math.cos(cut) * 0.6);
    if (blocked) p = 0;
    return {
      ob: ob, pk: pk, ghost: ghost, aimDir: aimD, obDir: obD, cutDeg: cut / DEG,
      distCB: dAim, distOB: dp, entryDeg: a / DEG, tolCBdeg: dAlpha / DEG, tolOBdeg: dTheta / DEG,
      prob: Math.max(0, Math.min(0.99, p)), blocked: blocked, throwDeg: throwDeg,
      thickerCm: Math.round(Math.tan(throwDeg * DEG) * dp * 100 * 10) / 10, notes: notes
    };
  }

  /* 全部可打的球 × 全部袋口，照進球機率排序 */
  function rankShots(balls, tableKey, opts) {
    opts = opts || {};
    var tb = TABLES[tableKey] || TABLES['9'];
    var cb = null, i, j;
    for (i = 0; i < balls.length; i++) if (balls[i].cue) cb = balls[i];
    if (!cb) return { error: 'nocue', list: [] };
    var pks = pockets(tb), list = [];
    for (i = 0; i < balls.length; i++) {
      var ob = balls[i];
      if (ob === cb || ob.off) continue;
      if (opts.legal && !opts.legal(ob)) continue;
      for (j = 0; j < pks.length; j++) {
        var r = analyse(cb, ob, pks[j], balls, tb, opts.sigmaDeg);
        if (r) list.push(r);
      }
    }
    list.sort(function (a, b) { return b.prob - a.prob || a.cutDeg - b.cutDeg; });
    return { list: list, table: tb, pockets: pks };
  }

  /* 撞擊後母球怎麼走：spin = +1 推桿（自然滾動）、0 定桿、-1 拉桿；speed m/s（撞擊前母球速度）。
     回傳路線點、停的位置、會不會洗袋（母球進袋）或碰到別的球 */
  function cuePath(shot, cbBall, balls, tableKey, spin, speed, side) {
    var tb = TABLES[tableKey] || TABLES['9'];
    var pks = pockets(tb);
    var e = shot.aimDir, n = shot.obDir;
    var t = sub(e, mul(n, dot(e, n)));             // 切線方向分量（定桿走的方向）
    var vel = mul(t, speed);                       // 撞後母球速度＝切線分量
    var u = mul(e, spin * speed);                  // 旋轉造成的「滾動速度」
    // 左右旋（加塞）：side = +1 右塞、-1 左塞。用「接觸點速度」近似，吃庫時摩擦力沿庫邊推母球，每吃一次庫剩一半左右
    var spinZ = (side || 0) * 0.55 * speed;
    var p = shot.ghost, pts = [p], dt = 0.002, tt = 0, result = { stop: null, scratch: null, hit: null, rails: 0 };
    for (var step = 0; step < 15000; step++) {
      var slip = sub(vel, u), sl = len(slip);
      if (sl > 0.01) {
        var sd = mul(slip, 1 / sl);
        vel = sub(vel, mul(sd, MU_S * G * dt));
        u = add(u, mul(sd, 2.5 * MU_S * G * dt));
      } else {
        u = vel;
        var sp = len(vel);
        if (sp < 0.01) break;
        vel = mul(vel, Math.max(0, sp - MU_R * G * dt) / sp);
        u = vel;
      }
      p = add(p, mul(vel, dt));
      tt += dt;
      // 洗袋
      for (var k = 0; k < pks.length; k++) {
        var cap = pks[k].corner ? 0.055 : 0.06;
        if (len(sub(p, pks[k].p)) < cap) { result.scratch = pks[k]; pts.push(p); result.stop = p; return finish(); }
      }
      // 碰到其他球（不含剛撞的目標球）
      for (var b = 0; b < balls.length; b++) {
        var o = balls[b];
        if (o === cbBall || o === shot.ob || o.off) continue;
        if (len(sub(p, o.p)) < 2 * R) { result.hit = o; pts.push(p); result.stop = p; return finish(); }
      }
      // 吃庫（n = 庫邊往桌內的法向量）
      if (p.x < R && vel.x < 0) { vel.x = -vel.x * E_RAIL; railSpin(v(1, 0)); p.x = R; }
      if (p.x > tb.W - R && vel.x > 0) { vel.x = -vel.x * E_RAIL; railSpin(v(-1, 0)); p.x = tb.W - R; }
      if (p.y < R && vel.y < 0) { vel.y = -vel.y * E_RAIL; railSpin(v(0, 1)); p.y = R; }
      if (p.y > tb.L - R && vel.y > 0) { vel.y = -vel.y * E_RAIL; railSpin(v(0, -1)); p.y = tb.L - R; }
      spinZ *= 1 - 0.25 * dt;
      if (step % 15 === 0) pts.push(p);
    }
    pts.push(p);
    result.stop = p;
    return finish();
    function finish() { result.pts = pts; return result; }
    function railSpin(n) {
      if (spinZ) {
        // 逆時針（右塞）時接觸點往 -(z×n) 滑，摩擦力把母球往 +(z×n) 推
        var tdir = v(-n.y, n.x), sp = len(vel), dv = 0.35 * spinZ;
        if (Math.abs(dv) > 0.6 * sp) dv = (dv > 0 ? 1 : -1) * 0.6 * sp;
        vel = add(vel, mul(tdir, dv));
        spinZ *= 0.45;
      }
      u = v(vel.x, vel.y); result.rails++;
    }
  }

  /* 走位：這一桿用 3 種打法 × 3 種力道，母球各會停在哪裡、從那裡下一顆好不好打。
     opts.speeds：{soft,mid,hard}；opts.legalAfter(剩下的球)：回傳下一桿可以打哪些球的判斷函式（或 null＝都可以）。
     回傳 { last:true }（這是最後一顆）或 { opts:[…], best }。opts 每項：spin、speedKey、stop、ok、why、next（下一桿的分析）、p（下一桿進球率） */
  function nextFrom(stop, shot, cbBall, balls, tableKey, opts) {
    var rest = [];
    for (var i = 0; i < balls.length; i++) { var b = balls[i]; if (b !== cbBall && b !== shot.ob && !b.off) rest.push(b); }
    if (!rest.length) return { last: true };
    var lf = opts.legalAfter ? opts.legalAfter(rest) : null;
    var r = rankShots(rest.concat([{ p: v(stop.x, stop.y), cue: true }]), tableKey, { sigmaDeg: opts.sigmaDeg, legal: lf || undefined });
    var top = r.list.length && r.list[0].prob > 0.005 ? r.list[0] : null;
    return { next: top, p: top ? top.prob : 0 };
  }
  function plan(shot, cbBall, balls, tableKey, opts) {
    opts = opts || {};
    var sp = opts.speeds || { soft: 0.9, mid: 1.5, hard: 2.6 }, ks = ['soft', 'mid', 'hard'], spins = [0, 1, -1], out = [], best = null, last = false;
    for (var a = 0; a < spins.length; a++) for (var k = 0; k < ks.length; k++) {
      var o = { spin: spins[a], speedKey: ks[k], ok: false, why: '', next: null, p: 0 };
      if (!obReaches(shot, sp[ks[k]] / Math.sqrt(1.3))) { o.why = 'weak'; out.push(o); continue; }
      var path = cuePath(shot, cbBall, balls, tableKey, spins[a], sp[ks[k]], 0);
      o.stop = path.stop;
      if (path.scratch) { o.why = 'scratch'; out.push(o); continue; }
      if (path.hit) { o.why = 'hit'; out.push(o); continue; }
      var n = nextFrom(path.stop, shot, cbBall, balls, tableKey, opts);
      if (n.last) { last = true; break; }
      o.ok = true; o.next = n.next; o.p = n.p;
      out.push(o);
      if (!best || o.p > best.p + 1e-9) best = o;       // 一樣好就留先算到的：定桿優先、力道輕的優先
    }
    if (last) return { last: true };
    return { opts: out, best: best };
  }

  /* 目標球夠不夠力走到袋口 */
  function obReaches(shot, speed) {
    var vOb = speed * Math.cos(shot.cutDeg * DEG) * 5 / 7;
    var dist = vOb * vOb / (2 * MU_R * G);
    return dist >= shot.distOB;
  }

  /* 撞擊後母球最後的方向（只看物理近似，不含吃庫）：給說明用 */
  function finalDirDeg(cutDeg, spin) {
    var phi = cutDeg * DEG;
    var vx = (5 * Math.sin(phi) * Math.sin(phi) + 2 * spin) / 7, vy = 5 * Math.sin(phi) * Math.cos(phi) / 7;
    return Math.atan2(vy, vx) / DEG;     // 相對原本母球方向的偏轉角
  }

  /* 依進球／沒進的紀錄估計這個人的出桿誤差 σ（度）：最大概似 */
  function fitSigma(records) {
    if (!records || records.length < 5) return null;
    var best = null, bestLL = -Infinity;
    for (var s = 0.04; s <= 0.8; s += 0.01) {
      var ll = 0;
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        var sig = s * (1 + 0.15 * Math.max(0, (r.d || 0.5) - 0.5));
        var p = erf((r.tol * DEG) / (sig * DEG * Math.SQRT2));
        p = Math.min(0.995, Math.max(0.005, p * (r.k || 1)));
        ll += r.made ? Math.log(p) : Math.log(1 - p);
      }
      if (ll > bestLL) { bestLL = ll; best = s; }
    }
    return Math.round(best * 100) / 100;
  }

  var api = { R: R, TABLES: TABLES, SKILL: SKILL, pockets: pockets, analyse: analyse, rankShots: rankShots,
    cuePath: cuePath, plan: plan, nextFrom: nextFrom, obReaches: obReaches, finalDirDeg: finalDirDeg, fitSigma: fitSigma, erf: erf, effHalf: effHalf, obDir: obDir };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Shot = api;
})(this);
