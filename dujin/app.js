(function(){
'use strict';
var VER='0.4.2',$=function(i){return document.getElementById(i)},NB=window.AndroidBridge,mem={};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
function get(k,d){try{var v=localStorage.getItem(k);return v==null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}}
function put(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
var S=Object.assign({fs:'m',len:'n',per:'4',again:'1',th:'a',mode:'sec',vw:'one',wn:3,wt:0},get('dj.set',{})),L=get('dj.list',[]),cur=null,view='',tt=0,pen=null,FS=26,LH=44;
function save(){if(cur&&!cur.done&&view!=='v-back')cur.at=Date.now();if(!put('dj.list',L))toast('手機空間不夠，這次的進度沒有存進去')}
function day(t){var d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function dayGap(t){var a=new Date(t),b=new Date();a.setHours(12,0,0,0);b.setHours(12,0,0,0);return Math.round((b-a)/864e5)}
function when(t){var g=dayGap(t);return g<=0?'今天':g===1?'昨天':g===2?'前天':(new Date(t).getMonth()+1)+' 月 '+new Date(t).getDate()+' 日'}
function show(v){view=v;$('toast').hidden=true;document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!==v});if(v!=='v-read'&&v!=='v-win')scrollTo(0,0);if(pen)penOff(1)}
function toast(t){var x=$('toast');x.textContent=t;x.classList.toggle('up',view==='v-read'||view==='v-win'||view==='v-demo'&&$('m-save').hidden);x.hidden=false;clearTimeout(tt);tt=setTimeout(function(){x.hidden=true},2600)}
function dlg(h){$('dlg-b').innerHTML=h;$('dlg').hidden=false}
function undlg(){$('dlg').hidden=true;$('dlg-b').textContent=''}
function ask(q,p,yes,fn){dlg('<h2>'+esc(q)+'</h2>'+(p?'<p class="sub gap">'+esc(p)+'</p>':'')+'<div class="row gap2"><button class="btn alt" type="button" id="d-n">不要</button><button class="btn" type="button" id="d-y">'+esc(yes)+'</button></div>');$('d-n').onclick=undlg;$('d-y').onclick=function(){undlg();fn()}}
function sysDark(){try{if(NB&&NB.isDark)return !!NB.isDark()}catch(e){}return matchMedia('(prefers-color-scheme:dark)').matches}
function theme(){var d=S.th==='d'||S.th==='a'&&sysDark();FS={s:22,m:26,l:31,x:37}[S.fs];LH=Math.round(FS*1.7);document.documentElement.style.setProperty('--lh',LH+'px');document.documentElement.dataset.t=d?'dark':'light';document.documentElement.style.setProperty('--s',{s:'22px',m:'26px',l:'31px',x:'37px'}[S.fs]);var c=document.querySelector('meta[name=theme-color]');c.content=d?'#12151D':'#F6F6F3';try{NB&&NB.setDark&&NB.setDark(d)}catch(e){}}
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme)}catch(e){}

/* ── 練習用的文章（自己寫的） ── */
var SMP=[
['社區停水通知','社區停水通知\n因為要清洗水塔，本社區將在 1 月 8 日（星期五）上午 9 點到下午 5 點停水。請各住戶提前一天儲水。\n如果家中有嬰兒或行動不便的長輩，可以先向管理室登記，由保全送桶裝水到府。每戶最多兩桶，沒有登記的住戶不另外提供。\n水塔清洗完成後，剛開始的水可能會有點濁。請先打開水龍頭放水三分鐘，再拿來煮飯或洗澡。\n停水期間請關閉熱水器，也不要使用洗衣機，以免機器空轉。如果下雨，清洗會延到 1 月 15 日，時間不變。'],
['專案進度信','各位同仁好，\n新系統的測試環境預計 1 月 15 日開放，但前提是資安審查要先通過。審查資料請在 1 月 6 日下班前交給小陳，晚交的模組會排到第二批，第二批的開放時間還沒有定。\n第一批只測三個功能：登入、查詢和匯款。報表功能這次不測，請不要先開測試案例，等下週的會議決定之後再說。\n測試期間發現的問題，一律登記在問題清單上，不要用私訊或電話回報，否則不會列入修正。嚴重的問題當天處理，其他的三個工作天內回覆。\n如果你的組員在 1 月 15 日到 1 月 22 日之間要請假，請先找好代理人，並在週五以前告訴我。'],
['慢郵差（小故事）','山上的村子有一位郵差，大家都叫他慢郵差。\n別的郵差一天跑三個村子，他一天只送一個。送信之前，他會先在門口站一下，看看信封上的名字，想一想這家人最近好不好。\n有一次，他送信給一位老太太。信很薄，老太太拿在手上，卻遲遲沒有打開。慢郵差沒有走，他說他正好走累了，想借一杯水喝。\n他喝水喝得很慢。老太太終於打開了信，讀完之後笑了，說孫子下個月要回來。\n回程的路上天已經黑了。有人問他，今天怎麼又只送一個村子？他說，信都送到了，人也看到了，這樣才算送完。']];

/* 舊版的整句記號（mk）換成螢光筆（hl：{'段-句':[[起,迄],…]}） */
L.forEach(function(x){if(x.mk&&x.secs){x.hl=x.hl||{};x.mk.forEach(function(k){var a=k.split('-'),t=((x.secs[a[0]]||{}).s||[])[a[1]];if(t&&!x.hl[k])x.hl[k]=[[0,t.length]]});delete x.mk}});

/* ── 首頁 ── */
var nSec=function(x){return x.secs.length},nSt=function(x){return x.secs.reduce(function(a,s){return a+s.s.length},0)};
function home(){if(pen)penOff(1);cur=null;undlg();show('v-home');pull();mkbtn();
  var d=S.again==='1'&&L.filter(function(x){return x.done&&!x.rec&&!x.skip&&dayGap(x.done)>=1&&dayGap(x.done)<=14}).sort(function(a,b){return a.done-b.done})[0];
  $('due').hidden=!d;if(d){$('due-w').textContent=when(d.done)+'讀的';$('due-t').textContent=d.t;$('due-go').onclick=function(){again(d)};$('due-no').onclick=function(){d.skip=1;save();home()}}
  $('h-how').hidden=L.length>0;$('h-lt').textContent=L.length?'你的文章':'手邊沒有文章？用這些試試';$('h-smp').hidden=!L.length;var na=L.reduce(function(a,x){return a+pts(x).length},0);$('h-all').hidden=!na;$('h-all').textContent='所有重點 '+na;$('smp').hidden=true;$('smp-b').hidden=false;
  var b=$('list');b.textContent='';if(L.length)L.slice().sort(function(a,c){return c.at-a.at}).forEach(function(x){
    var r=x.clips?item(x.t,clipSub(x),x.done?'看筆記':'說一遍',function(){x.done?note(x):mtell(x)}):item(x.t,x.done?when(x.done)+'讀完':/^(three|wcmp|ideas)$/.test(x.ph)?'讀完了，還沒整理筆記':x.sec||x.st?'讀到第 '+(x.sec+1)+' 小段，共 '+nSec(x)+' 段':'還沒開始，共 '+nSec(x)+' 小段',x.done?'看筆記':'接著讀',function(){x.done?note(x):resume(x,1)});b.append(r)});
  else samples(b);
  $('go').disabled=!$('in').value.trim()}
function item(t,s,a,fn){var r=document.createElement('button');r.type='button';r.className='item';r.innerHTML='<span class="g"><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span><span class="lnk">'+esc(a)+'</span>';r.onclick=fn;return r}
function samples(b){b.textContent='';SMP.forEach(function(x){b.append(item(x[0],nSec({secs:cut(x[1])})+' 小段','試讀',function(){prep(x[1],x[0])}))})}
$('smp-b').onclick=function(){samples($('smp'));$('smp').hidden=false;this.hidden=true};
$('in').oninput=function(){$('go').disabled=!this.value.trim()};
$('paste').onclick=function(){var ok=function(t){if(!t||!t.trim()){toast('剪貼簿裡沒有文字，先去複製要讀的內容');return}$('in').value=t;$('in').oninput();$('in').scrollTop=0};
  if(NB&&NB.paste){try{ok(NB.paste())}catch(e){ok('')}return}
  if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(ok,function(){$('in').focus();toast('請在格子裡長按，選「貼上」')});else{$('in').focus();toast('請在格子裡長按，選「貼上」')}};
