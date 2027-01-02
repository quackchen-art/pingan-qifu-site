/* 多國語言（各 App 共用，2026-12-29）。App 的程式照舊寫中文；畫面上出現中文的那一刻，這裡換成手機的語言。
   放法：<script src="lang.js"></script><script src="i18n.js"></script> 要在 App 自己的程式前面。
   lang.js 由 shared/i18n/build.js 從 <app>/i18n/*.txt 產生。中文手機完全不動。
   使用者自己打的字（名字、備註）放在有 data-raw 的元素裡，不會被翻。 */
(function(){
'use strict';
var X=window.L10N_DATA||{d:{}},Q=new URLSearchParams(location.search),KEY='app.lang',LI={en:0,ja:1,ko:2},saved='';
try{saved=localStorage.getItem(KEY)||''}catch(e){}
function sys(){var l=String((navigator.languages&&navigator.languages[0])||navigator.language||'en').toLowerCase();return l.indexOf('zh')===0?'zh':l.indexOf('ja')===0?'ja':l.indexOf('ko')===0?'ko':'en'}
var lang=Q.get('lang')||saved||sys();if(lang!=='zh'&&LI[lang]==null)lang='en';
var CJK=/[\u4e00-\u9fff]/,OUT=new Set(),MISS=[],cache=new Map(),TP=[];
var L=window.L10={lang:lang,miss:MISS,langs:[['zh','繁體中文'],['en','English'],['ja','日本語'],['ko','한국어']],
  pick:function(zh,en,ja,ko){return lang==='zh'?zh:lang==='en'?en:lang==='ja'?ja:ko},
  locale:{zh:'zh-TW',en:'en-US',ja:'ja-JP',ko:'ko-KR'}[lang],
  set:function(v){try{localStorage.setItem(KEY,v)}catch(e){}try{if(window.AndroidBridge&&AndroidBridge.setLang)AndroidBridge.setLang(v)}catch(e){}var u=location.href.replace(/([?&])lang=[^&]*&?/,'$1').replace(/[?&]$/,'');if(u!==location.href)location.replace(u);else location.reload()},
  /* 選語言的按鈕，App 自己決定放哪裡 */
  picker:function(el,cls,on){L.langs.forEach(function(x){var b=document.createElement('button');b.type='button';b.setAttribute('data-raw','');b.setAttribute('aria-pressed',x[0]===lang?'true':'false');b.className=(cls||'')+(x[0]===lang?' '+(on||'on'):'');b.textContent=x[1];b.addEventListener('click',function(){L.set(x[0])});el.appendChild(b)})}};
document.documentElement.lang=lang==='zh'?'zh-Hant':lang;
try{if(window.AndroidBridge&&AndroidBridge.setLang)AndroidBridge.setLang(lang)}catch(e){}
if(lang==='zh'){L.t=L.q=L.tx=L.ts=L.html=function(s){return s};L.f=function(s){var a=arguments;return s.replace(/\{(\d)\}/g,function(_,i){return a[+i+1]})};return}
var li=LI[lang],JOSA={'을':'를','이':'가','은':'는','과':'와','으로':'로'};
function josa(w,j){var c=w.charCodeAt(w.length-1)-0xAC00,f;if(c<0||c>11171){f=/[013678]$/.test(w)?1:0;if(j==='으로'&&/[178]$/.test(w))f=0}else{f=c%28;if(j==='으로'&&f===8)f=0}return w+(f?j:JOSA[j])}
function fill(o,a){return o.replace(/\{(\d)(?::([^}]+))?\}/g,function(_,i,j){var w=String(a[+i]);return j?josa(w,j):w}).replace(lang==='en'?/(^|[^\d.,])1 (day|point|pt|round|game|player|level|stop|time|shot|item|photo|phrase|person|minute|hour|week|month|ball|rail|coin|name|task|visit|record|place|thing|card|box|year|second)s\b/g:/$^/,'$11 $2')}
Object.keys(X.d).forEach(function(k){if(!/\{\d/.test(k))return;var ids=[],lit=0,re=k.split(/(\{\d\})/).map(function(p,pi,pa){var m=/^\{(\d)\}$/.exec(p);if(m){if(ids.indexOf(m[1])>=0)return '\\'+(ids.indexOf(m[1])+1);ids.push(m[1]);return /^ [次分天件項個桿](?![\u4e00-\u9fff]{3})/.test(pa[pi+1]||'')?'(-?[\\d.,/]+)':'([\\s\\S]+?)'}lit+=p.length;return p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('');TP.push({re:new RegExp('^'+re+'$'),ids:ids,lit:lit,k:k})});
TP.sort(function(a,b){return b.lit-a.lit});
function look(s,loose,ht){
  if(OUT.has(s))return s;var v=X.d[s],first=null;if(v)return v[li];
  for(var i=0;i<TP.length;i++){if(ht&&TP[i].k.indexOf('<')<0)continue;var m=TP[i].re.exec(s);if(!m)continue;var a=[],ok=true;TP[i].ids.forEach(function(id,j){var w=m[j+1];if(CJK.test(w)){var t=T(w,true);if(t===w&&!OUT.has(w))ok=false;w=t}a[+id]=w});var r=fill(X.d[TP[i].k][li],a);if(ok)return r;if(first==null)first=r}
  return loose?first:null} /* 代入的字全都翻得出來的那一條優先；都翻不出來（例如人名）就用字數最多的那一條 */
/* 英文、韓文不用全形標點：程式接起來的句子裡剩下的，一起換成半形 */
var FW=/[，。：；（）、！？「」・～　【】]/,FM={'，':', ','。':'. ','：':': ','；':'; ','（':' (','）':') ','、':', ','！':'! ','？':'? ','「':' \u201c','」':'\u201d ','・':' \u00b7 ','～':'\u2013','　':' ','【':' [','】':'] '};
function P(s){if(lang==='ja'||!FW.test(s))return s;var h=/^\s*/.exec(s)[0].replace(/　/g,'');return h+s.slice(h.length).replace(/[，。：；（）、！？「」・～　【】]/g,function(c){return FM[c]}).replace(/ {2,}/g,' ').replace(/ ([,.:;)!?\]\u201d])/g,'$1').replace(/([(\[\u201c]) /g,'$1').trim()}
function T(s,quiet){
  if(typeof s!=='string'||!s)return s;if(!CJK.test(s))return P(s);var c=cache.get(s);if(c!=null)return c;
  var h=/^\s*/.exec(s)[0],e=/\s*$/.exec(s)[0],b=s.slice(h.length,s.length-e.length),r=look(b);
  if(r==null&&/\n/.test(b)){r=b.split('\n').map(function(x){return T(x,quiet)}).join('\n')}
  if(r==null&&/[・｜]/.test(b)){var gs=b.split(/([・｜])/),good=true,h2=gs.map(function(x,i){if(i%2)return lang==='ja'?x:(x==='・'?' · ':' / ');if(!CJK.test(x)||OUT.has(x))return x;var t=T(x,true);if(t===x)good=false;return t});if(good)r=h2.join('')}
  if(r==null&&/[、・／｜]/.test(b)){var ps=b.split(/([、・／｜])/),all=true,q=ps.map(function(x,i){if(i%2)return lang==='ja'?x:(x==='、'?', ':x==='・'?' · ':' / ');if(!CJK.test(x))return x;var t=look(x.trim());if(t==null){all=false;return x}return t});if(all)r=q.join('')}
  if(r==null){var g=/^([^\w\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3「『（(]*\s*)([\s\S]*?)(\s*[^\w\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3。！？」』）)…]*)$/.exec(b);if(g&&g[2]!==b&&g[2]){var z=look(g[2]);if(z==null&&/。$/.test(g[2])){z=look(g[2].slice(0,-1));if(z!=null)z+=lang==='ja'?'。':'.'}if(z!=null)r=g[1]+z+g[3]}} /* 前後的表情符號、箭頭 */
  if(r==null&&/。$/.test(b)){var y=look(b.slice(0,-1));if(y!=null)r=y+(lang==='ja'?'。':'.')}
  if(r==null&&lang!=='ja'&&/[A-Za-z\uac00-\ud7a3]/.test(b)){var xs=b.split(/(, |: | · |，|：|、| (?=[A-Za-z0-9(\uac00-\ud7a3])|(?<=[A-Za-z0-9)\uac00-\ud7a3]) )/),ok3=true,o3=xs.map(function(x,i){if(i%2)return x==='，'||x==='、'?', ':x==='：'?': ':x;if(!CJK.test(x))return x;var t=look(x);if(t==null)ok3=false;return t});if(ok3)r=o3.join('')} /* 已經換了一半的句子：剩下的一段一段換 */
  if(r==null)r=look(b,true);
  if(r==null){if(!quiet&&!OUT.has(b)&&MISS.indexOf(b)<0)MISS.push(b);return s}
  r=h+P(r)+e;OUT.add(r);OUT.add(r.trim());if(cache.size>4000)cache.clear();cache.set(s,r);return r}
L.t=function(s){return T(s)};L.q=function(s){return T(s,true)};
L.f=function(k){var a=[].slice.call(arguments,1),v=X.d[k];if(!v){if(MISS.indexOf(k)<0)MISS.push(k);return fill(k,a)}var r=fill(v[li],a.map(function(w){return typeof w==='string'?T(w,true):w}));OUT.add(r);return r};
/* 整段文字（分享、複製）：一行一行換 */
L.tx=function(s){return typeof s==='string'?s.split('\n').map(function(x){return T(x)}).join('\n'):s};
/* 好幾句接在一起的說明：一句一句換 */
L.html=function(s){if(typeof s!=='string'||!CJK.test(s))return s;var r=look(s);return r==null?s:r};
L.ts=function(s){if(typeof s!=='string'||!CJK.test(s)||OUT.has(s))return s;if(X.d[s]){OUT.add(X.d[s][li]);return X.d[s][li]}
  var p=s.match(/[^。！？]*[。！？]+[」]?|[^。！？]+$/g)||[s],r=p.map(function(x){return T(x)}).join(lang==='ja'?'':' ');OUT.add(r);return r};
/* ---- 畫面 ---- */
var last=new WeakMap(),AT=['aria-label','placeholder','title','alt'];
function raw(n){for(var e=n.nodeType===1?n:n.parentNode;e&&e.nodeType===1;e=e.parentNode){if(e.hasAttribute('data-raw')||e.nodeName==='SCRIPT'||e.nodeName==='STYLE'||e.nodeName==='TEXTAREA')return true}return false}
/* 句子中間有粗體、換行的，整段一起換（表裡的中文那一欄照抄 innerHTML），外語才能調整語序 */
var HT=Object.keys(X.d).some(function(k){return k.indexOf('<')>=0}),done=new WeakMap();
function kept(n){for(var e=n.nodeType===1?n:n.parentNode;e&&e.nodeType===1;e=e.parentNode)if(done.has(e)&&done.get(e)===e.innerHTML)return true;return false}
function html(n){if(!HT||!n.childElementCount||n.childElementCount>12)return false;if(done.has(n)&&done.get(n)===n.innerHTML)return true;
  var h=n.innerHTML.trim();if(h.length>900||!CJK.test(h))return false;var q=n.querySelectorAll('*');for(var i=0;i<q.length;i++)if(!/^(B|BR|SMALL|I|SPAN|STRONG|EM)$/.test(q[i].nodeName)||q[i].id)return false;
  var r=look(h,false,true),sm;if(r==null&&(sm=/^([\s\S]*?)<small([^>]*)>([^<]*)<\/small>$/.exec(h))&&sm[1].indexOf('<')>=0){var r1=look(sm[1].trim(),false,true);if(r1!=null)r=r1+'<small'+sm[2]+'>'+T(sm[3])+'</small>'}if(r==null)return false;n.innerHTML=r;done.set(n,n.innerHTML);return true}
function text(n){var v=n.nodeValue;if(!v||!CJK.test(v)&&(lang==='ja'||!FW.test(v))||last.get(n)===v||raw(n)||HT&&kept(n))return;var r=T(v),w=n.previousSibling;if(r!==v&&w&&w.nodeName==='WBR'&&lang!=='ja'&&!/^\s/.test(r))r=' '+r;if(r!==v){last.set(n,r);n.nodeValue=r}}
function attrs(e){for(var i=0;i<AT.length;i++){var v=e.getAttribute(AT[i]);if(v&&CJK.test(v)&&!e.hasAttribute('data-raw')){var r=T(v);if(r!==v)e.setAttribute(AT[i],r)}}}
function walk(n){if(n.nodeType===3){text(n);return}if(n.nodeType!==1)return;if(n.nodeName==='SCRIPT'||n.nodeName==='STYLE'||n.hasAttribute('data-raw'))return;attrs(n);if(html(n))return;for(var c=n.firstChild;c;){var x=c.nextSibling;walk(c);c=x}}
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attrs(m.target);else if(m.target.nodeType===1&&!raw(m.target)&&html(m.target))return;else for(var i=0;i<m.addedNodes.length;i++){var a=m.addedNodes[i];if(!a.parentNode)continue;if(a.nodeName==='TEXTAREA'){if(!raw(a.parentNode))attrs(a)}else if(!raw(a))walk(a)}})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
walk(document.documentElement);
document.addEventListener('DOMContentLoaded',function(){document.title=T(document.title)});
/* 畫在圖上的字、對話框 */
var CP=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(CP)['fillText','strokeText','measureText'].forEach(function(k){var f=CP[k];CP[k]=function(){arguments[0]=T(String(arguments[0]));return f.apply(this,arguments)}});
['alert','confirm','prompt'].forEach(function(k){var f=window[k];window[k]=function(){if(arguments.length)arguments[0]=L.tx(String(arguments[0]));return f.apply(window,arguments)}});
})();
