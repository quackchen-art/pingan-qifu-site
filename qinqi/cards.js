/* 圖卡：都在手機上畫，回傳 canvas。C.wall(我家的人)、C.one(一個稱呼)、C.sheet(整張稱呼表)、C.score(測驗成績) */
var C=(function(){
var WALL='#DCE8E0',RED='#BE2026',INK='#1F2B25',DK='#FFE7A3',SOFT='#4C5C53',GREEN='#1E5B46',URLT='quackchen-art.github.io/pingan-qifu-site/qinqi';
var SERIF='900 $px Kin,"Noto Serif TC","Noto Serif CJK TC",serif',SANS='600 $px system-ui,"Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif';
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle=WALL;x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='alphabetic';return[c,x];}
function txt(x,s,X,Y,px,face,col,max,al){x.textAlign=al||'center';x.fillStyle=col;do{x.font=face.replace('$',px);if(!max||x.measureText(s).width<=max)break;px-=2;}while(px>16);x.fillText(s,X,Y);return px;}
function img(u){return new Promise(function(ok){if(!u)return ok(null);var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=u;});}
function font(){return document.fonts&&document.fonts.load?document.fonts.load('900 60px Kin','過年這樣叫阿').catch(function(){}):Promise.resolve();}
function dia(x,cx,cy,r,s){x.save();x.translate(cx,cy);x.rotate(Math.PI/4);x.fillStyle=RED;var a=r*1.41;x.fillRect(-a/2,-a/2,a,a);x.restore();txt(x,s,cx,cy+r*.37,Math.round(r*1.02),SERIF,DK);}
function foot(x,w,h,s){txt(x,s||'聽發音：'+URLT,w/2,h-30,27,SANS,SOFT,w-60);}
/* 我家的人：L=[{name,call,read,img}]，最多 12 位 */
function wall(L,title){
  var K=L.slice(0,12),n=K.length,cols=n==1?1:n<=4?2:3,big=cols<3,W=1080,g=28,pad=cols==1?230:48,cw=(W-pad*2-g*(cols-1))/cols,zh=big?52:44,ch=cw+(big?230:200)+zh,top=212,H=top+Math.ceil(n/cols)*(ch+g)+60;
  return Promise.all([font()].concat(K.map(function(k){return img(k.img);}))).then(function(I){
    var m=mk(W,H),c=m[0],x=m[1];x.fillStyle=RED;x.fillRect(0,0,W,172);txt(x,title,W/2,118,88,SERIF,DK,W-80);
    var last=n%cols,lr=Math.ceil(n/cols)-1;
    K.forEach(function(k,i){var rw=Math.floor(i/cols),sh=rw==lr&&last?(cols-last)*(cw+g)/2:0,X=pad+(i%cols)*(cw+g)+sh,Y=top+rw*(ch+g),im=I[i+1],mx=X+cw/2;
      x.fillStyle='#fff';x.fillRect(X,Y,cw,ch);
      if(im)x.drawImage(im,X,Y,cw,cw);else{x.fillStyle='#C9DACF';x.fillRect(X,Y,cw,cw);txt(x,k.name.slice(-1),mx,Y+cw*.64,Math.round(cw*.4),SERIF,GREEN);}
      if(k.n)txt(x,k.n,mx,Y+cw+(big?50:42),big?38:32,SANS,INK,cw-16);
      txt(x,k.oth,mx,Y+cw+(k.n?(big?100:84):(big?76:64)),big?34:30,SANS,k.n?SOFT:INK,cw-16);
      var ry=Y+cw+(big?70:60)+zh;x.fillStyle=RED;x.fillRect(X,ry,cw,Y+ch-ry);
      txt(x,k.call,mx,ry+(big?88:76),big?84:68,SERIF,DK,cw-16);txt(x,k.read,mx,ry+(big?140:122),big?36:32,SANS,'#fff',cw-16);});
    foot(x,W,H);return c;});
}
/* 一個稱呼 */
function one(o){return font().then(function(){var W=1080,H=1080,m=mk(W,H),c=m[0],x=m[1];
  var g=o.big,t=o.oth;txt(x,o.who+'，'+o.lab,W/2,92,44,SANS,SOFT,W-100);
  x.font=SANS.replace('$',40);var q=x.measureText(t.l).width;x.font=SERIF.replace('$',88);var z=x.measureText(t.h).width,X=(W-q-24-z)/2;txt(x,t.l,X,206,40,SANS,SOFT,0,'left');txt(x,t.h,X+q+24,212,88,SERIF,INK,0,'left');
  x.fillStyle=RED;x.fillRect(90,250,W-180,620);txt(x,g.l,126,312,42,SANS,DK,0,'left');
  txt(x,g.h,W/2,600,g.h.length>3?210:g.h.length>2?270:350,SERIF,DK,W-230);
  txt(x,g.zy,W/2,g.tl?720:750,72,SANS,'#fff',W-240);if(g.tl)txt(x,g.tl,W/2,808,56,SANS,'#fff',W-240);
  txt(x,'親戚台語怎麼叫',W/2,965,50,SERIF,INK);foot(x,W,H-16);return c;});}
/* 整張稱呼表：rows=[[小標]|[誰,國語,台語漢字,注音]] */
function sheet(title,rows,nm){return font().then(function(){var W=1080,rh=86,hh=74,H=258+rows.reduce(function(a,r){return a+(r.length==1?hh:rh);},0)+90,m=mk(W,H),c=m[0],x=m[1],y=188;
  x.fillStyle=RED;x.fillRect(0,0,W,160);txt(x,title,W/2,110,76,SERIF,DK,W-80);
  [[nm?'誰':'關係',64],['國語',378],['台語',548]].forEach(function(a){txt(x,a[0],a[1],y+36,32,SANS,SOFT,0,'left');});txt(x,'注音',W-64,y+36,32,SANS,SOFT,0,'right');y+=58;
  var odd=0;rows.forEach(function(r){
    if(r.length==1){txt(x,r[0],56,y+52,38,SANS,GREEN,W-100,'left');y+=hh;odd=0;return;}
    x.fillStyle=odd++%2?'#F3F8F5':'#fff';x.fillRect(40,y,W-80,rh);
    txt(x,r[0],64,y+56,34,SANS,SOFT,304,'left');txt(x,r[1],378,y+57,40,SANS,INK,162,'left');txt(x,r[2],548,y+61,52,SERIF,'#9C171C',210,'left');txt(x,r[3],W-64,y+56,32,SANS,SOFT,246,'right');y+=rh;});
  foot(x,W,H-10,'各地叫法不太一樣，以自己家長輩的叫法為準。聽發音：'+URLT);return c;});}
/* 測驗成績 */
function score(o){return font().then(function(){var W=1080,H=1080,m=mk(W,H),c=m[0],x=m[1];
  dia(x,W/2,205,128,'親');txt(x,o.l+'稱呼考驗',W/2,420,76,SERIF,INK);
  txt(x,'我答對',W/2-330,612,56,SANS,INK);txt(x,o.n+'／'+o.all,W/2+10,640,180,SERIF,'#9C171C',480);txt(x,'題',W/2+320,612,56,SANS,INK);
  x.fillStyle=RED;x.fillRect(120,700,W-240,130);txt(x,o.title,W/2,787,60,SERIF,'#fff',W-300);
  txt(x,'「'+o.q+'」'+o.l+'怎麼叫？換你試試',W/2,920,46,SANS,INK,W-120);foot(x,W,H-22,URLT);return c;});}
/* 吉祥話：L=[[漢字,注音]]，sheep 畫一隻羊，pair 直排對聯 */
function sheep(x,cx,cy,k){x.save();x.translate(cx,cy);x.scale(k,k);
  x.fillStyle='#4A3A33';[[-52,58],[-22,66],[24,66],[54,58]].forEach(function(p){x.fillRect(p[0]-7,p[1],14,40);});
  x.fillStyle='#FFFDF6';[[0,0,62],[-58,8,42],[58,8,42],[-34,-38,42],[34,-38,42],[-30,42,40],[32,42,40],[78,-14,24],[0,-52,36]].forEach(function(c){x.beginPath();x.arc(c[0],c[1],c[2],0,7);x.fill();});
  x.fillStyle='#4A3A33';x.beginPath();x.ellipse(-92,-22,30,38,.25,0,7);x.fill();
  x.beginPath();x.ellipse(-60,-46,20,10,.5,0,7);x.fill();x.beginPath();x.ellipse(-126,-40,19,9,-.5,0,7);x.fill();
  x.fillStyle='#FFFDF6';[[-104,-62,17],[-84,-66,19],[-66,-58,14]].forEach(function(c){x.beginPath();x.arc(c[0],c[1],c[2],0,7);x.fill();});
  [[-103,-26],[-80,-22]].forEach(function(c){x.beginPath();x.arc(c[0],c[1],6.5,0,7);x.fill();});x.fillStyle='#1F2B25';[[-104,-25],[-81,-21]].forEach(function(c){x.beginPath();x.arc(c[0],c[1],3.4,0,7);x.fill();});
  x.strokeStyle='#F4A9A0';x.lineWidth=4;x.lineCap='round';x.beginPath();x.arc(-95,-8,8,.3,2.6);x.stroke();
  x.fillStyle=DK;x.fillRect(-46,14,92,10);x.beginPath();x.arc(0,30,13,0,7);x.fill();x.restore();}
function wish(o){return font().then(function(){var W=1080,H=1080,m=mk(W,H),c=m[0],x=m[1],L=o.L,n=L.length;
  x.fillStyle=RED;x.fillRect(0,0,W,H);x.strokeStyle=DK;x.lineWidth=5;x.strokeRect(34,34,W-68,H-68);x.lineWidth=2;x.strokeRect(48,48,W-96,H-96);
  if(o.pair){L.forEach(function(l,i){var X=i?150:W-150-190,k=l[0].length,s=Math.min(104,730/k);x.fillStyle=WALL;x.fillRect(X,96,190,760);x.fillStyle=RED;x.fillRect(X+8,104,174,744);l[0].split('').forEach(function(ch,j){txt(x,ch,X+95,104+(744-k*s)/2+s*(j+.86),Math.round(s*.92),SERIF,DK);});});
    x.save();x.translate(W/2,476);txt(x,'台',0,-110,92,SERIF,'#fff');txt(x,'語',0,-6,92,SERIF,'#fff');txt(x,'春',0,98,92,SERIF,'#fff');txt(x,'聯',0,202,92,SERIF,'#fff');x.restore();
    L.forEach(function(l,i){txt(x,l[0]+'　'+l[1],W/2,908+i*46,34,SANS,'#fff',W-150);});}
  else{var top=o.sheep?96:140,hh=o.sheep?600:720,rh=hh/n,mx=Math.max.apply(null,L.map(function(l){return l[0].length;})),fs=Math.min(n>3?92:n>2?108:n>1?142:210,(W-170)/mx);
    L.forEach(function(l,i){var y=top+rh*i+rh/2;txt(x,l[0],W/2,y+fs*.22,Math.floor(fs),SERIF,DK,W-150);txt(x,l[1],W/2,y+fs*.22+Math.max(46,fs*.42),Math.max(32,Math.floor(fs*.3)),SANS,'#fff',W-150);});
    txt(x,o.zh,W/2,top+hh+56,40,SANS,'#FFDCD2',W-150);if(o.sheep)sheep(x,W/2+20,880,1.05);}
  txt(x,'聽台語發音：'+URLT,W/2,H-64,27,SANS,'#fff',W-160);return c;});}
return{wish:wish,wall:wall,one:one,sheet:sheet,score:score};
})();
