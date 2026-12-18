/* js/yalda-extras.js : در yalda.html بعد از yalda.js بارگذاری شود (نوع module) */
const $=(s,r=document)=>r.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);}for(const c of kids.flat())if(c!=null)e.append(c&&c.nodeType?c:document.createTextNode(c));return e;};
const fa=n=>Number(n).toLocaleString('fa-IR');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
const store={get(k,d){try{const v=localStorage.getItem('noqte-maks:'+k);return v==null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem('noqte-maks:'+k,JSON.stringify(v));}catch{}}};
function persianParts(date=new Date()){const p=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);return Object.fromEntries(p.filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));}
const main=$('.yalda-main')||document.body;
const mount=el=>{const f=$('.yalda-footer',main);f?f.before(el):main.append(el);};
function panel(id,eyebrow,title,desc){const body=h('div',{class:'xp-body'});const s=h('section',{class:'night-panel xp-panel',id,'aria-labelledby':id+'-t'},h('div',{class:'section-heading'},h('p',{class:'eyebrow',text:eyebrow}),h('h2',{id:id+'-t',text:title}),h('p',{text:desc})),body);mount(s);return body;}

const SHAHNAMEH_LINES=[
['به نام خداوند جان و خرد','کز این برتر اندیشه برنگذرد'],
['خداوند نام و خداوند جای','خداوند روزی‌ده رهنمای'],
['خداوند کیوان و گردان سپهر','فروزندهٔ ماه و ناهید و مهر'],
['ز نام و نشان و گمان برتر است','نگارندهٔ برشده پیکر است'],
['به بینندگان آفریننده را','نبینی مرنجان دو بیننده را'],
['نیابد بدو نیز اندیشه راه','که او برتر از نام و از جایگاه'],
['سخن هر چه زین گوهران بگذرد','نیابد بدو راه جان و خرد'],
['خرد گر سخن برگزیند همی','همان را گزیند که بیند همی']
];
function shahnameh(){
 const verse=$('.classic-verse'),button=$('#new-shahnameh-lines');
 if(!verse)return;
 const render=()=>{
  const lines=shuffle(SHAHNAMEH_LINES).slice(0,3);
  verse.textContent=lines.map(pair=>pair.join('\n')).join('\n\n');
 };
 button?.addEventListener('click',render);
 render();
}

