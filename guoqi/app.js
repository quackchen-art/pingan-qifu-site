(function(){'use strict';
var VER='0.1.2',$=function(q){return document.querySelector(q)},D=window.DATES,L=window.LABEL,F=window.FOODS,KEY='gq1',S={it:[],al:[],h:'16:30',log:[]},A=null,cur='home',toastT=0;
try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.it)for(var k in o)S[k]=o[k]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function today(){if(window.__T)return window.__T;var d=new Date();return D.iso(d.getFullYear(),d.getMonth()+1,d.getDate())}
function wd(s){return '日一二三四五六'[new Date(s+'T00:00:00Z').getUTCDay()]}
function md(s){var p=s.split('-');return +p[1]+' 月 '+ +p[2]+' 日'}
function full(s){var p=s.split('-');return p[0]+' 年 '+ +p[1]+' 月 '+ +p[2]+' 日'}
function due(i){return i.z||(i.o&&i.o<i.d?i.o:i.d)}
function left(i){return D.diff(due(i),today())}
function say(n,raw){return n<0?(raw?'多放了 '+-n+' 天':'過期 '+-n+' 天'):n===0?(raw?'今天要吃完':'今天到期'):n===1?'明天到期':n===2?'後天到期':n<60?'還有 '+n+' 天':n<700?'還有約 '+Math.floor(n/30.4)+' 個月':'還有約 '+Math.floor(n/365)+' 年'}
function lv(n){return n<=0?0:n<=3?1:2}
function pic(i){return i.ph?'<img class="pic" src="'+i.ph+'" alt="">':'<div class="pic">'+(F.by[i.k]||F.by.other).svg+'</div>'}
function name(i){return i.n||(F.by[i.k]||F.by.other).n}
function food(i){return i.k!=='med'&&i.k!=='cos'}
function show(v,back){document.querySelectorAll('main').forEach(function(m){m.hidden=m.id!=='v-'+v});$('#bar').hidden=v!=='home';document.body.className=v;if(v!=='home')$('#toast').hidden=true;if(!back&&v!=='home')try{history[cur==='home'?'pushState':'replaceState']({v:v},'')}catch(e){}cur=v;scrollTo(0,0);if(v==='home')home()}
window.onpopstate=function(){show('home',1)};
function goHome(){if(cur!=='home'&&history.state&&history.state.v)history.back();else show('home',1)}
function toast(t,b,f){clearTimeout(toastT);var e=$('#toast');e.innerHTML='<span></span>'+(b?'<button></button>':'');e.firstChild.textContent=t;if(b){e.lastChild.textContent=b;e.lastChild.onclick=function(){e.hidden=true;f()}}e.hidden=false;toastT=setTimeout(function(){e.hidden=true},b?7000:3500)}
function head(t){return '<div class="top"><h1>'+t+'</h1><button class="lnk" data-home>回冰箱</button></div>'}
document.addEventListener('click',function(e){if(e.target.closest('[data-home]'))goHome()});

/* ---- 首頁：今天先吃，其他照時間擺在層架上 ---- */
function sorted(){return S.it.slice().sort(function(a,b){return due(a)<due(b)?-1:due(a)>due(b)?1:0})}
function first(){var a=sorted(),n=a.filter(function(i){return left(i)<=1});return n.length?n:a.filter(function(i){return left(i)<=3}).slice(0,1)}
function home(){var a=sorted(),b=$('#h-b'),h='';
 if(!a.length){b.innerHTML='<div class="card"><p class="say">買回來拍一下日期，快到期前提醒你先吃。</p><ul class="gap"><li>拍包裝上的日期</li><li>點一下是什麼</li><li>煮飯前告訴你今天先吃哪個</li></ul><button class="btn alt gap" id="h-ex">放幾樣範例看看</button></div>'+foot();$('#h-ex').onclick=sample;return}
 var now=first(),over=now.filter(function(i){return left(i)<0});
 h+='<section id="now"><h2>'+(now.length?over.length===now.length?'這幾樣過了日子':'今天先吃':'今天沒有急著吃的')+'</h2>';
 if(!now.length)h+='<p class="dim" style="padding:4px 0 12px">最快到期的是'+esc(name(a[0]))+'，'+say(left(a[0]),a[0].raw)+'。</p>';
 now.forEach(function(i){var n=left(i);h+='<div class="eat"><button data-i="'+i.id+'" aria-label="'+esc(name(i))+'">'+pic(i)+'</button><div><b>'+esc(name(i))+'</b><span class="tag t'+lv(n)+'">'+say(n,i.raw)+'</span>'+(n<0?'<p class="sm dim">'+(i.raw?'聞起來沒味道也可能壞了，別冒險。':food(i)?'過了有效日期就別吃了。':'過期就別再用了。')+'</p>':'')+'</div><div class="row">'+(n<0&&!i.raw?'<button class="no" data-x="'+i.id+'">丟掉了</button>':'<button data-e="'+i.id+'">'+(food(i)?'吃完了':'用完了')+'</button><button class="no" data-x="'+i.id+'">丟掉了</button>')+'</div></div>'});
 h+='</section>';
 [['這三天內',function(n){return n<=3}],['這個禮拜',function(n){return n>3&&n<=7}],['這個月',function(n){return n>7&&n<=31}],['不急',function(n){return n>31}]].forEach(function(g){var q=a.filter(function(i){return now.indexOf(i)<0&&g[1](left(i))});if(!q.length)return;
  h+='<section class="sh"><h3>'+g[0]+'</h3><div class="gr">'+q.map(function(i){return '<button class="it" data-i="'+i.id+'">'+pic(i)+'<b>'+esc(name(i))+'</b><span>'+(i.z?'冷凍，':'')+say(left(i),i.raw)+'</span></button>'}).join('')+'</div></section>'});
 var m=today().slice(0,7),e=S.log.filter(function(x){return x.t.slice(0,7)===m&&x.e}).length;if(e)h+='<p class="gap2 dim">這個月及時用完 '+e+' 樣。</p>';
 b.innerHTML=h+foot();
 b.querySelectorAll('[data-i]').forEach(function(x){x.onclick=function(){item(x.dataset.i)}});
 b.querySelectorAll('[data-e]').forEach(function(x){x.onclick=function(){done(x.dataset.e,1)}});
 b.querySelectorAll('[data-x]').forEach(function(x){x.onclick=function(){done(x.dataset.x,0)}})}
function foot(){return '<p class="trial gap2">網頁試玩版 '+VER+'。資料只存在這支手機的瀏覽器裡。</p>'}
function get(id){return S.it.filter(function(i){return i.id===id})[0]}
function done(id,e){var i=get(id);if(!i)return;S.it=S.it.filter(function(x){return x!==i});var g={t:today(),e:e};S.log.push(g);S.log=S.log.slice(-400);save();if(cur!=='home')goHome();else home();
 toast(e?name(i)+'，'+(food(i)?'吃完了':'用完了'):name(i)+'，丟掉了','按錯了',function(){S.it.push(i);S.log=S.log.filter(function(x){return x!==g});save();home()})}
var seq=0;
function put(i){i.id=Date.now().toString(36)+(seq++).toString(36);i.t=i.t||today();S.it.push(i);if(!save()){if(i.ph){i.ph='';if(save())return i}S.it.pop();toast('手機空間不夠，沒有存進去');return null}return i}
function sample(){var t=today();[['tofu',0],['mince',1,1],['veg',2,1],['milk',5],['egg',12,1],['yog',9],['noodle',48],['can',420],['med',200]].forEach(function(x){put({k:x[0],d:D.plus(t,x[1]),raw:x[2]?1:0,ex:1})});home()}

/* ---- 拍日期 ---- */
$('#b-pic').onclick=function(){add()};
function add(){A={ph:''};show('add');$('#v-add').innerHTML=head('拍日期')+'<p class="trial">網頁版還不會自己認字，拍了要自己打數字；手機版會自己認。想看它怎麼認，按下面的範例。</p><button class="btn gap" id="a-cam">拍包裝上的日期</button><button class="btn alt gap" id="a-no">不拍，直接打日期</button><h3 class="gap2">看它怎麼認</h3><div id="a-ex"></div>';
 $('#a-cam').onclick=function(){$('#cam').value='';$('#cam').click()};$('#a-no').onclick=function(){key()};
 var t=today(),p=function(s,q){s=s.split('-');return(q?s[0]-1911:s[0])+'.'+s[1]+'.'+s[2]},e1=D.plus(t,9),m=D.plus(t,-1),e3=D.plusM(t,14),e4=D.plus(t,150),
 ex=[['鮮奶，寫民國年','鮮乳 936毫升\n有效日期：'+p(e1,1),'milk'],['麵包，只寫做好那天','製造日期：'+p(m)+'\n保存期限：5天','bread'],['罐頭，只寫年和月','有效日期 '+e3.slice(0,4)+'.'+e3.slice(5,7),'can'],['進口餅乾，不知道哪個是月','BEST BEFORE\n05/06/'+(+t.slice(0,4)+1),'snack'],['兩個日期，沒寫哪個是哪個',p(D.plus(t,-30))+'\n'+p(e4),'sauce']];
 $('#a-ex').innerHTML=ex.map(function(x,i){return '<button class="pick" data-n="'+i+'"><b>'+x[0]+'</b></button>'}).join('');
 $('#a-ex').querySelectorAll('button').forEach(function(b){b.onclick=function(){var x=ex[b.dataset.n];A={ph:'',txt:x[1],k:x[2]};auto(D.read(x[1],t))}})}
function shot(){return A.ph?'<img id="shot" src="'+A.big+'" alt="你拍的照片">':A.txt?'<div class="lbl">'+esc(A.txt)+'</div>':''}
function why(r){var a=[];if(r.from)a.push(full(r.from)+'做的，放 '+r.shelf);if(r.roc)a.push('民國 '+r.roc+' 年就是 '+r.iso.slice(0,4)+' 年');if(r.mo)a.push('只寫年和月，算到那個月最後一天');return a.join('。')}
function auto(r){var l=r.list;if(!l.length)return key('沒找到日期，自己打一下。');if(r.sure)return conf(l[0]);
 var mf=l.length===1&&l[0].kind==='mfg',one=l.length===1;$('#v-add').innerHTML=head(one?'這是哪一種日期？':'哪一個才是到期的日期？')+shot()+(one?'<p class="big gap">'+full(l[0].iso)+'</p>':'')+'<div>'+(one?(mf?'':'<button class="pick" data-a="0"><b>到期的日期</b></button>')+'<button class="pick" data-m><b>做好的日期</b><span class="dim">再告訴我可以放幾天</span></button>':l.map(function(x,i){return '<button class="pick" data-a="'+i+'"><b>'+full(x.iso)+'</b><span class="dim">'+say(D.diff(x.iso,today()))+(x.kind?'':x.iso<today()?'，可能是做好的日期':'')+'</span></button>'}).join(''))+'</div><button class="lnk gap" id="a-key">都不對，我自己打</button>';
 $('#v-add').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){conf(l[b.dataset.a])}});var m=$('#v-add [data-m]');if(m)m.onclick=function(){days(l[0].iso)};$('#a-key').onclick=function(){key()};scrollTo(0,0)}