$('file').onclick=function(){if(NB&&NB.openText)NB.openText();else $('f').click()};
$('f').onchange=function(){var f=this.files[0];this.value='';if(!f)return;if(f.size>2e6){toast('檔案太大了，請先挑一部分');return}var r=new FileReader();r.onload=function(){take(decode(r.result),f.name.replace(/\.[^.]+$/,''))};r.onerror=function(){toast('打不開這個檔案')};r.readAsArrayBuffer(f)};
function decode(b){try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){try{return new TextDecoder('big5').decode(b)}catch(e2){return ''}}}
/* 別的 App 分享過來、或打開檔案 */
function take(t,name){t=String(t||'').trim();if(!t){toast('裡面沒有文字');return}if(/^https?:\/\/\S+$/.test(t)){home();dlg('<h2>這是網址，不是文章</h2><p class="sub gap">這個 App 不會連上網路抓文章。請在網頁上長按、全選文字、複製，再回來按「貼上」。</p><button class="btn gap2" type="button" id="d-y">知道了</button>');$('d-y').onclick=undlg;return}prep(t,name)}
/* 手機版交進來的：先把讀到一半的存好，再打開新的。st＝ok／empty／big／bad */
window.__share=function(t,name,st){if(cur)save();
  if(st==='big'){toast('檔案太大了，請先挑一部分');return}
  if(st==='bad'){toast('打不開這個檔案，目前只能讀純文字檔（.txt）');return}
  undlg();take(t,String(name||'').replace(/\.[^.]+$/,''))};
window.__theme=theme;
$('go').onclick=function(){take($('in').value)};
function cut(t){return TX.split(t,{max:S.len==='s'?34:58,per:+S.per})}

/* ── 開始前 ── */
var P=null,raw0='',QS=['重點是什麼','要我做什麼','時間和條件','跟我有什麼關係'];
function prep(t,name,all){raw0=t;var td=all?{t:t,x:[]}:TX.tidy(t);t=td.t;var secs=cut(t);if(!secs.length){toast('裡面沒有文字');return}if(t.length>60000){toast('太長了，請先貼其中一章')
    ;return}
  P={raw:t,secs:secs};var sk=$('p-x');sk.hidden=!td.x.length&&!all;if(all){sk.innerHTML='<p class="sub">全部的字都留著。</p><button class="lnk" type="button">還是跳過不像內文的字</button>';sk.querySelector('button').onclick=function(){prep(raw0,name)}}
  else if(td.x.length){sk.innerHTML='<details><summary>跳過了 '+td.x.length+' 行不像內文的字</summary><p class="sub">'+td.x.map(esc).join('<br>')+'</p><button class="lnk" type="button">不要跳過，全部留著</button></details>';sk.querySelector('button').onclick=function(){prep(raw0,name,1)}}
  $('p-t').value=(name||TX.title(t)).slice(0,40);var n=nSt(P),m=Math.max(2,Math.round((TX.units(t)/230+secs.length*.7)));
  $('p-n').textContent=n+' 句，分成 '+secs.length+' 小段，大約 '+m+' 分鐘。'+(secs.length>14?'不用一次讀完。':'');
  $('p-q').value='';var c=$('p-c');c.textContent='';QS.forEach(function(q){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=q;b.setAttribute('aria-pressed','false');b.onclick=function(){var on=b.getAttribute('aria-pressed')==='true';c.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed',String(!on));$('p-q').value=''};c.append(b)});
  $('p-m').hidden=secs.length<2||secs.length>8;when2();vw2();
  show('v-prep')}
/* 每一小段停，還是讀完再說。太長的一律分段停，只有一小段的當然是讀完再說 */
function when2(){var n=P?P.secs.length:0;P.mode=n<2?'end':n>8?'sec':S.mode;$('p-m').querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.m===P.mode));b.onclick=function(){S.mode=b.dataset.m;put('dj.set',S);when2()}});
  $('p-mn').textContent=P.mode==='sec'?'每讀 '+S.per+' 句左右停一次，比較不會漏看。最後再說一次整篇。':'一路讀到最後，再把整篇說一遍。比較難，適合短的文章。'}
function vw2(){$('p-v').querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.v===S.vw));b.onclick=function(){S.vw=b.dataset.v;put('dj.set',S);vw2()}});
  $('p-vn').textContent=S.vw==='win'?'整篇先遮住，只開一個窗。上下兩條邊用手指拉，一次看多少，你自己決定。':'一次只出現一句，按了才有下一句。'}
