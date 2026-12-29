/* 回神 0.9.0 — 最高原則（使用者 12/29）：工作空檔 5～20 分鐘，迅速回到當下、恢復平靜；不是破關，也不能老是同一兩個活動。不計分、不會失敗、不鎖關。 */
(function(){
'use strict';
var VER='0.10.0';
var Q=new URLSearchParams(location.search),TEST=Q.get('test')==='1',K=TEST?0.03:1,NOQ=Q.get('noq')==='1';
function $(s,r){return (r||document).querySelector(s)}
function h(tag,a){var e=document.createElement(tag),k,i;if(a)for(k in a){if(k==='text')e.textContent=T(a[k]);else if(k==='class')e.className=a[k];else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,k==='aria-label'?T(a[k]):a[k])}
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==='string'?document.createTextNode(T(c)):c)}return e}
/* ---------- 語言（使用者 2026-12-29 19:31：英、日、韓）----------
   程式裡一律寫中文，畫出來的時候才換成別的語言；字典在 lang.js。中文也是內部的鑰匙（紀錄、輪流都靠它），所以換語言不會弄丟紀錄。 */
var LX=window.HS_LANG||{d:{},q:{},o:{}},LANGS=[['zh','繁體中文'],['en','English'],['ja','日本語'],['ko','한국어']],LI={en:0,ja:1,ko:2},LANG='zh',MISS=window.__miss=[],OUT={};
function sysLang(){var L=(navigator.languages&&navigator.languages[0])||navigator.language||'en';L=String(L).toLowerCase();return L.indexOf('zh')===0?'zh':L.indexOf('ja')===0?'ja':L.indexOf('ko')===0?'ko':'en'}
function T(s){if(LANG==='zh'||typeof s!=='string')return s;var v=LX.d[s];if(v){v=v[LI[LANG]];OUT[v]=1;return v}if(!OUT[s]&&/[\u4e00-\u9fff]/.test(s)&&MISS.indexOf(s)<0)MISS.push(s);return s}
/* 韓文助詞看前一個字有沒有收音 */
var JOSA={'을':'를','이':'가','은':'는','과':'와','으로':'로'};
function josa(w,j){var c=w.charCodeAt(w.length-1)-0xAC00;if(c<0||c>11171)return w+j;var f=c%28;return w+((f&&!(j==='으로'&&f===8))?j:JOSA[j])}
function F(s){var a=arguments,o=T(s).replace(/\{(\d)(?::([^}]+))?\}/g,function(_,i,j){var w=String(a[+i+1]);return j?josa(w,j):w});OUT[o]=1;return o}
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
 grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
 lens:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
 fist:'<path d="M7 11V8.5a1.6 1.6 0 0 1 3.2 0V7.8a1.6 1.6 0 0 1 3.2 0v.7a1.6 1.6 0 0 1 3.2 0V15a5.5 5.5 0 0 1-5.5 5.5h-.6A5.5 5.5 0 0 1 5 15v-2.5A1.5 1.5 0 0 1 7 11z"/><path d="M7 11h6.5"/>',
 tap:'<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 leaf:'<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z"/><path d="M5 19c3-5 6-8 10-10"/>',
 flower:'<circle cx="12" cy="9" r="2"/><path d="M12 7V4.5M14 9h2.5M12 11v2.5M10 9H7.5"/><path d="M12 13.5V20M12 17c-2 0-3.5-1-4-2.5M12 18.5c2 0 3.5-1 4-2.5"/>',
 heartline:'<path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z"/>',
 all:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="12" cy="12" r="1.2"/>'
};
function icon(n,size){var e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','0 0 24 24');e.setAttribute('width',size||22);e.setAttribute('height',size||22);e.setAttribute('fill','none');e.setAttribute('stroke','currentColor');e.setAttribute('stroke-width','1.8');e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-linejoin','round');e.setAttribute('aria-hidden','true');e.innerHTML=ICON[n]||ICON.all;return e}
var META={wipe:{s:'hand',i:'hand',n:'擦霧'},ripple:{s:'hand',i:'drop',n:'漣漪'},trace:{s:'hand',i:'trace',n:'描線'},listen:{s:'ear',i:'ear',n:'聽聲音'},find:{s:'eye',i:'eye',n:'找東西'},touch:{s:'touch',i:'touch',n:'摸一摸'},pulse:{s:'hold',i:'hold',n:'握著手機'},count:{s:'eye',i:'count',n:'數一數'},body:{s:'body',i:'body',n:'感覺身體'},sip:{s:'taste',i:'cup',n:'喝一口'},rest:{s:'rest',i:'far',n:'看遠方'},watch:{s:'mind',i:'mind',n:'看念頭'},breath:{s:'breath',i:'breath',n:'跟著呼吸'},cat:{s:'mind',i:'grid',n:'分類遊戲',w:1},describe:{s:'eye',i:'lens',n:'看仔細',w:1},clench:{s:'body',i:'fist',n:'握緊放鬆',w:1},water:{s:'touch',i:'tap',n:'沖沖手',w:1},nature:{s:'rest',i:'leaf',n:'看風景'},smell:{s:'taste',i:'flower',n:'聞一聞',w:1},kind:{s:'mind',i:'heartline',n:'一句好話',w:1}};
['find','touch','pulse','count','body','sip','rest'].forEach(function(k){META[k].w=1});
function ci(a,size){var m=META[a]||{s:'hand',i:'all'},e=h('span',{class:'ci','data-s':m.s});e.appendChild(icon(m.i,size));return e}
function cssv(el,n){return getComputedStyle(el).getPropertyValue(n).trim()}

/* ---------- 紀錄（只存在這支手機） ---------- */
var KEY='huishen.v1',S={seen:[],days:{},total:0,breath:[],sound:true,qi:0,novib:false,ei:0,cnt:{},min:5,fav:{}};
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);for(var k0 in o)S[k0]=o[k0]}}catch(e){}
LANGS.forEach(function(x){OUT[x[1]]=1});OUT['語言']=1;LANG=Q.get('lang')||S.lang||sysLang();if(LANG!=='zh'&&LI[LANG]==null)LANG='en';document.documentElement.lang=LANG==='zh'?'zh-Hant':LANG;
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
  wood:function(c,o){tone(c,o,820,0.1,0.34,'triangle',600);tone(c,o,410,0.07,0.15,'sine',330)},
  chime:function(c,o){tone(c,o,1568,1.8,0.2);tone(c,o,2093,1.5,0.14,'sine',0,0.14);tone(c,o,2637,1.2,0.1,'sine',0,0.33)},
  cricket:function(c,o){for(var g=0;g<2;g++)for(var i=0;i<5;i++)tone(c,o,4300,0.035,0.16,'sine',4100,g*0.5+i*0.065)},
  frog:function(c,o){for(var i=0;i<3;i++)tone(c,o,230,0.13,0.3,'triangle',150,i*0.19)},
  owl:function(c,o){tone(c,o,340,0.32,0.3,'sine',310);tone(c,o,315,0.6,0.3,'sine',285,0.5)},
  drum:function(c,o){tone(c,o,115,0.4,0.5,'sine',55);tone(c,o,230,0.09,0.14,'triangle',120)}
};
var NAME={bell:'鐘聲',bird:'鳥叫',drip:'水滴聲',wood:'敲木頭的聲音',chime:'風鈴聲',cricket:'蟋蟀叫',frog:'青蛙叫',owl:'貓頭鷹叫',drum:'鼓聲'};
function play(s){if(audio())SND[s](AC,master)}

(function(){if(LANG==='zh')return;document.title=T(document.title);var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;while((n=w.nextNode())){if(n.parentNode.nodeName==='SCRIPT')continue;var t=n.nodeValue,m=t.trim();if(m&&/[\u4e00-\u9fff]/.test(m))n.nodeValue=t.replace(m,T(m))}
  [].forEach.call(document.body.querySelectorAll('[aria-label]'),function(e){e.setAttribute('aria-label',T(e.getAttribute('aria-label')))})})();
var hs=window.__hs={cur:null,state:{},ver:VER,n:0,view:'home'};
/* ---------- 畫面切換 ---------- */
function show(id){hs.view=id;['home','play','end','path'].forEach(function(v){$('#'+v).classList.toggle('on',v===id)});window.scrollTo(0,0)}
var run=null,tok=0,timers=[],cleanFn=null;
function later(fn,ms){var id=setTimeout(fn,ms*K);timers.push(id);return id}
function cleanup(){tok++;timers.forEach(clearTimeout);timers=[];stopBed();vibStop();if(cleanFn){try{cleanFn()}catch(e){}cleanFn=null}}
function start(steps,meta){audio();run={steps:steps,i:0,meta:meta||{}};run.meta.acts=steps.map(function(x){return x.a});show('play');next()}
function elapsed(){return run&&run.timed?(now()-run.t0)/(TEST?K:1):0}
function next(){cleanup();if(!run)return;
  if(run.timed&&run.i>=run.steps.length){if(run.i>=3&&elapsed()>=run.target-20000&&(run.fav||lastTwoWorld()||elapsed()>=run.target+120000)){finish();return}run.steps.push(pickNext())}
  if(run.i>=run.steps.length){finish();return}
  var st=run.steps[run.i++],pd=$('#pd'),stage=$('#stage'),vk=vkey(st);if(run.i>(run.maxi||0)){run.maxi=run.i;S.cnt[vk]=(S.cnt[vk]||0)+1;save()}pd.innerHTML='';$('#back').style.visibility=run.i>1?'visible':'hidden';
  if(run.timed){var bar=h('i',{class:'bar'}),fill=h('b');fill.style.width=Math.min(100,Math.round(elapsed()/run.target*100))+'%';bar.appendChild(fill);pd.appendChild(bar)}
  else if(run.steps.length>1)run.steps.forEach(function(_,j){pd.appendChild(h('i',{class:j<run.i?'on':''}))});
  stage.innerHTML='';hs.cur=st.a;hs.state={};hs.n=(hs.n||0)+1;var me=META[st.a],bd=$('#badge');$('#play').setAttribute('data-s',me.s);bd.innerHTML='';bd.appendChild(icon(me.i,18));bd.appendChild(document.createTextNode(T(me.n)));favSync();var my=tok;cleanFn=ACT[st.a](stage,st.p||{},function(msg){if(my!==tok)return;if(cleanFn){try{cleanFn()}catch(e){}cleanFn=null}stopBed();quoteView(stage,st.a,function(){if(my===tok)next()},msg)})||null}
function vkey(st){var p=st.p||{};return st.a+':'+(p.what||p.part||p.theme||p.shape||(p.night!=null?(p.night?'夜':'日'):'')||(p.targets?p.targets.join('+'):'')||p.kind||p.label||p.obj||'')}
function leastOf(list){var m=Infinity,c=[];list.forEach(function(st){var n=S.cnt[vkey(st)]||0;if(n<m){m=n;c=[st]}else if(n===m)c.push(st)});return JSON.parse(JSON.stringify(pick(c)))}
function typeLeast(groups){var m=Infinity,c=[];groups.forEach(function(g){var n=0;g.forEach(function(st){n+=S.cnt[vkey(st)]||0});if(n<m){m=n;c=[g]}else if(n===m)c.push(g)});return leastOf(pick(c))}
function finish(){var m=run.meta;if(run.timed){m.mins=Math.max(1,Math.round(elapsed()/60000));m.acts=run.steps.map(function(x){return x.a})}run=null;S.total++;var d=today();S.days[d]=(S.days[d]||0)+1;var ks=Object.keys(S.days).sort();while(ks.length>60)delete S.days[ks.shift()];
  if(m.station!=null){S.stc=S.stc||{};S.stc[m.station]=(S.stc[m.station]||0)+1;if(S.seen.indexOf(m.station)<0)S.seen.push(m.station)}save();endView(m)}
