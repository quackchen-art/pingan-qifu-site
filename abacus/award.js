/* 珠珠學珠心算：獎狀圖（1080×1350），畫法沿用自家「珠珠學珠心算」。邊框、裝飾、吉祥物全部用程式畫，沒有用別人的圖。 */
(function(){
const W=1080,H=1350,TAU=Math.PI*2;
const FONT='"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);}
function rnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function fit(c,t,max,size,weight,min){let s=size;do{c.font=(weight||900)+' '+s+'px '+FONT;if(c.measureText(t).width<=max)break;s-=4;}while(s>(min||36));return s;}
function txt(c,t,x,y,o){o=o||{};c.textAlign=o.align||'center';c.textBaseline='middle';c.lineJoin='round';
  if(o.shadow){c.fillStyle=o.shadow;c.fillText(t,x+(o.sx||0),y+(o.sy||6));}
  if(o.stroke){c.lineWidth=o.lw||10;c.strokeStyle=o.stroke;c.strokeText(t,x,y);}c.fillStyle=o.fill||'#000';c.fillText(t,x,y);}
function star(c,x,y,r,fill,rot){c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fillStyle=fill;c.fill();c.restore();}
function heart(c,x,y,s,fill){c.save();c.translate(x,y);c.scale(s/100,s/100);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-55,-10,-30,-55,0,-25);c.bezierCurveTo(30,-55,55,-10,0,30);c.fillStyle=fill;c.fill();c.restore();}
function flower(c,x,y,r,petal,core){for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;circ(c,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42);c.fillStyle=petal;c.fill();}circ(c,x,y,r*.3);c.fillStyle=core;c.fill();}
function leaf(c,x,y,l,rot,fill){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.32,l,0);c.quadraticCurveTo(l*.5,l*.32,0,0);c.fillStyle=fill;c.fill();c.restore();}
function cloud(c,x,y,s,fill){c.fillStyle=fill;[[0,0,34],[38,-12,30],[74,2,26],[36,14,30]].forEach(p=>{circ(c,x+p[0]*s,y+p[1]*s,p[2]*s);c.fill();});}
function coin(c,x,y,r){circ(c,x,y,r);c.fillStyle='#F6C445';c.fill();c.lineWidth=r*.14;c.strokeStyle='#C98A12';c.stroke();c.fillStyle='#C98A12';c.fillRect(x-r*.28,y-r*.28,r*.56,r*.56);c.fillStyle='#F6C445';c.fillRect(x-r*.16,y-r*.16,r*.32,r*.32);}
function lantern(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#8A5A00';c.lineWidth=5;c.beginPath();c.moveTo(0,-150);c.lineTo(0,-92);c.stroke();
  c.fillStyle='#E9B537';rr(c,-34,-96,68,20,6);c.fill();rr(c,-34,76,68,20,6);c.fill();
  c.beginPath();c.ellipse(0,0,92,80,0,0,TAU);c.fillStyle='#E02D24';c.fill();c.strokeStyle='#F4C653';c.lineWidth=5;[-56,-22,22,56].forEach(o=>{c.beginPath();c.ellipse(0,0,Math.abs(o),80,0,0,TAU);c.stroke();});
  c.fillStyle='#F4C653';for(let i=-2;i<=2;i++){c.fillRect(i*13-2,96,4,70);}circ(c,0,0,36);c.fillStyle='#FFE9A8';c.fill();c.font='900 44px '+FONT;txt(c,'福',0,3,{fill:'#C8231C'});c.restore();}
function cracker(c,x,y,s,n){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#8A5A00';c.lineWidth=5;c.beginPath();c.moveTo(0,-20);c.lineTo(0,n*44);c.stroke();
  for(let i=0;i<n;i++){const yy=i*44,l=i%2?-1:1;c.save();c.translate(0,yy);c.rotate(l*.5);c.fillStyle='#F03A2E';rr(c,l>0?4:-74,-18,70,36,10);c.fill();c.strokeStyle='#8E1212';c.lineWidth=3;c.stroke();c.fillStyle='#F4C653';c.fillRect(l>0?12:-66,-18,10,36);c.fillRect(l>0?56:-22,-18,10,36);c.restore();}
  star(c,0,n*44+16,26,'#FFD54A');c.restore();}
