/* 復古大頭貼機：投幣 → 選相框 → 連拍四張 → 塗鴉 → 選排法 → 印出來 → 貼紙本。照片全部留在手機裡。 */
(function(){
'use strict';
var VER='0.2.0',$=function(s){return document.querySelector(s)},A=window.ART,AB=window.AndroidBridge||null,BK='booth.';
function get(k,d){try{var v=localStorage.getItem(BK+k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function put(k,v){try{localStorage.setItem(BK+k,JSON.stringify(v))}catch(e){}}
function cv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
var S=Object.assign({old:1,tm:1,bgm:1,snd:1,lit:1},get('set',{})),mi=Math.min(A.K.length-1,get('mac',0)|0),V='home',G=null,RUN=0;

/* ── 聲音：全部用程式合成 ── */
var AC=null,mus=0;
function ac(){if(!AC){var F=window.AudioContext||window.webkitAudioContext;if(!F)return null;AC=new F()}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,t,d,v,ty,f2){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=ty||'square';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d+.03)}
function hiss(t,d,v,fr){var c=ac();if(!c)return;var n=c.createBuffer(1,c.sampleRate*d,c.sampleRate),b=n.getChannelData(0);for(var i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length);var s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();q.type='bandpass';q.frequency.value=fr;q.Q.value=.8;g.gain.value=v;s.buffer=n;s.connect(q).connect(g).connect(c.destination);s.start(c.currentTime+t)}
var SND={coin:function(){tone(2093,0,.5,.09,'triangle');tone(3136,.05,.6,.07,'triangle');tone(1568,.62,.12,.05);tone(2093,.72,.25,.05)},tap:function(){tone(880,0,.06,.04,'triangle')},tick:function(){tone(880,0,.13,.07)},go:function(){tone(1760,0,.3,.07)},shot:function(){hiss(0,.09,.5,2600);hiss(.1,.12,.35,1500)},stamp:function(){tone(520,0,.09,.07,'triangle',980)},
 print:function(){for(var i=0;i<5;i++){hiss(i*.92,.7,.09,700);for(var j=0;j<9;j++)tone(118+(j%2)*16,i*.92+j*.075,.06,.02,'sawtooth')}},done:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){tone(f,i*.11,i===6?.6:.14,.05)})},over:function(){tone(660,0,.18,.06);tone(523,.2,.18,.06);tone(392,.4,.4,.06)}};
function snd(k){if(S.snd)try{SND[k]()}catch(e){}}
/* 背景音樂：自己寫的八小節 */
var MEL=[76,0,79,76,81,79,76,0,74,0,76,74,72,0,69,0,72,0,74,72,76,74,72,69,67,0,69,72,74,0,0,0],BAS=[48,55,57,64,53,60,55,62];
function midi(n){return 440*Math.pow(2,(n-69)/12)}
function music(on){clearInterval(mus);mus=0;if(!on||!S.bgm)return;var i=0;function step(){if(document.hidden)return;var n=MEL[i%32];try{if(n)tone(midi(n),0,.15,.016);if(i%4===0)tone(midi(BAS[(i/4|0)%8]),0,.3,.03,'triangle');if(i%2)hiss(0,.03,.012,7000)}catch(e){}i++}step();mus=setInterval(step,172)}

/* ── 畫面 ── */
var tt=0;
function toast(s){var e=$('#toast');e.textContent=s;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true},2600)}
function theme(){var c=A.K[mi].c,r=document.documentElement.style;for(var k in c)r.setProperty('--'+k,c[k]);document.querySelector('meta[name=theme-color]').content=c.d}
function show(v){V=v;RUN++;document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});if(v!=='shoot')camOff();if(v!=='draw')clearInterval(ck);music(v==='pick'||v==='draw'||v==='sheet');scrollTo(0,0);({home:home,pick:pick,look:look,draw:draw,sheet:sheet,book:book,set:setup}[v]||function(){})();fit()}
function ask(t,y,n,f,g){$('#a-t').textContent=t;$('#a-y').textContent=y;$('#a-n').textContent=n;$('#ask').hidden=false;$('#a-y').onclick=function(){$('#ask').hidden=true;f()};$('#a-n').onclick=function(){$('#ask').hidden=true;if(g)g()};$('#a-n').focus()}
function leave(){if(G&&G.ph.some(Boolean)&&V!=='print'&&V!=='book'&&V!=='set')ask('離開的話，剛剛拍的照片就不見了。','留下來','離開',function(){},function(){G=null;show('home')});else{G=null;show('home')}}

/* 照片一律 3:4：看外面那一格有多大，算出放得下的大小 */
function fit(){var k=V==='shoot'?['#cam','.view',14,14,1,1]:V==='draw'?['#pad','#pw',88,14,1,1]:V==='pick'?['#k-g','.fr',42,42,3,2,12]:V==='look'?['#four','button',42,42,2,2,12]:0;if(!k)return;var b=$(k[0]),g=k[6]||0,w=(b.clientWidth-k[2]-(k[0]==='#cam'?28:0)-g*(k[4]-1))/k[4],h=(b.clientHeight-k[3]-(k[0]==='#cam'?8:0)-g*(k[5]-1))/k[5],a=Math.floor(Math.min(w,h*.75)),n=0;if(V==='pick'){n=Math.floor(Math.min((b.clientWidth-42-12)/2,(b.clientHeight-42-24)/3*.75));a=Math.max(a,n)}b.querySelectorAll(k[1]).forEach(function(e){e.style.width=a+'px';e.style.height=Math.round(a/.75)+'px'})}
addEventListener('resize',function(){setTimeout(fit,0)});