/* ۱) سفره‌ی یلدای تعاملی */
const ITEMS=[
{icon:'watermelon',n:'هندوانه',t:'قاچ هندوانه؛ یکی از نشانه‌های آشنای شب یلدا.'},
{icon:'pomegranate',n:'انار',t:'انار سرخ و دانه‌هایش؛ نماد برکت و فراوانی.'},
{e:'🥜',n:'آجیل شب یلدا',t:'آجیل و مغزها برای دورهم‌نشینی طولانی.'},
{icon:'candle',n:'شمع',t:'نور شمع برای روشن نگه‌داشتن شب بلند.'},
{icon:'book',n:'دیوان حافظ',t:'برای فال گرفتن و شعرخوانی کنار خانواده.'},
{e:'🍬',n:'شیرینی و نقل',t:'شیرینی و نقل برای کامِ شیرین شب یلدا.'},
{e:'🍊',n:'خرمالو',t:'میوهٔ پاییزیِ خوش‌رنگ و شیرین.'},
{e:'🍎',n:'سیب',t:'میوه‌ای برای کامل‌تر شدن سفره.'},
{e:'🍇',n:'کشمش و میوهٔ خشک',t:'خشکبار و میوه‌های خشک در کنار آجیل.'},
{e:'🍵',n:'چای و دمنوش',t:'یک استکان نوشیدنی گرم برای شب‌نشینی.'},
{e:'🌻',n:'تخمه',t:'تخمه و تنقلات برای گپ‌وگفت طولانی.'}
];
function itemArt(it){
const wrap=h('span',{class:'xp-chip-art','aria-hidden':'true'});
if(it.icon==='watermelon')wrap.innerHTML='<svg viewBox="0 0 100 76"><path d="M8 53 Q50 -13 92 53 Q50 75 8 53Z" fill="#397b58"/><path d="M14 52 Q50 -3 86 52 Q50 68 14 52Z" fill="#b9cc70"/><path d="M20 50 Q50 7 80 50 Q50 61 20 50Z" fill="#e85163"/><g fill="#4a1828"><ellipse cx="38" cy="36" rx="2.5" ry="5"/><ellipse cx="51" cy="27" rx="2.5" ry="5"/><ellipse cx="64" cy="36" rx="2.5" ry="5"/></g></svg>';
else if(it.icon==='pomegranate')wrap.innerHTML='<svg viewBox="0 0 100 90"><path d="M37 23 L31 10 L45 18 L50 4 L56 18 L70 10 L64 25 Q84 37 81 59 Q78 82 50 85 Q22 82 19 59 Q16 37 37 23Z" fill="#b8203c" stroke="#ef8794" stroke-width="2"/><path d="M37 24 Q50 31 64 24" fill="none" stroke="#f6b1a6" stroke-width="3"/><g fill="#ffd7a3"><path d="M35 42 Q42 34 46 43 Q42 51 35 42Z"/><path d="M52 39 Q60 33 64 42 Q60 50 52 39Z"/><path d="M29 56 Q36 49 41 58 Q36 66 29 56Z"/><path d="M46 57 Q52 49 58 58 Q52 67 46 57Z"/><path d="M63 56 Q69 49 73 58 Q68 66 63 56Z"/></g></svg>';
else if(it.icon==='candle')wrap.innerHTML='<svg viewBox="0 0 60 82"><path d="M30 3 C43 20 40 29 30 33 C18 30 19 18 30 3Z" fill="#f3a64f"/><path d="M30 13 Q38 25 30 29 Q24 26 30 13Z" fill="#ffe5a0"/><path d="M30 31V39" stroke="#573448" stroke-width="2.5"/><rect x="18" y="38" width="24" height="37" rx="5" fill="#e9c98e" stroke="#fff0c8" stroke-width="1.5"/><path d="M18 45Q30 50 42 45" fill="none" stroke="#c69a62" stroke-width="2"/></svg>';
else if(it.icon==='book')wrap.innerHTML='<svg viewBox="0 0 100 76"><path d="M8 16 Q30 8 49 22 V65 Q29 52 8 59Z" fill="#a83c4b" stroke="#efcc91" stroke-width="3"/><path d="M92 16 Q70 8 51 22 V65 Q71 52 92 59Z" fill="#7c3143" stroke="#efcc91" stroke-width="3"/><path d="M50 22 V66" stroke="#f5dcad" stroke-width="3"/><path d="M17 25 Q31 22 42 31 M17 35 Q31 32 42 41 M58 31 Q72 22 84 25 M58 41 Q72 32 84 35" fill="none" stroke="#f5dcad" stroke-width="2"/></svg>';
else wrap.textContent=it.e;
return wrap;
}
function sofre(){const body=panel('xp-sofre','یک سفره، یک شب','سفره‌ی یلدایت را بچین','چیزهایی را که روی سفره‌ات هست انتخاب کن و تصویر آن را برای دوستانت بفرست.');
const chosen=new Set();const note=h('p',{class:'xp-note',text:'یکی از چیزها را بزن.'});
const table=h('div',{class:'xp-table','aria-label':'سفره'});const name=h('input',{class:'xp-input',placeholder:'نام (اختیاری)',maxlength:'24','aria-label':'نام برای تصویر سفره'});
const cv=h('canvas',{class:'xp-canvas',width:'540',height:'540','aria-label':'پیش‌نمایش تصویر سفره'});
const place=()=>{table.replaceChildren();const list=ITEMS.filter(i=>chosen.has(i.n));list.forEach((it,i)=>{const a=Math.PI*2*i/Math.max(list.length,1)-Math.PI/2;const b=h('button',{class:'xp-plate',type:'button','aria-label':it.n});b.append(itemArt(it));b.style.left=(50+Math.cos(a)*34)+'%';b.style.top=(50+Math.sin(a)*34)+'%';b.addEventListener('click',()=>{note.textContent=it.n+': '+it.t;});table.append(b);});};
const drawObject=(g,it,x,y)=>{
g.save();g.translate(x,y);
if(it.icon==='watermelon'){
g.beginPath();g.moveTo(-34,13);g.quadraticCurveTo(0,-43,34,13);g.quadraticCurveTo(0,31,-34,13);g.closePath();g.fillStyle='#397b58';g.fill();
g.beginPath();g.moveTo(-28,12);g.quadraticCurveTo(0,-34,28,12);g.quadraticCurveTo(0,25,-28,12);g.closePath();g.fillStyle='#b9cc70';g.fill();
g.beginPath();g.moveTo(-23,10);g.quadraticCurveTo(0,-27,23,10);g.quadraticCurveTo(0,20,-23,10);g.closePath();g.fillStyle='#e85163';g.fill();
g.fillStyle='#4a1828';[[-10,-2],[0,-12],[10,-2],[-5,8],[7,8]].forEach(([sx,sy])=>{g.beginPath();g.ellipse(sx,sy,2.2,4.2,-.2,0,Math.PI*2);g.fill();});
}else if(it.icon==='pomegranate'){
g.beginPath();g.moveTo(-26,-20);g.lineTo(-34,-37);g.lineTo(-12,-27);g.lineTo(0,-43);g.lineTo(12,-27);g.lineTo(34,-37);g.lineTo(26,-18);g.quadraticCurveTo(43,-4,36,23);g.quadraticCurveTo(0,49,-36,23);g.quadraticCurveTo(-43,-4,-26,-20);g.closePath();g.fillStyle='#b8203c';g.fill();g.strokeStyle='#ef8794';g.lineWidth=2;g.stroke();
g.fillStyle='#ffd7a3';[[-16,-3],[-3,-13],[12,-7],[-18,14],[1,8],[20,14]].forEach(([sx,sy])=>{g.beginPath();g.arc(sx,sy,4,0,Math.PI*2);g.fill();});
}else if(it.icon==='book'){
g.fillStyle='#a83c4b';g.strokeStyle='#efcc91';g.lineWidth=3;g.beginPath();g.moveTo(-38,-26);g.quadraticCurveTo(-15,-34,0,-18);g.lineTo(0,34);g.quadraticCurveTo(-17,18,-38,26);g.closePath();g.fill();g.stroke();
g.fillStyle='#7c3143';g.beginPath();g.moveTo(38,-26);g.quadraticCurveTo(15,-34,0,-18);g.lineTo(0,34);g.quadraticCurveTo(17,18,38,26);g.closePath();g.fill();g.stroke();
}else if(it.icon==='candle'){
g.shadowColor='rgba(255,190,100,.32)';g.shadowBlur=15;g.beginPath();g.ellipse(0,28,19,5,0,0,Math.PI*2);g.fillStyle='#b88752';g.fill();g.shadowBlur=0;
g.beginPath();g.moveTo(-12,-8);g.lineTo(-12,25);g.quadraticCurveTo(-12,31,0,31);g.quadraticCurveTo(12,31,12,25);g.lineTo(12,-8);g.closePath();g.fillStyle='#e9c98e';g.fill();
g.beginPath();g.moveTo(-12,-7);g.quadraticCurveTo(0,-1,12,-7);g.strokeStyle='#fff0c8';g.lineWidth=2;g.stroke();
g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(-8,-20,0,-38);g.quadraticCurveTo(12,-22,5,-11);g.closePath();g.fillStyle='#f3a64f';g.fill();
g.beginPath();g.moveTo(1,-13);g.quadraticCurveTo(-3,-22,1,-29);g.quadraticCurveTo(8,-18,1,-13);g.fillStyle='#ffe5a0';g.fill();
}else{
g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(it.e,0,0);
}
g.restore();
};
const draw=()=>{const g=cv.getContext('2d'),W=cv.width,H=cv.height,gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#321c32');gr.addColorStop(.5,'#6b293e');gr.addColorStop(1,'#1c2b43');g.fillStyle=gr;g.fillRect(0,0,W,H);g.strokeStyle='rgba(238,195,126,.7)';g.lineWidth=3;g.strokeRect(24,24,W-48,H-48);g.textAlign='center';g.direction='rtl';g.fillStyle='#f3c77f';g.font='700 38px Vazirmatn,Tahoma,sans-serif';g.fillText(name.value.trim()?'سفره‌ی یلدای '+name.value.trim():'سفره‌ی یلدا',W/2,92);const list=ITEMS.filter(i=>chosen.has(i.n));list.forEach((it,i)=>{const a=Math.PI*2*i/Math.max(list.length,1)-Math.PI/2;drawObject(g,it,W/2+Math.cos(a)*150,H/2+22+Math.sin(a)*150);});g.fillStyle='#edcf9f';g.font='400 18px Vazirmatn,Tahoma,sans-serif';g.fillText('نقطه‌مکث · شب یلدا مبارک',W/2,H-52);};
const chips=ITEMS.map(it=>{const c=h('button',{class:'xp-chip',type:'button','aria-pressed':'false','aria-label':it.n});c.append(itemArt(it),h('span',{class:'xp-chip-label',text:it.n}));c.addEventListener('click',()=>{const on=!chosen.has(it.n);on?chosen.add(it.n):chosen.delete(it.n);c.setAttribute('aria-pressed',String(on));place();draw();note.textContent=on?it.n+': '+it.t:'';});return c;});
const save=h('button',{class:'button button-yalda',type:'button',text:'ذخیره‌ی تصویر سفره',onclick:()=>{draw();cv.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=h('a',{href:u,download:'sofre-yalda.png'});a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);},'image/png');}});
name.addEventListener('input',draw);body.append(h('div',{class:'xp-row'},chips),table,note,name,cv,h('div',{class:'xp-row'},save));draw();}

