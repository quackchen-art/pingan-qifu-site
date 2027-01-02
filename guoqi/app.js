(function(){'use strict';
var VER='0.3.0',AB=window.AndroidBridge,NAT=!!(AB&&AB.snap),L1=window.L10,M=window.Money,LG=L1?L1.lang:'zh',ZH=LG==='zh',FREE=30,$=function(q){return document.querySelector(q)},D=window.DATES,L=window.LABEL,F=window.FOODS,KEY='gq1',S={it:[],al:[],h:'16:30',log:[],bc:{}},A=null,cur='home',toastT=0;
try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.it)for(var k in o)S[k]=o[k]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){return false}remind();return true}
function tt(s){return L1?L1.t(s):s}
function fd(s,o){return new Intl.DateTimeFormat(L1.locale,Object.assign({timeZone:'UTC'},o)).format(new Date(s+'T00:00:00Z'))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function today(){if(window.__T)return window.__T;var d=new Date();return D.iso(d.getFullYear(),d.getMonth()+1,d.getDate())}
function wd(s){if(!ZH)return fd(s,{weekday:'long'});return '星期'+'日一二三四五六'[new Date(s+'T00:00:00Z').getUTCDay()]}
function md(s){if(!ZH)return fd(s,{month:'short',day:'numeric'});var p=s.split('-');return +p[1]+' 月 '+ +p[2]+' 日'}
function full(s){if(!ZH)return fd(s,{year:'numeric',month:'short',day:'numeric'});var p=s.split('-');return p[0]+' 年 '+ +p[1]+' 月 '+ +p[2]+' 日'}
function due(i){return i.z||(i.o&&i.o<i.d?i.o:i.d)}
function left(i){return D.diff(due(i),today())}
function say(n,raw){return n<0?(raw?'多放了 '+-n+' 天':'過期 '+-n+' 天'):n===0?(raw?'今天要吃完':'今天到期'):n===1?'明天到期':n===2?'後天到期':n<60?'還有 '+n+' 天':n<700?'還有約 '+Math.floor(n/30.4)+' 個月':'還有約 '+Math.floor(n/365)+' 年'}
function lv(n){return n<=0?0:n<=3?1:2}
function pic(i){return i.ph&&(!i.k||i.k==='other')?'<img class="pic" src="'+i.ph+'" alt="">':'<div class="pic">'+(F.by[i.k]||F.by.other).svg+'</div>'}
function name(i){return i.n||(F.by[i.k]||F.by.other).n}
function nh(i){return i.n?'<span data-raw>'+esc(i.n)+'</span>':name(i)}
function food(i){return i.k!=='med'&&i.k!=='cos'}
function show(v,back){document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!=='v-'+v});$('#bar').hidden=v!=='home';document.body.className=v;if(v!=='home')$('#toast').hidden=true;if(!NAT&&!back&&v!=='home')try{history[cur==='home'?'pushState':'replaceState']({v:v},'')}catch(e){}cur=v;scrollTo(0,0);if(v==='home')home()}
window.onpopstate=function(){show('home',1)};
window.onBack=function(){if(cur==='home')return false;var b=$('main:not([hidden]) [data-back]');if(b)b.click();else goHome();return true};
function goHome(){if(NAT){if(cur==='add'){run++;window.EYE.drop()}show('home',1);return}if(cur!=='home'&&history.state&&history.state.v)history.back();else show('home',1)}
function toast(t,b,f){clearTimeout(toastT);var e=$('#toast');e.innerHTML='<span></span>'+(b?'<button></button>':'');e.firstChild.textContent=t;if(b){e.lastChild.textContent=b;e.lastChild.onclick=function(){e.hidden=true;f()}}e.hidden=false;toastT=setTimeout(function(){e.hidden=true},b?7000:3500)}
function head(t){return '<div class="top"><h1>'+t+'</h1><button class="lnk" data-home>回冰箱</button></div>'}
document.addEventListener('pointerdown',function(){window.__busy=1},true);
document.addEventListener('click',function(e){if(e.target.closest('[data-home]'))goHome()});

