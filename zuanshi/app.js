/* 鑽石點點畫（網頁試玩版）。圖在 pics.js（tools/gen.py 產生）：每張 {id,c,n,w,p:[顏色],d:'每格是第幾個顏色'}。
   進度存 localStorage：zs.p.<id>={f:哪幾格貼了（16 進位，一個字 4 格）,s:選到第幾個顏色}；自己做的圖存 zs.own；設定存 zs.set。
   存不進去（無痕、空間滿）照樣能玩，只是關掉就沒了。畫面只由 show() 決定。
   畫圖：格子大小一律是整數像素。看全圖時畫在一張底圖上（貼一顆只改一格）；放大以後只畫看得到的格子（超過 700 格就把底圖拉大）。 */
(function(){
'use strict';
var VER='0.2.0',$=function(s){return document.querySelector(s)},L=window.L10;
var F=function(s){var a=arguments;return L?L.f.apply(L,a):s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};
var FT=window.__ft||CanvasRenderingContext2D.prototype.fillText,RM=false;
try{RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function now(){return performance.now()}

/* ---------- 存東西 ---------- */
var mem={};
function sget(k){try{var v=localStorage.getItem(k);if(v!=null)return v}catch(e){}return k in mem?mem[k]:null}
function sset(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}
function sdel(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}
function jget(k,d){try{var v=JSON.parse(sget(k));return v==null?d:v}catch(e){return d}}
var S={snd:false,cat:''};(function(){var o=jget('zs.set',{});for(var k in o)S[k]=o[k]})();
function saveS(){sset('zs.set',JSON.stringify(S))}

/* ---------- 顏色和圖 ---------- */
function rgb(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function mix(a,b,t){return'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')'}
function shade(h){var c=rgb(h),w=[255,255,255],k=[24,12,44],lum=(c[0]*299+c[1]*587+c[2]*114)/1000;
  return{b:h,l2:mix(c,w,.64),l1:mix(c,w,.36),t:mix(c,w,.17),d1:mix(c,k,.25),d2:mix(c,k,.45),e:mix(c,k,.66),soft:mix(c,[240,234,250],.52),tint:mix(c,[255,250,240],.74),ink:lum>150?'#2A2044':'#fff'}}
function prep(p){var n=p.w*p.w,c=new Uint8Array(n),t=[],k,i;for(k=0;k<p.p.length;k++)t.push(0);for(i=0;i<n;i++){k=parseInt(p.d.charAt(i),36);c[i]=k;t[k]++}p.cells=c;p.tot=t;p.n2=n;p.col=p.p.map(shade);return p}
function okPic(o){try{if(!o||typeof o.id!=='string'||!(o.w>=8&&o.w<=64)||!o.p||!o.p.length||o.p.length>36||typeof o.d!=='string'||o.d.length!==o.w*o.w)return false;
  for(var i=0;i<o.d.length;i++){var k=parseInt(o.d.charAt(i),36);if(!(k>=0&&k<o.p.length))return false}return o.p.every(function(h){return/^#[0-9a-fA-F]{6}$/.test(h)})}catch(e){return false}}
var CATS=window.ZS_CATS||[],PICS=(window.ZS_PICS||[]).filter(okPic).map(prep),OWN=[];
jget('zs.own',[]).forEach(function(o){if(okPic(o)){o.own=1;OWN.push(prep(o))}});
function saveOwn(){sset('zs.own',JSON.stringify(OWN.map(function(o){return{id:o.id,w:o.w,p:o.p,d:o.d}})))}
function byId(id){return PICS.concat(OWN).filter(function(p){return p.id===id})[0]}
function name(p){return p.own?F('我的照片 {0}',OWN.indexOf(p)+1):p.n}

/* ---------- 進度 ---------- */
var PR={};
function enc(f){var s='';for(var i=0;i<f.length;i+=4)s+=((f[i]<<3)|((f[i+1]|0)<<2)|((f[i+2]|0)<<1)|(f[i+3]|0)).toString(16);return s}
function prog(p){var r=PR[p.id];if(r)return r;r=PR[p.id]={f:new Uint8Array(p.n2),done:0,sel:0};var o=jget('zs.p.'+p.id,null);
  if(o&&typeof o.f==='string'&&o.f.length===Math.ceil(p.n2/4)){for(var i=0;i<p.n2;i++)if(parseInt(o.f.charAt(i>>2),16)>>(3-(i&3))&1){r.f[i]=1;r.done++}r.sel=o.s|0}return r}
function saveP(p){var r=PR[p.id];if(!r)return;if(r.done)sset('zs.p.'+p.id,JSON.stringify({f:enc(r.f),s:r.sel}));else sdel('zs.p.'+p.id)}
var saveT=0;function saveSoon(){if(saveT)return;saveT=setTimeout(function(){saveT=0;if(P)saveP(P)},400)}
function saveNow(){if(saveT){clearTimeout(saveT);saveT=0}if(P)saveP(P)}
window.addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',function(){if(document.hidden)saveNow()});

/* ---------- 鑽石和格子的畫法（全部自己畫） ---------- */
function gem(x,a,b,s,c){
  if(s<5){x.fillStyle=c.b;x.fillRect(a,b,s,s);if(s>=3){x.fillStyle=c.l1;x.fillRect(a,b,s,1);x.fillRect(a,b,1,s);x.fillStyle=c.d2;x.fillRect(a,b+s-1,s,1);x.fillRect(a+s-1,b,1,s)}return}
  x.fillStyle=c.e;x.fillRect(a,b,s,s);var o=s>=16?Math.max(1,Math.round(s*.03)):.5,z=s-2*o,e=z*.27;a+=o;b+=o;
  function q(col,p){x.fillStyle=col;x.beginPath();x.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()}
  q(c.l2,[a,b,a+z,b,a+z-e,b+e,a+e,b+e]);q(c.l1,[a,b,a+e,b+e,a+e,b+z-e,a,b+z]);q(c.d1,[a+z,b,a+z,b+z,a+z-e,b+z-e,a+z-e,b+e]);q(c.d2,[a,b+z,a+e,b+z-e,a+z-e,b+z-e,a+z,b+z]);
  x.fillStyle=c.b;x.fillRect(a+e,b+e,z-2*e,z-2*e);q(c.t,[a+e,b+e,a+z-e,b+e,a+e,b+z-e]);
  if(s>=9){var m=z-2*e,hx=a+e+m*.3,hy=b+e+m*.3,r=Math.max(.8,m*.2);x.fillStyle='rgba(255,255,255,.92)';q('rgba(255,255,255,.92)',[hx,hy-r,hx+r*.42,hy-r*.42,hx+r,hy,hx+r*.42,hy+r*.42,hx,hy+r,hx-r*.42,hy+r*.42,hx-r,hy,hx-r*.42,hy-r*.42])}}
function tile(x,a,b,s,c,num,hi,numMin){x.fillStyle=hi?'#FFC53D':c.tint;x.fillRect(a,b,s,s);
  if(s>=8){var g=Math.max(1,Math.round(s/26));x.fillStyle=hi?'rgba(120,70,0,.5)':'rgba(70,50,110,.2)';x.fillRect(a+s-g,b,g,s);x.fillRect(a,b+s-g,s,g)}
  if(s>=numMin){x.fillStyle=hi?'#2A1B00':'#4A3D6B';x.font=(hi?'800 ':'700 ')+Math.round(s*(num>9?.47:.58))+'px system-ui,-apple-system,sans-serif';x.textAlign='center';x.textBaseline='middle';FT.call(x,String(num),a+s/2,b+s/2+s*.05)}}
/* 一張小圖放每個顏色的三種樣子：鑽石、還沒貼、還沒貼而且是現在選的 */
function Atlas(){this.c=document.createElement('canvas');this.x=this.c.getContext('2d');this.key=''}
function build(at,s,p,numMin,gemsOnly){var key=p.id+'|'+s+'|'+numMin+'|'+(gemsOnly?1:0);if(at.key===key)return at;at.key=key;at.c.width=s*p.p.length;at.c.height=s*(gemsOnly?1:3);
  for(var k=0;k<p.p.length;k++){gem(at.x,k*s,0,s,p.col[k]);if(!gemsOnly){tile(at.x,k*s,s,s,p.col[k],k+1,false,numMin);tile(at.x,k*s,2*s,s,p.col[k],k+1,true,numMin)}}return at}
var TA=new Atlas();
/* 縮圖：貼了的畫鑽石，還沒貼的畫淡淡的顏色 */
function thumb(cv,p,f,px){var n=p.w,k=Math.max(2,Math.floor(px/n)),x=cv.getContext('2d');cv.width=cv.height=k*n;build(TA,k,p,99,true);
  for(var i=0;i<p.n2;i++){var a=(i%n)*k,b=(i/n|0)*k,c=p.cells[i];if(f&&!f[i]){x.fillStyle=p.col[c].soft;x.fillRect(a,b,k,k)}else x.drawImage(TA.c,c*k,0,k,k,a,b,k,k)}}

/* ---------- 畫面切換 ---------- */
var view='home',toastT;
function show(v){if(view==='play'&&v!=='play')leavePlay();$('#ask').hidden=true;$('#see').hidden=true;$('#toast').hidden=true;
  document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});
  if(v!=='home'&&view==='home'){try{history.pushState({v:1},'')}catch(e){}}view=v;document.body.className=v==='play'?'play':'';if(v==='home')home();window.scrollTo(0,0)}
window.addEventListener('popstate',function(){if(view!=='home')show('home')});
window.onBack=function(){if(!$('#see').hidden){$('#see-x').onclick();return true}if(!$('#ask').hidden){$('#ask-n').onclick();return true}if(view!=='home'){show('home');return true}return false};
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},2600)}
var askFn=null;
function ask(msg,yes,fn){$('#toast').hidden=true;$('#ask-t').textContent=msg;$('#ask-y').textContent=yes;askFn=fn;$('#ask').hidden=false}
$('#ask-y').onclick=function(){$('#ask').hidden=true;var f=askFn;askFn=null;if(f)f()};
$('#ask-n').onclick=function(){$('#ask').hidden=true;askFn=null};
$('#ask').onclick=function(e){if(e.target===this){this.hidden=true;askFn=null}};
function chips(box,val,set){[].forEach.call(box.children,function(b){b.setAttribute('aria-pressed',b.dataset.v1===String(val)?'true':'false');b.onclick=function(){set(b.dataset.v1);chips(box,b.dataset.v1,set)}})}

/* ---------- 選圖 ---------- */
function THPX(){return Math.round(172*Math.min(2,window.devicePixelRatio||1))}
function home(){var box=$('#h-cat'),g=$('#h-grid'),all=PICS.concat(OWN),fin=0;box.textContent='';g.textContent='';
  all.forEach(function(p){if(prog(p).done===p.n2)fin++});
  var cs=CATS.slice();if(OWN.length)cs.push(['own','我的照片']);if(!cs.some(function(c){return c[0]===S.cat}))S.cat=cs.length?cs[0][0]:'';
  cs.forEach(function(c){var b=document.createElement('button');b.textContent=c[1];b.dataset.c=c[0];b.setAttribute('aria-pressed',c[0]===S.cat?'true':'false');b.onclick=function(){S.cat=c[0];saveS();home()};box.appendChild(b)});
  $('#h-sum').textContent=F('貼好 {0} 張，一共 {1} 張',fin,all.length);
  (S.cat==='own'?OWN:PICS.filter(function(p){return p.c===S.cat})).forEach(function(p){g.appendChild(card(p))})}
function card(p){var cell=document.createElement('div'),b=document.createElement('button'),cv=document.createElement('canvas'),nm=document.createElement('b'),sm=document.createElement('small'),a=document.createElement('span'),d=document.createElement('span'),r=prog(p);
  cell.className='cell';b.className='pic';b.dataset.id=p.id;b.appendChild(cv);nm.textContent=name(p);b.appendChild(nm);
  a.setAttribute('data-raw','');a.textContent=p.w+'×'+p.w;d.textContent=p.w<=24?'簡單':p.w<=32?'普通':'大張';sm.appendChild(a);sm.appendChild(d);b.appendChild(sm);
  if(r.done){var i=document.createElement('i');if(r.done===p.n2){i.className='ok';i.textContent='完成'}else{i.setAttribute('data-raw','');i.textContent=Math.min(99,Math.max(1,Math.floor(r.done*100/p.n2)))+'%'}b.appendChild(i)}
  thumb(cv,p,r.f,THPX());b.onclick=function(){open(p)};cell.appendChild(b);
  if(p.own){var x=document.createElement('button');x.className='del';x.textContent='刪掉';x.onclick=function(){ask('要刪掉這張自己做的圖嗎？刪掉就找不回來了。','真的刪掉',function(){delOwn(p)})};cell.appendChild(x)}
  return cell}
function delOwn(p){var i=OWN.indexOf(p);if(i<0)return;OWN.splice(i,1);delete PR[p.id];sdel('zs.p.'+p.id);saveOwn();home();toast('刪掉了')}
$('#h-set').onclick=function(){setOpen()};$('#h-own').onclick=function(){ownOpen()};

/* ---------- 貼鑽石 ---------- */
var P=null,R=null,cv=$('#cv'),cx=cv.getContext('2d'),LYc=document.createElement('canvas'),LYx=LYc.getContext('2d'),HLc=document.createElement('canvas'),HLx=HLc.getContext('2d'),
    AT=new Atlas(),ATF=new Atlas(),V={s:0,fit:0,max:0,ox:0,oy:0,W:0,H:0,dpr:1,sel:0,left:[],fin:false,hint:-1},
    dirty=false,raf=0,lastDraw=0,anims=[],parts=[],tws=[],lastTw=0,tween=null,pts={},np=0,G=null,PIN=null,OUT=null;
function firstLeft(from){var n=P.p.length;for(var d=0;d<n;d++){var k=(from+d)%n;if(V.left[k]>0)return k}return 0}
function open(p){P=p;R=prog(p);V.left=p.tot.slice();for(var i=0;i<p.n2;i++)if(R.f[i])V.left[p.cells[i]]--;V.fin=R.done===p.n2;V.hint=-1;
  V.sel=R.sel<p.p.length&&V.left[R.sel]>0?R.sel:firstLeft(0);R.sel=V.sel;anims=[];parts=[];tws=[];tween=null;pts={};np=0;G=null;PIN=null;OUT=null;V.s=0;
  show('play');$('#p-t').textContent=name(p);ui();$('#tip').hidden=V.fin||!!sget('zs.tip');palette();progUp();size(true);if(V.fin)prepOut();if(!raf)raf=requestAnimationFrame(loop)}
function leavePlay(){if(G)clearTimeout(G.tm);saveNow();if(raf){cancelAnimationFrame(raf);raf=0}P=null;R=null;anims=[];parts=[];tws=[];tween=null;pts={};np=0;G=null}
function ui(){$('#p-play').hidden=V.fin;$('#done').hidden=!V.fin;$('#d-share').hidden=!canShare()}
function progUp(){var pc=R.done===P.n2?100:R.done?Math.min(99,Math.max(1,Math.floor(R.done*100/P.n2))):0;$('#p-bar').firstChild.style.width=(R.done*100/P.n2)+'%';$('#p-bar').setAttribute('aria-valuenow',pc);$('#p-pc').textContent=pc+'%'}
function palette(){var el=$('#pal');el.textContent='';el.scrollLeft=0;P.p.forEach(function(h,k){var b=document.createElement('button'),g=document.createElement('b'),sm=document.createElement('small');b.className='chip';b.setAttribute('data-raw','');b.dataset.k=k;
    g.style.background=h;g.style.color=P.col[k].ink;g.textContent=k+1;b.appendChild(g);b.appendChild(sm);b.onclick=function(){select(k)};el.appendChild(b)});
  for(var k=0;k<P.p.length;k++)chipUp(k);chipSee()}
function chipUp(k){var b=$('#pal').children[k],l=V.left[k];if(!b)return;b.disabled=!l;b.lastChild.textContent=l?l:'✓';b.setAttribute('aria-pressed',k===V.sel&&l?'true':'false');
  b.setAttribute('aria-label',l?F('{0} 號，還要 {1} 顆',k+1,l):F('{0} 號，貼完了',k+1))}
function chipSee(){var el=$('#pal'),b=el.children[V.sel];if(!b)return;var l=b.offsetLeft-el.offsetLeft,w=el.clientWidth;if(l<el.scrollLeft+8)el.scrollLeft=Math.max(0,l-60);else if(l+b.offsetWidth>el.scrollLeft+w-8)el.scrollLeft=l+b.offsetWidth-w+60}
function select(k){if(!P||V.fin||!V.left[k])return;var o=V.sel;V.sel=k;R.sel=k;chipUp(o);chipUp(k);chipSee();layer();dirty=true;saveSoon()}
/* 大小和位置：s 是一格幾個像素（整數），ox、oy 是圖的左上角在畫布的哪裡 */
function size(refit){if(!P)return;var r=$('#wrap').getBoundingClientRect();if(!r.width||!r.height)return;var d=Math.min(2,window.devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d),was=refit||!V.s||V.s===V.fit;
  V.dpr=d;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}V.W=W;V.H=H;var pad=Math.round(6*d);V.fit=Math.max(2,Math.floor(Math.min(W-2*pad,H-2*pad)/P.w));V.max=Math.max(V.fit,Math.round(64*d));
  if(was||V.s<V.fit)V.s=V.fit;if(V.s>V.max)V.s=V.max;clamp();layer();dirty=true}
function clampS(s){return Math.max(V.fit,Math.min(V.max,Math.round(s)))}
function clamp(){var B=P.w*V.s,m=Math.round(20*V.dpr);V.ox=B<=V.W?Math.round((V.W-B)/2):Math.max(V.W-B-m,Math.min(m,V.ox));V.oy=B<=V.H?Math.round((V.H-B)/2):Math.max(V.H-B-m,Math.min(m,V.oy))}
function canPan(){var B=P.w*V.s;return B>V.W||B>V.H}
function numMin(){return Math.round(12*V.dpr)}
function layer(){var n=P.w,s=V.fit;build(ATF,s,P,numMin());LYc.width=LYc.height=HLc.width=HLc.height=n*s;for(var i=0;i<P.n2;i++)cellTo(i)}
function cellTo(i){var n=P.w,s=V.fit,a=(i%n)*s,b=(i/n|0)*s,k=P.cells[i],row=R.f[i]?0:(k===V.sel&&!V.fin?2:1);LYx.drawImage(ATF.c,k*s,row*s,s,s,a,b,s,s);
  if(row===2){HLx.fillStyle='#fff';HLx.fillRect(a,b,s,s)}else HLx.clearRect(a,b,s,s)}
function setView(s,wx,wy){V.s=clampS(s);V.ox=Math.round(V.W/2-wx*V.s);V.oy=Math.round(V.H/2-wy*V.s);clamp();dirty=true}
function go(s1,wx,wy,ms){s1=clampS(s1);if(RM||!ms){tween=null;setView(s1,wx,wy);return}tween={s0:V.s,x0:(V.W/2-V.ox)/V.s,y0:(V.H/2-V.oy)/V.s,s1:s1,x1:wx,y1:wy,t0:now(),ms:ms}}
function star(x,a,b,r){x.beginPath();x.moveTo(a,b-r);x.quadraticCurveTo(a,b,a+r,b);x.quadraticCurveTo(a,b,a,b+r);x.quadraticCurveTo(a,b,a-r,b);x.quadraticCurveTo(a,b,a,b-r);x.fill()}
function draw(t){var x=cx,n=P.w,s=V.s,W=V.W,H=V.H,ox=V.ox,oy=V.oy,i,j,q,k,a;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle='#130D25';x.fillRect(0,0,W,H);
  var pa=(!RM&&!V.fin&&V.left[V.sel]>0)?(.5+.5*Math.sin(t/240))*.38:0;
  var i0=Math.max(0,Math.floor(-ox/s)),i1=Math.min(n-1,Math.floor((W-ox)/s)),j0=Math.max(0,Math.floor(-oy/s)),j1=Math.min(n-1,Math.floor((H-oy)/s));
  if(s===V.fit){x.drawImage(LYc,ox,oy);if(pa>0){x.globalAlpha=pa;x.drawImage(HLc,ox,oy);x.globalAlpha=1}}
  else if((i1-i0+1)*(j1-j0+1)>700){x.drawImage(LYc,ox,oy,n*s,n*s);if(pa>0){x.globalAlpha=pa;x.drawImage(HLc,ox,oy,n*s,n*s);x.globalAlpha=1}} /* 只放大一點點、格子還很多：把底圖拉大就好 */
  else{build(AT,s,P,numMin());
    for(j=j0;j<=j1;j++)for(i=i0;i<=i1;i++){q=j*n+i;k=P.cells[q];x.drawImage(AT.c,k*s,(R.f[q]?0:(k===V.sel&&!V.fin?2:1))*s,s,s,ox+i*s,oy+j*s,s,s)}
    if(pa>0){x.globalAlpha=pa;x.fillStyle='#fff';for(j=j0;j<=j1;j++)for(i=i0;i<=i1;i++){q=j*n+i;if(!R.f[q]&&P.cells[q]===V.sel)x.fillRect(ox+i*s,oy+j*s,s,s)}x.globalAlpha=1}}
  x.strokeStyle='rgba(255,197,61,.6)';x.lineWidth=Math.max(1,Math.round(V.dpr));x.strokeRect(ox-1,oy-1,n*s+2,n*s+2);
  for(a=anims.length-1;a>=0;a--){var A=anims[a],u=(t-A.t0)/A.ms;if(u>=1){anims.splice(a,1);continue}if(u<0)u=0;var px=ox+(A.i%n)*s,py=oy+(A.i/n|0)*s;
    if(A.t==='pop'){x.globalAlpha=(1-u)*.75;x.fillStyle='#fff';x.fillRect(px,py,s,s);x.globalAlpha=1}
    else if(A.t==='no'){var dx=RM?0:Math.sin(u*Math.PI*5)*(1-u)*Math.max(2,s*.16),w=Math.max(2,Math.round(s*.1));x.globalAlpha=1-u*u;x.strokeStyle='#FF5F8F';x.lineWidth=w;x.strokeRect(px+dx+w/2,py+w/2,s-w,s-w);x.globalAlpha=1}
    else if(A.t==='ring'){var rr=Math.max(s,14*V.dpr)*(RM?1.1:.9+.5*Math.abs(Math.sin(u*Math.PI*3)));x.globalAlpha=Math.min(1,(1-u)*2.5);x.strokeStyle='#fff';x.lineWidth=Math.round(7*V.dpr);x.beginPath();x.arc(px+s/2,py+s/2,rr,0,7);x.stroke();
      x.strokeStyle='#FF2E7E';x.lineWidth=Math.round(3.5*V.dpr);x.beginPath();x.arc(px+s/2,py+s/2,rr,0,7);x.stroke();x.globalAlpha=1}}
  if(V.fin&&!RM){if(t-lastTw>90){lastTw=t;tws.push({i:Math.floor(Math.random()*P.n2),t0:t})}
    for(a=tws.length-1;a>=0;a--){var T=tws[a],v=(t-T.t0)/700;if(v>=1){tws.splice(a,1);continue}x.globalAlpha=Math.sin(v*Math.PI);x.fillStyle='#fff';star(x,ox+(T.i%n)*s+s*.32,oy+(T.i/n|0)*s+s*.32,Math.max(3*V.dpr,s*1.15)*(0.5+.5*Math.sin(v*Math.PI)))}x.globalAlpha=1}
  for(a=parts.length-1;a>=0;a--){var p=parts[a],w2=(t-p.t0)/p.ms;if(w2>=1){parts.splice(a,1);continue}if(w2<0)continue;var e=w2*(2-w2);x.globalAlpha=1-w2*w2;x.fillStyle=p.c;star(x,p.x+p.vx*e,p.y+p.vy*e+p.g*w2*w2,p.r*(1-.5*w2))}
  x.globalAlpha=1}
function loop(t){if(view!=='play'||!P){raf=0;return}raf=requestAnimationFrame(loop);
  if(tween){var u=Math.min(1,(t-tween.t0)/tween.ms),e=u*(2-u);setView(tween.s0+(tween.s1-tween.s0)*e,tween.x0+(tween.x1-tween.x0)*e,tween.y0+(tween.y1-tween.y0)*e);if(u>=1)tween=null}
  if(dirty||anims.length||parts.length||tws.length||(!RM&&t-lastDraw>=50)){dirty=false;lastDraw=t;draw(t)}}
/* 貼一顆 */
function put(q){var k=P.cells[q];R.f[q]=1;R.done++;V.left[k]--;cellTo(q);if(!RM)anims.push({t:'pop',i:q,t0:now(),ms:170});dirty=true;tick(k);chipUp(k);progUp();saveSoon();
  if(!$('#tip').hidden){$('#tip').hidden=true;sset('zs.tip','1')}
  if(R.done===P.n2)finish();else if(V.left[k]===0){var nx=firstLeft(k);if(G)G.mode='stop';toast(F('{0} 號貼完了，換 {1} 號',k+1,nx+1));select(nx)}}
/* 手指附近、號碼對的格子都貼（格子小的時候不用點得很準） */
function brush(x,y){var n=P.w,s=V.s,r=13*V.dpr,hit=0,sel=V.sel,ci=Math.floor((x-V.ox)/s),cj=Math.floor((y-V.oy)/s),
    i0=Math.max(0,Math.floor((x-r-V.ox)/s)),i1=Math.min(n-1,Math.floor((x+r-V.ox)/s)),j0=Math.max(0,Math.floor((y-r-V.oy)/s)),j1=Math.min(n-1,Math.floor((y+r-V.oy)/s));
  for(var j=j0;j<=j1;j++)for(var i=i0;i<=i1;i++){var q=j*n+i;if(R.f[q]||P.cells[q]!==sel)continue;var dx=V.ox+(i+.5)*s-x,dy=V.oy+(j+.5)*s-y;
    if((i===ci&&j===cj)||dx*dx+dy*dy<=r*r){put(q);hit++;if(!P||V.fin||V.sel!==sel)return hit}}
  return hit}
function cellAt(x,y){var n=P.w,i=Math.floor((x-V.ox)/V.s),j=Math.floor((y-V.oy)/V.s);return i<0||j<0||i>=n||j>=n?-1:j*n+i}
function miss(x,y){var q=cellAt(x,y);if(q<0||R.f[q]||P.cells[q]===V.sel)return;anims.push({t:'no',i:q,t0:now(),ms:420});dirty=true;V.missed=(V.missed|0)+1;
  var b=$('#pal').children[P.cells[q]];if(b){b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');setTimeout(function(){b.classList.remove('nudge')},600)}}
function finish(){V.fin=true;saveNow();if(G)G.mode='stop';$('#toast').hidden=true;layer();ui();size(true);prepOut();fanfare();
  if(!RM){var t=now(),cxp=V.W/2,cyp=V.H/2,d=V.dpr;for(var i=0;i<70;i++){var a=Math.random()*6.283,sp=(60+Math.random()*190)*d;parts.push({x:cxp,y:cyp,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40*d,g:120*d,r:(5+Math.random()*9)*d,c:i%4===0?'#fff':P.p[i%P.p.length],t0:t+Math.random()*350,ms:1300+Math.random()*900})}}
  dirty=true}
/* 手指：一指貼（放大以後，從不是這個號碼的地方開始拖＝移動圖）；兩指放大縮小和移動 */
function pos(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*V.dpr,y:(e.clientY-r.top)*V.dpr}}
function two(){var k=Object.keys(pts),a=pts[k[0]],b=pts[k[1]];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(10,Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)))}}
cv.addEventListener('pointerdown',function(e){if(!P)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}var p=pos(e);pts[e.pointerId]=p;np=Object.keys(pts).length;tween=null;
  if(np===1){var g=G={mode:'pend',id:e.pointerId,x:p.x,y:p.y,lx:p.x,ly:p.y,n:0,far:0};g.tm=setTimeout(function(){if(G===g)begin()},70)}
  else if(np===2){if(G)clearTimeout(G.tm);G=null;var t=two();PIN={d:t.d,s:V.s,wx:(t.x-V.ox)/V.s,wy:(t.y-V.oy)/V.s}}});
