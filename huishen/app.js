/* 回神 0.5.0 — 最高原則（使用者 12/29）：工作空檔 5～20 分鐘，迅速回到當下、恢復平靜；不是破關，也不能老是同一兩個活動。不計分、不會失敗、不鎖關。 */
(function(){
'use strict';
var VER='0.5.0';
var Q=new URLSearchParams(location.search),TEST=Q.get('test')==='1',K=TEST?0.03:1;
function $(s,r){return (r||document).querySelector(s)}
function h(tag,a){var e=document.createElement(tag),k,i;if(a)for(k in a){if(k==='text')e.textContent=a[k];else if(k==='class')e.className=a[k];else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==='string'?document.createTextNode(c):c)}return e}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function now(){return performance.now()}

/* ---------- 圖示（自己畫的簡單線條）與感官顏色 ---------- */
var ICON={
 hand:'<path d="M9 12V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 11V9.5a1.5 1.5 0 0 1 3 0V12"/><path d="M15 12v-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.8a6 6 0 0 1-5-2.7L4.4 15a1.5 1.5 0 0 1 2.5-1.7L9 15.5"/>',
 drop:'<circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="9"/>',
 trace:'<path d="M4 17c3-9 6 3 9-4s4-6 7-6"/><circle cx="4" cy="17" r="1.4"/>',
 ear:'<path d="M7 9.5a5 5 0 0 1 10 0c0 3.2-3 4-3 7a3 3 0 0 1-5.6 1.5"/><path d="M10 9.8a2 2 0 0 1 4 0c0 1.2-1.2 1.6-1.6 2.6"/>',
 eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 touch:'<path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 12.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
 hold:'<rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M4.5 9v6M19.5 9v6M11 17.5h2"/>',
 breath:'<path d="M3 9h10a3 3 0 1 0-3-3"/><path d="M3 15h14a3 3 0 1 1-3 3"/><path d="M3 12h6"/>',
 mind:'<path d="M7.5 15.5a4.2 4.2 0 0 1 .4-8.4 5 5 0 0 1 9.4 1.2 3.7 3.7 0 0 1-.3 7.2z"/><circle cx="8" cy="19" r="1.1"/><circle cx="5.2" cy="21.3" r=".6"/>',
 count:'<path d="M5 7h2M5 12h2M5 17h2M10.5 7H19M10.5 12H19M10.5 17H19"/>',
 body:'<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7M7.5 11h9M12 15l-3 5.5M12 15l3 5.5"/>',
 cup:'<path d="M6 9h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z"/><path d="M16 10.5h1.5a2 2 0 0 1 0 4H16"/><path d="M9 4v2.5M12.5 4v2.5"/>',
 far:'<path d="M3 18.5l6-9 4 6 2.5-3.5 5.5 6.5z"/><circle cx="17" cy="6" r="1.8"/>',
 all:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="12" cy="12" r="1.2"/>'
};
function icon(n,size){var e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','0 0 24 24');e.setAttribute('width',size||22);e.setAttribute('height',size||22);e.setAttribute('fill','none');e.setAttribute('stroke','currentColor');e.setAttribute('stroke-width','1.8');e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-linejoin','round');e.setAttribute('aria-hidden','true');e.innerHTML=ICON[n]||ICON.all;return e}
var META={wipe:{s:'hand',i:'hand',n:'擦霧'},ripple:{s:'hand',i:'drop',n:'漣漪'},trace:{s:'hand',i:'trace',n:'描線'},listen:{s:'ear',i:'ear',n:'聽聲音'},find:{s:'eye',i:'eye',n:'找東西'},touch:{s:'touch',i:'touch',n:'摸一摸'},pulse:{s:'hold',i:'hold',n:'握著手機'},count:{s:'eye',i:'count',n:'數一數'},body:{s:'body',i:'body',n:'感覺身體'},sip:{s:'taste',i:'cup',n:'喝一口'},rest:{s:'rest',i:'far',n:'看遠方'},watch:{s:'mind',i:'mind',n:'看念頭'},breath:{s:'breath',i:'breath',n:'跟著呼吸'}};
function ci(a,size){var m=META[a]||{s:'hand',i:'all'},e=h('span',{class:'ci','data-s':m.s});e.appendChild(icon(m.i,size));return e}
function cssv(el,n){return getComputedStyle(el).getPropertyValue(n).trim()}

/* ---------- 紀錄（只存在這支手機） ---------- */
var KEY='huishen.v1',S={seen:[],days:{},total:0,breath:[],sound:true,qi:0,novib:false,ei:0,cnt:{},min:5,fav:{}};
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);for(var k0 in o)S[k0]=o[k0]}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
/* 震動：裝成 App 時走手機原生的震動（AndroidBridge），網頁版才用瀏覽器的。回傳 false＝確定震不了 */
var NB=(window.AndroidBridge&&window.AndroidBridge.pattern)?window.AndroidBridge:null;
function canVib(){return !!NB||!!navigator.vibrate}
function vibDo(p,strong){try{if(NB)return NB.pattern([0].concat(p).join(','),!!strong)!==false;if(navigator.vibrate)return navigator.vibrate(p)}catch(e){}return false}
function vibStop(){try{if(NB)NB.cancel();else if(navigator.vibrate)navigator.vibrate(0)}catch(e){}}
function vibInfo(){try{if(NB&&NB.info)return JSON.parse(NB.info())}catch(e){}return null}
function vib(p){vibDo(p,!!S.vstrong)}

