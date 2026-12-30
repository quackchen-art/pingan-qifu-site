(function(){'use strict';
var VER='0.1.0',$=function(q){return document.querySelector(q)},T=window.TRACK,DR=window.DRAW,O={},SZ=900,BL='#0A5BFF';$('#ver').textContent=VER;
function show(v){document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!=='v-'+v});$('#go').hidden=v!=='go';scrollTo(0,0)}
function push(){try{history.pushState({p:1},'')}catch(e){}}
window.onpopstate=function(){stop();show('home')};
document.querySelectorAll('[data-back]').forEach(function(b){b.onclick=function(){if(history.state&&history.state.p)history.back();else{stop();show('home')}}});
function paths(d,k){var h='';d.s.forEach(function(s,i){if(k<0?s[1]:i>k)return;var now=k<0||i===k;h+='<path d="'+s[2]+'" fill="none" stroke="'+(k<0?'#1C2233':now?BL:'#7F9BD9')+'" stroke-width="'+(now?4:3)+'" stroke-linecap="round" stroke-linejoin="round"'+(s[1]?' stroke-dasharray="1 9"':'')+'/>'});return '<svg viewBox="'+(d.v||'0 0 300 300')+'">'+h+'</svg>'}
/* 每張圖裁到剛好，黏在紙上才夠大；四步都用同一個框，才對得起來 */
DR.forEach(function(d){var t=document.createElement('div');t.style.cssText='position:absolute;visibility:hidden;width:300px';t.innerHTML='<svg viewBox="0 0 300 300" width="300" height="300"><g>'+d.s.map(function(s){return '<path d="'+s[2]+'"/>'}).join('')+'</g></svg>';document.body.appendChild(t);var b=t.querySelector('g').getBBox(),m=Math.max(b.width,b.height)+12;d.v=[b.x+b.width/2-m/2,b.y+b.height/2-m/2,m,m].map(function(x){return Math.round(x*10)/10}).join(' ');t.remove()});
$('#h-g').innerHTML=DR.map(function(d,i){return '<button data-i="'+i+'">'+paths(d,-1)+d.n+'</button>'}).join('');
$('#h-g').querySelectorAll('button').forEach(function(b){b.onclick=function(){O={d:DR[b.dataset.i],k:0};how(O.d.n)}});
function how(t){$('#w-t').textContent=t;$('#w-e').textContent='';push();show('how')}

