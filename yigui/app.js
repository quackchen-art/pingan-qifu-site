/* 我的衣櫃（網頁試玩版）。資料全部在這台手機的 IndexedDB，不上傳。
   it：衣服 {id,cat,col,sea:['sp'..],n,t,w,h,sz,cut,th}　　im：衣服的大圖 {id,b:Blob}
   of：穿搭 {id,n,ps:[{id,x,y,s,z}],th,t}（x、y 是中心點、s 是寬度，都是穿搭板的比例 0～1）
   wr：哪天穿什麼 {d:'2026-12-31',e:[{k:'i',id} | {k:'o',id,n,items:[衣服 id],th}]}（穿搭存一份當時的樣子，之後改穿搭、刪穿搭，紀錄不變）
   畫面只由 paint() 決定；stack 是一層一層打開的畫面。去背在 cut.js。 */
(function(){
'use strict';
var VER='0.1.0',$=function(s){return document.querySelector(s)},L=window.L10;
var F=function(s){var a=arguments;return L?L.f.apply(L,a):s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};
var LOC=(L&&L.locale)||'zh-TW';
var CATS=[['top','上衣'],['pants','褲子'],['skirt','裙子'],['dress','洋裝'],['outer','外套'],['shoes','鞋子'],['bag','包包'],['acc','配件']];
var COLS=[['black','黑色','#1E1E20'],['white','白色','#FFFFFF'],['gray','灰色','#9B9B9B'],['beige','米色','#DCC9A6'],['brown','咖啡色','#7A4A22'],['red','紅色','#C62828'],
          ['pink','粉紅色','#F29BB7'],['orange','橘色','#EF7D1A'],['yellow','黃色','#F2CF2E'],['green','綠色','#2E8B57'],['blue','藍色','#2F5FB3'],['purple','紫色','#7B3FA0']];
var SEAS=[['sp','春天'],['su','夏天'],['au','秋天'],['wi','冬天']];
function find(list,k){for(var i=0;i<list.length;i++)if(list[i][0]===k)return list[i];return null}
function catName(k){var c=find(CATS,k);return c?c[1]:'衣服'}
function pad(n){return(n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pd(s){var a=s.split('-');return new Date(+a[0],a[1]-1,+a[2])}
function today(){return ymd(new Date())}
function nice(d,o){return new Intl.DateTimeFormat(LOC,o||{month:'short',day:'numeric'}).format(pd(d))}
function ago(d){return Math.max(0,Math.round((pd(today())-pd(d))/864e5))}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function clone(o){return JSON.parse(JSON.stringify(o))}
var FULL='存不進去，手機空間可能滿了。';

/* ---------- 資料 ---------- */
var dbp,dbBad=false,M={items:[],outfits:[],wear:{}},urls={};
function db(){return dbp||(dbp=new Promise(function(ok,no){try{var r=indexedDB.open('yigui',1);
  r.onupgradeneeded=function(){var d=r.result;['it','im','of'].forEach(function(s){d.createObjectStore(s,{keyPath:'id'})});d.createObjectStore('wr',{keyPath:'d'})};
  r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error||new Error('db'))};r.onblocked=function(){no(new Error('blocked'))}}catch(e){no(e)}}))}
function tx(st,mode,fn){return db().then(function(d){return new Promise(function(ok,no){var t,out;
  try{t=d.transaction(st,mode);out=fn(function(n){return t.objectStore(n)})}catch(e){try{if(t)t.abort()}catch(e2){}return no(e)}
  t.oncomplete=function(){ok(out&&out.result)};t.onerror=t.onabort=function(){no(t.error||new Error('tx'))}})})}
function all(n){return tx([n],'readonly',function(s){return s(n).getAll()})}
function load(){return Promise.all([all('it'),all('of'),all('wr')]).then(function(r){
  M.items=r[0].sort(function(a,b){return b.t-a.t});M.outfits=r[1].sort(function(a,b){return b.t-a.t});M.wear={};r[2].forEach(function(x){M.wear[x.d]=x})})}
function itemOf(id){for(var i=0;i<M.items.length;i++)if(M.items[i].id===id)return M.items[i];return null}
function outfitOf(id){for(var i=0;i<M.outfits.length;i++)if(M.outfits[i].id===id)return M.outfits[i];return null}
function urlOf(id){if(urls[id])return Promise.resolve(urls[id]);return tx(['im'],'readonly',function(s){return s('im').get(id)}).then(function(x){if(!x||!x.b)throw new Error('none');return urls[id]||(urls[id]=URL.createObjectURL(x.b))})}
function dropUrl(id){if(urls[id]){try{URL.revokeObjectURL(urls[id])}catch(e){}delete urls[id]}}
function setImg(im,it){im.src=it.th;urlOf(it.id).then(function(u){im.src=u},function(){})}
function persist(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}}
/* 每件衣服穿過幾次、上次哪天；每套穿搭也是 */
function stats(){var it={},of={};Object.keys(M.wear).forEach(function(d){var seen={};M.wear[d].e.forEach(function(e){
  if(e.k==='o'){var o=of[e.id]||(of[e.id]={n:0,last:''});o.n++;if(d>o.last)o.last=d}
  (e.k==='i'?[e.id]:e.items).forEach(function(id){if(seen[id])return;seen[id]=1;var s=it[id]||(it[id]={n:0,last:''});s.n++;if(d>s.last)s.last=d})})});return{it:it,of:of}}
function dayRec(d){return M.wear[d]?clone(M.wear[d]):{d:d,e:[]}}
function saveDay(r){if(!r.e.length)return tx(['wr'],'readwrite',function(s){s('wr').delete(r.d)}).then(function(){delete M.wear[r.d]});
  return tx(['wr'],'readwrite',function(s){s('wr').put(r)}).then(function(){M.wear[r.d]=r})}
function putItem(c){return tx(['it'],'readwrite',function(s){s('it').put(c)}).then(function(){for(var i=0;i<M.items.length;i++)if(M.items[i].id===c.id)M.items[i]=c})}
function putOutfit(o){return tx(['of'],'readwrite',function(s){s('of').put(o)}).then(function(){var i=M.outfits.indexOf(outfitOf(o.id));if(i>=0)M.outfits[i]=o;else M.outfits.unshift(o)})}
function delOutfit(id){return tx(['of'],'readwrite',function(s){s('of').delete(id)}).then(function(){M.outfits=M.outfits.filter(function(o){return o.id!==id})})}
/* 刪一件衣服：穿搭裡的它、月曆上的它一起拿掉 */
function delItem(id){var oPut=[],oDel=[],wPut=[],wDel=[];
  M.outfits.forEach(function(o){if(!o.ps.some(function(p){return p.id===id}))return;var c=clone(o);c.ps=c.ps.filter(function(p){return p.id!==id});(c.ps.length?oPut:oDel).push(c)});
  return Promise.all(oPut.map(function(o){return renderThumb(o.ps).then(function(th){o.th=th})})).then(function(){
    Object.keys(M.wear).forEach(function(d){var c=clone(M.wear[d]),ch=false;c.e=c.e.filter(function(e){
      if(e.k==='i'){if(e.id===id){ch=true;return false}return true}
      var n=e.items.length;e.items=e.items.filter(function(x){return x!==id});if(e.items.length===n)return true;ch=true;
      oPut.forEach(function(o){if(o.id===e.id)e.th=o.th});return e.items.length>0});
      if(ch)(c.e.length?wPut:wDel).push(c)});
    return tx(['it','im','of','wr'],'readwrite',function(s){s('it').delete(id);s('im').delete(id);oPut.forEach(function(o){s('of').put(o)});oDel.forEach(function(o){s('of').delete(o.id)});wPut.forEach(function(r){s('wr').put(r)});wDel.forEach(function(r){s('wr').delete(r.d)})})
  }).then(function(){M.items=M.items.filter(function(x){return x.id!==id});dropUrl(id);
    oPut.forEach(function(o){M.outfits[M.outfits.indexOf(outfitOf(o.id))]=o});oDel.forEach(function(o){M.outfits=M.outfits.filter(function(x){return x.id!==o.id})});
    wPut.forEach(function(r){M.wear[r.d]=r});wDel.forEach(function(r){delete M.wear[r.d]})})}
function clearAll(){return tx(['it','im','of','wr'],'readwrite',function(s){['it','im','of','wr'].forEach(function(n){s(n).clear()})}).then(function(){Object.keys(urls).forEach(dropUrl);M={items:[],outfits:[],wear:{}}})}

/* ---------- 畫面切換 ---------- */
var stack=['closet'],TABS={closet:1,outfits:1,cal:1},R={},LEAVE={},toastT;
function top(){return stack[stack.length-1]}
function paint(){var v=top();$('#toast').hidden=true;document.querySelectorAll('[data-v]').forEach(function(e){e.hidden=e.id!=='v-'+v});
  $('#tabs').hidden=!TABS[v];[].forEach.call($('#tabs').children,function(b){if(b.dataset.t===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  $('#toast').className=TABS[v]?'':v==='add'||v==='board'||v==='pick'?'up':'low';
  if(R[v])R[v]();window.scrollTo(0,0)}
/* 手機的返回鍵：打開第一層時在瀏覽紀錄放一格；用畫面上的按鈕回到最外層時，把那一格收回來 */
var hist=false,skipPop=false;
function unhist(){if(hist){hist=false;skipPop=true;try{history.back()}catch(e){skipPop=false}}}
function tab(v){stack=[v];unhist();paint()}
function open(v){if(!hist){try{history.pushState({v:1},'');hist=true}catch(e){}}stack.push(v);paint()}
function back(){if(stack.length>1){var v=stack.pop();if(LEAVE[v])LEAVE[v]()}if(stack.length===1)unhist();paint()}
function swap(v){var o=stack.pop();if(LEAVE[o])LEAVE[o]();stack.push(v);paint()}
window.addEventListener('popstate',function(){if(skipPop){skipPop=false;return}hist=false;if(stack.length>1){var v=stack.pop();if(LEAVE[v])LEAVE[v]();if(stack.length>1){try{history.pushState({v:1},'');hist=true}catch(e){}}paint()}});
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},Math.min(5000,2300+m.length*45))}
[].forEach.call($('#tabs').children,function(b){b.onclick=function(){tab(b.dataset.t)}});

/* ---------- 共用的小零件 ---------- */
function chip(txt,on,fn,n,dot){var b=el('button');b.setAttribute('aria-pressed',on?'true':'false');
  if(dot){var i=el('i','dot');i.style.background=dot;b.appendChild(i)}b.appendChild(el('span','',txt));
  if(n!=null){var s=el('small','',String(n));s.setAttribute('data-raw','');b.appendChild(s)}b.onclick=fn;return b}
function cell(it,fn,on){var b=el('button','cell'+(it.cut?'':' raw')+(on?' on':'')),im=el('img');im.alt='';im.loading='lazy';im.decoding='async';im.src=it.th;b.appendChild(im);
  b.setAttribute('aria-label',catName(it.cat));if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.onclick=function(){fn(b)};return b}
function thumb(src,raw){var d=el('span','thumb'+(raw?' raw':'')),im=el('img');im.alt='';im.src=src;d.appendChild(im);return d}
function label(it){var b=el('b');if(it.n){b.textContent=it.n;b.setAttribute('data-raw','')}else b.textContent=catName(it.cat);return b}
function sure(del,box,no,yes,fn){$(del).onclick=function(){$(box).hidden=false;$(del).hidden=true;$(box).scrollIntoView({block:'nearest'})};$(no).onclick=function(){$(box).hidden=true;$(del).hidden=false};$(yes).onclick=fn}
function unsure(del,box){$(box).hidden=true;$(del).hidden=false}

/* ---------- 衣櫃 ---------- */
var CF={cat:'',col:'',sea:'',more:false};
R.closet=function(){var n=M.items.length;$('#c-nodb').hidden=!dbBad;$('#c-empty').hidden=n>0;$('#c-has').hidden=!n;if(!n)return;
  var cnt={},cols={};M.items.forEach(function(x){cnt[x.cat]=(cnt[x.cat]||0)+1;cols[x.col]=1});
  if(CF.cat&&!cnt[CF.cat])CF.cat='';if(CF.col&&!cols[CF.col])CF.col='';
  var box=$('#c-cats');box.textContent='';box.appendChild(chip('全部',!CF.cat,function(){CF.cat='';R.closet()},n));
  CATS.forEach(function(c){if(cnt[c[0]])box.appendChild(chip(c[1],CF.cat===c[0],function(){CF.cat=c[0];R.closet()},cnt[c[0]]))});
  var mb=$('#c-more');mb.setAttribute('aria-expanded',CF.more?'true':'false');mb.setAttribute('aria-pressed',CF.col||CF.sea?'true':'false');$('#c-fil').hidden=!CF.more;
  box=$('#c-cols');box.textContent='';COLS.forEach(function(c){if(cols[c[0]])box.appendChild(chip(c[1],CF.col===c[0],function(){CF.col=CF.col===c[0]?'':c[0];R.closet()},null,c[2]))});
  box=$('#c-seas');box.textContent='';SEAS.forEach(function(c){box.appendChild(chip(c[1],CF.sea===c[0],function(){CF.sea=CF.sea===c[0]?'':c[0];R.closet()}))});
  var list=M.items.filter(function(x){return(!CF.cat||x.cat===CF.cat)&&(!CF.col||x.col===CF.col)&&(!CF.sea||(x.sea||[]).indexOf(CF.sea)>=0)});
  $('#c-n').textContent=CF.cat||CF.col||CF.sea?F('符合的有 {0} 件',list.length):F('一共 {0} 件',n);
  var g=$('#c-grid');g.textContent='';list.forEach(function(x){g.appendChild(cell(x,function(){itemOpen(x.id)}))});$('#c-none').hidden=list.length>0;$('#c-all').hidden=!(CF.col||CF.sea)&&list.length>0};
$('#c-more').onclick=function(){CF.more=!CF.more;R.closet()};
$('#c-all').onclick=function(){CF.cat=CF.col=CF.sea='';R.closet()};
$('#c-set').onclick=function(){open('set')};$('#c-idle').onclick=function(){open('idle')};
$('#c-cam').onclick=$('#a-cam').onclick=function(){var f=$('#f-cam');f.value='';f.click()};
$('#c-gal').onclick=$('#a-gal').onclick=function(){var f=$('#f-gal');f.value='';f.click()};
$('#f-cam').onchange=$('#f-gal').onchange=function(){var fs=[].slice.call(this.files||[]);this.value='';if(fs.length)addStart(fs)};
$('#f-cam').addEventListener('cancel',function(){toast('沒有拍到照片。鏡頭打不開的話，先用手機的相機拍好，再按「從相簿選」。')});

/* ---------- 加衣服：一張一張，去背 → 點類別就存 → 下一張 ---------- */
var A=null,lastT=0;
function decode(file){return new Promise(function(ok,no){var u=URL.createObjectURL(file),im=new Image(),done=function(e,c){URL.revokeObjectURL(u);e?no(e):ok(c)};
  im.onload=function(){var W=im.naturalWidth,H=im.naturalHeight;if(!W||!H)return done(new Error('bad'));
    var k=Math.min(1,900/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(W*k));c.height=Math.max(8,Math.round(H*k));
    try{var x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height)}catch(e){return done(e)}done(null,c)};
  im.onerror=function(){done(new Error('bad'))};im.src=u})}
