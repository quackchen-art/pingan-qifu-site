/* 滑一滑清照片（網頁試玩版）。
   瀏覽器讀不到整個相簿、也不能刪檔案，所以請使用者選一批（B），照真的流程滑；按「丟掉」只改記號，不刪任何東西。
   每個檔案一個記號 st：'' 還沒看｜'k' 留｜'t' 要丟（還沒按丟掉）｜'d' 丟了。
   用「檔名|大小|修改時間」當鑰匙記在 localStorage（DEC），下次選到同一個檔案就接著來。
   畫面只由 show() 決定。大圖只開「現在這張＋後面兩張」，其他的網址馬上還回去。 */
(function(){
'use strict';
var VER='0.2.0',$=function(s){return document.querySelector(s)},L=window.L10,DAY=86400000,KEY='qz.dec';
var F=function(s){var a=arguments;return L?L.f.apply(L,a):s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};
var LOC=(L&&L.locale)||'zh-TW';
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function raw(e){e.setAttribute('data-raw','');return e}
function fmt(o){try{return new Intl.DateTimeFormat(LOC,o)}catch(e){return{format:function(d){return d.toLocaleDateString()}}}}
var fDay=fmt({year:'numeric',month:'short',day:'numeric'}),fMon=fmt({year:'numeric',month:'long'});
function size(n){if(n>=1073741824)return(n/1073741824).toFixed(n<10737418240?2:1)+' GB';if(n>=1048576)return(n/1048576).toFixed(n<104857600?1:0)+' MB';return Math.max(1,Math.round(n/1024))+' KB'}
function sum(l){var z=0;l.forEach(function(x){z+=x.z});return z}

/* ---------- 記住的決定（存不進去也照常用，只是重開就忘了） ---------- */
var DEC={},dirty=false,saveT=0;
try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');if(o&&typeof o==='object'&&!Array.isArray(o))DEC=o}catch(e){}
function flush(){clearTimeout(saveT);saveT=0;if(!dirty)return;dirty=false;try{localStorage.setItem(KEY,JSON.stringify(DEC))}catch(e){}}
function save(){dirty=true;if(!saveT)saveT=setTimeout(flush,300)}
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});
function setSt(it,st){it.st=st;if(st)DEC[it.key]=st;else delete DEC[it.key];save()}
function memN(){return Object.keys(DEC).length}

/* ---------- 這一批 ---------- */
var B=[];
var IMG=/\.(jpe?g|png|gif|webp|heic|heif|avif|bmp|dng|tiff?)$/i,VID=/\.(mp4|mov|m4v|webm|mkv|3gp|avi)$/i,
    SHOT=/screen[ _-]?shot|screen[ _-]?capture|截圖|截图|螢幕擷取|スクリーンショット|스크린샷|download|下載|下载|ダウンロード|다운로드/i;
