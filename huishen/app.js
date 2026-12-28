/* 回神 0.1.1 — 最高原則：專注當下、放鬆。不計分、不會失敗、不鎖關、不限時。 */
(function(){
'use strict';
var VER='0.1.1';
var Q=new URLSearchParams(location.search),TEST=Q.get('test')==='1',K=TEST?0.03:1;
function $(s,r){return (r||document).querySelector(s)}
function h(tag,a){var e=document.createElement(tag),k,i;if(a)for(k in a){if(k==='text')e.textContent=a[k];else if(k==='class')e.className=a[k];else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==='string'?document.createTextNode(c):c)}return e}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function now(){return performance.now()}

/* ---------- 紀錄（只存在這支手機） ---------- */
var KEY='huishen.v1',S={seen:[],days:{},total:0,breath:[],sound:true,qi:0,novib:false,ei:0};
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);for(var k0 in o)S[k0]=o[k0]}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}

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
function cleanup(){tok++;timers.forEach(clearTimeout);timers=[];stopBed();try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}if(cleanFn){try{cleanFn()}catch(e){}cleanFn=null}}
function start(steps,meta){audio();run={steps:steps,i:0,meta:meta||{}};run.meta.acts=steps.map(function(x){return x.a});show('play');next()}
function next(){cleanup();if(!run)return;if(run.i>=run.steps.length){finish();return}
  var st=run.steps[run.i++],pd=$('#pd'),stage=$('#stage');pd.innerHTML='';if(run.steps.length>1)run.steps.forEach(function(_,j){pd.appendChild(h('i',{class:j<run.i?'on':''}))});
  stage.innerHTML='';hs.cur=st.a;hs.state={};hs.n=(hs.n||0)+1;var my=tok;cleanFn=ACT[st.a](stage,st.p||{},function(){if(my!==tok)return;setTimeout(function(){if(my===tok)next()},350*K)})||null}
function finish(){var m=run.meta;run=null;S.total++;var d=today();S.days[d]=(S.days[d]||0)+1;var ks=Object.keys(S.days).sort();while(ks.length>60)delete S.days[ks.shift()];
  if(m.station!=null&&S.seen.indexOf(m.station)<0)S.seen.push(m.station);save();endView(m)}
function quit(){cleanup();run=null;home()}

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
var GOOD={wipe:'看見了。\n你剛剛靠手指的感覺，慢慢把它擦完了。',listen:'都聽見了。\n你的耳朵剛剛一直在這裡。',find:'你剛剛真的看見它了。\n這就是回到當下。',found:'都找到了。\n你的眼睛剛剛一直在這裡。',touch:'感覺到了。\n你的手剛剛一直在這裡。',pulse:'感覺到了。\n你的注意力剛剛就在手上。',hold:'你剛剛一直握著它、感覺它。\n這樣就是在當下。'};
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

/* ---------- 活動二：聽（耳） ---------- */
function zone(label){var z=h('button',{class:'zone',type:'button'},h('span',{class:'rp'}),h('span',{class:'zt',text:label}));
  z.ripple=function(big){var r=z.firstChild;r.className='rp';void r.offsetWidth;r.className='rp '+(big?'a':'b')};z.label=function(t){z.lastChild.textContent=t};return z}
