(function(){'use strict';
var VER='0.6.0',AB=window.AndroidBridge,NAT=!!(AB&&AB.camOk),M=window.Money,LG=window.L10?L10.lang:'zh',FREE=2,$=function(q){return document.querySelector(q)},W=window.FLOW,DR=window.DRAW,O={},SZ=900,BL='#E5007D';$('#ver').textContent=VER;
function show(v){document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!=='v-'+v});$('#go').hidden=v!=='go';scrollTo(0,0)}
function push(){try{history.pushState({p:1},'')}catch(e){}}
window.onpopstate=function(){stop();show('home')};
document.querySelectorAll('[data-back]').forEach(function(b){b.onclick=function(){if(history.state&&history.state.p)history.back();else{stop();show('home')}}});
function paths(d,k){var h='';d.s.forEach(function(s,i){if(k<0?s[1]:i>k)return;var now=k<0||i===k;h+='<path d="'+s[2]+'" fill="none" stroke="'+(k<0?'#1C2233':now?BL:'#F08CC0')+'" stroke-width="'+(now?4:3)+'" stroke-linecap="round" stroke-linejoin="round"'+(s[1]?' stroke-dasharray="1 9"':'')+'/>'});return '<svg viewBox="'+(d.v||'0 0 300 300')+'">'+h+'</svg>'}
/* 每張圖裁到剛好，黏在紙上才夠大；四步都用同一個框，才對得起來 */
DR.forEach(function(d){var t=document.createElement('div');t.style.cssText='position:absolute;visibility:hidden;width:300px';t.innerHTML='<svg viewBox="0 0 300 300" width="300" height="300"><g>'+d.s.map(function(s){return '<path d="'+s[2]+'"/>'}).join('')+'</g></svg>';document.body.appendChild(t);var b=t.querySelector('g').getBBox(),m=Math.max(b.width,b.height)+12;d.v=[b.x+b.width/2-m/2,b.y+b.height/2-m/2,m,m].map(function(x){return Math.round(x*10)/10}).join(' ');t.remove()});
/* 首頁：先選分類，再選圖 */
var CT=window.CATS||[],cat=CT.length?CT[0][0]:'';
function home(){$('#h-c').innerHTML=CT.map(function(c){return '<button data-c="'+c[0]+'" aria-pressed="'+(c[0]===cat)+'">'+c[1]+'</button>'}).join('');$('#h-g').innerHTML=DR.map(function(d,i){return !cat||d.c===cat?'<button data-i="'+i+'"'+(lock(d)?' class="lk"':'')+'>'+paths(d,-1)+d.n+'</button>':''}).join('');
 $('#h-c').querySelectorAll('button').forEach(function(b){b.onclick=function(){cat=b.dataset.c;home()}});
 $('#h-g').querySelectorAll('button').forEach(function(b){b.onclick=function(){var d=DR[b.dataset.i];if(lock(d)){M.page();return}O={d:d,k:0};how(d.n)}})}
/* 收費打開以後，每一類前兩張免費；開關沒開就全部都能畫 */
function lock(d){return !!(M&&!M.can()&&DR.filter(function(x){return x.c===d.c}).indexOf(d)>=FREE)}
home();if(window.L10)L10.picker($('#lgs'));
var MORE=[{p:'com.pinganqifu.app',n:'平安祈福',t:'每天一張祝福圖，傳給家人報平安',l:['zh']}];   /* 只放已經正式上架、這個語言用得到的 */
(function(){var l=MORE.filter(function(x){return x.l.indexOf(LG)>=0}),e=$('#more');e.hidden=!l.length;e.innerHTML='<h2 class="gap2">我們的其他 App</h2>'+l.map(function(x){return '<a class="mo" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id='+x.p+'&amp;referrer=utm_source%3Dzhaohua%26utm_medium%3Dapp"><b>'+x.n+'</b><span>'+x.t+'</span></a>'}).join('');$('#h-tr').hidden=NAT;$('#h-nt').hidden=!NAT})();
function how(t){$('#w-t').textContent=t;$('#w-e').textContent='';push();show('how')}