function kindOf(f){var t=f.type||'',n=f.name||'';return /^image\//.test(t)?'p':/^video\//.test(t)?'v':IMG.test(n)?'p':VID.test(n)?'v':''}
function todo(l){return l.filter(function(x){return !x.st})}
function pend(){return B.filter(function(x){return x.st==='t'})}
function recent(){var c=Date.now()-7*DAY;return B.filter(function(x){return x.t>=c})}
function shots(){return B.filter(function(x){return x.shot})}
function months(){var m={},o=[];B.forEach(function(x){var d=new Date(x.t),k=d.getFullYear()*100+d.getMonth()+1;if(!m[k]){m[k]={ym:k,l:[]};o.push(m[k])}m[k].l.push(x)});
  o.sort(function(a,b){return b.ym-a.ym});o.forEach(function(g){g.l.sort(function(a,b){return a.t-b.t})});return o}
/* 回傳 {n:放進來幾個, skip:跳過幾個} */
function load(files){var seen={},skip=0,list=[],i,f,k,key;
  for(i=0;i<files.length;i++){f=files[i];k=kindOf(f);if(!k||!f.size){skip++;continue}key=f.name+'|'+f.size+'|'+f.lastModified;if(seen[key])continue;seen[key]=1;
    list.push({f:f,key:key,k:k,t:f.lastModified||Date.now(),z:f.size,shot:SHOT.test(f.name),st:DEC[key]||''})}
  if(!list.length){say(files.length?'這些檔案都不是照片或影片，請再選一次。':'沒有選到照片。');if(view!=='home')show('home');return{n:0,skip:skip}}
  freeBatch();B=list.sort(function(a,b){return b.t-a.t});
  say(skip?F('有 {0} 個檔案打不開，跳過了。',skip):'');show('home');
  if(B.length>=500)toast(F('一次選了 {0} 張，慢慢清，隨時可以停。',B.length));
  return{n:B.length,skip:skip}}
function freeBatch(){clearCards();THS.splice(0).forEach(function(u){URL.revokeObjectURL(u)});TQ.length=0;SW.q=[];SW.i=0;REV=[]}
var fi=$('#fi');
function pick(){MODE='pick';try{fi.value=''}catch(e){}fi.click()}
/* 一次讀整個資料夾（Android 的 Chrome 有）。檔名裡有日期，先用檔名排出最新的 CAP 個再打開，資料夾再大也不會卡住。 */
var MODE='pick',DIR=typeof window.showDirectoryPicker==='function',CAP=600,busy=false;
function when(n){var m=/(20\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?:[-_. ]*(\d{6}))?/.exec(n);return m?m[1]+m[2]+m[3]+(m[4]||'000000'):''}
async function walk(d,o,deep){var it=d.values(),r;while(!(r=await it.next()).done&&o.length<30000){var h=r.value;if(h.name[0]==='.')continue;
    if(h.kind==='directory'){if(deep<3)await walk(h,o,deep+1)}else if(IMG.test(h.name)||VID.test(h.name)){o.push(h);if(o.length%200===0)say(F('正在找照片…已經找到 {0} 張',o.length))}}}
async function pickDir(){if(busy)return;var d;MODE='dir';
  try{d=await window.showDirectoryPicker({id:'qz',mode:'read'})}catch(e){if(e&&e.name==='AbortError'){if(!B.length)say('沒有選到資料夾。')}else say('這個資料夾打不開，請選別的資料夾，或用下面的按鈕選照片。');return}
  busy=true;dirBtn();var hs=[],fs=[],bad=0;say('正在讀資料夾…');
  try{await walk(d,hs,0);
    hs.sort(function(a,b){var x=when(a.name),y=when(b.name);return x===y?(a.name<b.name?1:-1):x<y?1:-1});var all=hs.length;hs=hs.slice(0,CAP);
    for(var i=0;i<hs.length;i+=20){say(F('正在讀照片…{0}／{1}',i,hs.length));(await Promise.all(hs.slice(i,i+20).map(function(h){return h.getFile().catch(function(){return null})}))).forEach(function(f){f?fs.push(f):bad++})}
    if(!all)say('這個資料夾裡沒有照片，請再選一次。');
    else{var r=load(fs);if(r.n&&all>CAP)say(F('資料夾裡有 {0} 張，先讀最新的 {1} 張。',all,CAP));else if(r.n&&bad)say(F('有 {0} 個檔案打不開，跳過了。',bad+r.skip))}
  }catch(e){say('這個資料夾打不開，請選別的資料夾，或用下面的按鈕選照片。')}
  busy=false;dirBtn()}
function dirBtn(){$('#h-dir').disabled=$('#h-dir2').disabled=$('#h-pick').disabled=$('#h-re').disabled=busy}
function again(){MODE==='dir'?pickDir():pick()}
fi.addEventListener('change',function(){load([].slice.call(fi.files||[]))});
fi.addEventListener('cancel',function(){if(!B.length)say('沒有選到照片。')});

/* ---------- 畫面切換 ---------- */
var view='home',toastT;
function show(v){if(view==='sw'&&v!=='sw')quiet();if(v!=='sw'&&v!=='rev'){clearCards();SW.q=[];SW.i=0} /* 滑到一半只在「滑」和「看一遍」之間留著，離開就把大圖還回去 */
  document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});
  if(v!=='home'){say('');if(view==='home'){try{history.pushState({v:1},'')}catch(e){}}}
  view=v;if(v==='home')home();window.scrollTo(0,0)}
