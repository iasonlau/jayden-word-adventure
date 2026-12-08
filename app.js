'use strict';

const ASSESS_KEY='zizi_assessment_v1';
const LEARN_KEY='zizi_learning_v1';
const DICTATION_KEY='zizi_dictation_v1';
const root=document.getElementById('root');
const statusEl=document.getElementById('status');
const starEl=document.getElementById('starCount');
const levelEl=document.getElementById('levelCount');
const coinEl=document.getElementById('coinCount');
const dock=document.getElementById('dock');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(key,fallback)=>{try{return{...fallback,...(JSON.parse(localStorage.getItem(key)||'null')||{})}}catch{return fallback}};
const persist=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};

// 題目次序及評分方式與原版相同，確保已儲存的 50 題進度可以繼續使用。
const raw=[
['聽','請揀出蘋果。',['🍎','🐟','🚗'],0,'請揀出蘋果。',1],['聽','請揀出可以飲水嘅物件。',['🧦','🥛','📚'],1,'請揀出可以飲水嘅物件。',1],['聽','請揀出會飛嘅動物。',['🐦','🐕','🐢'],0,'請揀出會飛嘅動物。',1],['聽','請揀出紅色嘅物件。',['🟦','🔴','🟩'],1,'請揀出紅色嘅物件。',1],['聽','請揀出兩個蘋果。',['🍎','🍎🍎','🍎🍎🍎'],1,'請揀出兩個蘋果。',2],['聽','請揀出喺屋企瞓覺會用到嘅物件。',['🛏️','🚲','🥄'],0,'請揀出喺屋企瞓覺會用到嘅物件。',2],['聽','請揀出喺書本下面嘅星星。',['⭐📘','📘⭐','⭐'],1,'請揀出喺書本下面嘅星星。',2],['聽','先揀太陽，再揀月亮。邊組次序啱？',['☀️ → 🌙','🌙 → ☀️','🌙 → ⭐'],0,'先揀太陽，再揀月亮。邊組次序啱？',3],['聽','邊組係先洗手，然後食飯？',['🍚 → 🧼','🧼 → 🍚','🛏️ → 🍚'],1,'邊組係先洗手，然後食飯？',3],['聽','除咗香蕉，請揀另一種水果。',['🍌','🍎','🥕'],1,'除咗香蕉，請揀另一種水果。',3],
['說','請講出呢樣物件嘅名稱。',['🍎'],0,'呢樣係乜嘢？',1],['說','請講出呢隻動物嘅名稱。',['🐈'],0,'呢隻係乜嘢動物？',1],['說','請講出呢個動作。',['🏃'],0,'佢做緊乜嘢？',1],['說','請用一句說話形容圖片。',['👦📖'],0,'請用一句說話形容：一個男仔睇書。',2],['說','請用一句說話形容圖片。',['👧☂️🌧️'],0,'請用一句說話形容：落雨時女仔擔遮。',2],['說','請講一樣你會帶返學嘅物品，並講原因。',['🎒'],0,'請講一樣你會帶返學嘅物品，同埋原因。',2],['說','請用「首先……然後……」講出朝早做嘅兩件事。',['🌅'],0,'請用首先同然後講朝早做嘅兩件事。',3],['說','如果同學跌倒，你會點做？',['🤝'],0,'如果同學跌倒，你會點做？',3],
['讀','揀出「山」字。',['水','山','火'],1,'揀出山字。',1],['讀','揀出「口」字。',['日','目','口'],2,'揀出口字。',1],['讀','揀出「手」字。',['毛','手','牛'],1,'揀出手字。',1],['讀','揀出「大」字。',['太','大','天'],1,'揀出大字。',1],['讀','揀出「雨」字。',['雪','雲','雨'],2,'揀出雨字。',1],['讀','「學校」係邊一個詞語？',['學校','學習','校車'],0,'揀出學校呢個詞語。',2],['讀','「老師」係邊一個詞語？',['老虎','老師','老鼠'],1,'揀出老師呢個詞語。',2],['讀','「旁邊」係咩意思？',['附近嘅一側','好遠嘅地方','最上面'],0,'旁邊係咩意思？',2],['讀','「準備」係咩意思？',['事前安排好','即刻忘記','走開'],0,'準備係咩意思？',2],['讀','「比較」係咩意思？',['將事物放埋一齊睇異同','抄寫十次','隨便揀'],0,'比較係咩意思？',3],['讀','「除了」係咩意思？',['只講同一樣','唔計提到嗰樣，仲有其他','全部都唔可以'],1,'除了係咩意思？',3],['讀','「分別」喺「說出兩者的分別」中係咩意思？',['相同嘅地方','唔同嘅地方','數量最多'],1,'說出兩者嘅分別，即係講佢哋有咩唔同。',3],
['理解','小明在公園跑步。小明在哪裏？',['學校','公園','家裏'],1,'小明喺邊度跑步？',1],['理解','妹妹正在喝水。誰在喝水？',['妹妹','哥哥','爸爸'],0,'邊個飲緊水？',1],['理解','今天下雨，所以小美帶雨傘。小美帶了甚麼？',['帽子','雨傘','手套'],1,'小美帶咗乜嘢？',2],['理解','小明先刷牙，然後吃早餐。哪件事先發生？',['吃早餐','刷牙','睡覺'],1,'邊件事先發生？',2],['理解','書包在椅子的旁邊。書包在哪裏？',['椅子旁邊','桌子下面','門外'],0,'書包喺邊度？',2],['理解','請圈出不是水果的一項。',['蘋果','香蕉','鉛筆'],2,'圈出唔係水果嗰一項。',2],['理解','把以下數字由小至大排列：8、2、5。',['2、5、8','8、5、2','5、2、8'],0,'由小至大排列八、二、五。',3],['理解','「選出正確答案」要做甚麼？',['全部都揀','揀啱嗰個答案','唔使答'],1,'選出正確答案要做乜嘢？',2],['理解','「找出相同之處」係要找甚麼？',['一樣嘅地方','唔同嘅地方','最長嘅字'],0,'找出相同之處係要搵乜嘢？',3],['理解','「根據短文回答」係要點做？',['只靠估','睇短文內容搵答案','唔睇短文'],1,'根據短文回答要點做？',3],['理解','雖然天氣很冷，小華仍然去游泳。哪句正確？',['天氣很熱','小華沒有游泳','小華有游泳'],2,'雖然天氣凍，小華仍然去游泳。',3],['理解','阿明比阿樂高，但比阿欣矮。誰最高？',['阿明','阿樂','阿欣'],2,'阿明比阿樂高，但比阿欣矮。邊個最高？',3],
['寫','請用手指寫出「人」字。',['人'],0,'請寫人字。',1],['寫','請用手指寫出「山」字。',['山'],0,'請寫山字。',1],['寫','請用手指寫出「水」字。',['水'],0,'請寫水字。',1],['寫','請用手指寫出「明」字。',['明'],0,'請寫明字。',2],['寫','請用手指寫出「學」字。',['學'],0,'請寫學字。',2],['寫','請寫出「老師」兩個字。',['老師'],0,'請寫老師兩個字。',2],['寫','請寫出「比較」兩個字。',['比較'],0,'請寫比較兩個字。',3],['寫','請寫一句話，講出你最喜歡嘅活動。',['自由寫句子'],0,'請寫一句話講你最鍾意嘅活動。',3]
];

const vocab=['老師','教室','課室','學校','同學','書包','鉛筆','橡皮','尺子','功課','回答','問題','正確','錯誤','選擇','圈出','填寫','連線','比較','分別','相同','不同','除了','首先','然後','最後','按照','次序','排列','原因','因為','所以','前面','後面','上面','下面','旁邊','中間','左邊','右邊','今天','昨天','明天','早上','晚上','星期','時間','開始','完成','準備','整理','安靜','留心','聆聽','閱讀','書寫','句子','詞語','短文','故事','人物','地點','事情','開心','難過','擔心','勇敢','幫忙','分享','一起','朋友','家庭','爸爸','媽媽','哥哥','妹妹','早餐','午餐','晚餐','水果','蘋果','香蕉','橙子','動物','小鳥','小狗','小貓','天氣','下雨','太陽','月亮','公園','巴士','地鐵','走路','跑步','游泳','洗手','刷牙','睡覺','起床','穿衣','吃飯','喝水','打開','關上','拿起','放下','長短','大小','多少','高低','快慢','輕重','顏色','紅色','藍色','綠色','黃色','黑色','白色','圓形','方形','三角形','數字','一個','兩個','三個','全部','部分','每個','一半','增加','減少','需要','可以','應該','必須','如果','但是','雖然','仍然','只有','已經','正在','看見','知道','明白','記得','忘記','發現','尋找','觀察','描述','解釋','回答問題','根據','適當','以下','以上','其中','其他','一項','兩項','答案','題目','內容','圖片','聲音','讀音','筆畫','筆順','部首','組合','造句','標點','逗號','句號','問號','感嘆號','文章','段落','主角','結局','順序','方法','結果','特別','簡單','困難','清楚','認真','仔細','努力','進步','練習','複習','學習','理解'];
// 教育局《香港小學學習字詞表》只劃分「第一學習階段（小一至小三）」；以下三組是本 App 在該官方範圍內按具體度和理解需要編排的循序練習，並非教育局逐年級指定清單。
const gradeCurriculum={
 p1:{label:'小一',icon:'🌱',words:['人','口','手','足','日','月','山','水','火','天','地','大','小','上面','下面','左邊','右邊','中間','男孩','女孩','爸爸','媽媽','哥哥','妹妹','老師','同學','學校','課室','書包','鉛筆','橡皮','尺子','桌子','椅子','蘋果','香蕉','橙子','小鳥','小狗','小貓','早上','中午','晚上','今天','明天','昨天','吃飯','喝水','洗手','刷牙','起床','睡覺','開心','朋友','紅色','黃色','藍色','綠色','一個','兩個','三個'],sentences:['我今天上學。','媽媽給我一個蘋果。','小鳥在樹上唱歌。']},
 p2:{label:'小二',icon:'🌿',words:['教室','功課','回答','問題','正確','錯誤','選擇','圈出','填寫','連線','開始','完成','準備','整理','安靜','留心','聆聽','閱讀','書寫','句子','詞語','故事','人物','地點','事情','難過','擔心','勇敢','幫忙','分享','一起','家庭','早餐','午餐','晚餐','水果','動物','天氣','下雨','太陽','月亮','公園','巴士','地鐵','走路','跑步','游泳','打開','關上','拿起','放下','長短','大小','多少','高低','快慢','輕重','圓形','方形','三角形'],sentences:['今天下雨，我帶雨傘。','妹妹正在公園跑步。','我們一起整理課室。']},
 p3:{label:'小三',icon:'🌳',words:['比較','分別','相同','不同','除了','首先','然後','最後','按照','次序','排列','原因','因為','所以','前面','後面','旁邊','增加','減少','需要','應該','必須','如果','但是','雖然','仍然','正在','發現','尋找','觀察','描述','解釋','根據','適當','以下','以上','其中','其他','答案','題目','內容','短文','文章','段落','主角','結局','順序','方法','結果','特別','簡單','困難','清楚','認真','仔細','努力','進步','練習','複習','學習','理解'],sentences:['首先洗手，然後吃飯。','因為今天下雨，所以我們留在課室。','雖然題目困難，但是我會仔細思考。']}
};
const dailyBanks={
 p1:{
  zh:[
   {prompt:'請揀出「山」字。',choices:['水','山','火'],answer:'山',say:'請揀出山字。',hint:'山字好似一座山。'},
   {prompt:'小鳥在樹上唱歌。小鳥在哪裏？',choices:['樹上','水中','課室'],answer:'樹上',say:'小鳥喺樹上唱歌。小鳥喺邊度？',hint:'留意句子入面嘅地點。'},
   {prompt:'邊個詞語表示心情很好？',choices:['開心','刷牙','尺子'],answer:'開心',say:'邊個詞語表示心情好好？',hint:'笑瞇瞇嗰種心情。'},
   {prompt:'「上面」的相反詞是甚麼？',choices:['下面','中間','右邊'],answer:'下面',say:'上面嘅相反詞係乜嘢？',hint:'諗吓高同低。'},
   {prompt:'哪一樣是上學用品？',choices:['書包','香蕉','小狗'],answer:'書包',say:'邊一樣係返學用品？',hint:'返學會揹住佢。'},
   {prompt:'先起床，再刷牙。哪件事先做？',choices:['起床','刷牙','睡覺'],answer:'起床',say:'先起床，再刷牙。邊件事先做？',hint:'「先」後面就係答案。'}
  ],
  en:[
   {prompt:'邊一個係「蘋果」嘅英文？',choices:['apple','book','cat'],answer:'apple',say:'邊一個係蘋果嘅英文？',english:'apple',hint:'紅色水果，開頭係 A。'},
   {prompt:'揀出「狗」。',choices:['dog','sun','pen'],answer:'dog',say:'請揀出狗嘅英文。',english:'dog',hint:'開頭係 D。'},
   {prompt:'Which one is a colour?',choices:['red','run','bag'],answer:'red',say:'邊一個係顏色？',english:'Which one is a colour?',hint:'蘋果可以係呢種顏色。'},
   {prompt:'「書」的英文是甚麼？',choices:['book','bird','ball'],answer:'book',say:'書嘅英文係乜嘢？',english:'book',hint:'開頭係 B。'},
   {prompt:'Which word means「太陽」?',choices:['sun','moon','fish'],answer:'sun',say:'邊個英文詞語解太陽？',english:'sun',hint:'白天會見到。'},
   {prompt:'I ___ Jayden.',choices:['am','is','are'],answer:'am',say:'請完成句子，I blank Jayden。',english:'I am Jayden.',hint:'I 後面用 am。'}
  ]
 },
 p2:{
  zh:[
   {prompt:'今天下雨，我帶雨傘。「我」帶了甚麼？',choices:['雨傘','帽子','書包'],answer:'雨傘',say:'今日落雨，我帶雨傘。我帶咗乜嘢？',hint:'答案喺句子後半。'},
   {prompt:'哪個詞語表示「事前安排好」？',choices:['準備','忘記','離開'],answer:'準備',say:'邊個詞語表示事前安排好？',hint:'返學前會做呢件事。'},
   {prompt:'「開始」的相反詞是甚麼？',choices:['完成','整理','選擇'],answer:'完成',say:'開始嘅相反詞係乜嘢？',hint:'一件事做完咗。'},
   {prompt:'我們一起整理課室。誰整理課室？',choices:['我們','老師','妹妹'],answer:'我們',say:'我哋一齊整理課室。邊個整理課室？',hint:'留意句子第一個詞語。'},
   {prompt:'哪一項不是交通工具？',choices:['地鐵','巴士','早餐'],answer:'早餐',say:'邊一樣唔係交通工具？',hint:'其中一樣係食物。'},
   {prompt:'由短至長排列：尺子、鉛筆、繩子。要比較甚麼？',choices:['長短','顏色','輕重'],answer:'長短',say:'由短至長排列，要比較乜嘢？',hint:'題目已經講咗短同長。'}
  ],
  en:[
   {prompt:'Which one means「學校」?',choices:['school','family','garden'],answer:'school',say:'邊個英文詞語解學校？',english:'school',hint:'開頭係 S。'},
   {prompt:'She ___ reading.',choices:['is','are','am'],answer:'is',say:'請完成句子，She blank reading。',english:'She is reading.',hint:'She 後面用 is。'},
   {prompt:'What is the opposite of big?',choices:['small','long','fast'],answer:'small',say:'Big 嘅相反詞係乜嘢？',english:'What is the opposite of big?',hint:'即係「小」。'},
   {prompt:'Which animal can fly?',choices:['bird','dog','turtle'],answer:'bird',say:'邊種動物識飛？',english:'Which animal can fly?',hint:'有翼嘅動物。'},
   {prompt:'「跑步」的英文是甚麼？',choices:['run','read','write'],answer:'run',say:'跑步嘅英文係乜嘢？',english:'run',hint:'開頭係 R。'},
   {prompt:'There ___ two books.',choices:['are','is','am'],answer:'are',say:'請完成句子，There blank two books。',english:'There are two books.',hint:'兩本係眾數，用 are。'}
  ]
 },
 p3:{
  zh:[
   {prompt:'因為今天下雨，所以我們留在課室。為甚麼留在課室？',choices:['因為下雨','因為肚餓','因為放學'],answer:'因為下雨',say:'點解我哋留喺課室？',hint:'「因為」後面交代原因。'},
   {prompt:'「比較」是甚麼意思？',choices:['找出異同','抄寫十次','隨便選擇'],answer:'找出異同',say:'比較係乜嘢意思？',hint:'將兩樣事物放埋一齊睇。'},
   {prompt:'首先洗手，然後吃飯。哪件事後做？',choices:['吃飯','洗手','起床'],answer:'吃飯',say:'首先洗手，然後食飯。邊件事後做？',hint:'「然後」帶出後做嘅事。'},
   {prompt:'「雖然題目困難，但是我會努力。」哪個詞語表示轉折？',choices:['但是','題目','努力'],answer:'但是',say:'邊個詞語表示意思有轉折？',hint:'留意「雖然」後面配合嘅詞語。'},
   {prompt:'哪個詞語表示仔細看？',choices:['觀察','忘記','增加'],answer:'觀察',say:'邊個詞語表示仔細睇？',hint:'科學活動經常會做。'},
   {prompt:'短文的主要人物也叫甚麼？',choices:['主角','結果','段落'],answer:'主角',say:'短文嘅主要人物又叫乜嘢？',hint:'故事圍繞住佢發展。'}
  ],
  en:[
   {prompt:'Jayden goes to school ___ bus.',choices:['by','on','at'],answer:'by',say:'請完成句子，Jayden goes to school blank bus。',english:'Jayden goes to school by bus.',hint:'乘搭交通工具用 by。'},
   {prompt:'What is the past tense of go?',choices:['went','goes','going'],answer:'went',say:'Go 嘅過去式係乜嘢？',english:'What is the past tense of go?',hint:'答案開頭係 W。'},
   {prompt:'Which word means「勇敢」?',choices:['brave','quiet','difficult'],answer:'brave',say:'邊個英文詞語解勇敢？',english:'brave',hint:'唔怕困難。'},
   {prompt:'The book is ___ the table.',choices:['on','between','after'],answer:'on',say:'書本喺枱面，應該用邊個英文介詞？',english:'The book is on the table.',hint:'喺物件上面用 on。'},
   {prompt:'Which sentence is correct?',choices:['She likes apples.','She like apples.','She liking apples.'],answer:'She likes apples.',say:'邊一句英文句子正確？',english:'She likes apples.',hint:'She 後面動詞要加 s。'},
   {prompt:'「因為」的英文是甚麼？',choices:['because','although','before'],answer:'because',say:'因為嘅英文係乜嘢？',english:'because',hint:'開頭係 B。'}
  ]
 }
};
const dailySubjects={zh:{label:'中文',icon:'🀄',className:'chinese'},en:{label:'English',icon:'🔤',className:'english'},math:{label:'數學',icon:'➗',className:'math'}};
const units=Object.entries(gradeCurriculum).map(([grade,g])=>({grade,name:`${g.label}字詞境`,icon:g.icon,words:g.words,color:grade==='p1'?'green':grade==='p2'?'orange':'purple'}));