/* ── 大廳：整台機器 ── */
var LOGO=L10.pick(['大頭貼',54],['STICKER BOOTH',30],['シール機',50],['스티커 사진',44]);
function im(id,x,y,s,a){return '<image href="'+A.uri(A.svg(id)).replace(/"/g,'&quot;')+'" x="'+(x-s/2)+'" y="'+(y-s/2)+'" width="'+s+'" height="'+s+'"'+(a?' transform="rotate('+a+' '+x+' '+y+')"':'')+'/>'}
function legs(x,sk,c1,c2){return '<path d="M'+x+' 318v62h11v-62ZM'+(x+17)+' 318v62h11v-62Z" fill="'+sk+'"/><path d="M'+(x-1)+' 352h13v28h-13ZM'+(x+16)+' 352h13v28h-13Z" fill="#fff"/><path d="M'+(x-1)+' 357h13M'+(x+16)+' 357h13" stroke="'+c1+'" stroke-width="3"/><path d="M'+(x-8)+' 392c-2-10 6-13 9-14h10c3 3 2 9 2 14ZM'+(x+17)+' 392c0-5-1-11 2-14h10c3 1 11 4 9 14Z" fill="'+c1+'" stroke="#3A1830" stroke-width="3" stroke-linejoin="round"/><path d="M'+(x-9)+' 392h22M'+(x+16)+' 392h23" stroke="'+c2+'" stroke-width="5" stroke-linecap="round"/>'}
function machine(k){var c=k.c,I='stroke="#3A1830" stroke-width="4" stroke-linejoin="round"',s='',i,x;
 s+='<svg viewBox="0 0 360 480" role="img" aria-hidden="true"><ellipse cx="180" cy="462" rx="172" ry="15" fill="#3A1830" opacity=".22"/>';
 s+='<path d="M28 96h304v348H28Z" fill="'+c.a+'" '+I+'/><path d="M28 420h304v28a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8Z" fill="'+c.d+'" '+I+'/>';
 s+='<path d="M40 104h130v308H40Z" fill="'+c.b+'" opacity=".55"/>';
 /* 布簾、裡面、露出來的腳 */
 s+='<path d="M182 112h138v292H182Z" fill="#2A1526" '+I+'/><path d="M184 392h134v10H184Z" fill="#5C3A52"/>'+legs(203,'#F3C7A5','#FF5C7C','#fff')+legs(262,'#E9B48D','#3C86E0','#fff');
 s+='<g class="cur">';for(i=0;i<7;i++){x=184+i*19.2;s+='<path d="M'+x+' 112h19.4v222q-9.7 '+(i%2?9:14)+'-19.4 0Z" fill="'+(i%2?c.c:c.a)+'"/><path d="M'+(x+3)+' 114v214" stroke="#3A1830" stroke-width="3" opacity=".09"/>'}s+='<path d="M184 112h134v10H184Z" fill="#3A1830" opacity=".18"/><path d="M182 112h138v222" fill="none" '+I+'/></g><path d="M176 112h150" stroke="'+c.e+'" stroke-width="9" stroke-linecap="round"/><path d="M176 112h150" stroke="#3A1830" stroke-width="2" opacity=".4"/>';
 /* 螢幕 */
 s+='<rect x="46" y="112" width="120" height="158" rx="14" fill="#3A1830"/><rect x="53" y="119" width="106" height="144" rx="9" fill="#111"/><image id="att" x="54" y="120" width="104" height="139" preserveAspectRatio="xMidYMid slice"/><path d="M58 124h60L70 200H58Z" fill="#fff" opacity=".14"/>';
 /* 投幣口、出口 */
 s+='<rect x="46" y="280" width="120" height="62" rx="12" fill="'+c.c+'" '+I+'/><circle cx="76" cy="311" r="20" fill="'+c.e+'" '+I+'/><path d="M76 299v24" stroke="#3A1830" stroke-width="6" stroke-linecap="round"/><g class="bl1"><path d="M152 311h-34m12-12-12 12 12 12" fill="none" stroke="'+c.d+'" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>';
 s+='<g id="coin" style="transform-origin:76px 311px"><circle cx="76" cy="311" r="17" fill="#FFD23F" '+I+'/><circle cx="76" cy="311" r="9" fill="none" stroke="#B9790E" stroke-width="3"/></g>';
 s+='<rect x="46" y="354" width="120" height="50" rx="12" fill="'+c.c+'" '+I+'/><path d="M58 366h96v10H58Z" fill="#3A1830"/><path d="M74 372h40v30H74Z" fill="#fff" stroke="#3A1830" stroke-width="2.5"/><path d="M74 387h40M94 372v30" stroke="'+c.a+'" stroke-width="2"/>'+im(k.st[2],84,380,12)+im(k.st[2],104,380,12)+im(k.st[0],84,394,12)+im(k.st[0],104,394,12);
 /* 招牌 */
 s+='<path d="M20 30Q180-12 340 30V104H20Z" fill="'+c.c+'" '+I+'/><path d="M33 40Q180 2 327 40V92H33Z" fill="'+c.d+'"/>';
 for(i=0;i<15;i++){x=33+i*21;var t=i/14;s+='<circle class="bl'+(i%2+1)+'" cx="'+x+'" cy="'+(36-15.5*(1-Math.pow(2*t-1,2)))+'" r="4.6" fill="'+c.e+'" stroke="#3A1830" stroke-width="1.8"/><circle class="bl'+((i+1)%2+1)+'" cx="'+x+'" cy="98" r="4.6" fill="'+c.e+'" stroke="#3A1830" stroke-width="1.8"/>'}
 s+='<text data-raw x="180" y="'+(66+LOGO[1]*.2)+'" text-anchor="middle" font-family="'+A.FN.replace(/"/g,"'")+'" font-size="'+LOGO[1]+'" fill="#fff" stroke="'+c.a+'" stroke-width="'+(LOGO[1]*.17)+'" stroke-linejoin="round" paint-order="stroke" letter-spacing="2">'+LOGO[0]+'</text><text data-raw x="180" y="'+(66+LOGO[1]*.2)+'" text-anchor="middle" font-family="'+A.FN.replace(/"/g,"'")+'" font-size="'+LOGO[1]+'" fill="#fff" stroke="#fff" stroke-width="'+(/[\u4e00-\u9fff]/.test(LOGO[0])&&L10.lang==='zh'?3.4:0)+'" stroke-linejoin="round" letter-spacing="2">'+LOGO[0]+'</text>';
 s+=im(k.st[0],34,34,58,-14)+im(k.st[1],328,34,58,14)+im(k.st[3],326,424,52,8)+im(k.st[4],34,428,48,-8)+im(k.st[5],180,432,38);
 return s+'</svg>'}
var att=0,atn=0,PV=null;
/* 沒有人拍的時候，螢幕上輪流放相框（人用我們自己畫的小動物代替） */
function demo(k,fi,w,h){var c=cv(w,h),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h),p=k.c;g.addColorStop(0,p.c);g.addColorStop(1,p.b);x.fillStyle=g;x.fillRect(0,0,w,h);var s=w/600,z=[['bear','bunny'],['bunny','chick'],['cat','bear'],['chick','cat']][fi%4];
 A.put(x,z[0],205*s,430*s,300*s,-5);A.put(x,z[1],400*s,470*s,280*s,6);A.frame(x,k.f[fi],w,h);return c}
function attract(){clearInterval(att);atn=0;function f(){var e=$('#att');if(!e)return;e.setAttribute('href',demo(A.K[mi],atn++%6,208,278).toDataURL('image/jpeg',.85))}f();att=setInterval(function(){if(V==='home'&&!document.hidden)f()},1600)}
function home(){document.body.classList.remove('in');$('#v-home').classList.remove('in');theme();$('#mac').innerHTML=machine(A.K[mi]);$('#h-n').textContent=A.K[mi].n;var p=$('#h-pro');p.textContent='';if(mi)p.dataset.pro='1';else delete p.dataset.pro;attract()}
function turn(d){mi=(mi+d+A.K.length)%A.K.length;put('mac',mi);snd('tap');home()}
var busy=false;
function coin(){if(busy)return;if(mi&&window.Money&&!Money.can()){Money.gate(function(){});return}busy=true;ac();snd('coin');$('#v-home').classList.add('in');wait(1420).then(function(){busy=false;if(V!=='home')return;G={m:mi,fr:[0,1,2,3],ph:[null,null,null,null],ops:[[],[],[],[]],lay:16,left:90};show('pick')})}

/* ── 選相框 ── */
function pick(){var g=$('#k-g'),k=A.K[G.m];g.textContent='';k.f.forEach(function(f,i){var b=document.createElement('button'),n=G.fr.indexOf(i);b.className='fr';b.setAttribute('aria-pressed',n>=0);b.setAttribute('aria-label',L10.f('第 {0} 個相框',i+1));b.appendChild(demo(k,i,210,280));if(n>=0){var t=document.createElement('b');t.dataset.raw='';t.textContent=n+1;b.appendChild(t)}b.onclick=function(){snd('tap');n>=0?G.fr.splice(n,1):G.fr.length<4?G.fr.push(i):(G.fr.shift(),G.fr.push(i));pick()};g.appendChild(b)});fit();$('#k-go').disabled=!G.fr.length}
function frOf(i){return G.fr[i%G.fr.length]}

/* ── 拍 ── */
var ST=null,face='user',only=-1,shooting=false;
function camOff(){if(ST){ST.getTracks().forEach(function(t){t.stop()});ST=null}var v=$('#vd');try{v.srcObject=null}catch(e){}shooting=false}
async function camOn(){var r=RUN;camOff();light();$('#nocam').hidden=true;$('#s-go').disabled=true;try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw 0;var s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:face,width:{ideal:1280},height:{ideal:960}}});
  if(r!==RUN){s.getTracks().forEach(function(t){t.stop()});return}ST=s;var v=$('#vd');v.srcObject=s;v.classList.toggle('mir',face==='user');await v.play();$('#s-go').disabled=false}
 catch(e){if(r!==RUN)return;$('#nc-t').textContent=e&&e.name==='NotAllowedError'?'還沒有允許用相機。按「再開一次相機」，跳出來問的時候選允許。':'這裡打不開相機。可以改用手機裡的照片。';if(blk())$('#nc-t').textContent='相機被關掉了。到手機設定裡，把這個 App 的相機打開。';$('#nc-re').textContent=blk()?'打開手機設定':'再開一次相機';$('#nocam').hidden=false}}