function dotsEl(){var d=h('div',{class:'dots','aria-hidden':'true'});d.set=function(n,k){d.innerHTML='';for(var i=0;i<n;i++)d.appendChild(h('i',{class:i<k?'on':''}))};return d}
ACT.listen=function(root,p,done){
  var targets=p.targets||['bell'],need=p.need||3,real=p.real==null?2:p.real,ti=0,hits=0,played=0,since=0,lastT=-1e9,claimed=true,phase=0,lastTap=-1e9,rn=0,gen=0;
  var say=h('p',{class:'say'}),z=zone('聽到就點'),dots=dotsEl(),alt=h('button',{class:'link',type:'button',text:'聽不到聲音？'});
  root.appendChild(say);root.appendChild(z);root.appendChild(dots);root.appendChild(alt);
  function p1(){if(!audio()){p2();return}phase=1;say.textContent='雨聲裡，聽到「'+NAME[targets[ti]]+'」就點一下';dots.set(need,0);startBed();loop()}
  function loop(){var g=gen;later(function(){if(phase!==1||g!==gen)return;var isT=since>=2||Math.random()<0.5,others=Object.keys(SND).filter(function(s){return s!==targets[ti]}),s=isT?targets[ti]:pick(others);play(s);
      if(isT){lastT=now();claimed=false;played++;since=0}else since++;hs.state.last=s;hs.state.claimed=claimed;hs.state.target=targets[ti];
      if(played>=need*3)later(function(){advance(g)},3200);else loop()},2400+Math.random()*2600)}
  function advance(g){if(g!==gen||phase<1||phase>=2)return;gen++;phase=1;
    if(ti<targets.length-1){ti++;hits=0;played=0;since=0;claimed=true;hs.state.claimed=true;say.textContent='好。現在換聽「'+NAME[targets[ti]]+'」';dots.set(need,0);loop()}else p2()}
  function p2(){gen++;phase=2;stopBed(1.5);alt.style.visibility='hidden';hs.state.phase=2;if(!real){phase=3;say.textContent=GOOD.listen;later(done,READ);return}
    say.textContent=(AC&&S.sound?'現在，':'')+'聽聽你身邊真正的聲音。\n聽到一個，就點一下。';z.label('聽到了');dots.set(real,0)}
  z.addEventListener('click',function(){var t=now();
    if(phase===1){if(!claimed&&t-lastT<3500){claimed=true;hits++;hs.state.claimed=true;z.ripple(true);vib(15);dots.set(need,hits);if(hits>=need){var g=gen;phase=1.5;later(function(){advance(g)},1200)}}else z.ripple(false)}
    else if(phase===2){if(t-lastTap<(TEST?0:1200))return;lastTap=t;rn++;z.ripple(true);vib(15);dots.set(real,rn);
      if(rn>=real){phase=3;say.textContent=GOOD.listen;later(done,READ)}else say.textContent=rn===1?'再聽一個，遠一點的。':'還有一個最小聲的。'}});
  alt.addEventListener('click',function(){if(phase<2)p2()});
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
  var say=h('p',{class:'say',text:'抬頭看看四周。\n'+label+'。'}),z=zone('找到了'),dots=dotsEl(),hint=h('p',{class:'hint',text:n>1?'找到一個，點一下':'找到了，點一下'});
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

/* ---------- 活動五：震動（不考試，只是感覺） ---------- */
ACT.hold=function(root,p,done){
  var say=h('p',{class:'say',text:'把手機握在手裡，\n像握著一顆石頭。'}),b=h('button',{class:'btn',type:'button',text:'握好了'});root.appendChild(say);root.appendChild(b);
  b.addEventListener('click',function(){b.remove();ask(root,say,[['它在你手裡——',['涼涼的','溫溫的','差不多']],['它的重量——',['比想像的重','比想像的輕','剛剛好']],['用拇指摸摸它的邊緣。\n邊緣是——',['圓圓的','有稜角','說不上來']]],function(){
    say.textContent='再握三秒。\n只是感覺它的重量。';var ring=h('div',{class:'ring3'});root.appendChild(ring);later(function(){ring.remove();say.textContent=GOOD.hold;later(done,READ)},3200)})});
};
ACT.pulse=function(root,p,done){
  if(!navigator.vibrate||S.novib)return ACT.hold(root,p,done);
  var say=h('p',{class:'say',text:'把手機握在手裡。\n它會震幾下，只要感覺它。'}),b=h('button',{class:'btn',type:'button',text:'準備好了'});root.appendChild(say);root.appendChild(b);
  function toHold(){S.novib=true;save();cleanupTimers();root.innerHTML='';var q=h('p',{class:'say',text:'沒關係。\n有些手機或瀏覽器不會震動，我們改用手來感覺。'});root.appendChild(q);later(function(){root.innerHTML='';ACT.hold(root,p,done)},2600)}
  function go(){var n=3+Math.floor(Math.random()*3),pat=[1,700],tot=701,ok=false;for(var i=0;i<n;i++){var g=650+Math.round(Math.random()*500);pat.push(280);tot+=280;if(i<n-1){pat.push(g);tot+=g}}
    hs.state.n=n;hs.state.pat=pat;try{ok=navigator.vibrate(pat)}catch(e){}hs.state.ok=ok;
    if(ok===false){toHold();return}
    b.remove();var old=root.querySelector('.opts');if(old)old.remove();say.textContent='閉上眼睛也可以……';
    later(function(){say.textContent='震完了。\n有感覺到震動嗎？';var box=h('div',{class:'opts one'});root.appendChild(box);
      box.appendChild(h('button',{type:'button',text:'有，感覺到了',onclick:function(){box.remove();say.textContent=GOOD.pulse;later(done,READ)}}));
      box.appendChild(h('button',{type:'button',text:'再震一次',onclick:function(){go()}}));
      box.appendChild(h('button',{type:'button',text:'沒有感覺到',onclick:toHold}))},(TEST?150:tot+600)/K)}
  b.addEventListener('click',go);
};
function cleanupTimers(){timers.forEach(clearTimeout);timers=[];try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}}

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
 {t:'擦一扇窗',k:'手',s:[{a:'wipe',p:{theme:'山'}}]},
 {t:'找藍色',k:'眼',s:[{a:'find',p:{kind:'藍色'}}]},
 {t:'雨裡的鐘',k:'耳',s:[{a:'listen',p:{targets:['bell']}}]},
 {t:'摸摸衣服',k:'摸',s:[{a:'touch',p:{obj:'你的袖子或衣角'}}]},
 {t:'握著手機',k:'握',s:[{a:'pulse'}]},
 {t:'海邊的窗',k:'手',s:[{a:'wipe',p:{theme:'海'}}]},
 {t:'找圓的',k:'眼',s:[{a:'find',p:{label:'找 3 個圓圓的東西'}}]},
 {t:'雨裡的鳥',k:'耳',s:[{a:'listen',p:{targets:['bird']}}]},
 {t:'摸摸桌椅',k:'摸',s:[{a:'touch',p:{obj:'身邊的桌子或椅子'}}]},
 {t:'找發亮的',k:'眼',s:[{a:'find',p:{label:'找 3 個會反光、發亮的東西'}}]},
 {t:'先鐘後鳥',k:'耳',s:[{a:'listen',p:{targets:['bell','bird'],need:2}}]},
 {t:'夜裡的窗',k:'手',s:[{a:'wipe',p:{theme:'夜'}}]},
 {t:'再握一次',k:'握',s:[{a:'pulse'}]},
 {t:'最遠的東西',k:'眼',s:[{a:'find',p:{n:1,label:'找到你現在看得到、最遠的一樣東西',qs:[['它的顏色——',['偏亮','偏暗','說不上來']],['它現在——',['在動','沒在動']]]}}]},
 {t:'水滴聲',k:'耳',s:[{a:'listen',p:{targets:['drip'],real:3}}]},
 {t:'自己的手',k:'摸',s:[{a:'touch',p:{obj:'自己另一隻手的手背'}}]},
 {t:'綠色和紅色',k:'眼',s:[{a:'find',p:{n:2,label:'找 2 個綠色的東西',qs:[]}},{a:'find',p:{n:2,label:'再找 2 個紅色的東西'}}]},
 {t:'三種聲音',k:'耳',s:[{a:'listen',p:{targets:['wood','drip','bell'],need:2}}]},
 {t:'田邊的窗',k:'手',s:[{a:'wipe',p:{theme:'田',strict:1}}]},
 {t:'走一整圈',k:'全',s:[{a:'wipe',p:{theme:'海'}},{a:'listen',p:{targets:['bird'],need:2}},{a:'find',p:{kind:'黃色'}},{a:'touch',p:{obj:'離你最近的一樣東西'}}]}
];
function nextStation(){for(var i=0;i<ST.length;i++)if(S.seen.indexOf(i)<0)return i;return -1}
function goStation(i){start(JSON.parse(JSON.stringify(ST[i].s)),{kind:'station',station:i})}
function pathView(){var g=$('#grid'),nx=nextStation();g.innerHTML='';$('#pathsum').textContent='走過 '+S.seen.length+' 站。想走哪一站都可以。';
  ST.forEach(function(s,i){var seen=S.seen.indexOf(i)>=0;g.appendChild(h('button',{class:'stn'+(seen?' done':'')+(i===nx?' next':''),type:'button','aria-label':'第 '+(i+1)+' 站 '+s.t+(seen?'，走過了':''),onclick:function(){goStation(i)}},h('b',{text:s.k}),h('span',{text:(i+1)+'・'+s.t})))});show('path')}

