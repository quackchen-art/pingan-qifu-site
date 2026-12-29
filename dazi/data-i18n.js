/* 說話變大字：英文、日文、韓文的常用句。不是逐字翻，照各地平常的說法寫；[時] 會換成時間。格式同 data.js */
(function(){
const P={
en:{again:'Say it again',write:"I'll write it down",ans0:['OK','No','Wait a bit'],sep:': ',lvsep:', ',half:h=>h.replace(':00',':30'),
 bodyq:/where.*(hurt|pain|sore)|what.*(hurts|wrong)|feel(ing)? (ill|sick|unwell|bad)/i,
 hours:['7:00','8:00','9:00','10:00','11:00','12:00','1:00','2:00','3:00','4:00','5:00','6:00'],
 cats:{
 eat:['Food & drink',[['Time to eat!',['Coming','Wait a bit','Not hungry']],['What would you like to eat?',['Rice','Noodles','Soup','Bread','Fruit','Anything']],['Want some water?',['Yes','No','Later']],['What would you like to drink?',['Warm water','Tea','Coffee','Milk','Juice','Nothing']],['Want some more?',['Yes','I\'m full']],['Did you take your medicine?',['Yes','Not yet','I forgot']],['Is it good?',['Delicious','Too salty','Too hard','So-so']]]],
 out:['Going out',[["I'm going out. Back soon.",['OK, take care','When?']],["I'll be back at [時].",['OK','Buy me something']],["I'm home!",['Good','Have you eaten?']],["We're leaving soon. Get ready.",['Ready','Wait a bit',"I'd rather not"]],["It's raining. Take an umbrella.",['OK','I know']],["It's cold today. Wear a coat.",['OK',"I'm not cold"]],['Where are you going?',['The park','The shops','A friend\'s','The doctor','For a walk']],['Shall I come with you?',['Yes','No need']]]],
 doc:['At the doctor',[['We see the doctor today.',['OK','What time?',"I don't want to"]],['We leave at [時].',['OK','Wait a bit']],["It's your turn. Let's go in.",['OK']],["Wait here. I'll get the medicine.",['OK',"I'll come too"]],['The doctor asks: where does it hurt?',0,'body'],['They need a blood sample. It\'s quick.',['OK',"I'm nervous"]],['Do you need the toilet?',['Yes','No']],["I'll write down what the doctor said at home.",['OK']]]],
 home:['At home',[["There's a phone call for you.",["I'll take it","Say I'm out",'Who is it?']],["Someone's at the door.",["I'll go",'You go']],['Is the stove off?',["It's off","I'll check",'I forgot']],['The TV is loud. Can I turn it down?',['OK','No']],['Ready for a bath?',['OK','Wait a bit','Not today']],['What are you looking for?',['Glasses','Phone','Keys','Remote','Wallet','Nothing']],['Are you cold?',['Yes','No','Just right']],['Get some sleep.',['OK','In a while']]]],
 love:['Kind words',[['Good morning! Did you sleep well?',['Very well','So-so','Not really']],['Thank you for everything.',["You're welcome",'Thank you']],["Sorry I spoke so loudly.",["It's fine",'I know']],['No rush. Take your time.',['OK']],["I'm here. Don't worry.",['OK','Thank you']],['How are you feeling today?',['Great','So-so','A bit down',"Let's talk"]],['I love you.',['I love you too','❤️']],['Happy birthday!',['Thank you']]]],
 sos:['Emergency',[['Earthquake! Get down, under the table.',['OK']],['Come with me, now!',['OK',"I can't walk"]],['Are you hurt anywhere?',['No','Yes']],["Don't move. I'll get help.",['OK']],["I've called an ambulance. It's coming.",['OK']],['Where does it hurt?',0,'body']]],
 me:['Show someone',[["I can't hear well. Please type it for me.",'type'],['Please speak slowly and face me.',[]],["Please tap me when it's my turn.",[]],['How much is it?','type'],['Where is the toilet?',['Straight on','Left','Right','Upstairs','Downstairs']],['Please call me a taxi. Thank you.',['OK',"Sorry, I can't"]],['Please write it down for me.','type'],["Please call an ambulance for me. I can't hear.",["OK, I'll call"],'','sos'],['Thank you for your help!',[]]]]},
 body:['Head','Eyes','Mouth, teeth','Throat','Chest','Stomach','Arm, shoulder','Back, waist','Leg, knee','Foot','Skin','Weak all over'],
 feel:{h:['Pain','Dizzy','Pressure'],e:['Pain','Itchy',"Can't see well",'Watery'],m:['Pain','Dry',"Can't swallow"],c:['Pain','Tight',"Can't breathe well",'Racing heart'],s:['Pain','Bloated','Nausea','Diarrhea','Constipated'],l:['Pain','Numb','No strength','Swollen'],b:['Pain','Aching',"Can't straighten"],k:['Itchy','Pain','Bleeding','Rash']},
 level:['A little','Medium','Bad','Unbearable'],
 ask:[[/\b(hurt|pain|sore)\b/i,['Yes','No','A little']],[/what.*\b(eat|food|dinner|lunch|breakfast)\b/i,['Rice','Noodles','Soup','Fruit','Anything']],[/what.*drink/i,['Water','Tea','Coffee','Milk','Anything']],[/what time|\bwhen\b/i,['Now','Morning','Afternoon','Evening',"I don't know"]],[/^(have|did) you|\byet\b/i,['Yes','Not yet','I forgot']],[/enough/i,['Enough','Not enough']],[/\b(cold|hot|warm)\b.*\?/i,['Yes','No','Just right']],[/^(do|does|are|is|can|could|will|would|shall|should|may)\b/i,['Yes','No',"I don't know"]],[/\b(who|what|where|which|how|why)\b/i,["I don't know",'Let me think',"I'll write it down"]]]},
ja:{again:'もう一度言って',write:'書いて見せます',ans0:['はい','いいえ','ちょっと待って'],sep:'：',lvsep:'、',half:h=>h+'半',
 bodyq:/どこ.*(痛|つら|具合|悪)|具合.*悪/,
 hours:['7時','8時','9時','10時','11時','12時','1時','2時','3時','4時','5時','6時'],
 cats:{
 eat:['食事・飲み物',[['ごはんですよ！',['いま行く','ちょっと待って','おなかすいてない']],['何が食べたい？',['ごはん','うどん','おかゆ','パン','くだもの','何でもいい']],['お水、飲む？',['飲む','いらない','あとで']],['何が飲みたい？',['お水','お茶','みそ汁','牛乳','コーヒー','いらない']],['もう少し食べる？',['食べる','おなかいっぱい']],['お薬、飲んだ？',['飲んだ','まだ','忘れた']],['おいしい？',['おいしい','しょっぱい','かたい','ふつう']]]],
 out:['おでかけ',[['出かけてくるね。すぐ戻るよ。',['気をつけて','何時に帰る？']],['[時]に帰るね。',['わかった','買い物お願い']],['ただいま！',['おかえり','ごはん食べた？']],['そろそろ出かけるよ。準備してね。',['できた','ちょっと待って','行きたくない']],['雨が降ってるよ。傘を持ってね。',['はい','わかった']],['今日は寒いよ。上着を着てね。',['はい','寒くない']],['どこへ行くの？',['公園','スーパー','友だちの家','病院','さんぽ']],['一緒に行こうか？',['お願い','大丈夫']]]],
 doc:['病院',[['今日は病院へ行く日だよ。',['はい','何時から？','行きたくない']],['[時]に出発するよ。',['はい','ちょっと待って']],['順番だよ。中に入ろう。',['はい']],['ここで待ってて。薬をもらってくるね。',['はい','一緒に行く']],['先生が聞いてるよ。どこがつらい？',0,'body'],['採血するって。すぐ終わるよ。',['はい','こわい']],['トイレ、行く？',['行く','大丈夫']],['先生の話は、家でゆっくり書いて見せるね。',['はい']]]],
 home:['家のこと',[['電話だよ。',['出る','いないと言って','だれから？']],['だれか来たよ。',['見てくる','お願い']],['火は消した？',['消した','見てくる','忘れた']],['テレビの音、少し下げてもいい？',['いいよ','だめ']],['お風呂に入る？',['入る','あとで','今日はやめる']],['何をさがしてるの？',['めがね','電話','かぎ','リモコン','さいふ','何でもない']],['寒くない？',['寒い','大丈夫','ちょうどいい']],['早めに寝てね。',['はい','もう少し']]]],
 love:['気持ちを伝える',[['おはよう！よく眠れた？',['よく眠れた','まあまあ','眠れなかった']],['いつもありがとう。',['どういたしまして','ありがとう']],['ごめんね、声が大きすぎたね。',['大丈夫','わかってるよ']],['あわてなくていいよ。ゆっくりね。',['はい']],['私がいるから、心配しないで。',['はい','ありがとう']],['今日の気分はどう？',['いいよ','ふつう','ちょっとつらい','話したい']],['大好きだよ。',['私も大好き','❤️']],['お誕生日おめでとう！',['ありがとう']]]],
 sos:['緊急',[['地震！伏せて、机の下へ。',['はい']],['早く、一緒に来て！',['はい','歩けない']],['けがはない？',['ない','ある']],['動かないで。人を呼んでくる。',['はい']],['119番したよ。救急車が来るよ。',['はい']],['どこがつらい？',0,'body']]],
 me:['相手に見せる',[['耳が聞こえにくいです。文字を打って見せてください。','type'],['ゆっくり、こちらを向いて話してください。',[]],['順番が来たら、肩をたたいてください。',[]],['おいくらですか？','type'],['トイレはどこですか？',['まっすぐ','左','右','上の階','下の階']],['タクシーを呼んでください。お願いします。',['はい','できません']],['紙に書いてください。','type'],['耳が聞こえません。119番に電話してください。',['はい、かけます'],'','sos'],['ありがとうございました！',[]]]]},
 body:['頭','目','歯・口','のど','胸','おなか','手・肩','腰・背中','足・ひざ','足先','皮ふ','全身がだるい'],
 feel:{h:['痛い','めまい','重い'],e:['痛い','かゆい','見えにくい','涙が出る'],m:['痛い','かわく','飲みこめない'],c:['痛い','苦しい','息ができない','どきどきする'],s:['痛い','はる','吐きそう','下痢','便秘'],l:['痛い','しびれる','力が入らない','はれている'],b:['痛い','だるい','伸ばせない'],k:['かゆい','痛い','血が出る','ぶつぶつ']},
 level:['少し','ふつう','とてもつらい','がまんできない'],
 ask:[[/痛(い|む|くない)/,['痛い','痛くない','少し']],[/(何|なに).*(食べ)/,['ごはん','めん','おかゆ','くだもの','何でもいい']],[/(何|なに).*(飲)/,['お水','お茶','牛乳','コーヒー','何でもいい']],[/何時|いつ/,['いま','朝','昼','夕方','夜','わからない']],[/(た|だ)[？?。]?$|(ました|でした)か/,['はい','まだ','忘れた']],[/足り/,['足りる','足りない']],[/寒|暑/,['はい','いいえ','ちょうどいい']],[/いい[？?]|いいですか|しようか|ますか|る[？?]$/,['はい','いいえ','ちょっと待って']],[/だれ|誰|何|なに|どこ|どの|どう|いくら|なぜ|なんで/,['わからない','考えさせて','書いて見せます']]]},
ko:{again:'다시 말해 줘요',write:'써서 보여 줄게요',ans0:['네','아니요','잠깐만요'],sep:': ',lvsep:', ',half:h=>h+' 반',
 bodyq:/어디.*(아프|아파|불편)/,
 hours:['7시','8시','9시','10시','11시','12시','1시','2시','3시','4시','5시','6시'],
 cats:{
 eat:['식사와 물',[['식사하세요!',['갈게','잠깐만','배 안 고파']],['뭐 드시고 싶어요?',['밥','국수','죽','빵','과일','아무거나']],['물 드릴까요?',['응','아니','이따가']],['뭐 마실래요?',['따뜻한 물','차','국','우유','커피','괜찮아']],['더 드실래요?',['더 줘','배불러']],['약 드셨어요?',['먹었어','아직','깜빡했어']],['맛있어요?',['맛있어','짜','딱딱해','보통']]]],
 out:['나가고 들어올 때',[['나갔다 올게요. 금방 와요.',['조심해','몇 시에 와?']],['[時]에 올게요.',['그래','뭐 좀 사다 줘']],['다녀왔어요!',['어서 와','밥 먹었어?']],['곧 나갈 거예요. 준비하세요.',['다 됐어','잠깐만','가기 싫어']],['비 와요. 우산 챙기세요.',['그래','알았어']],['오늘 추워요. 겉옷 입으세요.',['그래','안 추워']],['어디 가세요?',['공원','시장','친구 집','병원','산책']],['같이 갈까요?',['응','괜찮아']]]],
 doc:['병원',[['오늘 병원 가는 날이에요.',['그래','몇 시에?','가기 싫어']],['[時]에 출발해요.',['그래','잠깐만']],['차례예요. 들어가요.',['그래']],['여기서 기다리세요. 약 받아 올게요.',['그래','같이 가']],['의사 선생님이 물어요. 어디가 아프세요?',0,'body'],['피를 뽑는대요. 금방 끝나요.',['그래','무서워']],['화장실 가실래요?',['응','괜찮아']],['선생님 말씀은 집에서 천천히 써 드릴게요.',['그래']]]],
 home:['집안일',[['전화 왔어요.',['받을게','없다고 해','누구야?']],['누가 왔어요.',['내가 볼게','네가 가 봐']],['가스 잠갔어요?',['잠갔어','가 볼게','깜빡했어']],['TV 소리 좀 줄여도 돼요?',['그래','안 돼']],['목욕하실래요?',['그래','잠깐만','오늘은 안 해']],['뭐 찾으세요?',['안경','휴대폰','열쇠','리모컨','지갑','아니야']],['추우세요?',['추워','안 추워','딱 좋아']],['일찍 주무세요.',['그래','조금 있다가']]]],
 love:['마음 전하기',[['안녕히 주무셨어요?',['잘 잤어','그럭저럭','못 잤어']],['늘 고마워요.',['아니야','나도 고마워']],['미안해요. 목소리가 너무 컸죠.',['괜찮아','알아']],['서두르지 말고 천천히 하세요.',['그래']],['제가 있으니 걱정 마세요.',['그래','고마워']],['오늘 기분 어때요?',['좋아','보통','좀 답답해','얘기하고 싶어']],['사랑해요.',['나도 사랑해','❤️']],['생일 축하해요!',['고마워']]]],
 sos:['긴급',[['지진이에요! 엎드려 탁자 밑으로!',['그래']],['빨리 저랑 가요!',['그래','못 걷겠어']],['다친 데 있어요?',['없어','있어']],['움직이지 마세요. 사람 부를게요.',['그래']],['119에 전화했어요. 구급차가 와요.',['그래']],['어디가 아프세요?',0,'body']]],
 me:['상대에게 보여 주기',[['귀가 잘 안 들려요. 글로 써서 보여 주세요.','type'],['저를 보고 천천히 말해 주세요.',[]],['제 차례가 되면 톡톡 두드려 주세요.',[]],['얼마예요?','type'],['화장실이 어디예요?',['쭉 가세요','왼쪽','오른쪽','위층','아래층']],['택시 좀 불러 주세요. 감사합니다.',['네','안 돼요']],['종이에 적어 주세요.','type'],['귀가 안 들려요. 119에 전화해 주세요.',['네, 걸게요'],'','sos'],['도와주셔서 감사합니다!',[]]]]},
 body:['머리','눈','이·입','목','가슴','배','팔·어깨','허리·등','다리·무릎','발','피부','온몸에 힘이 없음'],
 feel:{h:['아파요','어지러워요','묵직해요'],e:['아파요','가려워요','잘 안 보여요','눈물이 나요'],m:['아파요','말라요','못 삼켜요'],c:['아파요','답답해요','숨이 차요','두근거려요'],s:['아파요','더부룩해요','토할 것 같아요','설사해요','변비예요'],l:['아파요','저려요','힘이 없어요','부었어요'],b:['아파요','쑤셔요','못 펴요'],k:['가려워요','아파요','피가 나요','두드러기가 났어요']},
 level:['조금','보통','많이 불편해요','못 참겠어요'],
 ask:[[/아프|아파|아픈/,['아파','안 아파','조금']],[/(뭐|무엇|뭘).*(먹|드)/,['밥','국수','죽','과일','아무거나']],[/(뭐|무엇|뭘).*마/,['물','차','우유','커피','아무거나']],[/몇 시|언제/,['지금','아침','점심','오후','저녁','몰라']],[/(었|았|했|셨)(어|나|니|죠|어요)/,['응','아직','깜빡했어']],[/추|더우|더워/,['응','아니','딱 좋아']],[/(누구|뭐|무엇|어디|어느|어떻게|얼마|왜)/,['몰라','생각해 볼게','써서 보여 줄게요']],[/(까요|래요|나요|어요|아요|니|까)\??$/,['응','아니','잠깐만']]]}
};
const lang=window.L10?L10.lang:'zh',D=P[lang];window.DZ=D||null;if(!D)return;
window.ANS0=D.ans0;window.HOURS=D.hours;
for(const c of CATS){const [n,s]=D.cats[c.id];c.n=n;c.s=s.map(([t,a,go,k])=>{const o={t};if(a==='type')o.type=1;else if(go==='body')o.go='body';else o.a=a||[];if(k==='sos')o.sos=1;return o;});}
BODY.forEach((b,i)=>{b[0]=D.body[i];});window.FEEL=D.feel;LEVEL.forEach((l,i)=>{l[0]=D.level[i];});
})();
