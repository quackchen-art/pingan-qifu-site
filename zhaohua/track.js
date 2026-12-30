/* 紙角的四個黑點：找到它們，圖就黏在紙上；手機或紙被碰歪，圖自己對回來。只看畫面的灰階，不存、不傳。 */
window.TRACK=(function(){
/* 四點對四點的透視轉換，回傳 3×3（一維 9 個） */
function homo(a,b){var M=[],i,j,k;for(i=0;i<4;i++){var x=a[i][0],y=a[i][1],u=b[i][0],v=b[i][1];M.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
 for(i=0;i<8;i++){var p=i;for(j=i+1;j<8;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;if(Math.abs(M[p][i])<1e-9)return null;var t=M[i];M[i]=M[p];M[p]=t;for(j=0;j<8;j++)if(j!==i){var f=M[j][i]/M[i][i];if(f)for(k=i;k<9;k++)M[j][k]-=f*M[i][k]}}
 return M.map(function(r,i){return r[8]/r[i]}).concat(1)}
function ap(h,p){var w=h[6]*p[0]+h[7]*p[1]+h[8];return[(h[0]*p[0]+h[1]*p[1]+h[2])/w,(h[3]*p[0]+h[4]*p[1]+h[5])/w]}
function mul(a,b){var o=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o}
function css(h){return 'matrix3d('+[h[0],h[3],0,h[6],h[1],h[4],0,h[7],0,0,1,0,h[2],h[5],0,h[8]].join(',')+')'}
/* 找實心黑圓點。g 灰階、box 只看這一塊。用積分影像算附近的平均亮度，光線不均也找得到。 */
function blobs(g,w,h,box){var x0=box?Math.max(0,box[0]|0):0,y0=box?Math.max(0,box[1]|0):0,x1=box?Math.min(w,Math.ceil(box[2])):w,y1=box?Math.min(h,Math.ceil(box[3])):h,W=x1-x0,H=y1-y0,x,y,i;if(W<6||H<6)return[];
 var I=new Float64Array((W+1)*(H+1));for(y=0;y<H;y++){var s=0;for(x=0;x<W;x++){s+=g[(y+y0)*w+x+x0];I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s}}
 var R=Math.max(10,Math.round(Math.min(w,h)/11)),B=new Uint8Array(W*H);
 for(y=0;y<H;y++)for(x=0;x<W;x++){var a=Math.max(0,x-R),b=Math.min(W,x+R+1),c=Math.max(0,y-R),d=Math.min(H,y+R+1),m=(I[d*(W+1)+b]-I[c*(W+1)+b]-I[d*(W+1)+a]+I[c*(W+1)+a])/((b-a)*(d-c));if(m>45&&g[(y+y0)*w+x+x0]<m*.62)B[y*W+x]=1}
 var out=[],st=[],most=w*h/100,least=Math.max(9,w*h/14000);
 for(i=0;i<W*H;i++){if(B[i]!==1)continue;B[i]=2;st.push(i);var n=0,sx=0,sy=0,sw=0,ux=0,uy=0,xx=0,yy=0,xy=0,l=W,r=0,t=H,o=0;while(st.length){var q=st.pop(),qx=q%W,qy=(q/W)|0,wt=256-g[(qy+y0)*w+qx+x0];n++;ux+=qx;uy+=qy;xx+=qx*qx;yy+=qy*qy;xy+=qx*qy;sx+=qx*wt;sy+=qy*wt;sw+=wt;if(qx<l)l=qx;if(qx>r)r=qx;if(qy<t)t=qy;if(qy>o)o=qy;
   if(qx>0&&B[q-1]===1){B[q-1]=2;st.push(q-1)}if(qx<W-1&&B[q+1]===1){B[q+1]=2;st.push(q+1)}if(qy>0&&B[q-W]===1){B[q-W]=2;st.push(q-W)}if(qy<H-1&&B[q+W]===1){B[q+W]=2;st.push(q+W)}}
  var bw=r-l+1,bh=o-t+1,as=bw/bh;if(n<least||n>most||as<.45||as>2.2||n/(bw*bh)<.6||l===0&&x0===0||t===0&&y0===0||r===W-1&&x1===w||o===H-1&&y1===h)continue;/* 實心的圓或橢圓：面積和伸展的程度要對得上，線條交叉的地方不會剛好這樣 */ux/=n;uy/=n;xx=xx/n-ux*ux+1/12;yy=yy/n-uy*uy+1/12;xy=xy/n-ux*uy;var dt=xx*yy-xy*xy,tr=xx+yy,df=Math.sqrt(Math.max(0,tr*tr/4-dt));if(dt<=0||n/(4*Math.PI*Math.sqrt(dt))<.93||(tr/2-df)/(tr/2+df)<.2)continue;out.push([sx/sw+x0+.5,sy/sw+y0+.5,n])}
 return out}
function order(q){var cx=0,cy=0;q.forEach(function(p){cx+=p[0]/4;cy+=p[1]/4});q=q.slice().sort(function(a,b){return Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx)});var k=0,m=1e9;q.forEach(function(p,i){if(p[0]+p[1]<m){m=p[0]+p[1];k=i}});return q.slice(k).concat(q.slice(0,k))}
function area(q){var s=0;for(var i=0;i<4;i++){var a=q[i],b=q[(i+1)%4];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function convex(q){for(var i=0;i<4;i++){var a=q[i],b=q[(i+1)%4],c=q[(i+2)%4];if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<=0)return false}return true}
/* 整張找一次：挑四個大小差不多、圍起來最大、最像一張紙的 */
function find(g,w,h){var b=blobs(g,w,h).sort(function(p,q){return q[2]-p[2]}).slice(0,14),best=null,bs=0;
 for(var i=0;i<b.length;i++)for(var j=i+1;j<b.length;j++)for(var k=j+1;k<b.length;k++)for(var l=k+1;l<b.length;l++){var s=[b[i],b[j],b[k],b[l]],mx=s[0][2],mn=s[3][2];if(mx>mn*4)continue;var q=order(s);if(!convex(q))continue;var a=area(q);if(a<w*h*.05)continue;
  var e=[0,1,2,3].map(function(t){var u=q[t],v=q[(t+1)%4];return Math.hypot(u[0]-v[0],u[1]-v[1])}),r1=Math.min(e[0],e[2])/Math.max(e[0],e[2]),r2=Math.min(e[1],e[3])/Math.max(e[1],e[3]);if(r1<.45||r2<.45)continue;var sc=a*r1*r2*Math.sqrt(mn/mx);if(sc>bs){bs=sc;best=q}}
 return best}
/* 每一格：在上一次的位置附近找。手遮住一兩個點，用看得到的推算；遮太多就維持原樣。 */
function step(g,w,h,last,rad){var got=[],n=0,i;for(i=0;i<4;i++){var p=last[i],r=rad||Math.min(w,h)/9,c=blobs(g,w,h,[p[0]-r*1.5,p[1]-r*1.5,p[0]+r*1.5,p[1]+r*1.5]).filter(function(b){return Math.hypot(b[0]-p[0],b[1]-p[1])<r&&b[2]>p[2]*.4&&b[2]<p[2]*2.5}).sort(function(a,b){return Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1])})[0];got.push(c||null);if(c)n++}
 if(n<2)return{n:n,q:last};
 var ix=[0,1,2,3].filter(function(i){return got[i]}),q;
 if(n===4)q=got;else{var f=n===3?aff(ix.map(function(i){return last[i]}),ix.map(function(i){return got[i]})):sim(last[ix[0]],last[ix[1]],got[ix[0]],got[ix[1]]);if(!f)return{n:n,q:last};q=got.map(function(p,i){if(p)return p;var z=f(last[i]);return[z[0],z[1],last[i][2]]})}
 /* 四個點不可能一格就變形；變形太多是認錯 */
 var A=area(last),B=area(q);if(!convex(q)||B<A*.6||B>A*1.65)return{n:0,q:last};
 for(i=0;i<4;i++){var j=(i+1)%4,d0=Math.hypot(last[i][0]-last[j][0],last[i][1]-last[j][1]),d1=Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1]);if(d1<d0*.72||d1>d0*1.4)return{n:0,q:last}}
 return{n:n,q:q.map(function(p,i){return[p[0],p[1],last[i][2]*.9+p[2]*.1]})}}