/* ---------- 聲音（全部現場合成，不用下載檔案） ---------- */
var AC=null,master=null,bed=null;
function audio(){if(!S.sound)return null;try{if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();master=AC.createGain();master.gain.value=0.9;master.connect(AC.destination)}
  if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function noise(ctx,brown){var b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<d.length;i++){var w=Math.random()*2-1;if(brown){l=(l+0.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b}
function bedGraph(ctx,out){var a=ctx.createBufferSource();a.buffer=noise(ctx,false);a.loop=true;var hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1500;var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6500;var ga=ctx.createGain();ga.gain.value=0.07;
  var b=ctx.createBufferSource();b.buffer=noise(ctx,true);b.loop=true;var lb=ctx.createBiquadFilter();lb.type='lowpass';lb.frequency.value=500;var gb=ctx.createGain();gb.gain.value=0.22;
  var g=ctx.createGain();a.connect(hp);hp.connect(lp);lp.connect(ga);ga.connect(g);b.connect(lb);lb.connect(gb);gb.connect(g);g.connect(out);return {a:a,b:b,g:g}}
function startBed(){stopBed();if(!audio())return;var n=bedGraph(AC,master);n.g.gain.setValueAtTime(0,AC.currentTime);n.g.gain.linearRampToValueAtTime(1,AC.currentTime+1.5);n.a.start();n.b.start();bed=n}
function stopBed(fade){if(!bed||!AC)return;var n=bed,f=fade||0.3,t=AC.currentTime;bed=null;try{n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(0,t+f);n.a.stop(t+f+0.1);n.b.stop(t+f+0.1)}catch(e){}}
function tone(ctx,out,f,dur,vol,type,f2,at){var t=ctx.currentTime+(at||0),o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.05)}
var SND={
  bell:function(c,o){tone(c,o,660,2.6,0.32);tone(c,o,1821,1.6,0.08);tone(c,o,3564,0.8,0.03)},
  bird:function(c,o){tone(c,o,2600,0.1,0.22,'sine',3600,0);tone(c,o,2800,0.1,0.22,'sine',3800,0.17);tone(c,o,3000,0.12,0.22,'sine',4000,0.34)},
  drip:function(c,o){tone(c,o,1400,0.14,0.32,'sine',480);tone(c,o,900,0.16,0.12,'sine',420,0.13)},
  wood:function(c,o){tone(c,o,820,0.1,0.34,'triangle',600);tone(c,o,410,0.07,0.15,'sine',330)}
};
var NAME={bell:'鐘聲',bird:'鳥叫',drip:'水滴聲',wood:'敲木頭的聲音'};
function play(s){if(audio())SND[s](AC,master)}

var hs=window.__hs={cur:null,state:{},ver:VER,n:0,view:'home'};
/* ---------- 畫面切換 ---------- */
function show(id){hs.view=id;['home','play','end','path'].forEach(function(v){$('#'+v).classList.toggle('on',v===id)});window.scrollTo(0,0)}
var run=null,tok=0,timers=[],cleanFn=null;
function later(fn,ms){var id=setTimeout(fn,ms*K);timers.push(id);return id}
function cleanup(){tok++;timers.forEach(clearTimeout);timers=[];stopBed();vibStop();if(cleanFn){try{cleanFn()}catch(e){}cleanFn=null}}
function start(steps,meta){audio();run={steps:steps,i:0,meta:meta||{}};run.meta.acts=steps.map(function(x){return x.a});show('play');next()}
function elapsed(){return run&&run.timed?(now()-run.t0)/(TEST?K:1):0}
function next(){cleanup();if(!run)return;
  if(run.timed&&run.i>=run.steps.length){if(run.i>=3&&elapsed()>=run.target-20000){finish();return}run.steps.push(pickNext())}
  if(run.i>=run.steps.length){finish();return}
  var st=run.steps[run.i++],pd=$('#pd'),stage=$('#stage'),vk=vkey(st);if(run.i>(run.maxi||0)){run.maxi=run.i;S.cnt[vk]=(S.cnt[vk]||0)+1;save()}pd.innerHTML='';$('#back').style.visibility=run.i>1?'visible':'hidden';
  if(run.timed){var bar=h('i',{class:'bar'}),fill=h('b');fill.style.width=Math.min(100,Math.round(elapsed()/run.target*100))+'%';bar.appendChild(fill);pd.appendChild(bar)}
  else if(run.steps.length>1)run.steps.forEach(function(_,j){pd.appendChild(h('i',{class:j<run.i?'on':''}))});
  stage.innerHTML='';hs.cur=st.a;hs.state={};hs.n=(hs.n||0)+1;var me=META[st.a],bd=$('#badge');$('#play').setAttribute('data-s',me.s);bd.innerHTML='';bd.appendChild(icon(me.i,18));bd.appendChild(document.createTextNode(me.n));favSync();var my=tok;cleanFn=ACT[st.a](stage,st.p||{},function(){if(my!==tok)return;setTimeout(function(){if(my===tok)next()},350*K)})||null}
function vkey(st){var p=st.p||{};return st.a+':'+(p.what||p.part||p.theme||p.shape||(p.night!=null?(p.night?'夜':'日'):'')||(p.targets?p.targets.join('+'):'')||p.kind||p.label||p.obj||'')}
function leastOf(list){var m=Infinity,c=[];list.forEach(function(st){var n=S.cnt[vkey(st)]||0;if(n<m){m=n;c=[st]}else if(n===m)c.push(st)});return JSON.parse(JSON.stringify(pick(c)))}
function typeLeast(groups){var m=Infinity,c=[];groups.forEach(function(g){var n=0;g.forEach(function(st){n+=S.cnt[vkey(st)]||0});if(n<m){m=n;c=[g]}else if(n===m)c.push(g)});return leastOf(pick(c))}
function finish(){var m=run.meta;if(run.timed){m.mins=Math.max(1,Math.round(elapsed()/60000));m.acts=run.steps.map(function(x){return x.a})}run=null;S.total++;var d=today();S.days[d]=(S.days[d]||0)+1;var ks=Object.keys(S.days).sort();while(ks.length>60)delete S.days[ks.shift()];
  if(m.station!=null){S.stc=S.stc||{};S.stc[m.station]=(S.stc[m.station]||0)+1;if(S.seen.indexOf(m.station)<0)S.seen.push(m.station)}save();endView(m)}
function fkey(a){return a==='hold'?'pulse':a}
var HEART='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.3s-7.3-4.5-7.3-9.8A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.3 2.5c0 5.3-7.3 9.8-7.3 9.8z" fill="FILL" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
function heart(on){return HEART.replace('FILL',on?'currentColor':'none')}
function favSync(){var b=$('#fav'),k=fkey(hs.cur),on=!!(S.fav&&S.fav[k]);b.innerHTML=heart(on);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'已在我的最愛，按一下移除':'加到我的最愛')}
function favToggle(k){S.fav=S.fav||{};if(S.fav[k])delete S.fav[k];else S.fav[k]=now();save();return !!S.fav[k]}
function favList(){return SINGLE.filter(function(s){return S.fav&&S.fav[s[2]]})}
function quit(){cleanup();if(run&&run.timed&&(run.maxi||0)>=2){if(run.maxi===run.steps.length)run.steps.pop();finish();return}run=null;home()}
function redo(){if(!run)return;run.i=Math.max(0,run.i-1);next()}
function back(){if(!run||run.i<2)return;run.i-=2;next()}

/* ---------- 活動一：擦霧（手） ---------- */
function hills(x,W,H,y0,amp,col,ph){x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(var i=0;i<=W;i+=6)x.lineTo(i,y0+Math.sin(i/W*Math.PI*2*1.3+ph)*amp+Math.sin(i/W*9+ph*2)*amp*0.25);x.lineTo(W,H);x.closePath();x.fill()}
function sky(x,W,H,a,b){var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)}
function disc(x,cx,cy,r,col){x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
function tree(x,cx,by,s,col){x.fillStyle='#6B4F3A';x.fillRect(cx-s*0.07,by-s*0.5,s*0.14,s*0.5);disc(x,cx,by-s*0.75,s*0.38,col);disc(x,cx-s*0.25,by-s*0.55,s*0.26,col);disc(x,cx+s*0.25,by-s*0.55,s*0.26,col)}
function drawScene(x,W,H,th){
  if(th==='海'){sky(x,W,H*0.6,'#F7C9A0','#FBE9D2');disc(x,W*0.68,H*0.42,W*0.13,'#F6A65B');
    x.fillStyle='#3E86A6';x.fillRect(0,H*0.5,W,H*0.5);x.fillStyle='#5BA3BF';x.fillRect(0,H*0.5,W,H*0.07);
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;for(var i=0;i<7;i++){var y=H*(0.6+i*0.045),s=W*(0.1+((i*37)%50)/100);x.beginPath();x.moveTo(s,y);x.lineTo(s+W*0.22,y);x.stroke()}
    x.fillStyle='#FFFDF8';x.beginPath();x.moveTo(W*0.3,H*0.56);x.lineTo(W*0.3,H*0.42);x.lineTo(W*0.4,H*0.56);x.closePath();x.fill();x.fillStyle='#7A4B32';x.fillRect(W*0.24,H*0.56,W*0.2,H*0.018);
    hills(x,W,H,H*0.9,H*0.02,'#EAD7B0',1)}
  else if(th==='夜'){sky(x,W,H,'#1B2A4A','#3A4B73');disc(x,W*0.72,H*0.2,W*0.1,'#F6EDC8');disc(x,W*0.76,H*0.185,W*0.085,'#22335A');
    x.fillStyle='#F6EDC8';for(var j=0;j<26;j++)disc(x,(j*97%100)/100*W,(j*53%55)/100*H,(j%3)+1,'rgba(246,237,200,'+(0.5+(j%4)*0.12)+')');
    hills(x,W,H,H*0.68,H*0.05,'#22304C',0.4);hills(x,W,H,H*0.8,H*0.04,'#17223A',2);
    x.fillStyle='#2C3A57';x.fillRect(W*0.2,H*0.7,W*0.22,H*0.14);x.beginPath();x.moveTo(W*0.17,H*0.7);x.lineTo(W*0.31,H*0.61);x.lineTo(W*0.45,H*0.7);x.closePath();x.fill();x.fillStyle='#F7C873';x.fillRect(W*0.27,H*0.75,W*0.07,H*0.05)}
  else if(th==='田'){sky(x,W,H*0.55,'#A9D4EC','#E4F1F5');disc(x,W*0.25,H*0.16,W*0.07,'#fff');disc(x,W*0.33,H*0.15,W*0.09,'#fff');disc(x,W*0.42,H*0.17,W*0.06,'#fff');
    hills(x,W,H,H*0.46,H*0.04,'#8FB8A6',0.8);x.fillStyle='#7DB56A';x.fillRect(0,H*0.52,W,H*0.48);
    x.strokeStyle='#5E9A4E';x.lineWidth=3;for(var r=0;r<9;r++){x.beginPath();x.moveTo(W*0.5+(r-4)*W*0.02,H*0.52);x.lineTo(W*0.5+(r-4)*W*0.2,H);x.stroke()}
    x.fillStyle='#fff';x.beginPath();x.ellipse(W*0.7,H*0.7,W*0.05,H*0.016,0,0,7);x.fill();x.fillRect(W*0.735,H*0.66,W*0.008,H*0.04);disc(x,W*0.742,H*0.655,W*0.012,'#fff');x.fillStyle='#444';x.fillRect(W*0.69,H*0.71,W*0.004,H*0.04);x.fillRect(W*0.71,H*0.71,W*0.004,H*0.04)}
  else{sky(x,W,H,'#CFE6EE','#F6EAD6');disc(x,W*0.72,H*0.22,W*0.1,'#F4B66C');hills(x,W,H,H*0.5,H*0.07,'#9DBFAA',0.2);hills(x,W,H,H*0.63,H*0.06,'#6E9E86',1.7);hills(x,W,H,H*0.78,H*0.04,'#48796A',3.1);
    tree(x,W*0.22,H*0.86,W*0.2,'#2F5E50');tree(x,W*0.8,H*0.9,W*0.16,'#376B5A')}
}
function drawFog(x,W,H){var col=getComputedStyle(document.documentElement).getPropertyValue('--fog').trim()||'#E3E8E8';x.globalCompositeOperation='source-over';x.fillStyle=col;x.fillRect(0,0,W,H);
  for(var i=0;i<14;i++){x.fillStyle='rgba(255,255,255,0.06)';x.beginPath();x.arc((i*61%100)/100*W,(i*37%100)/100*H,W*(0.12+(i%4)*0.04),0,7);x.fill()}}
var ACT={};
var GOOD={count:'你剛剛一個一個地看過了。\n這就是回到當下。',body:'感覺到了。\n你的身體一直都在這裡。',sip:'喝到了。\n你剛剛真的嚐到了它。',rest:'回來了。\n你的眼睛剛剛休息了一下。',ripple:'水面平靜了。\n你剛剛一直看著它。',trace:'走完了。\n你的手指剛剛很慢、很穩。',wipe:'看見了。\n你剛剛靠手指的感覺，慢慢把它擦完了。',listen:'都聽見了。\n你的耳朵剛剛一直在這裡。',find:'你剛剛真的看見它了。\n這就是回到當下。',found:'都找到了。\n你的眼睛剛剛一直在這裡。',touch:'感覺到了。\n你的手剛剛一直在這裡。',pulse:'感覺到了。\n你的注意力剛剛就在手上。',hold:'你剛剛一直握著它、感覺它。\n這樣就是在當下。'};
var READ=2800;
ACT.wipe=function(root,p,done){
  var lim=p.strict?0.32:0.5,say=h('p',{class:'say',text:p.strict?'這一次，再慢一點點，把霧擦掉':'用一根手指，慢慢把霧擦掉'}),box=h('div',{class:'scene'}),c1=h('canvas'),c2=h('canvas',{class:'fog',role:'img','aria-label':'起霧的窗，用手指慢慢擦'}),hint=h('p',{class:'hint',text:' '});
  box.appendChild(c1);box.appendChild(c2);root.appendChild(say);root.appendChild(box);root.appendChild(hint);
  var r=box.getBoundingClientRect(),W=Math.max(120,Math.round(r.width)),H=Math.max(150,Math.round(r.height)),d=Math.min(2,window.devicePixelRatio||1);
  [c1,c2].forEach(function(c){c.width=W*d;c.height=H*d});
  var x1=c1.getContext('2d');x1.scale(d,d);drawScene(x1,W,H,p.theme||'山');var x2=c2.getContext('2d');x2.scale(d,d);drawFog(x2,W,H);
  var CO=10,RO=Math.round(10*H/W),cells=new Uint8Array(CO*RO),got=0,R=W*0.13,last=null,fin=false,lastHint=0;
  function mark(x,y){for(var cy=0;cy<RO;cy++)for(var cx=0;cx<CO;cx++){var i=cy*CO+cx;if(cells[i])continue;var px=(cx+0.5)/CO*W,py=(cy+0.5)/RO*H;if((px-x)*(px-x)+(py-y)*(py-y)<=R*R){cells[i]=1;got++}}}
  function erase(x,y,a){x2.globalCompositeOperation='destination-out';var g=x2.createRadialGradient(x,y,R*0.35,x,y,R*1.1);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');x2.fillStyle=g;x2.beginPath();x2.arc(x,y,R*1.1,0,7);x2.fill()}
  function pos(e){var b=c2.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top,t:now()}}
  function end(){if(fin)return;fin=true;c2.style.opacity=0;say.textContent=GOOD.wipe;hint.textContent=' ';vib(20);later(done,READ)}
  c2.addEventListener('pointerdown',function(e){e.preventDefault();try{c2.setPointerCapture(e.pointerId)}catch(x){}last=pos(e);if(!fin){erase(last.x,last.y,0.9);mark(last.x,last.y);if(hint.textContent.indexOf('放')>0)hint.textContent=' ';hs.state.got=got/cells.length;if(got/cells.length>=0.8)end()}});
  c2.addEventListener('pointermove',function(e){if(fin||!last)return;var q=pos(e),dx=q.x-last.x,dy=q.y-last.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<1)return;var v=dist/Math.max(1,q.t-last.t)*(360/W),slow=v<lim,n=Math.max(1,Math.ceil(dist/(R*0.4)));
    for(var i=1;i<=n;i++){var px=last.x+dx*i/n,py=last.y+dy*i/n;erase(px,py,slow?0.9:0.06);if(slow)mark(px,py)}
    if(!slow&&q.t-lastHint>2500){hint.textContent='慢一點，霧才擦得掉';lastHint=q.t}else if(slow&&q.t-lastHint>1500&&hint.textContent!==' ')hint.textContent=' ';
    last=q;hs.state.got=got/cells.length;if(got/cells.length>=0.8)end()});
  ['pointerup','pointercancel'].forEach(function(t){c2.addEventListener(t,function(){last=null})});
  later(function(){if(!got)hint.textContent='把手指放上去，慢慢移動'},7000);
  hs.state={W:W,H:H,got:0};
};