$('p-q').oninput=function(){$('p-c').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')})};
$('p-go').onclick=function(){if(!P)return;var s=$('p-c').querySelector('[aria-pressed=true]');
  var x={id:Date.now().toString(36),t:$('p-t').value.trim()||TX.title(P.raw)||'沒有標題',raw:P.raw,secs:P.secs,q:$('p-q').value.trim()||(s?s.textContent:''),sec:0,st:0,ph:'read',mode:P.mode,vw:S.vw,wd:0,hl:{},notes:[],ideas:[],at:Date.now()};
  P=null;L.push(x);$('in').value='';save();resume(x)};
function resume(x,ask){if(ask&&Date.now()-x.at>18e5&&recap(x))return;cur=x;view='';save();if(x.ph==='tell')tell();else if(x.ph==='cmp')cmp();else if(x.ph==='three')three();else if(x.ph==='wcmp')wcmp();else if(x.ph==='ideas')ideas();else read()}

/* ── 隔了一陣子再打開：先看上一段自己寫的，再接著讀 ── */
function recap(x){if(!/^(read|tell|cmp)$/.test(x.ph)||!x.sec&&!x.st)return false;
  var n=x.notes[x.sec-1]||{},h='';if(n.m||n.fx&&n.fx.length)h='<p class="lb gap2">上一段，你寫的是</p><div class="box said">'+esc(n.m||'')+(n.fx.length?'<ul style="margin:0;padding-left:1.2em">'+n.fx.map(function(f){return '<li>'+esc(f)+'</li>'}).join('')+'</ul>':'')+'</div>';
  else if(x.ph==='read'){var q=[];x.secs.slice(0,x.sec).forEach(function(s){q=q.concat(s.s)});q=q.concat(x.secs[x.sec].s.slice(0,x.st)).slice(-2);if(q.length)h='<p class="lb gap2">上次最後讀到這裡</p><div class="box org">'+q.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'}
  if(!h)return false;
  if(x.ideas.length)h+='<p class="lb gap2">你想到的</p><div class="box">'+x.ideas.slice(-3).map(function(d){return '<div class="sec">'+esc(d.t)+'</div>'}).join('')+'</div>';
  show('v-back');cur=x;$('b-w').textContent=(dayGap(x.at)>0?when(x.at)+'讀到':'上次讀到')+'第 '+(x.sec+1)+' 小段，共 '+nSec(x)+' 段'+(x.q?'。想找：'+x.q:'');$('b-t').textContent=x.t;$('b-b').innerHTML=h;$('b-ok').onclick=function(){resume(x)};return true}

/* ── 一次一句 ── */
var lock=0;
var key=function(){return cur.sec+'-'+cur.st},HL=function(x){return x.hl||(x.hl={})},stars=function(x){var o={};for(var k in HL(x))if(x.hl[k].length)o[k]=1;return o},
  starred=function(x){return Object.keys(stars(x)).map(function(k){var a=k.split('-');return {a:+a[0],b:+a[1],t:(x.secs[a[0]]||{s:[]}).s[a[1]],h:x.hl[k]}}).filter(function(o){return o.t}).sort(function(p,q){return p.a-q.a||p.b-q.b})};
/* 一句話加上螢光筆 */
function lit(t,h){var o='',i=0;(h||[]).forEach(function(r){o+=esc(t.slice(i,r[0]))+'<span class="hl">'+esc(t.slice(r[0],r[1]))+'</span>';i=r[1]});return o+esc(t.slice(i))}
var pos=function(){return '第 '+(cur.sec+1)+' 小段，共 '+nSec(cur)+' 段'};
function read(all){cur.ph='read';if(cur.vw==='win'&&!all){$('r-b').textContent='';win();return}$('q-x').textContent='';show('v-read');var s=cur.secs[cur.sec];$('r-n').textContent=(cur.sec+1)+' / '+nSec(cur);$('r-n').setAttribute('aria-label',pos());
  var done=cur.secs.slice(0,cur.sec).reduce(function(a,q){return a+q.s.length},0)+cur.st;$('prog').firstChild.style.width=(done/nSt(cur)*100)+'%';
  $('r-q').hidden=!cur.q;$('r-q').textContent='想找：'+cur.q;
  var hl=HL(cur),b=$('r-b');b.innerHTML=(s.h?'<p class="hd">'+esc(s.h)+'</p>':'')+s.s.slice(0,all?s.s.length:cur.st+1).map(function(t,i){return '<p class="st'+(!all&&i<cur.st?' old':'')+'" data-k="'+cur.sec+'-'+i+'">'+lit(t,hl[cur.sec+'-'+i])+'</p>'}).join('');
  var last=all||cur.st>=s.s.length-1,end=cur.mode==='end';$('next').innerHTML=all?'好，再說一次':last&&end?(cur.sec<nSec(cur)-1?'下一句':'全部讀完了'):last?'這段讀完了':'下一句';$('next').dataset.all=all?1:'';
  if(!all&&!get('dj.tip',0)&&cur.sec===0&&cur.st===0)$('next').innerHTML='下一句<small>這句讀完了再按，不急</small>';
  $('prev').disabled=!!all||cur.st===0&&cur.sec===0;
  idn();$('star').disabled=!!all;$('r-v').hidden=!!all;
  var p=$('page');requestAnimationFrame(function(){var c=b.lastElementChild;if(all){p.scrollTop=0;return}var a=c.getBoundingClientRect(),v=p.getBoundingClientRect();p.scrollTop+=a.height>v.height-24?a.top-v.top-10:Math.max(-p.scrollTop,a.bottom-v.bottom+22)})}
function idn(){var n=cur.ideas.length;$('idea').textContent=$('q-idea').textContent=n?'💭 想到 '+n:'💭 我想到'}
/* ── 螢光筆：手指在字上劃過去；點一下劃好的就擦掉 ── */
function penOn(box,bar,whole){pen={box:box,bar:bar,C:[],a:-1,b:-1,id:null};box.classList.add('pen');bar.classList.add('pen');bar.querySelector('.pn').hidden=false;bar.querySelector('.pw').hidden=!whole;
  var v=box.getBoundingClientRect();box.querySelectorAll('.st').forEach(function(e){var r=e.getBoundingClientRect();if(r.bottom<v.top-4||r.top>v.bottom+4)return;chars(e)});pen.C=[].slice.call(box.querySelectorAll('.c'));pen.C.forEach(function(c,i){c.dataset.n=i})}
function sent(k){var a=k.split('-');return cur.secs[a[0]].s[a[1]]}
function chars(e){var k=e.dataset.k,t=sent(k),h=HL(cur)[k]||[];e.innerHTML=t.split('').map(function(c,i){return '<span class="c'+(h.some(function(r){return i>=r[0]&&i<r[1]})?' hl':'')+'" data-i="'+i+'">'+esc(c)+'</span>'}).join('')}
function penOff(quiet){if(!pen)return;var p=pen;pen=null;p.box.classList.remove('pen');p.bar.classList.remove('pen');p.bar.querySelector('.pn').hidden=true;p.box.querySelectorAll('.st').forEach(function(e){if(e.querySelector('.c')){var k=e.dataset.k;e.innerHTML=lit(sent(k),HL(cur)[k])}});if(!quiet)save()}
/* 手指在哪個字上；落在行和行中間就找最近的 */
function at(x,y){var d=[0,-10,10,-20,20];for(var i=0;i<d.length;i++){var e=document.elementFromPoint(x,y+d[i]);if(e&&e.classList.contains('c')&&pen.box.contains(e))return +e.dataset.n}
  var b=-1,m=1e9;pen.C.forEach(function(c,n){var r=c.getBoundingClientRect();if(y<r.top-14||y>r.bottom+14)return;var q=Math.abs((r.left+r.right)/2-x);if(q<m){m=q;b=n}});return m<60?b:-1}
var LT=/[A-Za-z0-9.,%$'’\-]/;
function span(){var a=Math.min(pen.a,pen.b),b=Math.max(pen.a,pen.b),C=pen.C,w=function(i,j){return C[i]&&C[j]&&C[i].parentNode===C[j].parentNode&&LT.test(C[i].textContent)&&LT.test(C[j].textContent)};while(w(a-1,a))a--;while(w(b,b+1))b++;return [a,b]}
function tint(){var r=pen.a<0?[1,0]:span();pen.C.forEach(function(c,i){c.classList.toggle('tmp',i>=r[0]&&i<=r[1])})}
function mark(k,a,b){var h=(HL(cur)[k]||[]).concat([[a,b]]).sort(function(p,q){return p[0]-q[0]}),o=[];h.forEach(function(r){var q=o[o.length-1];if(q&&r[0]<=q[1])q[1]=Math.max(q[1],r[1]);else o.push(r.slice())});cur.hl[k]=o}
function repaint(){pen.C.forEach(function(c){var h=HL(cur)[c.parentNode.dataset.k]||[],i=+c.dataset.i;c.classList.remove('tmp');c.classList.toggle('hl',h.some(function(r){return i>=r[0]&&i<r[1]}))})}
function pdown(e){if(!pen||pen.id!=null)return;var n=at(e.clientX,e.clientY);if(n<0)return;e.preventDefault();pen.id=e.pointerId;pen.a=pen.b=n;pen.mv=0;try{pen.box.setPointerCapture(e.pointerId)}catch(x){}tint()}
function pmove(e){if(!pen||pen.id!==e.pointerId)return;e.preventDefault();var n=at(e.clientX,e.clientY);if(n>=0&&n!==pen.b){pen.b=n;pen.mv=1;tint()}}
function pup(e){if(!pen||pen.id!==e.pointerId)return;pen.id=null;var c=pen.C[pen.a],k=c.parentNode.dataset.k,i=+c.dataset.i,h=HL(cur)[k]||[];
  if(e.type==='pointercancel'){}
  else if(!pen.mv&&h.some(function(r){return i>=r[0]&&i<r[1]})){cur.hl[k]=h.filter(function(r){return !(i>=r[0]&&i<r[1])});if(!cur.hl[k].length)delete cur.hl[k]}
  else{var r=span(),g={};for(var n=r[0];n<=r[1];n++){var q=pen.C[n],kk=q.parentNode.dataset.k,ii=+q.dataset.i;if(!g[kk])g[kk]=[ii,ii+1];g[kk][1]=ii+1}
    for(var x in g){var t=sent(x),a=g[x][0],b=g[x][1];while(a<b&&/\s/.test(t[a]))a++;while(b>a&&/\s/.test(t[b-1]))b--;if(b>a)mark(x,a,b)}
    if(!get('dj.tip2',0)){put('dj.tip2',1);toast('劃起來的字，讀完會整理在筆記裡')}}
  pen.a=pen.b=-1;repaint();save()}
[$('r-b'),$('q-p')].forEach(function(b){b.addEventListener('pointerdown',pdown);b.addEventListener('pointermove',pmove);b.addEventListener('pointerup',pup);b.addEventListener('pointercancel',pup);b.addEventListener('touchmove',function(e){if(pen)e.preventDefault()},{passive:false})});
$('star').onclick=function(){penOn($('r-b'),$('cover'),1)};
$('q-pen').onclick=function(){penOn($('q-p'),$('q-b'),0)};
document.querySelectorAll('.pd').forEach(function(b){b.onclick=function(){penOff()}});
$('pw').onclick=function(){var k=key(),t=sent(k),h=HL(cur)[k]||[];if(h.length===1&&h[0][0]===0&&h[0][1]===t.length)delete cur.hl[k];else cur.hl[k]=[[0,t.length]];repaint();save()};

/* ── 窗：整篇遮住，只露出中間一塊；上下兩條邊可以拉 ── */
var W={top:0,n:3,max:3};
function win(){show('v-win');idn();var one=cur.mode!=='end'||nSec(cur)<2,hl=HL(cur);
  $('q-x').innerHTML=cur.secs.map(function(s,i){if(one&&i!==cur.sec)return '';return (s.h?'<p class="hd">'+esc(s.h)+'</p>':'')+'<p>'+s.s.map(function(t,j){var k=i+'-'+j,sp=j&&!/[\u3000-\u9fff\uff00-\uffef]$/.test(s.s[j-1])?' ':'';return sp+'<span class="st" data-k="'+k+'">'+lit(t,hl[k])+'</span>'}).join('')+'</p>'}).join('');
  $('q-q').hidden=!cur.q;$('q-q').textContent='想找：'+cur.q;fit();
  var e=$('q-x').querySelector('[data-k="'+key()+'"]');var r=e?line(e)+(cur.wd||0):0;if(!cur.st&&!cur.wd&&cur.secs[cur.sec].h)r--;go(r,1);
  $('q-hint').hidden=!!get('dj.tip3',0)}
/* 某一句的第一行在第幾行 */
function line(e){var r=e.getClientRects()[0];return Math.max(0,Math.round((r.top-$('q-x').getBoundingClientRect().top-(LH-r.height)/2)/LH))}
function fit(){var H=$('v-win').clientHeight,hd=$('q-h').offsetHeight,bt=$('q-b').querySelector('.in').scrollHeight+$('q-g2').offsetHeight+30;
  W.hd=hd;W.max=Math.max(1,Math.floor((H-hd-bt)/LH));W.free=H-hd-bt;W.n=Math.min(W.max,Math.max(1,S.wn));W.top=Math.min(Math.max(0,S.wt),W.free-W.n*LH);if(!S.wt)W.top=Math.min(Math.round(W.free*.18),W.free-W.n*LH);size()}
function size(){$('q-t').style.height=(W.hd+W.top)+'px';$('q-p').style.height=W.n*LH+'px';$('q-x').style.paddingBottom=(W.n-1)*LH+'px';[$('q-g1'),$('q-g2')].forEach(function(g){g.setAttribute('aria-valuemin',1);g.setAttribute('aria-valuemax',W.max);g.setAttribute('aria-valuenow',W.n);g.setAttribute('aria-valuetext','一次看 '+W.n+' 行')});btn()}
function rows(){return Math.max(1,Math.round(($('q-x').scrollHeight-(W.n-1)*LH)/LH))}
function row(){return Math.round($('q-p').scrollTop/LH)}
function blank(n){var y=$('q-x').getBoundingClientRect().top+n*LH+LH/2;return ![].some.call($('q-x').querySelectorAll('.st,.hd'),function(e){return [].some.call(e.getClientRects(),function(r){return y>r.top-LH/4&&y<r.bottom+LH/4})})}
function go(n,quiet){n=Math.max(0,Math.min(rows()-1,n));$('q-p').scrollTop=n*LH;btn();if(!quiet)spot()}
/* 記下讀到哪一句，換字級、換讀法都接得上 */
function spot(){var n=row(),b=null,l=0;$('q-x').querySelectorAll('.st').forEach(function(e){var k=line(e);if(k<=n){b=e;l=k}});if(!b)return;var a=b.dataset.k.split('-');cur.sec=+a[0];cur.st=+a[1];cur.wd=n-l;save();head()}
function head(){var s=cur.secs[cur.sec],done=cur.secs.slice(0,cur.sec).reduce(function(a,q){return a+q.s.length},0)+cur.st;$('q-n').textContent=(cur.sec+1)+' / '+nSec(cur);$('q-n').setAttribute('aria-label',pos());$('q-i').style.width=(done/nSt(cur)*100)+'%'}
function btn(){if(!cur)return;var end=row()+W.n>=rows();$('q-next').textContent=end?(cur.mode==='end'?'全部讀完了':'這段讀完了'):'往下讀';$('q-prev').disabled=row()<=0&&(cur.mode==='end'||!cur.sec);head()}
$('q-next').onclick=function(){var t=Date.now();if(t-lock<350)return;lock=t;put('dj.tip3',1);$('q-hint').hidden=true;var n=row()+W.n;if(n>=rows()){cur.st=cur.secs[cur.sec].s.length-1;cur.wd=0;save();cur.mode==='end'?three():tell();return}while(n<rows()-1&&blank(n))n++;go(n)};
$('q-prev').onclick=function(){var n=row();if(n>0){n=Math.max(0,n-W.n);while(n>0&&blank(n))n--;go(n)}else if(cur.sec>0&&cur.mode!=='end'){cur.sec--;cur.st=0;cur.wd=0;save();win();go(Math.max(0,rows()-W.n))}};
$('q-idea').onclick=function(){$('idea').onclick()};
var sct=0;$('q-p').addEventListener('scroll',function(){if(view!=='v-win'||W.drag)return;clearTimeout(sct);sct=setTimeout(function(){if(view!=='v-win'||!cur)return;btn();spot()},140)});
/* 拉邊：上面那條往下拉，會蓋住前面幾行；下面那條決定看到哪裡 */
[$('q-g1'),$('q-g2')].forEach(function(g,up){up=!up;
  function by(d){/* d＝多幾行（正的往下） */
    if(up){var n=Math.max(1,Math.min(W.n+Math.floor(W.top/LH),W.n-d));d=W.n-n;if(!d)return;var r=row();W.top+=d*LH;W.n=n;size();go(r+d,1)}
    else{var m=Math.max(1,Math.min(Math.floor((W.free-W.top)/LH),W.n+d));if(m===W.n)return;W.n=m;size()}
    S.wn=W.n;S.wt=Math.max(1,Math.round(W.top))}
  var y=null;g.addEventListener('pointerdown',function(e){if(pen)return;e.preventDefault();y=e.clientY;W.drag=1;g.classList.add('on');try{g.setPointerCapture(e.pointerId)}catch(x){}});
  g.addEventListener('pointermove',function(e){if(y==null)return;var d=Math.round((e.clientY-y)/LH);if(d){var a=up?W.top:W.n*LH;by(d);y+=(up?W.top-a:W.n*LH-a)}});
  var fin=function(){if(y==null)return;y=null;W.drag=0;g.classList.remove('on');put('dj.set',S);put('dj.tip3',1);$('q-hint').hidden=true;btn();spot()};g.addEventListener('pointerup',fin);g.addEventListener('pointercancel',fin);g.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});
  g.addEventListener('keydown',function(e){var d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d)return;e.preventDefault();by(d);put('dj.set',S);btn();spot()})});