/* ---- 自己的照片：變成線條 ---- */
$('#h-my').onclick=function(){$('#fi').value='';$('#fi').click()};
$('#fi').onchange=function(){var f=this.files[0];if(!f)return;var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(im.naturalWidth*k));c.height=Math.max(8,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);O={ph:c.toDataURL('image/jpeg',.9),ln:lines(c),use:'ln',w:c.width,h:c.height};mode('ln');push();show('pic')};im.onerror=function(){URL.revokeObjectURL(u);alertHome('這張照片打不開，換一張試試。')};im.src=u};
function alertHome(t){var p=$('#v-home .dim');p.textContent=t}
function mode(m){O.use=m;$('#p-im').src=O[m];$('#p-l').setAttribute('aria-pressed',m==='ln');$('#p-p').setAttribute('aria-pressed',m==='ph');[$('#p-l'),$('#p-p')].forEach(function(b){b.style.borderColor=b.getAttribute('aria-pressed')==='true'?'var(--pri)':'transparent'})}
$('#p-l').onclick=function(){mode('ln')};$('#p-p').onclick=function(){mode('ph')};
$('#p-go').onclick=function(){$('#w-t').textContent='我的照片';$('#w-e').textContent='';show('how')};
/* 亮度除以模糊後的亮度：平的地方變透明，邊緣留下深色線 */
function lines(c){var w=c.width,h=c.height,x=c.getContext('2d'),I=x.getImageData(0,0,w,h),d=I.data,g=new Float32Array(w*h),i;for(i=0;i<w*h;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;g=blur(blur(g,w,h,1),w,h,1);var b=blur(blur(g,w,h,Math.max(3,Math.round(Math.max(w,h)/90))),w,h,Math.max(3,Math.round(Math.max(w,h)/90)));
 for(i=0;i<w*h;i++){var a=1-(g[i]+6)/(b[i]+6);a=Math.max(0,Math.min(1,(a-.045)*5.5));d[i*4]=10;d[i*4+1]=60;d[i*4+2]=190;d[i*4+3]=a*255}
 var o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').putImageData(I,0,0);return o.toDataURL('image/png')}
function blur(g,w,h,r){var o=new Float32Array(w*h),t=new Float32Array(w*h),x,y,s,n=2*r+1;for(y=0;y<h;y++){s=0;for(x=-r;x<=r;x++)s+=g[y*w+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){t[y*w+x]=s/n;s+=g[y*w+Math.min(w-1,x+r+1)]-g[y*w+Math.max(0,x-r)]}}for(x=0;x<w;x++){s=0;for(y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){o[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}

/* ---- 開始畫 ---- */
var st=null,trk=null,raf=0,wl=null,G=null,V=$('#vid'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
$('#w-c').onclick=function(){var e=$('#w-e');if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){e.textContent='這個瀏覽器不能用鏡頭，請用 Chrome 打開。';return}e.textContent='正在打開鏡頭…';
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false}).then(function(s){if($('#v-how').hidden){s.getTracks().forEach(function(t){t.stop()});return}st=s;trk=s.getVideoTracks()[0];V.srcObject=s;return V.play().then(function(){e.textContent='';begin(false)})}).catch(function(x){e.textContent=x&&x.name==='NotAllowedError'?'沒有允許用鏡頭。按網址左邊的圖示，把相機打開，再試一次。':'鏡頭打不開。關掉別的相機 App，再試一次。'})};
$('#w-p').onclick=function(){begin(true)};
function begin(pad){G={pad:pad,lock:false,x:innerWidth/2,y:innerHeight*.43,s:Math.min(innerWidth,innerHeight*.62)*.92/SZ,r:0,q:null,H:null,a:.75,miss:0,f:0,auto:!pad,t0:Date.now()};$('#go').className=pad?'pad':'';V.hidden=pad;$('#g-g').hidden=pad;$('#g-a').hidden=pad;$('#g-h').hidden=pad;$('#g-o').value=75;$('#g-s').hidden=!O.d;
 var c=trk&&trk.getCapabilities?trk.getCapabilities():{};$('#g-l').hidden=pad||!c.torch;$('#g-l').setAttribute('aria-pressed',false);$('#g-l').textContent='開燈';show('go');O.k=0;pic();lock(false);place();wake();if(!pad)loop()}
function stop(){cancelAnimationFrame(raf);raf=0;if(st)st.getTracks().forEach(function(t){t.stop()});st=trk=null;V.srcObject=null;G=null;if(wl){try{wl.release()}catch(e){}wl=null}$('#dots').innerHTML='';$('#ring').hidden=true}
function wake(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){wl=w}).catch(function(){})}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&G){wake();if(!G.pad)V.play().catch(function(){})}});
function pic(){var o=$('#ov');if(O.d)o.innerHTML=paths(O.d,O.k);else if(!o.firstChild||o.firstChild.tagName!=='IMG'||o.firstChild.src!==O[O.use]){o.innerHTML='<img alt="">';o.firstChild.src=O[O.use]}o.style.opacity=G.pad?1:G.a;say()}
function say(){var t,s='';if(O.d){t=O.d.s[O.k][0];s='第 '+(O.k+1)+' 步，共 '+O.d.s.length+' 步'}else t='照著線描就好。';
 if(G.lock&&G.H)s+=(s?'。':'')+'想移動圖，按「解鎖」';if(!G.lock)s=G.pad?'兩指可以放大、移動。放好了按「鎖住」，再蓋上紙。':G.H?'圖黏在紙上了。用手指可以移動、放大。':'把紙角的黑點都照進來。沒有黑點，就用手指移動圖，再按「鎖住」。';
 $('#g-say').innerHTML='<span></span><small></small>';$('#g-say').firstChild.textContent=t;$('#g-say').lastChild.textContent=s;
 if(O.d){$('#g-p').disabled=!O.k;$('#g-n').textContent=O.k===O.d.s.length-1?'全部畫好了':'畫好了，下一步'}$('#g-g').textContent=G.H?'拿起來':'黏在紙上'}