function bunting(c,y,cols,n){c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=4;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(W/2,y+70,W,y);c.stroke();
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=t*W,yy=y+140*t*(1-t);c.beginPath();c.moveTo(x-34,yy-2);c.lineTo(x+34,yy-2);c.lineTo(x,yy+64);c.closePath();c.fillStyle=cols[i%cols.length];c.fill();}}
function burst(c,x,y,r,col,n,R){c.save();c.translate(x,y);c.lineCap='round';for(let i=0;i<n;i++){const a=i*TAU/n+R()*.1,l=r*(.75+R()*.25);c.strokeStyle=col;c.lineWidth=7;c.globalAlpha=.9;c.beginPath();c.moveTo(Math.cos(a)*r*.28,Math.sin(a)*r*.28);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.stroke();circ(c,Math.cos(a)*(l+12),Math.sin(a)*(l+12),5);c.fillStyle='#fff';c.fill();}c.restore();}
/* 吉祥物「珠珠」：一顆有表情的算盤珠 */
function orange(c,x,y,r,mood){c.save();c.translate(x,y);const w=r*1.02,h=r*.8;c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.4,-h);c.lineTo(w*.4,-h);c.lineTo(w,0);c.lineTo(w*.4,h);c.lineTo(-w*.4,h);c.closePath();
  c.lineJoin='round';c.lineWidth=r*.3;c.strokeStyle='#F58A1F';c.stroke();c.fillStyle='#F58A1F';c.fill();
  c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-r*.2,-h*.82,r*.42,r*.1,0,0,TAU);c.fill();
  c.fillStyle='#4A2E12';if(mood==='wink'){circ(c,-r*.3,-r*.08,r*.1);c.fill();c.lineWidth=r*.08;c.strokeStyle='#4A2E12';c.lineCap='round';c.beginPath();c.arc(r*.3,-r*.04,r*.11,Math.PI*1.1,Math.PI*1.9);c.stroke();}
  else{circ(c,-r*.3,-r*.08,r*.1);c.fill();circ(c,r*.3,-r*.08,r*.1);c.fill();c.fillStyle='#fff';circ(c,-r*.27,-r*.12,r*.035);c.fill();circ(c,r*.33,-r*.12,r*.035);c.fill();}
  c.fillStyle='rgba(255,179,138,.85)';circ(c,-r*.6,r*.2,r*.12);c.fill();circ(c,r*.6,r*.2,r*.12);c.fill();
  if(mood==='big'){c.beginPath();c.arc(0,r*.14,r*.26,0,Math.PI);c.closePath();c.fillStyle='#B3311E';c.fill();}
  else{c.beginPath();c.arc(0,r*.1,r*.28,.15*Math.PI,.85*Math.PI);c.lineWidth=r*.08;c.lineCap='round';c.strokeStyle='#4A2E12';c.stroke();}
  c.restore();}
function rosette(c,x,y,r,col,col2,ch){c.save();c.translate(x,y);c.fillStyle=col;[[-.42,1],[.42,1]].forEach(p=>{c.save();c.rotate(p[0]);c.beginPath();c.moveTo(-r*.34,r*.5);c.lineTo(r*.34,r*.5);c.lineTo(r*.34,r*1.9);c.lineTo(0,r*1.6);c.lineTo(-r*.34,r*1.9);c.closePath();c.fill();c.restore();});
  c.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,q=i%2?r:r*.86;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fillStyle=col;c.fill();circ(c,0,0,r*.7);c.fillStyle=col2;c.fill();c.lineWidth=r*.06;c.strokeStyle='rgba(255,255,255,.7)';c.stroke();
  c.font='900 '+Math.round(r*.78)+'px '+FONT;txt(c,ch,0,r*.04,{fill:col});c.restore();}
function ribbon(c,y,w,h,col,dark){const x=(W-w)/2;c.fillStyle=dark;[[x-46,1],[x+w+46,-1]].forEach(p=>{c.beginPath();c.moveTo(p[0],y+16);c.lineTo(p[0]+p[1]*70,y+16);c.lineTo(p[0]+p[1]*70,y+h+16);c.lineTo(p[0],y+h+16);c.lineTo(p[0]+p[1]*26,y+h/2+16);c.closePath();c.fill();});
  c.fillStyle=col;rr(c,x,y,w,h,16);c.fill();}
