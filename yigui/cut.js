/* 我的衣櫃：去背（全部在手機裡算，不連網路、不用模型）。
   做法：
   1. 看照片四個邊，估出「背景是什麼顏色」（允許一邊亮一邊暗的漸層）。四個邊的顏色很雜 → 背景太雜，不去。
   2. 從四個邊往裡面「淹」：顏色跟背景夠像的才淹過去；差一點但變化很平順的（影子、皺摺、光線）也淹。
      所以衣服中間跟背景同色的圖案不會被挖掉（它被衣服包住，淹不到）。
   2b. 地板的縫、磁磚線：很細、又一路連到照片邊上的，當成背景。
   2c. 被細線隔開的背景（磁磚中間的格子）：顏色像背景、夠大、隔一條細線就是背景的，也當背景。
   3. 丟掉背景上零星的小點，邊緣稍微柔化，最後裁到只剩衣服。
   4. 去完幾乎沒東西、或幾乎沒去掉、或碎成很多塊 → 算失敗，回報原因，畫面改用原圖。
   限制：只對單色、單純的背景有效。衣服邊緣有一大段跟背景同色（例如白底拍白條紋），那一段會被吃掉；
        衣服上跟背景同色、又只隔一條細邊就到背景的地方，也會被吃掉。都是用畫出來的假照片測的，真的衣服照片還沒測。 */
(function(){
'use strict';
var NAMES=['black','white','gray','beige','brown','red','pink','orange','yellow','green','blue','purple'];
var LV=[0.45,0.68,1,1.45,2.05]; /* 去少一點 ← 0 1 [2] 3 4 → 去多一點 */

/* 一個點是什麼顏色（12 種裡面的哪一種） */
function nameOf(r,g,b){
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/510,sv=mx?d/mx:0,h=0; /* sv：鮮豔的程度 */
  if(l<0.12)return 0;
  if(d<20||sv<0.08)return l<0.24?0:l>0.84?1:2;
  if(l>0.86&&d<42)return 1;                 /* 很淡很淡的顏色當白色 */
  if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;
  h*=60;if(h<0)h+=360;
  if(l<0.17&&sv<0.6)return 0;
  if(h<14||h>=345)return l>0.74?6:(l<0.3&&sv<0.6?4:5);
  if(h<40){if(sv<0.6)return l>0.55?3:4;return l<0.42?4:7}             /* 不鮮豔的暖色：淺的是米色、深的是咖啡色 */
  if(h<68){if(sv<0.5)return l>0.55?3:(h>=50?9:4);if(l<0.3)return h>=50?9:4;return 8}
  if(h<170)return 9;
  if(h<258)return 10;
  if(h<292)return 11;
  return l<0.38?11:6;
}
/* 主要顏色：看不透明的點，票數最多的 */
function mainColor(d,w,h,box){
  var cnt=[0,0,0,0,0,0,0,0,0,0,0,0],x0=box?box[0]:0,y0=box?box[1]:0,x1=box?box[0]+box[2]:w,y1=box?box[1]+box[3]:h,
      st=Math.max(1,Math.round(Math.sqrt((x1-x0)*(y1-y0)/24000))),x,y,k,best=2,bn=-1;
  for(y=y0;y<y1;y+=st)for(x=x0;x<x1;x+=st){k=(y*w+x)*4;if(d[k+3]>=250)cnt[nameOf(d[k],d[k+1],d[k+2])]++}
  for(k=0;k<12;k++)if(cnt[k]>bn){bn=cnt[k];best=k}
  return NAMES[best];
}
function blur3(src,w,h,ch){ /* 3x3 平均，壓掉雜點；src 是 RGBA，回傳單一色版 */
  var n=w*h,t=new Float32Array(n),o=new Float32Array(n),x,y,i;
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;t[i]=(src[(i-(x?1:0))*4+ch]+src[i*4+ch]+src[(i+(x<w-1?1:0))*4+ch])/3}
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;o[i]=(t[i-(y?w:0)]+t[i]+t[i+(y<h-1?w:0)])/3}
  return o;
}
function solve(A,b,k){ /* 高斯消去法解 k 元聯立方程式；解不出來回傳 null */
  var i,j,c,M=[];for(i=0;i<k;i++){M.push(A[i].slice());M[i].push(b[i])}
  for(c=0;c<k;c++){var pv=c;for(i=c+1;i<k;i++)if(Math.abs(M[i][c])>Math.abs(M[pv][c]))pv=i;if(Math.abs(M[pv][c])<1e-8)return null;var t=M[c];M[c]=M[pv];M[pv]=t;
    for(i=c+1;i<k;i++){var f=M[i][c]/M[c][c];for(j=c;j<=k;j++)M[i][j]-=f*M[c][j]}}
  var x=[];for(i=k-1;i>=0;i--){var s=M[i][k];for(j=i+1;j<k;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i]}return x;
}
function median(a){if(!a.length)return 0;var s=Array.prototype.slice.call(a).sort(function(p,q){return p-q});return s[s.length>>1]}