function days(from){$('#v-add').innerHTML=head('可以放幾天？')+shot()+'<p class="gap">'+full(from)+'做的。包裝上會寫「保存期限」。</p><div class="chips gap">'+[3,5,7,10,14,30].map(function(n){return '<button data-d="'+n+'">'+n+' 天</button>'}).join('')+[2,3,6,12,24].map(function(n){return '<button data-m="'+n+'">'+(n%12?n+' 個月':n/12+' 年')+'</button>'}).join('')+'</div>';
 $('#v-add').querySelectorAll('.chips button').forEach(function(b){b.onclick=function(){var d=+b.dataset.d,m=+b.dataset.m;conf({iso:d?D.plus(from,d):D.plusM(from,m),from:from,shelf:b.textContent})}});scrollTo(0,0)}
function conf(r){A.d=r.iso;var n=D.diff(r.iso,today()),w=why(r);
 $('#v-add').innerHTML=head('是這一天嗎？')+shot()+'<div class="card gap"><p class="big">'+full(r.iso)+'</p><p><span class="tag t'+lv(n)+'">'+say(n)+'</span> 星期'+wd(r.iso)+'</p>'+(w?'<p class="dim gap">'+w+'。</p>':'')+'</div><button class="btn gap" id="a-y">對，下一步</button><button class="btn alt gap" id="a-n0">不對，我自己打</button>';
 $('#a-y').onclick=what;$('#a-n0').onclick=function(){key()};scrollTo(0,0)}
