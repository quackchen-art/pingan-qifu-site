/* 英、日、韓文的「聽懂一句話」：切開東西和地方、找東西時去掉贅字、同義詞、分類。中文照舊用 words.js 和讀音表。 */
window.FN=null;
(function(){
'use strict';
var lang=window.L10?L10.lang:'zh';if(lang==='zh')return;
var W={en:{
 id:'passport,id card,id,driving licence,driver license,license,licence,birth certificate,marriage certificate,insurance card,health card,medicare card,library card,membership card,bus pass,social security card,visa',
 bank:'bank book,passbook,bank card,debit card,credit card,cheque book,checkbook,check book,cheque,check,bank statement,statement,savings bond,safe key,seal,stamp',
 key:'key,spare key,house key,car key,mailbox key,letterbox key,garage remote,key ring,keychain,padlock,fob,door card',
 money:'cash,money,coin,wallet,purse,ring,wedding ring,necklace,bracelet,earring,brooch,watch,jewelry,jewellery,gold,pearl,gift card',
 doc:'insurance policy,policy,insurance,deed,contract,lease,receipt,invoice,bill,warranty,manual,will,tax return,tax paper,certificate,document,paper,photo album,album,medical record,letter',
 glass:'glasses,glass,reading glasses,sunglasses,spectacles,magnifying glass,magnifier,contact lens,glasses case',
 med:'medicine,pill,pill box,prescription,vitamin,eye drop,ointment,hearing aid,hearing aid battery,denture,cane,walking stick,thermometer,blood pressure monitor,bandage,plaster,mask,first aid kit',
 tech:'remote,remote control,charger,charging cable,cable,battery,phone,old phone,tablet,laptop,headphone,earphone,earbud,torch,flashlight,extension cord,light bulb,camera,usb stick,power bank'},
ja:{
 id:'パスポート,マイナンバーカード,マイナンバー,保険証,資格確認書,免許証,運転免許,年金手帳,お薬手帳,母子手帳,障害者手帳,診察券,会員カード,図書館カード,身分証,証明書,印鑑証明',
 bank:'通帳,印鑑,はんこ,ハンコ,判子,実印,銀行印,認印,キャッシュカード,クレジットカード,クレカ,小切手,証書,定期',
 key:'鍵,かぎ,カギ,キー,合鍵,合いかぎ,車のキー,玄関の鍵,自転車の鍵,キーホルダー,南京錠',
 money:'現金,お金,へそくり,小銭,財布,指輪,ネックレス,腕時計,時計,ブローチ,真珠,宝石,金,商品券,外貨,お年玉',
 doc:'保険証券,保険,権利証,権利書,契約書,領収書,レシート,請求書,保証書,説明書,取扱説明書,遺言書,確定申告,書類,年賀状,アルバム,写真,手紙',
 glass:'眼鏡,めがね,メガネ,老眼鏡,サングラス,虫めがね,ルーペ,コンタクト,眼鏡ケース',
 med:'薬,くすり,目薬,塗り薬,湿布,補聴器,補聴器の電池,入れ歯,杖,つえ,体温計,血圧計,ばんそうこう,絆創膏,マスク,救急箱,サプリ',
 tech:'リモコン,充電器,充電ケーブル,ケーブル,電池,スマホ,携帯,ケータイ,タブレット,パソコン,イヤホン,懐中電灯,延長コード,電球,カメラ,モバイルバッテリー'},
ko:{
 id:'여권,신분증,주민등록증,운전면허증,면허증,건강보험증,보험증,경로우대증,복지카드,회원카드,도서관카드,가족관계증명서,등본,증명서',
 bank:'통장,도장,인감,인감도장,체크카드,신용카드,현금카드,카드,수표,보안카드,OTP,적금',
 key:'열쇠,키,비상열쇠,보조키,자동차키,차키,현관키,우편함열쇠,자전거열쇠,열쇠고리,자물쇠,카드키',
 money:'현금,돈,비상금,동전,지갑,반지,목걸이,팔찌,귀걸이,시계,손목시계,금,진주,보석,상품권,외화,세뱃돈',
 doc:'보험증권,보험,등기권리증,등기필증,집문서,계약서,영수증,고지서,청구서,보증서,설명서,유언장,서류,앨범,사진,편지',
 glass:'안경,돋보기,돋보기안경,선글라스,확대경,콘택트렌즈,렌즈,안경집',
 med:'약,약봉투,약통,안약,연고,파스,보청기,보청기건전지,틀니,지팡이,체온계,혈압계,반창고,밴드,마스크,구급상자,영양제',
 tech:'리모컨,충전기,충전선,케이블,건전지,배터리,휴대폰,핸드폰,스마트폰,태블릿,노트북,이어폰,손전등,멀티탭,전구,카메라,보조배터리'}}[lang];
var S={en:['bank book|passbook','driving licence|driver license|license|licence','cheque book|checkbook|check book','cheque|check','glasses|glass|spectacles|reading glasses','sunglasses|shades','remote|remote control|clicker','torch|flashlight','phone|mobile|cell phone|cellphone','cash|money','jewelry|jewellery','medicine|pill|tablet|medication|meds','cane|walking stick','denture|false teeth','charger|charging cable|cable','wallet|purse','closet|wardrobe','couch|sofa','fridge|refrigerator','deed|title deed','will|testament','plaster|bandage|band aid'],
ja:['鍵|かぎ|カギ|キー','合鍵|合いかぎ','印鑑|はんこ|ハンコ|判子|実印|銀行印','眼鏡|めがね|メガネ|老眼鏡','虫めがね|ルーペ','薬|くすり','スマホ|携帯|ケータイ','現金|お金','財布|さいふ','杖|つえ','懐中電灯|ライト','キャッシュカード|銀行のカード','説明書|取扱説明書|トリセツ','権利証|権利書','マイナンバーカード|マイナカード|マイナンバー','ばんそうこう|絆創膏|バンドエイド','通帳|つうちょう','押し入れ|押入れ','冷蔵庫|れいぞうこ','時計|腕時計','領収書|レシート'],
ko:['열쇠|키|차키|자동차키','도장|인감|인감도장','휴대폰|핸드폰|스마트폰|전화기','안경|돋보기|돋보기안경','리모컨|리모콘','현금|돈','신분증|주민등록증|민증','운전면허증|면허증','집문서|등기권리증|등기필증|등기','건전지|배터리','손전등|후레쉬|플래시','반창고|밴드|대일밴드','시계|손목시계','영수증|계산서','장롱|옷장','약|약봉투|약통']}[lang].map(function(x){return x.split('|')});
var PL={en:'',ja:'タンス,引き出し,押し入れ,押入れ,クローゼット,本棚,棚,机,テーブル,玄関,台所,キッチン,冷蔵庫,寝室,居間,リビング,和室,仏壇,神棚,金庫,箱,缶,かばん,カバン,バッグ,封筒,ファイル,洗面所,ベッド,枕,ソファ,車,物置,倉庫,靴箱,下駄箱,ポケット,食器棚,戸棚,テレビ台,2階,１階,1階,２階',ko:'장롱,옷장,서랍,책상,책장,선반,식탁,탁자,현관,신발장,부엌,주방,냉장고,안방,침실,거실,화장실,욕실,베란다,창고,금고,상자,박스,통,가방,봉투,파일,침대,베개,소파,차,주머니,찬장,싱크대,화장대,문갑,다락'}[lang].split(',').filter(Boolean).sort(function(a,b){return b.length-a.length});
function clean(t){return String(t||'').replace(/[，。！？、,.!?\s]+$/,'').replace(/^[，。、,.\s]+/,'').trim()}
/* 比對用的樣子：英文留空格、去冠詞和複數；日文韓文去空格 */
function one(w){return w.length>3&&!/(ss|us|is)$/.test(w)&&w!=='glasses'&&w!=='sunglasses'?w.replace(/(ch|sh|x|ss)es$/,'$1').replace(/ies$/,'y').replace(/s$/,''):w}
function norm(s){s=String(s||'').toLowerCase().replace(/[Ａ-Ｚａ-ｚ０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/['’]s\b/g,'').replace(/[，。！？、；：「」『』（）()《》,.!?;:'"“”‘’~～…\-_\/·・]+/g,' ');
 if(lang==='en')return s.split(/\s+/).filter(function(w){return w&&!/^(the|my|our|a|an)$/.test(w)}).map(one).join(' ');return s.replace(/\s+/g,'')}
function has(t,w){if(!t||!w)return false;return lang==='en'?(' '+t+' ').indexOf(' '+w+' ')>=0:t.indexOf(w)>=0}
var V=[];Object.keys(W).forEach(function(c){W[c].split(',').forEach(function(w){V.push({w:norm(w),c:c,raw:w})})});V.sort(function(a,b){return b.w.length-a.w.length});
S=S.map(function(g){return g.map(norm)});
/* 一個字的詞（薬、鍵、약、키、차…）要整個詞才算，不然會在別的字裡誤中 */
function hasV(t,w){if(!has(t,w))return false;if(lang==='en'||w.length>1)return true;return t===w||new RegExp(lang==='ko'?'(^|의|용|의)'+w+'($|통|봉투|상자)':w).test(t)}
function canon(x){var t=norm(x),o=[];V.forEach(function(v){if(hasV(t,v.w)&&!o.some(function(y){return has(y,v.w)}))o.push(v.w)});return o}
function cat(x){var t=norm(split(x).thing),r='';if(!t)return 'other';V.some(function(v){if(hasV(t,v.w)){r=v.c;return true}});if(!r)S.some(function(g){if(g.some(function(w){return hasV(t,w)}))V.some(function(v){if(g.indexOf(v.w)>=0){r=v.c;return true}});return !!r});return r||'other'}
var SPLIT={
en:function(t){var x=t.replace(/^(i|we)(['’]ve| have)?\s+(just\s+)?(put|kept|keep|left|stored|store|hid|moved|placed|leave)\s+/i,'').replace(/^(the|my|our)\s+/i,'');
 var P='(?:on top of|next to|in front of|at the back of|in the|on the|in|inside|on|under|underneath|behind|beside|above|below|at|by|near|between|into|onto|upstairs|downstairs|over)';
 var m=new RegExp('^(.+?)\\s+(?:is|are|was|were)\\s+(?:now\\s+|kept\\s+|stored\\s+|hidden\\s+|put\\s+|over\\s+)*(.+)$','i').exec(x)||new RegExp('^(.+?),?\\s+(?:kept\\s+|stored\\s+|now\\s+)*('+P+'\\b.*)$','i').exec(x)||/^(.+?)\s*(?:→|->|:|=)\s*(.+)$/.exec(x);
 return m?{thing:m[1].trim(),place:m[2].trim()}:{thing:x,place:''}},
ja:function(t){var x=t.replace(/^(わたし|私|ぼく|僕|俺|おれ)(は|が)、?/,''),cut=function(p){return p.replace(/(に|へ|の所に|のところに)?、?(入れた|入れました|入れてある|入れてあります|入れてます|入れています|入れておいた|入れておきました|入っている|入ってる|入っています|入ってます|しまった|しまいました|しまってある|しまってあります|置いた|置きました|置いてある|置いてあります|置いています|置いてます|置いておいた|かけた|かけてある|かけてあります|隠した|隠してある|移した|移しました|ある|あります|いれた|おいた)(よ|ね|から)?$/,'').replace(/(です|だ)(よ|ね)?$/,'').replace(/(に|へ)$/,'').trim()};
 var m=/^(.+?)[はを]、?\s*(.+)$/.exec(x)||/^(.{2,}?|[一-龥])[が]、?\s*(.+)$/.exec(x)||/^(\S+)[\s　]+(.+)$/.exec(x);if(m&&cut(m[2]))return{thing:m[1].trim(),place:cut(m[2])};
 var bi=-1;PL.forEach(function(w){var i=x.indexOf(w);if(i>0&&(bi<0||i<bi))bi=i});return bi>0?{thing:x.slice(0,bi).replace(/の$/,''),place:cut(x.slice(bi))}:{thing:cut(x)||x,place:''}},
ko:function(t){var x=t.replace(/^(나는|저는|내가|제가|우리는)\s+/,''),cut=function(p){return p.replace(/(에다가|에다|에|으로|로)?\s*(잘\s*)?(넣|두었|뒀|둠|놓|놨|놔|있|보관|숨|걸|옮|챙)\S*(\s+(뒀|두었|놨|있|놓았|했)\S*)?$/,'').replace(/(이에요|예요|입니다)$/,'').replace(/(에다가|에다|에)$/,'').trim()};
 var m=/^(.+?)(?:은|는|을|를)\s+(.+)$/.exec(x)||/^(.{2,}?)(?:이|가)\s+(.+)$/.exec(x);if(m&&cut(m[2]))return{thing:m[1].trim(),place:cut(m[2])};
 var bi=-1;PL.forEach(function(w){var i=x.indexOf(' '+w);if(i>0&&(bi<0||i<bi))bi=i});return bi>0?{thing:x.slice(0,bi).trim(),place:cut(x.slice(bi+1))}:{thing:cut(x)||x,place:''}}}[lang];
var SP0=SPLIT;SPLIT=function(t){var m=/^(.+?)\s*(?:→|->|[:：])\s*(.+)$/.exec(t);return m?{thing:m[1].trim(),place:m[2].trim()}:SP0(t)};
function split(t){t=clean(t);if(!t)return{thing:'',place:''};var r=SPLIT(t);if(!r.thing)r.thing=t;return r}
var PRON={en:/^(it|it['’]s|this|that|now|i|we|they|moved|put it|put|its|the thing)$/i,ja:/^(これ|それ|あれ|今|いま|場所|今度)$/,ko:/^(이거|그거|이것|그것|지금|장소|이제)$/}[lang];
function same(a,b){a=norm(a);b=norm(b);if(!a||!b)return false;if(has(a,b)||has(b,a))return true;var ca=canon(a),cb=canon(b);return ca.some(function(x){return cb.indexOf(x)>=0})}
function move(t,thing){t=clean(t);if(!t)return{place:'',other:''};
 if(lang==='en'){var s=t.replace(/^(i|we)?\s*(have\s+)?(put|moved)\s+(it|them)\s+(to\s+)?/i,'').replace(/^(it['’]?s|it is|they['’]?re|they are|now|moved to)\s+(now\s+)?/i,'');if(s!==t)return{place:s,other:''}}
 var r=SPLIT(t);if(!r.place)return{place:lang==='en'?t:r.thing||t,other:''};if(PRON.test(r.thing)||same(r.thing,thing))return{place:r.place,other:''};
 if(canon(r.thing).length)return{place:r.place,other:r.thing};
 if(lang==='en')return{place:t,other:''};return{place:/[はを]|(은|는|을|를)\s/.test(t)?r.place:(lang==='ja'?t.replace(/に.{1,8}$/,''):t),other:/[はを]|(은|는|을|를)\s/.test(t)?r.thing:''}}
var STRIP={en:[/^(please\s+)?(can you\s+|could you\s+|help me\s+)?(where\s+(is|are|did i put|have i put|did i leave)|where['’]?s|find|look(ing)? for|i['’]?m looking for|i am looking for|show me|i can['’]?t find|i cannot find|i lost|search for)\s+/i,/\s+(please|now|again|go|is|are)$/i],
ja:[/(って|は|を|が|の場所は?)?、?(どこ.*|見つからない.*|見当たらない.*|探して.*|さがして.*|探している.*|ない|知らない.*)$/,/[はをがのって]+$/],
ko:[/(은|는|을|를|이|가)?\s*(어디.*|찾아.*|찾고.*|못\s?찾.*|안\s?보.*|없어.*)$/,/(은|는|을|를)$/]}[lang];
function strip(s){var t=clean(s),b=t;STRIP.forEach(function(r){var x=t.replace(r,'').trim();if(x)t=x});if(lang==='en')t=t.replace(/^where\s+/i,'');return norm(t)||norm(b)}
function expand(ts){var o=[];ts.forEach(function(t){if(!t)return;if(o.indexOf(t)<0)o.push(t);S.forEach(function(g){if(g.some(function(w){return hasV(t,w)}))g.forEach(function(w){if(o.indexOf(w)<0)o.push(w)})})});return o}
function near(a,b){if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<(lang==='en'?5:3))return false;var i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
function score(it,terms,c,orig){var text=norm(it.text),thing=norm(it.thing),hist=(it.hist||[]).map(function(h){return norm(h.text)}).join(' | '),al=(it.alias||[]).map(norm),cn=canon(it.thing||it.text),best=0;
 terms.forEach(function(t){if(!t)return;var o=orig&&orig.indexOf(t)>=0?5:0;if(al.indexOf(t)>=0)best=Math.max(best,98);if(has(thing,t))best=Math.max(best,95+o+(thing===t?3:0));else if(t.length>2&&has(t,thing)&&thing.length>1)best=Math.max(best,75);else if(cn.indexOf(t)>=0)best=Math.max(best,78);else if(has(text,t)&&(lang==='en'||t.length>1))best=Math.max(best,60+o);
  else if(lang==='en'){var q=t.split(' '),h=q.filter(function(w){return w.length>2&&(has(thing,w)||thing.split(' ').some(function(x){return near(x,w)}))}).length;if(h)best=Math.max(best,45+Math.round(20*h/q.length))}else if(near(thing,t))best=Math.max(best,52);
  if(!best&&hist&&has(hist,t))best=30});
 if(c&&it.cat===c)best+=best?10:20;return best}
window.FN={norm:norm,strip:strip,split:split,move:move,same:same,canon:canon,cat:cat,expand:expand,score:score};
})();