function cutAt(cur,lv){if(!cur.cuts[lv]){try{cur.cuts[lv]=YGCut.cut(cur.work,lv)}catch(e){cur.cuts[lv]={ok:false,why:'busy',canvas:null}}}return cur.cuts[lv]}
function prep(file){return decode(file).then(function(c){return new Promise(function(ok){setTimeout(function(){var cur={work:c,cuts:{},level:2};cur.mode=cutAt(cur,2).ok?'cut':'orig';ok(cur)},30)})})}
function addStart(files){if(!A||top()!=='add'){A={added:0,bad:0};open('add')}A.files=files;A.i=0;A.next=null;addShow()}
function addShow(){var ses=A,n=A.files.length,i=A.i;A.cur=null;A.busy=false;$('#toast').hidden=true;if(i>=n)return addEnd();
  $('#a-work').hidden=false;$('#a-end').hidden=true;$('#a-x').hidden=false;$('#a-n').textContent=F('第 {0} 件／共 {1} 件',i+1,n);
  $('#a-wait').hidden=false;$('#a-note').hidden=true;$('#a-col').hidden=true;
  var p=A.next&&A.next.i===i?A.next.p:prep(A.files[i]);A.next=null;
  p.then(function(cur){if(A!==ses||A.i!==i)return;A.cur=cur;addDraw();
    if(i+1<n){var nx={i:i+1};nx.p=new Promise(function(r){setTimeout(r,200)}).then(function(){return prep(ses.files[i+1])});nx.p.catch(function(){});A.next=nx}},
  function(){if(A!==ses||A.i!==i)return;A.bad++;A.i++;addShow();toast('這張打不開，跳過了')})}
