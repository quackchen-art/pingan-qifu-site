(function(){
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';';});};
var B=window.AndroidBridge||null,APP=!!B;
var SHARE='https://quackchen-art.github.io/pingan-qifu-site/qinqi/?openExternalBrowser=1',VER='12270653';
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
function T(id){return TERMS[id]||['','',''];}
/* ── 存檔：kin=[{id,p人,f跟著誰叫,d說明,n名字,c自己家的叫法,r排行,img照片,rec錄音,x今年不會見到,ok叫過了}] ── */
var KEY='qinqi1',mem=null;
function uid(){return Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function norm(k){k.id=k.id||uid();k.n=String(k.n||'').slice(0,12);k.c=String(k.c||'').slice(0,8);k.r=+k.r||0;return k;}
function load(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))||null;}catch(e){}
  if(!mem||!Array.isArray(mem.kin))mem={kin:[]};mem.kin=mem.kin.filter(function(k){return k&&N[k.p]&&mainTerm(N[k.p]);}).map(norm);mem.set=Object.assign({sex:'',fs:1,py:'both',lg:'tw',seen:0,best:{}},mem.set||{});return mem;}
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
    var q=list[i++],s=src(q);if(q.on)q.on();var go=function(u){if(my!=tok)return;au.src=u;au.defaultPlaybackRate=au.playbackRate=q.slow?0.7:1;var r=au.play();if(r&&r.catch)r.catch(function(e){if(my!=tok||(e&&e.name=='AbortError'))return;fail();});};
    if(typeof s=='string')go(s);else s.then(go,fail);}
  function fail(){if(my!=tok)return;stop();toast(APP?'聲音播不出來。請看一下手機音量。':'聲音沒出來。請確認網路有通，手機沒有關靜音。');}
  seqOn=function(){var g=list[i-1]&&list[i-1].gap||120;setTimeout(next,g=='rep'?(au.duration||1)*1300+600:g);};next();
}
au.addEventListener('ended',function(){if(seqOn)seqOn();});
function play(id,btn,slow){seq([{id:id,slow:slow}],btn);}
var tt;function toast(s){var e=$('#live');e.textContent=s;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true;},3800);}
/* ── 讀音顯示 ── */
/* 注音一個音節不拆行 */
function zz(s){return s.split(' ').map(function(x){return'<span class="ny">'+x+'</span>';}).join(' ');}
function read(t,inline){var p=load().set.py;if(inline)return p=='tl'?t[1]:zz(t[2]);return(p!='tl'?'<span class="zy">'+zz(t[2])+'</span>':'')+(p!='zy'?'<span class="tl">'+t[1]+'</span>':'');}
/* ── 國語、台語並排 ── 詞={g:'tw'|'zh', l:標籤, h:漢字, r:讀音, r1:一行讀音, s:音檔} */
function lg(){return load().set.lg=='zh'?'zh':'tw';}
function twW(id){var t=T(id);return{g:'tw',l:'台語',h:t[0],r:read(t),r1:read(t,1),s:id};}
function zhW(z){var a=ZW[z]||['',''];return{g:'zh',l:'國語',h:z,r:'<span class="zy">'+zz(a[1])+'</span>',r1:zz(a[1]),s:a[0]};}
function two(tw,zh){var a=twW(tw),b=zhW(zh);return lg()=='zh'?[b,a]:[a,b];}   /* 第一個放大、先念 */
function main1(id,r){return two(rankTerm(id,r),zhName(id,r))[0];}
function sm(w){return'<button class="sm '+w.g+'"'+(w.s?' data-play="'+w.s+'"':' disabled')+'>'+SPK+'<span><u>'+w.l+'</u>'+w.h+(w.g=='tw'?'　'+w.r1:'')+'</span></button>';}
function pair(tw,zh){return'<span class="pr2">'+two(tw,zh).map(sm).join('')+'</span>';}
/* 大小兩張紙：上面大的是平常講的那一種，下面是另一種，都可以按 */
function duo(tw,zh,lab,still){var W=two(tw,zh),a=W[0],b=W[1],E=still?'div':'button';
  return'<div class="duo'+(still?'':' pop')+'"><'+E+' class="chun" '+(still?'':'data-play="'+a.s+'"')+'><span class="lab"><i>'+a.l+'</i>'+lab+'</span><span class="big l'+Math.min(5,a.h.length)+'">'+a.h+'</span>'+a.r+(still?'':'<span class="hear">'+SPK+'聽'+a.l+'</span>')+'</'+E+'>'
    +'<'+E+' class="oth" '+(still?'':'data-play="'+b.s+'"')+'><i>'+b.l+'</i><span><b>'+b.h+'</b>'+b.r+'</span>'+(still?'':SPK)+'</'+E+'></div>';}
/* ── 換頁 ── */
var view='find',VS=['find','tree','home','sheet','wish','quiz'];
function go(v){view=v;stop();MZ={};MK={};VS.forEach(function(x){$('#v-'+x).hidden=x!=v;});$$('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v==(v=='sheet'?'home':v));});
  ({find:drawFind,tree:drawTree,home:drawHome,sheet:drawSheet,wish:drawWish,quiz:drawQuizHome})[v]();window.scrollTo(0,0);}
$$('nav button').forEach(function(b){b.onclick=function(){GB=0;go(b.dataset.v);};});
/* ── 查稱呼 ── */
var path=[],openG=-1,rk=0,RS=[];   /* RS＝每走一步之前的排行，退一步時還原 */
/* 夫妻同排行：選了「二」舅舅再按老婆，就是二舅媽。這個稱呼沒有這個排行就不加 */
function hasR(r){return find(path).some(function(x){return ranksFor(x.id).some(function(q){return q[0]==r;});});}
function stepIn(s){var r=rk;RS.push(r);path.push(s);rk=r&&/^[hw]$/.test(s)&&hasR(r)?r:0;}
function stepOut(){var r=rk,b,h,s;if(!path.length)return;s=path[path.length-1];b=RS.pop()||0;h=!b||hasR(b);path.pop();rk=/^[hw]$/.test(s)&&h&&(!r||hasR(r))?r:b;}
function noPath(){path=[];RS=[];rk=0;}
function pw(w,o){var t=T(o[0]);return w.g=='tw'?{l:'台語',h:t[0],zy:t[2],tl:t[1]}:{l:'國語',h:w.h,zy:(ZW[w.h]||['',''])[1],tl:''};}
function trail(){return '他是'+(path.length?'我的 '+path.map(function(s){return'<b>'+STEP[s]+'</b>';}).join(' 的 '):'我的誰？請按：');}
function pathText(){return path.map(function(s){return STEP[s];}).join('的');}
function sexBtns(){return '<div class="chips"><button data-sex="m">我是男生</button><button data-sex="f">我是女生</button></div>';}
/* 他怎麼叫我 */
function backHtml(id){
  var b=BACK[id],sx=load().set.sex;if(!b)return'';
  if(!b[1])return '<b>他怎麼叫您</b>：多半直接叫您名字。';
  if(!sx&&String(b[1])!=String(b[2]))return '<b>他怎麼叫您？</b>先告訴我：'+sexBtns();
  var ids=[].concat(sx=='f'?b[2]:b[1]),btn=ids.map(function(i){return pair(i,zhBack(id,i,sx)||T(i)[0]);});
  if(ids.length>1)return '<b>他怎麼叫您</b>：您比他爸爸大，叫 '+btn[0]+'；比他爸爸小，叫 '+btn[1];
  return b[0]=='c'?'<b>他怎麼叫您</b>：'+btn[0]:'<b>他怎麼叫您</b>：當面叫名字；跟別人介紹您時說 '+btn[0];
}
/* 一張紅紙。o={p,f,d,r}；f＝跟著另一半叫 */
function card(o){
  var id=o.p,p=N[id];if(id=='ME')return '<div class="who" style="border-radius:14px;margin:14px 0 0"><b>就是您自己</b></div>';
  var rs=ranksFor(id),m=rankTerm(id,o.r),t=T(m),byName=!p.call,h='',wh=o.d||p.who;
  var age=/^[TP][BS]1$/.test(id)?'比您大的，':/^[TP][BS]2$/.test(id)?'比您小的，':'';
  h+=duo(m,zhName(id,o.r),age+(byName?'跟別人介紹時說':o.f?'跟著'+STEP[o.f]+'叫':'當面叫'))
    +'<div class="acts"><button class="btn" data-add="'+esc(JSON.stringify({p:id,f:o.f||'',d:o.f?wh:'',r:o.r||0}))+'">存這個人</button><button class="btn alt" data-slow="'+main1(id,o.r).s+'">慢慢念</button><button class="btn alt" data-one="'+esc(JSON.stringify([m,wh,byName?'跟別人介紹時說':'當面叫',zhName(id,o.r)]))+'" aria-label="做成圖傳出去">做成圖</button></div><div class="who">';
  if(rs.length)h+='<p class="kv">他排行第幾？</p><div class="chips rk n'+rs.length+'" data-rk="'+id+'">'+rs.map(function(r){return'<button data-r="'+r[0]+'" aria-pressed="'+(r[0]==(o.r||0))+'">'+r[1]+'</button>';}).join('')+'</div>';
  if(byName)h+='<p class="kv">當面叫名字就好。</p>';
  var ex=[];if(p.call&&p.ref&&p.ref!=p.call&&!o.f)ex.push(['跟別人介紹時說',p.ref,p.zh]);if(p.also)ex.push([p.also=='bou'?'也可以說':'兩人互相是',p.also,TZ[p.also]]);
  ex.forEach(function(e){h+='<div class="kv">'+e[0]+pair(e[1],e[2])+'</div>';});
  if(!o.f)h+='<div class="kv">'+backHtml(id)+'</div>';
  if(p.tip&&!o.f)h+='<p class="kv">'+p.tip+'</p>';
  h+='<p class="kv sub">'+wh+(!o.f&&ZC[id]&&!p.ref?'，國語介紹時說「'+p.zh+'」':'')+(!o.f&&degText(id)?'<br>'+degText(id):'')+'</p>';
  h+='</div>';
  return h;
}
/* 直接找的一列：兩種叫法都可以按，「看更多」開整張 */
function li2(id){var p=N[id];return'<div class="li2">'+'<button class="w" data-show="'+id+'">'+p.who+'<em>看更多</em></button><div>'+two(mainTerm(p),zhName(id)).map(function(w){return'<button class="c '+w.g+'" data-play="'+w.s+'" aria-label="聽'+w.l+' '+w.h+'"><u>'+w.l+SPK+'</u><b>'+w.h+'</b><small>'+w.r1+'</small></button>';}).join('')+'</div></div>';}
/* 最上面一列和按鈕的位置固定：路線再長也只有一行，退一步、重來放在按鈕格子裡 */
function drawFind(){
  var r=find(path),h='',n=path.length;
  h+='<div class="trail'+(n>2?' l3':'')+'">'+(n?'<span id="trl" aria-live="polite">'+trail()+'</span>':'<span>他是我的誰？</span><input id="fq" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" placeholder="或打字找：舅媽" aria-label="打字找稱呼，例如舅媽"><button id="fqx" aria-label="清掉重找" hidden>✕</button>')+'</div><div id="fsr" hidden></div>';
  h+='<div class="steps">'+['f','m','h','w','ob','yb','os','ys','s','d'].map(function(s){return'<button data-s="'+s+'"'+(canStep(path,s)?'':' disabled')+'>'+STEP[s]+'</button>';}).join('')+'<button class="u" data-u="1"'+(n?'':' disabled')+'>退一步</button><button class="u" data-u="0"'+(n?'':' disabled')+'>重來</button></div><div id="fbd">';
  if(n){
    if(r.length>1)h+='<p style="margin-top:14px">'+(r.length==2&&/^[TP][BS][12]$/.test(r[0].id)?'看他比您大還是小：':r.length==2&&r[0].id=='FCMo'?'看他比您爸爸大還是小：':'可能是這幾位，看您要找哪一位：')+'</p>';
    r.forEach(function(x){h+=card({p:x.id,f:x.follow,d:x.follow?pathText():'',r:rk});});
  }
  h+='<h2>不想一步步選？直接找</h2>'+GROUPS.map(function(g,i){return'<details data-g="'+i+'"'+(openG==i?' open':'')+'><summary>'+g[0]+'</summary>'+g[1].map(li2).join('')+'</details>';}).join('');
  h+='<button class="btn alt wide" style="margin-top:10px" data-table="1">整張稱呼表，存圖傳家人</button>';
  h+='<button class="btn alt wide" style="margin-top:10px" data-go="wish">見面說的吉祥話</button>';
  if(!APP)h+='<div class="row" style="margin-top:18px"><button class="btn red" data-share="1">把這個網頁傳給家人</button></div>';
  var v=$('#v-find');v.innerHTML=h+'</div>';v.classList.remove('sq');SQ='';
  var t=$('#trl');if(t){t.scrollLeft=t.scrollWidth;t.classList.toggle('cut',t.scrollLeft>2);}
  var q=$('#fq');if(q){q.oninput=function(){SQ=q.value;drawSr();};q.onfocus=function(){setTimeout(function(){window.scrollTo(0,Math.max(0,q.parentNode.getBoundingClientRect().top+window.scrollY-6));},60);};q.onkeydown=function(e){if(e.key=='Enter')q.blur();};$('#fqx').onclick=function(){stop();drawFind();};}
}
/* 按了一步以後：紅紙盡量整張看得到，但上面那排按鈕不能被捲走 */
function fitFind(){var d=$('#v-find .duo'),t=$('#v-find .trail');if(!d||!t)return;if($$('#v-find .duo').length>1)d=$('.hear',d)||d;else d=$('#v-find .acts')||d;   /* 一張：連下面三個按鈕都看得到；兩張：第一張的大字看得到就好 */
  var top=Math.max(0,t.getBoundingClientRect().top+window.scrollY-6),nv=$('nav'),need=d.getBoundingClientRect().bottom+window.scrollY-(d.classList.contains('acts')&&nv?nv.getBoundingClientRect().top-3:window.innerHeight-96),y=window.scrollY;if(y<need)y=Math.min(top,need);if(y>top)y=top;if(Math.abs(y-window.scrollY)>1)window.scrollTo(0,y);}
/* ── 打字找：國語、台語的字都可以，也可以打「媽媽的弟弟」 ── */
var SQ='',SI=null;
var AL={FF:'祖父 阿公',FM:'祖母 阿媽',MF:'外祖父 姥爺',MM:'外祖母 姥姥',ATM:'太公 祖公',ATF:'太婆 祖媽',F:'父親 爸 老爸',M:'母親 媽 老媽',
 FOB:'伯父 大伯 阿伯',FOBW:'伯媽 大媽 阿姆',FYB:'叔父 阿叔',FYBW:'嬸母 嬸子 阿嬸 嬸',FS:'姑媽 姑母 阿姑',FSH:'姑父 姑爹',MB:'舅父 母舅 阿舅',MBW:'舅母 妗 阿妗',MS:'姨媽 姨母',MSH:'姨父 姨爹',
 OB:'大哥 兄',OBW:'大嫂 嫂子',YBW:'弟妹 弟婦',OSH:'姊丈',YSH:'妹婿',H:'先生 丈夫 尪',W:'太太 妻子 某',HF:'公公 大官',HM:'婆婆 大家',HOBW:'大嫂 妯娌',HYBW:'妯娌 小嬸',HOS:'大姑',
 WF:'岳父 丈人 泰山',WM:'岳母 丈母娘 丈姆',WOB:'大舅子',WOS:'大姨子',WOSH:'連襟',WYSH:'連襟',SW:'兒媳',CF:'親家公',CM:'親家母',NB:'姪兒',KF:'乾爸 義父',KM:'義母',
 FF_obw:'伯婆 姆婆',FF_sih:'姑丈公 丈公',FM_brw:'舅婆 妗婆',FM_sih:'姨丈公',FCMo:'堂伯 表伯',FCMy:'堂叔 表叔',FCF:'堂姑 表姑',MCM:'堂舅 表舅',MCF:'堂姨 表姨'};
function sn(s){return String(s||'').replace(/[\s　「」，、]/g,'').replace(/姐/g,'姊').replace(/侄/g,'姪').replace(/嬤/g,'媽').replace(/妳/g,'你').toLowerCase();}
function sidx(){if(SI)return SI;SI=Object.keys(N).filter(function(id){return id!='ME'&&id!='FCM'&&N[id].who;}).map(function(id){var p=N[id],a=[zhName(id),p.zh,T(mainTerm(p))[0],p.ref&&T(p.ref)[0],p.also&&T(p.also)[0]].concat((AL[id]||'').split(' '));ranksFor(id).forEach(function(x){if(x[0])a.push(zhName(id,x[0]),T(rankTerm(id,x[0]))[0]);});return{id:id,k:a.map(sn).filter(Boolean),w:sn(p.who)};});return SI;}
var SW={'爸爸':'f','爸':'f','父親':'f','媽媽':'m','媽':'m','母親':'m','老公':'h','先生':'h','丈夫':'h','老婆':'w','太太':'w','妻子':'w','哥哥':'ob','哥':'ob','弟弟':'yb','弟':'yb','姊姊':'os','姊':'os','妹妹':'ys','妹':'ys','兒子':'s','女兒':'d'};
function search(q){q=sn(q).replace(/^(我的|我)/,'');if(!q)return[];var out=[],seen={},add=function(id){if(!seen[id]&&N[id]&&id!='ME'&&id!='FCM'){seen[id]=1;out.push(id);}};
  var P=q.split('的').map(function(x){return SW[x];});if(P.length>1&&P.every(Boolean)){var ok=true,pp=[];P.forEach(function(s){if(ok&&canStep(pp,s))pp.push(s);else ok=false;});if(ok)find(pp).forEach(function(x){add(x.id);});}
  [function(e){return e.k.indexOf(q)>=0;},function(e){return e.k.some(function(k){return k.indexOf(q)==0;});},function(e){return e.k.some(function(k){return k.indexOf(q)>=0;});},function(e){return q.length>1&&e.w.indexOf(q)>=0;}].forEach(function(f){sidx().forEach(function(e){if(f(e))add(e.id);});});
  return out.slice(0,12);}
function drawSr(){var v=$('#v-find'),e=$('#fsr'),q=SQ.trim();stop();v.classList.toggle('sq',!!q);e.hidden=!q;$('#fqx').hidden=!q;if(!q){e.innerHTML='';return;}var L=search(q);
  e.innerHTML=L.length?'<p class="sub">找到 '+L.length+' 個。點字就念，「看更多」有排行和他怎麼叫您。</p>'+L.map(li2).join(''):'<p class="sub">找不到「'+esc(q)+'」。試試國語的叫法，例如：舅媽、嬸婆、姑丈；或按右邊的 ✕，一步一步選。</p>';}
$('#v-find').addEventListener('toggle',function(e){var g=e.target.dataset&&e.target.dataset.g;if(g==null)return;if(e.target.open)openG=+g;else if(openG==+g)openG=-1;},true);
/* ── 全頁點擊 ── */
var shown=null;
document.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.s){stepIn(d.s);drawFind();var r=find(path);if(r.length==1&&r[0].id!='ME')play(main1(r[0].id,rk).s,$('#v-find .chun'));fitFind();return;}
  if(d.u){stop();if(d.u=='1')stepOut();else noPath();drawFind();return;}
  if(d.r&&b.parentNode.dataset.rk){var id=b.parentNode.dataset.rk;
    if(b.closest('#dlg')){if(shown){shown.r=+d.r;$('#cardbox').innerHTML=card(shown);play(main1(id,+d.r).s,$('#cardbox .chun'));}}
    else{rk=+d.r;drawFind();var cs=$$('#v-find .chun'),ix=find(path).map(function(x){return x.id;}).indexOf(id);play(main1(id,rk).s,cs[ix]);}return;}
  if(d.sex){load().set.sex=d.sex;save();if(shown&&$('#cardbox'))$('#cardbox').innerHTML=card(shown);else if($('#setbox'))settings();else if(view=='find')drawFind();else if(view=='sheet')drawSheet();return;}
  if(d.play){if(b.classList.contains('on'))return stop();return play(d.play,b);}
  if(d.slow)return play(d.slow,null,true);
  if(d.show){shown={p:d.show,r:0};dlg('<h2>'+N[d.show].who+'</h2><div id="cardbox">'+card(shown)+'</div><div class="row"><button class="btn alt" data-x="1">關閉</button></div>');play(main1(d.show,0).s,$('#dlg .chun'));return;}
  if(d.add)return edit(null,JSON.parse(d.add));
  if(d.one){var o=JSON.parse(d.one),t=T(o[0]);return pic(C.one({who:o[1],lab:o[2],big:pw(two(o[0],o[3])[0],o),oth:two(o[0],o[3])[1]}),'傳給家人',o[1]+'，國語「'+o[3]+'」，台語「'+t[0]+'」');}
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
window.__back=function(){if($('.dlg')){stop();closeDlg();return true;}if($('.rev')){endReview();return true;}if(view=='sheet'){go('home');return true;}if(view=='tree'&&GB){backGame();return true;}if(view=='quiz'&&GA&&gt()&&!/^(pick|set)$/.test(GA.at)){stop();GA={at:'pick'};drawDuel();window.scrollTo(0,0);return true;}if(view=='quiz'&&(Q||PT||RG||GA)){stop();drawQuizHome();return true;}if(view!='find'){go('find');return true;}if(SQ){stop();drawFind();return true;}if(path.length){stop();stepOut();drawFind();window.scrollTo(0,0);return true;}return false;};
window.__stop=function(){stop();if($('.rev'))pauseReview();};
/* ── 我家的人 ── */
function kinBy(id){return allKin().filter(function(k){return k.id==id;})[0];}
/* 關係圖裡的人也算「我家的人」：稱呼直接從圖上算（v=1，不另外存）。放照片、錄音、打勾時才存成一筆，用 t 記是圖上哪一位 */
function tkey(T,i){if(!T.uid){T.uid=uid();save();}return T.uid+'.'+i;}
function treeKin(){var T=tload();if(!T)return[];var has={},free={},L=[];load().kin.forEach(function(k){if(k.t)has[k.t]=1;else(free[k.p]=free[k.p]||[]).push(k);});
  TR.ids(T).forEach(function(i){var key=tkey(T,i);if(i==1||has[key])return;var r=TR.call(T,1,i);if(!r.id||!N[r.id])return;
    L.push({id:'t'+key,t:key,v:1,p:r.id,f:r.z?'':r.f||'',d:r.f||r.far||r.z?trel(T,i):'',r:0,n:T.P[i].n||'',c:'',img:'',rec:''});});
  /* 以前就在「我家的人」存過的（同一種稱呼）一位對一位：名字一樣的先對，再對沒寫名字的，對到的就不重複列 */
  var hide={};Object.keys(free).forEach(function(p){var V=L.filter(function(k){return k.p==p;});free[p].forEach(function(o){var m=V.filter(function(k){return !hide[k.id]&&o.n&&k.n==o.n;})[0]||V.filter(function(k){return !hide[k.id]&&(!k.n||!o.n);})[0];if(m)hide[m.id]=1;});});
  return L.filter(function(k){return !hide[k.id];});}