/* ---------- 活動：漣漪（手＋眼）。點一下水面，等它平靜再點下一下 ---------- */
function sizeCanvas(box,cs){var r=box.getBoundingClientRect(),W=Math.max(120,Math.round(r.width)),H=Math.max(150,Math.round(r.height)),d=Math.min(2,window.devicePixelRatio||1);cs.forEach(function(c){c.width=W*d;c.height=H*d});return {W:W,H:H,d:d}}
ACT.ripple=function(root,p,done){
  var need=p.need||5,count=0,rip=[],lastT=-1e9,WAIT=2600*(TEST?K:1),LIFE=3400*(TEST?K*3:1),fin=false,raf=0,night=!!p.night;
  var say=h('p',{class:'say',text:'輕輕點一下水面，\n看漣漪散開。'}),box=h('div',{class:'scene'}),c=h('canvas',{class:'fog',role:'img','aria-label':'水面，點一下會有漣漪'}),dots=dotsEl();
  box.appendChild(c);root.appendChild(say);root.appendChild(box);root.appendChild(dots);dots.set(need,0);
  var z=sizeCanvas(box,[c]),W=z.W,H=z.H,x=c.getContext('2d');x.scale(z.d,z.d);
  function calm(){return now()-lastT>WAIT}
  function pad(cx,cy,r,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=night?'#2E5B4A':'#5FA56B';x.beginPath();x.moveTo(0,0);x.arc(0,0,r,0.35,Math.PI*2-0.1);x.closePath();x.fill();x.restore()}
  function draw(){var t=now(),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,night?'#243B60':'#8CC3D2');g.addColorStop(1,night?'#14233F':'#4C8FA9');x.fillStyle=g;x.fillRect(0,0,W,H);
    if(night){x.fillStyle='rgba(246,237,200,.85)';x.beginPath();x.arc(W*0.72,H*0.2,W*0.07,0,7);x.fill();x.fillStyle='rgba(246,237,200,.18)';x.fillRect(W*0.66,H*0.3,W*0.12,H*0.5)}
    pad(W*0.2,H*0.24,W*0.09,0.6);pad(W*0.8,H*0.62,W*0.11,2.4);pad(W*0.3,H*0.82,W*0.075,4.1);pad(W*0.66,H*0.12,W*0.05,1.2);
    rip=rip.filter(function(r){return t-r.t<r.life});
    rip.forEach(function(r){var a=(t-r.t)/r.life;for(var k=0;k<3;k++){var rad=a*W*0.6-k*W*0.07;if(rad<=0)continue;x.strokeStyle='rgba(255,255,255,'+((1-a)*0.75*r.a).toFixed(3)+')';x.lineWidth=2.5;x.beginPath();x.arc(r.x,r.y,rad,0,7);x.stroke()}});
    hs.state.calm=calm();hs.state.count=count;
    if(!fin&&count>=need&&calm()){fin=true;say.textContent=GOOD.ripple;later(done,READ)}
    raf=requestAnimationFrame(draw)}
  c.addEventListener('pointerdown',function(e){e.preventDefault();if(fin||count>=need)return;var b=c.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;
    if(calm()){count++;lastT=now();rip.push({x:px,y:py,t:now(),life:LIFE,a:1});play('drip');vib(12);dots.set(need,count);say.textContent=count<need?'等它慢慢平靜，\n再點下一下。':'看著它散開……'}
    else{rip.push({x:px,y:py,t:now(),life:Math.min(LIFE,900),a:0.3});say.textContent='不急。\n等水面平靜，再點下一下。'}});
  hs.state={count:0,calm:true};draw();
  return function(){cancelAnimationFrame(raf)};
};

