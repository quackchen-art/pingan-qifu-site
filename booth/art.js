/* 復古大頭貼機的圖案和相框：全部自己畫的向量圖，沒有用別人的素材、角色或商標。
   ART.M[id]＝100×100 的圖案；ART.load()＝先把圖案變成圖片；ART.frame(ctx,框,寬,高)＝畫相框 */
(function(){
'use strict';
var O='stroke="#4A2440" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"',W='fill="#fff" opacity=".75"';
function P(d,f,x){return '<path d="'+d+'" fill="'+f+'" '+(x||O)+'/>'}
function C(x,y,r,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(o==null?O:o)+'/>'}
function E(x,y,a,b,f,o,t){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" '+(o==null?O:o)+(t?' transform="rotate('+t+' '+x+' '+y+')"':'')+'/>'}
function L(d,c,w){return '<path d="'+d+'" fill="none" stroke="'+(c||'#4A2440')+'" stroke-width="'+(w||3.2)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
function rot(n,f){var s='';for(var i=0;i<n;i++)s+='<g transform="rotate('+(360/n*i)+' 50 50)">'+f+'</g>';return s}
function star(cx,cy,R,r,n){var p='';for(var i=0;i<n*2;i++){var a=Math.PI*i/n-Math.PI/2,q=i%2?r:R;p+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1)}return p+'Z'}
function face(x,y,s){return C(x-9*s,y,2.6*s,'#4A2440','')+C(x+9*s,y,2.6*s,'#4A2440','')+L('M'+(x-4*s)+' '+(y+4*s)+'q'+4*s+' '+5*s+' '+8*s+' 0','#4A2440',2.6*s)+E(x-15*s,y+5*s,4*s,2.6*s,'#FF8FB0','')+E(x+15*s,y+5*s,4*s,2.6*s,'#FF8FB0','')}
var HEART='M50 86C20 64 8 48 8 32 8 18 19 10 30 10c9 0 16 5 20 13 4-8 11-13 20-13 11 0 22 8 22 22 0 16-12 32-42 54Z';
function heart(c,d){return P(HEART,c)+P('M20 30c0-7 5-11 10-11','none','stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"')}
function flower(c,m,n,rx,ry){return rot(n,E(50,50-ry-5,rx,ry,c))+C(50,50,11,m)}
function bow(c,d){return P('M50 50C36 26 12 22 8 34c-3 10-2 24 2 32 6 10 28 4 40-16Z',c)+P('M50 50c14-24 38-28 42-16 3 10 2 24-2 32-6 10-28 4-40-16Z',c)+L('M18 40q14 2 24 8M82 40q-14 2-24 8',d)+P('M44 56 30 88l14-4 6-22 6 22 14 4-14-32Z',c)+'<rect x="40" y="38" width="20" height="23" rx="8" fill="'+d+'" '+O+'/>'}
function berry(){return P('M50 92C30 84 14 62 16 42c2-14 18-18 34-12 16-6 32-2 34 12 2 20-14 42-34 50Z','#F5385E')+P('M50 34C38 40 26 36 20 28c8-6 16-6 22-2-2-6 0-12 6-18 8 4 10 10 8 18 6-4 16-4 24 2-6 8-18 12-30 6Z','#58B957')+[[34,50],[50,48],[66,50],[40,64],[59,64],[50,78],[29,60],[71,61]].map(function(p){return E(p[0],p[1],2,3.2,'#FFE08A','')}).join('')}
var M={
 heart:heart('#FF4F87'),heart2:heart('#8C6BFF'),heart3:heart('#FFC93C'),
 star:P(star(50,53,46,22,5),'#FFD23F')+P(star(44,42,10,4,4),'#fff',''),star2:P(star(50,53,46,22,5),'#FF7AB6')+P(star(44,42,10,4,4),'#fff',''),star3:P(star(50,53,46,22,5),'#4ED8E8')+P(star(44,42,10,4,4),'#fff',''),
 spark:P(star(50,50,46,13,4),'#FFF3B0'),spark2:P(star(50,50,46,13,4),'#fff'),
 bow:bow('#FF6FA5','#E43F7D'),bow2:bow('#6FB7FF','#3C86E0'),
 berry:berry(),
 cherry:L('M34 62C36 40 46 24 64 12M70 66C70 44 68 28 64 12','#3F8F46',4)+P('M64 12c10-6 24-2 30 8-10 6-24 4-30-8Z','#6CC66B')+C(32,72,18,'#EE2F55')+C(70,74,18,'#EE2F55')+E(26,66,4,6,'#fff','opacity=".8"',30)+E(64,68,4,6,'#fff','opacity=".8"',30),
 cake:P('M10 58 62 30c16 2 28 12 28 26v8L10 66Z','#FFF1DC')+P('M10 66h80v22H10Z','#FFD9A0')+P('M10 66h80v8c-6 8-12 0-18 2-8 6-12 0-18 0-8 6-14 2-18-1-8 6-16 2-26 0Z','#FF9DBB')+'<g transform="translate(44 2) scale(.42)">'+berry()+'</g>',
 bear:C(24,26,15,'#D89A5B')+C(76,26,15,'#D89A5B')+C(24,26,7,'#FFD9B0','')+C(76,26,7,'#FFD9B0','')+E(50,54,38,34,'#E3AA6C')+E(50,66,15,11,'#FFEBD2','')+E(50,61,5,3.6,'#4A2440','')+L('M50 64v5M44 71q6 5 12 0')+C(34,50,3.6,'#4A2440','')+C(66,50,3.6,'#4A2440','')+E(25,62,6,4,'#FF8FB0','')+E(75,62,6,4,'#FF8FB0',''),
 cat:P('M16 46 18 12l22 14M84 46 82 12 60 26','#FFF7EC')+E(50,54,38,32,'#FFF7EC')+P('M18 12 22 34 34 24ZM82 12 78 34 66 24Z','#FFB3C8','')+P('M58 24c12 2 22 8 27 18-12 6-24 0-27-18Z','#F7B25B','')+face(50,54,1.25)+L('M4 52l16 3M4 66l16-2M96 52l-16 3M96 66l-16-2','#4A2440',2.4),
 bunny:E(34,26,11,24,'#fff',null,-8)+E(66,26,11,24,'#fff',null,8)+E(34,28,5,16,'#FFB3C8','',-8)+E(66,28,5,16,'#FFB3C8','',8)+E(50,64,33,28,'#fff')+face(50,64,1.15),
 chick:E(50,56,34,32,'#FFE15A')+P('M46 20q-2-10 6-12M54 22q4-10 12-8','none')+P('M42 60h16l-8 9Z','#FF9A3C')+C(36,50,3.6,'#4A2440','')+C(64,50,3.6,'#4A2440','')+E(28,60,5,3.4,'#FF9DA8','')+E(72,60,5,3.4,'#FF9DA8','')+P('M12 58q-8 8-4 18 12 0 14-8M88 58q8 8 4 18-12 0-14-8','#FFD02E'),
 daisy:flower('#fff','#FFC93C',8,9,16),sakura:rot(5,P('M50 46C34 38 34 18 44 8l6 7 6-7c10 10 10 30-6 38Z','#FFB7D2'))+C(50,50,6,'#FF6FA5','')+rot(5,L('M50 46V32','#FF6FA5',2)),
 tulip:L('M50 56v38','#3F8F46',5)+P('M50 84c-4-16-18-22-28-20 2 14 14 22 28 20ZM50 84c4-16 18-22 28-20-2 14-14 22-28 20Z','#6CC66B')+P('M24 16c8 2 12 6 14 10 2-8 6-14 12-18 6 4 10 10 12 18 2-4 6-8 14-10 4 26-4 46-26 46S20 42 24 16Z','#FF5C7C'),
 hibi:rot(5,P('M50 50C26 42 26 14 42 6c4 4 12 4 16 0 16 8 16 36-8 44Z','#FF5E5B'))+L('M50 50 70 26','#FFD23F',5)+[[70,26],[75,30],[66,21]].map(function(p){return C(p[0],p[1],3.4,'#FFE98A','')}).join('')+C(50,50,6,'#C21F4B',''),
 fly:P('M50 50C36 14 8 8 6 26c-2 16 14 28 44 24ZM50 50c14-36 42-42 44-24 2 16-14 28-44 24Z','#8FD3FF')+P('M50 50c-22 0-36 10-32 26 6 16 28 8 32-26ZM50 50c22 0 36 10 32 26-6 16-28 8-32-26Z','#C6A2FF')+C(22,27,6,'#fff','')+C(78,27,6,'#fff','')+E(50,54,4.5,20,'#4A2440','')+L('M48 36q-4-14-12-18M52 36q4-14 12-18','#4A2440',3),
 clover:L('M50 54q2 22 14 38','#3F8F46',5)+[0,90,180,270].map(function(a){return '<g transform="rotate('+a+' 50 48)">'+P('M50 48C36 42 30 28 36 20c5-6 12-3 14 3 2-6 9-9 14-3 6 8 0 22-14 28Z','#62C370')+'</g>'}).join(''),
 shroom:P('M36 54h28c-2 12 2 20 6 32-12 6-28 6-40 0 4-12 8-20 6-32Z','#FFF1DC')+P('M8 54C8 26 26 10 50 10s42 16 42 44c-24 8-60 8-84 0Z','#F0475B')+C(32,34,8,'#fff','')+C(60,24,7,'#fff','')+C(74,44,7,'#fff','')+C(48,46,5,'#fff','')+C(43,70,2.4,'#4A2440','')+C(57,70,2.4,'#4A2440','')+L('M47 75q3 3 6 0','#4A2440',2.4),
 cloud:P('M26 78C10 78 4 66 8 56c3-8 10-11 17-10 2-16 16-26 30-22 10 3 16 10 18 19 12-1 21 6 21 18 0 11-9 17-20 17Z','#fff')+face(50,58,1),
 rainbow:['#FF5C7C','#FFB03A','#FFE15A','#67CF7B','#5DB8FF'].map(function(c,i){return L('M'+(12+i*7)+' 74A'+(38-i*7)+' '+(38-i*7)+' 0 0 1 '+(88-i*7)+' 74',c,8)}).join('')+P('M4 84c-4-10 6-16 12-12 4-8 18-6 18 4 8 2 6 12-2 12H10c-3 0-5-2-6-4ZM66 84c-4-10 6-16 12-12 4-8 18-6 18 4 6 4 4 12-4 12H72c-3 0-5-2-6-4Z','#fff'),
 moon:P('M64 8C36 10 16 30 18 54s24 40 46 34c8-2 16-8 20-14-26 4-44-10-44-32 0-16 10-28 24-34Z','#FFE15A')+C(36,54,2.8,'#4A2440','')+L('M42 64q4 4 8 1')+E(32,62,4,2.8,'#FF9DA8','')+P(star(76,34,12,5,5),'#fff'),
 planet:C(50,50,26,'#9B7BFF')+P('M28 40q20 10 46-4M26 54q24 10 48-4','none','stroke="#C9B6FF" stroke-width="6" stroke-linecap="round"')+P('M28 60C8 68 0 74 4 80c6 8 42-4 68-22s26-34 18-38c-5-2-14 2-22 8 6 2 8 4 8 8-8 10-36 26-50 28','#FFD23F'),
 bolt:P('M62 4 18 56h26L34 96l48-56H56Z','#FFE12E'),
 ufo:P('M30 46C30 24 40 14 50 14s20 10 20 32Z','#B9F1FF')+E(50,54,44,15,'#FF7AB6')+[22,41,60,79].map(function(x){return C(x,56,4.5,'#FFF3B0')}).join('')+P('M36 70 26 92h48L64 70Z','#FFF3B0','opacity=".65"'),
 rocket:P('M34 62 18 82l18-4M66 62l16 20-18-4','#FF5C7C')+P('M50 6c18 14 22 36 16 66H34C28 42 32 20 50 6Z','#F4F8FF')+P('M50 6c8 6 13 14 16 23H34C37 20 42 12 50 6Z','#FF5C7C')+C(50,44,9,'#5DB8FF')+P('M40 74q10 30 20 0Z','#FFB03A'),
 sun:rot(12,P('M45 18 50 3l5 15Z','#FF9A3C'))+C(50,50,28,'#FFD93D')+face(50,49,1.1),
 palm:P('M46 92C44 70 46 52 52 36l8 2c-6 16-6 34-2 54Z','#C98B4F')+['M54 36C40 20 20 20 8 34c16-4 30-2 46 2Z','M54 36C60 16 78 8 94 20 78 20 66 26 54 36Z','M54 36c18-4 34 4 38 22-12-12-24-18-38-22Z','M54 36c-18 0-32 10-34 28 10-14 20-22 34-28Z','M54 36C46 22 48 8 58 2c0 12 0 22-4 34Z'].map(function(d){return P(d,'#4FBF6B')}).join(''),
 shell:P('M50 88C20 78 6 52 12 34 16 20 32 12 50 12s34 8 38 22c6 18-8 44-38 54Z','#FFC7B0')+L('M50 84V16M44 84C30 66 26 40 32 18M56 84C70 66 74 40 68 18M38 82C18 66 12 48 14 34M62 82C82 66 88 48 86 34','#E8836B',3)+P('M36 84h28v10H36Z','#FFC7B0'),
 dolphin:P('M6 60C14 34 38 18 62 24c4-8 12-12 18-12-4 6-4 12-4 18 10 8 16 22 16 34 4 2 6 8 4 14-8-4-16-4-24 2 0-6 2-12 6-15-2-8-6-14-12-18-6 8-16 14-26 16 2-4 4-8 4-12-12 0-24 4-32 12-4 2-10 1-12-3Z','#6FC3FF')+P('M14 62C24 54 40 50 52 50c-8 4-26 6-36 15Z','#EAF7FF','')+C(26,44,2.8,'#4A2440',''),
 drink:L('M56 30 66 4h14','#FF5C7C',5)+P('M22 30h56L70 92H30Z','#FFF')+P('M26 44h48l-5 44H31Z','#FF9DBB','')+P('M26 44q12 8 24 0t24 0l-1 8H27Z','#FFD0DF','')+P('M22 30h56L70 92H30Z','none')+C(44,62,3.4,'#fff','')+C(58,72,3.4,'#fff','')+C(46,78,2.8,'#fff',''),
 ice:P('M28 50 50 96 72 50Z','#F0B96B')+L('M36 58 58 80M44 52 62 70M64 58 42 80M56 52 38 70','#B9793A',2.2)+C(50,34,25,'#FFB7D2')+P('M25 42c4 12 12 6 16 10 6 6 12 4 16-1 6 5 14 1 18-9Z','#FFB7D2')+C(60,10,7,'#EE2F55')+E(40,26,4,7,'#fff','opacity=".8"',30),
 note:P('M36 74V20l46-10v54','none','stroke="#4A2440" stroke-width="12" stroke-linejoin="round"')+P('M36 74V20l46-10v54','none','stroke="#8C6BFF" stroke-width="6" stroke-linejoin="round"')+E(27,76,13,10,'#8C6BFF',null,-20)+E(73,66,13,10,'#8C6BFF',null,-20)+P('M36 20 82 10v14L36 34Z','#8C6BFF'),
 crown:P('M12 80 6 30l24 20L50 14l20 36 24-20-6 50Z','#FFD23F')+'<rect x="12" y="76" width="76" height="12" rx="4" fill="#FFB03A" '+O+'/>'+C(6,28,5,'#FF7AB6')+C(50,12,6,'#FF7AB6')+C(94,28,5,'#FF7AB6')+P('M50 44l8 10-8 12-8-12Z','#4ED8E8'),
 lips:P('M6 46C22 32 34 24 42 26c4 1 6 4 8 6 2-2 4-5 8-6 8-2 20 6 36 20-10 24-26 34-44 34S16 70 6 46Z','#FF2F6D')+P('M14 47c16-2 24-2 36 2 12-4 20-4 36-2-12 10-22 12-36 12s-24-2-36-12Z','#B3124A','')+E(36,66,9,3.4,'#fff','opacity=".6"',12),
 glass:P('M6 36h38v14c0 12-8 20-19 20S6 62 6 50ZM56 36h38v14c0 12-8 20-19 20s-19-8-19-20Z','#FF7AB6')+L('M44 42q6-5 12 0',null,5)+P('M14 42h12L16 56ZM64 42h12L66 56Z','#fff','opacity=".65"'),
 diamond:P('M24 16h52l18 24-44 50L6 40Z','#9CEBFF')+L('M6 40h88M24 16l12 24 14 50 14-50 12-24M36 40 50 16l14 24','#3FA9CF',2.6)+P('M24 16h52l18 24-44 50L6 40Z','none'),
 bubble:C(50,50,40,'#CFF3FF','stroke="#6FC3FF" stroke-width="4"')+E(34,32,8,13,'#fff','',38)+C(68,70,5,'#fff',''),
 chatb:P('M50 12c26 0 44 13 44 31S76 74 50 74c-4 0-8 0-12-1L20 90l2-22C12 62 6 53 6 43c0-18 18-31 44-31Z','#fff'),
 lant:L('M50 4v10','#E0A21A',4)+P('M34 14h32v9H34ZM34 74h32v9H34Z','#FFD23F')+E(50,48,40,28,'#F0303F')+L('M50 20v56M30 23q-12 25 0 50M70 23q12 25 0 50','#FFD23F',2.6)+L('M42 84v12M50 84v14M58 84v12','#E0A21A',3),
 ingot:P('M4 44q16 14 26 6Q50 20 70 50q10 8 26-6-4 42-46 42T4 44Z','#FFC93C')+E(50,46,20,13,'#FFE48A')+P('M20 60q6 12 18 16','none','stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"'),
 sheep:[[22,50,15],[30,34,15],[50,27,16],[70,34,15],[78,50,15],[70,68,14],[50,74,15],[30,68,14]].map(function(p){return C(p[0],p[1],p[2],'#fff')}).join('')+C(50,50,25,'#fff','')+E(50,54,19,21,'#FFE0C2')+E(25,50,9,5,'#FFE0C2',null,-20)+E(75,50,9,5,'#FFE0C2',null,20)+P('M34 40c4-10 28-10 32 0-6 6-10 0-16 4-6-4-10 2-16-4Z','#fff')+face(50,55,.85),
 plum:rot(5,C(50,29,15,'#FF6F91'))+C(50,50,8,'#FFE15A','')+rot(5,L('M50 46V34','#fff',2)),
 fan:P('M50 86 8 42C20 18 80 18 92 42Z','#F0303F')+L('M50 86 24 30M50 86 41 25M50 86 59 25M50 86 76 30','#FFD23F',2.6)+P('M14 40C30 22 70 22 86 40l-8 8C66 36 34 36 22 48Z','#FFD23F')+C(50,84,5,'#FFD23F'),
 crack:L('M50 4v82','#E0A21A',3.4)+[20,38,56,74].map(function(y){return P('M30 '+(y-7)+'l14 5v12l-14-5ZM70 '+(y-7)+'l-14 5v12l14-5Z','#F0303F')}).join('')+P(star(50,90,12,5,8),'#FFE15A'),
 balloon:L('M50 74q-8 10 0 24','#4A2440',3)+P('M50 6c20 0 32 15 32 33S66 74 50 74 18 57 18 39 30 6 50 6Z','#FF5C93')+P('M44 74h12l-6-7Z','#FF5C93')+E(37,28,7,12,'#fff','opacity=".8"',28),
 balloon2:L('M50 74q8 10 0 24','#4A2440',3)+P('M50 6c20 0 32 15 32 33S66 74 50 74 18 57 18 39 30 6 50 6Z','#3DB2FF')+P('M44 74h12l-6-7Z','#3DB2FF')+E(37,28,7,12,'#fff','opacity=".8"',28),
 gift:P('M14 42h72v46H14Z','#8C6BFF')+P('M8 28h84v17H8Z','#A98EFF')+P('M42 28h16v60H42Z','#FFD23F')+P('M50 28C30 30 18 20 26 10s22 4 24 18c2-14 16-28 24-18s-4 20-24 18Z','#FFD23F'),
 hat:P('M50 10 84 84Q50 96 16 84Z','#FF7AB6')+L('M38 38l20 10M30 56l34 16M22 74l22 12','#fff',5)+C(50,11,9,'#FFE15A'),
 bcake:P('M14 48h72v38H14Z','#FFE3EE')+P('M14 48h72v10c-6 9-12 0-18 1-6 8-12 1-18 0-6 9-12 1-18 0-6 7-12 2-18-1Z','#FF7AB6')+L('M32 46V32M50 46V30M68 46V32','#3DB2FF',6)+[32,50,68].map(function(x){return P('M'+x+' 12q9 10 0 18-9-8 0-18Z','#FFB03A')}).join('')+E(50,88,44,6,'#fff'),
 wing:P('M8 26C26 34 42 30 60 16c20-14 34-4 34 10 0 10-8 14-16 14 8 2 8 14-4 16 4 6-4 16-16 12-10 12-36 6-50-42Z','#fff')+L('M78 40c-12 2-22 0-30-4M74 56c-12 2-22-2-30-10','#B9C7E6',3)
};
var IM={};
function wrap(s){return '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="-8 -8 116 116">'+s+'</svg>'}
/* 貼紙的白邊：同一個圖案先畫一次粗粗的白色 */
function halo(s){return '<g stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">'+s.replace(/fill="none"/g,'fill=@none@').replace(/(fill|stroke|stroke-width|opacity|stroke-linejoin|stroke-linecap)="[^"]*"/g,'').replace(/<(path|circle|ellipse|rect)/g,'<$1').replace(/fill=@none@/g,'fill="none"')+'</g>'}
function svg(id,edge){var s=M[id];return wrap(edge===false?s:'<g fill="#fff">'+halo(s)+'</g>'+s)}
function uri(s){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}
function load(){return Promise.all(Object.keys(M).map(function(k){return new Promise(function(r){var i=new Image();i.onload=i.onerror=function(){IM[k]=i;r()};i.src=uri(svg(k))})}))}
function put(x,id,cx,cy,s,a){var i=IM[id];if(!i||!i.width)return;x.save();x.translate(cx,cy);if(a)x.rotate(a*Math.PI/180);x.drawImage(i,-s/2,-s/2,s,s);x.restore()}

/* ── 相框（在 600×800 上畫，再縮放）── */
var FX=window.__ft||CanvasRenderingContext2D.prototype.fillText,FS=CanvasRenderingContext2D.prototype.strokeText,FN=document.documentElement.lang==='ja'?'"BoothEn","BoothJa","BoothZh",sans-serif':'"BoothEn","BoothZh",sans-serif';
function rr(x,a,b,w,h,r){x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function heartP(x,cx,cy,w,h){x.moveTo(cx,cy+h*.5);x.bezierCurveTo(cx-w*.34,cy+h*.27,cx-w*.5,cy+h*.06,cx-w*.5,cy-h*.14);x.bezierCurveTo(cx-w*.5,cy-h*.38,cx-w*.36,cy-h*.5,cx-w*.24,cy-h*.5);x.bezierCurveTo(cx-w*.12,cy-h*.5,cx-w*.04,cy-h*.42,cx,cy-h*.3);x.bezierCurveTo(cx+w*.04,cy-h*.42,cx+w*.12,cy-h*.5,cx+w*.24,cy-h*.5);x.bezierCurveTo(cx+w*.36,cy-h*.5,cx+w*.5,cy-h*.38,cx+w*.5,cy-h*.14);x.bezierCurveTo(cx+w*.5,cy+h*.06,cx+w*.34,cy+h*.27,cx,cy+h*.5);x.closePath()}
function starP(x,cx,cy,R,r,n){for(var i=0;i<n*2;i++){var a=Math.PI*i/n-Math.PI/2,q=i%2?r:R;x[i?'lineTo':'moveTo'](cx+q*Math.cos(a),cy+q*Math.sin(a))}x.closePath()}
function scal(x,a,b,w,h,r){var nx=Math.round(w/(r*2)),ny=Math.round(h/(r*2)),rx=w/nx/2,ry=h/ny/2,i;x.moveTo(a,b);for(i=0;i<nx;i++)x.arc(a+rx*(2*i+1),b,rx,Math.PI,0);for(i=0;i<ny;i++)x.arc(a+w,b+ry*(2*i+1),ry,-Math.PI/2,Math.PI/2);for(i=nx-1;i>=0;i--)x.arc(a+rx*(2*i+1),b+h,rx,0,Math.PI);for(i=ny-1;i>=0;i--)x.arc(a,b+ry*(2*i+1),ry,Math.PI/2,-Math.PI/2);x.closePath()}
var WIN={round:function(x,i){rr(x,i,i,600-2*i,800-2*i,60)},oval:function(x,i){x.ellipse(300,390,300-i,390-i,0,0,7)},heart:function(x,i){heartP(x,300,395,640-2*i,760-2*i)},scallop:function(x,i){scal(x,i+22,i+22,556-2*i,756-2*i,26)},arch:function(x,i){x.moveTo(i,800-i*1.9);x.lineTo(i,300);x.arc(300,300,300-i,Math.PI,0);x.lineTo(600-i,800-i*1.9);x.closePath()},tv:function(x,i){x.moveTo(300,i);x.quadraticCurveTo(600-i,i,600-i*.9,90+i);x.quadraticCurveTo(600-i*.5,400,600-i*.9,670-i);x.quadraticCurveTo(600-i,760-i,300,760-i);x.quadraticCurveTo(i,760-i,i*.9,670-i);x.quadraticCurveTo(i*.5,400,i*.9,90+i);x.quadraticCurveTo(i,i,300,i);x.closePath()},star:function(x,i){for(var k=0;k<24;k++){var a=Math.PI*k/12-Math.PI/2,q=k%2?.87:1;x[k?'lineTo':'moveTo'](300+(300-i)*q*Math.cos(a),395+(385-i)*q*Math.sin(a))}x.closePath()},cloud:function(x,i){var n=14;for(var k=0;k<n;k++){var a=2*Math.PI*k/n,b=2*Math.PI*(k+1)/n,rx=262-i*.7,ry=352-i*.7,px=function(t){return 300+rx*Math.cos(t)},py=function(t){return 392+ry*Math.sin(t)};if(!k)x.moveTo(px(a),py(a));var m=(a+b)/2;x.quadraticCurveTo(300+rx*1.3*Math.cos(m),392+ry*1.24*Math.sin(m),px(b),py(b))}x.closePath()}};
var PAT={
 dots:function(x,c,d){x.fillStyle=d;for(var j=0;j<21;j++)for(var i=0;i<16;i++){x.beginPath();x.arc(i*40+(j%2?20:0),j*40,9,0,7);x.fill()}},
 stripe:function(x,c,d){x.strokeStyle=d;x.lineWidth=22;for(var i=-800;i<1400;i+=56){x.beginPath();x.moveTo(i,0);x.lineTo(i+800,800);x.stroke()}},
 gingham:function(x,c,d){x.fillStyle=d;x.globalAlpha=.5;for(var i=0;i<600;i+=60)x.fillRect(i,0,30,800);for(i=0;i<800;i+=60)x.fillRect(0,i,600,30);x.globalAlpha=1},
 check:function(x,c,d){x.fillStyle=d;for(var j=0;j<20;j++)for(var i=0;i<15;i++)if((i+j)%2)x.fillRect(i*40,j*40,40,40)},
 rays:function(x,c,d){x.fillStyle=d;for(var i=0;i<24;i+=2){x.beginPath();x.moveTo(300,400);x.arc(300,400,760,i*Math.PI/12,(i+1)*Math.PI/12);x.fill()}},
 sky:function(x,c,d){var s=7;x.fillStyle=d;for(var i=0;i<150;i++){s=(s*16807)%2147483647;var a=s%600;s=(s*16807)%2147483647;var b=s%800,r=1.5+s%4;x.beginPath();x.arc(a,b,r,0,7);x.fill()}},
 wave:function(x,c,d){x.strokeStyle=d;x.lineWidth=9;for(var j=-20;j<860;j+=44){x.beginPath();for(var i=-20;i<=620;i+=20)x.lineTo(i,j+Math.sin(i/32)*11);x.stroke()}},
 hearts:function(x,c,d){x.fillStyle=d;for(var j=0;j<17;j++)for(var i=0;i<12;i++){x.beginPath();heartP(x,i*56+(j%2?28:0),j*50,30,27);x.fill()}},
 grid:function(x,c,d){x.strokeStyle=d;x.lineWidth=4;for(var i=0;i<=600;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,800);x.stroke()}for(i=0;i<=800;i+=40){x.beginPath();x.moveTo(0,i);x.lineTo(600,i);x.stroke()}}
};
function word(x,s,cx,cy,z,c1,c2,arc){x.save();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font=z+'px '+FN;
 function one(t,a,b){x.lineWidth=z*.42;x.strokeStyle='#fff';FS.call(x,t,a,b);x.lineWidth=z*.2;x.strokeStyle=c2;FS.call(x,t,a,b);x.fillStyle=c1;if(/[\u3040-\u9fff]/.test(t)&&document.documentElement.lang!=='ja'){x.lineWidth=z*.065;x.strokeStyle=c1;FS.call(x,t,a,b)}FX.call(x,t,a,b)}
 if(!arc){var w=x.measureText(s).width;if(w>520){z=z*520/w;x.font=z+'px '+FN}one(s,cx,cy)}
 else{var ws=s.split('').map(function(c){return x.measureText(c).width+z*.04}),T=ws.reduce(function(a,b){return a+b},0),R=arc,p=[-T/2/R];if(T/R>2.1){x.restore();return word(x,s,cx,cy,z*.9,c1,c2,arc)}
  [0,1,2].forEach(function(k){var t=-T/2;s.split('').forEach(function(ch,i){var m=(t+ws[i]/2)/R;t+=ws[i];x.save();x.translate(cx,cy+R);x.rotate(m);x.translate(0,-R);if(k===0){x.lineWidth=z*.42;x.strokeStyle='#fff';FS.call(x,ch,0,0)}else if(k===1){x.lineWidth=z*.2;x.strokeStyle=c2;FS.call(x,ch,0,0)}else{x.fillStyle=c1;FX.call(x,ch,0,0)}x.restore()})})}
 x.restore()}
/* f: {w:窗形, i:邊寬, bg, p:花紋, d:花紋色, e:內框線色, m:[[圖案,x,y,大小,角度]], t:[字,x,y,大小,色,邊色,弧]} */
var CAN=null;
function frame(x,f,w,h){
 if(!CAN){CAN=document.createElement('canvas');CAN.width=600;CAN.height=800}var c=CAN.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,600,800);
 if(f.w){c.save();if(Array.isArray(f.bg)){var g=c.createLinearGradient(0,0,f.gx?600:0,800);f.bg.forEach(function(v,i){g.addColorStop(i/(f.bg.length-1),v)});c.fillStyle=g}else c.fillStyle=f.bg;c.fillRect(0,0,600,800);if(f.p)PAT[f.p](c,f.bg,f.d);
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath();WIN[f.w](c,f.i);c.fill();c.restore();
  c.save();c.lineJoin='round';if(f.e2){c.lineWidth=20;c.strokeStyle=f.e2;c.beginPath();WIN[f.w](c,f.i);c.stroke()}c.lineWidth=9;c.strokeStyle=f.e||'#fff';c.beginPath();WIN[f.w](c,f.i);c.stroke();c.restore()}
 if(f.fn)f.fn(c);
 (f.m||[]).forEach(function(m){put(c,m[0],m[1],m[2],m[3],m[4])});
 (f.t||[]).forEach(function(t){word.apply(null,[c].concat(t))});
 x.drawImage(CAN,0,0,w,h)}
function strip(c,y,col,line){c.fillStyle=col;c.beginPath();c.moveTo(0,800);c.lineTo(0,y+18);for(var i=0;i<=600;i+=10)c.lineTo(i,y+Math.sin(i/48)*16);c.lineTo(600,800);c.fill();if(line){c.strokeStyle=line;c.lineWidth=9;c.beginPath();for(i=-10;i<=610;i+=10)c.lineTo(i,y+Math.sin(i/48)*16);c.stroke()}}
var K=[
 {id:'milk',n:'草莓牛奶',c:{a:'#FF5C93',b:'#FFD1E0',c:'#FFF6EA',d:'#C4265E',e:'#FFE15A'},st:['berry','bow','heart','bear','cake','cherry'],f:[
  {w:'scallop',i:44,bg:'#FF8FB5',p:'dots',d:'#FFC4D8',e:'#fff',m:[['berry',78,84,150,-14],['berry',528,720,160,14],['bow',524,80,140,12],['heart',70,724,120,-12],['daisy',300,764,70],['daisy',196,770,54],['daisy',404,770,54]]},
  {w:'heart',i:34,bg:'#FFF1F5',p:'hearts',d:'#FFC7D9',e:'#FF5C93',e2:'#fff',m:[['bow',300,92,170],['heart',66,640,110,-16],['heart3',536,640,110,16],['spark',60,96,80],['spark',540,96,80]],t:[['LOVE LOVE',300,738,78,'#FF3D7F','#8E1746']]},
  {w:'round',i:46,bg:'#fff',p:'gingham',d:'#FF6F9C',e:'#FF3D7F',m:[['bear',104,690,190,-8],['cake',500,704,170,6],['cherry',90,84,120],['cherry',512,84,120]],t:[['BEST FRIENDS',300,66,62,'#FFE15A','#C4265E']]},
  {fn:function(c){strip(c,640,'#FFB7D0','#fff')},m:[['berry',92,702,150,-10],['bunny',238,706,160],['cake',392,714,150],['berry',528,708,150,12],['heart',66,76,90,-14],['heart',534,80,100,14],['spark2',160,50,56],['spark2',438,52,60]]},
  {w:'oval',i:40,bg:['#FFD3E2','#FFF3C9'],p:'stripe',d:'rgba(255,255,255,.65)',e:'#FF7FAB',e2:'#fff',m:[['tulip',74,706,170,-8],['tulip',526,706,170,8],['bow',300,742,150],['daisy',60,70,100],['daisy',540,70,100]]},
  {m:[['heart',60,70,130,-18],['star',540,66,120,12],['bow',62,300,96,-10],['heart3',548,330,90,14],['cherry',56,520,104,-8],['bear',98,706,172,-8],['berry',520,706,170,10],['spark2',548,520,70],['daisy',300,752,90],['daisy',214,764,62],['daisy',386,764,62],['spark',190,50,56],['spark',410,46,50]]}]},
 {id:'space',n:'星際旅行',c:{a:'#5B3DF5',b:'#B9A6FF',c:'#EAF3FF',d:'#1F1470',e:'#FFE12E'},st:['planet','star','rocket','ufo','moon','bolt'],f:[
  {w:'round',i:44,bg:['#241A78','#7A3DF0','#FF6FC0'],p:'sky',d:'#fff',e:'#7CF5FF',m:[['planet',92,92,176,-10],['rocket',516,700,180,24],['star',520,86,110,14],['moon',86,706,150,-8],['spark2',300,762,76]]},
  {w:'star',i:20,bg:'#FFE12E',p:'rays',d:'#FFB800',e:'#fff',e2:'#5B3DF5',m:[['bolt',66,92,130,-14],['bolt',534,92,130,14]],t:[['SUPER STAR',300,742,80,'#FF4FA3','#2B1A8F']]},
  {w:'tv',i:42,bg:'#3C2BB8',p:'grid',d:'#7D6BFF',e:'#FFE12E',e2:'#241A78',m:[['ufo',520,80,150,10],['star3',66,70,100,-10],['note',70,720,110,-8]],t:[['ON AIR',330,752,64,'#7CF5FF','#241A78']]},
  {w:'round',i:40,bg:'#fff',p:'check',d:'#1A1440',e:'#FF4FA3',e2:'#fff',m:[['star2',76,80,140,-14],['star3',530,84,120,12],['glass',300,744,170],['bolt',74,700,140,-10],['star',528,700,140,12]]},
  {fn:function(c){var g=c.createLinearGradient(0,560,0,800);g.addColorStop(0,'rgba(60,35,190,0)');g.addColorStop(1,'rgba(60,35,190,.92)');c.fillStyle=g;c.fillRect(0,560,600,240);g=c.createLinearGradient(0,0,0,170);g.addColorStop(0,'rgba(60,35,190,.85)');g.addColorStop(1,'rgba(60,35,190,0)');c.fillStyle=g;c.fillRect(0,0,600,170)},m:[['moon',78,84,140],['planet',516,90,150,10],['ufo',100,706,160,-8],['rocket',520,690,160,18],['spark',300,60,60],['spark2',200,120,36],['spark2',400,126,36]],t:[['GALAXY',305,742,70,'#FFE12E','#4A1FB8']]},
  {m:[['star',62,66,120,-14],['star2',172,46,76,10],['star3',538,70,130,14],['spark2',430,46,60],['bolt',54,300,100,-10],['spark',548,300,80],['planet',62,520,110,-8],['star2',548,500,90,12],['star3',90,712,150,-12],['star',232,752,90,8],['crown',392,748,104,-4],['star2',524,710,150,14]]}]},
 {id:'sea',n:'夏天海邊',c:{a:'#00A9C9',b:'#A8ECF5',c:'#FFFBE8',d:'#046A86',e:'#FFC93C'},st:['dolphin','palm','sun','shell','hibi','ice'],f:[
  {w:'round',i:44,bg:['#57D3F0','#C9F5FF'],p:'wave',d:'rgba(255,255,255,.75)',e:'#fff',fn:null,m:[['sun',88,88,170],['dolphin',486,706,210,-6],['shell',76,720,120,-12],['bubble',540,90,84],['bubble',486,44,44],['bubble',226,760,50]]},
  {fn:function(c){strip(c,616,'#48C9E8','#fff');strip(c,690,'#FFE3A6')},m:[['palm',84,560,250,-4],['ice',520,696,150,10],['shell',300,752,90],['hibi',408,748,90],['sun',528,80,140]],t:[['SUMMER',232,64,78,'#FF6F3C','#B32A4C']]},
  {w:'scallop',i:42,bg:'#FFB03A',p:'dots',d:'#FFD27A',e:'#fff',m:[['hibi',82,86,170],['hibi',520,716,180],['hibi',524,78,110],['hibi',74,724,110],['drink',300,746,120]]},
  {w:'arch',i:40,bg:['#FF8A5C','#FFC46B','#FFE9A8'],p:null,e:'#fff',e2:'#FF6F61',m:[['palm',62,640,210,-6],['palm',544,640,210,6],['dolphin',300,742,150]],t:[['SUNSET BEACH',300,92,54,'#fff','#D8436B',330]]},
  {w:'cloud',i:18,bg:'#7CDDF2',p:'stripe',d:'#9DE8F8',e:'#fff',m:[['rainbow',300,738,220],['ice',76,92,140,-12],['drink',528,92,140,12],['bubble',70,700,80],['bubble',540,690,100]]},
  {m:[['bubble',62,70,120],['bubble',150,36,52],['hibi',536,76,140],['shell',56,300,90,-14],['bubble',552,330,72],['glass',66,500,110,-10],['bubble',546,470,44],['dolphin',112,706,190,-8],['drink',516,702,160,10],['shell',300,756,80],['bubble',398,750,50]]}]},
 {id:'garden',n:'喵喵花園',c:{a:'#3FAE72',b:'#C8F0D2',c:'#FFFDF0',d:'#1F6B45',e:'#FF9DC0'},st:['cat','daisy','fly','shroom','clover','tulip'],f:[
  {w:'round',i:42,bg:'#BDEBC6',p:'gingham',d:'#7FD196',e:'#fff',m:[['cat',102,700,190,-6],['daisy',520,86,140],['daisy',76,82,110],['tulip',528,690,160,8],['daisy',300,764,70],['daisy',392,768,56]]},
  {fn:function(c){strip(c,652,'#7FD196','#fff')},m:[['shroom',84,690,170,-6],['cat',248,706,150],['bunny',392,706,150],['tulip',528,690,170,6],['fly',78,92,130,-16],['fly',520,96,150,16],['cloud',300,58,120]]},
  {w:'oval',i:36,bg:'#E3D4FF',p:'dots',d:'#fff',e:'#9B7BFF',e2:'#fff',m:[['fly',80,90,160,-14],['fly',524,712,170,14],['daisy',528,82,110],['daisy',74,716,120],['clover',300,752,96]]},
  {w:'heart',i:34,bg:['#C8F0D2','#FFF3C9'],p:'hearts',d:'#fff',e:'#3FAE72',e2:'#fff',m:[['clover',70,92,120,-10],['clover',532,92,120,10],['cat',82,690,150],['chick',520,696,150]],t:[['LUCKY',300,744,82,'#FF7AA8','#1F6B45']]},
  {w:'arch',i:42,bg:'#FFF7DE',p:'grid',d:'#FFE3A6',e:'#FF9DC0',e2:'#fff',m:[['daisy',58,300,90],['daisy',50,216,64],['daisy',96,150,84],['tulip',62,664,150],['tulip',538,664,150],['daisy',542,300,90],['daisy',550,216,64],['daisy',504,150,84],['chick',300,736,120]],t:[['HELLO!',300,62,62,'#FF9A3C','#1F6B45']]},
  {m:[['cat',78,84,150,-12],['daisy',190,44,70],['fly',528,84,150,14],['daisy',420,44,60],['clover',56,320,96,-10],['daisy',548,330,80],['daisy',54,500,70],['chick',546,510,100,8],['shroom',90,706,160,-10],['daisy',218,760,76],['bunny',382,742,110],['tulip',524,702,160,10]]}]},
 {id:'lunar',n:'恭喜發財',c:{a:'#E5303A',b:'#FFD9A8',c:'#FFF7E6',d:'#8E1018',e:'#FFD23F'},st:['lant','ingot','sheep','plum','crack','fan'],f:[
  {w:'round',i:44,bg:['#D81F2C','#F0484E'],p:'hearts',d:'rgba(255,210,63,.28)',e:'#FFD23F',m:[['lant',76,92,160],['lant',524,92,160],['ingot',96,716,150,-6],['sheep',500,706,180,4],['plum',300,758,90]]},
  {w:'oval',i:38,bg:'#FFE9B8',p:'rays',d:'#FFD98A',e:'#E5303A',e2:'#fff',m:[['plum',74,84,130],['plum',150,48,70],['plum',526,92,130],['plum',540,178,64],['fan',86,704,160,-10],['fan',516,704,160,10]],t:[['HAPPY NEW YEAR',300,752,52,'#FFE15A','#B3101C']]},
  {w:'arch',i:42,bg:'#B3121E',p:'dots',d:'rgba(255,210,63,.35)',e:'#FFD23F',m:[['crack',54,330,150],['crack',546,330,150],['sheep',150,714,170,-4],['sheep',450,714,170,4],['ingot',300,742,110]],t:[['LUCKY YEAR',300,66,56,'#FFE15A','#7A0A12']]},
  {fn:function(c){strip(c,660,'#E5303A','#FFD23F')},m:[['ingot',88,716,140,-8],['plum',190,742,80],['sheep',300,706,170],['plum',410,742,80],['ingot',514,716,140,8],['lant',70,88,140],['lant',530,88,140]]},
  {w:'scallop',i:42,bg:'#FFD23F',p:'check',d:'#FFC21A',e:'#fff',m:[['fan',80,90,160,-12],['lant',520,92,150],['crack',70,690,170],['sheep',510,704,180,6],['plum',300,756,86],['plum',214,764,56],['plum',386,764,56]]},
  {m:[['lant',66,86,140],['plum',170,46,70],['plum',430,46,70],['lant',534,86,140],['crack',52,320,130],['ingot',546,330,92,10],['plum',52,520,76],['sheep',104,706,180,-6],['ingot',300,750,110],['fan',508,706,160,10],['plum',548,520,70]]}]},
 {id:'party',n:'生日派對',c:{a:'#8C5BFF',b:'#FFE0F0',c:'#FFFDF2',d:'#4A2A9E',e:'#FFD93D'},st:['bcake','balloon','gift','hat','balloon2','star2'],f:[
  {w:'round',i:44,bg:'#FFF1F8',p:'dots',d:'#FFC2DD',e:'#8C5BFF',m:[['balloon',72,112,170,-8],['balloon2',528,112,170,8],['bcake',300,736,160],['gift',82,706,150,-8],['hat',518,702,150,12]]},
  {w:'cloud',i:20,bg:['#8C5BFF','#FF7AB6'],p:'sky',d:'#FFE88A',e:'#fff',m:[['star2',70,88,110,-12],['star3',532,88,110,12],['gift',80,706,140,-8],['gift',520,706,140,8]],t:[['HAPPY BIRTHDAY',300,742,54,'#FFE15A','#4A2A9E']]},
  {w:'tv',i:42,bg:'#FFD93D',p:'stripe',d:'#FFC21A',e:'#fff',e2:'#FF5C93',m:[['hat',80,92,150,-14],['balloon',520,110,160,8],['star',540,690,110,12],['balloon2',70,690,150,-6]],t:[['PARTY TIME',310,752,60,'#FF5C93','#4A2A9E']]},
  {fn:function(c){var K=['#FF5C93','#FFD93D','#3DB2FF','#67CF7B','#8C5BFF'],s=11;for(var i=0;i<70;i++){s=(s*16807)%2147483647;var x=s%600;s=(s*16807)%2147483647;var y=s%800;if(x>120&&x<480&&y>110&&y<640)continue;c.save();c.translate(x,y);c.rotate(s%7);c.fillStyle=K[i%5];c.fillRect(-9,-5,18,10);c.restore()}},m:[['bcake',110,706,190,-4],['gift',296,726,140],['hat',484,706,170,10],['balloon',66,120,160,-8],['balloon2',536,120,160,8]]},
  {w:'heart',i:34,bg:'#DDF3FF',p:'hearts',d:'#fff',e:'#3DB2FF',e2:'#fff',m:[['balloon',70,690,160,-8],['balloon2',532,690,160,8],['bow',300,92,150]],t:[['MY DAY',300,742,82,'#FF5C93','#4A2A9E']]},
  {m:[['balloon',64,106,150,-10],['balloon2',160,70,110,6],['star2',440,48,76],['balloon',538,110,150,10],['star3',52,330,84,-10],['star',550,340,84,12],['hat',60,520,110,-14],['bcake',110,706,190],['gift',500,704,170,8],['star2',300,752,90],['spark',548,520,70]]}]}
];
window.ART={M:M,K:K,load:load,put:put,frame:frame,word:word,svg:svg,uri:uri,heartP:heartP,starP:starP,im:IM,FN:FN};
})();
