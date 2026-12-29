/* 讀進去：把貼進來的字切成一句一句、一小段一小段；標出數字、條件、否定、轉折；比對使用者說的漏了什麼。
   全部在手機裡算，不用網路、不用 AI。 */
(function(){
'use strict';
var CJ=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3]/;
/* 份量：中日韓一個字算 1，英文字母、數字算 0.45 */
function units(s){var n=0;for(var i=0;i<s.length;i++){var c=s[i];n+=CJ.test(c)?1:/\s/.test(c)?.2:/[A-Za-z0-9]/.test(c)?.45:.5}return n}
var END=/[。！？!?…：:；;」』）)】\].,，、]$/,STOP=/[。！？!?…]["”’」』）)】]*$|[.]["”’)]*$/;
var BUL=/^\s*(?:[•●○◆◇■□▪▶►※＊*·・‧\-–—]\s*|\(?\d{1,2}[.)、．）](?!\d)\s*|[（(]?[一二三四五六七八九十]{1,3}[、.）)]\s*|[①-⑳]\s*)/;
/* 貼上的字先整理：PDF、信件常在一行中間被切斷，接回去；項目符號、標題不接 */
function clean(raw){
  var L=String(raw||'').replace(/\r\n?/g,'\n').replace(/[\u200b\ufeff\u00ad]/g,'').replace(/[\t\u00a0]/g,' ').split('\n').map(function(x){return x.replace(/ {2,}/g,' ').trim()});
  var len=L.filter(Boolean).map(units).sort(function(a,b){return a-b}),big=len.length?len[Math.floor(len.length*.8)]:0,out=[];
  L.forEach(function(x){
    var p=out.length?out[out.length-1]:'';
    if(!x){if(p)out.push('');return}
    if(p&&!STOP.test(p)&&!/[：:]$/.test(p)&&!BUL.test(x)&&units(p)>=Math.max(14,big*.72)&&big>=14){out[out.length-1]=p+(CJ.test(p.slice(-1))||CJ.test(x[0])||/[，、；]$/.test(p)?'':' ')+x;return}
    out.push(x)});
  return out.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
var ABBR=/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|No|vs|etc|e\.g|i\.e|approx|Inc|Ltd|Co|Corp|Fig|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|a\.m|p\.m|U\.S|U\.K)|\b[A-Z])\.$/;
function sentences(p){
  var o=[],b='';
  for(var i=0;i<p.length;i++){var c=p[i];b+=c;
    if(/[。！？!?…]/.test(c)){while(i+1<p.length&&/[。！？!?…」』”’"）)】]/.test(p[i+1]))b+=p[++i];o.push(b);b='';continue}
    if(c==='.'&&(i+1>=p.length||/[\s”"’)]/.test(p[i+1]))&&!ABBR.test(b)){while(i+1<p.length&&/[”"’)]/.test(p[i+1]))b+=p[++i];if(i+1>=p.length||/^\s+["“‘(]?[A-Z0-9\u3400-\u9fff]/.test(p.slice(i+1))){o.push(b);b=''}}}
  if(b.trim())o.push(b);
  /* 引號或括號沒關就被切開的，接回去（引號裡的話太長就不接） */
  var r=[];o.forEach(function(s){s=s.trim();if(!s)return;var q=r[r.length-1];if(q&&units(q)<70&&((q.match(/[「『（(“]/g)||[]).length>(q.match(/[」』）)”]/g)||[]).length))r[r.length-1]=q+(CJ.test(q.slice(-1))||/[。！？」]$/.test(q)?'':' ')+s;else r.push(s)});
  return r;
}
/* 太長的一句，在分號、逗號的地方分成幾截；每截不要太短，也不把括號切開 */
function chop(s,max){
  if(units(s)<=max)return [s];
  var a=s.match(/[^；;，,]*(?:[；;，,](?!\d)|$|[，,](?=\d))/g).filter(Boolean),out=[],b='';
  a.forEach(function(x){var open=(b.match(/[「『（(“]/g)||[]).length>(b.match(/[」』）)”]/g)||[]).length;
    if(b&&!open&&units(b)>=max*.38&&(units(b+x)>max||/[；;]\s*$/.test(b))){out.push(b.trim());b=x}else b+=x});
  if(b.trim()){if(out.length&&units(b)<max*.2)out[out.length-1]+=b;else out.push(b.trim())}
  return out;
}
/* 回傳 [{h:小標題, s:[句子…]}] */
function split(raw,opt){
  opt=opt||{};var max=opt.max||56,per=opt.per||4,P=clean(raw).split('\n').filter(Boolean),out=[],cur=null,h='';
  function flush(){if(cur&&cur.s.length)out.push(cur);cur=null}
  /* 「各位同仁好，」這種短稱呼，跟下一句一起出現 */
  for(var k=P.length-2;k>=0;k--)if(/[，,：:]$/.test(P[k])&&units(P[k])<=14&&!BUL.test(P[k])&&!BUL.test(P[k+1])){P[k]=P[k]+(CJ.test(P[k])?'':' ')+P[k+1];P.splice(k+1,1)}
  P.forEach(function(p,i){
    var bul=BUL.test(p),head=!bul&&i<P.length-1&&units(p)<=26&&!/[。！？!?.；;，,」]$/.test(p)&&!/[：:].+/.test(p)&&units(P[i+1])>units(p)*.8;
    if(/^#{1,4}\s/.test(p)){head=true;p=p.replace(/^#+\s*/,'')}
    if(head){flush();h=h?h+'・'+p.replace(/[：:]$/,''):p.replace(/[：:]$/,'');return}
    var ss=[];(bul?[p]:sentences(p)).forEach(function(x){ss=ss.concat(chop(x,max))});
    if(cur&&cur.s.length>=2&&!bul&&ss.length>=2)flush();
    ss.forEach(function(x){
      if(cur&&(cur.s.length>=per+(bul?1:0)||cur.u+units(x)>max*per*.72&&cur.s.length>=2))flush();
      if(!cur){cur={h:h,s:[],u:0};h=''}
      cur.s.push(x);cur.u+=units(x)});
  });
  flush();if(h&&out.length)out[out.length-1].s.push(h);else if(h)out.push({h:'',s:[h]});
  /* 只剩一小句的段落，併到前一段 */
  for(var i=out.length-1;i>0;i--)if(!out[i].h&&out[i].s.length===1&&out[i].u<max*.5&&out[i-1].s.length<=per+1){out[i-1].s.push(out[i].s[0]);out[i-1].u+=out[i].u;out.splice(i,1)}
  return out.map(function(x){return {h:x.h,s:x.s}});
}
/* ── 四種容易看漏的地方 ── */
var N='[零〇一二三四五六七八九十百千萬兩半]+',U='(?:%|％|個百分點|年|個月|月底|月份|月|日|號|天|週|周|個小時|小時|個鐘頭|分鐘|秒|點半|點鐘|點|時|分|倍|成|次|批|人|位|戶|家|名|份|件|頁|章|條|項|期|輪|季|樓|班|元|塊|萬元|億元|萬|億|歲|公斤|公里|公尺|公分|公克|坪|度|包|瓶|台|臺|張|堂|集|本|隻|棟|站|折|MB|GB|TB|KB|kg|km|cm|mm|am|pm|AM|PM)';
var RE=[
 ['num',new RegExp('(?:民國|西元)?(?:上午|下午|早上|晚上|中午|凌晨|第|約|近|將近|超過|至少|最多|最少|至多|NT\\$|US\\$|[$€£¥])?\\s?(?:\\d[\\d,]*(?:\\s?[.:：/\\-–~～至到]\\s?\\d[\\d,]*)*\\s?(?:'+U+'\\s?)*){1,4}(?:以前|之前|以後|之後|以內|之內|內|以上|以下|前|後)?','g')],
 ['num',new RegExp('(?:上午|下午|早上|晚上|中午|第|約|近|將近|超過|至少|最多|前|後|每)?(?!一[次份件位項人成點分度本張家名個條])'+N+'(?:多|幾)?'+U+'(?:以前|之前|以後|之後|以內|之內|內|以上|以下|前|後)?','g')],
 ['num',/(?:本|這|下|上|每)?(?:週|周|星期|禮拜)[一二三四五六日天末]|今天|明天|後天|昨天|前天|(?:本|這|下|上|每)(?:週|周|個月|月|季|年)|今年|明年|去年|(?:月|年|季)(?:底|初|中)/g],
 ['but',/但是|但(?!是|願)|不過(?!是)|然而|可是|除了|除外|例外|卻(?!步)|反而|僅限|僅|只限|惟(?!一|有)|唯(?!一|有)|另外|另有|否則|不然/g],
 ['if',/如果|假如|若(?!干)是?|要是|倘若|萬一|除非|一旦|只要|只有|唯有|惟有|前提|為限|視[^，。]{1,8}而定|必須|務必|應先|需先|須先|先[^，。；]{1,12}(?:才|再)|才能|才可|需要?(?!求)|須|得以|經[^，。；]{1,10}(?:後|同意|核准)|未滿|超過/g],
 ['no',/不得|不可以?|不能|不會|不要|不用|不必|不需要?|不是|不再|不含|不包括|不接受|不提供|不開放|沒有?(?!關係)|無法|無須|無需|無(?!論|線|數|聊|比|限|意|奈)|尚未|未(?!來|必|婚|免)|並非|非(?!常|洲|但|得|要)|禁止|勿|切勿|停止|取消|暫停|不(?!過|但|僅|只|管|論|妨|同|少|久|斷|錯|安|知|如|禁|時|由|然|是)(?=[\u3400-\u9fff])/g]
];
var REn=[
 ['num',/(?:(?:NT|US)?[$€£¥]\s?)?\b\d[\d,]*(?:[.:\/\-–]\d+)*\s?(?:%|percent\b|days?\b|weeks?\b|months?\b|years?\b|hours?\b|minutes?\b|people\b|items?\b|am\b|pm\b|a\.m\.|p\.m\.|million\b|billion\b|k\b)?/gi],
 ['num',/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|thirty|fifty|hundred|thousand)\s(?:days?|weeks?|months?|years?|hours?|minutes?|people|times|percent)\b|\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b|\b(?:January|February|March|April|June|July|August|September|October|November|December)(?:\s\d{1,2}\b)?|\b(?:today|tomorrow|yesterday|tonight|this week|next week|next month|last week|last month)\b/gi],
 ['but',/\b(?:but|however|except(?: for)?|although|though|otherwise|instead|unlike|whereas|yet)\b/gi],
 ['if',/\b(?:if|unless|only if|as long as|provided that|subject to|depending on|must|should|required?|requires|need to|needs to|at least|at most|no later than|before|after|until|within|by the end of)\b/gi],
 ['no',/\b(?:not|no|never|none|nothing|neither|nor|without|cannot|can['’]t|won['’]t|don['’]t|doesn['’]t|didn['’]t|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|shouldn['’]t|couldn['’]t|wouldn['’]t|cancell?ed|postponed)\b/gi]
];
function rules(s){var c=0,l=0;for(var i=0;i<s.length;i++){if(CJ.test(s[i]))c++;else if(/[A-Za-z]/.test(s[i]))l++}return c*3>=l?RE:REn}
function find(s){
  var o=[];rules(s).forEach(function(r){r[1].lastIndex=0;var m;while((m=r[1].exec(s))){if(!m[0].trim()){r[1].lastIndex++;continue}var a=m.index+(/^\s*/.exec(m[0])[0].length),e=m.index+m[0].trimEnd().length;if(!o.some(function(x){return a<x.e&&e>x.a}))o.push({a:a,e:e,k:r[0],w:s.slice(a,e)})}});
  /* 「1.」這種項目編號不算數字 */
  var b=BUL.exec(s);if(b)o=o.filter(function(x){return x.a>=b[0].length});
  return o.sort(function(x,y){return x.a-y.a});
}
/* 找到的字在哪一個短句裡；太短就帶上旁邊的 */
function clause(s,a){
  var c=[],i=0;s.split(/([，,；;：:。！？!?](?!\d))/).forEach(function(x,k){if(k%2)c[c.length-1].e+=x.length;else if(x)c.push({a:i,e:i+x.length});i+=x.length});
  var n=0;c.forEach(function(x,k){if(a>=x.a)n=k});if(!c.length)return s;var A=c[n].a,E=c[n].e;
  if(units(s.slice(A,E))<7){if(c[n+1])E=c[n+1].e;else if(c[n-1])A=c[n-1].a}
  return s.slice(A,E).replace(/^[，,；;：:\s]+|[，,；;：:。\s]+$/g,'');
}
var D={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
function digits(s){return s.replace(/[零〇一二三四五六七八九十百千兩]+/g,function(w){
  if(!/[十百千]/.test(w))return w.length>1||D[w]!=null?w.split('').map(function(c){return D[c]}).join(''):w;var t=0,n=0;w.split('').forEach(function(c){if(c==='十'||c==='百'||c==='千'){t+=(n||1)*({'十':10,'百':100,'千':1000}[c]);n=0}else n=D[c]});return String(t+n)}).replace(/(\d),(?=\d{3})/g,'$1').replace(/半/g,'半')}
function nums(s){return (digits(s).match(/\d+/g)||[]).map(function(x){return x.replace(/^0+(?=\d)/,'')})}
/* 使用者說的有沒有提到這一個 */
function told(m,mine,has){
  if(!mine)return false;
  if(m.k!=='num')return has[m.k];
  var n=nums(m.w);if(!n.length)return mine.indexOf(m.w)>=0||mine.indexOf(m.w.slice(-2))>=0;
  var t=nums(mine);return n.every(function(x){return t.indexOf(x)>=0});
}
/* 漏了哪些：回傳 [{k,w,c:短句,i:第幾句}]，同一個短句只列一次 */
function missed(sents,mine){
  mine=String(mine||'');var has={},o=[],seen={};find(mine).forEach(function(x){has[x.k]=1});
  sents.forEach(function(s,i){find(s).forEach(function(m){if(told(m,mine,has))return;var c=clause(s,m.a);if(seen[c]){if(seen[c].ks.indexOf(m.k)<0)seen[c].ks.push(m.k);return}var x={k:m.k,ks:[m.k],w:m.w,c:c,i:i};seen[c]=x;o.push(x)})});
  return o;
}
/* 整篇說一遍的對照：一句「如果」不能算提過全部的條件，還要看那一小句的內容有沒有說到 */
function pairs(t){var o={},n=0;(digits(t).toLowerCase().match(/[\u3400-\u9fff]+|[a-z0-9]+/g)||[]).forEach(function(w){if(/^[a-z0-9]/.test(w)){if(w.length>1&&!o[w]){o[w]=1;n++}return}for(var i=0;i<w.length-1;i++){var k=w.slice(i,i+2);if(!o[k]){o[k]=1;n++}}});return {o:o,n:n}}
function touches(c,mp){var p=pairs(c),k=0;for(var x in p.o)if(mp.o[x])k++;return p.n>0&&(k>=3||k/p.n>=.25)}
/* secs＝各小段的句子；stars＝{'段-句':1}；said＝各小段當時寫過的。回傳依原文順序，big＝先列出來的（最多 top 個） */
function missedAll(secs,mine,stars,said,top){
  mine=String(mine||'');var mp=pairs(mine),o=[];
  secs.forEach(function(q,si){missed(q,'').forEach(function(x){
    var left=[];find(q[x.i]).forEach(function(m){if(clause(q[x.i],m.a)!==x.c||left.indexOf(m.k)>=0)return;if(mine){if(m.k==='num'?told(m,mine,{}):touches(x.c,mp))return}left.push(m.k)});
    if(!left.length)return;
    o.push({c:x.c,ks:left,s:si,i:x.i,w:(stars&&stars[si+'-'+x.i]?4:0)+(left.some(function(k){return k!=='num'})?2:0)+(left.length>1?1:0)+(said&&said[si]&&touches(x.c,pairs(said[si]))?0:1)})})});
  o.map(function(x,n){return {x:x,n:n}}).sort(function(a,b){return b.x.w-a.x.w||a.n-b.n}).slice(0,top||8).forEach(function(y){y.x.big=1});
  return o}
function title(raw){var l=clean(raw).split('\n').filter(Boolean)[0]||'';l=l.replace(/^#+\s*/,'').replace(BUL,'');if(units(l)<=24)return l.replace(/[：:。]$/,'');var c=l.split(/[，,。：:！？!?]/)[0];if(units(c)<=24&&units(c)>=3)return c;var o='';for(var i=0;i<l.length&&units(o)<20;i++)o+=l[i];return o+'…'}
window.TX={clean:clean,split:split,sentences:sentences,chop:chop,find:find,missed:missed,missedAll:missedAll,touches:function(a,b){return touches(a,pairs(b))},clause:clause,title:title,units:units,nums:nums};
})();