addEventListener('resize',function(){if(view==='v-win'&&cur){var n=cur.sec+'-'+cur.st,w=cur.wd||0;if(pen)penOff();fit();var e=$('q-x').querySelector('[data-k="'+n+'"]');if(e)go(line(e)+w,1)}});
function swap(v){if(pen)penOff();cur.vw=v;S.vw=v;put('dj.set',S);cur.wd=0;save();read()}
$('r-v').onclick=function(){swap('win')};$('q-v').onclick=function(){swap('one')};
$('next').onclick=function(){var n=Date.now();if(n-lock<350)return;lock=n;var s=cur.secs[cur.sec];if(this.dataset.all){tell();return}put('dj.tip',1);if(cur.st<s.s.length-1){cur.st++;save();read()}else if(cur.mode==='end'){if(cur.sec<nSec(cur)-1){cur.sec++;cur.st=0;save();read()}else three()}else tell()};
$('prev').onclick=function(){if(cur.st>0)cur.st--;else if(cur.sec>0){cur.sec--;cur.st=cur.secs[cur.sec].s.length-1}save();read()};
$('idea').onclick=function(){dlg('<h2>想到什麼，先放在這裡</h2><p class="sub gap">寫幾個字就好，讀完再回來看原文有沒有說。</p><textarea id="d-i" class="gap" rows="3" maxlength="120" placeholder="例如：會不會延期？"></textarea><div class="row gap"><button class="btn alt" type="button" id="d-n">取消</button><button class="btn" type="button" id="d-y">放好</button></div>');
  $('d-n').onclick=undlg;$('d-y').onclick=function(){var t=$('d-i').value.trim();undlg();if(t){cur.ideas.push({t:t,sec:cur.sec,v:''});save();idn()}};setTimeout(function(){var e=$('d-i');e&&e.focus()},60)};

