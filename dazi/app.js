'use strict';
const B=window.AndroidBridge||null,$=i=>document.getElementById(i);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ── 資料：只有自己加的句子、最近說過的、設定 ── */
const KEY='dazi',blank=()=>({v:1,set:{fs:'',who:'',th:'w',say:0,bright:1,intro:0},mine:[],recent:[],fix:[]});
let DB=blank(),loadOk=true;
const valid=d=>d&&typeof d==='object'&&Array.isArray(d.mine)&&Array.isArray(d.recent);
function norm(d){const b=blank();d.set=Object.assign(b.set,d.set||{});const s=x=>typeof x==='string'&&x.trim();d.mine=d.mine.filter(s).slice(0,100);d.recent=d.recent.filter(s).slice(0,12);d.fix=(Array.isArray(d.fix)?d.fix:[]).filter(x=>Array.isArray(x)&&s(x[0])&&s(x[1])&&[...x[0]].length>1).slice(0,60);return d;}
try{const r=localStorage.getItem(KEY);if(r){const d=JSON.parse(r);if(valid(d))DB=norm(d);else loadOk=false;}}catch(e){loadOk=false;}
if(!loadOk)try{localStorage.setItem(KEY+'_bad',localStorage.getItem(KEY)||'');}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));return true;}catch(e){toast('存不進去，手機空間可能滿了');return false;}}
function setFs(){const f=DB.set.fs;document.documentElement.dataset.fs=f||'s';document.documentElement.style.setProperty('--fs',f==='x'?1.35:f==='l'?1.18:1);}
/* ── 畫面 ── */
let ST=[],cur=null;const V={};
function go(v,a){if(cur){cur.y=scrollY;ST.push(cur);}cur={v,a:a||{},y:0};draw();scrollTo(0,0);}
function swap(v,a){cur={v,a:a||{},y:0};draw();scrollTo(0,0);}
function back(){hush();if(!ST.length)return false;cur=ST.pop();draw();scrollTo(0,cur.y||0);return true;}
function home(){hush();ST=[];cur={v:'home',a:{},y:0};draw();scrollTo(0,0);}
const FULL=['show','ans','write'];
function draw(){const f=FULL.includes(cur.v);$('app').dataset.v=cur.v;$('app').className=f?'th-'+DB.set.th:'';document.body.className=f?'full th-'+DB.set.th:'';$('app').innerHTML=V[cur.v](cur.a);if(B)B.setShow(f,!!DB.set.bright);if(V[cur.v].after)V[cur.v].after(cur.a);}
const redraw=()=>{const y=scrollY;draw();scrollTo(0,y);};
const top_=t=>'<div class="top"><button class="back" data-a="back">‹ 返回</button><h2>'+esc(t)+'</h2></div>';
let tt=0;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3200);}
function modal(h){$('mbox').innerHTML=h;$('modal').classList.add('on');}
/* 收鍵盤：輸入法可能慢半拍又跳出來，所以隔一下再收；正在打字就不收 */
function noKb(){const e=document.activeElement;if(B&&B.hideKeyboard&&!(e&&/TEXTAREA|INPUT/.test(e.tagName)))B.hideKeyboard();}
function closeM(){const e=document.activeElement;if(e&&/TEXTAREA|INPUT/.test(e.tagName)){e.blur();noKb();for(const t of[150,450,900])setTimeout(noKb,t);}$('modal').classList.remove('on');$('mbox').innerHTML='';}
function speak(t){if(B)B.speak(t);}function hush(){if(B)B.stopSpeak();}
window.__tts=()=>toast('這支手機沒有中文語音，看字就好');
window.__back=()=>{if($('modal').classList.contains('on')){closeM();return true;}return back();};
window.__stop=()=>{};window.__resume=()=>{};
const MIC='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="6" width="20" height="33" rx="10" fill="currentColor"/><path d="M13 30a19 19 0 0 0 38 0M32 49v9M22 58h20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
/* ── 首頁 ── */
const isMe=()=>DB.set.who==='me';
const tile=c=>'<button data-a="cat" data-id="'+c.id+'"'+(c.id==='sos'?' class="sos"':'')+'><i>'+c.e+'</i>'+c.n+'</button>',CT=i=>CATS.find(c=>c.id===i);
V.home=()=>{const me=isMe(),sick='<button data-a="body" class="sick"><i>'+man(-1)+'</i>哪裡不舒服</button>',mine='<button data-a="mine"><i>⭐</i>我的句子</button>',fam=['eat','out','doc','home','love'].map(i=>tile(CT(i))).join('');
 return '<div class="top"><h1>說話變大字</h1><button class="gear" data-a="set" aria-label="設定">⚙️</button></div>'+
 '<button class="mic" data-a="voice">'+MIC+'<span>'+(me?'請對方說話':'按這裡，說一句')+'<small>'+(me?'他說的話，變成大字給我看':'說完變成大字，拿給他看')+'</small></span></button>'+
 (me?'<button class="ask" data-a="askt"><i>🙋</i><span>「我聽不清楚，<wbr>請打字給我看」<small>按一下，拿給對方看</small></span></button>':'')+
 '<div class="two"><button data-a="type">⌨️ 打字</button><button data-a="write">✍️ 手寫</button></div>'+
 '<p class="gh">'+(me?'不想說話，按一下就好':'常用的話，按一下就好')+'</p><div class="cats">'+(me?tile(CT('me'))+sick+'<button data-a="help" class="sos"><i>🚨</i>幫我打 119</button>'+mine:fam+sick+tile(CT('sos'))+mine)+'</div>'+
 (me?'<details class="more"'+(cur&&cur.a.o?' open':'')+'><summary>家人常跟我說的話</summary><div class="cats">'+fam+'</div></details>':'')+
 (DB.recent.length?'<p class="gh">剛剛的話</p>'+DB.recent.slice(0,5).map((t,i)=>'<button class="ln" data-a="rec" data-i="'+i+'">'+esc(t)+'</button>').join('')+'<button class="lnk" data-a="clr">清掉這些</button>':'');};
