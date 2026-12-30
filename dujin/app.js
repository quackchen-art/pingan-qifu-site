(function(){
'use strict';
var VER='0.6.1',$=function(i){return document.getElementById(i)},NB=window.AndroidBridge,mem={};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
function get(k,d){try{var v=localStorage.getItem(k);return v==null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}}
function put(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
var S=Object.assign({again:'1',th:'a',pics:0},get('dj.set',{})),L=get('dj.list',[]),cur=null,view='',tt=0;
/* 0.4 以前貼文字讀的文章：新版打不開，另外收著，「全部刪除」時一起刪 */
(function(){var o=L.filter(function(x){return !x.clips});if(!o.length)return;if(put('dj.old',(get('dj.old',[])||[]).concat(o))){L=L.filter(function(x){return x.clips});put('dj.list',L)}})();
function save(){if(cur&&!cur.done)cur.at=Date.now();if(put('dj.list',L))return true;toast('手機空間不夠，這次沒有存進去');return false}
function dayGap(t){var a=new Date(t),b=new Date();a.setHours(12,0,0,0);b.setHours(12,0,0,0);return Math.round((b-a)/864e5)}
function when(t){var g=dayGap(t);return g<=0?'今天':g===1?'昨天':g===2?'前天':(new Date(t).getMonth()+1)+' 月 '+new Date(t).getDate()+' 日'}
function show(v){view=v;$('toast').hidden=true;document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!==v});scrollTo(0,0)}
function toast(t){var x=$('toast');x.textContent=t;x.classList.toggle('up',view==='v-demo'&&$('m-save').hidden);x.hidden=false;clearTimeout(tt);tt=setTimeout(function(){x.hidden=true},2600)}
function dlg(h){$('dlg-b').innerHTML=h;$('dlg').hidden=false}
function undlg(){$('dlg').hidden=true;$('dlg-b').textContent='';PAY.then=null}
function ask(q,p,yes,fn){dlg('<h2>'+esc(q)+'</h2>'+(p?'<p class="sub gap">'+esc(p)+'</p>':'')+'<div class="row gap2"><button class="btn alt" type="button" id="d-n">不要</button><button class="btn" type="button" id="d-y">'+esc(yes)+'</button></div>');$('d-n').onclick=undlg;$('d-y').onclick=function(){undlg();fn()}}
function sysDark(){try{if(NB&&NB.isDark)return !!NB.isDark()}catch(e){}return matchMedia('(prefers-color-scheme:dark)').matches}
function theme(){var d=S.th==='d'||S.th==='a'&&sysDark();document.documentElement.dataset.t=d?'dark':'light';document.querySelector('meta[name=theme-color]').content=d?'#12151D':'#F6F6F3';try{NB&&NB.setDark&&NB.setDark(d)}catch(e){}}
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme)}catch(e){}
window.__theme=theme;

/* ── 完整版（一次買斷）：使用者 2026-12-30 14:10 同意 ──
   罩子、劃重點、說一遍、隔天再問、單篇複製和分享：永遠免費、不限次數。
   完整版：把畫面存成圖不限張數（免費 FREE 張）、存成檔案。圖片裡的字用手指劃，算劃重點，免費（12/30 14:41 兩種合成一個以後改的）。已經存的東西，沒買也看得到、刪得掉。
   結帳元件是 shared/pay（PayBridge）。這次建置沒放、或沒打開收費，就全部免費，畫面上什麼都不寫。?pay=preview 只看畫面 */
var FREE=10,PAY={on:/[?&]pay=preview/.test(location.search),fake:/[?&]pay=preview/.test(location.search),full:false,wait:false,price:'NT$150',then:null},PB=window.PayBridge||null;
function pays(){if(!PB)return;try{var o=JSON.parse(PB.state());PAY.on=!!o.on;PAY.fake=false;PAY.full=!!o.owned;PAY.wait=!!o.pending;if(o.price)PAY.price=o.price}catch(e){}}
function can(){return !PAY.on||PAY.full}
function gate(why,fn){pays();if(can())fn();else sheet(why,fn)}
function sheet(why,fn){pays();
  dlg('<h2>'+(PAY.full?'你已經有完整版了':'完整版')+'</h2>'+(why?'<p class="sub gap">'+esc(why)+'</p>':'')+'<ul class="yes"><li>把畫面存成圖，不限張數<small>圖表、照片、表格。免費可以先存 '+FREE+' 張</small></li><li>筆記存成檔案<small>.md、.txt、.csv，也能一次存全部</small></li></ul>'
  +(PAY.full?'<p class="gap">謝謝你！全部都可以用。</p><button class="btn gap2" type="button" id="d-n">好</button>'
  :'<p class="pr gap">'+esc(PAY.price)+'</p><p class="sub">付一次，一直都能用。沒有月費，也沒有廣告。</p>'+(PAY.wait?'<p class="gap"><b>付款還在處理中，完成後會自動打開，不用再買一次。</b></p>':'')+'<button class="btn gap" type="button" id="d-y"'+(PAY.wait?' disabled':'')+'>購買完整版</button><button class="btn alt gap" type="button" id="d-n">先不用</button><button class="lnk" type="button" id="d-r">以前買過</button><p class="sub" id="d-m" role="status"></p><p class="sub">不買也沒關係。遮住畫面、劃重點、讀完說一遍、複製和分享，都一直免費。</p>'));
  PAY.then=fn||null;$('d-n').onclick=undlg;if(PAY.full)return;
  var go=function(k,t){return function(){if(!PB||PAY.fake){$('d-m').textContent='這是預覽畫面，還不能購買。';return}$('d-m').textContent=t;try{PB[k]()}catch(e){$('d-m').textContent=PM.offline}}};
  $('d-y').onclick=go('buy','正在打開 Google Play…');$('d-r').onclick=go('restore','正在檢查…')}
