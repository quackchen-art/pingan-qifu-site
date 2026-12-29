var FR=typeof L10!=='undefined'?L10.t:function(x){return x;};
/* 匹克球：計分、排場、名單解析。只算東西，不碰畫面；node 也能跑（測試用） */
var PB=(function(){
/* ── 計分 ──
   cfg {dbl 雙打, mode 'side' 發球得分｜'rally' 每球得分｜'fix' 每球得分＋固定站位, to 幾分, by 贏幾分, fz 最後一分要自己發球才算, bo 幾局}
   S {sc:[甲,乙], sv 發球隊, sn 第幾發球員, srv 發球的人(0/1), ev:[甲,乙] 偶數分時站右邊的人, g:[甲,乙] 贏的局數, gm 第幾局, fs 這局誰先發, sw 換過場了嗎, flip 兩隊在畫面上對調, end, win, gs:[[11,7]]} */
function start(cfg,fs,ev){return{cfg:cfg,sc:[0,0],sv:fs||0,sn:2,srv:ev?ev[fs||0]:0,ev:ev?ev.slice():[0,0],g:[0,0],gm:1,fs:fs||0,sw:0,flip:0,end:0,win:-1,gs:[],r:0};}
function right(S,t){return S.cfg.mode=='fix'||S.sc[t]%2==0?S.ev[t]:1-S.ev[t];}          /* 站右邊的是誰 */
function side(S){if(!S.cfg.dbl)return S.sc[S.sv]%2?'L':'R';return right(S,S.sv)==S.srv?'R':'L';}   /* 從哪一邊發 */
function three(S){return S.cfg.dbl&&S.cfg.mode=='side';}
function point(S,t){var c=S.cfg,n=S.sc[t]+1;return n>=c.to&&n-S.sc[1-t]>=c.by;}               /* 再一分就贏 */
function half(to){return Math.floor(to/2)+1;}
/* 這一球 t 隊贏。回傳事件：pt 得分、so 換發球、s2 第二發球、ends 換場、game 這局結束、match 比賽結束 */
function rally(S,t){if(S.end)return[];var e=[],c=S.cfg,sv=t==S.sv,o=1-t;S.r++;
  function score(){S.sc[t]++;e.push('pt');}
  function so(){S.sv=1-S.sv;S.sn=1;e.push('so');}
  if(c.mode=='side'){if(sv)score();else if(c.dbl&&S.sn==1){S.sn=2;S.srv=1-S.srv;e.push('s2');}else{so();S.srv=right(S,S.sv);}}
  else{var no=!sv&&c.fz&&point(S,t);if(!no)score();if(!sv){so();S.srv=right(S,S.sv);}if(c.mode=='fix')S.srv=S.sc[S.sv]%2==0?S.ev[S.sv]:1-S.ev[S.sv];}
  if(S.sc[t]>=c.to&&S.sc[t]-S.sc[o]>=c.by){S.g[t]++;S.gs.push(S.sc.slice());e.push('game');if(S.g[t]*2>c.bo){S.end=1;S.win=t;e.push('match');}return e;}
  if(!S.sw&&(c.bo==1||S.gm==c.bo)&&S.sc[t]==half(c.to)&&e.indexOf('pt')>=0){S.sw=1;S.flip=1-S.flip;e.push('ends');}
  return e;}
/* 下一局：換場、換另一隊先發 */
function nextGame(S,ev){S.gm++;S.sc=[0,0];S.fs=1-S.fs;S.sv=S.fs;S.sn=2;if(ev)S.ev=ev.slice();S.srv=S.ev[S.sv];S.sw=0;S.flip=1-S.flip;return S;}
/* 改分數：a,b 分數；sv 發球隊；sn 第幾發；srv 誰在發；rt 他站右邊嗎 */
function fix(S,a,b,sv,sn,srv,rt){S.sc=[a,b];S.sv=sv;S.sn=sn;S.srv=srv;if(S.cfg.dbl&&S.cfg.mode!='fix'){var ri=rt?srv:1-srv;S.ev[sv]=S.sc[sv]%2==0?ri:1-ri;}else if(S.cfg.mode=='fix')S.srv=S.sc[sv]%2==0?S.ev[sv]:1-S.ev[sv];S.sw=Math.max(a,b)>=half(S.cfg.to)?1:0;return S;}
function call(S){var a=[S.sc[S.sv],S.sc[1-S.sv]];if(three(S))a.push(S.sn);return a;}
/* 接球的人：發球的斜對角 */
function recv(S){var t=1-S.sv;if(!S.cfg.dbl)return 0;return side(S)=='R'?right(S,t):1-right(S,t);}
/* ── 排場 ──
   G {P:[{id,n,lv,st:'in'|'rest'|'out',g 場數,w 勝,l 敗,pf,pa,b 補的場數,z 最後下場的序,pt 固定搭檔}], C:[{m:{a:[],b:[],t0,k}}|{m:null}], rule:'all'|'stay', lvm:'even'|'near', max 連打上限, log:[], q 序, nx 下一組} */
function newG(){return{P:[],C:[{m:null}],rule:'all',lvm:'even',log:[],q:1,nid:1,nx:null,pr:{},op:{}};}
function P(G,i){return G.P.filter(function(p){return p.id==i;})[0];}
function k2(a,b){return Math.min(a,b)+'-'+Math.max(a,b);}
function busy(G){var o={};G.C.forEach(function(c,i){if(c.m)c.m.a.concat(c.m.b).forEach(function(p){o[p]=i+1;});});return o;}
function eff(p){return p.g+(p.b||0);}
function add(G,n,lv){var A=G.P.filter(function(p){return p.st!='out'&&p.g+(p.b||0)>=0;}),b=A.length&&G.log.length?Math.min.apply(null,A.map(eff)):0;
  var p={id:G.nid++,n:n,lv:lv||2,st:'in',g:0,w:0,l:0,pf:0,pa:0,b:b,z:G.log.length?G.q:0,zl:G.log.length,pt:0};G.P.push(p);G.nx=null;return p;}
/* 回來打：不追補休息時少打的場次 */
function back(G,p){var A=G.P.filter(function(x){return x.st=='in'&&x!=p;});p.st='in';if(A.length){var m=Math.min.apply(null,A.map(eff));if(eff(p)<m)p.b=(p.b||0)+m-eff(p);}p.z=G.q;p.zl=G.log.length;G.nx=null;}
function pair(G,a,b){[a,b].forEach(function(i){var p=P(G,i);if(p.pt){var q=P(G,p.pt);if(q)q.pt=0;}p.pt=0;});P(G,a).pt=b;P(G,b).pt=a;G.nx=null;}
function unpair(G,a){var p=P(G,a),q=p.pt&&P(G,p.pt);p.pt=0;if(q)q.pt=0;G.nx=null;}
function rnd(){return Math.random();}
/* 四個人怎麼分隊最好：回傳 [分數越低越好, 甲隊, 乙隊] */
function split(G,F){var best=null,W=[[0,1,2,3],[0,2,1,3],[0,3,1,2]];W.forEach(function(w){var a=[F[w[0]],F[w[1]]],b=[F[w[2]],F[w[3]]],c=0;
  if(F.some(function(p){return p.pt&&F.some(function(q){return q.id==p.pt;})&&!(a.indexOf(p)>=0==(a.indexOf(P(G,p.pt))>=0));}))return;
  [a,b].forEach(function(t){var n=G.pr[k2(t[0].id,t[1].id)]||0;if(t[0].pt!=t[1].id)c+=n*n*2.2+n;});
  a.forEach(function(x){b.forEach(function(y){var n=G.op[k2(x.id,y.id)]||0;c+=n*.55+n*n*.12;});});
  c+=Math.abs(a[0].lv+a[1].lv-b[0].lv-b[1].lv)*1.6;c+=rnd()*.3;if(!best||c<best[0])best=[c,a,b];});return best;}
/* 從可以上場的人挑一組。keep：贏的留下那一隊；soon：正在打、快打完的人（算多打一場） */
var W={g:5,g2:9,r:.8,b:1.5,w:4};   /* 權重：多打一場、多兩場以上、插隊、連打、等太久一定要上（用模擬調的） */
function pick(G,cand,opt){opt=opt||{};var soon=opt.soon||{},E=function(p){return eff(p)+(soon[p.id]?1:0);},Z=function(p){return soon[p.id]?G.q+1:p.z;};
  var inC={};cand.forEach(function(p){inC[p.id]=1;});
  var L=cand.slice().sort(function(a,b){return E(a)-E(b)||Z(a)-Z(b)||a.id-b.id;});if(L.length<(opt.need||4))return null;
  var lim=Math.ceil(L.filter(function(p){return !soon[p.id];}).length/4),mn=E(L[0]),top=L.slice(0,opt.need==2?8:11),best=null,zs=L.map(Z).sort(function(a,b){return a-b;});
  L.forEach(function(p){if(p.pt&&inC[p.pt]&&top.indexOf(p)>=0){var q=P(G,p.pt);if(top.indexOf(q)<0)top.push(q);}});
  function cost(F){var c=0;F.forEach(function(p){var d=E(p)-mn;c+=d*W.g+(d>1?(d-1)*W.g2:0);var r=0;for(var i=0;i<zs.length;i++)if(zs[i]<Z(p))r++;c+=r*W.r;if(soon[p.id]||p.z>=G.q-1&&G.log.length)c+=W.b;else{var o=G.log.length-(p.zl||0)-lim;if(o>=0)c-=(o+1)*W.w;}});
    if(G.lvm=='near'){var a=F.map(function(p){return p.lv;});c+=(Math.max.apply(null,a)-Math.min.apply(null,a))*4;}
    return c;}
  function okp(F){return F.every(function(p){return !p.pt||!inC[p.pt]||F.some(function(q){return q.id==p.pt;});});}
  if(opt.need==2){for(var i=0;i<top.length;i++)for(var j=i+1;j<top.length;j++){var F=[top[i],top[j]];if(!okp(F))continue;var c=cost(F),n=G.pr[k2(F[0].id,F[1].id)]||0;c+=n*n*2+n;opt.keep.forEach(function(k){F.forEach(function(p){c+=(G.op[k2(k,p.id)]||0)*.6;});});c+=rnd()*.3;if(!best||c<best[0])best=[c,F];}return best&&best[1].map(id);}
  for(var a=0;a<top.length;a++)for(var b=a+1;b<top.length;b++)for(var d=b+1;d<top.length;d++)for(var e=d+1;e<top.length;e++){var Q=[top[a],top[b],top[d],top[e]];if(!okp(Q))continue;var c0=cost(Q);if(best&&c0-.01>=best[0])continue;var s=split(G,Q);if(!s)continue;var t=c0+s[0];if(!best||t<best[0])best=[t,s[1],s[2]];}
  return best?{a:best[1].map(id),b:best[2].map(id)}:null;}
function id(p){return p.id;}
function wait(G){var B=busy(G);return G.P.filter(function(p){return p.st=='in'&&!B[p.id];});}
/* 先想好下一組給大家看：等的人，加上最早開打那一場快打完的人 */
function plan(G){if(G.nx&&okNext(G))return G.nx;var W=wait(G),B=busy(G),soon={},c0=null;
  if(G.C.some(function(c){return !c.m;})){G.nx=pick(G,W);return G.nx;}
  if(G.rule=='stay'){G.nx=null;return null;}
  G.C.forEach(function(c){if(c.m&&(!c0||c.m.k<c0.m.k))c0=c;});if(c0)c0.m.a.concat(c0.m.b).forEach(function(i){if(P(G,i).st=='in')soon[i]=1;});
  G.nx=pick(G,W.concat(G.P.filter(function(p){return soon[p.id];})),{soon:soon});return G.nx;}
function okNext(G){return G.nx&&G.nx.a.concat(G.nx.b).every(function(i){var p=P(G,i);return p&&p.st=='in';});}
/* 讓第 i 面場地開打。回傳場上的人；人不夠回傳 null */
function put(G,i,m){var c=G.C[i],W=wait(G),I=W.map(id);if(!m&&okNext(G)&&G.nx.a.concat(G.nx.b).every(function(x){return I.indexOf(x)>=0;}))m=G.nx;if(!m)m=pick(G,W);if(!m)return null;c.m={a:m.a.slice(),b:m.b.slice(),t0:Date.now(),k:G.q++,s:m.s||0};G.nx=null;return c.m;}
/* 第 i 面打完：win 0/1/-1(沒記)，sc [a,b] 或 null。回傳接著上場的 */
function done(G,i,win,sc,hold){var c=G.C[i],m=c.m;if(!m)return null;var T=[m.a,m.b],q=G.q++;
  T.forEach(function(t,x){t.forEach(function(y){var p=P(G,y);if(!p)return;p.g++;p.z=q;p.zl=G.log.length+1;if(win>=0){if(win==x)p.w++;else p.l++;}if(sc){p.pf+=sc[x];p.pa+=sc[1-x];}});G.pr[k2(t[0],t[1])]=(G.pr[k2(t[0],t[1])]||0)+1;});
  m.a.forEach(function(x){m.b.forEach(function(y){G.op[k2(x,y)]=(G.op[k2(x,y)]||0)+1;});});
  G.log.push({c:i+1,a:m.a.slice(),b:m.b.slice(),w:win,sc:sc||null,t:Date.now(),d:Math.round((Date.now()-m.t0)/60000)});c.m=null;
  if(hold)return null;var nm=null;if(G.rule=='stay'&&win>=0&&(m.s||0)<1){var K=T[win],W=wait(G).filter(function(p){return K.indexOf(p.id)<0;});if(K.every(function(x){return P(G,x)&&P(G,x).st=='in';})&&W.length>=2){var o=pick(G,W,{need:2,keep:K});if(o)nm=win==0?{a:K,b:o,s:(m.s||0)+1}:{a:o,b:K,s:(m.s||0)+1};}}
  return put(G,i,nm);}
/* 取消最後一場結果（按錯） */
function undoLast(G,snap){return JSON.parse(snap);}
/* 人不多又有好幾面場地：各打各的會一直同一組，最好等另一場一起換 */
function few(G){return G.C.length>1&&G.P.filter(function(p){return p.st=='in';}).length<G.C.length*4+3;}
/* 空的場地全部排滿 */
function fill(G){var o=[];G.C.forEach(function(c,i){if(!c.m&&put(G,i))o.push(i);});return o;}
/* 場上換人：y 換成等的 n（或跟同場的人互換） */
function swap(G,i,y,n){var m=G.C[i].m,f=function(t){return t.map(function(x){return x==y?n:x==n?y:x;});};m.a=f(m.a);m.b=f(m.b);G.nx=null;}
function rank(G){return G.P.filter(function(p){return p.g;}).sort(function(a,b){var x=a.w/((a.w+a.l)||1),y=b.w/((b.w+b.l)||1);return y-x||b.w-a.w||(b.pf-b.pa)-(a.pf-a.pa)||a.id-b.id;});}
/* ── LINE 接龍 → 名單 ── */
/* 名字長度：中文一字算 2，英數算 1 */
function cut(s,n){var o='',k=0;Array.from(s).some(function(c){k+=c.charCodeAt(0)<256?1:2;if(k>n)return true;o+=c;});return o.trim();}
function parse(t){var L=String(t||'').replace(/\r/g,'').split('\n'),num=[],oth=[],wl=0,w=false;
  L.forEach(function(s){s=s.replace(/[\u200b-\u200f\ufeff]/g,'').trim();if(!s)return;if(/候補|備取|waiting/i.test(s)&&!/^\s*[(（]?\d+\s*[.、．)）:：]\s*\S+.*[(（]候補/.test(s)){w=true;var z=s.replace(/^.*?(候補|備取)[^:：]*[:：]?/,'').trim();if(!/\S/.test(z))return;}
    var m=s.match(/^[(（【\[]?\s*(\d{1,2}|[①-⑳]|[一二三四五六七八九十]{1,3}(?=[、.．]))\s*[)）】\]]?\s*[.、．:：,，\-–]?\s*(.*)$/u);
    if(m&&!/^\d{1,2}\s*[\/:：月點]\s*\d/.test(s)&&!/^\d{3,}/.test(s)&&!/^\d+\s*(元|塊|人|面|點|月|號場|分|小時|:)/.test(s)){if(m[2].trim())num.push([m[2],w]);}else oth.push(s);});
  var src=num.length>=2?num:null,o=[];if(!src){w=false;src=[];var all=oth.concat(num.map(function(x){return x[0];}));
    /* 整串都是「名字 +1」：那是自己報名，不是帶朋友；群組複製下來前面會有時間 */
    var sg=all.map(function(s){var m=s.replace(/^(上午|下午)?\s*\d{1,2}:\d{2}\s*/,'').match(/^[\[【]?(.+?)[\]】]?\s*[:：]?\s*[+＋]\s*(\d)?\s*$/);return m&&[m[1].trim(),+(m[2]||1)];}).filter(function(m){return m&&!/^\d+$/.test(m[0]);});
    if(sg.length>1&&sg.length>=all.length-1){sg.forEach(function(m){src.push([m[0]+(m[1]>1?'+'+(m[1]-1):''),false]);});all=[];}
    all.forEach(function(s){if(/[:：]/.test(s)&&!/名單|球友|參加|報名/.test(s))return;s.replace(/^(名單|球友|參加|報名)[^:：]*[:：]/,'').replace(/([^\x00-\x7f])\s+/g,'$1、').replace(/\s+([^\x00-\x7f])/g,'、$1').split(/[、,，;；\/@]+/).forEach(function(x){x=(x||'').trim().replace(/^\d{1,2}[.)]?\s+|\s+\d{1,2}$/g,'');if(x&&!/^\d+[.)]?$/.test(x))src.push([x,false]);});});}
  src.forEach(function(x){if(x[1]||/[(（]候補[)）]/.test(x[0])){wl++;return;}var s=x[0],lv=0,ex=0,m;
    if(m=s.match(/(?:DUPR\s*)?([2-6]\.\d{1,2})/i)){var d=+m[1];lv=d<3?1:d<3.5?2:3;s=s.replace(m[0],' ');}
    if(/新手|初學/.test(s)&&!/^(新手|初學)$/.test(s.trim())){lv=lv||1;s=s.replace(/[(（]?\s*(新手|初學)\s*[)）]?/,' ');}
    if(m=s.match(/[+＋]\s*(\d)?/)){ex=Math.min(5,+(m[1]||1));s=s.replace(m[0],' ');}
    s=s.replace(/[(（【\[].*?[)）】\]]/g,' ').replace(/(取消|請假|不去|不能去|改下次)/g,'\u0001');if(s.indexOf('\u0001')>=0)return;
    s=s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{20E3}]/gu,'').replace(/^@/,'').replace(/[~～!！。.,，、*＊✓✔]+$/g,'').replace(/\s+v$/i,'').trim();s=s.replace(/\s+/g,' ');if(!s)return;s=cut(s,16);
    o.push({n:s,lv:lv||2});for(var i=1;i<=ex;i++)o.push({n:FR(cut(s,10)+'的朋友'+(ex>1?i:'')),lv:2});});
  var c={};o.forEach(function(p){c[p.n]=(c[p.n]||0)+1;if(c[p.n]>1)p.n=p.n+c[p.n];});return{L:o.slice(0,60),wl:wl};}
return{W:W,few:few,fill:fill,start:start,rally:rally,right:right,side:side,recv:recv,three:three,point:point,half:half,nextGame:nextGame,fix:fix,call:call,newG:newG,P:P,add:add,back:back,pair:pair,unpair:unpair,wait:wait,busy:busy,plan:plan,put:put,done:done,swap:swap,rank:rank,parse:parse,cut:cut,eff:eff,k2:k2};
})();
if(typeof module!='undefined')module.exports=PB;