V.cat=({id})=>{const c=CATS.find(x=>x.id===id);return top_(c.e+' '+c.n)+(c.id==='me'?'<p class="sub">按一下，把手機拿給對方看。</p>':'')+c.s.map((s,i)=>'<button class="ln" data-a="ph" data-id="'+id+'" data-i="'+i+'">'+esc(s.t.replace('[時]',DZ?'＿':'＿點'))+'</button>').join('')+'<button class="lnk" data-a="mine">沒有想說的？自己加一句</button>';};
V.mine=()=>top_('⭐ 我的句子')+(DB.mine.length?DB.mine.map((t,i)=>'<div class="mrow"><button class="ln" data-a="my" data-i="'+i+'">'+esc(t)+'</button><button class="del" data-a="mdel" data-i="'+i+'" aria-label="刪除">🗑️</button></div>').join(''):'<p class="empty">把家裡常說的話存起來，<br>下次按一下就好。<br>例如：「垃圾車來了」</p>')+'<button class="btn pri" data-a="madd">＋ 加一句</button>';
V.time=({t})=>top_('幾點？')+'<div class="cats three">'+HOURS.map(h=>'<button data-a="hr" data-h="'+h+'">'+h+'</button>').join('')+'</div><label class="half"><input type="checkbox" id="half"> 半（例：六點半）</label>';
/* ── 大字畫面 ── */
let FLIP=false,WIDE=false;
function remember(t){DB.recent=[t].concat(DB.recent.filter(x=>x!==t)).slice(0,12);save();}
function show(t,o,rep){t=String(t).trim();if(!t)return;o=o||{};if(!o.quiet)remember(t);const a=Object.assign({t},o);if(rep)swap('show',a);else go('show',a);if(DB.set.say)speak(t);}
const flipCls=()=>(FLIP?' flip':'')+(WIDE?' wide':'');
/* 照詞語斷行，標點跟著前一個詞；避免「不清／楚」 */
let SEG=null;try{SEG=new Intl.Segmenter(L10.lang==='ja'?'ja':'zh-Hant',{granularity:'word'});}catch(e){}
const KEEP=/^(要不要|有沒有|是不是|會不會|好不好|能不能|想不想|對不對|可不可以|等一下|不清楚|不舒服|很不舒服|受不了|一點點|喘不過氣|看不清楚|計程車|垃圾車|救護車|沒關係|出去|回來)$/;
/* 記住的人名、阿珠這種稱呼也不拆開 */
const keep=x=>KEEP.test(x)||/^阿[\u3400-\u9fff]$/.test(x)||DB.fix.some(f=>f[1]===x&&[...x].length<6);
/* 英文、韓文照空白斷行；日文照詞斷，助詞跟著前一個詞 */
function wordsX(t){let w=L10.lang==='ja'&&SEG?[...SEG.segment(t)].map(x=>x.segment):t.split(/(\s+)/);if(L10.lang==='ja'){const o=[];for(const x of w){const l=o[o.length-1];if(l&&(/^[、。！？!?」』…・：]+$/.test(x)||(/^[ぁ-んー]{1,3}$/.test(x)&&!/[、。！？!?]$/.test(l)&&[...l].length<7)))o[o.length-1]+=x;else o.push(x);}w=o;}
 return w.map(x=>[...x].length>14||/^\s*$/.test(x)?esc(x):'<b>'+esc(x)+'</b>').join('');}
