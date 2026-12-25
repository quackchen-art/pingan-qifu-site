/* 親戚關係引擎：從「我」出發，一步一步走到某個人。
   一步（token）：f爸 m媽 ob哥 yb弟 os姊 ys妹 h老公 w老婆 s兒 d女
   N[人] = {who:關係說明, zh:國語叫法, call:當面叫(TERMS id), ref:跟別人介紹時, tip, name:叫名字就好, to:{步:人 或 [人,人]}} */
var N={}, STEP={f:'爸爸',m:'媽媽',ob:'哥哥',yb:'弟弟',os:'姊姊',ys:'妹妹',h:'老公',w:'老婆',s:'兒子',d:'女兒'};
function P(id,who,zh,o,to){N[id]=Object.assign({id:id,who:who,zh:zh},o||{});N[id].to=to||{};}
var NM={name:1};
P('ME','我自己','我',{},{f:'F',m:'M',ob:'OB',yb:'YB',os:'OS',ys:'YS',h:'H',w:'W',s:'S',d:'D'});
var SIB={s:['OB','ME','YB'],d:['OS','YS']};
P('F','爸爸','爸爸',{call:'abah',sex:'m'},Object.assign({f:'FF',m:'FM',ob:'FOB',yb:'FYB',os:'FS',ys:'FS',w:'M'},SIB));
P('M','媽媽','媽媽',{call:'abu',sex:'f'},Object.assign({f:'MF',m:'MM',ob:'MB',yb:'MB',os:'MS',ys:'MS',h:'F'},SIB));
/* 祖輩 */
P('FF','爸爸的爸爸','爺爺',{call:'agong',sex:'m'},{f:'ATM',m:'ATF',ob:'FF_ob',yb:'FF_yb',os:'FF_si',ys:'FF_si',w:'FM',s:['F','FOB','FYB'],d:'FS'});
P('FM','爸爸的媽媽','奶奶',{call:'ama',sex:'f'},{f:'ATM',m:'ATF',ob:'FM_br',yb:'FM_br',os:'FM_si',ys:'FM_si',h:'FF',s:['F','FOB','FYB'],d:'FS'});
P('MF','媽媽的爸爸','外公',{call:'agong',ref:'guagong',sex:'m',tip:'當面一樣叫「阿公」。要跟別人說清楚是媽媽那邊，才說「外公」。'},{f:'ATM',m:'ATF',ob:'MF_ob',yb:'MF_yb',os:'MF_si',ys:'MF_si',w:'MM',s:'MB',d:['M','MS']});
P('MM','媽媽的媽媽','外婆',{call:'ama',ref:'guama',sex:'f',tip:'當面一樣叫「阿媽」。要跟別人說清楚是媽媽那邊，才說「外媽」。'},{f:'ATM',m:'ATF',ob:'MM_br',yb:'MM_br',os:'MM_si',ys:'MM_si',h:'MF',s:'MB',d:['M','MS']});
P('ATM','阿公或阿媽的爸爸','曾祖父',{call:'atsoo',sex:'m',tip:'曾祖父、曾祖母都叫「阿祖」。'},{w:'ATF'});
P('ATF','阿公或阿媽的媽媽','曾祖母',{call:'atsoo',sex:'f',tip:'曾祖父、曾祖母都叫「阿祖」。'},{h:'ATM'});
/* 阿公阿媽的兄弟姊妹；X＝F(爸爸那邊) 或 M(媽媽那邊)，下一代的叫法不同 */
[['FF','阿公','F'],['MF','外公','M']].forEach(function(a){var g=a[0],n=a[1],x=a[2];
 P(g+'_ob',n+'的哥哥','伯公',{call:'pehkong',sex:'m'},{w:g+'_obw',s:x+'CM',d:x+'CF'});
 P(g+'_obw',n+'的哥哥的太太','伯婆',{call:'mpo',sex:'f'},{h:g+'_ob',s:x+'CM',d:x+'CF'});
 P(g+'_yb',n+'的弟弟','叔公',{call:'tsikkong',sex:'m'},{w:g+'_ybw',s:x+'CM',d:x+'CF'});
 P(g+'_ybw',n+'的弟弟的太太','嬸婆',{call:'tsimpo',sex:'f'},{h:g+'_yb',s:x+'CM',d:x+'CF'});
 P(g+'_si',n+'的姊妹','姑婆',{call:'koopo',sex:'f'},{h:g+'_sih',s:x+'CM',d:x+'CF'});
 P(g+'_sih',n+'的姊妹的先生','姑丈公',{call:'tiunnkong',sex:'m',tip:'姑婆的先生和姨婆的先生，都叫「丈公」。'},{w:g+'_si',s:x+'CM',d:x+'CF'});});