function key(msg){$('#v-add').innerHTML=head('到期是哪一天？')+(msg?'<p>'+msg+'</p>':'')+shot()+'<label class="gap" style="display:block" for="a-n">照著打數字就好</label><input type="tel" id="a-n" autocomplete="off" maxlength="12" placeholder="例如 0315"><p class="gap dim" id="a-r">只打月和日也可以。民國年也看得懂，例如 1160315。</p><button class="btn gap" id="a-ok" disabled>下一步</button>';
 var r=null;$('#a-n').oninput=function(){r=D.typed(this.value,today());$('#a-ok').disabled=!r;$('#a-r').innerHTML=r?'<b class="big" style="color:var(--ink)">'+full(r.iso)+'</b><br>'+say(D.diff(r.iso,today()))+(r.roc?'。民國 '+r.roc+' 年':'')+(r.mo?'。算到那個月最後一天':''):this.value?'還沒打完，或是沒有這一天。':'只打月和日也可以。民國年也看得懂，例如 1160315。'};
 $('#a-ok').onclick=function(){if(r){A.d=r.iso;what()}};if(!A.ph)$('#a-n').focus();scrollTo(0,0)}
function what(){$('#v-add').innerHTML=head('這是什麼？')+'<div class="pk">'+F.all.map(function(f){return '<button data-k="'+f.k+'">'+f.svg+f.n+'</button>'}).join('')+'</div><label class="gap2" style="display:block" for="a-nm">或是自己取名字</label><input type="text" id="a-nm" maxlength="14" placeholder="例如 阿嬤的豆腐乳"><button class="btn gap" id="a-s">存起來</button>';
 function fin(k){var n=$('#a-nm').value.trim(),i=put({k:k||'other',n:k?'':n,d:A.d,ph:A.ph});if(!i)return;goHome();setTimeout(function(){show('home',1);toast('記好了：'+name(i)+'，'+md(i.d)+'到期','再拍一個',function(){add();$('#cam').value='';$('#cam').click()})},60)}
 $('#v-add').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){fin(b.dataset.k)}});$('#a-s').onclick=function(){fin('')};scrollTo(0,0)}