/* ۲) چله‌شمار */
const DAY_LINES=['امروز یک کار کوچک و خوب بکن.','یک بیت بخوان و کمی مکث کن.','به کسی که دوستش داری پیام بده.','امروز آرام‌تر قدم بزن.','یک چای گرم بنوش و بی‌عجله بنشین.','به آسمان نگاه کن.','چیزی را که دوست داشتی دوباره بخوان.','یک نفس عمیق بکش و ادامه بده.'];
function chelle(){const body=panel('xp-chelle','چله‌ی بزرگ','چله‌شمار','از اول دی تا دهم بهمن، چهل روز؛ هر روز یک قدم کوچک.');
const big=h('p',{class:'xp-big'}),bar=h('div',{class:'xp-progress',role:'progressbar','aria-valuemin':'0','aria-valuemax':'40'},h('i')),line=h('p',{class:'xp-note'});body.append(big,bar,line);
const update=()=>{const p=persianParts();let day=0;if(p.month===10)day=p.day;else if(p.month===11&&p.day<=10)day=30+p.day;
bar.setAttribute('aria-valuenow',String(day));$('i',bar).style.width=(day/40*100)+'%';
if(day>0){big.textContent='روز '+fa(day)+' از '+fa(40)+' روز چله‌ی بزرگ';line.textContent=DAY_LINES[(day-1)%DAY_LINES.length];}
else if(p.month===9&&p.day===30){big.textContent='امشب شب یلداست ✦';line.textContent='فردا چله‌ی بزرگ آغاز می‌شود.';}
else if(p.month===11&&p.day>10||p.month===12){big.textContent='چله‌ی بزرگ تمام شده است';line.textContent='تا یلدای بعدی، قصه و شعر می‌مانند.';}
else{big.textContent='چله‌ی بزرگ هنوز شروع نشده';line.textContent='از اول دی آغاز می‌شود.';}};
update();setInterval(update,60000);}