function words(t){if(L10.lang!=='zh')return wordsX(t);let w=SEG?[...SEG.segment(t)].map(x=>x.segment):[...t];for(let i=0;i<w.length-1;i++)for(let k=Math.min(5,w.length-i);k>1;k--)if(keep(w.slice(i,i+k).join(''))){w.splice(i,k,w.slice(i,i+k).join(''));break;}
 const o=[];for(const x of w){const l=o[o.length-1];if(l&&(/^[，。！？、；：,.!?）」』…]+$/.test(x)||(/^[了嗎呢吧啊喔啦的]$/.test(x)&&[...l].length<4&&!/[，。！？]$/.test(l))||/[（「『]$/.test(l)))o[o.length-1]+=x;else o.push(x);}
 return o.map(x=>[...x].length>6||/^\s+$/.test(x)?esc(x):'<b>'+esc(x)+'</b>').join('');}
V.show=a=>{const me=isMe(),none=a.noans||(a.a&&!a.a.length),again=c=>'<button class="'+c+'" data-a="voice2">'+MIC+' 再說一句</button>',ty=c=>'<button class="'+c+'" data-a="typerep">⌨️ 請他打字</button>';
 return '<div class="stage'+flipCls()+'"><div class="big" id="big"><span>'+words(a.t)+'</span></div></div>'+
 '<div class="ctl"><button data-a="back"><i>✕</i>關閉</button><button data-a="flip" class="'+(FLIP?'on':'')+'"><i>🔃</i>轉給對面</button><button data-a="fix"><i>✏️</i>改字</button><button data-a="more"><i>⋯</i>更多</button></div>'+
 '<div class="ctl big2">'+(a.type?ty('pri')+again(''):me&&(none||!a.a)?again('pri')+ty(''):none?again('pri'):'<button class="pri" data-a="ans">👉 換你回答</button>'+again(''))+'</div>';};
V.show.after=()=>{fit();};
function fit(){const e=$('big');if(!e)return;const s=e.firstElementChild,W=e.clientWidth,H=e.clientHeight;let lo=26,hi=260;const L=[...s.textContent].length;if(L<=1)hi=Math.min(W*.9,H*.9,420);
 const ok=f=>{s.style.fontSize=f+'px';return s.scrollWidth<=W&&s.offsetHeight<=H&&s.offsetWidth<=W&&(L>4||s.offsetHeight<f*1.6);};
 while(hi-lo>1){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}s.style.fontSize=Math.floor(lo)+'px';e.classList.toggle('scroll',s.offsetHeight>H);}
window.addEventListener('resize',()=>{if(cur&&cur.v==='show')fit();else if(cur&&cur.v==='ans')V.ans.after();});
/* ── 換你回答 ── */
/* 沒有現成回答的句子（用說的、打字的），看問法給合適的按鈕 */
const ASK=[[/痛不痛|會?痛嗎/,['會痛','不會','一點點']],[/(想|要)吃(點)?(什麼|啥)/,['飯','麵','稀飯','水果','都可以']],[/(想|要)喝(點)?(什麼|啥)/,['溫開水','茶','湯','牛奶','都可以']],[/幾點|什麼時候|哪時候/,['現在','早上','中午','下午','晚上','不知道']],
 [/(了|過)(嗎|沒有?)[？?。]?$/,['有','還沒','忘記了']],[/有沒有|有.*嗎/,['有','沒有','不知道']],[/會不會|會.*嗎/,['會','不會','不知道']],[/是不是|是.*嗎/,['是','不是','不知道']],[/好不好|可不可以|好嗎|可以嗎|行嗎/,['好','不要','等一下']],[/要不要|想不想|(要|想).*嗎/,['要','不要','等一下']],[/夠不夠|夠嗎/,['夠了','不夠']],[/冷不冷|熱不熱|(冷|熱)嗎/,['會','不會','剛好']],
 [/誰|什麼|哪|怎麼|多少|為何/,['不知道','我想一下','我寫給你看']]];
