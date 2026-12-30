/* 不用做記號：記住開始畫的那一刻畫面上的紋路（紙邊、桌面、畫過的線），之後手機或紙被碰歪，算出歪了多少，把圖移回去。
   看不準就維持原樣，絕不亂跳。只看灰階，不存、不傳。 */
window.FLOW=(function(){
var N=6,P=2*N+1;
function soft(g,w,h){var o=new Uint8Array(w*h),x,y,i;o.set(g);for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){i=y*w+x;o[i]=(g[i]*4+(g[i-1]+g[i+1]+g[i-w]+g[i+w])*2+g[i-w-1]+g[i-w+1]+g[i+w-1]+g[i+w+1])>>4}return o}
function quarter(g,w,h){var a=w>>2,b=h>>2,o=new Uint8Array(a*b);for(var y=0;y<b;y++)for(var x=0;x<a;x++){var s=0;for(var j=0;j<4;j++)for(var i=0;i<4;i++)s+=g[(y*4+j)*w+x*4+i];o[y*a+x]=s>>4}return{g:o,w:a,h:b}}
/* 好認的點：兩個方向都有變化的地方；每一小格最多一個，才不會全擠在一起 */
function corners(g,w,h,cell,most,edge){var A=[],x,y,C={};for(y=edge;y<h-edge;y+=1)for(x=edge;x<w-edge;x+=1){if((x+y)&1)continue;var xx=0,yy=0,xy=0;for(var j=-2;j<=2;j+=2)for(var i=-2;i<=2;i+=2){var q=(y+j)*w+x+i,a=g[q+1]-g[q-1],b=g[q+w]-g[q-w];xx+=a*a;yy+=b*b;xy+=a*b}var t=(xx+yy)/2,e=t-Math.sqrt((xx-yy)*(xx-yy)/4+xy*xy);if(e<260)continue;var k=((y/cell)|0)*1000+((x/cell)|0);if(!C[k]||C[k][2]<e)C[k]=[x,y,e]}
 for(var k2 in C)A.push(C[k2]);return A.sort(function(a,b){return b[2]-a[2]}).slice(0,most)}
/* 圖底下那張紙：從圖的中心往外，亮度差不多又連在一起的一塊 */
function paper(g,w,h,cx,cy){var a=w>>2,b=h>>2,q=quarter(g,w,h).g,seed=[],R=Math.max(3,Math.min(a,b)/9|0),x,y;cx=cx/4|0;cy=cy/4|0;for(y=-R;y<=R;y++)for(x=-R;x<=R;x++){var X=cx+x,Y=cy+y;if(X>=0&&Y>=0&&X<a&&Y<b)seed.push(q[Y*a+X])}if(!seed.length)return null;seed.sort(function(m,n){return m-n});var m=seed[seed.length*.6|0];if(m<70)return null;
 var B=new Uint8Array(a*b),st=[],n=0;for(y=-R;y<=R;y++)for(x=-R;x<=R;x++){var i=(cy+y)*a+cx+x;if(cx+x>=0&&cx+x<a&&cy+y>=0&&cy+y<b&&q[i]>m*.8&&!B[i]){B[i]=1;st.push(i)}}
 while(st.length){var p=st.pop(),px=p%a;n++;[px>0?p-1:-1,px<a-1?p+1:-1,p-a,p+a].forEach(function(z){if(z>=0&&z<a*b&&!B[z]&&q[z]>m*.68&&Math.abs(q[z]-q[p])<26){B[z]=1;st.push(z)}})}
 if(n<a*b*.08||n>a*b*.93)return null;
 /* 填滿紙上畫的線：左右、上下都被紙包住就算紙 */var F=new Uint8Array(a*b),r,l;for(y=0;y<b;y++){l=-1;r=-1;for(x=0;x<a;x++)if(B[y*a+x]){if(l<0)l=x;r=x}if(l>=0)for(x=Math.max(0,l-1);x<=Math.min(a-1,r+1);x++)F[y*a+x]=1}for(x=0;x<a;x++){l=-1;r=-1;for(y=0;y<b;y++)if(B[y*a+x]){if(l<0)l=y;r=y}for(y=0;y<b;y++)if(l<0||y<l-1||y>r+1)F[y*a+x]=0}
 return function(x,y){var X=x>>2,Y=y>>2;return X>=0&&Y>=0&&X<a&&Y<b&&F[Y*a+X]===1}}
function ref(g0,w,h,cx,cy){var g=soft(g0,w,h),q=quarter(g,w,h),on=paper(g,w,h,cx,cy),c=corners(g,w,h,17,100,N+4).map(function(p){return[p[0],p[1],on&&on(p[0],p[1])?1:0]});return{g:g,w:w,h:h,q:q,pt:c,qt:corners(q.g,q.w,q.h,7,90,7),np:c.filter(function(p){return p[2]}).length}}
function ap(h,x,y){var w=h[6]*x+h[7]*y+h[8];return[(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w]}
/* 在新畫面裡找同一小塊紋路。先照目前估的角度把樣子轉好再比。 */
var pa=new Float32Array(P*P);
function match(rg,w,h,cg,H,p,rad,need){var c=ap(H,p[0],p[1]),e=.5,a=ap(H,p[0]+e,p[1]),b=ap(H,p[0],p[1]+e),ax=(a[0]-c[0])/e,ay=(a[1]-c[1])/e,bx=(b[0]-c[0])/e,by=(b[1]-c[1])/e,d=ax*by-bx*ay;if(Math.abs(d)<.2||c[0]<N+rad+2||c[1]<N+rad+2||c[0]>w-N-rad-3||c[1]>h-N-rad-3)return null;var ia=by/d,ib=-bx/d,ic=-ay/d,id=ax/d,X=Math.round(c[0]),Y=Math.round(c[1]),fx=X-c[0],fy=Y-c[1],m=0,s=0,i,j,k=0;
 for(j=-N;j<=N;j++)for(i=-N;i<=N;i++){var u=i+fx,v=j+fy,rx=p[0]+ia*u+ib*v,ry=p[1]+ic*u+id*v,x0=rx|0,y0=ry|0;if(x0<0||y0<0||x0>=w-1||y0>=h-1)return null;var tx=rx-x0,ty=ry-y0,q=y0*w+x0,z=(rg[q]*(1-tx)+rg[q+1]*tx)*(1-ty)+(rg[q+w]*(1-tx)+rg[q+w+1]*tx)*ty;pa[k++]=z;m+=z}
 m/=k;for(i=0;i<k;i++){pa[i]-=m;s+=pa[i]*pa[i]}if(s<k*6)return null;s=Math.sqrt(s);
 var best=-1,bi=0,bj=0,W=2*rad+1,S=new Float32Array(W*W);
 for(j=-rad;j<=rad;j++)for(i=-rad;i<=rad;i++){var M=0,Q=0,C=0;k=0;for(var y=-N;y<=N;y++){var o=(Y+j+y)*w+X+i-N;for(var x=0;x<P;x++){var t=cg[o+x];M+=t;Q+=t*t;C+=t*pa[k++]}}var vv=Q-M*M/k,r=vv>k*4?C/(s*Math.sqrt(vv)):-1;S[(j+rad)*W+i+rad]=r;if(r>best){best=r;bi=i;bj=j}}
 if(best<need||Math.abs(bi)===rad||Math.abs(bj)===rad)return null;var z0=(bj+rad)*W+bi+rad,l=S[z0-1],rr=S[z0+1],up=S[z0-W],dn=S[z0+W],ex=l+rr-2*best,ey=up+dn-2*best;return[p[0],p[1],X+bi+(ex<0?(l-rr)/(2*ex):0),Y+bj+(ey<0?(up-dn)/(2*ey):0),p[2]]}
var sd=1;function rnd(){return(sd=(sd*16807)%2147483647)/2147483647}
function simOf(a,b){var x=b[0]-a[0],y=b[1]-a[1],u=b[2]-a[2],v=b[3]-a[3],d=x*x+y*y;if(d<400)return null;var c=(x*u+y*v)/d,s=(x*v-y*u)/d,k=Math.hypot(c,s);return k<.65||k>1.55?null:[c,-s,a[2]-c*a[0]+s*a[1],s,c,a[3]-s*a[0]-c*a[1],0,0,1]}
function ins(m,H,t){return m.filter(function(q){var p=ap(H,q[0],q[1]);return Math.hypot(p[0]-q[2],p[1]-q[3])<t})}
function fitSim(m){var n=m.length,a=0,b=0,u=0,v=0;m.forEach(function(q){a+=q[0];b+=q[1];u+=q[2];v+=q[3]});a/=n;b/=n;u/=n;v/=n;var c=0,s=0,d=0;m.forEach(function(q){var x=q[0]-a,y=q[1]-b,p=q[2]-u,r=q[3]-v;c+=x*p+y*r;s+=x*r-y*p;d+=x*x+y*y});c/=d;s/=d;return[c,-s,u-c*a+s*b,s,c,v-s*a-c*b,0,0,1]}
function fitH(m){var A=[],i,j,k,K=200;for(i=0;i<8;i++)A.push(new Float64Array(9));m.forEach(function(q){var x=q[0]/K-1,y=q[1]/K-1,u=q[2]/K-1,v=q[3]/K-1;[[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]].forEach(function(r){for(i=0;i<8;i++)for(j=0;j<9;j++)A[i][j]+=r[i]*r[j]})});
 for(i=0;i<8;i++){var p=i;for(j=i+1;j<8;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;if(Math.abs(A[p][i])<1e-7)return null;var t=A[i];A[i]=A[p];A[p]=t;for(j=0;j<8;j++)if(j!==i){var f=A[j][i]/A[i][i];for(k=i;k<9;k++)A[j][k]-=f*A[i][k]}}
 var h=A.map(function(r,i){return r[8]/r[i]}).concat(1);/* 換回原本的座標 */var L=[K,0,K,0,K,K,0,0,1],R=[1/K,0,-1,0,1/K,-1,0,0,1];return mul(mul(L,h),R)}
function mul(a,b){var o=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);for(i=0;i<9;i++)o[i]/=o[8]||1;return o}
function vote(m,t,it){var B=null,n=0;if(m.length<2)return null;for(var i=0;i<it;i++){var H=simOf(m[rnd()*m.length|0],m[rnd()*m.length|0]);if(!H)continue;var k=0;for(var j=0;j<m.length;j++){var q=m[j],x=H[0]*q[0]+H[1]*q[1]+H[2]-q[2],y=H[3]*q[0]+H[4]*q[1]+H[5]-q[3];if(x*x+y*y<t*t)k++}if(k>n){n=k;B=H}}return B&&{H:B,n:n}}
function solve(m,w,h,least,share,rich){var v=vote(m,3.2,140);if(!v||v.n<least||v.n<m.length*share)return null;var a=ins(m,v.H,3.2),H=fitSim(a);a=ins(m,H,2.6);if(a.length<least)return null;H=fitSim(a);
 var x=a.map(function(q){return q[0]}),y=a.map(function(q){return q[1]}),X=Math.max.apply(0,x)-Math.min.apply(0,x),Y=Math.max.apply(0,y)-Math.min.apply(0,y);if(X<w*.09||Y<h*.05)return null;
 if(a.length>=rich&&X>w*.5&&Y>h*.45){var b=ins(m,H,5),G=fitH(b);if(G){b=ins(m,G,2);if(b.length>=18){G=fitH(b);if(G&&sane(G,H,w,h)&&ins(m,G,1.6).length>=ins(m,H,1.6).length)return{H:G,n:b.length}}}}
 return{H:H,n:a.length}}
/* 透視修正只能是小小的差別，差太多就是算錯 */
function sane(G,H,w,h){return[[0,0],[w,0],[w,h],[0,h]].every(function(p){var a=ap(G,p[0],p[1]),b=ap(H,p[0],p[1]);return Math.hypot(a[0]-b[0],a[1]-b[1])<w*.14})}
function near(R,g,H){var rad=6,m=[];R.pt.forEach(function(p){var q=match(R.g,R.w,R.h,g,H,p,rad,.8);if(q)m.push(q)});var on=m.filter(function(q){return q[4]}),r=null;
 /* 紙上的點夠多就聽紙的：手把紙推歪時，桌子沒動，圖要跟紙走 */if(on.length>=8){r=solve(on,R.w,R.h,8,.5,18);if(r)r.by='paper'}
 if(!r&&m.length>=10){r=solve(m,R.w,R.h,10,.45,30);if(r)r.by='all'}return r}
/* 回傳新的位置；null＝看不準，維持原樣 */
function track(R,g0,H,far){var g=soft(g0,R.w,R.h),r=near(R,g,H);if(r){var a=ap(H,R.w/2,R.h/2),b=ap(r.H,R.w/2,R.h/2);return Math.hypot(a[0]-b[0],a[1]-b[1])<2?r:near(R,g,r.H)||r}if(!far)return null;
 var q=quarter(g,R.w,R.h),S=[4,0,1.5,0,4,1.5,0,0,1],I=[.25,0,-.375,0,.25,-.375,0,0,1],Hq=mul(mul(I,H),S),best=null;[0,.12,-.12,.26,-.26].forEach(function(a){var c=ap(Hq,q.w/2,q.h/2),C=Math.cos(a),s=Math.sin(a),T=[C,-s,c[0]-C*c[0]+s*c[1],s,C,c[1]-s*c[0]-C*c[1],0,0,1],G=mul(T,Hq),m=[];R.qt.forEach(function(p){var k=match(R.q.g,q.w,q.h,q.g,G,p,11,.8);if(k)m.push(k)});var v=vote(m,1.8,160);if(v&&v.n>=8&&(!best||v.n>best.n)){best={H:fitSim(ins(m,v.H,1.8)),n:v.n}}});
 if(!best)return null;var F=mul(mul(S,best.H),I);r=near(R,g,F);if(!r)return null;return near(R,g,r.H)||r}
return{ref:ref,track:track,ap:ap,mul:mul,paper:paper}})();