/* ۳) مسابقه‌ی تکمیل مصرع (بیت‌های دوران عمومی) */
const VERSES=[
['الا یا ایّها الساقی ادر کأساً و ناولها','که عشق آسان نمود اوّل ولی افتاد مشکل‌ها','حافظ'],
['بنی‌آدم اعضای یکدیگرند','که در آفرینش ز یک گوهرند','سعدی'],
['بشنو این نی چون حکایت می‌کند','از جدایی‌ها شکایت می‌کند','مولانا'],
['توانا بود هر که دانا بود','ز دانش دل پیر برنا بود','فردوسی'],
['دوش دیدم که ملایک در میخانه زدند','گل آدم بسرشتند و به پیمانه زدند','حافظ'],
['یوسف گم‌گشته بازآید به کنعان غم مخور','کلبه‌ی احزان شود روزی گلستان غم مخور','حافظ'],
['بیا تا گل برافشانیم و می در ساغر اندازیم','فلک را سقف بشکافیم و طرحی نو دراندازیم','حافظ'],
['به نام خداوند جان و خرد','کزین برتر اندیشه برنگذرد','فردوسی']];
function quiz(){const body=panel('xp-quiz','بازی خانوادگی','مصرع بعدی چیست؟','مصرع اول را می‌خوانی؛ مصرع دوم را از میان چهار گزینه پیدا کن.');
let score=0,total=0,cur=null;const q=h('p',{class:'xp-q'}),opts=h('div',{class:'xp-opts'}),info=h('p',{class:'xp-note'}),next=h('button',{class:'button button-yalda',type:'button',text:'سؤال بعدی'});body.append(q,opts,info,h('div',{class:'xp-row'},next));
const ask=()=>{cur=pick(VERSES);const others=shuffle(VERSES.filter(v=>v!==cur)).slice(0,3).map(v=>v[1]);const all=shuffle([cur[1],...others]);q.textContent=cur[0]+' …';opts.replaceChildren(...all.map(t=>{const b=h('button',{class:'xp-opt',type:'button',text:t});b.addEventListener('click',()=>{total++;const ok=t===cur[1];if(ok)score++;[...opts.children].forEach(x=>{x.disabled=true;if(x.textContent===cur[1])x.classList.add('ok');});if(!ok)b.classList.add('bad');info.textContent=(ok?'درست گفتی! ':'این بار نشد. ')+'از '+cur[2]+' · امتیاز: '+fa(score)+' از '+fa(total);});return b;}));info.textContent='';};
next.addEventListener('click',ask);ask();}