/* ---------- 活動：描線（手）。沿著沙地上的線慢慢走 ---------- */
ACT.trace=function(root,p,done){
  var shape=p.shape||'circle',lim=0.5,say=h('p',{class:'say',text:'用一根手指，\n慢慢沿著線走。'}),box=h('div',{class:'scene'}),c=h('canvas',{class:'fog',role:'img','aria-label':'沙地上的一條線，用手指慢慢沿著走'}),hint=h('p',{class:'hint',text:'從圓圈那裡開始'});
  box.appendChild(c);root.appendChild(say);root.appendChild(box);root.appendChild(hint);
  var z=sizeCanvas(box,[c]),W=z.W,H=z.H,x=c.getContext('2d');x.scale(z.d,z.d);
  var N=200,pts=[],i,u,a,r;for(i=0;i<=N;i++){u=i/N;
    if(shape==='wave')pts.push([W*(0.13+0.74*u),H*0.5+Math.sin(u*Math.PI*3)*H*0.24]);
    else if(shape==='spiral'){a=u*Math.PI*4.5-Math.PI/2;r=W*(0.05+0.31*u);pts.push([W/2+Math.cos(a)*r,H/2+Math.sin(a)*r])}
    else{a=u*Math.PI*2-Math.PI/2;pts.push([W/2+Math.cos(a)*W*0.34,H/2+Math.sin(a)*W*0.34])}}
  var prog=0,last=null,fin=false,tol=W*0.14,lastHint=0,ac=cssv(box,'--ac')||'#2F7D74',sand=cssv(box,'--sand')||'#EADFC8',sand2=cssv(box,'--sand2')||'#C8B48E';
  function line(to,w,col,dash){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.setLineDash(dash||[]);x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(var j=1;j<=to;j++)x.lineTo(pts[j][0],pts[j][1]);x.stroke();x.setLineDash([])}
  function draw(){x.fillStyle=sand;x.fillRect(0,0,W,H);x.strokeStyle=sand2;x.globalAlpha=0.28;x.lineWidth=1.5;for(var k=1;k<12;k++){x.beginPath();for(var q=0;q<=W;q+=8){var yy=H*k/12+Math.sin(q/W*6+k)*3;q?x.lineTo(q,yy):x.moveTo(q,yy)}x.stroke()}x.globalAlpha=1;
    line(N,5,sand2,[1,13]);if(prog>0)line(prog,11,ac);
    if(!fin){x.fillStyle=sand;x.strokeStyle=ac;x.lineWidth=4;x.beginPath();x.arc(pts[prog][0],pts[prog][1],13,0,7);x.fill();x.stroke()}}
  function adv(q,slow){var best=-1;for(var j=prog;j<=Math.min(N,prog+16);j++){var dx=pts[j][0]-q.x,dy=pts[j][1]-q.y;if(dx*dx+dy*dy<=tol*tol)best=j}
    if(best>prog&&slow){prog=best;hs.state.prog=prog;draw();if(prog>=N){fin=true;draw();say.textContent=GOOD.trace;hint.textContent=' ';vib(20);later(done,READ)}}
    return best>=0}
  function pos(e){var b=c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top,t:now()}}
  c.addEventListener('pointerdown',function(e){e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}last=pos(e);if(fin)return;hint.textContent=adv(last,true)?' ':'從圓圈那裡開始'});
  c.addEventListener('pointermove',function(e){if(fin||!last)return;var q=pos(e),dx=q.x-last.x,dy=q.y-last.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<1)return;var slow=dist/Math.max(1,q.t-last.t)*(360/W)<lim,on=adv(q,slow);
    if(on&&!slow&&q.t-lastHint>2500){hint.textContent='慢一點，線才會留下來';lastHint=q.t}else if(!on&&q.t-lastHint>2500){hint.textContent='回到圓圈那裡，接著走';lastHint=q.t}else if(on&&slow&&q.t-lastHint>1500)hint.textContent=' ';
    last=q});
  ['pointerup','pointercancel'].forEach(function(t){c.addEventListener(t,function(){last=null})});
  hs.state={pts:pts,prog:0,N:N};draw();
};

/* ---------- 活動二：聽（耳） ---------- */
function zone(label,ic){var z=h('button',{class:'zone',type:'button'},h('span',{class:'rp'}),h('span',{class:'zt',text:label}));if(ic){var zi=h('span',{class:'zi'});zi.appendChild(icon(ic,30));z.insertBefore(zi,z.lastChild)}
  z.ripple=function(big){var r=z.firstChild;r.className='rp';void r.offsetWidth;r.className='rp '+(big?'a':'b')};z.label=function(t){z.lastChild.textContent=t};return z}
function dotsEl(){var d=h('div',{class:'dots','aria-hidden':'true'});d.set=function(n,k){d.innerHTML='';for(var i=0;i<n;i++)d.appendChild(h('i',{class:i<k?'on':''}))};return d}
ACT.listen=function(root,p,done){
  var targets=p.targets||['bell'],need=p.need||3,real=p.real==null?2:p.real,ti=0,hits=0,played=0,since=0,lastT=-1e9,claimed=true,phase=0,lastTap=-1e9,rn=0,gen=0;
  var say=h('p',{class:'say'}),z=zone('聽到就點','ear'),dots=dotsEl(),alt=h('button',{class:'link',type:'button',text:'手機沒有聲音？'}),note=h('p',{class:'hint',text:'手機的媒體音量要打開'});
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(note);root.appendChild(alt);
  function p1(){if(!audio()){p2();return}phase=1;say.textContent='雨聲裡，聽到「'+NAME[targets[ti]]+'」就點一下';dots.set(need,0);startBed();loop()}
  function loop(){var g=gen;later(function(){if(phase!==1||g!==gen)return;var isT=since>=2||Math.random()<0.5,others=Object.keys(SND).filter(function(s){return s!==targets[ti]}),s=isT?targets[ti]:pick(others);play(s);
      if(isT){lastT=now();claimed=false;played++;since=0}else since++;hs.state.last=s;hs.state.claimed=claimed;hs.state.target=targets[ti];
      if(played>=need*3)later(function(){advance(g)},3200);else loop()},2400+Math.random()*2600)}
  function advance(g){if(g!==gen||phase<1||phase>=2)return;gen++;phase=1;
    if(ti<targets.length-1){ti++;hits=0;played=0;since=0;claimed=true;hs.state.claimed=true;say.textContent='好。現在換聽「'+NAME[targets[ti]]+'」';dots.set(need,0);loop()}else p2()}
  function p2(){gen++;phase=2;stopBed(1.5);hs.state.phase=2;if(!real){alt.style.visibility='hidden';note.textContent=' ';phase=3;say.textContent=GOOD.listen;later(done,READ);return}
    say.textContent=(AC&&S.sound?'手機現在不出聲了。\n':'')+'換聽你身邊真正的聲音，\n聽到一個就點一下。';note.textContent='冷氣、車聲、說話聲、自己的呼吸，都算';alt.textContent='現在很安靜，聽不到';z.label('聽到了');dots.set(real,0)}
  z.addEventListener('click',function(){var t=now();
    if(phase===1){if(!claimed&&t-lastT<3500){claimed=true;hits++;hs.state.claimed=true;z.ripple(true);vib(15);dots.set(need,hits);if(hits>=need){var g=gen;phase=1.5;later(function(){advance(g)},1200)}}else z.ripple(false)}
    else if(phase===2){if(t-lastTap<(TEST?0:1200))return;lastTap=t;rn++;z.ripple(true);vib(15);dots.set(real,rn);
      if(rn>=real){phase=3;say.textContent=GOOD.listen;later(done,READ)}else say.textContent=rn===1?'再聽一個身邊的聲音，\n遠一點的。':'再一個身邊的聲音，\n最小聲的。'}});
  alt.addEventListener('click',function(){if(phase<2)p2();else if(phase===2){phase=3;alt.style.visibility='hidden';note.textContent=' ';say.textContent='安靜也是聽見的一種。\n你的耳朵剛剛一直在這裡。';later(done,READ)}});
  function vis(){if(!document.hidden&&phase>=1&&phase<2&&!bed)startBed()}
  document.addEventListener('visibilitychange',vis);
  hs.state={phase:1,claimed:true};p1();
  return function(){document.removeEventListener('visibilitychange',vis)};
};

