/* 認字：PP-OCRv6 small（Apache-2.0，PaddlePaddle／RapidOCR），在手機裡跑。這支只管「圖 → 一行一行的字和位置」。
   瀏覽器的 worker 和 node 測試共用。圖是 {d:RGBA, w, h}。 */
(function(root){
function OCR(ort,det,rec,chars){this.o=ort;this.det=det;this.rec=rec;this.ch=chars}
/* 縮小成偵測用的大小，順便平均，字才不會斷掉 */
function shrink(im,W,H){var o=new Float32Array(W*H*3),kx=im.w/W,ky=im.h/H,n=Math.max(1,Math.min(4,Math.round(Math.max(kx,ky)))),d=im.d;for(var y=0;y<H;y++)for(var x=0;x<W;x++){var r=0,g=0,b=0;for(var j=0;j<n;j++){var sy=Math.min(im.h-1,((y+(j+.5)/n)*ky)|0)*im.w;for(var i=0;i<n;i++){var p=(sy+Math.min(im.w-1,((x+(i+.5)/n)*kx)|0))*4;r+=d[p];g+=d[p+1];b+=d[p+2]}}var k=y*W+x,q=n*n*127.5;o[k]=b/q-1;o[W*H+k]=g/q-1;o[2*W*H+k]=r/q-1}return o}
function hull(p){p.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});function half(a){var h=[];a.forEach(function(q){while(h.length>1){var m=h[h.length-2],n=h[h.length-1];if((n[0]-m[0])*(q[1]-m[1])-(n[1]-m[1])*(q[0]-m[0])<=0)h.pop();else break}h.push(q)});h.pop();return h}return half(p).concat(half(p.reverse()))}
/* 最小外框：中心、方向、長寬 */
function rect(h){var best=null,n=h.length;for(var i=0;i<n;i++){var a=h[i],b=h[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;var u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;h.forEach(function(p){var s=p[0]*u+p[1]*v,t=-p[0]*v+p[1]*u;if(s<x0)x0=s;if(s>x1)x1=s;if(t<y0)y0=t;if(t>y1)y1=t});var A=(x1-x0)*(y1-y0);if(!best||A<best.A){var cx=(x0+x1)/2,cy=(y0+y1)/2;best={A:A,x:cx*u-cy*v,y:cx*v+cy*u,u:u,v:v,w:x1-x0,h:y1-y0}}}
 if(!best)return null;/* u 永遠是比較水平、往右的那個方向 */if(Math.abs(best.u)<Math.abs(best.v)){var t=best.u;best.u=-best.v;best.v=t;t=best.w;best.w=best.h;best.h=t}if(best.u<0){best.u=-best.u;best.v=-best.v}return best}
function boxes(P,W,H,sx,sy){var B=new Uint8Array(W*H),i,out=[],st=[];for(i=0;i<W*H;i++)B[i]=P[i]>.3?1:0;
 for(i=0;i<W*H;i++){if(B[i]!==1)continue;B[i]=2;st.push(i);var n=0,s=0,L={},Rr={};while(st.length){var q=st.pop(),x=q%W,y=(q/W)|0;n++;s+=P[q];if(L[y]===undefined||x<L[y])L[y]=x;if(Rr[y]===undefined||x>Rr[y])Rr[y]=x;
   for(var j=-1;j<=1;j++)for(var k=-1;k<=1;k++){var X=x+k,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;var z=Y*W+X;if(B[z]===1){B[z]=2;st.push(z)}}}
  if(n<12||s/n<.5)continue;var p=[];for(var yy in L){yy=+yy;p.push([L[yy]*sx,yy*sy],[(Rr[yy]+1)*sx,yy*sy],[L[yy]*sx,(yy+1)*sy],[(Rr[yy]+1)*sx,(yy+1)*sy])}
  var r=rect(hull(p));if(!r||Math.min(r.w,r.h)<4)continue;var d=r.w*r.h*1.6/(2*(r.w+r.h));r.w+=2*d;r.h+=2*d;r.s=s/n;out.push(r)}
 return out}
function crop(im,b,turn){var hh=48,ux=b.u,uy=b.v,vx=-b.v,vy=b.u,w=b.w,h=b.h;if(turn){/* 直的：轉成橫的 */var t=ux,s=uy;ux=vx;uy=vy;vx=-t;vy=-s;w=b.h;h=b.w}
 var ww=Math.max(24,Math.min(1800,Math.round(hh*w/h))),o=new Float32Array(3*hh*ww),n=hh*ww,d=im.d,W=im.w,H=im.h;for(var y=0;y<hh;y++)for(var x=0;x<ww;x++){var a=((x+.5)/ww-.5)*w,c=((y+.5)/hh-.5)*h,X=b.x+a*ux+c*vx-.5,Y=b.y+a*uy+c*vy-.5;X=Math.max(0,Math.min(W-1.001,X));Y=Math.max(0,Math.min(H-1.001,Y));var x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,p=(y0*W+x0)*4,q=p+W*4,x1=x0+1<W?4:0;if(y0+1>=H)q=p;for(var k=0;k<3;k++){var v=(d[p+k]*(1-fx)+d[p+x1+k]*fx)*(1-fy)+(d[q+k]*(1-fx)+d[q+x1+k]*fx)*fy;o[(2-k)*n+y*ww+x]=v/127.5-1}}
 return{t:o,w:ww}}
OCR.prototype.find=async function(im,side){var k=Math.min(1,side/Math.max(im.w,im.h)),W=Math.max(32,Math.round(im.w*k/32)*32),H=Math.max(32,Math.round(im.h*k/32)*32),T=new this.o.Tensor('float32',shrink(im,W,H),[1,3,H,W]),f={};f[this.det.inputNames[0]]=T;var r=await this.det.run(f),P=r[this.det.outputNames[0]].data;return boxes(P,W,H,im.w/W,im.h/H)};
OCR.prototype.line=async function(im,b,turn){var c=crop(im,b,turn),f={};f[this.rec.inputNames[0]]=new this.o.Tensor('float32',c.t,[1,3,48,c.w]);var r=(await this.rec.run(f))[this.rec.outputNames[0]],T=r.dims[1],C=r.dims[2],D=r.data,s='',p=0,n=0,last=0;for(var t=0;t<T;t++){var m=0,mv=-1e9,o=t*C;for(var i=0;i<C;i++)if(D[o+i]>mv){mv=D[o+i];m=i}if(m&&m!==last){s+=m-1<this.ch.length?this.ch[m-1]:' ';p+=mv;n++}last=m}return{t:s,p:n?p/n:0}};
function rot(im){var o=new Uint8ClampedArray(im.d.length),a=new Uint32Array(im.d.buffer,im.d.byteOffset,im.w*im.h),b=new Uint32Array(o.buffer),w=im.h,h=im.w;for(var y=0;y<im.h;y++)for(var x=0;x<im.w;x++)b[x*w+(w-1-y)]=a[y*im.w+x];return{d:o,w:w,h:h}}
/* 整張：找字 → 方向不對就轉 → 一行一行認。tell(幾行, 共幾行) */
OCR.prototype.read=async function(im,side,tell){var me=this,b=await me.find(im,side),turned=0;function tall(l){var t=0,a=0;l.forEach(function(r){var L=Math.max(r.w,r.h);if(L<2*Math.min(r.w,r.h))return;a+=L;if(r.h>r.w)t+=L});return a?t/a:0}
 if(tall(b)>.6){im=rot(im);turned=1;b=await me.find(im,side)}
 b.sort(function(p,q){return p.y-q.y});var big=b.slice().sort(function(p,q){return q.w*q.h-p.w*p.h}).slice(0,3),sc=0;for(var i=0;i<big.length;i++)sc+=(await me.line(im,big[i],false)).p/big.length;
 /* 上下顛倒 */if(big.length&&sc<.72){var i2=rot(rot(im)),s2=0;for(i=0;i<big.length;i++){var g=big[i];s2+=(await me.line(i2,{x:im.w-g.x,y:im.h-g.y,u:g.u,v:g.v,w:g.w,h:g.h},false)).p/big.length}if(s2>sc+.08){im=i2;turned+=2;b=b.map(function(g){return{x:im.w-g.x,y:im.h-g.y,u:g.u,v:g.v,w:g.w,h:g.h}}).sort(function(p,q){return p.y-q.y})}}
 b=b.slice(0,140);var out=[];for(i=0;i<b.length;i++){var r=await me.line(im,b[i],b[i].h>b[i].w*1.8);if(r.t.trim()&&r.p>.5)out.push({t:r.t.trim(),p:r.p,x:b[i].x,y:b[i].y,w:b[i].w,h:b[i].h,u:b[i].u,v:b[i].v});if(tell)tell(i+1,b.length)}
 return{lines:out,w:im.w,h:im.h,turned:turned}};
root.EYE=OCR;if(typeof module!=='undefined')module.exports=OCR})(typeof self!=='undefined'?self:globalThis);