/* 手指放下去先等一下下（70 毫秒，或手指動了、放開了）才決定：第二根手指馬上跟著放下來的話，就是要放大縮小，不貼 */
function begin(){var g=G;if(!g||g.mode!=='pend'||!P)return;clearTimeout(g.tm);g.ox0=V.ox;g.oy0=V.oy;if(V.fin){g.mode=canPan()?'pan':'wait';return}
  var pan=canPan(),h=brush(g.x,g.y);g.n+=h;if(g.mode==='pend')g.mode=(h||!pan)?'fill':'wait'}
cv.addEventListener('pointermove',function(e){var q=pts[e.pointerId];if(!q||!P)return;e.preventDefault();var p=pos(e);q.x=p.x;q.y=p.y;
  if(np>=2){if(PIN){var t=two(),s=clampS(PIN.s*t.d/PIN.d);V.s=s;V.ox=Math.round(t.x-PIN.wx*s);V.oy=Math.round(t.y-PIN.wy*s);clamp();dirty=true}return}
  if(!G||G.id!==e.pointerId)return;if(G.mode==='pend')begin();G.far=Math.max(G.far,Math.abs(p.x-G.x)+Math.abs(p.y-G.y));
  if(G.mode==='fill'){var dx=p.x-G.lx,dy=p.y-G.ly,d=Math.sqrt(dx*dx+dy*dy),st=Math.max(1,Math.ceil(d/(V.s*.5)));for(var k=1;k<=st&&G&&G.mode==='fill';k++)G.n+=brush(G.lx+dx*k/st,G.ly+dy*k/st);if(G){G.lx=p.x;G.ly=p.y}}
  else if(G.mode==='wait'){if(G.far>10*V.dpr){G.mode='pan';G.x=p.x;G.y=p.y;G.ox0=V.ox;G.oy0=V.oy}}
  else if(G.mode==='pan'){V.ox=G.ox0+Math.round(p.x-G.x);V.oy=G.oy0+Math.round(p.y-G.y);clamp();dirty=true}});