/* ---- 首頁：今天先吃，其他照時間擺在層架上 ---- */
function sorted(){return S.it.slice().sort(function(a,b){return due(a)<due(b)?-1:due(a)>due(b)?1:0})}
function first(){var a=sorted(),n=a.filter(function(i){return left(i)<=1});return n.length?n:a.filter(function(i){return left(i)<=3}).slice(0,1)}
function home(){A=null;var a=sorted(),b=$('#h-b'),h='';
 if(!a.length){b.innerHTML='<div class="card"><p class="say">買回來拍一下，快到期前提醒你先吃。</p><ul class="gap"><li>拍日期，就幫你記起來</li>'+(ZH?'<li>拍成分表，就用白話說給你聽</li>':'')+'<li>煮飯前告訴你今天先吃哪個</li></ul><button class="btn alt gap" id="h-ex">放幾樣範例看看</button></div>'+foot();$('#h-ex').onclick=sample;return}
 var now=first(),over=now.filter(function(i){return left(i)<0});
 if(NAT&&!AB.canNotify())h+='<section class="card" id="h-nt" style="margin-bottom:12px"><p>提醒還沒打開，快到期前沒辦法通知你。</p><button class="btn gap" id="h-nb">打開提醒</button></section>';
 h+='<section id="now"><h2>'+(now.length?over.length===now.length?'這幾樣過了日子':'今天先吃':'今天沒有急著吃的')+'</h2>';
 if(!now.length)h+='<p class="dim" style="padding:4px 0 12px">最快到期的是'+nh(a[0])+'，'+say(left(a[0]),a[0].raw)+'。</p>';
 now.forEach(function(i){var n=left(i);h+='<div class="eat"><button data-i="'+i.id+'" aria-label="'+esc(name(i))+'">'+pic(i)+'</button><div><b>'+nh(i)+'</b><span class="tag t'+lv(n)+'">'+say(n,i.raw)+'</span>'+(n<0?'<p class="sm dim">'+(i.raw?'聞起來沒味道也可能壞了，別冒險。':food(i)?'過了有效日期就別吃了。':'過期就別再用了。')+'</p>':'')+'</div><div class="row">'+(n<0&&!i.raw?'<button class="no" data-x="'+i.id+'">丟掉了</button>':'<button data-e="'+i.id+'">'+(food(i)?'吃完了':'用完了')+'</button><button class="no" data-x="'+i.id+'">丟掉了</button>')+'</div></div>'});
 h+='</section>';
 [['這三天內',function(n){return n<=3}],['這個禮拜',function(n){return n>3&&n<=7}],['這個月',function(n){return n>7&&n<=31}],['不急',function(n){return n>31}]].forEach(function(g){var q=a.filter(function(i){return now.indexOf(i)<0&&g[1](left(i))});if(!q.length)return;
  h+='<section class="sh"><h3>'+g[0]+'</h3><div class="gr">'+q.map(function(i){return '<button class="it" data-i="'+i.id+'">'+pic(i)+'<b>'+nh(i)+'</b><span>'+(i.z?'冷凍，':'')+say(left(i),i.raw)+'</span></button>'}).join('')+'</div></section>'});
 var m=today().slice(0,7),e=S.log.filter(function(x){return x.t.slice(0,7)===m&&x.e}).length;if(e)h+='<p class="gap2 dim">這個月及時用完 '+e+' 樣。</p>';
 if(a.some(function(i){return i.ex}))h+='<button class="btn alt gap2" id="h-cl">把範例清掉</button>';
 b.innerHTML=h+foot();var nb=$('#h-nb'),cl=$('#h-cl');if(nb)nb.onclick=function(){AB.askNotify()};if(cl)cl.onclick=function(){S.it=S.it.filter(function(i){return !i.ex});save();home()};
 b.querySelectorAll('[data-i]').forEach(function(x){x.onclick=function(){item(x.dataset.i)}});
 b.querySelectorAll('[data-e]').forEach(function(x){x.onclick=function(){done(x.dataset.e,1)}});
 b.querySelectorAll('[data-x]').forEach(function(x){x.onclick=function(){done(x.dataset.x,0)}})}
function foot(){return NAT?'':'<p class="trial gap2"><span>網頁試玩版 '+VER+'。</span> <span>資料只存在這支手機的瀏覽器裡。</span></p>'}
function get(id){return S.it.filter(function(i){return i.id===id})[0]}
function done(id,e){var i=get(id);if(!i)return;S.it=S.it.filter(function(x){return x!==i});var g={t:today(),e:e};S.log.push(g);S.log=S.log.slice(-400);save();if(cur!=='home')goHome();else home();
 toast(tt(name(i))+(e?food(i)?'，吃完了':'，用完了':'，丟掉了'),'按錯了',function(){S.it.push(i);S.log=S.log.filter(function(x){return x!==g});save();home()})}
var seq=0;
function put(i){if(M&&!M.can()&&S.it.length>=FREE&&!i.ex){M.page();return null}i.id=Date.now().toString(36)+(seq++).toString(36);i.t=i.t||today();S.it.push(i);if(!save()){if(i.ph){i.ph='';if(save())return i}S.it.pop();toast('手機空間不夠，沒有存進去');return null}return i}
function sample(){var t=today();[['tofu',0],['mince',1,1],['veg',2,1],['milk',5],['egg',12,1],['yog',9],['noodle',48],['can',420],['med',200]].forEach(function(x){put({k:x[0],d:D.plus(t,x[1]),raw:x[2]?1:0,ex:1})});home()}

/* ---- 拍包裝：日期、成分表、條碼都用同一顆，它自己分 ---- */
$('#b-pic').onclick=snap;
function snap(){window.EYE.warm();if(NAT){AB.snap();return}$('#cam').value='';$('#cam').click()}
$('#cam').onchange=function(){var f=this.files[0];if(f)look(f)};
var run=0;
function wait(){A={ph:'',keep:A&&A.keep||null};if(cur!=='add')show('add');$('#v-add').innerHTML=head('看一下…')+'<div id="w-s"></div><div class="wait"><b id="w-t">正在打開照片</b><div class="bar"><i id="w-b"></i></div><p class="dim" id="w-n"></p></div><button class="btn alt" id="w-k">不等了，我自己打日期</button>';$('#w-k').onclick=function(){run++;window.EYE.drop();key()};scrollTo(0,0)}
/* 手機版：照片由手機拍好、縮好、認字，一步一步告訴這裡 */
function lookN(id){var me=++run;wait();window.EYE.begin(id,function(st,p){if(me!==run||!$('#w-t'))return;$('#w-t').textContent='正在看字';$('#w-b').style.width=Math.round(p*100)+'%'}).then(function(r){if(me!==run)return;if(r.bad){toast('這張照片打不開，再拍一次');return goHome()}got(r)})}
window.__n=function(w,o){if(w==='photo')lookN(o.id);else if(w==='shot'){if(!o.bad&&A&&cur==='add'&&$('#w-s')){A.big=o.url;A.ph=o.th;$('#w-s').innerHTML=shot()}window.EYE.shot(o)}else if(w==='eye')window.EYE.eye(o);
 else if(w==='notify'||w==='resume'){if(cur==='home')home();else if(cur==='set')setp()}
 else if(w==='nocam')toast('這支手機沒有相機可以用，先自己打日期');else if(w==='noapp')toast('手機沒有可以打開的 App');
 else if(w==='saved')toast(o.ok?'備份存好了':'沒有存成功，再試一次');else if(w==='loaded')restore(o)};
function look(f){var me=++run;wait();
 shrink(f,2000,.82,function(big,c){if(me!==run)return;if(!big){toast('這張照片打不開，再拍一次');return goHome()}A.big=big;var t=document.createElement('canvas'),k=240/Math.max(c.width,c.height);t.width=Math.max(1,c.width*k|0);t.height=Math.max(1,c.height*k|0);t.getContext('2d').drawImage(c,0,0,t.width,t.height);A.ph=t.toDataURL('image/jpeg',.7);$('#w-s').innerHTML=shot();
  window.EYE.see(c,function(st,p){if(me!==run||!$('#w-t'))return;$('#w-t').textContent=st==='load'?'第一次用，先下載認字工具':'正在看字';$('#w-n').textContent=st==='load'?'大約 20 MB，只要下載這一次。':'';$('#w-b').style.width=Math.round(p*100)+'%'}).then(function(r){if(me!==run)return;got(r)})})}