let state=load(ASSESS_KEY,{index:0,answers:[],started:false,finished:false});
if(!Array.isArray(state.answers))state.answers=[];
let learning=load(LEARN_KEY,{stars:0,known:{},mistakes:{},sessions:0,custom:[],dailyDates:[],dailyRecords:{},dailyInProgress:null});
learning.known=learning.known||{};learning.mistakes=learning.mistakes||{};learning.custom=learning.custom||[];learning.dailyDates=learning.dailyDates||[];
learning.dailyRecords=learning.dailyRecords&&typeof learning.dailyRecords==='object'?learning.dailyRecords:{};learning.dailyInProgress=learning.dailyInProgress||null;
learning.grade=gradeCurriculum[learning.grade]?learning.grade:'p1';
learning.xp=Math.max(0,Number(learning.xp)||0);learning.coins=Math.max(0,Number(learning.coins)||0);learning.arcade=learning.arcade||{plays:0,catchBest:0,memoryBest:0,orderBest:0};learning.inventory=learning.inventory||{};learning.upgrades=learning.upgrades||{boots:0,lens:0,charm:0};learning.cosmetics=learning.cosmetics||{owned:['leaf'],trail:'leaf'};learning.campClaims=learning.campClaims||{};
let dictation=load(DICTATION_KEY,{
 lists:[{id:'starter',name:'試玩範圍',items:['學校','老師','同學','圖書館','努力學習','互相幫助']}],
 activeListId:'starter',best:{memory:0,audio:0},history:[],lastMistakes:[]
});
if(!Array.isArray(dictation.lists)||!dictation.lists.length)dictation.lists=[{id:'starter',name:'試玩範圍',items:['學校','老師','同學','圖書館','努力學習','互相幫助']}];
dictation.best=dictation.best||{memory:0,audio:0};dictation.history=dictation.history||[];dictation.lastMistakes=dictation.lastMistakes||[];
let route='home',chosen=null,practice=null,dailySession=null,recognition=null,recognizedText='',speechRuleIndexOverride=null,handwritingIndex=0,dictationSession=null,dictationMode='listen',dictationRun=null,dictationTimer=null,arcadeSession=null,speechRewarded=false,progressSaving=false,lastSavedStars=learning.stars||0;
const saveState=()=>persist(ASSESS_KEY,state),saveLearning=()=>{const gained=(learning.stars||0)-lastSavedStars;if(gained>0&&!progressSaving){learning.xp+=gained*5;learning.coins+=gained}lastSavedStars=learning.stars||0;persist(LEARN_KEY,learning);updateProgressHud()};
const saveDictation=()=>persist(DICTATION_KEY,dictation);
const levelFor=xp=>Math.floor(Math.max(0,xp)/100)+1;
const rankFor=level=>['嫩芽學徒','森林行者','字靈伙伴','符文守護者','中文探險家'][Math.min(4,Math.floor((level-1)/3))];

function updateProgressHud(){
 if(levelEl)levelEl.textContent=levelFor(learning.xp);if(coinEl)coinEl.textContent=learning.coins||0;if(starEl)starEl.textContent=learning.stars||0;
}
function awardProgress(reason,xp=8,coins=1,stars=0){
 const before=levelFor(learning.xp);learning.xp+=Math.max(0,xp);learning.coins+=Math.max(0,coins);learning.stars=(learning.stars||0)+Math.max(0,stars);progressSaving=true;saveLearning();progressSaving=false;updateProgressHud();
 const leveled=levelFor(learning.xp)>before;toast(`${leveled?'升級！ ':''}${reason} · +${xp} XP${coins?` · 🪙+${coins}`:''}${stars?` · ⭐+${stars}`:''}`);if(leveled){confetti();setTimeout(()=>feedback(`升到 Lv.${levelFor(learning.xp)} ${rankFor(levelFor(learning.xp))}！`),250)}
 return {level:levelFor(learning.xp),leveled};
}
window.ZiziProgress={award:awardProgress,update:updateProgressHud,level:()=>levelFor(learning.xp)};

function updateChrome(label=route){
 statusEl.textContent=label==='home'?'探險基地':label;
 updateProgressHud();
 dock.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.route===route));
 dock.classList.toggle('hidden',route==='assessment'||route==='practice'||route==='home'||route==='dictation-play');
}
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function confetti(){const box=document.getElementById('celebration');box.innerHTML=Array.from({length:30},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i%8)*.06}s">${['⭐','✨','🎉','🟣','🟡','🟢'][i%6]}</i>`).join('');setTimeout(()=>box.innerHTML='',2100)}
function feedback(text,good=true){const el=document.createElement('div');el.className='feedback';el.textContent=(good?'🌟 ':'💡 ')+text;document.body.appendChild(el);if(good)confetti();setTimeout(()=>el.remove(),1100)}
function scrollTop(){window.scrollTo({top:0,behavior:'smooth'})}
function today(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong'}).format(new Date())}
function dailySeed(value){return [...String(value)].reduce((n,c)=>(n*33+c.charCodeAt(0))>>>0,5381)}
function dailyTake(list,seed,count=3){return Array.from({length:Math.min(count,list.length)},(_,i)=>list[(seed+i*5)%list.length]).map(q=>({...q,choices:[...q.choices]}))}
function numberChoices(answer,step=1){return [...new Set([answer,Math.max(0,answer-step),answer+step,answer+step*2])].slice(0,3).map(String)}
function dailyMathQuestions(grade,seed){
 const n=seed%11;
 if(grade==='p1'){
  const a=4+n%6,b=2+(n*3)%6,sum=a+b,big=11+n%8,take=2+(n%5),next=2+(n%6)*2;
  return [
   {prompt:`${a} + ${b} = ?`,choices:numberChoices(sum),answer:String(sum),say:`${a} 加 ${b} 等於幾多？`,hint:'可以由較大嘅數開始向前數。'},
   {prompt:`${big} − ${take} = ?`,choices:numberChoices(big-take),answer:String(big-take),say:`${big} 減 ${take} 等於幾多？`,hint:'用手指逐個數走。'},
   {prompt:`${next}、${next+2}、?、${next+6}`,choices:[String(next+4),String(next+3),String(next+5)],answer:String(next+4),say:'請搵出數列中間欠咗嘅數字。',hint:'每次加二。'}
  ];
 }
 if(grade==='p2'){
  const a=23+n*3,b=12+(n*2)%17,sum=a+b,m=2+n%8,times=[2,5,10][n%3],coins=50+n*5,cost=12+n;
  return [
   {prompt:`${a} + ${b} = ?`,choices:numberChoices(sum,10),answer:String(sum),say:`${a} 加 ${b} 等於幾多？`,hint:'先加十位，再加個位。'},
   {prompt:`${times} × ${m} = ?`,choices:numberChoices(times*m,times),answer:String(times*m),say:`${times} 乘 ${m} 等於幾多？`,hint:`由 ${times} 開始跳住數。`},
   {prompt:`Jayden 有 $${coins}，買文具用了 $${cost}，還有多少？`,choices:numberChoices(coins-cost,5),answer:String(coins-cost),say:`Jayden 有 ${coins} 蚊，用咗 ${cost} 蚊，仲有幾多蚊？`,hint:'「還有」通常要用減法。'}
  ];
 }
 const a=126+n*13,b=78+n*7,total=a+b,divisor=2+n%5,quotient=4+n%7,mul=divisor*quotient,whole=24+(n%5)*6,part=whole/3;
 return [
  {prompt:`${a} + ${b} = ?`,choices:numberChoices(total,10),answer:String(total),say:`${a} 加 ${b} 等於幾多？`,hint:'對齊個位、十位同百位。'},
  {prompt:`${mul} ÷ ${divisor} = ?`,choices:numberChoices(quotient),answer:String(quotient),say:`${mul} 除以 ${divisor} 等於幾多？`,hint:'諗返邊個數乘除數會得到被除數。'},
  {prompt:`${whole} 的三分之一是多少？`,choices:[String(part),String(part*2),String(whole-1)],answer:String(part),say:`${whole} 嘅三分之一係幾多？`,hint:'將總數平均分成三份。'}
 ];
}
function makeDailyQuestions(date=today(),grade=learning.grade){
 const seed=dailySeed(`${date}-${grade}`),bank=dailyBanks[grade]||dailyBanks.p1;
 const prepare=(questions,subject,offset)=>questions.map((q,i)=>{const shift=(seed+offset+i)%q.choices.length,choices=[...q.choices.slice(shift),...q.choices.slice(0,shift)];return{...q,choices,id:`${subject}-${i}`,subject}});
 return [
  ...prepare(dailyTake(bank.zh,seed,3),'zh',1),
  ...prepare(dailyTake(bank.en,seed+2,3),'en',3),
  ...prepare(dailyMathQuestions(grade,seed+4),'math',5)
 ];
}
function recentDailyRecords(limit=7){return Object.entries(learning.dailyRecords).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,limit)}
function dailyStreak(){
 const dates=new Set(Object.keys(learning.dailyRecords).filter(d=>learning.dailyRecords[d]?.complete));let cursor=new Date(`${today()}T00:00:00+08:00`),count=0;
 if(!dates.has(today()))cursor.setDate(cursor.getDate()-1);
 while(count<366){const key=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong'}).format(cursor);if(!dates.has(key))break;count++;cursor.setDate(cursor.getDate()-1)}
 return count;
}
function gradePicker(){return `<div class="grade-picker" role="group" aria-label="選擇程度">${Object.entries(gradeCurriculum).map(([key,g])=>`<button data-grade="${key}" class="${learning.grade===key?'selected':''}">${g.icon} ${g.label}</button>`).join('')}</div><p class="curriculum-note">依據教育局《香港小學學習字詞表》第一學習階段範圍；小一至小三為本 App 循序編排，並非教育局逐級指定。</p>`}
function bindGradePicker(rerender){root.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>{learning.grade=b.dataset.grade;saveLearning();rerender()})}
function speak(text){
 if(window.ZiziVoice){window.ZiziVoice.speak(text,{role:'narrator'});return}
 if(!('speechSynthesis'in window)){toast('呢個瀏覽器未能讀題，請家長幫忙讀出。');return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='zh-HK';u.rate=.82;u.pitch=1.05;
 const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang.toLowerCase()==='zh-hk')||voices.find(v=>/cantonese|hong kong|粵語/i.test(v.name))||null;
 speechSynthesis.speak(u);if(!u.voice)toast('裝置未有廣東話語音，讀音可能唔準確。');
}
function speakEnglish(text){
 if(!('speechSynthesis'in window)){toast('呢個瀏覽器未能播放英文讀音。');return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.78;
 const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang.toLowerCase()==='en-gb')||voices.find(v=>v.lang.toLowerCase().startsWith('en'))||null;speechSynthesis.speak(u);
}
function enterLearningScene(kind,title){
 document.body.classList.add('realm-learning');document.body.dataset.learning=kind;
 const section=root.querySelector('section');if(!section)return;section.classList.add('learning-arena',`learning-${kind}`);
 section.insertAdjacentHTML('afterbegin',`<div class="learning-world" aria-hidden="true"><i></i><i></i><i></i><div class="learning-spirit">${({arcade:'🎮',speech:'🎙️',write:'✍️',dictation:'📜',words:'🔤',daily:'🎯',assessment:'🏆',parent:'🏡'})[kind]||'✨'}</div><div class="learning-world-title">${title}</div></div>`);
}

