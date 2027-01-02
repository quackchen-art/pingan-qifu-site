(function(){'use strict';
var VER='0.2.1',C=window.CORE,LV=window.LEVELS,$=function(i){return document.getElementById(i)},NB=window.AndroidBridge,mem={};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
function get(k,d){try{var v=localStorage.getItem(k);return v==null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}}
function put(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var EN={sub:'Four cards. One thing in common.',en:'Classic',tw:'Taiwan postcards',zh:'台灣中文版',lvl:'Level',filed:function(a,b){return a+' of '+b+' filed'},undo:'Undo',hint:'Hint',desk:'Desk<br>1 card',back:'Back',how:'How to play',snd1:'Turn sound off',snd0:'Turn sound on',
  empty:'Empty',s1:'Which cards belong together? Tap one, then tap an empty drawer.',s2:'Now find another card that belongs with it.',s3:'Four that belong together close the drawer and show you why.',
  start:'Only the front card in each stack can move.',no:'Those don’t belong together.',alt:function(w,l){return 'Good thinking! But '+w+' is needed somewhere else.'},dup:'One of your open drawers already fits that card.',nod:'The desk is taken.',
  shut:function(l){return l+'!'},stuck:'No move left from here. Undo and try another way.',feel:'Going in circles? Tap Hint and I’ll show you the way out.',goback:function(n){return n===1?'Go back 1 move':'Go back '+n+' moves'},stay:'Keep looking',blocked:'This one leads to a dead end',blocked2:'No harm done. You can step back to where it still works.',h1:function(w){return 'Look at '+w+'.'},
  win:['Filed away!','Neatly done!','All in order!'],m0:'No mistakes, no hints.',m1:function(m,h){var o=[];if(m)o.push(m+(m===1?' mistake':' mistakes'));if(h)o.push(h+(h===1?' hint':' hints'));return o.join(', ')+'.'},next:'Next level',again:'Play again',share:'Share result',home:'All levels',copied:'Copied. Paste it anywhere.',end:'That was the last level in this set.',
  rules:['Every card belongs to a group of four, but nobody tells you what the groups are.','Start a group in an empty drawer, then add the other three. When it’s complete, the drawer shows its label and closes, ready for the next group.','You can also stack a card on another card from the same group, or put any card in an empty column or on the desk.','All cards are face up. No timer, no move limit, and undo as much as you like.'],ok:'Got it',restart:'Start this level over',priv:'Privacy policy',ver:'Version',more:'Our other apps',reset:'Clear all progress',resetQ:'All stars and the game in progress will be erased. This can’t be undone.',resetY:'Erase everything',resetN:'Keep my progress',cleared:'Progress cleared.'};
var ZH={sub:'四張牌，找出一個共同點。',en:'English',tw:'Taiwan postcards',zh:'台灣中文版',lvl:'第',filed:function(a,b){return '收好 '+a+' 組，共 '+b+' 組'},undo:'上一步',hint:'提示',desk:'桌面<br>放 1 張',back:'返回',how:'怎麼玩',snd1:'關掉聲音',snd0:'打開聲音',
  empty:'空抽屜',s1:'哪幾張是同一類？先點一張，再點空抽屜。',s2:'再找一張跟它同類的。',s3:'湊滿四張，抽屜會關起來，告訴你答案。',
  start:'每一疊只有最前面那張可以動。',no:'這兩個不是同一類。',alt:function(w){return '想得不錯！不過「'+w+'」要留給別組。'},dup:'已經有一個開著的抽屜適合這張。',nod:'桌面已經有牌了。',
  shut:function(l){return l+'！'},stuck:'這裡沒有路了。退回幾步，換個方法。',feel:'好像在繞圈子？按「提示」，告訴你怎麼回到對的路。',goback:function(n){return '退回 '+n+' 步'},stay:'我再想想',blocked:'這樣走下去會卡住',blocked2:'沒關係，可以退回還走得通的地方。',h1:function(w){return '看看「'+w+'」。'},
  win:['全部收好了！','收得真整齊！','一張都沒漏！'],m0:'沒有放錯，也沒有用提示。',m1:function(m,h){var o=[];if(m)o.push('放錯 '+m+' 次');if(h)o.push('提示 '+h+' 次');return o.join('，')+'。'},next:'下一關',again:'再玩一次',share:'分享成績',home:'回到關卡',copied:'複製好了，可以貼到 LINE。',end:'這一組關卡全部玩完了。',
  rules:['每張牌都屬於某一類，一類四張，但不會先告訴你是哪一類。','先在空抽屜放一張，再把同類的另外三張放進去。湊滿四張，抽屜會說出答案並關起來，空出來給下一類。','同一類的牌也可以疊在一起；空的欄位和桌面，什麼牌都能放。','所有牌都看得到。不計時、不限步數，想退回幾步都可以。'],ok:'知道了',restart:'這一關重來',priv:'隱私權政策',ver:'版本',more:'我們的其他 App',reset:'清除全部進度',resetQ:'所有星星和玩到一半的關卡都會清掉，找不回來。',resetY:'全部清掉',resetN:'留著',cleared:'進度清好了。'};
var S=Object.assign({deck:'en',snd:1},get('fa.set',{})),P=get('fa.done',{}),T=function(){return S.deck==='zh'?ZH:EN};if(!LV[S.deck])S.deck='en';
var L=null,G=null,sel=null,els={},box={},busy=0,hintT=0;

/* ── 聲音：紙、抽屜、放錯 ── */
var AC=null;function snd(k){if(!S.snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var t=AC.currentTime,n=AC.createBufferSource(),len=k==='shut'?.22:.07,b=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,k==='shut'?2:3);n.buffer=b;var f=AC.createBiquadFilter(),g=AC.createGain();f.type=k==='shut'?'lowpass':'bandpass';f.frequency.value=k==='shut'?420:k==='no'?300:2600;g.gain.value=k==='shut'?.9:.28;n.connect(f);f.connect(g);g.connect(AC.destination);n.start(t);
  if(k==='shut'||k==='win')(k==='win'?[523,659,784]:[392]).forEach(function(h,j){var o=AC.createOscillator(),q=AC.createGain();o.type='triangle';o.frequency.value=h;q.gain.setValueAtTime(0,t+j*.11);q.gain.linearRampToValueAtTime(.16,t+j*.11+.02);q.gain.exponentialRampToValueAtTime(.001,t+j*.11+.45);o.connect(q);q.connect(AC.destination);o.start(t+j*.11);o.stop(t+j*.11+.5)})}catch(e){}}

/* ── 首頁 ── */
function show(v){['v-home','v-game'].forEach(function(x){$(x).hidden=x!==v})}
function sndIcon(){$('h-snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+(S.snd?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';$('h-snd').setAttribute('aria-label',S.snd?T().snd1:T().snd0);$('h-how').setAttribute('aria-label',T().how)}
function home(){L=null;show('v-home');var t=T();document.documentElement.lang=S.deck==='zh'?'zh-Hant':'en';$('h-s').textContent=t.sub;sndIcon();
  $('decks').innerHTML='';['en','tw','zh'].forEach(function(k){var b=document.createElement('button');b.type='button';b.textContent=t[k];b.setAttribute('aria-pressed',String(S.deck===k));b.onclick=function(){S.deck=k;put('fa.set',S);home()};$('decks').append(b)});
  var c=$('cab');c.textContent='';var D=LV[S.deck],mx=-1;D.forEach(function(_,i){if(P[S.deck+i])mx=i});var nx=-1;
  D.forEach(function(l,i){var b=document.createElement('button'),d=P[S.deck+i];b.type='button';b.className='lv';if(!d&&nx<0){nx=i;b.classList.add('next')}b.disabled=i>mx+3;b.setAttribute('aria-label',lname(i)+(d?', '+d+'/3':''));b.innerHTML='<span class="hold">'+(i+1)+'</span><span class="st">'+(d?'★★★'.slice(0,d)+'☆☆☆'.slice(d):'')+'</span><span class="pull"></span>';b.onclick=function(){start(i)};c.append(b)})}
function lname(i){return S.deck==='zh'?'第 '+(i+1)+' 關':'Level '+(i+1)}
$('h-snd').onclick=function(){S.snd=S.snd?0:1;put('fa.set',S);sndIcon();snd('put')};

/* ── 開一關 ── */
function fresh(){return {s:{c:L.c.map(function(a){return a.slice()}),d:Array(L.d).fill(null),k:Array(L.k).fill(-1)},full:[],miss:0,hint:0,his:[]}}
function start(i,again){L=LV[S.deck][i];L.i=i;var sv=get('fa.now',null);G=!again&&sv&&sv.k===S.deck+i&&sv.v===L.w.join()?sv.G:fresh();sel=null;busy=0;show('v-game');$('g-t').textContent=lname(i);
  $('undo').lastChild.textContent=T().undo;$('hint').lastChild.textContent=T().hint;$('g-back').setAttribute('aria-label',T().back);$('g-how').setAttribute('aria-label',T().how);
  build();lay(true);say(i===0&&!G.his.length?T().s1:!G.his.length?T().start:'');if(!get('fa.how',0)&&!(i===0)){how()}}
function keep(){put('fa.now',{k:S.deck+L.i,v:L.w.join(),G:G})}
function say(t){$('say').textContent=t||''}

/* ── 畫面 ── */
function build(){var b=$('board');b.textContent='';els={};
  function sp(cls,t,i){var e=document.createElement('button');e.type='button';e.className='spot '+cls;e._t={t:t,i:i};b.append(e);els[t+i]=e;return e}
  for(var i=0;i<L.d;i++)sp('dr','d',i);for(i=0;i<L.k;i++)sp('desk','k',i);for(i=0;i<4;i++)sp('col','c',i);
  L.w.forEach(function(w,x){var e=document.createElement('button');e.type='button';e.className='card';e.innerHTML='<span>'+esc(w)+'</span>';e._x=x;b.append(e);els['x'+x]=e})}
var cv=document.createElement('canvas').getContext('2d');
function fit(e,w,W){var f=19;cv.font='600 19px Slab,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';var m=cv.measureText(w).width;if(m>W-8)f=Math.max(11.5,Math.floor(19*(W-8)/m*4)/4);e.firstChild.style.fontSize=f+'px'}
function place(e,x,y,w,h){e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px';e._b={x:x,y:y,w:w,h:h}}
function lay(first){if(!L)return;var b=$('board'),W=b.clientWidth,H=b.clientHeight,g=6,cw=(W-g*3)/4,dh=H<360?100:H<520?118:136,dw=(W-cw-g*L.d)/L.d,t=T(),s=G.s;
  for(var i=0;i<L.d;i++){place(els['d'+i],i*(dw+g),0,dw,dh);drawer(i)}
  var kh=(dh-g*(L.k-1))/L.k;for(i=0;i<L.k;i++){place(els['k'+i],W-cw,i*(kh+g),cw,kh);els['k'+i].innerHTML=L.k>1?t.desk.split('<br>')[0]:t.desk;els['k'+i].setAttribute('aria-label',t.desk.replace('<br>',', '))}
  var y0=dh+12,mx=Math.max.apply(0,s.c.map(function(a){return a.length}).concat([4])),ch=Math.min(H<360?60:78,H-y0-4),st=Math.max(24,Math.min(50,(H-y0-ch-4)/(mx-1))),hd=Math.min(38,st-3);b.style.setProperty('--hd',hd+'px');
  for(i=0;i<4;i++){place(els['c'+i],i*(cw+g),y0,cw,ch);els['c'+i].setAttribute('aria-label',(i+1)+'')}
  box={cw:cw,ch:ch,kh:kh};L.w.forEach(function(w,x){els['x'+x].hidden=true});
  function put1(x,X,Y,h,z,tp,lk){var e=els['x'+x];e.hidden=false;e.style.width=cw+'px';e.style.height=h+'px';e.style.zIndex=z;e.classList.toggle('cov',!tp);e.classList.toggle('lk',!!lk);e._p={x:X,y:Y};if(first)e.style.transition='none';e.style.transform='translate('+X+'px,'+Y+'px)';e.tabIndex=tp?0:-1;fit(e,L.w[x],cw);if(first){e.offsetWidth;e.style.transition=''}}
  s.c.forEach(function(a,i){a.forEach(function(x,j){var n=C.size(s,{t:'c',i:i},L.g);put1(x,i*(cw+g),y0+j*st,ch,10+j,j>=a.length-n,n>1&&j>a.length-n)})});
  s.k.forEach(function(x,i){if(x>=0)put1(x,W-cw,i*(kh+g),Math.min(kh,ch+8),10,true)});
  marks();$('undo').disabled=!G.his.length;$('g-n').textContent=t.filed(G.full.length,L.n.length)}
function drawer(i,shutG){var e=els['d'+i],d=G.s.d[i],t=T();if(shutG!=null){e.innerHTML='<span class="hold">'+esc(L.n[shutG])+'</span><span class="in">'+L.w.filter(function(_,x){return L.g[x]===shutG}).map(function(w){return '<span>'+esc(w)+'</span>'}).join('')+'</span>';shrink(e);return}
  e.innerHTML='<span class="hold q">'+(d?'?':'&nbsp;')+'</span><span class="in">'+(d?d.map(function(x){return '<span>'+esc(L.w[x])+'</span>'}).join(''):'<i>'+t.empty+'</i>')+'</span><span class="dots">'+[0,1,2,3].map(function(j){return '<b'+(d&&j<d.length?' class="f"':'')+'></b>'}).join('')+'</span>';shrink(e);
  e.setAttribute('aria-label',d?d.map(function(x){return L.w[x]}).join(', ')+' '+d.length+'/4':t.empty)}
function shrink(e){var h=e.querySelector('.hold');h.style.flexShrink=0;h.style.fontSize='';if(h.scrollWidth>h.clientWidth||h.offsetHeight>29)h.style.fontSize='13px';if(h.scrollWidth>h.clientWidth)h.style.fontSize='11px';var n=e.querySelector('.in'),f=18;n.style.fontSize='18px';while(f>10.5&&(n.scrollWidth>n.clientWidth||e.scrollHeight>e.clientHeight+1)){f-=.5;n.style.fontSize=f+'px'}}
function marks(){Object.keys(els).forEach(function(k){els[k].classList.remove('can','up')});if(!sel)return;stack(sel).forEach(function(x){els['x'+x].classList.add('up')})}
function stack(f){var s=G.s;if(f.t==='k')return [s.k[f.i]];var a=s.c[f.i];return a.slice(a.length-C.size(s,f,L.g))}
function where(x){var s=G.s,r=null;s.c.forEach(function(a,i){var j=a.indexOf(x);if(j>=0)r={t:'c',i:i,top:j>=a.length-C.size(s,{t:'c',i:i},L.g)}});s.k.forEach(function(y,i){if(y===x)r={t:'k',i:i,top:true}});return r}

/* ── 走一步 ── */
function snap(){return JSON.stringify({s:G.s,full:G.full})}
function shake(f){stack(f).forEach(function(x){var e=els['x'+x];e.classList.remove('no');e.offsetWidth;e.classList.add('no')});snd('no')}
function go(f,t){if(busy)return;var s=G.s,x=C.top(s,f),j=C.judge(s,L.g,f,t);sel=null;
  if(j==='x'){marks();if(t.t==='k')say(T().nod);lay();return}
  if(j==='no'){lay();var o=t.t==='d'?s.d[t.i][0]:s.c[t.i][s.c[t.i].length-1],al=L.a[x].indexOf(L.g[o])>=0;if(!al)G.miss++;shake(f);say(al?T().alt(L.w[x]):T().no);keep();return}
  if(j==='dup'){lay();G.miss++;shake(f);say(T().dup);keep();return}
  G.his.push(snap());var r=C.apply(s,L.g,f,t);
  G.s=r.s;if(r.full>=0)G.full.push(r.full);snd('put');say('');
  if(r.full>=0){busy=1;lay();var e=els['d'+t.i];drawer(t.i,r.full);e.classList.remove('shut');e.offsetWidth;e.classList.add('shut');say(T().shut(L.n[r.full]));setTimeout(function(){snd('shut')},60);var me=G;
    setTimeout(function(){if(me!==G||!L)return;busy=0;e.classList.remove('shut');drawer(t.i);if(C.done(G.s))win();else after()},C.done(G.s)?1100:1500);keep();return}
  keep();lay();if(L.i===0&&S.deck!=='x'){var n=G.his.length;if(n===1)say(T().s2);else if(n===2)say(T().s3)}after()}
/* 已經走進死路又多繞了幾步，才輕輕提一下；剛走錯不馬上講，讓他自己想 */
function after(){if(C.done(G.s))return;if(!C.moves(G.s,L.g).length){say(T().stuck);return}if(C.solve(G.s,L.g,8000)===null){G.lost=(G.lost||0)+1;if(G.lost>=4)say(T().feel)}else G.lost=0}
$('undo').onclick=function(){if(busy||!G.his.length)return;back(1);say('')};
function back(n){var o;while(n--)o=G.his.pop();o=JSON.parse(o);G.s=o.s;G.full=o.full;sel=null;keep();lay()}
$('hint').onclick=function(){if(busy)return;sel=null;var r=C.solve(G.s,L.g,30000);if(r&&r.length){G.hint++;var m=r[0],x=C.top(G.s,m.f);keep();marks();els['x'+x].classList.add('can');var tg=m.t.t==='c'&&G.s.c[m.t.i].length?els['x'+G.s.c[m.t.i][G.s.c[m.t.i].length-1]]:els[m.t.t+m.t.i];tg.classList.add('can');say(T().h1(L.w[x]));return}
  if(r===undefined){say(T().stuck);return}
  for(var n=1;n<=G.his.length;n++){var o=JSON.parse(G.his[G.his.length-n]);if(C.solve(o.s,L.g,30000)){dlg('<h2>'+T().blocked+'</h2><p>'+T().blocked2+'</p><button class="btn" id="b-y">'+T().goback(n)+'</button><button class="btn alt" id="b-n">'+T().stay+'</button>');$('b-y').onclick=function(){undlg();G.hint++;back(n);say('')};$('b-n').onclick=undlg;return}}};

/* ── 點和拖 ── */
var dr=null;
function hit(cx,cy){var r=$('board').getBoundingClientRect(),x=cx-r.left,y=cy-r.top,W=box.cw+6;if(y<els.d0._b.h+6){for(var i=0;i<L.d;i++){var b=els['d'+i]._b;if(x>=b.x-3&&x<=b.x+b.w+3)return {t:'d',i:i}}for(i=0;i<L.k;i++){b=els['k'+i]._b;if(y<=b.y+b.h+3)return {t:'k',i:i}}return null}
  return {t:'c',i:Math.max(0,Math.min(3,Math.floor(x/W)))}}
$('board').addEventListener('pointerdown',function(e){if(busy||dr||e.button>0)return;var c=e.target.closest('.card'),w=c&&where(c._x);dr={id:e.pointerId,x:e.clientX,y:e.clientY,w:w,mv:false,c:c,sp:e.target.closest('.spot')};try{$('board').setPointerCapture(e.pointerId)}catch(_){}});
$('board').addEventListener('pointermove',function(e){if(!dr||dr.id!==e.pointerId||!dr.w||!dr.w.top)return;var dx=e.clientX-dr.x,dy=e.clientY-dr.y;if(!dr.mv&&dx*dx+dy*dy<80)return;if(!dr.mv){dr.mv=true;sel=dr.w;marks();say('')}
  stack(dr.w).forEach(function(x){var q=els['x'+x];q.classList.add('drag');q.style.transform='translate('+(q._p.x+dx)+'px,'+(q._p.y+dy)+'px)'})});
function endp(e,cancel){if(!dr||dr.id!==e.pointerId)return;var d=dr;dr=null;if(d.mv){stack(d.w).forEach(function(x){els['x'+x].classList.remove('drag')});var t=cancel?null:hit(e.clientX,e.clientY);if(!t||t.t===d.w.t&&t.i===d.w.i){sel=null;lay();return}go(d.w,t);return}
  if(cancel)return;tap(d.w,d.sp?d.sp._t:null)}
$('board').addEventListener('pointerup',function(e){endp(e)});$('board').addEventListener('pointercancel',function(e){endp(e,true)});
function tap(w,sp){if(busy)return;if(sel){var t=w?{t:w.t,i:w.i}:sp;if(!t)return;if(t.t===sel.t&&t.i===sel.i){sel=null;marks();return}go(sel,t);return}
  if(!w)return;sel={t:w.t,i:w.i};marks();snd('put')}
$('board').addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var c=e.target.closest('.card'),s=e.target.closest('.spot');if(!c&&!s)return;e.preventDefault();tap(c&&where(c._x),s&&s._t)});

/* ── 過關 ── */
function win(){var st=G.miss===0&&G.hint===0?3:G.miss<=2&&G.hint<=2?2:1,k=S.deck+L.i,t=T(),last=L.i>=LV[S.deck].length-1;P[k]=Math.max(P[k]||0,st);put('fa.done',P);put('fa.now',null);snd('win');
  dlg('<h2>'+t.win[L.i%3]+'</h2><p class="big" aria-label="'+st+'/3">'+'★★★'.slice(0,st)+'☆☆☆'.slice(st)+'</p><p>'+(G.miss||G.hint?t.m1(G.miss,G.hint):t.m0)+(last?'<br>'+t.end:'')+'</p><div>'+G.full.map(function(g){return '<div class="gr"><b>'+esc(L.n[g])+'</b><span>'+L.w.filter(function(_,x){return L.g[x]===g}).map(esc).join(S.deck==='zh'?'、':', ')+'</span>'+(L.t&&L.t[g]?'<em>'+esc(L.t[g])+'</em>':'')+'</div>'}).join('')+'</div><button class="btn" id="w-n">'+(last?t.home:t.next)+'</button><button class="btn alt" id="w-s">'+t.share+'</button>'+(st<3?'<button class="btn alt" id="w-a">'+t.again+'</button>':''));
  var i=L.i;$('w-n').onclick=function(){undlg();last?home():start(i+1)};if($('w-a'))$('w-a').onclick=function(){undlg();start(i,true)};
  $('w-s').onclick=function(){var x='Filed Away · '+lname(i)+' '+'★★★'.slice(0,st)+'☆☆☆'.slice(st),b=this;if(NB&&NB.shareText){NB.shareText(x);return}if(navigator.share){navigator.share({text:x}).catch(function(){});return}var ok=function(){b.textContent=t.copied};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,function(){b.textContent=x});else b.textContent=x}}

/* ── 小視窗 ── */
var lastF=null;
function dlg(h){lastF=document.activeElement;$('dlg-b').innerHTML=h;$('dlg').hidden=false;$('dlg-b').scrollTop=0;var b=$('dlg-b').querySelector('button');b&&b.focus({preventScroll:true})}
function undlg(){$('dlg').hidden=true;$('dlg-b').textContent='';if(lastF&&document.contains(lastF))lastF.focus({preventScroll:true})}
/* 我們的其他 App：只放已經正式上架、這個語言用得到的（FACTORY.md「App 之間互相引流」） */
var MORE=[{p:'com.pinganqifu.app',n:'平安祈福',t:'每天一張祝福圖，傳給家人報平安',l:['zh']}];
function about(t){var lg=S.deck==='zh'?'zh':'en',m=MORE.filter(function(x){return x.l.indexOf(lg)>=0});
  return '<div class="about">'+(m.length?'<p>'+t.more+'</p>'+m.map(function(x){return '<a class="mo" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id='+x.p+'&amp;referrer=utm_source%3Dfiled%26utm_medium%3Dapp"><b>'+esc(x.n)+'</b>'+esc(x.t)+'</a>'}).join(''):'')+
  '<a target="_blank" rel="noopener" href="https://quackchen-art.github.io/pingan-qifu-site/filed-privacy.html">'+t.priv+'</a><p>'+t.ver+' '+VER+' · 平安祈福工作室</p><button class="btn alt" id="o-x">'+t.reset+'</button></div>'}
function how(){put('fa.how',1);var t=T(),inG=!!L;dlg('<h2>'+t.how+'</h2><div class="how">'+t.rules.map(function(r){return '<p>'+r+'</p>'}).join('')+'</div><button class="btn" id="o-k">'+t.ok+'</button>'+(inG&&G&&G.his.length?'<button class="btn alt" id="o-r">'+t.restart+'</button>':'')+(inG?'':about(t)));$('o-k').onclick=undlg;if($('o-r'))$('o-r').onclick=function(){undlg();start(L.i,true)};
  if($('o-x'))$('o-x').onclick=function(){dlg('<h2>'+t.reset+'</h2><p>'+t.resetQ+'</p><button class="btn" id="x-n">'+t.resetN+'</button><button class="btn alt" id="x-y">'+t.resetY+'</button>');$('x-n').onclick=undlg;$('x-y').onclick=function(){Object.keys(P).forEach(function(k){delete P[k]});put('fa.done',P);put('fa.now',null);undlg();home();say('');$('h-s').textContent=t.cleared}}}
$('g-how').onclick=function(){if(!busy)how()};$('h-how').onclick=function(){how()};$('g-back').onclick=home;
$('dlg').onclick=function(e){if(e.target===this&&!$('w-n'))undlg()};
window.__back=function(){if(!$('dlg').hidden){if($('w-n')){undlg();home()}else undlg();return true}if(L){home();return true}return false};
addEventListener('resize',function(){lay(true)});
window.__sh=shrink;window.__fa={get L(){return L},get G(){return G},go:go,lay:function(){lay(true);after()},start:start,home:home,P:P,S:S,busy:function(){return busy}};
home();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){lay(true)});
})();
