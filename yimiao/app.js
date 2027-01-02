/* 每天一秒。一天一段 {d:'2026-12-31',k:'v'影片|'p'照片|'t'片頭,b:Blob,s:從第幾秒開始,l:秒數,th:縮圖,n:一行字,t}。
   網頁版：資料在 IndexedDB，鏡頭用瀏覽器的，存成影片用 canvas 錄。
   手機版（NAT）：檔案和清單在原生那邊（Store.java），鏡頭 Cam.java、剪片和接片 Film.java；這裡只放畫面，要播才去拿檔案。
   畫面只由 show() 決定；播放用一張 canvas，字的位置要和 Film.java 的 words()、titleCard() 一樣。 */
(function(){
'use strict';
var VER='0.2.0',AB=window.AndroidBridge,NAT=!!(AB&&AB.range),M=window.Money,$=function(s){return document.querySelector(s)},L=window.L10;
var F=function(s){var a=arguments;return L?L.f.apply(L,a):s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};
var LOC=(L&&L.locale)||'zh-TW',S={len:2,date:true,land:false,title:false,tt:''};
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
if(NAT)DB={put:function(r){return ask(function(){AB.note(r.d,r.n||'')})},del:function(d){return ask(function(){AB.del(d)})},get:function(d){return DB.range(d,d).then(function(l){return l[0]})},
  range:function(a,b){return ask(function(){return JSON.parse(AB.range(a,b))})},all:function(){return DB.range('0','9')},clear:function(){return ask(function(){AB.clearAll()})},count:function(){return ask(function(){return JSON.parse(AB.sum()).n})}};
function ask(f){return new Promise(function(ok){ok(f())})}
/* 拿到這一段的檔案；手機版要播才讀 */
function bl(r){return r.b?Promise.resolve(r.b):fetch((r.take?'/take?k='+r.k+'&':'/clip/'+r.d+'?')+(r.t||Date.now())).then(function(x){if(!x.ok)throw new Error('gone');return x.blob()})}

/* ---------- 畫面切換 ---------- */
var view='home',cur=new Date(),toastT;cur.setDate(1);
function show(v){if(view==='cam'&&v!=='cam')camStop();if(NAT)AB.dark(/cam|rev|trim|play/.test(v));if(view==='play'&&v!=='play')stopPlay();
  [['#d-v','day'],['#r-v','rev'],['#t-v','trim']].forEach(function(x){var e=$(x[0]);try{e.pause();if(x[1]!==v&&e.getAttribute('src')){e.ontimeupdate=null;e.removeAttribute('src');e.load()}}catch(_){}});
  document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});$('#toast').hidden=true;
  if(!NAT&&v!=='home'&&view==='home'){try{history.pushState({v:1},'')}catch(e){}}view=v;if(v==='home')home();window.scrollTo(0,0)}
window.addEventListener('popstate',function(){if(view!=='home')show('home')});
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},2600)}
function busy(m,vid,stop){$('#busy').hidden=!m;$('#busy-t').textContent=m||'';$('#w-v').hidden=!vid;$('#busy-x').hidden=!stop}
$('#busy-x').onclick=function(){AB.stop();$('#busy-x').hidden=true};
/* 手機的返回鍵：true＝這裡處理掉了 */
window.onBack=function(){if(!$('#busy').hidden){if(!$('#busy-x').hidden)$('#busy-x').onclick();return true}if(view==='play'&&!$('#p-exp').hidden){$('#p-ec').onclick();return true}if(view!=='home'){if(view==='day')$('#d-ok').onclick();else show('home');return true}return false};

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
function day(d){return DB.get(d).then(function(r){D={d:d,r:r};show('day');freeUrls();$('#d-t').textContent=nice(d,{month:'long',day:'numeric',weekday:'short'});
  var v=$('#d-v'),im=$('#d-i');v.hidden=!(r&&r.k==='v');im.hidden=!(r&&r.k==='p');$('#d-has').hidden=!r;$('#d-non').hidden=!!r;$('#d-sure').hidden=true;$('#d-del').hidden=false;
  $('#d-re').hidden=d!==today();$('#d-go').hidden=d!==today();
  if(r){$('#d-n').value=r.n||'';v.removeAttribute('src');im.removeAttribute('src');bl(r).then(function(b){if(view!=='day'||D.r!==r)return;if(r.k==='v'){v.src=url(b);v.currentTime=r.s||0;v.play().catch(function(){});v.ontimeupdate=function(){if(v.currentTime>(r.s||0)+r.l)v.currentTime=r.s||0}}else im.src=url(b)}).catch(function(){toast('這一天的影片打不開')})}})}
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
function camUi(err,never){$('#c-set').hidden=!never;$('#c-try').hidden=!!never;$('#c-err').hidden=!err;$('#c-go').hidden=!!err;$('#c-flip').hidden=!!err;$('#c-bar').style.width='0';$('#c-go').disabled=false;
  $('#c-say').innerHTML='';var s=$('#c-say');if(err){s.textContent='沒辦法開鏡頭';var sm=document.createElement('small');sm.textContent=never?'要先在手機設定裡允許相機，或改從相簿選一段':'可以改從相簿選一段';s.appendChild(sm)}else s.textContent=F('按紅色按鈕開始拍，{0} 秒後自己停',S.len)}
