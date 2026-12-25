(function(){
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';';});};
var B=window.AndroidBridge||null,APP=!!B;
var SHARE='https://quackchen-art.github.io/pingan-qifu-site/qinqi/?openExternalBrowser=1',VER='12252234';
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
function T(id){return TERMS[id]||['','',''];}
/* ── 存檔：kin=[{id,p人,f跟著誰叫,d說明,n名字,c自己家的叫法,r排行,img照片,rec錄音,x今年不會見到,ok叫過了}] ── */
var KEY='qinqi1',mem=null;
function uid(){return Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function norm(k){k.id=k.id||uid();k.n=String(k.n||'').slice(0,12);k.c=String(k.c||'').slice(0,8);k.r=+k.r||0;return k;}
function load(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))||null;}catch(e){}
  if(!mem||!Array.isArray(mem.kin))mem={kin:[]};mem.kin=mem.kin.filter(function(k){return k&&N[k.p]&&mainTerm(N[k.p]);}).map(norm);mem.set=Object.assign({sex:'',fs:1,py:'both',seen:0,best:{}},mem.set||{});return mem;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem));return true;}catch(e){return false;}}
function fileUrl(n){return !n?'':/^data:/.test(n)?n:'it/'+n;}
/* ── 聲音。App 裡先把檔案讀成 blob 再播，最穩；網頁直接播 ── */
var au=new Audio(),onBtn=null,cache={},tok=0,seqOn=null;
function src(q){   // q={id} 內建音檔，或 {file} 家人錄的
  var u=q.file?fileUrl(q.file):'a/'+q.id+'.mp3';
  if(!APP)return u+(q.file?'':'?'+VER);
  if(cache[u])return cache[u];
  return fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){return cache[u]=URL.createObjectURL(b);});
}
function off(){if(onBtn)onBtn.classList.remove('on');onBtn=null;}
function stop(){tok++;au.pause();off();seqOn=null;}
/* 依序播放；list=[{id|file,slow}]；done 在播完時呼叫 */
function seq(list,btn,done){
  stop();var my=tok,i=0;onBtn=btn||null;if(btn)btn.classList.add('on');
  function next(){if(my!=tok)return;if(i>=list.length){off();seqOn=null;if(done)done();return;}
    var q=list[i++],s=src(q),go=function(u){if(my!=tok)return;au.src=u;au.defaultPlaybackRate=au.playbackRate=q.slow?0.7:1;var r=au.play();if(r&&r.catch)r.catch(function(e){if(my!=tok||(e&&e.name=='AbortError'))return;fail();});};
    if(typeof s=='string')go(s);else s.then(go,fail);}
  function fail(){if(my!=tok)return;stop();toast(APP?'聲音播不出來。請看一下手機音量。':'聲音沒出來。請確認網路有通，手機沒有關靜音。');}
  seqOn=function(){setTimeout(next,list[i-1]&&list[i-1].gap||120);};next();
}
au.addEventListener('ended',function(){if(seqOn)seqOn();});
function play(id,btn,slow){seq([{id:id,slow:slow}],btn);}
var tt;function toast(s){var e=$('#live');e.textContent=s;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true;},3800);}
/* ── 讀音顯示 ── */
function read(t,inline){var p=load().set.py;if(inline)return p=='tl'?t[1]:t[2];return(p!='tl'?'<span class="zy">'+t[2]+'</span>':'')+(p!='zy'?'<span class="tl">'+t[1]+'</span>':'');}
/* ── 換頁 ── */
var view='find',VS=['find','home','sheet','quiz'];
function go(v){view=v;stop();VS.forEach(function(x){$('#v-'+x).hidden=x!=v;});$$('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v==(v=='sheet'?'home':v));});
  ({find:drawFind,home:drawHome,sheet:drawSheet,quiz:drawQuizHome})[v]();window.scrollTo(0,0);}
$$('nav button').forEach(function(b){b.onclick=function(){go(b.dataset.v);};});
/* ── 查稱呼 ── */
var path=[],openG=-1,rk=0;
function trail(){return '他是'+(path.length?'我的 '+path.map(function(s){return'<b>'+STEP[s]+'</b>';}).join(' 的 '):'我的誰？請按：');}
function pathText(){return path.map(function(s){return STEP[s];}).join('的');}
function sexBtns(){return '<div class="chips"><button data-sex="m">我是男生</button><button data-sex="f">我是女生</button></div>';}
/* 他怎麼叫我 */
function backHtml(id){
  var b=BACK[id],sx=load().set.sex;if(!b)return'';
  if(!b[1])return '<b>他怎麼叫您</b>：多半直接叫您名字。';
  if(!sx&&String(b[1])!=String(b[2]))return '<b>他怎麼叫您？</b>先告訴我：'+sexBtns();
  var ids=[].concat(sx=='f'?b[2]:b[1]),btn=ids.map(function(i){return'<button class="sm" data-play="'+i+'">'+SPK+T(i)[0]+'　'+read(T(i),1)+'</button>';});
  if(ids.length>1)return '<b>他怎麼叫您</b>：您比他爸爸大，叫 '+btn[0]+'；比他爸爸小，叫 '+btn[1];
  return b[0]=='c'?'<b>他怎麼叫您</b>：'+btn[0]:'<b>他怎麼叫您</b>：當面叫名字；跟別人介紹您時說 '+btn[0];
}
/* 一張紅紙。o={p,f,d,r}；f＝跟著另一半叫 */
function card(o){
  var id=o.p,p=N[id];if(id=='ME')return '<div class="who" style="border-radius:14px;margin:14px 0 0"><b>就是您自己</b></div>';
  var rs=ranksFor(id),m=rankTerm(id,o.r),t=T(m),byName=!p.call,h='',wh=o.d||p.who;
  var age=/^[TP][BS]1$/.test(id)?'比您大的，':/^[TP][BS]2$/.test(id)?'比您小的，':'';
  h+='<button class="chun pop" data-play="'+m+'"><span class="lab">'+age+(byName?'跟別人介紹時說':o.f?'跟著'+STEP[o.f]+'叫':'當面叫')+'</span><span class="big l'+t[0].length+'">'+t[0]+'</span>'+read(t)+'<span class="hear">'+SPK+'聽台語</span></button><div class="who">';
  if(rs.length)h+='<p class="kv">他排行第幾？</p><div class="chips rk n'+rs.length+'" data-rk="'+id+'">'+rs.map(function(r){return'<button data-r="'+r[0]+'" aria-pressed="'+(r[0]==(o.r||0))+'">'+r[1]+'</button>';}).join('')+'</div>';
  if(byName)h+='<p class="kv">當面叫名字就好。</p>';
  var ex=[];if(p.call&&p.ref&&p.ref!=p.call&&!o.f)ex.push(['跟別人介紹時說',p.ref]);if(p.also)ex.push([p.also=='bou'?'也可以說':'兩人互相是',p.also]);
  ex.forEach(function(e){h+='<p class="kv">'+e[0]+' <button class="sm" data-play="'+e[1]+'">'+SPK+T(e[1])[0]+'　'+read(T(e[1]),1)+'</button></p>';});
  if(!o.f)h+='<div class="kv">'+backHtml(id)+'</div>';
  if(p.tip&&!o.f)h+='<p class="kv">'+p.tip+'</p>';
  h+='<p class="kv sub">國語：'+p.zh+(o.f?'':(degText(id)?'，'+degText(id):''))+'<br>'+wh+'</p>';
  h+='<div class="row"><button class="btn" data-add="'+esc(JSON.stringify({p:id,f:o.f||'',d:o.f?wh:'',r:o.r||0}))+'">存這個人</button><button class="btn alt" data-slow="'+m+'">慢慢念</button><button class="btn alt" data-one="'+esc(JSON.stringify([m,wh,byName?'跟別人介紹時說':'當面叫']))+'">做成圖傳出去</button></div></div>';
  return h;
}
function drawFind(){
  var r=find(path),h='';
  h+='<p class="trail" aria-live="polite">'+trail()+'</p><div class="steps">'+['f','m','h','w','ob','yb','os','ys','s','d'].map(function(s){return'<button data-s="'+s+'"'+(canStep(path,s)?'':' disabled')+'>'+STEP[s]+'</button>';}).join('')+'</div>';
  if(path.length){
    h+='<div class="undo"><button data-u="1">← 退一步</button><button data-u="0">從頭來</button></div>';
    if(r.length>1)h+='<p style="margin-top:14px">'+(r.length==2&&/^[TP][BS][12]$/.test(r[0].id)?'看他比您大還是小：':r.length==2&&r[0].id=='FCMo'?'看他比您爸爸大還是小：':'可能是這幾位，看您要找哪一位：')+'</p>';
    r.forEach(function(x){h+=card({p:x.id,f:x.follow,d:x.follow?pathText():'',r:rk});});
  }
  h+='<h2>不想一步步選？直接找</h2>'+GROUPS.map(function(g,i){return'<details data-g="'+i+'"'+(openG==i?' open':'')+'><summary>'+g[0]+'</summary>'+g[1].map(function(id){var p=N[id],t=T(mainTerm(p));
    return'<div class="li"><button class="a" data-show="'+id+'"><small>'+p.who+(p.zh==p.who?'':'（'+p.zh+'）')+'</small><b>'+t[0]+'</b><i>'+read(t,1)+'</i></button><button class="p" data-play="'+mainTerm(p)+'" aria-label="聽 '+t[0]+'">'+SPK+'</button></div>';}).join('')+'</details>';}).join('');
  h+='<button class="btn alt wide" style="margin-top:10px" data-table="1">整張稱呼表，存圖傳家人</button>';
  h+='<h2>見面說一句</h2><div class="list">'+PHRASES.map(function(p){return'<div class="li"><button class="a" data-play="'+p[0]+'"><b>'+p[1]+'</b><small>'+read([0,p[2],p[3]],1)+'　'+(PH[p[0]]||'')+'</small></button><button class="p" data-play="'+p[0]+'" aria-label="聽 '+p[1]+'">'+SPK+'</button></div>';}).join('')+'</div>';
  if(!APP)h+='<div class="row" style="margin-top:18px"><button class="btn red" data-share="1">把這個網頁傳給家人</button></div>';
  $('#v-find').innerHTML=h;
}
var PH={'p-kionghi':'','p-huat':'','p-sinni':'','p-tsiah':'吃飽了嗎','p-kiukian':'好久不見','p-khong':'祝長輩活到一百二十歲','p-pingan':'','p-tosia':'謝謝','p-tsiokku':'好久沒看到您了','p-tuahan':'跟小孩說：快快長大','p-inglai':'有空再來坐','p-tngkhi':'我要回去了','p-jui':''};
$('#v-find').addEventListener('toggle',function(e){var g=e.target.dataset&&e.target.dataset.g;if(g==null)return;if(e.target.open)openG=+g;else if(openG==+g)openG=-1;},true);
/* ── 全頁點擊 ── */
var shown=null;
document.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.s){path.push(d.s);rk=0;drawFind();var r=find(path);if(r.length==1&&r[0].id!='ME'){var c=$('#v-find .chun');play(mainTerm(N[r[0].id]),c);c.scrollIntoView({block:'nearest'});}return;}
  if(d.u){stop();rk=0;if(d.u=='1')path.pop();else path=[];drawFind();return;}
  if(d.r&&b.parentNode.dataset.rk){var id=b.parentNode.dataset.rk;
    if(b.closest('#dlg')){if(shown){shown.r=+d.r;$('#cardbox').innerHTML=card(shown);play(rankTerm(id,+d.r),$('#cardbox .chun'));}}
    else{rk=+d.r;drawFind();var cs=$$('#v-find .chun'),ix=find(path).map(function(x){return x.id;}).indexOf(id);play(rankTerm(id,rk),cs[ix]);}return;}
  if(d.sex){load().set.sex=d.sex;save();if(shown&&$('#cardbox'))$('#cardbox').innerHTML=card(shown);else if($('#setbox'))settings();else if(view=='find')drawFind();else if(view=='sheet')drawSheet();return;}
  if(d.play){if(b.classList.contains('on'))return stop();return play(d.play,b);}
  if(d.slow)return play(d.slow,null,true);
  if(d.show){shown={p:d.show,r:0};dlg('<h2>'+N[d.show].who+'</h2><div id="cardbox">'+card(shown)+'</div><div class="row"><button class="btn alt" data-x="1">關閉</button></div>');play(mainTerm(N[d.show]),$('#dlg .chun'));return;}
  if(d.add)return edit(null,JSON.parse(d.add));
  if(d.one){var o=JSON.parse(d.one),t=T(o[0]);return pic(C.one({who:o[1],lab:o[2],han:t[0],zy:t[2],tl:t[1]}),'傳給家人',o[1]+'，台語叫「'+t[0]+'」');}
  if(d.table)return tableDlg();
  if(d.tb)return pic(C.sheet(TABS[+d.tb][0],tableRows(+d.tb)),TABS[+d.tb][0],'過年回家，台語這樣叫');
  if(d.kin)return playKin(kinBy(d.kin),b);
  if(d.ed)return edit(kinBy(d.ed));
  if(d.share)return sharePage();
  if(d.go)return go(d.go);
  if(d.set)return setOpt(d.set,d.val);
  if(d.x)closeDlg();
});
$('#gear').onclick=function(){settings();};
/* ── 彈窗 ── */
var back=null,onClose=null;
function dlg(h){$('#live').hidden=true;if(!$('.dlg'))back=document.activeElement;$('#dlg').innerHTML='<div class="dlg"><div class="box" role="dialog" aria-modal="true">'+h+'</div></div>';document.body.style.overflow='hidden';var f=$('.box h2');if(f){f.tabIndex=-1;f.focus({preventScroll:true});}}
function closeDlg(){var c=onClose;onClose=null;shown=null;$('#dlg').innerHTML='';document.body.style.overflow='';if(back&&document.contains(back))back.focus({preventScroll:true});back=null;if(c)c();}
document.addEventListener('keydown',function(e){if(e.key=='Escape')window.__back();});
$('#dlg').addEventListener('click',function(e){if(e.target.classList.contains('dlg')&&!$('.box input[type=text]')){stop();closeDlg();}});
window.__back=function(){if($('.dlg')){stop();closeDlg();return true;}if($('.rev')){endReview();return true;}if(view=='sheet'){go('home');return true;}if(view=='quiz'&&Q){Q=null;drawQuizHome();return true;}if(view!='find'){go('find');return true;}if(path.length){stop();path.pop();rk=0;drawFind();window.scrollTo(0,0);return true;}return false;};
window.__stop=function(){stop();if($('.rev'))pauseReview();};
/* ── 我家的人 ── */
function kinBy(id){return load().kin.filter(function(k){return k.id==id;})[0];}
function sorted(){return load().kin.map(function(k,i){return[k,i];}).sort(function(a,b){return gen(b[0].p)-gen(a[0].p)||a[1]-b[1];}).map(function(x){return x[0];});}
function kinName(k){return k.n||(k.c||kinTerm(k)[0]);}
function kinTerm(k){return T(rankTerm(k.p,k.r));}
function kinCall(k){return k.c||kinTerm(k)[0];}
function kinRead(k){return k.c?(k.rec?'家裡錄的':'我們家的叫法'):read(kinTerm(k),1);}
function kinSnd(k){return k.rec?{file:k.rec}:{id:rankTerm(k.p,k.r)};}
/* 晚輩、弟妹：當面叫名字，稱呼是跟別人介紹時用的 */
function byName(k){return !N[k.p].call&&!k.c;}
function kinWho(k){return k.d||N[k.p].who;}
function face(k,c){return k.img?'<span class="ph" style="background-image:url('+fileUrl(k.img)+')"></span>':'<span class="ph">'+esc(kinName(k).slice(-1))+'</span>';}
function drawHome(){
  var L=sorted(),h='',imp=APP?'<button class="btn alt" id="rsb">':'<label class="btn alt">',imp2=APP?'</button>':'<input type="file" id="rs" accept=".json,application/json" hidden></label>';
  if(!L.length)h='<div class="empty"><h2 style="margin-top:0">先存幾位過年會見到的人</h2><p>存好以後，點照片就聽到台語怎麼叫，小孩也會用。</p><ol><li>按下面的「加一個人」</li><li>選他和您的關係</li><li>按「存這個人」，放照片、寫名字</li></ol><button class="btn wide" data-go="find">＋ 加一個人</button></div><div class="row">'+imp+'我有備份檔，讀回來'+imp2+'</div>';
  else h='<button class="btn red wide" data-go="sheet" style="min-height:64px;font-size:2.1rem">過年小抄：見面怎麼叫</button><p class="sub" style="margin-top:10px">點照片，聽台語怎麼叫。</p><div class="wall">'+L.map(function(k){return'<div class="kin"><button class="t" data-kin="'+k.id+'">'+face(k)+'<span class="nm">'+esc(kinName(k))+'</span><span class="cl">'+esc(kinCall(k))+'<small>'+(k.rec&&!k.c?'🎙 ':'')+kinRead(k)+'</small></span></button><button class="ed" data-ed="'+k.id+'" aria-label="修改 '+esc(kinName(k))+'">修改'+(APP&&!k.rec?'、錄音':'')+'</button></div>';}).join('')+'</div>'
    +'<div class="row" style="margin-top:16px"><button class="btn" data-go="find">＋ 加一個人</button><button class="btn alt" id="mk">做成圖卡傳家人</button></div><div class="row"><button class="btn alt" id="bk">備份成檔案</button>'+imp+'讀回備份'+imp2+'</div><p class="sub" style="margin-top:8px">'+(APP?'換手機或移除 App，這裡的人會不見。備份檔可以存到雲端硬碟或傳給自己。':'清除瀏覽器資料或換手機，這裡的人會不見，存好後備份一份比較安心。')+'</p>';
  $('#v-home').innerHTML=h;
  if($('#mk'))$('#mk').onclick=function(){wallPic(sorted());};if($('#bk'))$('#bk').onclick=backup;if($('#rs'))$('#rs').onchange=restoreWeb;if($('#rsb'))$('#rsb').onclick=function(){B.importBackup();};
}
function wallPic(L){pic(C.wall(L.map(function(k){return byName(k)?{name:kinName(k),call:'叫名字',read:'介紹時說「'+kinTerm(k)[0]+'」',img:fileUrl(k.img)}:{name:kinName(k),call:kinCall(k),read:kinRead(k),img:fileUrl(k.img)};}),'過年這樣叫'),'過年這樣叫','過年回家，台語這樣叫',L.length>12?'一張圖最多放 12 位，這是前 12 位。':'');}
function playKin(k,b){if(b.classList.contains('on'))return stop();if(k.c&&!k.rec)toast('你們家叫「'+k.c+'」，現在念的是一般的叫法。'+(APP?'可以按「修改」錄家裡人念的。':''));seq([kinSnd(k)],b);}
/* 新增、修改。草稿先存起來：相機打開時手機可能把 App 關掉 */
var ed=null;
function edit(k,nw){
  stop();onClose=null;
  ed=k?{k:Object.assign({},k),old:k}:{k:norm({p:nw.p,f:nw.f,d:nw.d,r:nw.r,n:'',c:'',img:'',rec:''}),old:null};drawEdit();
}
function drawEdit(){
  var k=ed.k,rs=ranksFor(k.p),t=kinTerm(k);
  dlg('<h2>'+(ed.old?'修改':'存到我家的人')+'</h2><p>'+kinWho(k)+'，台語「<b id="kt">'+t[0]+'</b>」</p>'
   +(rs.length?'<div class="f">他排行第幾？</div><div class="chips rk n'+rs.length+'" id="kr">'+rs.map(function(r){return'<button data-kr="'+r[0]+'" aria-pressed="'+(r[0]==k.r)+'" style="background-color:'+(r[0]==k.r?'':'var(--mint)')+'">'+r[1]+'</button>';}).join('')+'</div>':'')
   +'<div class="pr"><div class="pv ph" id="pv"></div><div style="flex:1;min-width:0">'+(APP?'<button class="btn alt wide" id="pc">拍照</button><button class="btn alt wide" id="pp" style="margin-top:8px">選照片</button>':'<label class="btn alt wide">放照片<input type="file" id="pf" accept="image/*" hidden></label>')+'<button class="lnk" id="pd" hidden>拿掉照片</button></div></div>'
   +'<label class="f" for="kn">名字或怎麼認</label><input type="text" id="kn" maxlength="12" autocomplete="off" placeholder="例如：台中'+t[0].slice(0,3)+'">'
   +'<label class="f" for="kc">我們家的叫法不一樣（可以不寫）</label><input type="text" id="kc" maxlength="8" autocomplete="off" placeholder="'+t[0]+'">'
   +(APP?'<div class="f">錄家裡人念的（可以不錄）</div><div class="recbox" id="rb"></div>':'')
   +'<div class="row"><button class="btn" id="ok">存起來</button><button class="btn alt" data-x="1">取消</button></div>'+(ed.old?'<div style="text-align:center"><button class="lnk" id="rm" style="color:var(--red2)">刪掉這個人</button></div>':''));
  onClose=function(){dropNew();ed=null;try{localStorage.removeItem('qinqi_draft');}catch(e){}};
  $('#kn').value=k.n||'';$('#kc').value=k.c||'';
  function keep(){k.n=$('#kn').value.trim();k.c=$('#kc').value.trim();}
  $('#kn').oninput=$('#kc').oninput=keep;
  $$('#kr button').forEach(function(b){b.onclick=function(){keep();k.r=+b.dataset.kr;var y=$('.dlg').scrollTop;drawEdit();$('.dlg').scrollTop=y;play(rankTerm(k.p,k.r));};});
  pv();if(APP)drawRec();
  if($('#pf'))$('#pf').onchange=function(){var f=this.files[0];if(!f)return;var u=URL.createObjectURL(f);shrink(u,function(d){URL.revokeObjectURL(u);if(!d)return toast('這張照片打不開，換一張試試。');k.img=d;if($('#pv'))pv();});};
  function cam(fn){return function(){keep();try{localStorage.setItem('qinqi_draft',JSON.stringify(ed));}catch(e){}fn();};}
  if($('#pc')){$('#pc').onclick=cam(function(){B.takePhoto();});$('#pp').onclick=cam(function(){B.pickPhoto();});}
  $('#pd').onclick=function(){dropFile(k.img,ed.old&&ed.old.img);k.img='';pv();};
  $('#ok').onclick=function(){keep();if(k.c==kinTerm(k)[0])k.c='';
    var L=load().kin,old=L.slice(),o=ed.old,rm=[];
    if(o){L[L.indexOf(o)]=k;if(o.img&&o.img!=k.img)rm.push(o.img);if(o.rec&&o.rec!=k.rec)rm.push(o.rec);}else L.push(k);
    if(!save()){mem.kin=old;return toast('存不下了。拿掉幾張照片，或用一般瀏覽器（不是無痕）再試。');}
    rm.forEach(delFile);var nw=!o;onClose=null;try{localStorage.removeItem('qinqi_draft');}catch(e){}ed=null;path=[];closeDlg();go(view=='sheet'?'sheet':'home');toast(nw?'存好了，點照片就會念。':'改好了。');};
  if($('#rm'))$('#rm').onclick=function(){if(!this.dataset.sure){this.dataset.sure=1;this.textContent='確定刪掉？再按一次';return;}var o=ed.old;mem.kin=mem.kin.filter(function(x){return x!=o;});save();dropNew();[o.img,o.rec].forEach(delFile);onClose=null;ed=null;closeDlg();go('home');toast('刪掉了。');};
}
function pv(){var k=ed.k;$('#pv').style.backgroundImage=k.img?'url('+fileUrl(k.img)+')':'';$('#pv').textContent=k.img?'':'？';$('#pd').hidden=!k.img;}
function delFile(n){if(APP&&n&&!/^data:/.test(n))B.deletePhoto(n);}
function dropFile(n,keep){if(n&&n!=keep)delFile(n);}
function dropNew(){if(!ed)return;var o=ed.old||{};if(APP)B.recCancel();recSt='';dropFile(ed.k.img,o.img);dropFile(ed.k.rec,o.rec);}
/* 錄音 */
var recSt='',recName='',recT=0;
function drawRec(){var e=$('#rb');if(!e||!ed)return;var k=ed.k;e.className='recbox'+(recSt=='on'?' live':'');
  if(recSt=='on')e.innerHTML='<p style="font-weight:700;margin-top:0">錄音中… 請家裡人念「'+esc(k.c||kinTerm(k)[0])+'」</p><button class="btn red wide" id="rs1">念完了，停</button>';
  else if(k.rec)e.innerHTML='<p style="margin-top:0">錄好了，點照片會念這個。</p><div class="row"><button class="btn" id="rs2">聽聽看</button><button class="btn alt" id="rs0">重錄</button><button class="btn alt" id="rs3">不要了</button></div>';
  else e.innerHTML='<p class="hint" style="margin:0 0 8px">阿嬤念一次，以後點照片就是她的聲音，腔調也不會錯。</p><button class="btn wide" id="rs0">按一下開始錄</button>';
  if($('#rs0'))$('#rs0').onclick=function(){stop();recName='r'+uid()+'.m4a';B.recStart(recName);};
  if($('#rs1'))$('#rs1').onclick=function(){B.recStop();};
  if($('#rs2'))$('#rs2').onclick=function(){seq([{file:k.rec}]);};
  if($('#rs3'))$('#rs3').onclick=function(){stop();dropFile(k.rec,ed.old&&ed.old.rec);k.rec='';drawRec();};}