/* ---------- 活動三：找（眼）／活動四：摸（皮膚） ---------- */
function ask(root,say,qs,cb){if(!qs.length){cb();return}var box=h('div',{class:'opts'});root.appendChild(box);var i=0;
  function one(){if(i>=qs.length){box.remove();cb();return}var q=qs[i++];say.textContent=q[0];box.innerHTML='';box.className='opts'+(q[1].length===3?' one':'');
    q[1].forEach(function(t){box.appendChild(h('button',{type:'button',text:t,onclick:function(){vib(10);one()}}))})}
  one()}
ACT.find=function(root,p,done){
  var n=p.n||3,k=0,lastTap=-1e9,label=p.label||('找 '+n+' 個'+p.kind+'的東西');
  var CW={'藍色':'#3B82C4','紅色':'#D2493F','綠色':'#3E9B57','黃色':'#E2B93B','白色':'#F7F7F2','黑色':'#2A2A2A'},cw=CW[p.kind||p.sw];
  var say=h('p',{class:'say',text:'抬頭看看四周。\n'+label+'。'}),z=zone('找到了',cw?null:'eye'),dots=dotsEl(),hint=h('p',{class:'hint',text:n>1?'找到一個，點一下':'找到了，點一下'});if(cw){var sd=h('span',{class:'swdot'});sd.style.setProperty('--sw',cw);z.insertBefore(sd,z.lastChild)}
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(hint);dots.set(n,0);
  var qs=p.qs||[['挑其中一個，多看兩眼。\n它的形狀比較像——',['圓的','方的','長長的','說不上來']],['它離你——',['伸手就摸得到','走幾步才到','很遠']]];
  z.addEventListener('click',function(){var t=now();if(k>=n||t-lastTap<(TEST?0:500))return;lastTap=t;k++;z.ripple(true);vib(15);dots.set(n,k);
    if(k>=n)later(function(){z.remove();dots.remove();hint.remove();ask(root,say,qs,function(){say.textContent=qs.length?GOOD.find:GOOD.found;later(done,READ)})},700)});
};
ACT.touch=function(root,p,done){
  var say=h('p',{class:'say',text:'伸手摸摸'+(p.obj||'身邊的一樣東西')+'。'}),b=h('button',{class:'btn',type:'button',text:'摸到了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();vib(10);ask(root,say,[['它是——',['涼的','暖的','差不多']],['它是——',['粗粗的','滑滑的','中間']],['它是——',['硬的','軟的']]],function(){
    say.textContent='再摸三秒。\n什麼都不用想，只是感覺它。';var ring=h('div',{class:'ring3'});root.appendChild(ring);later(function(){ring.remove();say.textContent=GOOD.touch;later(done,READ)},3200)})});
};

/* ---------- 數一數（眼）／感覺身體／喝一口／看遠方：都是離開螢幕、回到身邊的活動 ---------- */
function ringFor(root,sec){var r=h('div',{class:'ring3'});r.style.animationDuration=(sec*(TEST?K:1))+'s';root.appendChild(r);return r}
ACT.count=function(root,p,done){var say=h('p',{class:'say'});root.appendChild(say);
  ask(root,say,[['抬頭看看四周。\n你看得到幾'+p.what+'？',['一個也沒有','1～2','3～5','更多']]],function(){say.textContent='再慢慢看一遍，\n一個一個看。';var r=ringFor(root,4);later(function(){r.remove();say.textContent=GOOD.count;later(done,READ)},4200)})};
var BODY={
 '腳底':[['感覺一下你的腳底。\n它們現在——',['踩在地上','在鞋子裡','懸空著']],'腳趾輕輕動一動，\n感覺它們。'],
 '肩膀':[['感覺一下你的肩膀。\n它們現在——',['鬆鬆的','有點緊','很緊']],'讓肩膀往下沉一點點，\n感覺那個重量。'],
 '手掌':[['把手掌打開，再握起來。\n手心現在——',['暖暖的','涼涼的','有點濕']],'再慢慢開合一次，\n感覺每一根手指。'],
 '背':[['感覺一下你的背。\n它現在——',['靠著椅背','挺直著','有點駝']],'感覺椅子或地板，\n正在托著你。'],
 '臉':[['感覺一下額頭和下巴。\n它們現在——',['放鬆的','有點用力','很緊']],'讓下巴鬆開一點點，\n牙齒不用咬著。']};
ACT.body=function(root,p,done){var b=BODY[p.part]||BODY['腳底'],say=h('p',{class:'say'});root.appendChild(say);
  ask(root,say,[b[0]],function(){say.textContent=b[1];var r=ringFor(root,5);later(function(){r.remove();say.textContent=GOOD.body;later(done,READ)},5200)})};
ACT.sip=function(root,p,done){var say=h('p',{class:'say',text:'手邊有水或飲料嗎？'}),box=h('div',{class:'opts'});root.appendChild(say);root.appendChild(box);
  box.appendChild(h('button',{type:'button',text:'有',onclick:function(){box.remove();ask(root,say,[['拿起杯子。\n它在手裡——',['冰冰的','溫溫的','燙燙的']],['喝一小口，先含著。\n它的味道——',['沒什麼味道','甜甜的','苦苦的','其他']]],function(){say.textContent='慢慢吞下去，\n感覺它往下走。';var r=ringFor(root,4);later(function(){r.remove();say.textContent=GOOD.sip;later(done,READ)},4200)})}}));
  box.appendChild(h('button',{type:'button',text:'沒有',onclick:function(){root.innerHTML='';ACT.touch(root,{obj:'離你最近的一樣東西'},done)}}))};
ACT.rest=function(root,p,done){var fin=false,say=h('p',{class:'say',text:'把視線離開螢幕。\n'+(p.what||'看看離你最遠的地方')+'，20 秒。'});root.appendChild(say);var r=ringFor(root,20),b=h('button',{class:'btn q',type:'button',text:'好了'});root.appendChild(b);
  function end(bell){if(fin)return;fin=true;r.remove();b.remove();if(bell){play('bell');vib(60)}say.textContent=GOOD.rest;later(done,READ)}
  b.addEventListener('click',function(){end(false)});later(function(){end(true)},20000)};

/* ---------- 看念頭：10 秒只做一件事，再回頭看有沒有念頭自己冒出來。有、沒有、不確定都對，沒有失敗 ---------- */
ACT.watch=function(root,p,done){
  var what=p.what||'只看著這個圓點',say=h('p',{class:'say',text:'接下來 10 秒，\n'+what+'。'}),hint=h('p',{class:'hint',text:'有念頭冒出來也沒關係，注意到就好'}),dot=h('div',{class:'wdot'}),b=h('button',{class:'btn',type:'button',text:'開始'});
  root.appendChild(say);root.appendChild(dot);root.appendChild(hint);root.appendChild(b);
  function tell(lines,i){say.textContent=lines[i];if(i<lines.length-1)later(function(){tell(lines,i+1)},READ+400);else later(done,READ+400)}
  b.addEventListener('click',function(){b.remove();hint.textContent=' ';dot.classList.add('go');dot.style.animationDuration=(10*(TEST?K:1))+'s';
    later(function(){dot.remove();hint.remove();play('drip');vib(30);
      var box=h('div',{class:'opts one'});say.textContent='10 秒到了。\n剛剛有別的念頭冒出來嗎？';root.appendChild(box);
      function opt(t,fn){box.appendChild(h('button',{type:'button',text:t,onclick:function(){box.remove();fn()}}))}
      opt('有',function(){ask(root,say,[['那個念頭比較像——',['過去的事','等一下的事','身邊的東西','說不上來']]],function(){tell(['它是自己冒出來的，\n不是你叫它來的。','念頭會來，也會走。\n你是看見它的那個人。'],0)})});
      opt('沒有',function(){tell(['這 10 秒，你就在這裡。','念頭沒來的時候，\n你還是你。'],0)});
      opt('不確定',function(){tell(['沒關係。\n光是回頭看一眼，就是在當下了。'],0)})},10000)});
};
var WATCHES=['只看著這個圓點','只聽著身邊的聲音','只感覺你的腳底','心裡慢慢從 1 數到 10'].map(function(w){return {a:'watch',p:{what:w}}});