/* ---------- 回神一下：手 → 耳 → 眼 ---------- */
function quick(){var q=S.qi||0;S.qi=q+1;save();
  start([{a:'wipe',p:{theme:['山','海','夜','田'][q%4]}},{a:'listen',p:{targets:[['bell','bird','drip','wood'][q%4]],need:2,real:2}},{a:'find',p:{kind:['藍色','紅色','綠色','黃色','白色','黑色'][q%6]}}],{kind:'quick'})}
var SINGLE=[['擦霧',function(){return [{a:'wipe',p:{theme:pick(['山','海','夜','田'])}}]}],['聽聲音',function(){return [{a:'listen',p:{targets:[pick(['bell','bird','drip','wood'])]}}]}],['找東西',function(){return [{a:'find',p:{kind:pick(['藍色','紅色','綠色','黃色','白色','黑色'])}}]}],
  ['摸一摸',function(){return [{a:'touch',p:{obj:pick(['你的袖子或衣角','身邊的桌子或椅子','自己另一隻手的手背','離你最近的一樣東西'])}}]}],['握著手機',function(){return [{a:'pulse'}]}],['跟著呼吸',function(){return [{a:'breath'}]}]];

/* ---------- 首頁與結束畫面 ---------- */
function home(){vbSync();var t=S.days[today()]||0;$('#stat').textContent=S.total?('今天回來 '+t+' 次・總共 '+S.total+' 次'):'覺得心飄走的時候，按一下';
  var nx=nextStation();$('#pathp').textContent=S.seen.length?('走過 '+S.seen.length+' 站'):'一站一個小活動';$('#pathgo').textContent=nx<0?'隨便走一站':(S.seen.length?'走下一站':'走第一站');show('home')}