/* ---- 自己的照片：變成線條 ---- */
$('#h-my').onclick=function(){$('#fi').value='';$('#fi').click()};
$('#fi').onchange=function(){var f=this.files[0];if(!f)return;var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(im.naturalWidth*k));c.height=Math.max(8,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);var t=cut(c);O={ph:c.toDataURL('image/jpeg',.9),ln:lines(c),bg:t.u,busy:t.busy,w:c.width,h:c.height};mode(t.busy?'ln':'bg');push();show('pic')};im.onerror=function(){URL.revokeObjectURL(u);alertHome('這張照片打不開，換一張試試。')};im.src=u};
function alertHome(t){var p=$('#v-home .dim');p.textContent=t}
function mode(m){O.use=m;$('#p-im').src=O[m];[['ln','#p-l'],['bg','#p-b'],['ph','#p-p']].forEach(function(q){$(q[1]).setAttribute('aria-pressed',q[0]===m)});$('#p-n').textContent=m==='bg'&&O.busy?'這張的背景比較雜，去不乾淨。按「只留線條」比較好描。':''}
$('#p-l').onclick=function(){mode('ln')};$('#p-b').onclick=function(){mode('bg')};$('#p-p').onclick=function(){mode('ph')};
/* 去掉背景：看四個邊最常見的顏色，和它接近的地方變透明。本來就透明的圖不動。 */
function cut(c){var w=c.width,h=c.height,I=c.getContext('2d').getImageData(0,0,w,h),d=I.data,S=[],i,k,st=Math.max(1,Math.round((w+h)/240));
 function ad(x,y){S.push((y*w+x)*4)}for(i=0;i<w;i+=st){ad(i,0);ad(i,h-1);ad(i,Math.min(h-1,2));ad(i,Math.max(0,h-3))}for(i=0;i<h;i+=st){ad(0,i);ad(w-1,i);ad(Math.min(w-1,2),i);ad(Math.max(0,w-3),i)}
 var cl=S.filter(function(k){return d[k+3]<16}).length;if(cl>S.length*.6)return{u:c.toDataURL('image/png'),busy:false};
 function med(o){var a=S.map(function(k){return d[k+o]}).sort(function(p,q){return p-q});return a[a.length>>1]}
 var r=med(0),g=med(1),b=med(2),near=0;function far(k){return Math.max(Math.abs(d[k]-r),Math.abs(d[k+1]-g),Math.abs(d[k+2]-b))}
 S.forEach(function(k){if(far(k)<34)near++});for(i=0;i<w*h;i++){k=i*4;d[k+3]=Math.round(d[k+3]*Math.max(0,Math.min(1,(far(k)-20)/36)))}
 var o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').putImageData(I,0,0);return{u:o.toDataURL('image/png'),busy:near<S.length*.7}}
$('#p-go').onclick=function(){$('#w-t').textContent='我的照片';$('#w-e').textContent='';show('how')};
/* 亮度除以模糊後的亮度：平的地方變透明，邊緣留下深色線 */
function lines(c){var w=c.width,h=c.height,x=c.getContext('2d'),I=x.getImageData(0,0,w,h),d=I.data,g=new Float32Array(w*h),i;for(i=0;i<w*h;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;g=blur(blur(g,w,h,1),w,h,1);var b=blur(blur(g,w,h,Math.max(3,Math.round(Math.max(w,h)/90))),w,h,Math.max(3,Math.round(Math.max(w,h)/90)));
 for(i=0;i<w*h;i++){var a=1-(g[i]+6)/(b[i]+6);a=Math.max(0,Math.min(1,(a-.045)*5.5));d[i*4]=215;d[i*4+1]=0;d[i*4+2]=115;d[i*4+3]=a*255}
 var o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').putImageData(I,0,0);return o.toDataURL('image/png')}
function blur(g,w,h,r){var o=new Float32Array(w*h),t=new Float32Array(w*h),x,y,s,n=2*r+1;for(y=0;y<h;y++){s=0;for(x=-r;x<=r;x++)s+=g[y*w+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){t[y*w+x]=s/n;s+=g[y*w+Math.min(w-1,x+r+1)]-g[y*w+Math.max(0,x-r)]}}for(x=0;x<w;x++){s=0;for(y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){o[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}

/* ---- 畫：先把圖移到紙上（put），再一步一步畫（draw），最後看作品（done） ---- */
var st=null,trk=null,raf=0,wl=null,G=null,V=$('#vid'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
function lens(){return navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}
$('#w-set').onclick=function(){AB.openSettings()};
$('#w-c').onclick=function(){var e=$('#w-e');$('#w-set').hidden=true;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){e.textContent='這個瀏覽器不能用鏡頭，請用 Chrome 打開。';return}e.textContent='正在打開鏡頭…';
 lens().then(function(s){if($('#v-how').hidden){s.getTracks().forEach(function(t){t.stop()});return}use(s);return V.play().then(function(){e.textContent='';begin(false)})}).catch(function(x){var no=x&&x.name==='NotAllowedError';if(no&&NAT){var b=AB.camBlocked();$('#w-set').hidden=!b;e.textContent=b?'手機現在不讓這個 App 用鏡頭。按下面的按鈕，把相機打開，再回來試一次。':'沒有允許用鏡頭。再按一次「打開鏡頭」，跳出來問的時候選允許。';return}e.textContent=no?'沒有允許用鏡頭。按網址左邊的圖示，把相機打開，再試一次。':'鏡頭打不開。關掉別的相機 App，再試一次。'})};
function use(s){st=s;trk=s.getVideoTracks()[0];V.srcObject=s}
/* 接個電話回來，手機可能已經把鏡頭收走：自己再打開，圖的位置和第幾步都不變 */
function back(){if(!G||G.pad||document.hidden)return;if(trk&&trk.readyState==='live'){V.play().catch(function(){});return}if(G.re)return;G.re=1;var g=G;lens().then(function(s){if(G!==g){s.getTracks().forEach(function(t){t.stop()});return}use(s);g.re=0;if(g.msg2){g.msg2='';ui()}return V.play()}).catch(function(){g.re=0;if(G===g){g.msg2='鏡頭打不開。按「離開」再進來一次。';ui()}})}
$('#w-p').onclick=function(){begin(true)};
function begin(pad){G={pad:pad,at:'put',x:innerWidth/2,y:innerHeight*.42,s:Math.min(innerWidth,innerHeight*.6)*.86/SZ,r:0,hide:false};O.k=0;$('#go').className=pad?'pad':'';V.hidden=pad;$('#ask').hidden=true;
 var c=trk&&trk.getCapabilities?trk.getCapabilities():{},l=$('#g-l');l.hidden=pad||!c.torch;l.setAttribute('aria-pressed',false);l.textContent='開燈';$('#ov').innerHTML='';show('go');ui();place();wake();if(NAT)AB.awake(true,!pad);if(!pad)loop()}
function stop(){cancelAnimationFrame(raf);raf=0;if(st)st.getTracks().forEach(function(t){t.stop()});st=trk=null;V.srcObject=null;if(G&&NAT)AB.awake(false,false);G=null;if(wl){try{wl.release()}catch(e){}wl=null}}
function wake(){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){wl=w}).catch(function(){})}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&G){wake();back()}});setInterval(function(){if(G&&!G.pad&&trk&&trk.readyState==='ended')back()},1500);
function steps(){return O.d?O.d.s.length:1}
/* 畫面上有什麼，全部由這裡決定：只看現在在哪一段，不留舊狀態 */
function ui(){var a=G.at,put=a==='put',done=a==='done',end=O.k===steps()-1,o=$('#ov'),t,s='';
 /* 移圖時看整張，才知道會多大 */if(O.d)o.innerHTML=paths(O.d,put?-1:O.k);else if(!o.firstChild){o.innerHTML='<img alt="">';o.firstChild.src=O[O.use]}
 o.style.opacity=O.d||O.use==='ln'?.92:G.pad?1:O.use==='bg'?.8:.6;o.style.visibility=done||G.hide&&!put?'hidden':'';
 if(put){t='用手指把圖移到紙上';s='兩指可以放大、縮小';if(G.pad){t='用兩指把圖放大到剛好';s='好了再把紙蓋上來'}}
 else if(done){t='畫好了！';s='看看你的作品'}
 else{t=O.d?O.d.s[O.k][0]:'照著線描就好';s=O.d?'第 '+(O.k+1)+' 步，共 '+steps()+' 步':''}if(G.msg2)s=G.msg2;
 $('#g-say').innerHTML='<span></span><small></small>';$('#g-say').firstChild.textContent=t;$('#g-say').lastChild.textContent=s;
 $('#g-s').hidden=!(done&&!G.pad&&st);$('#shot').hidden=!G.shot;if(G.shot&&$('#s-im').src!==G.shot)$('#s-im').src=G.shot;$('#s-sh').hidden=!CAN;$('#s-msg').textContent=G.msg||'';
 $('#g-m').hidden=a!=='draw';$('#g-h').hidden=a!=='draw'||G.pad;$('#g-h').textContent=G.hide?'把圖拿回來':'把圖藏起來';
 $('#g-p').hidden=put||a==='draw'&&!O.k;$('#g-p').textContent=done?'再看一次圖':'上一步';$('#g-n').textContent=put?'放好了，開始畫':done?'畫別張':end?'畫好了':'下一步';$('#g-n').classList.toggle('go',!(done&&!$('#g-s').hidden))}
$('#g-n').onclick=function(){if(G.at==='put')start();else if(G.at==='done')return leave();else if(O.k<steps()-1){O.k++;G.hide=false;again()}else{G.at='done';G.hide=false}ui();place()};
$('#g-p').onclick=function(){if(G.at==='done')G.at='draw';else if(O.k)O.k--;G.hide=false;ui()};
$('#g-h').onclick=function(){G.hide=!G.hide;ui()};
$('#g-m').onclick=function(){flat();G.at='put';ui();place()};
$('#g-x').onclick=function(){if(G.at==='draw')$('#ask').hidden=false;else leave()};$('#q-n').onclick=function(){$('#ask').hidden=true};$('#q-y').onclick=leave;
function leave(){$('#ask').hidden=true;if(history.state&&history.state.p)history.back();else{stop();show('home')}}
$('#g-l').onclick=function(){var on=this.getAttribute('aria-pressed')!=='true',b=this;trk.applyConstraints({advanced:[{torch:on}]}).then(function(){b.setAttribute('aria-pressed',on);b.textContent=on?'關燈':'開燈'}).catch(function(){b.hidden=true})};
/* ---- 畫好以後：把紙上的畫拍下來，存起來或傳出去 ---- */
var CAN=false;try{CAN=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]}))}catch(e){}if(NAT)CAN=true;
function snap(){var w=V.videoWidth,h=V.videoHeight;if(!w||!h)return;var k=Math.min(1,1280/Math.max(w,h)),a=Math.round(w*k),b=Math.round(h*k),f=Math.round(Math.min(a,b)*.11),c=document.createElement('canvas');c.width=a;c.height=b+f;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,a,b+f);x.drawImage(V,0,0,a,b);x.textBaseline='middle';x.fillStyle='#1C2233';x.font='700 '+Math.round(f*.4)+'px system-ui,"Noto Sans TC","PingFang TC",sans-serif';x.fillText(O.d?'我畫的'+O.d.n:'我照著畫的',Math.round(a*.04),b+f/2);x.textAlign='right';x.fillStyle='#545D73';x.font='500 '+Math.round(f*.3)+'px system-ui,"Noto Sans TC","PingFang TC",sans-serif';x.fillText('照著畫',a-Math.round(a*.04),b+f/2);return c.toDataURL('image/jpeg',.9)}
function fname(){var d=new Date(),z=function(n){return(n<10?'0':'')+n};return '照著畫-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+'.jpg'}
$('#g-s').onclick=function(){var u=snap();if(!u)return;G.shot=u;G.msg='';ui()};
$('#s-x').onclick=function(){G.shot=null;G.msg='';ui()};
$('#s-sv').onclick=function(){if(!G||!G.shot)return;if(window.AndroidBridge&&AndroidBridge.saveImage){G.msg=AndroidBridge.saveImage(G.shot,fname())?'存好了，在相簿裡。':'存不進去，再按一次試試。'}else{var a=document.createElement('a');a.href=G.shot;a.download=fname();document.body.appendChild(a);a.click();a.remove();G.msg='存好了，在「下載」裡。'}ui()};
$('#s-sh').onclick=function(){if(!G||!G.shot)return;if(NAT){if(!AB.shareImage(G.shot,fname())){G.msg='沒有傳出去，請再試一次';ui()}return}fetch(G.shot).then(function(r){return r.blob()}).then(function(b){return navigator.share({files:[new File([b],fname(),{type:'image/jpeg'})],text:window.L10?L10.t('我用「照著畫」畫的'):'我用「照著畫」畫的'})}).catch(function(){})};
$('#go').addEventListener('contextmenu',function(e){e.preventDefault()});

/* 圖的位置。put：手指決定。draw：記成「在鏡頭畫面上的哪裡」（B），再乘上後來歪了多少（H）。 */
function css(h){return 'matrix3d('+[h[0],h[3],0,h[6],h[1],h[4],0,h[7],0,0,1,0,h[2],h[5],0,h[8]].join(',')+')'}
function base(){var c=Math.cos(G.r)*G.s,s=Math.sin(G.r)*G.s,h=SZ/2;return[c,-s,G.x-c*h+s*h,s,c,G.y-s*h-c*h,0,0,1]}
function cam(){var k=Math.max(innerWidth/G.w,innerHeight/G.h);return[k,0,innerWidth/2-G.w*k/2,0,k,innerHeight/2-G.h*k/2,0,0,1]}
function camInv(){var c=cam(),k=c[0];return[1/k,0,-c[2]/k,0,1/k,-c[5]/k,0,0,1]}
function where(){return G.B&&G.at!=='put'?W.mul(cam(),W.mul(G.H,G.B)):base()}
function place(){$('#ov').style.transform=css(where())}
function flat(){if(!G.B)return;var m=where(),h=SZ/2,a=W.ap(m,h,h),b=W.ap(m,h+200,h);G.x=a[0];G.y=a[1];G.s=Math.hypot(b[0]-a[0],b[1]-a[1])/200;G.r=Math.atan2(b[1]-a[1],b[0]-a[0]);G.B=G.R=null}
var P={};function pts(){return Object.keys(P).map(function(k){return P[k]})}
$('#go').addEventListener('pointerdown',function(e){if(!G||G.at!=='put'||e.target.closest('button,#g-say'))return;P[e.pointerId]=[e.clientX,e.clientY];try{this.setPointerCapture(e.pointerId)}catch(x){}});
$('#go').addEventListener('pointermove',function(e){if(!P[e.pointerId]||!G||G.at!=='put')return;var a=pts();P[e.pointerId]=[e.clientX,e.clientY];var b=pts();if(a.length===1){G.x+=b[0][0]-a[0][0];G.y+=b[0][1]-a[0][1]}else if(a.length===2){var da=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),db=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1]);if(da<8)return;var k=Math.max(.08/G.s,Math.min(6/G.s,db/da)),w=Math.atan2(b[1][1]-b[0][1],b[1][0]-b[0][0])-Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]),dx=G.x-(a[0][0]+a[1][0])/2,dy=G.y-(a[0][1]+a[1][1])/2,c=Math.cos(w)*k,s=Math.sin(w)*k;G.x=(b[0][0]+b[1][0])/2+dx*c-dy*s;G.y=(b[0][1]+b[1][1])/2+dx*s+dy*c;G.s*=k;G.r+=w}
 /* 圖的中心不會被推出畫面 */G.x=Math.max(20,Math.min(innerWidth-20,G.x));G.y=Math.max(20,Math.min(innerHeight-20,G.y));place()});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){$('#go').addEventListener(n,function(e){delete P[e.pointerId]})});

