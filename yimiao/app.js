/* 每天一秒（網頁試玩版）。資料：IndexedDB 每天一段 {d:'2026-12-31',k:'v'影片|'p'照片,b:Blob,s:從第幾秒開始,l:秒數,th:縮圖,n:一行字,t}。
   畫面只由 show() 決定；播放和存成影片走同一張 canvas。 */
(function(){
'use strict';
var VER='0.1.0',$=function(s){return document.querySelector(s)},L=window.L10;
var F=function(s){var a=arguments;return L?L.f.apply(L,a):s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};
var LOC=(L&&L.locale)||'zh-TW',S={len:2,date:true,land:false};
try{var o=JSON.parse(localStorage.getItem('ym.set')||'{}');for(var k in o)S[k]=o[k]}catch(e){}
function saveS(){try{localStorage.setItem('ym.set',JSON.stringify(S))}catch(e){}}
function pad(n){return(n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pd(s){var a=s.split('-');return new Date(+a[0],a[1]-1,+a[2])}
function today(){return ymd(new Date())}
function nice(d,o){return new Intl.DateTimeFormat(LOC,o||{year:'numeric',month:'short',day:'numeric'}).format(pd(d))}

/* ---------- 資料 ---------- */
var dbp;
function db(){return dbp||(dbp=new Promise(function(ok,no){var r=indexedDB.open('yimiao',1);r.onupgradeneeded=function(){r.result.createObjectStore('c',{keyPath:'d'})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}))}
function tx(m,f){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=function(){ok(q&&q.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
var DB={put:function(r){return tx('readwrite',function(s){return s.put(r)})},del:function(d){return tx('readwrite',function(s){return s.delete(d)})},get:function(d){return tx('readonly',function(s){return s.get(d)})},
  range:function(a,b){return tx('readonly',function(s){return s.getAll(IDBKeyRange.bound(a,b))})},all:function(){return tx('readonly',function(s){return s.getAll()})},clear:function(){return tx('readwrite',function(s){return s.clear()})},count:function(){return tx('readonly',function(s){return s.count()})}};

/* ---------- 畫面切換 ---------- */
var view='home',cur=new Date(),toastT;cur.setDate(1);
function show(v){if(view==='cam'&&v!=='cam')camStop();if(view==='play'&&v!=='play')stopPlay();
  ['#d-v','#r-v','#t-v'].forEach(function(s){try{$(s).pause()}catch(e){}});
  document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});
  if(v!=='home'&&view==='home'){try{history.pushState({v:1},'')}catch(e){}}view=v;if(v==='home')home();window.scrollTo(0,0)}
window.addEventListener('popstate',function(){if(view!=='home')show('home')});
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},2600)}
function busy(m,vid){$('#busy').hidden=!m;$('#busy-t').textContent=m||'';$('#w-v').hidden=!vid}

/* ---------- 首頁：月曆 ---------- */
function home(){var y=cur.getFullYear(),m=cur.getMonth(),a=y+'-'+pad(m+1)+'-01',b=y+'-'+pad(m+1)+'-31',td=today(),now=new Date();
  $('#m-t').textContent=new Intl.DateTimeFormat(LOC,{year:'numeric',month:'long'}).format(cur);
  $('#m-n').disabled=y>now.getFullYear()||(y===now.getFullYear()&&m>=now.getMonth());
  if(!$('#m-w').firstChild){for(var i=0;i<7;i++){var w=document.createElement('span');w.textContent=new Intl.DateTimeFormat(LOC,{weekday:'narrow'}).format(new Date(2026,10,1+i));$('#m-w').appendChild(w)}}
  return Promise.all([DB.range(a,b),DB.range(y+'-01-01',y+'-12-31'),DB.count()]).then(function(r){
    var by={},g=$('#m-g');r[0].forEach(function(x){by[x.d]=x});g.textContent='';
    for(var i=0;i<new Date(y,m,1).getDay();i++)g.appendChild(document.createElement('i'));
    var days=new Date(y,m+1,0).getDate();
    for(var d=1;d<=days;d++){(function(d){var key=y+'-'+pad(m+1)+'-'+pad(d),bt=document.createElement('button'),sp=document.createElement('span');sp.textContent=d;bt.appendChild(sp);bt.setAttribute('data-raw','');bt.dataset.d=key;
      bt.setAttribute('aria-label',nice(key)+(by[key]?' ✓':''));if(by[key]){bt.className='has';bt.style.backgroundImage='url('+by[key].th+')'}if(key===td)bt.className+=' now';if(key>td)bt.disabled=true;
      bt.onclick=function(){day(key)};g.appendChild(bt)})(d)}
    var n=r[0].length,done=!!by[td],isNow=y===now.getFullYear()&&m===now.getMonth();
    $('#m-s').textContent=n?F('這個月拍了 {0} 天',n):'這個月還沒有拍';
    $('#h-first').hidden=r[2]>0;
    $('#h-go').hidden=done;$('#h-go').className='btn gap';
    $('#h-mo').hidden=!n;$('#h-mo').className='btn gap'+(done||!isNow?'':' alt');
    $('#h-yr').hidden=r[1].length<=n;$('#h-yr').textContent=isNow?'看今年':F('看 {0} 年',y);
    if(done&&isNow)$('#m-s').textContent=F('今天拍好了。這個月拍了 {0} 天',n)})}
$('#m-p').onclick=function(){cur.setMonth(cur.getMonth()-1);home()};$('#m-n').onclick=function(){cur.setMonth(cur.getMonth()+1);home()};
$('#h-go').onclick=function(){camOpen(today())};$('#h-set').onclick=function(){setOpen()};
$('#h-mo').onclick=function(){var y=cur.getFullYear(),m=pad(cur.getMonth()+1);DB.range(y+'-'+m+'-01',y+'-'+m+'-31').then(function(l){playOpen(l,y+'-'+m)})};
$('#h-yr').onclick=function(){var y=cur.getFullYear();DB.range(y+'-01-01',y+'-12-31').then(function(l){playOpen(l,''+y)})};

/* ---------- 某一天 ---------- */
var D=null,urls=[];
function url(b){var u=URL.createObjectURL(b);urls.push(u);return u}
function freeUrls(){urls.splice(0).forEach(function(u){URL.revokeObjectURL(u)})}
function day(d){DB.get(d).then(function(r){D={d:d,r:r};show('day');freeUrls();$('#d-t').textContent=nice(d,{month:'long',day:'numeric',weekday:'short'});
  var v=$('#d-v'),im=$('#d-i');v.hidden=!(r&&r.k==='v');im.hidden=!(r&&r.k==='p');$('#d-has').hidden=!r;$('#d-non').hidden=!!r;$('#d-sure').hidden=true;$('#d-del').hidden=false;
  $('#d-re').hidden=d!==today();$('#d-go').hidden=d!==today();
  if(r){$('#d-n').value=r.n||'';if(r.k==='v'){v.src=url(r.b);v.currentTime=r.s||0;v.play().catch(function(){});v.ontimeupdate=function(){if(r.s&&v.currentTime>r.s+r.l)v.currentTime=r.s}}else im.src=url(r.b)}})}
$('#d-ok').onclick=function(){saveNote().then(function(){show('home')})};
function saveNote(){if(!D||!D.r)return Promise.resolve();var n=$('#d-n').value.trim();if(n===(D.r.n||''))return Promise.resolve();D.r.n=n;return DB.put(D.r)}
$('#d-re').onclick=$('#d-go').onclick=function(){camOpen(D.d)};$('#d-ch').onclick=$('#d-pk').onclick=function(){pick(D.d)};
$('#d-del').onclick=function(){$('#d-sure').hidden=false;$('#d-del').hidden=true};$('#d-no').onclick=function(){$('#d-sure').hidden=true;$('#d-del').hidden=false};
$('#d-yes').onclick=function(){DB.del(D.d).then(function(){show('home');toast('刪掉了')})};

/* ---------- 拍 ---------- */
var CT=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'],OT=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'];
function mt(l){return l.filter(function(t){return window.MediaRecorder&&MediaRecorder.isTypeSupported(t)})[0]}
function record(stream,ms,type,bits,onStart){return new Promise(function(ok,no){var mr,ch=[];try{mr=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:bits||2.5e6}:{})}catch(e){return no(e)}
  mr.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};mr.onstop=function(){ok(new Blob(ch,{type:(mr.mimeType||type||'video/webm').split(';')[0]}))};mr.onerror=function(e){no(e.error||e)};
  mr.start();if(onStart)onStart(mr);if(ms)setTimeout(function(){try{if(mr.state!=='inactive')mr.stop()}catch(e){no(e)}},ms)})}