function fkey(a){return a==='hold'?'pulse':a}
var HEART='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.3s-7.3-4.5-7.3-9.8A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.3 2.5c0 5.3-7.3 9.8-7.3 9.8z" fill="FILL" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
function heart(on){return HEART.replace('FILL',on?'currentColor':'none')}
function favSync(){var b=$('#fav'),k=fkey(hs.cur),on=!!(S.fav&&S.fav[k]);b.innerHTML=heart(on);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',T(on?'已在我的最愛，按一下移除':'加到我的最愛'))}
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
  else if(th==='竹'){sky(x,W,H,'#DDEFD9','#F4F6E4');for(var b=0;b<9;b++){var bx=W*(0.05+b*0.112+((b*31)%7)/100),bw=W*(0.022+(b%3)*0.006);x.fillStyle=b%2?'#5E9B62':'#7DB37A';x.fillRect(bx,0,bw,H);x.fillStyle='rgba(40,80,50,.35)';for(var s2=1;s2<6;s2++)x.fillRect(bx,H*(s2*0.17+(b%4)*0.03),bw,2)}
    x.fillStyle='#4E8F58';for(var l=0;l<14;l++){x.beginPath();x.ellipse((l*73%100)/100*W,(l*41%60)/100*H,W*0.05,H*0.012,(l%5)*0.5-1,0,7);x.fill()}hills(x,W,H,H*0.93,H*0.015,'#C9D8B0',0.5)}
  else if(th==='湖'){sky(x,W,H,'#BFD9EA','#F1EFE2');disc(x,W*0.3,H*0.17,W*0.07,'#FFF6DA');hills(x,W,H,H*0.36,H*0.06,'#8FAFBF',0.9);hills(x,W,H,H*0.43,H*0.04,'#6E94A6',2.4);x.fillStyle='#A9CBD9';x.fillRect(0,H*0.5,W,H*0.5);x.fillStyle='rgba(110,148,166,.35)';x.fillRect(0,H*0.5,W,H*0.09);
    x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2;for(var q=0;q<6;q++){var qy=H*(0.62+q*0.06),qs=W*(0.08+((q*43)%60)/100);x.beginPath();x.moveTo(qs,qy);x.lineTo(qs+W*0.18,qy);x.stroke()}tree(x,W*0.86,H*0.56,W*0.14,'#3E6F62')}
  else if(th==='雪'){sky(x,W,H,'#C9DDF0','#F4F7FA');x.fillStyle='#8FA3BA';x.beginPath();x.moveTo(W*0.05,H*0.76);x.lineTo(W*0.4,H*0.22);x.lineTo(W*0.75,H*0.76);x.closePath();x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(W*0.4,H*0.22);x.lineTo(W*0.3,H*0.375);x.lineTo(W*0.38,H*0.35);x.lineTo(W*0.43,H*0.4);x.lineTo(W*0.5,H*0.375);x.closePath();x.fill();
    x.fillStyle='#A5B6CA';x.beginPath();x.moveTo(W*0.45,H*0.78);x.lineTo(W*0.78,H*0.36);x.lineTo(W*1.08,H*0.78);x.closePath();x.fill();hills(x,W,H,H*0.76,H*0.03,'#EEF3F7',1.2);hills(x,W,H,H*0.88,H*0.02,'#fff',2.6);tree(x,W*0.2,H*0.9,W*0.13,'#3F6B5C')}
  else if(th==='夕'){sky(x,W,H,'#F2A65A','#F9DDB0');disc(x,W*0.5,H*0.52,W*0.16,'#F6713B');hills(x,W,H,H*0.6,H*0.05,'#9B5A4A',0.3);hills(x,W,H,H*0.74,H*0.04,'#6B3D3A',1.9);hills(x,W,H,H*0.87,H*0.03,'#3F2630',3.3);tree(x,W*0.75,H*0.9,W*0.18,'#2E1C26')}
  else if(th==='茶'){sky(x,W,H,'#CDE7E4','#F3F4E2');disc(x,W*0.78,H*0.14,W*0.06,'#fff');disc(x,W*0.7,H*0.15,W*0.045,'#fff');for(var t2=0;t2<7;t2++)hills(x,W,H,H*(0.34+t2*0.095),H*0.025,t2%2?'#5F9C63':'#7DB574',t2*1.3)}
  else if(th==='沙'){sky(x,W,H,'#F6D9A8','#FBEFD6');disc(x,W*0.7,H*0.2,W*0.09,'#FFF3CF');hills(x,W,H,H*0.55,H*0.08,'#E3B877',0.6);hills(x,W,H,H*0.68,H*0.07,'#D39E5C',2.2);hills(x,W,H,H*0.83,H*0.05,'#BE8546',3.7)}
  else{sky(x,W,H,'#CFE6EE','#F6EAD6');disc(x,W*0.72,H*0.22,W*0.1,'#F4B66C');hills(x,W,H,H*0.5,H*0.07,'#9DBFAA',0.2);hills(x,W,H,H*0.63,H*0.06,'#6E9E86',1.7);hills(x,W,H,H*0.78,H*0.04,'#48796A',3.1);
    tree(x,W*0.22,H*0.86,W*0.2,'#2F5E50');tree(x,W*0.8,H*0.9,W*0.16,'#376B5A')}
}
function drawFog(x,W,H){var col=getComputedStyle(document.documentElement).getPropertyValue('--fog').trim()||'#E3E8E8';x.globalCompositeOperation='source-over';x.fillStyle=col;x.fillRect(0,0,W,H);
  for(var i=0;i<14;i++){x.fillStyle='rgba(255,255,255,0.06)';x.beginPath();x.arc((i*61%100)/100*W,(i*37%100)/100*H,W*(0.12+(i%4)*0.04),0,7);x.fill()}}
var ACT={};
var GOOD={cat:'想到了。\n你的腦袋剛剛只在做這一件事。',describe:'看清楚了。\n你剛剛真的在看眼前這樣東西。',clench:'放開了。\n你剛剛清楚感覺到用力和放鬆的差別。',water:'感覺到了。\n水的溫度把你帶回到這裡。',nature:'看完了。\n你剛剛讓眼睛和腦袋都歇了一下。',smell:'聞到了。\n鼻子也能把你帶回這裡。',kind:'說了。\n你剛剛對自己好了一點。',count:'你剛剛一個一個地看過了。\n這就是回到當下。',body:'感覺到了。\n你的身體一直都在這裡。',sip:'喝到了。\n你剛剛真的嚐到了它。',rest:'回來了。\n你的眼睛剛剛休息了一下。',ripple:'水面平靜了。\n你剛剛一直看著它。',trace:'走完了。\n你的手指剛剛很慢、很穩。',wipe:'看見了。\n你剛剛靠手指的感覺，慢慢把它擦完了。',listen:'都聽見了。\n你的耳朵剛剛一直在這裡。',find:'你剛剛真的看見它了。\n這就是回到當下。',found:'都找到了。\n你的眼睛剛剛一直在這裡。',touch:'感覺到了。\n你的手剛剛一直在這裡。',pulse:'感覺到了。\n你的注意力剛剛就在手上。',hold:'你剛剛一直握著它、感覺它。\n這樣就是在當下。'};
/* 最高原則（使用者 12/29 13:55）：叫人感受的時候，手機一律等人。可以說「至少幾秒」，但時間到不跳、不響、不震，
   人自己說「我感受完了」才往下。所以這裡沒有倒數圈，也沒有任何「時間到就 done()」。 */
function linger(root,say,text,cb,o){o=o||{};if(text!=null)say.textContent=T(text);hs.state.linger=true;
  var orb=o.noOrb?null:h('div',{class:'orb','aria-hidden':'true'}),n=h('p',{class:'hint feel',text:o.hint||F('至少 {0} 秒，越久越好。\n我會等你，感受完了再按。',o.sec||10)}),b=h('button',{class:'btn feelb',type:'button',text:o.btn||'我感受完了',onclick:function(){if(orb)orb.remove();n.remove();b.remove();hs.state.linger=false;vib(10);cb()}});
  if(orb){orb.appendChild(icon((META[hs.cur]||{i:'all'}).i,38));root.appendChild(orb)}root.appendChild(n);root.appendChild(b)}
function stay(root,say,msg,done){say.textContent=T(msg);[].forEach.call(root.querySelectorAll('.hint,.dots'),function(e){e.remove()});root.querySelector('.scene').classList.add('fin');root.appendChild(h('button',{class:'btn q',type:'button',text:'看夠了，繼續',onclick:function(){done()}}))}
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
  function end(){if(fin)return;fin=true;c2.style.opacity=0;say.textContent=T(GOOD.wipe);hint.textContent=' ';vib(20);stay(root,say,GOOD.wipe,done)}
  c2.addEventListener('pointerdown',function(e){e.preventDefault();try{c2.setPointerCapture(e.pointerId)}catch(x){}last=pos(e);if(!fin){erase(last.x,last.y,0.9);mark(last.x,last.y);if(hs.state.nudge){hs.state.nudge=0;hint.textContent=' '}hs.state.got=got/cells.length;if(got/cells.length>=0.8)end()}});
  c2.addEventListener('pointermove',function(e){if(fin||!last)return;var q=pos(e),dx=q.x-last.x,dy=q.y-last.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<1)return;var v=dist/Math.max(1,q.t-last.t)*(360/W),slow=v<lim,n=Math.max(1,Math.ceil(dist/(R*0.4)));
    for(var i=1;i<=n;i++){var px=last.x+dx*i/n,py=last.y+dy*i/n;erase(px,py,slow?0.9:0.06);if(slow)mark(px,py)}
    if(!slow&&q.t-lastHint>2500){hint.textContent=T('慢一點，霧才擦得掉');lastHint=q.t}else if(slow&&q.t-lastHint>1500&&hint.textContent!==' ')hint.textContent=' ';
    last=q;hs.state.got=got/cells.length;if(got/cells.length>=0.8)end()});
  ['pointerup','pointercancel'].forEach(function(t){c2.addEventListener(t,function(){last=null})});
  later(function(){if(!got){hint.textContent=T('把手指放上去，慢慢移動');hs.state.nudge=1}},7000);
  hs.state={W:W,H:H,got:0};
};