function aff(a,b){var d=(a[1][0]-a[0][0])*(a[2][1]-a[0][1])-(a[2][0]-a[0][0])*(a[1][1]-a[0][1]);if(Math.abs(d)<1)return null;return function(p){var s=((p[0]-a[0][0])*(a[2][1]-a[0][1])-(a[2][0]-a[0][0])*(p[1]-a[0][1]))/d,t=((a[1][0]-a[0][0])*(p[1]-a[0][1])-(p[0]-a[0][0])*(a[1][1]-a[0][1]))/d;return[0,1].map(function(k){return b[0][k]+s*(b[1][k]-b[0][k])+t*(b[2][k]-b[0][k])})}}
function sim(a0,a1,b0,b1){var x=a1[0]-a0[0],y=a1[1]-a0[1],u=b1[0]-b0[0],v=b1[1]-b0[1],d=x*x+y*y;if(d<1)return null;var c=(x*u+y*v)/d,s=(x*v-y*u)/d;return function(p){var X=p[0]-a0[0],Y=p[1]-a0[1];return[b0[0]+c*X-s*Y,b0[1]+s*X+c*Y]}}
/* 碰太大力、附近找不到了：整張再找，轉回原本的順序 */
function again(g,w,h,last){var q=find(g,w,h);if(!q)return null;var best=null,bd=1e9;for(var k=0;k<4;k++){var r=q.slice(k).concat(q.slice(0,k)),cx=0,cy=0,lx=0,ly=0,d=0;r.forEach(function(p,i){cx+=p[0]/4;cy+=p[1]/4;lx+=last[i][0]/4;ly+=last[i][1]/4});r.forEach(function(p,i){d+=Math.hypot(p[0]-cx-last[i][0]+lx,p[1]-cy-last[i][1]+ly)});if(d<bd){bd=d;best=r}}
 var A=area(last),B=area(best);return B>A*.5&&B<A*2?best:null}
return{homo:homo,ap:ap,mul:mul,css:css,find:find,step:step,again:again,blobs:blobs,area:area}})();