function thumb(el){var c=document.createElement('canvas'),w=el.videoWidth||el.naturalWidth||el.width,h=el.videoHeight||el.naturalHeight||el.height,k=Math.max(120/w,120/h);c.width=c.height=120;
  c.getContext('2d').drawImage(el,(120-w*k)/2,(120-h*k)/2,w*k,h*k);return c.toDataURL('image/jpeg',.62)}
var cam={st:null,face:'environment',d:null,busy:false};
function gum(){var md=navigator.mediaDevices;if(!md||!md.getUserMedia)return Promise.reject(new Error('none'));var v={facingMode:cam.face,width:{ideal:1280},height:{ideal:720}};
  return md.getUserMedia({video:v,audio:true}).catch(function(){return md.getUserMedia({video:v})})}
function camUi(err){$('#c-err').hidden=!err;$('#c-go').hidden=!!err;$('#c-flip').hidden=!!err;$('#c-bar').style.width='0';$('#c-go').disabled=false;
  $('#c-say').innerHTML='';var s=$('#c-say');if(err){s.textContent='沒辦法開鏡頭';var sm=document.createElement('small');sm.textContent='可以改從相簿選一段';s.appendChild(sm)}else s.textContent=F('按紅色按鈕開始拍，{0} 秒後自己停',S.len)}