function up(e){var p=pts[e.pointerId];if(!p)return;delete pts[e.pointerId];np=Object.keys(pts).length;
  if(G&&G.id===e.pointerId){if(G.mode==='pend'){if(e.type==='pointerup')begin();else clearTimeout(G.tm)}if(P&&!V.fin&&e.type==='pointerup'&&(G.mode==='wait'||G.mode==='fill')&&!G.n&&G.far<10*V.dpr)miss(p.x,p.y);G=null}
  PIN=null;if(np===1&&P){var id=Object.keys(pts)[0],q=pts[id];G={mode:'pan',id:+id,x:q.x,y:q.y,ox0:V.ox,oy0:V.oy,n:1,far:1e9}}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',function(e){if(pts[e.pointerId])up(e)});
cv.addEventListener('wheel',function(e){if(!P)return;e.preventDefault();var p=pos(e),s=clampS(V.s*(e.deltaY<0?1.2:1/1.2)+(e.deltaY<0?1:-1)),wx=(p.x-V.ox)/V.s,wy=(p.y-V.oy)/V.s;tween=null;V.s=s;V.ox=Math.round(p.x-wx*s);V.oy=Math.round(p.y-wy*s);clamp();dirty=true},{passive:false});
$('#v-play').addEventListener('touchmove',function(e){if(!e.target.closest||!e.target.closest('.pal'))e.preventDefault()},{passive:false});
window.addEventListener('resize',function(){if(view==='play')size(false)});
try{new ResizeObserver(function(){if(view==='play'&&P)size(false)}).observe($('#wrap'))}catch(e){}
function mid(){return{x:(V.W/2-V.ox)/V.s,y:(V.H/2-V.oy)/V.s}}
$('#p-in').onclick=function(){if(!P)return;var m=mid();go(Math.max(V.s+1,V.s*1.6),m.x,m.y,180)};
$('#p-out').onclick=function(){if(!P)return;var m=mid();go(Math.min(V.s-1,V.s/1.6),m.x,m.y,180)};
$('#p-fit').onclick=function(){if(!P)return;go(V.fit,P.w/2,P.w/2,220)};
$('#p-hint').onclick=function(){if(!P||V.fin)return;var n=P.w,m=mid(),best=-1,bd=1e9;for(var q=0;q<P.n2;q++)if(!R.f[q]&&P.cells[q]===V.sel){var dx=(q%n)+.5-m.x,dy=(q/n|0)+.5-m.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=q}}
  if(best<0)return;V.hint=best;go(Math.max(V.s,Math.min(V.max,Math.round(30*V.dpr))),(best%n)+.5,(best/n|0)+.5,260);anims=anims.filter(function(a){return a.t!=='ring'});anims.push({t:'ring',i:best,t0:now()+(RM?0:200),ms:1900});dirty=true};