/* 看到什麼就走哪一條：有日期先記日期，成分跟著存；只有成分就講成分；只有條碼就去查 */
function got(r){var o=window.LAYOUT.read(r),d=D.read(o.dates,today()),l=ZH&&o.label?L.read(o.label,o.alg):null,q=code(r.codes);A.see=o.all;if(ZH&&(l&&l.any||o.ing.length>5)){A.lb=o.label;A.alg=o.alg}if(q&&q.ean){A.ean=q.ean;var bk=S.bc[q.ean];if(bk){A.nm=bk.n;A.k=bk.k}}
 if(q&&q.d&&!d.list.length)d={list:[{iso:q.d,kind:'exp',raw:''}],sure:true};
 var K=A.keep;if(K){/* 前一張拍到成分或條碼，這張補日期（或反過來） */if(!A.lb&&K.lb){A.lb=K.lb;A.alg=K.alg}if(!A.ean&&K.ean)A.ean=K.ean;if(!A.nm&&K.nm)A.nm=K.nm;A.k=K.k}
 if(d.list.length)return auto(d);
 if(A.lb&&!(K&&K.lb===A.lb))return res(A.lb,'這一包',A.alg);
 if(ZH&&q&&q.gov)return gone('這是政府的溯源條碼','點下面，看是誰種的、誰養的。','<a class="btn gap" style="text-align:center;text-decoration:none;line-height:42px" target="_blank" rel="noopener noreferrer" href="'+esc(q.gov)+'">打開政府的溯源網頁</a>');
 if(q&&q.ean)return shop(q.ean);
 if(r.err==='load')return gone('認字工具沒下載完','可能網路不穩。連上 Wi-Fi 再試，或先自己打日期。');
 if(q)return gone('這是商品自己的條碼',ZH?'裡面沒有日期，也沒有成分。請拍印著日期或成分的那一面。':'裡面沒有日期。請拍印著日期的那一面。');
 if(r.err)return gone('這張沒有看成功','再拍一次，或先自己打日期。');
 gone(ZH?'這張看不到日期，也看不到成分':'這張看不到日期','靠近一點，讓字又大又清楚，再拍一次。')}
function gone(t,s,x){$('#v-add').innerHTML=head(t)+shot()+'<p class="gap">'+s+'</p>'+(x||'')+'<button class="btn gap'+(x?' alt':'')+'" id="g-a">再拍一張</button>'+(NAT?'<button class="btn alt gap" id="g-p">從相簿選一張</button>':'')+'<button class="btn alt gap" id="g-k">自己打日期</button>'+seen();var gp=$('#g-p');if(gp)gp.onclick=function(){A={keep:A.lb||A.ean||A.nm?A:null};window.EYE.warm();AB.pick()};$('#g-a').onclick=function(){A={keep:A.lb||A.ean||A.nm?A:null};snap()};$('#g-k').onclick=function(){key()};scrollTo(0,0)}
function seen(){return A&&A.see?'<details><summary>看它認出哪些字</summary><pre data-raw>'+esc(A.see)+'</pre></details>':''}
/* 條碼：政府溯源、商品條碼（查名字）、少數醫材食品的方碼裡直接有到期日 */
function code(c){var o=null;(c||[]).forEach(function(x){var g=gov(x.t),m;if(g)o={gov:g.href};else if(/^(EAN|UPC)/.test(x.f)&&/^\d{8,14}$/.test(x.t)){if(!o||!o.gov)o={ean:x.t}}else if((m=/^\D{0,3}01\d{14}(?:11\d{6})?17(\d\d)(\d\d)(\d\d)/.exec(x.t))&&+m[2]>=1&&+m[2]<=12)o={d:D.iso(2000+ +m[1],+m[2],+m[3]||D.last(2000+ +m[1],+m[2]))};else if(!o)o={web:1}});return o}
function shop(n){var m=S.bc[n];if(m){A.nm=m.n;A.k=m.k;return gone('<span>認得，這是</span> '+(m.n?'<span data-raw>'+esc(m.n)+'</span>':'<span>'+F.by[m.k].n+'</span>'),'上次記過。這次的日期要再拍一下，每一包都不一樣。')}
 if(NAT)return gone('這個條碼還沒記過','條碼裡沒有日期。拍印著日期的那一面記一次，下次掃到就認得。');
 var me=run;$('#v-add').innerHTML=head('讀到條碼了')+'<div class="wait"><b>正在查這是什麼</b><p class="dim">'+n+'</p></div>';
 var ac=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort()},9000);
 fetch('https://world.openfoodfacts.org/api/v2/product/'+n+'.json?fields=product_name,product_name_zh,brands,ingredients_text_zh,ingredients_text,nutriments',{signal:ac?ac.signal:undefined}).then(function(r){return r.json()}).then(function(j){clearTimeout(to);if(me!==run)return;var p=j&&j.product,t=p&&(p.product_name_zh||p.product_name||'').trim();if(!t)return none();A.nm=t.slice(0,14);var g=(p.ingredients_text_zh||p.ingredients_text||''),u=p.nutriments||{},x='';if(/[\u4e00-\u9fff]/.test(g))x='成分:'+g+'\n營養標示\n每100公克\n'+(u.sugars_100g!=null?'糖 '+u.sugars_100g+'公克\n':'')+(u.sodium_100g!=null?'鈉 '+Math.round(u.sodium_100g*1000)+'毫克\n':'')+(u['saturated-fat_100g']!=null?'飽和脂肪 '+u['saturated-fat_100g']+'公克\n':'');if(x){A.lb=x;return res(x,A.nm,'','這是網友登錄的資料（Open Food Facts），可能和你手上這包不同，以包裝為準。')}gone('這是'+esc(t),'條碼裡沒有日期。再拍一下印日期的地方，就幫你記起來。')}).catch(function(){clearTimeout(to);if(me===run)none()});
 function none(){gone('條碼讀到了，但查不到是什麼','台灣商品很多沒人登錄。條碼裡也沒有日期，請拍印著日期或成分的那一面。')}}