window.addEventListener('popstate',function(){if(view==='home')return;if(view==='sw')leave();else show('home');if(view!=='home'){try{history.pushState({v:1},'')}catch(e){}}});
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},3200)}
function say(m){var e=$('#h-msg');e.textContent=m||'';e.hidden=!m}

/* ---------- 首頁 ---------- */
function ent(id,list,none,done,left){var b=$('#'+id),n=todo(list).length;b.disabled=!n;$('#'+id+'-s').textContent=!list.length?none:!n?done:left(n);return n}
function home(){var has=B.length>0,n,at=has?$('#h-left'):$('#h-pick'),mg=$('#h-msg');if(at.nextSibling!==mg)at.parentNode.insertBefore(mg,at.nextSibling);$('#h-empty').hidden=has;$('#h-has').hidden=!has;$('#h-dir2').hidden=!(DIR&&MODE==='pick');
  if(!has){n=memN();$('#h-mem').hidden=!n;if(n)$('#h-mem').textContent=F('上次看過 {0} 張，再選同一批會接著清。',n);return}
  var p=0,v=0;B.forEach(function(x){x.k==='p'?p++:v++});
  $('#h-sum').textContent=!v?F('這一批有 {0} 張照片',p):!p?F('這一批有 {0} 支影片',v):F('這一批：照片 {0} 張、影片 {1} 支',p,v);
  n=todo(B).length;$('#h-left').textContent=n?F('還沒看的有 {0} 張',n):'這一批都看完了。';
  var pd=pend();$('#h-pend').hidden=!pd.length;if(pd.length)$('#h-pend-t').textContent=F('有 {0} 張等著丟，可清出 {1}',pd.length,size(sum(pd)));
  var ms=months(),a=ent('e-rec',recent(),'最近 7 天沒有照片','最近 7 天的都看過了',function(k){return F('最近 7 天・還有 {0} 張',k)}),
      b=ent('e-mon',B,'','都看過了',function(k){return F('{0} 個月・還有 {1} 張',ms.length,k)}),
      c=ent('e-shot',shots(),'沒有找到（用檔名猜的）','都看過了',function(k){return F('還有 {0} 張・用檔名猜的',k)});
  /* 第一個還能按的入口用實心，讓人知道從哪裡開始 */
  var go=a?'e-rec':b?'e-mon':c?'e-shot':'';['e-rec','e-mon','e-shot'].forEach(function(id){$('#'+id).className='ent'+(id===go?' go':'')});
  $('#h-re').className='btn gap2'+(n?' alt':'')}
$('#h-pick').onclick=pick;$('#h-re').onclick=again;$('#h-dir').onclick=$('#h-dir2').onclick=pickDir;
$('#h-dirbox').hidden=!DIR;if(DIR){$('#h-pick').className='btn alt gap2';$('#h-pick').textContent='只選幾張試試'}
$('#h-set').onclick=function(){setOpen()};
$('#h-rev').onclick=function(){revOpen('home')};
$('#e-rec').onclick=function(){swOpen(recent())};
$('#e-shot').onclick=function(){swOpen(shots())};
$('#e-mon').onclick=function(){monOpen()};

/* ---------- 一個月一個月 ---------- */
function monOpen(){show('mon');var box=$('#m-l');box.textContent='';
  months().forEach(function(g){var n=g.l.length,left=todo(g.l).length,done=n-left,b=el('button','ent'),s=el('span'),bar=el('i','pbar'),in1=el('i');
    s.appendChild(raw(el('b','',fMon.format(new Date(Math.floor(g.ym/100),g.ym%100-1,1)))));
    s.appendChild(el('small','',!left?F('{0} 張・都看過了',n):!done?F('{0} 張・還沒開始',n):F('{0} 張・看過 {1} 張',n,done)));
    in1.style.width=Math.round(done/n*100)+'%';bar.appendChild(in1);s.appendChild(bar);b.appendChild(s);b.disabled=!left;b.dataset.ym=g.ym;
    b.onclick=function(){swOpen(g.l)};box.appendChild(b)})}