$('#p-x').onclick=$('#d-next').onclick=function(){show('home')};
$('#p-re').onclick=function(){if(!P)return;if(!R.done){toast('這張還沒開始貼');return}ask('這張圖要重來嗎？貼好的鑽石會全部清掉。','真的重來',function(){if(!P)return;var p=P;delete PR[p.id];sdel('zs.p.'+p.id);if(saveT){clearTimeout(saveT);saveT=0}open(p);toast('重來了')})};

/* ---------- 完成：存成圖片、分享 ---------- */
function picture(){var n=P.w,cs=Math.floor(1200/n),m=Math.round(cs*1.4),c=document.createElement('canvas'),x=c.getContext('2d'),B=n*cs,at=build(new Atlas(),cs,P,99,true);c.width=c.height=B+2*m;
  x.fillStyle='#1C1433';x.fillRect(0,0,c.width,c.height);x.fillStyle='#FFC53D';x.fillRect(m-8,m-8,B+16,B+16);x.fillStyle='#130D25';x.fillRect(m-3,m-3,B+6,B+6);
  for(var q=0;q<P.n2;q++)x.drawImage(at.c,P.cells[q]*cs,0,cs,cs,m+(q%n)*cs,m+(q/n|0)*cs,cs,cs);return c}
function fname(){return'zuanshi_'+P.id+'.png'}
function nat(){try{return!!(window.AndroidBridge&&AndroidBridge.shareImage)}catch(e){return false}}
function canShare(){if(nat())return true;try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'],{type:'image/png'})],'a.png',{type:'image/png'})]}))}catch(e){return false}}
function prepOut(){OUT=null;var p=P;try{var c=picture();if(c.toBlob)c.toBlob(function(b){if(b&&P===p)OUT={b:b,c:c}},'image/png')}catch(e){}}
function see(c){$('#toast').hidden=true;try{$('#see-i').src=(c||picture()).toDataURL('image/png');$('#see').hidden=false}catch(e){toast('沒有存成功，再試一次')}}
$('#see-x').onclick=function(){$('#see').hidden=true;$('#see-i').removeAttribute('src')};
function download(b){var a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000);toast('存到手機的「下載」裡了')}
$('#d-save').onclick=function(){if(!P)return;
  try{if(window.AndroidBridge&&AndroidBridge.saveImage){toast(AndroidBridge.saveImage(picture().toDataURL('image/png'),fname())?'存到手機的相簿裡了':'沒有存成功，再試一次');return}}catch(e){}
  try{if(!('download' in document.createElement('a')))return see(OUT&&OUT.c);if(OUT)return download(OUT.b);var c=picture();if(!c.toBlob)return see(c);c.toBlob(function(b){if(b)download(b);else see(c)},'image/png')}catch(e){see()}};