/* ---------- 活動：漣漪（手＋眼）。點一下水面，等它平靜再點下一下 ---------- */
function sizeCanvas(box,cs){var r=box.getBoundingClientRect(),W=Math.max(120,Math.round(r.width)),H=Math.max(150,Math.round(r.height)),d=Math.min(2,window.devicePixelRatio||1);cs.forEach(function(c){c.width=W*d;c.height=H*d});return {W:W,H:H,d:d}}
ACT.ripple=function(root,p,done){
  var need=p.need||5,count=0,rip=[],lastT=-1e9,WAIT=2600*(TEST?K:1),LIFE=3400*(TEST?K*3:1),fin=false,raf=0,night=!!p.night,PC={'日':['#8CC3D2','#4C8FA9','#5FA56B'],'夜':['#243B60','#14233F','#2E5B4A'],'晨':['#F1CFC4','#86B6C6','#6FAE7A'],'暮':['#7A78B0','#2F3C6C','#3F6B58']}[p.pal||(p.night?'夜':'日')];
  var say=h('p',{class:'say',text:'輕輕點一下水面，\n看漣漪散開。'}),box=h('div',{class:'scene'}),c=h('canvas',{class:'fog',role:'img','aria-label':'水面，點一下會有漣漪'}),dots=dotsEl();
  box.appendChild(c);root.appendChild(say);root.appendChild(box);root.appendChild(dots);dots.set(need,0);
  var z=sizeCanvas(box,[c]),W=z.W,H=z.H,x=c.getContext('2d');x.scale(z.d,z.d);
  function calm(){return now()-lastT>WAIT}
  function pad(cx,cy,r,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=PC[2];x.beginPath();x.moveTo(0,0);x.arc(0,0,r,0.35,Math.PI*2-0.1);x.closePath();x.fill();x.restore()}
  function draw(){var t=now(),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,PC[0]);g.addColorStop(1,PC[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    if(night){x.fillStyle='rgba(246,237,200,.85)';x.beginPath();x.arc(W*0.72,H*0.2,W*0.07,0,7);x.fill();x.fillStyle='rgba(246,237,200,.18)';x.fillRect(W*0.66,H*0.3,W*0.12,H*0.5)}
    pad(W*0.2,H*0.24,W*0.09,0.6);pad(W*0.8,H*0.62,W*0.11,2.4);pad(W*0.3,H*0.82,W*0.075,4.1);pad(W*0.66,H*0.12,W*0.05,1.2);
    rip=rip.filter(function(r){return t-r.t<r.life});
    rip.forEach(function(r){var a=(t-r.t)/r.life;for(var k=0;k<3;k++){var rad=a*W*0.6-k*W*0.07;if(rad<=0)continue;x.strokeStyle='rgba(255,255,255,'+((1-a)*0.75*r.a).toFixed(3)+')';x.lineWidth=2.5;x.beginPath();x.arc(r.x,r.y,rad,0,7);x.stroke()}});
    hs.state.calm=calm();hs.state.count=count;
    if(!fin&&count>=need&&calm()){fin=true;stay(root,say,GOOD.ripple,done)}
    raf=requestAnimationFrame(draw)}
  c.addEventListener('pointerdown',function(e){e.preventDefault();if(fin||count>=need)return;var b=c.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;
    if(calm()){count++;lastT=now();rip.push({x:px,y:py,t:now(),life:LIFE,a:1});play('drip');vib(12);dots.set(need,count);say.textContent=T(count<need?'等它慢慢平靜，\n再點下一下。':'看著它散開……')}
    else{rip.push({x:px,y:py,t:now(),life:Math.min(LIFE,900),a:0.3});say.textContent=T('不急。\n等水面平靜，再點下一下。')}});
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
    else if(shape==='eight'){a=u*Math.PI*2;pts.push([W/2+Math.sin(a)*W*0.36,H/2+Math.sin(a*2)*W*0.2])}
    else if(shape==='heart'){a=Math.PI+u*Math.PI*2;r=W*0.021;pts.push([W/2+r*16*Math.pow(Math.sin(a),3),H/2-r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))-r*2])}
    else if(shape==='square'){a=u*Math.PI*2-Math.PI/2;var cx2=Math.cos(a),sy2=Math.sin(a);pts.push([W/2+(cx2<0?-1:1)*Math.sqrt(Math.abs(cx2))*W*0.33,H/2+(sy2<0?-1:1)*Math.sqrt(Math.abs(sy2))*W*0.33])}
    else if(shape==='zig')pts.push([W*(0.12+0.76*u),H*0.5+Math.asin(Math.sin(u*Math.PI*5))*(2/Math.PI)*H*0.2]);
    else if(shape==='leaf'){a=u*Math.PI*2;pts.push([W/2+Math.cos(a)*W*0.36,H/2+Math.sin(a)*Math.abs(Math.sin(a))*W*0.2])}
    else if(shape==='loops')pts.push([W*(0.16+0.68*u)-Math.sin(u*Math.PI*6)*W*0.08,H/2+Math.cos(u*Math.PI*6)*W*0.16]);
    else{a=u*Math.PI*2-Math.PI/2;pts.push([W/2+Math.cos(a)*W*0.34,H/2+Math.sin(a)*W*0.34])}}
  var prog=0,last=null,fin=false,tol=W*0.14,lastHint=0,ac=cssv(box,'--ac')||'#2F7D74',sand=cssv(box,'--sand')||'#EADFC8',sand2=cssv(box,'--sand2')||'#C8B48E';
  function line(to,w,col,dash){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.setLineDash(dash||[]);x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(var j=1;j<=to;j++)x.lineTo(pts[j][0],pts[j][1]);x.stroke();x.setLineDash([])}
  function draw(){x.fillStyle=sand;x.fillRect(0,0,W,H);x.strokeStyle=sand2;x.globalAlpha=0.28;x.lineWidth=1.5;for(var k=1;k<12;k++){x.beginPath();for(var q=0;q<=W;q+=8){var yy=H*k/12+Math.sin(q/W*6+k)*3;q?x.lineTo(q,yy):x.moveTo(q,yy)}x.stroke()}x.globalAlpha=1;
    line(N,5,sand2,[1,13]);if(prog>0)line(prog,11,ac);
    if(!fin){x.fillStyle=sand;x.strokeStyle=ac;x.lineWidth=4;x.beginPath();x.arc(pts[prog][0],pts[prog][1],13,0,7);x.fill();x.stroke()}}
  function adv(q,slow){var best=-1;for(var j=prog;j<=Math.min(N,prog+16);j++){var dx=pts[j][0]-q.x,dy=pts[j][1]-q.y;if(dx*dx+dy*dy<=tol*tol)best=j}
    if(best>prog&&slow){prog=best;hs.state.prog=prog;draw();if(prog>=N){fin=true;draw();hint.textContent=' ';vib(20);stay(root,say,GOOD.trace,done)}}
    return best>=0}
  function pos(e){var b=c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top,t:now()}}
  c.addEventListener('pointerdown',function(e){e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}last=pos(e);if(fin)return;hint.textContent=adv(last,true)?' ':T('從圓圈那裡開始')});
  c.addEventListener('pointermove',function(e){if(fin||!last)return;var q=pos(e),dx=q.x-last.x,dy=q.y-last.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<1)return;var slow=dist/Math.max(1,q.t-last.t)*(360/W)<lim,on=adv(q,slow);
    if(on&&!slow&&q.t-lastHint>2500){hint.textContent=T('慢一點，線才會留下來');lastHint=q.t}else if(!on&&q.t-lastHint>2500){hint.textContent=T('回到圓圈那裡，接著走');lastHint=q.t}else if(on&&slow&&q.t-lastHint>1500)hint.textContent=' ';
    last=q});
  ['pointerup','pointercancel'].forEach(function(t){c.addEventListener(t,function(){last=null})});
  hs.state={pts:pts,prog:0,N:N};draw();
};

/* ---------- 活動二：聽（耳） ---------- */
function zone(label,ic){var z=h('button',{class:'zone',type:'button'},h('span',{class:'rp'}),h('span',{class:'zt',text:label}));if(ic){var zi=h('span',{class:'zi'});zi.appendChild(icon(ic,30));z.insertBefore(zi,z.lastChild)}
  z.ripple=function(big){var r=z.firstChild;r.className='rp';void r.offsetWidth;r.className='rp '+(big?'a':'b')};z.label=function(t){z.lastChild.textContent=T(t)};return z}
function dotsEl(){var d=h('div',{class:'dots','aria-hidden':'true'});d.set=function(n,k){d.innerHTML='';for(var i=0;i<n;i++)d.appendChild(h('i',{class:i<k?'on':''}))};return d}
ACT.listen=function(root,p,done){
  var targets=p.targets||['bell'],need=p.need||3,real=p.real==null?2:p.real,ENOUGH=T('聽夠了，往下'),ti=0,hits=0,played=0,since=0,lastT=-1e9,claimed=true,phase=0,lastTap=-1e9,rn=0,gen=0;
  var say=h('p',{class:'say'}),z=zone('聽到就點','ear'),dots=dotsEl(),alt=h('button',{class:'link',type:'button',text:'手機沒有聲音？'}),note=h('p',{class:'hint',text:'手機的媒體音量要打開'});
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(note);root.appendChild(alt);
  function p1(){if(!audio()){p2();return}phase=1;say.textContent=F('雨聲裡，聽到「{0}」就點一下',T(NAME[targets[ti]]));dots.set(need,0);startBed();loop()}
  function loop(){var g=gen;later(function(){if(phase!==1||g!==gen)return;var isT=since>=2||Math.random()<0.5,others=Object.keys(SND).filter(function(s){return s!==targets[ti]}),s=isT?targets[ti]:pick(others);play(s);
      if(isT){lastT=now();claimed=false;played++;since=0}else since++;hs.state.last=s;hs.state.claimed=claimed;hs.state.target=targets[ti];
      if(played>=need*3&&alt.textContent!==ENOUGH)alt.textContent=ENOUGH;loop()},2400+Math.random()*2600)}
  function advance(g){if(g!==gen||phase<1||phase>=2)return;gen++;phase=1;
    if(ti<targets.length-1){ti++;hits=0;played=0;since=0;claimed=true;hs.state.claimed=true;say.textContent=F('好。現在換聽「{0}」',T(NAME[targets[ti]]));dots.set(need,0);loop()}else p2()}
  function p2(){gen++;phase=2;stopBed(1.5);hs.state.phase=2;if(!real){alt.style.visibility='hidden';note.textContent=' ';phase=3;done(GOOD.listen);return}
    say.textContent=(AC&&S.sound?T('手機現在不出聲了。')+'\n':'')+T('換聽你身邊真正的聲音，\n聽到一個就點一下。');note.textContent=T('不急，聽多久都可以。冷氣、車聲都算');alt.textContent=T('現在很安靜，聽不到');z.label('聽到了');dots.set(real,0)}
  z.addEventListener('click',function(){var t=now();
    if(phase===1){if(!claimed&&t-lastT<3500){claimed=true;hits++;hs.state.claimed=true;z.ripple(true);vib(15);dots.set(need,hits);if(hits>=need){var g=gen;phase=1.5;later(function(){advance(g)},1200)}}else z.ripple(false)}
    else if(phase===2){if(t-lastTap<(TEST?0:1200))return;lastTap=t;rn++;z.ripple(true);vib(15);dots.set(real,rn);
      if(rn>=real){phase=3;done(GOOD.listen)}else say.textContent=T(rn===1?'再聽一個身邊的聲音，\n遠一點的。':'再一個身邊的聲音，\n最小聲的。')}});
  alt.addEventListener('click',function(){if(phase<2)p2();else if(phase===2){phase=3;done('安靜也是聽見的一種。\n你的耳朵剛剛一直在這裡。')}});
  function vis(){if(!document.hidden&&phase>=1&&phase<2&&!bed)startBed()}
  document.addEventListener('visibilitychange',vis);
  hs.state={phase:1,claimed:true};p1();
  return function(){document.removeEventListener('visibilitychange',vis)};
};

/* ---------- 活動三：找（眼）／活動四：摸（皮膚） ---------- */
function ask(root,say,qs,cb){if(!qs.length){cb();return}var box=h('div',{class:'opts'}),slow=h('p',{class:'hint',text:'不急，慢慢感受，想好再選'});root.appendChild(box);root.appendChild(slow);var i=0;
  function one(){if(i>=qs.length){box.remove();slow.remove();cb();return}var q=qs[i++];say.textContent=T(q[0]);box.innerHTML='';box.className='opts'+(q[1].length===3?' one':'');
    q[1].forEach(function(t){box.appendChild(h('button',{type:'button',text:t,onclick:function(){vib(10);one()}}))})}
  one()}
ACT.find=function(root,p,done){
  var n=p.n||3,k=0,lastTap=-1e9,label=T(p.label||('找 '+n+' 個'+p.kind+'的東西'));
  var CW={'藍色':'#3B82C4','紅色':'#D2493F','綠色':'#3E9B57','黃色':'#E2B93B','白色':'#F7F7F2','黑色':'#2A2A2A'},cw=CW[p.kind||p.sw];
  var say=h('p',{class:'say',text:F('抬頭看看四周。\n{0}。',label)}),z=zone('找到了',cw?null:'eye'),dots=dotsEl(),hint=h('p',{class:'hint',text:n>1?'找到一個，點一下。慢慢找，不急':'找到了，點一下。慢慢找，不急'});if(cw){var sd=h('span',{class:'swdot'});sd.style.setProperty('--sw',cw);z.insertBefore(sd,z.lastChild)}
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(hint);dots.set(n,0);
  var qs=p.qs||[['挑其中一個，多看兩眼。\n它的形狀比較像——',['圓的','方的','長長的','說不上來']],['它離你——',['伸手就摸得到','走幾步才到','很遠']]];
  z.addEventListener('click',function(){var t=now();if(k>=n||t-lastTap<(TEST?0:500))return;lastTap=t;k++;z.ripple(true);vib(15);dots.set(n,k);
    if(k>=n)later(function(){z.remove();dots.remove();hint.remove();ask(root,say,qs,function(){done(qs.length?GOOD.find:GOOD.found)})},700)});
};
ACT.touch=function(root,p,done){
  var say=h('p',{class:'say',text:F('伸手摸摸{0}。',T(p.obj||'身邊的一樣東西'))}),b=h('button',{class:'btn',type:'button',text:'摸到了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();vib(10);ask(root,say,[['它是——',['涼的','暖的','差不多']],['它是——',['粗粗的','滑滑的','中間']],['它是——',['硬的','軟的']]],function(){
    linger(root,say,'再摸一摸它。\n什麼都不用想，只是感覺它。',function(){done(GOOD.touch)})})});
};

/* ---------- 數一數（眼）／感覺身體／喝一口／看遠方：都是離開螢幕、回到身邊的活動 ---------- */
ACT.count=function(root,p,done){var say=h('p',{class:'say'});root.appendChild(say);
  ask(root,say,[[F('抬頭看看四周。\n你看得到幾{0}？',T(p.what)),['一個也沒有','1～2','3～5','更多']]],function(){linger(root,say,'再慢慢看一遍，\n一個一個看。',function(){done(GOOD.count)})})};