function shot(){return A.ph?'<img id="shot" src="'+A.big+'" alt="你拍的照片">':A.txt?'<div class="lbl">'+esc(A.txt)+'</div>':''}
function why(r){var a=[];if(r.from)a.push(full(r.from)+'做的，放 '+r.shelf);if(r.roc)a.push('民國 '+r.roc+' 年就是 '+r.iso.slice(0,4)+' 年');if(r.mo)a.push('只寫年和月，算到那個月最後一天');return a.map(function(x){return '<span>'+x+'。</span>'}).join(' ')}
function auto(r){var l=r.list;if(!l.length)return key('沒找到日期，自己打一下。');if(r.sure)return conf(l[0]);
 var mf=l.length===1&&l[0].kind==='mfg',one=l.length===1;$('#v-add').innerHTML=head(one?'這是哪一種日期？':'哪一個才是到期的日期？')+shot()+(one?'<p class="big gap">'+full(l[0].iso)+'</p>':'')+'<div>'+(one?(mf?'':'<button class="pick" data-a="0"><b>到期的日期</b></button>')+'<button class="pick" data-m><b>做好的日期</b><span class="dim">再告訴我可以放幾天</span></button>':l.map(function(x,i){return '<button class="pick" data-a="'+i+'"><b>'+full(x.iso)+'</b><span class="dim">'+'<span>'+say(D.diff(x.iso,today()))+'</span>'+(x.kind?'':x.iso<today()?' <span>可能是做好的日期</span>':'')+'</span></button>'}).join(''))+'</div><button class="lnk gap" id="a-key">都不對，我自己打</button>'+seen();
 $('#v-add').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){conf(l[b.dataset.a])}});var m=$('#v-add [data-m]');if(m)m.onclick=function(){days(l[0].iso)};$('#a-key').onclick=function(){key()};scrollTo(0,0)}
function days(from){$('#v-add').innerHTML=head('可以放幾天？')+shot()+'<p class="gap">'+'<span>'+full(from)+'做的。</span> <span>包裝上會寫「保存期限」。</span></p><div class="chips gap">'+[3,5,7,10,14,30].map(function(n){return '<button data-d="'+n+'">'+n+' 天</button>'}).join('')+[2,3,6,12,24].map(function(n){return '<button data-m="'+n+'">'+(n%12?n+' 個月':n/12+' 年')+'</button>'}).join('')+'</div>';
 $('#v-add').querySelectorAll('.chips button').forEach(function(b){b.onclick=function(){var d=+b.dataset.d,m=+b.dataset.m;conf({iso:d?D.plus(from,d):D.plusM(from,m),from:from,shelf:b.textContent})}});scrollTo(0,0)}
function conf(r){A.d=r.iso;var n=D.diff(r.iso,today()),w=why(r);
 $('#v-add').innerHTML=head('是這一天嗎？')+shot()+'<div class="card gap"><p class="big">'+full(r.iso)+'</p><p><span class="tag t'+lv(n)+'">'+say(n)+'</span> '+wd(r.iso)+'</p>'+(w?'<p class="dim gap">'+w+'</p>':'')+'</div><button class="btn gap" id="a-y">對，下一步</button><button class="btn alt gap" id="a-n0">不對，我自己打</button>'+(A.lb?'<button class="btn alt gap" id="a-lb">也看到成分表，先看說明</button>':'')+seen();
 var lb=$('#a-lb');if(lb)lb.onclick=function(){var b=A;res(A.lb,'這一包',A.alg,'',function(){A=b;show('add');conf(r)})};$('#a-y').onclick=what;$('#a-n0').onclick=function(){key()};scrollTo(0,0)}
var KH=ZH?'只打月和日也可以。民國年也看得懂，例如 1160315。':'只打月和日也可以。';
function key(msg){$('#v-add').innerHTML=head('到期是哪一天？')+(msg?'<p>'+msg+'</p>':'')+shot()+'<label class="gap" style="display:block" for="a-n">照著打數字就好</label><input type="tel" id="a-n" autocomplete="off" maxlength="12" placeholder="例如 0315"><p class="gap dim" id="a-r">'+KH+'</p><button class="btn gap" id="a-ok" disabled>下一步</button>';
 var r=null;$('#a-n').oninput=function(){r=D.typed(this.value,today());$('#a-ok').disabled=!r;$('#a-r').innerHTML=r?'<b class="big" style="color:var(--ink)">'+full(r.iso)+'</b><br>'+'<span>'+say(D.diff(r.iso,today()))+'</span>'+(r.roc?'<br><span>民國 '+r.roc+' 年</span>':'')+(r.mo?'<br><span>算到那個月最後一天</span>':''):this.value?'還沒打完，或是沒有這一天。':''+KH+''};
 $('#a-ok').onclick=function(){if(r){A.d=r.iso;what()}};if(!A.ph)$('#a-n').focus();scrollTo(0,0)}
function what(){if(A.k&&A.nm!==undefined&&S.bc[A.ean])return fin(A.k==='other'?'':A.k);$('#v-add').innerHTML=head('這是什麼？')+'<div class="pk">'+F.all.map(function(f){return '<button data-k="'+f.k+'">'+f.svg+f.n+'</button>'}).join('')+'</div><label class="gap2" style="display:block" for="a-nm">或是自己取名字</label><input type="text" id="a-nm" maxlength="14" placeholder="例如 阿嬤的豆腐乳" value="'+esc(A.nm||'')+'"><button class="btn gap" id="a-s">存起來</button>';
 $('#v-add').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){fin(b.dataset.k)}});$('#a-s').onclick=function(){fin('')};scrollTo(0,0)}