$('#d-share').onclick=function(){if(!P)return;if(nat()){try{if(!AndroidBridge.shareImage(picture().toDataURL('image/png'),fname()))toast('沒辦法分享，請改按「存成圖片」')}catch(e){toast('沒辦法分享，請改按「存成圖片」')}return}var send=function(b){try{navigator.share({files:[new File([b],fname(),{type:'image/png'})]}).catch(function(e){if(!e||e.name!=='AbortError')toast('沒辦法分享，請改按「存成圖片」')})}catch(e){toast('沒辦法分享，請改按「存成圖片」')}};
  if(OUT)send(OUT.b);else try{picture().toBlob(function(b){if(b)send(b)},'image/png')}catch(e){toast('沒辦法分享，請改按「存成圖片」')}};

/* ---------- 聲音（預設關；自己合成，沒有聲音檔） ---------- */
var AC=null,lastTick=0,NOTES=[523,587,659,784,880,1047,1175,1319];
function tone(f,d,v,dt){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(dt||0);o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
function tick(k){if(!S.snd)return;var t=now();if(t-lastTick<40)return;lastTick=t;tone(NOTES[k%NOTES.length],.09,.07)}
function fanfare(){if(!S.snd)return;[523,659,784,1047,1319].forEach(function(f,i){tone(f,.28,.09,i*.11)})}

/* ---------- 用自己的照片做一張 ---------- */
var fi=$('#fi'),O={src:null,g:32,nc:12,pic:null};
function ownOpen(){O.src=null;O.pic=null;show('own');ownUi()}
function ownUi(){var has=!!O.pic;$('#o-has').hidden=!has;$('#o-pick').hidden=has;$('#o-say').hidden=has;if(!has)return;
  var c=$('#o-col');if(!c.firstChild)[8,12,16].forEach(function(n){var b=document.createElement('button');b.dataset.v1=n;b.textContent=F('{0} 種',n);c.appendChild(b)});
  chips($('#o-size'),O.g,function(v){O.g=+v;ownMake()});chips(c,O.nc,function(v){O.nc=+v;ownMake()})}
$('#o-x').onclick=function(){show('home')};$('#o-pick').onclick=$('#o-re').onclick=function(){fi.value='';fi.click()};
fi.onchange=function(){var f=fi.files&&fi.files[0];if(f)ownFile(f)};
function ownFile(f){if(!f||(f.type&&!/^image\//.test(f.type))){toast('這個不是照片，換一張試試');return Promise.resolve(false)}toast('正在打開…');
  return loadSrc(f).then(function(d){if(view!=='own')return false;O.src=d;ownMake();ownUi();$('#toast').hidden=true;return true},function(){toast('這張打不開，換一張試試');return false})}
/* 取正中間的正方形，縮成 480×480（很大的照片先縮一次，顏色比較不會亂）。透明的地方當白色。 */
function loadSrc(f){return new Promise(function(ok,no){var u;try{u=URL.createObjectURL(f)}catch(e){return no(e)}var im=new Image();
  im.onload=function(){try{var w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw new Error('empty');var sd=Math.min(w,h),mdl=Math.min(sd,960),a=document.createElement('canvas'),b=document.createElement('canvas'),x=a.getContext('2d');
      a.width=a.height=mdl;x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,mdl,mdl);x.drawImage(im,(w-sd)/2,(h-sd)/2,sd,sd,0,0,mdl,mdl);
      b.width=b.height=480;x=b.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,480,480);ok(x.getImageData(0,0,480,480).data)}catch(e){no(e)}finally{try{URL.revokeObjectURL(u)}catch(e){}}};
  im.onerror=function(){try{URL.revokeObjectURL(u)}catch(e){}no(new Error('bad'))};im.src=u})}
/* 每一格取平均顏色 → 中位切分成 N 堆 → 再調幾次（k-means）→ 太像的併在一起。同一張照片每次結果都一樣。 */
function makePic(src,g,N){var bs=480/g,n=g*g,px=new Float32Array(n*3),i,j,x,y,c,k;
  for(j=0;j<g;j++)for(i=0;i<g;i++){var r=0,gg=0,b=0;for(y=0;y<bs;y++)for(x=0;x<bs;x++){var o=((j*bs+y)*480+i*bs+x)*4;r+=src[o];gg+=src[o+1];b+=src[o+2]}var q=(j*g+i)*3,m=bs*bs;px[q]=r/m;px[q+1]=gg/m;px[q+2]=b/m}
  function span(bx){var lo=[255,255,255],hi=[0,0,0];bx.forEach(function(i){for(var c=0;c<3;c++){var v=px[i*3+c];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v}});var d=[hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]],ax=d[0]>=d[1]&&d[0]>=d[2]?0:d[1]>=d[2]?1:2;return{ax:ax,r:d[ax]}}
  var all=[];for(i=0;i<n;i++)all.push(i);var boxes=[all];
  while(boxes.length<N){var bi=-1,bv=1;boxes.forEach(function(bx,k){if(bx.length<2)return;var v=span(bx).r*Math.sqrt(bx.length);if(v>bv){bv=v;bi=k}});if(bi<0)break;
    var bx=boxes[bi],ax=span(bx).ax;bx.sort(function(u,v){return px[u*3+ax]-px[v*3+ax]||u-v});boxes.splice(bi,1,bx.slice(0,bx.length>>1),bx.slice(bx.length>>1))}
  var cen=boxes.map(function(bx){var s=[0,0,0];bx.forEach(function(i){s[0]+=px[i*3];s[1]+=px[i*3+1];s[2]+=px[i*3+2]});return[s[0]/bx.length,s[1]/bx.length,s[2]/bx.length]}),asg=new Uint8Array(n),cnt;
  function assign(){cnt=cen.map(function(){return 0});for(var i=0;i<n;i++){var best=0,bd=1e12;for(var k=0;k<cen.length;k++){var a=px[i*3]-cen[k][0],b=px[i*3+1]-cen[k][1],c=px[i*3+2]-cen[k][2],d=a*a+b*b+c*c;if(d<bd){bd=d;best=k}}asg[i]=best;cnt[best]++}}
  for(var it=0;it<6;it++){assign();var sum=cen.map(function(){return[0,0,0]});for(i=0;i<n;i++){k=asg[i];sum[k][0]+=px[i*3];sum[k][1]+=px[i*3+1];sum[k][2]+=px[i*3+2]}
    var kept=[];sum.forEach(function(s,k){if(cnt[k]>0)kept.push([s[0]/cnt[k],s[1]/cnt[k],s[2]/cnt[k]])});cen=kept}
  for(var again=true;again&&cen.length>1;){again=false;assign();for(i=0;i<cen.length&&!again;i++)for(j=i+1;j<cen.length;j++){var a=cen[i][0]-cen[j][0],b2=cen[i][1]-cen[j][1],c2=cen[i][2]-cen[j][2];
      if(a*a+b2*b2+c2*c2<324||!cnt[j]||!cnt[i]){var wi=cnt[i]||0,wj=cnt[j]||0,w=(wi+wj)||1;cen[i]=[(cen[i][0]*wi+cen[j][0]*wj)/w,(cen[i][1]*wi+cen[j][1]*wj)/w,(cen[i][2]*wi+cen[j][2]*wj)/w];cen.splice(j,1);again=true;break}}}
  assign();var ord=cen.map(function(_,k){return k}).sort(function(u,v){return cnt[v]-cnt[u]||u-v}),at=[];ord.forEach(function(k,i){at[k]=i});
  var hex=function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)},d='';for(i=0;i<n;i++)d+=at[asg[i]].toString(36);
  return{id:'',own:1,w:g,p:ord.map(function(k){return('#'+hex(cen[k][0])+hex(cen[k][1])+hex(cen[k][2])).toUpperCase()}),d:d}}