/* ۴) حالت خواندن: یک غزل کامل در هر نوبت */
function reader(){
const body=panel('xp-reader','برای آرام خواندن','حالت خواندن','هر بار یک غزل کامل؛ متن یکپارچه و خوانا، بدون جابه‌جایی مصرع‌ها.');
const d=h('dialog',{class:'xp-dialog xp-reading-dialog','aria-label':'حالت خواندن'});
const heading=h('h3',{class:'xp-reading-title',text:'یک غزل برای این شب'});
const v=h('div',{class:'xp-read','aria-live':'polite'});
const by=h('p',{class:'xp-note'});
const source=h('a',{class:'source-link',target:'_blank',rel:'noopener noreferrer',text:'متن غزل در گنجور ↗'});
let poems=null,index=-1,fontSize=28;
const applySize=()=>{v.style.fontSize=fontSize+'px';};
const show=()=>{
 if(!poems?.length)return;
 let next=index;
 if(poems.length>1)while(next===index)next=Math.floor(Math.random()*poems.length);
 else next=0;
 index=next;
 const poem=poems[index];
 heading.textContent=poem.title||'غزل حافظ';
 v.textContent=poem.text;
 by.textContent=(poem.author||'حافظ')+' · '+(poem.source||poem.title||'غزل');
 source.href=poem.sourceUrl||'https://ganjoor.net';
 applySize();
 v.scrollTop=0;
};
const load=async()=>{
 if(!poems){
  v.textContent='در حال آماده‌کردن غزل…';
  try{
   const response=await fetch('./data/hafez-fallbacks.json',{cache:'force-cache'});
   if(!response.ok)throw new Error('poem data unavailable');
   const data=await response.json();
   poems=Array.isArray(data)?data.filter(p=>p&&typeof p.text==='string'&&p.text.trim().split('\n').filter(Boolean).length>=6):[];
   if(!poems.length)throw new Error('no complete poems');
  }catch{
   v.textContent='متن کامل شعر بارگذاری نشد؛ اتصال را بررسی کن و دوباره وارد حالت خواندن شو.';
   by.textContent='';
   source.hidden=true;
   return;
  }
 }
 source.hidden=false;
 show();
};
const smaller=h('button',{class:'button button-outline',type:'button',text:'A−',onclick:()=>{fontSize=Math.max(20,fontSize-2);applySize();}});
const larger=h('button',{class:'button button-outline',type:'button',text:'A+',onclick:()=>{fontSize=Math.min(40,fontSize+2);applySize();}});
const fresh=h('button',{class:'button button-yalda',type:'button',text:'غزل دیگر',onclick:show});
const close=h('button',{class:'button button-outline',type:'button',text:'بستن',onclick:()=>d.close()});
d.append(heading,v,by,source,h('div',{class:'xp-row'},smaller,larger,fresh,close));
document.body.append(d);
body.append(h('div',{class:'xp-row'},h('button',{class:'button button-yalda',type:'button',text:'خواندن یک غزل کامل',onclick:async()=>{if(!d.open)d.showModal();await load();}})));
}/* ۵) کارت‌های «یک خاطره بگو» */
const PROMPTS=['بهترین یلدای زندگی‌ات کدام بود و چرا؟','اولین خاطره‌ات از شب یلدا چیست؟','اگر امشب یک آرزو می‌توانستی بخواهی، برای که بود؟','کدام بیت یا جمله همیشه در ذهنت می‌ماند؟','یک چیز کوچک که امسال تو را شاد کرد چه بود؟','مهم‌ترین درسی که امسال گرفتی چه بود؟','از میان انار و هندوانه و آجیل، کدام را اول برمی‌داری؟','کسی که امشب دلت می‌خواست اینجا بود، کیست؟','یک خاطره‌ی کوتاه از بچگی‌ات تعریف کن.','اگر شب یلدا یک رنگ داشت، چه رنگی بود؟','سال بعد دوست داری امشب کجا باشی؟','چه کسی را امشب باید یادآوری کنی که دوستش داری؟','یک غذای خانوادگی که بوی یلدا می‌دهد چیست؟','کدام لحظه‌ی امسال را دوباره زندگی می‌کردی؟','یک نفر را در جمع نام ببر و بگو چه چیزش را دوست داری.','کوچک‌ترین کاری که می‌تواند فردا را بهتر کند چیست؟'];
function memories(){const body=panel('xp-mem','دور هم','یک خاطره بگو','هر بار یک پرسش؛ نوبتی جواب بدهید.');let deck=shuffle(PROMPTS),i=0;const card=h('div',{class:'xp-card','aria-live':'polite'});const nx=()=>{if(i>=deck.length){deck=shuffle(PROMPTS);i=0;}card.textContent=deck[i++];};
body.append(card,h('div',{class:'xp-row'},h('button',{class:'button button-yalda',type:'button',text:'پرسش بعدی',onclick:nx})));nx();}

