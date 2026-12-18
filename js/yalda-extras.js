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

/* ۱) سفره‌ی یلدای تعاملی */
const ITEMS=[
{e:'🍉',icon:'watermelon',n:'هندوانه',t:'هندوانه از میوه‌های شناخته‌شدهٔ شب یلداست؛ سرخی آن یادآور گرما و روشنایی است.'},
{e:'🍎',icon:'pomegranate',n:'انار',t:'انار با دانه‌های سرخش از نمادهای اصلی سفرهٔ یلداست.'},
{e:'🥜',n:'آجیل و خشکبار',t:'آجیل، مغزها و میوه‌های خشک برای پذیرایی و دورهم‌نشینی.'},
{e:'🕯️',icon:'candle',n:'شمع',t:'شمعی کوچک برای روشن‌تر کردن بلندترین شب سال.'},
{e:'📖',n:'دیوان حافظ',t:'دیوان حافظ برای فال و شعرخوانی در جمع.'},
{e:'🍬',n:'شیرینی و باسلوق',t:'شیرینی‌های خانگی و باسلوق برای پذیرایی یلدایی.'},
{e:'🍊',n:'خرمالو و مرکبات',t:'خرمالو، پرتقال و میوه‌های فصل پاییز.'},
{e:'🍎',n:'سیب',t:'سیب و دیگر میوه‌های فصل برای کامل شدن سفره.'},
{e:'🍵',n:'چای و دمنوش',t:'چای یا دمنوش گرم برای شب‌نشینی طولانی.'},
{e:'🍠',n:'لبو و کدو',t:'لبو و کدو تنبلِ پخته از خوراکی‌های محبوب زمستانی.'},
{e:'🌴',n:'خرما و انجیر',t:'خرما و انجیر خشک در کنار آجیل و میوه‌ها.'},
{e:'🪞',n:'آینه',t:'آینه برای آراستن سفره و بازتاب نور شمع.'}
];
function itemArt(it){
const wrap=h('span',{class:'xp-chip-art','aria-hidden':'true'});
if(it.icon==='watermelon')wrap.innerHTML='<svg viewBox="0 0 100 76"><path d="M8 53 Q50 -13 92 53 Q50 75 8 53Z" fill="#397b58"/><path d="M14 52 Q50 -3 86 52 Q50 68 14 52Z" fill="#b9cc70"/><path d="M20 50 Q50 7 80 50 Q50 61 20 50Z" fill="#e85163"/><g fill="#4a1828"><ellipse cx="38" cy="36" rx="2.5" ry="5"/><ellipse cx="51" cy="27" rx="2.5" ry="5"/><ellipse cx="64" cy="36" rx="2.5" ry="5"/></g></svg>';
else if(it.icon==='pomegranate')wrap.innerHTML='<svg viewBox="0 0 80 82"><path d="M31 19 24 6 39 15 43 2 48 15 62 7 53 24" fill="#648d51" stroke="#416b42" stroke-width="2" stroke-linejoin="round"/><path d="M24 21 Q10 26 10 46 Q10 73 39 77 Q68 73 70 46 Q70 27 53 21 Q40 27 24 21Z" fill="#b92949" stroke="#7d1d39" stroke-width="3"/><path d="M18 45 Q23 28 39 30 Q55 28 63 45 Q60 66 40 70 Q20 67 18 45Z" fill="#e94d65"/><g fill="#ffd58d"><path d="M28 39l5 8-5 5-5-5Z"/><path d="M43 35l5 8-5 5-5-5Z"/><path d="M55 46l5 8-5 5-5-5Z"/><path d="M36 55l5 8-5 5-5-5Z"/></g></svg>';
else if(it.icon==='candle')wrap.innerHTML='<svg viewBox="0 0 60 82"><path d="M30 3 C43 20 40 29 30 33 C18 30 19 18 30 3Z" fill="#f3a64f"/><path d="M30 13 Q38 25 30 29 Q24 26 30 13Z" fill="#ffe5a0"/><path d="M30 31V39" stroke="#573448" stroke-width="2.5"/><rect x="18" y="38" width="24" height="37" rx="5" fill="#e9c98e" stroke="#fff0c8" stroke-width="1.5"/><path d="M18 45Q30 50 42 45" fill="none" stroke="#c69a62" stroke-width="2"/></svg>';
else wrap.textContent=it.e;
return wrap;
}
function sofre(){
const body=panel('xp-sofre','یک سفره، یک شب','سفره‌ی یلدایت را بچین','از خوراکی‌ها و نشانه‌های آشنای یلدا انتخاب کن؛ چند مورد را با هم روی سفره بگذار و تصویرش را ذخیره کن.');
const chosen=new Set(),note=h('p',{class:'xp-note',text:'برای دیدن توضیح هر مورد، روی تصویرش در سفره بزن.'}),count=h('p',{class:'xp-items-count',text:'۰ مورد انتخاب شده'});
const table=h('div',{class:'xp-table','aria-label':'پیش‌نمایش سفرهٔ یلدا','data-empty':'true'});
const name=h('input',{class:'xp-input',placeholder:'نام (اختیاری)',maxlength:'24','aria-label':'نام برای تصویر سفره'});
const cv=h('canvas',{class:'xp-canvas',width:'540',height:'540','aria-label':'پیش‌نمایش تصویری سفرهٔ یلدا'});
const place=()=>{
 table.replaceChildren();const list=ITEMS.filter(i=>chosen.has(i.n));table.dataset.empty=String(!list.length);
 list.forEach((it,i)=>{const a=Math.PI*2*i/Math.max(list.length,1)-Math.PI/2,b=h('button',{class:'xp-plate',type:'button','aria-label':it.n,'title':it.n});b.append(itemArt(it));b.style.left=(50+Math.cos(a)*34)+'%';b.style.top=(50+Math.sin(a)*34)+'%';b.addEventListener('click',()=>{note.textContent=it.n+'؛ '+it.t;});table.append(b);});
 count.textContent=fa(list.length)+' مورد از '+fa(ITEMS.length)+' مورد انتخاب شده';
};
const drawObject=(g,it,x,y)=>{
 g.save();g.translate(x,y);
 if(it.icon==='watermelon'){
  g.beginPath();g.moveTo(-34,13);g.quadraticCurveTo(0,-43,34,13);g.quadraticCurveTo(0,31,-34,13);g.closePath();g.fillStyle='#397b58';g.fill();
  g.beginPath();g.moveTo(-28,12);g.quadraticCurveTo(0,-34,28,12);g.quadraticCurveTo(0,25,-28,12);g.closePath();g.fillStyle='#b9cc70';g.fill();
  g.beginPath();g.moveTo(-23,10);g.quadraticCurveTo(0,-27,23,10);g.quadraticCurveTo(0,20,-23,10);g.closePath();g.fillStyle='#e85163';g.fill();
  g.fillStyle='#4a1828';[[-10,-2],[0,-12],[10,-2],[-5,8],[7,8]].forEach(([sx,sy])=>{g.beginPath();g.ellipse(sx,sy,2.2,4.2,-.2,0,Math.PI*2);g.fill();});
 }else if(it.icon==='pomegranate'){
  g.fillStyle='#648d51';g.beginPath();g.moveTo(-10,-29);g.lineTo(-18,-45);g.lineTo(-2,-34);g.lineTo(3,-49);g.lineTo(9,-33);g.lineTo(23,-43);g.lineTo(14,-25);g.closePath();g.fill();
  g.fillStyle='#b92949';g.strokeStyle='#7d1d39';g.lineWidth=3;g.beginPath();g.moveTo(-19,-24);g.bezierCurveTo(-39,-17,-36,20,-18,30);g.quadraticCurveTo(0,42,19,30);g.bezierCurveTo(38,18,37,-17,18,-24);g.quadraticCurveTo(0,-14,-19,-24);g.fill();g.stroke();
  g.fillStyle='#ffd58d';[[-11,-2],[2,-10],[13,3],[-1,13]].forEach(([sx,sy])=>{g.beginPath();g.moveTo(sx,sy-5);g.lineTo(sx+4,sy);g.lineTo(sx,sy+5);g.lineTo(sx-4,sy);g.closePath();g.fill();});
 }else if(it.icon==='candle'){
  g.shadowColor='rgba(255,190,100,.32)';g.shadowBlur=15;g.beginPath();g.ellipse(0,28,19,5,0,0,Math.PI*2);g.fillStyle='#b88752';g.fill();g.shadowBlur=0;
  g.beginPath();g.moveTo(-12,-8);g.lineTo(-12,25);g.quadraticCurveTo(-12,31,0,31);g.quadraticCurveTo(12,31,12,25);g.lineTo(12,-8);g.closePath();g.fillStyle='#e9c98e';g.fill();
  g.beginPath();g.moveTo(-12,-7);g.quadraticCurveTo(0,-1,12,-7);g.strokeStyle='#fff0c8';g.lineWidth=2;g.stroke();
  g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(-8,-20,0,-38);g.quadraticCurveTo(12,-22,5,-11);g.closePath();g.fillStyle='#f3a64f';g.fill();
  g.beginPath();g.moveTo(1,-13);g.quadraticCurveTo(-3,-22,1,-29);g.quadraticCurveTo(8,-18,1,-13);g.fillStyle='#ffe5a0';g.fill();
 }else{
  g.font='54px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(it.e,0,0);
 }
 g.restore();
};
const draw=()=>{
 const g=cv.getContext('2d'),W=cv.width,H=cv.height,gr=g.createLinearGradient(0,0,W,H);
 gr.addColorStop(0,'#321c32');gr.addColorStop(.52,'#6b293e');gr.addColorStop(1,'#1c2b43');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(245,207,146,.07)';g.beginPath();g.ellipse(W/2,H/2+12,215,190,0,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(238,195,126,.75)';g.lineWidth=3;g.strokeRect(24,24,W-48,H-48);
 g.strokeStyle='rgba(238,195,126,.28)';g.lineWidth=1.5;g.strokeRect(40,40,W-80,H-80);
 g.textAlign='center';g.direction='rtl';g.fillStyle='#f3c77f';g.font='700 31px Vazirmatn,Tahoma,sans-serif';g.fillText(name.value.trim()?'سفرهٔ یلدای '+name.value.trim():'سفرهٔ یلدا',W/2,82);
 const list=ITEMS.filter(i=>chosen.has(i.n));
 list.forEach((it,i)=>{const a=Math.PI*2*i/Math.max(list.length,1)-Math.PI/2,x=W/2+Math.cos(a)*148,y=H/2+Math.sin(a)*145;drawObject(g,it,x,y);g.fillStyle='#f1d8ae';g.font='500 15px Vazirmatn,Tahoma,sans-serif';g.fillText(it.n,x,y+49,96);});
 if(!list.length){g.fillStyle='rgba(255,239,213,.8)';g.font='400 21px Vazirmatn,Tahoma,sans-serif';g.fillText('اول چند نشانه از یلدا انتخاب کن',W/2,H/2+12);}
 g.fillStyle='#edcf9f';g.font='400 17px Vazirmatn,Tahoma,sans-serif';g.fillText('نقطه‌مکث · شب یلدا مبارک',W/2,H-53);
};
const chips=ITEMS.map(it=>{const c=h('button',{class:'xp-chip',type:'button','aria-pressed':'false','aria-label':it.n});c.append(itemArt(it),h('span',{class:'xp-chip-label',text:it.n}));c.addEventListener('click',()=>{const on=!chosen.has(it.n);on?chosen.add(it.n):chosen.delete(it.n);c.setAttribute('aria-pressed',String(on));place();draw();note.textContent=on?it.n+' به سفره اضافه شد؛ '+it.t:it.n+' از سفره برداشته شد.';});return c;});
const save=h('button',{class:'button button-yalda',type:'button',text:'ذخیرهٔ تصویر سفره',onclick:()=>{draw();cv.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=h('a',{href:u,download:'sofre-yalda.png'});a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);},'image/png');}});
name.addEventListener('input',draw);body.append(h('p',{class:'xp-items-intro',text:'هندوانه و انار، آجیل و خشکبار، شمع، دیوان حافظ و خوراکی‌های فصل را هر طور دوست داری کنار هم بچین.'}),h('div',{class:'xp-row xp-items'},chips),count,table,note,name,cv,h('div',{class:'xp-row'},save));place();draw();
}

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