function camOpen(d){cam.d=d;show('cam');camUi(false);if(NAT){cam.busy=false;cam.on=true;$('#c-go').disabled=true;$('#cv').hidden=true;document.documentElement.classList.add('see');AB.camOpen(cam.face==='user');return}camStop();return gum().then(function(st){if(view!=='cam'){st.getTracks().forEach(function(t){t.stop()});return}cam.st=st;var v=$('#cv');v.srcObject=st;return v.play().catch(function(){})},function(){camUi(true)})}
function camStop(){if(NAT){if(cam.on)AB.camClose();cam.on=cam.busy=false;document.documentElement.classList.remove('see');return}if(cam.st){cam.st.getTracks().forEach(function(t){t.stop()});cam.st=null}try{$('#cv').srcObject=null}catch(e){}}
$('#c-x').onclick=function(){show('home')};$('#c-try').onclick=function(){camOpen(cam.d)};$('#c-pk').onclick=function(){pick(cam.d)};
$('#c-flip').onclick=function(){if(cam.busy)return;cam.face=cam.face==='user'?'environment':'user';camOpen(cam.d)};
function bar(){var t0=performance.now(),ms=S.len*1000,b=$('#c-bar');(function f(){var p=Math.min(1,(performance.now()-t0)/ms);b.style.width=p*100+'%';if(p<1&&cam.busy)requestAnimationFrame(f)})()}
$('#c-set').onclick=function(){AB.appSettings()};
$('#c-go').onclick=function(){if(!(NAT?cam.on:cam.st)||cam.busy)return;cam.busy=true;$('#c-go').disabled=true;$('#c-say').textContent='正在拍…';if(NAT){AB.camRec(S.len*1000);return}var th=thumb($('#cv')),ms=S.len*1000;bar();
  record(cam.st,ms,mt(CT)).then(function(b){cam.busy=false;review({d:cam.d,k:'v',b:b,l:S.len,th:th},'重拍',function(){camOpen(cam.d)})},function(){cam.busy=false;camUi(true)})};

/* ---------- 看一次再決定 ---------- */
var R=null;
function review(rec,again,fn){R={rec:rec,fn:fn};show('rev');freeUrls();var v=$('#r-v'),im=$('#r-i');v.hidden=rec.k!=='v';im.hidden=rec.k!=='p';$('#r-no').textContent=again;$('#r-ok').disabled=false;v.removeAttribute('src');im.removeAttribute('src');
  bl(rec).then(function(b){if(!R||R.rec!==rec||view!=='rev')return;if(rec.k==='v'){v.src=url(b);v.currentTime=rec.s||0;v.muted=false;v.play().catch(function(){v.muted=true;v.play().catch(function(){})});v.ontimeupdate=function(){if(rec.s&&v.currentTime>rec.s+rec.l)v.currentTime=rec.s}}else im.src=url(b)}).catch(function(){toast('這一段放不出來，重拍一次試試')});
  DB.get(rec.d).then(function(o){R.old=o;var s=$('#r-say'),a=document.createElement('span');s.textContent='';a.setAttribute('data-raw','');a.textContent=nice(rec.d);s.appendChild(a);if(o){var m=document.createElement('small');m.textContent='會換掉原本那一段';s.appendChild(m)}})}