/* ---------- 活動五：震動（不考試，只是感覺） ---------- */
ACT.hold=function(root,p,done){
  var say=h('p',{class:'say',text:'把手機握在手裡，\n像握著一顆石頭。'}),b=h('button',{class:'btn',type:'button',text:'握好了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();ask(root,say,[['它在你手裡——',['涼涼的','溫溫的','差不多']],['它的重量——',['比想像的重','比想像的輕','剛剛好']],['用拇指摸摸它的邊緣。\n邊緣是——',['圓圓的','有稜角','說不上來']]],function(){
    say.textContent='再握三秒。\n只是感覺它的重量。';var ring=h('div',{class:'ring3'});root.appendChild(ring);later(function(){ring.remove();say.textContent=GOOD.hold;later(done,READ)},3200)})});
};
ACT.pulse=function(root,p,done){
  if(!canVib()||S.novib)return ACT.hold(root,p,done);
  var say=h('p',{class:'say',text:'把手機握在手裡。\n它會震幾下，只要感覺它。'}),b=h('button',{class:'btn',type:'button',text:'準備好了'}),strong=!!S.vstrong,triedStrong=strong;root.appendChild(say);root.appendChild(b);
  function why(){var f=vibInfo();if(!f)return '有些手機或瀏覽器不會震動，';if(!f.has)return '這支手機沒有震動的功能，';if(f.saver)return '手機開著省電模式，可能把震動關掉了，';return '這支手機現在震不起來，';}
  function toHold(){S.novib=true;save();cleanupTimers();root.innerHTML='';var q=h('p',{class:'say',text:'沒關係。\n'+why()+'\n我們改用手來感覺。'});root.appendChild(q);later(function(){root.innerHTML='';ACT.hold(root,p,done)},3400)}
  function none(){if(NB&&!triedStrong){triedStrong=true;strong=true;var old=root.querySelector('.opts');if(old)old.remove();say.textContent='換一種比較強的方式，\n再震一次。';later(go,1600);return}toHold()}
  function go(){var n=3+Math.floor(Math.random()*3),pat=[1,700],tot=701,ok=false;for(var i=0;i<n;i++){var g=650+Math.round(Math.random()*500);pat.push(NB?420:280);tot+=NB?420:280;if(i<n-1){pat.push(g);tot+=g}}
    hs.state.n=n;hs.state.pat=pat;hs.state.strong=strong;ok=vibDo(pat,strong);hs.state.ok=ok;
    if(ok===false){toHold();return}
    b.remove();var old=root.querySelector('.opts');if(old)old.remove();say.textContent='閉上眼睛也可以……';
    later(function(){say.textContent='震完了。\n有感覺到震動嗎？';var box=h('div',{class:'opts one'});root.appendChild(box);
      box.appendChild(h('button',{type:'button',text:'有，感覺到了',onclick:function(){box.remove();if(strong&&!S.vstrong){S.vstrong=true;save()}say.textContent=GOOD.pulse;later(done,READ)}}));
      box.appendChild(h('button',{type:'button',text:'再震一次',onclick:function(){go()}}));
      box.appendChild(h('button',{type:'button',text:'沒有感覺到',onclick:none}))},(TEST?150:tot+600)/K)}
  b.addEventListener('click',go);
};
function cleanupTimers(){timers.forEach(clearTimeout);timers=[];vibStop()}

/* ---------- 活動六：跟著呼吸（自選；右吸左呼） ---------- */
ACT.breath=function(root,p,done){
  var say=h('p',{class:'say',text:'吸氣時按住右邊，\n呼氣時按住左邊'}),hint=h('p',{class:'hint',text:'照平常的呼吸就好。覺得悶就放手，改做別的。'});
  var L=h('button',{class:'pad',type:'button','aria-label':'呼氣，按住',text:'呼氣'}),R=h('button',{class:'pad',type:'button','aria-label':'吸氣，按住',text:'吸氣'}),pads=h('div',{class:'pads'},L,R),endB=h('button',{class:'btn q',type:'button',text:'結束'});
  root.appendChild(say);root.appendChild(pads);root.appendChild(hint);root.appendChild(endB);
  var segs=[],cur=null,GAP=6000,map={L:L,R:R};
  function stop(){if(!cur)return;var e=now();if(e-cur.s>=(TEST?5:250))segs.push({k:cur.k,s:cur.s,e:e});map[cur.k].classList.remove('on');cur=null}
  function begin(k,id){if(cur&&cur.k===k)return;stop();cur={k:k,s:now(),id:id};map[k].classList.add('on');hs.state.segs=segs.length}
  Object.keys(map).forEach(function(k){var b=map[k];
    b.addEventListener('pointerdown',function(e){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}begin(k,e.pointerId)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){b.addEventListener(t,function(e){if(cur&&cur.id===e.pointerId)stop()})});
    b.addEventListener('contextmenu',function(e){e.preventDefault()});
    b.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();begin(k,'key')}});
    b.addEventListener('keyup',function(){if(cur&&cur.id==='key')stop()})});
  function avg(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:0}
  endB.addEventListener('click',function(){stop();var I=[],O=[],G=[],n=0,back=0,gap=GAP;
    segs.forEach(function(s,x){(s.k==='R'?I:O).push(s.e-s.s);if(x){var q=segs[x-1],d=s.s-q.e;if(d>gap)back++;else G.push(d);if(s.k==='L'&&q.k==='R'&&d<=gap)n++}});
    if(!n){done();return}
    var i=avg(I),o=avg(O),bpm=60000/(i+o+2*avg(G)),rec={d:today(),t:new Date().toTimeString().slice(0,5),n:n,bpm:+bpm.toFixed(1),i:+(i/1000).toFixed(1),o:+(o/1000).toFixed(1),back:back};
    S.breath.unshift(rec);S.breath=S.breath.slice(0,30);save();root.innerHTML='';
    root.appendChild(h('p',{class:'say',text:back?'中間離開了 '+back+' 次，\n也回來了 '+back+' 次。':'你剛剛陪著自己的呼吸，注意力就在這裡。\n數字沒有好壞，只是紀錄。'}));
    function met(a,b){return h('div',{class:'met'},h('span',{text:a}),h('b',{text:b}))}
    root.appendChild(h('div',{class:'mets'},met('完整呼吸',rec.n+' 次'),met('每分鐘約',rec.bpm.toFixed(1)+' 次'),met('平均吸氣',rec.i.toFixed(1)+' 秒'),met('平均呼氣',rec.o.toFixed(1)+' 秒')));
    if(S.breath.length>1){var ul=h('ul',{class:'log'});S.breath.slice(1,5).forEach(function(b){ul.appendChild(h('li',{text:b.d.slice(5)+' '+b.t+'｜'+b.n+' 次｜吸 '+(+b.i).toFixed(1)+' 秒・呼 '+(+b.o).toFixed(1)+' 秒'}))});root.appendChild(ul)}
    root.appendChild(h('button',{class:'btn',type:'button',text:'好了',onclick:function(){done()}}))});
  hs.state={segs:0};
};

