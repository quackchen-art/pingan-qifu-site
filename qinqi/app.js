(function(){
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';';});};
var SHARE='https://quackchen-art.github.io/pingan-qifu-site/qinqi/?openExternalBrowser=1';
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
/* ---- 存檔 ---- */
var KEY='qinqi1',mem=null;
function load(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))||null;}catch(e){}if(!mem||!Array.isArray(mem.kin))mem={kin:[]};mem.kin=mem.kin.filter(function(k){return k&&N[k.p];});return mem;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem));return true;}catch(e){return false;}}
/* ---- 聲音 ---- */
var au=new Audio(),onBtn=null;
function play(id,btn,slow){
  if(onBtn)onBtn.classList.remove('on');
  onBtn=btn||null;if(btn)btn.classList.add('on');
  au.pause();au.src='a/'+id+'.mp3?2';au.defaultPlaybackRate=au.playbackRate=slow?0.7:1;
  var r=au.play();if(r&&r.catch)r.catch(function(e){if(e&&e.name=='AbortError')return;off();toast('聲音沒出來。請確認網路有通，手機沒有關靜音。');});
}
function off(){if(onBtn)onBtn.classList.remove('on');onBtn=null;}
au.addEventListener('ended',off);
var tt;function toast(s){var e=$('#live');e.textContent=s;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true;},3600);}
function T(id){return TERMS[id]||['',''];}
/* ---- 換頁 ---- */
function go(v){['find','home','quiz'].forEach(function(x){$('#v-'+x).hidden=x!=v;});$$('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v==v);});
  if(v=='find')drawFind();if(v=='home')drawHome();if(v=='quiz')startQuiz();window.scrollTo(0,0);}
$$('nav button').forEach(function(b){b.onclick=function(){go(b.dataset.v);};});
/* ---- 查稱呼 ---- */
var path=[],openG=-1;
function trail(){return '他是'+(path.length?'我的 '+path.map(function(s){return'<b>'+STEP[s]+'</b>';}).join(' 的 '):'我的誰？請按：');}
function pathText(){return path.map(function(s){return STEP[s];}).join('的');}
/* 一個人的紅紙。follow＝跟著另一半叫 */
function card(id,follow,desc){
  var p=N[id];if(id=='ME')return '<div class="who" style="border-radius:14px;margin:14px 0 0"><span class="zh">就是您自己</span></div>';
  var m=mainTerm(p),t=T(m),byName=!p.call,h='';
  h+='<button class="chun pop" data-play="'+m+'"><span class="lab">'+(/^[TP][BS]1$/.test(id)?'比您大的，':/^[TP][BS]2$/.test(id)?'比您小的，':'')+(byName?'跟別人介紹時說':(follow?'跟著'+STEP[follow]+'叫':'當面叫'))+'</span><span class="big'+(t[0].length>3?' l4':'')+'">'+t[0]+'</span><span class="tl">'+t[1]+'</span><span class="hear">'+SPK+'聽台語</span></button>';
  h+='<div class="who"><span class="zh">國語：'+p.zh+'</span><p class="sub">'+(desc||p.who)+'</p>';
  if(byName)h+='<p>當面叫名字就好。</p>';
  if(p.tip&&!follow)h+='<p>'+p.tip+'</p>';
  var ex=[];if(p.call&&p.ref&&p.ref!=p.call&&!follow)ex.push(['跟別人介紹時說',p.ref]);if(p.also)ex.push([p.also=='bou'?'也可以說':'兩人互相是',p.also]);
  ex.forEach(function(e){h+='<p>'+e[0]+' <button class="sm" data-play="'+e[1]+'">'+SPK+T(e[1])[0]+'　'+T(e[1])[1]+'</button></p>';});
  h+='<div class="row"><button class="btn" data-add="'+id+'">存這個人</button><button class="btn alt" data-slow="'+m+'">慢慢念</button></div></div>';
  return h;
}
function drawFind(){
  var r=find(path),h='';
  h+='<p class="trail" aria-live="polite">'+trail()+'</p><div class="steps">'+['f','m','h','w','ob','yb','os','ys','s','d'].map(function(s){return'<button data-s="'+s+'"'+(canStep(path,s)?'':' disabled')+'>'+STEP[s]+'</button>';}).join('')+'</div>';
  if(path.length){
    h+='<div class="undo"><button data-u="1">← 退一步</button><button data-u="0">從頭來</button></div>';
    if(r.length>1)h+='<p style="margin-top:14px">'+(r.length==2&&/^[TP][BS][12]$/.test(r[0].id)?'看他比您大還是小：':'可能是這幾位，看您要找哪一位：')+'</p>';
    r.forEach(function(x){h+=card(x.id,x.follow,x.follow?pathText():'');});
  }
  h+='<h2>不想一步步選？直接找</h2>'+GROUPS.map(function(g,i){return'<details data-g="'+i+'"'+(openG==i?' open':'')+'><summary>'+g[0]+'</summary>'+g[1].map(function(id){var p=N[id],t=T(mainTerm(p));
    return'<div class="li"><button class="a" data-show="'+id+'"><small>'+p.who+(p.zh==p.who?'':'（'+p.zh+'）')+'</small><b>'+t[0]+'</b><i>'+t[1]+'</i></button><button class="p" data-play="'+mainTerm(p)+'" aria-label="聽 '+t[0]+'">'+SPK+'</button></div>';}).join('')+'</details>';}).join('');
  h+='<h2>見面說一句</h2><div class="list">'+PHRASES.map(function(p){return'<div class="li"><button class="a" data-play="'+p[0]+'"><b>'+p[1]+'</b><small>'+p[2]+'</small></button><button class="p" data-play="'+p[0]+'" aria-label="聽 '+p[1]+'">'+SPK+'</button></div>';}).join('')+'</div>';
  h+='<div class="row" style="margin-top:20px"><button class="btn red" data-share="1">把這個網頁傳給家人</button></div>';
  $('#v-find').innerHTML=h;
}
$('#v-find').addEventListener('toggle',function(e){var g=e.target.dataset&&e.target.dataset.g;if(g==null)return;if(e.target.open)openG=+g;else if(openG==+g)openG=-1;},true);
/* ---- 全頁點擊 ---- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.s){path.push(d.s);drawFind();var r=find(path);if(r.length==1&&r[0].id!='ME'){var c=$('#v-find .chun');play(mainTerm(N[r[0].id]),c);c.scrollIntoView({block:'nearest'});}return;}
  if(d.u){if(d.u=='1')path.pop();else path=[];drawFind();return;}
  if(d.play)return play(d.play,b);
  if(d.slow)return play(d.slow,null,true);
  if(d.show)return showOne(d.show);
  if(d.add)return edit(null,d.add);
  if(d.kin)return playKin(+d.kin,b);
  if(d.ed)return edit(+d.ed);
  if(d.share)return sharePage();
  if(d.go)return go(d.go);
  if(d.x)closeDlg();
});
/* ---- 彈窗 ---- */
var back=null;
function dlg(h){$('#live').hidden=true;if(!$('.dlg'))back=document.activeElement;$('#dlg').innerHTML='<div class="dlg"><div class="box" role="dialog" aria-modal="true">'+h+'</div></div>';document.body.style.overflow='hidden';var f=$('.box h2');if(f){f.tabIndex=-1;f.style.outline='none';f.focus();}}
function closeDlg(){$('#dlg').innerHTML='';document.body.style.overflow='';if(back&&document.contains(back))back.focus();back=null;}
document.addEventListener('keydown',function(e){if(e.key=='Escape'&&$('.dlg'))closeDlg();});
$('#dlg').addEventListener('click',function(e){if(e.target.classList.contains('dlg')&&!$('.box input'))closeDlg();});
function showOne(id){dlg('<h2>'+N[id].who+'</h2>'+card(id)+'<div class="row"><button class="btn alt" data-x="1">關閉</button></div>');play(mainTerm(N[id]),$('#dlg .chun'));}
/* ---- 我家的人 ---- */
function kinName(k){return k.n||N[k.p].zh;}
function kinCall(k){return k.c?[k.c,'']:T(mainTerm(N[k.p]));}
function face(k){return k.img?'<span class="ph" style="background-image:url('+k.img+')"></span>':'<span class="ph">'+esc(kinName(k).slice(-1))+'</span>';}
function drawHome(){
  var L=load().kin,h='',rest='<input type="file" id="rs" accept=".json,application/json" hidden>';
  if(!L.length)h='<div class="empty"><h2 style="margin-top:0">先存幾位過年會見到的人</h2><p>存好以後，點照片就聽到台語怎麼叫，小孩也會用。</p><ol><li>按下面的「加一個人」</li><li>選他和您的關係</li><li>按「存這個人」，放照片、寫名字</li></ol><button class="btn" style="width:100%" data-go="find">＋ 加一個人</button></div><div class="row"><label class="btn alt">我有備份檔，讀回來'+rest+'</label></div>';
  else h='<p class="sub">點照片，聽台語怎麼叫。</p><div class="wall">'+L.map(function(k,i){var c=kinCall(k);return'<div class="kin"><button class="t" data-kin="'+i+'">'+face(k)+'<span class="nm">'+esc(kinName(k))+'</span><span class="cl">'+esc(c[0])+'<small>'+(c[1]||'我們家的叫法')+'</small></span></button><button class="ed" data-ed="'+i+'" aria-label="修改 '+esc(kinName(k))+'">修改</button></div>';}).join('')+'</div>'
    +'<div class="row" style="margin-top:16px"><button class="btn" data-go="find">＋ 加一個人</button><button class="btn red" id="mk">做成圖卡傳家人</button></div><div class="row"><button class="btn alt" id="bk">備份成檔案</button><label class="btn alt">讀回備份'+rest+'</label></div><p class="sub" style="margin-top:8px">清除瀏覽器資料或換手機，這裡的人會不見，存好後備份一份比較安心。</p>';
  $('#v-home').innerHTML=h;
  if($('#mk'))$('#mk').onclick=makeCard;if($('#bk'))$('#bk').onclick=backup;$('#rs').onchange=restore;
}
function playKin(i,b){var k=load().kin[i];if(k.c)toast('你們家叫「'+k.c+'」，現在念的是一般的叫法。');play(mainTerm(N[k.p]),b);}
function edit(i,pid){
  var L=load().kin,k=i==null?{p:pid,n:'',c:'',img:''}:Object.assign({},L[i]),p=N[k.p],t=T(mainTerm(p));
  dlg('<h2>'+(i==null?'加到我家的人':'修改')+'</h2><p>'+p.who+'，台語「'+t[0]+'」</p>'
   +'<div class="pr"><div class="pv" id="pv"></div><div style="flex:1"><label class="btn alt">放照片<input type="file" id="pf" accept="image/*" hidden></label><button class="lnk" id="pd" hidden>拿掉照片</button><p class="hint">可以不放</p></div></div>'
   +'<label class="f" for="kn">名字或怎麼認</label><input type="text" id="kn" maxlength="12" autocomplete="off" placeholder="例如：台中的'+t[0].slice(0,3)+'"><label class="f" for="kc">我們家的叫法不一樣（可以不寫）</label><input type="text" id="kc" maxlength="8" autocomplete="off" placeholder="'+t[0]+'">'
   +'<div class="row"><button class="btn" id="ok">存起來</button><button class="btn alt" data-x="1">取消</button></div>'+(i==null?'':'<div style="text-align:center"><button class="lnk" id="rm" style="color:var(--red2)">刪掉這個人</button></div>'));
  $('#kn').value=k.n||'';$('#kc').value=k.c||'';
  function pv(){$('#pv').style.backgroundImage=k.img?'url('+k.img+')':'';$('#pd').hidden=!k.img;}pv();
  $('#pf').onchange=function(){var f=this.files[0];if(f)shrink(f,function(u){if(!u)return toast('這張照片打不開，換一張試試。');k.img=u;if($('#pv'))pv();});};
  $('#pd').onclick=function(){k.img='';pv();};
  $('#ok').onclick=function(){k.n=$('#kn').value.trim();k.c=$('#kc').value.trim();if(k.c==t[0])k.c='';
    var old=mem.kin.slice();if(i==null)mem.kin.push(k);else mem.kin[i]=k;
    if(!save()){mem.kin=old;return toast('存不下了。拿掉幾張照片，或用一般瀏覽器（不是無痕）再試。');}
    closeDlg();path=[];go('home');toast(i==null?'存好了，點照片就會念。':'改好了。');};
  if($('#rm'))$('#rm').onclick=function(){if(!this.dataset.sure){this.dataset.sure=1;this.textContent='確定刪掉？再按一次';return;}mem.kin.splice(i,1);save();closeDlg();go('home');toast('刪掉了。');};
}
function shrink(f,cb){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=360;var top=im.naturalHeight>im.naturalWidth?(im.naturalHeight-s)*0.3:0;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,top,s,s,0,0,360,360);URL.revokeObjectURL(u);try{cb(c.toDataURL('image/jpeg',0.8));}catch(e){cb('');}};im.onerror=function(){URL.revokeObjectURL(u);cb('');};im.src=u;}
function give(blob,name,title){
  var f;try{f=new File([blob],name,{type:blob.type});}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:title}).catch(function(e){if(e.name!='AbortError')dl(blob,name);});
  dl(blob,name);
}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已經存到手機的「下載」。');}
function backup(){dl(new Blob([JSON.stringify({app:'qinqi',v:1,kin:load().kin})],{type:'application/json'}),'qinqi-backup.json');}
function restore(){var f=this.files[0],me=this;if(!f)return;var r=new FileReader();r.onload=function(){var o;try{o=JSON.parse(r.result);}catch(e){}
  var K=o&&o.app=='qinqi'&&Array.isArray(o.kin)?o.kin.filter(function(k){return k&&N[k.p]&&mainTerm(N[k.p]);}).map(function(k){return{p:k.p,n:String(k.n||'').slice(0,12),c:String(k.c||'').slice(0,8),img:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(k.img||'')?k.img:''};}):null;
  me.value='';if(!K||!K.length)return toast('這個檔案不是備份檔。');
  var sig=function(k){return k.p+'|'+(k.n||'');},old=load().kin.slice(),has={};old.forEach(function(k){has[sig(k)]=1;});var add=K.filter(function(k){return!has[sig(k)];});
  mem.kin=old.concat(add);if(!save()){mem.kin=old;return toast('存不下了。');}drawHome();toast(add.length?'讀回 '+add.length+' 位。':'這些人都已經在這裡了。');};r.readAsText(f);}