function shrink(f,max,q,cb){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',q),c)};im.onerror=function(){URL.revokeObjectURL(u);cb('')};im.src=u}
$('#cam').onchange=function(){var f=this.files[0];if(!f)return;shrink(f,1200,.8,function(big){if(!big)return toast('這張照片打不開，再拍一次');shrink(f,240,.7,function(sm){A={ph:sm,big:big};key()})})};

/* ---- 沒印日期的菜 ---- */
$('#b-raw').onclick=function(){show('raw');$('#v-raw').innerHTML=head('沒印日期的菜')+'<p class="dim">點一下就記好。天數是放冷藏、從今天開始算。</p><div class="pk gap">'+F.all.filter(function(f){return f.f}).map(function(f){return '<button data-k="'+f.k+'">'+f.svg+f.n+'<small>'+f.f+' 天</small></button>'}).join('')+'</div><p class="sm dim gap2">肉、魚、蛋、剩菜、湯照美國 FDA 的冷藏表，取比較短的天數；白飯照食藥署。菜、水果、菇、豆腐、麵包沒有官方天數，先抓保守一點，看狀況早點吃。</p>';
 $('#v-raw').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var f=F.by[b.dataset.k],i=put({k:f.k,d:D.plus(today(),f.f),raw:1});if(i)toast(f.n+'，記好了，'+md(i.d)+'前吃完',f.z?'要冷凍':'改天數',function(){item(i.id)})}})};