var PM={cancel:'沒有購買，沒有扣款。',pending:'付款還在處理中，完成後會自動打開。',none:'這個 Google 帳號沒有買過。請確認手機登入的是當時購買的帳號。',offline:'現在連不上 Google Play，請檢查網路後再試。',error:'沒有完成，沒有扣款。請稍後再試。'};
window.__money=function(ev){var was=PAY.full;pays();var m=$('d-m');if(PAY.full&&!was){var f=PAY.then,o=!!m;if(o)undlg();if(ev==='ok')toast('完整版打開了，謝謝你！');if(o&&f)f()}else if(m&&PM[ev])m.textContent=PM[ev];pro()};
/* 要完整版才能用的按鈕，下面補一行小字 */
function pro(){var k=!can();if(NB&&NB.picLeft)try{NB.picLeft(k?Math.max(0,FREE-(S.pics||0)):-1)}catch(e){}document.querySelectorAll('[data-pro]').forEach(function(b){var s=b.querySelector('.pz');if(k&&!s){s=document.createElement('small');s.className='pz';s.textContent='完整版的功能';b.append(s)}else if(!k&&s)s.remove()});
  $('s-pro').hidden=!PAY.on;$('s-pw').textContent=PAY.full?'已經買了，謝謝你！':'還沒有購買。遮住畫面、劃重點、說一遍，都一直免費。';$('s-pb').textContent=PAY.full?'看看包含什麼':'看看有什麼'}

/* ── 首頁 ── */
function home(){cur=null;undlg();show('v-home');pull();mkbtn();pays();pro();
  var d=S.again==='1'&&L.filter(function(x){return x.done&&!x.rec&&!x.skip&&dayGap(x.done)>=1&&dayGap(x.done)<=14}).sort(function(a,b){return a.done-b.done})[0];
  $('due').hidden=!d;if(d){$('due-w').textContent=when(d.done)+'讀的';$('due-t').textContent=d.t;$('due-go').onclick=function(){again(d)};$('due-no').onclick=function(){d.skip=1;save();home()}}
  $('h-how').hidden=L.length>0;$('h-my').hidden=!L.length;$('h-all').hidden=!L.some(function(x){return x.clips.length});
  var b=$('list');b.textContent='';L.slice().sort(function(a,c){return c.at-a.at}).forEach(function(x){b.append(item(x.t,clipSub(x),x.done?'看筆記':'說一遍',function(){x.done?mnote(x):mtell(x)}))})}
function item(t,s,a,fn){var r=document.createElement('button');r.type='button';r.className='item';r.innerHTML='<span class="g"><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span><span class="lnk">'+esc(a)+'</span>';r.onclick=fn;return r}
function copy(t){if(NB&&NB.copy){NB.copy(t);toast('複製好了');return}var f=function(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();var k=false;try{k=document.execCommand('copy')}catch(e){}a.remove();toast(k?'複製好了':'這裡不能複製')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('複製好了')},f);else f()}
function share(t){if(NB&&NB.shareText){NB.shareText(t);return}if(navigator.share)navigator.share({text:t}).catch(function(e){if(!e||e.name!=='AbortError')copy(t)});else copy(t)}

/* ── 罩住畫面：在別的 App 摘錄的字 ──
   x.clips=[{t:字,at,f:哪個 App,p:手機裡的圖檔編號,img:網頁練習版的圖}]，圖可以沒有字。手機端先存著（Clips.java），這裡收進來、存好了才請它刪 */
function sess(sid){for(var i=0;i<L.length;i++)if(L[i].sid===sid)return L[i];return null}
function newSess(sid,at,f){var x={id:'m'+sid,sid:sid,t:(f?f+'・':'')+(new Date(at).getMonth()+1)+' 月 '+new Date(at).getDate()+' 日讀的',clips:[],at:at};L.push(x);return x}
function pull(){if(!NB||!NB.clips)return;var q;try{q=JSON.parse(NB.clips()||'[]')}catch(e){return}if(!q.length)return;
  q.forEach(function(c){if(!c||!c.t&&!c.p)return;var x=view==='v-demo'&&M.x?M.x:sess(c.s)||newSess(c.s||Date.now().toString(36),c.at||Date.now(),c.f);var o={t:String(c.t||''),at:c.at||Date.now(),f:c.f||''};if(c.p)o.p=String(c.p);x.clips.push(o);if(!o.t){S.pics=(S.pics||0)+1;put('dj.set',S)}x.at=Math.max(x.at,c.at||0)});
  if(put('dj.list',L))try{NB.clipsSaved(q.length)}catch(e){}else toast('手機空間不夠，摘錄還沒整理進來')}