$('#g-n').onclick=function(){if(O.k<O.d.s.length-1){O.k++;pic()}else{G.fin=!G.fin;$('#ov').style.visibility=G.fin?'hidden':'';ring(G.fin?'畫好了！看看你的作品':'',2500);$('#g-n').textContent=G.fin?'再看一次圖':'全部畫好了'}};
$('#g-p').onclick=function(){if(O.k){O.k--;G.fin=false;$('#ov').style.visibility='';pic()}};
$('#g-o').oninput=function(){G.a=this.value/100;$('#ov').style.opacity=G.a};
$('#g-x').onclick=function(){$('#ov').style.visibility='';if(history.state&&history.state.p)history.back();else{stop();show('home')}};
$('#g-l').onclick=function(){var on=this.getAttribute('aria-pressed')!=='true',b=this;trk.applyConstraints({advanced:[{torch:on}]}).then(function(){b.setAttribute('aria-pressed',on);b.textContent=on?'關燈':'開燈'}).catch(function(){b.hidden=true})};
/* 鎖住以後，手碰到螢幕也不會動；描圖台模式要按著一下才打開，免得手掌壓到 */
function lock(v){G.lock=v;$('#go').classList.toggle('lock',v);var b=$('#g-k');b.setAttribute('aria-pressed',v);b.textContent=v?(G.pad?'按著解鎖':'解鎖'):'鎖住';say();if(G.pad)$('#g-s').style.visibility=$('#g-x').style.visibility=''}
var kt=0;$('#g-k').onclick=function(){if(!G)return;if(G.lock&&G.pad)return;lock(!G.lock);if(G.lock)ring('鎖住了，手碰到也不會動',1400)};
$('#g-k').onpointerdown=function(){if(G&&G.lock&&G.pad){kt=setTimeout(function(){kt=0;lock(false)},700)}};$('#g-k').onpointerup=$('#g-k').onpointercancel=$('#g-k').onpointerleave=function(){clearTimeout(kt)};
var hb=$('#g-h');hb.onpointerdown=function(e){try{hb.setPointerCapture(e.pointerId)}catch(x){}$('#ov').style.visibility='hidden'};hb.onpointerup=hb.onpointercancel=function(){if(!G||!G.fin)$('#ov').style.visibility=''};
$('#go').addEventListener('contextmenu',function(e){e.preventDefault()});
var rt=0;function ring(t,ms){clearTimeout(rt);var r=$('#ring');r.textContent=t;r.hidden=!t;if(t)rt=setTimeout(function(){r.hidden=true},ms)}

/* 圖 → 平面（自己移動、放大、轉）→ 畫面（黏在紙上時跟著紙走） */
function base(){var c=Math.cos(G.r)*G.s,s=Math.sin(G.r)*G.s,h=SZ/2;return[c,-s,G.x-c*h+s*h,s,c,G.y-s*h-c*h,0,0,1]}
function place(){var m=base();if(G.H)m=T.mul(G.H,m);$('#ov').style.transform=T.css(m)}
function plane(p){if(!G.H)return p;var a=G.pl;return T.ap(T.homo(a.map(function(q){return T.ap(G.H,q)}),a),p)}
/* 手指：一指移動，兩指放大和轉 */
var P={};function pts(){return Object.keys(P).map(function(k){return P[k]})}
$('#go').addEventListener('pointerdown',function(e){if(!G||G.lock||e.target.closest('button,#g-a,#g-say'))return;P[e.pointerId]=[e.clientX,e.clientY];try{this.setPointerCapture(e.pointerId)}catch(x){}});
$('#go').addEventListener('pointermove',function(e){if(!P[e.pointerId]||!G||G.lock)return;var a=pts().map(plane);P[e.pointerId]=[e.clientX,e.clientY];var b=pts().map(plane);if(a.length===1){G.x+=b[0][0]-a[0][0];G.y+=b[0][1]-a[0][1]}else if(a.length===2){var da=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),db=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1]);if(da<8)return;var k=Math.max(.08/G.s,Math.min(6/G.s,db/da)),w=Math.atan2(b[1][1]-b[0][1],b[1][0]-b[0][0])-Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]),ax=(a[0][0]+a[1][0])/2,ay=(a[0][1]+a[1][1])/2,bx=(b[0][0]+b[1][0])/2,by=(b[0][1]+b[1][1])/2,dx=G.x-ax,dy=G.y-ay,c=Math.cos(w)*k,s=Math.sin(w)*k;G.x=bx+dx*c-dy*s;G.y=by+dx*s+dy*c;G.s*=k;G.r+=w}place()});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){$('#go').addEventListener(n,function(e){delete P[e.pointerId]})});

