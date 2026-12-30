/* 照片 → 日期、成分、條碼。網頁版用 worker 裡的認字；以後手機版換成手機內建的，介面一樣：EYE.see(canvas, 進度) → {codes, text} */
window.EYE=(function(){
var w=null,ld=0,job=null,seq=0;
function boot(){if(w)return w;try{w=new Worker('eye/work.js')}catch(e){return null}w.onmessage=function(e){var m=e.data;if(m.load!==undefined){ld=m.load;if(job)job.tell(ld<1?'load':'read',ld<1?ld:0);return}if(!job||m.id!==job.id)return;if(m.at!==undefined)job.tell('read',m.at);if(m.codes)job.codes=m.codes;if(m.err||m.done){var j=job;job=null;j.end({codes:j.codes||[],lines:m.lines||[],err:m.err,ms:m.ms,th:m.th})}};
 w.onerror=function(){w.terminate();w=null;if(job){var j=job;job=null;j.end({codes:[],lines:[],err:'load'})}};return w}
function see(c,tell){return new Promise(function(end){if(!boot()){end({codes:[],lines:[],err:'load'});return}var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;job={id:++seq,tell:tell,end:end};tell(ld<1?'load':'read',ld<1?ld:0);w.postMessage({id:job.id,d:d.buffer,w:c.width,h:c.height},[d.buffer])})}
function drop(){job=null}
/* 認字的檔案留在手機裡，也讓它用好幾個核心一起算；第一次要重開一下頁面才會生效 */
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1')try{navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){if(!window.crossOriginIsolated&&!sessionStorage.gqr&&!window.__busy){sessionStorage.gqr=1;setTimeout(function(){if(!window.__busy)location.reload()},300)}}).catch(function(){})}catch(e){}
return{see:see,warm:function(){var x=boot();if(x)x.postMessage({warm:1})},drop:drop}})();
