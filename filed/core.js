/* 規則和解題：頁面、產生關卡、測試共用。牌用編號，g[編號]＝哪一組
   s＝{c:[[牌…]…], d:[null|[牌…]…], k:[牌|-1…]}；一組四張，放滿抽屜就關起來 */
(function(root){'use strict';
var N=4;
function copy(s){return {c:s.c.map(function(a){return a.slice()}),d:s.d.map(function(a){return a&&a.slice()}),k:s.k.slice()}}
function done(s){return s.c.every(function(a){return !a.length})&&s.k.every(function(x){return x<0})&&s.d.every(function(a){return !a})}
function top(s,f){return f.t==='c'?(s.c[f.i].length?s.c[f.i][s.c[f.i].length-1]:-1):s.k[f.i]}
function open(s,g,G){for(var i=0;i<s.d.length;i++)if(s.d[i]&&g[s.d[i][0]]===G)return i;return -1}
/* 欄位最前面連續同組的，一定是玩家自己疊上去的（發牌時相鄰不會同組），所以整疊一起走 */
function size(s,f,g){if(f.t==='k')return 1;var a=s.c[f.i],n=a.length?1:0;while(n&&n<a.length&&g[a[a.length-n-1]]===g[a[a.length-1]])n++;return n}
function take(s,f,g,one){if(f.t==='k'){var x=s.k[f.i];s.k[f.i]=-1;return [x]}var a=s.c[f.i],n=one?1:size(s,f,g);return a.splice(a.length-n,n)}
/* 判斷一步：ok／no（放錯）／dup（已經有開著的抽屜收這一組）／x（位子不能放） */
function judge(s,g,f,t){var x=top(s,f);if(x<0)return 'x';var G=g[x];
  if(t.t==='d'){var d=s.d[t.i];if(d)return g[d[0]]===G?'ok':'no';return open(s,g,G)>=0?'dup':'ok'}
  if(t.t==='c'){if(f.t==='c'&&f.i===t.i)return 'x';var a=s.c[t.i];return !a.length?'ok':g[a[a.length-1]]===G?'ok':'no'}
  return s.k[t.i]<0&&f.t!=='k'?'ok':'x'}
function apply(s,g,f,t){var r=copy(s),m=take(r,f,g,t.t==='k'),full=-1;
  if(t.t==='d'){r.d[t.i]=(r.d[t.i]||[]).concat(m);if(r.d[t.i].length===N){full=g[m[0]];r.d[t.i]=null}}
  else if(t.t==='c')r.c[t.i]=r.c[t.i].concat(m);
  else r.k[t.i]=m[0];
  return {s:r,full:full,moved:m}}
function froms(s){var o=[];s.c.forEach(function(a,i){if(a.length)o.push({t:'c',i:i})});s.k.forEach(function(x,i){if(x>=0)o.push({t:'k',i:i})});return o}
/* 所有放得下的步；fit＝能直接進開著的抽屜的（一定不吃虧，先做） */
function moves(s,g){var o=[],fs=froms(s);
  for(var n=0;n<fs.length;n++){var i=open(s,g,g[top(s,fs[n])]);if(i>=0)return [{f:fs[n],t:{t:'d',i:i},fit:1}]}
  var ed=s.d.indexOf(null),ek=s.k.indexOf(-1),ec=-1;s.c.forEach(function(a,i){if(!a.length&&ec<0)ec=i});
  fs.forEach(function(f){var x=top(s,f);
    if(ed>=0)o.push({f:f,t:{t:'d',i:ed}});
    s.c.forEach(function(a,i){if(a.length&&!(f.t==='c'&&f.i===i)&&g[a[a.length-1]]===g[x])o.push({f:f,t:{t:'c',i:i}})});
    if(ec>=0&&!(f.t==='c'&&s.c[f.i].length===size(s,f,g)))o.push({f:f,t:{t:'c',i:ec}});
    if(ek>=0&&f.t==='c')o.push({f:f,t:{t:'k',i:ek}})});
  return o}
function key(s,g){return s.c.map(function(a){return a.join('.')}).sort().join('|')+'/'+s.d.filter(Boolean).map(function(a){return g[a[0]]+':'+a.length}).sort().join()+'/'+s.k.filter(function(x){return x>=0}).sort().join()}
/* 收得越多的局面越先看；同樣多的先看步數少的。回傳步驟，確定解不開是 null，太複雜是 undefined */
function left(s){var n=0;s.c.forEach(function(a){n+=a.length});s.k.forEach(function(x){if(x>=0)n++});return n}
function solve(s,g,max){if(done(s))return [];var seen={},q=[],n=0,lim=max||60000,lo;function add(o){var l=left(o.s);(q[l]=q[l]||{a:[],i:0}).a.push(o);if(lo==null||l<lo)lo=l}
  seen[key(s,g)]=1;add({s:s,p:null,m:null});
  for(;;){while(lo<q.length&&(!q[lo]||q[lo].i>=q[lo].a.length))lo++;if(lo>=q.length)return null;var o=q[lo].a[q[lo].i++];if(++n>lim)return undefined;
    var m=moves(o.s,g);for(var i=0;i<m.length;i++){var r=apply(o.s,g,m[i].f,m[i].t).s,k=key(r,g);if(seen[k])continue;seen[k]=1;var w={s:r,p:o,m:m[i]};if(done(r)){var out=[];while(w.p){out.unshift(w.m);w=w.p}return out}add(w)}}}
root.CORE={N:N,copy:copy,done:done,top:top,open:open,judge:judge,apply:apply,size:size,froms:froms,moves:moves,solve:solve,key:key};
})(typeof window!=='undefined'?window:module.exports);