var SENSE={wipe:'手指的感覺',listen:'耳朵',find:'眼睛',touch:'手的觸感',pulse:'手的感覺',breath:'自己的呼吸'};
var CHEER=['其實你已經做到了：\n透過感官的感受，\n把注意力拉回當下。','就是這樣。\n去感覺，注意力就回到這裡了。','心飄走沒關係。\n你剛剛已經把它帶回來了。','剛剛那一段時間，你是在這裡的。\n這就是專注當下。','你做得到，而且剛剛做到了。\n這個方法你隨時都帶在身上。'];
function cheer(m){var acts=m.acts||[],names=[];acts.forEach(function(a){var n=SENSE[a];if(n&&names.indexOf(n)<0)names.push(n)});
  var first=names.length?('你剛剛靠'+(names.length>2?names.slice(0,-1).join('、')+'和'+names[names.length-1]:names.join('和'))+'，\n把注意力拉回了當下。'):'';
  var i=(S.ei||0)%CHEER.length;S.ei=(S.ei||0)+1;save();return {a:first,b:CHEER[i]}}
function endView(m){var c=$('#endc'),ch=cheer(m);c.innerHTML='';
  if(m.kind==='station'){var i=m.station,nx=nextStation();c.appendChild(h('div',{class:'stamp',text:ST[i].k}));c.appendChild(h('p',{class:'big',text:'第 '+(i+1)+' 站・'+ST[i].t}))}
  else c.appendChild(h('p',{class:'big',text:'做到了。'}));
  if(ch.a)c.appendChild(h('p',{class:'endp strong',text:ch.a}));c.appendChild(h('p',{class:'endp',text:ch.b}));
  c.appendChild(h('p',{class:'endp small',text:m.kind==='station'&&S.seen.length>=ST.length?'小路都走過了。\n想回神的時候，它一直都在。':'看看四周，手機可以放下了。'}));
  var col=h('div',{class:'col'});
  if(m.kind==='station'){if(nx>=0)col.appendChild(h('button',{class:'btn q',type:'button',text:'再走一站',onclick:function(){goStation(nx)}}))}
  else col.appendChild(h('button',{class:'btn q',type:'button',text:'再一次',onclick:function(){m.kind==='quick'?quick():start(m.again(),m)}}));
  col.appendChild(h('button',{class:'btn',type:'button',text:'回首頁',onclick:home}));c.appendChild(col);
  show('end')}

hs.S=S;hs.ST=ST;hs.ACT=ACT;hs.SND=SND;hs.bedGraph=bedGraph;
$('#go').addEventListener('click',quick);
$('#pathgo').addEventListener('click',function(){var nx=nextStation();goStation(nx<0?Math.floor(Math.random()*ST.length):nx)});
$('#pathall').addEventListener('click',pathView);$('#pathback').addEventListener('click',home);
$('#quit').addEventListener('click',quit);$('#skip').addEventListener('click',function(){if(run)next()});
SINGLE.forEach(function(s){$('#chips').appendChild(h('button',{class:'chip',type:'button',text:s[0],onclick:function(){start(s[1](),{kind:'single',again:s[1]})}}))});
var snd=$('#snd');snd.checked=!!S.sound;snd.addEventListener('change',function(){S.sound=snd.checked;save()});
var vb=$('#vb');function vbSync(){vb.checked=!S.novib}vb.addEventListener('change',function(){S.novib=!vb.checked;save()});
$('#ver').textContent=' 試用版 '+VER;
document.addEventListener('visibilitychange',function(){if(document.hidden&&bed)stopBed(0.2)});
home();
})();