function blk(){try{return !!(AB&&AB.camBlocked&&AB.camBlocked())}catch(e){return false}}
function shoot(i){only=i==null?-1:i;show('shoot');var n=only>=0?only:0;dots(only>=0?-1:0);title(n);$('#cnt').textContent='';$('#s-go').hidden=false;$('#s-go').textContent=only>=0?'重拍這一張':'準備好了，開始拍';$('#s-flip').hidden=false;camOn()}
function title(i){$('#s-t').textContent=L10.f('第 {0} 張',i+1);var x=$('#s-fr').getContext('2d');x.clearRect(0,0,450,600);A.frame(x,A.K[G.m].f[frOf(i)],450,600)}
function dots(n){document.querySelectorAll('#dots i').forEach(function(e,i){e.className=n>=0&&i<n?'on':''});$('#dots').style.visibility=n<0?'hidden':''}
/* 像當年的鏡頭：先縮小再放大、亮、偏粉、邊緣有點暈、一點雜點 */
var LT=1;
function retro(src,sw,sh,mir){var W=600,H=800,k=Math.max(W/sw,H/sh),c=cv(W,H),x=c.getContext('2d',{willReadFrequently:true}),o=S.old,w=o?330:W,h=o?440:H,t=cv(w,h),y=t.getContext('2d',{willReadFrequently:true}),q=w/W;
 y.imageSmoothingQuality='high';if(mir){y.translate(w,0);y.scale(-1,1)}y.drawImage(src,(w-sw*k*q)/2,(h-sh*k*q)/2,sw*k*q,sh*k*q);y.setTransform(1,0,0,1,0,0);
 if(o){var b=cv(w/10|0,h/10|0),z=b.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(t,0,0,b.width,b.height);y.globalCompositeOperation='screen';y.globalAlpha=.3;y.imageSmoothingQuality='high';y.drawImage(b,0,0,w,h);y.globalCompositeOperation='source-over';y.globalAlpha=1;
  var d=y.getImageData(0,0,w,h),p=d.data,l=new Uint8ClampedArray(256);for(var i=0;i<256;i++){var v=i/255;l[i]=255*Math.min(1,Math.pow(v,[1,.84,.66][LT])*[1.02,1.06,1.1][LT]+.02)}
  for(i=0;i<p.length;i+=4){var n=(Math.random()-.5)*13,r=l[p[i]],g=l[p[i+1]],u=l[p[i+2]],m=(r+g+u)/3;p[i]=m+(r-m)*1.16+n+5;p[i+1]=m+(g-m)*1.12+n;p[i+2]=m+(u-m)*1.14+n+4}y.putImageData(d,0,0)}
 x.imageSmoothingQuality='high';x.drawImage(t,0,0,W,H);return c}
