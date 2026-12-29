(function(){
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
var B=window.AndroidBridge||null,VER='0.10.0';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* ── 存檔 ── */
var D;function fresh(){return{v:1,set:{say:1,rate:1,fs:1,pre:'side11',c:null,wait:1},G:null,M:null,H:[],R:[]};}
function load(){try{D=JSON.parse(localStorage.getItem('pickle1'));}catch(e){}if(!D||D.v!=1||!D.set)D=fresh();var f=fresh();Object.keys(f.set).forEach(function(k){if(D.set[k]===undefined)D.set[k]=f.set[k];});D.H=D.H||[];D.R=D.R||[];}
function save(){try{localStorage.setItem('pickle1',JSON.stringify(D));}catch(e){}}
load();document.documentElement.style.setProperty('--fs',D.set.fs);
/* ── 計分方式 ── */
var PRE={side11:['發球得分 11 分','只有發球方能得分，贏 2 分。球聚最常見',{dbl:true,mode:'side',to:11,by:2,fz:0,bo:1}],
 rally15:['每球得分 15 分','每一球都有人得分，時間好抓',{dbl:true,mode:'rally',to:15,by:2,fz:0,bo:1}],
 rally21:['每球得分 21 分','每一球都有人得分，贏 2 分',{dbl:true,mode:'rally',to:21,by:2,fz:0,bo:1}],
 fix21:['固定站位 21 分','左右位置不換；先到 21 就贏，最後一分要自己發球。國內有聯賽這樣打',{dbl:true,mode:'fix',to:21,by:1,fz:1,bo:1}],
 my:['自己設定','',null]};
function cfg(){var s=D.set;if(s.pre=='my'&&s.c)return JSON.parse(JSON.stringify(s.c));return JSON.parse(JSON.stringify((PRE[s.pre]||PRE.side11)[2]||PRE.side11[2]));}
function cfgText(c){return({side:'發球得分',rally:'每球得分',fix:'每球得分、固定站位'})[c.mode]+' '+c.to+' 分'+(c.by==1?'，先到就贏':'')+(c.bo>1?'，三局兩勝':'')+(c.dbl?'':'，單打');}
/* ── 說話 ── */
var N0='零一二三四五六七八九';function zn(n){if(L10.lang!=='zh')return String(n);return n<10?N0[n]:n<20?'十'+(n%10?N0[n%10]:''):N0[Math.floor(n/10)]+'十'+(n%10?N0[n%10]:'');}
var noTts=false;
function say(t,force){if(!D.set.say&&!force)return;if(B&&B.speak){B.speak(t,D.set.rate);return;}if(window.speechSynthesis){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang=L10.locale;u.rate=D.set.rate;speechSynthesis.speak(u);}catch(e){}}}
window.__tts=function(){if(!noTts){noTts=true;toast('手機沒有中文語音，先看畫面上的字。可到手機設定搜尋「文字轉語音」下載。');}};
function hush(){if(B&&B.stopSpeak)B.stopSpeak();else if(window.speechSynthesis)speechSynthesis.cancel();}
/* ── 提示、對話框 ── */
var tt=0;function toast(m,b,f){var t=$('#toast');clearTimeout(tt);t.innerHTML='<span>'+esc(m)+'</span>'+(b?'<button id="tb1">'+b+'</button>':'');t.hidden=false;if(b)$('#tb1').onclick=function(){t.hidden=true;f();};tt=setTimeout(function(){t.hidden=true;},b?7000:3200);}
var onX=null;function dlg(h,x){$('#dlg').innerHTML='<div class="dlg"><div class="box" role="dialog" aria-modal="true">'+h+'</div></div>';onX=x||null;document.body.style.overflow='hidden';$('.dlg').scrollTop=0;}
function closeDlg(){$('#dlg').innerHTML='';if(!$('#ov').innerHTML)document.body.style.overflow='';var f=onX;onX=null;if(f)f();}
function on(s,f,r){$$(s,r).forEach(function(b){b.onclick=function(){f(b.dataset,b);};});}
/* ── 換頁 ── */
var view='g';
function go(v){view=v;if(!$('#tb1'))$('#toast').hidden=true;['g','s','h','r'].forEach(function(x){$('#v-'+x).hidden=x!=v;});$$('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v==v);});$('#tt').textContent={g:'排場',s:'計分',h:'戰績',r:'規則小抄'}[v];({g:dG,s:dS,h:dH,r:dR})[v]();window.scrollTo(0,0);}
on('nav button',function(d){go(d.v);});
window.__back=function(){if($('.dlg')){closeDlg();return true;}if($('.big')){closeBig();return true;}if($('.bd')){leave();return true;}if(view!='g'){go('g');return true;}return false;};
window.__stop=function(){hush();};window.__resume=function(){if($('.bd')||$('.big'))awake(1);if(view=='g'&&!$('.dlg')&&D.G&&D.G.on)dG();};
function awake(o){if(B&&B.setShow)B.setShow(!!o,false);}
/* ── 共用小東西 ── */
function nm(i){var p=D.G&&PB.P(D.G,i);return p?p.n:'？';}
function nms(t){return t.map(nm);}
function lv(n){return'<span class="lv" role="img" aria-label="'+['','新手','一般','很強'][n]+'">'+[1,2,3].map(function(k){return'<i class="'+(k<=n?'on':'')+'"></i>';}).join('')+'</span>';}
function min(t){return Math.max(0,Math.floor((Date.now()-t)/60000));}
function day(t){var d=new Date(t);if(L10.lang!=='zh')return d.toLocaleDateString(L10.locale,{month:'short',day:'numeric',weekday:'short'});return(d.getMonth()+1)+'/'+d.getDate()+'（'+'日一二三四五六'[d.getDay()]+'）';}
/* ══ 排場 ══ */
var EX='週六匹克球 14:00\n1. 小明\n2. 阿華 3.5\n3. 美玲+1\n4. 阿德';
function dG(){var G=D.G,v=$('#v-g');if(!G)return dNew(v);if(!G.on)return dSet(v);dPlay(v);}
function dNew(v){v.innerHTML='<div class="card"><h3>今天誰來打？</h3><p class="sub sm">把 LINE 群組的接龍整串貼上來，會自動挑出名字。也可以自己打，一行一位。</p><textarea id="ls" placeholder="'+esc(EX)+'" style="margin-top:10px"></textarea><button class="btn wide" id="mk" style="margin-top:10px">建立名單</button></div>'
  +(D.R.length?'<div class="card"><h3>上次的名單</h3><p class="sub sm">'+esc(D.R.map(function(p){return p.n;}).join(JN))+'</p><button class="btn alt wide" id="ag" style="margin-top:10px">用這份名單</button></div>':'')
  +'<div class="card"><h3>只有四個人？</h3><p class="sub sm">不用排場，直接計分就好。</p><button class="btn alt wide" id="ds" style="margin-top:10px">直接計分</button></div>';
  $('#mk').onclick=function(){var r=PB.parse($('#ls').value);if(!r.L.length)return toast('還沒看到名字。一行打一位就可以。');var G=PB.newG();r.L.forEach(function(p){PB.add(G,p.n,p.lv);});G.wl=r.wl;D.G=G;save();dG();window.scrollTo(0,0);};
  if($('#ag'))$('#ag').onclick=function(){var G=PB.newG();D.R.forEach(function(p){PB.add(G,p.n,p.lv);});D.G=G;save();dG();window.scrollTo(0,0);};
  $('#ds').onclick=function(){go('s');};}
function dSet(v){var G=D.G,n=G.P.length;
  v.innerHTML='<h2 style="margin-top:4px">名單，共 '+n+' 位</h2>'+(G.wl?'<p class="hint">候補的 '+G.wl+' 位沒有加進來，要加請按「＋ 加人」。</p>':'')+'<p class="sub sm">圓點是程度，排隊友時會平均。點名字可以改。</p><div class="pl" style="margin-top:8px">'+G.P.map(function(p){return'<button data-p="'+p.id+'"><b>'+esc(p.n)+'</b>'+lv(p.lv)+'</button>';}).join('')+'</div><div class="row"><button class="btn alt" id="ad">＋ 加人</button><button class="btn red" id="cl">名單重來</button></div>'
   +rules(G)+'<button class="btn go wide" id="st" style="margin-top:20px;min-height:62px;font-size:1.2rem"'+(n<4?' disabled':'')+'>'+(n<4?'至少要 4 位':'開始排場')+'</button>';
  bindRules(G,function(){dSet(v);});on('[data-p]',function(d){pDlg(+d.p);},v);$('#ad').onclick=addDlg;$('#cl').onclick=function(){sure('名單要重來嗎？','清掉重來',function(){D.G=null;save();dG();});};
  $('#st').onclick=function(){G.on=1;G.t0=Date.now();D.R=G.P.map(function(p){return{n:p.n,lv:p.lv};});var f=PB.fill(G);save();dG();window.scrollTo(0,0);callUp(f);};}
function rules(G){return'<h2>幾面場地</h2><div class="chips st">'+[1,2,3,4,5,6].map(function(k){return'<button data-c="'+k+'" aria-pressed="'+(G.C.length==k)+'" style="min-width:48px">'+k+'</button>';}).join('')+'</div>'
  +'<h2>打完一場怎麼換</h2><div class="chips st"><button data-ru="all" aria-pressed="'+(G.rule=='all')+'">四位都下場</button><button data-ru="stay" aria-pressed="'+(G.rule=='stay')+'">贏的留下</button></div><p class="sub sm" style="margin-top:6px">'+(G.rule=='all'?'最公平，等最久的先上。':'贏的那一隊接著打，最多連打兩場。')+'</p>'
  +'<h2>怎麼分隊</h2><div class="chips st"><button data-lm="even" aria-pressed="'+(G.lvm=='even')+'">強弱互搭</button><button data-lm="near" aria-pressed="'+(G.lvm=='near')+'">程度相近的一起</button></div>';}
function bindRules(G,f){var r=function(){G.nx=null;save();f();};on('[data-c]',function(d){var k=+d.c;if(G.C.slice(k).some(function(c){return c.m;}))return toast('後面的場地還在打，打完再減。');while(G.C.length<k)G.C.push({m:null});G.C.length=k;r();});on('[data-ru]',function(d){G.rule=d.ru;r();});on('[data-lm]',function(d){G.lvm=d.lm;r();});}
function pre(i){return D.G.C.length>1?zn(i+1)+'號場地，':'';}
/* 叫人上場 */
function callUp(L){if(!L.length)return;say(L10.f('{0}，請上場。',L.map(function(i){var m=D.G.C[i].m;return m?(D.G.C.length>1?L10.f('{0}號場地，',zn(i+1))+(L10.lang==='zh'||L10.lang==='ja'?'':' '):'')+L10.f('{0}，對，{1}',names(nms(m.a)),names(nms(m.b))):'';}).filter(Boolean).join(L10.lang==='zh'||L10.lang==='ja'?'。':'. ')));}
function team(t){return nms(t).map(function(x){return'<span class="nw">'+esc(x)+'</span>';}).join('<i>＋</i>');}
function dPlay(v){var G=D.G,B2=PB.busy(G),W=PB.wait(G),pl=G.C.some(function(c){return c.m;}),nx=PB.plan(G),emp=G.C.filter(function(c){return!c.m;}).length,L=W.slice().sort(function(a,b){return a.z-b.z||PB.eff(a)-PB.eff(b);});save();
  var h=G.C.map(function(c,i){var m=c.m,t=(G.C.length>1?(i+1)+' 號場地':'場上');if(!m)return'<div class="ct no"><div class="hd">'+t+'<span>空的</span></div><div class="row" style="padding-top:10px"><button class="btn" data-fl="'+i+'"'+(W.length<4?' disabled':'')+'>'+(W.length<4?'人不夠，等別場打完':'排一組上場')+'</button></div></div>';
    var on=D.M&&D.M.c==i&&D.M.k==m.k;
    return'<div class="ct"><div class="hd">'+t+'<span'+(on?'':' data-mn')+'>'+(on?'計分中 '+D.M.S.sc.join('：'):min(m.t0)?'打了 '+min(m.t0)+' 分鐘':'剛上場')+(m.s?'，連打':'')+'</span></div><div class="fl"><div class="t">'+m.a.map(function(x){return'<button data-sw="'+i+'" data-x="'+x+'">'+esc(nm(x))+'</button>';}).join('')+'</div><div class="k"></div><div class="t">'+m.b.map(function(x){return'<button data-sw="'+i+'" data-x="'+x+'">'+esc(nm(x))+'</button>';}).join('')+'</div></div><div class="row"><button class="btn alt" data-sc="'+i+'">'+(on?'繼續計分':'計分')+'</button><button class="btn go" data-dn="'+i+'">打完了</button></div></div>';}).join('');
  if(emp>1&&W.length>=8)h+='<button class="btn go wide" id="fa" style="margin-top:12px;min-height:60px">空的場地一起排</button>';
  if(nx&&pl)h+='<div class="next"><div class="sm" style="font-weight:800">下一組先準備</div><div class="v">'+team(nx.a)+'<i>對</i>'+team(nx.b)+'</div>'+(nx.a.concat(nx.b).some(function(x){return B2[x];})?'<p class="sm">'+esc(nx.a.concat(nx.b).filter(function(x){return B2[x];}).map(nm).join(JN))+'現在在場上，打完接著打。</p>':'')+'<div class="row" style="margin-top:6px"><button class="btn" id="nc">叫他們準備</button><button class="btn alt" id="nr">換一組</button></div></div>';
  h+='<h2>等待中 '+W.length+' 位</h2>'+(L.length?'<p class="sub sm">等最久的排前面。點名字可以讓他休息、固定搭檔。</p><div class="pl" style="margin-top:8px">'+L.map(function(p){return pb(p,nx);}).join('')+'</div>':'<p class="sub">大家都在場上。</p>');
  var R=G.P.filter(function(p){return p.st=='rest';}),O=G.P.filter(function(p){return p.st=='out';});
  if(R.length)h+='<h2>休息中 '+R.length+' 位</h2><div class="pl">'+R.map(function(p){return'<button data-bk="'+p.id+'"><b>'+esc(p.n)+'</b><small>'+(B2[p.id]?'打完這場休息':'點一下回來打')+'</small></button>';}).join('')+'</div>';
  if(O.length)h+='<p class="sub sm" style="margin-top:12px">已離開：'+O.map(function(p){return'<button class="lnk" data-bk="'+p.id+'">'+esc(p.n)+'</button>';}).join('')+'</p>';
  h+='<div class="row" style="margin-top:20px"><button class="btn alt" id="ad">＋ 加人</button><button class="btn alt" id="bg">放大給大家看</button></div><div class="row"><button class="btn alt" id="rl">場地和規則</button>'+(G.log.length?'<button class="btn alt" id="un">復原上一場</button>':'')+'</div><button class="btn red wide" id="en" style="margin-top:10px">今天打完了</button>';
  v.innerHTML=h;
  on('[data-fl]',function(d){PB.put(G,+d.fl);save();dG();callUp([+d.fl]);},v);if($('#fa'))$('#fa').onclick=function(){var f=PB.fill(G);save();dG();callUp(f);};
  on('[data-dn]',function(d){doneDlg(+d.dn);},v);on('[data-sc]',function(d){fromCourt(+d.sc);},v);on('[data-sw]',function(d){swapDlg(+d.sw,+d.x);},v);
  on('[data-p]',function(d){pDlg(+d.p);},v);on('[data-bk]',function(d){var p=PB.P(G,+d.bk);PB.back(G,p);save();dG();toast(p.n+'回來打了。');},v);
  if($('#nc'))$('#nc').onclick=function(){say(L10.f('下一組，{0}，請準備。',names(nms(nx.a).concat(nms(nx.b)))),1);};
  if($('#nr'))$('#nr').onclick=function(){var key=function(q){return JSON.stringify([q.a.slice().sort(),q.b.slice().sort()].sort());},o=key(nx),q=null;for(var k=0;k<8;k++){G.nx=null;q=PB.plan(G);if(q&&key(q)!=o)break;}if(!q||key(q)==o)mixNext(G,nx);save();dG();toast('換好了。');};
  $('#ad').onclick=addDlg;$('#bg').onclick=big;$('#rl').onclick=ruleDlg;if($('#un'))$('#un').onclick=undoG;$('#en').onclick=endG;}
/* 換一組：同樣四個人換隊友 */
function mixNext(G,nx){var a=nx.a,b=nx.b;if([a,b].some(function(t){return PB.P(G,t[0]).pt==t[1];})){G.nx=nx;return;}G.nx={a:[a[0],b[0]],b:[a[1],b[1]]};}
function pb(p,nx){var u=nx&&nx.a.concat(nx.b).indexOf(p.id)>=0;return'<button data-p="'+p.id+'" class="'+(u?'up':'')+'"><b>'+esc(p.n)+'</b><small>'+(p.g?p.g+' 場':'還沒打')+'</small></button>';}
function sure(q,b,f){dlg('<h2>'+q+'</h2><div class="row"><button class="btn red" id="y1">'+b+'</button><button class="btn alt" id="n1">取消</button></div>');$('#y1').onclick=function(){closeDlg();f();};$('#n1').onclick=closeDlg;}
/* 復原：每次換場前留一份 */
var snap=null;function keep(){snap=JSON.stringify(D.G);try{localStorage.setItem('pickle1u',snap);}catch(e){}}
function undoG(){var s=snap;if(!s)try{s=localStorage.getItem('pickle1u');}catch(e){}if(!s)return toast('沒有可以復原的了。');sure('回到上一場打完之前？','復原',function(){D.G=JSON.parse(s);snap=null;try{localStorage.removeItem('pickle1u');}catch(e){}save();dG();toast('復原好了。');});}
/* 打完了 */
function doneDlg(i,S){var G=D.G,m=G.C[i].m,w=-1,sc=S?S.sc.slice():[0,0],fw=PB.few(G),oth=G.C.some(function(c,k){return k!=i&&c.m;}),ho=fw&&oth&&D.set.wait;
  function dr(){dlg('<h2>哪一隊贏？</h2><div class="row">'+[m.a,m.b].map(function(t,k){return'<button class="btn '+(w==k?'go':'alt')+'" data-w="'+k+'" aria-pressed="'+(w==k)+'" style="min-height:76px;font-size:1.15rem;min-width:100px;padding:8px">'+nms(t).map(esc).join('<br>')+'</button>';}).join('')+'</div><p class="f">比分（可以不寫）</p>'+[0,1].map(function(k){return'<div class="rs"><b>'+nms(k?m.b:m.a).map(esc).join(JN)+'</b><div class="stp" style="gap:4px;flex:none"><button data-m="'+k+'" aria-label="減一分" style="width:48px;height:48px">－</button><b style="font-size:1.8rem;min-width:1.4em">'+sc[k]+'</b><button data-pl="'+k+'" aria-label="加一分" style="width:48px;height:48px">＋</button></div></div>';}).join('')
    +(fw&&oth?'<label class="hint" style="display:flex;gap:10px;align-items:center;min-height:52px"><input type="checkbox" id="ho" style="width:26px;height:26px;flex:none"'+(ho?' checked':'')+'><span>人不多，等其他場打完再一起換，才不會一直同一組</span></label>':'')
    +'<button class="btn go wide" id="ok" style="margin-top:14px;min-height:60px">'+(w<0?'不記輸贏，換下一組':'好，換下一組')+'</button><button class="btn alt wide" id="no" style="margin-top:8px">還在打</button>');
    on('[data-w]',function(d){w=w==+d.w?-1:+d.w;if(w>=0&&!sc[0]&&!sc[1]){sc[w]=cfg().to;}else if(w>=0&&sc[w]<sc[1-w]){var t=sc[0];sc[0]=sc[1];sc[1]=t;}dr();});
    on('[data-pl]',function(d){sc[+d.pl]=Math.min(99,sc[+d.pl]+1);w=sc[0]==sc[1]?w:sc[0]>sc[1]?0:1;dr();});on('[data-m]',function(d){sc[+d.m]=Math.max(0,sc[+d.m]-1);w=sc[0]==sc[1]?w:sc[0]>sc[1]?0:1;dr();});
    if($('#ho'))$('#ho').onchange=function(){ho=this.checked;D.set.wait=ho?1:0;save();};
    $('#no').onclick=closeDlg;$('#ok').onclick=function(){if(sc[0]==sc[1]&&sc[0]&&w>=0)return toast('比分一樣，請再看一下。');closeDlg();finish(i,w,sc[0]||sc[1]?sc:null,ho);};}
  dr();}
function finish(i,w,sc,ho){var G=D.G;keep();if(D.M&&D.M.c==i)D.M=null;var last=G.C.length>1&&G.C.every(function(c,k){return k==i||!c.m;});PB.done(G,i,w,sc,ho||last);var f=[];if(G.C[i].m)f=[i];else if(G.C.every(function(c){return!c.m;}))f=PB.fill(G);save();if(view=='g')dG();else go('g');window.scrollTo(0,0);
  if(f.length){callUp(f);toast('下一組上場了。','復原',function(){D.G=JSON.parse(snap);save();dG();});}else toast(ho?'等其他場打完，一起換人。':'人不夠再排一組，等別場打完。','復原',function(){D.G=JSON.parse(snap);save();dG();});}
/* 場上換人 */
function swapDlg(i,x){var G=D.G,m=G.C[i].m,W=PB.wait(G),T=m.a.indexOf(x)>=0?m.b:m.a;
  dlg('<h2>'+esc(nm(x))+' 要跟誰換？</h2><p class="f">換隊友：跟對面的人換邊</p><div class="chips">'+T.map(function(y){return'<button data-y="'+y+'">'+esc(nm(y))+'</button>';}).join('')+'</div>'+(W.length?'<p class="f">換人：讓等待中的人上場</p><div class="chips">'+W.map(function(p){return'<button data-y="'+p.id+'">'+esc(p.n)+'</button>';}).join('')+'</div>':'')+'<button class="btn alt wide" id="no" style="margin-top:16px">不換</button>');
  on('[data-y]',function(d){if(D.M&&D.M.c==i)D.M=null;PB.swap(G,i,x,+d.y);save();closeDlg();dG();toast('換好了。');});$('#no').onclick=closeDlg;}
/* 加人 */
function addDlg(){dlg('<h2>加人</h2><p class="sub sm">可以一次貼好幾位，一行一位。</p><textarea id="an" style="min-height:110px;margin-top:8px" placeholder="例如：小芬"></textarea><div class="row"><button class="btn" id="ok">加進來</button><button class="btn alt" id="no">取消</button></div>');
  $('#an').focus();$('#no').onclick=closeDlg;$('#ok').onclick=function(){var r=PB.parse($('#an').value),G=D.G;if(!r.L.length)return toast('先打名字。');r.L.forEach(function(p){var n=p.n,k=2;while(G.P.some(function(q){return q.n==n;}))n=p.n+k++;PB.add(G,n,p.lv);});G.wl=0;save();closeDlg();dG();toast('加了 '+r.L.length+' 位。');};}
/* 點一位 */
function pDlg(i){var G=D.G,p=PB.P(G,i),O=G.P.filter(function(q){return q.id!=i&&q.st!='out';});
  dlg('<h2>'+esc(p.n)+'</h2>'+(p.g?'<p class="sub">打了 '+p.g+' 場'+(p.w+p.l?'，'+p.w+' 勝 '+p.l+' 敗':'')+'</p>':'')+'<label class="f" for="pn">名字</label><input type="text" id="pn" maxlength="16" value="'+esc(p.n)+'" autocomplete="off"><p class="f">程度</p><div class="chips st">'+[[1,'新手'],[2,'一般'],[3,'很強']].map(function(x){return'<button data-l="'+x[0]+'" aria-pressed="'+(p.lv==x[0])+'">'+x[1]+'</button>';}).join('')+'</div>'
   +'<p class="f">固定搭檔</p>'+(p.pt?'<p>跟 <b>'+esc(nm(p.pt))+'</b> 一起上場、同一隊。 <button class="lnk" id="up">取消固定</button></p>':'<select id="pt" aria-label="固定搭檔" style="width:100%;min-height:52px;border:2px solid #7C93A3;border-radius:12px;background:#fff;padding:8px 12px"><option value="">沒有，大家輪流搭</option>'+O.map(function(q){return'<option value="'+q.id+'">'+esc(q.n)+'</option>';}).join('')+'</select>')
   +(G.on?'<div class="row" style="margin-top:18px"><button class="btn alt" id="rs">先休息</button><button class="btn red" id="lf">先離開</button></div>':'<button class="btn red wide" id="rm" style="margin-top:18px">從名單拿掉</button>')+'<button class="btn wide" id="ok" style="margin-top:10px">好了</button>',function(){dG();});
  var pn=$('#pn');pn.oninput=function(){var v=PB.cut(pn.value.trim(),16);if(v){p.n=v;save();}};
  on('[data-l]',function(d){p.lv=+d.l;G.nx=null;save();$$('[data-l]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l==d.l);});});
  if($('#pt'))$('#pt').onchange=function(){if(this.value){PB.pair(G,i,+this.value);save();pDlg(i);}};if($('#up'))$('#up').onclick=function(){PB.unpair(G,i);save();pDlg(i);};
  if($('#rs'))$('#rs').onclick=function(){p.st='rest';G.nx=null;save();closeDlg();toast(p.n+'先休息，要打再點他的名字。');};if($('#lf'))$('#lf').onclick=function(){p.st='out';G.nx=null;save();closeDlg();toast(p.n+'先離開，戰績會留著。');};
  if($('#rm'))$('#rm').onclick=function(){PB.unpair(G,i);G.P=G.P.filter(function(q){return q!=p;});if(!G.P.length)D.G=null;save();closeDlg();};
  $('#ok').onclick=closeDlg;}
function ruleDlg(){var G=D.G;dlg('<h2>場地和規則</h2><div id="rb">'+rules(G)+'</div><button class="btn wide" id="ok" style="margin-top:18px">好了</button>',function(){dG();});bindRules(G,function(){onX=null;ruleDlg();});$('#ok').onclick=closeDlg;}
/* 放大給大家看 */
function big(){var G=D.G,o=$('#ov');function dr(){var nx=PB.plan(G);save();o.innerHTML='<div class="big">'+G.C.map(function(c,i){return c.m?'<h2>'+(G.C.length>1?(i+1)+' 號場地':'場上')+'</h2><p>'+team(c.m.a)+'<i>對</i>'+team(c.m.b)+'</p>':'';}).join('')+(nx?'<h2>下一組</h2><p>'+team(nx.a)+'<i>對</i>'+team(nx.b)+'</p>':'')+'<div class="row"><button class="btn go" id="cb">關閉</button></div></div>';$('#cb').onclick=closeBig;}dr();awake(1);document.body.style.overflow='hidden';}
function closeBig(){$('#ov').innerHTML='';document.body.style.overflow='';awake(0);}
/* 今天打完了 */
function endG(){var G=D.G;sure('今天的排場要結束嗎？'+(G.C.some(function(c){return c.m;})?'<br><span class="sub" style="font-size:1rem;font-weight:500">場上還沒按「打完了」的那場不會算進去。</span>':''),'結束，看戰績',function(){if(G.log.length)D.H.unshift(pack(G));D.H=D.H.slice(0,40);D.G=null;D.M=null;snap=null;save();go('h');});}
function pack(G){return{t:G.t0||Date.now(),P:G.P.filter(function(p){return p.g||p.st!='out';}).map(function(p){return{id:p.id,n:p.n,g:p.g,w:p.w,l:p.l,pf:p.pf,pa:p.pa};}),L:G.log.map(function(x){return{a:nms(x.a),b:nms(x.b),w:x.w,sc:x.sc};}),fee:G.fee||null};}
/* ══ 計分 ══ */
var NW={n:['','','',''],dbl:null};
function dS(){var v=$('#v-s'),M=D.M,c=cfg();if(NW.dbl===null)NW.dbl=c.dbl;
  v.innerHTML=(M?'<div class="next"><div class="sm" style="font-weight:800">有一場還沒打完</div><div class="v">'+esc(M.n[0].join(JN))+' '+M.S.sc[0]+'<i>比</i>'+M.S.sc[1]+' '+esc(M.n[1].join(JN))+'</div><div class="row"><button class="btn" id="co">繼續計分</button><button class="btn alt" id="dl">不要了</button></div></div>':'')
   +'<h2'+(M?'':' style="margin-top:4px"')+'>計分方式</h2><div class="card" style="margin-top:0"><b>'+(D.set.pre=='my'?'自己設定':PRE[D.set.pre][0])+'</b><p class="sub sm">'+(D.set.pre=='my'?cfgText(c):PRE[D.set.pre][1])+'</p><button class="btn alt wide" id="cg" style="margin-top:10px">換計分方式</button></div>'
   +'<h2>誰在打（可以不寫）</h2><div class="chips st"><button data-db="1" aria-pressed="'+!!NW.dbl+'">雙打</button><button data-db="0" aria-pressed="'+!NW.dbl+'">單打</button></div>'
   +'<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div><p class="f">一隊</p>'+inp(0)+(NW.dbl?inp(1):'')+'</div><div><p class="f">另一隊</p>'+inp(2)+(NW.dbl?inp(3):'')+'</div></div><button class="btn go wide" id="gs" style="margin-top:16px;min-height:62px;font-size:1.2rem">開始計分</button>';
  function inp(i){return'<input type="text" maxlength="16" autocomplete="off" data-n="'+i+'" value="'+esc(NW.n[i])+'" placeholder="'+['甲','乙','丙','丁'][NW.dbl?i:i/2]+'" aria-label="名字" style="margin-bottom:8px">';}
  $$('[data-n]').forEach(function(e){e.oninput=function(){NW.n[+e.dataset.n]=e.value.trim();};});on('[data-db]',function(d){NW.dbl=d.db=='1';dS();},v);
  $('#cg').onclick=function(){cfgDlg(dS);};if($('#co'))$('#co').onclick=board;if($('#dl'))$('#dl').onclick=function(){sure('這場不要了嗎？','不要了',function(){D.M=null;save();dS();});};
  $('#gs').onclick=function(){var c=cfg();c.dbl=!!NW.dbl;if(!c.dbl&&c.mode=='fix'){c.mode='rally';}var n=NW.n.map(function(x,i){return x||L10.t(['甲','乙','丙','丁'][c.dbl?i:i/2|0]);});begin(c.dbl?[[n[0],n[1]],[n[2],n[3]]]:[[n[0]],[n[2]]],c,-1);};}
/* 選計分方式 */
function cfgDlg(f){var s=D.set;function dr(){var c=s.c||(s.c=cfg());dlg('<h2>計分方式</h2>'+Object.keys(PRE).map(function(k){return'<button class="btn '+(s.pre==k?'':'alt')+' wide" data-pr="'+k+'" aria-pressed="'+(s.pre==k)+'" style="margin-top:8px;flex-direction:column;gap:0;align-items:flex-start;text-align:left"><span>'+PRE[k][0]+'</span>'+(PRE[k][1]?'<span style="font-weight:500;font-size:.94rem">'+PRE[k][1]+'</span>':'')+'</button>';}).join('')
   +(s.pre=='my'?'<p class="f">怎麼得分</p>'+seg('mode',[['side','發球得分'],['rally','每球得分'],['fix','每球得分、固定站位']],c.mode)+'<p class="f">打到幾分</p>'+seg('to',[[11,'11'],[15,'15'],[21,'21']],c.to)+'<p class="f">怎麼算贏</p>'+seg('by',[[2,'要贏 2 分'],[1,'先到就贏']],c.by)+(c.mode=='side'?'':'<p class="f">最後一分</p>'+seg('fz',[[0,'誰贏都算'],[1,'要自己發球才算']],c.fz))+'<p class="f">幾局</p>'+seg('bo',[[1,'一局'],[3,'三局兩勝']],c.bo):'')+'<button class="btn go wide" id="ok" style="margin-top:18px">好了</button>',f);
   on('[data-pr]',function(d){s.pre=d.pr;save();onX=null;dr();});on('[data-k]',function(d){c[d.k]=isNaN(d.z)?d.z:+d.z;save();onX=null;dr();});$('#ok').onclick=closeDlg;}
  function seg(k,L,v){return'<div class="chips st">'+L.map(function(x){return'<button data-k="'+k+'" data-z="'+x[0]+'" aria-pressed="'+(x[0]==v)+'">'+x[1]+'</button>';}).join('')+'</div>';}
  dr();}
function fromCourt(i){var G=D.G,m=G.C[i].m;if(D.M&&D.M.c==i&&D.M.k==m.k)return board();var g=function(){begin([nms(m.a),nms(m.b)],(function(){var c=cfg();c.dbl=true;return c;})(),i,m.k);};if(D.M&&D.M.S.r)return sure('另一場正在計分，要改成計這一場嗎？','改計這一場',g);g();}
/* 開打前：誰先發 */
function begin(n,c,court,k){dlg('<h2>哪一隊先發球？</h2><div class="row">'+n.map(function(t,i){return'<button class="btn alt" data-f="'+i+'" style="min-height:76px;min-width:120px;font-size:1.12rem">'+t.map(esc).join('<br>')+'</button>';}).join('')+'</div><button class="btn wide" id="dr" style="margin-top:10px">抽一隊</button><p class="sub sm" style="margin-top:12px">'+cfgText(c)+' <button class="lnk" id="cc">換計分方式</button></p>');
  function st(f){closeDlg();D.M={n:n,c:court,k:k||0,S:PB.start(c,f,[0,0]),h:[],t0:Date.now(),ev:''};save();board();if(c.dbl)toast('開打前，點名字可以左右對調。');}
  on('[data-f]',function(d){st(+d.f);});$('#dr').onclick=function(){var f=Math.random()<.5?0:1;st(f);say(L10.f('{0}先發球',names(n[f])));};$('#cc').onclick=function(){onX=null;cfgDlg(function(){var c2=cfg();c2.dbl=c.dbl;if(!c.dbl&&c2.mode=='fix')c2.mode='rally';begin(n,c2,court,k);});};}
/* 喊分 */
function callText(S){return PB.call(S).map(zn).join(L10.lang==='zh'?'，':', ');}
function names(a){return a.join(JN);}
var JN=L10.lang==='zh'||L10.lang==='ja'?'、':', ';
function cry(e){var M=D.M,S=M.S,t='';if(e.indexOf('match')>=0||e.indexOf('game')>=0){var g=S.gs[S.gs.length-1],w=g[0]>g[1]?0:1;t=L10.f(e.indexOf('match')>=0?'比賽結束，{0}贏，{1}比{2}':'這局結束，{0}贏，{1}比{2}',names(M.n[w]),zn(g[w]),zn(g[1-w]));}else{var gap=L10.lang==='zh'||L10.lang==='ja'?'':' ';t=(e.indexOf('ends')>=0?L10.t('換場地。')+gap:'')+(e.indexOf('so')>=0?L10.t('換發球，')+gap:'')+callText(S);}say(t);}
/* 計分板 */
function board(){var o=$('#ov');document.body.style.overflow='hidden';awake(1);o.innerHTML='<div class="bd"><div class="call" id="ca" role="status"></div><div class="cts" id="cs"></div><div class="bar"><button id="b1">復原</button><button id="b2">重喊</button><button id="b3">改分數</button><button id="b4">離開</button></div></div>';
  $('#b1').onclick=function(){var M=D.M;if(!M.h.length)return;M.S=JSON.parse(M.h.pop());M.ev='復原了';save();db();say(callText(M.S));};$('#b2').onclick=function(){say(callText(D.M.S),1);};$('#b3').onclick=fixDlg;$('#b4').onclick=leave;db();}
function leave(){$('#ov').innerHTML='';document.body.style.overflow='';awake(0);hush();if(D.M&&D.M.c<0&&!D.M.S.r){D.M=null;save();}go(D.M&&D.M.c>=0?'g':view);}
function db(){var M=D.M,S=M.S,c=S.cfg,sd=PB.side(S),T=S.flip?[1,0]:[0,1],b=PB.call(S);
  $('#ca').innerHTML='<b>'+b.join('－')+'</b>'+(M.ev?'<span class="ev">'+M.ev+'</span>':'<span>'+(PB.point(S,S.sv)&&!(c.mode=='x')?'再一分就贏':c.bo>1?'第 '+S.gm+' 局，局數 '+S.g[T[0]]+'：'+S.g[T[1]]:'點贏這一球的那邊')+'</span>');
  function half(t,pos){var r=c.dbl?PB.right(S,t):0,isS=S.sv==t,n=M.n[t];
    function bx(ps){var who=c.dbl?(ps=='R'?r:1-r):0,srv=isS&&sd==ps&&(!c.dbl||S.srv==who),emp=!c.dbl&&(isS?sd!=ps:(sd!=ps));return'<span class="bx">'+(emp?'':'<span data-nm="'+t+'" class="'+(srv?'sv':'')+'">'+esc(n[who])+'</span>'+(srv?'<small>'+(PB.three(S)?(S.sn==1?'第一發球':'第二發球'):'發球')+'</small>':''))+'</span>';}
    /* 上半場（面向下）的右手邊在畫面左邊；下半場的右手邊在右邊。橫放時：左半場的右手邊在下面，右半場的在上面 */
    return'<button class="hf '+(pos?'b r':'t l')+'" data-t="'+t+'" aria-label="'+esc(n.join(JN))+'，'+S.sc[t]+' 分，贏這一球就點這裡">'+(land()?(pos?bx('R')+bx('L'):bx('L')+bx('R')):(pos?bx('L')+bx('R'):bx('R')+bx('L')))+'<span class="num"><span>'+S.sc[t]+'</span></span></button>';}
  $('#cs').innerHTML=half(T[0],0)+'<div class="kt"></div>'+half(T[1],1);$('#b1').disabled=!M.h.length;
  on('[data-t]',function(d){tap(+d.t);});
  $$('[data-nm]').forEach(function(e){e.onclick=function(v){if(S.r||!c.dbl)return;v.stopPropagation();var t=+e.dataset.nm;S.ev[t]=1-S.ev[t];if(t==S.sv)S.srv=S.ev[t];save();db();};});}
function land(){return window.innerWidth>window.innerHeight;}
window.addEventListener('resize',function(){if($('.bd')&&D.M)db();});
var lk=0;function tap(t){var nw=performance.now();if(nw-lk<350)return;lk=nw;var M=D.M;M.h.push(JSON.stringify(M.S));if(M.h.length>400)M.h.shift();var e=PB.rally(M.S,t);M.ev=e.indexOf('ends')>=0?'換場地，兩隊交換邊':e.indexOf('so')>=0?'換發球':e.indexOf('s2')>=0?'第二發球':'';save();cry(e);if(e.indexOf('game')>=0){M.ev='';db();over(e.indexOf('match')>=0);}else db();}
/* 一局或整場結束 */
function over(end){var M=D.M,S=M.S,g=S.gs[S.gs.length-1],w=g[0]>g[1]?0:1;
  dlg('<h2>'+esc(M.n[w].join(JN))+' 贏了！</h2><p style="font:900 3rem/1.2 system-ui;font-variant-numeric:tabular-nums">'+g[w]+'：'+g[1-w]+'</p>'+(S.cfg.bo>1?'<p class="sub">局數 '+S.g[w]+'：'+S.g[1-w]+'</p>':'')+(end?(M.c>=0?'<button class="btn go wide" id="ok" style="margin-top:14px;min-height:60px">記下來，換下一組</button>':'<div class="row"><button class="btn go" id="ok">再打一場</button><button class="btn alt" id="sh">傳出去</button></div><button class="btn alt wide" id="qt" style="margin-top:8px">不打了</button>'):'<button class="btn go wide" id="ok" style="margin-top:14px;min-height:60px">換邊，開始下一局</button>')+'<button class="lnk" id="uq" style="margin-top:6px">按錯了，回上一球</button>',null);
  $('#uq').onclick=function(){onX=null;closeDlg();M.S=JSON.parse(M.h.pop());M.ev='復原了';save();db();};
  $('#ok').onclick=function(){onX=null;closeDlg();if(!end){PB.nextGame(S);M.h=[];M.ev='換邊、換先發';save();db();say(callText(S));return;}
    if(M.c>=0){var i=M.c,G=D.G,ok=G&&G.C[i]&&G.C[i].m&&G.C[i].m.k==M.k;$('#ov').innerHTML='';document.body.style.overflow='';awake(0);if(!ok){D.M=null;save();go('g');return;}var sc=S.cfg.bo>1?S.g.slice():S.sc.slice(),oth=G.C.some(function(c,k){return k!=i&&c.m;});finish(i,S.win,sc,PB.few(G)&&oth&&D.set.wait);return;}
    keepOne(M);var n=M.n,c=S.cfg;D.M=null;save();begin(n,c,-1);onX=function(){leaveB();};};
  if($('#qt'))$('#qt').onclick=function(){keepOne(M);D.M=null;save();onX=null;closeDlg();leaveB();go('h');};
  if($('#sh'))$('#sh').onclick=function(){shareText(day(Date.now())+' 匹克球\n'+M.n[w].join(JN)+' 勝 '+M.n[1-w].join(JN)+'\n'+S.gs.map(function(x){return x[w]+'：'+x[1-w];}).join('，'));};
  onX=function(){if(D.M&&D.M.S.end||D.M&&!end){M.S=JSON.parse(M.h.pop());save();if($('.bd'))db();}};}
function leaveB(){$('#ov').innerHTML='';document.body.style.overflow='';awake(0);if(view=='s')dS();}
/* 沒排場的單場也留紀錄：同一天放一起 */
function keepOne(M){var S=M.S,d=day(Date.now()),h=D.H.filter(function(x){return x.one&&day(x.t)==d;})[0];if(!h){h={one:1,t:Date.now(),P:[],L:[]};D.H.unshift(h);}h.L.push({a:M.n[0],b:M.n[1],w:S.win,sc:S.cfg.bo>1?S.g.slice():S.sc.slice()});M.n.forEach(function(t,k){t.forEach(function(n){var p=h.P.filter(function(q){return q.n==n;})[0];if(!p){p={n:n,g:0,w:0,l:0,pf:0,pa:0};h.P.push(p);}p.g++;if(k==S.win)p.w++;else p.l++;p.pf+=S.sc[k];p.pa+=S.sc[1-k];});});}
/* 改分數 */
function fixDlg(){var M=D.M,S=M.S,c=S.cfg,x={a:S.sc[0],b:S.sc[1],sv:S.sv,sn:S.sn,srv:S.srv,rt:PB.side(S)=='R'};
  function dr(){dlg('<h2>改分數</h2>'+[0,1].map(function(k){return'<p class="f c">'+esc(M.n[k].join(JN))+'</p><div class="stp"><button data-m="'+k+'" aria-label="減一分">－</button><b>'+(k?x.b:x.a)+'</b><button data-pl="'+k+'" aria-label="加一分">＋</button></div>';}).join('')
    +'<p class="f">現在誰發球</p><div class="chips st">'+[].concat.apply([],M.n.map(function(t,k){return t.map(function(n,j){return'<button data-sv="'+k+'" data-j="'+j+'" aria-pressed="'+(x.sv==k&&(!c.dbl||x.srv==j))+'">'+esc(n)+'</button>';});})).join('')+'</div>'
    +(PB.three(S)?'<p class="f">第幾個發球</p><div class="chips st"><button data-q="1" aria-pressed="'+(x.sn==1)+'">第一</button><button data-q="2" aria-pressed="'+(x.sn==2)+'">第二</button></div>':'')+(c.dbl&&c.mode!='fix'?'<p class="f">他站哪一邊發</p><div class="chips st"><button data-rt="0" aria-pressed="'+!x.rt+'">左邊</button><button data-rt="1" aria-pressed="'+!!x.rt+'">右邊</button></div>':'')
    +'<div class="row" style="margin-top:18px"><button class="btn go" id="ok">改好了</button><button class="btn alt" id="no">取消</button></div>');
    var ch=function(k,d){if(k)x.b=Math.max(0,Math.min(99,x.b+d));else x.a=Math.max(0,Math.min(99,x.a+d));dr();};on('[data-m]',function(d){ch(+d.m,-1);});on('[data-pl]',function(d){ch(+d.pl,1);});on('[data-sv]',function(d){x.sv=+d.sv;x.srv=+d.j;dr();});on('[data-q]',function(d){x.sn=+d.q;dr();});on('[data-rt]',function(d){x.rt=+d.rt;dr();});
    $('#no').onclick=closeDlg;$('#ok').onclick=function(){var hi=Math.max(x.a,x.b),lo=Math.min(x.a,x.b);if(hi>=c.to&&hi-lo>=c.by)return toast('這個分數已經打完了，請再看一下。');M.h.push(JSON.stringify(S));PB.fix(S,x.a,x.b,x.sv,x.sn,x.srv,x.rt);S.r=S.r||1;M.ev='改好了';save();closeDlg();db();say(callText(S));};}
  dr();}
/* ══ 戰績 ══ */
function dH(){var v=$('#v-h'),G=D.G&&D.G.on&&D.G.log.length?D.G:null,h='';if(G){var o=pack(G);h='<h2 style="margin-top:4px">今天</h2>'+tbl(o)+feeB(o,-1)+logB(o);}
  if(D.H.length)h+='<h2>'+(G?'以前的':'打過的')+'</h2>'+D.H.map(function(x,i){return'<details data-hi="'+i+'"'+(i==0&&!G?' open':'')+'><summary>'+day(x.t)+(x.one?' 單場計分':'')+'，'+x.P.length+' 人 '+x.L.length+' 場</summary><div></div></details>';}).join('');
  v.innerHTML=h||'<div class="card c"><p>還沒有紀錄。</p><p class="sub sm">排場或計分打完一場，就會出現在這裡。</p></div>';
  if(G)bindH(v,pack(G),-1);$$('details[data-hi]',v).forEach(function(e){function f(){var i=+e.dataset.hi,x=D.H[i],b=$('div',e);if(!e.open||b.innerHTML)return;b.innerHTML=tbl(x)+feeB(x,i)+logB(x)+'<button class="lnk" data-rmh="'+i+'">刪掉這天的紀錄</button>';bindH(e,x,i);}e.ontoggle=f;f();});}
function rk(x){return PB.rank({P:x.P.map(function(p,i){return Object.assign({id:p.id||i},p);})});}
function pm(n){return n>0?'+'+n:''+n;}
function tbl(x){var L=rk(x),wl=L.some(function(p){return p.w+p.l;}),pt=L.some(function(p){return p.pf+p.pa;});return'<div class="card" style="padding:8px 14px"><table class="tb"><tr><th></th><th>球友</th><th>場</th>'+(wl?'<th>勝敗</th>':'')+(pt?'<th>得失分</th>':'')+'</tr>'+L.map(function(p,i){return'<tr><td>'+(i+1)+'</td><td>'+esc(p.n)+'</td><td>'+p.g+'</td>'+(wl?'<td>'+p.w+'－'+p.l+'</td>':'')+(pt?'<td>'+pm(p.pf-p.pa)+'</td>':'')+'</tr>';}).join('')+'</table></div><div class="row"><button class="btn" data-pic="1">做成圖傳出去</button><button class="btn alt" data-tx="1">用文字傳</button></div>';}
function logB(x){return'<details><summary>每一場</summary><div>'+x.L.slice().reverse().map(function(g){return'<div class="lg"><span class="'+(g.w==0?'wn':'')+'">'+g.a.map(esc).join('<br>')+'</span><b>'+(g.sc?g.sc[0]+'：'+g.sc[1]:g.w<0?'沒記':g.w==0?'勝':'敗')+'</b><span class="'+(g.w==1?'wn':'')+'">'+g.b.map(esc).join('<br>')+'</span></div>';}).join('')+'</div></details>';}
/* 場地費怎麼分 */
function fee(x){var f=x.fee||{a:0,b:0,n:x.P.length,ok:{}},t=(+f.a||0)+(+f.b||0);f.per=f.n?Math.ceil(t/f.n):0;f.t=t;return f;}
function feeB(x,i){if(x.one)return'';var f=fee(x);return'<details class="fee"'+(f.t?' open':'')+'><summary>場地費怎麼分'+(f.t?'：每人 '+f.per+' 元':'')+'</summary><div><div class="row" style="margin-top:0"><label>場地費<input type="number" inputmode="numeric" min="0" data-fe="a" value="'+(f.a||'')+'" placeholder="0"></label><label>球費、其他<input type="number" inputmode="numeric" min="0" data-fe="b" value="'+(f.b||'')+'" placeholder="0"></label><label>幾個人分<input type="number" inputmode="numeric" min="1" data-fe="n" value="'+f.n+'"></label></div><p id="fp" style="font-weight:900;font-size:1.3rem;margin-top:12px">'+(f.t?'每人 '+f.per+' 元':'')+'</p>'+(f.t?'<p class="sub sm">收到錢就點一下名字。</p><div class="chips" style="margin-top:6px">'+x.P.map(function(p){return'<button data-pd="'+esc(p.n)+'" aria-pressed="'+!!f.ok[p.n]+'">'+esc(p.n)+(f.ok[p.n]?' 已收':'')+'</button>';}).join('')+'</div>':'')+'</div></details>';}
function bindH(r,x,i){var store=function(f){var o={a:f.a,b:f.b,n:f.n,ok:f.ok};if(i<0)D.G.fee=o;else D.H[i].fee=o;save();};
  $$('[data-fe]',r).forEach(function(e){e.onchange=function(){var f=fee(x);f[e.dataset.fe]=Math.max(e.dataset.fe=='n'?1:0,Math.min(999999,Math.round(+e.value||0)));store(f);re();};});
  on('[data-pd]',function(d){var f=fee(x);f.ok[d.pd]=f.ok[d.pd]?0:1;store(f);re();},r);
  function re(){var y=window.scrollY;if(i<0)dH();else{var e=$('details[data-hi="'+i+'"]');$('div',e).innerHTML='';e.ontoggle();}window.scrollTo(0,y);}
  on('[data-tx]',function(){shareText(text(x));},r);on('[data-pic]',function(){pic(x);},r);on('[data-rmh]',function(d){sure('刪掉這天的紀錄？','刪掉',function(){D.H.splice(+d.rmh,1);save();dH();});},r);}
function text(x){var L=rk(x),f=x.one?{t:0}:fee(x);return day(x.t)+' 匹克球，'+x.P.length+' 人打了 '+x.L.length+' 場\n'+L.map(function(p,i){return(i+1)+'. '+p.n+(p.w+p.l?'　'+p.w+' 勝 '+p.l+' 敗':'　'+p.g+' 場')+(p.pf+p.pa?'（'+pm(p.pf-p.pa)+'）':'');}).join('\n')+(f.t?'\n\n每人 '+f.per+' 元（共 '+f.t+' 元）'+(x.P.some(function(p){return!f.ok[p.n];})&&x.P.some(function(p){return f.ok[p.n];})?'\n還沒收到：'+x.P.filter(function(p){return!f.ok[p.n];}).map(function(p){return p.n;}).join(JN):''):'');}
function shareText(t){t=L10.tx(t);if(B&&B.shareText)return B.shareText(t,!!(B.hasLine&&B.hasLine()));if(navigator.share)return navigator.share({text:t}).catch(function(){});if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('複製好了，貼到 LINE 就可以。');},function(){});}
/* 戰績圖 */
function draw(x){var L=rk(x).slice(0,24),f=x.one?{t:0}:fee(x),W=1080,R=84,H=330+L.length*R+(f.t?120:0)+90,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),F='system-ui,"Noto Sans TC","Noto Sans CJK TC",sans-serif';
  g.fillStyle='#175A8C';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(34,34,W-68,H-68);g.fillStyle='#3B8462';g.fillRect(38,214,W-76,26);g.fillStyle='#fff';g.fillRect(38,210,W-76,6);g.fillRect(38,238,W-76,6);
  g.fillStyle='#fff';g.font='900 72px '+F;g.textAlign='left';g.fillText('匹克球戰績',84,146);g.font='700 38px '+F;g.textAlign='right';g.fillText(day(x.t)+'　'+x.P.length+' 人 '+x.L.length+' 場',W-84,142);
  L.forEach(function(p,i){var y=300+i*R;if(i==0&&p.w){g.fillStyle='#DDF24B';g.fillRect(58,y-14,W-116,R-6);g.fillStyle='#10263B';}else g.fillStyle='#fff';g.textAlign='left';g.font='900 44px '+F;g.fillText(i+1,88,y+44);g.fillText(p.n,170,y+44);g.textAlign='right';g.font='700 40px '+F;g.fillText(p.w+p.l?p.w+' 勝 '+p.l+' 敗':p.g+' 場',W-260,y+43);if(p.pf+p.pa)g.fillText(pm(p.pf-p.pa),W-92,y+43);});
  var y=300+L.length*R;if(f.t){g.fillStyle='#fff';g.textAlign='left';g.font='900 50px '+F;g.fillText('場地費每人 '+f.per+' 元',84,y+70);y+=110;}g.fillStyle='#CFE0EC';g.textAlign='center';g.font='600 30px '+F;g.fillText('用「匹克球排場計分」記的',W/2,H-66);return c;}
function pic(x){var u=draw(x).toDataURL('image/jpeg',.92);window.__pic=u.length;dlg('<img src="'+u+'" alt="戰績圖" style="width:100%;border-radius:12px;display:block"><div class="row"><button class="btn go" id="ok">傳出去</button><button class="btn alt" id="no">關閉</button></div>');$('#no').onclick=closeDlg;$('#ok').onclick=function(){var t=L10.t(day(x.t)+' 匹克球戰績');if(B&&B.shareImage)return B.shareImage(u.split(',')[1],t,!!(B.hasLine&&B.hasLine()));fetch(u).then(function(r){return r.blob();}).then(function(b){var f=new File([b],'匹克球戰績.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:t}).catch(function(){});else{var a=document.createElement('a');a.href=u;a.download='匹克球戰績.jpg';a.click();}});};}
/* ══ 規則小抄 ══ */
var RU=[['分數怎麼喊',['雙打、發球得分：喊三個數字，<b>我們幾分、對方幾分、第幾個發球</b>。例如「四、二、一」。','每球得分和單打：只喊兩個數字，發球方先。','發球前，由發球的人喊。']],
['為什麼從 0－0－2 開始',['雙打時，一隊兩個人都發完才換對方發。','只有整場第一次發球例外：先發的那隊只有一個人發，輸一球就換對方。所以一開始就喊「二」。']],
['什麼時候得分',['發球得分：只有發球的那隊贏球才加分，對方贏球只是換發球。','每球得分：誰贏這一球，誰就加一分，每隊只有一個人發球。']],
['站哪一邊',['自己隊的分數是雙數：一開始站右邊的人站右邊。單數就左右對調。','得分的人換到另一邊繼續發，接球的那隊不用動。','換發球後，從右邊的人開始發。','「固定站位」的打法不換邊：雙數由右邊的人發，單數由左邊的人發。']],
['發球',['從底線後面，斜對角發。球要過網、越過對方廚房區，落在對角的發球區。','下手發球：由下往上揮，擊球點不高於腰，拍頭不高於手腕。也可以讓球自己落地彈起來再打。','擦網後落在對的發球區，照打，不用重發。']],
['兩跳規則',['發球過去，對方要讓球落地一次才能打。','打回來，發球方也要讓球落地一次才能打。','這兩下之後，才可以在空中直接打。']],
['廚房區（網前那一塊）',['網前大約 2.1 公尺，不能站在裡面直接打空中的球。','打完被衝力帶進去也算犯規，線也算在裡面。','球落地彈起來以後，就可以進去打。']],
['換場地',['打 11 分：有一隊先到 6 分換邊。','打 15 分：先到 8 分換邊。打 21 分：先到 11 分換邊。','三局兩勝：每局換邊，第三局打到一半再換一次。']],
['暫停',['11 分和 15 分的比賽，每隊 2 次；21 分，每隊 3 次。每次一分鐘。']]];
var QZ=null;
function dR(){var v=$('#v-r');v.innerHTML='<div class="card"><h3>練習喊分</h3><p class="sub sm">看狀況，選出接下來要喊什麼。一次 8 題。</p><button class="btn go wide" id="qz" style="margin-top:10px">開始練習</button></div>'+RU.map(function(r,i){return'<details'+(i<1?' open':'')+'><summary>'+r[0]+'</summary><div><ul style="padding:0;margin:0">'+r[1].map(function(x){return'<li>'+x+'</li>';}).join('')+'</ul></div></details>';}).join('')
  +'<p class="sub sm" style="margin-top:14px">依 USA Pickleball 2026 年規則整理，用自己的話寫。正式比賽請以主辦單位公布的規則為準。本 App 和任何協會、球館都沒有關係。</p>';$('#qz').onclick=function(){QZ={i:0,ok:0};ques();};}
function ques(){var S=PB.start({dbl:true,mode:QZ.i%4==3?'rally':'side',to:11,by:2,fz:0,bo:1},0,[0,0]),n=QZ.i==0?0:2+Math.floor(Math.random()*12);for(var k=0;k<n;k++){PB.rally(S,Math.random()<.5?0:1);if(S.sc[0]>8||S.sc[1]>8)break;}
  var b=PB.call(S),me=S.sv,w=Math.random()<.55?S.sv:1-S.sv,A=JSON.parse(JSON.stringify(S));PB.rally(A,w);var a=PB.call(A).join('－'),o=[a],T=PB.three(S),C=[b.join('－'),[A.sc[1-A.sv],A.sc[A.sv]].concat(T?[A.sn]:[]).join('－'),[A.sc[A.sv],A.sc[1-A.sv]].concat(T?[3-A.sn]:[]).join('－'),[b[0]+1,b[1]].concat(T?[b[2]]:[]).join('－'),[b[1],b[0]+1].concat(T?[1]:[]).join('－'),[b[0],b[1]+1].concat(T?[1]:[]).join('－')];C.forEach(function(x){if(o.length<3&&o.indexOf(x)<0)o.push(x);});o.sort(function(){return Math.random()-.5;});
  dlg('<p class="sub sm">第 '+(QZ.i+1)+' 題，共 8 題'+(T?'':'　這題是每球得分')+'</p><h2 style="margin-top:4px">剛剛喊「'+b.join('－')+'」，這一球'+(w==me?'發球方':'接球方')+'贏了。</h2><p>接下來要喊什麼？</p><div class="qz">'+o.map(function(x){return'<button data-o="'+x+'">'+x+'</button>';}).join('')+'</div><div id="qa"></div><button class="lnk" id="no" style="margin-top:8px">不練了</button>');
  $('#no').onclick=closeDlg;on('[data-o]',function(d,e){$$('.qz button').forEach(function(q){q.disabled=true;if(q.dataset.o==a)q.className='ok';else if(q==e)q.className='no';});if(d.o==a)QZ.ok++;var y=w==me?'發球方贏球，加一分，同一個人繼續發。':T?(S.sn==1?'第一個人輸了，換同隊第二個人發，分數不變。':'兩個人都發完了，換對方發球。對方的分數要先喊。'):'接球方贏球，加一分，也拿到發球權。';if(QZ.i==0&&w!=me)y='開場只有一個人發，輸一球就換對方。';
    $('#qa').innerHTML='<p style="margin-top:12px;font-weight:700">'+(d.o==a?'答對了。':'是「'+a+'」。')+y+'</p><button class="btn wide" id="nx" style="margin-top:10px">'+(QZ.i==7?'看結果':'下一題')+'</button>';say(PB.call(A).map(zn).join(L10.lang==='zh'?'，':', '));$('#nx').onclick=function(){QZ.i++;if(QZ.i<8)return ques();dlg('<h2>答對 '+QZ.ok+' 題，共 8 題</h2><p>'+(QZ.ok==8?'可以放心喊分了！':QZ.ok>=5?'很不錯，再練一次就熟了。':'先看「分數怎麼喊」，再試一次。')+'</p><div class="row"><button class="btn go" id="ok">再練一次</button><button class="btn alt" id="no">關閉</button></div>');$('#ok').onclick=function(){QZ={i:0,ok:0};ques();};$('#no').onclick=closeDlg;};$('#nx').scrollIntoView({block:'nearest'});});}
/* ══ 設定 ══ */
$('#gear').onclick=setDlg;
function setDlg(){var s=D.set;function sg(k,L){return'<div class="chips st">'+L.map(function(x){return'<button data-k="'+k+'" data-z="'+x[0]+'" aria-pressed="'+(s[k]==x[0])+'">'+x[1]+'</button>';}).join('')+'</div>';}
  dlg('<h2>設定</h2><p class="f">用聲音喊分、叫人</p>'+sg('say',[[1,'開'],[0,'關']])+'<p class="f">說話快慢</p>'+sg('rate',[[.8,'慢'],[1,'普通'],[1.25,'快']])+'<button class="btn alt wide" id="ty" style="margin-top:10px">試聽</button><p class="f">字的大小</p>'+sg('fs',[[1,'標準'],[1.15,'大'],[1.3,'特大']])+'<p class="f">計分方式</p><button class="btn alt wide" id="sg">'+(s.pre=='my'?cfgText(cfg()):PRE[s.pre][0])+'</button><p class="f">備份</p><div class="row" style="margin-top:0"><button class="btn alt" id="bk">備份成檔案</button><button class="btn alt" id="rs">讀回備份</button></div><input type="file" id="fi" accept=".json,application/json" hidden><p class="f">語言</p><div class="chips st" id="lg" style="display:grid;grid-template-columns:1fr 1fr"></div><p class="sub sm" style="margin-top:16px">名單和戰績只存在這支手機，不會傳出去。這個 App 不能上網，也沒有廣告。</p><p class="sub sm">版本 '+VER+'　平安祈福工作室</p><button class="btn wide" id="ok" style="margin-top:14px">好了</button>',function(){if(view=='s')dS();});
  on('[data-k]',function(d){s[d.k]=+d.z;save();if(d.k=='fs')document.documentElement.style.setProperty('--fs',s.fs);$$('[data-k="'+d.k+'"]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.z==d.z);});if(d.k!='fs'&&s.say)say(L10.t('四，二，一'));});
  L10.picker($('#lg'),'');$('#ty').onclick=function(){say(L10.t('四，二，一。換發球，二，四，一。'),1);};$('#sg').onclick=function(){onX=null;cfgDlg(setDlg);};$('#ok').onclick=closeDlg;
  $('#bk').onclick=function(){var t=JSON.stringify(D);if(B&&B.exportBackup)return B.exportBackup(t,L10.t('匹克球備份.json'));var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'pickle',v:1,data:t})],{type:'application/json'}));a.download=L10.t('匹克球備份.json');a.click();};
  $('#rs').onclick=function(){if(B&&B.importBackup)return B.importBackup();$('#fi').click();};$('#fi').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var o;try{o=JSON.parse(r.result);}catch(e){}window.__restore(o&&o.app=='pickle'?'ok':'bad',o&&o.data);};r.readAsText(f);};}
window.__share=function(){toast('沒傳成，請再試一次。');};
window.__backup=function(s){if(s=='ok')toast('備份好了。');else if(s=='error')toast('沒備份成，請再試一次。');};
window.__restore=function(s,t){if(s=='cancel')return;var o;try{o=JSON.parse(t);}catch(e){}if(s!='ok'||!o||o.v!=1||!o.set||!Array.isArray(o.H))return toast('這個檔案不是備份檔。');dlg('<h2>要換成備份裡的資料嗎？</h2><p>現在手機裡的名單和戰績會被蓋掉。</p><div class="row"><button class="btn" id="y1">換成備份</button><button class="btn alt" id="n1">取消</button></div>');$('#n1').onclick=closeDlg;$('#y1').onclick=function(){D=o;save();load();closeDlg();document.documentElement.style.setProperty('--fs',D.set.fs);go('g');toast('讀回來了。');};};
document.addEventListener('keydown',function(e){if(e.key=='Escape')window.__back();});
setInterval(function(){if(view=='g'&&D.G&&D.G.on&&!$('.dlg')&&!$('#ov').innerHTML&&!document.hidden){var y=window.scrollY;$$('.ct .hd span').forEach(function(s,i){var c=D.G.C[i];if(c&&c.m&&s.hasAttribute('data-mn')){var t=min(c.m.t0);s.textContent=(t?'打了 '+t+' 分鐘':'剛上場')+(c.m.s?'，連打':'');}});}},20000);
go('g');
})();