const guess=t=>{for(const [r,a] of(DZ?DZ.ask:ASK))if(r.test(t))return a;return ANS0;};
const AGAIN=DZ?DZ.again:'再說一次',WRITEIT=DZ?DZ.write:'我寫給你看';
V.ans=a=>{const s=a.a&&a.a.length?a.a:guess(a.t),x=s.includes(AGAIN)?s:s.concat([AGAIN]);return '<div class="answ'+(FLIP?' flip':'')+'"><p class="aq">'+esc(a.t)+'</p><div class="ab n'+Math.min(x.length,8)+'">'+x.map(y=>'<button data-a="rep" data-t="'+esc(y)+'">'+esc(y)+'</button>').join('')+'</div></div><div class="ctl"><button data-a="back"><i>‹</i>返回</button><button data-a="flip" class="'+(FLIP?'on':'')+'"><i>🔃</i>轉給對面</button><button data-a="writerep"><i>✍️</i>手寫</button><button data-a="typerep"><i>⌨️</i>打字</button></div>';};
V.ans.after=()=>{const bs=[...document.querySelectorAll('.ab button')];let f=Math.min(54,innerWidth*.135);for(const b of bs){b.style.whiteSpace=b.textContent.length<(L10.lang==='ja'?5:8)?'nowrap':'';}for(;f>24;f-=1){for(const b of bs)b.style.fontSize=f+'px';if(bs.every(b=>b.scrollWidth<=b.clientWidth-8+8&&b.scrollHeight<=b.clientHeight+1&&(()=>{const r=document.createRange();r.selectNodeContents(b);const q=r.getBoundingClientRect(),w=b.getBoundingClientRect();return q.width<=w.width-12&&q.height<=w.height-6;})()))break;}};
/* ── 手寫 ── */
let INK=[];
V.write=()=>'<div class="pad"><canvas id="cv"></canvas><p id="hint">用手指寫在這裡</p></div><div class="ctl"><button data-a="back"><i>✕</i>關閉</button><button data-a="wundo"><i>↩️</i>退一筆</button><button data-a="wflip"><i>🔃</i>轉給對面</button><button data-a="wclr"><i>🧽</i>全部擦掉</button></div>';
V.write.after=a=>{const c=$('cv'),r=c.parentElement.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3);c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.scale(d,d);INK=a.ink||(a.ink=[]);let s=null;
 const col=getComputedStyle(document.body).color,lw=Math.max(9,Math.min(16,r.width/28));
 window.inkDraw=()=>{g.clearRect(0,0,r.width,r.height);g.save();if(a.f){g.translate(r.width,r.height);g.rotate(Math.PI);}g.strokeStyle=col;g.fillStyle=col;g.lineWidth=lw;g.lineCap=g.lineJoin='round';for(const p of INK){g.beginPath();if(p.length<2){g.arc(p[0][0],p[0][1],lw/2,0,7);g.fill();continue;}g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[p.length-1]);g.stroke();}g.restore();$('hint').style.display=INK.length?'none':'';};
 const at=e=>{const x=e.clientX-r.left,y=e.clientY-r.top;return a.f?[r.width-x,r.height-y]:[x,y];};
 c.addEventListener('pointerdown',e=>{if(s)return;c.setPointerCapture(e.pointerId);s={id:e.pointerId};INK.push([at(e)]);inkDraw();});c.addEventListener('pointermove',e=>{if(!s||s.id!==e.pointerId)return;INK[INK.length-1].push(at(e));inkDraw();});for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{if(s&&s.id===e.pointerId)s=null;});inkDraw();};