[['FM','阿媽','F'],['MM','外媽','M']].forEach(function(a){var g=a[0],n=a[1],x=a[2];
 P(g+'_br',n+'的兄弟','舅公',{call:'kukong',sex:'m'},{w:g+'_brw',s:x+'CM',d:x+'CF'});
 P(g+'_brw',n+'的兄弟的太太','舅婆',{call:'kimpo',sex:'f'},{h:g+'_br',s:x+'CM',d:x+'CF'});
 P(g+'_si',n+'的姊妹','姨婆',{call:'ipo',sex:'f'},{h:g+'_sih',s:x+'CM',d:x+'CF'});
 P(g+'_sih',n+'的姊妹的先生','姨丈公',{call:'tiunnkong',sex:'m',tip:'姑婆的先生和姨婆的先生，都叫「丈公」。'},{w:g+'_si',s:x+'CM',d:x+'CF'});});
var FAR='這一層各家叫法不同，最常見的是這樣叫。';
P('FCM','爸爸的堂／表兄弟','堂（表）伯、堂（表）叔',{sex:'m'},{});N.FCM.pick=['FCMo','FCMy'];
P('FCMo','爸爸的堂哥、表哥','堂（表）伯',{call:'apeh',sex:'m',tip:FAR},{});P('FCMy','爸爸的堂弟、表弟','堂（表）叔',{call:'atsik',sex:'m',tip:FAR},{});
P('FCF','爸爸的堂／表姊妹','堂（表）姑',{call:'akoo',sex:'f',tip:FAR},{});
P('MCM','媽媽的堂／表兄弟','堂（表）舅',{call:'aku',sex:'m',tip:FAR},{});P('MCF','媽媽的堂／表姊妹','堂（表）姨',{call:'ai',sex:'f',tip:FAR},{});
/* 父母輩 */
var TANG={s:['TB1','TB2'],d:['TS1','TS2']},PIAU={s:['PB1','PB2'],d:['PS1','PS2']};
P('FOB','爸爸的哥哥','伯伯',{call:'apeh',sex:'m'},Object.assign({f:'FF',m:'FM',w:'FOBW',ob:'FOB',os:'FS',ys:'FS',yb:['F','FOB','FYB']},TANG));
P('FOBW','爸爸的哥哥的太太','伯母',{call:'am',sex:'f'},Object.assign({h:'FOB'},TANG));
P('FYB','爸爸的弟弟','叔叔',{call:'atsik',sex:'m'},Object.assign({f:'FF',m:'FM',w:'FYBW',yb:'FYB',os:'FS',ys:'FS',ob:['F','FOB','FYB']},TANG));
P('FYBW','爸爸的弟弟的太太','嬸嬸',{call:'atsim',sex:'f'},Object.assign({h:'FYB'},TANG));
P('FS','爸爸的姊妹','姑姑',{call:'akoo',sex:'f'},Object.assign({f:'FF',m:'FM',h:'FSH',os:'FS',ys:'FS',ob:['F','FOB','FYB'],yb:['F','FOB','FYB']},PIAU));
P('FSH','爸爸的姊妹的先生','姑丈',{call:'kootiunn',sex:'m'},Object.assign({w:'FS'},PIAU));
P('MB','媽媽的兄弟','舅舅',{call:'aku',sex:'m',tip:'哥哥、弟弟都叫「阿舅」。俗語說「天頂天公，地下母舅公」，舅舅最大。'},Object.assign({f:'MF',m:'MM',w:'MBW',ob:'MB',yb:'MB',os:['M','MS'],ys:['M','MS']},PIAU));
P('MBW','媽媽的兄弟的太太','舅媽',{call:'akim',sex:'f'},Object.assign({h:'MB'},PIAU));
P('MS','媽媽的姊妹','阿姨',{call:'ai',sex:'f'},Object.assign({f:'MF',m:'MM',h:'MSH',ob:'MB',yb:'MB',os:['M','MS'],ys:['M','MS']},PIAU));
P('MSH','媽媽的姊妹的先生','姨丈',{call:'itiunn',sex:'m'},Object.assign({w:'MS'},PIAU));
/* 平輩 */
var KB={s:'NB',d:'NG'},KS={s:'NSB',d:'NSG'};
P('OB','哥哥','哥哥',{call:'ahiann',sex:'m'},Object.assign({f:'F',m:'M',w:'OBW',ob:'OB',yb:['OB','ME','YB'],os:'OS',ys:['OS','YS']},KB));
P('OBW','哥哥的太太','嫂嫂',{call:'aso',sex:'f'},Object.assign({h:'OB'},KB));
P('YB','弟弟','弟弟',{ref:'siote',sex:'m',name:1},Object.assign({f:'F',m:'M',w:'YBW',yb:'YB',ob:['OB','ME','YB'],ys:'YS',os:['OS','YS']},KB));
P('YBW','弟弟的太太','弟媳',{ref:'tehu',sex:'f',name:1},Object.assign({h:'YB'},KB));
P('OS','姊姊','姊姊',{call:'atsi',sex:'f'},Object.assign({f:'F',m:'M',h:'OSH',os:'OS',ys:['OS','ME','YS'],ob:'OB',yb:['OB','YB']},KS));
P('OSH','姊姊的先生','姊夫',{call:'tsihu',sex:'m'},Object.assign({w:'OS'},KS));
P('YS','妹妹','妹妹',{ref:'siomue',sex:'f',name:1},Object.assign({f:'F',m:'M',h:'YSH',ys:'YS',os:['OS','ME','YS'],yb:'YB',ob:['OB','YB']},KS));
P('YSH','妹妹的先生','妹夫',{ref:'muesai',sex:'m',name:1},Object.assign({w:'YS'},KS));
[['T','堂','伯伯、叔叔','tp'],['P','表','姑姑、舅舅、阿姨','piau']].forEach(function(a){var c=a[0],z=a[1],o=a[2],r=a[3],t=c=='T';
 P(c+'B1',o+'的兒子，比我大',z+'哥',{call:'ahiann',ref:(t?'tpahiann':'piauhiann'),sex:'m'},Object.assign({w:c+'B1W'},KB));
 P(c+'B1W',z+'哥的太太',z+'嫂',{call:'aso',sex:'f'},Object.assign({h:c+'B1'},KB));
 P(c+'B2',o+'的兒子，比我小',z+'弟',{ref:r+'siote',sex:'m',name:1},Object.assign({w:c+'B2W'},KB));
 P(c+'B2W',z+'弟的太太',z+'弟媳',{ref:'tehu',sex:'f',name:1},Object.assign({h:c+'B2'},KB));
 P(c+'S1',o+'的女兒，比我大',z+'姊',{call:'atsi',ref:(t?'tpatsi':'piautsi'),sex:'f'},Object.assign({h:c+'S1H'},KS));
 P(c+'S1H',z+'姊的先生',z+'姊夫',{call:'tsihu',sex:'m'},Object.assign({w:c+'S1'},KS));
 P(c+'S2',o+'的女兒，比我小',z+'妹',{ref:r+'siomue',sex:'f',name:1},Object.assign({h:c+'S2H'},KS));
 P(c+'S2H',z+'妹的先生',z+'妹夫',{ref:'muesai',sex:'m',name:1},Object.assign({w:c+'S2'},KS));});