var BODY={
 '腳底':[['感覺一下你的腳底。\n它們現在——',['踩在地上','在鞋子裡','懸空著']],'腳趾輕輕動一動，\n感覺它們。'],
 '肩膀':[['感覺一下你的肩膀。\n它們現在——',['鬆鬆的','有點緊','很緊']],'讓肩膀往下沉一點點，\n感覺那個重量。'],
 '手掌':[['把手掌打開，再握起來。\n手心現在——',['暖暖的','涼涼的','有點濕']],'再慢慢開合一次，\n感覺每一根手指。'],
 '背':[['感覺一下你的背。\n它現在——',['靠著椅背','挺直著','有點駝']],'感覺椅子或地板，\n正在托著你。'],
 '臉':[['感覺一下額頭和下巴。\n它們現在——',['放鬆的','有點用力','很緊']],'讓下巴鬆開一點點，\n牙齒不用咬著。'],
 '脖子':[['感覺一下你的脖子。\n它現在——',['鬆鬆的','有點僵','很僵']],'讓頭慢慢往一邊歪一點點，\n再回到中間。'],
 '眼睛':[['感覺一下眼睛周圍。\n它們現在——',['放鬆的','有點酸','很累']],'把眼睛閉起來，\n想張開的時候再慢慢張開。'],
 '手指':[['把兩手的指尖輕輕碰在一起。\n指尖現在——',['暖暖的','涼涼的','麻麻的','沒什麼感覺']],'每一根手指輪流輕輕按一下，\n感覺它們。'],
 '膝蓋':[['感覺一下你的膝蓋。\n它們現在——',['彎著','伸直著','交疊著']],'把注意力放在膝蓋後面，\n感覺那裡的衣服或空氣。'],
 '大腿':[['感覺一下大腿和椅子碰到的地方。\n那裡現在——',['暖暖的','沒什麼感覺','有點麻']],'讓腿的重量，\n完全交給椅子。'],
 '耳朵':[['用手輕輕摸一下耳垂。\n它是——',['涼涼的','暖暖的','差不多']],'輕輕捏一捏耳垂，\n感覺它的厚度。'],
 '頭頂':[['把一隻手輕輕放在頭頂。\n手心感覺到——',['頭髮的觸感','一點溫度','一點重量']],'手放著不動，\n感覺頭頂上那一點重量。']};
ACT.body=function(root,p,done){var b=BODY[p.part]||BODY['腳底'],say=h('p',{class:'say'});root.appendChild(say);
  ask(root,say,[b[0]],function(){linger(root,say,b[1],function(){done(GOOD.body)})})};
ACT.sip=function(root,p,done){var say=h('p',{class:'say',text:'手邊有水或飲料嗎？'}),box=h('div',{class:'opts'});root.appendChild(say);root.appendChild(box);
  box.appendChild(h('button',{type:'button',text:'有',onclick:function(){box.remove();ask(root,say,[['拿起杯子。\n它在手裡——',['冰冰的','溫溫的','燙燙的']],['喝一小口，先含著。\n它的味道——',['沒什麼味道','甜甜的','苦苦的','其他']]],function(){linger(root,say,'慢慢吞下去，\n感覺它往下走。',function(){done(GOOD.sip)},{hint:'想再喝幾口都可以，越慢越好。\n我會等你，感受完了再按。'})})}}));
  box.appendChild(h('button',{type:'button',text:'沒有',onclick:function(){root.innerHTML='';ACT.touch(root,{obj:'離你最近的一樣東西'},done)}}))};
ACT.rest=function(root,p,done){var say=h('p',{class:'say'});root.appendChild(say);linger(root,say,F('把視線離開螢幕。\n{0}。',T(p.what||'看看離你最遠的地方')),function(){done(GOOD.rest)},{sec:20})};

/* ---------- 0.6.0 新增七種：分類遊戲、看仔細、握緊放鬆、沖沖手、看風景、聞一聞、一句好話 ----------
   臨床常見的「著地」清單分三類：身體感官、動腦、安撫自己。原本幾乎只有第一類，這裡把後兩類補上。全部沒有對錯、可以跳過。 */
ACT.cat=function(root,p,done){var n=p.n||5,k=0,lastTap=-1e9,say=h('p',{class:'say',text:F('在心裡想 {0} {1}。',n,T(p.what))}),z=zone('想到一個','grid'),dots=dotsEl(),hint=h('p',{class:'hint',text:'想到一個，點一下。沒有對錯，也不急'});
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(hint);dots.set(n,0);
  z.addEventListener('click',function(){var t=now();if(k>=n||t-lastTap<(TEST?0:500))return;lastTap=t;k++;z.ripple(true);vib(15);dots.set(n,k);if(k>=n)later(function(){z.remove();dots.remove();hint.remove();done(GOOD.cat)},700)})};
ACT.describe=function(root,p,done){var say=h('p',{class:'say',text:F('拿起{0}，\n放在眼前。',T(p.obj||'手邊的一樣東西'))}),b=h('button',{class:'btn',type:'button',text:'拿好了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();vib(10);ask(root,say,[['先看它的顏色。\n它主要是——',['深色的','淺色的','好幾種顏色']],['看它的表面。\n它是——',['亮亮的','霧霧的','有花紋']],['掂掂它的重量。\n它——',['很輕','有點份量','比想像的重']],['找出它身上最小的一個細節。',['找到了','還在找']]],function(){
    linger(root,say,'再看看它，\n像第一次看到它一樣。',function(){done(GOOD.describe)})})})};
var CLENCH={
 '拳頭':['兩手慢慢握拳，\n用五分力就好。','慢慢鬆開，\n感覺手指一根一根放開。'],
 '肩膀':['把肩膀往耳朵的方向聳起來，\n輕輕的就好。','讓肩膀掉下來，\n感覺它們變重。'],
 '腳趾':['把腳趾往下捲起來，\n輕輕用力。','鬆開腳趾，\n感覺腳底貼著地面或鞋子。'],
 '臉':['把眼睛閉緊、臉皺起來，\n像吃到很酸的東西。','鬆開，\n讓額頭和下巴都軟下來。'],
 '手臂':['手肘彎起來，\n把手臂輕輕夾緊身體。','放開，\n讓手臂垂下來。'],
 '手掌':['兩手手掌互相推，\n五分力就好。','放開，\n感覺手心的熱。'],
 '膝蓋':['把兩邊膝蓋輕輕往中間夾緊。','放開，\n讓腿的重量交給椅子。'],
 '全身':['雙手握拳、肩膀聳起、腳趾捲起，\n全部輕輕用力。','一次全部放開，\n感覺身體變重。']};
ACT.clench=function(root,p,done){var c=CLENCH[p.part]||CLENCH['拳頭'],say=h('p',{class:'say',text:c[0]}),hint=h('p',{class:'hint',text:'照常呼吸，不用憋氣。不舒服就跳過'}),b=h('button',{class:'btn',type:'button',text:'開始'});root.appendChild(say);root.appendChild(hint);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();hint.remove();vib(15);linger(root,say,null,function(){linger(root,say,c[1],function(){done(GOOD.clench)},{hint:'放鬆至少 10 秒，越久越好。\n我會等你，感受完了再按。'})},{hint:'用力大約 5 秒就好，不用撐。\n覺得夠了就放開，再按。',btn:'我要放開了'})})};
ACT.water=function(root,p,done){var say=h('p',{class:'say',text:'附近有水龍頭嗎？'}),box=h('div',{class:'opts'});root.appendChild(say);root.appendChild(box);
  box.appendChild(h('button',{type:'button',text:'有',onclick:function(){box.remove();say.textContent=F('去{0}，\n感覺水的溫度。\n沖多久都可以，我等你。',T(p.what||'沖一下手'));var b=h('button',{class:'btn',type:'button',text:'回來了'});root.appendChild(b);
    b.addEventListener('click',function(){b.remove();ask(root,say,[['水是——',['涼的','溫的','冰的']],['水碰到皮膚的感覺——',['滑滑的','刺刺的','很舒服','說不上來']],['現在手上——',['還濕濕的','擦乾了','有點涼']]],function(){done(GOOD.water)})})}}));
  box.appendChild(h('button',{type:'button',text:'沒有',onclick:function(){root.innerHTML='';ACT.touch(root,{obj:'離你最近的一樣東西'},done)}}))};
ACT.nature=function(root,p,done){var fin=false,raf=0,say=h('p',{class:'say',text:'看著這片風景，\n什麼都不用做。'}),box=h('div',{class:'scene sm'}),c=h('canvas',{class:'fog',role:'img','aria-label':'一片風景，有光點慢慢飄過'}),n=h('p',{class:'hint feel',text:'至少 20 秒，想看多久都可以。\n我會等你，看夠了再按。'}),b=h('button',{class:'btn feelb',type:'button',text:'我看夠了'});
  box.appendChild(c);root.appendChild(say);root.appendChild(box);root.appendChild(n);root.appendChild(b);
  var z=sizeCanvas(box,[c]),W=z.W,H=z.H,x=c.getContext('2d'),bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;var bx=bg.getContext('2d');bx.scale(z.d,z.d);drawScene(bx,W,H,p.theme||'山');
  var dark=(p.theme==='夜'),ms=[],t0=now();for(var i=0;i<9;i++)ms.push({x:Math.random()*W,y:Math.random()*H*0.8,r:2+Math.random()*3,v:4+Math.random()*7,ph:Math.random()*7});
  function frame(){if(fin)return;var t=(now()-t0)/1000;x.setTransform(1,0,0,1,0,0);x.drawImage(bg,0,0);x.setTransform(z.d,0,0,z.d,0,0);
    ms.forEach(function(m){var mx=(m.x+t*m.v)%(W+20)-10,my=m.y+Math.sin(t*0.5+m.ph)*8;x.fillStyle=dark?'rgba(250,236,170,'+(0.45+0.35*Math.sin(t*1.3+m.ph)).toFixed(2)+')':'rgba(255,255,255,0.55)';x.beginPath();x.arc(mx,my,m.r,0,7);x.fill()});raf=requestAnimationFrame(frame)}
  frame();hs.state={theme:p.theme,linger:true};
  b.addEventListener('click',function(){if(fin)return;fin=true;done(GOOD.nature)});
  return function(){fin=true;cancelAnimationFrame(raf)}};
ACT.smell=function(root,p,done){var say=h('p',{class:'say',text:'手邊有沒有聞得到味道的東西？'}),box=h('div',{class:'opts'});root.appendChild(say);root.appendChild(box);
  function go(obj){box.remove();ask(root,say,[[F('把{0}拿近一點，\n輕輕聞一下。味道——',T(obj)),['很淡','剛剛好','很濃']],['它聞起來比較——',['甜甜的','清爽的','苦苦的','說不上來']]],function(){linger(root,say,'再聞一次。\n只是聞，不用想它是什麼。',function(){done(GOOD.smell)},{hint:'想聞幾次都可以，越慢越好。\n我會等你，感受完了再按。'})})}
  [['咖啡或茶','那杯飲料'],['護手霜或肥皂','它'],['吃的東西','它'],['都沒有','自己的袖子或手背']].forEach(function(o){box.appendChild(h('button',{type:'button',text:o[0],onclick:function(){go(o[1])}}))})};
var KSETS={A:['我可以慢慢來。','這一刻，只做這一件事就好。','有這種感覺是可以的。'],B:['我已經做了現在能做的。','不用現在就想清楚。','我在這裡。'],C:['先顧好眼前這一步。','累了，休息一下沒關係。','這個感覺會過去。'],D:['我不用一次做完全部。','現在這樣就可以了。','我可以對自己好一點。']};
ACT.kind=function(root,p,done){var set=KSETS[p.what]||KSETS.A,say=h('p',{class:'say',text:'下面哪一句，\n比較像你現在想聽的？'}),box=h('div',{class:'opts one'});root.appendChild(say);root.appendChild(box);
  set.concat(['都不太像']).forEach(function(t,i){box.appendChild(h('button',{type:'button',text:t,onclick:function(){box.remove();vib(10);
    if(i>=set.length){done('沒關係，不用勉強。\n你剛剛停下來問了自己一句，這樣就夠了。');return}
    linger(root,say,F('在心裡慢慢唸給自己聽：\n「{0}」',T(t)),function(){done(GOOD.kind)},{hint:'唸幾次都可以，越慢越好。\n我會等你，感受完了再按。',btn:'我唸完了'})}}))})};
var CATS=['種水果','種早餐店賣的東西','樣廚房裡的東西','種動物','種顏色','個台灣的地名','種交通工具','樣包包裡常有的東西','種樹或花','種飲料','樣圓形的東西','種會飛的東西','樣便利商店買得到的東西','種海裡的東西','樣紅色的東西','種樂器','種球類運動','樣浴室裡的東西','種蔬菜','樣夜市小吃'].map(function(w){return {a:'cat',p:{what:w}}});
var DESCS=['手邊的一枝筆','你的鑰匙','手邊的杯子','你的手機，看它的背面','身上的一樣小東西，例如手錶或戒指','手邊的一張紙或一本書','一枚硬幣或一張卡片','離你最近的一樣小東西'].map(function(o){return {a:'describe',p:{obj:o}}});
var CLENCHES=Object.keys(CLENCH).map(function(t){return {a:'clench',p:{part:t}}});
var WATERS=['沖一下手','把手打濕，再甩一甩','用水拍一拍手腕'].map(function(w){return {a:'water',p:{what:w}}});
var NATURES=['山','海','夜','田','竹','湖','雪','夕','茶','沙'].map(function(t){return {a:'nature',p:{theme:t}}});
var KINDSAY=Object.keys(KSETS).map(function(k){return {a:'kind',p:{what:k}}});

