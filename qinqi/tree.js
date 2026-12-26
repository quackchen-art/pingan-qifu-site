/* 全家關係圖：每個人只記跟他直接有關的人，兩個人怎麼互相叫由 kin.js 算。
   T={P:{id:{id,n名字,g性別,sp另一半,on今天有來,no號碼,by誰的,st什麼人}}, U:[{h爸,w媽,k:[由大到小的小孩]}], q下一個id, c:{'小id-大id':比較大的id}} */
var TR=(function(){
var SG={f:'m',m:'f',h:'m',w:'f',ob:'m',yb:'m',os:'f',ys:'f',s:'m',d:'f'};
function start(g){var T={P:{},U:[],q:2,c:{},sc:{},cnt:{},last:''};T.P[1]={id:1,n:'我',g:g,on:1,no:1};return T;}
function ids(T){return Object.keys(T.P).map(Number).sort(function(a,b){return a-b;});}
function cu(T,i){return T.U.filter(function(u){return u.k.indexOf(i)>=0;})[0];}          /* 他是哪一家的小孩 */
function pu(T,i){return T.U.filter(function(u){return u.h==i||u.w==i;});}               /* 他是哪一家的爸媽 */
/* 號碼打散重抽 */
function mix(T){var L=ids(T).filter(function(i){return T.P[i].on;}),N3=L.map(function(_,i){return i+1;});for(var i=N3.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=N3[i];N3[i]=N3[j];N3[j]=t;}ids(T).forEach(function(i){T.P[i].no=0;});L.forEach(function(i,k){T.P[i].no=N3[k];});}
function nextNo(T){var m=0;ids(T).forEach(function(i){m=Math.max(m,T.P[i].no||0);});return m+1;}
/* 還能不能加這種人：爸媽、另一半只有一位 */
function can(T,i,s){var p=T.P[i],u=cu(T,i);if(s=='f')return!(u&&u.h);if(s=='m')return!(u&&u.w);if(s=='h')return p.g=='f'&&!p.sp;if(s=='w')return p.g=='m'&&!p.sp;return true;}
function who(T,i,s){var u=cu(T,i),p=T.P[i];return s=='f'?u&&u.h:s=='m'?u&&u.w:s=='h'||s=='w'?p.sp:0;}
/* 加人。回傳 {id,u,lo,hi}：lo<hi 時要問和 u.k[中間] 誰比較大，問完用 put() 放進去 */
function add(T,x,s,n,on){
  if(!can(T,x,s))return null;var y=T.q++,X=T.P[x],Y=T.P[y]={id:y,n:n||'',g:SG[s],by:x,st:s,on:on?1:0};if(on)Y.no=nextNo(T);var u,r={id:y};
  function marry(a,b){if(a&&b){T.P[a].sp=b;T.P[b].sp=a;}}
  if(s=='f'||s=='m'){u=cu(T,x);if(!u){u={h:0,w:0,k:[x]};T.U.push(u);}u[s=='f'?'h':'w']=y;marry(u.h,u.w);}
  else if(s=='h'||s=='w'){marry(x,y);pu(T,x).forEach(function(q){if(!q.h&&Y.g=='m')q.h=y;if(!q.w&&Y.g=='f')q.w=y;});}
  else if(s=='s'||s=='d'){u=pu(T,x)[0];if(!u){u={h:0,w:0,k:[]};u[X.g=='m'?'h':'w']=x;if(X.sp)u[X.g=='m'?'w':'h']=X.sp;T.U.push(u);}r.u=u;r.lo=0;r.hi=u.k.length;}
  else{u=cu(T,x);if(!u){u={h:0,w:0,k:[x]};T.U.push(u);}var i=u.k.indexOf(x);r.u=u;if(s=='ob'||s=='os'){r.lo=0;r.hi=i;}else{r.lo=i+1;r.hi=u.k.length;}}
  if(r.u&&r.lo>=r.hi){put(r);}
  return r;}
function mid(r){return r.u&&!r.done&&r.lo<r.hi?r.u.k[(r.lo+r.hi)>>1]:0;}
function ans(r,older){var m=(r.lo+r.hi)>>1;if(older)r.hi=m;else r.lo=m+1;if(r.lo>=r.hi)put(r);}
function put(r){if(r.done)return;r.done=1;r.u.k.splice(r.lo,0,r.id);}
/* 拿掉一個人：後面沒有靠他連起來的人才可以 */
function free(T,i){return i!=1&&!ids(T).some(function(j){return T.P[j].by==i;});}
function del(T,i){if(!free(T,i))return false;var p=T.P[i];if(p.sp)T.P[p.sp].sp=0;T.U.forEach(function(u){if(u.h==i)u.h=0;if(u.w==i)u.w=0;u.k=u.k.filter(function(k){return k!=i;});});T.U=T.U.filter(function(u){return u.k.length&&(u.k.length>1||u.h||u.w);});delete T.P[i];if(T.A)T.A=T.A.filter(function(k){return k!=i;});if(T.un)delete T.un[i];delete T.sc[i];delete T.cnt[i];return true;}
/* 走一步 */
function nb(T,i){var o=[],p=T.P[i],u=cu(T,i),z;if(u){if(u.h)o.push(['f',u.h]);if(u.w)o.push(['m',u.w]);z=u.k.indexOf(i);u.k.forEach(function(k,j){if(k!=i)o.push([(j<z?'o':'y')+(T.P[k].g=='m'?'b':'s'),k]);});}
  if(p.sp)o.push([T.P[p.sp].g=='m'?'h':'w',p.sp]);pu(T,i).forEach(function(q){q.k.forEach(function(k){o.push([T.P[k].g=='m'?'s':'d',k]);});});return o;}
/* 兩個人之間所有最短的路：[{p:[步],n:[經過的人]}] */
function paths(T,a,b){var L=[{p:[],n:[a]}],seen={};seen[a]=0;for(var d=1;d<14&&L.length;d++){var N2=[],hit=[];L.forEach(function(x){nb(T,x.n[x.n.length-1]).forEach(function(e){if(e[1] in seen&&seen[e[1]]<d)return;seen[e[1]]=d;var y={p:x.p.concat(e[0]),n:x.n.concat(e[1])};if(e[1]==b)hit.push(y);else if(N2.length<400)N2.push(y);});});if(hit.length)return hit.slice(0,12);L=N2;}return [];}
/* 誰比較大：1 前面、-1 後面、0 不知道 */
function key(a,b){return Math.min(a,b)+'-'+Math.max(a,b);}
function cmp(T,a,b){var u=cu(T,a),A=T.A||[],N=T.un||{};if(u&&u.k.indexOf(b)>=0)return u.k.indexOf(a)<u.k.indexOf(b)?1:-1;
  if(A.indexOf(a)>=0&&A.indexOf(b)>=0&&!N[a]&&!N[b]&&grp(T,a).indexOf(b)>=0)return A.indexOf(a)<A.indexOf(b)?1:-1;
  var c=T.c[key(a,b)];return c?(c==a?1:-1):0;}
/* ── 平輩排年紀 ──
   平輩＝往上同樣代數有共同長輩的人（兄弟姊妹、堂的、表的），一個連一個都算同一群；爸爸那邊和媽媽那邊的長輩不會混在一起。
   T.A：大家由大到小；T.un[id]=1：跟堂表比還不確定（兄弟姊妹之間一定有順序） */
function toks(T,i){var o={},L=[i],d=0;while(L.length&&d<9){var N2=[];L.forEach(function(p){var u=cu(T,p);if(!u)return;o[d+':'+T.U.indexOf(u)]=1;if(u.h)N2.push(u.h);if(u.w)N2.push(u.w);});L=N2;d++;}return o;}
function grp(T,i){var I=ids(T),K={},o=[i],q=[i];I.forEach(function(p){K[p]=Object.keys(toks(T,p));});while(q.length){var a=q.shift();I.forEach(function(b){if(o.indexOf(b)<0&&K[a].some(function(t){return K[b].indexOf(t)>=0;})){o.push(b);q.push(b);}});}
  var A=T.A||[];return o.sort(function(a,b){return A.indexOf(a)-A.indexOf(b);});}
/* 全部的群（兩位以上） */
function grps(T){var seen={},o=[];fix(T);ids(T).forEach(function(i){if(seen[i])return;var g=grp(T,i);g.forEach(function(k){seen[k]=1;});if(g.length>1)o.push(g);});return o;}
/* 補齊 T.A：以前建好的圖沒有這個；兄弟姊妹照原本順序，其他先當作不確定 */
function fix(T,skip){T.A=(T.A||[]).filter(function(i){return T.P[i];});T.un=T.un||{};
  ids(T).forEach(function(i){if(i==skip||T.A.indexOf(i)>=0)return;var u=cu(T,i),z=u?u.k.indexOf(i):-1,at=-1,j;for(j=z-1;j>=0&&at<0;j--){at=T.A.indexOf(u.k[j]);if(at>=0)at++;}for(j=z+1;u&&z>=0&&j<u.k.length&&at<0;j++)at=T.A.indexOf(u.k[j]);
    if(at<0)at=T.A.length;T.A.splice(at,0,i);if(grp(T,i).filter(function(k){return k!=skip;}).length>1)T.un[i]=1;});}
/* 剛加的人可以放在哪幾個位置：說了是哥哥就一定在前面 */
function peers(T,r){var u=r.u,tmp=u&&!r.done,b=[],a=[];fix(T,r.id);if(u){var z=r.done?u.k.indexOf(r.id):-1;b=u.k.slice(0,r.done?z:r.lo);a=u.k.slice(r.done?z+1:r.hi);}
  if(tmp)u.k.push(r.id);var L=grp(T,r.id).filter(function(i){return i!=r.id;}),lo=0,hi=L.length;if(tmp)u.k.pop();
  b.forEach(function(i){lo=Math.max(lo,L.indexOf(i)+1);});a.forEach(function(i){hi=Math.min(hi,L.indexOf(i));});return{L:L,lo:lo,hi:hi};}
function place(T,r,L,g,unsure){L=L.slice();L.splice(g,0,r.id);if(r.u&&!r.done){r.done=1;r.u.k.push(r.id);}order(T,L);if(unsure)T.un[r.id]=1;else delete T.un[r.id];}
/* 照 L（由大到小）排好，兄弟姊妹的稱呼跟著改 */
function order(T,L){T.A=(T.A||[]).filter(function(i){return L.indexOf(i)<0;}).concat(L);T.un=T.un||{};T.U.forEach(function(u){u.k.sort(function(a,b){return T.A.indexOf(a)-T.A.indexOf(b);});});
  L.forEach(function(i){var p=T.P[i],u=cu(T,i);if(/^[oy][bs]$/.test(p.st)&&u&&u.k.indexOf(p.by)>=0)p.st=(u.k.indexOf(i)<u.k.indexOf(p.by)?'o':'y')+(p.g=='m'?'b':'s');});}
function setOld(T,a,b,o){T.c[key(a,b)]=o;}
/* a 要怎麼叫 b：{id,f跟著誰叫,far遠親}、{nm叫名字}、{odd不好算}、{ask:[甲,乙]} 要先問誰比較大 */
function call(T,a,b){
  var L=paths(T,a,b),x,r;if(!L.length)return{odd:1,p:[]};
  for(var i=0;i<L.length;i++){x=L[i];r=find(x.p).filter(function(q){return q.id!='ME';});if(!r.length)continue;
    if(r.length==1)return{id:r[0].id,f:r[0].follow||'',p:x.p};
    var o=r[0].follow?1:0,pr=r[0].id=='FCMo',an=x.n[o+(pr?1:0)],c=cmp(T,an,b);
    if(!/^([TP][BS][12]|FCMo|FCMy)$/.test(r[0].id))return{id:r[0].id,f:r[0].follow||'',p:x.p};
    if(!c)return{ask:[an,b],p:x.p};
    return{id:pr?(c<0?'FCMo':'FCMy'):r[c<0?0:1].id,f:r[0].follow||'',p:x.p};}
  /* kin.js 沒有的遠親：看輩分和哪一邊 */
  x=L[0];var p=x.p.slice(),n=x.n.slice(),fw='';if(p[0]=='h'||p[0]=='w'){fw=p.shift();n.shift();}
  var G=0;p.forEach(function(s){G+=s=='f'||s=='m'?1:s=='s'||s=='d'?-1:0;});var g=T.P[b].g,la=p[p.length-1],ms=la=='h'||la=='w',inl=p.slice(0,-1).some(function(s){return s=='h'||s=='w';}),R=function(id){return{id:id,f:fw,far:1,p:x.p};},bb=ms?n[n.length-2]:b,ask=function(a1){if(a1==bb)return 1;var c=cmp(T,a1,bb);return c||{ask:[a1,bb],p:x.p};};
  if(G<0)return{nm:1,p:x.p};
  var c;
  /* 姻親：平輩看年紀；長輩跟著路上跟我平輩的人叫（堂弟的舅舅，跟著堂弟叫阿舅）；都不行就照輩分叫 */
  if(G>0&&(inl||(p[0]!='f'&&p[0]!='m'))){var gg=0,rr;for(var j=0;j<x.p.length-1;j++){gg+=x.p[j]=='f'||x.p[j]=='m'?1:x.p[j]=='s'||x.p[j]=='d'?-1:0;if(gg)continue;rr=call(T,x.n[j+1],b);if(rr.ask)return rr;if(rr.id&&!/^(F|M|HF|HM|WF|WM)$/.test(rr.id))return{id:rr.id,f:'',z:rr.z||x.n[j+1],far:1,p:x.p};}
    return R(G==1?(g=='m'?'FCMo':'FOBW'):G==2?(g=='m'?'FF':'FM'):g=='m'?'ATM':'ATF');}
  if(G==0){c=ask(n[0]);if(c.ask)return c;return c>0?{nm:1,p:x.p}:R(ms?(g=='m'?'OSH':'OBW'):g=='m'?'OB':'OS');}
  if(G==1){if(p[0]=='m')return R(ms?(g=='m'?'MSH':'MBW'):g=='m'?'MCM':'MCF');if(ms&&g=='m')return R('FSH');if(!ms&&g=='f')return R('FCF');c=ask(n[1]);if(c.ask)return c;return R(ms?(c<0?'FOBW':'FYBW'):c<0?'FCMo':'FCMy');}
  if(G==2){var q=(p[0]+(p[1]=='m'?'m':'f')).toUpperCase(),br=q.charAt(1)=='F';if(br&&(ms?g=='f':g=='m')){c=ask(n[2]);if(c.ask)return c;return R(q+(c<0?'_ob':'_yb')+(ms?'w':''));}return R(q+'_'+(ms?(g=='m'?'sih':'brw'):g=='m'?'br':'si'));}
  return R(g=='m'?'ATM':'ATF');}
function ok(T){return T&&T.P&&T.P[1]&&Array.isArray(T.U)&&T.q>1;}
return{peers:peers,place:place,order:order,grp:grp,grps:grps,fix:fix,start:start,ids:ids,can:can,who:who,add:add,mid:mid,ans:ans,free:free,del:del,paths:paths,cmp:cmp,setOld:setOld,call:call,nextNo:nextNo,mix:mix,ok:ok,SG:SG};
})();