function snap(){var v=$('#vd');LT=S.lit;return retro(v,v.videoWidth||640,v.videoHeight||480,face==='user')}
async function countdown(n,r){for(var s=n;s>0;s--){if(r!==RUN||!shooting)return false;var e=$('#cnt');e.textContent=s;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');snd('tick');await wait(900)}$('#cnt').textContent='';return r===RUN&&shooting}
var POSE=['靠近一點，比耶！','裝可愛','搞笑臉','看旁邊，不要看鏡頭','手比愛心','大笑一個','托腮','一起跳起來'],po=[];
function pose(){if(!po.length)po=POSE.slice().sort(function(){return Math.random()-.5});return po.pop()}
function light(){document.body.style.setProperty('--lit',[1,1.14,1.34][S.lit]);$('#s-lit').textContent=['燈光 暗','燈光 中','燈光 亮'][S.lit]}
async function roll(){if(!ST||shooting)return;shooting=true;ac();var r=RUN,l=only>=0?[only]:[0,1,2,3];$('#s-go').disabled=true;$('#s-flip').hidden=true;
 for(var j=0;j<l.length;j++){var i=l[j];title(i);$('#s-go').textContent=pose();if(!await countdown(j?4:3,r))return;snd('shot');var f=$('#fl');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');try{G.ph[i]=snap()}catch(e){toast('這張沒拍到，等一下可以重拍');G.ph[i]=G.ph[i]||cv(600,800)}G.ops[i]=[];
  if(only<0)dots(j+1);var x=$('#s-fr').getContext('2d');x.drawImage(G.ph[i],0,0,450,600);A.frame(x,A.K[G.m].f[frOf(i)],450,600);await wait(1000);if(r!==RUN)return}
 show('look')}
async function files(fs){fs=[].slice.call(fs).filter(function(f){return /^image\//.test(f.type)||!f.type});if(!fs.length)return;var l=only>=0?[only]:[0,1,2,3],ok=0,im=[];for(var i=0;i<fs.length&&i<l.length;i++){try{im.push(await pic(fs[i]))}catch(e){}}
 if(!im.length){toast('這張照片打不開，換一張試試');return}l.forEach(function(n,j){var p=im[j%im.length];LT=1;G.ph[n]=retro(p,p.naturalWidth,p.naturalHeight,false);G.ops[n]=[];ok++});im.forEach(function(p){URL.revokeObjectURL(p.src)});show('look')}
function pic(f){return new Promise(function(r,j){var i=new Image();i.onload=function(){i.naturalWidth?r(i):j()};i.onerror=j;i.src=URL.createObjectURL(f)})}

/* ── 看四張 ── */
function base(i,c){c=c||cv(600,800);var x=c.getContext('2d');x.drawImage(G.ph[i],0,0,c.width,c.height);A.frame(x,A.K[G.m].f[frOf(i)],c.width,c.height);return c}
function look(){var g=$('#four');g.textContent='';[0,1,2,3].forEach(function(i){var b=document.createElement('button'),s=document.createElement('span');b.appendChild(base(i,cv(360,480)));s.textContent='重拍';b.appendChild(s);b.setAttribute('aria-label',L10.f('重拍第 {0} 張',i+1));b.onclick=function(){snd('tap');shoot(i)};g.appendChild(b)})}

/* ── 塗鴉 ── */
var COL=['#FF3D7F','#FF8A1F','#FFD400','#35C46A','#1FA8FF','#7A4DFF','#FFFFFF','#2B1A28'],DK=['#8E1746','#A33A00','#8A4B00','#0E6B33','#0A4C9C','#34128C','#FF3D7F','#FFE15A'],PEN=['neon','glit','line','heart','rain'],WORDS=L10.pick(['好朋友','超可愛','最愛你','友情萬歲','青春無敵','耶！','全家福','生日快樂','新年快樂','哈哈哈'],['BFF','SO CUTE','LOVE YA','4EVER','XOXO','YEAH!','FAMILY','HAPPY BDAY','HAPPY NEW YEAR','LOL'],['なかよし','ずっ友','だいすき','最強','かわいい','イェイ！','家族','おめでとう','あけおめ','わらわら'],['베프','귀요미','사랑해','우정 포에버','짱!','예이!','우리 가족','생일 축하해','새해 복','ㅋㅋㅋ']);
var T={t:'pen',p:'neon',c:0,z:1,s:null,w:0,own:''},cur=0,CM=null,op=null,ck=0,raf=0;
function today(){var d=new Date();return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate()}
function path(x,p){x.beginPath();x.moveTo(p[0],p[1]);if(p.length===2)x.lineTo(p[0]+.1,p[1]);for(var i=2;i<p.length-2;i+=2)x.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);if(p.length>2)x.lineTo(p[p.length-2],p[p.length-1])}
function along(p,step,f){var x=p[0],y=p[1],n=0,rest=0;f(x,y,n++);for(var i=2;i<p.length;i+=2){var dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],L=Math.hypot(dx,dy),d=step-rest;while(d<=L){f(p[i-2]+dx*d/L,p[i-1]+dy*d/L,n++);d+=step}rest=L-(d-step)}}
function rnd(n){var v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}
function dot(x,o){x.save();x.lineCap=x.lineJoin='round';var w=[9,16,27][o.z],p=o.p;
 if(o.k==='neon'){x.strokeStyle=o.c;x.lineWidth=w*2;x.globalAlpha=.3;path(x,p);x.stroke();x.globalAlpha=1;x.lineWidth=w*1.35;path(x,p);x.stroke();x.strokeStyle=o.c==='#FFFFFF'?'#FFD9EA':'#fff';x.lineWidth=w*.55;path(x,p);x.stroke()}
 else if(o.k==='line'){x.strokeStyle=o.c==='#FFFFFF'?'#FF8FB8':'#fff';x.lineWidth=w*1.7;path(x,p);x.stroke();x.strokeStyle=o.c;x.lineWidth=w;path(x,p);x.stroke()}
 else if(o.k==='glit'){x.strokeStyle=o.c;x.globalAlpha=.55;x.lineWidth=w*1.1;path(x,p);x.stroke();x.globalAlpha=1;along(p,w*.34,function(a,b,n){var r=rnd(n),q=rnd(n+.5),s=rnd(n+.25);x.fillStyle=s>.62?'#fff':s>.3?o.c:'#FFF2A8';x.beginPath();var X=a+(r-.5)*w*1.7,Y=b+(q-.5)*w*1.7,R=w*(.07+.16*s);if(n%7===0)A.starP(x,X,Y,w*.42,w*.12,4);else x.arc(X,Y,R,0,7);x.fill()})}
 else if(o.k==='heart'){along(p,w*1.9,function(a,b){x.beginPath();A.heartP(x,a,b,w*1.9,w*1.75);x.lineWidth=w*.4;x.strokeStyle=o.c==='#FFFFFF'?'#FF8FB8':'#fff';x.stroke();x.fillStyle=o.c;x.fill()})}
 else{['#FF5C7C','#FFB03A','#FFE15A','#67CF7B','#5DB8FF'].forEach(function(c,i){x.strokeStyle=c;x.lineWidth=w*.5;x.save();x.translate(0,(i-2)*w*.45);path(x,p);x.stroke();x.restore()})}
 x.restore()}
function drawOp(x,o){if(o.t==='s')dot(x,o);else if(o.t==='i')A.put(x,o.id,o.x,o.y,[90,145,225][o.z],o.a);else{x.save();x.translate(o.x,o.y);x.rotate(o.a*Math.PI/180);A.word(x,o.s,0,0,[46,70,104][o.z],o.c,DK[COL.indexOf(o.c)]);x.restore()}}
function compose(i){var c=base(i);var x=c.getContext('2d');G.ops[i].forEach(function(o){drawOp(x,o)});return c}
function redo(){CM=compose(cur);paint();thumb(cur)}
function paint(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){if(!CM)return;var x=$('#pc').getContext('2d');x.drawImage(CM,0,0);if(op)drawOp(x,op)})}
function thumb(i){var e=$('#th').children[i];if(e)e.firstChild.getContext('2d').drawImage(i===cur&&CM?CM:compose(i),0,0,120,160)}
function draw(){var h=$('#th');h.textContent='';[0,1,2,3].forEach(function(i){var b=document.createElement('button');b.appendChild(cv(120,160));b.setAttribute('aria-label',L10.f('第 {0} 張',i+1));b.onclick=function(){cur=i;snd('tap');h.querySelectorAll('button').forEach(function(e,j){e.setAttribute('aria-pressed',j===i)});redo()};h.appendChild(b)});for(var i=0;i<4;i++)if(i!==cur)thumb(i);h.children[cur].click();if(!T.s||A.K[G.m].st.indexOf(T.s)<0)T.s=A.K[G.m].st[0];tools();clock()}
function clock(){clearInterval(ck);var e=$('#clk');e.hidden=!S.tm;if(!S.tm)return;function p(){e.textContent=Math.floor(G.left/60)+':'+('0'+G.left%60).slice(-2);e.className=G.left<=10?'lo':''}p();ck=setInterval(function(){if(document.hidden||!$('#typ').hidden||!$('#ask').hidden)return;G.left--;if(G.left<=5&&G.left>0)snd('tick');p();if(G.left<=0){clearInterval(ck);end();snd('over');ask('時間到！','再投一枚，多畫 60 秒','畫好了，去印',function(){snd('coin');G.left=60;clock()},function(){show('sheet')})}},1000)}
function bt(cls,on,f){var b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-pressed',!!on);b.onclick=function(){snd('tap');f();tools()};return b}
function tools(){var a=$('#d-a'),b=$('#d-b'),sa=a.scrollLeft,sb=b.scrollLeft;a.textContent=b.textContent='';document.querySelectorAll('#d-tabs [data-t]').forEach(function(e){e.setAttribute('aria-pressed',e.dataset.t===T.t)});
 if(T.t==='pen')PEN.forEach(function(k){var e=bt('',T.p===k,function(){T.p=k}),c=cv(96,96);dot(c.getContext('2d'),{k:k,c:COL[T.c],z:k==='heart'?0:1,p:[18,66,34,36,52,58,78,28]});e.appendChild(c);e.setAttribute('aria-label',{neon:'螢光筆',glit:'亮粉筆',line:'白邊筆',heart:'愛心筆',rain:'彩虹筆'}[k]);a.appendChild(e)});
 else if(T.t==='st'){var l=A.K[G.m].st.slice();Object.keys(A.M).forEach(function(k){if(l.indexOf(k)<0)l.push(k)});l.forEach(function(k){var e=bt('',T.s===k,function(){T.s=k}),i=document.createElement('img');i.src=A.uri(A.svg(k));i.alt='';e.appendChild(i);a.appendChild(e)})}
 else{var own=bt('wd',T.w===-2,function(){typ()});own.textContent=T.own||'自己打';if(T.own)own.dataset.raw='';a.appendChild(own);var dd=bt('wd',T.w===-1,function(){T.w=-1});dd.dataset.raw='';dd.textContent=today();a.appendChild(dd);WORDS.forEach(function(w,i){var e=bt('wd',T.w===i,function(){T.w=i});e.dataset.raw='';e.textContent=w;a.appendChild(e)})}
 [0,1,2].forEach(function(z){var e=bt('sz',T.z===z,function(){T.z=z}),i=document.createElement('i');i.style.width=i.style.height=[9,17,27][z]+'px';e.setAttribute('aria-label',['小','中','大'][z]);e.appendChild(i);b.appendChild(e)});
 if(T.t!=='st')COL.forEach(function(c,i){var e=bt('cl',T.c===i,function(){T.c=i});e.style.background=c;e.setAttribute('aria-label',['粉紅','橘色','黃色','綠色','藍色','紫色','白色','黑色'][i]);b.appendChild(e)});
 a.scrollLeft=sa;b.scrollLeft=sb;$('#d-un').disabled=!G.ops[cur].length}
function typ(){$('#typ').hidden=false;var i=$('#t-i');i.value=T.own;i.focus()}
function at(e){var r=$('#pc').getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*800/r.height]}
function end(){if(!op)return;G.ops[cur].push(op);drawOp(CM.getContext('2d'),op);op=null;paint();thumb(cur);$('#d-un').disabled=false}
var pid=null,PC=$('#pc');
PC.addEventListener('pointerdown',function(e){if(pid!=null)return;e.preventDefault();pid=e.pointerId;try{PC.setPointerCapture(pid)}catch(x){}var p=at(e);if(T.t==='pen')op={t:'s',k:T.p,c:COL[T.c],z:T.z,p:p};else{snd('stamp');op=T.t==='st'?{t:'i',id:T.s,x:p[0],y:p[1],z:T.z,a:Math.round(Math.random()*24-12)}:{t:'w',s:T.w===-2?T.own:T.w===-1?today():WORDS[T.w],x:p[0],y:p[1],z:T.z,c:COL[T.c],a:-6}}paint()});
PC.addEventListener('pointermove',function(e){if(e.pointerId!==pid||!op)return;var l=e.getCoalescedEvents?e.getCoalescedEvents():[e];(l.length?l:[e]).forEach(function(q){var p=at(q);if(op.t==='s'){var n=op.p.length;if(Math.hypot(p[0]-op.p[n-2],p[1]-op.p[n-1])>3)op.p.push(p[0],p[1])}else{op.x=p[0];op.y=p[1]}});paint()});
['pointerup','pointercancel'].forEach(function(k){PC.addEventListener(k,function(e){if(e.pointerId!==pid)return;pid=null;end()})});