function L1(s){return L?L.t(s):s}
$('#r-no').onclick=function(){R.fn()};
$('#r-ok').onclick=function(){if(!R||view!=='rev')return;var r=R.rec;if(NAT){$('#r-ok').disabled=true;AB.keep(r.d,Math.round(r.l*1000),r.k==='p');return}r.n=(R.old&&R.old.n)||'';r.t=Date.now();DB.put(r).then(function(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}cur=pd(r.d);cur.setDate(1);show('home');toast('留下來了')},function(){toast('存不進去，手機空間可能滿了')})};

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
function one(file,d){if(NAT)return nOne(file,d);var again=function(){pick(d)};if(/^image\//.test(file.type))return photo(file,d).then(function(r){review(r,'換一張',again)},function(){toast('這張打不開，換一張試試')});
  var v=$('#t-v');busy(L1('正在打開…'));return loadV(v,file).then(function(){return realDur(v)}).then(function(dur){busy('');
    if(dur<=S.len+.3)return seek(v,0).then(function(){review({d:d,k:'v',b:file,l:Math.max(.5,Math.min(S.len,dur)),th:thumb(v)},'換一段',again)});
    T={file:file,d:d,dur:dur,again:again};show('trim');var r=$('#t-r');r.max=(dur-S.len).toFixed(1);r.value=Math.min(1,(dur-S.len)/2).toFixed(1);v.muted=true;trimGo()},function(){busy('');toast('這個檔案打不開，換一個試試')})}
function trimGo(){var v=$('#t-v'),s=+$('#t-r').value;$('#t-s').textContent=F('從第 {0} 秒開始，拍 {1} 秒',s.toFixed(1),S.len);if(T&&T.still){clearTimeout(T.tm);T.tm=setTimeout(function(){$('#t-i').src='/frame?i=0&t='+Math.round(s*1000)},120);return}v.currentTime=s;v.play().catch(function(){});v.ontimeupdate=function(){if(T&&!T.cut&&v.currentTime>s+S.len)v.currentTime=s}}
$('#t-r').oninput=trimGo;$('#t-x').onclick=function(){T=null;show('home')};
$('#t-ok').onclick=function(){if(!T||T.cut)return;T.cut=true;var t=T,v=$('#t-v');v.pause();v.ontimeupdate=null;busy(L1('正在存這一段…'));if(NAT){nCut(t.d,Math.round(+$('#t-r').value*1000),S.len*1000,'換一段');return}cut(v,t.file,+$('#t-r').value,S.len,t.d).then(function(r){busy('');T=null;review(r,'換一段',t.again)})};
/* 手機版：選好的檔案原生那邊也記著（同樣的順序），這裡只管預覽，剪的事交給原生 */
var CUT=null;
function nCut(d,from,ms,again){CUT={d:d,ms:ms,again:again};busy(L1('正在存這一段…'));AB.cut(0,from,ms)}
function nOne(file,d){var i=null,again=function(){pick(d)},bad=function(){busy('');toast('這個檔案打不開，換一個試試')};try{i=JSON.parse(AB.info(0))}catch(e){}if(!i)return bad();
  if(i.k==='p')return nCut(d,0,S.len*1000,'換一張');var dur=i.dur/1000;if(!(dur>0))return bad();if(dur<=S.len+.3)return nCut(d,0,Math.min(S.len*1000,i.dur),'換一段');
  var v=$('#t-v'),go=function(still){busy('');T={d:d,dur:dur,again:again,still:still};show('trim');v.hidden=still;$('#t-i').hidden=!still;$('#t-i').removeAttribute('src');var r=$('#t-r');r.max=(dur-S.len).toFixed(1);r.value=Math.min(1,(dur-S.len)/2).toFixed(1);v.muted=true;trimGo()};
  busy(L1('正在打開…'));return Promise.race([loadV(v,file),new Promise(function(_,no){setTimeout(no,6000)})]).then(function(){go(!v.videoWidth)},function(){go(true)})}
function many(fs){if(NAT){busy(L1('正在打開…'),false,true);AB.importMany(S.len*1000);return}fs.sort(function(a,b){return a.lastModified-b.lastModified});var v=$('#w-v'),got=[],seen={},skip=0,i=0,td=today();
  function next(){if(i>=fs.length){busy('');if(!got.length){toast('這些檔案都打不開');return}cur=pd(got[got.length-1].d);cur.setDate(1);playOpen(got,'');toast(skip?F('放好了 {0} 段。同一天的只留一段',got.length):F('放好了 {0} 段',got.length));return}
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
/* 片頭：和 Film.java 的 titleCard() 一樣 */
function card(t){var c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=pc.width,H=c.height=pc.height,u=W/720*(W>H?.62:1),g=x.createLinearGradient(0,0,0,H),ft=function(s){x.font='700 '+s+'px system-ui,"Noto Sans TC",sans-serif'};g.addColorStop(0,'#16307A');g.addColorStop(1,'#0A1230');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign='center';x.fillStyle='#fff';ft(76*u);var w=__mt.call(x,t).width;if(w>W-96*u)ft(76*u*(W-96*u)/w);__ft.call(x,t,W/2,H/2+24*u);x.fillStyle='#FFD54A';x.fillRect(W/2-44*u,H/2+70*u,88*u,8*u);return c}
function titleOf(name){if(!S.title||!name||M&&!M.can())return'';return S.tt||(/^\d{4}-\d\d$/.test(name)?new Intl.DateTimeFormat(LOC,{year:'numeric',month:'long'}).format(pd(name+'-01')):name)}
function ready(r,k){return r.k==='t'?Promise.resolve(card(r.n)):bl(r).then(function(b){return load(r,k,b)},function(){return document.createElement('canvas')})}
function load(r,k,b){if(r.k==='p')return new Promise(function(ok){var im=new Image();im.onload=im.onerror=function(){ok(im)};im.src=url(b)});
  var v=vs[k];return new Promise(function(ok){var done=function(){v.removeEventListener('loadeddata',done);v.removeEventListener('error',done);ok()};v.addEventListener('loadeddata',done);v.addEventListener('error',done);v.src=url(b);v.load();setTimeout(done,4000)}).then(function(){return r.s?seek(v,r.s):0}).then(function(){return v})}
function paint(){var c=P.now;px.fillStyle='#000';px.fillRect(0,0,pc.width,pc.height);if(!c)return;var el=c.el,W=pc.width,H=pc.height,w=el.videoWidth||el.naturalWidth||el.width,h=el.videoHeight||el.naturalHeight||el.height;if(c.r.k==='t'){px.drawImage(el,0,0,W,H);return}
  if(w&&h){var a=w/h,A=W/H;if(Math.abs(a-A)>.03){tiny.width=28;tiny.height=Math.round(28/A);var k0=Math.max(tiny.width/w,tiny.height/h);tctx.drawImage(el,(tiny.width-w*k0)/2,(tiny.height-h*k0)/2,w*k0,h*k0);px.imageSmoothingEnabled=true;px.imageSmoothingQuality='high';px.drawImage(tiny,0,0,W,H);px.fillStyle='rgba(0,0,0,.38)';px.fillRect(0,0,W,H)}
    var k=Math.min(W/w,H/h);px.drawImage(el,(W-w*k)/2,(H-h*k)/2,w*k,h*k)}
  var u=W/720*(W>H?.62:1);px.textBaseline='alphabetic';px.shadowColor='rgba(0,0,0,.75)';px.shadowBlur=10*u;px.fillStyle='#fff';
  if(c.r.n){var fs=40*u;px.font='700 '+fs+'px system-ui,"Noto Sans TC",sans-serif';var mw=__mt.call(px,c.r.n).width;if(mw>W-80*u){fs*=(W-80*u)/mw;px.font='700 '+fs+'px system-ui,"Noto Sans TC",sans-serif';mw=W-80*u}px.textAlign='center';__ft.call(px,c.r.n,W/2,H-(S.date?112:64)*u)}
  if(S.date){px.font='700 '+30*u+'px system-ui,"Noto Sans TC",sans-serif';px.textAlign='left';__ft.call(px,c.date,36*u,H-52*u)}
  px.shadowBlur=0}
function hold(ms,id){return new Promise(function(ok){var left=ms,t0=performance.now();(function f(){if(P.id!==id)return ok();var t=performance.now();if(!P.paused)left-=t-t0;t0=t;paint();if(left<=0)return ok();requestAnimationFrame(f)})()})}
function run(exp){var id=++P.id,l=P.list,nx=null;P.paused=false;$('#p-mid').hidden=true;$('#p-end').hidden=true;$('#p-done').hidden=true;$('#p-exp').hidden=!exp;audio();
  var i=0;function step(){if(P.id!==id)return Promise.resolve(false);if(i>=l.length)return Promise.resolve(true);var r=l[i],k=i%2,p=nx&&nx.i===i?nx.p:ready(r,k);
    return p.then(function(el){if(P.id!==id)return false;P.now={el:el,r:r,date:r.k==='t'?'':nice(r.d)};if(r.k==='v')el.play().catch(function(){});
      if(i+1<l.length)nx={i:i+1,p:ready(l[i+1],(i+1)%2)};$('#p-bar').style.width=(i+1)/l.length*100+'%';if(exp)$('#p-es').textContent=F('正在存成影片：第 {0} 段，共 {1} 段',i+1,l.length);
      return hold(r.l*1000,id).then(function(){if(r.k==='v')try{el.pause()}catch(e){}i++;return step()})})}
  return step()}
function playOpen(list,name){list=list.slice().sort(function(a,b){return a.d<b.d?-1:1});if(!list.length)return;show('play');freeUrls();P.name=name;P.title=titleOf(name);if(P.title)list.unshift({d:'',k:'t',l:2,n:P.title});P.list=list;P.out=null;pc.width=S.land?1280:720;pc.height=S.land?720:1280;$('#p-x').hidden=false;
  run(false).then(function(end){if(end){$('#p-end').hidden=false}})}
function stopPlay(){P.id++;P.now=null;vs.forEach(function(v){try{v.pause();v.removeAttribute('src');v.load()}catch(e){}});if(P.mr){try{P.mr.stop()}catch(e){}P.mr=null}}
pc.onclick=function(){if(!$('#p-end').hidden||!$('#p-exp').hidden||!$('#p-done').hidden||!P.now)return;P.paused=!P.paused;$('#p-mid').hidden=!P.paused;var el=P.now.el;if(el.play){P.paused?el.pause():el.play().catch(function(){})}};
$('#p-x').onclick=$('#p-close').onclick=function(){show('home')};$('#p-dc').onclick=function(){show('home');if(M)M.roundEnd()};
$('#p-again').onclick=function(){run(false).then(function(end){if(end)$('#p-end').hidden=false})};
function nExp(){P.id++;$('#p-end').hidden=true;$('#p-exp').hidden=false;$('#p-x').hidden=true;$('#p-ec').disabled=false;$('#p-bar').style.width='0';$('#p-es').textContent='正在準備…';
  AB.export(JSON.stringify({name:P.name||today(),title:P.title,land:S.land,list:P.list.filter(function(r){return r.k!=='t'}).map(function(r){return{d:r.d,date:S.date?nice(r.d):''}})}))}
$('#p-save').onclick=function(){if(NAT)return nExp();if(!pc.captureStream||!window.MediaRecorder){toast('這個瀏覽器不能存成影片，手機版可以');return}audio();var st=pc.captureStream(30),type=mt(OT),stopFn;if(AD)AD.stream.getAudioTracks().forEach(function(t){st.addTrack(t)});
  var pr=record(st,0,type,6e6,function(mr){P.mr=mr;stopFn=function(){try{if(mr.state!=='inactive')mr.stop()}catch(e){}}});$('#p-x').hidden=true;
  run(true).then(function(end){P.mr=null;stopFn&&stopFn();return pr.then(function(b){$('#p-exp').hidden=true;$('#p-x').hidden=false;if(!end){if(view==='play')$('#p-end').hidden=false;return}
    P.out=new File([b],'yimiao_'+(P.name||today())+(/mp4/.test(b.type)?'.mp4':'.webm'),{type:b.type});$('#p-done').hidden=false;$('#p-sh').hidden=!(navigator.canShare&&navigator.canShare({files:[P.out]}))})}).catch(function(){$('#p-exp').hidden=true;$('#p-x').hidden=false;$('#p-end').hidden=false;toast('沒有存成功，再試一次')})};
$('#p-ec').onclick=function(){if(NAT){$('#p-ec').disabled=true;AB.stop();return}P.id++;vs.forEach(function(v){try{v.pause()}catch(e){}})};
$('#p-dl').onclick=function(){if(NAT)return AB.play();if(!P.out)return;var a=document.createElement('a');a.href=URL.createObjectURL(P.out);a.download=P.out.name;document.body.appendChild(a);a.click();a.remove();toast('存到手機的「下載」裡了')};
$('#p-sh').onclick=function(){if(NAT)return AB.share();if(P.out)navigator.share({files:[P.out]}).catch(function(){})};

/* ---------- 設定 ---------- */
function chips(box,val,set){[].forEach.call(box.children,function(b){b.setAttribute('aria-pressed',b.dataset.v1===String(val)?'true':'false');b.onclick=function(){set(b.dataset.v1);chips(box,b.dataset.v1,set)}})}
function lens(){[['#s-len',[1,2,3]],['#s-len2',[5,10]]].forEach(function(x,k){var l=$(x[0]);if(!l.firstChild)x[1].forEach(function(n){var b=document.createElement('button');b.dataset.v1=n;b.textContent=F('{0} 秒',n);l.appendChild(b)});
  [].forEach.call(l.children,function(b){b.setAttribute('aria-pressed',+b.dataset.v1===S.len?'true':'false');b.onclick=function(){var go=function(){S.len=+b.dataset.v1;saveS();lens()};k&&M?M.gate(go):go()}})})}
function rem(){var m=AB.remind(),on=m>=0;[].forEach.call($('#s-rem').children,function(b){b.setAttribute('aria-pressed',(b.dataset.v1==='1')===on?'true':'false')});$('#s-time').hidden=!on;if(on)$('#s-time').value=pad(m/60|0)+':'+pad(m%60);$('#s-nno').hidden=!on||AB.canNotify()}
function setOpen(){show('set');lens();chips($('#s-date'),S.date?1:0,function(v){S.date=v==='1';saveS()});chips($('#s-land'),S.land?1:0,function(v){S.land=v==='1';saveS()});
  var tt=function(){chips($('#s-title'),S.title?1:0,function(v){var go=function(){S.title=v==='1';saveS();$('#s-tt').hidden=!S.title};if(v==='1'&&M&&!M.can()){M.page();setTimeout(tt);return}go()});$('#s-tt').hidden=!S.title;$('#s-tt').value=S.tt};tt();
  if(NAT){rem();chips($('#s-alb'),AB.album()?1:0,function(v){AB.setAlbum(v==='1')})}more();
  $('#s-sure').hidden=true;$('#s-del').hidden=false;(NAT?ask(function(){return JSON.parse(AB.sum())}):DB.all().then(function(a){var n=0;a.forEach(function(r){n+=r.b.size});return{n:a.length,z:n}})).then(function(o){$('#s-use').textContent=F('一共 {0} 段，用了 {1} MB',o.n,(o.z/1048576).toFixed(o.z<10485760?1:0));$('#s-del').hidden=!o.n})}
$('#s-tt').oninput=function(){S.tt=this.value.trim();saveS()};
[].forEach.call($('#s-rem').children,function(b){b.onclick=function(){if(b.dataset.v1==='0'){AB.setRemind(-1);return rem()}if(AB.remind()<0)AB.setRemind(21*60);rem();if(!AB.canNotify())AB.askNotify()}});
$('#s-time').onchange=function(){var a=this.value.split(':');if(a.length>1)AB.setRemind(+a[0]*60+ +a[1]);rem()};$('#s-nset').onclick=function(){AB.notifySettings()};
$('#s-back').onclick=$('#h-back').onclick=function(){AB.restorePick()};
/* 我們的其他 App：只放已經正式上架、這個語言用得到的 */
var MORE=[{p:'com.pinganqifu.app',n:'平安祈福',t:'每天一張祝福圖，傳給家人報平安',l:['zh']}];
function more(){var l=MORE.filter(function(m){return m.l.indexOf(L?L.lang:'zh')>=0}),g=$('#more-l');$('#more').hidden=!l.length;g.textContent='';l.forEach(function(m){var a=document.createElement('a');a.className='mo2';a.href='https://play.google.com/store/apps/details?id='+m.p+'&referrer=utm_source%3Dyimiao%26utm_medium%3Dapp';if(!NAT){a.target='_blank';a.rel='noopener'}var x=document.createElement('b'),t=document.createElement('span');x.textContent=m.n;t.textContent=m.t;a.appendChild(x);a.appendChild(t);g.appendChild(a)})}
$('#s-ok').onclick=function(){show('home')};$('#s-del').onclick=function(){$('#s-sure').hidden=false;$('#s-del').hidden=true};$('#s-no').onclick=function(){$('#s-sure').hidden=true;$('#s-del').hidden=false};
$('#s-yes').onclick=function(){DB.clear().then(function(){show('home');toast('全部刪掉了')})};

/* ---------- 手機版：原生那邊的回報 ---------- */
window.__n=function(w,o){
  if(w==='cam'){if(view!=='cam'||!cam.on)return;
    if(o.what==='ready'){cam.face=o.arg;camUi(false);if(!o.mic){var sm=document.createElement('small');sm.textContent='麥克風沒有開，這一段不會有聲音';$('#c-say').appendChild(sm)}}
    else if(o.what==='rec')bar();
    else if(o.what==='done'){cam.busy=false;var d=cam.d;review({d:d,k:'v',take:1,l:S.len},'重拍',function(){camOpen(d)})}
    else{cam.busy=false;cam.on=false;AB.camClose();document.documentElement.classList.remove('see');camUi(true,o.what==='never')}}
  else if(w==='resume'){if(view==='cam')camOpen(cam.d)}
  else if(w==='film'){if($('#busy').hidden&&$('#p-exp').hidden)DB.get(today()).then(function(r){if(!r)camOpen(today())})}
  else if(w==='kept'){if(!o.ok){$('#r-ok').disabled=false;return toast('存不進去，手機空間可能滿了')}cur=pd(o.d);cur.setDate(1);show('home');toast('留下來了')}
  else if(w==='cut'){busy('');T=null;var c=CUT;CUT=null;if(!c)return;if(!o.ok){if(view==='trim')show('home');return toast('這個檔案打不開，換一個試試')}review({d:c.d,k:o.k,take:1,l:c.ms/1000},c.again,function(){pick(c.d)})}
  else if(w==='imp')busy(F('正在整理第 {0} 段，共 {1} 段',o.i,o.n),false,true);
  else if(w==='impdone'){busy('');var l=(o.days||[]).sort();if(!l.length){home();return toast(o.stop?'先不放了':o.skip&&!o.bad?'這些日子都已經有影片了':'這些檔案都打不開')}cur=pd(l[l.length-1]);cur.setDate(1);DB.range(l[0],l[l.length-1]).then(function(a){playOpen(a.filter(function(r){return l.indexOf(r.d)>=0}),'');toast(o.skip?F('放好了 {0} 段。同一天的只留一段',l.length):F('放好了 {0} 段',l.length))})}
  else if(w==='exp'){if(view!=='play')return;$('#p-bar').style.width=o.i/o.n*100+'%';$('#p-es').textContent=F('正在存成影片：第 {0} 段，共 {1} 段',Math.min(o.i+1,o.n),o.n)}
  else if(w==='expdone'){P.last=o;if(view!=='play')return;$('#p-exp').hidden=true;$('#p-x').hidden=false;if(!o.ok){$('#p-end').hidden=false;if(o.why!=='cancel')toast(o.why==='space'?'手機空間不夠，先清出一些再試':'沒有存成功，再試一次');return}
    $('#p-done').hidden=false;$('#p-bad').hidden=!o.bad.length;$('#p-bad').textContent=F('有 {0} 天的影片打不開，先跳過了',o.bad.length)}
  else if(w==='notify')rem();
  else if(w==='restoring')busy(F('找回來 {0} 段了',o.n));
  else if(w==='restored'){busy('');if(!o.ok)return o.why==='cancel'?0:toast('打不開資料夾，再試一次');if(view==='set')setOpen();else home();toast(o.n?F('找回來 {0} 段了',o.n):'這個資料夾裡沒有要找的影片')}
  else if(w==='noapp')toast('手機裡沒有可以打開的 App')};
document.querySelectorAll('[data-nat]').forEach(function(e){if(e.dataset.nat===(NAT?'0':'1'))e.remove()});
if(NAT){$('#p-dl').textContent='播放';$('#p-dt').textContent='影片做好了，已經放進相簿'}
if(M)M.init({name:'完整版',price:'NT$990',bk:'onBack',ads:null,card:'s-lgt',lite:{name:'移除廣告',title:'只要沒有廣告',note:'拍、補、存成影片本來就免費。',price:'NT$90'},feats:['一段可以拍 5 秒、10 秒','影片最前面加標題']});
document.querySelectorAll('.ver').forEach(function(e){e.textContent=VER});if(L)L.picker($('#lgs'));
window.__ym={DB:DB,S:S,P:P,show:show,day:day,playOpen:playOpen,one:one,many:many,view:function(){return view},home:home};
home().then(function(){document.body.classList.remove('boot')},function(){document.body.classList.remove('boot')});if(NAT&&AB.wantFilm())window.__n('film');
})();