/* ---- 一樣東西 ---- */
function item(id){var i=get(id);if(!i)return;var f=F.by[i.k]||F.by.other,n=left(i);if(cur!=='item')show('item');
 var h=head(esc(name(i)))+'<div class="card"><div style="display:flex;gap:14px;align-items:center"><div style="width:96px;flex:none">'+pic(i).replace('class="pic"','class="pic" style="width:96px;height:96px"')+'</div><div><p class="big" style="font-size:min(24px,5.9vw);white-space:nowrap">'+full(due(i))+'</p><span class="tag t'+lv(n)+'">'+say(n,i.raw)+'</span></div></div>'+(i.z?'<p class="gap dim">放在冷凍。一直冰著不會壞，但過了這天口感會變差。</p>':i.o&&i.o<i.d?'<p class="gap dim">已經打開。包裝上寫的是 '+full(i.d)+'，打開後要早點吃。</p>':i.raw?'<p class="gap dim">'+md(i.t)+'放進來的。</p>':'')+'<p class="gap">'+plan(i)+'</p></div>';
 h+='<div class="row gap"><button class="btn" id="i-e">'+(food(i)?'吃完了':'用完了')+'</button><button class="btn alt" id="i-x">丟掉了</button></div>';
 if(!i.raw&&!i.z)h+='<h3 class="gap2">打開了？</h3><p class="dim sm">打開後就不能只看包裝日期。包裝有寫幾天就照包裝；沒寫，先抓保守一點。</p><div class="chips gap" id="i-op">'+(food(i)?[1,3,5,7,14,30]:[7,30,90,180]).map(function(d){return '<button data-d="'+d+'" aria-pressed="'+(i.od===d)+'">'+(d<60?d+' 天':d/30+' 個月')+'內'+(food(i)?'吃完':'用完')+'</button>'}).join('')+'</div>';
 if(f.z&&n>=0)h+='<h3 class="gap2">今天吃不完？</h3><button class="btn alt gap" id="i-z">'+(i.z?'拿出來退冰了':'放冷凍，'+f.z+' 個月內吃')+'</button>';
 h+='<h3 class="gap2">日期不對？</h3><div class="row gap"><button class="btn alt" id="i-m">早一天</button><button class="btn alt" id="i-p">晚一天</button></div>';
 $('#v-item').innerHTML=h;$('#i-e').onclick=function(){done(id,1)};$('#i-x').onclick=function(){done(id,0)};
 var z=$('#i-z');if(z)z.onclick=function(){if(i.z){i.z='';i.raw=1;i.d=D.plus(today(),1)}else i.z=D.plusM(today(),f.z);save();item(id)};
 document.querySelectorAll('#i-op button').forEach(function(b){b.onclick=function(){var d=+b.dataset.d;if(i.od===d){i.od=0;i.o=''}else{i.od=d;i.o=D.plus(today(),d)}save();item(id)}});
 function mv(k){var q=i.z?'z':i.o&&i.o<i.d?'o':'d';i[q]=D.plus(i[q],k);save();item(id)}$('#i-m').onclick=function(){mv(-1)};$('#i-p').onclick=function(){mv(1)}}