function laurel(c,cx,cy,r,col){for(let s=-1;s<=1;s+=2)for(let i=0;i<9;i++){const a=Math.PI/2+s*(.25+i*.27),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;leaf(c,x,y,62,a+s*(-1.05)+(s<0?Math.PI:0)*0,col);leaf(c,x,y,52,a+s*(-2.1),col);}}

/* ── 五種邊框 ── */
const FR=[
{id:'red',name:'喜氣紅',sw:['#D8322B','#F4C653'],title:{fill:'#FFE07A',stroke:'#8E1212',shadow:'rgba(0,0,0,.25)'},ring:'#F4C653',rib:['#F4C653','#C98A12','#A01515'],bless:'#FFF3D0',foot:'rgba(255,240,200,.85)',top:'#FFE9A8',med:['#F4C653','#FFF6D8'],
 bg(c){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#E5392D');g.addColorStop(1,'#B51D1D');c.fillStyle=g;c.fillRect(0,0,W,H);const R=rnd(7);for(let i=0;i<16;i++)cloud(c,R()*W,R()*H,1+R()*.8,'rgba(255,215,120,.10)');
  c.strokeStyle='#F4C653';c.lineWidth=10;rr(c,28,28,W-56,H-56,36);c.stroke();c.lineWidth=3;rr(c,48,48,W-96,H-96,26);c.stroke();},
 deco(c){lantern(c,150,190,.95);lantern(c,W-150,190,.95);cracker(c,92,560,1,6);cracker(c,W-92,560,1,6);coin(c,150,1240,44);coin(c,222,1268,30);coin(c,W-150,1240,44);coin(c,W-222,1268,30);const R=rnd(3);for(let i=0;i<14;i++)star(c,120+R()*840,380+R()*820,8+R()*10,'rgba(255,224,122,.55)',R()*3);}},
{id:'gold',name:'金榜獎狀',sw:['#FFF8E1','#C99A2E'],title:{fill:'#B3261E',stroke:'#FFF8E1',shadow:'rgba(160,110,20,.25)'},ring:'#C99A2E',rib:['#C62828','#8E1A1A','#FFE9A8'],bless:'#6B4A12',foot:'#9A7B3C',top:'#9A6A12',med:['#C62828','#FFF3D0'],
 bg(c){c.fillStyle='#FFF8E1';c.fillRect(0,0,W,H);const R=rnd(11);for(let i=0;i<260;i++){c.fillStyle='rgba(201,154,46,'+(.03+R()*.05)+')';circ(c,R()*W,R()*H,2+R()*10);c.fill();}
  c.strokeStyle='#C99A2E';c.lineWidth=16;rr(c,30,30,W-60,H-60,10);c.stroke();c.lineWidth=4;rr(c,58,58,W-116,H-116,6);c.stroke();
  [[58,58,0],[W-58,58,1],[W-58,H-58,2],[58,H-58,3]].forEach(p=>{c.save();c.translate(p[0],p[1]);c.rotate(p[2]*Math.PI/2);c.fillStyle='#C99A2E';c.beginPath();c.moveTo(0,0);c.lineTo(120,0);c.quadraticCurveTo(40,40,0,120);c.closePath();c.fill();c.fillStyle='#FFF8E1';circ(c,34,34,14);c.fill();c.restore();});},
 deco(c,o){laurel(c,W/2,o.py,330,'#7FA650');c.save();c.translate(905,1205);c.rotate(-.16);c.strokeStyle='#C62828';c.lineWidth=8;rr(c,-62,-62,124,124,14);c.stroke();c.font='900 84px '+FONT;txt(c,'讚',0,4,{fill:'#C62828'});c.restore();}},
{id:'pink',name:'可愛滿分',sw:['#FFD9E4','#FF6F9C'],title:{fill:'#FF4F86',stroke:'#fff',shadow:'rgba(255,79,134,.25)'},ring:'#fff',rib:['#35B8B0','#1F8E88','#fff'],bless:'#C2356A',foot:'#D0648C',top:'#D0648C',med:['#FFB300','#FFF8E1'],
 bg(c){c.fillStyle='#FFDDE7';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.55)';for(let y=0;y<H;y+=90)for(let x=(y/90%2)*45;x<W;x+=90){circ(c,x,y,11);c.fill();}c.fillStyle='rgba(255,255,255,.75)';rr(c,44,150,W-88,H-210,56);c.fill();},
 deco(c){bunting(c,40,['#FF6F9C','#FFC93C','#35B8B0','#8E7CF0','#7ED957'],9);const R=rnd(5);for(let i=0;i<10;i++)star(c,90+R()*900,330+R()*880,16+R()*18,['#FFC93C','#8E7CF0','#35B8B0'][i%3],R()*3);for(let i=0;i<8;i++)heart(c,100+R()*880,360+R()*840,40+R()*40,'rgba(255,111,156,.75)');orange(c,150,1220,92,'wink');orange(c,W-150,1220,92,'big');}},
{id:'night',name:'煙火之夜',sw:['#1B2550','#FFD54A'],title:{fill:'#FFE15A',stroke:'#141A3C',shadow:'rgba(0,0,0,.4)'},ring:'#FFD54A',rib:['#E53935','#A01515','#fff'],bless:'#fff',foot:'rgba(255,255,255,.75)',top:'#C9D4FF',med:['#FFD54A','#FFF8E1'],
 bg(c){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141A3C');g.addColorStop(1,'#2B3A7A');c.fillStyle=g;c.fillRect(0,0,W,H);const R=rnd(21);for(let i=0;i<120;i++){c.fillStyle='rgba(255,255,255,'+(.3+R()*.6)+')';circ(c,R()*W,R()*H,1+R()*3);c.fill();}},
 deco(c){const R=rnd(9);burst(c,170,250,150,'#FF6B6B',18,R);burst(c,W-170,230,170,'#5BD1FF',20,R);burst(c,120,900,120,'#B28DFF',16,R);burst(c,W-120,940,130,'#7CF29A',16,R);burst(c,W/2-330,470,80,'#FFD54A',14,R);burst(c,W/2+340,520,70,'#FF9BD2',12,R);for(let i=0;i<8;i++)star(c,(i%2?70:800)+R()*210,1090+R()*190,10+R()*12,'#FFD54A',R()*3);}},
{id:'green',name:'春遊野餐',sw:['#DDF3DF','#3E9B5A'],title:{fill:'#2C7A45',stroke:'#fff',shadow:'rgba(44,122,69,.22)'},ring:'#fff',rib:['#FF8A3D','#C85F1A','#fff'],bless:'#2C6B3F',foot:'#4F8F62',top:'#3E8A56',med:['#FF8A3D','#FFF8E1'],
 bg(c){c.fillStyle='#DFF4E0';c.fillRect(0,0,W,H);c.fillStyle='rgba(62,155,90,.16)';for(let x=0;x<W;x+=90)c.fillRect(x,0,45,H);for(let y=0;y<H;y+=90)c.fillRect(0,y,W,45);c.fillStyle='rgba(255,255,255,.86)';rr(c,56,56,W-112,H-112,48);c.fill();},
 deco(c){circ(c,948,150,52);c.fillStyle='#FFD54A';c.fill();for(let i=0;i<12;i++){const a=i*TAU/12;c.strokeStyle='#FFD54A';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(948+Math.cos(a)*66,150+Math.sin(a)*66);c.lineTo(948+Math.cos(a)*84,150+Math.sin(a)*84);c.stroke();}
  const P=[['#FF8FB1','#FFD54A'],['#fff','#FFB300'],['#FFB86B','#fff'],['#B79CFF','#FFE082']];[[120,150,54,0],[200,230,38,1],[110,1200,58,2],[210,1262,40,3],[W-120,1210,56,1],[W-214,1266,38,0],[96,640,34,3],[W-96,700,36,2]].forEach(p=>{leaf(c,p[0],p[1],p[2]*1.6,.6,'#5DB876');leaf(c,p[0],p[1],p[2]*1.5,2.4,'#3E9B5A');flower(c,p[0],p[1],p[2],P[p[3]][0],P[p[3]][1]);});}}
];

function photoIn(c,img,cx,cy,r,ox,oy,z){const s=Math.max(2*r/img.width,2*r/img.height)*(z||1),w=img.width*s,h=img.height*s;
  const x=cx-w/2+(ox||0)*(w-2*r)/2,y=cy-h/2+(oy==null?-.15:oy)*(h-2*r)/2;c.save();circ(c,cx,cy,r);c.clip();c.drawImage(img,x,y,w,h);c.restore();}

/* o={frame,title,name,photo,bless,date,sub,ox,oy} */
function draw(cv,o){cv.width=W;cv.height=H;const c=cv.getContext('2d'),f=FR[o.frame%FR.length]||FR[0],py=660,pr=262;o.py=py;
  f.bg(c);f.deco(c,o);
  c.font='800 40px '+FONT;txt(c,o.sub||'珠珠學珠心算・榮譽獎狀',W/2,150,{fill:f.top});
  const t=o.title||'今日之星';fit(c,t,820,128,900,60);txt(c,t,W/2,285,{fill:f.title.fill,stroke:f.title.stroke,lw:16,shadow:f.title.shadow,sy:10});
  circ(c,W/2,py+10,pr+26);c.fillStyle='rgba(0,0,0,.16)';c.fill();circ(c,W/2,py,pr+26);c.fillStyle=f.ring;c.fill();circ(c,W/2,py,pr+8);c.fillStyle='rgba(0,0,0,.12)';c.fill();
  if(o.photo){photoIn(c,o.photo,W/2,py,pr,o.ox,o.oy,o.zoom);}
  else{circ(c,W/2,py,pr);const g=c.createLinearGradient(0,py-pr,0,py+pr);g.addColorStop(0,'#FFF6D8');g.addColorStop(1,'#FFE2A6');c.fillStyle=g;c.fill();orange(c,W/2,py+26,170,'big');}
  rosette(c,W/2+pr-6,py+pr-70,84,f.med[0],f.med[1],'獎');
  const nm=o.name||'';if(nm){ribbon(c,958,640,112,f.rib[0],f.rib[1]);fit(c,nm,580,76,900,40);txt(c,nm,W/2,1016,{fill:f.rib[2]});}
  const b=o.bless||'';if(b){fit(c,b,860,58,800,34);txt(c,b,W/2,nm?1142:1060,{fill:f.bless});}
  c.font='700 34px '+FONT;txt(c,(o.date||'')+'　珠珠學珠心算',W/2,1252,{fill:f.foot});
}
/* 今日戰績榜：rows=[{name,pts,col}] */
function board(cv,o){cv.width=W;cv.height=H;const c=cv.getContext('2d'),f=FR[1];f.bg(c);
  c.font='800 40px '+FONT;txt(c,'珠珠學珠心算',W/2,140,{fill:f.top});c.font='900 110px '+FONT;txt(c,'今日戰績榜',W/2,260,{fill:'#B3261E',stroke:'#FFF8E1',lw:14,shadow:'rgba(160,110,20,.25)',sy:8});
  const rows=o.rows.slice(0,8),top=370,rh=Math.min(104,(1150-top)/Math.max(rows.length,1));
  rows.forEach((r,i)=>{const y=top+i*rh;c.fillStyle=i===0?'#FFE7A3':i%2?'rgba(201,154,46,.10)':'rgba(201,154,46,.18)';rr(c,110,y,860,rh-14,22);c.fill();
    const cy=y+(rh-14)/2;if(i<3){circ(c,170,cy,32);c.fillStyle=['#F2B33D','#B8BEC7','#C98A5A'][i];c.fill();}c.font='900 40px '+FONT;txt(c,String(r.rank||i+1),170,cy+2,{fill:i<3?'#fff':'#9A7B3C'});
    fit(c,r.name,520,54,900,34);txt(c,r.name,230,cy+2,{fill:'#4A3410',align:'left'});c.font='900 58px '+FONT;txt(c,r.pts+' 分',930,cy+2,{fill:'#B3261E',align:'right'});});
  if(o.champ){c.font='800 46px '+FONT;txt(c,'恭喜 '+o.champ+' 拿下今日總冠軍！',W/2,1182,{fill:'#6B4A12'});}
  c.font='700 34px '+FONT;txt(c,(o.date||'')+'　珠珠學珠心算',W/2,1252,{fill:f.foot});orange(c,150,1205,62,'wink');orange(c,W-150,1205,62,'big');}
window.Award={draw,board,frames:FR.map(f=>({id:f.id,name:f.name,sw:f.sw})),W,H};
})();