window.__rec=function(st){if(!ed){if(st=='stop')delFile(recName);return;}
  if(st=='start'){recSt='on';drawRec();return;}
  recSt='';
  if(st=='stop'){dropFile(ed.k.rec,ed.old&&ed.old.rec);ed.k.rec=recName;drawRec();seq([{file:recName}]);return;}
  drawRec();
  if(st=='denied'){toast('要先允許使用麥克風才能錄。');var e=$('#rb');if(e)e.insertAdjacentHTML('beforeend','<button class="lnk" id="rsp">打開手機設定，允許麥克風</button>');if($('#rsp'))$('#rsp').onclick=function(){B.openAppInfo();};}
  else toast(st=='short'?'太短了，再錄一次。按下去後念，念完再按停。':'這次沒錄成，請再試一次。');};
/* 照片 */
function shrink(u,cb){var im=new Image();im.onload=function(){var s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas'),z=APP?480:360;c.width=c.height=z;var top=im.naturalHeight>im.naturalWidth?(im.naturalHeight-s)*0.3:0;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,top,s,s,0,0,z,z);try{cb(c.toDataURL('image/jpeg',0.82));}catch(e){cb('');}};im.onerror=function(){cb('');};im.src=u;}
window.__photo=function(u,st){
  if(!ed){try{var d=JSON.parse(localStorage.getItem('qinqi_draft'));if(d&&d.k&&N[d.k.p]){ed={k:d.k,old:d.old?kinBy(d.old.id):null};view='home';go('home');drawEdit();}}catch(e){}}
  if(st!='ok'){if(st!='cancel')toast(st=='nocam'?'這支手機打不開相機，請改用「選照片」。':'這張照片打不開，換一張試試。');return;}
  if(!ed)return;shrink(u,function(d){if(!d||!ed)return toast('這張照片打不開，換一張試試。');var n='p'+uid()+'.jpg';if(!B.savePhoto(n,d.split(',')[1]))return toast('照片存不下，請先清一下手機空間。');dropFile(ed.k.img,ed.old&&ed.old.img);ed.k.img=n;if($('#pv'))pv();});};
/* ── 過年小抄 ── */
var pick=false;
function wish(k){var g=gen(k.p);return g>=2?'p-khong':g==1?'p-sinni':g==0?'p-kionghi':'p-tuahan';}
function phr(id){return PHRASES.filter(function(p){return p[0]==id;})[0];}
function backShort(k){if(k.f)return'';var b=BACK[k.p],sx=load().set.sex;if(!b||!b[1])return'';if(!sx&&String(b[1])!=String(b[2]))return'';var ids=[].concat(sx=='f'?b[2]:b[1]);return b[0]=='c'?'他叫您「'+ids.map(function(i){return T(i)[0];}).join('或')+'」':'';}
function drawSheet(){
  var A=sorted(),L=A.filter(function(k){return !k.x;}),n=L.filter(function(k){return k.ok;}).length,h='';
  h+='<h2 style="margin-top:4px">過年小抄</h2>';
  if(pick){h+='<p class="sub">今年會見到誰？不會見到的按掉。</p>'+A.map(function(k){return'<div class="sh">'+face(k)+'<div class="m"><span class="n">'+esc(kinName(k))+'</span><small>'+kinWho(k)+'</small></div><button class="tick" data-pk="'+k.id+'" aria-pressed="'+!k.x+'"><i>✓</i>會見到</button></div>';}).join('')+'<button class="btn wide" id="pkd">好了</button>';}
  else{
    h+='<p class="sub">'+(L.length?'今年會見到 '+L.length+' 位。點名字，連祝福一起念。':'還沒有挑人。')+'</p>';
    if(L.length)h+='<div class="bar" role="img" aria-label="已經叫過 '+n+' 位，共 '+L.length+' 位"><i style="width:'+n/L.length*100+'%"></i></div><p class="sub">'+(n==L.length?'全部叫過了，長輩一定很高興！':'叫過 '+n+' 位。見面叫了，就按右邊打勾。')+'</p>';
    if(L.length)h+='<div class="row"><button class="btn red" id="rv">出門前複習一遍</button><button class="btn alt" id="sp">做成圖傳家人</button></div>';
    h+=L.map(function(k){var w=phr(wish(k)),bs=backShort(k);return'<div class="sh'+(k.ok?' ok':'')+'">'+face(k)+'<button class="m" data-sk="'+k.id+'"><span class="n">'+esc(byName(k)?kinWho(k):k.n||kinWho(k))+'</span>'+(byName(k)?'<b>'+esc(k.n||'叫名字')+'</b><small>介紹時說「'+kinTerm(k)[0]+'」</small>':'<b>'+esc(kinCall(k))+'</b><small>'+kinRead(k)+'</small>')+'<small>祝福：'+w[1].replace(/。$/,'')+'</small>'+(bs?'<small>'+bs+'</small>':'')+'</button><button class="tick" data-ok="'+k.id+'" aria-pressed="'+!!k.ok+'"><i>✓</i>叫過了</button></div>';}).join('');
    h+='<div class="row" style="margin-top:14px"><button class="btn alt" id="pk">挑人</button>'+(n?'<button class="btn alt" id="rst">勾勾全部清掉</button>':'')+'<button class="btn alt" data-go="home">回我家的人</button></div>';
  }
  $('#v-sheet').innerHTML=h;
  $$('[data-pk]').forEach(function(b){b.onclick=function(){var k=kinBy(b.dataset.pk);k.x=!k.x;save();b.setAttribute('aria-pressed',!k.x);};});
  $$('[data-ok]').forEach(function(b){b.onclick=function(){var k=kinBy(b.dataset.ok),y=window.scrollY;k.ok=!k.ok;save();drawSheet();window.scrollTo(0,y);};});
  $$('[data-sk]').forEach(function(b){b.onclick=function(){if(b.classList.contains('on'))return stop();var k=kinBy(b.dataset.sk),a=kinSnd(k);a.gap=350;seq(byName(k)&&!k.rec?[{id:wish(k)}]:[a,{id:wish(k)}],b);};});
  if($('#pkd'))$('#pkd').onclick=function(){pick=false;drawSheet();window.scrollTo(0,0);};if($('#pk'))$('#pk').onclick=function(){stop();pick=true;drawSheet();window.scrollTo(0,0);};
  if($('#rst'))$('#rst').onclick=function(){load().kin.forEach(function(k){k.ok=false;});save();drawSheet();};
  if($('#rv'))$('#rv').onclick=function(){review(L);};if($('#sp'))$('#sp').onclick=function(){wallPic(L);};
}
/* 出門前複習：一位一位自動念，每位念兩次 */
var RV=null;
function review(L){RV={L:L,i:0,run:true,t:0};document.body.style.overflow='hidden';stepReview();}
function drawReview(){var k=RV.L[RV.i];$('#rev').innerHTML='<div class="rev"><div class="in"><p class="sub">第 '+(RV.i+1)+' 位，共 '+RV.L.length+' 位</p>'+face(k)+'<p style="font-size:2.2rem;font-weight:700">'+esc(k.n||kinWho(k))+'</p><div class="chun">'+(byName(k)?'<span class="lab">跟別人介紹時說</span>':'')+'<span class="big l'+Math.min(4,kinCall(k).length)+'">'+esc(kinCall(k))+'</span>'+(k.c?'':read(kinTerm(k)))+'</div><div class="row"><button class="btn alt" id="r1"'+(RV.i?'':' disabled style="opacity:.4"')+'>上一位</button><button class="btn" id="r2">'+(RV.run?'暫停':'繼續')+'</button><button class="btn alt" id="r3">'+(RV.i<RV.L.length-1?'下一位':'結束')+'</button></div><button class="lnk" id="r4" style="text-align:center;width:100%">關閉</button></div></div>';
  $('#r1').onclick=function(){mv(-1);};$('#r3').onclick=function(){mv(1);};$('#r4').onclick=endReview;$('#r2').onclick=function(){if(RV.run)pauseReview();else{RV.run=true;stepReview();}};}
function stepReview(){if(!RV)return;drawReview();var me=RV,i=RV.i,a=kinSnd(RV.L[i]),b=Object.assign({},a);a.gap=700;clearTimeout(RV.t);seq([a,b],null,function(){if(RV!=me||!me.run||me.i!=i)return;me.t=setTimeout(function(){if(RV==me&&me.run)mv(1);},1100);});}
function mv(d){clearTimeout(RV.t);if(RV.i+d>=RV.L.length){endReview();toast('複習完了，出門囉！');return;}RV.i=Math.max(0,RV.i+d);RV.run=true;stepReview();}
function pauseReview(){if(!RV)return;RV.run=false;clearTimeout(RV.t);stop();drawReview();}
function endReview(){if(RV)clearTimeout(RV.t);RV=null;stop();$('#rev').innerHTML='';document.body.style.overflow='';}
/* ── 整張稱呼表 ── */
var TABS=[['爸爸這邊，台語這樣叫',['FF','FM','FF_ob','FF_obw','FF_yb','FF_ybw','FF_si','FM_br','FM_brw','FM_si','ATM'],['FOB','FOBW','FYB','FYBW','FS','FSH'],['TB1','TS1','TB2','TS2','PB1','PS1']],
 ['媽媽這邊，台語這樣叫',['MF','MM','MF_ob','MF_obw','MF_yb','MF_ybw','MF_si','MM_br','MM_brw','MM_si'],['MB','MBW','MS','MSH'],['PB1','PS1','PB2','PS2']],
 ['嫁過去，老公家這樣叫',['HF','HM'],['HOB','HOBW','HYB','HYBW','HOS','HYS'],[]],['娶回來，老婆家這樣叫',['WF','WM'],['WOB','WYB','WOS','WOSH','WYS','WYSH'],[]]];
function tableRows(i){var t=TABS[i],cap=i<2?['阿公阿媽那一輩','爸媽那一輩','堂、表兄弟姊妹（跟別人說時）']:[(i==2?'公婆':'岳父母')+'（跟別人說時，當面跟著另一半叫）','兄弟姊妹（跟別人說時）',''],R=[];
  [1,2,3].forEach(function(j){if(!t[j].length)return;R.push([cap[j-1]]);t[j].forEach(function(id){var p=N[id],x=T(i<2&&j<3?p.call:(p.ref||p.call));R.push([id=='ATM'?'阿公、阿媽的爸媽':p.who.replace('伯伯、叔叔的','伯叔的').replace('姑姑、舅舅、阿姨的','姑舅姨的'),x[0],x[2]]);});});return R;}
function tableDlg(){dlg('<h2>整張稱呼表</h2><p>做成一張圖，存到手機或傳到家族群組。</p>'+TABS.map(function(t,i){return'<button class="btn alt wide" style="margin-top:8px" data-tb="'+i+'">'+t[0].split('，')[i<2?0:1].replace('這樣叫','')+'</button>';}).join('')+'<div class="row"><button class="btn" data-x="1">關閉</button></div>');}
/* ── 圖：預覽、傳出去、存相簿 ── */
function pic(pr,title,text,note){
  dlg('<h2>'+title+'</h2><p id="pw">正在畫圖…</p>');
  pr.then(function(c){if(!$('#pw'))return;var u=c.toDataURL(APP?'image/jpeg':'image/png',.92),b64=u.split(',')[1];window.__pic=[c.width,c.height,u.length];
    dlg('<h2>'+title+'</h2>'+(note?'<p class="hint">'+note+'</p>':'')+'<img class="tall" alt="'+esc(title)+'" src="'+u+'">'+(APP?'':'<p class="hint">按「傳出去」沒反應的話，長按圖片也可以存。</p>')
      +'<div class="row">'+(APP?(B.hasLine()?'<button class="btn red" id="s1">傳到 LINE</button>':'')+'<button class="btn'+(B.hasLine()?' alt':' red')+'" id="s2">'+(B.hasLine()?'用別的傳':'傳出去')+'</button><button class="btn alt" id="s3">存到相簿</button>':'<button class="btn red" id="s4">傳出去</button>')+'<button class="btn alt" data-x="1">關閉</button></div>');
    if($('#s1'))$('#s1').onclick=function(){B.shareImage(b64,'',true);};if($('#s2'))$('#s2').onclick=function(){B.shareImage(b64,text+'\n'+SHARE,false);};
    if($('#s3'))$('#s3').onclick=function(){toast(B.saveToAlbum(b64,'qinqi-'+Date.now()+'.jpg')?'已經存到相簿。':'沒存成，請看一下手機空間。');};
    if($('#s4'))$('#s4').onclick=function(){fetch(u).then(function(r){return r.blob();}).then(function(b){give(b,'qinqi.png',title);});};
  }).catch(function(){if($('#pw')){closeDlg();toast('圖沒畫成，請再試一次。');}});
}
window.__share=function(){toast('打不開分享畫面，請先存到相簿再傳。');};
function give(blob,name,title){var f;try{f=new File([blob],name,{type:blob.type});}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:title}).catch(function(e){if(e.name!='AbortError')dl(blob,name);});dl(blob,name);}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已經存到手機的「下載」。');}
function sharePage(){var t='過年回家，這位台語要怎麼叫？點一下就聽到：';
  if(APP)return B.shareText(t+'\n'+SHARE,B.hasLine());
  if(navigator.share)return navigator.share({title:'親戚台語怎麼叫',text:t,url:SHARE}).catch(function(){});
  var s=t+' '+SHARE;if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){toast('連結複製好了，貼到 LINE 就可以。');},function(){copyDlg(s);});else copyDlg(s);}