/* 提早多久講：放得久的早點講，才來得及用掉 */
function ahead(i){var n=D.diff(due(i),i.t);return i.k==='med'||i.k==='cos'?[30,7,0]:n>120?[30,7,1,0]:n>30?[7,2,0]:n>7?[3,1,0]:[1,0]}
function plan(i){var a=ahead(i).filter(function(d){return D.diff(due(i),today())>=d}).map(function(d){return d===0?'當天':d===30?'一個月前':d===7?'一週前':d===1?'前一天':'前 '+d+' 天'});return a.length?'會在'+a.join('、')+'提醒你。':''}

/* ---- 提醒 ---- */
function note(){var a=sorted().filter(function(i){var n=left(i);return n>=0&&ahead(i).indexOf(n)>=0});if(!a.length)a=sorted().filter(function(i){return left(i)>=0}).slice(0,1);return a}
$('#h-set').onclick=function(){show('set');var a=note();$('#v-set').innerHTML=head('提醒')+'<p>一天最多一次。沒有快到期的就不吵你。</p><h3 class="gap2">幾點提醒</h3><div class="chips gap" id="s-h">'+[['07:30','早上 7 點半'],['10:00','早上 10 點'],['16:30','下午 4 點半，煮飯前'],['20:00','晚上 8 點']].map(function(x){return '<button data-h="'+x[0]+'" aria-pressed="'+(S.h===x[0])+'">'+x[1]+'</button>'}).join('')+'</div><h3 class="gap2">通知會長這樣</h3><div class="nt gap"><small>快過期了 · '+S.h+'</small><b>'+(a.length?'今天先吃：'+a.slice(0,3).map(function(i){return esc(name(i))}).join('、'):'冰箱裡還沒有東西')+'</b>'+a.slice(0,3).map(function(i){return esc(name(i))+'，'+say(left(i),i.raw)}).join('<br>')+'</div><p class="trial gap">網頁版不會真的跳通知，手機版才會。</p><h3 class="gap2">多早提醒</h3><p class="dim">自己會看：放不久的前一天，放得久的一個月前就先講，藥品也是。</p>';
 $('#s-h').querySelectorAll('button').forEach(function(b){b.onclick=function(){S.h=b.dataset.h;save();$('#h-set').onclick()}})};

/* ---- 看懂成分表 ---- */
var EX=[['香腸','成分：豬肉、水、糖、大豆蛋白、食鹽、味精、多磷酸鈉、偏磷酸鈉、異抗壞血酸鈉、己二烯酸鉀、亞硝酸鈉、香料、食用紅色六號\n營養標示\n每一份量 50公克\n本包裝含 6 份\n每份 每100公克\n熱量 140大卡 280大卡\n飽和脂肪 4公克 8公克\n糖 4.5公克 9公克\n鈉 420毫克 840毫克','ham'],
['瓶裝奶茶','成分：水、砂糖、全脂奶粉、紅茶、乳化劑、鹿角菜膠、碳酸氫鈉、香料\n營養標示\n每一份量 300毫升\n本包裝含 2 份\n每份 每100毫升\n熱量 153大卡 51大卡\n飽和脂肪 3.3公克 1.1公克\n糖 24公克 8公克\n鈉 105毫克 35毫克','drink'],
['板豆腐','成分：水、非基因改造黃豆、硫酸鈣\n營養標示\n每一份量 100公克\n本包裝含 3 份\n每份 每100公克\n熱量 88大卡 88大卡\n飽和脂肪 0.7公克 0.7公克\n糖 0.6公克 0.6公克\n鈉 5毫克 5毫克','tofu']];
$('#b-lab').onclick=function(){show('lab');lab()};
function lab(){$('#v-lab').innerHTML=head('看懂成分表')+'<p class="trial">手機版是拍包裝背面，自己認字。網頁版先用範例看說明清不清楚，或把成分打進來。</p><div class="pk gap">'+EX.map(function(x,i){return '<button data-n="'+i+'">'+F.by[x[2]].svg+x[0]+'</button>'}).join('')+'</div><h3 class="gap2">家裡有人過敏嗎？</h3><p class="dim sm">點起來，看到就先跟你說。只存在這支手機。</p><div class="chips gap" id="l-al">'+L.AL.map(function(x){return '<button aria-pressed="'+(S.al.indexOf(x)>=0)+'">'+x+'</button>'}).join('')+'</div><h3 class="gap2">自己打成分</h3><textarea id="l-t" class="gap" placeholder="例如 麵粉、雞蛋、奶油、去水醋酸鈉"></textarea><button class="btn gap" id="l-go">看看</button><h3 class="gap2">查菜是誰種的</h3><p class="dim sm">菜、肉、蛋上面的產銷履歷、溯源條碼，拍一下就帶你去政府網站看。</p><button class="btn alt gap" id="l-qr">拍條碼</button><p id="l-q" class="gap"></p>';
 $('#v-lab').querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){res(EX[b.dataset.n][1],EX[b.dataset.n][0])}});
 $('#l-al').querySelectorAll('button').forEach(function(b){b.onclick=function(){var t=b.textContent,k=S.al.indexOf(t);if(k<0)S.al.push(t);else S.al.splice(k,1);save();b.setAttribute('aria-pressed',k<0)}});
 $('#l-go').onclick=function(){var t=$('#l-t').value.trim();if(t)res(/成[分份]|原料/.test(t)?t:'成分：'+t,'這一包')};
 $('#l-qr').onclick=function(){$('#qr').value='';$('#qr').click()};scrollTo(0,0)}