/* ── 蓋起來，說一遍 ── */
function tell(){cur.ph='tell';save();show('v-tell');$('t-n').textContent=(cur.sec+1)+' / '+nSec(cur);var n=cur.notes[cur.sec]||{};$('t-in').value=n.m||'';$('t-ok').disabled=!$('t-in').value.trim()}
$('t-in').oninput=function(){$('t-ok').disabled=!this.value.trim();cur.notes[cur.sec]=Object.assign(cur.notes[cur.sec]||{fx:[]},{m:this.value.trim(),say:0});clearTimeout(tell.t);tell.t=setTimeout(save,500)};
$('t-ok').onclick=function(){told($('t-in').value.trim(),0)};
$('t-say').onclick=function(){told('',1)};
$('t-re').onclick=function(){cur.st=cur.secs[cur.sec].s.length-1;read(true)};
function told(m,say){var o=cur.notes[cur.sec]||{};cur.notes[cur.sec]={m:m,say:say,fx:o.fx||[]};cmp()}

/* ── 對照 ── */
var KN={num:'數字、時間',if:'條件',no:'不、沒有',but:'例外、轉折'};
function paint(s){var o='',i=0;TX.find(s).forEach(function(m){o+=esc(s.slice(i,m.a))+'<mark class="k-'+m.k+'">'+esc(m.w)+'</mark>';i=m.e});return o+esc(s.slice(i))}
/* 「＋ 補上」：n.fx 是那份筆記補進去的地方 */
function fixb(m,n){var f=document.createElement('button');f.type='button';f.className='fix';var on=n.fx.indexOf(m.c)>=0;
  f.innerHTML='<span class="g">'+m.ks.map(function(k){return '<span class="tag k-'+k+'">'+KN[k]+'</span>'}).join(' ')+'<br>'+esc(m.c)+'</span><span class="a"></span>';
  var set=function(){f.setAttribute('aria-pressed',String(on));f.querySelector('.a').textContent=on?'✓ 補好了':'＋ 補上'};set();
  f.onclick=function(){on=!on;var i=n.fx.indexOf(m.c);if(on&&i<0)n.fx.push(m.c);if(!on&&i>=0)n.fx.splice(i,1);set();save()};return f}
function cmp(){cur.ph='cmp';save();show('v-cmp');var s=cur.secs[cur.sec],n=cur.notes[cur.sec]||(cur.notes[cur.sec]={m:'',say:1,fx:[]});
  $('c-n').textContent=(cur.sec+1)+' / '+nSec(cur);$('c-m').textContent=n.m||'說給自己聽了，沒有寫下來。';$('c-m').classList.toggle('sub',!n.m);
  $('c-o').innerHTML=s.s.map(function(t){return '<p>'+paint(t)+'</p>'}).join('');
  var ms=TX.missed(s.s,n.m).slice(0,8),b=$('c-fx');b.textContent='';
  if(ms.length){var h=document.createElement('div');h.innerHTML='<p class="lb" style="margin:0">'+(n.m?'這些地方你沒寫到':'這些地方，剛剛有說到嗎？')+'</p><p class="sub">'+(n.m?'重要的點一下，補進筆記。':'沒說到又重要的，點一下補進筆記。')+'</p>';b.append(h);
    ms.forEach(function(m){b.append(fixb(m,n))})}
  else b.innerHTML=n.m?'<p><b>這段的數字、條件和「不」，你都寫到了。</b></p>':'<p class="sub">這段沒有容易看漏的數字或條件，跟你說的對一下就好。</p>';
  $('c-ok').textContent=cur.sec<nSec(cur)-1?'下一小段':'全部讀完了'}
$('c-ok').onclick=function(){if(cur.sec<nSec(cur)-1){cur.sec++;cur.st=0;cur.wd=0;save();read()}else three()};

/* ── 讀完：三句話、我想到的、筆記 ── */
function three(){cur.ph='three';save();show('v-three');$('e-q').hidden=!cur.q;$('e-q').textContent='一開始想找的是：'+cur.q;$('e-in').value=(cur.whole||{}).m||(cur.sum||[]).filter(Boolean).join('\n');$('e-ok').disabled=!$('e-in').value.trim()}
$('e-in').oninput=function(){var t=this.value.trim();$('e-ok').disabled=!t;cur.whole=Object.assign(cur.whole||{fx:[]},{m:t,say:0});clearTimeout(three.t);three.t=setTimeout(save,500)};
$('e-ok').onclick=function(){whole($('e-in').value.trim(),0)};
$('e-say').onclick=function(){whole('',1)};
$('e-no').onclick=function(){delete cur.whole;delete cur.sum;fin2()};
function whole(m,say){cur.whole={m:m,say:say,fx:(cur.whole||{}).fx||[]};delete cur.sum;wcmp()}
function fin2(){if(cur.ideas.length)ideas();else finish()}
/* 整篇的對照：先列最要緊的 8 個，其他收起來 */
function wcmp(){var w=cur.whole;if(!w){three();return}cur.ph='wcmp';save();show('v-wcmp');
  $('w-m').textContent=w.m||'說給自己聽了，沒有寫下來。';$('w-m').classList.toggle('sub',!w.m);
  var st=starred(cur);$('w-st').hidden=!st.length;$('w-sl').innerHTML=st.map(function(o){return '<div class="sec">'+lit(o.t,o.h)+'</div>'}).join('');
  var ms=TX.missedAll(cur.secs.map(function(s){return s.s}),w.m,stars(cur),cur.notes.map(function(n){return n?(n.m||'')+n.fx.join('，'):''}),8),b=$('w-fx');b.textContent='';
  if(ms.length){var h=document.createElement('div');h.innerHTML='<p class="lb" style="margin:0">'+(w.m?'這些地方你沒說到':'這些地方，剛剛有說到嗎？')+'</p><p class="sub">不用全部都補。重要的點一下，放進筆記。</p>';b.append(h);
    ms.filter(function(m){return m.big}).forEach(function(m){b.append(fixb(m,w))});
    var rest=ms.filter(function(m){return !m.big});if(rest.length){var d=document.createElement('details'),u=document.createElement('summary');u.textContent='再看另外 '+rest.length+' 個';d.append(u);rest.forEach(function(m){d.append(fixb(m,w))});b.append(d)}}
  else b.innerHTML=w.m?'<p><b>數字、條件和「不」，你都說到了。</b></p>':'<p class="sub">這篇沒有容易看漏的數字或條件，跟你說的對一下就好。</p>';
  $('w-d').open=TX.units(cur.raw)<=260;$('w-o').innerHTML=cur.secs.map(function(s){return (s.h?'<p class="hd">'+esc(s.h)+'</p>':'')+s.s.map(function(t){return '<p>'+paint(t)+'</p>'}).join('')}).join('');
  $('w-ok').textContent=cur.ideas.length?'下一步':'看整理好的筆記'}
$('w-ok').onclick=fin2;$('w-back').onclick=three;
function ideas(){cur.ph='ideas';save();show('v-idea');var b=$('i-l');b.textContent='';cur.ideas.forEach(function(d){var x=document.createElement('div');x.className='box';x.style.cssText='padding:14px 16px;margin-top:12px';x.innerHTML='<p style="font-weight:700">'+esc(d.t)+'</p><div class="seg gap"></div><details><summary>看當時那一段</summary><p>'+esc((cur.secs[d.sec]||{s:[]}).s.join(''))+'</p></details>';
    var g=x.querySelector('.seg');[['y','原文有說'],['n','說的不同'],['?','還不知道']].forEach(function(o){var c=document.createElement('button');c.type='button';c.textContent=o[1];c.setAttribute('aria-pressed',String(d.v===o[0]));c.onclick=function(){d.v=d.v===o[0]?'':o[0];save();g.querySelectorAll('button').forEach(function(z,i){z.setAttribute('aria-pressed',String(d.v===['y','n','?'][i]))})};g.append(c)});b.append(x)})}