/* ── 整張貼紙：1200×1800（4×6 吋，便利商店印得出來） ── */
function cells(l){var o=[],w=276,h=368,g=12,m=30;function c(i,j,n,p){return{x:m+i*(w+g),y:m+j*(h+g),w:w*n+g*(n-1),h:h*n+g*(n-1),p:p}}var i,j;if(l===4)for(i=0;i<4;i++)o.push(c(i%2*2,(i/2|0)*2,2,i));else if(l===16)for(j=0;j<4;j++)for(i=0;i<4;i++)o.push(c(i,j,1,(i+j)%4));else{o.push(c(0,0,2,0));var n=1;for(j=0;j<4;j++)for(i=0;i<4;i++)if(i>1||j>1)o.push(c(i,j,1,n++%4))}return o}
function sheetCv(ph,m,l,at,sc){var k=A.K[m],c=cv(1200*sc,1800*sc),x=c.getContext('2d');x.scale(sc,sc);x.fillStyle='#fff';x.fillRect(0,0,1200,1800);x.fillStyle=k.c.b;x.fillRect(12,12,1176,1776);x.fillStyle='rgba(255,255,255,.55)';for(var j=0;j<46;j++)for(var i=0;i<30;i++){x.beginPath();x.arc(20+i*40+(j%2?20:0),20+j*40,8,0,7);x.fill()}
 cells(l).forEach(function(q){x.save();x.beginPath();var r=16;x.moveTo(q.x+r,q.y);x.arcTo(q.x+q.w,q.y,q.x+q.w,q.y+q.h,r);x.arcTo(q.x+q.w,q.y+q.h,q.x,q.y+q.h,r);x.arcTo(q.x,q.y+q.h,q.x,q.y,r);x.arcTo(q.x,q.y,q.x+q.w,q.y,r);x.closePath();x.lineWidth=12;x.strokeStyle='#fff';x.stroke();x.clip();x.imageSmoothingQuality='high';x.drawImage(ph[q.p],q.x,q.y,q.w,q.h);x.restore()});
 A.word(x,LOGO[0],600,1664,LOGO[1]*1.75,'#fff',k.c.a);A.word(x,at,600,1752,34,k.c.d,'#fff');[[k.st[0],120,-12],[k.st[1],250,8],[k.st[2],950,-8],[k.st[3],1080,12]].forEach(function(q){A.put(x,q[0],q[1],1680,130,q[2])});return c}