function ownMake(){if(!O.src)return;O.pic=prep(makePic(O.src,O.g,O.nc));O.pic.id='tmp';var n=O.pic.n2;TA.key='';
  thumb($('#o-cv'),O.pic,null,Math.round(340*Math.min(2,window.devicePixelRatio||1)));$('#o-info').textContent=F('一共 {0} 顆、{1} 種顏色',n,O.pic.p.length)}
$('#o-go').onclick=function(){if(!O.pic)return;var p=O.pic;p.id='u_'+Date.now().toString(36)+OWN.length;O.pic=null;O.src=null;OWN.push(p);saveOwn();S.cat='own';saveS();open(p)};

/* ---------- 設定 ---------- */
function setOpen(){show('set');chips($('#s-snd'),S.snd?1:0,function(v){S.snd=v==='1';saveS();if(S.snd)tone(784,.12,.08)});var a=0,b=0;PICS.concat(OWN).forEach(function(p){var r=prog(p);if(r.done===p.n2)a++;else if(r.done)b++});
  $('#s-use').textContent=F('貼好 {0} 張，還在貼的 {1} 張',a,b);$('#s-del').hidden=!(a+b)}
$('#s-ok').onclick=function(){show('home')};
$('#s-del').onclick=function(){ask('所有的圖都要重來嗎？貼好的鑽石會全部清掉，自己做的圖會留著。','真的全部重來',function(){PICS.concat(OWN).forEach(function(p){sdel('zs.p.'+p.id)});PR={};show('home');toast('全部重來了')})};