$('i-ok').onclick=finish;$('i-back').onclick=function(){cur.whole?wcmp():three()};
function finish(){cur.ph='done';cur.done=cur.done||Date.now();save();note(cur,true)}
var VN={y:'原文有說',n:'原文說的不同','?':'還不知道','':'還沒對照'};
function note(x,fresh){if(x.clips){mnote(x,fresh);return}cur=x;show('v-note');$('n-t').textContent=x.t;$('n-d').textContent=when(x.done)+'讀完'+(x.q?'，想找：'+x.q:'')+(fresh&&S.again==='1'?'。明天打開時，會問你還記得什麼。':'');
  var h='',any=x.notes.some(function(n){return n&&(n.m||n.fx.length)});
  var w=x.whole||{m:(x.sum||[]).join('\n'),fx:[]},st=starred(x),ul=function(f){return f.length?'<ul>'+f.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>':''};
  if(w.m||w.fx.length)h+='<p class="lb gap2">整篇，用自己的話</p><div class="box sec" style="border:1px solid var(--line)">'+(w.m?'<p style="white-space:pre-wrap">'+esc(w.m)+'</p>':'')+ul(w.fx)+'</div>';
  if(st.length)h+='<p class="lb gap2">劃起來的字</p><div class="box">'+st.map(function(o){return '<div class="sec">'+lit(o.t,o.h)+'</div>'}).join('')+'</div>';
  if(x.rec&&x.rec.m)h+='<p class="lb gap2">隔天還記得的</p><div class="box said">'+esc(x.rec.m)+'</div>';
  if(x.ideas.length)h+='<p class="lb gap2">我想到的</p><div class="box">'+x.ideas.map(function(d){return '<div class="sec">'+esc(d.t)+'<br><span class="sub">'+VN[d.v]+'</span></div>'}).join('')+'</div>';
  h+='<p class="lb gap2">每一小段</p>'+(any?'':'<p class="sub" style="margin-bottom:8px">這次沒有寫筆記，原文都還在。</p>')+'<div class="box">'+x.secs.map(function(s,i){var n=x.notes[i]||{fx:[]};return '<div class="sec">'+(s.h?'<p class="hd" style="margin:0">'+esc(s.h)+'</p>':'')+(n.m?'<p>'+esc(n.m)+'</p>':'')+(n.fx.length?'<ul>'+n.fx.map(function(f){return '<li>'+esc(f)+'</li>'}).join('')+'</ul>':'')+'<details><summary>第 '+(i+1)+' 小段的原文</summary><p>'+s.s.map(paint).join('<br>')+'</p></details></div>'}).join('')+'</div>';
  $('n-b').innerHTML=h}
function text(x){if(x.clips)return mtext(x);var o=['《'+x.t+'》讀後筆記'];if(x.q)o.push('想找：'+x.q);var w=x.whole||{m:(x.sum||[]).join('\n'),fx:[]},st=starred(x);if(w.m||w.fx.length)o.push('','【整篇，用自己的話】',[w.m].concat(w.fx.map(function(f){return '　＋'+f})).filter(Boolean).join('\n'));if(st.length)o.push('','【劃起來的字】',st.map(function(o){return '・'+o.h.map(function(r){return o.t.slice(r[0],r[1])}).join('……')}).join('\n'));
  var a=[];x.secs.forEach(function(s,i){var n=x.notes[i];if(!n||!n.m&&!n.fx.length)return;a.push((n.m?'・'+n.m:'・第 '+(i+1)+' 小段')+n.fx.map(function(f){return '\n　＋'+f}).join(''))});if(a.length)o.push('','【原文說】',a.join('\n'));
  if(x.ideas.length)o.push('','【我想到的】',x.ideas.map(function(d){return '・'+d.t+'（'+VN[d.v]+'）'}).join('\n'));return o.join('\n')}
function copy(t){if(NB&&NB.copy){NB.copy(t);toast('複製好了');return}var f=function(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();var k=false;try{k=document.execCommand('copy')}catch(e){}a.remove();toast(k?'複製好了':'這裡不能複製')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('複製好了')},f);else f()}
$('n-cp').onclick=function(){copy(text(cur))};
$('n-sh').onclick=function(){share(text(cur))};
function share(t){if(NB&&NB.shareText){NB.shareText(t);return}if(navigator.share)navigator.share({text:t}).catch(function(e){if(!e||e.name!=='AbortError')copy(t)});else copy(t)}
$('n-del').onclick=function(){var x=cur;ask('刪除這篇？','文章和筆記都會刪掉，不能復原。','刪除',function(){L=L.filter(function(y){return y!==x});save();home()})};
$('n-re').onclick=function(){var x=cur;ask('從頭再讀一次？','會另外存一份，現在的筆記留著。','再讀一次',function(){prep(x.raw,x.t)})};

/* ── 罩住畫面：在別的 App 摘錄的字 ──
   x.clips=[{t:字,at,f:哪個 App}]，沒有 secs。手機端先存著（Clips.java），這裡收進來、存好了才請它刪 */
function sess(sid){for(var i=0;i<L.length;i++)if(L[i].sid===sid)return L[i];return null}
function newSess(sid,at,f){var x={id:'m'+sid,sid:sid,t:(f?f+'・':'')+(new Date(at).getMonth()+1)+' 月 '+new Date(at).getDate()+' 日讀的',secs:[],notes:[],ideas:[],clips:[],raw:'',at:at};L.push(x);return x}
function pull(){if(!NB||!NB.clips)return;var q;try{q=JSON.parse(NB.clips()||'[]')}catch(e){return}if(!q.length)return;
  q.forEach(function(c){if(!c||!c.t)return;var x=view==='v-demo'&&M.x?M.x:sess(c.s)||newSess(c.s||Date.now().toString(36),c.at||Date.now(),c.f);x.clips.push({t:String(c.t),at:c.at||Date.now(),f:c.f||''});x.at=Math.max(x.at,c.at||0)});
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
  var miss=x.mine?x.clips.filter(function(c){return !TX.touches(c.t,x.mine)}).length:0,h='<p class="lb gap2">用自己的話</p><div class="box said"'+(x.mine?'':' style="color:var(--dim)"')+'>'+esc(x.mine||'這次沒有寫。')+'</div><button class="lnk" type="button" id="mn-e">'+(x.mine?'改一下':'現在寫')+'</button>';
  if(x.rec&&x.rec.m)h+='<p class="lb gap2">隔天還記得的</p><div class="box said">'+esc(x.rec.m)+'</div>';
  h+='<p class="lb gap2">劃起來的重點</p>'+(miss?'<p class="sub" style="margin-bottom:8px">有 '+miss+' 個你剛剛沒說到。</p>':'')+(x.clips.length?'<div class="box">'+x.clips.map(function(c,i){return '<div class="clip"><p><span class="hl">'+esc(c.t)+'</span></p><div class="ft"><span class="sub">'+(c.f?esc(c.f):'')+(x.mine&&!TX.touches(c.t,x.mine)?(c.f?'・':'')+'你沒說到':'')+'</span><button class="lnk" type="button" data-x="'+i+'">刪掉</button></div></div>'}).join('')+'</div>':'<p class="sub">這次沒有劃重點。下次看到重要的字，按「劃重點」再長按選起來。</p>');
  $('mn-b').innerHTML=h;$('mn-e').onclick=function(){mtell(x)};$('mn-b').querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){var i=+b.dataset.x,t=x.clips[i].t;ask('刪掉這個重點？',t.length>60?t.slice(0,60)+'…':t,'刪掉',function(){x.clips.splice(i,1);save();mnote(x)})}})}
$('mn-t').oninput=function(){cur.t=this.value.trim()||cur.t;clearTimeout(mtell.t);mtell.t=setTimeout(save,500)};
$('mn-del').onclick=function(){var x=cur;ask('刪除這份筆記？','劃的重點和你寫的都會刪掉，不能復原。','刪除',function(){L=L.filter(function(y){return y!==x});save();home()})};
$('mn-cp').onclick=function(){copy(text(cur))};$('mn-sh').onclick=function(){share(text(cur))};
function mtext(x){var o=['《'+x.t+'》讀後筆記'];if(x.mine)o.push('','【用自己的話】',x.mine);if(x.clips.length)o.push('','【劃起來的重點】',x.clips.map(function(c){return '・'+c.t.replace(/\n+/g,'\n　')+(c.f?'（'+c.f+'）':'')}).join('\n'));return o.join('\n')}