var LN=[['糖','sugar','公克'],['鈉（鹽）','na','毫克'],['飽和脂肪','sat','公克']],LW=['少','普通','多'];
function f1(x){return Math.round(x*10)/10}
function res(t,nm){var r=L.read(t),n=r.nu,hi=[],h=head(esc(nm)),hit=r.al.filter(function(x){return S.al.indexOf(x)>=0}),warn=r.adds.filter(function(a){return a.w});
 var lm=LN.map(function(x){var v=n[x[1]];if(!v||v.h==null)return null;var k=L.lamp(x[1],v.h,n.ml);if(k===2)hi.push(x[0]);return{x:x,v:v,k:k}});
 if(hit.length)h+='<div class="card" style="background:var(--rb);color:var(--r)"><p class="say">有'+hit.join('、')+'。家裡有人過敏，別給他吃。</p></div>';
 var s=[];if(lm.some(Boolean))s.push(hi.length?hi.join('、')+'偏多':'糖、鹽、飽和脂肪都不算多');s.push(r.adds.length?warn.length?'有 '+warn.length+' 樣東西要留意':'添加的東西都很常見':'沒看到我認得的添加物');
 h+='<div class="card'+(hit.length?' gap':'')+'"><p class="say">'+s.join('，')+'。</p>'+(r.first?'<p class="dim gap">放最多的是'+esc(r.first)+'。成分是照多到少排的。</p>':'')+'</div>';
 if(lm.some(Boolean)){h+='<h3 class="gap2">糖、鹽、油多不多</h3><div class="lamps gap">'+lm.map(function(q,i){return q?'<div class="t'+(2-q.k)+'">'+q.x[0]+'<b>'+LW[q.k]+'</b><small>每 100 '+(n.ml?'毫升':'公克')+'<br>'+f1(q.v.h)+' '+q.x[2]+'</small></div>':'<div class="dim">'+LN[i][0]+'<b>—</b><small>沒寫</small></div>'}).join('')+'</div>';
  var na=n.na&&n.na.s!=null?n.na.s*(n.n||1):null,su=n.sugar&&n.sugar.s!=null?n.sugar.s*(n.n||1):null,w=n.ml?'整瓶喝完':'整包吃完';if(na!=null||su!=null)h+='<ul class="gap">'+(na!=null?'<li>'+w+'，鈉 '+Math.round(na).toLocaleString('en-US')+' 毫克。大人一天最多 2,400，'+pct(na/2400)+'。</li>':'')+(su!=null&&su>=5?'<li>'+w+'，糖 '+f1(su)+' 公克，大約 '+Math.max(1,Math.round(su/5))+' 顆方糖。</li>':'')+'</ul>'}
 if(r.adds.length){h+='<h3 class="gap2">裡面加了什麼</h3><div class="card gap">'+r.adds.map(function(a){return '<div class="ad"><b>'+a.n+'</b>'+(a.raw!==a.n?' <span class="dim sm">包裝寫'+esc(a.raw)+'</span>':'')+'<p>'+a.u+'</p>'+(a.w?'<p class="w">'+a.w+'</p>':'')+'</div>'}).join('')+'</div>'}
 if(r.al.length)h+='<h3 class="gap2">可能過敏的東西</h3><div class="chips gap">'+r.al.map(function(x){return '<span'+(hit.indexOf(x)>=0?' class="hit"':'')+'>'+x+'</span>'}).join('')+'</div><p class="sm dim gap">從成分看出來的，不一定全。對過敏的人，請以包裝上的過敏提醒為準。</p>';
 h+='<h3 class="gap2">這些說明哪裡來的</h3><ul class="sm"><li>多不多：食藥署和國健署的<a target="_blank" rel="noopener" href="https://www.ey.gov.tw/Page/88F151FFCE5C741E/051614e1-edbb-4bde-9a76-81b4b392133d">紅黃綠標示草案</a>，還沒定案。</li><li>一天的鈉：<a target="_blank" rel="noopener" href="https://www.mohw.gov.tw/fp-3202-21965-1.html">國健署</a>。</li><li>過敏原：<a target="_blank" rel="noopener" href="https://www.mohw.gov.tw/fp-16-43376-1.html">食藥署規定要標的 11 項</a>。</li><li>添加物：<a target="_blank" rel="noopener" href="https://data.gov.tw/datasets/9640">食藥署准用的清單</a>。合法、照規定的量用，食藥署認為不至於傷身體。</li></ul><p class="sm dim gap">這是幫你看懂包裝，不是看病。有慢性病、懷孕、照顧小寶寶，請問醫師或營養師。</p><button class="btn gap2" id="l-b">看別的</button>';
 $('#v-lab').innerHTML=h;$('#l-b').onclick=lab;scrollTo(0,0)}