/* ---- 圖卡 ---- */
function img(u){return new Promise(function(ok){if(!u)return ok(null);var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=u;});}
function fit(x,s,max,px,face){do{x.font=face.replace('$',px);if(x.measureText(s).width<=max)break;px-=2;}while(px>16);}
var SERIF='900 $px Kin,"Noto Serif TC",serif',SANS='600 $px system-ui,"Noto Sans TC","PingFang TC",sans-serif';
function makeCard(){
  var L=load().kin,all=L.length,K=L.slice(0,12),n=K.length,cols=n==1?1:n<=4?2:3,big=cols<3,W=1080,g=28,pad=cols==1?230:48,cw=(W-pad*2-g*(cols-1))/cols,ch=cw+(big?230:200),top=212,H=top+Math.ceil(n/cols)*(ch+g)+70;
  Promise.all([document.fonts&&document.fonts.load?document.fonts.load('900 60px Kin','過年這樣叫阿').catch(function(){}):0].concat(K.map(function(k){return img(k.img);}))).then(function(I){
    var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    x.fillStyle='#DCE8E0';x.fillRect(0,0,W,H);x.textAlign='center';
    x.fillStyle='#BE2026';x.fillRect(0,0,W,172);x.fillStyle='#170606';x.font=SERIF.replace('$',88);x.fillText('過年這樣叫',W/2,118);
    var last=n%cols,lastRow=Math.ceil(n/cols)-1;
    K.forEach(function(k,i){var rw=Math.floor(i/cols),shift=rw==lastRow&&last?(cols-last)*(cw+g)/2:0,X=pad+(i%cols)*(cw+g)+shift,Y=top+rw*(ch+g),t=kinCall(k),im=I[i+1],mx=X+cw/2;
      x.fillStyle='#fff';x.fillRect(X,Y,cw,ch);
      if(im)x.drawImage(im,X,Y,cw,cw);else{x.fillStyle='#C9DACF';x.fillRect(X,Y,cw,cw);x.fillStyle='#1E5B46';x.font=SERIF.replace('$',Math.round(cw*0.4));x.fillText(kinName(k).slice(-1),mx,Y+cw*0.64);}
      x.fillStyle='#1F2B25';fit(x,kinName(k),cw-16,big?38:32,SANS);x.fillText(kinName(k),mx,Y+cw+(big?50:42));
      var ry=Y+cw+(big?70:60);x.fillStyle='#BE2026';x.fillRect(X,ry,cw,Y+ch-ry);
      x.fillStyle='#170606';fit(x,t[0],cw-16,big?84:68,SERIF);x.fillText(t[0],mx,ry+(big?88:76));
      x.fillStyle='#fff';fit(x,t[1]||'我們家的叫法',cw-16,big?36:32,SANS);x.fillText(t[1]||'我們家的叫法',mx,ry+(big?140:122));});
    x.fillStyle='#4C5C53';x.font=SANS.replace('$',28);x.fillText('聽發音：quackchen-art.github.io/pingan-qifu-site/qinqi',W/2,H-34);
    c.toBlob(function(b){
      dlg('<h2>過年這樣叫</h2>'+(all>12?'<p class="hint">一張圖最多放 12 位，這是前 12 位。</p>':'')+'<img alt="親戚圖卡" src="'+URL.createObjectURL(b)+'"><p class="hint">按「傳出去」沒反應的話，長按圖片也可以存。</p><div class="row"><button class="btn red" id="sd">傳出去</button><button class="btn alt" data-x="1">關閉</button></div>');
      $('#sd').onclick=function(){give(b,'guonian.png','過年這樣叫');};},'image/png');
  });
}
function sharePage(){var t='過年回家，這位台語要怎麼叫？點一下就聽到：';
  if(navigator.share)return navigator.share({title:'親戚台語怎麼叫',text:t,url:SHARE}).catch(function(){});
  var s=t+' '+SHARE;if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){toast('連結複製好了，貼到 LINE 就可以。');},function(){copyDlg(s);});else copyDlg(s);}