$('#m-ok').onclick=function(){show('home')};

/* ---------- 縮圖（看一遍用）：丟的當下趁大圖還開著先縮一張；沒縮到的等捲到再做，一次最多做兩張 ---------- */
var THS=[],TQ=[],TB=0;
function cover(src,w,h){return new Promise(function(ok){try{var c=document.createElement('canvas'),S=220,k=Math.max(S/w,S/h);c.width=c.height=S;c.getContext('2d').drawImage(src,(S-w*k)/2,(S-h*k)/2,w*k,h*k);
  c.toBlob(function(b){var u=b?URL.createObjectURL(b):'';if(u)THS.push(u);ok(u)},'image/jpeg',.72)}catch(e){ok('')}})}
function viaImg(it){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(it.f),fin=function(p){URL.revokeObjectURL(u);ok(p)};
  im.onload=function(){cover(im,im.naturalWidth,im.naturalHeight).then(fin)};im.onerror=function(){fin('')};im.src=u})}
function viaVid(it){return new Promise(function(ok){var v=document.createElement('video'),u=URL.createObjectURL(it.f),done=false,
  fin=function(r){if(done)return;done=true;clearTimeout(tm);try{v.removeAttribute('src');v.load()}catch(e){}URL.revokeObjectURL(u);ok(r)},tm=setTimeout(function(){fin('')},4000);
  v.muted=true;v.playsInline=true;v.preload='auto';v.onloadeddata=function(){if(!v.videoWidth)return fin('');cover(v,v.videoWidth,v.videoHeight).then(fin)};v.onerror=function(){fin('')};v.src=u+'#t=0.001'})}
function gen(it){if(it.bad)return Promise.resolve('');if(it.k==='v')return viaVid(it);
  if(!window.createImageBitmap)return viaImg(it);
  return createImageBitmap(it.f,{resizeWidth:320,resizeQuality:'low'}).then(function(bm){var p=cover(bm,bm.width,bm.height);if(bm.close)bm.close();return p}).catch(function(){return viaImg(it)})}
function pump(){while(TB<2&&TQ.length)(function(j){TB++;gen(j[0]).catch(function(){return''}).then(function(u){TB--;j[1](u);pump()})})(TQ.shift())}
function thumbP(it){return it.thp||(it.thp=new Promise(function(ok){TQ.push([it,ok]);pump()}))}
function snap(it,c){if(it.thp||it.bad||!c)return;var m=c._m;try{
  if(it.k==='p'&&m&&m.complete&&m.naturalWidth)it.thp=cover(m,m.naturalWidth,m.naturalHeight);
  else if(it.k==='v'&&m&&m.readyState>=2&&m.videoWidth)it.thp=cover(m,m.videoWidth,m.videoHeight)}catch(e){}}

/* ---------- 滑 ---------- */
var SW={q:[],i:0},cards={},ghosts=[],LIVE=0,stage=$('#w-stage'),drag=null,noClick=false;
function kill(c){var m=c._m;if(m){m.onerror=null;try{if(c._it.k==='v'){m.pause();m.removeAttribute('src');m.load()}else m.removeAttribute('src')}catch(e){}}if(c._u){URL.revokeObjectURL(c._u);c._u='';LIVE--}if(c.parentNode)c.parentNode.removeChild(c)}
function clearCards(){for(var k in cards)kill(cards[k]);cards={};ghosts.splice(0).forEach(function(g){clearTimeout(g._t);kill(g)})}
function quiet(){for(var k in cards){var m=cards[k]._m;if(m&&m.pause)try{m.pause()}catch(e){}}}
/* 瀏覽器開不了的（HEIC、壞掉的檔案、不支援的影片）：放一張說明，還是可以丟或留 */
function bad(c,it){it.bad=true;if(c._m){c._m.onerror=null;if(c._m.parentNode)c.removeChild(c._m);c._m=null}c.classList.remove('playing');
  [].slice.call(c.querySelectorAll('.pl,.snd,.vb,.ph')).forEach(function(x){c.removeChild(x)});if(c._u){URL.revokeObjectURL(c._u);c._u='';LIVE--}
  var p=el('div','ph');p.appendChild(el('i'));p.appendChild(el('b','','這個檔案在這裡看不到畫面'));p.appendChild(raw(el('span','nm',it.f.name)));p.appendChild(el('span','hint','還是可以決定要丟還是留。'));c.insertBefore(p,c.firstChild)}