var PH=null;
function sheet(){PH=[0,1,2,3].map(compose);lay()}
function lay(){document.querySelectorAll('#e-l button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.l===G.lay)});var x=$('#e-c').getContext('2d');x.drawImage(sheetCv(PH,G.m,G.lay,today(),.5),0,0)}

/* ── 印出來 ── */
var NOW=null;
async function print(){var r,out=$('#out');show('print');r=RUN;$('#r-t').textContent='印貼紙中…';$('#r-b').hidden=$('#r-s').hidden=true;out.className='';out.textContent='';
 var c=sheetCv(PH,G.m,G.lay,today(),1),i=new Image();NOW={id:Date.now(),m:G.m,l:G.lay,d:today(),s:c.toDataURL('image/jpeg',.92),p:PH.map(function(p){return p.toDataURL('image/jpeg',.9)})};i.alt='';i.src=NOW.s;try{await i.decode()}catch(e){}if(r!==RUN)return;out.appendChild(i);out.className='go';i.onclick=function(e){if(out.className==='ok')cut(NOW,i,e)};
 var okd=await dbPut(NOW);snd('print');var fast=matchMedia('(prefers-reduced-motion:reduce)').matches;await wait(window.__fast||fast?60:4700);if(r!==RUN)return;out.className='ok';snd('done');$('#r-t').textContent=okd?'好了！已經貼進貼紙本':'好了！';$('#r-b').hidden=$('#r-s').hidden=false;if(!okd)toast('這台手機存不進貼紙本，記得按「存到相簿」');if(window.Money&&Money.roundEnd)Money.roundEnd()}
/* 點哪一張，就剪哪一張（圖是 contain，要算實際畫出來的範圍） */
function cut(o,i,e){var r=i.getBoundingClientRect(),k=Math.min(r.width/1200,r.height/1800),w=1200*k,x=(e.clientX-r.left-(r.width-w)/2)/k,y=(e.clientY-r.top-(getComputedStyle(i).objectPosition.indexOf(' 0')>0?0:(r.height-1800*k)/2))/k,c=cells(o.l).filter(function(q){return x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h})[0];if(!c)return;snd('tap');single(o,c.p)}
async function single(o,n){var p=new Image();p.src=o.p[n];try{await p.decode()}catch(e){}var c=cv(660,860),x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.moveTo(40,0);x.arcTo(660,0,660,860,44);x.arcTo(660,860,0,860,44);x.arcTo(0,860,0,0,44);x.arcTo(0,0,660,0,44);x.fill();x.save();x.beginPath();x.moveTo(60,30);x.arcTo(630,30,630,830,26);x.arcTo(630,830,30,830,26);x.arcTo(30,830,30,30,26);x.arcTo(30,30,630,30,26);x.clip();x.drawImage(p,30,30,600,800);x.restore();open(o,c.toDataURL('image/png'),n)}
var CUR=null;
function open(o,src,n){CUR={o:o,src:src,n:n};$('#o-t').textContent=n==null?'':'剪下來了！';$('#o-t').hidden=n==null;$('#o-s').textContent=n==null?'點一張小貼紙，可以剪下來':'';$('#o-s').hidden=n!=null;$('#o-i').src=src;$('#o-del').hidden=n!=null;$('#one').hidden=false}
$('#o-i').onclick=function(e){if(CUR&&CUR.n==null)cut(CUR.o,this,e)};
function png(src){return new Promise(function(r,j){if(/^data:image\/png/.test(src))return r(src);var i=new Image();i.onload=function(){var c=cv(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);r(c.toDataURL('image/png'))};i.onerror=j;i.src=src})}
function fname(n){return 'sticker-'+Date.now()+(n==null?'':'-'+(n+1))}
async function save(src,n){try{if(AB&&AB.saveImage){toast(AB.saveImage(await png(src),fname(n)+'.png')?'存好了，在相簿裡':'沒有存成功，再試一次');return}var a=document.createElement('a');a.href=src;a.download=fname(n)+(/^data:image\/png/.test(src)?'.png':'.jpg');document.body.appendChild(a);a.click();a.remove();toast('存好了。找不到的話，長按圖片也可以存')}catch(e){toast('沒有存成功，再試一次')}}
async function share(src,n){try{if(AB&&AB.shareImage){if(!AB.shareImage(await png(src),fname(n)+'.png'))toast('這裡不能分享，先存到相簿');return}var b=await(await fetch(src)).blob(),f=new File([b],fname(n)+(b.type==='image/png'?'.png':'.jpg'),{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else toast('這裡不能分享，先存到相簿')}catch(e){if(!e||e.name!=='AbortError')toast('這裡不能分享，先存到相簿')}}

/* ── 貼紙本（存在手機裡） ── */
var DB=null,MEM=[];
function db(){return DB||(DB=new Promise(function(r,j){var q=indexedDB.open('booth',1);q.onupgradeneeded=function(){q.result.createObjectStore('s',{keyPath:'id'})};q.onsuccess=function(){r(q.result)};q.onerror=function(){DB=null;j(q.error)}}))}
async function dbDo(m,f){var d=await db();return new Promise(function(r,j){var t=d.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=function(){r(q.result)};t.onerror=t.onabort=function(){j(t.error)}})}
async function dbPut(o){try{await dbDo('readwrite',function(s){return s.put(o)});return true}catch(e){MEM.unshift(o);return false}}
async function dbAll(){var l=[];try{l=await dbDo('readonly',function(s){return s.getAll()})}catch(e){}return l.concat(MEM).sort(function(a,b){return b.id-a.id})}
async function dbDel(id){MEM=MEM.filter(function(o){return o.id!==id});try{await dbDo('readwrite',function(s){return s.delete(id)})}catch(e){}}
async function book(){var g=$('#bk'),l=await dbAll();if(V!=='book')return;g.textContent='';$('#bk-e').hidden=!!l.length;$('#bk-i').src=A.uri(A.svg('bear'));l.forEach(function(o){var b=document.createElement('button'),i=new Image(),s=document.createElement('span');i.alt='';i.src=o.s;s.textContent=o.d;s.dataset.raw='';b.appendChild(i);b.appendChild(s);b.setAttribute('aria-label',L10.f('{0} 的貼紙',o.d));b.onclick=function(){snd('tap');open(o,o.s,null)};g.appendChild(b)})}
function setup(){document.querySelectorAll('[data-set]').forEach(function(g){g.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',S[g.dataset.set]===+b.dataset.o);b.onclick=function(){S[g.dataset.set]=+b.dataset.o;put('set',S);snd('tap');setup()}})});more();$('#set-n').textContent=AB?'照片和貼紙只存在這台手機裡，不會傳出去。':'照片和貼紙只存在這台手機的瀏覽器裡，不會傳出去。'}

/* 我們的其他 App：只放已經正式上架、這個語言用得到的 */
var MORE=[{p:'com.pinganqifu.app',n:'平安祈福',t:'每天一張祝福圖，傳給家人報平安',l:['zh']}];
function more(){var l=MORE.filter(function(m){return m.l.indexOf(L10.lang)>=0}),b=$('#more');b.hidden=!l.length;var g=$('#more-l');g.textContent='';l.forEach(function(m){var a=document.createElement('a');a.className='lnk mo';a.href='https://play.google.com/store/apps/details?id='+m.p+'&referrer=utm_source%3Dbooth%26utm_medium%3Dapp';a.target='_blank';a.rel='noopener';var x=document.createElement('b'),s=document.createElement('span');x.textContent=m.n;s.textContent=m.t;a.appendChild(x);a.appendChild(s);g.appendChild(a)})}

/* ── 按鈕 ── */
$('#h-l').onclick=function(){if(!busy)turn(-1)};$('#h-r').onclick=function(){if(!busy)turn(1)};$('#h-go').onclick=$('#mac').onclick=coin;$('#h-book').onclick=function(){if(!busy)show('book')};$('#h-set').onclick=function(){if(!busy)show('set')};
document.querySelectorAll('[data-x]').forEach(function(b){b.onclick=leave});
$('#k-mix').onclick=function(){snd('tap');G.fr=[0,1,2,3,4,5].sort(function(){return Math.random()-.5}).slice(0,4);pick()};$('#k-go').onclick=function(){snd('go');shoot()};
$('#s-go').onclick=roll;$('#s-lit').onclick=function(){S.lit=(S.lit+1)%3;put('set',S);snd('tap');light()};$('#s-flip').onclick=function(){face=face==='user'?'environment':'user';snd('tap');camOn()};$('#nc-re').onclick=function(){if(blk()&&$('#nc-re').dataset.s!=='1'){$('#nc-re').dataset.s='1';AB.openSettings()}else{$('#nc-re').dataset.s='';camOn()}};$('#nc-pick').onclick=function(){$('#fi').click()};$('#fi').onchange=function(){var f=this.files;if(f.length)files(f).then(function(){$('#fi').value=''})};
$('#l-all').onclick=function(){G.ph=[null,null,null,null];shoot()};$('#l-go').onclick=function(){snd('go');cur=0;G.left=90;show('draw')};
$('#d-x').onclick=function(){show('look')};$('#d-ok').onclick=function(){end();snd('go');show('sheet')};$('#d-un').onclick=function(){if(G.ops[cur].pop()){snd('tap');redo();tools()}};
document.querySelectorAll('#d-tabs [data-t]').forEach(function(b){b.onclick=function(){T.t=b.dataset.t;snd('tap');$('#d-a').scrollLeft=$('#d-b').scrollLeft=0;tools()}});
$('#t-ok').onclick=function(){var v=$('#t-i').value.trim();$('#typ').hidden=true;if(v){T.own=v;T.w=-2}tools()};$('#t-i').onkeydown=function(e){if(e.key==='Enter'&&!e.isComposing)$('#t-ok').click()};$('#t-x').onclick=function(){$('#typ').hidden=true};
$('#e-x').onclick=function(){if(G.left<1)G.left=30;show('draw')};document.querySelectorAll('#e-l button').forEach(function(b){b.onclick=function(){G.lay=+b.dataset.l;snd('tap');lay()}});$('#e-go').onclick=print;
$('#r-save').onclick=function(){save(NOW.s)};$('#r-share').onclick=function(){share(NOW.s)};$('#r-home').onclick=function(){G=null;show('home')};$('#r-re').onclick=function(){G={m:G.m,fr:G.fr,ph:[null,null,null,null],ops:[[],[],[],[]],lay:G.lay,left:90};snd('coin');show('pick')};
$('#o-save').onclick=function(){save(CUR.src,CUR.n)};$('#o-share').onclick=function(){share(CUR.src,CUR.n)};$('#o-x').onclick=function(){if(CUR.n!=null&&V==='book')open(CUR.o,CUR.o.s,null);else $('#one').hidden=true};$('#o-del').onclick=function(){var o=CUR.o;ask('要把這張貼紙丟掉嗎？丟掉就找不回來了。','留著','丟掉',function(){},function(){dbDel(o.id).then(function(){$('#one').hidden=true;book();toast('丟掉了')})})};$('#bk-go').onclick=function(){show('home')};
document.addEventListener('visibilitychange',function(){if(V!=='shoot')return;if(document.hidden){camOff();$('#cnt').textContent=''}else shoot(only<0?null:only)});
var sx=0;$('#stage').addEventListener('pointerdown',function(e){sx=e.clientX});$('#stage').addEventListener('pointerup',function(e){var d=e.clientX-sx;if(Math.abs(d)>50&&!busy){turn(d>0?-1:1)}});
window.onBack=function(){if(!$('#ask').hidden){$('#ask').hidden=true;if(V==='draw'&&S.tm&&G.left<1)show('sheet');return true}if(!$('#typ').hidden){$('#typ').hidden=true;return true}if(!$('#one').hidden){$('#o-x').click();return true}if(V==='home')return false;if(V==='draw'){show('look');return true}if(V==='sheet'){$('#e-x').click();return true}if(V==='print'&&$('#r-b').hidden)return true;leave();return true};
window.__bt={get V(){return V},get G(){return G},get T(){return T},S:S,cells:cells,show:show,files:files,all:dbAll,at:function(){return cur}};
/* ── 開始 ── */
if(AB)$('#tryit').hidden=true;$('#ver').textContent=VER;if(window.L10.picker)L10.picker($('#lgs'),'');
if(window.Money)Money.init({name:'完整版',price:'NT$150',bk:'onBack',ads:null,feats:['全部六台機器、36 個相框','以後新出的機器'],changed:function(){if(V==='home')home()}});
theme();var ff=document.fonts?Promise.all(A.FN.split(',').slice(0,-1).map(function(f){return document.fonts.load('40px '+f,'A大あ가').catch(function(){})})):Promise.resolve();
Promise.all([ff,A.load()]).then(function(){show('home');window.__ready=true});
})();