/* ---------- 做完一個活動，附一句古人的話（使用者 12/29 10:24、10:28）----------
   只用古典、沒有著作權問題的句子；每句配得上剛做完的活動；一句原文、出處、一行白話。可以在首頁關掉，可以收藏。
   西方四句是自己翻的意譯。出處與查證紀錄在 huishen/QUOTES.md。 */
var QUOTES={
wipe:[['時時勤拂拭，勿使惹塵埃。','神秀（《六祖壇經》）','心上的霧，也是這樣一下一下擦掉的。'],['本來無一物，何處惹塵埃。','惠能（《六祖壇經》）','霧擦掉以後，風景本來就在那裡。'],['孰能濁以靜之徐清？','《道德經》第十五章','混濁的水，靜下來就會慢慢變清。']],
ripple:[['人莫鑑於流水，而鑑於止水。','《莊子・德充符》','水靜下來，才照得出東西。心也一樣。'],['水靜猶明，而況精神。','《莊子・天道》','水靜了都會變清澈，何況是人的心神。'],['半畝方塘一鑑開，天光雲影共徘徊。','朱熹〈觀書有感〉','小小一池水，靜下來就映得出整片天空。']],
trace:[['千里之行，始於足下。','《道德經》第六十四章','再長的線，也是從腳下這一步開始的。'],['合抱之木，生於毫末；九層之臺，起於累土。','《道德經》第六十四章','大樹從小芽長起，高臺從一筐土堆起。'],['欲速則不達。','《論語・子路》','剛剛走得慢，線才留得下來。']],
listen:[['蟬噪林逾靜，鳥鳴山更幽。','王籍〈入若耶溪〉','聽得見蟬和鳥，是因為四周和心裡都靜了。'],['空山不見人，但聞人語響。','王維〈鹿柴〉','看不見的東西，耳朵還是找得到。'],['姑蘇城外寒山寺，夜半鐘聲到客船。','張繼〈楓橋夜泊〉','一千多年前的那一聲鐘，他是真的停下來聽了。'],['大音希聲。','《道德經》第四十一章','最大的聲音，反而要很安靜才聽得到。']],
find:[['眾裡尋他千百度，驀然回首，那人卻在，燈火闌珊處。','辛棄疾〈青玉案・元夕〉','要找的東西，常常一直就在身邊。'],['何夜無月？何處無竹柏？但少閑人如吾兩人者耳。','蘇軾〈記承天寺夜遊〉','月亮和竹子天天都在，少的是停下來看的人。'],['你未看此花時，此花與汝心同歸於寂。你來看此花時，則此花顏色一時明白起來。','王陽明《傳習錄》','你去看它，它的顏色才亮起來。']],
touch:[['沾衣欲濕杏花雨，吹面不寒楊柳風。','志南〈絕句〉','他寫的是皮膚的感覺：雨有點濕，風不冷。'],['掬水月在手，弄花香滿衣。','于良史〈春山夜月〉','伸手去碰，才真的碰到了這個世界。'],['紙上得來終覺淺，絕知此事要躬行。','陸游〈冬夜讀書示子聿〉','用想的不夠，親手摸過才算知道。']],
pulse:[['重為輕根，靜為躁君。','《道德經》第二十六章','手上有一點重量，心就比較不會飄。'],['不動如山。','《孫子兵法・軍爭》','握著不動的這幾秒，你就是穩的。'],['在一粒沙裡看見世界……把無限握在手心。','布雷克〈天真的預兆〉（意譯）','專心握著一樣小東西，就夠了。']],
count:[['夜來風雨聲，花落知多少。','孟浩然〈春曉〉','他醒來第一件事，是去想落了幾朵花。'],['天下大事必作於細。','《道德經》第六十三章','大事都是從一個一個的小地方做起的。'],['一去二三里，煙村四五家。亭臺六七座，八九十枝花。','邵雍〈山村詠懷〉','一路走，一路數，眼睛就留在路上了。']],
body:[['行亦禪，坐亦禪，語默動靜體安然。','永嘉玄覺〈證道歌〉','走路、坐著都可以是練習，不用特別找地方。'],['心廣體胖。','《禮記・大學》','心放寬了，身體也跟著舒展開來。這裡的「胖」是安舒的意思。'],['久在樊籠裡，復得返自然。','陶淵明〈歸園田居〉','忙久了像關在籠子裡。回到身體的感覺，就是回到自然。']],
sip:[['喫茶去。','趙州從諗（《五燈會元》）','不管誰來問什麼，趙州都說：先去喝茶。'],['心不在焉，視而不見，聽而不聞，食而不知其味。','《禮記・大學》','心不在的時候，吃了也不知道味道。剛剛那一口，你在。'],['晚來天欲雪，能飲一杯無？','白居易〈問劉十九〉','好好喝一杯，本身就是一件值得做的事。']],
rest:[['行到水窮處，坐看雲起時。','王維〈終南別業〉','走到沒路的地方，就坐下來看雲。'],['欲窮千里目，更上一層樓。','王之渙〈登鸛雀樓〉','把眼睛放遠，心也跟著開了。'],['相看兩不厭，只有敬亭山。','李白〈獨坐敬亭山〉','靜靜看著遠方，遠方也靜靜陪著你。']],
watch:[['不是風動，不是幡動，仁者心動。','惠能（《六祖壇經》）','動的常常不是外面，是心裡的念頭。'],['風來疏竹，風過而竹不留聲；雁度寒潭，雁去而潭不留影。','洪應明《菜根譚》','念頭像風，吹過就過了，竹子不用留住它。'],['過去心不可得，現在心不可得，未來心不可得。','《金剛經》','念頭抓不住，所以也不用去抓。'],['擾亂人的不是事情本身，而是人對事情的看法。','愛比克泰德《手冊》第五則（意譯）','看得見自己的看法，就鬆了一點。'],['我們在想像裡受的苦，比在現實裡受的多。','塞內卡《道德書簡》第十三封（意譯）','很多擔心，只發生在腦子裡。']],
breath:[['致虛極，守靜篤。','《道德經》第十六章','讓心空一點、靜一點，守著就好。'],['專氣致柔，能嬰兒乎？','《道德經》第十章','氣順了、軟了，能不能像嬰兒那樣自然？'],['綿綿若存，用之不勤。','《道德經》第六章','細細的、若有若無的，不用費力。']],
cat:[['學問之道無他，求其放心而已矣。','《孟子・告子上》','孟子說，學問沒有別的，就是把跑掉的心找回來。'],['用志不分，乃凝於神。','《莊子・達生》','心思不分散，精神就聚起來了。'],['用心一也。','《荀子・勸學》','蚯蚓沒有爪牙，卻能鑽土，因為牠只做一件事。']],
describe:[['萬物靜觀皆自得。','程顥〈秋日偶成〉','靜下來看，每樣東西都有它自己的樣子。'],['細雨魚兒出，微風燕子斜。','杜甫〈水檻遣心〉','他一定是停下來看了很久，才看得到這麼小的事。'],['我的經驗，就是我願意去注意的那些東西。','威廉・詹姆斯《心理學原理》（意譯）','你注意什麼，那一刻的生活就是什麼。']],
clench:[['一張一弛，文武之道也。','《禮記・雜記》','弓不能一直拉滿，也不能一直鬆著。一緊一鬆才長久。'],['柔弱勝剛強。','《道德經》第三十六章','放鬆不是輸，鬆開的手反而有力。'],['飄風不終朝，驟雨不終日。','《道德經》第二十三章','再大的風雨也不會下一整天。緊繃也一樣，會過去。']],
water:[['上善若水。','《道德經》第八章','水不爭，流到哪裡就安在哪裡。'],['逝者如斯夫，不舍晝夜。','《論語・子罕》','水一直在流，剛剛那一刻也流過去了。'],['滄浪之水清兮，可以濯我纓；滄浪之水濁兮，可以濯我足。','《孟子・離婁上》','水清就洗帽帶，水濁就洗腳。來什麼，就用什麼。']],
nature:[['採菊東籬下，悠然見南山。','陶淵明〈飲酒・其五〉','不是特地去看，是一抬頭，山就在那裡。'],['天地有大美而不言。','《莊子・知北遊》','天地很美，可是它從來不說。要自己停下來看。'],['春有百花秋有月，夏有涼風冬有雪。若無閒事掛心頭，便是人間好時節。','無門慧開《無門關》','心裡沒有掛著事，每個季節都是好時節。']],
smell:[['人閒桂花落，夜靜春山空。','王維〈鳥鳴澗〉','人閒下來，才聞得到、聽得到桂花落下。'],['遙知不是雪，為有暗香來。','王安石〈梅花〉','眼睛分不出來的，鼻子知道。'],['如入芝蘭之室，久而不聞其香。','《孔子家語・六本》','待久了就聞不到。停一下，味道才又回來。']],
kind:[['日日是好日。','雲門文偃（《碧巖錄》）','不是每天都順利，而是每一天都可以好好過。'],['平常心是道。','南泉普願（《無門關》）','不用特別厲害，平平常常的心就是路。'],['不以物喜，不以己悲。','范仲淹〈岳陽樓記〉','心情不用跟著外面的好壞一直起落。'],['此心安處是吾鄉。','蘇軾〈定風波〉','心安下來的地方，就是家。']]
};
/* 回神小語：自己寫的短句（使用者 12/29 10:53：現代的觀念不必照抄，理解意思後用自己的話寫）。
   寫法：從正念、接納這類常見的觀念出發，配合活動重新寫；不改寫任何一句特定的名言，不掛任何人的名字。 */