function finish(c,d,w,h,alpha,why,extra){ /* 套上透明度、裁切 */
  var n=w*h,x,y,i,x0=w,y0=h,x1=-1,y1=-1,kept=0;
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(alpha[i]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(alpha[i]>127)kept++}
  var fg=kept/n,res={ok:false,why:why,canvas:null,box:null,fg:fg,color:null};
  for(var k in extra)res[k]=extra[k];
  if(x1<0){res.why='all';return res}
  var pad=Math.round(Math.max(w,h)*0.02);x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
  var bw=x1-x0+1,bh=y1-y0+1,o=document.createElement('canvas');o.width=bw;o.height=bh;
  var I=o.getContext('2d').createImageData(bw,bh),q=I.data,j;
  for(y=0;y<bh;y++)for(x=0;x<bw;x++){i=((y+y0)*w+x+x0);j=(y*bw+x)*4;q[j]=d[i*4];q[j+1]=d[i*4+1];q[j+2]=d[i*4+2];q[j+3]=Math.min(d[i*4+3],alpha[i])}
  o.getContext('2d').putImageData(I,0,0);
  res.canvas=o;res.box=[x0,y0,bw,bh];res.color=mainColor(q,bw,bh);
  if(why==='alpha'){res.ok=true;return res}
  res.empty=fg<0.02||fg>0.9;                  /* 幾乎全部被去掉，或幾乎沒去掉：這個結果不能用 */
  if(why==='busy')return res;                /* 背景太雜 */
  if(fg<0.02){res.why='all';return res}
  if(fg>0.9){res.why='none';return res}
  res.ok=true;res.why='';return res;
}

/* c：照片（canvas）。level：0～4，2 是自動。回傳 {ok, why:''|'alpha'|'busy'|'all'|'none', empty, canvas, box, fg, color}
   why：busy 背景太雜、all 衣服也被去掉了、none 背景去不掉。ok 是 false 的時候畫面要改用原圖 */