var WHY={busy:'這張的背景比較雜，去不乾淨，先放原圖。建議把衣服平放在單色的床單或地板上拍。',none:'這張的背景去不掉，先放原圖。建議把衣服平放在單色的床單或地板上拍。',
         all:'衣服和背景的顏色太像，分不出來，先放原圖。建議把衣服平放在單色的床單或地板上拍。'};
function addNote(m){var p=$('#a-note');p.hidden=!m;p.textContent=m||''}
function addDraw(){var cur=A.cur,r=cur.cuts[cur.level],auto=cur.cuts[2],cut=cur.mode==='cut',src=cut?r.canvas:cur.work,cv=$('#a-cv');
  cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);$('#a-stage').className='stage'+(cut?'':' raw');$('#a-wait').hidden=true;
  cur.color=cut?r.color:(cur.oc||(cur.oc=YGCut.colorOfPhoto(cur.work)));var c=find(COLS,cur.color)||COLS[2];
  $('#a-col').hidden=false;$('#a-col i').style.background=c[2];$('#a-col span').textContent=c[1];
  [].forEach.call($('#a-mode').children,function(b){b.setAttribute('aria-pressed',b.dataset.m===cur.mode?'true':'false')});
  $('#a-adj').hidden=!cut||r.why==='alpha';$('#a-less').disabled=cur.level<=0;$('#a-more').disabled=cur.level>=4;
  addNote(!cut&&!auto.ok?WHY[auto.why]||WHY.busy:cut&&!r.ok?'這張的背景比較雜，去得不乾淨。不好看的話，按「保留原圖」。':'')}