function go(next){if(recognition){try{recognition.abort()}catch{}recognition=null}clearInterval(dictationTimer);if(next!=='home')window.ZiziGame?.unmount?.();route=next;updateChrome();({home:renderHome,dictation:renderDictation,map:renderMap,daily:renderDaily,parent:renderParent}[next]||renderHome)();scrollTop()}
document.getElementById('brandHome').onclick=()=>go('home');
dock.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.route));

function renderHome(){
 if(window.ZiziGame)return window.ZiziGame.mount();
 updateChrome('home');const remaining=Math.max(0,50-state.answers.length),dailyRecord=learning.dailyRecords[today()],dailyDone=Boolean(dailyRecord?.complete),dailyScore=dailyRecord?.best?.total||0;
 root.innerHTML=`
 <section class="hero">
  <div><span class="hero-badge">今日探險任務</span><h1>你好，文字探險家！</h1><p>同阿字一齊穿過森林、解開詞語謎題，逐步儲齊中文超能力。</p>
  <div class="actions"><button class="btn mint" id="heroDaily">${dailyDone?'查看／再做今日練習':'開始 Jayden 每日練習'}</button><button class="btn ghost" id="heroMap">打開冒險地圖</button></div></div>
  <div class="hero-character" aria-label="探險狐狸阿字正在揮手"><span class="hero-spark">✨</span><span class="fox-emoji">🦊</span><span class="character-callout">一齊出發！</span></div>
 </section>
 <div class="section-head"><h2>Jayden 今日練習</h2><span class="muted tiny">${dailyDone?`已完成 · ${dailyScore}/9 分`:'約 8–10 分鐘'}</span></div>
 <div class="quest-strip"><div class="qicon">${dailyDone?'🏅':'🎯'}</div><div><b>${dailyDone?'中、英、數今日已完成':'中文、English、數學各 3 題'}</b><div class="muted tiny">${dailyDone?`最佳 ${dailyScore}/9 分 · 連續 ${dailyStreak()} 日`:'逐科記分，中途離開亦可以繼續。'}</div></div><button class="btn ${dailyDone?'secondary':'mint'}" id="dailyBtn">${dailyDone?'查看':'開始'}</button></div>
 <div class="section-head"><h2>選擇冒險</h2></div>
 <div class="mission-grid">
  <button class="mission orange" id="dictation"><span class="mission-icon">✍️</span><b>默書基地</b><small>背默、讀默、影相掃描學校範圍同比分</small></button>
  <button class="mission purple" id="assess"><span class="mission-icon">🏆</span><b>50 題能力大冒險</b><small>${state.finished?'已完成，可查看報告':state.answers.length?`已完成 ${state.answers.length} 題，尚餘 ${remaining} 題`:'保留原有 50 題評估與進度'}</small></button>
  <button class="mission green" id="words"><span class="mission-icon">🗺️</span><b>認字冒險地圖</b><small>${Object.keys(learning.known).length} 個已練詞語 · 7 個世界</small></button>
  <button class="mission orange" id="speakHouse"><span class="mission-icon">🎙️</span><b>說話屋</b><small>iPhone 廣東話辨認、重試與家長後備評分</small></button>
 </div>
 <section class="card" style="margin-top:18px"><div class="install-note"><span>📲</span><div><b>可以加到 iPhone／iPad 主畫面</b><div class="muted tiny">用 Safari 開啟，按「分享」→「加入主畫面」，就可以像 App 一樣使用及離線開啟。</div></div></div></section>`;
 const daily=()=>go('daily');document.getElementById('heroDaily').onclick=daily;document.getElementById('dailyBtn').onclick=daily;document.getElementById('heroMap').onclick=()=>go('map');document.getElementById('words').onclick=()=>go('map');
 document.getElementById('dictation').onclick=()=>go('dictation');document.getElementById('assess').onclick=startAssessment;document.getElementById('speakHouse').onclick=renderSpeechLab;
}