/* 另一半 */
P('H','老公','老公',{ref:'ang',sex:'m',name:1,tip:'「翁」是先生的意思，跟別人說「阮翁」就是「我先生」。'},{f:'HF',m:'HM',ob:'HOB',yb:'HYB',os:'HOS',ys:'HYS',w:'ME',s:'S',d:'D'});
P('W','老婆','老婆',{ref:'khantshiu',also:'bou',sex:'f',name:1,tip:'也可以說「某」，「牽手」聽起來更親。'},{f:'WF',m:'WM',ob:'WOB',yb:'WYB',os:'WOS',ys:'WYS',h:'ME',s:'S',d:'D'});
P('HF','老公的爸爸','公公',{call:'abah',ref:'takuann',sex:'m',tip:'「大官」是跟別人介紹時說的，當面跟著老公叫。'},{w:'HM'});
P('HM','老公的媽媽','婆婆',{call:'abu',ref:'take',sex:'f',tip:'「大家」是跟別人介紹時說的，當面跟著老公叫。'},{h:'HF'});
P('HOB','老公的哥哥','大伯',{call:'ahiann',ref:'tuapeh',sex:'m',tip:'當面跟著老公叫「阿兄」。'},{w:'HOBW'});
P('HOBW','老公的哥哥的太太','大嫂',{call:'aso',ref:'tuam',also:'tangsai',sex:'f',tip:'妳們兩個互相是「同姒仔」（妯娌）。'},{h:'HOB'});
P('HYB','老公的弟弟','小叔',{ref:'siotsik',sex:'m',name:1},{w:'HYBW'});
P('HYBW','老公的弟弟的太太','弟媳',{ref:'siotsim',also:'tangsai',sex:'f',name:1,tip:'妳們兩個互相是「同姒仔」（妯娌）。'},{h:'HYB'});
P('HOS','老公的姊姊','大姑',{call:'atsi',ref:'tuaniukoo',sex:'f',tip:'當面跟著老公叫「阿姊」。'},{});
P('HYS','老公的妹妹','小姑',{ref:'siokoo',sex:'f',name:1},{});
P('WF','老婆的爸爸','岳父',{call:'abah',ref:'tiunnlang',sex:'m',tip:'「丈人」是跟別人介紹時說的，當面跟著老婆叫。'},{w:'WM'});
P('WM','老婆的媽媽','岳母',{call:'abu',ref:'tiunnm',sex:'f',tip:'「丈姆」是跟別人介紹時說的，當面跟著老婆叫。'},{h:'WF'});
P('WOB','老婆的哥哥','大舅子',{call:'ahiann',ref:'tuaku',sex:'m',tip:'當面跟著老婆叫「阿兄」。'},{});
P('WYB','老婆的弟弟','小舅子',{ref:'kua',sex:'m',name:1},{});
P('WOS','老婆的姊姊','大姨子',{call:'atsi',ref:'ia',sex:'f',tip:'當面跟著老婆叫「阿姊」。'},{h:'WOSH'});
P('WYS','老婆的妹妹','小姨子',{ref:'ia',sex:'f',name:1},{h:'WYSH'});
P('WOSH','老婆的姊姊的先生','連襟',{call:'tsihu',ref:'tuasesian',sex:'m',tip:'當面跟著老婆叫「姊夫」。「大細腎」是兩個人互相的關係。'},{w:'WOS'});
P('WYSH','老婆的妹妹的先生','連襟',{ref:'tuasesian',sex:'m',name:1,tip:'「大細腎」是兩個人互相的關係。'},{w:'WYS'});
/* 晚輩 */
var SS={ob:'S',yb:'S',os:'D',ys:'D'};
P('S','兒子','兒子',{ref:'hausenn',sex:'m',name:1},Object.assign({w:'SW',s:'GS',d:'GD'},SS));
P('SW','兒子的太太','媳婦',{ref:'sinpu',sex:'f',name:1},{h:'S',s:'GS',d:'GD',f:'CF',m:'CM'});
P('D','女兒','女兒',{ref:'tsabookiann',sex:'f',name:1},Object.assign({h:'DH',s:'GO',d:'GO2'},SS));
P('DH','女兒的先生','女婿',{ref:'kiannsai',sex:'m',name:1},{w:'D',s:'GO',d:'GO2',f:'CF',m:'CM'});
P('CF','親家那邊的爸爸','親家公',{call:'tshinke',sex:'m'},{w:'CM',f:'CFF',m:'CFM'});
P('CM','親家那邊的媽媽','親家母',{call:'tshennm',sex:'f'},{h:'CF',f:'CFF',m:'CFM'});
P('CFF','親家的爸爸','親家的爸爸',{call:'tshinkekong',sex:'m'},{w:'CFM'});P('CFM','親家的媽媽','親家的媽媽',{call:'tshennmpo',sex:'f'},{h:'CFF'});
var GC={s:'GGS',d:'GGS'};
P('GS','兒子的兒子','孫子',{ref:'suna',sex:'m',name:1},Object.assign({f:'S',m:'SW'},GC));P('GD','兒子的女兒','孫女',{ref:'tsaboosun',sex:'f',name:1},Object.assign({h:'GH',f:'S',m:'SW'},GC));
P('GO','女兒的兒子','外孫',{ref:'guasun',sex:'m',name:1},Object.assign({m:'D',f:'DH'},GC));P('GO2','女兒的女兒','外孫女',{ref:'guasun',sex:'f',name:1,tip:'外孫、外孫女都可以說「外孫」。'},Object.assign({h:'GH',m:'D',f:'DH'},GC));
P('GH','孫女的先生','孫女婿',{ref:'sunsai',sex:'m',name:1},GC);
P('GGS','孫子孫女的孩子','曾孫',{ref:'kanasun',sex:'m',name:1},{});
P('NB','兄弟的兒子','姪子',{ref:'tita',sex:'m',name:1},{});P('NG','兄弟的女兒','姪女',{ref:'titlu',sex:'f',name:1},{});
P('NSB','姊妹的兒子','外甥',{ref:'guesing',sex:'m',name:1},{});P('NSG','姊妹的女兒','外甥女',{ref:'guesinglu',sex:'f',name:1},{});
P('KF','認的乾爹','乾爹',{ref:'khepe',call:'khepe',sex:'m'},{});P('KM','認的乾媽','乾媽',{ref:'khebu',call:'khebu',sex:'f'},{});