function usable(r){return!!(r&&r.canvas&&!r.empty&&r.why!=='all'&&r.why!=='none')}
$('#a-mode').onclick=function(e){var b=e.target.closest('button'),cur=A&&A.cur;if(!b||!cur||A.busy)return;
  if(b.dataset.m==='cut'&&!usable(cur.cuts[cur.level])){toast('這張去不了背景，只能放原圖');return}cur.mode=b.dataset.m;addDraw()};
function adj(d){var cur=A&&A.cur;if(!cur||A.busy||cur.mode!=='cut')return;var lv=cur.level+d;if(lv<0||lv>4)return;
  if(!usable(cutAt(cur,lv))){toast(d>0?'再去下去，衣服也會不見，先停在這裡。':'再少的話，背景就去不掉了，先停在這裡。');return}cur.level=lv;addDraw()}
$('#a-less').onclick=function(){adj(-1)};$('#a-more').onclick=function(){adj(1)};
function enc(cv,type,q){return new Promise(function(ok,no){try{cv.toBlob(function(b){b?ok(b):no(new Error('blob'))},type,q)}catch(e){no(e)}})}
function small(src,alpha){var k=Math.min(1,256/Math.max(src.width,src.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(src.width*k));c.height=Math.max(1,Math.round(src.height*k));
  var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return c.toDataURL(alpha?'image/webp':'image/jpeg',.82)}
function addSave(cat){var ses=A,cur=A&&A.cur;if(!cur||A.busy)return;A.busy=true;var cut=cur.mode==='cut',src=cut?cur.cuts[cur.level].canvas:cur.work;if(cur.cuts[2].why==='alpha')cut=true; /* 本來就透明的圖，不管選哪個都要留透明 */
  enc(src,cut?'image/webp':'image/jpeg',cut?.9:.88).then(function(b){var t=Math.max(Date.now(),lastT+1);lastT=t;
    var it={id:uid(),cat:cat,col:cur.color,sea:[],n:'',t:t,w:src.width,h:src.height,sz:b.size,cut:cut,th:small(src,cut)};
    return tx(['it','im'],'readwrite',function(s){s('it').put(it);s('im').put({id:it.id,b:b})}).then(function(){M.items.unshift(it);persist()})})
  .then(function(){if(A!==ses)return;A.added++;A.i++;addShow()},
        function(){if(A!==ses)return;A.busy=false;addNote(FULL+'這一件還在畫面上，清出一些空間以後，再點一次類別。');$('#a-note').scrollIntoView({block:'nearest'})})}
function addSkip(){if(!A||!A.cur||A.busy)return;A.i++;addShow()}
function addEnd(){$('#a-work').hidden=true;$('#a-end').hidden=false;$('#a-x').hidden=true;$('#a-n').textContent=A.added?'放好了':'沒有放衣服';
  $('#a-sum').textContent=A.added?F('這次放進衣櫃 {0} 件',A.added):'這次沒有放衣服進衣櫃。';
  $('#a-bad').hidden=!A.bad;if(A.bad)$('#a-bad').textContent=F('有 {0} 張打不開（可能是 HEIC 格式），沒有放進來。可以先把它轉成 JPG，再選一次。',A.bad)}
(function(){var box=$('#a-cats');CATS.forEach(function(c){var b=el('button','',c[1]);b.dataset.c=c[0];b.onclick=function(){addSave(c[0])};box.appendChild(b)});
  var s=el('button','skip','這張不要');s.id='a-skip';s.onclick=addSkip;box.appendChild(s)})();
$('#a-x').onclick=function(){var n=A?A.added:0;back();if(n)toast(F('這次放進衣櫃 {0} 件',n))};$('#a-done').onclick=function(){back()};
R.add=function(){if(!A)back()};LEAVE.add=function(){A=null};

/* ---------- 一件衣服 ---------- */
var I=null;
function itemOpen(id){I=id;open('item')}
function change(fn){var it=itemOf(I);if(!it)return;var c=clone(it);fn(c);putItem(c).then(function(){if(top()==='item')itemDraw()},function(){toast(FULL)})}
function itemDraw(){var it=itemOf(I);if(!it)return;$('#i-t').textContent=catName(it.cat);
  var s=stats().it[it.id],td=M.wear[today()],worn=!!(td&&td.e.some(function(e){return e.k==='i'&&e.id===it.id}));
  $('#i-st').textContent=s?F('穿過 {0} 次，上次是 {1}',s.n,nice(s.last)):'還沒有記過穿這件。';$('#i-wear').hidden=worn;$('#i-worn').hidden=!worn;
  var box=$('#i-cats');box.textContent='';CATS.forEach(function(c){box.appendChild(chip(c[1],it.cat===c[0],function(){change(function(x){x.cat=c[0]})}))});
  box=$('#i-cols');box.textContent='';COLS.forEach(function(c){box.appendChild(chip(c[1],it.col===c[0],function(){change(function(x){x.col=c[0]})},null,c[2]))});
  box=$('#i-seas');box.textContent='';SEAS.forEach(function(c){var on=(it.sea||[]).indexOf(c[0])>=0;box.appendChild(chip(c[1],on,function(){change(function(x){x.sea=(x.sea||[]).filter(function(k){return k!==c[0]});if(!on)x.sea.push(c[0])})}))})}
R.item=function(){var it=itemOf(I);if(!it){back();return}$('#i-stage').className='stage'+(it.cut?'':' raw');setImg($('#i-img'),it);$('#i-name').value=it.n||'';unsure('#i-del','#i-sure');itemDraw()};
function saveName(){var it=itemOf(I);if(!it)return;var v=$('#i-name').value.trim();if(v===(it.n||''))return;var c=clone(it);c.n=v;putItem(c).catch(function(){toast(FULL)})}
LEAVE.item=saveName;$('#i-name').onchange=saveName;$('#i-ok').onclick=function(){back()};
function wear(entry,d,same){var r=dayRec(d);if(r.e.some(same))return Promise.resolve(false);r.e.push(entry);return saveDay(r).then(function(){return true})}
$('#i-wear').onclick=function(){var id=I;wear({k:'i',id:id},today(),function(e){return e.k==='i'&&e.id===id}).then(function(){itemDraw();toast('記好了：今天穿這件')},function(){toast(FULL)})};
$('#i-today').onclick=$('#f-today').onclick=function(){dayOpen(today())};
sure('#i-del','#i-sure','#i-no','#i-yes',function(){delItem(I).then(function(){back();toast('刪掉了')},function(){toast('沒有刪成功，再試一次')})});

/* ---------- 穿搭 ---------- */
var O=null;
function ocard(o,fn,on){var b=el('button','oc'+(on?' on':'')),im=el('img');im.alt='';im.src=o.th;b.appendChild(im);var t=el('b');if(o.n){t.textContent=o.n;t.setAttribute('data-raw','')}else t.textContent='沒取名字';b.appendChild(t);
  b.appendChild(el('span','',F('{0} 件',o.ps?o.ps.length:o.items.length)));if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.onclick=function(){fn(b)};return b}
R.outfits=function(){var n=M.items.length,k=M.outfits.length;$('#o-need').hidden=n>0;$('#o-can').hidden=!n;if(!n)return;$('#o-empty').hidden=k>0;$('#o-n').hidden=!k;$('#o-n').textContent=F('存了 {0} 套',k);
  var g=$('#o-list');g.textContent='';M.outfits.forEach(function(o){g.appendChild(ocard(o,function(){O=o.id;open('outfit')}))})};
$('#o-new').onclick=function(){B={id:null,ps:[],sel:-1};PK={mode:'new',cat:''};open('pick')};$('#o-rand').onclick=function(){RD.ps=null;open('rand')};

/* 穿搭板：預設位置（中心 x、y，最多佔多寬、多高），上衣在上、褲裙在下、鞋子最下面、外套和包包配件在旁邊 */
var POS={top:[.36,.22,.5,.32],pants:[.36,.62,.42,.42],skirt:[.36,.58,.44,.34],dress:[.36,.42,.5,.64],outer:[.78,.25,.4,.38],shoes:[.36,.925,.26,.13],bag:[.8,.6,.3,.24],acc:[.8,.86,.24,.16]};
var ORDER=['shoes','pants','skirt','dress','top','outer','bag','acc'];
var B=null;
function place(it,ps){var p=POS[it.cat]||POS.top,a=(it.w||1)/(it.h||1),k=0,z=0;ps.forEach(function(q){var o=itemOf(q.id);if(o&&o.cat===it.cat)k++;if(q.z>z)z=q.z});
  return{id:it.id,x:Math.min(.92,p[0]+k*.07),y:Math.min(.92,p[1]+k*.05),s:Math.min(p[2],p[3]*4/3*a),z:z+1}}
function layout(ids){var ps=[];ORDER.forEach(function(c){ids.forEach(function(id){var it=itemOf(id);if(it&&it.cat===c)ps.push(place(it,ps))})});return ps}
function putPc(d,p){d.style.left=p.x*100+'%';d.style.top=p.y*100+'%';d.style.width=p.s*100+'%';d.style.zIndex=p.z}
function drawBoard(box,ps,live){box.textContent='';ps.forEach(function(p,i){var it=itemOf(p.id);if(!it)return;var d=el('div','pc'+(live&&B.sel===i?' sel':''));d.dataset.i=i;putPc(d,p);var im=el('img');im.alt='';im.draggable=false;setImg(im,it);d.appendChild(im);box.appendChild(d)});
  if(!ps.length&&live)box.appendChild(el('p','hint','按下面的「加衣服」，挑幾件放上來。'))}
function loadIm(src){return new Promise(function(ok){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=src})}
function renderThumb(ps){var list=ps.slice().sort(function(a,b){return a.z-b.z});return Promise.all(list.map(function(p){var it=itemOf(p.id);return it?loadIm(it.th):null})).then(function(ims){
  var c=document.createElement('canvas');c.width=300;c.height=400;var x=c.getContext('2d');x.imageSmoothingQuality='high';
  ims.forEach(function(im,i){if(!im)return;var p=list[i],w=p.s*300,h=w*im.naturalHeight/im.naturalWidth;x.drawImage(im,p.x*300-w/2,p.y*400-h/2,w,h)});return c.toDataURL('image/webp',.85)})}
function pcEl(i){return $('#b-board .pc[data-i="'+i+'"]')}
function select(i){if(!B)return;B.sel=i;var z=0;B.ps.forEach(function(p){if(p.z>z)z=p.z});if(i>=0&&B.ps[i].z<z){B.ps[i].z=z+1}
  [].forEach.call($('#b-board').querySelectorAll('.pc'),function(d){var on=+d.dataset.i===i;d.classList.toggle('sel',on);if(on)d.style.zIndex=B.ps[i].z});boardCtl()}
function boardCtl(){var has=B&&B.sel>=0&&B.ps[B.sel];$('#b-minus').disabled=$('#b-plus').disabled=$('#b-rm').disabled=!has;$('#b-hint').textContent=B&&B.ps.length?'用手指拖可以移動，按 ＋ － 改大小。':'還沒有放衣服。'}
R.board=function(){if(!B){back();return}if(B.sel>=B.ps.length)B.sel=B.ps.length-1;if(B.sel<0&&B.ps.length)B.sel=B.ps.length-1;drawBoard($('#b-board'),B.ps,true);boardCtl()};
function clamp(v,a,b){return v<a?a:v>b?b:v}
(function(){var bb=$('#b-board'),ptr={},drag=null,pinch=null;
  function dist(){var k=Object.keys(ptr);return Math.hypot(ptr[k[0]].x-ptr[k[1]].x,ptr[k[0]].y-ptr[k[1]].y)||1}
  bb.addEventListener('pointerdown',function(e){if(!B)return;var t=e.target.closest?e.target.closest('.pc'):null,cnt=Object.keys(ptr).length;if(!t&&!cnt)return;e.preventDefault();
    if(t&&!cnt)select(+t.dataset.i);ptr[e.pointerId]={x:e.clientX,y:e.clientY};try{bb.setPointerCapture(e.pointerId)}catch(e2){}
    var p=B.ps[B.sel];if(!p)return;if(Object.keys(ptr).length===1){drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,px:p.x,py:p.y};pinch=null}else if(Object.keys(ptr).length===2){drag=null;pinch={d0:dist(),s0:p.s}}});
  bb.addEventListener('pointermove',function(e){if(!B||!ptr[e.pointerId])return;ptr[e.pointerId]={x:e.clientX,y:e.clientY};var p=B.ps[B.sel],d=pcEl(B.sel);if(!p||!d)return;
    if(pinch&&Object.keys(ptr).length>=2){p.s=clamp(pinch.s0*dist()/pinch.d0,.08,1.3)}
    else if(drag&&drag.id===e.pointerId){var r=bb.getBoundingClientRect();p.x=clamp(drag.px+(e.clientX-drag.x0)/r.width,.03,.97);p.y=clamp(drag.py+(e.clientY-drag.y0)/r.height,.03,.97)}putPc(d,p)});
  function up(e){if(!ptr[e.pointerId])return;delete ptr[e.pointerId];pinch=null;drag=null;var k=Object.keys(ptr),p=B&&B.ps[B.sel];if(k.length===1&&p)drag={id:+k[0],x0:ptr[k[0]].x,y0:ptr[k[0]].y,px:p.x,py:p.y}}
  bb.addEventListener('pointerup',up);bb.addEventListener('pointercancel',up)})();