/* ── 哪裡不舒服 ── */
function man(i){const p=BODY[i],hot='#E4572E';return '<svg viewBox="0 0 100 204" class="man" aria-hidden="true"><g fill="#9DB8D6"><circle cx="50" cy="20" r="17"/><rect x="44" y="34" width="12" height="12"/><path d="M30 46h40c8 0 11 5 12 12l5 44c.6 7-8 8-9 1l-5-34v41H27V69l-5 34c-1 7-9.6 6-9-1l5-44c1-7 4-12 12-12z"/><path d="M27 108h46l-3 82H54l-3-66h-2l-3 66H30z"/><path d="M29 188h18v10H25c0-6 1-8 4-10zM53 188h18c3 2 4 4 4 10H53z"/></g>'+(p?'<circle cx="'+p[1]+'" cy="'+p[2]+'" r="'+p[3]+'" fill="'+hot+'" opacity="'+(p[3]>30?.45:.85)+'"/>':'<circle cx="50" cy="92" r="13" fill="'+hot+'" opacity=".85"/>')+'</svg>';}
const face=(n,c)=>'<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="'+c+'"/><circle cx="21" cy="25" r="3.6" fill="#fff"/><circle cx="39" cy="25" r="3.6" fill="#fff"/><path d="'+['M20 39q10 3 20 0','M20 40h20','M20 44q10-9 20 0','M18 46q12-16 24 0'][n]+'" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'+(n>1?'<path d="M15 17l9 3M45 17l-9 3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>':'')+'</svg>';
V.body=()=>top_('哪裡不舒服？')+'<div class="cats bd">'+BODY.map((b,i)=>'<button data-a="bp" data-i="'+i+'">'+man(i)+b[0]+'</button>').join('')+'</div>';
V.feel=({i})=>top_(BODY[i][0]+'，怎麼樣？')+'<div class="fl">'+man(i)+'<div>'+FEEL[BODY[i][4]].map(f=>'<button class="btn ghost" data-a="fe" data-f="'+f+'">'+f+'</button>').join('')+'</div></div>';
V.level=({i,f})=>top_('有多不舒服？')+'<p class="q2">'+esc(bname(i,f))+'</p>'+LEVEL.map((l,k)=>'<button class="lv" data-a="lv" data-k="'+k+'" style="border-color:'+l[1]+'">'+face(k,l[1])+l[0]+'</button>').join('')+'<button class="lnk" data-a="lv" data-k="-1">不選也可以，直接給對方看</button>';
const bname=(i,f)=>DZ?BODY[i][0]+(f?DZ.sep+f:''):/肚子/.test(f)?f:BODY[i][0].replace('、','或')+(f?(/^(痛|暈|脹|癢|麻|痠|悶|乾|腫)$/.test(f)?'':'，')+f:'');
/* 用位置認（第 4 個是胸口，第 6、8 個是手和腿），各種語言都一樣 */
const URG=(i,f,k)=>{const n=(FEEL[BODY[i][4]]||[]).indexOf(f);return(i===4&&n>=0&&n<=2)||k===3||((i===6||i===8)&&n===2);};
/* ── 設定、第一次使用 ── */
V.set=()=>top_('設定')+'<div class="card"><h3>誰在用這支手機？</h3><div class="seg v">'+[['fam','我要講給重聽的家人看'],['me','我自己聽不清楚']].map(s=>'<button data-a="who" data-s="'+s[0]+'" class="'+(DB.set.who===s[0]?'on':'')+'">'+s[1]+'</button>').join('')+'</div></div>'+
 '<div class="card"><h3>大字的顏色</h3><div class="ths">'+[['w','白底黑字'],['b','黑底黃字'],['y','黃底黑字']].map(s=>'<button data-a="th" data-s="'+s[0]+'" class="th-'+s[0]+(DB.set.th===s[0]?' on':'')+'">字</button>').join('')+'</div></div>'+
 '<div class="card"><h3>選單的字</h3><div class="seg">'+[['','標準'],['l','大'],['x','特大']].map(s=>'<button data-a="fs" data-s="'+s[0]+'" class="'+(DB.set.fs===s[0]?'on':'')+'">'+s[1]+'</button>').join('')+'</div></div>'+
 (DB.fix.length?'<div class="card"><h3>會自動改的字</h3><p class="sub">說話時聽錯，會自動換成對的。</p>'+DB.fix.map((x,i)=>'<div class="mrow fx"><span>'+esc(x[0])+' → <b>'+esc(x[1])+'</b></span><button class="del" data-a="fdel" data-i="'+i+'" aria-label="刪除">🗑️</button></div>').join('')+'</div>':'')+
 '<details class="more"'+(cur&&cur.a.o?' open':'')+'><summary>其他設定</summary>'+
 '<div class="card"><h3>出現大字時，順便唸出來</h3><div class="seg">'+[[1,'要'],[0,'不要']].map(s=>'<button data-a="say_" data-s="'+s[0]+'" class="'+(+DB.set.say===s[0]?'on':'')+'">'+s[1]+'</button>').join('')+'</div></div>'+
 '<div class="card"><h3>出現大字時，螢幕調到最亮</h3><div class="seg">'+[[1,'要'],[0,'不要']].map(s=>'<button data-a="br" data-s="'+s[0]+'" class="'+(+DB.set.bright===s[0]?'on':'')+'">'+s[1]+'</button>').join('')+'</div></div>'+
 '<div class="card"><h3>我的句子備份</h3><p class="sub">換手機前存一份，新手機再讀回來。</p><button class="btn ghost" data-a="exp">存備份檔</button><button class="btn ghost" data-a="imp">從備份檔讀回</button></div>'+'</details>'+
 '<div class="card"><h3>語言</h3><div class="seg" id="lgs"></div></div><div class="card"><h3>隱私</h3><p>這個 App 不能上網、不錄音，也沒有帳號。你存的句子只在這支手機裡。</p><p>說話變字，用的是手機內建的語音輸入（多半是 Google 提供），說的話由它轉成文字，有些手機要連網才能用。你按「好，記住」的名字和字詞，會交給語音輸入當參考，讓它比較容易聽對。打字、手寫和常用句都不用網路。</p></div>'+
 '<div class="card"><h3>小提醒</h3><p>這是溝通用的小工具，不是助聽器，也不能代替看醫生。緊急時請打 119。聽力變差了，建議去耳鼻喉科檢查。</p></div>';