/* 走一條路，回傳可能的人（通常 1 位，分大小時 2～3 位）；走不到回傳 [] */
function walk(path){
  var set=['ME'];
  for(var i=0;i<path.length;i++){
    var next=[];
    set.forEach(function(id){var t=N[id].to[path[i]];if(!t)return;(Array.isArray(t)?t:[t]).forEach(function(x){if(next.indexOf(x)<0)next.push(x);});});
    set=next; if(!set.length)break;
  }
  var out=[];set.forEach(function(id){(N[id].pick||[id]).forEach(function(x){if(out.indexOf(x)<0)out.push(x);});});
  return out;
}
/* 結果：[{id, follow}]。走不到而且是從另一半出發，就跟著另一半叫 */
function find(path){
  if(!path.length)return [];
  var r=walk(path).filter(function(x){return x!='ME';});
  if(r.length)return r.map(function(x){return{id:x};});
  if(walk(path).length)return [{id:'ME'}];
  if((path[0]=='h'||path[0]=='w')&&path.length>1)return find(path.slice(1)).filter(function(x){return x.id!='ME'&&!x.follow;}).map(function(x){return{id:x.id,follow:path[0]};});
  return [];
}
/* 下一步哪些按鈕有路可走 */
function canStep(path,s){return path.length<5&&find(path.concat(s)).length>0;}
/* 直接找 */
var GROUPS=[
 ['阿公阿媽那一輩',['FF','FM','MF','MM','ATM','FF_ob','FF_obw','FF_yb','FF_ybw','FF_si','FF_sih','FM_br','FM_brw','FM_si','FM_sih']],
 ['爸爸那邊',['F','FOB','FOBW','FYB','FYBW','FS','FSH']],
 ['媽媽那邊',['M','MB','MBW','MS','MSH']],
 ['兄弟姊妹、堂表',['OB','OBW','OS','OSH','YB','YBW','YS','YSH','TB1','TB2','TS1','TS2','PB1','PB2','PS1','PS2']],
 ['老公家',['H','HF','HM','HOB','HOBW','HYB','HYBW','HOS','HYS']],
 ['老婆家',['W','WF','WM','WOB','WYB','WOS','WOSH','WYS','WYSH']],
 ['晚輩',['S','SW','D','DH','GS','GD','GO','GH','GGS','NB','NG','NSB','NSG']],
 ['親家、乾爹乾媽',['CF','CM','CFF','CFM','KF','KM']]];