function copyDlg(s){dlg('<h2>複製這段傳給家人</h2><p style="user-select:all;-webkit-user-select:all">'+esc(s)+'</p><div class="row"><button class="btn alt" data-x="1">關閉</button></div>');}
/* ---- 叫叫看 ---- */
var POOL=['FF','FM','FOB','FOBW','FYB','FYBW','FS','FSH','MB','MBW','MS','MSH','OB','OBW','OS','OSH','FF_ob','FF_yb','FF_ybw','FF_si','FM_br','FM_brw','FM_si','ATM'];
var Q=null;
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function startQuiz(){
  var qs=[],used={};
  shuf(load().kin.filter(function(k){return N[k.p].call&&!k.c;})).forEach(function(k){var c=N[k.p].call;if(qs.length<3&&!used[c]){used[c]=1;qs.push({p:k.p,k:k});}});
  shuf(POOL).forEach(function(p){var c=N[p].call;if(qs.length<5&&!used[c]){used[c]=1;qs.push({p:p,ear:qs.length%2==1});}});
  qs=shuf(qs);qs.forEach(function(q){var s={};s[N[q.p].call]=1;
    var o=[q.p];shuf(POOL).forEach(function(p){if(o.length<3&&!s[N[p].call]){s[N[p].call]=1;o.push(p);}});q.o=shuf(o);});
  Q={q:qs,i:0,r:[]};drawQuiz();
}
function drawQuiz(){
  var q=Q.q[Q.i],p=N[q.p],h='<div class="dots" role="img" aria-label="第 '+(Q.i+1)+' 題，共 5 題">'+Q.q.map(function(_,i){return'<i class="'+(Q.r[i]==null?'':Q.r[i]?'g':'r')+'"></i>';}).join('')+'</div><div class="q">';
  if(q.ear)h+='<p class="ask">聽聽看，這是在叫誰？</p><button class="btn red ear" data-play="'+p.call+'" id="ear">'+SPK+'聽台語</button>'+q.o.map(function(o){return'<button class="opt" data-o="'+o+'"><b class="pl">'+N[o].who+'</b><span>'+N[o].zh+'</span></button>';}).join('');
  else h+=(q.k&&q.k.img?'<div class="qp" style="background-image:url('+q.k.img+')"></div>':'')+'<p class="ask">'+(q.k&&q.k.n?esc(q.k.n)+'<br><span class="sub">'+p.who+'</span><br>':p.who+'，<br>')+'台語怎麼叫？</p>'+q.o.map(function(o){var t=T(N[o].call);return'<button class="opt" data-o="'+o+'"><b>'+t[0]+'</b><span>'+t[1]+'</span></button>';}).join('');
  $('#v-quiz').innerHTML=h+'<div id="fb" role="status"></div></div>';
  $$('#v-quiz .opt').forEach(function(b){b.onclick=function(){answer(b);};});
}
function answer(b){
  var q=Q.q[Q.i];if(Q.r[Q.i]!=null)return;var ok=b.dataset.o==q.p,t=T(N[q.p].call);Q.r[Q.i]=ok;
  $$('#v-quiz .opt').forEach(function(x){if(x.dataset.o==q.p)x.classList.add('ok');else if(x==b)x.classList.add('no');x.disabled=true;});
  $$('.dots i')[Q.i].className=ok?'g':'r';
  $('#fb').innerHTML='<p style="font-size:22px;font-weight:700">'+(ok?'答對了！':'是「'+t[0]+'」，跟著念一次。')+'</p><button class="btn" id="nx" style="width:100%">'+(Q.i<4?'下一題':'看結果')+'</button>';
  play(N[q.p].call);$('#nx').onclick=next;$('#nx').scrollIntoView({block:'center'});
}
function next(){
  if(Q.i<4){Q.i++;drawQuiz();window.scrollTo(0,0);if(Q.q[Q.i].ear)play(N[Q.q[Q.i].p].call,$('#ear'));return;}
  var n=Q.r.filter(Boolean).length,miss=Q.q.filter(function(q,i){return!Q.r[i];});
  $('#v-quiz').innerHTML='<div class="q"><h2 style="margin-top:4px">'+(n==5?'全對！':'答對 '+n+' 題')+'</h2>'+(miss.length?'<p>這幾個再聽一次：</p>'+miss.map(function(q){var t=T(N[q.p].call);return'<p><button class="sm" data-play="'+N[q.p].call+'">'+SPK+t[0]+'　'+t[1]+'</button><br><span class="sub">'+N[q.p].who+'</span></p>';}).join(''):'')+'<div class="row"><button class="btn" data-go="quiz">再玩一次</button><button class="btn alt" data-share="1">考考家人</button></div>'+(load().kin.length<3?'<p class="sub" style="margin-top:12px">把自己家的人存進「我家的人」，就會用他們的照片出題。</p>':'')+'</div>';window.scrollTo(0,0);
}
/* ---- LINE、臉書內建瀏覽器 ---- */
var ua=navigator.userAgent;if(/\bLine\/|FBAN|FBAV|Instagram/i.test(ua)){var w=$('#inapp');w.hidden=false;w.innerHTML='您是從 LINE 或臉書打開的。聽發音沒問題；想存「我家的人」，請先改用手機的瀏覽器打開，存的人才不會不見。'+(/\bLine\//i.test(ua)?'<br><a href="'+SHARE+'" style="color:var(--green);font-weight:700;display:inline-block;padding:10px 0">用瀏覽器打開</a>':'');}
load();go('find');
})();