if(window.AndroidBridge)[].forEach.call(document.querySelectorAll('.trial'),function(p,i){p.innerHTML='<b>版本</b> <span id="ver'+(i?'2':'')+'" data-raw></span><br>進度只存在這台手機裡，不會傳出去。'});
$('#ver').textContent=VER;$('#ver2').textContent=VER;if(L)L.picker($('#lgs'));
/* 測試用 */
window.__zs={ver:VER,S:S,pics:PICS,own:OWN,view:function(){return view},home:home,show:show,open:function(id){var p=byId(id);if(p)open(p);return!!p},ownOpen:ownOpen,ownFile:ownFile,makePic:makePic,setOpen:setOpen,
  state:function(){return P?{id:P.id,n:P.w,sel:V.sel,s:V.s,fit:V.fit,max:V.max,ox:V.ox,oy:V.oy,W:V.W,H:V.H,dpr:V.dpr,done:R.done,total:P.n2,left:V.left.slice(),fin:V.fin,hint:V.hint,missed:V.missed|0,layer:V.s===V.fit,parts:parts.length,anims:anims.map(function(a){return a.t})}:null},
  at:function(i){var r=cv.getBoundingClientRect();return{x:r.left+(V.ox+((i%P.w)+.5)*V.s)/V.dpr,y:r.top+(V.oy+((i/P.w|0)+.5)*V.s)/V.dpr}},
  rest:function(k){var o=[];for(var i=0;i<P.n2;i++)if(!R.f[i]&&P.cells[i]===k)o.push(i);return o},cell:function(i){return{k:P.cells[i],f:R.f[i]}},
  fill:function(k,keep){var l=this.rest(k);for(var i=0;i<l.length-(keep||0);i++){if(V.sel!==k)select(k);put(l[i])}return l.length},
  pixelAt:function(i,fx,fy){draw(now());var d=cx.getImageData(Math.round(V.ox+((i%P.w)+fx)*V.s),Math.round(V.oy+((i/P.w|0)+fy)*V.s),1,1).data;return[d[0],d[1],d[2]]},bench:function(n){var t=now();for(var i=0;i<n;i++)draw(t+i*16);return(now()-t)/n},src:function(){return O.src},picture:function(){var c=picture();return{w:c.width,h:c.height}}};
home();
})();