/* 首頁的按鈕：手機版先看有沒有權限；網頁版只能練習 */
function mkbtn(){var on=NB&&NB.maskGo;$('mk-go').textContent=on?(NB.maskOn()?'罩子還開著，回去讀':'罩住畫面'):'試試看（練習用的網頁）';$('mk-try').hidden=!on;$('mk-tile').hidden=!(on&&NB.canTile&&NB.canTile());if(!on)$('mk-s').textContent='其他地方全黑，只露出正在讀的那幾行。框框可以移，文章也可以捲。手機 App 版做好以後，可以罩在任何 App 上面。'}
$('mk-go').onclick=function(){if(!NB||!NB.maskGo){demo();return}if(!NB.maskOk()){window.__ask();return}NB.maskGo()};
$('mk-try').onclick=function(){demo()};$('mk-tile').onclick=function(){NB.addTile()};
var asked=0;
window.__ask=function(){home();dlg('<h2>要先開一個權限</h2><p class="sub gap">罩子要蓋在別的 App 上面，手機規定要你親手打開。按下面的按鈕，找到「讀進去」，把開關打開，再按返回。</p><p class="sub gap">這個 App 看不到底下的內容，也不會連上網路。你自己選起來的字才會存。</p><button class="btn gap2" type="button" id="d-y">去打開</button><button class="btn alt gap" type="button" id="d-n">先不要</button>');$('d-y').onclick=function(){undlg();asked=1;NB.maskAsk()};$('d-n').onclick=undlg};
window.__resume=function(){pull();if(view==='v-home')home();if(asked&&NB&&NB.maskOk&&NB.maskOk()){asked=0;dlg('<h2>好了，可以用了</h2><p class="sub gap">按「罩住畫面」以後，去打開你要看的文章。中間露出來的地方可以照常捲動、點連結。</p>'+(NB.canTile&&NB.canTile()?'<p class="sub gap">放進下拉選單會更方便：不管正在看什麼，從螢幕上面往下拉，點一下就罩住。</p><button class="btn gap2" type="button" id="d-t">放進下拉選單</button>':'')+'<button class="btn '+(NB.canTile&&NB.canTile()?'alt gap':'gap2')+'" type="button" id="d-y">知道了</button>');$('d-y').onclick=undlg;if($('d-t'))$('d-t').onclick=function(){undlg();NB.addTile()}}};

/* ── 練習：規則跟手機版一樣（Gap.java、Mask.java），兩邊要一起改 ── */
var M={t:0,b:0,lo:0,hi:0,H:0,dim:0,x:null,sel:'',tip:0},DM=[100,90,75,60],MIN=48;
function demo(){show('v-demo');M.x=null;M.kept=[];pick('');$('d-pg').scrollTop=0;mk(0);foldm(0);mlim();var r=M.hi-M.lo;place(M.lo+r*.2,M.lo+r*.2+Math.max(120,r*.24));mdim(M.dim);M.tip=0;mtip()}
function mtip(){$('m-h').innerHTML=['中間那塊可以照常往上捲<br>拉白色的把手，決定露出多少','點一下這裡，往下移一塊<br>按住拖，可以整塊移動','看到重點，按「劃重點」'][M.tip]||''}
function mlim(){var H=$('v-demo').clientHeight,o=M.hi-M.lo,a=(M.t-M.lo)/o,b=(M.b-M.lo)/o;M.H=H;M.lo=40+(parseFloat(getComputedStyle($('d-pg')).paddingTop)-18||0);M.hi=H-$('m-bar').offsetHeight-40;if(o>0)place(M.lo+a*(M.hi-M.lo),M.lo+b*(M.hi-M.lo))}
function place(t,b){var h=Math.max(Math.min(MIN,M.hi-M.lo),Math.min(M.hi-M.lo,b-t));M.t=Math.max(M.lo,Math.min(M.hi-h,t));M.b=M.t+h;$('m-t').style.transform='translateY('+(M.t-M.H)+'px)';$('m-b').style.transform='translateY('+M.b+'px)'}
function stepm(d){var h=M.b-M.t,k=Math.max(MIN/2,h-10)*d;place(M.t+k,M.b+k)}
function mdim(i){M.dim=i%4;$('v-demo').querySelectorAll('.bd').forEach(function(b){b.style.background='rgba(0,0,0,'+DM[M.dim]/100+')'});$('m-h').hidden=M.dim>1;$('m-dim').textContent='暗 '+DM[M.dim]+'%';$('m-dim').setAttribute('aria-label','遮住的地方多暗，現在百分之 '+DM[M.dim]+'，點一下換')}
function mk(on){$('v-demo').classList.toggle('mk',!!on);['m-fold','m-dim','m-pen','m-fin'].forEach(function(i){$(i).hidden=!!on});$('m-back').hidden=$('m-save').hidden=$('m-pk').hidden=!on;var n=M.x?M.x.clips.length:0;$('m-pen').textContent=n?'重點 '+n:'劃重點';$('m-fin').textContent=n?'讀完了':'關掉'}
function foldm(on){['m-t','m-b','m-bar'].forEach(function(i){$(i).hidden=!!on});$('m-bub').hidden=!on}
$('m-fold').onclick=function(){foldm(1)};$('m-bub').onclick=function(){foldm(0);mlim()};$('m-dim').onclick=function(){mdim(M.dim+1)};
$('m-pen').onclick=function(){pick('');mk(1)};$('m-back').onclick=function(){unsel();pick('');mk(0)};
/* 選好的字自己上色：手機的選單關掉，黃色還在。存過的也留著 */
function paint(){if(!window.Highlight||!CSS.highlights)return;[['dj-now',M.rg?[M.rg]:[]],['dj-kept',M.kept||[]]].forEach(function(o){var h=new Highlight();o[1].forEach(function(r){h.add(r)});CSS.highlights.set(o[0],h)})}
function pick(t,r){M.sel=t;M.rg=r||null;paint();$('m-pk').textContent=t?'選好了：'+(t.length>14?t.slice(0,8)+'…'+t.slice(-5):t).replace(/\s+/g,' '):'長按文章裡的字，拉兩邊的把手選好';$('m-save').style.opacity=t?1:.6}
function unsel(){try{getSelection().removeAllRanges()}catch(e){}}
document.addEventListener('selectionchange',function(){if(view!=='v-demo')return;var g=getSelection(),t=g?String(g).trim():'';if(t&&!$('m-save').hidden&&$('d-a').contains(g.anchorNode)&&$('d-a').contains(g.focusNode))pick(t,g.getRangeAt(0).cloneRange())});
$('m-save').onclick=function(){if(!M.sel){toast('還沒選到字。長按文章裡的字，再拉兩邊的把手');return}if(!M.x){var n=Date.now();M.x=newSess(n.toString(36),n,'');M.x.t='為什麼公車總是一次來兩班？'}var c=M.x.clips,l=c[c.length-1];var had=l&&l.t===M.sel;if(!had){c.push({t:M.sel,at:Date.now(),f:''});if(M.rg)M.kept.push(M.rg);save()}unsel();pick('');mk(0);M.tip=3;mtip();toast(had?'這一段剛剛存過了':'存好了，這是第 '+c.length+' 個重點')};
$('m-fin').onclick=function(){var x=M.x;M.x=null;if(!x){home();return}save();mtell(x)};
[['m-t',1],['m-b',0]].forEach(function(o){var e=$(o[0]),up=o[1],y=null,t0,b0,md;
  e.addEventListener('pointerdown',function(v){if(y!=null)return;v.preventDefault();y=v.clientY;t0=M.t;b0=M.b;md=(up?M.t-y:y-M.b)<40?1:0;if(md)e.classList.add('on');try{e.setPointerCapture(v.pointerId)}catch(x){}});
  e.addEventListener('pointermove',function(v){if(y==null)return;var d=v.clientY-y;if(!md){if(Math.abs(d)<9)return;md=2;y=v.clientY;d=0}if(md===1){if(up)place(Math.min(M.b-MIN,Math.max(M.lo,t0+d)),M.b);else place(M.t,Math.max(M.t+MIN,Math.min(M.hi,b0+d)))}else place(t0+d,b0+d)});
  var fin=function(v){if(y==null)return;y=null;e.classList.remove('on');if(!md&&v.type==='pointerup')stepm(up?-1:1);if(M.tip<2){M.tip++;mtip()}};
  e.addEventListener('pointerup',fin);e.addEventListener('pointercancel',fin);
  e.addEventListener('keydown',function(v){if(v.key==='Enter'||v.key===' '){v.preventDefault();stepm(up?-1:1)}else if(v.key==='ArrowDown'||v.key==='ArrowUp'){v.preventDefault();var d=v.key==='ArrowDown'?16:-16;up?place(Math.min(M.b-MIN,M.t+d),M.b):place(M.t,Math.max(M.t+MIN,Math.min(M.hi,M.b+d)))}})});