/* ۴) حافظ‌خوانی: یک غزل کامل، نه نمایش نوبتیِ بیت‌ها */
function reader(){
 const body=panel('xp-reader','برای بلندخوانی','حالت خواندن','یک غزل کامل از سعدی؛ متن یک‌جا نمایش داده می‌شود و می‌توانی اندازهٔ حروف را تنظیم کنی.');
 const poem='به جهان خُرَّم از آنم که جهان خُرَّم از اوست\nعاشقم بر همه عالم که همه عالم از اوست\n\nبه غنیمت شمر ای دوست دمِ عیسیِ صبح\nتا دلِ مرده مگر زنده کنی کاین دم از اوست\n\nنه فلک راست مسلّم نه ملک را حاصل\nآنچه در سرّ سویدای بنی‌آدم از اوست\n\nبه حلاوت بخورم زهر که شاهد ساقیست\nبه ارادت ببرم درد که درمان هم از اوست\n\nزخم خونینم اگر به نشود به باشد\nخنک آن زخم که هر لحظه مرا مرهم از اوست\n\nغم و شادی بر عارف چه تفاوت دارد\nساقیا باده بده شادی آن کاین غم از اوست\n\nپادشاهی و گدایی بر ما یکسان است\nکه بر این در همه را پشت عبادت خم از اوست\n\nسعدیا گر بکند سیل فنا خانهٔ عمر\nدل قوی دار که بنیاد بقا محکم از اوست';
 const d=h('dialog',{class:'xp-dialog xp-reader-dialog','aria-label':'خواندن غزل کامل سعدی'});
 const title=h('h3',{class:'xp-reader-title',text:'به جهان خرم از آنم'});
 const by=h('p',{class:'xp-reader-byline',text:'سعدی · مواعظ · غزل شمارهٔ ۱۳'});
 const v=h('div',{class:'xp-reader-poem',text:poem,'aria-label':'متن کامل غزل'});
 const source=h('a',{class:'source-link',href:'https://ganjoor.net/saadi/mavaez/ghazal2/sh13',target:'_blank',rel:'noopener noreferrer',text:'متن و مشخصات غزل در گنجور ↗'});
 let size=25;const apply=()=>v.style.setProperty('--reader-font-size',size+'px');
 const smaller=h('button',{class:'button button-outline',type:'button',text:'کوچک‌تر',onclick:()=>{size=Math.max(19,size-2);apply();}});
 const larger=h('button',{class:'button button-outline',type:'button',text:'بزرگ‌تر',onclick:()=>{size=Math.min(34,size+2);apply();}});
 const close=h('button',{class:'button button-yalda',type:'button',text:'بستن شعر',onclick:()=>d.close()});
 d.append(title,by,v,source,h('div',{class:'xp-row'},smaller,larger,close));
 d.addEventListener('click',e=>{if(e.target===d)d.close();});
 document.body.append(d);
 body.append(h('div',{class:'xp-reader-preview',text:'به جهان خرم از آنم که جهان خرم از اوست · سعدی'}),h('div',{class:'xp-row'},h('button',{class:'button button-yalda',type:'button',text:'خواندن غزل کامل',onclick:()=>{apply();d.showModal();}})));
}