function clock(s){s=Math.round(s);return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}
function mkCard(it){var c=el('div','pc'),u,m;c._it=it;c._u='';
  c.appendChild(el('span','tag no','丟'));c.appendChild(el('span','tag yes','留'));
  if(it.bad){bad(c,it);return c} /* 已經知道開不了的，不用再開一次 */
  u=c._u=URL.createObjectURL(it.f);LIVE++;
  if(it.k==='p'){m=new Image();m.alt='';m.draggable=false;m.decoding='async';m.onerror=function(){bad(c,it)};m.src=u;c.insertBefore(m,c.firstChild);c._m=m;if(m.decode)m.decode().catch(function(){})}
  else{m=document.createElement('video');m.muted=true;m.loop=true;m.playsInline=true;m.setAttribute('playsinline','');m.preload='metadata';c.insertBefore(m,c.firstChild);c._m=m;
    var vb=el('span','vb','影片'),tm=raw(el('span','')),pl=el('button','pl','▶'),sd=el('button','snd','開聲音');vb.appendChild(tm);pl.type=sd.type='button';pl.setAttribute('aria-label','播放影片');sd.setAttribute('data-nodrag','');
    c.appendChild(vb);c.appendChild(pl);c.appendChild(sd);
    m.onloadedmetadata=function(){if(isFinite(m.duration)&&m.duration>0)tm.textContent=' '+clock(m.duration)};
    m.onplay=function(){c.classList.add('playing')};m.onpause=function(){c.classList.remove('playing')};m.onerror=function(){bad(c,it)};
    sd.onclick=function(){m.muted=!m.muted;sd.textContent=m.muted?'開聲音':'關聲音'};
    m.src=u+'#t=0.001'}
  return c}
function tags(c,dx,th){var a=Math.min(1,Math.abs(dx)/th),t=c.querySelectorAll('.tag');t[0].style.opacity=dx<0?a:0;t[1].style.opacity=dx>0?a:0}
function render(pop){var q=SW.q,i=SW.i,end=i>=q.length,keep={},j,k;
  for(j=i;j<Math.min(q.length,i+3);j++){keep[j]=1;if(!cards[j]){cards[j]=mkCard(q[j]);stage.appendChild(cards[j])}
    cards[j].className='pc '+(j===i?'top':j===i+1?'next':'far')+(cards[j].classList.contains('playing')?' playing':'')+(pop&&j===i?' in':'');
    if(j!==i&&cards[j]._m&&cards[j]._m.pause)try{cards[j]._m.pause()}catch(e){}}
  for(k in cards)if(!keep[k]){kill(cards[k]);delete cards[k]}
  $('#w-end').hidden=!end;$('#w-acts').hidden=end;$('#w-fin').hidden=!end;$('#w-info').style.visibility=end?'hidden':'';$('#w-undo').disabled=i===0;
  if(end){var n=pend().length;$('#w-end-s').textContent=n?F('有 {0} 張等著丟。',n):'這次沒有要丟的。';$('#w-fin-b').textContent=n?'看一下要丟的':'回首頁';return}
  $('#w-pos').textContent=F('第 {0} 張／共 {1} 張',i+1,q.length);$('#w-date').textContent=fDay.format(new Date(q[i].t));$('#w-size').textContent=size(q[i].z)}