addEventListener('resize',function(){if(view==='v-demo')mlim()});
$('v-demo').addEventListener('scroll',function(){this.scrollTop=0});

/* ── 重點拿去用：全部集中、搜尋、存成檔案 ── */
function pts(x){if(x.clips)return x.clips.map(function(c){return {t:c.t,f:c.f||'',at:c.at}});return starred(x).reduce(function(a,o){return a.concat(o.h.map(function(r){return {t:o.t.slice(r[0],r[1]),f:'',at:x.done||x.at}}))},[])}
$('h-all').onclick=function(){$('al-q').value='';allp()};
function allp(){show('v-all');cur=null;var q=$('al-q').value.trim().toLowerCase(),n=0,b=$('al-l'),h='';L.slice().sort(function(a,c){return c.at-a.at}).forEach(function(x){pts(x).forEach(function(c){if(q&&(c.t+' '+x.t+' '+c.f).toLowerCase().indexOf(q)<0)return;n++;h+='<div class="clip"><p><span class="hl">'+esc(c.t)+'</span></p><div class="ft"><span class="sub">'+esc(when(c.at))+'</span><button class="lnk" type="button" data-id="'+esc(x.id)+'" style="overflow:hidden;text-overflow:ellipsis">'+esc(x.t.length>12?x.t.slice(0,12)+'…':x.t)+' ›</button></div></div>'})});
  $('al-n').textContent=q?(n?'找到 '+n+' 個':'沒有找到「'+$('al-q').value.trim()+'」'):'共 '+n+' 個，新的在前面。';b.innerHTML=h;b.hidden=!n;b.querySelectorAll('[data-id]').forEach(function(e){e.onclick=function(){var x=L.filter(function(y){return y.id===e.dataset.id})[0];if(!x)return;x.done?note(x):x.clips?mtell(x):resume(x)}})}
$('al-q').oninput=allp;
function md(t){return t.split('\n').map(function(l){return l.replace(/^《([\s\S]*)》讀後筆記$/,'# $1').replace(/^【(.*)】$/,'## $1').replace(/^・/,'- ').replace(/^　＋/,'  - ').replace(/^　/,'  ')}).join('\n').replace(/(^#+ .*)\n(?=\S)/gm,'$1\n\n')}
/* Excel 會把 = + - @ 開頭的當公式，前面加一撇 */
function cell(v){v=String(v==null?'':v);if(/^[=+\-@\t]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function dstr(t){var d=new Date(t),p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function csv(xs){var o=[['日期','文章','種類','內容','來源']];xs.forEach(function(x){var d=dstr(x.done||x.at),own=x.clips?x.mine:((x.whole||{}).m||(x.sum||[]).filter(Boolean).join('\n'));pts(x).forEach(function(c){o.push([dstr(c.at),x.t,'重點',c.t,c.f])});if(own)o.push([d,x.t,'用自己的話',own,'']);(x.notes||[]).forEach(function(n){if(n&&n.m)o.push([d,x.t,'小段筆記',n.m,''])});(x.ideas||[]).forEach(function(i){o.push([d,x.t,'我想到的',i.t,''])});if(x.rec&&x.rec.m)o.push([dstr(x.rec.at),x.t,'隔天還記得',x.rec.m,''])});return '\ufeff'+o.map(function(r){return r.map(cell).join(',')}).join('\r\n')}
function body(xs,k){if(k==='csv')return csv(xs);var ts=xs.map(function(x){var t=text(x).split('\n');t.splice(1,0,dstr(x.done||x.at));return t.join('\n')});return k==='md'?ts.map(md).join('\n\n---\n\n')+'\n':ts.join('\n\n──────────\n\n')+'\n'}
function fname(xs,k){var t=xs.length===1?xs[0].t:'讀進去 全部筆記';return (t.replace(/[\\/:*?"<>|\n\r\t#%&{}$!'@+`=]/g,' ').replace(/ +/g,' ').trim().slice(0,30)||'筆記')+' '+dstr(Date.now())+'.'+k}
var MIME={md:'text/markdown',txt:'text/plain',csv:'text/csv'};
function files(xs){xs=xs.filter(function(x){return x.done||pts(x).length});if(!xs.length){toast('還沒有筆記可以存');return}
  dlg('<h2>存成哪一種檔？</h2>'+(xs.length>1?'<p class="sub gap">'+xs.length+' 篇筆記會放在同一個檔案裡。</p>':'')+[['md','筆記檔 .md','Notion、Obsidian 這類筆記軟體可以直接用'],['txt','純文字 .txt','什麼都打得開'],['csv','表格 .csv','用 Excel 開，一列一個重點']].map(function(o){return '<button class="fix" type="button" data-k="'+o[0]+'"><span class="g"><b>'+o[1]+'</b><br><span class="sub">'+o[2]+'</span></span></button>'}).join('')+'<button class="btn alt gap2" type="button" id="d-n">取消</button>');
  $('d-n').onclick=undlg;$('dlg-b').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;undlg();keepf(fname(xs,k),MIME[k],body(xs,k))}})}
function keepf(n,m,t){if(NB&&NB.saveFile){NB.saveFile(n,m,t);return}var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m+';charset=utf-8'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);toast('存好了：'+n)}
/* 手機存好或沒存成，回來說一聲 */
window.__saved=function(ok){toast(ok?'檔案存好了':'沒有存成功，請換一個位置再試一次')};
$('mn-f').onclick=$('n-f').onclick=function(){files([cur])};$('al-f').onclick=$('s-f').onclick=function(){files(L.slice().sort(function(a,b){return b.at-a.at}))};

/* ── 隔天 ── */
function again(x){cur=x;show('v-again');$('a-w').textContent=when(x.done)+'讀的';$('a-t').textContent=x.t;$('a-in').value='';$('a-ok').disabled=false}
$('a-ok').onclick=function(){cur.rec={at:Date.now(),m:$('a-in').value.trim()};save();note(cur)};

/* ── 設定 ── */
function sets(){show('v-set');$('s-v').textContent='讀進去 '+VER+'｜平安祈福工作室';document.querySelectorAll('.seg[data-k]').forEach(function(g){g.textContent='';g.dataset.o.split(',').forEach(function(o){var i=o.indexOf(':'),v=o.slice(0,i),b=document.createElement('button');b.type='button';b.textContent=o.slice(i+1);b.setAttribute('aria-pressed',String(String(S[g.dataset.k])===v));b.onclick=function(){S[g.dataset.k]=v;put('dj.set',S);if(g.dataset.k==='fs')S.wt=0;theme();sets()};g.append(b)})})}
$('h-set').onclick=sets;
$('s-clr').onclick=function(){if(!L.length){toast('現在沒有文章');return}ask('刪除全部文章和筆記？','共 '+L.length+' 篇，刪掉就不能復原。','全部刪除',function(){L=[];save();home();toast('都刪掉了')})};
document.querySelectorAll('[data-home]').forEach(function(b){b.onclick=function(){save();home()}});
$('dlg').onclick=function(e){if(e.target===this&&!$('d-i'))undlg()};
/* 手機的返回鍵：true＝我處理了 */
window.__back=function(){if(!$('dlg').hidden){undlg();return true}if(pen){penOff();return true}if(view==='v-home')return false;if(view==='v-demo'){if(!$('m-back').hidden){mk(0);return true}save();home();return true}if(view==='v-idea'){$('i-back').onclick();return true}if(view==='v-wcmp'){three();return true}save();home();return true};
addEventListener('pagehide',save);document.addEventListener('visibilitychange',function(){if(document.hidden)save();else if(view==='v-home')home()});
window.__dj={get L(){return L},set L(v){L=v;save()},get cur(){return cur},text:text,home:home,note:note,S:S,theme:theme,W:W,M:M};
theme();home();
try{if(NB&&NB.ready)NB.ready()}catch(e){}
})();