function clipSub(x){var n=x.clips.length;return (x.done?when(x.done)+'讀完':when(x.at)+'讀的，還沒說一遍')+(n?'，'+n+' 個重點':'')}
/* 罩子上按了「讀完了」 */
window.__fin=function(sid){pull();if(!/^[0-9a-z]{1,16}$/.test(sid||'')){home();return}var x=sess(sid)||newSess(sid,parseInt(sid,36)||Date.now(),'');put('dj.list',L);mtell(x)};
function mtell(x){show('v-mtell');cur=x;$('mt-in').value=x.mine||'';$('mt-ok').textContent=x.clips.length?'看我劃的重點':'寫好了'}
$('mt-in').oninput=function(){cur.mine=this.value.trim();clearTimeout(mtell.t);mtell.t=setTimeout(save,500)};
$('mt-ok').onclick=function(){cur.mine=$('mt-in').value.trim();mfin()};
$('mt-no').onclick=function(){mfin()};
function mfin(){cur.done=cur.done||Date.now();save();mnote(cur,true)}
function mnote(x,fresh){cur=x;show('v-mnote');$('mn-t').value=x.t;$('mn-d').textContent=when(x.done||x.at)+'讀的'+(fresh&&S.again==='1'&&(x.mine||x.clips.length)?'。明天打開時，會問你還記得什麼。':'');
  var no=function(c){return x.mine&&c.t&&!TX.touches(c.t,x.mine)},miss=x.clips.filter(no).length,h='<p class="lb gap2">用自己的話</p><div class="box said"'+(x.mine?'':' style="color:var(--dim)"')+'>'+esc(x.mine||'這次沒有寫。')+'</div><button class="lnk" type="button" id="mn-e">'+(x.mine?'改一下':'現在寫')+'</button>';
  if(x.rec&&x.rec.m)h+='<p class="lb gap2">隔天還記得的</p><div class="box said">'+esc(x.rec.m)+'</div>';
  h+='<p class="lb gap2">劃起來的重點</p>'+(miss?'<p class="sub" style="margin-bottom:8px">有 '+miss+' 個你剛剛沒說到。</p>':'')+(x.clips.length?'<div class="box">'+x.clips.map(function(c,i){return '<div class="clip">'+(c.t?'':pimg(c))+(c.t?'<p><span class="hl">'+esc(c.t)+'</span></p>':'')+'<div class="ft"><span class="sub">'+(c.f?esc(c.f):'')+(no(c)?(c.f?'・':'')+'你沒說到':'')+'</span><span style="white-space:nowrap"><button class="lnk" type="button" data-w="'+i+'" style="margin-right:14px">'+(c.t?'改字':'加說明')+'</button><button class="lnk" type="button" data-x="'+i+'">刪掉</button></span></div></div>'}).join('')+'</div>':'<p class="sub">這次沒有劃重點。下次看到重要的地方，按「劃重點」，用手指劃過去。</p>');
  $('mn-b').innerHTML=h;$('mn-e').onclick=function(){mtell(x)};
  $('mn-b').querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){var i=+b.dataset.x,t=x.clips[i].t||'這張圖';ask('刪掉這個重點？',t.length>60?t.slice(0,60)+'…':t,'刪掉',function(){unpic(x.clips.splice(i,1));save();mnote(x)})}});
  $('mn-b').querySelectorAll('[data-w]').forEach(function(b){b.onclick=function(){var c=x.clips[+b.dataset.w];dlg('<h2>'+(c.t?'改字':'加說明')+'</h2>'+(c.t&&(c.p||c.img)?'<p class="sub gap">認錯的字，在這裡改。</p>':'')+'<div class="gap">'+pimg(c)+'</div><textarea id="d-i" class="gap" rows="5" maxlength="5000" aria-label="文字"></textarea><div class="row gap"><button class="btn alt" type="button" id="d-n">取消</button><button class="btn" type="button" id="d-y">改好了</button></div>');$('d-i').value=c.t;$('d-n').onclick=undlg;$('d-y').onclick=function(){var t=$('d-i').value.trim();if(!t&&!c.p&&!c.img){toast('不能是空的。不要這個重點，請按「刪掉」');return}undlg();c.t=t;save();mnote(x)}}})}
/* 圖：手機版存成檔案，網頁練習版直接放在筆記裡 */
function pimg(c,s){var u=c.p&&/^[0-9a-z]{1,24}$/.test(c.p)?'/_clip/'+c.p+'.jpg':/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(c.img||'')?c.img:'';return u?'<img class="cp" alt="'+esc(c.t?'':'存下來的圖')+'" src="'+u+'"'+(s?' style="max-height:140px"':'')+'>':''}
function unpic(cs){var a=cs.filter(function(c){return c.p}).map(function(c){return c.p});if(a.length&&NB&&NB.picDrop)try{NB.picDrop(a.join(','))}catch(e){}}
$('mn-t').oninput=function(){cur.t=this.value.trim()||cur.t;clearTimeout(mtell.t);mtell.t=setTimeout(save,500)};
$('mn-del').onclick=function(){var x=cur;ask('刪除這份筆記？','劃的重點和你寫的都會刪掉，不能復原。','刪除',function(){unpic(x.clips);L=L.filter(function(y){return y!==x});save();home()})};
$('mn-cp').onclick=function(){copy(mtext(cur))};$('mn-sh').onclick=function(){share(mtext(cur))};
function mtext(x){var o=['《'+x.t+'》讀後筆記'];if(x.mine)o.push('','【用自己的話】',x.mine);if(x.clips.length)o.push('','【劃起來的重點】',x.clips.map(function(c){return '・'+(c.t||'一張圖，在 App 裡看').replace(/\n+/g,'\n　')+(c.f?'（'+c.f+'）':'')}).join('\n'));return o.join('\n')}

/* 首頁的按鈕：手機版先看有沒有權限；網頁版只能練習 */
function mkbtn(){var on=NB&&NB.maskGo;$('mk-go').textContent=on?(NB.maskOn()?'罩子還開著，回去讀':'罩住畫面'):'試試看（練習用的網頁）';$('mk-try').hidden=!on;$('mk-tile').hidden=!(on&&NB.canTile&&NB.canTile());$('pc-go').textContent=NB&&NB.pickPic?'相簿裡的圖也能劃':'整張都是圖的，也試試';if(!on)$('mk-s').textContent='其他地方全黑，只露出正在讀的那幾行。框框可以移，文章也可以捲。看到重點就劃下來，圖片裡的字也可以。手機 App 版做好以後，可以罩在任何 App 上面。'}
$('mk-go').onclick=function(){if(!NB||!NB.maskGo){demo();return}if(!NB.maskOk()){window.__ask();return}NB.maskGo()};
$('mk-try').onclick=function(){demo()};$('mk-tile').onclick=function(){NB.addTile()};
var asked=0;
window.__ask=function(){home();dlg('<h2>要先開一個權限</h2><p class="sub gap">罩子要蓋在別的 App 上面，手機規定要你親手打開。按下面的按鈕，找到「讀進去」，把開關打開，再按返回。</p><p class="sub gap">這個 App 看不到底下的內容，你自己選起來的字才會存，也只存在這支手機裡。</p><button class="btn gap2" type="button" id="d-y">去打開</button><button class="btn alt gap" type="button" id="d-n">先不要</button>');$('d-y').onclick=function(){undlg();asked=1;NB.maskAsk()};$('d-n').onclick=undlg};
window.__resume=function(){pull();if(view==='v-home')home();if(asked&&NB&&NB.maskOk&&NB.maskOk()){asked=0;dlg('<h2>好了，可以用了</h2><p class="sub gap">按「罩住畫面」以後，去打開你要看的文章。中間露出來的地方可以照常捲動、點連結。</p>'+(NB.canTile&&NB.canTile()?'<p class="sub gap">放進下拉選單會更方便：不管正在看什麼，從螢幕上面往下拉，點一下就罩住。</p><button class="btn gap2" type="button" id="d-t">放進下拉選單</button>':'')+'<button class="btn '+(NB.canTile&&NB.canTile()?'alt gap':'gap2')+'" type="button" id="d-y">知道了</button>');$('d-y').onclick=undlg;if($('d-t'))$('d-t').onclick=function(){undlg();NB.addTile()}}};

