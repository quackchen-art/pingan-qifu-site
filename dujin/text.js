/* 讀進去：①比對使用者說的有沒有提到某個重點 ②圖片裡認出來的字：手指劃到哪、接成一段文字。
   全部在手機裡算，不用網路、不用 AI。（貼文字讀的切句、對照在 git 16c9d5c） */
(function(){
'use strict';
var D={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
function digits(s){return s.replace(/[零〇一二三四五六七八九十百千兩]+/g,function(w){
  if(!/[十百千]/.test(w))return w.length>1||D[w]!=null?w.split('').map(function(c){return D[c]}).join(''):w;var t=0,n=0;w.split('').forEach(function(c){if(c==='十'||c==='百'||c==='千'){t+=(n||1)*({'十':10,'百':100,'千':1000}[c]);n=0}else n=D[c]});return String(t+n)}).replace(/(\d),(?=\d{3})/g,'$1').replace(/半/g,'半')}
/* 說的內容有沒有碰到這個重點：看兩個字兩個字的重疊 */
function pairs(t){var o={},n=0;(digits(t).toLowerCase().match(/[\u3400-\u9fff]+|[a-z0-9]+/g)||[]).forEach(function(w){if(/^[a-z0-9]/.test(w)){if(w.length>1&&!o[w]){o[w]=1;n++}return}for(var i=0;i<w.length-1;i++){var k=w.slice(i,i+2);if(!o[k]){o[k]=1;n++}}});return {o:o,n:n}}
function touches(c,mp){var p=pairs(c),k=0;for(var x in p.o)if(mp.o[x])k++;return p.n>0&&(k>=3||k/p.n>=.25)}
/* ── 圖片裡的字 ──
   認字結果 {w,h,lines:[{b:第幾塊, x,y,w,h, c:[[字,x,y,w,h,1＝一個詞的開頭]…]}]}，單位是圖片的像素（MainActivity 的 Pic.java 交過來） */
var LT=/[A-Za-z0-9À-ɏ.,%$'’\-]/,SP=/[A-Za-z0-9À-ɏ가-힣.,;:!?%)\]"’”\-]/,SB=/[A-Za-z0-9À-ɏ가-힣$(\["‘“]/;
function flat(j){var G=[];G.L=[];(j&&j.lines||[]).forEach(function(l){var a=G.length;(l.c||[]).forEach(function(c){if(!c[0]||!(c[3]>0)||!(c[4]>0))return;G.push({t:String(c[0]),x:c[1],y:c[2],w:c[3],h:c[4],s:c[5]?1:0,l:G.L.length,b:l.b})});if(G.length>a)G.L.push({a:a,z:G.length-1,x:l.x,y:l.y,w:l.w,h:l.h,b:l.b})});return G}
/* 手指在哪個字上；落在行和行中間就找最近的，離太遠回 -1 */
function hit(G,x,y,far){var best=-1,m=1e9;G.L.forEach(function(l){var dy=y<l.y?l.y-y:y>l.y+l.h?y-l.y-l.h:0,dx=x<l.x?l.x-x:x>l.x+l.w?x-l.x-l.w:0,d=dy*1.6+dx;if(d<m){m=d;best=l}});
  if(best===-1||m>far)return -1;var n=best.a,q=1e9;for(var i=best.a;i<=best.z;i++){var c=G[i],e=Math.abs(c.x+c.w/2-x);if(e<q){q=e;n=i}}return n}
/* 從 a 劃到 b：英文和數字補到整個字；跨到別塊時，只拿左右對得上的那幾行（旁邊那欄不要） */
function range(G,a,b){var i=Math.min(a,b),j=Math.max(a,b),w=function(p,q){return G[p]&&G[q]&&G[p].l===G[q].l&&!G[q].s&&LT.test(G[p].t)&&LT.test(G[q].t)};
  while(w(i-1,i))i--;while(w(j,j+1))j++;var o=[],A=G.L[G[i].l],B=G.L[G[j].l],k;
  if(A.b===B.b){for(k=i;k<=j;k++)o.push(k);return o}
  var x0=1e9,x1=-1e9;G.L.forEach(function(l){if(l.b===A.b||l.b===B.b){x0=Math.min(x0,l.x);x1=Math.max(x1,l.x+l.w)}});
  for(k=i;k<=j;k++){var l=G.L[G[k].l],v=Math.min(x1,l.x+l.w)-Math.max(x0,l.x);if(l===A||l===B||v>=l.w*.5)o.push(k)}return o}
function join(G,o){var s='';o.forEach(function(n,i){var c=G[n];if(i){var p=G[o[i-1]],sp=SP.test(p.t)&&SB.test(c.t);if(p.b!==c.b)s+='\n';else if(p.l!==c.l){if(sp){if(p.t==='-'&&/[a-z]/.test(c.t))s=s.slice(0,-1);else s+=' '}}else if(c.s&&sp)s+=' '}s+=c.t});return s.trim()}
/* 每一行一塊顏色 */
function rects(G,o){var R=[],q=null;o.forEach(function(n,i){var c=G[n];if(q&&c.l===q.l&&n===o[i-1]+1){q.x1=Math.max(q.x1,c.x+c.w);q.x=Math.min(q.x,c.x);q.y=Math.min(q.y,c.y);q.y1=Math.max(q.y1,c.y+c.h)}else R.push(q={l:c.l,x:c.x,y:c.y,x1:c.x+c.w,y1:c.y+c.h})});return R}
/* 新的一筆併進原來的：碰到的接成一筆，沒碰到的照順序排 */
function merge(K,o){o=o.slice();var keep=[];K.forEach(function(q){if(q.some(function(n){return o.indexOf(n)>=0}))q.forEach(function(n){if(o.indexOf(n)<0)o.push(n)});else keep.push(q)});o.sort(function(x,y){return x-y});keep.push(o);return keep.sort(function(x,y){return x[0]-y[0]})}
window.TX={touches:function(a,b){return touches(a,pairs(b))},flat:flat,hit:hit,range:range,join:join,rects:rects,merge:merge};
})();