function fin(k){var e=$('#a-nm'),n=e?e.value.trim():A.nm||'',i={k:k||'other',n:A.nm||!k?n:'',d:A.d,ph:A.ph};if(A.lb){i.lb=A.lb;i.alg=A.alg||''}i=put(i);if(!i)return;if(A.ean){S.bc[A.ean]={k:i.k,n:i.n};save()}A=null;goHome();setTimeout(function(){show('home',1);toast('記好了：'+tt(name(i))+'，'+md(i.d)+'到期','再拍一個',snap)},60)}
function shrink(f,max,q,cb){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',q),c)};im.onerror=function(){URL.revokeObjectURL(u);cb('')};im.src=u}

/* ---- 沒印日期的菜 ---- */
$('#b-raw').onclick=function(){show('raw');$('#v-raw').innerHTML=head('沒印日期的菜')+'<p class="dim">點一下就記好。天數是放冷藏、從今天開始算。</p><div class="pk gap">'+F.all.filter(function(f){return f.f}).map(function(f){return '<button data-k="'+f.k+'">'+f.svg+f.n+'<small>'+f.f+' 天</small></button>'}).join('')+'</div><p class="sm dim gap2">肉、魚、蛋、剩菜、湯照美國 FDA 的冷藏表，取比較短的天數；白飯照食藥署。菜、水果、菇、豆腐、麵包沒有官方天數，先抓保守一點，看狀況早點吃。</p><h3 class="gap2">有日期，但不想拍？</h3>'+(NAT?'<button class="btn alt gap" id="r-p">從相簿選一張</button>':'')+'<button class="btn alt gap" id="r-k">自己打日期</button>';var rp=$('#r-p');if(rp)rp.onclick=function(){A=null;window.EYE.warm();AB.pick()};$('#r-k').onclick=function(){A={ph:''};show('add');key()};
 $('#v-raw').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var f=F.by[b.dataset.k],i=put({k:f.k,d:D.plus(today(),f.f),raw:1});if(i)toast(tt(f.n)+'，記好了，'+md(i.d)+'前吃完',f.z?'要冷凍':'改天數',function(){item(i.id)})}})};

/* ---- 一樣東西 ---- */
function item(id){var i=get(id);if(!i)return;var f=F.by[i.k]||F.by.other,n=left(i);if(cur!=='item')show('item');
 var h=head(nh(i))+'<div class="card"><div style="display:flex;gap:14px;align-items:center"><div style="width:96px;flex:none">'+pic(i).replace('class="pic"','class="pic" style="width:96px;height:96px"')+'</div><div><p class="big" style="font-size:min(24px,5.9vw);white-space:nowrap">'+full(due(i))+'</p><span class="tag t'+lv(n)+'">'+say(n,i.raw)+'</span></div></div>'+(i.z?'<p class="gap dim">放在冷凍。一直冰著不會壞，但過了這天口感會變差。</p>':i.o&&i.o<i.d?'<p class="gap dim">已經打開。包裝上寫的是 '+full(i.d)+'，打開後要早點'+(food(i)?'吃':'用')+'。</p>':i.raw?'<p class="gap dim">'+md(i.t)+'放進來的。</p>':'')+'<p class="gap">'+plan(i)+'</p></div>';
 h+='<div class="row gap"><button class="btn" id="i-e">'+(food(i)?'吃完了':'用完了')+'</button><button class="btn alt" id="i-x">丟掉了</button></div>';
 if(!i.raw&&!i.z)h+='<h3 class="gap2">打開了？</h3><p class="dim sm">打開後就不能只看包裝日期。包裝有寫幾天就照包裝；沒寫，先抓保守一點。</p><div class="chips gap" id="i-op">'+(food(i)?[1,3,5,7,14,30]:[7,30,90,180]).map(function(d){return '<button data-d="'+d+'" aria-pressed="'+(i.od===d)+'">'+(d<60?d+' 天':d/30+' 個月')+'內'+(food(i)?'吃完':'用完')+'</button>'}).join('')+'</div>';
 if(f.z&&n>=0)h+='<h3 class="gap2">今天吃不完？</h3><button class="btn alt gap" id="i-z">'+(i.z?'拿出來退冰了':'放冷凍，'+f.z+' 個月內吃')+'</button>';
 if(ZH&&i.lb)h+='<button class="btn alt gap2" id="i-l">看成分說明</button>';
 h+='<h3 class="gap2">日期不對？</h3><div class="row gap"><button class="btn alt" id="i-m">早一天</button><button class="btn alt" id="i-p">晚一天</button></div>';
 $('#v-item').innerHTML=h;$('#i-e').onclick=function(){done(id,1)};$('#i-x').onclick=function(){done(id,0)};
 var lb=$('#i-l');if(lb)lb.onclick=function(){res(i.lb,name(i),i.alg,'',function(){item(id)})};var z=$('#i-z');if(z)z.onclick=function(){if(i.z){i.z='';i.raw=1;i.d=D.plus(today(),1)}else i.z=D.plusM(today(),f.z);save();item(id)};
 document.querySelectorAll('#i-op button').forEach(function(b){b.onclick=function(){var d=+b.dataset.d;if(i.od===d){i.od=0;i.o=''}else{i.od=d;i.o=D.plus(today(),d)}save();item(id)}});
 function mv(k){var q=i.z?'z':i.o&&i.o<i.d?'o':'d';i[q]=D.plus(i[q],k);save();item(id)}$('#i-m').onclick=function(){mv(-1)};$('#i-p').onclick=function(){mv(1)}}
/* 提早多久講：放得久的早點講，才來得及用掉 */
function ahead(i){var n=D.diff(due(i),i.t);return i.k==='med'||i.k==='cos'?[30,7,0]:n>120?[30,7,1,0]:n>30?[7,2,0]:n>7?[3,1,0]:[1,0]}
function plan(i){var a=ahead(i).filter(function(d){return D.diff(due(i),today())>=d}).map(function(d){return d===0?'當天':d===30?'一個月前':d===7?'一週前':d===1?'前一天':'前 '+d+' 天'});return a.length?'會在'+a.join('、')+'提醒你。':''}