function size(k){var p=B&&B.ps[B.sel];if(!p)return;p.s=clamp(p.s*k,.08,1.3);putPc(pcEl(B.sel),p)}
$('#b-minus').onclick=function(){size(1/1.15)};$('#b-plus').onclick=function(){size(1.15)};
$('#b-rm').onclick=function(){if(!B||B.sel<0)return;B.ps.splice(B.sel,1);B.sel=B.ps.length-1;R.board()};
$('#b-add').onclick=function(){PK={mode:'board',cat:''};open('pick')};$('#b-x').onclick=function(){back()};LEAVE.board=function(){B=null};
$('#b-save').onclick=function(){if(!B)return;if(!B.ps.length){toast('先放至少一件衣服，才能存');return}var b=B,old=b.id&&outfitOf(b.id);
  renderThumb(b.ps).then(function(th){var o={id:b.id||uid(),n:old?old.n:'',ps:clone(b.ps),th:th,t:old?old.t:Date.now()};return putOutfit(o).then(function(){return o})})
  .then(function(o){O=o.id;stack.pop();B=null;if(top()!=='outfit')stack.push('outfit');paint();toast('存起來了')},function(){toast(FULL+'穿搭板還在，清出一些空間以後再按一次。')})};

/* 存好的一套 */
R.outfit=function(){var o=outfitOf(O);if(!o){back();return}drawBoard($('#f-board'),o.ps,false);$('#f-name').value=o.n||'';unsure('#f-del','#f-sure');
  var s=stats().of[o.id],td=M.wear[today()],worn=!!(td&&td.e.some(function(e){return e.k==='o'&&e.id===o.id}));
  $('#f-st').textContent=s?F('穿過 {0} 次，上次是 {1}',s.n,nice(s.last)):'還沒有記過穿這套。';$('#f-wear').hidden=worn;$('#f-worn').hidden=!worn};