/* ── 用手指劃字 ── box＝蓋在圖上的那一層；按下去的地方沒有字，就叫 none */
function mkpen(box,upd,none){var p={G:TX.flat(null),K:[],w:1,h:1,a:-1,b:-1,id:null,mv:0};
  p.set=function(j,w,h){p.G=TX.flat(j);p.K=[];p.w=w;p.h=h;p.id=null;p.a=p.b=-1;p.mv=0;p.draw()};
  function one(r,t){var e=document.createElement('i');if(t)e.className='t';e.style.cssText='left:'+r.x/p.w*100+'%;top:'+r.y/p.h*100+'%;width:'+(r.x1-r.x)/p.w*100+'%;height:'+(r.y1-r.y)/p.h*100+'%';box.append(e)}
  p.draw=function(){box.querySelectorAll('i').forEach(function(e){e.remove()});p.K.forEach(function(o){TX.rects(p.G,o).forEach(function(r){one(r)})});if(p.a>=0&&p.mv)TX.rects(p.G,TX.range(p.G,p.a,p.b)).forEach(function(r){one(r,1)});upd(p)};
  /* 每一筆：文字，和那一小塊的範圍 */
  p.cuts=function(){return p.K.map(function(o){var x=1e9,y=1e9,x1=0,y1=0,h=0;TX.rects(p.G,o).forEach(function(r){x=Math.min(x,r.x);y=Math.min(y,r.y);x1=Math.max(x1,r.x1);y1=Math.max(y1,r.y1);h=Math.max(h,r.y1-r.y)});var d=h*.22;return {t:TX.join(p.G,o),r:[x-d,y-d,x1-x+d*2,y1-y+d*2]}})};
  function at(e){var r=box.getBoundingClientRect(),k=p.w/r.width;return TX.hit(p.G,(e.clientX-r.left)*k,(e.clientY-r.top)*k,34*k)}
  box.addEventListener('pointerdown',function(e){if(p.id!=null||e.button>0)return;p.id=e.pointerId;p.x=e.clientX;p.y=e.clientY;p.a=p.b=at(e);p.mv=0;if(e.pointerType==='mouse')e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(x){}});
  box.addEventListener('pointermove',function(e){if(p.id!==e.pointerId||p.a<0)return;if(!p.mv&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<8)return;var n=at(e);if(n<0)n=p.b;if(p.mv&&n===p.b)return;p.mv=1;p.b=n;p.draw()});
  function end(e){if(p.id!==e.pointerId)return;p.id=null;var a=p.a,b=p.b,mv=p.mv;p.a=p.b=-1;p.mv=0;
    if(e.type==='pointerup'&&a<0&&none)none();
    if(e.type==='pointerup'&&a>=0){if(!mv)p.K=p.K.filter(function(o){return o.indexOf(a)<0});else p.K=TX.merge(p.K,TX.range(p.G,a,b))}
    p.draw()}
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);return p}
/* 存成圖：免費 FREE 張。用完了就說明，回 true＝先不要存 */
function full10(){pays();if(!PAY.on||PAY.full||(S.pics||0)<FREE)return false;sheet('免費的 '+FREE+' 張圖存完了。劃文字不受影響，已經存的也都留著。');return true}
function counted(){S.pics=(S.pics||0)+1;put('dj.set',S);return PAY.on&&!PAY.full?'。免費還能存 '+Math.max(0,FREE-S.pics)+' 張圖':''}