function pct(x){return x>=1.95?'等於 '+f1(x)+' 天的量':x>=1?'超過一天的量了':x>=.45&&x<=.55?'已經一半':'占了 '+Math.round(x*100)+'%'}
/* 只帶去政府網站；別的網址不開，免得被貼上假條碼 */
function gov(u){try{var x=new URL(u);return(x.protocol==='https:'||x.protocol==='http:')&&/(^|\.)gov\.tw$/i.test(x.hostname)&&!x.username?x:null}catch(e){return null}}
$('#qr').onchange=function(){var f=this.files[0],q=$('#l-q');if(!f||!q)return;if(!('BarcodeDetector' in window)){q.textContent='這個瀏覽器不會讀條碼，手機版會。';return}q.textContent='看一下…';
 shrink(f,1600,.9,function(u,c){if(!c){q.textContent='這張照片打不開，再拍一次。';return}new window.BarcodeDetector({formats:['qr_code']}).detect(c).then(function(a){if(!a.length){q.textContent='沒看到條碼。靠近一點、拍清楚再試一次。';return}var g=gov(a[0].rawValue);if(g){q.innerHTML='<a target="_blank" rel="noopener noreferrer" class="btn" style="text-align:center;text-decoration:none;line-height:42px">打開政府的溯源網頁</a>';q.firstChild.href=g.href}else q.textContent='這不是政府的溯源條碼，我就不打開了。'}).catch(function(){q.textContent='這次讀不到，再拍一次。'})})};
window.__gq={S:S,gov:gov,home:home,item:item,res:res,auto:auto,note:note,ahead:ahead,get cur(){return cur}};
show('home',1)})();