/* ---- 跟著紙：安靜地做，看不準就不動，不跳訊息 ---- */
var ID=[1,0,0,0,1,0,0,0,1];
function gray(){var w=V.videoWidth,h=V.videoHeight;if(!w||!h)return null;var k=Math.min(1,440/Math.max(w,h)),a=Math.round(w*k),b=Math.round(h*k);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}cx.drawImage(V,0,0,a,b);var d=cx.getImageData(0,0,a,b).data,g=new Uint8Array(a*b);for(var i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;return{g:g,w:a,h:b}}
function look(im){var c=W.ap(G.B,SZ/2,SZ/2);G.R=W.ref(im.g,im.w,im.h,c[0],c[1]);G.H=ID;G.T=ID;G.miss=0}
function start(){P={};G.at='draw';if(G.pad)return;var im=gray();if(!im)return;G.w=im.w;G.h=im.h;G.B=W.mul(camInv(),base());look(im)}
/* 換步驟時重新記一次樣子，剛畫好的線也變成認路的記號。只在剛剛有看準的時候做。 */
function again(){if(!G.R||G.miss)return;var im=gray();if(!im||im.w!==G.w)return;var r=W.track(G.R,im.g,G.T,false);if(!r)return;G.B=W.mul(r.H,G.B);look(im)}
function loop(){raf=requestAnimationFrame(loop);if(!G||G.at==='put'||!G.R||V.readyState<2||document.hidden)return;var now=performance.now();if(now<(G.nx||0))return;var im=gray();if(!im)return;
 if(im.w!==G.w||im.h!==G.h){flat();G.at='put';ui();place();return}
 var r=W.track(G.R,im.g,G.T,G.miss>2&&G.miss%4===3);G.nx=performance.now()+Math.max(70,(performance.now()-now)*1.5);if(!r){G.miss++;return}G.miss=0;G.T=r.H;
 var c=W.ap(G.B,SZ/2,SZ/2),d=0;[[0,0],[60,40],[-60,40]].forEach(function(q){var a=W.ap(G.H,c[0]+q[0],c[1]+q[1]),b=W.ap(r.H,c[0]+q[0],c[1]+q[1]);d=Math.max(d,Math.hypot(a[0]-b[0],a[1]-b[1]))});
 /* 小抖動吃掉，真的歪了才跟 */if(d<.35)return;var k=d<1?.3:d<3?.6:1;G.H=G.H.map(function(v,i){return v+(r.H[i]-v)*k});place()}
window.addEventListener('resize',function(){if(G)place()});
/* 手機的返回鍵：先關掉最上面那一層 */
window.onBack=function(){if(!$('#v-home').hidden)return false;if(!$('#go').hidden){if(!$('#shot').hidden)$('#s-x').click();else if(!$('#ask').hidden)$('#ask').hidden=true;else $('#g-x').click();return true}var b=$('main:not([hidden]) [data-back]');if(b)b.click();return true};
if(M)M.init({name:'完整版',price:'',bk:'onBack',ads:null,feats:['全部 54 張圖（免費的每一類有 2 張）','以後新加的圖','自己的圖和照片本來就免費'],changed:function(){home();fullT()}});home();$('#h-full').hidden=!M;if(M)$('#h-full').onclick=function(){M.page()};function fullT(){if(M)$('#h-full').textContent=M.state.owned?'⭐ 完整版（已購買）':M.state.on?'⭐ 完整版':'⭐ 完整版（現在全部免費）'}fullT();
window.__zh={home:home,get G(){return G},O:function(){return O},where:where};
show('home')})();
