/* 照片 → 日期、成分、條碼。網頁版用 worker 裡的認字；以後手機版換成手機內建的，介面一樣：EYE.see(canvas, 進度) → {codes, text} */
if(window.AndroidBridge&&AndroidBridge.snap)window.EYE=(function(){
/* 手機版：字由手機認（Eye.java），條碼在這裡認，兩邊都好了才回報 */
var N=null,Z=null;
function fin(){if(N&&N.codes&&N.lines){var n=N;N=null;n.end({codes:n.codes,lines:n.lines,err:n.err})}}
function zx(){if(!Z)Z=new Promise(function(ok,no){var s=document.createElement('script');s.src='eye/zxing.js';s.onload=function(){try{ZXingWASM.setZXingModuleOverrides({locateFile:function(p){return new URL('eye/'+p,location.href).href}});ok()}catch(e){no(e)}};s.onerror=function(){Z=null;no(new Error('zxing'))};document.head.appendChild(s)});return Z}
function codes(url){return Promise.race([zx().then(function(){return new Promise(function(ok,no){var m=new Image();m.onload=function(){var k=Math.min(1,1600/Math.max(m.naturalWidth,m.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(m.naturalWidth*k));c.height=Math.max(1,Math.round(m.naturalHeight*k));var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,c.width,c.height);ok(x.getImageData(0,0,c.width,c.height))};m.onerror=no;m.src=url})}).then(function(d){return ZXingWASM.readBarcodes(d,{formats:['EAN13','EAN8','UPCA','UPCE','QRCode','DataMatrix','Code128','ITF14'],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:6})}).then(function(r){return r.filter(function(c){return c.isValid!==false&&c.text}).map(function(c){return{f:c.format,t:c.text}})}),new Promise(function(ok){setTimeout(function(){ok([])},15000)})]).catch(function(){return[]})}
return{warm:function(){AndroidBridge.warm();zx().catch(function(){})},drop:function(){N=null;AndroidBridge.eyeStop()},
 begin:function(id,tell){return new Promise(function(end){N={id:id,tell:tell,end:end};tell('read',0)})},
 shot:function(o){if(!N||N.id!==o.id)return;if(o.bad){var n=N;N=null;return n.end({bad:1})}codes(o.url).then(function(c){if(N&&N.id===o.id){N.codes=c;fin()}})},
 eye:function(o){if(!N||N.id!==o.id)return;if(o.done){N.lines=o.lines||[];N.err=o.err;fin()}else N.tell('read',o.at)}}})();
else window.EYE=(function(){
var w=null,ld=0,job=null,seq=0;
function boot(){if(w)return w;try{w=new Worker('eye/work.js')}catch(e){return null}w.onmessage=function(e){var m=e.data;if(m.load!==undefined){ld=m.load;if(job)job.tell(ld<1?'load':'read',ld<1?ld:0);return}if(!job||m.id!==job.id)return;if(m.at!==undefined)job.tell('read',m.at);if(m.codes)job.codes=m.codes;if(m.err||m.done){var j=job;job=null;j.end({codes:j.codes||[],lines:m.lines||[],err:m.err,ms:m.ms,th:m.th})}};
 w.onerror=function(){w.terminate();w=null;if(job){var j=job;job=null;j.end({codes:[],lines:[],err:'load'})}};return w}
function see(c,tell){return new Promise(function(end){if(!boot()){end({codes:[],lines:[],err:'load'});return}var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;job={id:++seq,tell:tell,end:end};tell(ld<1?'load':'read',ld<1?ld:0);w.postMessage({id:job.id,d:d.buffer,w:c.width,h:c.height},[d.buffer])})}
function drop(){job=null}
/* 認字的檔案留在手機裡，也讓它用好幾個核心一起算；第一次要重開一下頁面才會生效 */
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1')try{navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){if(!window.crossOriginIsolated&&!sessionStorage.gqr&&!window.__busy){sessionStorage.gqr=1;setTimeout(function(){if(!window.__busy)location.reload()},300)}}).catch(function(){})}catch(e){}
return{see:see,warm:function(){var x=boot();if(x)x.postMessage({warm:1})},drop:drop}})();