/* ── 他怎麼叫我 ──
   BACK[人]=[方式, 我是男生, 我是女生]；方式 c＝當面就這樣叫，n＝當面叫名字、跟別人介紹時才這樣說。可以是陣列（看年紀）。 */
var BACK={};
function K(ids,m,a,b){ids.split(' ').forEach(function(x){BACK[x]=[m,a,b];});}
K('F M','n','hausenn','tsabookiann');
K('FF FM FF_ob FF_obw FF_yb FF_ybw FF_si FF_sih FM_br FM_brw FM_si FM_sih MF_ob MF_obw MF_yb MF_ybw MF_si MF_sih MM_br MM_brw MM_si MM_sih','n','suna','tsaboosun');
K('MF MM','n','guasun','guasun');K('ATM ATF','n','kanasun','kanasun');
K('FOB FOBW FYB FYBW FS FSH FCMo FCMy FCF','n','tita','titlu');K('MB MBW MS MSH MCM MCF','n','guesing','guesinglu');
K('OB OS','n','siote','siomue');K('YB YS TB2 TS2 PB2 PS2 TB2W TS2H PB2W PS2H YBW YSH HYB HYS WYB WYS','c','ahiann','atsi');
K('TB1 TS1','n','tpsiote','tpsiomue');K('PB1 PS1','n','piausiote','piausiomue');
K('TB1W TS1H PB1W PS1H','n',null,null);K('OBW','n','siotsik','siokoo');K('OSH','n','kua','ia');
K('H','n','khantshiu','khantshiu');K('W','n','ang','ang');
K('HF HM','n','sinpu','sinpu');K('WF WM','n','kiannsai','kiannsai');
K('HOB HOBW','n','siotsim','siotsim');K('HYB HYBW HYS','c','aso','aso');K('HOS','n','tehu','tehu');
K('WOB WOS','n','muesai','muesai');K('WYB WYS WYSH','c','tsihu','tsihu');K('WOSH','n','tuasesian','tuasesian');
K('S D SW DH','c','abah','abu');K('GS GD GH','c','agong','ama');K('GO GO2','c','agong','ama');K('GGS','c','atsoo','atsoo');
K('NB NG','c',['apeh','atsik'],'akoo');K('NSB NSG','c','aku','ai');
K('CF CM CFF CFM','c','tshinke','tshennm');K('KF KM','n','khekiann','khekiann');
/* ── 幾親等（民法 968～970 條）：[親等, b血親／i姻親, 直系1] ── */
var DEG={};
function Dg(ids,n,k,z){ids.split(' ').forEach(function(x){DEG[x]=[n,k,z];});}
Dg('F M S D',1,'b',1);Dg('FF FM MF MM GS GD GO GO2',2,'b',1);Dg('ATM ATF GGS',3,'b',1);
Dg('OB YB OS YS',2,'b');Dg('FOB FYB FS MB MS NB NG NSB NSG',3,'b');Dg('TB1 TB2 TS1 TS2 PB1 PB2 PS1 PS2 FF_ob FF_yb FF_si FM_br FM_si MF_ob MF_yb MF_si MM_br MM_si',4,'b');
Dg('FCMo FCMy FCF MCM MCF',5,'b');
Dg('SW DH HF HM WF WM',1,'i',1);Dg('GH',2,'i',1);Dg('OBW YBW OSH YSH HOB HYB HOS HYS WOB WYB WOS WYS HOBW HYBW WOSH WYSH',2,'i');
Dg('FOBW FYBW FSH MBW MSH',3,'i');Dg('TB1W TB2W TS1H TS2H PB1W PB2W PS1H PS2H FF_obw FF_ybw FF_sih FM_brw FM_sih MF_obw MF_ybw MF_sih MM_brw MM_sih',4,'i');
function degText(id){var d=DEG[id];if(id=='H'||id=='W')return '配偶（不算親等）';if(!d)return '';return '一二三四五'.charAt(d[0]-1)+'親等'+(d[2]?'直系':'旁系')+(d[1]=='b'?'血親':'姻親');}
/* ── 輩分：3 曾祖…0 平輩…-3 曾孫，用來排序和挑祝福語 ── */
var GEN={ATM:3,ATF:3,F:1,M:1,HF:1,HM:1,WF:1,WM:1,KF:1,KM:1,CF:0,CM:0,CFF:1,CFM:1,S:-1,D:-1,SW:-1,DH:-1,NB:-1,NG:-1,NSB:-1,NSG:-1,GS:-2,GD:-2,GO:-2,GO2:-2,GH:-2,GGS:-3};
function gen(id){if(id in GEN)return GEN[id];if(/^(FF|FM|MF|MM)(_|$)/.test(id))return 2;if(/^(FOB|FYB|FS|MB|MS|FC|MC)/.test(id))return 1;return 0;}
/* ── 排行：大、二、三…、屘（最小）。只有當面叫的那個字可以加排行 ── */
var RANKS=[[0,'不分'],[1,'大'],[2,'二'],[3,'三'],[4,'四'],[5,'五'],[6,'六'],[9,'最小']];
function ranksFor(id){var c=N[id]&&N[id].call;if(!c)return [];var L=RANKS.filter(function(r){return r[0]==0||(TERMS['r'+r[0]+'-'+c]&&!(r[0]==9&&/^(apeh|am|pehkong|mpo)$/.test(c)));});return L.length>1?L:[];}   /* 伯伯上面還有比他小的，不會是最小 */
function rankTerm(id,r){var c=mainTerm(N[id]),x='r'+r+'-'+c;return r&&N[id].call&&TERMS[x]?x:c;}