/* ۶) برنامه‌ی شب (با ذخیره در مرورگر) */
const PLAN=[['۱۸:۰۰','چیدن سفره و روشن کردن شمع'],['۱۹:۳۰','دور هم نشستن و خوردن انار و هندوانه'],['۲۱:۰۰','فال حافظ'],['۲۲:۰۰','شاهنامه‌خوانی یا قصه'],['۲۳:۰۰','مسابقه و خاطره‌گویی'],['۰۰:۰۰','جشن نیمه‌شب'],['بعد از نیمه‌شب','چای و گپ تا سپیده']];
function plan(){const body=panel('xp-plan','یک برنامه‌ی ساده','برنامه‌ی شب','هر کدام را که انجام دادی تیک بزن؛ در همین مرورگر ذخیره می‌شود.');const done=new Set(store.get('plan',[]));
const ul=h('ul',{class:'xp-plan'},PLAN.map((p,idx)=>{const cb=h('input',{type:'checkbox'});cb.checked=done.has(idx);cb.addEventListener('change',()=>{cb.checked?done.add(idx):done.delete(idx);store.set('plan',[...done]);});return h('li',{},h('label',{},cb,h('span',{},h('b',{text:p[0]}),' '+p[1])));}));
body.append(ul,h('div',{class:'xp-row'},h('button',{class:'button button-outline',type:'button',text:'پاک کردن تیک‌ها',onclick:()=>{done.clear();store.set('plan',[]);ul.querySelectorAll('input').forEach(c=>c.checked=false);}})));}