/* ── 練習：規則跟手機版一樣（Gap.java、Mask.java），兩邊要一起改 ── */
var M={t:0,b:0,lo:0,hi:0,H:0,dim:0,x:null,tip:0},DM=[100,90,75,60],MIN=48;
function demo(){show('v-demo');M.x=null;Q.set(null,1,1);$('d-pg').scrollTop=0;mk(0);foldm(0);mlim();var r=M.hi-M.lo;place(M.lo+r*.2,M.lo+r*.2+Math.max(120,r*.24));mdim(M.dim);M.tip=0;mtip()}
function mtip(){$('m-h').innerHTML=['中間那塊可以照常往上捲<br>拉白色的把手，決定露出多少','點一下這裡，往下移一塊<br>按住拖，可以整塊移動','看到重點，按「劃重點」<br>字和圖片都可以'][M.tip]||''}
function mlim(){var H=$('v-demo').clientHeight,o=M.hi-M.lo,a=(M.t-M.lo)/o,b=(M.b-M.lo)/o;M.H=H;M.lo=40+(parseFloat(getComputedStyle($('d-pg')).paddingTop)-18||0);M.hi=H-$('m-bar').offsetHeight-40;if(o>0)place(M.lo+a*(M.hi-M.lo),M.lo+b*(M.hi-M.lo))}
function place(t,b){var h=Math.max(Math.min(MIN,M.hi-M.lo),Math.min(M.hi-M.lo,b-t));M.t=Math.max(M.lo,Math.min(M.hi-h,t));M.b=M.t+h;$('m-t').style.transform='translateY('+(M.t-M.H)+'px)';$('m-b').style.transform='translateY('+M.b+'px)'}
function stepm(d){var h=M.b-M.t,k=Math.max(MIN/2,h-10)*d;place(M.t+k,M.b+k)}
function mdim(i){M.dim=i%4;$('v-demo').querySelectorAll('.bd').forEach(function(b){b.style.background='rgba(0,0,0,'+DM[M.dim]/100+')'});$('m-h').hidden=M.dim>1;$('m-dim').textContent='暗 '+DM[M.dim]+'%';$('m-dim').setAttribute('aria-label','遮住的地方多暗，現在百分之 '+DM[M.dim]+'，點一下換')}
function mk(on){$('v-demo').classList.toggle('mk',!!on);['m-fold','m-dim','m-pen','m-fin'].forEach(function(i){$(i).hidden=!!on});['m-back','m-all','m-save','m-ink'].forEach(function(i){$(i).hidden=!on});$('m-fin').textContent=M.x&&M.x.clips.length?'讀完了':'關掉'}
function foldm(on){['m-t','m-b','m-bar'].forEach(function(i){$(i).hidden=!!on});$('m-bub').hidden=!on}
$('m-fold').onclick=function(){foldm(1)};$('m-bub').onclick=function(){foldm(0);mlim()};$('m-dim').onclick=function(){mdim(M.dim+1)};
/* 劃重點：框框停住，裡面看得到的字都能用手指劃，文章和圖片裡的一樣；圖就整塊存。
   手機版是把框框那一塊拍下來認字（Shot.java、Ink.java），這裡直接問瀏覽器每個字在哪裡 */
$('m-pen').onclick=function(){var k=$('m-ink'),g=glyphs();k.style.top=M.t+'px';k.style.height=(M.b-M.t)+'px';mk(1);Q.set(g,$('v-demo').clientWidth,M.b-M.t);M.shot=null;$('m-all').disabled=true;$('m-h').hidden=false;$('m-h').textContent=Q.G.length?'用手指劃過要留的字':'這裡沒有字，可以整塊存成圖';var id=M.sn=(M.sn||0)+1;snap(function(c){if(id!==M.sn)return;M.shot=c;$('m-all').disabled=!c})};
$('m-back').onclick=function(){unmk()};
function unmk(){M.sn=(M.sn||0)+1;Q.set(null,1,1);mk(0);mdim(M.dim);M.tip=3;mtip()}
var Q=mkpen($('m-ink'),function(p){$('m-save').disabled=!p.K.length},function(){toast('這裡沒有字。要留圖，按「整塊存成圖」')});
function glyphs(){var L2=[],seen=[],w=document.createTreeWalker($('d-a'),NodeFilter.SHOW_TEXT),n,r=document.createRange();while((n=w.nextNode())){var e=n.parentElement.closest('p,h1,h2,td,th,text');if(!e)continue;var q=e.getBoundingClientRect();if(q.bottom<M.t||q.top>M.b)continue;
    var bi=seen.indexOf(e);if(bi<0){seen.push(e);bi=seen.length-1}var st=1,l=null;for(var i=0;i<n.length;i++){var c=n.data[i];if(/\s/.test(c)){st=1;continue}r.setStart(n,i);r.setEnd(n,i+1);var x=r.getClientRects()[0];if(!x||!x.width)continue;var m=(x.top+x.bottom)/2;if(m<M.t||m>M.b){st=0;continue}
      if(!l||Math.abs(l.y+M.t-x.top)>x.height/2){l={b:bi,x:x.left,y:x.top-M.t,w:0,h:x.height,c:[]};L2.push(l)}l.c.push([c,x.left,x.top-M.t,x.width,x.height,st]);l.w=x.right-l.x;st=0}}return {lines:L2}}
/* 練習版的「拍下來」：把文章畫成一張圖。瀏覽器不給就回 null */
function snap(fn){var W=$('v-demo').clientWidth,H=M.b-M.t,a=$('d-a').getBoundingClientRect(),k=2,done=0,end=function(c){if(!done){done=1;fn(c)}};
  try{var x=new XMLSerializer().serializeToString($('d-a')),s='<svg xmlns="http://www.w3.org/2000/svg" width="'+W*k+'" height="'+H*k+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/><foreignObject x="'+a.left+'" y="'+(a.top-M.t)+'" width="'+a.width+'" height="'+Math.ceil(a.height+40)+'"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#22262E;font-family:'+getComputedStyle(document.body).fontFamily.replace(/"/g,"'")+'"><style><![CDATA['+document.querySelector('style').textContent+']]></style>'+x+'</div></foreignObject></svg>',g=new Image();
    g.onload=function(){try{var c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(g,0,0,c.width,c.height);c.toDataURL('image/jpeg',.5);c.k=k;end(c)}catch(e){end(null)}};g.onerror=function(){end(null)};g.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);setTimeout(function(){end(null)},4000)}catch(e){end(null)}}