function saveOName(){var o=outfitOf(O);if(!o)return;var v=$('#f-name').value.trim();if(v===(o.n||''))return;var c=clone(o);c.n=v;putOutfit(c).catch(function(){toast(FULL)})}
LEAVE.outfit=saveOName;$('#f-name').onchange=saveOName;$('#f-ok').onclick=function(){back()};
$('#f-wear').onclick=function(){saveOName();var o=outfitOf(O);if(!o)return;wear({k:'o',id:o.id,n:$('#f-name').value.trim(),items:o.ps.map(function(p){return p.id}),th:o.th},today(),function(e){return e.k==='o'&&e.id===o.id})
  .then(function(){R.outfit();toast('記好了：今天穿這套')},function(){toast(FULL)})};
$('#f-edit').onclick=function(){saveOName();var o=outfitOf(O);if(!o)return;B={id:o.id,ps:clone(o.ps),sel:-1};open('board')};
sure('#f-del','#f-sure','#f-no','#f-yes',function(){delOutfit(O).then(function(){O=null;back();toast('刪掉了')},function(){toast('沒有刪成功，再試一次')})});

/* ---------- 選衣服（放到穿搭板，或記到某一天） ---------- */
var PK=null;
R.pick=function(){if(!PK||(PK.mode!=='day'&&!B)){back();return}var day=PK.mode==='day',cnt={};M.items.forEach(function(x){cnt[x.cat]=(cnt[x.cat]||0)+1});
  $('#p-t').textContent=day?'這一天穿了什麼':'選衣服';
  var box=$('#p-cats');box.textContent='';if(PK.cat&&PK.cat!=='@'&&!cnt[PK.cat])PK.cat='';if(PK.cat==='@'&&!(day&&M.outfits.length))PK.cat='';
  box.appendChild(chip('全部',!PK.cat,function(){PK.cat='';R.pick()}));
  if(day&&M.outfits.length)box.appendChild(chip('存好的穿搭',PK.cat==='@',function(){PK.cat='@';R.pick()}));
  CATS.forEach(function(c){if(cnt[c[0]])box.appendChild(chip(c[1],PK.cat===c[0],function(){PK.cat=c[0];R.pick()}))});
  var g=$('#p-grid'),og=$('#p-ofs'),rec=day?dayRec(PK.d):null;g.textContent='';og.textContent='';g.hidden=PK.cat==='@';og.hidden=PK.cat!=='@';
  if(PK.cat==='@'){M.outfits.forEach(function(o){og.appendChild(ocard(o,function(b){pickOutfit(o,b)},rec.e.some(function(e){return e.k==='o'&&e.id===o.id})))});$('#p-none').hidden=true;return}
  var list=M.items.filter(function(x){return!PK.cat||x.cat===PK.cat});$('#p-none').hidden=list.length>0;
  list.forEach(function(x){var on=day?rec.e.some(function(e){return e.k==='i'&&e.id===x.id}):B.ps.some(function(p){return p.id===x.id});g.appendChild(cell(x,function(b){pickItem(x,b)},on))})};