function swOpen(list){list=todo(list);if(!list.length)return;clearCards();SW.q=list;SW.i=0;show('sw');render()}
function fly(c,dir){c.className='pc ghost'+(c.classList.contains('playing')?' playing':'');if(c._m&&c._m.pause)try{c._m.pause()}catch(e){}
  ghosts.push(c);while(ghosts.length>3){var o=ghosts.shift();clearTimeout(o._t);kill(o)}
  c.style.transition='';tags(c,dir,1);c.getBoundingClientRect();c.style.transform='translate('+dir*135+'%,30px) rotate('+dir*20+'deg)';c.style.opacity='.35';
  c._t=setTimeout(function(){var k=ghosts.indexOf(c);if(k>=0)ghosts.splice(k,1);kill(c)},260)}
function decide(st){var q=SW.q,i=SW.i,it=q[i];if(!it)return;var c=cards[i];delete cards[i];drag=null;
  if(st==='t')snap(it,c);setSt(it,st);SW.i++;if(c)fly(c,st==='t'?-1:1);render();
  if(SW.i>=q.length){flush();if(pend().length)setTimeout(function(){if(view==='sw'&&SW.i>=SW.q.length&&pend().length)revOpen('sw')},320)}}
function undo(){if(SW.i<1)return;drag=null;SW.i--;setSt(SW.q[SW.i],'');render(true)}
function leave(){flush();if(pend().length)revOpen('sw');else show('home')}
$('#w-no').onclick=function(){decide('t')};$('#w-yes').onclick=function(){decide('k')};$('#w-undo').onclick=undo;$('#w-x').onclick=leave;
$('#w-fin-b').onclick=leave;
document.addEventListener('keydown',function(e){if(view!=='sw'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'){e.preventDefault();decide('t')}else if(e.key==='ArrowRight'){e.preventDefault();decide('k')}else if(e.key==='Backspace'){e.preventDefault();undo()}});
/* 手指拖：卡片跟著走、歪一點、露出「丟／留」；放手時超過門檻就飛出去，不夠就彈回來 */
function thres(){return Math.max(64,Math.min(120,stage.clientWidth*.28))}
function put(c,dx,dy){c.style.transform='translate('+dx+'px,'+dy*.2+'px) rotate('+dx/22+'deg)';tags(c,dx,thres())}
function back(c){c.style.transition='';c.style.transform='';tags(c,0,1)}
stage.addEventListener('pointerdown',function(e){var c=cards[SW.i];if(!c||drag||e.button>0||(e.target.closest&&e.target.closest('[data-nodrag]')))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,t:Date.now(),c:c,moved:false,px:e.clientX,pt:Date.now(),v:0};noClick=false;
  try{stage.setPointerCapture(e.pointerId)}catch(_){}c.style.transition='none'});
stage.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var dx=e.clientX-drag.x,now=Date.now();
  if(now>drag.pt){drag.v=(e.clientX-drag.px)/(now-drag.pt);drag.px=e.clientX;drag.pt=now}
  drag.dx=dx;if(Math.abs(dx)>8||Math.abs(e.clientY-drag.y)>8)drag.moved=true;if(drag.moved)put(drag.c,dx,e.clientY-drag.y)});
function drop(e,cancel){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;try{stage.releasePointerCapture(e.pointerId)}catch(_){}
  noClick=d.moved;if(d.c!==cards[SW.i])return;
  var far=Math.abs(d.dx)>=thres(),flick=Math.abs(d.dx)>36&&Math.abs(d.v)>.55&&(d.v<0)===(d.dx<0)&&Date.now()-d.pt<120;
  if(!cancel&&(far||flick)){d.c.style.transition='';decide(d.dx<0?'t':'k')}else back(d.c)}
stage.addEventListener('pointerup',function(e){drop(e,false)});stage.addEventListener('pointercancel',function(e){drop(e,true)});
stage.addEventListener('click',function(e){if(noClick){noClick=false;return}if(e.target.closest&&e.target.closest('[data-nodrag]'))return;
  var c=cards[SW.i],m=c&&c._m;if(!m||c._it.k!=='v')return;if(m.paused){var p=m.play();if(p&&p.catch)p.catch(function(){})}else m.pause()});

