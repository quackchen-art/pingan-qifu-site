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
  var K=L.slice(0,12),n=K.length,cols=n==1?1:n<=4?2:3,big=cols<3,W=1080,g=28,pad=cols==1?230:48,cw=(W-pad*2-g*(cols-1))/cols,ch=cw+(big?230:200),top=212,H=top+Math.ceil(n/cols)*(ch+g)+60;
  return Promise.all([font()].concat(K.map(function(k){return img(k.img);}))).then(function(I){
    var m=mk(W,H),c=m[0],x=m[1];x.fillStyle=RED;x.fillRect(0,0,W,172);txt(x,title,W/2,118,88,SERIF,DK,W-80);
    var last=n%cols,lr=Math.ceil(n/cols)-1;
    K.forEach(function(k,i){var rw=Math.floor(i/cols),sh=rw==lr&&last?(cols-last)*(cw+g)/2:0,X=pad+(i%cols)*(cw+g)+sh,Y=top+rw*(ch+g),im=I[i+1],mx=X+cw/2;
      x.fillStyle='#fff';x.fillRect(X,Y,cw,ch);
      if(im)x.drawImage(im,X,Y,cw,cw);else{x.fillStyle='#C9DACF';x.fillRect(X,Y,cw,cw);txt(x,k.name.slice(-1),mx,Y+cw*.64,Math.round(cw*.4),SERIF,GREEN);}
      txt(x,k.name,mx,Y+cw+(big?50:42),big?38:32,SANS,INK,cw-16);
      var ry=Y+cw+(big?70:60);x.fillStyle=RED;x.fillRect(X,ry,cw,Y+ch-ry);
      txt(x,k.call,mx,ry+(big?88:76),big?84:68,SERIF,DK,cw-16);txt(x,k.read,mx,ry+(big?140:122),big?36:32,SANS,'#fff',cw-16);});
    foot(x,W,H);return c;});
}
/* 一個稱呼 */
function one(o){return font().then(function(){var W=1080,H=1080,m=mk(W,H),c=m[0],x=m[1];
  txt(x,o.who,W/2,130,58,SANS,INK,W-100);txt(x,o.lab,W/2,200,38,SANS,SOFT,W-100);
  x.fillStyle=RED;x.fillRect(90,250,W-180,620);
  txt(x,o.han,W/2,590,o.han.length>3?210:o.han.length>2?270:350,SERIF,DK,W-230);
  txt(x,o.zy,W/2,710,72,SANS,'#fff',W-240);txt(x,o.tl,W/2,800,56,SANS,'#fff',W-240);
  txt(x,'親戚台語怎麼叫',W/2,965,50,SERIF,INK);foot(x,W,H-16);return c;});}
/* 整張稱呼表：rows=[[小標]|[誰,漢字,注音]] */
function sheet(title,rows){return font().then(function(){var W=1080,rh=86,hh=74,H=200+rows.reduce(function(a,r){return a+(r.length==1?hh:rh);},0)+90,m=mk(W,H),c=m[0],x=m[1],y=188;
  x.fillStyle=RED;x.fillRect(0,0,W,160);txt(x,title,W/2,110,76,SERIF,DK,W-80);
  var odd=0;rows.forEach(function(r){
    if(r.length==1){txt(x,r[0],56,y+52,38,SANS,GREEN,W-100,'left');y+=hh;odd=0;return;}
    x.fillStyle=odd++%2?'#F3F8F5':'#fff';x.fillRect(40,y,W-80,rh);
    txt(x,r[0],64,y+56,36,SANS,INK,410,'left');txt(x,r[1],500,y+61,54,SERIF,'#9C171C',250,'left');txt(x,r[2],W-64,y+56,34,SANS,SOFT,270,'right');y+=rh;});
  foot(x,W,H-10,'各地叫法不太一樣，以自己家長輩的叫法為準。聽發音：'+URLT);return c;});}
/* 測驗成績 */
function score(o){return font().then(function(){var W=1080,H=1080,m=mk(W,H),c=m[0],x=m[1];
  dia(x,W/2,205,128,'親');txt(x,'台語親戚考驗',W/2,420,76,SERIF,INK);
  txt(x,'我答對',W/2-330,612,56,SANS,INK);txt(x,o.n+'／'+o.all,W/2+10,640,180,SERIF,'#9C171C',480);txt(x,'題',W/2+320,612,56,SANS,INK);
  x.fillStyle=RED;x.fillRect(120,700,W-240,130);txt(x,o.title,W/2,787,60,SERIF,'#fff',W-300);
  txt(x,'「'+o.q+'」台語怎麼叫？換你試試',W/2,920,46,SANS,INK,W-120);foot(x,W,H-22,URLT);return c;});}
return{wall:wall,one:one,sheet:sheet,score:score};
})();