var QOWN={
wipe:['不用一次擦完。擦到哪裡，就看見哪裡。','霧不是敵人，它只是還沒散。','慢不是落後。慢的時候，你才跟得上自己。'],
ripple:['水面不用你去撫平。等一下，它自己會靜。','心亂的時候，先別急著做什麼，等漣漪走完。','每一下都會散開，也都會過去。'],
trace:['只要顧眼前這一小段線，整條路就走完了。','走偏了就回到線上。回來的那一下，就是練習。','手到哪裡，心就到哪裡。'],
listen:['聲音只發生在現在。聽得到，你就在現在。','不用喜歡每個聲音，只要聽見它。','安靜不是沒有聲音，是你終於聽得到小聲的。'],
find:['東西一直都在，是你現在才看它。','眼睛往外找的時候，腦子就歇一下。','不用去別的地方，這裡就有東西可以看。'],
touch:['手碰得到的，都是真的、現在的。','擔心在腦子裡，桌子在手底下。','涼的、暖的、粗的、滑的，身體比想法更早知道。'],
pulse:['不用做什麼，握著就好。','這幾秒，你只負責感覺。','注意力像手，一次握一樣東西就好。'],
count:['一次數一個，心就一次只在一個地方。','數到哪裡忘了，就從那裡再數。沒有人在計分。','平常沒注意的東西，其實一直在陪你。'],
body:['身體不活在昨天，也不活在明天，它只在這裡。','緊的地方不用趕它走。知道它緊，就鬆了一半。','心跑遠的時候，身體是回家的路。'],
sip:['一口水，就是一小段完整的現在。','慢慢喝，是對自己客氣一點。','味道只在嘴裡這幾秒，所以值得專心。'],
rest:['把眼睛放遠，事情也跟著小一點。','遠方不會催你。','螢幕外面的世界，一直比螢幕大。'],
watch:['念頭會自己來。你不用趕它，也不用跟它走。','想法只是想法，不一定是事實。','發現自己分心的那一刻，你就已經回來了。','雲來了又走，天空還是天空。'],
breath:['呼吸不用管，它一直在做它的事。你只是來看看它。','這一口氣，只需要這一口氣的力氣。','不順也沒關係。知道它不順，就好。'],
cat:['讓腦子做一件小事，它就沒空亂跑。','想不到也沒關係，找的過程就是休息。','腦袋不一定要停下來，一次只走一條路就好。'],
describe:['看得夠仔細，平常的東西也會變新鮮。','你給它的每一秒注意，也是給自己的。','先看清楚眼前這一樣，其他的等一下再說。'],
clench:['不知道自己多用力，直到你放開。','放鬆不用學，放開就是。','一直握緊的東西，不一定要一直握著。'],
water:['水流過去就過去了，它不回頭。','涼涼的那一下，把你叫回這裡。','洗手是每天都有的機會：停一下，只感覺水。'],
nature:['山不趕時間，雲也不趕。','什麼都不做的這一會兒，不是浪費。','看著不會回你訊息的東西，是一種休息。'],
smell:['味道存不起來，只能現在聞。','鼻子不會想事情，所以它很會待在當下。','聞一下，就是提醒自己：我在這裡。'],
kind:['你會對別人說的那句好話，也可以對自己說。','不用等到變好，才對自己好。','一天裡有幾分鐘是留給自己的，就很好。']
};
function by(s){return LANG==='zh'||LANG==='ja'?'——'+s:'— '+s}
function qList(k,lg){lg=lg||LANG;var L=[],z=lg==='zh',A=(z?QUOTES:LX.q[lg]||{})[k]||[],B=(z?QOWN:LX.o[lg]||{})[k]||[],pre=z?'':lg+'.';A.forEach(function(q,i){L.push({id:pre+k+i,t:q[0],s:q[1],g:q[2]||''})});B.forEach(function(t,i){L.push({id:pre+k+'o'+i,t:t,s:'',g:''})});L.forEach(function(q){OUT[q.t]=OUT[q.g]=1;if(q.s)OUT[by(q.s)]=1});return L}
function quoteFor(a){var k=fkey(a),L=qList(k);if(!L.length)return null;S.qc=S.qc||{};var m=Infinity,c=[];L.forEach(function(q){var n=S.qc[q.id]||0;if(n<m){m=n;c=[q]}else if(n===m)c.push(q)});var q=pick(c);S.qc[q.id]=(S.qc[q.id]||0)+1;save();return q}
function quoteById(id){var m=/^(?:(en|ja|ko)\.)?([a-z]+?)(o?)(\d+)$/.exec(id);if(!m)return null;var L=qList(m[2],m[1]||'zh');for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function quoteView(stage,a,cont,msg){var q=(S.quote===false||NOQ)?null:quoteFor(a);
  if(!q){if(!msg){cont();return}stage.innerHTML='';hs.state={closing:true};stage.appendChild(h('p',{class:'say',text:msg}));stage.appendChild(h('button',{class:'btn q',type:'button',text:'繼續',onclick:cont}));return}
  stage.innerHTML='';if(msg)stage.appendChild(h('p',{class:'good',text:msg}));hs.state={quote:q};var goneOnce=false,box=h('div',{class:'qbox'}),hb=h('button',{class:'qfav',type:'button'});
  function hsync(){var on=!!(S.qf&&S.qf[q.id]);hb.innerHTML=heart(on);hb.classList.toggle('on',on);hb.setAttribute('aria-label',T(on?'已收藏這句話，按一下取消':'收藏這句話'));hb.setAttribute('aria-pressed',on?'true':'false')}
  function go(){if(goneOnce)return;goneOnce=true;cont()}
  hb.addEventListener('click',function(){S.qf=S.qf||{};if(S.qf[q.id])delete S.qf[q.id];else S.qf[q.id]=Date.now();save();hsync()});hsync();
  box.appendChild(h('p',{class:'qt'+(q.s?'':' own'),text:q.t}));box.appendChild(h('p',{class:'qs',text:q.s?by(q.s):'回神小語'}));if(q.g)box.appendChild(h('p',{class:'qg',text:q.g}));stage.appendChild(box);stage.appendChild(hb);
  stage.appendChild(h('button',{class:'btn q',type:'button',text:'繼續',onclick:go}))}

/* ---------- 看念頭：一段時間只做一件事，再回頭看有沒有念頭自己冒出來。有、沒有、不確定都對，沒有失敗 ---------- */
ACT.watch=function(root,p,done){
  var what=p.what||'只看著這個圓點',say=h('p',{class:'say'}),dot=h('div',{class:'wdot'});root.appendChild(say);root.appendChild(dot);
  function two(a,b){say.textContent=T(a);root.appendChild(h('button',{class:'btn q',type:'button',text:'繼續',onclick:function(){done(b)}}))}
  linger(root,say,F('接下來，\n{0}。',T(what)),function(){dot.remove();
      var box=h('div',{class:'opts one'});say.textContent=T('回來了。\n剛剛有別的念頭冒出來嗎？');root.appendChild(box);
      function opt(t,fn){box.appendChild(h('button',{type:'button',text:t,onclick:function(){box.remove();fn()}}))}
      opt('有',function(){ask(root,say,[['那個念頭比較像——',['過去的事','等一下的事','身邊的東西','說不上來']]],function(){two('它是自己冒出來的，\n不是你叫它來的。','念頭會來，也會走。\n你是看見它的那個人。')})});
      opt('沒有',function(){two('剛剛這段時間，\n你就在這裡。','念頭沒來的時候，\n你還是你。')});
      opt('不確定',function(){done('沒關係。\n光是回頭看一眼，就是在當下了。')})},{noOrb:true,hint:'至少 10 秒，越久越好。有念頭也沒關係。\n我會等你，感受完了再按。'});
};
var WATCHES=['只看著這個圓點','只聽著身邊的聲音','只感覺你的腳底','心裡慢慢從 1 數到 10','只看著自己的一隻手','只聽最遠的那個聲音','只感覺身體和椅子碰到的地方','心裡慢慢默念「現在」'].map(function(w){return {a:'watch',p:{what:w}}});

/* ---------- 活動五：震動（不考試，只是感覺） ---------- */
ACT.hold=function(root,p,done){
  var say=h('p',{class:'say',text:'把手機握在手裡，\n像握著一顆石頭。'}),b=h('button',{class:'btn',type:'button',text:'握好了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();ask(root,say,[['它在你手裡——',['涼涼的','溫溫的','差不多']],['它的重量——',['比想像的重','比想像的輕','剛剛好']],['用拇指摸摸它的邊緣。\n邊緣是——',['圓圓的','有稜角','說不上來']]],function(){
    linger(root,say,'再握著它一會兒。\n只是感覺它的重量。',function(){done(GOOD.hold)})})});
};
ACT.pulse=function(root,p,done){
  if(!canVib()||S.novib)return ACT.hold(root,p,done);
  var say=h('p',{class:'say',text:'把手機握在手裡。\n它會震幾下，只要感覺它。'}),b=h('button',{class:'btn',type:'button',text:'準備好了'}),strong=!!S.vstrong,triedStrong=strong;root.appendChild(say);root.appendChild(b);
  function why(){var f=vibInfo();if(!f)return '有些手機或瀏覽器不會震動，';if(!f.has)return '這支手機沒有震動的功能，';if(f.saver)return '手機開著省電模式，可能把震動關掉了，';return '這支手機現在震不起來，';}
  function toHold(){S.novib=true;save();cleanupTimers();root.innerHTML='';var q=h('p',{class:'say',text:F('沒關係。\n{0}\n我們改用手來感覺。',T(why()))});root.appendChild(q);root.appendChild(h('button',{class:'btn',type:'button',text:'好',onclick:function(){root.innerHTML='';ACT.hold(root,p,done)}}))}
  function none(){if(NB&&!triedStrong){triedStrong=true;strong=true;var old=root.querySelector('.opts');if(old)old.remove();say.textContent=T('換一種比較強的方式，\n再震一次。');b.textContent=T('準備好了');root.appendChild(b);return}toHold()}
  function go(){var n=3+Math.floor(Math.random()*3),pat=[1,700],tot=701,ok=false;for(var i=0;i<n;i++){var g=650+Math.round(Math.random()*500);pat.push(NB?420:280);tot+=NB?420:280;if(i<n-1){pat.push(g);tot+=g}}
    hs.state.n=n;hs.state.pat=pat;hs.state.strong=strong;ok=vibDo(pat,strong);hs.state.ok=ok;
    if(ok===false){toHold();return}
    b.remove();var old=root.querySelector('.opts');if(old)old.remove();say.textContent=T('閉上眼睛也可以……');
    later(function(){say.textContent=T('震完了。\n有感覺到震動嗎？');var box=h('div',{class:'opts one'});root.appendChild(box);
      box.appendChild(h('button',{type:'button',text:'有，感覺到了',onclick:function(){box.remove();if(strong&&!S.vstrong){S.vstrong=true;save()}done(GOOD.pulse)}}));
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
    root.appendChild(h('p',{class:'say',text:back?F('中間離開了 {0} 次，\n也回來了 {0} 次。',back):'你剛剛陪著自己的呼吸，注意力就在這裡。\n數字沒有好壞，只是紀錄。'}));
    function met(a,b){return h('div',{class:'met'},h('span',{text:a}),h('b',{text:b}))}
    root.appendChild(h('div',{class:'mets'},met('完整呼吸',F('{0} 次',rec.n)),met('每分鐘約',F('{0} 次',rec.bpm.toFixed(1))),met('平均吸氣',F('{0} 秒',rec.i.toFixed(1))),met('平均呼氣',F('{0} 秒',rec.o.toFixed(1)))));
    if(S.breath.length>1){var ul=h('ul',{class:'log'});S.breath.slice(1,5).forEach(function(b){ul.appendChild(h('li',{text:F('{0} {1}｜{2} 次｜吸 {3} 秒・呼 {4} 秒',b.d.slice(5),b.t,b.n,(+b.i).toFixed(1),(+b.o).toFixed(1))}))});root.appendChild(ul)}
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
function pathView(){var g=$('#grid'),nx=nextStation();g.innerHTML='';$('#pathsum').textContent=F('走過 {0} 站。想走哪一站都可以。',S.seen.length);
  ST.forEach(function(s,i){var seen=S.seen.indexOf(i)>=0;g.appendChild(h('button',{class:'stn'+(seen?' done':'')+(i===nx?' next':''),type:'button','aria-label':F(seen?'第 {0} 站 {1}，走過了':'第 {0} 站 {1}',i+1,T(s.t)),onclick:function(){goStation(i)}},stIcon(i,22),h('span',{text:F('{0}・{1}',i+1,T(s.t))})))});show('path')}

/* ---------- 回神一下：手 → 耳 → 眼 ---------- */
var HANDS=[['山','海','夜','田','竹','湖','雪','夕','茶','沙'].map(function(t){return {a:'wipe',p:{theme:t}}}),[0,1].map(function(n){return {a:'ripple',p:{night:n}}}).concat([{a:'ripple',p:{night:0,pal:'晨',what:'晨'}},{a:'ripple',p:{night:1,pal:'暮',what:'暮'}}]),['circle','wave','spiral','eight','heart','square','zig','leaf','loops'].map(function(t){return {a:'trace',p:{shape:t}}})];
var EARS=['bell','bird','drip','wood','chime','cricket','frog','owl','drum'].map(function(t){return {a:'listen',p:{targets:[t]}}});
var EYES=['藍色','紅色','綠色','黃色','白色','黑色'].map(function(k){return {a:'find',p:{kind:k}}}).concat([{a:'find',p:{label:'找 3 個圓圓的東西'}},{a:'find',p:{label:'找 3 個會反光、發亮的東西'}},{a:'find',p:{label:'找 3 個木頭做的東西'}},{a:'find',p:{label:'找 3 個軟軟的東西'}}]).concat(['找 3 個方方正正的東西','找 3 樣有字的東西','找 3 個有影子的地方','找 3 條直線','找 3 樣成對的東西','找 3 樣比手掌小的東西','找 3 種不一樣的材質','找 3 樣透明或半透明的東西'].map(function(l){return {a:'find',p:{label:l}}})).concat([{a:'find',p:{label:'找這裡最舊的 1 樣東西',n:1}},{a:'find',p:{label:'找這裡最亮的 1 個地方',n:1}}]);
var TOUCHES=['你的袖子或衣角','身邊的桌子或椅子','自己另一隻手的手背','離你最近的一樣東西','你坐著或站著的地方','自己的頭髮','手機的背面','身上的褲子或裙子','離你最近的一面牆','手邊的一枝筆或一把鑰匙','自己的耳垂','桌上的一張紙'].map(function(o){return {a:'touch',p:{obj:o}}});
var COUNTS=['盞燈','張椅子','扇窗或門','個杯子或瓶子','樣有字的東西','種顏色','個插座或開關','本書或本子','個把手','樣綠色的東西','雙鞋子','個圓形的東西'].map(function(w){return {a:'count',p:{what:w}}});
var BODIES=['腳底','肩膀','手掌','背','臉','脖子','眼睛','手指','膝蓋','大腿','耳朵','頭頂'].map(function(t){return {a:'body',p:{part:t}}});
var RESTS=['看看離你最遠的地方','看看窗外，或最遠的那面牆','看看天花板的一個角落','看看天空，或天花板上最亮的地方','看看離你最遠的一棵樹或一盆植物','看看最遠的一扇窗','看看遠處一樣不會動的東西','看看遠處一樣會動的東西'].map(function(w){return {a:'rest',p:{what:w}}});
/* 只要一下：手 → 耳 → 眼。每一步都先給「做得最少」的那一種 */
function quick(){var e=leastOf(EARS);e.p.need=2;e.p.real=2;start([typeLeast(HANDS),e,leastOf(EYES)],{kind:'quick'})}
/* 選時間的回神（5～20 分鐘）：一個活動做完再抽下一個，時間到就結束。
   抽法：十七類活動輪流，這一輪做得最少的先出；不連續兩次同一類；每類裡面先給做得最少的內容。呼吸不放進來。 */
var KINDS=[['hand',function(){return typeLeast(HANDS)}],['ear',function(){var e=leastOf(EARS);e.p.need=2;return e}],['eye',function(){return leastOf(EYES)}],['touch',function(){return leastOf(TOUCHES)}],['count',function(){return leastOf(COUNTS)}],['body',function(){return leastOf(BODIES)}],['rest',function(){return leastOf(RESTS)}],['mind',function(){return leastOf(WATCHES)}],['hold',function(){return {a:'pulse'}}],['sip',function(){return {a:'sip'}}],['cat',function(){return leastOf(CATS)}],['describe',function(){return leastOf(DESCS)}],['clench',function(){return leastOf(CLENCHES)}],['water',function(){return leastOf(WATERS)}],['nature',function(){return leastOf(NATURES)}],['smell',function(){return {a:'smell'}}],['kind',function(){return leastOf(KINDSAY)}]];
/* 排列原則：每一次回神都是「從手機走到真實世界」的一條路。
   ①第一個在手機上（接住注意力）②手機上的活動不連續：前半段每 1 個手機活動後面接 2 個真實世界的活動，後半段接 4 個
   ③最後 75 秒只給真實世界的活動，而且最後兩個一定是真實世界的，才結束。 */
var SCREENK={hand:1,ear:1,nature:1,mind:1};
function lastTwoWorld(){var st=run.steps,n=st.length;return n>=2&&!!META[st[n-1].a].w&&!!META[st[n-2].a].w}
function pickNext(){var used=run.used,last=run.last,m=Infinity,c=[];
  if(run.fav){var fl=favList();if(!fl.length)fl=SINGLE.slice(0,1);fl.forEach(function(f){var n=used[f[2]]||0;if(f[2]===last&&fl.length>1)return;if(n<m){m=n;c=[f]}else if(n===m)c.push(f)});var f=pick(c);run.last=f[2];used[f[2]]=(used[f[2]]||0)+1;return f[1]()[0]}
  if(!run.steps.length){run.last='hand';used.hand=1;run.sinceS=0;return typeLeast(HANDS)}
  var el=elapsed(),gap=el/run.target<0.5?2:4,wantScreen=el<run.target-75000&&(run.sinceS||0)>=gap;
  function scan(screen){m=Infinity;c=[];KINDS.forEach(function(k){var n=used[k[0]]||0;if(!!SCREENK[k[0]]!==screen)return;if(k[0]===last)return;if((k[0]==='sip'||k[0]==='water'||k[0]==='smell'||k[0]==='kind')&&n>=1)return;if((k[0]==='hold'||k[0]==='mind')&&n>=2)return;if(n<m){m=n;c=[k]}else if(n===m)c.push(k)})}
  scan(wantScreen);if(!c.length)scan(!wantScreen);
  var k=pick(c);run.last=k[0];used[k[0]]=(used[k[0]]||0)+1;run.sinceS=SCREENK[k[0]]?0:(run.sinceS||0)+1;return k[1]()}
function timed(min,fav){audio();S.min=min;save();run={steps:[],i:0,meta:{kind:'timed',fav:!!fav},timed:true,fav:!!fav,target:min*60000,t0:now(),used:{},last:null};show('play');next()}
var SINGLE=[['擦霧',function(){return [leastOf(HANDS[0])]},'wipe'],['漣漪',function(){return [leastOf(HANDS[1])]},'ripple'],['描線',function(){return [leastOf(HANDS[2])]},'trace'],['聽聲音',function(){return [leastOf(EARS)]},'listen'],['找東西',function(){return [leastOf(EYES)]},'find'],
  ['數一數',function(){return [leastOf(COUNTS)]},'count'],['摸一摸',function(){return [leastOf(TOUCHES)]},'touch'],['握著手機',function(){return [{a:'pulse'}]},'pulse'],['感覺身體',function(){return [leastOf(BODIES)]},'body'],['喝一口',function(){return [{a:'sip'}]},'sip'],['看遠方',function(){return [leastOf(RESTS)]},'rest'],['看念頭',function(){return [leastOf(WATCHES)]},'watch'],['分類遊戲',function(){return [leastOf(CATS)]},'cat'],['看仔細',function(){return [leastOf(DESCS)]},'describe'],['握緊放鬆',function(){return [leastOf(CLENCHES)]},'clench'],['沖沖手',function(){return [leastOf(WATERS)]},'water'],['看風景',function(){return [leastOf(NATURES)]},'nature'],['聞一聞',function(){return [{a:'smell'}]},'smell'],['一句好話',function(){return [leastOf(KINDSAY)]},'kind'],['跟著呼吸',function(){return [{a:'breath'}]},'breath']];

/* ---------- 首頁與結束畫面 ---------- */
function hero(){var c=$('#heroc'),r=c.getBoundingClientRect();if(!r.width)return;var d=Math.min(2,window.devicePixelRatio||1),hr=new Date().getHours(),th=hr<5?'夜':hr<11?'山':hr<17?'田':hr<19?'海':'夜';c.width=r.width*d;c.height=r.height*d;var x=c.getContext('2d');x.scale(d,d);drawScene(x,r.width,r.height,th);
  $('#greet').textContent=F('{0}幾分鐘，回到這裡',T(hr<5?'夜深了。':hr<11?'早安。':hr<17?'午安。':hr<19?'傍晚了。':'晚安。'));hs.hero=th}
function home(){remSync();vbSync();durSync();favHome();quotesHome();var pdo=$('#pdots');pdo.innerHTML='';ST.forEach(function(s,i){pdo.appendChild(h('i',{class:S.seen.indexOf(i)>=0?'on':'','data-s':s.all?'hand':META[s.s[0].a].s}))});var t=S.days[today()]||0;$('#stat').textContent=S.total?F('今天回來 {0} 次・總共 {1} 次',t,S.total):T('覺得心飄走的時候，按一下');
  var nx=nextStation();$('#pathp').textContent=S.seen.length?F('走過 {0} 站',S.seen.length):T('一站一個小活動');$('#pathgo').textContent=T(nx<0?'隨便走一站':(S.seen.length?'走下一站':'走第一站'));show('home');hero()}
var SENSE={cat:'腦袋',describe:'眼睛',clench:'身體的感覺',water:'手的觸感',nature:'眼睛',smell:'鼻子',kind:'對自己說的話',watch:'自己的注意力',count:'眼睛',body:'身體的感覺',sip:'嘴巴的感覺',rest:'眼睛',ripple:'手指的感覺',trace:'手指的感覺',wipe:'手指的感覺',listen:'耳朵',find:'眼睛',touch:'手的觸感',pulse:'手的感覺',breath:'自己的呼吸'};
var CHEER=['其實你已經做到了：\n透過感官的感受，\n把注意力拉回當下。','就是這樣。\n去感覺，注意力就回到這裡了。','心飄走沒關係。\n你剛剛已經把它帶回來了。','剛剛那一段時間，你是在這裡的。\n這就是專注當下。','你做得到，而且剛剛做到了。\n這個方法你隨時都帶在身上。'];
function listJoin(a){var n=a.length;if(n<2)return a[0]||'';if(LANG==='en')return a.slice(0,-1).join(', ')+' and '+a[n-1];if(LANG==='ja')return a.join('と');if(LANG==='ko')return a.join(', ');return a.slice(0,-1).join('、')+'和'+a[n-1]}
function cheer(m){var acts=m.acts||[],names=[];acts.forEach(function(a){var n=SENSE[a];if(n&&names.indexOf(n)<0)names.push(n)});
  var first=names.length>3?'你剛剛靠自己的感官，\n把注意力拉回了當下。':names.length?F('你剛剛靠{0}，\n把注意力拉回了當下。',listJoin(names.map(T))):'';
  var i=(S.ei||0)%CHEER.length;S.ei=(S.ei||0)+1;save();return {a:first,b:CHEER[i]}}
function endView(m){var c=$('#endc'),ch=cheer(m);c.innerHTML='';
  var acts=m.acts||[],row=h('div',{class:'icons'}),seenS=[];acts.forEach(function(a){var me=META[a];if(!me||seenS.indexOf(me.i)>=0||seenS.length>=5)return;seenS.push(me.i);var e=h('span',{class:'ibig','data-s':me.s});e.appendChild(icon(me.i,30));row.appendChild(e)});
  if(row.children.length===1){row.firstChild.className='ibig one';row.firstChild.innerHTML='';row.firstChild.appendChild(icon(META[acts[0]].i,46))}
  $('#end').setAttribute('data-s',acts.length?META[acts[acts.length-1]].s:'hand');c.appendChild(row);
  if(m.kind==='station'){var i=m.station,nx=nextStation();c.appendChild(h('p',{class:'big',text:F('第 {0} 站・{1}',i+1,T(ST[i].t))}))}
  else c.appendChild(h('p',{class:'big',text:'做到了。'}));
  if(ch.a)c.appendChild(h('p',{class:'endp strong',text:ch.a}));c.appendChild(h('p',{class:'endp',text:ch.b}));
  c.appendChild(h('p',{class:'endp small',text:m.kind==='station'&&S.seen.length>=ST.length?'小路都走過了。\n想回神的時候，它一直都在。':'看看四周，手機可以放下了。'}));
  if(m.kind==='timed'||m.kind==='quick'){c.lastChild.textContent=m.kind==='timed'?F('這次大約 {0} 分鐘。',m.mins):'';if(!c.lastChild.textContent)c.lastChild.remove();
    c.appendChild(h('p',{class:'endp q',text:'接下來，你要——'}));var ob=h('div',{class:'opts tri'});
    [['繼續工作','work'],['去休息','rest'],['做別的事','other']].forEach(function(o){ob.appendChild(h('button',{type:'button',text:o[0],onclick:function(){closing(m,o[1])}}))});c.appendChild(ob);
    c.appendChild(h('button',{class:'link',type:'button',text:'再做一次',onclick:function(){m.kind==='quick'?quick():timed(S.min||5,m.fav)}}));show('end');return}
  if(m.kind==='single'&&acts.length===1){var fk=fkey(acts[0]),fb=h('button',{class:'favb',type:'button'});var fs=function(){var on=!!(S.fav&&S.fav[fk]);fb.innerHTML=heart(on)+'<span>'+T(on?'已在我的最愛':'這個有幫助，加到我的最愛')+'</span>';fb.classList.toggle('on',on)};fb.addEventListener('click',function(){favToggle(fk);fs()});fs();c.appendChild(fb)}
  var col=h('div',{class:'col'});
  if(m.kind==='station'){if(nx>=0)col.appendChild(h('button',{class:'btn q',type:'button',text:'再走一站',onclick:function(){goStation(nx)}}))}
  else col.appendChild(h('button',{class:'btn q',type:'button',text:'再一次',onclick:function(){m.kind==='quick'?quick():m.kind==='timed'?timed(S.min||5):start(m.again(),m)}}));
  col.appendChild(h('button',{class:'btn',type:'button',text:'回首頁',onclick:home}));c.appendChild(col);
  show('end')}

/* 收尾第二頁：一句自己對自己說的話、一件帶著走的小事（不用手機），然後請他放下手機。App 裡可以直接關掉回神。 */
var CLOSE={work:['我可以繼續工作了。',['坐下來之前，先感覺一下椅子托住你的重量。','回去的第一分鐘，只做一件最小的事。','等一下伸手拿杯子的時候，感覺一下它的重量。','下一次站起來的時候，感覺腳踩到地面的那一下。']],
 rest:['我可以好好休息了。',['躺下之後，感覺一下枕頭和床托住你的地方。','關燈的時候，聽一聽房間裡最小的聲音。','洗臉或刷牙的時候，只感覺水的溫度。','喝水的時候喝慢一點，感覺它往下走。']],
 other:['我可以去做下一件事了。',['走過去的路上，數一數經過幾扇門。','下一次洗手的時候，感覺水流過手指。','等一下開門的時候，感覺門把是涼的還是暖的。','走路的時候，感覺腳跟先著地的那一下。']]};
function closing(m,key){var c=$('#endc'),d=CLOSE[key]||CLOSE.other,i=(S.ci||0)%d[1].length;S.ci=(S.ci||0)+1;S.lastClose=key;save();c.innerHTML='';hs.state={closing:key,task:d[1][i]};
  c.appendChild(h('p',{class:'big say1',text:d[0]}));c.appendChild(h('p',{class:'endp',text:F('帶著走的一件小事：\n{0}',T(d[1][i]))}));c.appendChild(h('p',{class:'endp strong',text:'現在，把手機放下。'}));
  var col=h('div',{class:'col'});
  if(NB&&NB.close)col.appendChild(h('button',{class:'btn',type:'button',text:'關掉回神',onclick:function(){try{NB.close()}catch(e){home()}}}));
  else col.appendChild(h('button',{class:'btn',type:'button',text:'好',onclick:home}));
  c.appendChild(col);if(NB&&NB.close)c.appendChild(h('button',{class:'link',type:'button',text:'回首頁',onclick:home}))}
hs.start=start;hs.closing=closing;hs.endView=endView;hs.S=S;hs.T=T;hs.F=F;hs.LANG=LANG;hs.josa=josa;hs.NAMES=NAME;hs.GOOD=GOOD;hs.CLENCH=CLENCH;hs.KSETS=KSETS;hs.CHEER=CHEER;hs.SENSE=SENSE;hs.SINGLE=SINGLE;hs.quoteById=quoteById;hs.ST=ST;hs.CLOSE=CLOSE;hs.QUOTES=QUOTES;hs.QOWN=QOWN;hs.qList=qList;hs.quoteView=quoteView;hs.run=function(){return run};hs.vkey=vkey;hs.pool={HANDS:HANDS,EARS:EARS,EYES:EYES,TOUCHES:TOUCHES,COUNTS:COUNTS,BODIES:BODIES,RESTS:RESTS,WATCHES:WATCHES,CATS:CATS,DESCS:DESCS,CLENCHES:CLENCHES,WATERS:WATERS,NATURES:NATURES,KINDSAY:KINDSAY};hs.KINDS=KINDS;hs.BODY=BODY;hs.NAME=NAME;hs.META=META;hs.icon=icon;hs.ACT=ACT;hs.SND=SND;hs.bedGraph=bedGraph;
$('#go').addEventListener('click',function(){timed(S.min||5)});$('#quick').addEventListener('click',quick);
[5,10,15,20].forEach(function(n){var b=h('button',{class:'dur',type:'button','data-min':n,text:F('{0} 分',n),onclick:function(){S.min=n;save();durSync()}});$('#durs').appendChild(b)});
function durSync(){var m=S.min||5;[].forEach.call($('#durs').children,function(b){var on=+b.getAttribute('data-min')===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});$('#gomin').textContent=F('{0} 分鐘',m);var fg=$('#favgo');if(fg)fg.textContent=F('只做我的最愛・{0} 分鐘',m)}
$('#pathgo').addEventListener('click',function(){var nx=nextStation();goStation(nx<0?leastStation():nx)});
$('#pathall').addEventListener('click',pathView);$('#pathback').addEventListener('click',home);
$('#quit').addEventListener('click',quit);$('#skip').addEventListener('click',function(){if(run)next()});$('#redo').addEventListener('click',redo);$('#back').addEventListener('click',back);hs.redo=redo;hs.back=back;
function chipFor(s){var a=s[2];return h('button',{class:'chip',type:'button','data-s':META[a].s,'data-a':a,onclick:function(){start(s[1](),{kind:'single',again:s[1]})}},ci(a,20),s[0])}
SINGLE.forEach(function(s){$('#chips').appendChild(chipFor(s))});
function favHome(){var fl=favList(),box=$('#favchips');box.innerHTML='';$('#favcard').hidden=!fl.length;$('#favtip').hidden=!!fl.length;fl.forEach(function(s){box.appendChild(chipFor(s))});$('#favgo').hidden=fl.length<2;$('#favgo').textContent=F('只做我的最愛・{0} 分鐘',S.min||5);
  [].forEach.call($('#chips').children,function(b){b.classList.toggle('isfav',!!(S.fav&&S.fav[b.getAttribute('data-a')]))})}
$('#fav').addEventListener('click',function(){favToggle(fkey(hs.cur));favSync()});$('#favgo').addEventListener('click',function(){timed(S.min||5,true)});
var snd=$('#snd');snd.checked=!!S.sound;snd.addEventListener('change',function(){S.sound=snd.checked;save()});
var qsw=$('#qsw');qsw.checked=S.quote!==false;qsw.addEventListener('change',function(){S.quote=qsw.checked;save()});
function quotesHome(){var ids=Object.keys(S.qf||{}).sort(function(a,b){return S.qf[b]-S.qf[a]}),box=$('#qlist');box.innerHTML='';$('#qcard').hidden=!ids.length;ids.forEach(function(id){var q=quoteById(id);if(!q)return;var li=h('div',{class:'qrow'}),rm=h('button',{class:'qfav on',type:'button','aria-label':'取消收藏'});rm.innerHTML=heart(true);rm.addEventListener('click',function(){delete S.qf[id];save();quotesHome()});li.appendChild(h('div',null,h('p',{class:'qt s',text:q.t}),h('p',{class:'qs',text:q.s?by(q.s):'回神小語'})));li.appendChild(rm);box.appendChild(li)})}
/* ---------- 提醒我回神（只有手機 App 有；使用者 12/29 15:14 提出）。設定存在原生那邊，這裡只負責畫面 ---------- */
var REM=NB&&NB.remindSave?1:0,remWant=null;
function remGet(){try{return JSON.parse(NB.remindState())}catch(e){return {}}}
function hm(m){return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
function clock(ms){var d=new Date(ms);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function seg(box,items,val,fn){box.innerHTML='';items.forEach(function(x){box.appendChild(h('button',{class:'dur'+(x[0]===val?' on':''),type:'button',text:x[1],'aria-pressed':x[0]===val?'true':'false',onclick:function(){fn(x[0])}}))})}
function remSave(c){NB.remindSave(JSON.stringify(c));remSync()}
/* 要用到通知時才問；手機沒開放通知，就先記住要做的事，允許之後接著做完 */
function remNeed(fn){if(remGet().ok){fn();return}remWant=fn;NB.remindAsk(false)}
window.__notify=function(){var ok=remGet().ok,f=remWant;remWant=null;if(ok&&f)f();S.remNo=!ok;save();remSync()};
var MUTE={vibrate:'你的手機現在是震動模式，鐘聲不會響，會改成震一下。',silent:'你的手機現在是靜音，鐘聲不會響。',zero:'你的手機「通知音量」是 0，鐘聲不會響。',dnd:'你的手機開著勿擾模式，鐘聲可能不會響。',channel:'手機把回神的鐘聲關掉了，所以不會響。'};
/* 按音量鍵不會離開 App，所以停在首頁時每 2 秒看一次原因還在不在 */
var muLast='';if(REM)setInterval(function(){if(hs.view!=='home'||document.hidden)return;var g=remGet(),m=(g.cfg&&g.cfg.way==='bell'&&MUTE[g.mute])?g.mute:'';if(m!==muLast)remSync()},2000);
function remSync(){var card=$('#remcard');if(!REM){card.hidden=true;return}card.hidden=false;
  var st=remGet(),c=st.cfg||{},ts=c.times||[],e=c.every&&c.every.until>Date.now()?c.every:null,list=$('#remlist');c.way=c.way||'vib';
  if(st.ok&&S.remNo){S.remNo=false;save()}
  $('#remno').hidden=!(!st.ok&&(S.remNo||ts.length||e));
  list.innerHTML='';ts.forEach(function(t,i){var on=t.on!==false,tm=h('input',{type:'time',value:hm(t.min),'aria-label':'提醒時間'}),sw=h('input',{type:'checkbox','aria-label':'開或關這個提醒'});sw.checked=on;
    tm.addEventListener('change',function(){var p=/^(\d+):(\d+)/.exec(tm.value);if(!p){tm.value=hm(t.min);return}t.min=+p[1]*60+ +p[2];t.on=true;remSave(c)});
    sw.addEventListener('change',function(){t.on=sw.checked;if(t.on)remNeed(function(){remSave(c)});else remSave(c);if(!remGet().ok)sw.checked=false});
    list.appendChild(h('div',{class:'remrow'},h('label',{class:'remon'},sw),tm,h('button',{class:'x',type:'button','aria-label':F('刪除 {0} 的提醒',hm(t.min)),text:'✕',onclick:function(){ts.splice(i,1);c.times=ts;remSave(c)}})))});
  $('#remadd').hidden=ts.length>=6;$('#remadd').onclick=function(){remNeed(function(){var m=ts.length?(ts[ts.length-1].min+180)%1440:(new Date().getHours()<10?630:900);while(ts.some(function(t){return t.min===m}))m=(m+30)%1440;ts.push({min:m,on:true});c.times=ts;remSave(c)})};
  $('#remwkl').hidden=!ts.length;$('#remwk').checked=!!c.wk;$('#remwk').onchange=function(){c.wk=this.checked;remSave(c)};
  var gap=S.remGap||60,hrs=S.remHrs||3;$('#remoff').hidden=!!e;$('#remrun').hidden=!e;
  if(e)$('#remrunt').textContent=F('每 {0} 分鐘提醒一次，到 {1} 自動停。',e.gap,clock(e.until))+(st.next>Date.now()?'\n'+F('下一次大約 {0}。',clock(st.next)):'');
  seg($('#remgap'),[[30,'30 分'],[60,'60 分'],[90,'90 分'],[120,'120 分']],gap,function(v){S.remGap=v;save();remSync()});
  seg($('#remhrs'),[[2,'2 小時'],[3,'3 小時'],[4,'4 小時'],[8,'8 小時']],hrs,function(v){S.remHrs=v;save();remSync()});
  $('#remgo').onclick=function(){remNeed(function(){c.every={gap:gap,until:Date.now()+hrs*3600000};remSave(c)})};
  $('#remstop').onclick=function(){delete c.every;remSave(c)};
  seg($('#remway'),[['quiet','安靜'],['vib','震動'],['bell','一聲鐘']],c.way,function(v){c.way=v;remSave(c)});
  $('#remtry').onclick=function(){remNeed(function(){NB.remindTry();remSync()})};
  var mu=c.way==='bell'&&MUTE[st.mute]?st.mute:'';muLast=mu;$('#remmute').hidden=!mu;$('#remmutet').textContent=mu?T(MUTE[mu]):'';$('#remvol').onclick=function(){if(NB.remindSound)NB.remindSound(mu)};
  $('#remskip').hidden=!st.skip;}
$('#remset').addEventListener('click',function(){NB.remindAsk(true)});
var vb=$('#vb');function vbSync(){vb.checked=!S.novib}vb.addEventListener('change',function(){S.novib=!vb.checked;save()});
$('#ver').textContent=' '+F(NB?'版本 {0}':'試用版 {0}',VER);
/* 選語言：跟著手機走，也可以自己選。換了就重新畫一次 */
seg($('#langs'),LANGS,LANG,function(v){S.lang=v;save();if(NB&&NB.setLang)NB.setLang(v);var u=location.href.replace(/([?&])lang=[^&]*&?/,'$1').replace(/[?&]$/,'');if(u!==location.href)location.replace(u);else location.reload()});
if(NB&&NB.setLang)NB.setLang(LANG);
document.addEventListener('visibilitychange',function(){if(document.hidden&&bed)stopBed(0.2)});
/* App 的返回鍵：活動中先回首頁（計時回神做過兩個以上會先給鼓勵），在首頁才離開 App */
window.__back=function(){if(hs.view==='play'){quit();return true}if(hs.view==='end'||hs.view==='path'){home();return true}return false};
window.__resume=function(){if(!REM)return;if(remWant&&remGet().ok){var f=remWant;remWant=null;f()}if(hs.view==='home')remSync()};
window.__pause=function(){vibStop();if(bed)stopBed(0.2)};
if(NB)document.documentElement.classList.add('app');
home();window.addEventListener('resize',function(){if(hs.view==='home')hero()});
})();