function cut(c,level){
  var w=c.width,h=c.height,n=w*h,ctx=c.getContext('2d',{willReadFrequently:true}),d=ctx.getImageData(0,0,w,h).data,i,x,y,k;
  if(level==null)level=2;
  /* 本來就有透明的圖：不用去，裁一裁就好 */
  var clear=0,st0=Math.max(1,Math.round(Math.sqrt(n/40000)));
  for(i=0,k=0;i<n;i+=st0){k++;if(d[i*4+3]<16)clear++}
  var alpha=new Uint8Array(n);
  if(clear>k*0.03){for(i=0;i<n;i++)alpha[i]=d[i*4+3];return finish(c,d,w,h,alpha,'alpha',{})}

  var R=blur3(d,w,h,0),G=blur3(d,w,h,1),B=blur3(d,w,h,2);
  /* 1. 四個邊的顏色 */
  var ring=Math.max(2,Math.round(Math.min(w,h)*0.012)),st=Math.max(1,Math.round((w+h)/420)),S=[];
  function ad(px,py){S.push(py*w+px)}
  for(x=0;x<w;x+=st)for(k=0;k<ring;k+=2){ad(x,k);ad(x,h-1-k)}
  for(y=ring;y<h-ring;y+=st)for(k=0;k<ring;k+=2){ad(k,y);ad(w-1-k,y)}
  var m=S.length,sx=new Float32Array(m),sy=new Float32Array(m),res=new Float32Array(m),wt=new Uint8Array(m),j;
  for(j=0;j<m;j++){sx[j]=(S[j]%w)/w*2-1;sy[j]=((S[j]/w)|0)/h*2-1}
  var mr=median(S.map(function(p){return R[p]})),mg=median(S.map(function(p){return G[p]})),mb=median(S.map(function(p){return B[p]}));
  /* 背景的顏色：每個色版 a + b·x + c·y + d·x² + e·y² + f·xy（一邊亮一邊暗、中間亮四角暗都算得出來）。先丟掉不像背景的點，再算，反覆幾次 */
  var P=[[mr,0,0,0,0,0],[mg,0,0,0,0,0],[mb,0,0,0,0,0]];
  function at(q,X,Y){return q[0]+q[1]*X+q[2]*Y+q[3]*X*X+q[4]*Y*Y+q[5]*X*Y}
  function resid(){for(j=0;j<m;j++){var p=S[j],dr=R[p]-at(P[0],sx[j],sy[j]),dg=G[p]-at(P[1],sx[j],sy[j]),db=B[p]-at(P[2],sx[j],sy[j]);res[j]=Math.sqrt(dr*dr+dg*dg+db*db)}}
  for(var it=0;it<5;it++){
    resid();var th=Math.max(2.5*median(res),it?9:20),cnt=0;
    for(j=0;j<m;j++){wt[j]=res[j]<th?1:0;cnt+=wt[j]}
    if(cnt<12)break;
    var K=it<2||cnt<60?3:6,M=[],V=[[],[],[]],f=[1,0,0,0,0,0],a,b;
    for(a=0;a<K;a++){M.push([]);for(b=0;b<K;b++)M[a].push(0);V[0].push(0);V[1].push(0);V[2].push(0)}
    for(j=0;j<m;j++){if(!wt[j])continue;var X=sx[j],Y=sy[j],p2=S[j];f[1]=X;f[2]=Y;f[3]=X*X;f[4]=Y*Y;f[5]=X*Y;
      for(a=0;a<K;a++){for(b=0;b<K;b++)M[a][b]+=f[a]*f[b];V[0][a]+=R[p2]*f[a];V[1][a]+=G[p2]*f[a];V[2][a]+=B[p2]*f[a]}}
    for(a=3;a<K;a++)M[a][a]+=cnt*0.01;   /* 彎曲的部分稍微壓一下，免得往照片中間推得太誇張 */
    var q0=solve(M,V[0],K),q1=solve(M,V[1],K),q2=solve(M,V[2],K);if(!q0||!q1||!q2)break;
    while(q0.length<6){q0.push(0);q1.push(0);q2.push(0)}P=[q0,q1,q2];
  }
  resid();
  var inl=[];for(j=0;j<m;j++)if(wt[j])inl.push(res[j]);
  var sig=median(inl)*1.25,T0=Math.min(46,Math.max(18,16+3*sig)),near=0;
  for(j=0;j<m;j++)if(res[j]<T0*1.5)near++;
  var busy=near<m*0.62;
  var T=T0*LV[level],TH=T*2,TL=Math.min(8,3+1.2*sig)*Math.sqrt(LV[level]);

  /* 2. 每個點離背景多遠，再從四個邊淹進去。SH：這個點像不像「背景變暗一點」（影子）——顏色比例跟背景一樣、只是比較暗 */
  var D=new Float32Array(n),SH=new Uint8Array(n),TC=T*0.9;
  function c255(v){return v<0?0:v>255?255:v}
  for(y=0;y<h;y++){var Y2=y/h*2-1;for(x=0;x<w;x++){i=y*w+x;var X2=x/w*2-1,b0=c255(at(P[0],X2,Y2)),b1=c255(at(P[1],X2,Y2)),b2=c255(at(P[2],X2,Y2)),
    dr=R[i]-b0,dg=G[i]-b1,db=B[i]-b2;D[i]=Math.sqrt(dr*dr+dg*dg+db*db);
    if(D[i]>=T){var kk=(R[i]*b0+G[i]*b1+B[i]*b2)/(b0*b0+b1*b1+b2*b2+1);if(kk>0.6&&kk<1.03){dr=R[i]-kk*b0;dg=G[i]-kk*b1;db=B[i]-kk*b2;if(dr*dr+dg*dg+db*db<TC*TC)SH[i]=1}}}}
  var bg=new Uint8Array(n),stack=new Int32Array(n),sp=0,p;
  function seed(q){if(!bg[q]&&D[q]<T){bg[q]=1;stack[sp++]=q}}
  for(x=0;x<w;x++){seed(x);seed((h-1)*w+x)}for(y=0;y<h;y++){seed(y*w);seed(y*w+w-1)}
  function tryq(p0,q){if(bg[q])return;var dq=D[q];
    if(dq>=T){if(dq>=TH&&!SH[q])return;var e1=R[q]-R[p0],e2=G[q]-G[p0],e3=B[q]-B[p0];if(e1*e1+e2*e2+e3*e3>=TL*TL)return}
    bg[q]=1;stack[sp++]=q}
  function flood(){while(sp){p=stack[--sp];x=p%w;if(x>0)tryq(p,p-1);if(x<w-1)tryq(p,p+1);if(p>=w)tryq(p,p-w);if(p<n-w)tryq(p,p+w)}}
  flood();
  /* 2b. 地板的縫、磁磚線：很細、又一路連到照片邊上的東西，當成背景，再繼續淹 */
  var rr=Math.max(2,Math.round(Math.max(w,h)*0.006));
  function morph(src,er){var a=new Uint8Array(n),o=new Uint8Array(n),xx,yy,c2,q,lo,hi;
    for(yy=0;yy<h;yy++){c2=0;for(xx=0;xx<=Math.min(rr,w-1);xx++)c2+=src[yy*w+xx];for(xx=0;xx<w;xx++){lo=Math.max(0,xx-rr);hi=Math.min(w-1,xx+rr);a[yy*w+xx]=er?(c2===hi-lo+1?1:0):(c2?1:0);if(xx+rr+1<w)c2+=src[yy*w+xx+rr+1];if(xx-rr>=0)c2-=src[yy*w+xx-rr]}}
    for(xx=0;xx<w;xx++){c2=0;for(yy=0;yy<=Math.min(rr,h-1);yy++)c2+=a[yy*w+xx];for(yy=0;yy<h;yy++){lo=Math.max(0,yy-rr);hi=Math.min(h-1,yy+rr);o[yy*w+xx]=er?(c2===hi-lo+1?1:0):(c2?1:0);if(yy+rr+1<h)c2+=a[(yy+rr+1)*w+xx];if(yy-rr>=0)c2-=a[(yy-rr)*w+xx]}}
    return o}
  var seen=new Int32Array(n),mark=0,list=[],isle=4*rr*rr,DX=[-1,1,0,0],DY=[0,0,-1,1],line=new Uint8Array(n); /* line：已經當成地板縫拿掉的點 */
  for(var round=0;round<8;round++){
    var fgm=new Uint8Array(n);for(i=0;i<n;i++)fgm[i]=bg[i]?0:1;
    var op=morph(morph(fgm,true),false),hit=0;
    for(i=0;i<n;i++){if(!fgm[i]||op[i]||seen[i])continue;mark++;var touch=false,head=0;list.length=0;list.push(i);seen[i]=mark;
      while(head<list.length){p=list[head++];x=p%w;y=(p/w)|0;if(x===0||x===w-1||y===0||y===h-1||line[p-1]||line[p+1]||line[p-w]||line[p+w])touch=true; /* 碰到照片的邊，或接著前面拿掉的縫 */
        if(x>0&&fgm[p-1]&&!op[p-1]&&!seen[p-1]){seen[p-1]=mark;list.push(p-1)}
        if(x<w-1&&fgm[p+1]&&!op[p+1]&&!seen[p+1]){seen[p+1]=mark;list.push(p+1)}
        if(y>0&&fgm[p-w]&&!op[p-w]&&!seen[p-w]){seen[p-w]=mark;list.push(p-w)}
        if(y<h-1&&fgm[p+w]&&!op[p+w]&&!seen[p+w]){seen[p+w]=mark;list.push(p+w)}}
      if(touch){for(k=0;k<list.length;k++){bg[list[k]]=1;line[list[k]]=1;stack[sp++]=list[k]}hit+=list.length}}
    if(hit)flood();
    /* 2c. 被細線隔開的背景（磁磚中間的格子）：顏色像背景、夠大、而且隔一條細線就是背景的那一塊，也當背景。
           衣服中間的同色圖案四周都是衣服，碰不到背景，所以不會被算進來 */
    seen.fill(0);mark=0;
    for(i=0;i<n;i++){if(bg[i]||D[i]>=T||seen[i])continue;mark++;var hd=0,edge=0,cont=0;list.length=0;list.push(i);seen[i]=mark;
      while(hd<list.length){p=list[hd++];x=p%w;y=(p/w)|0;
        for(k=0;k<4;k++){var nx=x+DX[k],ny=y+DY[k];if(nx<0||ny<0||nx>=w||ny>=h)continue;var q=ny*w+nx;
          if(!bg[q]&&D[q]<T){if(!seen[q]){seen[q]=mark;list.push(q)}continue}
          edge++;for(var s2=0;s2<=rr+1;s2++){var ex=nx+DX[k]*s2,ey=ny+DY[k]*s2;if(ex<0||ey<0||ex>=w||ey>=h)break;var eq=ey*w+ex;if(bg[eq]){cont++;break}if(D[eq]<T)break}}}
      if(list.length>=isle&&cont>=edge*0.06&&cont>0){for(k=0;k<list.length;k++){bg[list[k]]=1;stack[sp++]=list[k]}hit+=list.length}}
    if(!hit)break;
    flood();seen.fill(0);mark=0;
  }

  /* 3. 背景上零星的小點丟掉 */
  var lab=new Int32Array(n),areas=[0],nl=0,big=0;
  for(i=0;i<n;i++){if(bg[i]||lab[i])continue;nl++;var ar=0;sp=0;stack[sp++]=i;lab[i]=nl;
    while(sp){p=stack[--sp];ar++;x=p%w;
      if(x>0&&!bg[p-1]&&!lab[p-1]){lab[p-1]=nl;stack[sp++]=p-1}
      if(x<w-1&&!bg[p+1]&&!lab[p+1]){lab[p+1]=nl;stack[sp++]=p+1}
      if(p>=w&&!bg[p-w]&&!lab[p-w]){lab[p-w]=nl;stack[sp++]=p-w}
      if(p<n-w&&!bg[p+w]&&!lab[p+w]){lab[p+w]=nl;stack[sp++]=p+w}}
    areas.push(ar);if(ar>big)big=ar}
  var minA=Math.max(24,big*0.02),speck=0,keepN=0;
  for(k=1;k<=nl;k++){if(areas[k]<minA)speck+=areas[k];else keepN++}
  if(speck>n*0.03||keepN>40)busy=true;   /* 碎成很多塊：背景太雜 */
  var mk=new Uint8Array(n);for(i=0;i<n;i++)if(!bg[i]&&areas[lab[i]]>=minA)mk[i]=255;

  /* 4. 邊緣柔化：3x3 平均兩次，再拉回來 */
  var t1=new Float32Array(n),t2=new Float32Array(n);
  function box(src,dst){for(var yy=0;yy<h;yy++)for(var xx=0;xx<w;xx++){var q=yy*w+xx,s=0,c9=0;for(var oy=-1;oy<=1;oy++){var ny=yy+oy;if(ny<0||ny>=h)continue;for(var ox=-1;ox<=1;ox++){var nx=xx+ox;if(nx<0||nx>=w)continue;s+=src[ny*w+nx];c9++}}dst[q]=s/c9}}
  box(mk,t1);box(t1,t2);
  for(i=0;i<n;i++){var av=(t2[i]/255-0.55)/0.4;alpha[i]=av<=0?0:av>=1?255:Math.round(av*255)} /* 往裡面收一點點，邊上才不會留一圈背景色 */
  return finish(c,d,w,h,alpha,busy?'busy':'',{tol:T,sig:sig,near:near/m,parts:keepN});
}
/* 沒去背的照片也要知道主要顏色：看中間那一塊 */
function colorOfPhoto(c){var w=c.width,h=c.height,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  return mainColor(d,w,h,[Math.round(w*0.3),Math.round(h*0.3),Math.round(w*0.4),Math.round(h*0.4)])}
window.YGCut={cut:cut,colorOfPhoto:colorOfPhoto,nameOf:function(r,g,b){return NAMES[nameOf(r,g,b)]},NAMES:NAMES,LEVELS:LV.length};
})();