/* ---------- 小路：20 站，全部都能直接走，沒有上鎖 ---------- */
var ST=[
 {t:'擦一扇窗',s:[{a:'wipe',p:{theme:'山'}}]},
 {t:'找藍色',s:[{a:'find',p:{kind:'藍色'}}]},
 {t:'雨裡的鐘',s:[{a:'listen',p:{targets:['bell']}}]},
 {t:'摸摸衣服',s:[{a:'touch',p:{obj:'你的袖子或衣角'}}]},
 {t:'握著手機',s:[{a:'pulse'}]},
 {t:'水面的漣漪',s:[{a:'ripple'}]},
 {t:'找圓的',s:[{a:'find',p:{label:'找 3 個圓圓的東西'}}]},
 {t:'雨裡的鳥',s:[{a:'listen',p:{targets:['bird']}}]},
 {t:'看著念頭',s:[{a:'watch',p:{what:'只看著這個圓點'}}]},
 {t:'數數燈',s:[{a:'count',p:{what:'盞燈'}}]},
 {t:'先鐘後鳥',s:[{a:'listen',p:{targets:['bell','bird'],need:2}}]},
 {t:'慢慢走一圈',s:[{a:'trace',p:{shape:'circle'}}]},
 {t:'鬆一鬆肩膀',s:[{a:'body',p:{part:'肩膀'}}]},
 {t:'最遠的東西',s:[{a:'find',p:{n:1,label:'找到你現在看得到、最遠的一樣東西',qs:[['它的顏色——',['偏亮','偏暗','說不上來']],['它現在——',['在動','沒在動']]]}}]},
 {t:'水滴聲',s:[{a:'listen',p:{targets:['drip'],real:3}}]},
 {t:'喝一口水',s:[{a:'sip'}]},
 {t:'綠色和紅色',s:[{a:'find',p:{n:2,kind:'綠色',qs:[]}},{a:'find',p:{n:2,label:'再找 2 個紅色的東西',sw:'紅色'}}]},
 {t:'三種聲音',s:[{a:'listen',p:{targets:['wood','drip','bell'],need:2}}]},
 {t:'夜裡的窗',s:[{a:'wipe',p:{theme:'夜',strict:1}}]},
 {t:'走一整圈',all:1,s:[{a:'trace',p:{shape:'spiral'}},{a:'listen',p:{targets:['bird'],need:2}},{a:'find',p:{kind:'黃色'}},{a:'body',p:{part:'腳底'}}]}
];
function nextStation(){for(var i=0;i<ST.length;i++)if(S.seen.indexOf(i)<0)return i;return -1}
function leastStation(){var m=Infinity,c=[];ST.forEach(function(st,i){var n=(S.stc||{})[i]||0;if(n<m){m=n;c=[i]}else if(n===m)c.push(i)});return pick(c)}
function goStation(i){start(JSON.parse(JSON.stringify(ST[i].s)),{kind:'station',station:i})}
function stIcon(i,size){var s=ST[i];if(s.all){var e=h('span',{class:'ci','data-s':'hand'});e.appendChild(icon('all',size));return e}return ci(s.s[0].a,size)}
function pathView(){var g=$('#grid'),nx=nextStation();g.innerHTML='';$('#pathsum').textContent='走過 '+S.seen.length+' 站。想走哪一站都可以。';
  ST.forEach(function(s,i){var seen=S.seen.indexOf(i)>=0;g.appendChild(h('button',{class:'stn'+(seen?' done':'')+(i===nx?' next':''),type:'button','aria-label':'第 '+(i+1)+' 站 '+s.t+(seen?'，走過了':''),onclick:function(){goStation(i)}},stIcon(i,22),h('span',{text:(i+1)+'・'+s.t})))});show('path')}

/* ---------- 回神一下：手 → 耳 → 眼 ---------- */
var HANDS=[['山','海','夜','田'].map(function(t){return {a:'wipe',p:{theme:t}}}),[0,1].map(function(n){return {a:'ripple',p:{night:n}}}),['circle','wave','spiral'].map(function(t){return {a:'trace',p:{shape:t}}})];
var EARS=['bell','bird','drip','wood'].map(function(t){return {a:'listen',p:{targets:[t]}}});
var EYES=['藍色','紅色','綠色','黃色','白色','黑色'].map(function(k){return {a:'find',p:{kind:k}}}).concat([{a:'find',p:{label:'找 3 個圓圓的東西'}},{a:'find',p:{label:'找 3 個會反光、發亮的東西'}},{a:'find',p:{label:'找 3 個木頭做的東西'}},{a:'find',p:{label:'找 3 個軟軟的東西'}}]);
var TOUCHES=['你的袖子或衣角','身邊的桌子或椅子','自己另一隻手的手背','離你最近的一樣東西','你坐著或站著的地方'].map(function(o){return {a:'touch',p:{obj:o}}});
var COUNTS=['盞燈','張椅子','扇窗或門','個杯子或瓶子','樣有字的東西','種顏色'].map(function(w){return {a:'count',p:{what:w}}});
var BODIES=['腳底','肩膀','手掌','背','臉'].map(function(t){return {a:'body',p:{part:t}}});
var RESTS=['看看離你最遠的地方','看看窗外，或最遠的那面牆','看看天花板的一個角落'].map(function(w){return {a:'rest',p:{what:w}}});
/* 只要一下：手 → 耳 → 眼。每一步都先給「做得最少」的那一種 */
function quick(){var e=leastOf(EARS);e.p.need=2;e.p.real=2;start([typeLeast(HANDS),e,leastOf(EYES)],{kind:'quick'})}
/* 選時間的回神（5～20 分鐘）：一個活動做完再抽下一個，時間到就結束。
   抽法：十類活動輪流，這一輪做得最少的先出；不連續兩次同一類；每類裡面先給做得最少的內容。呼吸不放進來。 */
var KINDS=[['hand',function(){return typeLeast(HANDS)}],['ear',function(){var e=leastOf(EARS);e.p.need=2;return e}],['eye',function(){return leastOf(EYES)}],['touch',function(){return leastOf(TOUCHES)}],['count',function(){return leastOf(COUNTS)}],['body',function(){return leastOf(BODIES)}],['rest',function(){return leastOf(RESTS)}],['mind',function(){return leastOf(WATCHES)}],['hold',function(){return {a:'pulse'}}],['sip',function(){return {a:'sip'}}]];
function pickNext(){var used=run.used,last=run.last,m=Infinity,c=[];
  if(run.fav){var fl=favList();if(!fl.length)fl=SINGLE.slice(0,1);fl.forEach(function(f){var n=used[f[2]]||0;if(f[2]===last&&fl.length>1)return;if(n<m){m=n;c=[f]}else if(n===m)c.push(f)});var f=pick(c);run.last=f[2];used[f[2]]=(used[f[2]]||0)+1;return f[1]()[0]}
  if(!run.steps.length){run.last='hand';used.hand=1;return typeLeast(HANDS)}
  KINDS.forEach(function(k){var n=used[k[0]]||0;if(k[0]===last)return;if(k[0]==='sip'&&n>=1)return;if((k[0]==='hold'||k[0]==='mind')&&n>=2)return;if(n<m){m=n;c=[k]}else if(n===m)c.push(k)});
  var k=pick(c);run.last=k[0];used[k[0]]=(used[k[0]]||0)+1;return k[1]()}
function timed(min,fav){audio();S.min=min;save();run={steps:[],i:0,meta:{kind:'timed',fav:!!fav},timed:true,fav:!!fav,target:min*60000,t0:now(),used:{},last:null};show('play');next()}
var SINGLE=[['擦霧',function(){return [leastOf(HANDS[0])]},'wipe'],['漣漪',function(){return [leastOf(HANDS[1])]},'ripple'],['描線',function(){return [leastOf(HANDS[2])]},'trace'],['聽聲音',function(){return [leastOf(EARS)]},'listen'],['找東西',function(){return [leastOf(EYES)]},'find'],
  ['數一數',function(){return [leastOf(COUNTS)]},'count'],['摸一摸',function(){return [leastOf(TOUCHES)]},'touch'],['握著手機',function(){return [{a:'pulse'}]},'pulse'],['感覺身體',function(){return [leastOf(BODIES)]},'body'],['喝一口',function(){return [{a:'sip'}]},'sip'],['看遠方',function(){return [leastOf(RESTS)]},'rest'],['看念頭',function(){return [leastOf(WATCHES)]},'watch'],['跟著呼吸',function(){return [{a:'breath'}]},'breath']];