function allKin(){return load().kin.concat(treeKin());}
function treeHas(key){var T=tload();return !!T&&TR.ids(T).some(function(i){return i!=1&&tkey(T,i)==key;});}
function real(k){if(!k||!k.v)return k;var o=Object.assign({},k);delete o.v;load().kin.push(o);return o;}
function sorted(){return allKin().map(function(k,i){return[k,i];}).sort(function(a,b){return gen(b[0].p)-gen(a[0].p)||a[1]-b[1];}).map(function(x){return x[0];});}
function kinZh(k){return zhName(k.p,k.r);}
function kinName(k){return k.n||kinZh(k);}
function kinTerm(k){return T(rankTerm(k.p,k.r));}
function kinTwo(k){return two(rankTerm(k.p,k.r),kinZh(k));}
function kinCall(k){return k.c||kinTwo(k)[0].h;}
function kinOth(k){var o=kinTwo(k)[k.c?0:1];return o.l+'　'+o.h;}
function kinRead(k){return k.c?(k.rec?'家裡錄的':'我們家的叫法'):kinTwo(k)[0].r1;}
function kinSnd(k){return k.rec?{file:k.rec}:{id:kinTwo(k)[0].s};}
/* 晚輩、弟妹：當面叫名字，稱呼是跟別人介紹時用的 */
function byName(k){return !N[k.p].call&&!k.c;}
function kinWho(k){return k.d||N[k.p].who;}
function face(k,c){return k.img?'<span class="ph" style="background-image:url('+fileUrl(k.img)+')"></span>':'<span class="ph">'+esc(kinName(k).slice(-1))+'</span>';}
function drawHome(){
  var L=sorted(),h='',imp=APP?'<button class="btn alt" id="rsb">':'<label class="btn alt">',imp2=APP?'</button>':'<input type="file" id="rs" accept=".json,application/json" hidden></label>';
  if(!L.length)h='<div class="empty"><h2 style="margin-top:0">先存幾位過年會見到的人</h2><p>存好以後，點照片就聽到'+(lg()=='zh'?'國語':'台語')+'怎麼叫，小孩也會用。</p><ol><li>按下面的「加一個人」</li><li>選他和您的關係</li><li>按「存這個人」，放照片、寫名字</li></ol><button class="btn wide" data-go="find">＋ 加一個人</button><button class="btn alt wide" data-go="tree" style="margin-top:8px">用關係圖，一次加全家</button></div><div class="row">'+imp+'我有備份檔，讀回來'+imp2+'</div>';
  else h='<button class="btn red wide" data-go="sheet" style="min-height:64px;font-size:2.1rem">過年小抄：見面怎麼叫</button><p class="sub" style="margin-top:10px">點照片，聽'+(lg()=='zh'?'國語':'台語')+'怎麼叫。'+(L.some(function(k){return k.v||k.t;})?'關係圖裡的人也在這裡。':'')+'</p><div class="wall">'+L.map(function(k){return'<div class="kin"><button class="t" data-kin="'+k.id+'">'+face(k)+'<span class="nm">'+(k.n?'<span>'+esc(k.n)+'</span>':'')+'<span class="nz">'+kinOth(k)+'</span></span><span class="cl">'+esc(kinCall(k))+'<small>'+(k.rec&&!k.c?'🎙 ':'')+kinRead(k)+'</small></span></button><button class="ed" data-ed="'+k.id+'" aria-label="修改 '+esc(kinName(k))+'">'+(k.v?'放照片':'修改')+(APP&&!k.rec?'、錄音':'')+'</button></div>';}).join('')+'</div>'
    +'<div class="row" style="margin-top:16px"><button class="btn" data-go="find">＋ 加一個人</button><button class="btn alt" id="mk">做成圖卡傳家人</button></div><div class="row"><button class="btn alt" id="bk">備份成檔案</button>'+imp+'讀回備份'+imp2+'</div><p class="sub" style="margin-top:8px">'+(APP?'換手機或移除 App，這裡的人會不見。備份檔可以存到雲端硬碟或傳給自己。':'清除瀏覽器資料或換手機，這裡的人會不見，存好後備份一份比較安心。')+'</p>';
  $('#v-home').innerHTML=h;
  if($('#mk'))$('#mk').onclick=function(){wallPic(sorted());};if($('#bk'))$('#bk').onclick=backup;if($('#rs'))$('#rs').onchange=restoreWeb;if($('#rsb'))$('#rsb').onclick=function(){B.importBackup();};
}
function wallPic(L){pic(C.wall(L.map(function(k){return byName(k)?{name:kinName(k),call:'叫名字',read:'介紹時說「'+kinTwo(k)[0].h+'」',img:fileUrl(k.img),oth:kinOth(k),n:k.n}:{name:kinName(k),oth:kinOth(k),n:k.n,call:kinCall(k),read:kinRead(k),img:fileUrl(k.img)};}),'過年這樣叫'),'過年這樣叫','過年回家，台語這樣叫',L.length>12?'一張圖最多放 12 位，這是前 12 位。':'');}
function playKin(k,b){if(b.classList.contains('on'))return stop();if(k.c&&!k.rec)toast('你們家叫「'+k.c+'」，現在念的是一般的叫法「'+kinTwo(k)[0].h+'」。'+(APP?'可以按「修改」錄家裡人念的。':''));seq([kinSnd(k)],b);}
/* 新增、修改。草稿先存起來：相機打開時手機可能把 App 關掉 */
var ed=null;
function edit(k,nw){
  stop();onClose=null;
  ed=k?{k:Object.assign({},k),old:k}:{k:norm({p:nw.p,f:nw.f,d:nw.d,r:nw.r,n:'',c:'',img:'',rec:''}),old:null};drawEdit();
}
function drawEdit(){
  var k=ed.k,rs=ranksFor(k.p),t=kinTerm(k);
  dlg('<h2>'+(ed.old?'修改':'存到我家的人')+'</h2><p>'+kinWho(k)+'<br>國語「<b>'+kinZh(k)+'</b>」，台語「<b id="kt">'+t[0]+'</b>」</p>'
   +(rs.length?'<div class="f">他排行第幾？</div><div class="chips rk n'+rs.length+'" id="kr">'+rs.map(function(r){return'<button data-kr="'+r[0]+'" aria-pressed="'+(r[0]==k.r)+'" style="background-color:'+(r[0]==k.r?'':'var(--mint)')+'">'+r[1]+'</button>';}).join('')+'</div>':'')
   +'<div class="pr"><div class="pv ph" id="pv"></div><div style="flex:1;min-width:0">'+(APP?'<button class="btn alt wide" id="pc">拍照</button><button class="btn alt wide" id="pp" style="margin-top:8px">選照片</button>':'<label class="btn alt wide">放照片<input type="file" id="pf" accept="image/*" hidden></label>')+'<button class="lnk" id="pd" hidden>拿掉照片</button></div></div>'
   +'<label class="f" for="kn">名字或怎麼認</label><input type="text" id="kn" maxlength="12" autocomplete="off" placeholder="例如：台中'+kinZh(k).slice(-3)+'">'
   +'<label class="f" for="kc">我們家的叫法不一樣（可以不寫）</label><input type="text" id="kc" maxlength="8" autocomplete="off" placeholder="'+t[0]+'">'
   +(APP?'<div class="f">錄家裡人念的（可以不錄）</div><div class="recbox" id="rb"></div>':'')
   +'<div class="row"><button class="btn" id="ok">存起來</button><button class="btn alt" data-x="1">取消</button></div>'+(ed.old&&ed.old.v?'<p class="hint">這位是關係圖裡的人。要拿掉，請到「關係圖」點他。</p>':ed.old?'<div style="text-align:center"><button class="lnk" id="rm" style="color:var(--red2)">'+(k.t&&treeHas(k.t)?'拿掉照片和錄音':'刪掉這個人')+'</button></div>':''));
  onClose=function(){dropNew();ed=null;try{localStorage.removeItem('qinqi_draft');}catch(e){}};
  $('#kn').value=k.n||'';$('#kc').value=k.c||'';
  function keep(){k.n=$('#kn').value.trim();k.c=$('#kc').value.trim();}
  $('#kn').oninput=$('#kc').oninput=keep;
  $$('#kr button').forEach(function(b){b.onclick=function(){keep();k.r=+b.dataset.kr;var y=$('.dlg').scrollTop;drawEdit();$('.dlg').scrollTop=y;play(main1(k.p,k.r).s);};});
  pv();if(APP)drawRec();
  if($('#pf'))$('#pf').onchange=function(){var f=this.files[0];if(!f)return;var u=URL.createObjectURL(f);shrink(u,function(d){URL.revokeObjectURL(u);if(!d)return toast('這張照片打不開，換一張試試。');k.img=d;if($('#pv'))pv();});};
  function cam(fn){return function(){keep();try{localStorage.setItem('qinqi_draft',JSON.stringify(ed));}catch(e){}fn();};}
  if($('#pc')){$('#pc').onclick=cam(function(){B.takePhoto();});$('#pp').onclick=cam(function(){B.pickPhoto();});}
  $('#pd').onclick=function(){dropFile(k.img,ed.old&&ed.old.img);k.img='';pv();};
  $('#ok').onclick=function(){keep();if(k.c==kinTerm(k)[0])k.c='';
    var L=load().kin,old=L.slice(),o=ed.old,rm=[];delete k.v;if(o&&o.v)o=null;
    if(o){L[L.indexOf(o)]=k;if(o.img&&o.img!=k.img)rm.push(o.img);if(o.rec&&o.rec!=k.rec)rm.push(o.rec);}else L.push(k);
    if(!save()){mem.kin=old;return toast('存不下了。拿掉幾張照片，或用一般瀏覽器（不是無痕）再試。');}
    rm.forEach(delFile);var nw=!o;onClose=null;try{localStorage.removeItem('qinqi_draft');}catch(e){}ed=null;noPath();closeDlg();go(view=='sheet'?'sheet':'home');toast(nw?'存好了，點照片就會念。':'改好了。');};
  if($('#rm'))$('#rm').onclick=function(){if(!this.dataset.sure){this.dataset.sure=1;this.textContent='確定刪掉？再按一次';return;}var o=ed.old;mem.kin=mem.kin.filter(function(x){return x!=o;});save();dropNew();[o.img,o.rec].forEach(delFile);onClose=null;ed=null;closeDlg();go('home');toast(o.t&&treeHas(o.t)?'拿掉了。這位還在關係圖裡。':'刪掉了。');};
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
  var tw=lg()=='tw',A=sorted(),L=A.filter(function(k){return !k.x;}),n=L.filter(function(k){return k.ok;}).length,h='';
  h+='<h2 style="margin-top:4px">過年小抄</h2>';
  if(pick){h+='<p class="sub">今年會見到誰？不會見到的按掉。</p>'+A.map(function(k){return'<div class="sh">'+face(k)+'<div class="m"><span class="n">'+esc(kinName(k))+'</span><small>'+kinWho(k)+'</small></div><button class="tick" data-pk="'+k.id+'" aria-pressed="'+!k.x+'"><i>✓</i>會見到</button></div>';}).join('')+'<button class="btn wide" id="pkd">好了</button>';}
  else{
    h+='<p class="sub">'+(L.length?'今年會見到 '+L.length+' 位。'+(tw?'點名字，連祝福一起念。':'點名字就會念。'):'還沒有挑人。')+'</p>';
    if(L.length)h+='<div class="bar" role="img" aria-label="已經叫過 '+n+' 位，共 '+L.length+' 位"><i style="width:'+n/L.length*100+'%"></i></div><p class="sub">'+(n==L.length?'全部叫過了，長輩一定很高興！':'叫過 '+n+' 位。見面叫了，就按右邊打勾。')+'</p>';
    if(L.length)h+='<div class="row"><button class="btn red" id="rv">出門前複習一遍</button><button class="btn alt" id="sp">做成圖傳家人</button></div>';
    h+=L.map(function(k){var w=phr(wish(k)),bs=tw?backShort(k):'';return'<div class="sh'+(k.ok?' ok':'')+'">'+face(k)+'<button class="m" data-sk="'+k.id+'"><span class="n">'+esc(byName(k)?kinWho(k):k.n||kinWho(k))+'</span>'+(byName(k)?'<b>'+esc(k.n||'叫名字')+'</b><small>介紹時說：國語「'+kinZh(k)+'」，台語「'+kinTerm(k)[0]+'」</small>':'<b>'+esc(kinCall(k))+'</b><small>'+kinRead(k)+'</small><small>'+kinOth(k)+'</small>')+(tw?'<small>祝福：'+w[1].replace(/。$/,'')+'</small>':'')+(bs?'<small>'+bs+'</small>':'')+'</button><button class="tick" data-ok="'+k.id+'" aria-pressed="'+!!k.ok+'"><i>✓</i>叫過了</button></div>';}).join('');
    h+='<div class="row" style="margin-top:14px"><button class="btn alt" id="pk">挑人</button>'+(n?'<button class="btn alt" id="rst">勾勾全部清掉</button>':'')+'<button class="btn alt" data-go="home">回我家的人</button></div>';
  }
  $('#v-sheet').innerHTML=h;
  $$('[data-pk]').forEach(function(b){b.onclick=function(){var k=real(kinBy(b.dataset.pk));k.x=!k.x;save();b.setAttribute('aria-pressed',!k.x);};});
  $$('[data-ok]').forEach(function(b){b.onclick=function(){var k=real(kinBy(b.dataset.ok)),y=window.scrollY;k.ok=!k.ok;save();drawSheet();window.scrollTo(0,y);};});
  $$('[data-sk]').forEach(function(b){b.onclick=function(){if(b.classList.contains('on'))return stop();var k=kinBy(b.dataset.sk),a=kinSnd(k);a.gap=350;seq(!tw?[a]:byName(k)&&!k.rec?[{id:wish(k)}]:[a,{id:wish(k)}],b);};});
  if($('#pkd'))$('#pkd').onclick=function(){pick=false;drawSheet();window.scrollTo(0,0);};if($('#pk'))$('#pk').onclick=function(){stop();pick=true;drawSheet();window.scrollTo(0,0);};
  if($('#rst'))$('#rst').onclick=function(){load().kin.forEach(function(k){k.ok=false;});save();drawSheet();};
  if($('#rv'))$('#rv').onclick=function(){review(L);};if($('#sp'))$('#sp').onclick=function(){wallPic(L);};
}
/* 出門前複習：一位一位自動念，每位念兩次 */
var RV=null;
function review(L){RV={L:L,i:0,run:true,t:0};document.body.style.overflow='hidden';stepReview();}
function drawReview(){var k=RV.L[RV.i];$('#rev').innerHTML='<div class="rev"><div class="in"><p class="sub">第 '+(RV.i+1)+' 位，共 '+RV.L.length+' 位</p>'+face(k)+'<p style="font-size:2.2rem;font-weight:700">'+esc(k.n||kinWho(k))+'</p>'+(k.c?'<div class="chun"><span class="big l'+Math.min(5,k.c.length)+'">'+esc(k.c)+'</span></div>':duo(rankTerm(k.p,k.r),kinZh(k),byName(k)?'跟別人介紹時說':'當面叫',1))+'<div class="row"><button class="btn alt" id="r1"'+(RV.i?'':' disabled style="opacity:.4"')+'>上一位</button><button class="btn" id="r2">'+(RV.run?'暫停':'繼續')+'</button><button class="btn alt" id="r3">'+(RV.i<RV.L.length-1?'下一位':'結束')+'</button></div><button class="lnk" id="r4" style="text-align:center;width:100%">關閉</button></div></div>';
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
  [1,2,3].forEach(function(j){if(!t[j].length)return;R.push([cap[j-1]]);t[j].forEach(function(id){var p=N[id],x=T(i<2&&j<3?p.call:(p.ref||p.call));R.push([id=='ATM'?'阿公、阿媽的爸媽':p.who.replace('伯伯、叔叔的','伯叔的').replace('姑姑、舅舅、阿姨的','姑舅姨的'),id=='ATM'?'曾祖父母':i<2&&j<3?zhName(id):p.zh,x[0],x[2]]);});});return R;}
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
function sharePage(){var t='過年回家，這位要怎麼叫？國語、台語點一下就聽到，還有羊年台語吉祥話：';
  if(APP)return B.shareText(t+'\n'+SHARE,B.hasLine());
  if(navigator.share)return navigator.share({title:'親戚怎麼叫',text:t,url:SHARE}).catch(function(){});
  var s=t+' '+SHARE;if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){toast('連結複製好了，貼到 LINE 就可以。');},function(){copyDlg(s);});else copyDlg(s);}