V.set.after=()=>L10.picker($('lgs'));
V.intro=()=>'<div class="in"><div class="demo">吃飯了！</div><h1>對手機說一句，<wbr>變成大字給他看</h1><p>家人重聽，不用一直喊。<wbr>他看得懂，按一下就能回答。</p></div><p class="gh" style="text-align:center">誰聽不清楚？</p><button class="btn pri" data-a="first" data-s="fam">家人重聽，我講給他看</button><button class="btn ghost" data-a="first" data-s="me">我自己聽不清楚</button>';
/* ── 語音 ── */
let VC=null;function voice(rep){VC={rep};if(B)B.voice(L10.t(isMe()?'請對我說一句，我看字':'請說一句話'),JSON.stringify(DB.fix.map(x=>x[1])));}
const fixT=t=>{for(const [o,n] of DB.fix)t=t.split(o).join(n);return t;};
/* 改字以後：只有「字數一樣、改 1～4 個字、不是數字時間」才問要不要記住，避免把「六點」永遠改成「七點」 */
function learnW(o,n){const a=o.trim().split(/\s+/),b=n.trim().split(/\s+/);if(L10.lang==='ja'||a.length!==b.length)return;const d=a.map((x,i)=>i).filter(i=>a[i]!==b[i]);if(!d.length||d.length>2||d[d.length-1]-d[0]>1||d.some(i=>/\d/.test(a[i]+b[i])||a[i].length<3))return;ask_(a.slice(d[0],d[d.length-1]+1).join(' '),b.slice(d[0],d[d.length-1]+1).join(' '));}
function learn(o,n){if(L10.lang!=='zh'){learnW(o,n);return;}const a=[...o],b=[...n];if(a.length!==b.length)return;let i=0,j=a.length-1;while(i<=j&&a[i]===b[i])i++;while(j>=i&&a[j]===b[j])j--;if(i>j||j-i>3)return;const H=/^[\u3400-\u9fff]$/;
 if(/[0-9零一二三四五六七八九十兩百千點半分今明昨早中晚]/.test(a.slice(i,j+1).join('')+b.slice(i,j+1).join('')))return;if(i===j){if(i>0&&H.test(a[i-1]))i--;else if(j<a.length-1&&H.test(a[j+1]))j++;else return;}
 const x=a.slice(i,j+1).join(''),y=b.slice(i,j+1).join('');ask_(x,y);}
function ask_(x,y){if(DB.fix.some(f=>f[0]===x&&f[1]===y))return;LR=[x,y];modal('<h3>以後都這樣改嗎？</h3><p class="lr">'+esc(x)+' → <b>'+esc(y)+'</b></p><p class="sub" style="text-align:center">人名常常聽錯，<wbr>記住以後就不用再改。</p><button class="btn pri" data-a="lrok">好，記住</button><button class="btn ghost" data-a="closem">只改這次</button>');}
let LR=null;
window.__voice=(st,js)=>{const c=VC||{};VC=null;let r=[];try{r=JSON.parse(js);}catch(e){}
 if(st==='ok'&&r[0]){const a=[...new Set(r.map(fixT).concat(r[0]))];show(a[0],{v:1,alt:a.slice(1,4)},c.rep&&cur.v==='show');return;}
 if(st==='none'){modal('<h3>這支手機沒有語音輸入</h3><p>可以用打字、手寫，或按常用的話。</p><button class="btn pri" data-a="type">打字</button><button class="btn ghost" data-a="closem">關閉</button>');return;}
 if(st==='error')toast('沒有聽到，再按一次試試');};