function activeDictationList(){
 return dictation.lists.find(x=>x.id===dictation.activeListId)||dictation.lists[0];
}
function cleanDictationItems(items){
 return [...new Set(items.map(x=>String(x).trim()).filter(x=>x&&x.length<=40))].slice(0,60);
}
function extractScopeItems(text){
 return cleanDictationItems(String(text)
  .replace(/\r/g,'\n')
  .replace(/(?:默書|温習|溫習)?範圍\s*[：:]/g,'\n')
  .replace(/\s+(?=\d{1,2}[.、)）])/g,'\n')
  .split(/\n|[、；;]+/)
  .map(x=>x.replace(/^\s*(?:第?[一二三四五六七八九十]+[課頁]?[、.．:：]?|[（(]?\d{1,2}[）).、．:]|[-•●▪︎◆★])\s*/,'').trim())
  .filter(x=>x&&!/^(默書|默書範圍|溫習範圍|温習範圍|姓名|日期|班別|頁數)$/.test(x))
  .filter(x=>/[\u3400-\u9fff]/.test(x)));
}
function renderDictation(){
 updateChrome('默書基地');const list=activeDictationList(),items=cleanDictationItems(list.items||[]),history=dictation.history[0];
 const best=Math.max(dictation.best.memory||0,dictation.best.audio||0);
 root.innerHTML=`<div class="dictation-hub">
 <section class="dictation-hero"><span class="dictation-eyebrow">⚡ 今次先做好一件事</span><h1>默書，變成一場挑戰。</h1><p>用學校真正嘅範圍練背默同讀默。每題即時比分、儲連勝，錯字自動留低再練。</p>
  <div class="dictation-scoreboard"><div class="score-chip"><b>${items.length}</b><small>今次題目</small></div><div class="score-chip"><b>${best}</b><small>最佳分數</small></div><div class="score-chip"><b>${history?history.score+'/'+history.total:'未開局'}</b><small>上次成績</small></div></div>
 </section>
 <section class="dictation-modes">
  <button class="dictation-mode memory" id="startMemory"><span class="play-badge">開始</span><span class="mode-icon">🧠</span><b>背默挑戰</b><small>限時睇清楚每個詞語，答案收埋之後先默寫。</small></button>
  <button class="dictation-mode audio" id="startAudio"><span class="play-badge">開始</span><span class="mode-icon">🔊</span><b>讀默挑戰</b><small>唔顯示答案，由 App 用廣東話逐題讀出。</small></button>
 </section>
 <section class="scope-card"><div class="scope-toolbar"><div><span class="route-label">📚 今次默書範圍</span><h2 style="margin:12px 0 3px">${esc(list.name)}</h2></div><span class="scope-count">${items.length} 題</span></div>
  <label class="muted" for="scopeSelect">已儲存範圍</label><select id="scopeSelect" class="answer-input" style="font-size:17px;text-align:left;margin:7px 0 14px">${dictation.lists.map(x=>`<option value="${esc(x.id)}" ${x.id===list.id?'selected':''}>${esc(x.name)}（${(x.items||[]).length}題）</option>`).join('')}</select>
  <div class="scope-words">${items.length?items.slice(0,16).map(x=>`<span class="scope-word">${esc(x)}</span>`).join(''):'<span class="muted">未有題目，請影相或者手動輸入。</span>'}${items.length>16?`<span class="scope-word">＋${items.length-16}</span>`:''}</div>
  <div class="scan-zone"><div class="scan-icon">📷</div><div><b>影低學校默書紙</b><div class="muted tiny">辨認印刷繁體字，所有處理喺裝置內完成。首次下載中文字庫可能要等 1–3 分鐘；手寫字或模糊相片要手動改。</div></div><button class="btn" id="scanScope">影相／揀相</button><input id="scopePhoto" type="file" accept="image/*" capture="environment" class="hidden"></div>
  <img id="scopePreview" class="photo-preview hidden" alt="默書範圍相片預覽"><div id="ocrBox" class="hidden"><p id="ocrStatus" class="muted">準備辨認…</p><div class="ocr-progress"><i id="ocrBar"></i></div></div>
  <div class="scope-editor"><label for="scopeName"><b>範圍名稱</b></label><input id="scopeName" class="answer-input" style="font-size:18px;text-align:left;margin:7px 0 14px" value="${esc(list.name)}" maxlength="30"><label for="scopeText"><b>題目（每行一題）</b></label><textarea id="scopeText" placeholder="例如：&#10;快樂&#10;圖書館&#10;我們要互相幫助">${esc(items.join('\n'))}</textarea><div class="actions"><button class="btn mint" id="saveScope">儲存呢個範圍</button><button class="btn secondary" id="newScope">建立新範圍</button></div></div>
 </section></div>`;
 document.getElementById('startMemory').onclick=()=>startDictation('memory');
 document.getElementById('startAudio').onclick=()=>startDictation('audio');
 document.getElementById('scanScope').onclick=()=>document.getElementById('scopePhoto').click();
 document.getElementById('scopePhoto').onchange=e=>scanSchoolScope(e.target.files?.[0]);
 document.getElementById('scopeSelect').onchange=e=>{dictation.activeListId=e.target.value;saveDictation();renderDictation()};
 document.getElementById('saveScope').onclick=saveScopeFromEditor;
 document.getElementById('newScope').onclick=()=>{const next={id:'scope-'+Date.now(),name:'新默書範圍',items:[]};dictation.lists.unshift(next);dictation.activeListId=next.id;saveDictation();renderDictation()};
}
function saveScopeFromEditor(){
 const list=activeDictationList(),name=document.getElementById('scopeName').value.trim()||'學校默書',items=cleanDictationItems(document.getElementById('scopeText').value.split(/\n|[、；;]+/));
 list.name=name;list.items=items;saveDictation();toast(`已儲存 ${items.length} 題`);renderDictation();
}
function loadTesseract(){
 if(window.Tesseract)return Promise.resolve();
 if(loadTesseract.pending)return loadTesseract.pending;
 loadTesseract.pending=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';script.crossOrigin='anonymous';script.onload=resolve;script.onerror=()=>reject(new Error('load'));document.head.appendChild(script)});
 return loadTesseract.pending;
}
async function scanSchoolScope(file){
 if(!file)return;if(!file.type.startsWith('image/')){toast('請揀相片檔案');return}
 const preview=document.getElementById('scopePreview'),box=document.getElementById('ocrBox'),status=document.getElementById('ocrStatus'),bar=document.getElementById('ocrBar');
 preview.src=URL.createObjectURL(file);preview.classList.remove('hidden');box.classList.remove('hidden');status.textContent='下載繁體中文辨字工具…';bar.style.width='5%';
 try{
  await loadTesseract();
  const worker=await Tesseract.createWorker('chi_tra+eng',1,{logger:m=>{if(!status)return;const pct=Math.round((m.progress||0)*100);bar.style.width=Math.max(8,pct)+'%';const names={'loading tesseract core':'載入辨字引擎','initializing tesseract':'啟動辨字引擎','loading language traineddata':'下載繁體中文字庫','initializing api':'準備文字分析','recognizing text':'辨認相片文字'};status.textContent=(names[m.status]||'正在處理')+(pct?' '+pct+'%':'…')}});
  const result=await worker.recognize(file);await worker.terminate();const items=extractScopeItems(result.data.text||'');
  bar.style.width='100%';if(items.length)document.getElementById('scopeText').value=items.join('\n');status.textContent=items.length?`辨認到 ${items.length} 項。請家長改正錯字，再按儲存。`:'未能清楚辨認，原有範圍已保留。請用光線充足、正面拍攝嘅印刷文字相片。';
 }catch(err){status.textContent='今次辨認唔成功。相片仍然只留喺裝置內，可以手動輸入範圍。';bar.style.width='0%'}
}
function startDictation(mode,overrideItems){
 const items=cleanDictationItems(overrideItems||activeDictationList().items||[]);if(!items.length){toast('請先加入默書範圍');return}
 clearInterval(dictationTimer);dictationRun={mode,items,index:0,score:0,streak:0,bestStreak:0,correct:0,partial:0,mistakes:[],phase:mode==='memory'?'study':'answer',saved:false};
 route='dictation-play';updateChrome(mode==='memory'?'背默挑戰':'讀默挑戰');renderDictationGame();
}
function renderDictationGame(){
 if(dictationRun.index>=dictationRun.items.length){finishDictation();return}
 const run=dictationRun,word=run.items[run.index],progress=Math.round(run.index/run.items.length*100),memoryStudy=run.mode==='memory'&&run.phase==='study';
 root.innerHTML=`<section class="dictation-game"><div class="game-top"><button class="game-exit" id="exitGame" aria-label="離開默書">✕</button><div class="game-progress"><i style="width:${progress}%"></i></div><div class="game-score"><b>${run.score}</b><small>第 ${run.index+1} / ${run.items.length} 題</small></div></div>
 <div class="game-stage">${memoryStudy?`
  <div class="memory-card"><span class="route-label">🧠 記住佢</span><div class="target-word">${esc(word)}</div><div class="countdown" id="memoryCountdown">8</div><p class="muted">睇清楚字形同次序，時間到就會收埋。</p><button class="btn coral" id="hideWord">我記住喇</button></div>`:`
  <div class="answer-panel">${run.mode==='audio'?'<span class="route-label">🔊 聽清楚先寫</span><button class="listen-orb" id="playDictation" aria-label="播放廣東話">🔊</button><p>可以重播，唔會扣分。</p>':'<span class="route-label">✍️ 而家默寫</span><h2 style="margin-top:22px">答案已經收埋</h2><p>直接喺下面畫板寫出嚟，唔使另外用紙。</p>'}
   <div class="dictation-pad-shell" id="dictationPadShell"><div class="dictation-pad-head"><div><b>Jayden 手寫板</b><small id="padStatus">用手指或 Apple Pencil 開始寫</small></div><span aria-hidden="true">✍️</span></div><div class="dictation-pad-grid"><canvas id="dictationPad" width="1400" height="600" aria-label="默書手寫答案區"></canvas></div><div class="dictation-pad-tools"><button class="pad-tool" id="undoStroke" disabled>↶ 復原一筆</button><button class="pad-tool clear" id="clearWriting" disabled>清除重寫</button></div></div>
   <div class="actions" style="justify-content:center"><button class="btn mint" id="revealDictation" disabled>寫好，睇答案</button></div>
   <div id="dictationReveal" class="hidden"><div class="reveal-answer"><small>正確答案</small><b>${esc(word)}</b><p>同上面 Jayden 寫嘅答案比較吓。</p></div><p>家長比較畫板答案，再計分：</p><div class="mark-grid"><button class="mark-btn correct" data-mark="correct"><b>＋10</b>完全正確</button><button class="mark-btn close" data-mark="partial"><b>＋5</b>差少少</button><button class="mark-btn wrong" data-mark="wrong"><b>＋0</b>未啱</button></div></div>
  </div>`}</div>
 <div style="text-align:center;min-height:38px">${run.streak>=2?`<span class="combo-pill">🔥 ${run.streak} 連勝</span>`:''}</div></section>`;
 document.getElementById('exitGame').onclick=()=>{if(confirm('離開今次默書？今局分數唔會儲存。'))go('dictation')};
 if(memoryStudy){document.getElementById('hideWord').onclick=hideMemoryWord;startMemoryCountdown()}
 else{const play=document.getElementById('playDictation');if(play){play.onclick=()=>speak(word);setTimeout(()=>speak(word),350)}setupDictationPad();document.getElementById('revealDictation').onclick=()=>revealDictationAnswer(word)}
}
function startMemoryCountdown(){
 clearInterval(dictationTimer);let left=8;dictationTimer=setInterval(()=>{left--;const el=document.getElementById('memoryCountdown');if(el)el.textContent=left;if(left<=0)hideMemoryWord()},1000);
}
function hideMemoryWord(){clearInterval(dictationTimer);dictationRun.phase='answer';renderDictationGame()}
function normaliseWritten(s){return String(s).replace(/[\s，。！？、,.!?]/g,'').trim()}
function revealDictationAnswer(word){
 const pad=document.getElementById('dictationPad');if(!pad?.dataset.hasInk){toast('先喺手寫板寫低答案啦');return}
 const box=document.getElementById('dictationReveal');box.classList.remove('hidden');document.getElementById('revealDictation').disabled=true;pad.dataset.locked='1';pad.classList.add('locked');document.getElementById('undoStroke').disabled=true;document.getElementById('clearWriting').disabled=true;document.getElementById('padStatus').textContent='答案已鎖定，請同正確答案比較';
 root.querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>markDictation(b.dataset.mark));
 box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function setupDictationPad(){
 const canvas=document.getElementById('dictationPad'),ctx=canvas.getContext('2d'),undo=document.getElementById('undoStroke'),clear=document.getElementById('clearWriting'),reveal=document.getElementById('revealDictation'),status=document.getElementById('padStatus');let active=null;const strokes=[];
 const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height,p:e.pressure||.5}};
 const drawStroke=stroke=>{if(!stroke.length)return;ctx.strokeStyle='#17254f';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(stroke[0].x,stroke[0].y);if(stroke.length===1)ctx.lineTo(stroke[0].x+.1,stroke[0].y+.1);else stroke.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()};
 const redraw=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);strokes.forEach(drawStroke);canvas.dataset.hasInk=strokes.length?'1':'';undo.disabled=!strokes.length;clear.disabled=!strokes.length;reveal.disabled=!strokes.length;status.textContent=strokes.length?`已寫 ${strokes.length} 筆 · 可以復原或清除`:'用手指或 Apple Pencil 開始寫'};
 canvas.onpointerdown=e=>{if(canvas.dataset.locked)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);active=[point(e)];strokes.push(active);drawStroke(active)};
 canvas.onpointermove=e=>{if(!active||canvas.dataset.locked)return;e.preventDefault();const events=e.getCoalescedEvents?.()||[e];events.forEach(event=>active.push(point(event)));redraw()};
 const finish=e=>{if(!active)return;e?.preventDefault?.();active=null;redraw()};canvas.onpointerup=finish;canvas.onpointercancel=finish;canvas.onlostpointercapture=finish;
 undo.onclick=()=>{if(canvas.dataset.locked)return;strokes.pop();redraw()};clear.onclick=()=>{if(canvas.dataset.locked)return;strokes.length=0;redraw()};redraw();
}
function markDictation(mark){
 const run=dictationRun,word=run.items[run.index],points=mark==='correct'?10:mark==='partial'?5:0;run.score+=points;
 if(mark==='correct'){run.correct++;run.streak++;run.bestStreak=Math.max(run.bestStreak,run.streak);learning.stars+=2}else{run.streak=0;run.mistakes.push(word);if(mark==='partial'){run.partial++;learning.stars+=1}}
 saveLearning();starEl.textContent=learning.stars||0;root.querySelectorAll('[data-mark]').forEach(x=>x.disabled=true);feedback(mark==='correct'?'全對！＋10 分':mark==='partial'?'差少少，＋5 分':'留低再練',mark!=='wrong');
 setTimeout(()=>{run.index++;run.phase=run.mode==='memory'?'study':'answer';renderDictationGame();scrollTop()},850);
}
function finishDictation(){
 const run=dictationRun,total=run.items.length*10,pct=Math.round(run.score/total*100),modeName=run.mode==='memory'?'背默':'讀默';
 if(!run.saved){dictation.best[run.mode]=Math.max(dictation.best[run.mode]||0,run.score);dictation.lastMistakes=[...new Set(run.mistakes)];dictation.history.unshift({date:new Date().toISOString(),mode:run.mode,score:run.score,total,list:activeDictationList().name});dictation.history=dictation.history.slice(0,20);saveDictation();run.saved=true}
 confetti();root.innerHTML=`<section class="dictation-game" style="text-align:center"><div class="game-stage"><div><span class="dictation-eyebrow">🏁 ${modeName}完成</span><h1 style="font-size:clamp(34px,7vw,58px);margin:18px 0 8px">${pct>=90?'超強！':pct>=70?'好有進步！':'再練一次會更好！'}</h1><div class="result-ring" style="--score-angle:${pct*3.6}deg"><div><strong>${run.score}</strong><br><span>/ ${total} 分</span></div></div><p>完全正確 ${run.correct} 題 · 差少少 ${run.partial} 題 · 最長 ${run.bestStreak} 連勝</p>${run.mistakes.length?`<h3>下次要再見面</h3><div class="mistake-list">${[...new Set(run.mistakes)].map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'<p class="combo-pill">🏆 全部過關</p>'}<div class="actions" style="justify-content:center"><button class="btn mint" id="retryDictation">再玩一次</button>${run.mistakes.length?'<button class="btn coral" id="retryMistakes">只練錯字</button>':''}<button class="btn secondary" id="dictationHome">返回默書基地</button></div></div></div></section>`;
 document.getElementById('retryDictation').onclick=()=>startDictation(run.mode,run.items);const retry=document.getElementById('retryMistakes');if(retry)retry.onclick=()=>startDictation(run.mode,[...new Set(run.mistakes)]);document.getElementById('dictationHome').onclick=()=>go('dictation');
}

const shuffled=list=>[...list].map(value=>({value,sort:Math.random()})).sort((a,b)=>a.sort-b.sort).map(x=>x.value);
function arcadeProgress(){const level=levelFor(learning.xp),inside=learning.xp%100;return `<div class="arcade-progress"><div><span>Lv.${level}</span><b>${rankFor(level)}</b><small>${inside} / 100 XP</small></div><div class="arcade-xp"><i style="width:${inside}%"></i></div><strong>🪙 ${learning.coins}</strong></div>`}
function renderLearningArcade(){
 window.ZiziGame?.unmount?.();route='practice';updateChrome('互動學習小屋');arcadeSession=null;
 root.innerHTML=`<section class="card arcade-hub"><span class="route-label">🎮 伙伴訓練營</span><h1>每次玩都有新挑戰</h1><p class="muted">揀一個訓練場。每局會換字詞，答題可以儲 XP、金幣同升級。</p>${arcadeProgress()}${gradePicker()}<div class="arcade-portals"><button data-arcade="catch" class="arcade-portal catch"><span>✨</span><b>字靈捕捉</b><small>聽廣東話，在飛動字靈中捉啱目標 · 8 回合</small><em>每題 + XP</em></button><button data-arcade="memory" class="arcade-portal memory"><span>🧩</span><b>記憶樹洞</b><small>翻牌配對中文字，記住位置 · 3 對</small><em>完成 + 25 XP</em></button><button data-arcade="order" class="arcade-portal order"><span>🪄</span><b>次序魔法陣</b><small>依次序踏上符文，練首先、然後、最後 · 5 關</small><em>完成 + 30 XP</em></button></div><div class="arcade-records"><span>玩過 <b>${learning.arcade.plays||0}</b> 局</span><span>捕捉最高 <b>${learning.arcade.catchBest||0}</b></span><span>次序最高 <b>${learning.arcade.orderBest||0}</b></span></div><div class="actions"><button class="btn secondary" id="arcadeHome">返回森境</button></div></section>`;
 enterLearningScene('arcade','伙伴訓練營');bindGradePicker(renderLearningArcade);root.querySelectorAll('[data-arcade]').forEach(b=>b.onclick=()=>startArcade(b.dataset.arcade));document.getElementById('arcadeHome').onclick=()=>go('home');
}
function startArcade(kind){
 learning.arcade.plays=(learning.arcade.plays||0)+1;saveLearning();
 if(kind==='memory'){const words=shuffled(gradeCurriculum[learning.grade].words).slice(0,3);arcadeSession={kind,cards:shuffled([...words,...words]).map((word,id)=>({id,word,open:false,matched:false})),first:null,lock:false,matches:0,moves:0};return renderMemoryGame()}
 if(kind==='order'){arcadeSession={kind,round:0,right:0,sets:[['早上','中午','晚上'],['首先','然後','最後'],['準備','開始','完成'],['上面','中間','下面'],['昨天','今天','明天']]};return renderOrderGame()}
 const pool=shuffled(gradeCurriculum[learning.grade].words);arcadeSession={kind,round:0,right:0,words:pool.slice(0,8)};renderCatchGame();
}
function arcadeHeader(title,round,total){return `<div class="question-top"><span class="route-label">${title}</span><b>${round} / ${total}</b></div><div class="progress"><span style="width:${round/total*100}%"></span></div>`}
function renderCatchGame(){
 const s=arcadeSession;if(s.round>=8)return finishArcade('catch',s.right,8,30,8);const target=s.words[s.round],pool=gradeCurriculum[learning.grade].words,others=shuffled(pool.filter(x=>x!==target)).slice(0,5),choices=shuffled([target,...others]);
 root.innerHTML=`<section class="card question-card arcade-game catch-game">${arcadeHeader('✨ 字靈捕捉',s.round+1,8)}<div class="arcade-mascot">🦊<i>聽清楚，捉住佢！</i></div><button class="btn secondary speaker" id="catchHear">🔊 再聽一次</button><div class="catch-field">${choices.map((word,i)=>`<button data-catch="${esc(word)}" style="--delay:${i*.13}s;--drift:${i%2?'1':'-1'}">${esc(word)}</button>`).join('')}</div><button class="btn ghost" id="leaveArcade">返回訓練營</button></section>`;enterLearningScene('arcade','字靈捕捉');const hear=()=>speak(target);document.getElementById('catchHear').onclick=hear;document.getElementById('leaveArcade').onclick=renderLearningArcade;setTimeout(hear,250);
 root.querySelectorAll('[data-catch]').forEach(b=>b.onclick=()=>{if(b.dataset.catch===target){s.right++;learning.known[target]=(learning.known[target]||0)+1;b.classList.add('caught');awardProgress('捉到字靈',5,1,0);feedback('捉到啦！');root.querySelectorAll('[data-catch]').forEach(x=>x.disabled=true);setTimeout(()=>{s.round++;renderCatchGame()},700)}else{b.classList.add('miss');b.disabled=true;learning.mistakes[target]=(learning.mistakes[target]||0)+1;saveLearning();toast('差少少！再聽一次，字靈仲喺度。');hear()}});
}
function renderMemoryGame(){
 const s=arcadeSession;root.innerHTML=`<section class="card question-card arcade-game memory-game">${arcadeHeader('🧩 記憶樹洞',s.matches,3)}<div class="arcade-mascot">🦊<i>翻兩塊一樣嘅符文</i></div><div class="memory-board">${s.cards.map(card=>`<button data-card="${card.id}" class="${card.open||card.matched?'open':''} ${card.matched?'matched':''}" aria-label="${card.open||card.matched?card.word:'未翻開的符文'}"><span>✦</span><b>${esc(card.word)}</b></button>`).join('')}</div><p class="muted" style="text-align:center">已配對 ${s.matches} / 3 · 翻牌 ${s.moves} 次</p><button class="btn ghost" id="leaveArcade">返回訓練營</button></section>`;enterLearningScene('arcade','記憶樹洞');document.getElementById('leaveArcade').onclick=renderLearningArcade;
 root.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>flipMemory(Number(b.dataset.card)));
}
function flipMemory(id){
 const s=arcadeSession,card=s.cards.find(x=>x.id===id);if(s.lock||card.open||card.matched)return;card.open=true;if(s.first===null){s.first=id;renderMemoryGame();return}s.moves++;const first=s.cards.find(x=>x.id===s.first);if(first.word===card.word){first.matched=card.matched=true;s.matches++;s.first=null;awardProgress('配對成功',6,1,0);speak(card.word);if(s.matches===3){learning.arcade.memoryBest=Math.max(learning.arcade.memoryBest||0,Math.max(1,12-s.moves));saveLearning();return setTimeout(()=>finishArcade('memory',3,3,25,6),650)}renderMemoryGame()}else{s.lock=true;renderMemoryGame();setTimeout(()=>{first.open=card.open=false;s.first=null;s.lock=false;renderMemoryGame()},850)}
}
function renderOrderGame(){
 const s=arcadeSession;if(s.round>=5)return finishArcade('order',s.right,5,30,8);const sequence=s.sets[s.round],picked=s.picked||[];
 root.innerHTML=`<section class="card question-card arcade-game order-game">${arcadeHeader('🪄 次序魔法陣',s.round+1,5)}<div class="arcade-mascot">🦊<i>由第一步開始踏符文</i></div><button class="btn secondary speaker" id="orderHear">🔊 聽完整次序</button><div class="order-path">${sequence.map((word,i)=>`<span class="${i<picked.length?'lit':''}">${i+1}<b>${i<picked.length?word:'？'}</b></span>`).join('<i>→</i>')}</div><div class="order-runes">${shuffled(sequence).map(word=>`<button data-order="${esc(word)}" ${picked.includes(word)?'disabled':''}>${esc(word)}</button>`).join('')}</div><p class="tip">提示：${s.round===0?'一日由早到晚':s.round===1?'做事有先後':s.round===2?'先準備，才開始':s.round===3?'由高至低':s.round===4?'時間向前行':''}</p><button class="btn ghost" id="leaveArcade">返回訓練營</button></section>`;enterLearningScene('arcade','次序魔法陣');document.getElementById('orderHear').onclick=()=>speak(sequence.join('，'));document.getElementById('leaveArcade').onclick=renderLearningArcade;root.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>chooseOrder(b.dataset.order));
}
function chooseOrder(word){const s=arcadeSession,sequence=s.sets[s.round],picked=s.picked||[];if(word!==sequence[picked.length]){toast(`先搵「${sequence[picked.length]}」，再試一次！`);speak(sequence[picked.length]);return}picked.push(word);s.picked=picked;awardProgress('踏中符文',3,1,0);if(picked.length===sequence.length){s.right++;feedback('次序啱晒！');setTimeout(()=>{s.round++;s.picked=[];renderOrderGame()},750)}else renderOrderGame()}
function finishArcade(kind,right,total,bonusXp,bonusCoins){
 const key=kind==='catch'?'catchBest':kind==='order'?'orderBest':'memoryBest';learning.arcade[key]=Math.max(learning.arcade[key]||0,right);saveLearning();awardProgress('完成訓練場',bonusXp,bonusCoins,1);confetti();
 root.innerHTML=`<section class="card question-card arcade-finish" style="text-align:center"><div class="finish-fox">🦊</div><div class="finish-stars">✨ 🪙 ⭐ ✨</div><h1>訓練完成！</h1><p class="prompt">完成 ${right} / ${total} 個挑戰</p><p class="muted">獲得 ${bonusXp} XP、${bonusCoins} 金幣同 1 粒星星</p>${arcadeProgress()}<div class="actions" style="justify-content:center"><button class="btn mint" id="arcadeAgain">再玩一次</button><button class="btn secondary" id="arcadeMenu">揀另一個遊戲</button><button class="btn ghost" id="arcadeForest">返回森境</button></div></section>`;enterLearningScene('arcade','訓練完成');document.getElementById('arcadeAgain').onclick=()=>startArcade(kind);document.getElementById('arcadeMenu').onclick=renderLearningArcade;document.getElementById('arcadeForest').onclick=()=>go('home');
}

function renderCamp(){
 window.ZiziGame?.unmount?.();route='practice';updateChrome('伙伴營地');const u=learning.upgrades,owned=learning.cosmetics.owned||['leaf'],treasures=learning.rpgTreasures||{},companions=learning.companions||[],chests=Object.values(treasures).reduce((a,b)=>a+Number(b||0),0);
 const quests=[{id:'motes',icon:'✦',name:'字光研究',now:learning.rpgMotes||0,goal:12,reward:[25,12]},{id:'friends',icon:'🧚',name:'伙伴相遇',now:learning.rpgEncounters||0,goal:3,reward:[35,15]},{id:'chests',icon:'🧰',name:'寶箱收藏',now:chests,goal:3,reward:[40,18]}];
 const upgrades=[{id:'boots',icon:'🥾',name:'疾風鞋',copy:'森境移動速度提升',level:u.boots||0},{id:'lens',icon:'🔮',name:'字光鏡',copy:'導航充能時間縮短',level:u.lens||0},{id:'charm',icon:'🍀',name:'尋寶鈴',copy:'支線寶箱金幣增加',level:u.charm||0}];
 const trails=[{id:'leaf',icon:'🍃',name:'葉影',cost:0},{id:'star',icon:'⭐',name:'星光',cost:35},{id:'petal',icon:'🌸',name:'花瓣',cost:50},{id:'bubble',icon:'🫧',name:'泡泡',cost:70}];
 root.innerHTML=`<section class="card camp-hub"><span class="route-label">🏕️ 伙伴營地</span><h1>令每次冒險都有收穫</h1><p class="muted">完成長線任務、培養探索技能，再換上喜歡嘅足跡。</p>${arcadeProgress()}<div class="camp-scene"><div class="camp-fire">🔥</div><div class="camp-party">${companions.length?companions.slice(-6).map((x,i)=>`<span title="${esc(x)}" style="--i:${i}">🧚<small>${esc(x)}</small></span>`).join(''):'<p>去森境尋找第一位字靈伙伴啦！</p>'}</div></div><h2>任務告示板</h2><div class="camp-quests">${quests.map(x=>{const done=x.now>=x.goal,claimed=learning.campClaims[x.id];return `<article><span>${x.icon}</span><div><b>${x.name}</b><small>${Math.min(x.now,x.goal)} / ${x.goal}</small><i><em style="width:${Math.min(100,x.now/x.goal*100)}%"></em></i></div><button data-claim="${x.id}" ${!done||claimed?'disabled':''}>${claimed?'已領取':done?`領取 🪙${x.reward[1]}`:'未完成'}</button></article>`}).join('')}</div><h2>探索技能</h2><div class="upgrade-grid">${upgrades.map(x=>{const max=x.level>=3,cost=[20,35,55][x.level]||0;return `<article><span>${x.icon}</span><div><b>${x.name} Lv.${x.level}</b><small>${x.copy}</small></div><button data-upgrade="${x.id}" ${max?'disabled':''}>${max?'滿級':`🪙 ${cost}`}</button></article>`}).join('')}</div><h2>冒險足跡</h2><div class="trail-shop">${trails.map(x=>{const has=owned.includes(x.id),equipped=learning.cosmetics.trail===x.id;return `<button data-trail="${x.id}" data-cost="${x.cost}" class="${equipped?'equipped':''}"><span>${x.icon}</span><b>${x.name}</b><small>${equipped?'使用中':has?'點擊裝備':`🪙 ${x.cost}`}</small></button>`}).join('')}</div><h2>收藏袋</h2><div class="inventory-grid">${Object.entries({...learning.inventory,...treasures}).filter(([,n])=>n).map(([name,n])=>`<span><b>${esc(name)}</b><small>× ${n}</small></span>`).join('')||'<p class="muted">探索水果、支線寶箱同伙伴收藏品會放喺呢度。</p>'}</div><div class="actions"><button class="btn mint" id="campAdventure">帶住裝備去冒險</button><button class="btn secondary" id="campArcade">去訓練營</button></div></section>`;
 enterLearningScene('arcade','伙伴營地');root.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>buyCampUpgrade(b.dataset.upgrade));root.querySelectorAll('[data-trail]').forEach(b=>b.onclick=()=>buyCampTrail(b.dataset.trail,Number(b.dataset.cost)));root.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>claimCampQuest(b.dataset.claim,quests));document.getElementById('campAdventure').onclick=()=>go('home');document.getElementById('campArcade').onclick=renderLearningArcade;
}
function buyCampUpgrade(id){const level=learning.upgrades[id]||0,cost=[20,35,55][level];if(level>=3)return;if(learning.coins<cost){toast(`仲差 ${cost-learning.coins} 個金幣`);return}learning.coins-=cost;learning.upgrades[id]=level+1;saveLearning();feedback('探索技能升級！');renderCamp()}
function buyCampTrail(id,cost){const owned=learning.cosmetics.owned||['leaf'];if(!owned.includes(id)){if(learning.coins<cost){toast(`仲差 ${cost-learning.coins} 個金幣`);return}learning.coins-=cost;owned.push(id)}learning.cosmetics.owned=owned;learning.cosmetics.trail=id;saveLearning();feedback('換上新足跡！');renderCamp()}
function claimCampQuest(id,quests){const q=quests.find(x=>x.id===id);if(!q||q.now<q.goal||learning.campClaims[id])return;learning.campClaims[id]=true;awardProgress(`完成${q.name}`,q.reward[0],q.reward[1],1);renderCamp()}

function renderSpeechLab(){
 route='practice';speechRuleIndexOverride=10;speechRewarded=false;updateChrome('說話屋');
 const supported=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition);
 root.innerHTML=`<section class="card question-card speech-quest"><div class="question-top"><span class="route-label">🎙️ 回聲洞穴</span><b>聲音精靈試煉</b></div><div class="echo-orbs" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></div><h1>叫醒蘋果聲音精靈</h1><p class="muted">望住圖案講出名稱，洞穴會用光圈回應。錄音唔會儲存。</p><div class="picture spirit-picture">🍎<span>✨</span></div><div class="mic-panel"><b>大聲講：「蘋果」</b><p class="muted tiny">第一次使用會詢問咪高峰權限。</p><button class="mic-button" id="micButton" aria-label="開始錄音">${supported?'🎙️':'👨‍👩‍👦'}</button><div class="transcript" id="transcript">${supported?'撳住聲音寶石開始':'此瀏覽器未提供語音辨認'}</div><p id="speechHint" class="muted tiny">辨認到關鍵詞，聲音精靈就會亮起。</p><button class="btn secondary hidden" id="retrySpeech">🔁 再召喚一次</button></div><div class="actions"><button class="btn" id="fullAssess">進入完整能力冒險</button><button class="btn secondary" id="speechHome">返回森境</button></div></section>`;
 enterLearningScene('speech','回聲洞穴');setupSpeaking();document.getElementById('fullAssess').onclick=()=>{speechRuleIndexOverride=null;startAssessment()};document.getElementById('speechHome').onclick=()=>{speechRuleIndexOverride=null;go('home')};
}

function renderHandwritingLab(){
 window.ZiziGame?.unmount?.();route='practice';updateChrome('手寫工房');
 const targets=[...new Set(gradeCurriculum[learning.grade].words.join('').replace(/[，。！？、]/g,''))].slice(0,30),target=targets[handwritingIndex%targets.length];
 root.innerHTML=`<section class="card question-card rune-workshop"><div class="question-top"><span class="route-label">✍️ 符文工房</span><b>${gradeCurriculum[learning.grade].label} · 第 ${handwritingIndex%targets.length+1} 枚</b></div>${gradePicker()}<h1>畫出「${target}」字，注入字光</h1><p class="muted">守護字由香港初小第一學習階段字詞抽出；每完成一筆，符文能量就會上升。</p><button class="btn secondary speaker" id="playPrompt">🔊 聽守護字讀音</button><div class="rune-meter"><i id="runeEnergy"></i><span id="strokeCount">0 筆字光</span></div><div class="rune-pad"><canvas class="writing-pad" id="pad" width="760" height="300" aria-label="手寫符文區"></canvas></div><div class="actions"><button class="btn secondary" id="clearPad">清除符文</button><button class="btn ghost" id="showTarget">顯示守護字</button><button class="btn" id="sealRune">✨ 完成符文</button></div><p class="info hidden" id="target">守護字：<b>${target}</b></p><div class="actions"><button class="btn" id="anotherWord">下一枚符文</button><button class="btn secondary" id="writingAssess">完整能力冒險</button><button class="btn ghost" id="writingHome">返回森境</button></div></section>`;
 enterLearningScene('write','符文工房');bindGradePicker(()=>{handwritingIndex=0;renderHandwritingLab()});setupCanvas();document.getElementById('playPrompt').onclick=()=>speak(target);document.getElementById('sealRune').onclick=()=>{const strokes=Number(document.getElementById('pad').dataset.strokes||0),button=document.getElementById('sealRune');feedback(strokes?'符文亮起嚟啦！':'先畫幾筆，注入字光啦',Boolean(strokes));if(strokes&&!button.dataset.done){button.dataset.done='1';button.disabled=true;awardProgress('完成手寫符文',12,3,1)}};document.getElementById('anotherWord').onclick=()=>{handwritingIndex++;renderHandwritingLab()};document.getElementById('writingAssess').onclick=()=>startAssessment();document.getElementById('writingHome').onclick=()=>go('home');
}

function renderDictationLab(){
 window.ZiziGame?.unmount?.();document.body.classList.add('realm-learning');route='practice';updateChrome('默書工房');
 dictationMode=learning.dictationMode||'listen';const grade=gradeCurriculum[learning.grade],saved=(learning.dictationWords||grade.words.slice(0,8)).join('\n');
 root.innerHTML=`<section class="card question-card dictation-card"><span class="route-label">📜 寶箱默書</span><h1>選擇聽默或默寫</h1><p class="muted">聽默會讀出廣東話；默寫會先顯示內容，收起後憑記憶書寫。</p><div class="dictation-chest" aria-hidden="true">🧰<i>✨</i></div><div class="dictation-mode" role="group" aria-label="選擇默書模式"><button data-dictation-mode="listen" class="${dictationMode==='listen'?'selected':''}"><b>🔊 聽默</b><small>聽廣東話後書寫</small></button><button data-dictation-mode="memory" class="${dictationMode==='memory'?'selected':''}"><b>👀 默寫</b><small>先看、記憶、收起再寫</small></button></div>${gradePicker()}<div class="dictation-presets"><button data-dictation-preset="${grade.words.slice(0,8).join(',')}">${grade.icon} ${grade.label}核心字詞</button><button data-dictation-preset="${grade.words.slice(8,16).join(',')}">🧭 ${grade.label}進階詞語</button><button data-dictation-preset="${grade.sentences.join(',')}">📖 ${grade.label}短句</button></div><textarea id="dictationWords" rows="7">${esc(saved)}</textarea><div class="actions"><button class="btn" id="startDictation">打開寶箱開始${dictationMode==='memory'?'默寫':'聽默'}</button><button class="btn secondary" id="dictationHome">返回森境</button></div><p class="curriculum-note">字詞取自教育局第一學習階段參考範圍；亦可貼上學校本週默書內容。</p></section>`;
 enterLearningScene('dictation','聽默・默寫寶箱');bindGradePicker(()=>{learning.dictationWords=gradeCurriculum[learning.grade].words.slice(0,8);saveLearning();renderDictationLab()});
 root.querySelectorAll('[data-dictation-mode]').forEach(b=>b.onclick=()=>{dictationMode=b.dataset.dictationMode;learning.dictationMode=dictationMode;saveLearning();renderDictationLab()});root.querySelectorAll('[data-dictation-preset]').forEach(b=>b.onclick=()=>document.getElementById('dictationWords').value=b.dataset.dictationPreset.split(',').join('\n'));document.getElementById('startDictation').onclick=()=>{const words=document.getElementById('dictationWords').value.split(/[\n,，]/).map(x=>x.trim()).filter(x=>x).slice(0,30);if(!words.length){toast('請先輸入默書內容');return}learning.dictationWords=words;learning.dictationMode=dictationMode;saveLearning();dictationSession={words,index:0,right:0,retry:[],mode:dictationMode};renderDictationRound()};document.getElementById('dictationHome').onclick=()=>go('home');
}
function renderDictationRound(){
 if(dictationSession.index>=dictationSession.words.length){const s=dictationSession;learning.dictation=learning.dictation||{sessions:0,right:0,total:0,retry:[]};learning.dictation.sessions++;learning.dictation.right+=s.right;learning.dictation.total+=s.words.length;learning.dictation.retry=[...new Set([...(learning.dictation.retry||[]),...s.retry])].slice(-50);saveLearning();awardProgress('打開默書寶箱',Math.max(10,s.right*5),Math.max(2,s.right*2),s.right);root.innerHTML=`<section class="card question-card dictation-card dictation-finish" style="text-align:center"><div class="dictation-chest open">🧰<i>✨</i></div><h1>寶箱打開咗！</h1><p class="prompt">收集到 ${s.right} / ${s.words.length} 顆字詞寶石</p><div class="word-cloud">${s.retry.length?s.retry.map(w=>`<span>${esc(w)}</span>`).join(''):'<span>全部完成，叻叻！</span>'}</div><div class="actions" style="justify-content:center"><button class="btn" id="dictationAgain">再開一個寶箱</button><button class="btn secondary" id="dictationFinish">返回森境</button></div></section>`;enterLearningScene('dictation','寶箱默書');document.getElementById('dictationAgain').onclick=renderDictationLab;document.getElementById('dictationFinish').onclick=()=>go('home');return}
 const word=dictationSession.words[dictationSession.index],memory=dictationSession.mode==='memory';root.innerHTML=`<section class="card question-card dictation-card dictation-battle"><div class="question-top"><span class="route-label">📜 ${memory?'默寫記憶門':'廣東話聽默'}</span><b>寶石 ${dictationSession.index+1} / ${dictationSession.words.length}</b></div><div class="progress"><span style="width:${dictationSession.index/dictationSession.words.length*100}%"></span></div><div class="dictation-lives">${Array.from({length:dictationSession.words.length},(_,i)=>`<i class="${i<dictationSession.index?'found':''}">◆</i>`).join('')}</div>${memory?`<div class="memory-preview" id="memoryPreview"><small>仔細看，記住字形和次序</small><b>${esc(word)}</b><button class="btn" id="hideMemory">我記住了，收起文字</button></div>`:''}<div id="dictationWriting" class="${memory?'hidden':''}"><h1>${memory?'憑記憶寫出剛才內容':'聽守護聲音，寫低答案'}</h1>${memory?'':`<button class="btn secondary speaker" id="hearDictation">🔊 再聽守護聲音</button>`}<input id="dictationInput" class="dictation-input" autocomplete="off" autocorrect="off" placeholder="可以喺呢度輸入答案"><div class="rune-pad"><canvas class="writing-pad" id="pad" width="760" height="300" aria-label="${memory?'默寫':'默書'}手寫區"></canvas></div><div class="actions"><button class="btn secondary" id="clearPad">清除筆跡</button><button class="btn" id="revealDictation">🔐 開鎖睇答案</button></div><div id="dictationReveal" class="dictation-reveal hidden"><small>寶箱密語</small><b>${esc(word)}</b><div class="score-options"><button class="choice" data-dictation-score="right">💎 收集成功</button><button class="choice" data-dictation-score="retry">🗺️ 加入重溫地圖</button></div></div><button class="hidden" id="showTarget"></button><p class="hidden" id="target"></p></div></section>`;enterLearningScene('dictation',memory?'記憶默寫':'廣東話聽默');if(memory){document.getElementById('hideMemory').onclick=()=>{document.getElementById('memoryPreview').classList.add('hidden');document.getElementById('dictationWriting').classList.remove('hidden');setupDictationWriting(word,false)}}else setupDictationWriting(word,true)
}
function setupDictationWriting(word,readOnStart){setupCanvas();const hear=document.getElementById('hearDictation'),read=()=>speak(word);if(hear)hear.onclick=read;document.getElementById('revealDictation').onclick=()=>document.getElementById('dictationReveal').classList.remove('hidden');root.querySelectorAll('[data-dictation-score]').forEach(b=>b.onclick=()=>{if(b.dataset.dictationScore==='right')dictationSession.right++;else dictationSession.retry.push(word);dictationSession.index++;renderDictationRound()});if(readOnStart)setTimeout(read,250)}

function renderMap(){
 updateChrome('冒險地圖');root.innerHTML=`<section class="card adventure-card"><div class="question-top"><div><span class="route-label">🗺️ 香港初小字詞地圖</span><h1 style="margin:12px 0 4px">由小一走到小三！</h1><p class="muted">按教育局第一學習階段字詞範圍，由具體生活字逐步走到理解及指令詞。</p></div><div class="map-compass" aria-hidden="true">🧭</div></div>${gradePicker()}<div class="adventure-world" id="adventureWorld"><div class="map-sun" aria-hidden="true">☀️</div><div class="map-cloud cloud-one" aria-hidden="true">☁️</div><div class="map-cloud cloud-two" aria-hidden="true">☁️</div><div class="mountains" aria-hidden="true">⛰️</div><div class="forest-line" aria-hidden="true">🌲🌳🌲🌴🌳🌲🌳</div><div class="trail" aria-hidden="true"></div><div class="map-fox" id="mapFox" aria-label="阿字準備出發"><span>🦊</span><small>出發！</small></div><div class="map">${units.map((u,i)=>`<div class="map-node"><div class="node-copy"><b>${u.icon} ${u.name}</b><small>${u.words.length} 個核心字詞</small></div><button class="node-button ${learning.grade===u.grade?'chosen-grade':''}" data-unit="${i}" aria-label="開始${u.name}">${i+1}<span class="node-stars" aria-hidden="true">${learning.grade===u.grade?'★':'☆'}</span></button></div>`).join('')}</div></div><p class="tip map-tip">🌟 每級先練常見具體字詞，再加入句子、位置、次序同理解概念。</p></section>`;
 enterLearningScene('words','香港初小字詞地圖');bindGradePicker(renderMap);root.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{const unitIndex=Number(b.dataset.unit),fox=document.getElementById('mapFox'),world=document.getElementById('adventureWorld');learning.grade=units[unitIndex].grade;saveLearning();root.querySelectorAll('[data-unit]').forEach(x=>x.disabled=true);b.classList.add('chosen');world.style.setProperty('--fox-stop',`${Math.min(80,16+unitIndex*28)}%`);fox.classList.add('running');fox.querySelector('small').textContent=`去${units[unitIndex].name}！`;setTimeout(()=>startPractice(unitIndex,5,false),850)});
}

function dailyWords(){
 const seed=[...today()].reduce((a,c)=>a+c.charCodeAt(0),0),all=[...gradeCurriculum[learning.grade].words,...learning.custom];
 return Array.from({length:5},(_,i)=>all[(seed+i*29)%all.length]);
}
function renderDaily(){
 updateChrome('Jayden 每日練習');const record=learning.dailyRecords[today()],inProgress=learning.dailyInProgress?.date===today()?learning.dailyInProgress:null,best=record?.best||{total:0,subjects:{}},history=recentDailyRecords();
 const subjectCards=Object.entries(dailySubjects).map(([key,meta])=>`<article class="daily-subject ${meta.className} ${record?.complete?'done':''}"><span>${meta.icon}</span><div><b>${meta.label}</b><small>${record?.complete?`最佳 ${best.subjects?.[key]||0} / 3`:'今日 3 題'}</small></div><strong>${record?.complete?'✓':'○'}</strong></article>`).join('');
 root.innerHTML=`<section class="card daily-hub"><div class="daily-hero"><div><span class="hero-badge">${record?.complete?'今日已完成':'每日學習紀錄'}</span><h1>Jayden 今日中英數練習</h1><p>每日中文、English、數學各 3 題；做完會保存每科分數同總分。</p></div><div class="daily-streak"><b>${dailyStreak()}</b><span>🔥 連續日數</span></div></div>${gradePicker()}<div class="daily-subjects">${subjectCards}</div><div class="daily-total"><div><small>${record?.complete?'今日最佳總分':'今日進度'}</small><b>${record?.complete?`${best.total} / 9`:inProgress?`${inProgress.index} / 9`:'未開始'}</b></div><div class="progress"><span style="width:${record?.complete?best.total/9*100:inProgress?inProgress.index/9*100:0}%"></span></div></div><div class="actions"><button class="btn mint" id="beginDaily">${inProgress?'繼續未完成練習':record?.complete?'再做一次':'開始今日 9 題'}</button><button class="btn secondary" id="dailyHome">返回森境</button></div>${history.length?`<h2 class="daily-history-title">最近完成紀錄</h2>${dailyHistoryMarkup(history)}`:''}</section>`;
 enterLearningScene('daily','Jayden 每日中英數');bindGradePicker(renderDaily);document.getElementById('beginDaily').onclick=()=>startDailyPractice(Boolean(record?.complete&&!inProgress));document.getElementById('dailyHome').onclick=()=>go('home');
}

function dailyHistoryMarkup(records=recentDailyRecords()){
 return `<div class="daily-history" role="table" aria-label="每日練習紀錄"><div class="daily-history-row head" role="row"><span>日期</span><span>中</span><span>英</span><span>數</span><span>總分</span></div>${records.map(([date,r])=>`<div class="daily-history-row" role="row"><span>${date.slice(5).replace('-','/')}</span><span>${r.best?.subjects?.zh||0}/3</span><span>${r.best?.subjects?.en||0}/3</span><span>${r.best?.subjects?.math||0}/3</span><b>${r.best?.total||0}/9</b></div>`).join('')}</div>`;
}
function startDailyPractice(forceNew=false){
 const saved=learning.dailyInProgress;
 if(!forceNew&&saved?.date===today()&&saved.questions?.length===9){dailySession=saved}else dailySession={date:today(),grade:learning.grade,questions:makeDailyQuestions(),index:0,scores:{zh:0,en:0,math:0},results:[]};
 learning.dailyInProgress=dailySession;saveLearning();route='practice';updateChrome('Jayden 每日練習');renderDailyRound();
}
function renderDailyRound(){
 if(!dailySession||dailySession.index>=dailySession.questions.length){finishDailyPractice();return}
 const q=dailySession.questions[dailySession.index],meta=dailySubjects[q.subject],subjectNumber=dailySession.questions.slice(0,dailySession.index+1).filter(x=>x.subject===q.subject).length;
 root.innerHTML=`<section class="card question-card daily-round daily-${meta.className}"><div class="question-top"><span class="route-label">${meta.icon} ${meta.label}</span><b>第 ${dailySession.index+1} / 9 題</b></div><div class="progress"><span style="width:${dailySession.index/9*100}%"></span></div><div class="daily-round-track">${Object.entries(dailySubjects).map(([key,m])=>`<span class="${key===q.subject?'active':dailySession.questions.slice(0,dailySession.index).filter(x=>x.subject===key).length===3?'done':''}">${m.icon}<small>${dailySession.scores[key]}/3</small></span>`).join('')}</div><div class="daily-question-number">${meta.label} ${subjectNumber} / 3</div><h1 class="prompt">${esc(q.prompt)}</h1><div class="daily-audio"><button class="btn secondary speaker" id="hearDailyQuestion">🔊 聽題目</button>${q.english?`<button class="btn ghost speaker" id="hearEnglish">🇬🇧 聽英文</button>`:''}</div><div class="answer-grid">${q.choices.map((choice,i)=>`<button class="choice" data-daily-answer="${i}">${esc(choice)}</button>`).join('')}</div><p class="tip hidden" id="dailyHint" aria-live="polite"></p><div class="actions"><button class="btn ghost" id="leaveDaily">儲存並離開</button></div></section>`;
 enterLearningScene('daily','中英數挑戰場');document.getElementById('hearDailyQuestion').onclick=()=>speak(q.say||q.prompt);if(q.english)document.getElementById('hearEnglish').onclick=()=>speakEnglish(q.english);document.getElementById('leaveDaily').onclick=()=>{learning.dailyInProgress=dailySession;saveLearning();go('daily')};
 root.querySelectorAll('[data-daily-answer]').forEach(button=>button.onclick=()=>answerDailyQuestion(button,q));setTimeout(()=>speak(q.say||q.prompt),260);
}
function answerDailyQuestion(button,q){
 const choice=q.choices[Number(button.dataset.dailyAnswer)],right=choice===q.answer;root.querySelectorAll('[data-daily-answer]').forEach((b,i)=>{b.disabled=true;b.classList.toggle('correct',q.choices[i]===q.answer);b.classList.toggle('wrong',b===button&&!right)});
 if(right)dailySession.scores[q.subject]++;dailySession.results.push({id:q.id,subject:q.subject,right,answer:choice});dailySession.index++;learning.dailyInProgress=dailySession;saveLearning();const hint=document.getElementById('dailyHint');hint.textContent=right?'答啱！下一題準備出發。':`答案係「${q.answer}」。${q.hint||'下次再試就會識。'}`;hint.classList.remove('hidden');feedback(right?'答啱，Jayden 加一分！':'唔緊要，睇清提示再記住。',right);setTimeout(()=>{if(route==='practice'&&dailySession)renderDailyRound()},1200);
}
function finishDailyPractice(){
 if(!dailySession){go('daily');return}const date=dailySession.date,previous=learning.dailyRecords[date],firstCompletion=!previous?.complete,total=Object.values(dailySession.scores).reduce((sum,n)=>sum+n,0),previousBest=previous?.best||{total:0,subjects:{}};
 const bestSubjects=Object.fromEntries(Object.keys(dailySubjects).map(key=>[key,Math.max(previousBest.subjects?.[key]||0,dailySession.scores[key]||0)]));learning.dailyRecords[date]={date,grade:dailySession.grade,complete:true,attempts:(previous?.attempts||0)+1,completedAt:new Date().toISOString(),latest:{total,subjects:{...dailySession.scores}},best:{total:Math.max(previousBest.total||0,total),subjects:bestSubjects}};
 learning.dailyRecords=Object.fromEntries(Object.entries(learning.dailyRecords).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,120));learning.dailyInProgress=null;if(!learning.dailyDates.includes(date))learning.dailyDates=[...learning.dailyDates,date].slice(-120);saveLearning();if(firstCompletion)awardProgress('完成今日中英數練習',30,9,3);dailySession=null;updateChrome('今日練習完成');confetti();
 const record=learning.dailyRecords[date];root.innerHTML=`<section class="card question-card daily-finish"><div class="daily-finish-badge">🏅</div><h1>Jayden 今日練習完成！</h1><p class="prompt">今次 ${total} / 9 分</p><div class="daily-subjects">${Object.entries(dailySubjects).map(([key,meta])=>`<article class="daily-subject ${meta.className} done"><span>${meta.icon}</span><div><b>${meta.label}</b><small>今次 ${record.latest.subjects[key]} / 3 · 最佳 ${record.best.subjects[key]} / 3</small></div><strong>${record.latest.subjects[key]===3?'★':'✓'}</strong></article>`).join('')}</div><p class="info">今日最佳總分：<b>${record.best.total} / 9</b>　·　🔥 連續完成 ${dailyStreak()} 日</p><div class="actions" style="justify-content:center"><button class="btn mint" id="dailyAgain">再做一次</button><button class="btn secondary" id="dailyReport">查看紀錄</button><button class="btn ghost" id="dailyFinishHome">返回森境</button></div></section>`;enterLearningScene('daily','今日完成');document.getElementById('dailyAgain').onclick=()=>startDailyPractice(true);document.getElementById('dailyReport').onclick=()=>go('daily');document.getElementById('dailyFinishHome').onclick=()=>go('home');
}

function startPractice(unitIndex=0,total=5,isDaily=false){
 const unit=units[unitIndex],pool=isDaily?dailyWords():unit.words;
 practice={unitIndex,pool,total,index:0,right:0,isDaily,words:Array.from({length:total},(_,i)=>pool[(learning.sessions*3+i)%pool.length])};learning.sessions=(learning.sessions||0)+1;saveLearning();route='practice';updateChrome('認字任務');renderPractice();
}
function renderPractice(){
 updateProgressHud();
 if(practice.index>=practice.total){finishPractice();return}
 const word=practice.words[practice.index],all=[...Object.values(gradeCurriculum).flatMap(g=>g.words),...learning.custom],alts=[];
 for(let n=1;alts.length<3;n++){const w=all[(all.indexOf(word)+n*17+practice.index*7)%all.length];if(w!==word&&!alts.includes(w))alts.push(w)}
 const choices=[word,...alts].sort((a,b)=>((a.charCodeAt(0)+practice.index*11)%9)-((b.charCodeAt(0)+practice.index*11)%9));
 root.innerHTML=`<section class="card question-card forest-level spirit-training"><div class="forest-canopy" aria-hidden="true"><span>🌿</span><span>🦋</span><span>🌿</span></div><div class="question-top"><span class="route-label">${practice.isDaily?'🎯 每日伙伴任務':units[practice.unitIndex].icon+' '+units[practice.unitIndex].name}</span><b>${practice.index+1} / ${practice.total}</b></div><div class="progress"><span style="width:${practice.index/practice.total*100}%"></span></div><div class="forest-guide"><span class="guide-fox" id="guideFox" aria-hidden="true">🦊</span><div><b>四隻詞語精靈飛出嚟啦！</b><small>聽清楚讀音，捉住正確嗰隻。</small></div></div><div class="prompt">聽聲，捉住正確詞語精靈</div><button class="btn secondary speaker" id="hearWord">🔊 召喚讀音</button><div class="answer-grid spirit-field">${choices.map((c,i)=>`<button class="choice word-spirit spirit-${i}" data-answer="${esc(c)}"><i>✦</i>${esc(c)}</button>`).join('')}</div><div class="actions"><button class="btn ghost" id="leavePractice">離開訓練場</button></div></section>`;
 enterLearningScene('words','字靈訓練場');document.getElementById('hearWord').onclick=()=>speak(word);document.getElementById('leavePractice').onclick=()=>go(practice.isDaily?'daily':'map');setTimeout(()=>speak(word),260);
 root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const right=b.dataset.answer===word,fox=document.getElementById('guideFox');root.querySelectorAll('[data-answer]').forEach(x=>{x.disabled=true;x.classList.toggle('correct',x.dataset.answer===word);x.classList.toggle('wrong',x===b&&!right)});fox.classList.add(right?'fox-cheer':'fox-think');if(right){practice.right++;learning.known[word]=(learning.known[word]||0)+1;awardProgress('認字成功',5,1,1)}else{learning.mistakes[word]=(learning.mistakes[word]||0)+1;saveLearning()}feedback(right?'阿字跳起咗：搵到啦！':'阿字記低咗，下次再試',right);setTimeout(()=>{practice.index++;renderPractice();scrollTop()},1050)});
}
function finishPractice(){
 if(practice.isDaily&&!learning.dailyDates.includes(today()))learning.dailyDates=[...learning.dailyDates,today()].slice(-60);
 saveLearning();awardProgress('完成認字任務',15,5,0);updateChrome('任務完成');confetti();root.innerHTML=`<section class="card question-card finish-scene" style="text-align:center"><div class="finish-fox" aria-label="阿字開心跳舞">🦊</div><div class="finish-stars" aria-hidden="true">✨ ⭐ ✨</div><h1>任務完成！</h1><p class="prompt">答啱 ${practice.right} / ${practice.total} 題</p><p class="muted">阿字同你一齊解鎖咗新嘅中文超能力！額外獲得 15 XP 同 5 金幣。</p><div class="actions" style="justify-content:center"><button class="btn mint" id="again">再玩一次</button><button class="btn secondary" id="finishMap">返回冒險地圖</button><button class="btn ghost" id="finishHome">返回基地</button></div></section>`;document.getElementById('again').onclick=()=>startPractice(practice.unitIndex,practice.total,practice.isDaily);document.getElementById('finishMap').onclick=()=>go('map');document.getElementById('finishHome').onclick=()=>go('home');
}

function startAssessment(forcedIndex){
 if(Number.isInteger(forcedIndex)){state.index=forcedIndex;state.started=true}else if(state.finished){renderReport();return}else state.started=true;
 saveState();route='assessment';updateChrome('能力評估');renderAssessment();scrollTop();
}
function renderAssessment(){
 if(state.finished||state.index>=raw.length){state.finished=true;saveState();renderReport();return}
 if(state.index>0&&state.index%10===0&&state.breakSeen!==state.index){renderRest();return}
 const q=raw[state.index],type=q[0];chosen=null;recognizedText='';updateChrome(`${state.index+1} / 50`);
 const labels={聽:'👂 聽力雷達',說:'🎙️ 說話屋',讀:'🔤 認字島',理解:'🔎 閱讀偵探',寫:'✍️ 寫字工房'};
 let body=`<section class="card question-card"><div class="question-top"><span class="route-label">${labels[type]}</span><b>第 ${state.index+1} / 50 題</b></div><div class="progress"><span style="width:${state.index/50*100}%"></span></div>`;
 if(type==='聽')body+=`<div class="prompt">撳播放，聽清楚任務</div><button class="btn secondary speaker" id="playPrompt">🔊 播放／再聽一次</button><div class="answer-grid">${q[2].map((x,i)=>`<button class="choice" data-choice="${i}">${esc(x)}</button>`).join('')}</div>`;
 else if(type==='說')body+=speakingMarkup(q);
 else if(type==='寫')body+=writingMarkup(q);
 else body+=`<div class="prompt">${esc(q[1])}</div><button class="btn secondary speaker" id="playPrompt">🔊 廣東話讀題</button><div class="answer-grid">${q[2].map((x,i)=>`<button class="choice" data-choice="${i}">${esc(x)}</button>`).join('')}</div>`;
 body+=`<div class="assessment-path" aria-label="五個能力區域">${['聽力林','說話洞','認字島','理解塔','書寫殿'].map((x,i)=>`<span class="${Math.floor(state.index/10)===i?'here':Math.floor(state.index/10)>i?'done':''}">${i+1}<small>${x}</small></span>`).join('')}</div><div class="actions"><button class="btn" id="nextAssess" disabled>收集能力徽章，下一題 →</button><button class="btn secondary" id="pauseAssess">返回休息營地</button></div><p class="muted tiny">能力冒險唔會即時顯示答案，確保 50 題結果有效。</p></section>`;root.innerHTML=body;enterLearningScene('assessment','五域能力冒險');
 const play=document.getElementById('playPrompt');if(play)play.onclick=()=>speak(q[4]);
 root.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>selectAssessmentChoice(b));
 document.getElementById('pauseAssess').onclick=()=>{state.started=false;saveState();go('home')};
 document.getElementById('nextAssess').onclick=saveAssessmentAnswer;
 if(type==='寫')setupCanvas();
 if(type==='說')setupSpeaking();
}
function selectAssessmentChoice(button){
 chosen=Number(button.dataset.choice);root.querySelectorAll('[data-choice]').forEach(x=>x.classList.toggle('selected',x===button));document.getElementById('nextAssess').disabled=false;
}
function saveAssessmentAnswer(){
 if(chosen===null)return;const q=raw[state.index],parent=q[0]==='說'||q[0]==='寫',score=parent?chosen:(chosen===q[3]?2:0);
 state.answers[state.index]={type:q[0],level:q[5],score,selected:chosen,...(q[0]==='說'?{transcript:recognizedText||''}:{})};state.index++;state.finished=state.index>=raw.length;saveState();feedback(score===2?'任務完成！':'已經記低答案',score===2);setTimeout(()=>{renderAssessment();scrollTop()},700);
}
function renderRest(){
 updateChrome('休息站');root.innerHTML=`<section class="card question-card"><div class="hero"><div><span class="hero-badge">休息站</span><h1>完成 ${state.index} 題！</h1><p>飲啖水、望下遠處，準備好先繼續，唔使急㗎。</p></div><div class="mascot">🦊🥤</div></div><div class="actions"><button class="btn mint" id="continueAssess">我準備好啦</button><button class="btn secondary" id="restHome">今日玩到呢度</button></div></section>`;document.getElementById('continueAssess').onclick=()=>{state.breakSeen=state.index;saveState();renderAssessment()};document.getElementById('restHome').onclick=()=>go('home');
}

const speechRules=[
 {groups:[['蘋果','生果']],simple:true},{groups:[['貓','貓咪','小貓']],simple:true},{groups:[['跑','跑步','跑緊']],simple:true},
 {groups:[['男仔','男孩','小朋友'],['睇書','看書','閱讀']]},{groups:[['女仔','女孩','小朋友'],['落雨','下雨'],['遮','雨傘','傘']]},
 {groups:[['書包','鉛筆','文具','功課','水樽','飯盒','課本','書'],['因為','所以','用嚟','需要']]},
 {groups:[['首先','先'],['然後','之後','跟住']]},{groups:[['扶','幫','協助','叫老師','關心'],['同學','佢']]}
];
function speakingMarkup(q){
 const supported=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition);
 return `<div class="prompt">${esc(q[1])}</div><div class="picture">${esc(q[2][0])}</div><button class="btn secondary speaker" id="playPrompt">🔊 廣東話讀題</button>
 <div class="mic-panel"><b>小朋友自己講，講完等一等</b><p class="muted tiny">第一次使用會詢問咪高峰權限。請在安靜環境、靠近 iPhone 講話。</p>
 <button class="mic-button" id="micButton" aria-label="開始錄音">${supported?'🎙️':'👨‍👩‍👦'}</button><div class="transcript" id="transcript">${supported?'撳咪高峰開始':'此瀏覽器未提供語音辨認'}</div><p id="speechHint" class="muted tiny">${supported?'辨認只用來核對講咗乜，唔能夠可靠判斷粵語聲調或發音準確度。':'仍然可以由家長聽完後評分。'}</p><button class="btn secondary hidden" id="retrySpeech">🔁 再講一次</button></div>
 <div id="parentScore"><h3 style="margin-top:22px">家長確認評分</h3><p class="tip">語音辨認可能聽錯兒童聲音。請以實際聽到嘅答案為準：獨立清楚完成＝2；部分正確／少量提示＝1；未能完成＝0。</p><div class="score-options">${scoreButtons()}</div></div>`;
}
function writingMarkup(q){return `<div class="prompt">${esc(q[1])}</div><button class="btn secondary speaker" id="playPrompt">🔊 廣東話讀題</button><p class="tip">請小朋友先自己寫。家長需要時先揭曉目標字。</p><canvas class="writing-pad" id="pad" width="760" height="260" aria-label="手寫區"></canvas><div class="actions"><button class="btn secondary" id="clearPad">清除筆跡</button><button class="btn ghost" id="showTarget">家長查看目標字</button></div><p class="info hidden" id="target">目標：<b>${esc(q[2][0])}</b></p><h3 style="margin-top:22px">家長評分</h3><div class="score-options">${scoreButtons()}</div>`}
function scoreButtons(){return `<button class="choice" data-choice="2">🌟<br>獨立完成<br><small>2 分</small></button><button class="choice" data-choice="1">🙂<br>部分完成<br><small>1 分</small></button><button class="choice" data-choice="0">💡<br>暫時未識<br><small>0 分</small></button>`}

async function requestMicPermission(){
 if(!navigator.mediaDevices?.getUserMedia)return false;
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(t=>t.stop());return true}
 catch(err){const hint=document.getElementById('speechHint');if(hint)hint.textContent=err?.name==='NotAllowedError'?'咪高峰權限未開啟。請到 iPhone「設定 → Safari → 咪高峰」允許，再重新載入。':'未能開啟咪高峰，請檢查權限後重試。';return false}
}
function normaliseSpeech(s){return String(s).toLowerCase().replace(/[，。！？、,.!?\s]/g,'').replace(/苹果/g,'蘋果').replace(/猫/g,'貓').replace(/看书/g,'睇書').replace(/下雨/g,'落雨').replace(/雨伞/g,'雨傘')}
function analyseSpeech(text,index){
 const rule=speechRules[index-10],value=normaliseSpeech(text);if(!rule)return{score:1,message:'請家長核對內容。'};
 const hits=rule.groups.filter(group=>group.some(k=>value.includes(normaliseSpeech(k)))).length;
 if(rule.simple&&hits===1)return{score:2,message:'辨認到關鍵答案，請家長聽一次再確認。'};
 if(hits===rule.groups.length)return{score:2,message:'辨認到主要內容，請家長核對句子是否自然完整。'};
 if(hits>0)return{score:1,message:'辨認到部分內容，請家長決定係部分完成定完整完成。'};
 return{score:0,message:'未能配對到關鍵內容，可以再講一次，或者由家長直接評分。'};
}
function setupSpeaking(){
 const mic=document.getElementById('micButton'),retry=document.getElementById('retrySpeech');if(!mic)return;
 mic.onclick=startRecognition;if(retry)retry.onclick=startRecognition;
}
async function startRecognition(){
 const Ctor=window.SpeechRecognition||window.webkitSpeechRecognition,mic=document.getElementById('micButton'),out=document.getElementById('transcript'),hint=document.getElementById('speechHint'),retry=document.getElementById('retrySpeech');
 if(!Ctor){hint.textContent='iOS／瀏覽器未提供 Web Speech 辨認；請家長直接評分。';document.getElementById('parentScore').scrollIntoView({behavior:'smooth'});return}
 mic.disabled=true;out.textContent='正在準備咪高峰…';if(!(await requestMicPermission())){mic.disabled=false;retry.classList.remove('hidden');return}
 try{
  recognition=new Ctor();recognition.lang='zh-HK';recognition.continuous=false;recognition.interimResults=false;recognition.maxAlternatives=5;
  recognition.onstart=()=>{mic.disabled=false;mic.classList.add('listening');mic.textContent='⏹️';out.textContent='聽緊…講完可以等一等';hint.textContent='正在辨認廣東話內容。'};
  recognition.onresult=e=>{const alternatives=Array.from(e.results[0]||[]).map(x=>x.transcript).filter(Boolean);recognizedText=alternatives[0]||'';out.textContent=recognizedText?`辨認到：「${recognizedText}」`:'未聽清楚';const result=analyseSpeech(alternatives.join(' '),speechRuleIndexOverride??state.index);hint.textContent=result.message;retry.classList.remove('hidden');if(result.score>0&&!speechRewarded&&speechRuleIndexOverride!==null){speechRewarded=true;awardProgress('叫醒聲音精靈',12,3,1)}const suggested=root.querySelector(`[data-choice="${result.score}"]`);if(suggested){root.querySelectorAll('[data-choice]').forEach(x=>x.classList.remove('selected'));suggested.classList.add('selected')}};
  recognition.onerror=e=>{const map={'no-speech':'未聽到說話，請靠近咪高峰再試。','audio-capture':'未能使用咪高峰，請檢查權限。','not-allowed':'咪高峰或語音辨認權限被拒絕，請在設定允許。','network':'語音辨認服務暫時連線唔到；可以重試或由家長評分。'};out.textContent=map[e.error]||'今次未能辨認，可以再試。';hint.textContent='毋須卡住：家長可以直接聽小朋友答案並評分。';retry.classList.remove('hidden')};
  recognition.onend=()=>{mic.classList.remove('listening');mic.textContent='🎙️';mic.disabled=false;recognition=null};
  recognition.start();
 }catch{out.textContent='未能啟動語音辨認。';hint.textContent='請重新載入後再試，或者由家長直接評分。';mic.disabled=false;retry.classList.remove('hidden')}
}

function setupCanvas(){
 const c=document.getElementById('pad'),ctx=c.getContext('2d');ctx.lineWidth=7;ctx.strokeStyle='#273959';ctx.lineCap='round';ctx.lineJoin='round';let down=false,strokes=0;c.dataset.strokes='0';
 const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
 c.onpointerdown=e=>{down=true;c.setPointerCapture(e.pointerId);const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y)};
 c.onpointermove=e=>{if(!down)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke()};c.onpointerup=e=>{if(!down)return;down=false;strokes++;c.dataset.strokes=String(strokes);const count=document.getElementById('strokeCount'),energy=document.getElementById('runeEnergy');if(count)count.textContent=`${strokes} 筆字光`;if(energy)energy.style.width=`${Math.min(100,strokes*20)}%`};c.onpointercancel=()=>down=false;
 document.getElementById('clearPad').onclick=()=>{ctx.clearRect(0,0,c.width,c.height);strokes=0;c.dataset.strokes='0';const count=document.getElementById('strokeCount'),energy=document.getElementById('runeEnergy');if(count)count.textContent='0 筆字光';if(energy)energy.style.width='0%'};document.getElementById('showTarget').onclick=()=>document.getElementById('target').classList.remove('hidden');
}

function summaries(){
 const labels={聽:'聽力理解',說:'口語表達',讀:'認字詞義',理解:'句子與題目理解',寫:'書寫能力'};
 return Object.keys(labels).map(type=>{const a=state.answers.filter(x=>x?.type===type),max=a.length*2,score=a.reduce((s,x)=>s+(Number(x.score)||0),0);return{type,label:labels[type],score,max,pct:max?Math.round(score/max*100):0}});
}
function renderReport(){
 if(state.finished&&!learning.assessmentRewarded){learning.assessmentRewarded=true;awardProgress('完成 50 題能力冒險',100,30,5)}
 route='assessment';updateChrome('能力報告');const rows=summaries(),weak=[...rows].filter(x=>x.max&&x.pct<65).sort((a,b)=>a.pct-b.pct);
 root.innerHTML=`<section class="card question-card"><div class="hero"><div><span class="hero-badge">探險報告</span><h1>完成 50 題！</h1><p>以下係今次任務嘅學習起點參考，唔係臨床診斷或年級常模。</p></div><div class="mascot">🏆🦊</div></div><h2 style="margin-top:26px">能力分項</h2><div class="report-grid">${rows.map(x=>`<div class="report-item"><div class="question-top"><b>${x.label}</b><span>${x.score} / ${x.max}</span></div><div class="bar"><i style="width:${x.pct}%"></i></div><small class="muted">${x.pct}%</small></div>`).join('')}</div><p class="tip" style="margin-top:20px"><b>建議先練：</b>${weak.length?weak.slice(0,2).map(x=>x.label).join('、'):'各範疇循序練習'}。每日 5–10 分鐘，先複習熟悉詞語，再學少量新詞。</p><p class="info"><b>說話分數說明：</b>語音辨認只協助顯示可能講咗乜；最終仍由家長確認。此 App 沒有可靠評估粵語聲調或發音準確度。</p><div class="actions"><button class="btn" id="downloadReport">下載文字報告</button><button class="btn secondary" id="reportHome">返回基地</button><button class="btn coral" id="resetAssess">重新評估</button></div></section>`;
 document.getElementById('downloadReport').onclick=downloadReport;document.getElementById('reportHome').onclick=()=>go('home');document.getElementById('resetAssess').onclick=resetAssessment;
}
function downloadReport(){
 const text=`字字探險隊｜能力評估\n日期：${new Date().toLocaleDateString('zh-HK')}\n完成題數：${state.answers.length}\n${summaries().map(x=>`${x.label}：${x.score}/${x.max}（${x.pct}%）`).join('\n')}\n\n注意：本工具不是標準化診斷；說話及書寫由家長確認評分，語音辨認不評估粵語聲調。\n`;downloadBlob('字字探險隊_評估報告.txt','\ufeff'+text,'text/plain;charset=utf-8');
}
function resetAssessment(){if(!confirm('確定清除 50 題評估答案並重新開始？認字樂園進度唔會受影響。'))return;state={index:0,answers:[],started:false,finished:false};saveState();go('home')}
function downloadBlob(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200)}

function renderParent(){
 updateChrome('家長中心');const missed=Object.entries(learning.mistakes).sort((a,b)=>b[1]-a[1]).slice(0,12),dailyHistory=recentDailyRecords(14);
 root.innerHTML=`<section class="card"><span class="route-label">👨‍👩‍👦 家長中心</span><h1 style="margin:14px 0 5px">學習概況</h1><p class="muted">所有資料只保存在呢部裝置，唔會上傳小朋友錄音。</p><div class="report-grid"><div class="report-item"><b>⭐ ${learning.stars}</b><div class="muted tiny">累積星星</div></div><div class="report-item"><b>📚 ${Object.keys(learning.known).length}</b><div class="muted tiny">練過嘅詞語</div></div><div class="report-item"><b>🎮 ${learning.sessions}</b><div class="muted tiny">遊戲局數</div></div><div class="report-item"><b>🔥 ${dailyStreak()}</b><div class="muted tiny">連續完成日數</div></div></div><h2 style="margin-top:26px">Jayden 每日中英數紀錄</h2>${dailyHistory.length?dailyHistoryMarkup(dailyHistory):'<p class="tip">完成第一份每日練習後，呢度會顯示中文、English、數學同總分。</p>'}<h2 style="margin-top:26px">需要再見面嘅詞語</h2><div class="word-cloud">${missed.length?missed.map(([w,n])=>`<span>${esc(w)} · ${n}</span>`).join(''):'<span>暫時未有錯題</span>'}</div><h2 style="margin-top:26px">加入學校詞語</h2><textarea id="customWords" placeholder="每行一個詞語，例如：&#10;郊遊&#10;圖書館"></textarea><div class="actions"><button class="btn" id="addWords">加入詞庫</button><button class="btn secondary" id="backup">備份全部進度</button><button class="btn secondary" id="importBackup">還原備份</button><input type="file" id="backupFile" accept="application/json" class="hidden"></div><h2 style="margin-top:28px">關於說話屋</h2><p class="info">iPhone 上的 Web Speech API 可用性會因 iOS 版本、Safari 設定及網絡而異，對兒童廣東話亦可能聽錯。本 App 只用辨認文字做關鍵詞提示，唔會聲稱可靠評估聲調或咬字。若日後需要真正發音評估，應另設經驗證的後端語音模型、取得家長同意，並制定錄音保留與私隱安排。</p></section>`;
 document.getElementById('addWords').onclick=()=>{const words=document.getElementById('customWords').value.split(/[,，\n]/).map(x=>x.trim()).filter(x=>x&&x.length<=12);learning.custom=[...new Set([...learning.custom,...words])].slice(0,100);saveLearning();toast(`已加入 ${words.length} 個詞語`)};
 document.getElementById('backup').onclick=()=>downloadBlob('zizi-backup.json',JSON.stringify({version:3,assessment:state,learning,dictation,date:new Date().toISOString()},null,2),'application/json');
 document.getElementById('importBackup').onclick=()=>document.getElementById('backupFile').click();document.getElementById('backupFile').onchange=importBackup;
}
function importBackup(e){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data.assessment||!data.learning)throw new Error();state={...state,...data.assessment};learning={...learning,...data.learning};if(data.dictation)dictation={...dictation,...data.dictation};saveState();saveLearning();saveDictation();toast('進度已還原');renderParent()}catch{toast('呢個備份檔案格式唔正確')}};reader.readAsText(file)}

window.addEventListener('beforeinstallprompt',e=>e.preventDefault());
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').then(reg=>reg.update()).catch(()=>{}));
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{});
const requested=new URLSearchParams(location.search).get('go');
if(requested==='daily')go('daily');else if(requested==='dictation')go('dictation');else if(requested==='assessment')startAssessment();else go('home');