/* ---- 提醒：哪一天要講什麼，存東西的時候就先排好，手機時間到了照著講 ---- */
function word(l,d){var eat=l.every(food),near=l.some(function(i){return D.diff(due(i),d)<=3}),n=l.slice(0,3).map(function(i){return tt(name(i))}).join(ZH||LG==='ja'?'、':', ')+(l.length>3?' …':'');
 return[tt(eat&&near?'今天先吃：':'快到期了：').trim()+(ZH||LG==='ja'?'':' ')+n,l.slice(0,6).map(function(i){return tt(name(i))+(ZH?'，':LG==='ja'?'、':', ')+tt(say(D.diff(due(i),d),i.raw))}).join('\n')]}
function days2(){var m={},t=today();sorted().forEach(function(i){if(i.ex)return;ahead(i).forEach(function(n){var d=D.plus(due(i),-n);if(d>=t)(m[d]=m[d]||[]).push(i)})});return m}
function plan2(){var m=days2(),o={};Object.keys(m).sort().slice(0,400).forEach(function(d){o[d]=word(m[d],d)});return o}
function mins(){var a=S.h.split(':');return +a[0]*60+ +a[1]}
function remind(){if(NAT)try{AB.plan(JSON.stringify(plan2()),mins(),tt('快到期提醒'))}catch(e){}}
function note(){var a=sorted().filter(function(i){var n=left(i);return n>=0&&ahead(i).indexOf(n)>=0});if(!a.length)a=sorted().filter(function(i){return left(i)>=0}).slice(0,1);return a}
var MORE=[{p:'com.pinganqifu.app',n:'平安祈福',t:'每天一張祝福圖，傳給家人報平安',l:['zh']}];   /* 只放已經正式上架、這個語言用得到的 */
$('#h-set').onclick=function(){setp()};
function setp(){if(cur!=='set')show('set');var a=note(),w=a.length?word(a,today()):null,more=MORE.filter(function(x){return x.l.indexOf(LG)>=0}),h=head('設定')+'<h2>提醒</h2>';
 if(NAT&&!AB.canNotify())h+='<div class="card gap" id="s-no"><p>手機還沒允許通知，時間到了不會提醒。</p><button class="btn gap" id="s-on">打開提醒</button></div>';
 h+='<p class="gap">一天最多一次。沒有快到期的就不吵你。</p><h3 class="gap2">幾點提醒</h3><div class="chips gap" id="s-h">'+[['07:30','早上 7 點半'],['10:00','早上 10 點'],['16:30','下午 4 點半，煮飯前'],['20:00','晚上 8 點']].map(function(x){return '<button data-h="'+x[0]+'" aria-pressed="'+(S.h===x[0])+'">'+x[1]+'</button>'}).join('')+'</div><h3 class="gap2">通知會長這樣</h3><div class="nt gap" data-raw><small>'+tt('快過期了')+' · '+S.h+'</small><b>'+esc(w?w[0]:tt('冰箱裡還沒有東西'))+'</b>'+(w?esc(w[1]).replace(/\n/g,'<br>'):'')+'</div>'+(NAT?'':'<p class="trial gap">網頁版不會真的跳通知，手機版才會。</p>')+'<h3 class="gap2">多早提醒</h3><p class="dim">自己會看：放不久的前一天，放得久的一個月前就先講，藥品也是。</p>';
 h+='<h2 class="gap2">語言</h2><div class="chips gap" id="s-l"></div>';
 if(NAT)h+='<h2 class="gap2">換手機</h2><p class="dim">存一個備份檔，在新手機放回來。</p><div class="row gap"><button class="btn alt" id="s-s">存備份檔</button><button class="btn alt" id="s-r">放回來</button></div><div id="s-q"></div>';
 if(M)h+='<button class="btn alt gap2" id="s-m">'+(M.state.owned?'⭐ 完整版（已購買）':M.state.on?'⭐ 完整版':'⭐ 完整版（現在全部免費）')+'</button>';
 if(more.length)h+='<h2 class="gap2">我們的其他 App</h2>'+more.map(function(x){return '<a class="mo" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id='+x.p+'&amp;referrer=utm_source%3Dguoqi%26utm_medium%3Dapp"><b>'+x.n+'</b><span>'+x.t+'</span></a>'}).join('');
 h+='<h2 class="gap2">關於</h2><p>'+(NAT?'不用註冊，不連網路。照片和清單只存在這支手機。':'照片和清單只存在這支手機的瀏覽器裡。')+'</p><p class="gap"><a target="_blank" rel="noopener" href="https://quackchen-art.github.io/pingan-qifu-site/guoqi-privacy.html">隱私權政策</a></p><details><summary>用到的開放原始碼</summary><p class="sm" data-raw>PP-OCRv6 (Apache-2.0, PaddlePaddle / RapidOCR) · ONNX Runtime (MIT, Microsoft) · zxing-wasm / ZXing-C++ (MIT, Apache-2.0)</p></details><p class="sm dim gap" data-raw>'+VER+'</p>';
 $('#v-set').innerHTML=h;if(L1)L1.picker($('#s-l'));
 var q=function(i,f){var e=$(i);if(e)e.onclick=f};q('#s-on',function(){AB.askNotify()});q('#s-m',function(){M.page()});q('#s-s',function(){AB.save(JSON.stringify({app:'guoqi',v:1,t:today(),S:S}),'use-it-first-'+today()+'.json')});q('#s-r',function(){AB.load()});
 $('#s-h').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.h=b.dataset.h;save();setp()}})}
