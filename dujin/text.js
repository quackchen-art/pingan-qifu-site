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
/* 太長的一句分成幾截。不是塞滿就切，而是比較每一個逗號：
   「他表示，」「如果…，」「據了解，」後面不切；「但、因此、至於」前面、分號後面優先切；每截長短盡量平均 */
var SAY=/(?:表示|指出|說明|說|強調|認為|透露|轉述|提到|提及|回應|直言|坦言|了解|據悉|解釋|補充|宣布|宣告|呼籲|批評|質疑|相信|希望|建議|決定|同意|發現|顯示|証實|證實|報導|像是|例如|包括|分別為|分別是|that|said|says|added)[：:]?\s*[，,]\s*$/i,
 LEAD=/^\s*(?:如果|如|若|假如|要是|倘若|萬一|因為|由於|既然|雖然|雖|儘管|即使|即便|除非|只要|只有|一旦|當|每當|在|自從|自|根據|依據|依照|依|據|隨著|為了|為|針對|對於|對|關於|有關|除了|不只|不僅|不但|與其|無論|不論|不管|if|when|while|although|though|because|since|after|before|unless)/i,
 GO=/^\s*(?:但|不過|然而|可是|只是|因此|所以|因而|此外|另外|另|至於|同時|最後|並且|並|而(?!已)|其中|然後|接著|後來|還有|以及|反而|結果|否則|不然|例如|目前|未來|and |but |so |or |which |while )/i,
 TIE=/^\s*(?:則|就|才|都|也|卻|仍|便|更|故|即|還是|還|再|均|皆|不如|等|then )/i;