/* ── 國語怎麼叫 ── N[].zh 是跟別人介紹時的國語；當面叫法不同的寫在 ZC。排行：二叔叔、小阿姨、大哥 */
var ZC={HF:'爸爸',HM:'媽媽',WF:'爸爸',WM:'媽媽',HOB:'哥哥',WOB:'哥哥',HOBW:'嫂嫂',HOS:'姊姊',WOS:'姊姊',WOSH:'姊夫',FCMo:'伯伯',FCMy:'叔叔',FCF:'姑姑',MCM:'舅舅',MCF:'阿姨'};
function zhName(id,r){var z=ZC[id]||N[id].zh;if(!r||rankTerm(id,r)==mainTerm(N[id]))return z;return{1:'大',2:'二',3:'三',4:'四',5:'五',6:'六',9:'小'}[r]+(/^(哥哥|嫂嫂|姊姊)$/.test(z)?z.charAt(0):z);}
/* 別人叫我的那些詞，國語怎麼說。[男,女] 不同時用陣列 */
var TZ={hausenn:'兒子',tsabookiann:'女兒',suna:'孫子',tsaboosun:'孫女',guasun:['外孫','外孫女'],kanasun:['曾孫','曾孫女'],tita:'姪子',titlu:'姪女',guesing:'外甥',guesinglu:'外甥女',siote:'弟弟',siomue:'妹妹',ahiann:'哥哥',atsi:'姊姊',tpsiote:'堂弟',tpsiomue:'堂妹',piausiote:'表弟',piausiomue:'表妹',siotsik:'小叔',siokoo:'小姑',kua:'小舅子',ia:'小姨子',khantshiu:'老婆',bou:'老婆',ang:'老公',sinpu:'媳婦',kiannsai:'女婿',siotsim:'弟媳',tehu:'弟媳',aso:'嫂嫂',muesai:'妹夫',tsihu:'姊夫',tuasesian:'連襟',tangsai:'妯娌',abah:'爸爸',abu:'媽媽',agong:'爺爺',ama:'奶奶',atsoo:['曾祖父','曾祖母'],apeh:'伯伯',atsik:'叔叔',akoo:'姑姑',aku:'舅舅',ai:'阿姨',tshinke:'親家公',tshennm:'親家母',khekiann:['乾兒子','乾女兒']};
function zhBack(id,t,sex){if(/^GO2?$/.test(id))return t=='agong'?'外公':'外婆';if(/^P[BS]2$/.test(id))return t=='ahiann'?'表哥':'表姊';if(/^T[BS]2$/.test(id))return t=='ahiann'?'堂哥':'堂姊';var z=TZ[t]||'';return Array.isArray(z)?(sex?z[sex=='f'?1:0]:''):z;}

/* 主要要大聲念的那個稱呼 */
function mainTerm(p){return p.call||p.ref;}
if(typeof module!='undefined')module.exports={N:N,find:find,walk:walk,canStep:canStep,GROUPS:GROUPS,STEP:STEP,mainTerm:mainTerm,BACK:BACK,DEG:DEG,degText:degText,gen:gen,ranksFor:ranksFor,rankTerm:rankTerm,zhName:zhName,zhBack:zhBack,TZ:TZ};