/* 備份檔是外面來的：一樣一樣檢查過才收，不合格的欄位丟掉 */
function clean(t){var o;try{o=JSON.parse(t)}catch(e){return null}if(!o||o.app!=='guoqi'||!o.S||!Array.isArray(o.S.it))return null;
 function dt(x){return typeof x==='string'&&/^20\d\d-\d\d-\d\d$/.test(x)&&!isNaN(new Date(x+'T00:00:00Z'))?x:''}function st(x,n){return typeof x==='string'?x.slice(0,n):''}
 var r={it:[],al:[],h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.S.h)?o.S.h:'16:30',log:[],bc:{}};
 o.S.it.slice(0,3000).forEach(function(x){if(!x||!dt(x.d))return;var i={id:'r'+(seq++).toString(36)+Date.now().toString(36),k:F.by[x.k]?x.k:'other',n:st(x.n,14),d:x.d,t:dt(x.t)||today(),ph:typeof x.ph==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.ph)?x.ph:''};if(x.raw)i.raw=1;if(dt(x.z))i.z=x.z;if(dt(x.o)){i.o=x.o;i.od=+x.od||0}if(x.lb){i.lb=st(x.lb,6000);i.alg=st(x.alg,2000)}r.it.push(i)});
 (Array.isArray(o.S.al)?o.S.al:[]).forEach(function(x){if(L.AL.indexOf(x)>=0&&r.al.indexOf(x)<0)r.al.push(x)});(Array.isArray(o.S.log)?o.S.log:[]).slice(-400).forEach(function(x){if(x&&dt(x.t))r.log.push({t:x.t,e:x.e?1:0})});
 if(o.S.bc&&typeof o.S.bc==='object')Object.keys(o.S.bc).slice(0,5000).forEach(function(k){var b=o.S.bc[k];if(/^\d{8,14}$/.test(k)&&b)r.bc[k]={k:F.by[b.k]?b.k:'other',n:st(b.n,14)}});return r}
function restore(o){var r=o.ok?clean(o.text):null;if(!r){toast('這個檔案不是我們的備份，沒有動到你的東西');return}
 function go(){var old=JSON.stringify(S);for(var k in r)S[k]=r[k];if(!save()){S=JSON.parse(old);save();toast('手機空間不夠，沒有存進去');return}show('home',1);toast('放回來了，一共 '+r.it.length+' 樣')}
 if(!S.it.length)return go();if(cur!=='set')setp();if(!$('#s-q'))return;
 $('#s-q').innerHTML='<div class="card gap"><p>備份裡有 '+r.it.length+' 樣。放回來以後，現在的 '+S.it.length+' 樣會換掉。</p><button class="btn gap" id="s-y">換成備份的</button><button class="btn alt gap" id="s-n">先不要</button></div>';$('#s-y').onclick=go;$('#s-n').onclick=function(){$('#s-q').innerHTML=''};$('#s-q').scrollIntoView({block:'center'})}

/* ---- 看懂成分表 ---- */
var EX=[['香腸','成分：豬肉、水、糖、大豆蛋白、食鹽、味精、多磷酸鈉、偏磷酸鈉、異抗壞血酸鈉、己二烯酸鉀、亞硝酸鈉、香料、食用紅色六號\n營養標示\n每一份量 50公克\n本包裝含 6 份\n每份 每100公克\n熱量 140大卡 280大卡\n飽和脂肪 4公克 8公克\n糖 4.5公克 9公克\n鈉 420毫克 840毫克','ham'],
['瓶裝奶茶','成分：水、砂糖、全脂奶粉、紅茶、乳化劑、鹿角菜膠、碳酸氫鈉、香料\n營養標示\n每一份量 300毫升\n本包裝含 2 份\n每份 每100毫升\n熱量 153大卡 51大卡\n飽和脂肪 3.3公克 1.1公克\n糖 24公克 8公克\n鈉 105毫克 35毫克','drink'],
['板豆腐','成分：水、非基因改造黃豆、硫酸鈣\n營養標示\n每一份量 100公克\n本包裝含 3 份\n每份 每100公克\n熱量 88大卡 88大卡\n飽和脂肪 0.7公克 0.7公克\n糖 0.6公克 0.6公克\n鈉 5毫克 5毫克','tofu']];
$('#b-lab').onclick=function(){A=null;window.EYE.warm();show('lab');lab()};
function lab(){$('#v-lab').innerHTML=head('看懂成分表')+'<button class="btn gap" id="l-cam">拍成分表</button><h3 class="gap2">先看範例</h3><div class="pk gap">'+EX.map(function(x,i){return '<button data-n="'+i+'">'+F.by[x[2]].svg+x[0]+'</button>'}).join('')+'</div><h3 class="gap2">家裡有人過敏嗎？</h3><p class="dim sm">點起來，看到就先跟你說。只存在這支手機。</p><div class="chips gap" id="l-al">'+L.AL.map(function(x){return '<button aria-pressed="'+(S.al.indexOf(x)>=0)+'">'+x+'</button>'}).join('')+'</div><h3 class="gap2">自己打成分</h3><textarea id="l-t" class="gap" placeholder="例如 麵粉、雞蛋、奶油、去水醋酸鈉"></textarea><button class="btn gap" id="l-go">看看</button><p class="sm dim gap2">菜、肉、蛋上面的產銷履歷、溯源條碼，按「拍成分表」拍一下，也會帶你去政府網站看是誰種的。</p>';
 $('#v-lab').querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){res(EX[b.dataset.n][1],EX[b.dataset.n][0])}});
 $('#l-al').querySelectorAll('button').forEach(function(b){b.onclick=function(){var t=b.textContent,k=S.al.indexOf(t);if(k<0)S.al.push(t);else S.al.splice(k,1);save();b.setAttribute('aria-pressed',k<0)}});
 $('#l-go').onclick=function(){var t=$('#l-t').value.trim();if(t)res(/成[分份]|原料/.test(t)?t:'成分：'+t,'這一包')};
 $('#l-cam').onclick=snap;scrollTo(0,0)}
