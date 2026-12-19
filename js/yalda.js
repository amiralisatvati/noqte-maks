import {getRandomFaal} from "./hafez.js";
const $=s=>document.querySelector(s),reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
const hourly=[{a:0,b:5,t:"نیمه‌شب است؛ آرام‌تر بخوان، آرام‌تر بمان."},{a:5,b:9,t:"سپیده نزدیک می‌شود؛ هیچ شبی تا ابد نمی‌ماند."},{a:9,b:12,t:"صبح رسیده؛ قصهٔ دیشب را با خودت نگه دار."},{a:12,b:17,t:"روز روشن است؛ برای یک نفر، قصه‌ای از دیشب تعریف کن."},{a:17,b:20,t:"غروب است؛ چراغ‌ها را روشن کن و انار را قسمت کن."},{a:20,b:24,t:"شب تازه شروع شده؛ حافظ را نزدیک‌تر بیاور."}];
function tehranHour(date=new Date()){try{return Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tehran',hour:'numeric',hourCycle:'h23'}).format(date));}catch{return date.getHours();}}
function updateHour(){const hour=tehranHour(),item=hourly.find(x=>hour>=x.a&&hour<x.b);if($("#hourly-message")&&item)$("#hourly-message").textContent=item.t;}updateHour();setInterval(updateHour,60000);
$("#candle-toggle")?.addEventListener("click",()=>{const on=!document.body.classList.contains("candle-mode");document.body.classList.toggle("candle-mode",on);$("#candle-toggle").setAttribute("aria-pressed",String(on));$("#candle-toggle").textContent=on?"خاموش کردن شمع":"روشن کردن شمع";});
window.addEventListener("pointermove",e=>{if(document.body.classList.contains("candle-mode")){document.body.style.setProperty("--light-x",e.clientX+"px");document.body.style.setProperty("--light-y",e.clientY+"px");}},{passive:true});
const SHAHNAMEH_SECTIONS=[
 {title:'آغاز کتاب',url:'https://ganjoor.net/ferdousi/shahname/aghaz/sh1',verses:[
  ['به نام خداوندِ جان و خرد','کز این برتر اندیشه برنگذرد'],
  ['خداوندِ نام و خداوندِ جای','خداوندِ روزی‌دهِ رهنمای'],
  ['خداوندِ کیوان و گردان‌سپهر','فروزندهٔ ماه و ناهید و مهر'],
  ['خرد گر سخن برگزیند همی','همان را گزیند که بیند همی'],
  ['توانا بود هر که دانا بود','ز دانش دل پیر برنا بود'],
  ['از این پرده برتر سخنگاه نیست','ز هستی مر اندیشه را راه نیست']
 ]},
 {title:'ستایش خرد',url:'https://ganjoor.net/ferdousi/shahname/aghaz/sh2',verses:[
  ['کنون ای خردمند وصف خرد','بدین جایگه گفتن اندر خورد'],
  ['کنون تا چه داری بیار از خرد','که گوش نیوشنده زو برخورد'],
  ['خرد بهتر از هر چه ایزد بداد','ستایش خرد را به از راه داد'],
  ['خرد رهنمای و خرد دلگشای','خرد دست گیرد به هر دو سرای'],
  ['خرد چشم جان است چون بنگری','تو بی‌چشم شادان جهان نسپری'],
  ['سه پاس تو چشم است و گوش و زبان','کز این سه رسد نیک و بد بی‌گمان']
 ]}
];
let lastShahnamehSection='';
const mix=a=>{const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
function showRandomShahnameh(){
 const sections=SHAHNAMEH_SECTIONS.filter(s=>s.title!==lastShahnamehSection),pool=sections.length?sections:SHAHNAMEH_SECTIONS,section=pool[Math.floor(Math.random()*pool.length)];
 lastShahnamehSection=section.title;
 const lines=mix(section.verses).slice(0,3).map(v=>v[0]+'\n'+v[1]).join('\n\n');
 const target=$('#shahnameh-lines'),source=$('#shahnameh-source');
 if(target)target.textContent=lines;
 if(source){source.href=section.url;source.textContent='فردوسی · شاهنامه · '+section.title+' در گنجور ↗';}
}
$('#next-shahnameh')?.addEventListener('click',showRandomShahnameh);
showRandomShahnameh();

const donationUrl="https://www.coffeebede.com/amiralisatvati";
const interpretationReady=fetch("./data/interpretations.json",{cache:"force-cache"}).then(r=>r.ok?r.json():[]).then(d=>Array.isArray(d)?d:[]).catch(()=>[]);
async function interpretationText(poem){
  const entries=await interpretationReady;
  const id=poem?.id||(poem?.apiId?"hafez-"+poem.apiId:"");
  const entry=entries.find(x=>x.poemId===id)||(poem?.sourceUrl?entries.find(x=>x.sourceUrl===poem.sourceUrl):null);
  return entry?.interpretation||"این غزل را می‌توان دعوتی به مکث، نگاه دوباره به موقعیت و پیدا کردن معنایی شخصی از میان تصویرهای شاعر دانست. این برداشت ادبی است، نه پیش‌بینی آینده.";
}
async function fillInterpretation(target,poem){
  if(!target)return;
  const title=document.createElement("strong"),copy=document.createElement("p");
  title.textContent="برداشت ادبی نقطه‌مکث";
  copy.textContent=await interpretationText(poem);
  target.replaceChildren(title,copy);
  target.hidden=false;
}
function addDonation(target){
  if(!target)return;
  target.hidden=false;
}
let audioContext=null;
function playPomegranateSound(){
  if(typeof window.playYaldaUiSound==='function'){window.playYaldaUiSound('pomegranate');return;}
  if(window.__yaldaSoundEnabled===false)return;
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return;
    audioContext=audioContext||new Ctx();
    const ctx=audioContext;
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    const now=ctx.currentTime;
    const tone=(from,to,delay,duration,volume,type)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type=type;osc.frequency.setValueAtTime(from,now+delay);
      osc.frequency.exponentialRampToValueAtTime(to,now+delay+duration);
      gain.gain.setValueAtTime(.0001,now+delay);
      gain.gain.exponentialRampToValueAtTime(volume,now+delay+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,now+delay+duration);
      osc.connect(gain);gain.connect(ctx.destination);
      osc.start(now+delay);osc.stop(now+delay+duration+.02);
    };
    tone(185,92,0,.24,.075,"triangle");
    tone(920,560,.035,.42,.045,"sine");
    tone(1260,820,.17,.48,.025,"sine");
  }catch(error){console.debug("Yalda sound is unavailable in this browser.",error);}
}

let fallbacks=[];
const fruit=$("#pomegranate"),reveal=$("#pomegranate-reveal");
let fruitRequestId=0;
async function openFruit(){
  if(!fruit||!reveal)return;
  const on=!fruit.classList.contains("is-open"),requestId=++fruitRequestId;
  fruit.classList.toggle("is-open",on);
  const trigger=$("#open-pomegranate");
  trigger?.setAttribute("aria-expanded",String(on));
  if(trigger)trigger.textContent=on?"بستن انار":"گشودن انار";
  fruit.setAttribute("aria-label",on?"بستن انار":"باز کردن انار");
  reveal.hidden=!on;
  if(!on)return;
  playPomegranateSound();
  reveal.textContent="دانه‌ها که پیدا شدند، حافظ هم از راه می‌رسد…";
  reveal.scrollIntoView({behavior:reduce?"auto":"smooth",block:"nearest"});
  try{
    await fallbackReady;
    if(requestId!==fruitRequestId||!fruit.classList.contains("is-open"))return;
    const poem=await getRandomFaal(fallbacks);
    if(requestId!==fruitRequestId||!fruit.classList.contains("is-open"))return;
    const text=document.createElement("span");
    text.className="pomegranate-poem-text";
    text.style.whiteSpace="pre-line";
    text.textContent=poem.text;
    const interpretation=document.createElement("aside");
    interpretation.className="poem-interpretation";
    await fillInterpretation(interpretation,poem);
    if(requestId!==fruitRequestId||!fruit.classList.contains("is-open"))return;
    const source=document.createElement("a");
    source.className="source-link";
    source.href=poem.sourceUrl||"https://ganjoor.net";
    source.target="_blank";
    source.rel="noopener noreferrer";
    source.textContent="حافظ · "+(poem.title||"غزل")+" ↗";
    const actions=document.createElement("div");
    actions.className="pomegranate-result-actions";
    const share=document.createElement("button");
    share.type="button";share.className="button button-outline";share.textContent="اشتراک‌گذاری فال";
    const save=document.createElement("button");
    save.type="button";save.className="button button-outline";save.textContent="دریافت متن فال";
    const resultText=()=>["فال حافظ از نقطه‌مکث",poem.title||"غزل حافظ",poem.text, "برداشت ادبی: "+(interpretation.textContent||""), "منبع: "+(poem.sourceUrl||"https://ganjoor.net"), "https://amiralisatvati.github.io/noqte-maks/yalda.html"].join("\n\n");
    share.addEventListener("click",async()=>{
      const value=resultText();
      if(navigator.share){try{await navigator.share({title:"فال حافظ یلدایی",text:value});}catch(error){if(error.name!=="AbortError")try{await navigator.clipboard.writeText(value);share.textContent="متن فال کپی شد ✓";}catch{share.textContent="اشتراک‌گذاری در این مرورگر در دسترس نیست";}}}
      else{try{await navigator.clipboard.writeText(value);share.textContent="متن فال کپی شد ✓";}catch{share.textContent="از دریافت متن فال استفاده کن";}}
    });
    save.addEventListener("click",()=>{
      const blob=new Blob([resultText()],{type:"text/plain;charset=utf-8"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="faal-hafez-noqte-maks.txt";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
    });
    actions.append(share,save);
    const donate=document.createElement("a");
    donate.className="yalda-donate";
    donate.href=donationUrl;donate.target="_blank";donate.rel="noopener noreferrer";
    donate.textContent="حمایت از ادامهٔ نقطه‌مکث ☕";
    reveal.replaceChildren(text,document.createElement("br"),interpretation,source,actions,donate);
  }catch{if(requestId===fruitRequestId&&fruit.classList.contains("is-open"))reveal.textContent="این بار فال گشوده نشد؛ کمی بعد دوباره امتحان کن.";}
}
fruit?.addEventListener("click",openFruit);
$("#open-pomegranate")?.addEventListener("click",openFruit);
let people=[],turn=0,results=[],groupRequestId=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fallbackReady=fetch("./data/hafez-fallbacks.json").then(r=>r.ok?r.json():[]).then(d=>{if(Array.isArray(d))fallbacks=d;}).catch(()=>{});
function localFaal(){if(!fallbacks.length)return null;const f=fallbacks[Math.floor(Math.random()*fallbacks.length)];return {...f,offlineFallback:true};}

function status(t){$("#group-status").textContent=t;}
function renderTurn(){$("#group-current-name").textContent=people[turn]||"—";$("#group-turn-count").textContent="نفر "+(turn+1).toLocaleString("fa-IR")+" از "+people.length.toLocaleString("fa-IR");}
async function drawFaal(){
 const requestId=++groupRequestId;
 const btn=$("#next-person");btn.disabled=true;renderTurn();$("#group-book").classList.remove("is-open");
 $("#group-poem-title").textContent="لحظه‌ای برای نیت";$("#group-poem-text").textContent="چند لحظه مکث کن…";
 const interpretation=$("#group-poem-interpretation"),donate=$("#group-donate");
 if(interpretation){interpretation.hidden=true;interpretation.replaceChildren();}
 if(donate)donate.hidden=true;
 status("در حال گشودن فال حافظ");
 try{
  await Promise.race([fallbackReady,wait(1500)]);
  const p=await Promise.race([getRandomFaal(fallbacks),wait(7000).then(()=>localFaal())]);
  if(requestId!==groupRequestId)return;
  if(!p)throw new Error('غزل پشتیبان در دسترس نیست.');
  results[turn]={name:people[turn],title:p.title,text:p.text,sourceUrl:p.sourceUrl};
  $("#group-poem-title").textContent="فالِ "+people[turn]+" · "+p.title;
  $("#group-poem-text").textContent=p.text;
  $("#group-poem-source").href=p.sourceUrl||"https://ganjoor.net";
  await fillInterpretation(interpretation,p);
  if(requestId!==groupRequestId)return;
  addDonation(donate);
  $("#group-book").classList.add("is-open");
  status(p.offlineFallback?"اتصال برقرار نشد؛ از غزل پشتیبان استفاده شد.":"فال از گنجور دریافت شد.");
 }catch{if(requestId===groupRequestId)status("فال دریافت نشد؛ اتصال را بررسی کن و دوباره تلاش کن.");}
 finally{if(requestId===groupRequestId)btn.disabled=false;}
}
$("#start-group")?.addEventListener("click",()=>{groupRequestId++;const names=[...new Set($("#group-names").value.split(/[،,؛;\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,20);if(!names.length){$("#group-names").focus();status("حداقل نام یک نفر را وارد کن.");return;}people=names;turn=0;results=[];$("#group-setup").hidden=true;$("#group-session").hidden=false;drawFaal();});
$("#next-person")?.addEventListener("click",()=>{if(!people.length)return;turn=(turn+1)%people.length;drawFaal();});
$("#reset-group")?.addEventListener("click",()=>{groupRequestId++;people=[];results=[];turn=0;$("#group-session").hidden=true;$("#group-setup").hidden=false;$("#group-names").focus();status("");});
$("#share-group")?.addEventListener("click",async()=>{const summary=results.filter(Boolean).map(x=>"فالِ "+x.name+"\n"+x.title+"\n"+x.text+"\n"+x.sourceUrl).join("\n\n");if(!summary){status("هنوز فالی برای اشتراک‌گذاری ندارید.");return;}const value="شب‌نشینی یلدای ما در نقطه‌مکث\n\n"+summary+"\n\nhttps://amiralisatvati.github.io/noqte-maks/yalda.html";try{await navigator.clipboard.writeText(value);status("فال‌های این جمع کپی شدند.");addDonation($("#group-donate"));}catch{status("کپی خودکار ممکن نشد؛ متن فال‌ها را می‌توانی انتخاب کنی.");}});
const canvas=$("#yalda-canvas"),ctx=canvas?.getContext("2d"),recipient=$("#recipient-name");
const CARD_POEMS=[
 {text:"به نام خداوند جان و خرد\nکز این برتر اندیشه برنگذرد",by:"فردوسی · شاهنامه",url:"https://ganjoor.net/ferdousi/shahname/aghaz/sh1"},
 {text:"توانا بود هر که دانا بود\nز دانش دل پیر برنا بود",by:"فردوسی · شاهنامه",url:"https://ganjoor.net/ferdousi/shahname/aghaz/sh1"},
 {text:"خرد رهنمای و خرد دلگشای\nخرد دست گیرد به هر دو سرای",by:"فردوسی · شاهنامه",url:"https://ganjoor.net/ferdousi/shahname/aghaz/sh2"},
 {text:"بیا تا گل برافشانیم و می در ساغر اندازیم\nفلک را سقف بشکافیم و طرحی نو دراندازیم",by:"حافظ · غزل ۳۷۴",url:"https://ganjoor.net/hafez/ghazal/sh374"},
 {text:"اگر غم لشکر انگیزد که خون عاشقان ریزد\nمن و ساقی به هم تازیم و بنیادش براندازیم",by:"حافظ · غزل ۳۷۴",url:"https://ganjoor.net/hafez/ghazal/sh374"},
 {text:"به جهان خرم از آنم که جهان خرم از اوست\nعاشقم بر همه عالم که همه عالم از اوست",by:"سعدی · غزل ۱۳",url:"https://ganjoor.net/saadi/mavaez/ghazal2/sh13"},
 {text:"به غنیمت شمر ای دوست دم عیسی صبح\nتا دل مرده مگر زنده کنی کاین دم از اوست",by:"سعدی · غزل ۱۳",url:"https://ganjoor.net/saadi/mavaez/ghazal2/sh13"},
 {text:"بشنو این نی چون حکایت می‌کند\nاز جدایی‌ها شکایت می‌کند",by:"مولانا · مثنوی معنوی",url:"https://ganjoor.net/moulavi/masnavi/daftar1/sh1"},
 {text:"شب اگر طولانی‌ست، به روشنایی یک دانه امید می‌بندیم.",by:"نقطه‌مکث",url:""},
 {text:"بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.",by:"نقطه‌مکث",url:""}
];
const CARD_FONTS=['"IranNastaliq"','"B Nazanin"','"Aref Ruqaa"','"Noto Naskh Arabic"','"Vazirmatn"'];
const CARD_TITLES=['شب یلدا مبارک','بلندترین شب، دل‌های نزدیک','یلدا؛ بهانهٔ کنار هم بودن'];
const CARD_THEMES=[
 {top:'#321c32',mid:'#6b293e',bottom:'#1c2b43',gold:'#f3c77f',text:'#f7e7d2',soft:'#edcf9f',border:'rgba(238,195,126,.76)'},
 {top:'#102b3a',mid:'#24515a',bottom:'#18263d',gold:'#f2d18a',text:'#eef3e8',soft:'#c9dfd0',border:'rgba(205,223,174,.76)'},
 {top:'#402137',mid:'#85404c',bottom:'#292442',gold:'#f5cf9a',text:'#fff0df',soft:'#f2d7b7',border:'rgba(245,207,154,.8)'}
];
const wrap=(context,text,max)=>{
 const rows=[];for(const part of String(text).split('\n')){let line='';for(const word of part.split(/\s+/)){const candidate=line?line+' '+word:word;if(line&&context.measureText(candidate).width>max){rows.push(line);line=word;}else line=candidate;}if(line)rows.push(line);}
 return rows;
};
let cardState={poem:null,font:CARD_FONTS[0],theme:CARD_THEMES[0],title:CARD_TITLES[0]};
function drawCard(){
 if(!ctx||!cardState.poem)return;
 const w=canvas.width,h=canvas.height,theme=cardState.theme,g=ctx.createLinearGradient(0,0,w,h);
 g.addColorStop(0,theme.top);g.addColorStop(.53,theme.mid);g.addColorStop(1,theme.bottom);
 ctx.clearRect(0,0,w,h);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=theme.border;ctx.lineWidth=3;ctx.strokeRect(28,28,w-56,h-56);
 ctx.strokeStyle='rgba(238,220,184,.32)';ctx.lineWidth=1.5;ctx.strokeRect(46,46,w-92,h-92);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';
 ctx.fillStyle=theme.gold;ctx.font='700 39px "Vazirmatn",Tahoma,sans-serif';ctx.fillText(cardState.title,w/2,133,440);
 ctx.fillStyle=theme.text;ctx.font='400 23px "Vazirmatn",Tahoma,sans-serif';
 ctx.fillText(recipient.value.trim()?'برای '+recipient.value.trim():'برای تو که این شب را روشن می‌کنی',w/2,211,440);
 let fontSize=30;ctx.font='500 '+fontSize+'px '+cardState.font+',serif';
 let rows=wrap(ctx,cardState.poem.text,430);
 while(rows.length>4&&fontSize>22){fontSize-=2;ctx.font='500 '+fontSize+'px '+cardState.font+',serif';rows=wrap(ctx,cardState.poem.text,430);}
 const line=fontSize*1.95,start=343-(rows.length-1)*line/2;
 ctx.fillStyle=theme.gold;ctx.font='500 '+fontSize+'px '+cardState.font+',serif';
 rows.forEach((row,i)=>ctx.fillText(row,w/2,start+i*line,438));
 ctx.fillStyle=theme.soft;ctx.font='400 17px "Vazirmatn",Tahoma,sans-serif';ctx.fillText(cardState.poem.by,w/2,505,430);
 ctx.fillStyle=theme.soft;ctx.font='400 17px "Vazirmatn",Tahoma,sans-serif';ctx.fillText('نقطه‌مکث · برای لحظه‌هایی که به یک کلمه نیاز داری',w/2,h-88,450);
 ctx.font='400 14px Arial,sans-serif';ctx.direction='ltr';ctx.fillText('amiralisatvati.github.io/noqte-maks',w/2,h-53,440);
 ctx.fillStyle=theme.gold;[[65,315,4],[475,315,4],[110,475,2],[430,475,2],[165,555,3],[375,555,3],[270,70,2]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();});
}
function newCard(){
 const poems=CARD_POEMS.filter(p=>p!==cardState.poem),fonts=CARD_FONTS.filter(f=>f!==cardState.font),themes=CARD_THEMES.filter(t=>t!==cardState.theme),titles=CARD_TITLES.filter(t=>t!==cardState.title);
 cardState.poem=poems[Math.floor(Math.random()*poems.length)]||CARD_POEMS[0];
 cardState.font=fonts[Math.floor(Math.random()*fonts.length)]||CARD_FONTS[0];
 cardState.theme=themes[Math.floor(Math.random()*themes.length)]||CARD_THEMES[0];
 cardState.title=titles[Math.floor(Math.random()*titles.length)]||CARD_TITLES[0];
 drawCard();
}
$("#make-greeting")?.addEventListener("click",newCard);
recipient?.addEventListener("input",drawCard);
function download(blob){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="noqte-maks-yalda.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
$("#download-greeting")?.addEventListener("click",()=>{drawCard();canvas.toBlob(b=>{if(b)download(b);},"image/png");});
$("#share-greeting")?.addEventListener("click",()=>{drawCard();canvas.toBlob(async b=>{if(!b)return;const file=new File([b],"noqte-maks-yalda.png",{type:"image/png"});if(navigator.canShare?.({files:[file]})){try{await navigator.share({title:"شب یلدا مبارک",text:"یک کارت یلدایی از نقطه‌مکث",files:[file]});addDonation($("#card-donate"));}catch(e){if(e.name!=="AbortError")download(b);}}else download(b);},"image/png");});
newCard();
if(document.fonts?.ready)document.fonts.ready.then(drawCard);
function particles(){const c=$("#night-particles"),p=c?.getContext("2d");if(!p||reduce)return;let w=0,h=0,frame=0,pointer={x:-1000,y:-1000};addEventListener("pointermove",e=>{pointer={x:e.clientX,y:e.clientY};},{passive:true});const dots=Array.from({length:42},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.8+.5,s:Math.random()*.24+.08,a:Math.random()*7}));function resize(){const d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;p.setTransform(d,0,0,d,0,0);}resize();addEventListener("resize",resize,{passive:true});function draw(){if(!document.hidden){p.clearRect(0,0,w,h);frame++;for(const q of dots){q.y-=q.s;if(q.y< -4){q.y=h+4;q.x=Math.random()*w;}const dx=q.x-pointer.x,dy=q.y-pointer.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<105){q.x+=(dx/dist)*(105-dist)*.018;q.y+=(dy/dist)*(105-dist)*.018;}p.beginPath();p.fillStyle="rgba(242,198,130,"+(.25+(Math.sin(frame*.012+q.a)+1)*.22)+")";p.arc(q.x,q.y,q.r,0,Math.PI*2);p.fill();}}requestAnimationFrame(draw);}requestAnimationFrame(draw);}particles();

$("#group-names")?.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();$("#start-group").click();}});
if(location.hash==="#group-faal")setTimeout(()=>$("#group-names")?.focus({preventScroll:true}),400);
const dup=document.createElement("style");dup.textContent="#cx-particles{display:none!important}";document.head.append(dup);