/* ── 打字 ── */
function typeBox(t,o){modal('<h3>'+(o.h||'打字')+'</h3><textarea id="tx" maxlength="200" rows="3" placeholder="'+(o.p||'想說什麼？')+'">'+esc(t||'')+'</textarea><button class="btn pri" data-a="txok" data-m="'+o.m+'">'+(o.b||'變成大字')+'</button><button class="btn ghost" data-a="closem">取消</button>');const e=$('tx');e.focus();e.setSelectionRange(e.value.length,e.value.length);}
window.__backup=s=>{if(s==='ok')toast('備份好了');else if(s==='error')toast('沒有存成功，請再試一次');};
window.__restore=(s,d)=>{if(s==='cancel')return;let x=null;if(s==='ok')try{x=JSON.parse(d);}catch(e){}if(!valid(x)){toast('這不是這個 App 的備份檔');return;}x=norm(x);DB.mine=[...new Set(DB.mine.concat(x.mine))].slice(0,100);for(const f of x.fix)if(!DB.fix.some(y=>y[0]===f[0]))DB.fix.push(f);save();redraw();toast('讀回來了，現在有 '+DB.mine.length+' 句');};
/* ── 按鈕 ── */
const A={back,home,closem:closeM,set:()=>go('set'),voice:()=>{closeM();voice(false);},voice2:()=>{closeM();voice(true);},type:()=>typeBox('',{m:'new'}),write:()=>go('write',{}),
 body:()=>{if(cur.v==='ans')ST=ST.filter(x=>x.v!=='show');if(cur.v==='ans')swap('body');else go('body');},cat:d=>go('cat',{id:d.id}),mine:()=>go('mine'),
 rec:d=>show(DB.recent[+d.i]),my:d=>show(DB.mine[+d.i]),clr:()=>{DB.recent=[];save();redraw();},
 ph:d=>{const s=CATS.find(c=>c.id===d.id).s[+d.i];if(/\[時\]/.test(s.t)){go('time',{t:s.t,a:s.a});return;}if(d.id==='me')FLIP=false;show(s.t,{a:s.a,type:s.type,go:s.go});},
 hr:d=>{const h=$('half').checked?(DZ?DZ.half(d.h):d.h+'半'):d.h,x=cur.a;show(x.t.replace('[時]',h),{a:x.a},true);},
 flip:()=>{FLIP=!FLIP;redraw();},wide:()=>{WIDE=!WIDE;closeM();redraw();},say:()=>{closeM();speak(cur.a.t);},
 ans:()=>{const x=cur.a;if(x.go==='body'||(DZ?DZ.bodyq:/哪裡(不舒服|痛|會痛|在痛)|哪邊(不舒服|痛)/).test(x.t)){FLIP=false;go('body');return;}go('ans',{t:x.t,a:x.a});},rep:d=>{if(d.t===WRITEIT){swap('write',{});return;}show(d.t,{noans:1,quiet:1},true);},
 typerep:()=>typeBox('',{m:'rep',h:'請在這裡打字',p:'打完按下面的按鈕'}),writerep:()=>swap('write',{}),
 more:()=>{const t=cur.a.t;modal('<h3>更多</h3><button class="btn ghost" data-a="say">🔊 唸出來</button><button class="btn ghost" data-a="wide">↔️ '+(WIDE?'直著看':'橫著看')+'</button><button class="btn ghost" data-a="thn">🎨 換顏色</button>'+(DB.mine.includes(t)?'':'<button class="btn ghost" data-a="keep">⭐ 存到「我的句子」</button>')+'<button class="btn pri" data-a="closem">關閉</button>');},
 fix:()=>{const x=cur.a,al=x.alt||[];if(!al.length&&!x.v){A.edit();return;}modal('<h3>字不對嗎？</h3>'+(al.length?'<p class="sub">你說的是不是：</p>'+al.map((s,i)=>'<button class="btn ghost" data-a="alt" data-i="'+i+'">'+esc(s)+'</button>').join(''):'')+'<button class="btn pri" data-a="edit">✏️ 自己改字</button><button class="btn ghost" data-a="voice2">🎤 重說一次</button><button class="btn ghost" data-a="closem">不用改</button>');},
 lrok:()=>{if(LR){DB.fix=DB.fix.filter(f=>f[0]!==LR[0]&&f[0]!==LR[1]);DB.fix.unshift(LR);DB.fix=DB.fix.slice(0,60);LR=null;if(save())toast('記住了，下次會自動改');}closeM();},fdel:d=>{DB.fix.splice(+d.i,1);save();redraw();},
 help:()=>{FLIP=false;show(CT('me').s.find(x=>x.sos||/119/.test(x.t)).t,{a:DZ?CT('me').s.find(x=>x.sos).a:['好，我來打'],quiet:1});},askt:()=>{FLIP=false;show(CT('me').s[0].t,{type:1,quiet:1});},
 edit:()=>typeBox(cur.a.t,{m:'edit',h:'改字',b:'改好了'}),alt:d=>{const x=cur.a,t=x.alt[+d.i];closeM();DB.recent=DB.recent.filter(y=>y!==x.t);show(t,{v:1,alt:x.alt.map((y,i)=>i===+d.i?x.t:y)},true);},keep:()=>{DB.mine.unshift(cur.a.t);DB.mine=DB.mine.slice(0,100);if(save())toast('存好了');closeM();},thn:()=>{DB.set.th={w:'b',b:'y',y:'w'}[DB.set.th];save();closeM();redraw();},
 txok:d=>{const t=$('tx').value.trim();if(!t){toast('還沒有打字');return;}closeM();if(d.m==='mine'){if(DB.mine.includes(t)){toast('這句已經有了');return;}DB.mine.unshift(t);save();redraw();return;}if(d.m==='edit'){const x=cur.a;DB.recent=DB.recent.filter(y=>y!==x.t);show(t,{a:x.a,type:x.type,go:x.go,noans:x.noans,v:x.v},true);if(x.v)learn(x.t,t);return;}if(d.m==='rep'){show(t,{noans:1},cur.v==='ans'||cur.v==='show');return;}show(t);},
 madd:()=>typeBox('',{m:'mine',h:'加一句',p:'例：垃圾車來了',b:'存起來'}),mdel:d=>modal('<h3>刪掉這句？</h3><p style="text-align:center">'+esc(DB.mine[+d.i])+'</p><button class="btn warn" data-a="mdelok" data-i="'+d.i+'">刪掉</button><button class="btn ghost" data-a="closem">不要刪</button>'),mdelok:d=>{DB.mine.splice(+d.i,1);save();closeM();redraw();},
 wundo:()=>{INK.pop();inkDraw();},wclr:()=>{INK.length=0;inkDraw();},wflip:()=>{cur.a.f=!cur.a.f;inkDraw();},
 bp:d=>{const b=BODY[+d.i];if(!FEEL[b[4]])go('level',{i:+d.i,f:''});else go('feel',{i:+d.i});},fe:d=>go('level',{i:cur.a.i,f:d.f}),
 lv:d=>{const{i,f}=cur.a,k=+d.k,t=bname(i,f)+(k>=0?(DZ?DZ.lvsep:'，')+LEVEL[k][0]:'');const u=URG(i,f,k);while(ST.length&&['feel','body','level'].includes(ST[ST.length-1].v))ST.pop();show(t,{noans:1},true);if(u)modal('<h3>⚠️ 請馬上告訴身邊的人</h3><p>胸口痛、喘不過氣、突然一邊手腳沒力，或痛到受不了，都不要等，請打 119 或馬上就醫。</p><button class="btn pri" data-a="closem">知道了，給對方看</button>');},
 who:d=>{DB.set.who=d.s;save();redraw();},th:d=>{DB.set.th=d.s;save();redraw();},say_:d=>{DB.set.say=+d.s;save();redraw();},br:d=>{DB.set.bright=+d.s;save();redraw();},fs:d=>{DB.set.fs=d.s;save();setFs();redraw();},
 exp:()=>{if(!DB.mine.length&&!DB.fix.length){toast('還沒有自己的句子');return;}const n=new Date();if(B)B.exportBackup(JSON.stringify(DB),L10.pick('說話變大字備份_','say-it-big_','kotoba-backup_','keungeulssi_')+n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')+'.json');},imp:()=>{if(B)B.importBackup();},
 first:d=>{DB.set.who=d.s;DB.set.intro=1;if(d.s==='me'&&!DB.set.fs){DB.set.fs='l';setFs();}save();home();}};
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.isConnected)cur.a.o=e.target.open;},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=A[b.dataset.a];if(f)f(b.dataset,b);});
setFs();cur={v:DB.set.intro?'home':'intro',a:{},y:0};draw();