/* ---------- 首頁與結束畫面 ---------- */
function hero(){var c=$('#heroc'),r=c.getBoundingClientRect();if(!r.width)return;var d=Math.min(2,window.devicePixelRatio||1),hr=new Date().getHours(),th=hr<5?'夜':hr<11?'山':hr<17?'田':hr<19?'海':'夜';c.width=r.width*d;c.height=r.height*d;var x=c.getContext('2d');x.scale(d,d);drawScene(x,r.width,r.height,th);
  $('#greet').textContent=(hr<5?'夜深了。':hr<11?'早安。':hr<17?'午安。':hr<19?'傍晚了。':'晚安。')+'幾分鐘，回到這裡';hs.hero=th}
function home(){vbSync();durSync();favHome();var pdo=$('#pdots');pdo.innerHTML='';ST.forEach(function(s,i){pdo.appendChild(h('i',{class:S.seen.indexOf(i)>=0?'on':'','data-s':s.all?'hand':META[s.s[0].a].s}))});var t=S.days[today()]||0;$('#stat').textContent=S.total?('今天回來 '+t+' 次・總共 '+S.total+' 次'):'覺得心飄走的時候，按一下';
  var nx=nextStation();$('#pathp').textContent=S.seen.length?('走過 '+S.seen.length+' 站'):'一站一個小活動';$('#pathgo').textContent=nx<0?'隨便走一站':(S.seen.length?'走下一站':'走第一站');show('home');hero()}
var SENSE={watch:'自己的注意力',count:'眼睛',body:'身體的感覺',sip:'嘴巴的感覺',rest:'眼睛',ripple:'手指的感覺',trace:'手指的感覺',wipe:'手指的感覺',listen:'耳朵',find:'眼睛',touch:'手的觸感',pulse:'手的感覺',breath:'自己的呼吸'};
var CHEER=['其實你已經做到了：\n透過感官的感受，\n把注意力拉回當下。','就是這樣。\n去感覺，注意力就回到這裡了。','心飄走沒關係。\n你剛剛已經把它帶回來了。','剛剛那一段時間，你是在這裡的。\n這就是專注當下。','你做得到，而且剛剛做到了。\n這個方法你隨時都帶在身上。'];
function cheer(m){var acts=m.acts||[],names=[];acts.forEach(function(a){var n=SENSE[a];if(n&&names.indexOf(n)<0)names.push(n)});
  var first=names.length>3?'你剛剛靠自己的感官，\n把注意力拉回了當下。':names.length?('你剛剛靠'+(names.length>2?names.slice(0,-1).join('、')+'和'+names[names.length-1]:names.join('和'))+'，\n把注意力拉回了當下。'):'';
  var i=(S.ei||0)%CHEER.length;S.ei=(S.ei||0)+1;save();return {a:first,b:CHEER[i]}}
function endView(m){var c=$('#endc'),ch=cheer(m);c.innerHTML='';
  var acts=m.acts||[],row=h('div',{class:'icons'}),seenS=[];acts.forEach(function(a){var me=META[a];if(!me||seenS.indexOf(me.i)>=0||seenS.length>=5)return;seenS.push(me.i);var e=h('span',{class:'ibig','data-s':me.s});e.appendChild(icon(me.i,30));row.appendChild(e)});
  if(row.children.length===1){row.firstChild.className='ibig one';row.firstChild.innerHTML='';row.firstChild.appendChild(icon(META[acts[0]].i,46))}
  $('#end').setAttribute('data-s',acts.length?META[acts[acts.length-1]].s:'hand');c.appendChild(row);
  if(m.kind==='station'){var i=m.station,nx=nextStation();c.appendChild(h('p',{class:'big',text:'第 '+(i+1)+' 站・'+ST[i].t}))}
  else c.appendChild(h('p',{class:'big',text:'做到了。'}));
  if(ch.a)c.appendChild(h('p',{class:'endp strong',text:ch.a}));c.appendChild(h('p',{class:'endp',text:ch.b}));
  c.appendChild(h('p',{class:'endp small',text:m.kind==='station'&&S.seen.length>=ST.length?'小路都走過了。\n想回神的時候，它一直都在。':(m.kind==='timed'?'這次大約 '+m.mins+' 分鐘。\n':'')+'看看四周，手機可以放下了。'}));
  if(m.kind==='single'&&acts.length===1){var fk=fkey(acts[0]),fb=h('button',{class:'favb',type:'button'});var fs=function(){var on=!!(S.fav&&S.fav[fk]);fb.innerHTML=heart(on)+'<span>'+(on?'已在我的最愛':'這個有幫助，加到我的最愛')+'</span>';fb.classList.toggle('on',on)};fb.addEventListener('click',function(){favToggle(fk);fs()});fs();c.appendChild(fb)}
  var col=h('div',{class:'col'});
  if(m.kind==='station'){if(nx>=0)col.appendChild(h('button',{class:'btn q',type:'button',text:'再走一站',onclick:function(){goStation(nx)}}))}
  else col.appendChild(h('button',{class:'btn q',type:'button',text:'再一次',onclick:function(){m.kind==='quick'?quick():m.kind==='timed'?timed(S.min||5):start(m.again(),m)}}));
  col.appendChild(h('button',{class:'btn',type:'button',text:'回首頁',onclick:home}));c.appendChild(col);
  show('end')}

hs.S=S;hs.ST=ST;hs.run=function(){return run};hs.vkey=vkey;hs.pool={HANDS:HANDS,EARS:EARS,EYES:EYES,TOUCHES:TOUCHES};hs.META=META;hs.icon=icon;hs.ACT=ACT;hs.SND=SND;hs.bedGraph=bedGraph;
$('#go').addEventListener('click',function(){timed(S.min||5)});$('#quick').addEventListener('click',quick);
[5,10,15,20].forEach(function(n){var b=h('button',{class:'dur',type:'button','data-min':n,text:n+' 分',onclick:function(){S.min=n;save();durSync()}});$('#durs').appendChild(b)});
function durSync(){var m=S.min||5;[].forEach.call($('#durs').children,function(b){var on=+b.getAttribute('data-min')===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});$('#gomin').textContent=m+' 分鐘';var fg=$('#favgo');if(fg)fg.textContent='只做我的最愛・'+m+' 分鐘'}
$('#pathgo').addEventListener('click',function(){var nx=nextStation();goStation(nx<0?leastStation():nx)});
$('#pathall').addEventListener('click',pathView);$('#pathback').addEventListener('click',home);
$('#quit').addEventListener('click',quit);$('#skip').addEventListener('click',function(){if(run)next()});$('#redo').addEventListener('click',redo);$('#back').addEventListener('click',back);hs.redo=redo;hs.back=back;
function chipFor(s){var a=s[2];return h('button',{class:'chip',type:'button','data-s':META[a].s,'data-a':a,onclick:function(){start(s[1](),{kind:'single',again:s[1]})}},ci(a,20),s[0])}
SINGLE.forEach(function(s){$('#chips').appendChild(chipFor(s))});
function favHome(){var fl=favList(),box=$('#favchips');box.innerHTML='';$('#favcard').hidden=!fl.length;$('#favtip').hidden=!!fl.length;fl.forEach(function(s){box.appendChild(chipFor(s))});$('#favgo').hidden=fl.length<2;$('#favgo').textContent='只做我的最愛・'+(S.min||5)+' 分鐘';
  [].forEach.call($('#chips').children,function(b){b.classList.toggle('isfav',!!(S.fav&&S.fav[b.getAttribute('data-a')]))})}
$('#fav').addEventListener('click',function(){favToggle(fkey(hs.cur));favSync()});$('#favgo').addEventListener('click',function(){timed(S.min||5,true)});
var snd=$('#snd');snd.checked=!!S.sound;snd.addEventListener('change',function(){S.sound=snd.checked;save()});
var vb=$('#vb');function vbSync(){vb.checked=!S.novib}vb.addEventListener('change',function(){S.novib=!vb.checked;save()});
$('#ver').textContent=(NB?' 版本 ':' 試用版 ')+VER;
document.addEventListener('visibilitychange',function(){if(document.hidden&&bed)stopBed(0.2)});
/* App 的返回鍵：活動中先回首頁（計時回神做過兩個以上會先給鼓勵），在首頁才離開 App */
window.__back=function(){if(hs.view==='play'){quit();return true}if(hs.view==='end'||hs.view==='path'){home();return true}return false};
window.__pause=function(){vibStop();if(bed)stopBed(0.2)};
if(NB)document.documentElement.classList.add('app');
home();window.addEventListener('resize',function(){if(hs.view==='home')hero()});
})();