function camOpen(d){cam.d=d;show('cam');camUi(false);camStop();return gum().then(function(st){if(view!=='cam'){st.getTracks().forEach(function(t){t.stop()});return}cam.st=st;var v=$('#cv');v.srcObject=st;return v.play().catch(function(){})},function(){camUi(true)})}
function camStop(){if(cam.st){cam.st.getTracks().forEach(function(t){t.stop()});cam.st=null}try{$('#cv').srcObject=null}catch(e){}}
$('#c-x').onclick=function(){show('home')};$('#c-try').onclick=function(){camOpen(cam.d)};$('#c-pk').onclick=function(){pick(cam.d)};
$('#c-flip').onclick=function(){if(cam.busy)return;cam.face=cam.face==='user'?'environment':'user';camOpen(cam.d)};
$('#c-go').onclick=function(){if(!cam.st||cam.busy)return;cam.busy=true;$('#c-go').disabled=true;$('#c-say').textContent='正在拍…';var th=thumb($('#cv')),ms=S.len*1000,t0=performance.now(),bar=$('#c-bar');
  (function f(){var p=Math.min(1,(performance.now()-t0)/ms);bar.style.width=p*100+'%';if(p<1&&cam.busy)requestAnimationFrame(f)})();
  record(cam.st,ms,mt(CT)).then(function(b){cam.busy=false;review({d:cam.d,k:'v',b:b,l:S.len,th:th},'重拍',function(){camOpen(cam.d)})},function(){cam.busy=false;camUi(true)})};