/* ۵) کارت‌های «یک خاطره بگو» */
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
function sky(){const body=panel('xp-sky','یک آرزو','آسمان آرزوها','روی آسمان بزن و برای هر آرزو یک ستاره روشن کن؛ تعداد و نام ثبت‌کنندگان هم پایین آسمان دیده می‌شود.');
const cv=h('canvas',{class:'xp-sky',height:'260','aria-label':'آسمان شب؛ برای افزودن ستاره کلیک کن'}),count=h('p',{class:'xp-note',text:'هنوز ستاره‌ای در این آسمان روشن نکرده‌ای.'});body.append(cv,count);
const g=cv.getContext('2d');let W=600;const H=260;const stars=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3,p:Math.random()*6,w:false}));let wishes=0,shoot=null,vis=true,t=0;
const size=()=>{W=cv.width=cv.clientWidth||600;cv.height=H;};size();addEventListener('resize',size);
const draw=()=>{g.clearRect(0,0,W,H);for(const s of stars){const a=s.w?1:.35+Math.sin(t*.03+s.p)*.3;g.beginPath();g.fillStyle=s.w?'rgba(255,213,140,'+a+')':'rgba(255,240,210,'+a+')';g.arc(s.x*W,s.y*H,s.r,0,6.283);g.fill();if(s.w){g.strokeStyle='rgba(255,213,140,.4)';g.beginPath();g.arc(s.x*W,s.y*H,s.r+4+Math.sin(t*.05)*1.5,0,6.283);g.stroke();}}
if(shoot){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.moveTo(shoot.x,shoot.y);g.lineTo(shoot.x-40,shoot.y-14);g.stroke();shoot.x+=9;shoot.y+=3;if(shoot.x>W+50)shoot=null;}else if(!reduce&&Math.random()<.004)shoot={x:Math.random()*W*.5,y:Math.random()*H*.4};};
const loop=()=>{if(!vis)return;t++;draw();if(!reduce)requestAnimationFrame(loop);};
new IntersectionObserver(es=>{const was=vis;vis=es[0].isIntersecting;if(vis&&!was)loop();}).observe(cv);
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect();stars.push({x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,r:3.2,p:0,w:true});wishes++;count.textContent=fa(wishes)+' ستاره در این بازدید روشن کردی ✦';if(reduce)draw();});
loop();}

[sofre,chelle,quiz,reader,memories,plan,midnight,sky].forEach(f=>{try{f();}catch(e){console.warn('yalda-extras:',f.name,e);}});