var LN=[['糖','sugar','公克'],['鈉（鹽）','na','毫克'],['飽和脂肪','sat','公克']],LW=['少','普通','多'];
function f1(x){return Math.round(x*10)/10}
function res(t,nm,also,from,back){if(cur!=='lab')show('lab');var r=L.read(t,also),n=r.nu,hi=[],h=head(esc(nm)),hit=r.al.filter(function(x){return S.al.indexOf(x)>=0}),warn=r.adds.filter(function(a){return a.w});
 var lm=LN.map(function(x){var v=n[x[1]];if(!v||v.h==null)return null;var k=L.lamp(x[1],v.h,n.ml);if(k===2)hi.push(x[0]);return{x:x,v:v,k:k}});
 if(from)h+='<p class="trial">'+from+'</p>';
 if(hit.length)h+='<div class="card" style="background:var(--rb);color:var(--r)"><p class="say">有'+hit.join('、')+'。家裡有人過敏，別給他吃。</p></div>';
 var s=[];if(lm.some(Boolean))s.push(hi.length?hi.join('、')+'偏多':'糖、鹽、飽和脂肪都不算多');if(warn.length)s.push('有 '+warn.length+' 樣東西要留意');if(r.no.length)s.push('有 '+r.no.length+' 樣我還不會說明');if(!warn.length&&!r.no.length)s.push(r.adds.length?'添加的東西都很常見':'沒看到我認得的添加物');
 h+='<div class="card'+(hit.length?' gap':'')+'"><p class="say">'+s.join('，')+'。</p>'+(r.first?'<p class="dim gap">放最多的是'+esc(r.first)+'。成分是照多到少排的。</p>':'')+'</div>';
 if(lm.some(Boolean)){h+='<h3 class="gap2">糖、鹽、油多不多</h3><div class="lamps gap">'+lm.map(function(q,i){return q?'<div class="t'+(2-q.k)+'">'+q.x[0]+'<b>'+LW[q.k]+'</b><small>每 100 '+(n.ml?'毫升':'公克')+'<br>'+f1(q.v.h)+' '+q.x[2]+'</small></div>':'<div class="dim">'+LN[i][0]+'<b>—</b><small>沒寫</small></div>'}).join('')+'</div>';
  var na=n.na&&n.na.s!=null?n.na.s*(n.n||1):null,su=n.sugar&&n.sugar.s!=null?n.sugar.s*(n.n||1):null,w=n.ml?'整瓶喝完':'整包吃完';if(na!=null||su!=null)h+='<ul class="gap">'+(na!=null?'<li>'+w+'，鈉 '+Math.round(na).toLocaleString('en-US')+' 毫克。大人一天最多 2,400，'+pct(na/2400)+'。</li>':'')+(su!=null&&su>=5?'<li>'+w+'，糖 '+f1(su)+' 公克，大約 '+Math.max(1,Math.round(su/5))+' 顆方糖。</li>':'')+'</ul>'}
 if(r.adds.length){h+='<h3 class="gap2">裡面加了什麼</h3><div class="card gap">'+r.adds.map(function(a){return '<div class="ad"><b>'+a.n+'</b>'+(a.raw!==a.n?' <span class="dim sm">包裝寫'+esc(a.raw)+'</span>':'')+'<p>'+a.u+'</p>'+(a.w?'<p class="w">'+a.w+'</p>':'')+'</div>'}).join('')+'</div>'}
 if(r.no.length)h+='<h3 class="gap2">這幾樣我還不會說明</h3><p>'+esc(r.no.join('、'))+'</p>';
 if(r.al.length)h+='<h3 class="gap2">可能過敏的東西</h3><div class="chips gap">'+r.al.map(function(x){return '<span'+(hit.indexOf(x)>=0?' class="hit"':'')+'>'+x+'</span>'}).join('')+'</div><p class="sm dim gap">從成分看出來的，不一定全。對過敏的人，請以包裝上的過敏提醒為準。</p>';
 h+='<h3 class="gap2">這些說明哪裡來的</h3><ul class="sm"><li>多不多：食藥署和國健署的<a target="_blank" rel="noopener" href="https://www.ey.gov.tw/Page/88F151FFCE5C741E/051614e1-edbb-4bde-9a76-81b4b392133d">紅黃綠標示草案</a>，還沒定案。</li><li>一天的鈉：<a target="_blank" rel="noopener" href="https://www.mohw.gov.tw/fp-3202-21965-1.html">國健署</a>。</li><li>過敏原：<a target="_blank" rel="noopener" href="https://www.mohw.gov.tw/fp-16-43376-1.html">食藥署規定要標的 11 項</a>。</li><li>添加物：<a target="_blank" rel="noopener" href="https://data.gov.tw/datasets/9640">食藥署准用的清單</a>。合法、照規定的量用，食藥署認為不至於傷身體。</li></ul><p class="sm dim gap">這是幫你看懂包裝，不是看病。有慢性病、懷孕、照顧小寶寶，請問醫師或營養師。</p>'+(back?'<button class="btn gap2" id="l-b" data-back>回上一頁</button>':A&&A.lb===t?'<button class="btn gap2" id="l-d">再拍日期，記起來</button><button class="btn alt gap" id="l-b">看別的</button>':'<button class="btn gap2" id="l-b">看別的</button>')+(A&&A.lb===t?seen():'');
 $('#v-lab').innerHTML=h;$('#l-b').onclick=back||lab;var d=$('#l-d');if(d)d.onclick=function(){A={keep:A};snap()};scrollTo(0,0)}
function pct(x){return x>=1.95?'等於 '+f1(x)+' 天的量':x>=1?'超過一天的量了':x>=.45&&x<=.55?'已經一半':'占了 '+Math.round(x*100)+'%'}
/* 只帶去政府網站；別的網址不開，免得被貼上假條碼 */
function gov(u){try{var x=new URL(u);return(x.protocol==='https:'||x.protocol==='http:')&&/(^|\.)gov\.tw$/i.test(x.hostname)&&!x.username?x:null}catch(e){return null}}
if(M)M.init({name:'完整版',price:'',bk:'onBack',ads:null,feats:['要記幾樣都可以（免費 30 樣）'].concat(ZH?['看懂成分表不限次數']:[])});
if(!ZH)$('#b-lab').hidden=true;
window.__gq={get S(){return S},plan2:plan2,clean:clean,restore:restore,got:function(r){A={ph:'',keep:null};if(cur!=='add')show('add');got(r)},gov:gov,home:home,setp:setp,item:item,res:res,auto:auto,note:note,ahead:ahead,get cur(){return cur}};
show('home',1);remind();if(NAT)AB.ready()})();