/* ---- 看鏡頭、跟著紙 ---- */
function gray(){var w=V.videoWidth,h=V.videoHeight;if(!w||!h)return null;var k=Math.min(1,440/Math.max(w,h)),a=Math.round(w*k),b=Math.round(h*k);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}cx.drawImage(V,0,0,a,b);var d=cx.getImageData(0,0,a,b).data,g=new Uint8Array(a*b);for(var i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;return{g:g,w:a,h:b}}
function toScr(im,p){var W=innerWidth,H=innerHeight,k=Math.max(W/im.w,H/im.h);return[(p[0]-im.w/2)*k+W/2,(p[1]-im.h/2)*k+H/2]}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function glue(im,q){var s=q.map(function(p){return toScr(im,p)}),w=(dist(s[0],s[1])+dist(s[3],s[2]))/2,h=(dist(s[1],s[2])+dist(s[0],s[3]))/2;G.q=q;G.sm=s;G.pl=[[0,0],[w,0],[w,h],[0,h]];G.H=T.homo(G.pl,s);G.x=w/2;G.y=h/2;G.r=0;G.s=Math.min(w,h)*.92/SZ;
 /* 照片不是正方形，照自己的比例放到最大 */if(!O.d){var m=Math.max(O.w,O.h);G.s=Math.min(w*.92/(SZ*O.w/m),h*.92/(SZ*O.h/m))}
 G.miss=0;dots(s);setTimeout(function(){$('#dots').innerHTML=''},1500);place();lock(true)}
function dots(s){$('#dots').innerHTML=s.map(function(p){return '<i class="dot" style="left:'+p[0]+'px;top:'+p[1]+'px"></i>'}).join('')}
$('#g-g').onclick=function(){if(G.H){var c=T.ap(G.H,[G.x,G.y]),e=T.ap(G.H,[G.x+10,G.y]),k=dist(c,e)/10;G.r+=Math.atan2(e[1]-c[1],e[0]-c[0]);G.s*=k;G.x=c[0];G.y=c[1];G.H=G.q=null;G.auto=false;place();say();return}var im=gray(),q=im&&T.find(im.g,im.w,im.h);if(q)glue(im,q);else ring('沒看到四個黑點。塗黑一點、大一點，四個都要照進來。',3200)};
function loop(){raf=requestAnimationFrame(loop);if(!G||V.readyState<2)return;var now=performance.now();if(now-(G.last||0)<(G.H?45:330))return;G.last=now;if(!G.H&&(!G.auto||G.lock))return;var im=gray();if(!im)return;
 if(!G.H){var f=T.find(im.g,im.w,im.h);/* 連續兩次都在同一個地方才黏，免得手還在動 */if(f&&G.c&&G.c.w===im.w&&f.every(function(p,i){return dist(p,G.c.q[i])<4})){glue(im,f);ring('找到紙了',1200)}G.c=f?{q:f,w:im.w}:null;return}
 if(G.iw&&G.iw!==im.w){var z=T.find(im.g,im.w,im.h);if(z){glue(im,z)}G.iw=im.w;return}G.iw=im.w;
 var r=T.step(im.g,im.w,im.h,G.q);if(r.n<2){G.miss++;if(G.miss>8&&G.miss%8===1){var a=T.again(im.g,im.w,im.h,G.q);if(a){G.q=a;G.miss=0;ring('對回來了',1000)}else return}else return}else{G.q=r.q;G.miss=0}
 /* 小抖動吃掉，真的動了就馬上跟 */
 G.sm=G.q.map(function(p,i){var s=toScr(im,p),o=G.sm[i],d=dist(s,o),k=d<1.2?.12:d<4?.45:1;return[o[0]+(s[0]-o[0])*k,o[1]+(s[1]-o[1])*k]});var H=T.homo(G.pl,G.sm);if(H){G.H=H;place()}}
window.addEventListener('resize',function(){if(!G)return;if(G.H){var im=gray();if(im&&G.q){G.sm=G.q.map(function(p){return toScr(im,p)});G.H=T.homo(G.pl,G.sm)}}else{G.x=innerWidth/2;G.y=innerHeight*.43}place()});
window.__zh={get G(){return G},O:function(){return O},base:base};
show('home')})();