/* ---------- 看一次再決定 ---------- */
var R=null;
function review(rec,again,fn){R={rec:rec,fn:fn};show('rev');freeUrls();var v=$('#r-v'),im=$('#r-i');v.hidden=rec.k!=='v';im.hidden=rec.k!=='p';$('#r-no').textContent=again;
  if(rec.k==='v'){v.src=url(rec.b);v.currentTime=rec.s||0;v.muted=false;v.play().catch(function(){v.muted=true;v.play().catch(function(){})});v.ontimeupdate=function(){if(rec.s&&v.currentTime>rec.s+rec.l)v.currentTime=rec.s}}else im.src=url(rec.b);
  DB.get(rec.d).then(function(o){R.old=o;var s=$('#r-say'),a=document.createElement('span');s.textContent='';a.setAttribute('data-raw','');a.textContent=nice(rec.d);s.appendChild(a);if(o){var m=document.createElement('small');m.textContent='會換掉原本那一段';s.appendChild(m)}})}
function L1(s){return L?L.t(s):s}
$('#r-no').onclick=function(){R.fn()};
$('#r-ok').onclick=function(){var r=R.rec;r.n=(R.old&&R.old.n)||'';r.t=Date.now();DB.put(r).then(function(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}cur=pd(r.d);cur.setDate(1);show('home');toast('留下來了')},function(){toast('存不進去，手機空間可能滿了')})};

/* ---------- 從相簿 ---------- */
var fi=$('#fi'),pickD=null;
function pick(d){pickD=d;fi.multiple=!d;fi.value='';fi.click()}
$('#h-imp').onclick=function(){pick(null)};
fi.onchange=function(){var fs=[].slice.call(fi.files||[]);if(!fs.length)return;if(pickD)one(fs[0],pickD);else many(fs)};
function loadV(v,file){return new Promise(function(ok,no){v.onloadedmetadata=function(){ok()};v.onerror=function(){no(new Error('bad'))};v.src=url(file);v.load()})}
function realDur(v){if(isFinite(v.duration)&&v.duration>0)return Promise.resolve(v.duration);return new Promise(function(ok){var done=function(){v.removeEventListener('timeupdate',done);var d=isFinite(v.duration)?v.duration:v.currentTime;v.currentTime=0;ok(d||0)};v.addEventListener('timeupdate',done);v.currentTime=1e7;setTimeout(done,2500)})}
function seek(v,t){return new Promise(function(ok){if(Math.abs(v.currentTime-t)<.03&&v.readyState>=2)return ok();var f=function(){v.removeEventListener('seeked',f);ok()};v.addEventListener('seeked',f);v.currentTime=t;setTimeout(f,2000)})}
function photo(file,d){return new Promise(function(ok,no){var im=new Image();im.onload=function(){var k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  c.toBlob(function(b){b?ok({d:d,k:'p',b:b,l:S.len,th:thumb(im)}):no(new Error('blob'))},'image/jpeg',.86)};im.onerror=function(){no(new Error('bad'))};im.src=url(file)})}
/* 把長影片裡的一小段錄成短片；瀏覽器做不到就整支存、記開始秒數 */
function cut(v,file,start,len,d){return seek(v,start).then(function(){var th=thumb(v);if(!v.captureStream||!window.MediaRecorder)return{d:d,k:'v',b:file,s:start,l:len,th:th};
  v.muted=false;return v.play().then(function(){var st=v.captureStream();return new Promise(function(ok){var n=0;(function w(){if(st.getVideoTracks().length||n++>25)ok(st);else setTimeout(w,20)})()})}).then(function(st){return record(st,len*1000,mt(CT))}).then(function(b){v.pause();return b.size>2000?{d:d,k:'v',b:b,l:len,th:th}:{d:d,k:'v',b:file,s:start,l:len,th:th}},function(){v.pause();return{d:d,k:'v',b:file,s:start,l:len,th:th}})})}