/* ---------- 看一遍再丟 ---------- */
var REV=[],revFrom='home',io=null;
try{io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);fill(e.target)}})},{rootMargin:'400px'})}catch(e){io=null}
function fill(b){thumbP(b._it).then(function(u){if(u){b._im.src=u;b.classList.add('has')}else b.classList.add('nt')})}
function tile(b){var k=b._it.st!=='t';b.className='th'+(k?' kp':'')+(b.classList.contains('has')?' has':'')+(b.classList.contains('nt')?' nt':'');b._em.textContent=k?'留':'丟';b.setAttribute('aria-label',k?'按一下改回要丟':'按一下救回來');b.setAttribute('aria-pressed',k?'true':'false')}
function revUi(){var l=REV.filter(function(x){return x.st==='t'}),n=l.length,more=revFrom==='sw'&&SW.q.length>0;
  $('#r-t').textContent=n?F('這次要丟 {0} 張',n):'這次沒有要丟的';$('#r-sz').textContent=n?F('可清出 {0}',size(sum(l))):'';$('#r-sz').hidden=!n;$('#r-go').hidden=!n;$('#r-hint').textContent=n?'按一下照片，可以把它救回來。':'再按一下照片，可以改回要丟。';
  $('#r-back').textContent=more?'先不丟，回去繼續':'先不丟，回首頁'}
function revOpen(from){revFrom=from;REV=pend();show('rev');var g=$('#r-g');g.textContent='';if(io)io.disconnect();
  REV.forEach(function(it){var b=el('button','th'),im=new Image();im.alt='';b.type='button';b._it=it;b._im=im;b._em=el('em');b.appendChild(im);b.appendChild(raw(el('span','nm',it.f.name)));b.appendChild(b._em);
    if(it.k==='v'){var u=el('u','','▶');u.setAttribute('aria-hidden','true');b.appendChild(u)}
    b.onclick=function(){setSt(it,it.st==='t'?'k':'t');tile(b);revUi()};tile(b);g.appendChild(b);if(it.thp||!io)fill(b);else io.observe(b)});
  revUi()}
$('#r-back').onclick=function(){flush();if(revFrom==='sw'&&SW.q.length){show('sw');render()}else show('home')};
$('#r-go').onclick=function(){var l=pend(),n=l.length,z=sum(l);if(!n)return;l.forEach(function(x){setSt(x,'d')});flush();REV=[];doneOpen(n,z)};

/* ---------- 清好了 ---------- */
var doneA=null;
function doneOpen(n,z){show('done');$('#d-n').textContent=F('丟了 {0} 張',n);$('#d-z').textContent=F('清出 {0}',size(z));var left=todo(B).length;
  $('#d-a').textContent=left?F('繼續清這一批（還有 {0} 張）',left):'再清一批';$('#d-b').textContent=left?'再清一批':'回首頁';
  doneA=left?function(){show('home')}:again;$('#d-b').onclick=left?again:function(){show('home')}}
$('#d-a').onclick=function(){if(doneA)doneA()};

/* ---------- 設定 ---------- */
function setUi(){var n=memN();$('#s-mem').textContent=n?F('記住了 {0} 張照片的決定。全部重來會把這些都忘掉。',n):'還沒有記住任何照片。';$('#s-re').hidden=!n;$('#s-sure').hidden=true}
function setOpen(){show('set');setUi()}
$('#s-ok').onclick=function(){show('home')};
$('#s-re').onclick=function(){$('#s-sure').hidden=false;$('#s-re').hidden=true};$('#s-no').onclick=setUi;
$('#s-yes').onclick=function(){DEC={};B.forEach(function(x){x.st=''});dirty=true;flush();try{localStorage.removeItem(KEY)}catch(e){}REV=[];show('home');toast('全部重來了')};

$('#ver').textContent=$('#ver2').textContent=VER;if(L)L.picker($('#lgs'));
window.__qz={load:load,when:when,mode:function(){return MODE},show:show,home:home,view:function(){return view},batch:function(){return B},dec:function(){return DEC},sw:SW,live:function(){return LIVE},thumbs:function(){return THS.length},
  swOpen:swOpen,monOpen:monOpen,revOpen:revOpen,setOpen:setOpen,recent:recent,shots:shots,months:months,pend:pend,flush:flush,size:size};
home();
})();