function shave(c,k,x,y,w,h){x=Math.max(0,x*k);y=Math.max(0,y*k);w=Math.min(c.width-x,w*k);h=Math.min(c.height-y,h*k);var v=document.createElement('canvas'),z=Math.min(1,900/w);v.width=Math.max(1,Math.round(w*z));v.height=Math.max(1,Math.round(h*z));v.getContext('2d').drawImage(c,x,y,w,h,0,0,v.width,v.height);return v.toDataURL('image/jpeg',.75)}
function mput(cs){var x=M.x,had=!!x,now=Date.now();if(!x){x=newSess(now.toString(36),now,'');x.t='為什麼公車總是一次來兩班？'}cs.forEach(function(c,i){c.at=now+i;c.f='';x.clips.push(c)});if(!put('dj.list',L)){x.clips.splice(x.clips.length-cs.length);if(!had)L=L.filter(function(y){return y!==x});toast('手機空間不夠，沒有存進去');return false}M.x=x;unmk();return true}
$('m-save').onclick=function(){var cs=Q.cuts().map(function(o){var c={t:o.t};if(M.shot)try{c.img=shave(M.shot,M.shot.k,o.r[0],o.r[1],o.r[2],o.r[3])}catch(e){}return c});if(cs.length&&mput(cs))toast(cs.length>1?'存好了，'+cs.length+' 個重點':'存好了')};
$('m-all').onclick=function(){if(!M.shot||full10())return;var c={t:''};try{c.img=shave(M.shot,M.shot.k,0,0,1e5,1e5)}catch(e){toast('圖沒有存成功，請再試一次');return}if(mput([c]))toast('存好了，這一塊放進筆記了'+counted())};
$('m-fin').onclick=function(){var x=M.x;M.x=null;if(!x){home();return}save();mtell(x)};
[['m-t',1],['m-b',0]].forEach(function(o){var e=$(o[0]),up=o[1],y=null,t0,b0,md;
  e.addEventListener('pointerdown',function(v){if(y!=null)return;v.preventDefault();if(!$('m-ink').hidden)return;y=v.clientY;t0=M.t;b0=M.b;md=(up?M.t-y:y-M.b)<40?1:0;if(md)e.classList.add('on');try{e.setPointerCapture(v.pointerId)}catch(x){}});
  e.addEventListener('pointermove',function(v){if(y==null)return;var d=v.clientY-y;if(!md){if(Math.abs(d)<9)return;md=2;y=v.clientY;d=0}if(md===1){if(up)place(Math.min(M.b-MIN,Math.max(M.lo,t0+d)),M.b);else place(M.t,Math.max(M.t+MIN,Math.min(M.hi,b0+d)))}else place(t0+d,b0+d)});
  var fin=function(v){if(y==null)return;y=null;e.classList.remove('on');if(!md&&v.type==='pointerup')stepm(up?-1:1);if(M.tip<2){M.tip++;mtip()}};
  e.addEventListener('pointerup',fin);e.addEventListener('pointercancel',fin);
  e.addEventListener('keydown',function(v){if(!$('m-ink').hidden)return;if(v.key==='Enter'||v.key===' '){v.preventDefault();stepm(up?-1:1)}else if(v.key==='ArrowDown'||v.key==='ArrowUp'){v.preventDefault();var d=v.key==='ArrowDown'?16:-16;up?place(Math.min(M.b-MIN,M.t+d),M.b):place(M.t,Math.max(M.t+MIN,Math.min(M.hi,M.b+d)))}})});
addEventListener('resize',function(){if(view!=='v-demo')return;if(!$('m-back').hidden)unmk();mlim()});
$('v-demo').addEventListener('scroll',function(){this.scrollTop=0});

/* ── 圖片劃重點 ──
   手機版：分享截圖進來、或按「挑一張圖」→ Pic.java 認字 → __pic('ok',結果)。網頁版只有練習用的圖。
   橫著劃＝選字，直著滑＝捲動（touch-action:pan-y）；點一下劃好的就擦掉 */
var P=mkpen($('p-im'),function(p){$('p-ok').disabled=!p.K.length});
window.__pic=function(st,j){if(cur)save();pays();
  if(st==='wait'){undlg();picShow(null);return}
  if(st==='ok'){if(typeof j==='string')try{j=JSON.parse(j)}catch(e){j=null}if(j&&j.w>0&&j.h>0){picShow(j);return}}
  if(view==='v-pic')home();toast('打不開這張圖，請換一張試試')};
function picShow(j){show('v-pic');cur=null;P.j=j;var im=$('p-im');im.textContent='';im.hidden=!j;$('p-wait').hidden=!!j;$('p-all').disabled=!j;$('p-wr').scrollTop=0;
  var any=!!TX.flat(j).length;$('p-h').textContent=!j?'等一下就好':any?'用手指劃過要留的字':'這張圖裡沒有找到字';$('p-s').textContent=!j?'':any?'劃錯了，點一下黃色就擦掉':'還是可以整張存成圖';
  $('p-s').hidden=!j;
  if(j){var g=new Image();g.alt='要劃重點的圖片';g.width=j.w;g.height=j.h;g.src=j.src;g.draggable=false;im.append(g)}P.set(j,j?j.w:1,j?j.h:1)}