var T=null;
function one(file,d){var again=function(){pick(d)};if(/^image\//.test(file.type))return photo(file,d).then(function(r){review(r,'換一張',again)},function(){toast('這張打不開，換一張試試')});
  var v=$('#t-v');busy(L1('正在打開…'));return loadV(v,file).then(function(){return realDur(v)}).then(function(dur){busy('');
    if(dur<=S.len+.3)return seek(v,0).then(function(){review({d:d,k:'v',b:file,l:Math.max(.5,Math.min(S.len,dur)),th:thumb(v)},'換一段',again)});
    T={file:file,d:d,dur:dur,again:again};show('trim');var r=$('#t-r');r.max=(dur-S.len).toFixed(1);r.value=Math.min(1,(dur-S.len)/2).toFixed(1);v.muted=true;trimGo()},function(){busy('');toast('這個檔案打不開，換一個試試')})}
function trimGo(){var v=$('#t-v'),s=+$('#t-r').value;$('#t-s').textContent=F('從第 {0} 秒開始，拍 {1} 秒',s.toFixed(1),S.len);v.currentTime=s;v.play().catch(function(){});v.ontimeupdate=function(){if(T&&!T.cut&&v.currentTime>s+S.len)v.currentTime=s}}
$('#t-r').oninput=trimGo;$('#t-x').onclick=function(){T=null;show('home')};
$('#t-ok').onclick=function(){if(!T||T.cut)return;T.cut=true;var t=T,v=$('#t-v');v.pause();v.ontimeupdate=null;busy(L1('正在存這一段…'));cut(v,t.file,+$('#t-r').value,S.len,t.d).then(function(r){busy('');T=null;review(r,'換一段',t.again)})};
function many(fs){fs.sort(function(a,b){return a.lastModified-b.lastModified});var v=$('#w-v'),got=[],seen={},skip=0,i=0,td=today();
  function next(){if(i>=fs.length){busy('');if(!got.length){toast('這些檔案都打不開');return}cur=pd(got[got.length-1].d);cur.setDate(1);toast(skip?F('放好了 {0} 段。同一天的只留一段',got.length):F('放好了 {0} 段',got.length));return playOpen(got,'')}
    var f=fs[i++],d=ymd(new Date(f.lastModified||Date.now()));if(d>td)d=td;busy(F('正在整理第 {0} 段，共 {1} 段',i,fs.length),true);
    if(seen[d]){skip++;return next()}
    return DB.get(d).then(function(o){if(o){skip++;return}seen[d]=1;
      var p=/^image\//.test(f.type)?photo(f,d):loadV(v,f).then(function(){return realDur(v)}).then(function(dur){return dur<=S.len+.3?seek(v,0).then(function(){return{d:d,k:'v',b:f,l:Math.max(.5,Math.min(S.len,dur)),th:thumb(v)}}):cut(v,f,Math.max(0,(dur-S.len)/2),S.len,d)});
      return p.then(function(r){r.n='';r.t=Date.now();return DB.put(r).then(function(){got.push(r)})},function(){seen[d]=0})}).then(next)}
  next()}

/* ---------- 播放（也用來存成影片） ---------- */
var pc=$('#pc'),px=pc.getContext('2d'),vs=[document.createElement('video'),document.createElement('video')],tiny=document.createElement('canvas'),tctx=tiny.getContext('2d'),
    P={list:[],id:0,paused:false,now:null,name:'',out:null},AC=null,AD=null,imgs={};
vs.forEach(function(v){v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto'});
function audio(){if(AC){try{AC.resume()}catch(e){}return}try{AC=new(window.AudioContext||window.webkitAudioContext)();AD=AC.createMediaStreamDestination();vs.forEach(function(v){var s=AC.createMediaElementSource(v);s.connect(AC.destination);s.connect(AD)})}catch(e){AC=null;AD=null}}
function ready(r,k){if(r.k==='p')return new Promise(function(ok){var im=new Image();im.onload=im.onerror=function(){ok(im)};im.src=url(r.b)});
  var v=vs[k];return new Promise(function(ok){var done=function(){v.removeEventListener('loadeddata',done);v.removeEventListener('error',done);ok()};v.addEventListener('loadeddata',done);v.addEventListener('error',done);v.src=url(r.b);v.load();setTimeout(done,4000)}).then(function(){return r.s?seek(v,r.s):0}).then(function(){return v})}
function paint(){var c=P.now;px.fillStyle='#000';px.fillRect(0,0,pc.width,pc.height);if(!c)return;var el=c.el,W=pc.width,H=pc.height,w=el.videoWidth||el.naturalWidth,h=el.videoHeight||el.naturalHeight;
  if(w&&h){var a=w/h,A=W/H;if(Math.abs(a-A)>.03){tiny.width=28;tiny.height=Math.round(28/A);var k0=Math.max(tiny.width/w,tiny.height/h);tctx.drawImage(el,(tiny.width-w*k0)/2,(tiny.height-h*k0)/2,w*k0,h*k0);px.imageSmoothingEnabled=true;px.imageSmoothingQuality='high';px.drawImage(tiny,0,0,W,H);px.fillStyle='rgba(0,0,0,.38)';px.fillRect(0,0,W,H)}
    var k=Math.min(W/w,H/h);px.drawImage(el,(W-w*k)/2,(H-h*k)/2,w*k,h*k)}
  var u=W/720*(W>H?.62:1);px.textBaseline='alphabetic';px.shadowColor='rgba(0,0,0,.75)';px.shadowBlur=10*u;px.fillStyle='#fff';
  if(c.r.n){var fs=40*u;px.font='700 '+fs+'px system-ui,"Noto Sans TC",sans-serif';var mw=__mt.call(px,c.r.n).width;if(mw>W-80*u){fs*=(W-80*u)/mw;px.font='700 '+fs+'px system-ui,"Noto Sans TC",sans-serif';mw=W-80*u}px.textAlign='center';__ft.call(px,c.r.n,W/2,H-(S.date?112:64)*u)}
  if(S.date){px.font='700 '+30*u+'px system-ui,"Noto Sans TC",sans-serif';px.textAlign='left';__ft.call(px,c.date,36*u,H-52*u)}
  px.shadowBlur=0}
function hold(ms,id){return new Promise(function(ok){var left=ms,t0=performance.now();(function f(){if(P.id!==id)return ok();var t=performance.now();if(!P.paused)left-=t-t0;t0=t;paint();if(left<=0)return ok();requestAnimationFrame(f)})()})}
function run(exp){var id=++P.id,l=P.list,nx=null;P.paused=false;$('#p-mid').hidden=true;$('#p-end').hidden=true;$('#p-done').hidden=true;$('#p-exp').hidden=!exp;audio();
  var i=0;function step(){if(P.id!==id)return Promise.resolve(false);if(i>=l.length)return Promise.resolve(true);var r=l[i],k=i%2,p=nx&&nx.i===i?nx.p:ready(r,k);
    return p.then(function(el){if(P.id!==id)return false;P.now={el:el,r:r,date:nice(r.d)};if(r.k==='v')el.play().catch(function(){});
      if(i+1<l.length)nx={i:i+1,p:ready(l[i+1],(i+1)%2)};$('#p-bar').style.width=(i+1)/l.length*100+'%';if(exp)$('#p-es').textContent=F('正在存成影片：第 {0} 段，共 {1} 段',i+1,l.length);
      return hold(r.l*1000,id).then(function(){if(r.k==='v')try{el.pause()}catch(e){}i++;return step()})})}
  return step()}
function playOpen(list,name){list=list.slice().sort(function(a,b){return a.d<b.d?-1:1});if(!list.length)return;show('play');freeUrls();P.list=list;P.name=name;P.out=null;pc.width=S.land?1280:720;pc.height=S.land?720:1280;$('#p-x').hidden=false;
  run(false).then(function(end){if(end){$('#p-end').hidden=false}})}
function stopPlay(){P.id++;P.now=null;vs.forEach(function(v){try{v.pause();v.removeAttribute('src');v.load()}catch(e){}});if(P.mr){try{P.mr.stop()}catch(e){}P.mr=null}}
pc.onclick=function(){if(!$('#p-end').hidden||!$('#p-exp').hidden||!$('#p-done').hidden||!P.now)return;P.paused=!P.paused;$('#p-mid').hidden=!P.paused;var el=P.now.el;if(el.play){P.paused?el.pause():el.play().catch(function(){})}};
$('#p-x').onclick=$('#p-close').onclick=$('#p-dc').onclick=function(){show('home')};
$('#p-again').onclick=function(){run(false).then(function(end){if(end)$('#p-end').hidden=false})};
$('#p-save').onclick=function(){if(!pc.captureStream||!window.MediaRecorder){toast('這個瀏覽器不能存成影片，手機版可以');return}audio();var st=pc.captureStream(30),type=mt(OT),stopFn;if(AD)AD.stream.getAudioTracks().forEach(function(t){st.addTrack(t)});
  var pr=record(st,0,type,6e6,function(mr){P.mr=mr;stopFn=function(){try{if(mr.state!=='inactive')mr.stop()}catch(e){}}});$('#p-x').hidden=true;
  run(true).then(function(end){P.mr=null;stopFn&&stopFn();return pr.then(function(b){$('#p-exp').hidden=true;$('#p-x').hidden=false;if(!end){if(view==='play')$('#p-end').hidden=false;return}
    P.out=new File([b],'yimiao_'+(P.name||today())+(/mp4/.test(b.type)?'.mp4':'.webm'),{type:b.type});$('#p-done').hidden=false;$('#p-sh').hidden=!(navigator.canShare&&navigator.canShare({files:[P.out]}))})}).catch(function(){$('#p-exp').hidden=true;$('#p-x').hidden=false;$('#p-end').hidden=false;toast('沒有存成功，再試一次')})};
$('#p-ec').onclick=function(){P.id++;vs.forEach(function(v){try{v.pause()}catch(e){}})};
$('#p-dl').onclick=function(){if(!P.out)return;var a=document.createElement('a');a.href=URL.createObjectURL(P.out);a.download=P.out.name;document.body.appendChild(a);a.click();a.remove();toast('存到手機的「下載」裡了')};
$('#p-sh').onclick=function(){if(P.out)navigator.share({files:[P.out]}).catch(function(){})};

/* ---------- 設定 ---------- */
function chips(box,val,set){[].forEach.call(box.children,function(b){b.setAttribute('aria-pressed',b.dataset.v1===String(val)?'true':'false');b.onclick=function(){set(b.dataset.v1);chips(box,b.dataset.v1,set)}})}
function setOpen(){show('set');var l=$('#s-len');if(!l.firstChild)[1,2,3].forEach(function(n){var b=document.createElement('button');b.dataset.v1=n;b.textContent=F('{0} 秒',n);l.appendChild(b)});
  chips(l,S.len,function(v){S.len=+v;saveS()});chips($('#s-date'),S.date?1:0,function(v){S.date=v==='1';saveS()});chips($('#s-land'),S.land?1:0,function(v){S.land=v==='1';saveS()});
  $('#s-sure').hidden=true;$('#s-del').hidden=false;DB.all().then(function(a){var n=0;a.forEach(function(r){n+=r.b.size});$('#s-use').textContent=F('一共 {0} 段，用了 {1} MB',a.length,(n/1048576).toFixed(n<10485760?1:0));$('#s-del').hidden=!a.length})}
$('#s-ok').onclick=function(){show('home')};$('#s-del').onclick=function(){$('#s-sure').hidden=false;$('#s-del').hidden=true};$('#s-no').onclick=function(){$('#s-sure').hidden=true;$('#s-del').hidden=false};
$('#s-yes').onclick=function(){DB.clear().then(function(){show('home');toast('全部刪掉了')})};

$('#ver').textContent=VER;if(L)L.picker($('#lgs'));
window.__ym={DB:DB,S:S,P:P,show:show,day:day,playOpen:playOpen,one:one,many:many,view:function(){return view},home:home};
home();
})();