function opens(t){return (t.match(/[「『（(“]/g)||[]).length-(t.match(/[」』）)”]/g)||[]).length}
function chop(s,max){
  if(units(s)<=max)return [s];
  var a=s.match(/[^；;，,]*(?:[；;，,](?!\d)|$|[，,](?=\d))/g).filter(Boolean),t=[],b='';
  a.forEach(function(x){b+=x;if(opens(b)<=0||units(b)>max*1.6){t.push(b);b=''}});if(b)t.push(b);
  if(t.length<2)return [s];
  var U=t.map(units),n=t.length,best=[0],from=[0],i,j;
  function cut(k){/* 在第 k 個後面切開，有多不自然 */
    var x=t[k],y=t[k+1],c=.3;if(/[；;]\s*$/.test(x))c-=.3;
    if(SAY.test(x))c+=.9;else if(LEAD.test(x)&&!GO.test(y))c+=.6;
    if(U[k]<6)c+=.6;if(GO.test(y))c-=.2;else if(TIE.test(y))c+=.5;if(U[k+1]<5)c+=.3;return c}
  for(j=1;j<=n;j++){best[j]=1e9;var u=0;for(i=j-1;i>=0;i--){u+=U[i];if(u>max*1.12&&i<j-1)break;
    var d=(u-max*.7)/max,c=best[i]+.25+d*d*1.5+(u>max?.5:0)+(u<max*.25?.7:0)+(j<n?cut(j-1):0);if(c<best[j]){best[j]=c;from[j]=i}}}
  var o=[];for(j=n;j>0;j=from[j])o.unshift(t.slice(from[j],j).join('').trim());
  return o.filter(Boolean);
}
/* 太短的一句（「對。」「是的。」）跟旁邊那句一起出現 */
function glue(ss,max){var o=[];ss.forEach(function(x){var q=o[o.length-1];if(q!=null&&(units(q)<5||units(x)<4)&&units(q)+units(x)<=max*.8)o[o.length-1]=q+(CJ.test(q)?'':' ')+x;else o.push(x)});return o}
/* 開頭的「[某某新聞]」「（中央社記者某某台北 23 日電）」：不是內文，放到小標題 */
var BY=/^\s*[\[【［(（]([^\[\]【】［］()（）]{0,40}(?:新聞|報導|日電|電|記者|編輯|社|網)[^\[\]【】［］()（）]{0,14})[\]】］)）]\s*(?=\S)/;
/* 回傳 [{h:小標題, s:[句子…]}] */
function split(raw,opt){
  opt=opt||{};var max=opt.max||56,per=opt.per||4,P=clean(raw).split('\n').filter(Boolean),G=[],out=[],h='';
  /* 「各位同仁好，」這種短稱呼，跟下一句一起出現 */
  for(var k=P.length-2;k>=0;k--)if(/[，,：:]$/.test(P[k])&&units(P[k])<=14&&!BUL.test(P[k])&&!BUL.test(P[k+1])){P[k]=P[k]+(CJ.test(P[k])?'':' ')+P[k+1];P.splice(k+1,1)}
  P.forEach(function(p,i){
    var bul=BUL.test(p),head=!bul&&i<P.length-1&&units(p)<=26&&!/[。！？!?.；;，,」]$/.test(p)&&!/[：:].+/.test(p)&&units(P[i+1])>units(p)*.8,m;
    if(/^#{1,4}\s/.test(p)){head=true;p=p.replace(/^#+\s*/,'')}
    if(!head&&!bul&&(m=BY.exec(p))){h=h?h+'・'+m[0].trim():m[0].trim();p=p.slice(m[0].length)}
    if(head){h=h?h+'・'+p.replace(/[：:]$/,''):p.replace(/[：:]$/,'');return}
    var q=glue(bul?[p]:sentences(p),max).map(function(x){return chop(x,max)}),n=0,u=0;q.forEach(function(x){n+=x.length;x.forEach(function(y){u+=units(y)})});
    G.push({h:h,q:q,n:n,u:u,b:bul});h=''});
  /* 一個段落就是一小段。太長的平均分（盡量不把同一句拆到兩邊），太短的跟後面的合起來 */
  var cap=max*per*.8,A=[];
  G.forEach(function(g){
    var need=Math.max(Math.ceil(g.n/(per+(g.b?1:0))-.26),Math.ceil(g.u/cap-.2),1);
    if(need<2){A.push({h:g.h,s:[].concat.apply([],g.q),u:g.u,b:g.b});return}
    var it=[];g.q.forEach(function(x){x.forEach(function(y,i){it.push({t:y,u:units(y),in:i>0})})});
    var T=it.length,W=T/need,D=g.u/need,best=[0],from=[0];
    for(var j=1;j<=T;j++){best[j]=1e9;var u=0;for(var i=j-1;i>=0&&j-i<=per+2;i--){u+=it[i].u;var c=best[i]+Math.pow((j-i-W)/W,2)+Math.pow((u-D)/D,2)*.6+(j-i>per+1?2:0)+(j-i<2?.6:0)+(j<T&&it[j].in?.9:0);if(c<best[j]){best[j]=c;from[j]=i}}}
    var r=[];for(j=T;j>0;j=from[j])r.unshift(it.slice(from[j],j));
    r.forEach(function(x,i){A.push({h:i?'':g.h,s:x.map(function(y){return y.t}),u:x.reduce(function(a,y){return a+y.u},0),b:g.b,full:1})})});
  A.forEach(function(x){var o=out[out.length-1];
    if(o&&!x.h&&!(o.full&&x.full)&&o.s.length+x.s.length<=per+(x.b||x.s.length<2||o.s.length<2?1:0)&&o.u+x.u<=cap*1.1){o.s=o.s.concat(x.s);o.u+=x.u;o.full=o.full||x.full}else out.push(x)});
  if(h&&out.length)out[out.length-1].s.push(h);else if(h)out.push({h:'',s:[h]});
  return out.map(function(x){return {h:x.h,s:x.s}});
}
/* 從網頁整頁複製來的：選單、廣告、別篇的標題先跳過。回傳 {t:要讀的, x:[跳過的行]}；畫面上看得到，也可以全部留著 */
var JK=/^(?:聽新聞|廣告|AD|ADs?|Advertisement|分享|列印|字級|字體|收藏|留言|追蹤|訂閱|複製連結|下載\s?APP|加入好友|LINE|Facebook|回首頁|首頁|登入|註冊|搜尋|選單|關閉|上一篇|下一篇|更多|看更多|顯示更多|Share|Tweet|Menu|Subscribe|Sign in)$|^\d+:\d\d\s*\/?\s*(?:\d+:\d\d)?$|^[（(【\[]?(?:請)?(?:繼續)?往下(?:繼續)?閱讀|^請繼續往下|^(?:更新於|發布於|發布時間|更新時間|最新更新|出版時間)|^(?:全站首選|當前熱搜|熱門搜尋|熱搜|看更多|更多新聞|延伸閱讀|相關新聞|相關報導|相關文章|推薦閱讀|推薦新聞|你可能也?(?:會)?(?:想看|喜歡)|編輯精選|讀者推薦|Read more|Related)\s*[：:]\s*\S|^[▲▼△▽◎]|^圖.{2,60}(?:攝|提供|翻攝|資料照|檔案照片?|截圖)[^。]{0,8}$|^圖(?:為|說|片來源|／|\/).{0,70}[。）)]?$|^[（(]?(?:圖|照片|影片)?(?:／|\/|來源[：:])\S{1,24}$|^(?:版權所有|著作權|Copyright|©|All rights reserved)/i,
 TAIL=/^[【\[■●▶►◆＊*\s]*(?:延伸閱讀|相關新聞|相關報導|相關文章|推薦閱讀|推薦新聞|推薦文章|你可能也?(?:會)?(?:想看|喜歡|感興趣)[^。]{0,6}|熱門新聞|熱門文章|熱門排行|熱門話題|更多新聞|更多[^。，]{0,6}(?:新聞|報導|文章)|其他人也在看|大家都在看|猜你喜歡|最新新聞|即時新聞|人氣新聞|讀者留言|留言區?|Related (?:articles|stories)|You may also like|Read more|More from[^.]{0,20})[】\]：:\s]*$/i;
function tidy(raw){
  var L=String(raw||'').replace(/\r\n?/g,'\n').replace(/[\u200b\ufeff]/g,'').split('\n'),x=[],o=[],skip=0;
  var prose=function(t){return STOP.test(t)&&units(t)>45},seen=0;
  L.forEach(function(l){var t=l.trim();if(!t){o.push('');return}
    if(prose(t)){seen++;skip=0}
    if(seen&&TAIL.test(t)){skip=1;x.push(t);return}
    if(skip||JK.test(t)){x.push(t);return}
    o.push(l)});
  /* 文章後面一長串沒有句號的標題 */
  var i=o.length-1,run=[];while(i>=0&&(!o[i].trim()||!STOP.test(o[i].trim())&&!BUL.test(o[i])&&units(o[i])>=6&&units(o[i])<60)){if(o[i].trim())run.unshift(o[i].trim());i--}
  if(seen&&run.length>=6){o=o.slice(0,i+1);x=x.concat(run)}
  var t=o.join('\n').replace(/^\s+/,'');
  /* 複製時多選到的半個括號：「聞] 民進黨…」 */
  var m=/^[^\[\]【】［］()（）「」\n。，,]{0,8}[\]】］]\s*(?=\S)/.exec(t);if(m){x.unshift(m[0].trim());t=t.slice(m[0].length)}
  if(!t.trim())return {t:String(raw||''),x:[]};
  return {t:t,x:x};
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
function title(raw){var l=clean(raw).split('\n').filter(Boolean)[0]||'';l=l.replace(/^#+\s*/,'').replace(BY,'').replace(BUL,'');if(units(l)<=24)return l.replace(/[：:。]$/,'');var c=l.split(/[，,。：:！？!?]/)[0];if(units(c)<=24&&units(c)>=3)return c;var o='';for(var i=0;i<l.length&&units(o)<20;i++)o+=l[i];return o+'…'}
window.TX={tidy:tidy,clean:clean,split:split,sentences:sentences,chop:chop,find:find,missed:missed,missedAll:missedAll,touches:function(a,b){return touches(a,pairs(b))},clause:clause,title:title,units:units,nums:nums};
})();