$('p-no').onclick=function(){if(P.K.length)ask('不存了？','剛剛劃的不會留下來。','不存',home);else home()};
$('p-ok').onclick=function(){picSave(P.cuts())};
$('p-all').onclick=function(){if(!full10())picSave([{t:'',r:[0,0,P.w,P.h]}],1)};
var busy=0;
function picSave(a,whole){if(busy)return;busy=1;var now=Date.now(),sid=/^[0-9a-z]{1,16}$/.test(P.j.s||'')?P.j.s:now.toString(36),bad=false;
  var cs=a.map(function(o,i){var x=Math.max(0,Math.round(o.r[0])),y=Math.max(0,Math.round(o.r[1])),w=Math.min(P.w-x,Math.round(o.r[2])),h=Math.min(P.h-y,Math.round(o.r[3])),c={t:o.t.slice(0,5000),at:now+i,f:'圖片'};
    if(NB&&NB.picKeep){var id=now.toString(36)+'p'+i.toString(36);try{if(NB.picKeep(id,x,y,w,h))c.p=id}catch(e){}}
    else try{var v=document.createElement('canvas'),k=Math.min(1,900/w);v.width=Math.round(w*k);v.height=Math.round(h*k);v.getContext('2d').drawImage($('p-im').querySelector('img'),x,y,w,h,0,0,v.width,v.height);c.img=v.toDataURL('image/jpeg',.72)}catch(e){}
    if(!c.t&&!c.p&&!c.img)bad=true;return c});
  if(bad){busy=0;toast('圖沒有存成功，請再試一次');return}
  var had=sess(sid),x=had||newSess(sid,now,'');cs.forEach(function(c){x.clips.push(c)});x.at=now;
  if(!put('dj.list',L)){x.clips.splice(x.clips.length-cs.length);if(!had)L=L.filter(function(y){return y!==x});unpic(cs);busy=0;toast('手機空間不夠，沒有存進去');return}
  var left=whole?counted():'';busy=0;if(NB&&NB.picSaved)try{NB.picSaved(cs.length)}catch(e){}
  home();dlg('<h2>存好了</h2><p class="sub gap">'+(a[0].t?'劃了 '+cs.length+' 個重點。有認錯的字，在筆記裡可以改。':'整張圖放進筆記了'+left+'。')+'</p><button class="btn gap2" type="button" id="d-y">回去繼續讀</button><button class="btn alt gap" type="button" id="d-n">讀完了</button>');
  $('d-y').onclick=function(){undlg();if(NB&&NB.maskOn&&NB.maskOn())NB.maskGo();else if(NB&&NB.leave)NB.leave()};$('d-n').onclick=function(){undlg();if(x.done)mnote(x);else mtell(x)}}
$('pc-go').onclick=function(){if(NB&&NB.pickPic)NB.pickPic();else window.__pic('ok',poster())};
/* 練習用的圖：自己畫的，字的位置量得到，所以不用真的認字 */
function poster(){var W=1080,c=document.createElement('canvas'),F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif',L2=[],b=0,g;c.width=W;c.height=1640;g=c.getContext('2d');
  g.fillStyle='#F3EFE6';g.fillRect(0,0,W,1640);g.fillStyle='#1F6F5C';g.fillRect(0,0,W,250);
  function line(t,x,y,s,col,bold){g.font=(bold?'700 ':'400 ')+s+'px '+F;g.fillStyle=col;g.textBaseline='alphabetic';var px=x,o=[],st=1;t.split('').forEach(function(ch){var w=g.measureText(ch).width;if(ch===' '){st=1;px+=w;return}g.fillText(ch,px,y);o.push([ch,px,y-s*.88,w,s*1.1,st]);st=0;px+=w});L2.push({b:b,x:x,y:y-s*.88,w:px-x,h:s*1.1,c:o})}
  line('搬家前一週',70,112,64,'#FFFFFF',1);line('先做這五件事',70,196,64,'#FFE27A',1);b++;
  [['先丟再包。三年沒用過的東西，','不要帶去新家。'],['每個箱子寫上房間和內容。','書很重，請放小箱子。'],['水電、瓦斯、網路，','至少提前 3 天約好時間。'],['證件和貴重物品自己帶，','不要放上貨車。'],['前一天把冰箱清空，','拔掉插頭放一個晚上。']].forEach(function(t,i){var y=300+i*190;g.fillStyle='#FFFFFF';g.beginPath();g.rect(50,y,980,166);g.fill();g.fillStyle='#E07A3F';g.beginPath();g.arc(120,y+83,40,0,7);g.fill();
    line(String(i+1),107,y+100,48,'#FFFFFF',1);b++;line(t[0],200,y+72,44,'#23303A',0);line(t[1],200,y+132,44,'#23303A',0);b++});
  [['搬家前','記得做'],['7 天','跟搬家公司確認時間'],['1 天','手機充飽電']].forEach(function(r,i){var y=1262+i*82;g.fillStyle=i?'#FFFFFF':'#D7E6DF';g.fillRect(50,y,980,80);line(r[0],80,y+54,38,'#23303A',!i);b++;line(r[1],380,y+54,38,'#23303A',!i);b++});
  line('Take photos before you unplug the cables.',70,1580,38,'#5A4B3A',0);return {w:W,h:1640,lines:L2,src:c.toDataURL('image/png')}}

/* ── 重點拿去用：全部集中、搜尋、存成檔案 ── */
function pts(x){return x.clips}
$('h-all').onclick=function(){$('al-q').value='';allp()};
function allp(){show('v-all');cur=null;var q=$('al-q').value.trim().toLowerCase(),n=0,b=$('al-l'),h='';L.slice().sort(function(a,c){return c.at-a.at}).forEach(function(x){pts(x).forEach(function(c){if(q&&(c.t+' '+x.t+' '+(c.f||'')).toLowerCase().indexOf(q)<0)return;n++;h+='<div class="clip">'+(c.t?'<p><span class="hl">'+esc(c.t)+'</span></p>':pimg(c,1))+'<div class="ft"><span class="sub" style="flex:none;white-space:nowrap">'+esc(when(c.at))+'</span><button class="lnk" type="button" data-id="'+esc(x.id)+'" style="min-width:0;overflow:hidden;text-overflow:ellipsis">'+esc(x.t.length>12?x.t.slice(0,12)+'…':x.t)+' ›</button></div></div>'})});
  $('al-n').textContent=q?(n?'找到 '+n+' 個':'沒有找到「'+$('al-q').value.trim()+'」'):'共 '+n+' 個，新的在前面。';b.innerHTML=h;b.hidden=!n;b.querySelectorAll('[data-id]').forEach(function(e){e.onclick=function(){var x=L.filter(function(y){return y.id===e.dataset.id})[0];if(!x)return;x.done?mnote(x):mtell(x)}})}