/* ۷) جشن نیمه‌شب */
function confetti(){if(reduce)return;const c=h('canvas',{class:'xp-confetti','aria-hidden':'true'});document.body.append(c);const g=c.getContext('2d');const W=c.width=innerWidth,H=c.height=innerHeight;const cols=['#e7bd77','#c45b69','#f3e5cd','#8bdde9'];const ps=Array.from({length:140},()=>({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:Math.random()*2-1,vy:Math.random()*2.5+1.5,s:Math.random()*7+4,r:Math.random()*6,k:pick(cols)}));const t0=performance.now();
const loop=t=>{g.clearRect(0,0,W,H);for(const p of ps){p.x+=p.vx;p.y+=p.vy;p.r+=.08;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.k;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore();}if(t-t0<4500)requestAnimationFrame(loop);else c.remove();};requestAnimationFrame(loop);}
function celebrate(){const b=h('div',{class:'xp-banner',role:'status',text:'نیمه‌شب شد؛ یلدا مبارک ✦'});document.body.append(b);confetti();setTimeout(()=>b.remove(),6000);}
function midnight(){const body=panel('xp-mid','نیمه‌شب','جشن نیمه‌شب','ساعت ۰۰:۰۰ شبِ یلدا، یک پیام و کمی کاغذرنگی برایت می‌آید. پیش‌نمایش را همین‌جا ببین.');body.append(h('div',{class:'xp-row'},h('button',{class:'button button-outline',type:'button',text:'پیش‌نمایش جشن',onclick:celebrate})));
setInterval(()=>{const n=new Date(),p=persianParts(n);const key=p.year+'-'+p.month+'-'+p.day;if(p.month===10&&p.day===1&&n.getHours()===0&&n.getMinutes()<5&&store.get('mid')!==key){store.set('mid',key);celebrate();}},20000);}

/* ۸) آسمان آرزوها */
function sky(){const body=panel('xp-sky','یک آرزو','آسمان آرزوها','روی آسمان بزن؛ برای هر آرزو یک ستاره روشن می‌شود.');
const cv=h('canvas',{class:'xp-sky',height:'260','aria-label':'آسمان شب؛ برای افزودن ستاره کلیک کن'}),count=h('p',{class:'xp-note',text:'هنوز ستاره‌ای روشن نکرده‌ای.'});body.append(cv,count);
const g=cv.getContext('2d');let W=600;const H=260;const stars=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3,p:Math.random()*6,w:false}));let wishes=0,shoot=null,vis=true,t=0;
const size=()=>{W=cv.width=cv.clientWidth||600;cv.height=H;};size();addEventListener('resize',size);
const draw=()=>{g.clearRect(0,0,W,H);for(const s of stars){const a=s.w?1:.35+Math.sin(t*.03+s.p)*.3;g.beginPath();g.fillStyle=s.w?'rgba(255,213,140,'+a+')':'rgba(255,240,210,'+a+')';g.arc(s.x*W,s.y*H,s.r,0,6.283);g.fill();if(s.w){g.strokeStyle='rgba(255,213,140,.4)';g.beginPath();g.arc(s.x*W,s.y*H,s.r+4+Math.sin(t*.05)*1.5,0,6.283);g.stroke();}}
if(shoot){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.moveTo(shoot.x,shoot.y);g.lineTo(shoot.x-40,shoot.y-14);g.stroke();shoot.x+=9;shoot.y+=3;if(shoot.x>W+50)shoot=null;}else if(!reduce&&Math.random()<.004)shoot={x:Math.random()*W*.5,y:Math.random()*H*.4};};
const loop=()=>{if(!vis)return;t++;draw();if(!reduce)requestAnimationFrame(loop);};
new IntersectionObserver(es=>{const was=vis;vis=es[0].isIntersecting;if(vis&&!was)loop();}).observe(cv);
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect();stars.push({x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,r:3.2,p:0,w:true});wishes++;count.textContent=fa(wishes)+' آرزو در آسمان روشن شد ✦';if(reduce)draw();});
loop();}

[shahnameh,sofre,chelle,quiz,reader,memories,plan,midnight,sky].forEach(f=>{try{f();}catch(e){console.warn('yalda-extras:',f.name,e);}});