function mark(b,on){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')}
function pickItem(it,b){if(PK.mode==='day'){var r=dayRec(PK.d),n=r.e.length;r.e=r.e.filter(function(e){return!(e.k==='i'&&e.id===it.id)});var on=r.e.length===n;if(on)r.e.push({k:'i',id:it.id});
    saveDay(r).then(function(){mark(b,on)},function(){toast(FULL)});return}
  var i=-1;B.ps.forEach(function(p,k){if(p.id===it.id)i=k});if(i>=0){B.ps.splice(i,1);B.sel=B.ps.length-1;mark(b,false)}else{B.ps.push(place(it,B.ps));B.sel=B.ps.length-1;mark(b,true)}}
function pickOutfit(o,b){var r=dayRec(PK.d),n=r.e.length;r.e=r.e.filter(function(e){return!(e.k==='o'&&e.id===o.id)});var on=r.e.length===n;if(on)r.e.push({k:'o',id:o.id,n:o.n||'',items:o.ps.map(function(p){return p.id}),th:o.th});
  saveDay(r).then(function(){mark(b,on)},function(){toast(FULL)})}
$('#p-ok').onclick=$('#p-ok2').onclick=function(){if(PK&&PK.mode==='new'){PK=null;swap('board')}else back()};
LEAVE.pick=function(){if(PK&&PK.mode==='new'&&top()!=='board')B=null};

/* ---------- 月曆 ---------- */
var cur=new Date();cur.setDate(1);
function firstThumb(r){for(var i=0;i<r.e.length;i++){var e=r.e[i];if(e.k==='o')return{src:e.th,raw:false};var it=itemOf(e.id);if(it)return{src:it.th,raw:!it.cut}}return null}
R.cal=function(){var y=cur.getFullYear(),m=cur.getMonth(),td=today(),now=new Date(),n=0;
  $('#m-t').textContent=new Intl.DateTimeFormat(LOC,{year:'numeric',month:'long'}).format(cur);$('#m-n').disabled=y>now.getFullYear()||(y===now.getFullYear()&&m>=now.getMonth());
  if(!$('#m-w').firstChild){for(var i=0;i<7;i++)$('#m-w').appendChild(el('span','',new Intl.DateTimeFormat(LOC,{weekday:'narrow'}).format(new Date(2026,10,1+i))))}
  var g=$('#m-g');g.textContent='';for(i=0;i<new Date(y,m,1).getDay();i++)g.appendChild(el('i'));
  var days=new Date(y,m+1,0).getDate();
  for(var d=1;d<=days;d++){(function(d){var key=y+'-'+pad(m+1)+'-'+pad(d),bt=el('button'),r=M.wear[key],t=r&&firstThumb(r);bt.appendChild(el('span','',String(d)));bt.setAttribute('data-raw','');bt.dataset.d=key;
    bt.setAttribute('aria-label',nice(key)+(r?' ✓':''));if(r){n++;bt.className='has';if(t){var im=el('img');im.alt='';im.src=t.src;bt.appendChild(im)}}if(key===td)bt.className+=' now';if(key>td)bt.disabled=true;
    bt.onclick=function(){dayOpen(key)};g.appendChild(bt)})(d)}
  $('#m-s').textContent=n?F('這個月有 {0} 天記了穿什麼',n):'這個月還沒有記。';$('#m-today').textContent=M.wear[td]?'看今天穿什麼':'記今天穿什麼'};
$('#m-p').onclick=function(){cur.setMonth(cur.getMonth()-1);R.cal()};$('#m-n').onclick=function(){cur.setMonth(cur.getMonth()+1);R.cal()};$('#m-today').onclick=function(){dayOpen(today())};

/* ---------- 某一天 ---------- */
var D=null;
function dayOpen(d){D=d;open('day')}
R.day=function(){var r=M.wear[D],list=$('#d-list');$('#d-t').textContent=nice(D,{month:'long',day:'numeric',weekday:'short'});list.textContent='';unsure('#d-clr','#d-sure');
  var es=r?r.e:[];$('#d-none').hidden=es.length>0;$('#d-clr').hidden=!es.length;$('#d-add').textContent=es.length?'再加衣服或穿搭':'加衣服或穿搭';
  if(!M.items.length){$('#d-none').hidden=false;$('#d-none').textContent='衣櫃裡還沒有衣服。先到「衣櫃」放幾件，再來記。';$('#d-add').hidden=true}else{$('#d-none').textContent='這一天還沒有記穿什麼。';$('#d-add').hidden=false}
  es.forEach(function(e,i){var row=el('div','it'),tx=el('span','tx'),it=e.k==='i'?itemOf(e.id):null;if(e.k==='i'&&!it)return;
    row.appendChild(thumb(it?it.th:e.th,it&&!it.cut));
    if(it){tx.appendChild(label(it));if(it.n)tx.appendChild(el('span','',catName(it.cat)))}
    else{var b=el('b');if(e.n){b.textContent=e.n;b.setAttribute('data-raw','')}else b.textContent='一套穿搭';tx.appendChild(b);tx.appendChild(el('span','',F('{0} 件',e.items.length)))}
    row.appendChild(tx);var rm=el('button','rm','拿掉');rm.onclick=function(){var c=dayRec(D);c.e.splice(i,1);saveDay(c).then(R.day,function(){toast('沒有拿掉，再試一次')})};row.appendChild(rm);list.appendChild(row)})};
$('#d-ok').onclick=function(){back()};$('#d-add').onclick=function(){PK={mode:'day',d:D,cat:''};open('pick')};
sure('#d-clr','#d-sure','#d-no','#d-yes',function(){saveDay({d:D,e:[]}).then(function(){R.day();toast('清掉了')},function(){toast('沒有清掉，再試一次')})});

/* ---------- 很久沒穿：只列事實，最久的排最上面 ---------- */
function idleList(){var s=stats().it;return M.items.map(function(it){return{it:it,last:s[it.id]?s[it.id].last:''}}).sort(function(a,b){
  if(!a.last!==!b.last)return a.last?1:-1;if(!a.last)return a.it.t-b.it.t;return a.last<b.last?-1:a.last>b.last?1:a.it.t-b.it.t})}
R.idle=function(){var list=$('#l-list');list.textContent='';$('#l-how').textContent=M.items.length?'最久沒穿的排在最上面。點一件可以看它。':'衣櫃還是空的。先到「衣櫃」放幾件衣服。';
  idleList().forEach(function(x){var it=x.it,row=el('button','it'),tx=el('span','tx');row.dataset.id=it.id;row.appendChild(thumb(it.th,!it.cut));tx.appendChild(label(it));
    var n=x.last?ago(x.last):ago(ymd(new Date(it.t)));
    tx.appendChild(el('span','',x.last?(n?F('上次穿是 {0}（{1} 天前）',nice(x.last),n):'今天穿過'):(n?F('還沒穿過。{0} 天前放進衣櫃',n):'還沒穿過。今天放進衣櫃')));
    row.appendChild(tx);row.onclick=function(){itemOpen(it.id)};list.appendChild(row)})};
$('#l-ok').onclick=function(){back()};

/* ---------- 隨機配一套：每個選到的類別隨機抽一件。不是建議 ---------- */
var RD={cats:null,ps:null};
R.rand=function(){var cnt={};M.items.forEach(function(x){cnt[x.cat]=1});var have=CATS.filter(function(c){return cnt[c[0]]}).map(function(c){return c[0]});
  if(!RD.cats){RD.cats=['top',cnt.pants?'pants':'skirt','shoes'].filter(function(c){return cnt[c]});if(!RD.cats.length)RD.cats=have.slice(0,2)}
  RD.cats=RD.cats.filter(function(c){return cnt[c]});
  var box=$('#r-cats');box.textContent='';CATS.forEach(function(c){if(!cnt[c[0]])return;var on=RD.cats.indexOf(c[0])>=0;box.appendChild(chip(c[1],on,function(){if(on)RD.cats=RD.cats.filter(function(k){return k!==c[0]});else RD.cats.push(c[0]);R.rand()}))});
  if(RD.ps)RD.ps=RD.ps.filter(function(p){return itemOf(p.id)});if(RD.ps&&!RD.ps.length)RD.ps=null;
  $('#r-out').hidden=!RD.ps;$('#r-go').textContent=RD.ps?'再抽一次':'隨機抽一套';if(RD.ps)drawBoard($('#r-board'),RD.ps,false)};
$('#r-go').onclick=function(){if(!RD.cats||!RD.cats.length){toast('先選至少一個類別');return}
  var ids=RD.cats.map(function(c){var l=M.items.filter(function(x){return x.cat===c});return l[Math.floor(Math.random()*l.length)].id});RD.ps=layout(ids);R.rand();$('#r-out').scrollIntoView({block:'nearest'})};
$('#r-use').onclick=function(){if(!RD.ps)return;B={id:null,ps:clone(RD.ps),sel:-1};swap('board')};$('#r-ok').onclick=function(){back()};

/* ---------- 設定 ---------- */
R.set=function(){unsure('#s-del','#s-sure');var n=0;M.items.forEach(function(x){n+=(x.sz||0)+x.th.length});M.outfits.forEach(function(o){n+=o.th.length});
  $('#s-use').textContent=F('一共 {0} 件衣服、{1} 套穿搭，用了 {2} MB',M.items.length,M.outfits.length,(n/1048576).toFixed(n<10485760?1:0));
  $('#s-del').hidden=!(M.items.length||M.outfits.length||Object.keys(M.wear).length)};
$('#s-ok').onclick=function(){back()};
sure('#s-del','#s-sure','#s-no','#s-yes',function(){clearAll().then(function(){CF={cat:'',col:'',sea:'',more:false};RD={cats:null,ps:null};tab('closet');toast('全部刪掉了')},function(){toast('沒有刪成功，再試一次')})});

$('#ver').textContent=$('#ver2').textContent=VER;if(L)L.picker($('#lgs'));
window.__yg={M:function(){return M},view:top,stack:function(){return stack.slice()},tab:tab,open:open,back:back,add:addStart,A:function(){return A},B:function(){return B},itemOpen:itemOpen,dayOpen:dayOpen,
  stats:stats,idleList:idleList,layout:layout,saveDay:saveDay,dayRec:dayRec,urlOf:urlOf,paint:paint,rand:function(){return RD},
  outfitOpen:function(id){O=id;open('outfit')},ready:load().then(function(){paint()},function(){dbBad=true;paint()})};
})();
