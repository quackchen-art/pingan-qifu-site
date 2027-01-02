/* 從包裝上的字找出日期。台灣包裝：西元、民國、只有年月（到當月最後一天）、製造日期＋保存天數。認不準就給選項，不自己猜。 */
window.DATES=(function(){
var D=864e5,MON={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
var CN={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12,'十五':15,'十八':18,'二十四':24,'三十':30,'三十六':36};
function last(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()}
function ok(y,m,d){return m>=1&&m<=12&&d>=1&&d<=last(y,m)}
function iso(y,m,d){return y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2)}
function ms(s){var p=s.split('-');return Date.UTC(+p[0],p[1]-1,+p[2])}
function diff(a,b){return Math.round((ms(a)-ms(b))/D)}
function plus(s,n){return new Date(ms(s)+n*D).toISOString().slice(0,10)}
function plusM(s,n){var p=s.split('-'),t=+p[0]*12+(+p[1]-1)+n,y=Math.floor(t/12),m=t%12+1;return iso(y,m,Math.min(+p[2],last(y,m)))}
/* 手機設成美國等地：03/15/27 是月日年 */
function us(){return /-(US|PH|CA)\b/i.test(typeof navigator==='undefined'?'':navigator.language||'')}
function year(t,today){var n=+t,Y=+today.slice(0,4);
 if(t.length===4)return n>=2000&&n<=2099?{y:n}:null;
 if(t.length===3)return n>=100&&n<=150?{y:n+1911,roc:n}:null;
 if(t.length===2)return 2000+n>=Y-4&&2000+n<=Y+12?{y:2000+n}:null;
 return null}
function norm(s){return String(s||'').replace(/[０-９Ａ-Ｚａ-ｚ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/[．。·•]/g,'.').replace(/／/g,'/').replace(/[－–—]/g,'-').replace(/：/g,':').replace(/　/g,' ')}
var EXP=/有效|到期|賞味|消費期限|使用期限|效期|最佳|期限至|소비기한|유통기한|까지|EXP|BEST|USE ?BY|\bBBE?\b/gi,MFG=/제조|製造|生產|包裝日|出廠|屠宰|製成|\bMF[GD]\b|\bPROD|\bPKD\b|\bPACKED/gi;
function kindAt(s,i){var a=-1,b=-1,m;EXP.lastIndex=MFG.lastIndex=0;while((m=EXP.exec(s))&&m.index<i)a=m.index;while((m=MFG.exec(s))&&m.index<i)b=m.index;return a<0&&b<0?'':a>b?'exp':'mfg'}
/* 一行字裡的日期。used 記住用過的位置，同一串數字不會認兩次。 */
function inLine(s,today){var out=[],used=[];
 function free(i,n){return !used.some(function(u){return i<u[1]&&i+n>u[0]})}
 function run(re,f){var m;re.lastIndex=0;while((m=re.exec(s))){var lead=m[1]||'',i=m.index+lead.length,t=m[0].slice(lead.length);if(!free(i,t.length))continue;var r=f(m);if(!r||!r.length)continue;used.push([i,i+t.length]);out.push({at:i,raw:t.trim(),opts:r})}}
 function mk(y,m,d,x){if(!y||!ok(y.y,m,d))return null;var o={iso:iso(y.y,m,d)};if(y.roc)o.roc=y.roc;for(var k in x)o[k]=x[k];return o}
 function clean(a){var seen={};/* 26.12.31：照年月日讀很合理、倒過來讀要好幾年後，就不用問 */if(a[0]&&a[1]&&!a[0].dm&&diff(a[0].iso,today)>-400&&diff(a[0].iso,today)<1100&&(diff(a[1].iso,today)>1100||diff(a[1].iso,today)<-400))a=[a[0]];return a.filter(function(o){if(!o||seen[o.iso])return false;return seen[o.iso]=1})}
 run(/(^|[^\d])(?:民國|西元)?\s*(\d{4}|1\d\d|\d{2})\s*[.\/\-年년 ]\s*(\d{1,2})\s*[.\/\-月월 ]\s*(\d{1,2})(?!\d)\s*日?/g,function(m){return clean([mk(year(m[2],today),+m[3],+m[4]),m[2].length===2&&+m[2]<=31&&m[4].length===2?mk(year(m[4],today),+m[3],+m[2]):null,m[2].length===2&&m[4].length===2&&(us()||!mk(year(m[4],today),+m[3],+m[2])&&!mk(year(m[2],today),+m[3],+m[4]))?mk(year(m[4],today),+m[2],+m[3]):null])});
 run(/(^|[^\d])(\d{1,2})\s*[.\/\- ]\s*(\d{1,2})\s*[.\/\- ]\s*(20\d\d)(?!\d)/g,function(m){var y=year(m[4],today);return clean([mk(y,+m[3],+m[2],{dm:1}),mk(y,+m[2],+m[3],{dm:1})])});
 run(/(^|[^\dA-Za-z])(\d{1,2})\s*[.\/\- ]?\s*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[.\/\- ,]?\s*(\d{4}|\d{2})(?!\d)/gi,function(m){return clean([mk(year(m[4],today),MON[m[3].toUpperCase()],+m[2])])});
 run(/(^|[^A-Za-z])(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*(\d{1,2})\s*,?\s+(\d{4})(?!\d)/gi,function(m){return clean([mk(year(m[4],today),MON[m[2].toUpperCase()],+m[3])])});
 run(/(^|[^\d])(20\d\d)(\d\d)(\d\d)(?!\d)/g,function(m){return clean([mk(year(m[2],today),+m[3],+m[4])])});
 run(/(^|[^\d])(1[0-4]\d)(\d\d)(\d\d)(?!\d)/g,function(m){return clean([mk(year(m[2],today),+m[3],+m[4])])});
 run(/(^|[^\d])(\d\d)(\d\d)(\d\d)(?!\d)/g,function(m){return clean([mk(year(m[2],today),+m[3],+m[4]),mk(year(m[4],today),+m[3],+m[2])])});
 function mon(y,m){return y&&m>=1&&m<=12?mk(y,m,last(y.y,m),{mo:1}):null}
 run(/(^|[^\d])(?:民國|西元)?\s*(20\d\d|1[0-4]\d)\s*[.\/\-年]\s*(\d{1,2})(?!\d)(?!\s*[.\/\-]\s*\d)\s*月?/g,function(m){return clean([mon(year(m[2],today),+m[3])])});
 run(/(^|[^\d\/.\-])(\d{1,2})\s*[.\/\-]\s*(20\d\d)(?!\d)/g,function(m){return clean([mon(year(m[3],today),+m[2])])});
 run(/(^|[^\d])(20[2-4]\d)(0[1-9]|1[0-2])(?!\d)/g,function(m){return clean([mon(year(m[2],today),+m[3])])});
 return out.sort(function(a,b){return a.at-b.at})}
function shelf(s){var m=/(?:保存期限|保存期間|保存期|賞味期間|保質期|效期)[^\d一二兩三四五六七八九十半]{0,8}(?:(\d{1,4})|([一二兩三四五六七八九十]{1,3})|(半))\s*(個月|月|天|日|年)/.exec(s);
 if(!m)return null;if(/^\s*\d{1,2}\s*[日天]/.test(s.slice(m.index+m[0].length)))return null;
 var n=m[1]?+m[1]:m[2]?CN[m[2]]:.5;if(!n)return null;var u=m[4];if(u==='年'&&m[1]&&n>10)return null;
 return u==='天'||u==='日'?{n:n,u:'d',t:n+' 天'}:u==='年'?{n:n*12,u:'m',t:n===.5?'半年':n+' 年'}:{n:n,u:'m',t:n+' 個月'}}
/* 回傳 {list:[{iso,kind,raw,roc,mo,why}], sure} ；sure＝只有一個答案，還是要給人看一眼 */
function read(text,today){var lines=norm(text).split(/\n+/),all=[],sh=null,carry='';
 lines.forEach(function(s){if(!sh)sh=shelf(s);var ds=inLine(s,today);
  ds.forEach(function(d){d.kind=kindAt(s,d.at)||carry;all.push(d)});
  var k=kindAt(s,s.length+1);carry=ds.length?'':k||''});
 var exp=all.filter(function(d){return d.kind==='exp'}),mfg=all.filter(function(d){return d.kind==='mfg'}),un=all.filter(function(d){return !d.kind}),out=[];
 function add(d,kind,x){d.opts.forEach(function(o){var r={iso:o.iso,kind:kind,raw:d.raw,roc:o.roc,mo:o.mo};for(var k in x)r[k]=x[k];if(!out.some(function(q){return q.iso===r.iso&&q.kind===r.kind}))out.push(r)})}
 if(exp.length)exp.forEach(function(d){add(d,'exp')});
 else if(mfg.length&&sh)mfg.slice(0,1).forEach(function(d){d.opts.forEach(function(o){out.push({iso:sh.u==='d'?plus(o.iso,sh.n):plusM(o.iso,sh.n),kind:'exp',raw:d.raw,roc:o.roc,from:o.iso,shelf:sh.t})})});
 else if(un.length>1){un.forEach(function(d){add(d,'')});out.sort(function(a,b){return a.iso<b.iso?1:-1})}
 else if(un.length)add(un[0],'');
 else if(mfg.length)add(mfg[0],'mfg');
 var one=out.length===1&&(out[0].kind==='exp'||(!out[0].kind&&out[0].iso>=today));
 return{list:out,sure:one,shelf:sh}}
/* 自己打數字：0315、270315、1160315、20270315、11603、202703 */
function typed(s,today){s=norm(s).trim();var n=s.replace(/\D/g,''),y=+today.slice(0,4),r=null;
 function full(Y,m,d,x){if(Y&&ok(Y.y,m,d)){r={iso:iso(Y.y,m,d)};if(Y.roc)r.roc=Y.roc;if(x)r.mo=1}}
 function md(m,d){if(!ok(2024,m,d))return;var a=ok(y,m,d)?iso(y,m,d):null;if(!a||diff(a,today)<-60)a=ok(y+1,m,d)?iso(y+1,m,d):null;if(a)r={iso:a}}
 if(n.length===3)md(+n[0],+n.slice(1));
 else if(n.length===4)md(+n.slice(0,2),+n.slice(2));
 else if(n.length===5){var Y5=year(n.slice(0,3),today),m5=+n.slice(3);if(Y5&&m5>=1&&m5<=12)full(Y5,m5,last(Y5.y,m5),1)}
 else if(n.length===6&&us()&&+n.slice(0,2)<=12&&+n.slice(4)>=24){full(year(n.slice(4),today),+n.slice(0,2),+n.slice(2,4))}
 else if(n.length===6){full(year(n.slice(0,2),today),+n.slice(2,4),+n.slice(4));if(!r){var Y6=year(n.slice(0,4),today),m6=+n.slice(4);if(Y6&&m6>=1&&m6<=12)full(Y6,m6,last(Y6.y,m6),1)}}
 else if(n.length===7)full(year(n.slice(0,3),today),+n.slice(3,5),+n.slice(5));
 else if(n.length===8){full(year(n.slice(0,4),today),+n.slice(4,6),+n.slice(6));if(!r){var Y8=year(n.slice(4),today);full(Y8,+n.slice(us()?0:2,us()?2:4),+n.slice(us()?2:0,us()?4:2))}}
 return r}
return{read:read,typed:typed,diff:diff,plus:plus,plusM:plusM,last:last,iso:iso,norm:norm}})();