function copyDlg(s){dlg('<h2>複製這段傳給家人</h2><p style="user-select:all;-webkit-user-select:all">'+esc(s)+'</p><div class="row"><button class="btn alt" data-x="1">關閉</button></div>');}
/* ── 備份。App 和網頁用同一種檔案，網頁存的人可以搬到 App ── */
function backup(){
  if(APP){B.exportBackup(JSON.stringify({kin:load().kin,T:tload()||undefined}),'親戚台語備份.json');return;}
  var ph={},K=load().kin.map(function(k){k=Object.assign({},k);if(/^data:image/.test(k.img||'')){var n='p'+k.id+'.jpg';ph[n]=k.img.split(',')[1];k.img=n;}delete k.rec;return k;});
  dl(new Blob([JSON.stringify({app:'qinqi',v:2,data:JSON.stringify({kin:K,T:tload()||undefined}),photos:ph})],{type:'application/json'}),'qinqi-backup.json');}
window.__backup=function(st){if(st=='ok')toast('備份好了。換手機時用「讀回備份」。');else if(st=='error')toast('沒備份成，請再試一次。');};
function merge(K){var L=load().kin,old=L.slice(),has={};L.forEach(function(k){has[k.id]=has[k.p+'|'+k.n+'|'+k.r]=1;});
  var add=K.filter(function(k){return k&&N[k.p]&&mainTerm(N[k.p])&&!has[k.id]&&!has[k.p+'|'+String(k.n||'')+'|'+(+k.r||0)];}).map(function(k){return norm({id:/^[a-z0-9]{1,24}$/.test(k.id||'')?k.id:'',p:k.p,f:/^[hw]$/.test(k.f)?k.f:'',d:String(k.d||'').replace(/[<>&"]/g,'').slice(0,40),n:k.n,c:k.c,r:k.r,img:okImg(k.img),rec:APP&&/^[A-Za-z0-9_-]{1,40}\.m4a$/.test(k.rec||'')?k.rec:'',x:!!k.x});});
  mem.kin=old.concat(add);if(!save()){mem.kin=old;toast('存不下了。');return;}if(view!='home')go('home');else drawHome();toast(add.length?'讀回 '+add.length+' 位。':'這些人都已經在這裡了。');}
function okImg(u){u=u||'';return(APP?/^[A-Za-z0-9_-]{1,40}\.jpg$/:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/).test(u)?u:'';}
/* 全家關係：手機裡還沒有才讀回來，不蓋掉現在的 */
function tback(T){if(!TR.ok(T)||(tload()&&TR.ids(tload()).length>1))return;try{T.P=Object.keys(T.P).reduce(function(o,k){var p=T.P[k];o[+k]={id:+k,n:String(p.n||'').slice(0,8),g:p.g=='f'?'f':'m',sp:+p.sp||0,on:p.on?1:0,no:+p.no||0,by:+p.by||0,st:STEP[p.st]?p.st:''};return o;},{});T.sc={};T.cnt={};T.last='';T.c=T.c||{};T.q=+T.q;if(!Array.isArray(T.A))delete T.A;else T.A=T.A.map(Number).filter(function(i,k,a){return T.P[i]&&a.indexOf(i)==k;});if(!T.un||typeof T.un!='object')T.un={};if(T.U.every(function(u){return Array.isArray(u.k)&&u.k.concat(u.h||1,u.w||1).every(function(i){return T.P[i];});})){gload().T=T;save();}}catch(e){}}
window.__restore=function(st,data){if(st=='cancel')return;var o;try{o=JSON.parse(data);}catch(e){}if(st!='ok'||!o||!Array.isArray(o.kin))return toast('這個檔案不是備份檔。');tback(o.T);merge(o.kin);};
function restoreWeb(){var f=this.files[0],me=this;if(!f)return;var r=new FileReader();r.onload=function(){me.value='';var o,K,TT;try{o=JSON.parse(r.result);if(o.app=='qinqi'){if(o.data){var dd=JSON.parse(o.data);K=dd.kin;TT=dd.T;var ph=o.photos||{};K.forEach(function(k){if(ph[k.img])k.img='data:image/jpeg;base64,'+ph[k.img];});}else K=o.kin;}}catch(e){}
  if(!Array.isArray(K)||(!K.length&&!TT))return toast('這個檔案不是備份檔。');tback(TT);merge(K);};r.readAsText(f);}
/* ── 吉祥話、春聯 ── */
var wm='n',wo='agongama',wOpen={sheep:1,elder:1},WD={};
function whoW(){var a=WI.WHO.filter(function(x){return x[0]==wo;})[0]||WI.WHO[0],t=a[2]?a.slice(2):T(a[0]).concat(a[0]);return{h:t[0],tl:t[1],zy:t[2],s:t[3],pl:a[1]};}
/* 一句 → 每一段 {h,tl,zy,s}；對兩個人說時「你」換成「恁」 */
function wseg(it){var w=whoW();return it[2].map(function(g){if(!g)return w;var o=w.pl&&g.length>4?4:0;return{h:g[o],tl:g[o+1],zy:g[o+2],s:g[o+3]};});}
function wtxt(S){var h='';S.forEach(function(x,i){h+=(i?(S[i-1].h=='多謝'?'':'，'):'')+x.h;});return h;}
function wread(x){return read([0,x.tl,x.zy],1);}
function wrow(key,S,zh,cls){WD[key]={S:S,zh:zh};return'<div class="wi '+(cls||'')+'"><button class="a" data-w="'+key+'"><b>'+S.map(function(x,i){return'<span data-i="'+i+'">'+x.h+(i<S.length-1&&x.h!='多謝'?'，':'')+'</span>';}).join('')+'</b><i>'+S.map(wread).join('，')+'</i><small>'+zh+'</small></button><button class="p" data-wp="'+key+'" aria-label="做成圖">'+PIC+'<span>做圖</span></button></div>';}
var PIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4"/></svg>';
function drawWish(){WD={};
  function sec(k,t,sub,body){return'<details data-wg="'+k+'"'+(wOpen[k]?' open':'')+'><summary>'+t+'</summary>'+(sub?'<p class="sub ps">'+sub+'</p>':'')+body+'</details>';}
  var h='<h2 style="margin-top:4px">台語吉祥話</h2><p class="sub">點一句就念，照著說給長輩聽。</p><div class="chips">'+[['n','平常念'],['s','慢慢念'],['r','一段一段帶我念']].map(function(m){return'<button data-wm="'+m[0]+'" aria-pressed="'+(wm==m[0])+'">'+m[1]+'</button>';}).join('')+'</div>';
  WI.S.forEach(function(s){h+=sec(s[0],s[1],s[2],(s[0]=='elder'?'<div class="to"><span>說給 <b>'+whoW().h+'</b> 聽</span><button class="btn alt" id="wwho">換人</button></div>':'')+s[3].map(function(it){return wrow(it[0],wseg(it),it[1]);}).join(''));});
  h+=sec('chun','春聯怎麼念','春聯照文言音念，和平常講話不太一樣。',
    '<div class="c2">'+WI.C2.map(function(c){var S=c[2].map(function(g){return{h:g[0],tl:g[1],zy:g[2],s:g[3]};});WD[c[0]]={S:S,zh:c[1]};
      return'<div class="cp"><div class="st">'+[1,0].map(function(i){return'<button data-w1="'+c[0]+'" data-i="'+i+'" aria-label="聽 '+S[i].h+'"><span>'+S[i].h.split('').join('<br>')+'</span></button>';}).join('')+'</div><div class="tx"><p><b>'+S[0].h+'</b><br>'+wread(S[0])+'</p><p><b>'+S[1].h+'</b><br>'+wread(S[1])+'</p><p class="sub">'+c[1]+'</p><button class="btn red wide" data-w="'+c[0]+'">'+'整副念</button><button class="lnk" data-wp="'+c[0]+'">做成圖</button></div></div>';}).join('')+'</div>'
    +'<h3>四個字的</h3><div class="c4">'+WI.C4.map(function(c){WD[c[0]]={S:[{h:c[2],tl:c[3],zy:c[4],s:c[5]}],zh:c[1]};return'<button data-w="'+c[0]+'"><b class="n'+c[2].length+'">'+c[2]+'</b><i>'+wread(WD[c[0]].S[0])+'</i><small>'+c[1]+'</small></button>';}).join('')+'</div>'
    +'<h3>一個字的</h3><div class="c1">'+WI.C1.map(function(c){WD[c[0]]={S:[{h:c[2],tl:c[3],zy:c[4],s:c[5]}],zh:c[1]};return'<button data-w="'+c[0]+'"><span><b>'+c[2]+'</b></span><i>'+wread(WD[c[0]].S[0])+'</i></button>';}).join('')+'</div><p class="sub ps">'+WI.C1[0][1]+'。「滿」也貼在米缸、水缸，討個吉利。</p>');
  h+=sec('meet','見面、道別說一句','','<div>'+PHRASES.filter(function(p){return MEET[p[0]];}).map(function(p){return wrow(p[0],[{h:p[1].replace(/。$/,''),tl:p[2],zy:p[3],s:p[0]}],MEET[p[0]]);}).join('')+'</div>');
  $('#v-wish').innerHTML=h;
  if($('#wwho'))$('#wwho').onclick=function(){dlg('<h2>說給誰聽？</h2><div class="chips wh">'+WI.WHO.map(function(a){return'<button data-who="'+a[0]+'" aria-pressed="'+(a[0]==wo)+'" style="background-color:'+(a[0]==wo?'':'var(--mint)')+'">'+(a[2]||T(a[0])[0])+'</button>';}).join('')+'</div><div class="row"><button class="btn alt" data-x="1">取消</button></div>');
    $$('[data-who]').forEach(function(b){b.onclick=function(){wo=b.dataset.who;var y=window.scrollY;closeDlg();drawWish();window.scrollTo(0,y);};});};
  $$('[data-wm]').forEach(function(b){b.onclick=function(){stop();wm=b.dataset.wm;$$('[data-wm]').forEach(function(x){x.setAttribute('aria-pressed',x==b);});if(wm=='r')toast('念一段、停一下，等您跟著念。');};});
  $$('[data-w]').forEach(function(b){b.onclick=function(){if(b.classList.contains('on'))return stop();var S=WD[b.dataset.w].S;function mk(i){$$('#v-wish .now').forEach(function(x){x.classList.remove('now');});if(i==null)return;var e=$('[data-i="'+i+'"]',b.closest('.cp')||b);if(e)e.classList.add('now');}
    seq(S.map(function(x,i){return{id:x.s,slow:wm!='n',gap:wm=='r'?'rep':wm=='s'?380:x.h=='多謝'?60:230,on:function(){mk(i);}};}),b,function(){mk();});};});
  $$('[data-w1]').forEach(function(b){b.onclick=function(){if(b.classList.contains('on'))return stop();seq([{id:WD[b.dataset.w1].S[+b.dataset.i].s,slow:wm!='n'}],b);};});
  $$('[data-wp]').forEach(function(b){b.onclick=function(){stop();var o=WD[b.dataset.wp],S=o.S;pic(C.wish({L:S.map(function(x){return[x.h,x.zy];}),zh:o.zh.split('。')[0],sheep:!/^c\d/.test(b.dataset.wp),pair:/^c\d/.test(b.dataset.wp)}),'台語吉祥話',wtxt(S)+'！（台語）');};});
}
var MEET={'p-kionghi':'見面先恭喜','p-tsiah':'吃飽了嗎','p-kiukian':'好久不見','p-tsiokku':'好久沒看到您了','p-tuahan':'跟小孩說：快快長大','p-tosia':'謝謝','p-inglai':'有空再來坐','p-tngkhi':'我要回去了'};
$('#v-wish').addEventListener('toggle',function(e){var g=e.target.dataset&&e.target.dataset.wg;if(g)wOpen[g]=e.target.open;},true);
/* ── 玩遊戲（分頁原本叫「叫叫看」，2026-12-26 改名）── */
var EASY=['FF','FM','FOB','FOBW','FYB','FYBW','FS','FSH','MB','MBW','MS','MSH','OB','OBW','OS','OSH'],
 HARD=['FF_ob','FF_obw','FF_yb','FF_ybw','FF_si','FM_br','FM_brw','FM_si','FM_sih','ATM','HF','HM','WF','WM','HYB','HOS','SW','DH','MF','NB','NSB','GGS','CF','CM','FSH','MBW','FOBW'];
var Q=null,PT=null;
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function qBoth(q){return pair(q.k?rankTerm(q.k.p,q.k.r):q.ref&&N[q.p].ref?N[q.p].ref:mainTerm(N[q.p]),q.k?kinZh(q.k):q.ref?N[q.p].zh:zhName(q.p));}
function qTerm(p,lv){var h=lv=='hard'&&N[p].ref;return lg()=='zh'?(h?N[p].zh:zhName(p)):h?N[p].ref:mainTerm(N[p]);}
function qw(a){return lg()=='zh'?zhW(a):twW(a);}
/* ── 說關係猜稱呼、抽兩個人互相叫 ── */
var RG=null,GA=null;
function gsteps(P,who){return'<p class="trail">'+who+(P.length?' 的 '+P.map(function(s){return'<b>'+STEP[s]+'</b>';}).join(' 的 '):' 的誰？請按：')+'</p><div class="steps">'+['f','m','h','w','ob','yb','os','ys','s','d'].map(function(s){return'<button data-q="'+s+'"'+(canStep(P,s)?'':' disabled')+'>'+STEP[s]+'</button>';}).join('')+'</div>'+(P.length?'<div class="undo"><button data-qu="1">← 退一步</button><button data-qu="0">從頭來</button></div>':'');}
function gbind(P,draw){$$('#v-quiz [data-q]').forEach(function(b){b.onclick=function(){P.push(b.dataset.q);draw();};});$$('#v-quiz [data-qu]').forEach(function(b){b.onclick=function(){if(b.dataset.qu=='1')P.pop();else P.length=0;draw();};});}
/* 選好路線後可能是誰（不說稱呼，免得洩漏答案） */
function gwho(P){return find(P).filter(function(x){return x.id!='ME';}).map(function(x){return{id:x.id,f:x.follow||'',t:x.follow?P.map(function(s){return STEP[s];}).join('的'):N[x.id].who};});}
/* 互相怎麼叫：A 叫 B、B 叫 A。回傳 [html, 要念的音檔] */
function mutual(x,a,b,sx){
  var id=x.id,p=N[id],W=two(mainTerm(p),zhName(id)),S=[W[0].s,W[1].s],h='<p class="gq"><b>'+a+'</b> 叫 <b>'+b+'</b></p>'+duo(mainTerm(p),zhName(id),p.call?'當面叫':'當面叫名字，跟別人介紹時說');
  var k=BACK[id],T2=[];
  if(!x.f&&k&&k[1]){(sx?[sx]:['m','f']).forEach(function(s){[].concat(s=='f'?k[2]:k[1]).forEach(function(t){var z=zhBack(id,t,s)||T(t)[0],key=t+z;if(!T2.some(function(q){return q.k==key;}))T2.push({k:key,t:t,z:z,s:s});});});}
  h+='<p class="gq"><b>'+b+'</b> 叫 <b>'+a+'</b></p>';
  if(!T2.length)h+='<div class="nm1">叫名字就好</div>';
  else{var ages=Array.isArray(k[1])&&sx!='f';h+=T2.map(function(q){var lab=k[0]=='c'?'當面叫':'當面叫名字，跟別人介紹時說';if(!sx&&T2.length>1&&!Array.isArray(k[q.s=='f'?2:1]))lab=(q.s=='f'?'女生：':'男生：')+lab;if(Array.isArray(k[q.s=='f'?2:1]))lab=(q.t=='apeh'?'比他爸爸大：':'比他爸爸小：')+lab;return duo(q.t,q.z,lab);}).join('');
    var w=two(T2[0].t,T2[0].z);S.push(w[0].s,w[1].s);}
  return[h,S];}
/* 一、說關係，猜稱呼 */
var RP=null;
function rpaths(){if(RP)return RP;var by={},K=['f','m','h','w','ob','yb','os','ys','s','d'];(function go(P){if(P.length){var r=find(P);if(!r.length||r[0].id=='ME')return;if(r.length==1&&!r[0].follow&&P.length>1){var id=r[0].id;if(!by[id]||by[id][0].length>P.length)by[id]=[P];else if(by[id][0].length==P.length)by[id].push(P);}}if(P.length<3)K.forEach(function(s){if(canStep(P,s))go(P.concat(s));});})([]);RP=by;return by;}
function rnew(){var by=rpaths(),K=Object.keys(by);if(!RG.bag||!RG.bag.length)RG.bag=shuf(K);var id=RG.bag.pop(),L=by[id];RG.p=L[Math.floor(Math.random()*L.length)].slice();RG.x={id:id,f:''};RG.open=false;}
function relGame(mine){stop();RG={mine:!!mine,p:[],x:null,open:false,bag:RG&&RG.bag};if(!mine)rnew();drawRel();window.scrollTo(0,0);}
function drawRel(){var G=RG,h='<div class="chips"><button data-rm="0" aria-pressed="'+!G.mine+'">手機出題</button><button data-rm="1" aria-pressed="'+G.mine+'">我來出題</button></div>',ans=null;
  if(G.mine&&!G.x){var r=gwho(G.p);h+=gsteps(G.p,'我')+(r.length?'<p class="sub" style="margin-top:12px">'+(r.length>1?'是哪一位？':'選好了就按：')+'</p>'+r.map(function(x,i){return'<button class="btn red wide" style="margin-top:8px" data-ro="'+i+'">'+(r.length>1?x.t:'就考這一位')+'</button>';}).join(''):'');}
  else{h+='<div class="rq"><span>我的</span><b class="p'+G.p.length+'">'+G.p.map(function(s){return'<em>'+STEP[s]+'</em>';}).join('<i>的</i>')+'</b>'+(G.x.t&&gwho(G.p).length>1?'<span>（'+G.x.t+'）</span>':'')+'</div>';
    if(!G.open)h+='<p class="ask2">兩邊互相怎麼叫？</p><p class="sub" style="text-align:center">國語、台語都講講看</p><div class="row"><button class="btn red wide" id="ro" style="min-height:64px">看答案</button></div>';
    else{ans=mutual(G.x,'我','他',load().set.sex);h+=ans[0]+'<div class="row"><button class="btn red" id="rn" style="min-height:64px">'+(G.mine?'再出一題':'下一題')+'</button></div>';}}
  $('#v-quiz').innerHTML=h+'<p style="text-align:center"><button class="lnk" id="px">不玩了</button></p>';
  gbind(G.p,drawRel);$$('[data-rm]').forEach(function(b){b.onclick=function(){relGame(b.dataset.rm=='1');};});
  $$('[data-ro]').forEach(function(b){b.onclick=function(){G.x=gwho(G.p)[+b.dataset.ro];G.open=false;drawRel();window.scrollTo(0,0);};});
  if($('#ro'))$('#ro').onclick=function(){G.open=true;drawRel();};
  if($('#rn'))$('#rn').onclick=function(){stop();if(G.mine){G.x=null;G.p=[];}else rnew();drawRel();window.scrollTo(0,0);};
  $('#px').onclick=quitGame;if(ans)gplay(ans[1]);}
function gplay(S){var F=$$('#v-quiz .duo'),B=[];F.slice(0,1).concat(F.slice(1,2)).forEach(function(d){B.push($('.chun',d),$('.oth',d));});var c=function(i){return function(){B.forEach(function(x,j){x.classList.toggle('on',j==i);});};};
  seq(S.map(function(s,i){return{id:s,gap:i%2?650:320,on:c(i)};}),null,function(){B.forEach(function(x){x.classList.remove('on');});});}
function quitGame(){stop();RG=null;drawQuizHome();window.scrollTo(0,0);}
/* ── 全家關係圖：先建好，玩的時候不用再輸入 ── */
var TB=1,RC=[];   /* 正在加誰的親人；最近用過的幾位 */
function tload(){var g=gload();if(!TR.ok(g.T))g.T=null;return g.T;}
/* 沒寫名字的人：同一種親人有好幾位時，照大小叫大姊、二姊，才分得出來 */
var ORD=['大','二','三','四','五','六','七','八','九','十'],SHORT={ob:'哥',yb:'弟',os:'姊',ys:'妹',s:'兒子',d:'女兒'};
function tst(T,i){var p=T.P[i],u=SHORT[p.st]&&T.U.filter(function(q){return q.k.indexOf(i)>=0;})[0];if(!u)return STEP[p.st];
  var g=u.k.filter(function(k){var z=T.P[k];return z.by==p.by&&z.st==p.st;});return g.length<2?STEP[p.st]:(ORD[g.indexOf(i)]||'第'+(g.indexOf(i)+1)+'位')+SHORT[p.st];}
function tof(T,i){var n=tname(T,i);return i!=1&&!T.P[i].n&&/^我的/.test(n)?'我'+n.slice(2):n;}   /* 我的媽媽＋的大姊 → 我媽媽的大姊 */
function tname(T,i){var p=T.P[i];return p.n||(i==1?'我':tof(T,p.by)+'的'+tst(T,i));}
/* 兩個人名字一樣時，後面寫是誰的什麼人 */
function tlab(T,i){var n=tname(T,i);return TR.ids(T).some(function(k){return k!=i&&tname(T,k)==n;})&&i!=1?n+'（'+trel(T,i)+'）':n;}
function trel(T,i){var p=T.P[i];return i==1?'您自己':tof(T,p.by)+'的'+tst(T,i);}
function ton(T){return TR.ids(T).filter(function(i){return T.P[i].on;});}
function tfix(T){ton(T).forEach(function(i){if(!T.P[i].no)T.P[i].no=TR.nextNo(T);});}
/* 關係圖是單獨一頁；GB=1 是從遊戲過來改圖的，改完回去選人 */
var GB=0,TLO=false;
function redraw(){if(view=='tree')drawTree();else if(view=='quiz'&&GA)drawDuel();}
function backGame(){GB=0;go('quiz');duel();}
function gset(){return load().set.sex?'':'<p style="font-weight:700">您是：</p><div class="chips"><button data-gs="m">男生</button><button data-gs="f">女生</button></div>';}
function gsetBind(){$$('[data-gs]').forEach(function(q){q.onclick=function(){load().set.sex=q.dataset.gs;save();$$('[data-gs]').forEach(function(z){z.setAttribute('aria-pressed',z==q);});};});}
function drawTree(){var T=tload(),v=$('#v-tree'),L=T?TR.ids(T):[];
  if(!T){v.innerHTML='<h2 style="margin-top:4px">全家關係圖</h2><p class="sub">把家人一位一位加進來，只要說「他是誰的什麼人」。手機自己算出每一位要怎麼叫誰。</p><div class="empty"><ol><li>看圖就知道每一位怎麼叫</li><li>做成圖，傳給家人</li><li>過年拿來玩「兩人互相叫」</li></ol>'+gset()+'<button class="btn red wide" id="tn0" style="min-height:64px">從我開始加</button></div>';
    gsetBind();$('#tn0').onclick=function(){if(!load().set.sex)return toast('先選您是男生還是女生。');var g=gload();g.T=TR.start(load().set.sex);g.m='t';TB=1;save();drawTree();taddDlg();};return;}
  v.innerHTML=(GB?'<button class="btn red wide" id="gb1" style="min-height:60px;margin:4px 0 10px">改好了，回去玩遊戲</button>':'')+'<h2 style="margin-top:4px">全家關係圖</h2><p class="sub">'+(L.length<3?'從自己開始，一位一位加。':'紅字是'+(T.P[1].n=='我'?'您':esc(T.P[1].n))+'要怎麼叫他。點一格：聽怎麼叫、寫名字、加他的親人。')+'</p><div class="mapb tall" id="mp"></div>'
    +'<button class="btn wide" id="ta" style="min-height:60px;margin-top:10px">＋ 加一個人</button>'
    +(L.length>2?'<div class="row">'+(GB?'':'<button class="btn red" id="tgo">用這張圖玩遊戲</button>')+'<button class="btn alt" id="tpic">關係圖傳給家人</button></div>':'')+(TR.grps(T).length?'<div class="row"><button class="btn alt" id="tag1">排年紀順序'+(Object.keys(T.un).some(function(i){return TR.grp(T,+i).length>1;})?'（有人還沒確定）':'')+'</button></div>':'')
    +'<details style="margin-top:16px"'+(TLO?' open':'')+' id="tld"><summary>名單（'+L.length+' 位）</summary><div>'+L.map(function(i){return'<button class="tp" data-tp="'+i+'"><span><b>'+esc(tname(T,i))+'</b><small>'+(T.P[i].n||i==1?esc(trel(T,i)):'點這裡可以寫名字')+'</small></span><em>›</em></button>';}).join('')+'</div></details>'
    +'<p class="sub" style="margin-top:8px">關係圖存在這支手機裡，下次打開還在。換手機時，「我家的人」裡的備份會一起帶走。</p><button class="lnk" id="tz">全部重來</button>';
  mapIn($('#mp'),T,'me');
  $$('#v-tree [data-tp]').forEach(function(b){b.onclick=function(){tpDlg(+b.dataset.tp);};});
  if($('#tag1'))$('#tag1').onclick=function(){ageDlg();};
  $('#ta').onclick=function(){taddDlg();};$('#tld').ontoggle=function(){TLO=this.open;};
  if($('#gb1'))$('#gb1').onclick=backGame;if($('#tgo'))$('#tgo').onclick=backGame;if($('#tpic'))$('#tpic').onclick=tmapPic;
  $('#tz').onclick=function(){if(!this.dataset.sure){this.dataset.sure=1;this.textContent='全部的人都會清掉，確定？再按一次';return;}gload().T=null;TB=1;save();drawTree();window.scrollTo(0,0);};}
/* 把圖放進框裡；重畫時留在原來的位置。圖比框大很多時：可以「看全圖」（縮成一張小地圖，點一個地方就放大到那裡），也可以兩指縮放 */
var MZ={},MK={};
function mapIn(mb,T,mode,at){var M=tmap(T,mode),id=mb.id,cw=mb.clientWidth,k0=Math.max(.82,Math.min(1.15,cw/M.w))*Math.min(1.25,load().set.fs||1),sv,mh=parseFloat(getComputedStyle(mb).maxHeight)||360,fw=cw/M.w,fit=Math.min(fw,mh/M.h),wide=fit<k0*.75,lo=Math.min(k0,Math.max(fit,k0*.45)),hi=k0*1.6,p0=null;
  mb.innerHTML=M.s;sv=$('svg',mb);if(!wide)MZ[id]=MK[id]=0;
  var zw=mb.nextElementSibling;if(!zw||!zw.classList.contains('mzw')){zw=document.createElement('div');zw.className='mzw';mb.insertAdjacentElement('afterend',zw);}
  zw.hidden=!wide;zw.innerHTML='<button class="mzb"></button><span></span>';var zb=$('.mzb',zw);
  function k(){return MK[id]||k0;}
  function put(){var mini=!!MZ[id],z=k();mb.classList.toggle('mini',mini);
    if(mini){sv.setAttribute('preserveAspectRatio','none');sv.setAttribute('width',Math.min(cw,M.w*fit*(fw<=mh/M.h?1:1)));sv.setAttribute('height',Math.min(mh,Math.max(M.h*fit,Math.min(170,M.h*k0))));if(fw>mh/M.h){sv.setAttribute('width',M.w*fit);sv.setAttribute('height',M.h*fit);}}
    else{sv.removeAttribute('preserveAspectRatio');sv.setAttribute('width',M.w*z);sv.setAttribute('height',M.h*z);}
    zb.textContent=mini?'回到原本大小':'看全圖';zb.setAttribute('aria-pressed',mini);zb.nextSibling.textContent=mini?'點圖上一個地方，就放大到那裡。':'';}
  function to(x,y){var z=k();mb.scrollLeft=x*z-cw/2;mb.scrollTop=y*z-mb.clientHeight/2;}
  put();if(MZ[id])mb.scrollLeft=mb.scrollTop=0;else if(at){mb.scrollLeft=at[0];mb.scrollTop=at[1];}else to(M.me,M.y+30);
  zb.onclick=function(){mb.style.minHeight='';var z=k(),x=(mb.scrollLeft+cw/2)/z,y=(mb.scrollTop+mb.clientHeight/2)/z;if(MZ[id]){MZ[id]=0;put();to(mb._x||M.me,mb._y||M.y+30);}else{mb._x=x;mb._y=y;MZ[id]=1;MK[id]=0;put();mb.scrollLeft=mb.scrollTop=0;}};
  /* 全圖時：點哪裡就放大到哪裡，不開視窗、不改誰參加 */
  mb.addEventListener('click',function(e){if(!MZ[id])return;e.stopPropagation();e.preventDefault();var r=sv.getBoundingClientRect(),g=e.target.closest?e.target.closest('g[data-tp]'):null,x=(e.clientX-r.left)/r.width*M.w,y=(e.clientY-r.top)/r.height*M.h,q=g&&$('rect',g);
    if(q){x=+q.getAttribute('x')+(+q.getAttribute('width'))/2;y=+q.getAttribute('y')+(+q.getAttribute('height'))/2;}MZ[id]=MK[id]=0;put();to(x,y);if(g){g.classList.add('hl');setTimeout(function(){g.classList.remove('hl');},1800);}},true);
  /* 兩指縮放 */
  function dist(e){var a=e.touches[0],b=e.touches[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);}
  function pin(e){if(MZ[id]){MZ[id]=0;MK[id]=lo;put();}else mb.style.minHeight=mb.clientHeight+'px';   /* 縮放時框的高度不要跟著跳 */
    p0={d:dist(e)||1,k:k()};}
  mb.addEventListener('touchstart',function(e){if(e.touches.length!=2||!wide){p0=null;return;}pin(e);},{passive:true});
  mb.addEventListener('touchmove',function(e){if(e.touches.length!=2||!wide)return;if(e.cancelable)e.preventDefault();if(!p0)return pin(e);var a=e.touches[0],b=e.touches[1],r=mb.getBoundingClientRect(),mx=(a.clientX+b.clientX)/2-r.left,my=(a.clientY+b.clientY)/2-r.top,ko=k(),kn=Math.max(lo,Math.min(hi,p0.k*dist(e)/p0.d)),px=(mb.scrollLeft+mx)/ko,py=(mb.scrollTop+my)/ko;MK[id]=kn;put();mb.scrollLeft=px*kn-mx;mb.scrollTop=py*kn-my;},{passive:false});
  mb.addEventListener('touchend',function(e){if(e.touches.length<2)p0=null;},{passive:true});
  $$('g[data-tp]',mb).forEach(function(g){g.onkeydown=function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();g.onclick();}};});}
/* 誰參加：在圖上點。還沒開始玩、號碼也還沒告訴大家時，號碼從 1 排好 */
function renum(T){if(T.mx||Object.keys(T.cnt).length)return tfix(T);TR.ids(T).forEach(function(i){T.P[i].no=0;});ton(T).forEach(function(i,k){T.P[i].no=k+1;});}
function pickHtml(T){var n=ton(T).length,al=TR.ids(T).length,pl=Object.keys(T.cnt).length;
  return'<h2 style="margin-top:4px">今天誰參加？</h2><p class="sub">在圖上點人。紅框有號碼的會參加，再點一次就不參加。</p><div class="mapb" id="mp2"></div>'
    +'<div class="chips" style="margin-top:4px"><button id="pa"'+(n==al?' disabled':'')+'>全部參加</button><button id="pz"'+(n?'':' disabled')+'>全部不選</button><button id="pe">✎ 改關係圖、加人</button></div>'
    +(n<2?'<p class="wrn"><b>至少選兩位，才能開始玩。</b></p>':'<div class="pt2 pg"><button id="tg"><u>抽兩位</u><b>互相叫</b><span>'+n+' 位參加</span></button><button id="ts1"><u>考一位</u><b>叫全場</b><span>一個一個叫</span></button></div>')
    +(n?'<div class="row"><button class="btn alt" id="tl">把號碼傳出去</button><button class="btn alt" id="tm">號碼打散重抽</button>'+(pl?'<button class="btn alt" id="gr">看名次</button>':'')+'</div>':'')
    +'<p class="sub" style="text-align:center;margin-top:8px"><button class="lnk" id="q1" style="text-align:center">有人不在圖上？改用直接抽</button></p>';}
function pickBind(T,at){var mb=$('#mp2');mapIn(mb,T,'pick',at);
  function re(){save();var y=window.scrollY;GA.sc=[mb.scrollLeft,mb.scrollTop];drawDuel();window.scrollTo(0,y);}
  $$('g[data-tp]',mb).forEach(function(g){g.onclick=function(){var i=+g.dataset.tp;T.P[i].on=T.P[i].on?0:1;renum(T);re();};});
  $('#pa').onclick=function(){TR.ids(T).forEach(function(i){T.P[i].on=1;});renum(T);re();};
  $('#pz').onclick=function(){TR.ids(T).forEach(function(i){T.P[i].on=0;});renum(T);re();};
  $('#pe').onclick=function(){GB=1;go('tree');};
  $('#q1').onclick=function(){gload().m='q';save();GA={at:'quick'};drawDuel();window.scrollTo(0,0);};
  if($('#tg'))$('#tg').onclick=function(){gload().m='t';tfix(T);gdraw();drawDuel();window.scrollTo(0,0);};
  if($('#ts1'))$('#ts1').onclick=soloDlg;
  if($('#tm'))$('#tm').onclick=function(){TR.mix(T);T.mx=1;re();toast('號碼重新抽好了，請大家看一下自己幾號。');};
  if($('#tl'))$('#tl').onclick=function(){tfix(T);T.mx=1;save();var s='過年親戚遊戲，記好自己的號碼：\n'+ton(T).map(function(i){return T.P[i].no+' 號　'+tname(T,i);}).join('\n');if(APP)B.shareText(s,B.hasLine());else if(navigator.share)navigator.share({text:s}).catch(function(){});else copyDlg(s);};}
/* 加一個人：先選是誰的親人，再選關係 */
function taddDlg(msg){var T=tload(),L=TR.ids(T);if(!T.P[TB])TB=1;var st='',nv='';
  dlg('<h2>加一個人</h2>'+(msg?'<p class="okm">'+msg+'</p>':'')+'<div class="f">他是誰的親人？</div><div class="chips tb" id="tbs"></div><div id="trn"></div><div class="f" id="tq"></div><div class="steps" id="ts"></div><label class="f" for="tn">新加這位的名字（可以不寫）</label><input type="text" id="tn" maxlength="8" autocomplete="off" placeholder="例如：阿明"><div id="tw" role="alert"></div><div class="row stk"><button class="btn red" id="to1">加進來</button><button class="btn alt" id="td">好了</button></div>');
  var many=L.length>6,more=false;
  function quick(){var q=[TB].concat(RC.filter(function(i){return i!=TB&&T.P[i];})).filter(function(i,k,a){return a.indexOf(i)==k;}).slice(0,3);if(q.indexOf(1)<0)q.push(1);return q;}
  function chips(){var S=many&&!more?quick():L,e=$('#tbs');e.className='chips tb'+(more?' all':'');
    e.innerHTML=(more?'<input type="search" id="tbf" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" placeholder="打字找：阿明、舅媽" aria-label="打字找人">':'')+S.map(function(i){return'<button data-tb1="'+i+'" aria-pressed="'+(i==TB)+'" data-k="'+esc(tlab(T,i)+' '+(i==1?'我':trow(T,1,i).filter(Boolean).map(function(x){return x.zh+' '+T_(x.t)[0];}).join(' ')))+'">'+esc(tlab(T,i))+'</button>';}).join('')+(more?'<p class="hint" id="tbn" hidden>找不到。可以打名字，或打平常怎麼叫他。</p>':'')+(many&&!more?'<button id="tbm" class="mo">換別人（共 '+L.length+' 位）</button>':'');
    $$('[data-tb1]').forEach(function(b){b.onclick=function(){TB=+b.dataset.tb1;if(more){more=false;chips();$('.dlg').scrollTop=0;}else $$('[data-tb1]').forEach(function(x){x.setAttribute('aria-pressed',x==b);});warn('');ren(0);steps();};});
    if($('#tbm'))$('#tbm').onclick=function(){more=true;chips();var p=$('[data-tb1][aria-pressed=true]');if(p)p.scrollIntoView({block:'nearest'});};
    if($('#tbf'))$('#tbf').oninput=function(){var q=sn(this.value),n=0;$$('[data-tb1]').forEach(function(b){var ok=!q||sn(b.dataset.k).indexOf(q)>=0;b.hidden=!ok;if(ok)n++;});$('#tbn').hidden=n>0;};}
  /* 選到的那位：在這裡就能幫他寫名字、改名字 */
  function ren(open){var p=T.P[TB],e=$('#trn');if(TB==1){e.innerHTML='';return;}
    if(!open){e.innerHTML='<button class="lnk" id="trb">✎ '+(p.n?'改「'+esc(p.n)+'」的名字':'幫「'+esc(tname(T,TB))+'」寫名字')+'</button>';$('#trb').onclick=function(){ren(1);$('#tri').focus();};return;}
    e.innerHTML='<label class="f" for="tri">'+esc(trel(T,TB))+'，名字是</label><div class="inl"><input type="text" id="tri" maxlength="8" autocomplete="off" placeholder="例如：阿美"><button class="btn" id="trk">存</button></div>';
    var q=$('#tri');q.value=p.n;q.oninput=function(){p.n=q.value.trim().slice(0,8);save();chips();title();};q.onkeydown=function(v){if(v.key=='Enter'&&!v.isComposing)$('#trk').click();};
    $('#trk').onclick=function(){p.n=q.value.trim().slice(0,8);save();chips();title();ren(0);if(p.n)toast('存好了：'+p.n);};}
  function title(){$('#tq').textContent='新加這位是'+tname(T,TB)+'的：';}
  function steps(){title();$('#ts').innerHTML=['f','m','h','w','ob','yb','os','ys','s','d'].map(function(s){return'<button data-st="'+s+'"'+(TR.can(T,TB,s)?'':' disabled')+'>'+STEP[s]+'</button>';}).join('');
    $$('[data-st]').forEach(function(b){b.onclick=function(){st=b.dataset.st;$$('[data-st]').forEach(function(x){x.setAttribute('aria-pressed',x==b);});$('#to1').style.opacity=1;warn('');};});st='';$('#to1').style.opacity=.5;}
  function warn(h){$('#tw').innerHTML=h?'<div class="wrn">'+h+'</div>':'';if(h)$('#tw').scrollIntoView({block:'nearest'});}
  function nm(){return $('#tn').value.trim().slice(0,8);}
  function done(){nv='';closeDlg();}
  function toNew(n){$('#tn').value='';nv='';T.P[TB].n=n;save();chips();ren(0);steps();warn('');toast('存好了：'+n);}
  /* 打了名字，還沒選關係：問清楚是誰的名字，不要默默不見 */
  function askName(n,quit){var o=TB!=1&&!T.P[TB].n;warn('<b>「'+esc(n)+'」是誰？</b>'+(o?'<button class="btn wide" id="w1">'+esc(tname(T,TB))+'的名字</button>':'')+'<button class="btn alt wide" id="w2">是新的人，我來選關係</button>'+(quit?'<button class="lnk" id="w3">不加了，關閉</button>':''));
    if(o)$('#w1').onclick=function(){toNew(n);};$('#w2').onclick=function(){warn('');$('#tq').scrollIntoView({block:'start'});toast('請選他是'+tname(T,TB)+'的什麼人');};if(quit)$('#w3').onclick=done;}
  function go(){var r=TR.add(T,TB,st,nm(),1);if(!r)return;nv='';RC=[r.id,TB].concat(RC).filter(function(i,k,a){return a.indexOf(i)==k;}).slice(0,6);tord(T,r);}
  chips();ren(0);steps();$('#tn').oninput=function(){nv=nm();};
  var pb=$('[data-tb1][aria-pressed=true]');if(pb)pb.scrollIntoView({block:'nearest'});$('.dlg').scrollTop=0;
  onClose=function(){if(nv)toast('「'+nv+'」沒有加進來。');redraw();};
  $('#td').onclick=function(){if(st){warn('<b>'+(nm()?'「'+esc(nm())+'」':'這位'+STEP[st])+'還沒加進來，要加嗎？</b><button class="btn wide" id="w1">加進來</button><button class="lnk" id="w3">不加了，關閉</button>');$('#w1').onclick=go;$('#w3').onclick=done;return;}
    if(nm())return askName(nm(),1);done();};
  $('#to1').onclick=function(){if(st)return go();if(nm())return askName(nm(),0);$('#tq').scrollIntoView({block:'center'});toast('先選他是'+tname(T,TB)+'的什麼人');};}
/* 加了平輩就排年紀：由大到小列出來，點一下他的位置 */
function orow(T,i,k,cur){var n=tlab(T,i),t=i==1?'':tsay(T,i);return'<div class="or'+(cur?' cur':'')+'"><i>'+(k+1)+'</i><b>'+esc(n)+'</b>'+(t&&t!='叫名字'?'<small>'+esc(t)+'</small>':'')+'</div>';}
function ogap(k,n){return'<button class="og" data-og="'+k+'">'+(k==0?'排這裡，最大':k==n?'排這裡，最小':'排這裡')+'</button>';}
function tord(T,r){var Z=TR.peers(T,r),L=Z.L,a=T.P[r.id],na=a.n||'剛加的'+STEP[a.st],fin=function(){save();onClose=null;taddDlg('加好了：<b>'+esc(tname(T,r.id))+'</b>。還可以再加。');};
  function put(k,un){TR.place(T,r,L,k,un);fin();}
  if(!L.length||Z.lo>=Z.hi){TR.place(T,r,L,Z.lo,0);return fin();}
  onClose=function(){TR.place(T,r,L,Z.hi,1);save();redraw();};
  if(L.length==1){var b=T.P[L[0]],nb=!b.n&&!a.n&&b.by==a.by&&b.st==a.st?'先加的'+STEP[b.st]:tname(T,L[0]);
    dlg('<h2>誰比較大？</h2><p>排好年紀，才知道要怎麼叫。</p><button class="btn wide" id="o1" style="min-height:64px;margin-top:8px">'+esc(na)+' 比較大</button><button class="btn wide" id="o2" style="min-height:64px;margin-top:10px">'+esc(nb)+' 比較大</button><button class="lnk" id="o3">不知道，先跳過</button>');
    $('#o1').onclick=function(){put(0);};$('#o2').onclick=function(){put(1);};}
  else{var h='';for(var k=0;k<=L.length;k++){if(k>=Z.lo&&k<=Z.hi)h+=ogap(k,L.length);if(k<L.length)h+=orow(T,L[k],k);}
    dlg('<h2>'+esc(na)+'排哪裡？</h2><p>同輩由大到小。點一下他的位置。</p><div class="ol">'+h+'</div><button class="lnk" id="o3">不知道，先跳過</button>');
    $$('[data-og]').forEach(function(q){q.onclick=function(){put(+q.dataset.og);};});$('.dlg').scrollTop=0;}
  $('#o3').onclick=function(){put(Z.hi,1);};}
/* 之後要改順序：按「移動」，再點新的位置 */
function gname(T,g){return g.indexOf(1)>=0?'我這一輩':g.slice(0,2).map(function(i){return tname(T,i);}).join('、')+(g.length>2?'……':'');}
function ageDlg(g){var T=tload(),G=TR.grps(T);if(!G.length)return toast('加了兄弟姊妹、堂兄弟或表姊妹以後，就能排年紀。');
  if(!g){if(G.length==1)g=G[0];else{dlg('<h2>要排哪一輩？</h2>'+G.map(function(x,k){return'<button class="btn wide" style="margin-top:8px;min-height:60px" data-ag="'+k+'">'+esc(gname(T,x))+'（'+x.length+' 位）</button>';}).join('')+'<div class="row"><button class="btn alt" data-x="1">取消</button></div>');$$('[data-ag]').forEach(function(q){q.onclick=function(){sortDlg(G[+q.dataset.ag]);};});return;}}
  sortDlg(g);}
function sortDlg(g,mv,top){var T=tload(),L=g.slice(),R=mv?L.filter(function(i){return i!=mv;}):L,h='';
  if(mv)for(var k=0;k<=R.length;k++){if(k!=L.indexOf(mv))h+=ogap(k,R.length);else h+='<div class="or cur"><i>'+(k+1)+'</i><b>'+esc(tlab(T,mv))+'</b><small>現在在這裡</small></div>';if(k<R.length)h+=orow(T,R[k],k+(k>=L.indexOf(mv)?1:0));}
  else h=L.map(function(i,k){return'<div class="or"><i>'+(k+1)+'</i><b>'+esc(tlab(T,i))+'</b>'+(T.un[i]?'<small class="uk">還沒確定</small>':'')+'<button class="btn alt" data-mv="'+i+'">移動</button></div>';}).join('');
  dlg('<h2>'+(mv?esc(tname(T,mv))+'排哪裡？':'年紀順序')+'</h2><p>'+(mv?'點一下新的位置。':'由大到小。不對的按「移動」。')+'</p><div class="ol">'+h+'</div><div class="row stk">'+(mv?'<button class="btn alt" id="oc">取消移動</button>':'<button class="btn red" id="ok1">順序對了</button>')+'</div>');
  $('.dlg').scrollTop=top||0;onClose=redraw;
  $$('[data-mv]').forEach(function(q){q.onclick=function(){sortDlg(L,+q.dataset.mv,$('.dlg').scrollTop);};});
  $$('[data-og]').forEach(function(q){q.onclick=function(){var N2=R.slice();N2.splice(+q.dataset.og,0,mv);TR.order(T,N2);delete T.un[mv];save();sortDlg(N2,0,$('.dlg').scrollTop);};});
  if($('#oc'))$('#oc').onclick=function(){sortDlg(L,0,$('.dlg').scrollTop);};
  if($('#ok1'))$('#ok1').onclick=function(){TR.order(T,L);L.forEach(function(i){delete T.un[i];});save();closeDlg();toast('年紀順序存好了。');};}
/* 我要怎麼叫他（不確定誰比較大時兩種都列） */
function tme(T,i){if(i==1)return'';var R=trow(T,1,i).filter(Boolean);return'<div class="ta1" style="border:0;padding-top:0"><span>'+(T.P[1].n=='我'?'我':esc(T.P[1].n))+'要叫他</span>'+(R.length?R.map(function(x){return pair(x.t,x.zh);}).join(''):'<em>叫名字就好</em>')+'</div>';}
function tsay(T,i){if(i==1)return'';var o=[];trow(T,1,i).filter(Boolean).forEach(function(x){var w=lg()=='zh'?x.zh:T_(x.t)[0];if(o.indexOf(w)<0)o.push(w);});return o.length?o.slice(0,2).join('／'):'叫名字';}
/* 點一個人：怎麼叫他、改名字、加他的親人、他要怎麼叫大家 */
function tpDlg(i){var T=tload(),p=T.P[i];
  dlg('<h2>'+esc(tname(T,i))+'</h2>'+(p.n||i==1?'<p>'+esc(trel(T,i))+'</p>':'')+tme(T,i)+'<button class="btn'+(i==1?' red':'')+' wide" id="t1" style="min-height:60px">'+(i==1?'我':'他')+'要怎麼叫大家</button>'+(TR.ids(T).length>2?'<button class="btn alt wide" id="t5" style="margin-top:8px">考'+(i==1?'我':'他')+'，一個一個叫</button>':'')+'<button class="btn alt wide" id="t2" style="margin-top:8px">＋ 加'+(i==1?'我':'他')+'的親人</button>'+(TR.grp(T,i).length>1?'<button class="btn alt wide" id="t6" style="margin-top:8px">改年紀順序</button>':'')+'<label class="f" for="tn2">名字</label><input type="text" id="tn2" maxlength="8" autocomplete="off" placeholder="'+(i==1?'我':'例如：阿明')+'"><div class="row"><button class="btn alt" id="t3">存好關閉</button></div>'+(i==1?'':TR.free(T,i)?'<div style="text-align:center"><button class="lnk" id="t4" style="color:var(--red2)">刪掉這個人</button></div>':'<p class="hint">還有人是靠他連起來的，所以不能刪。玩遊戲時不選他就好。</p>'));
  var pb=$('#dlg .ta1 [data-play]');if(pb)play(pb.dataset.play,pb);
  $('#tn2').value=i==1&&p.n=='我'?'':p.n;var nv=$('#tn2').value;$('#tn2').oninput=function(){nv=this.value;};function keep(){var v=nv.trim().slice(0,8);p.n=v||(i==1?'我':'');save();}
  onClose=function(){keep();redraw();};
  $('#t3').onclick=function(){closeDlg();};
  $('#t2').onclick=function(){keep();onClose=null;TB=i;taddDlg();};
  if($('#t5'))$('#t5').onclick=function(){keep();onClose=null;closeDlg();if(!p.on){p.on=1;renum(T);save();}GB=0;go('quiz');solo(i);};
  $('#t1').onclick=function(){keep();onClose=null;tall(i);};
  if($('#t6'))$('#t6').onclick=function(){keep();onClose=null;TR.fix(T);ageDlg(TR.grp(T,i));};
  if($('#t4'))$('#t4').onclick=function(){if(!this.dataset.sure){this.dataset.sure=1;this.textContent='確定刪掉？再按一次';return;}onClose=null;TR.del(T,i);if(TB==i)TB=1;save();closeDlg();redraw();};}
/* 某一位要怎麼叫全場。不知道誰比較大時兩種都列 */
function tcall(T,a,b){var r=TR.call(T,a,b);if(!r.ask)return[r];var k=r.ask,C=T.c,o=[];T.c=Object.assign({},C);[k[1],k[0]].forEach(function(w){TR.setOld(T,k[0],k[1],w);tcall(T,a,b).forEach(function(z){if(!o.some(function(q){return q.id==z.id&&q.nm==z.nm;}))o.push(z);});});T.c=C;return o;}
function trow(T,a,b){var R=tcall(T,a,b).filter(function(r){return r.id||r.nm;});return R.map(function(r){return r.nm||!N[r.id].call?null:{zh:zhName(r.id),t:mainTerm(N[r.id])};});}
function tall(a){var T=tload(),L=ton(T).filter(function(i){return i!=a;}),rows=[];
  var h=L.map(function(b){var R=trow(T,a,b),c=R.filter(Boolean);if(c.length)rows.push([tname(T,b),c.map(function(x){return x.zh;}).join('／'),c.map(function(x){return T_(x.t)[0];}).join('／'),c.map(function(x){return T_(x.t)[2];}).join('／')]);
    return'<div class="ta1"><span>'+(T.P[b].no?'<small>'+T.P[b].no+' 號</small>':'')+esc(tname(T,b))+'</span>'+(c.length?c.map(function(x){return pair(x.t,x.zh);}).join(''):'<em>叫名字就好</em>')+'</div>';}).join('');
  dlg('<h2>'+esc(tname(T,a))+'要怎麼叫</h2>'+(h||'<p>還沒有其他人。</p>')+'<div class="row">'+(rows.length?'<button class="btn red" id="tp1">做成圖傳給'+(a==1?'家人':'他')+'</button>':'')+'<button class="btn alt" data-x="1">關閉</button></div>');
  onClose=function(){redraw();};
  if($('#tp1'))$('#tp1').onclick=function(){onClose=null;var t=tname(T,a)+'過年這樣叫';pic(C.sheet(t,rows,1),t,t);onClose=function(){redraw();};};}
function T_(id){return TERMS[id]||['','',''];}
/* 一個人叫另一個人的答案。回傳 [html, 音檔] */
function tblock(T,a,b){var h='<p class="gq"><b>'+gl(a)+'</b> 叫 <b>'+gl(b)+'</b></p>',R=TR.call(T,a,b);
  if(R.nm)return[h+'<div class="nm1">叫名字就好</div>',[]];if(!R.id)return[h+'<div class="nm1">問一下在場的長輩</div>',[]];
  var p=N[R.id],W=two(mainTerm(p),zhName(R.id)),lab=p.call?(R.z?'跟著'+esc(tname(T,R.z))+'叫':R.f?'跟著'+STEP[R.f]+'叫':'當面叫'):'當面叫名字，跟別人介紹時說';
  return[h+duo(mainTerm(p),zhName(R.id),lab)+(R.far?'<p class="sub" style="text-align:center;margin-top:4px">比較遠的親戚，大多這樣叫。</p>':''),[W[0].s,W[1].s]];}
/* 兩個人之間的關係，用白話說 */
function tpath(T,a,b){var x=TR.paths(T,a,b)[0];return x?x.p.map(function(s){return STEP[s];}).join('的'):'';}
/* ── 關係圖：一輩一排，夫妻相鄰，線從爸媽連到小孩 ── */
function tmap(T,mode){var PK=mode=='pick';
  var ids=TR.ids(T),W=104,H=62,GX=14,GY=54,gen={1:0},q=[1],row={},X={},it={},i;
  while(q.length){var a=q.shift(),u0=null;T.U.forEach(function(u){if(u.k.indexOf(a)>=0){[u.h,u.w].forEach(function(p){set(p,gen[a]+1);});u.k.forEach(function(k){set(k,gen[a]);});}if(u.h==a||u.w==a){set(u.h,gen[a]);set(u.w,gen[a]);u.k.forEach(function(k){set(k,gen[a]-1);});}});set(T.P[a].sp,gen[a]);}
  function set(p,g){if(p&&!(p in gen)){gen[p]=g;q.push(p);}}
  ids.forEach(function(p){if(!(p in gen))gen[p]=0;});
  /* 夫妻算同一格 */
  var IT=[];ids.forEach(function(p){if(it[p])return;var s=T.P[p].sp,m=s&&gen[s]==gen[p]?(T.P[p].g=='m'?[p,s]:[s,p]):[p],o={m:m,g:gen[p],x:IT.length*10};m.forEach(function(z){it[z]=o;});IT.push(o);(row[o.g]=row[o.g]||[]).push(o);});
  var GS=Object.keys(row).map(Number).sort(function(a,b){return b-a;});
  function w(o){return o.m.length*W+(o.m.length-1)*6;}
  function cx(p){var o=it[p];return o.x+(o.m.indexOf(p))*(W+6)+W/2;}
  function uc(u){var p=[u.h,u.w].filter(Boolean);return p.length?p.reduce(function(s,z){return s+cx(z);},0)/p.length:null;}
  function want(o){var s=[],c;o.m.forEach(function(p,j){T.U.forEach(function(u){var z=u.k.indexOf(p);if(z>=0){c=uc(u);if(c!=null)s.push(c+(z-(u.k.length-1)/2)*(W+GX)-(j*(W+6)+W/2));else{var S=u.k.filter(function(k){return k!=p;}).map(cx);if(S.length)s.push(S.reduce(function(a,b){return a+b;},0)/S.length+(z-(u.k.length-1)/2)*(W+GX)-(j*(W+6)+W/2));}}if((u.h==p||u.w==p)&&u.k.length&&(p==u.h||!u.h)){var K=u.k.map(cx);s.push(K.reduce(function(a,b){return a+b;},0)/K.length-w(o)/2);}});});return s.length?s.reduce(function(a,b){return a+b;},0)/s.length:o.x;}
  function sib(a,b){var r=0;a.m.forEach(function(p){b.m.forEach(function(q2){T.U.forEach(function(u){var i=u.k.indexOf(p),j=u.k.indexOf(q2);if(i>=0&&j>=0)r=i-j;});});});return r;}
  for(var t=0;t<24;t++)(t%2?GS.slice().reverse():GS).forEach(function(g){var R=row[g];R.forEach(function(o){o.d=want(o);});R.sort(function(a,b){return sib(a,b)||a.d-b.d;});
    if(t<12){var p=-1e9;R.forEach(function(o){o.x=Math.max(o.d,p);p=o.x+w(o)+GX;});}
    else{ /* 左右各推一次取中間，比較置中 */ var L=[],Rr=[],p2=-1e9;R.forEach(function(o,k){L[k]=Math.max(o.d,p2);p2=L[k]+w(o)+GX;});p2=1e9;for(var k=R.length-1;k>=0;k--){Rr[k]=Math.min(R[k].d,p2-w(R[k])-GX);p2=Rr[k];}R.forEach(function(o,k){o.x=(L[k]+Rr[k])/2;});}});
  var mn=Math.min.apply(null,IT.map(function(o){return o.x;})),mx=Math.max.apply(null,IT.map(function(o){return o.x+w(o);}));IT.forEach(function(o){o.x+=12-mn;});
  var Y={};GS.forEach(function(g,k){Y[g]=22+k*(H+GY);});var TW=mx-mn+24,TH=22+GS.length*(H+GY)-GY+16,s='',bars={};
  IT.forEach(function(o){if(o.m.length>1)s+='<path d="M'+(o.x+W)+' '+(Y[o.g]+H/2)+'h6" stroke="#BE2026" stroke-width="4"/>';});
  T.U.forEach(function(u){if(!u.k.length)return;var g=gen[u.k[0]],p=[u.h,u.w].filter(Boolean),K=u.k.map(cx),n=bars[g]=(bars[g]||0)+1,by=Y[g]-13-((n-1)%4)*8;if(!p.length&&K.length<2)return;var c=uc(u),lo=Math.min.apply(null,K.concat(c==null?[]:[c])),hi=Math.max.apply(null,K.concat(c==null?[]:[c])),col=['#1E5B46','#8A5A00','#3E5C76','#7A3E6A'][(n-1)%4];
    s+='<path d="'+(p.length?'M'+c+' '+(Y[gen[p[0]]]+(p.length>1?H/2+2:H))+'V'+by:'')+'M'+lo+' '+by+'H'+hi+K.map(function(x){return'M'+x+' '+by+'V'+Y[g];}).join('')+'" stroke="'+col+'" stroke-width="2.5"/>';});
  ids.forEach(function(p){var P=T.P[p],tx=PK?(P.on?P.no+' 號':'不參加'):p==1?(P.n=='我'?'':'我'):tsay(T,p),tz=Math.min(16,Math.floor(94/Math.max(1,tx.length))),x=cx(p)-W/2,y=Y[gen[p]],nm=tname(T,p),me=p==1,L=nm.length>5?[nm.slice(0,Math.ceil(nm.length/2)),nm.slice(Math.ceil(nm.length/2))]:[nm],fz=Math.min(L.length>1?15:19,92/Math.max(L[0].length,(L[1]||'').length));
    s+='<g data-tp="'+p+'" role="button" tabindex="0" aria-label="'+esc(nm)+(tx?'，'+esc(tx):'')+'"'+(PK?' aria-pressed="'+!!P.on+'"':'')+'><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="9" fill="'+(PK?(P.on?'#FFF3D6':'#EDF4F0'):me?'#BE2026':'#fff')+'" stroke="'+(PK?(P.on?'#BE2026':'#9DB3A7'):me?'#9C171C':'#7F9A8B')+'" stroke-width="'+(PK&&P.on?4:2)+'"'+(PK&&!P.on?' stroke-dasharray="5 4"':'')+'/>'
      +'<text x="'+(x+W/2)+'" y="'+(y+19)+'" font-size="'+tz+'" font-weight="'+(PK&&!P.on?400:700)+'" fill="'+(PK?(P.on?'#9C171C':'#4C5C53'):me?'#FFE7A3':'#9C171C')+'">'+esc(tx)+'</text>'+L.map(function(l,k){return'<text x="'+(x+W/2)+'" y="'+(y+(L.length>1?35+k*17:43))+'" font-size="'+fz+'" font-weight="700" fill="'+(me&&!PK?'#fff':PK&&!P.on?'#4C5C53':'#1F2B25')+'">'+esc(l)+'</text>';}).join('')+'</g>';});
  return{w:Math.ceil(TW),h:Math.ceil(TH),me:cx(1),y:Y[0],s:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+Math.ceil(TW)+' '+Math.ceil(TH)+'" width="'+Math.ceil(TW)+'" height="'+Math.ceil(TH)+'" fill="none" text-anchor="middle" font-family="system-ui,Noto Sans TC,Noto Sans CJK TC,PingFang TC,sans-serif">'+s+'</svg>'};}
/* 關係圖存成一張圖 */
function tmapPic(){var TT=tload(),M=tmap(TT,'me'),k=Math.min(3,4000/Math.max(M.w,M.h)),W=Math.max(1080,Math.ceil(M.w*k)+80);k=Math.min(k,(W-80)/M.w);var H=Math.ceil(M.h*k)+310;
  pic(new Promise(function(ok,no){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#DCE8E0';x.fillRect(0,0,W,H);x.fillStyle='#BE2026';x.fillRect(0,0,W,150);x.fillStyle='#FFE7A3';x.textAlign='center';x.font='900 80px Kin,"Noto Serif TC","Noto Serif CJK TC",serif';x.fillText('全家關係圖',W/2,104);x.fillStyle='#9C171C';x.font='700 34px system-ui,"Noto Sans TC",sans-serif';x.fillText('紅字是'+(TT.P[1].n=='我'?'我':'「'+TT.P[1].n+'」')+'要怎麼叫他',W/2,200);x.drawImage(im,(W-M.w*k)/2,226,M.w*k,M.h*k);x.fillStyle='#4C5C53';x.font='600 27px system-ui,"Noto Sans TC",sans-serif';x.fillText('quackchen-art.github.io/pingan-qifu-site/qinqi',W/2,H-28);ok(c);};im.onerror=no;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(M.s);}),'全家關係圖','我們家的關係圖');}
/* ── 考一個人：以他為中心，一個一個叫 ── */
function soloList(T,a){return ton(T).filter(function(b){return b!=a&&tcall(T,a,b).some(function(r){return r.id;});}).map(function(b){var x=TR.paths(T,a,b)[0],G=0;x.p.forEach(function(s){G+=s=='f'||s=='m'?1:s=='s'||s=='d'?-1:0;});return[b,x.p.length,G];}).sort(function(x,y){return x[1]-y[1]||y[2]-x[2]||x[0]-y[0];}).map(function(x){return x[0];});}
function solo(a){var T=tload(),L;gload().m='t';tfix(T);L=soloList(T,a);if(!L.length)return toast('要多加幾個人才能考。');stop();GA={at:'solo',w:a,L:L,k:0,open:false,r:{}};drawDuel();window.scrollTo(0,0);}
function soloDlg(){var T=tload(),L=ton(T);dlg('<h2>這一輪考誰？</h2><button class="btn red wide" id="s0" style="min-height:60px">隨機抽一位</button><div class="chips tb" style="margin-top:12px;max-height:none">'+L.map(function(i){return'<button data-so="'+i+'">'+(T.P[i].no?T.P[i].no+' 號 ':'')+esc(tlab(T,i))+'</button>';}).join('')+'</div><div class="row"><button class="btn alt" data-x="1">取消</button></div>');
  function pickS(i){closeDlg();solo(i);}$('#s0').onclick=function(){pickS(L[Math.floor(Math.random()*L.length)]);};$$('[data-so]').forEach(function(b){b.onclick=function(){pickS(+b.dataset.so);};});}
function soloHtml(T,G){var a=G.w,b=G.L[G.k],n=G.L.length,r=TR.call(T,a,b).ask,top='<div class="vs">'+'<span class="vn">'+dia(T.P[a].no||'')+'<small>'+esc(tname(T,a))+'</small></span></div>';
  if(G.k>=n){var s=G.L.reduce(function(t,i){return t+(G.r[i]||0);},0),miss=G.L.filter(function(i){return(G.r[i]||0)<2;}),z=s/(2*n);
    return[top+'<div class="q"><p class="sub">全部 '+n+' 位，每位 2 分</p><div class="score sm2">'+s+'／'+2*n+'</div><p style="font-size:2.3rem;font-weight:700">'+(z==1?'全部叫對，太厲害了！':z>=.7?'很熟，再練幾位就滿分':z>=.4?'認得一半了':'今天過後就會了')+'</p><div class="row"><button class="btn red" id="sn">換一個人考</button><button class="btn alt" id="sw">'+'看'+(a==1?'我':'他')+'怎麼叫</button></div>'+(miss.length?'<h2 style="font-size:2.1rem">這幾位再聽一次</h2>'+miss.map(function(i){return'<div class="ta1" style="text-align:left"><span>'+(T.P[i].no?'<small>'+T.P[i].no+' 號</small>':'')+esc(tname(T,i))+'</span>'+trow(T,a,i).map(function(x){return x?pair(x.t,x.zh):'<em>叫名字就好</em>';}).join('')+'</div>';}).join(''):'')+'</div><div style="text-align:center"><button class="lnk" id="gt1" style="text-align:center">回去選人</button></div>',null,null];}
  var bar='<div class="bar" style="margin-top:2px"><i style="width:'+G.k/n*100+'%"></i></div><p class="sub" style="text-align:center">第 '+(G.k+1)+' 位，共 '+n+' 位</p>';
  if(r)return[top+bar+'<p class="ask2">先問一下，誰比較大？</p><div class="row">'+r.map(function(i){return'<button class="btn" style="min-height:64px" data-ol="'+i+'">'+esc(tname(T,i))+'</button>';}).join('')+'</div>',null,r];
  var h=top+bar+'<p class="ask2">'+esc(tname(T,a))+'，請叫：</p><div class="rq"><span>'+(T.P[b].no?T.P[b].no+' 號':'')+'</span><b class="s">'+esc(tname(T,b))+'</b><span id="gh1" hidden>'+esc(tname(T,a))+'的'+tpath(T,a,b)+'</span></div>',A=null;
  if(!G.open)h+='<div class="row"><button class="btn alt" id="gh">給提示</button><button class="btn red" id="so" style="min-height:64px">看答案</button></div>';
  else{A=tblock(T,a,b);h+=A[0].replace(/^<p class="gq">.*?<\/p>/,'<p class="gq">答案</p>')+'<p class="sub" style="text-align:center;margin-top:12px">講對了嗎？按了就換下一位。</p><div class="row s3">'+[[2,'全對'],[1,'對一半'],[0,'再練練']].map(function(s){return'<button class="btn'+(s[0]==2?'':' alt')+'" data-sv="'+s[0]+'" style="min-height:64px">'+s[1]+'</button>';}).join('')+'</div>';}
  return[h+'<div style="text-align:center"><button class="lnk" id="gt1" style="text-align:center">不考了，回去選人</button></div>',A&&A[1],null];}
/* 二、抽兩個人互相叫。號碼、關係、分數記在手機裡，不小心關掉也能接著玩 */
function gload(){var g=load().game;if(!g||!g.n)g=mem.game={n:6,sex:{},rel:{},sc:{},cnt:{},last:''};return g;}
function duel(){stop();gload();if(tload())g0m();GA={at:tload()?'pick':'set'};if(tload()){renum(tload());save();}drawDuel();window.scrollTo(0,0);}
function g0m(){gload().m='t';}
function gt(){var g=gload();return g.m=='t'&&TR.ok(g.T)?g.T:null;}   /* 用全家關係在玩 */
function gno(i){var T=gt();return T?T.P[i].no:i;}
function no(i){return gno(i)+' 號';}
function gl(i){var T=gt();return T?no(i)+' '+esc(tname(T,i)):no(i);}
/* 叫完了再聊一句：好回答、不尷尬的（不問結婚、薪水、成績） */
var TALK=['我們上次見面是什麼時候？','你現在住哪裡？回來要多久？','小時候過年，你最記得哪一件事？','今年年夜飯，你最喜歡哪一道菜？','你最會煮哪一道菜？','你小時候的綽號是什麼？','最近在看什麼劇，或追什麼節目？','今年最開心的一件事是什麼？','你最喜歡去哪裡玩？','阿公阿媽做過的菜，你最想念哪一道？','你和今天在場的誰最像？','新的一年，你最想做什麼？','你小時候最黏家裡哪一位長輩？','你會講幾種話？教我一句。','過年你最喜歡玩什麼？','你放假的時候都在做什麼？','最近學了什麼新東西？','你手機裡最喜歡哪一張照片？','你最拿手的一首歌是什麼？','你記不記得我小時候的樣子？'];
function talk(){var g=gload();if(!g.tk||!g.tk.length)g.tk=shuf(TALK.map(function(_,i){return i;}));var i=g.tk.pop();save();return TALK[i];}
function gdraw(){var g=gload(),T=gt(),S=T||g,L=[];if(T)L=ton(T);else for(var i=1;i<=g.n;i++)L.push(i);var all=L.length,c=function(i){return S.cnt[i]||0;};
  L=shuf(L).sort(function(a,b){return c(a)-c(b);});var a=L[0],R=L.slice(1),lo=c(R[0]),P=R.filter(function(i){return c(i)<=lo+1;}),b=P[Math.floor(Math.random()*P.length)];
  if(all>2&&[a,b].sort().join()==S.last){var O=R.filter(function(i){return i!=b;});b=O[Math.floor(Math.random()*O.length)];}
  if(Math.random()<.5){var t=a;a=b;b=t;}
  S.last=[a,b].sort().join();GA={at:'roll',a:a,b:b,p:[],x:null,g:{}};var k=g.rel[a+'-'+b];if(!T&&k&&N[k.id])GA.x=k;save();}
/* 還差哪一組不知道誰比較大 */
function gask(){var T=gt(),r=T&&(TR.call(T,GA.a,GA.b).ask||TR.call(T,GA.b,GA.a).ask);return r||null;}
function dia(n,c){return'<span class="di '+(c||'')+'"><b>'+n+'</b></span>';}
function drawDuel(){var g=gload(),T=gt(),SC=T||g,G=GA,h='',ans=null,a=G.a,b=G.b,qa=null,cap=function(i){return'<span class="vn">'+dia(gno(i))+(T?'<small>'+(G.at=='roll'?'　':esc(tname(T,i)))+'</small>':'')+'</span>';},head=a?'<div class="vs">'+cap(a)+'<i>和</i>'+cap(b)+'</div>':'';
  if(G.at=='pick')h=pickHtml(g.T);
  else if(G.at=='solo'){var so=soloHtml(T,G);h=so[0];ans=so[1]?[0,so[1]]:null;qa=so[2];}
  else if(G.at=='set')h='<h2 style="margin-top:4px">抽兩個人互相叫</h2><p>除夕圍爐，全部親戚一起玩。每人記一個號碼，手機抽出兩位，互相叫對方，再聊一句，很少見面的親戚也會變熟。</p><div class="empty"><b>先建好關係圖</b><p>主持的人先把大家加進關係圖，只要說「他是誰的什麼人」。玩的時候在圖上點誰參加，抽到誰按一下就有答案。</p><button class="btn red wide" id="tn1" style="min-height:64px">去建關係圖</button></div><div class="empty"><b>直接抽，邊玩邊選關係</b><p>不用先準備，抽到兩位再選他們的關係。</p><button class="btn alt wide" id="q0">直接抽</button></div>';
  else if(G.at=='quick'){var played=Object.keys(g.cnt).length;
    h='<h2 style="margin-top:4px">直接抽</h2><p>大家先各記一個號碼，從 1 號開始，不用管輩分。</p><div class="empty" style="text-align:center"><p style="margin-top:0;font-weight:700">現場有幾個人？</p><div class="cnt"><button id="cm" aria-label="少一個"'+(g.n<=2?' disabled':'')+'>－</button><b id="cn">'+g.n+'</b><button id="cp" aria-label="多一個"'+(g.n>=30?' disabled':'')+'>＋</button></div><button class="btn red wide" id="gs" style="min-height:64px">'+(played?'接著抽':'開始抽')+'</button></div>'
     +'<div class="empty"><b>怎麼算分</b><p>國語、台語都講對：全對，2 分<br>只講對一種：對一半，1 分</p></div>'+(played?'<div class="row"><button class="btn alt" id="gr">看名次</button><button class="btn alt" id="gz">分數歸零，重新玩</button></div>':'');}
  else if(G.at=='roll')h='<p class="ask2" style="margin-top:4px">這次抽到…</p>'+head+'<div class="row" id="rr" style="visibility:hidden"><button class="btn alt" id="g0">重抽</button><button class="btn red" id="g1">就這兩位</button></div>'+(T?'<p class="sub" style="text-align:center;margin-top:8px"><button class="lnk" id="gt1" style="text-align:center">回去選人</button></p>':'');
  else if(G.at=='rel'){var r=gwho(G.p);h=head+'<p class="ask2">'+no(b)+'是 '+no(a)+'的誰？</p>'+gsteps(G.p,no(a))+(r.length?'<p class="sub" style="margin-top:12px">'+(r.length>1?'是哪一位？':'選好了就按：')+'</p>'+r.map(function(x,i){return'<button class="btn red wide" style="margin-top:8px" data-go1="'+i+'">'+(r.length>1?x.t:'就是'+x.t)+'</button>';}).join(''):'')+'<div class="row"><button class="btn alt" id="g0">算不出來，重抽</button></div><p class="sub" style="margin-top:8px;text-align:center">不知道是什麼關係？問一下在場的長輩。</p>';}
  else if(G.at=='sex')h=head+'<p class="ask2">'+no(a)+'是男生還是女生？</p><p class="sub" style="text-align:center">'+no(b)+'要怎麼叫他，男女不一樣。</p><div class="row"><button class="btn" data-gx="m">男生</button><button class="btn" data-gx="f">女生</button></div>';
  else if(G.at=='ask'&&T&&(qa=gask()))h=head+'<p class="ask2">先問一下，誰比較大？</p><div class="row">'+qa.map(function(i){return'<button class="btn" style="min-height:64px" data-ol="'+i+'">'+(T.P[i].no&&T.P[i].on?no(i)+' ':'')+esc(tname(T,i))+'</button>';}).join('')+'</div><p class="sub" style="text-align:center;margin-top:8px">只問這一次，以後就記得了。</p>';
  else if(G.at=='ask'&&T)h=head+'<p class="ask2">兩位請互相叫對方！</p><p class="sub" style="text-align:center">國語、台語都要講</p><div class="rq" id="gh1" hidden><span>'+gl(b)+'是 '+gl(a)+'的</span><b class="s">'+tpath(T,a,b)+'</b></div><div class="row"><button class="btn alt" id="gh">給提示：什麼關係</button><button class="btn red" id="g2" style="min-height:64px">看答案</button></div>';
  else if(G.at=='ask')h=head+'<div class="rq"><span>'+no(b)+'是 '+no(a)+'的</span><b class="s">'+G.x.t+'</b></div><p class="ask2">兩位請互相叫對方！</p><p class="sub" style="text-align:center">國語、台語都要講</p><div class="row"><button class="btn red wide" id="g2" style="min-height:64px">看答案</button></div><div style="text-align:center"><button class="lnk" id="g3" style="text-align:center">關係選錯了，重選</button></div>';
  else if(G.at=='ans'){if(T){var a1=tblock(T,a,b),a2=tblock(T,b,a);ans=[a1[0]+a2[0],a1[1].concat(a2[1])];}else ans=mutual(G.x,no(a),no(b),g.sex[a]||'');h=head+ans[0]+'<h2>講對了嗎？</h2>'+[a,b].map(function(i){return'<div class="gs"><b>'+gl(i)+'</b><div class="chips">'+[[2,'全對'],[1,'對一半'],[0,'再練練']].map(function(s){return'<button data-gp="'+i+'" data-v="'+s[0]+'" aria-pressed="'+(G.g[i]===s[0])+'">'+s[1]+'</button>';}).join('')+'</div></div>';}).join('')+'<div class="talk"><span class="sub">'+no(a)+'問 '+no(b)+'一句</span><b>'+G.tk+'</b></div><div class="row"><button class="btn red" id="g4" style="min-height:64px">抽下一組</button><button class="btn alt" id="gr">看名次</button></div>';}
  else if(G.at=='rank'){var L=(T?TR.ids(T):Array.apply(null,{length:g.n}).map(function(_,i){return i+1;})).filter(function(i){return SC.cnt[i]&&(!T||T.P[i].no);});L.sort(function(x,y){return(SC.sc[y]||0)-(SC.sc[x]||0)||(SC.cnt[x]-SC.cnt[y])||x-y;});var pl=0,pv=null;
    h='<h2 style="margin-top:4px">現在的名次</h2>'+(L.length?'<div class="list">'+L.map(function(i,k){var s=SC.sc[i]||0;if(s!==pv){pl=k+1;pv=s;}return'<div class="rk1">'+(pl<4&&s?dia(pl,'sm1'):'<span class="pl1">'+pl+'</span>')+'<b>'+gl(i)+'</b><span>'+s+' 分<small>抽到 '+SC.cnt[i]+' 次</small></span></div>';}).join('')+'</div>':'<p>還沒有分數。</p>')+'<div class="row"><button class="btn red" id="g4">繼續抽</button>'+(T?'<button class="btn alt" id="gz">分數歸零</button><button class="btn alt" id="gt1">回去選人</button>':'')+'</div>';}
  $('#v-quiz').innerHTML=h+'<p style="text-align:center"><button class="lnk" id="px">不玩了</button></p>';$('#px').onclick=quitGame;
  function to(s){G.at=s;if(s=='ans'&&!G.tk)G.tk=talk();drawDuel();window.scrollTo(0,0);}
  function next(){stop();gdraw();drawDuel();window.scrollTo(0,0);}
  function ready(){if(T)return to('ask');var k=BACK[G.x.id];if(!G.x.f&&k&&String(k[1])+String(zhBack(G.x.id,[].concat(k[1])[0],'m'))!=String(k[2])+String(zhBack(G.x.id,[].concat(k[2])[0],'f'))&&!g.sex[a])to('sex');else to('ask');}
  if($('#cm')){var ch=function(d){return function(){g.n=Math.max(2,Math.min(30,g.n+d));save();$('#cn').textContent=g.n;$('#cm').disabled=g.n<=2;$('#cp').disabled=g.n>=30;};};$('#cm').onclick=ch(-1);$('#cp').onclick=ch(1);}
  if($('#gs'))$('#gs').onclick=next;if($('#g0'))$('#g0').onclick=next;
  if($('#gz'))$('#gz').onclick=function(){if(T){T.sc={};T.cnt={};T.last='';G.at='pick';}else mem.game={n:g.n,sex:{},rel:{},sc:{},cnt:{},last:'',T:g.T};save();drawDuel();toast('分數歸零了。');};
  if($('#g1'))$('#g1').onclick=function(){if(G.x||T)ready();else to('rel');};
  gbind(G.p||[],drawDuel);
  $$('[data-go1]').forEach(function(q){q.onclick=function(){G.x=gwho(G.p)[+q.dataset.go1];g.rel[a+'-'+b]=G.x;save();ready();};});
  $$('[data-gx]').forEach(function(q){q.onclick=function(){g.sex[a]=q.dataset.gx;save();to('ask');};});
  if($('#g2'))$('#g2').onclick=function(){to('ans');};if($('#g3'))$('#g3').onclick=function(){delete g.rel[a+'-'+b];G.x=null;G.p=[];to('rel');};
  $$('[data-gp]').forEach(function(q){q.onclick=function(){var i=+q.dataset.gp,v=+q.dataset.v;if(G.g[i]==null)SC.cnt[i]=(SC.cnt[i]||0)+1;SC.sc[i]=(SC.sc[i]||0)-(G.g[i]||0)+v;G.g[i]=v;save();$$('[data-gp="'+i+'"]').forEach(function(z){z.setAttribute('aria-pressed',z==q);});};});
  if($('#g4'))$('#g4').onclick=function(){if(G.at=='ans'&&(G.g[a]==null||G.g[b]==null)&&!G.sk){G.sk=1;toast('還有人沒打分數。不打也可以，再按一次就抽下一組。');return;}next();};
  if($('#gr'))$('#gr').onclick=function(){to('rank');};
  if(G.at=='pick')pickBind(g.T,G.sc);
  if($('#tn1'))$('#tn1').onclick=function(){GB=1;go('tree');};
  if($('#q0'))$('#q0').onclick=function(){g.m='q';save();to('quick');};
  if($('#gt1'))$('#gt1').onclick=function(){stop();to('pick');};
  if($('#gh'))$('#gh').onclick=function(){$('#gh1').hidden=false;this.disabled=true;this.style.opacity=.4;};
  if($('#so'))$('#so').onclick=function(){G.open=true;drawDuel();$('.s3').scrollIntoView({block:'nearest'});};
  $$('[data-sv]').forEach(function(q){q.onclick=function(){stop();G.r[G.L[G.k]]=+q.dataset.sv;G.k++;G.open=false;drawDuel();window.scrollTo(0,0);};});
  if($('#sn'))$('#sn').onclick=soloDlg;if($('#sw'))$('#sw').onclick=function(){tall(G.w);};
  $$('[data-ol]').forEach(function(q){q.onclick=function(){TR.setOld(T,qa[0],qa[1],+q.dataset.ol);save();drawDuel();};});
  if(ans)gplay(ans[1]);
  if(G.at=='roll'){var D=$$('.vs .di b'),t=0,fast=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,iv=setInterval(function(){if(!D[0]||!document.contains(D[0]))return clearInterval(iv);t++;if(fast||t>13){clearInterval(iv);D[0].textContent=gno(a);D[1].textContent=gno(b);var h2=$('#v-quiz .ask2');h2.textContent=no(a)+'、'+no(b)+'！';if(T)$$('.vn small').forEach(function(e,i){e.textContent=tname(T,i?b:a);});$('#rr').style.visibility='';return;}var rn=function(){if(!T)return 1+Math.floor(Math.random()*g.n);var q=ton(T);return T.P[q[Math.floor(Math.random()*q.length)]].no;};D[0].textContent=rn();D[1].textContent=rn();},75);}}
function drawQuizHome(){Q=PT=RG=GA=null;var n=allKin().length,bs=load().set.best,z=lg()=='zh';
  function lv(id,t,s,dis){return'<button class="lv" data-lv="'+id+'"'+(dis?' disabled':'')+'><b>'+t+'</b><span class="sub">'+s+(bs[id]!=null?'<br>最好成績 '+bs[id]+' 題':'')+'</span></button>';}
  $('#v-quiz').innerHTML='<h2 style="margin-top:4px">大家一起猜</h2><p class="sub">全家圍著一支手機玩，按一下看答案。</p><div class="pt2"><button id="gm1" class="g"><u>圍爐遊戲</u><b>1 和 5</b><span>兩人互相叫</span></button><button id="gm2" class="g"><u>媽媽的</u><b>弟弟</b><span>猜稱呼</span></button><button data-pt="zt"><u>國語</u><b>嬸嬸</b><span>猜台語</span></button><button data-pt="tz"><u>台語</u><b>姨婆</b><span>猜國語</span></button></div>'
    +'<h2>自己考自己</h2><p class="sub">一次 10 題，考'+(z?'國語':'台語')+'怎麼叫。</p>'+lv('easy','簡單',z?'伯伯、姑姑、舅媽、姨丈……':'阿公、阿伯、阿姨、阿嫂……')+lv('hard','挑戰',z?'嬸婆、姑丈公、連襟、親家母……':'妗婆、大官、新婦、親家……')+lv('mine','考我們家的人',n<3?'先在「關係圖」或「我家的人」加 3 位以上就能玩':'用你們自己家的照片出題',n<3);
  $$('[data-lv]').forEach(function(b){b.onclick=function(){startQuiz(b.dataset.lv);};});
  $('#gm1').onclick=duel;$('#gm2').onclick=function(){relGame(false);};
  $$('[data-pt]').forEach(function(b){b.onclick=function(){party(b.dataset.pt);};});}
/* 大家一起猜：手機念一種，大家猜另一種。同一個說法有好幾種答案時一起列出來 */
var PEASY=['FF','FM','MF','MM','FOB','FOBW','FYB','FYBW','FS','FSH','MB','MBW','MS','MSH','OB','OBW','OS','OSH','YB','YS'],
 PHARD=['ATM','ATF','FF_ob','FF_obw','FF_yb','FF_ybw','FF_si','FF_sih','FM_br','FM_brw','FM_si','FM_sih','HF','HM','WF','WM','HOB','HYB','HOS','HYS','WYB','WOSH','H','W','YBW','YSH','TB1','PS1','TB2','PS2','S','D','SW','DH','NB','NG','NSB','GS','GD','GGS','CF','CM','KF','KM'];
function pp(id){var p=N[id];return PHARD.indexOf(id)>=0&&p.ref?[p.ref,p.zh]:[mainTerm(p),zhName(id)];}
function pdeck(dir,hard){var g={},K=[];(hard?PEASY.concat(PHARD):PEASY).forEach(function(id){var a=pp(id),q=dir=='zt'?a[1]:a[0],r=dir=='zt'?a[0]:a[1];if(!g[q]){g[q]={q:q,a:[],w:[]};K.push(q);}if(g[q].a.indexOf(r)<0)g[q].a.push(r);g[q].w.push(N[id].who);});return shuf(K.map(function(k){return g[k];}));}
function party(dir){PT={dir:dir,hard:PT?PT.hard:false,i:0,open:false};PT.d=pdeck(dir,PT.hard);drawParty(1);window.scrollTo(0,0);}
function pface(w,small){return'<button class="'+(small?'chun ans':'chun')+'" data-play="'+w.s+'"><span class="lab"><i>'+w.l+'</i></span><span class="big l'+Math.min(5,w.h.length)+'">'+w.h+'</span>'+w.r+'<span class="hear">'+SPK+'再聽一次</span></button>';}
function drawParty(say){var P=PT,c=P.d[P.i],zt=P.dir=='zt',q=zt?zhW(c.q):twW(c.q),A=c.a.map(function(x){return zt?twW(x):zhW(x);});
  $('#v-quiz').innerHTML='<div class="chips"><button data-ph="0" aria-pressed="'+!P.hard+'">常見的</button><button data-ph="1" aria-pressed="'+!!P.hard+'">全部都來</button></div>'+pface(q)
    +(P.open?'<p class="sub" style="text-align:center;margin-top:12px">'+(A.length>1?A[0].l+'有 '+A.length+' 種叫法，看是哪一位：':'答案')+'</p>'+A.map(function(w){return pface(w,1);}).join('')+'<p class="sub" style="text-align:center;margin-top:8px">'+c.w.join('<br>')+'</p>'
      :'<p class="ask2">'+A[0].l+'怎麼叫？</p><p class="sub" id="ht" style="text-align:center" hidden>'+c.w.join('<br>')+'</p>')
    +'<div class="row">'+(P.open?'<button class="btn red" id="pn" style="min-height:64px">下一題</button>':'<button class="btn alt" id="hb">給提示</button><button class="btn red" id="po" style="min-height:64px">看答案</button>')+'</div><p style="text-align:center"><button class="lnk" id="px">不玩了</button></p>';
  var F=$$('#v-quiz .chun');
  $$('[data-ph]').forEach(function(b){b.onclick=function(){P.hard=b.dataset.ph=='1';party(P.dir);};});
  if($('#hb'))$('#hb').onclick=function(){$('#ht').hidden=false;this.disabled=true;this.style.opacity=.4;};
  if($('#po'))$('#po').onclick=function(){P.open=true;drawParty();var G=$$('#v-quiz .chun');seq(A.map(function(w){return{id:w.s,gap:500};}),G[1]);$('#pn').scrollIntoView({block:'nearest'});};
  if($('#pn'))$('#pn').onclick=function(){P.open=false;P.i++;if(P.i>=P.d.length){P.i=0;P.d=pdeck(P.dir,P.hard);toast('全部猜完一輪了，重新洗牌。');}drawParty(1);window.scrollTo(0,0);};
  $('#px').onclick=function(){stop();drawQuizHome();window.scrollTo(0,0);};
  if(say)play(q.s,F[0]);}
function startQuiz(lv){
  var qs=[],used={},pool=lv=='hard'?HARD:EASY;
  if(lv=='mine')shuf(allKin()).forEach(function(k){if(qs.length<10)qs.push({p:k.p,a:lg()=='zh'?kinZh(k):rankTerm(k.p,k.r),k:k});});
  else shuf(pool).forEach(function(p){var a=qTerm(p,lv);if(qs.length<10&&!used[a]){used[a]=1;qs.push({p:p,a:a,ear:qs.length%3==2,ref:!N[p].call||(lv=='hard'&&!!N[p].ref)});}});
  qs=shuf(qs);qs.forEach(function(q){var s={},o=[{p:q.p,a:q.a}];s[q.a]=1;s[qw(q.a).h]=1;
    shuf(lv=='mine'?EASY.concat(HARD.slice(0,8)):pool).forEach(function(p){var a=qTerm(p,lv);if(o.length<3&&!s[a]&&!s[qw(a).h]){s[a]=1;s[qw(a).h]=1;o.push({p:p,a:a});}});q.o=shuf(o);});
  Q={q:qs,i:0,r:[],lv:lv};drawQuiz();window.scrollTo(0,0);
}
function drawQuiz(){
  var q=Q.q[Q.i],p=N[q.p],nn=Q.q.length,h='<div class="dots" role="img" aria-label="第 '+(Q.i+1)+' 題，共 '+nn+' 題">'+Q.q.map(function(_,i){return'<i class="'+(Q.r[i]==null?'':Q.r[i]?'g':'r')+'"></i>';}).join('')+'</div><div class="q">';
  if(q.ear)h+='<p class="ask">聽聽看，這是在說誰？</p><button class="btn red ear" data-play="'+qw(q.a).s+'" id="ear">'+SPK+'聽'+qw(q.a).l+'</button>'+q.o.map(function(o,i){return'<button class="opt" data-o="'+i+'"><b class="pl">'+N[o.p].who+'</b>'+(lg()=='tw'?'<span>'+zhName(o.p)+'</span>':'')+'</button>';}).join('');
  else h+=(q.k&&q.k.img?'<div class="qp ph" style="background-image:url('+fileUrl(q.k.img)+')"></div>':'')+'<p class="ask">'+(q.k&&q.k.n?esc(q.k.n)+'<br><span class="sub">'+kinWho(q.k)+'</span><br>':(q.k?kinWho(q.k):p.who)+'，<br>')+qw(q.a).l+'怎麼'+(q.ref?'說':'叫')+'？</p>'+q.o.map(function(o,i){var t=qw(o.a);return'<button class="opt" data-o="'+i+'"><b>'+t.h+'</b><span>'+t.r1+'</span></button>';}).join('');
  $('#v-quiz').innerHTML=h+'<div id="fb" role="status"></div></div><p style="text-align:center"><button class="lnk" id="qx">不玩了</button></p>';
  $('#qx').onclick=function(){stop();drawQuizHome();};
  $$('#v-quiz .opt').forEach(function(b){b.onclick=function(){answer(b);};});
}
function answer(b){
  var q=Q.q[Q.i];if(Q.r[Q.i]!=null)return;var ok=q.o[+b.dataset.o].a==q.a,t=qw(q.a),end=Q.i==Q.q.length-1;Q.r[Q.i]=ok;
  $$('#v-quiz .opt').forEach(function(x){if(q.o[+x.dataset.o].a==q.a)x.classList.add('ok');else if(x==b)x.classList.add('no');x.disabled=true;});
  $$('.dots i')[Q.i].className=ok?'g':'r';
  $('#fb').innerHTML='<p style="font-size:2.2rem;font-weight:700">'+(ok?'答對了！':'是「'+t.h+'」，跟著念一次。')+'</p>'+qBoth(q)+'<button class="btn wide" id="nx">'+(end?'看結果':'下一題')+'</button>';
  play(t.s);$('#nx').onclick=next;$('#nx').scrollIntoView({block:'center'});
}
function next(){
  if(Q.i<Q.q.length-1){Q.i++;drawQuiz();window.scrollTo(0,0);if(Q.q[Q.i].ear)play(qw(Q.q[Q.i].a).s,$('#ear'));return;}
  var n=Q.r.filter(Boolean).length,all=Q.q.length,lv=Q.lv,miss=Q.q.filter(function(q,i){return!Q.r[i];}),bs=load().set.best,rec=bs[lv]==null||n>bs[lv];if(rec){bs[lv]=n;save();}
  var r=n/all,ti=r==1?'全部叫對，長輩最愛':r>=.8?'過年回家不用怕':r>=.5?'再聽幾次就會了':'先存小抄再出門';
  $('#v-quiz').innerHTML='<div class="q"><p class="sub">答對</p><div class="score">'+n+'／'+all+'</div><p style="font-size:2.3rem;font-weight:700">'+ti+'</p><div class="row"><button class="btn red" id="sq">傳給家人</button><button class="btn" id="ag">再玩一次</button></div>'+(miss.length?'<h2 style="font-size:2.1rem">這幾個再聽一次</h2>'+miss.map(function(q){return'<p><span class="sub">'+(q.k?kinWho(q.k):N[q.p].who)+'</span>'+qBoth(q)+'</p>';}).join(''):'')+'<button class="lnk" id="qh" style="width:100%;text-align:center">換一種玩法</button></div>';window.scrollTo(0,0);
  var ask=N[(miss[0]||Q.q[0]).p].who;
  $('#sq').onclick=function(){pic(C.score({l:lg()=='zh'?'國語':'台語',n:n,all:all,title:ti,q:ask}),'我的成績','親戚稱呼考驗，我答對 '+n+'／'+all+' 題，換你試試：');};$('#ag').onclick=function(){startQuiz(lv);};$('#qh').onclick=drawQuizHome;
}
/* ── 設定 ── */
function settings(){var s=load().set;function ch(k,o){return'<div class="chips">'+o.map(function(x){return'<button data-set="'+k+'" data-val="'+x[0]+'" aria-pressed="'+(String(s[k])==x[0])+'" style="background-color:'+(String(s[k])==x[0]?'':'var(--mint)')+'">'+x[1]+'</button>';}).join('')+'</div>';}
  dlg('<div id="setbox"><h2>設定</h2><div class="f">字的大小</div>'+ch('fs',[['1','大'],['1.15','特大'],['1.3','超大']])+'<div class="f">怎麼標讀音</div>'+ch('py',[['both','注音和台羅'],['zy','只要注音'],['tl','只要台羅']])+'<p class="hint">注音只是接近的讀法，ⁿ 是帶鼻音，聽發音最準。</p><div class="f">先念哪一種、放大哪一種</div>'+ch('lg',[['tw','台語'],['zh','國語']])+'<p class="hint">兩種都會列出來，都可以按來聽。</p><div class="f">您是</div>'+ch('sex',[['m','男生'],['f','女生']])+'<p class="hint">用來告訴您「他怎麼叫您」。</p>'
   +'<div class="f">關於</div><p class="hint">照片、名字、錄音、全家關係只存在這支手機，不會傳出去，我們也看不到。'+(APP?'這個 App 沒有上網的權限。':'')+'</p><p class="hint">國語發音是 AI 合成語音，使用聯發科 BreezyVoice 模型（Apache-2.0）。台語發音是 AI 合成語音，使用「台灣媠聲」語料（王秀容女士錄音，CC BY-SA 4.0）訓練的模型，本 App 的音檔同樣以 CC BY-SA 4.0 釋出。用字和讀音參考教育部《臺灣台語常用詞辭典》。親等依民法。</p><p class="hint">各地腔調和叫法不太一樣，以您家長輩的叫法為準。</p>'
   +(APP?'<div class="row"><button class="btn alt" data-share="1">把網頁版傳給沒裝的家人</button></div>':'')+'<div class="row"><button class="btn" data-x="1">好了</button></div></div>');}
function setOpt(k,v){var s=load().set;s[k]=k=='fs'?+v:v;save();fs();var y=$('.dlg').scrollTop;settings();$('.dlg').scrollTop=y;var w=view;if(w=='find')drawFind();if(w=='home')drawHome();if(w=='sheet')drawSheet();if(w=='wish')drawWish();if(w=='quiz'&&!Q&&!PT&&!RG&&!GA)drawQuizHome();}
function fs(){document.documentElement.style.setProperty('--f',load().set.fs||1);}
/* ── 開始 ── */
load();fs();
$('#foot').innerHTML=APP?'':'<p>各地腔調和叫法不太一樣，<b>以您家長輩的叫法為準</b>。發現哪裡不對，歡迎<a href="../index.html">跟我們聯絡</a>。</p><p>照片和名字只存在您這支手機，不會傳出去，我們也看不到。</p><p>國語發音是 AI 合成語音，使用聯發科 BreezyVoice 模型。台語發音是 AI 合成語音，使用「台灣媠聲」語料（王秀容女士錄音）訓練的模型；本頁台語音檔以 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant">CC BY-SA 4.0</a> 釋出。用字和讀音參考教育部《臺灣台語常用詞辭典》。</p><p>平安祈福工作室製作，免費、沒有廣告。<a href="../join.html">我們還有給長輩和家人的手機 App，歡迎幫忙試用</a></p>';
var ua=navigator.userAgent;if(!APP&&/\bLine\/|FBAN|FBAV|Instagram/i.test(ua)){var w=$('#inapp');w.hidden=false;w.innerHTML='您是從 LINE 或臉書打開的。聽發音沒問題；想存「我家的人」，請先改用手機的瀏覽器打開，存的人才不會不見。'+(/\bLine\//i.test(ua)?'<br><a href="'+SHARE+'" style="color:var(--green);font-weight:700;display:inline-block;padding:10px 0">用瀏覽器打開</a>':'');}
go('find');
if(APP){
  try{var F=JSON.parse(B.listPhotos()),use={},dr=localStorage.getItem('qinqi_draft')||'';load().kin.forEach(function(k){use[k.img]=use[k.rec]=1;});F.forEach(function(n){if(!use[n]&&dr.indexOf(n)<0)B.deletePhoto(n);});}catch(e){}
  if(!load().set.seen){load().set.seen=1;save();dlg('<h2>過年回家，這位怎麼叫？</h2><p>按一下關係，國語、台語都念給您聽。</p><p class="sub">家裡平常講：</p><div class="chips"><button data-lx="tw" aria-pressed="true">台語</button><button data-lx="zh">國語</button></div><p class="sub">您是：</p><div class="chips"><button data-sx="m" class="big1">男生</button><button data-sx="f">女生</button></div><p class="hint">用來告訴您「他怎麼叫您」，不說也可以。</p><div class="row"><button class="btn" data-x="1">開始</button></div>');
    $$('[data-lx]').forEach(function(b){if(b.dataset.lx!='tw')b.style.backgroundColor='var(--mint)';b.onclick=function(){load().set.lg=b.dataset.lx;save();$$('[data-lx]').forEach(function(x){var on=x==b;x.setAttribute('aria-pressed',on);x.style.backgroundColor=on?'':'var(--mint)';});};});
    $$('[data-sx]').forEach(function(b){b.style.backgroundColor='var(--mint)';b.onclick=function(){load().set.sex=b.dataset.sx;save();$$('[data-sx]').forEach(function(x){var on=x==b;x.setAttribute('aria-pressed',on);x.style.backgroundColor=on?'':'var(--mint)';});};});}
  B.ready();
}
})();