function copyDlg(s){dlg('<h2>複製這段傳給家人</h2><p style="user-select:all;-webkit-user-select:all">'+esc(s)+'</p><div class="row"><button class="btn alt" data-x="1">關閉</button></div>');}
/* ── 備份。App 和網頁用同一種檔案，網頁存的人可以搬到 App ── */
function backup(){
  if(APP){B.exportBackup(JSON.stringify({kin:load().kin}),'親戚台語備份.json');return;}
  var ph={},K=load().kin.map(function(k){k=Object.assign({},k);if(/^data:image/.test(k.img||'')){var n='p'+k.id+'.jpg';ph[n]=k.img.split(',')[1];k.img=n;}delete k.rec;return k;});
  dl(new Blob([JSON.stringify({app:'qinqi',v:2,data:JSON.stringify({kin:K}),photos:ph})],{type:'application/json'}),'qinqi-backup.json');}
window.__backup=function(st){if(st=='ok')toast('備份好了。換手機時用「讀回備份」。');else if(st=='error')toast('沒備份成，請再試一次。');};
function merge(K){var L=load().kin,old=L.slice(),has={};L.forEach(function(k){has[k.id]=has[k.p+'|'+k.n+'|'+k.r]=1;});
  var add=K.filter(function(k){return k&&N[k.p]&&mainTerm(N[k.p])&&!has[k.id]&&!has[k.p+'|'+String(k.n||'')+'|'+(+k.r||0)];}).map(function(k){return norm({id:/^[a-z0-9]{1,24}$/.test(k.id||'')?k.id:'',p:k.p,f:/^[hw]$/.test(k.f)?k.f:'',d:String(k.d||'').replace(/[<>&"]/g,'').slice(0,40),n:k.n,c:k.c,r:k.r,img:okImg(k.img),rec:APP&&/^[A-Za-z0-9_-]{1,40}\.m4a$/.test(k.rec||'')?k.rec:'',x:!!k.x});});
  mem.kin=old.concat(add);if(!save()){mem.kin=old;toast('存不下了。');return;}if(view!='home')go('home');else drawHome();toast(add.length?'讀回 '+add.length+' 位。':'這些人都已經在這裡了。');}
function okImg(u){u=u||'';return(APP?/^[A-Za-z0-9_-]{1,40}\.jpg$/:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/).test(u)?u:'';}
window.__restore=function(st,data){if(st=='cancel')return;var o;try{o=JSON.parse(data);}catch(e){}if(st!='ok'||!o||!Array.isArray(o.kin))return toast('這個檔案不是備份檔。');merge(o.kin);};
function restoreWeb(){var f=this.files[0],me=this;if(!f)return;var r=new FileReader();r.onload=function(){me.value='';var o,K;try{o=JSON.parse(r.result);if(o.app=='qinqi'){if(o.data){K=JSON.parse(o.data).kin;var ph=o.photos||{};K.forEach(function(k){if(ph[k.img])k.img='data:image/jpeg;base64,'+ph[k.img];});}else K=o.kin;}}catch(e){}
  if(!Array.isArray(K)||!K.length)return toast('這個檔案不是備份檔。');merge(K);};r.readAsText(f);}
/* ── 叫叫看 ── */
var EASY=['FF','FM','FOB','FOBW','FYB','FYBW','FS','FSH','MB','MBW','MS','MSH','OB','OBW','OS','OSH'],
 HARD=['FF_ob','FF_obw','FF_yb','FF_ybw','FF_si','FM_br','FM_brw','FM_si','FM_sih','ATM','HF','HM','WF','WM','HYB','HOS','SW','DH','MF','NB','NSB','GGS','CF','CM','FSH','MBW','FOBW'];
var Q=null;
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function qTerm(p,lv){return lv=='hard'&&N[p].ref?N[p].ref:mainTerm(N[p]);}
function drawQuizHome(){Q=null;var n=load().kin.length,bs=load().set.best;
  function lv(id,t,s,dis){return'<button class="lv" data-lv="'+id+'"'+(dis?' disabled':'')+'><b>'+t+'</b><span class="sub">'+s+(bs[id]!=null?'<br>最好成績 '+bs[id]+' 題':'')+'</span></button>';}
  $('#v-quiz').innerHTML='<h2 style="margin-top:4px">台語親戚考驗</h2><p class="sub">一次 10 題，全家輪流玩。</p>'+lv('easy','簡單','阿公、阿伯、阿姨、阿嫂……')+lv('hard','挑戰','妗婆、大官、新婦、親家……')+lv('mine','考我們家的人',n<3?'先在「我家的人」存 3 位以上就能玩':'用你們自己家的照片出題',n<3);
  $$('[data-lv]').forEach(function(b){b.onclick=function(){startQuiz(b.dataset.lv);};});}
function startQuiz(lv){
  var qs=[],used={},pool=lv=='hard'?HARD:EASY;
  if(lv=='mine')shuf(load().kin).forEach(function(k){if(qs.length<10)qs.push({p:k.p,a:rankTerm(k.p,k.r),k:k});});
  else shuf(pool).forEach(function(p){var a=qTerm(p,lv);if(qs.length<10&&!used[a]){used[a]=1;qs.push({p:p,a:a,ear:qs.length%3==2,ref:!N[p].call||a!=N[p].call});}});
  qs=shuf(qs);qs.forEach(function(q){var s={},o=[{p:q.p,a:q.a}];s[q.a]=1;s[T(q.a)[0]]=1;
    shuf(lv=='mine'?EASY.concat(HARD.slice(0,8)):pool).forEach(function(p){var a=qTerm(p,lv);if(o.length<3&&!s[a]&&!s[T(a)[0]]){s[a]=1;s[T(a)[0]]=1;o.push({p:p,a:a});}});q.o=shuf(o);});
  Q={q:qs,i:0,r:[],lv:lv};drawQuiz();window.scrollTo(0,0);
}
function drawQuiz(){
  var q=Q.q[Q.i],p=N[q.p],nn=Q.q.length,h='<div class="dots" role="img" aria-label="第 '+(Q.i+1)+' 題，共 '+nn+' 題">'+Q.q.map(function(_,i){return'<i class="'+(Q.r[i]==null?'':Q.r[i]?'g':'r')+'"></i>';}).join('')+'</div><div class="q">';
  if(q.ear)h+='<p class="ask">聽聽看，這是在說誰？</p><button class="btn red ear" data-play="'+q.a+'" id="ear">'+SPK+'聽台語</button>'+q.o.map(function(o,i){return'<button class="opt" data-o="'+i+'"><b class="pl">'+N[o.p].who+'</b><span>'+N[o.p].zh+'</span></button>';}).join('');
  else h+=(q.k&&q.k.img?'<div class="qp ph" style="background-image:url('+fileUrl(q.k.img)+')"></div>':'')+'<p class="ask">'+(q.k&&q.k.n?esc(q.k.n)+'<br><span class="sub">'+kinWho(q.k)+'</span><br>':(q.k?kinWho(q.k):p.who)+'，<br>')+'台語怎麼'+(q.ref?'說':'叫')+'？</p>'+q.o.map(function(o,i){var t=T(o.a);return'<button class="opt" data-o="'+i+'"><b>'+t[0]+'</b><span>'+read(t,1)+'</span></button>';}).join('');
  $('#v-quiz').innerHTML=h+'<div id="fb" role="status"></div></div><p style="text-align:center"><button class="lnk" id="qx">不玩了</button></p>';
  $('#qx').onclick=function(){stop();drawQuizHome();};
  $$('#v-quiz .opt').forEach(function(b){b.onclick=function(){answer(b);};});
}
function answer(b){
  var q=Q.q[Q.i];if(Q.r[Q.i]!=null)return;var ok=q.o[+b.dataset.o].a==q.a,t=T(q.a),end=Q.i==Q.q.length-1;Q.r[Q.i]=ok;
  $$('#v-quiz .opt').forEach(function(x){if(q.o[+x.dataset.o].a==q.a)x.classList.add('ok');else if(x==b)x.classList.add('no');x.disabled=true;});
  $$('.dots i')[Q.i].className=ok?'g':'r';
  $('#fb').innerHTML='<p style="font-size:2.2rem;font-weight:700">'+(ok?'答對了！':'是「'+t[0]+'」，跟著念一次。')+'</p><button class="btn wide" id="nx">'+(end?'看結果':'下一題')+'</button>';
  play(q.a);$('#nx').onclick=next;$('#nx').scrollIntoView({block:'center'});
}
function next(){
  if(Q.i<Q.q.length-1){Q.i++;drawQuiz();window.scrollTo(0,0);if(Q.q[Q.i].ear)play(Q.q[Q.i].a,$('#ear'));return;}
  var n=Q.r.filter(Boolean).length,all=Q.q.length,lv=Q.lv,miss=Q.q.filter(function(q,i){return!Q.r[i];}),bs=load().set.best,rec=bs[lv]==null||n>bs[lv];if(rec){bs[lv]=n;save();}
  var r=n/all,ti=r==1?'全部叫對，長輩最愛':r>=.8?'過年回家不用怕':r>=.5?'再聽幾次就會了':'先存小抄再出門';
  $('#v-quiz').innerHTML='<div class="q"><p class="sub">答對</p><div class="score">'+n+'／'+all+'</div><p style="font-size:2.3rem;font-weight:700">'+ti+'</p><div class="row"><button class="btn red" id="sq">傳給家人</button><button class="btn" id="ag">再玩一次</button></div>'+(miss.length?'<h2 style="font-size:2.1rem">這幾個再聽一次</h2>'+miss.map(function(q){var t=T(q.a);return'<p><button class="sm" data-play="'+q.a+'">'+SPK+t[0]+'　'+read(t,1)+'</button><br><span class="sub">'+(q.k?kinWho(q.k):N[q.p].who)+'</span></p>';}).join(''):'')+'<button class="lnk" id="qh" style="width:100%;text-align:center">換一種玩法</button></div>';window.scrollTo(0,0);
  var ask=N[(miss[0]||Q.q[0]).p].who;
  $('#sq').onclick=function(){pic(C.score({n:n,all:all,title:ti,q:ask}),'我的成績','台語親戚考驗，我答對 '+n+'／'+all+' 題，換你試試：');};$('#ag').onclick=function(){startQuiz(lv);};$('#qh').onclick=drawQuizHome;
}
/* ── 設定 ── */
function settings(){var s=load().set;function ch(k,o){return'<div class="chips">'+o.map(function(x){return'<button data-set="'+k+'" data-val="'+x[0]+'" aria-pressed="'+(String(s[k])==x[0])+'" style="background-color:'+(String(s[k])==x[0]?'':'var(--mint)')+'">'+x[1]+'</button>';}).join('')+'</div>';}
  dlg('<div id="setbox"><h2>設定</h2><div class="f">字的大小</div>'+ch('fs',[['1','大'],['1.15','特大'],['1.3','超大']])+'<div class="f">怎麼標讀音</div>'+ch('py',[['both','注音和台羅'],['zy','只要注音'],['tl','只要台羅']])+'<p class="hint">注音只是接近的讀法，ⁿ 是帶鼻音，聽發音最準。</p><div class="f">您是</div>'+ch('sex',[['m','男生'],['f','女生']])+'<p class="hint">用來告訴您「他怎麼叫您」。</p>'
   +'<div class="f">關於</div><p class="hint">照片、名字、錄音只存在這支手機，不會傳出去，我們也看不到。'+(APP?'這個 App 沒有上網的權限。':'')+'</p><p class="hint">台語發音是 AI 合成語音，使用「台灣媠聲」語料（王秀容女士錄音，CC BY-SA 4.0）訓練的模型，本 App 的音檔同樣以 CC BY-SA 4.0 釋出。用字和讀音參考教育部《臺灣台語常用詞辭典》。親等依民法。</p><p class="hint">各地腔調和叫法不太一樣，以您家長輩的叫法為準。</p>'
   +(APP?'<div class="row"><button class="btn alt" data-share="1">把網頁版傳給沒裝的家人</button></div>':'')+'<div class="row"><button class="btn" data-x="1">好了</button></div></div>');}
function setOpt(k,v){var s=load().set;s[k]=k=='fs'?+v:v;save();fs();var y=$('.dlg').scrollTop;settings();$('.dlg').scrollTop=y;var w=view;if(w=='find')drawFind();if(w=='home')drawHome();if(w=='sheet')drawSheet();}
function fs(){document.documentElement.style.setProperty('--f',load().set.fs||1);}
/* ── 開始 ── */
load();fs();
$('#foot').innerHTML=APP?'':'<p>各地腔調和叫法不太一樣，<b>以您家長輩的叫法為準</b>。發現哪裡不對，歡迎<a href="../index.html">跟我們聯絡</a>。</p><p>照片和名字只存在您這支手機，不會傳出去，我們也看不到。</p><p>台語發音是 AI 合成語音，使用「台灣媠聲」語料（王秀容女士錄音）訓練的模型；本頁音檔以 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant">CC BY-SA 4.0</a> 釋出。用字和讀音參考教育部《臺灣台語常用詞辭典》。</p><p>平安祈福工作室製作，免費、沒有廣告。<a href="../join.html">我們還有給長輩和家人的手機 App，歡迎幫忙試用</a></p>';
var ua=navigator.userAgent;if(!APP&&/\bLine\/|FBAN|FBAV|Instagram/i.test(ua)){var w=$('#inapp');w.hidden=false;w.innerHTML='您是從 LINE 或臉書打開的。聽發音沒問題；想存「我家的人」，請先改用手機的瀏覽器打開，存的人才不會不見。'+(/\bLine\//i.test(ua)?'<br><a href="'+SHARE+'" style="color:var(--green);font-weight:700;display:inline-block;padding:10px 0">用瀏覽器打開</a>':'');}
go('find');
if(APP){
  try{var F=JSON.parse(B.listPhotos()),use={},dr=localStorage.getItem('qinqi_draft')||'';load().kin.forEach(function(k){use[k.img]=use[k.rec]=1;});F.forEach(function(n){if(!use[n]&&dr.indexOf(n)<0)B.deletePhoto(n);});}catch(e){}
  if(!load().set.seen){load().set.seen=1;save();dlg('<h2>過年回家，這位怎麼叫？</h2><p>選一下關係，馬上聽到台語。</p><div class="empty" style="background:var(--mint);margin:10px 0"><p style="margin-top:0"><b>1.</b> 按「爸爸」「哥哥」，就念「阿伯」</p><p><b>2.</b> 把家裡的人存起來，點照片就念</p><p style="margin-bottom:0"><b>3.</b> 出門前打開「過年小抄」複習一遍</p></div><p class="sub">先跟我說您是：</p><div class="chips"><button data-sx="m" class="big1">男生</button><button data-sx="f">女生</button></div><p class="hint">用來告訴您「他怎麼叫您」，不說也可以。</p><div class="row"><button class="btn" data-x="1">開始</button></div>');
    $$('[data-sx]').forEach(function(b){b.style.backgroundColor='var(--mint)';b.onclick=function(){load().set.sex=b.dataset.sx;save();$$('[data-sx]').forEach(function(x){var on=x==b;x.setAttribute('aria-pressed',on);x.style.backgroundColor=on?'':'var(--mint)';});};});}
  B.ready();
}
})();