$('al-q').oninput=allp;
function md(t){return t.split('\n').map(function(l){return l.replace(/^《([\s\S]*)》讀後筆記$/,'# $1').replace(/^【(.*)】$/,'## $1').replace(/^・/,'- ').replace(/^　＋/,'  - ').replace(/^　/,'  ')}).join('\n').replace(/(^#+ .*)\n(?=\S)/gm,'$1\n\n')}
/* Excel 會把 = + - @ 開頭的當公式，前面加一撇 */
function cell(v){v=String(v==null?'':v);if(/^[=+\-@\t]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function dstr(t){var d=new Date(t),p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function csv(xs){var o=[['日期','文章','種類','內容','來源']];xs.forEach(function(x){pts(x).forEach(function(c){o.push([dstr(c.at),x.t,c.t?'重點':'圖',c.t||'一張圖，在 App 裡看',c.f])});if(x.mine)o.push([dstr(x.done||x.at),x.t,'用自己的話',x.mine,'']);if(x.rec&&x.rec.m)o.push([dstr(x.rec.at),x.t,'隔天還記得',x.rec.m,''])});return '\ufeff'+o.map(function(r){return r.map(cell).join(',')}).join('\r\n')}
function body(xs,k){if(k==='csv')return csv(xs);var ts=xs.map(function(x){var t=mtext(x).split('\n');t.splice(1,0,dstr(x.done||x.at));return t.join('\n')});return k==='md'?ts.map(md).join('\n\n---\n\n')+'\n':ts.join('\n\n──────────\n\n')+'\n'}
function fname(xs,k){var t=xs.length===1?xs[0].t:'讀進去 全部筆記';return (t.replace(/[\\/:*?"<>|\n\r\t#%&{}$!'@+`=]/g,' ').replace(/ +/g,' ').trim().slice(0,30)||'筆記')+' '+dstr(Date.now())+'.'+k}
var MIME={md:'text/markdown',txt:'text/plain',csv:'text/csv'};
function files(xs){xs=xs.filter(function(x){return x.done||pts(x).length});if(!xs.length){toast('還沒有筆記可以存');return}
  gate('存成檔案，是完整版的功能。單篇筆記隨時可以複製或分享，不用錢。',function(){pick2(xs)})}
function pick2(xs){dlg('<h2>存成哪一種檔？</h2>'+(xs.length>1?'<p class="sub gap">'+xs.length+' 篇筆記會放在同一個檔案裡。</p>':'')+[['md','筆記檔 .md','Notion、Obsidian 這類筆記軟體可以直接用'],['txt','純文字 .txt','什麼都打得開'],['csv','表格 .csv','用 Excel 開，一列一個重點']].map(function(o){return '<button class="fix" type="button" data-k="'+o[0]+'"><span class="g"><b>'+o[1]+'</b><br><span class="sub">'+o[2]+'</span></span></button>'}).join('')+'<button class="btn alt gap2" type="button" id="d-n">取消</button>');
  $('d-n').onclick=undlg;$('dlg-b').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;undlg();keepf(fname(xs,k),MIME[k],body(xs,k))}})}
function keepf(n,m,t){if(NB&&NB.saveFile){NB.saveFile(n,m,t);return}var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m+';charset=utf-8'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);toast('存好了：'+n)}
/* 手機存好或沒存成，回來說一聲 */
window.__saved=function(ok){toast(ok?'檔案存好了':'沒有存成功，請換一個位置再試一次')};
$('mn-f').onclick=function(){files([cur])};$('al-f').onclick=$('s-f').onclick=function(){files(L.slice().sort(function(a,b){return b.at-a.at}))};

/* ── 隔天 ── */
function again(x){cur=x;show('v-again');$('a-w').textContent=when(x.done)+'讀的';$('a-t').textContent=x.t;$('a-in').value=''}
$('a-ok').onclick=function(){cur.rec={at:Date.now(),m:$('a-in').value.trim()};save();mnote(cur)};

/* ── 設定 ── */
function sets(){show('v-set');pays();pro();$('s-v').textContent='讀進去 '+VER+'｜平安祈福工作室';document.querySelectorAll('.seg[data-k]').forEach(function(g){g.textContent='';g.dataset.o.split(',').forEach(function(o){var i=o.indexOf(':'),v=o.slice(0,i),b=document.createElement('button');b.type='button';b.textContent=o.slice(i+1);b.setAttribute('aria-pressed',String(String(S[g.dataset.k])===v));b.onclick=function(){S[g.dataset.k]=v;put('dj.set',S);theme();sets()};g.append(b)})})}
$('h-set').onclick=sets;$('s-pb').onclick=function(){sheet('')};
$('s-clr').onclick=function(){if(!L.length&&!get('dj.old',[]).length){toast('現在沒有筆記');return}ask('刪除全部筆記？',L.length?'共 '+L.length+' 篇，刪掉就不能復原。':'刪掉就不能復原。','全部刪除',function(){L.forEach(function(x){unpic(x.clips)});L=[];put('dj.old',[]);save();home();toast('都刪掉了')})};
document.querySelectorAll('[data-home]').forEach(function(b){b.onclick=function(){save();home()}});
$('dlg').onclick=function(e){if(e.target===this&&!$('d-i'))undlg()};
/* 手機的返回鍵：true＝我處理了 */
window.__back=function(){if(!$('dlg').hidden){undlg();return true}if(view==='v-home')return false;if(view==='v-demo'&&!$('m-back').hidden){unmk();return true}if(view==='v-pic'){$('p-no').onclick();return true}save();home();return true};
addEventListener('pagehide',save);document.addEventListener('visibilitychange',function(){if(document.hidden)save();else if(view==='v-home')home()});
window.__dj={get L(){return L},set L(v){L=v;save()},get cur(){return cur},text:mtext,home:home,S:S,theme:theme,M:M,P:P,Q:Q,place:place,Q:Q,PAY:PAY};
theme();home();
try{if(NB&&NB.ready)NB.ready()}catch(e){}
})();
