/* js/yalda-extras.js : در yalda.html بعد از yalda.js بارگذاری شود (نوع module) */
const $=(s,r=document)=>r.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);}for(const c of kids.flat())if(c!=null)e.append(c&&c.nodeType?c:document.createTextNode(c));return e;};
const fa=n=>Number(n).toLocaleString('fa-IR');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
const store={get(k,d){try{const v=localStorage.getItem('noqte-maks:'+k);return v==null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem('noqte-maks:'+k,JSON.stringify(v));}catch{}}};

let soundEnabled=store.get('sound-enabled',true),soundContext=null;
window.__yaldaSoundEnabled=soundEnabled;
function playYaldaSound(kind='tap'){
 if(!soundEnabled)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  soundContext=soundContext||new Audio();
  const ctx=soundContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const presets={
   tap:[[560,420,.09,.025,'sine']],
   fruit:[[420,720,.16,.035,'sine'],[780,1040,.2,.018,'sine']],
   candle:[[520,760,.22,.022,'sine']],
   star:[[880,1320,.26,.025,'sine'],[1320,1760,.22,.012,'sine']],
   add:[[620,900,.14,.026,'triangle']],
   plate:[[450,620,.1,.02,'sine']]
  };
  const now=ctx.currentTime;
  (presets[kind]||presets.tap).forEach(([from,to,duration,volume,type],i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),start=now+i*.045;
   o.type=type;o.frequency.setValueAtTime(from,start);
   o.frequency.exponentialRampToValueAtTime(to,start+duration);
   g.gain.setValueAtTime(.0001,start);
   g.gain.exponentialRampToValueAtTime(volume,start+.012);
   g.gain.exponentialRampToValueAtTime(.0001,start+duration);
   o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration+.02);
  });
 }catch(error){console.debug('Yalda audio is unavailable.',error);}
}
window.playYaldaUiSound=playYaldaSound;

function persianParts(date=new Date()){const p=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);return Object.fromEntries(p.filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));}
const main=$('.yalda-main')||document.body;
const mount=el=>{const f=$('.yalda-footer',main);f?f.before(el):main.append(el);};
function panel(id,eyebrow,title,desc){const body=h('div',{class:'xp-body'});const s=h('section',{class:'night-panel xp-panel',id,'aria-labelledby':id+'-t'},h('div',{class:'section-heading'},h('p',{class:'eyebrow',text:eyebrow}),h('h2',{id:id+'-t',text:title}),h('p',{text:desc})),body);mount(s);return body;}

/* ۱) سفره‌ی یلدای تعاملی */
const ITEMS=[
{e:'🍉',icon:'watermelon',n:'هندوانه',t:'قاچ هندوانه؛ میوهٔ سرخ و آشنای شب یلدا.'},
{e:'🍎',icon:'pomegranate',n:'انار',t:'انار سرخ و دانه‌هایش؛ یکی از نشانه‌های اصلی سفرهٔ یلدا.'},
{e:'🥜',icon:'nuts',n:'آجیل و خشکبار',t:'آجیل، مغزها و میوه‌های خشک برای پذیرایی.'},
{e:'🕯️',icon:'candle',n:'شمع',t:'نور شمع برای روشن‌تر کردن بلندترین شب سال.'},
{e:'📖',icon:'book',n:'دیوان حافظ',t:'برای فال گرفتن و شعرخوانی در جمع.'},
{e:'🍬',icon:'sweets',n:'شیرینی و باسلوق',t:'شیرینی‌های خانگی و باسلوق برای پذیرایی یلدایی.'},
{e:'🍊',icon:'persimmon',n:'خرمالو و مرکبات',t:'خرمالو، پرتقال و میوه‌های فصل پاییز.'},
{e:'🍏',icon:'apple',n:'سیب',t:'سیب و میوه‌های فصل برای کامل شدن سفره.'},
{e:'🍵',icon:'tea',n:'چای و دمنوش',t:'یک استکان نوشیدنی گرم برای شب‌نشینی طولانی.'},
{e:'🍠',icon:'beet',n:'لبو و کدو',t:'لبو و کدو پخته از خوراکی‌های محبوب زمستانی.'},
{e:'🌴',icon:'dates',n:'خرما و انجیر',t:'خرما و انجیر خشک در کنار آجیل و میوه‌ها.'},
{e:'🪞',icon:'mirror',n:'آینه',t:'آینه برای آراستن سفره و بازتاب نور شمع.'}
];;
function itemArt(it){
const wrap=h('span',{class:'xp-chip-art','aria-hidden':'true'});
const art={
watermelon:'<svg viewBox="0 0 100 76"><path d="M8 53 Q50 -13 92 53 Q50 75 8 53Z" fill="#285f43" stroke="#183d30" stroke-width="2"/><path d="M14 52 Q50 -3 86 52 Q50 68 14 52Z" fill="#9ebc68"/><path d="M20 50 Q50 7 80 50 Q50 61 20 50Z" fill="#e94f61"/><g fill="#4a1828"><ellipse cx="38" cy="36" rx="2.7" ry="5.6"/><ellipse cx="51" cy="27" rx="2.7" ry="5.6"/><ellipse cx="64" cy="36" rx="2.7" ry="5.6"/><ellipse cx="47" cy="47" rx="2.3" ry="4.3"/></g><path d="M21 52Q50 68 79 52" fill="none" stroke="#f08b87" stroke-width="1.5"/></svg>',
pomegranate:'<svg viewBox="0 0 80 82"><path d="M31 19 24 6 39 15 43 2 48 15 62 7 53 24" fill="#648d51" stroke="#416b42" stroke-width="2" stroke-linejoin="round"/><path d="M24 21Q10 26 10 46Q10 73 39 77Q68 73 70 46Q70 27 53 21Q40 27 24 21Z" fill="#9e1d3d" stroke="#f28b91" stroke-width="2.5"/><path d="M18 45Q23 28 39 30Q55 28 63 45Q60 66 40 70Q20 67 18 45Z" fill="#d53d58"/><g fill="#ffd58d"><path d="M28 39l5 8-5 5-5-5Z"/><path d="M43 35l5 8-5 5-5-5Z"/><path d="M55 46l5 8-5 5-5-5Z"/><path d="M36 55l5 8-5 5-5-5Z"/></g><path d="M22 35Q29 24 39 26" fill="none" stroke="#ffb5a4" stroke-width="2"/></svg>',
nuts:'<svg viewBox="0 0 100 76"><ellipse cx="50" cy="57" rx="39" ry="13" fill="#9c5e39"/><path d="M11 45Q50 65 89 45L82 57Q50 78 18 57Z" fill="#d69a58" stroke="#f0cf9a" stroke-width="2"/><g stroke="#784323" stroke-width="1.5"><ellipse cx="28" cy="36" rx="9" ry="13" fill="#c38a4a" transform="rotate(-25 28 36)"/><ellipse cx="48" cy="30" rx="10" ry="14" fill="#8f5b38" transform="rotate(18 48 30)"/><ellipse cx="68" cy="36" rx="9" ry="13" fill="#e4b46a" transform="rotate(-18 68 36)"/><circle cx="39" cy="46" r="7" fill="#f1d29a"/><circle cx="59" cy="47" r="7" fill="#f2d6a1"/></g></svg>',
candle:'<svg viewBox="0 0 60 82"><ellipse cx="30" cy="76" rx="17" ry="4" fill="#8d6949"/><path d="M30 3C43 20 40 29 30 33C18 30 19 18 30 3Z" fill="#f3a64f"/><path d="M30 13Q38 25 30 29Q24 26 30 13Z" fill="#fff1ba"/><path d="M30 31V39" stroke="#573448" stroke-width="2.5"/><rect x="18" y="38" width="24" height="37" rx="5" fill="#e9c98e" stroke="#fff0c8" stroke-width="1.5"/><path d="M18 45Q30 50 42 45M18 58Q30 63 42 58" fill="none" stroke="#c69a62" stroke-width="2"/><path d="M23 51V68" stroke="#fff8df" stroke-width="2" opacity=".55"/></svg>',
book:'<svg viewBox="0 0 100 76"><path d="M8 14Q30 5 49 19V65Q29 52 8 60Z" fill="#9e3149" stroke="#e9bd7a" stroke-width="3"/><path d="M92 14Q70 5 51 19V65Q71 52 92 60Z" fill="#6f2940" stroke="#e9bd7a" stroke-width="3"/><path d="M50 19V66" stroke="#f5dcad" stroke-width="3"/><path d="M17 25Q31 20 42 29M17 36Q31 31 42 40M58 29Q72 20 84 25M58 40Q72 31 84 36" fill="none" stroke="#f5dcad" stroke-width="2"/><path d="M13 18L13 54M87 18V54" stroke="#d88a68" stroke-width="1.5"/></svg>',
sweets:'<svg viewBox="0 0 100 76"><ellipse cx="50" cy="58" rx="42" ry="12" fill="#d9b887"/><ellipse cx="50" cy="52" rx="38" ry="10" fill="#fff0d6" stroke="#b88c5b" stroke-width="2"/><g stroke="#a76b50" stroke-width="1.4"><rect x="22" y="27" width="19" height="22" rx="4" fill="#e9c78e"/><rect x="43" y="21" width="20" height="27" rx="4" fill="#c66b53"/><rect x="65" y="29" width="15" height="19" rx="4" fill="#e4b875"/></g><g fill="#fff1c8"><circle cx="31" cy="34" r="2"/><circle cx="53" cy="29" r="2.2"/><circle cx="72" cy="35" r="1.8"/></g></svg>',
persimmon:'<svg viewBox="0 0 100 76"><path d="M48 22Q29 6 15 24Q7 42 24 56Q41 67 51 49Z" fill="#e87830" stroke="#a94b27" stroke-width="2"/><path d="M52 22Q71 6 85 24Q93 42 76 56Q59 67 49 49Z" fill="#f18a35" stroke="#a94b27" stroke-width="2"/><path d="M49 22Q30 12 23 19M50 22Q70 12 78 19M50 19L50 9" fill="none" stroke="#557b46" stroke-width="4" stroke-linecap="round"/><path d="M25 29Q18 40 28 48M73 29Q82 40 72 48" fill="none" stroke="#ffd28b" stroke-width="2" opacity=".75"/></svg>',
apple:'<svg viewBox="0 0 100 76"><path d="M50 22Q31 10 18 29Q9 51 31 64Q44 70 50 61Q58 70 71 64Q92 51 82 29Q69 10 50 22Z" fill="#c84c4c" stroke="#87323c" stroke-width="2"/><path d="M50 23Q47 11 54 5" stroke="#684329" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 12Q67 1 77 10Q65 22 53 12Z" fill="#648b51"/><path d="M25 33Q22 45 32 52" stroke="#f6b6a0" stroke-width="3" fill="none" opacity=".65"/></svg>',
tea:'<svg viewBox="0 0 100 76"><path d="M18 34H73V55Q71 68 47 68Q22 68 18 55Z" fill="#e8d2ad" stroke="#ac805d" stroke-width="3"/><path d="M73 39Q95 35 88 53Q85 61 72 58" fill="none" stroke="#c89d6c" stroke-width="5"/><path d="M21 39H70V50Q50 56 21 50Z" fill="#9d3e2f"/><path d="M33 25Q24 13 34 5M50 25Q41 13 51 5M65 25Q57 14 66 8" fill="none" stroke="#f2dfbe" stroke-width="3" stroke-linecap="round"/><ellipse cx="47" cy="68" rx="30" ry="4" fill="#b68e64"/></svg>',
beet:'<svg viewBox="0 0 100 76"><path d="M34 19Q20 5 15 13M42 20Q43 1 56 8M52 21Q69 5 77 13" fill="none" stroke="#63864d" stroke-width="4" stroke-linecap="round"/><path d="M22 28Q13 17 10 35Q9 58 31 63Q52 65 56 43Q60 22 39 24Z" fill="#a82048" stroke="#711b38" stroke-width="2"/><path d="M62 31Q51 20 49 38Q48 62 69 65Q91 62 92 42Q90 22 72 26Z" fill="#d44d62" stroke="#8e2440" stroke-width="2"/><path d="M24 35Q19 47 30 55M66 39Q60 50 73 57" fill="none" stroke="#f18b9a" stroke-width="2"/></svg>',
dates:'<svg viewBox="0 0 100 76"><ellipse cx="50" cy="57" rx="40" ry="12" fill="#b57f4c"/><ellipse cx="50" cy="51" rx="36" ry="10" fill="#e8c58b"/><g fill="#804329" stroke="#552c24" stroke-width="1.5"><ellipse cx="29" cy="37" rx="8" ry="14" transform="rotate(-32 29 37)"/><ellipse cx="48" cy="32" rx="8" ry="14" transform="rotate(10 48 32)"/><ellipse cx="67" cy="37" rx="8" ry="14" transform="rotate(32 67 37)"/></g><path d="M25 29Q30 20 34 28M44 24Q49 15 53 25M63 29Q68 20 72 28" fill="none" stroke="#d99c67" stroke-width="2"/></svg>',
mirror:'<svg viewBox="0 0 100 76"><path d="M50 8Q18 8 18 42Q18 63 50 68Q82 63 82 42Q82 8 50 8Z" fill="#b78a54" stroke="#f0d29b" stroke-width="4"/><path d="M50 15Q25 15 25 42Q25 57 50 61Q75 57 75 42Q75 15 50 15Z" fill="#9dc2c5" stroke="#ead1a2" stroke-width="2"/><path d="M35 28Q43 19 57 24L43 50Q33 49 35 28Z" fill="#f4f0dc" opacity=".65"/><path d="M34 67L25 75M66 67L75 75" stroke="#cfaa70" stroke-width="4"/></svg>'
};
wrap.innerHTML=art[it.icon]||'';
if(!art[it.icon]){wrap.classList.add('xp-chip-emoji');wrap.textContent=it.e||'✦';}
return wrap;
}
function sofre(){
const body=panel('xp-sofre','یک سفره، یک شب','سفره‌ی یلدایت را بچین','خوراکی‌ها را انتخاب کن، ایموجی اضافه کن و جای هر نشانه را روی سفره تغییر بده.');
const chosen=new Set(store.get('sofre:selected',[]));
const customItems=store.get('sofre:emoji',[]).filter(x=>x&&typeof x.e==='string'&&typeof x.n==='string').slice(0,20);
const positions=new Map(),note=h('p',{class:'xp-note',text:'نشانه‌ها را بکش و جابه‌جا کن؛ روی هرکدام بزن تا توضیحش را ببینی.'});
const count=h('p',{class:'xp-items-count',text:'۰ مورد انتخاب شده'});
const table=h('div',{class:'xp-table','aria-label':'پیش‌نمایش دایره‌ای سفرهٔ یلدا','data-empty':'true'});
const core=h('div',{class:'xp-table-core'},h('strong',{text:'یلدا مبارک'}),h('span',{text:'قصه · شعر · دورهمی'}));
table.append(core);
const chips=h('div',{class:'xp-row xp-items','aria-label':'خوراکی‌ها و نشانه‌های سفره'});
const name=h('input',{class:'xp-input',placeholder:'نام (اختیاری)',maxlength:'24','aria-label':'نام برای تصویر سفره'});
const allItems=()=>[...ITEMS,...customItems];
const syncChips=()=>chips.querySelectorAll('.xp-chip').forEach(button=>button.setAttribute('aria-pressed',String(chosen.has(button.dataset.item))));
const toggleItem=it=>{
 if(chosen.has(it.n)){chosen.delete(it.n);positions.delete(it.n);}
 else if(chosen.size>=16){note.textContent='برای خلوت و خوانا ماندن سفره، حداکثر ۱۶ نشانه را هم‌زمان بچین.';playYaldaSound('tap');return;}
 else chosen.add(it.n);
 store.set('sofre:selected',[...chosen]);syncChips();place();
 note.textContent=chosen.has(it.n)?it.n+' به سفره اضافه شد؛ '+it.t:it.n+' از سفره برداشته شد.';
 playYaldaSound('plate');
};
const renderChip=it=>{
 const c=h('button',{class:'xp-chip',type:'button','aria-pressed':String(chosen.has(it.n)),'aria-label':it.n,'title':it.n});
 c.dataset.item=it.n;c.append(itemArt(it),h('span',{class:'xp-chip-label',text:it.n}));
 c.addEventListener('click',()=>toggleItem(it));chips.append(c);
};
ITEMS.forEach(renderChip);customItems.forEach(renderChip);
const ringPositions=list=>{
 const phase=store.get('sofre:phase',-Math.PI/2),out=[],outer=Math.min(8,list.length);
 list.forEach((it,i)=>{
  const innerIndex=i<outer?i:i-outer,ring=i<outer?0:1,ringCount=ring===0?outer:list.length-outer;
  const radius=ring===0?(list.length<=8?35:36):20;
  const angle=phase+Math.PI*2*innerIndex/Math.max(1,ringCount)+(ring?Math.PI/8:0);
  out.push({x:50+Math.cos(angle)*radius,y:50+Math.sin(angle)*radius});
 });return out;
};
const place=()=>{
 const list=allItems().filter(it=>chosen.has(it.n)),auto=ringPositions(list);
 table.replaceChildren(core);table.dataset.empty=String(!list.length);
 list.forEach((it,i)=>{
  const b=h('button',{class:'xp-plate',type:'button','aria-label':it.n,'title':it.n});
  b.dataset.item=it.n;
  b.append(itemArt(it),h('span',{class:'xp-plate-name',text:it.n}));
  const pos=positions.get(it.n)||auto[i]||{x:50,y:50};
  b.style.left=pos.x+'%';b.style.top=pos.y+'%';
  let drag=null,wasDragged=false;
  b.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   const rect=table.getBoundingClientRect();
   drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:parseFloat(b.style.left),top:parseFloat(b.style.top),rect,moved:false};
   b.setPointerCapture?.(event.pointerId);
  });
  b.addEventListener('pointermove',event=>{
   if(!drag||drag.id!==event.pointerId)return;
   const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
   if(Math.hypot(dx,dy)>5)drag.moved=true;
   if(!drag.moved)return;
   const x=Math.max(9,Math.min(91,drag.left+dx/drag.rect.width*100));
   const y=Math.max(9,Math.min(91,drag.top+dy/drag.rect.height*100));
   b.style.left=x+'%';b.style.top=y+'%';positions.set(it.n,{x,y});
  });
  const finishDrag=event=>{
   if(!drag||drag.id!==event.pointerId)return;
   wasDragged=drag.moved;
   if(wasDragged){positions.set(it.n,{x:parseFloat(b.style.left),y:parseFloat(b.style.top)});note.textContent='جای '+it.n+' تغییر کرد.';setTimeout(()=>{wasDragged=false;},160);}
   drag=null;
  };
  b.addEventListener('pointerup',finishDrag);b.addEventListener('pointercancel',finishDrag);
  b.addEventListener('click',()=>{
   if(wasDragged)return;
   note.textContent=it.n+'؛ '+it.t;playYaldaSound('plate');
  });
  b.addEventListener('dblclick',event=>{event.preventDefault();toggleItem(it);});
  table.append(b);
 });
 count.textContent=fa(list.length)+' از ۱۶ نشانه روی سفره';
};
const emojiInput=h('input',{class:'xp-input xp-emoji-input',placeholder:'ایموجی دلخواهت را بنویس… 🍋',maxlength:'24','aria-label':'ایموجی دلخواه'});
const emojiAdd=h('button',{class:'button button-yalda xp-emoji-add',type:'button',text:'افزودن ایموجی'});
const presets=h('div',{class:'xp-emoji-presets'});
const emojiTray=h('aside',{class:'xp-emoji-tray'},h('strong',{text:'ایموجی آزاد'}),h('p',{text:'از پیشنهادها انتخاب کن یا هر ایموجی دیگری را اضافه کن.'}),emojiInput,emojiAdd,presets);
const emojiNames=['🍇','🍋','🌰','🍪','🌼','✨','🌙','⭐','💫','🎀','🧿','🏺','🫖','🍊','🍒','🍓','🍍','🍯','🪔','🪷','🌿','🥮','🍡','🌺','🧡','❄️','☃️','🎊','🥭','🍐'];
const addEmoji=value=>{
 const emoji=String(value||emojiInput.value).trim();
 if(!emoji||emoji.length>24||!/\p{Extended_Pictographic}/u.test(emoji)){note.textContent='یک ایموجی معتبر وارد کن.';playYaldaSound('tap');return;}
 if(customItems.some(x=>x.e===emoji)){const existing=customItems.find(x=>x.e===emoji);if(!chosen.has(existing.n))toggleItem(existing);else note.textContent='این ایموجی از قبل روی سفره است.';return;}
 if(customItems.length>=20){note.textContent='حداکثر ۲۰ ایموجی دلخواه می‌توانی به مجموعه‌ات اضافه کنی.';return;}
 const it={e:emoji,n:emoji+' · نشانهٔ دلخواه '+fa(customItems.length+1),t:'نشانهٔ انتخابی تو برای سفرهٔ یلدا.'};
 customItems.push(it);store.set('sofre:emoji',customItems);renderChip(it);toggleItem(it);emojiInput.value='';playYaldaSound('add');
};
emojiNames.forEach(emoji=>{
 const b=h('button',{class:'xp-emoji-preset',type:'button','aria-label':'افزودن '+emoji,text:emoji});
 b.addEventListener('click',()=>addEmoji(emoji));presets.append(b);
});
emojiAdd.addEventListener('click',()=>addEmoji());
emojiInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();addEmoji();}});
const shuffleLayout=()=>{
 positions.clear();store.set('sofre:phase',Math.random()*Math.PI*2-Math.PI);
 place();playYaldaSound('star');note.textContent='چیدمان سفره جابه‌جا شد؛ می‌توانی هر نشانه را با دست حرکت بدهی.';
};
const clearTable=()=>{
 chosen.clear();positions.clear();store.set('sofre:selected',[]);syncChips();place();
 note.textContent='سفره خالی شد؛ دوباره از میان نشانه‌ها انتخاب کن.';
};
const escapeXml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
const makeSvg=()=>{
 const width=1200,height=1200,items=[...table.querySelectorAll('.xp-plate')];
 const objects=items.map(button=>{
  const left=parseFloat(button.style.left)||50,top=parseFloat(button.style.top)||50;
  const x=120+left*9.6,y=150+top*9.6;
  const art=button.querySelector('.xp-chip-art svg'),emoji=button.querySelector('.xp-chip-art')?.textContent||'✦';
  const picture=art?'<svg x="'+(x-48)+'" y="'+(y-43)+'" width="96" height="74" viewBox="'+(art.getAttribute('viewBox')||'0 0 100 80')+'">'+art.innerHTML+'</svg>':'<text x="'+x+'" y="'+(y+12)+'" text-anchor="middle" font-size="74" font-family="Apple Color Emoji,Segoe UI Emoji,sans-serif">'+escapeXml(emoji)+'</text>';
  const label=escapeXml(button.querySelector('.xp-plate-name')?.textContent||'');
  return picture+'<text x="'+x+'" y="'+(y+58)+'" text-anchor="middle" fill="#f7e3c5" font-size="22" font-family="Vazirmatn,Tahoma,sans-serif">'+label+'</text>';
 }).join('');
 const title=escapeXml(name.value.trim()?'سفرهٔ یلدای '+name.value.trim():'سفرهٔ یلدا');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 1200 1200">'+
 '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#321b33"/><stop offset=".55" stop-color="#742b43"/><stop offset="1" stop-color="#1b2b45"/></linearGradient><radialGradient id="plate"><stop stop-color="#965064" stop-opacity=".9"/><stop offset="1" stop-color="#381d40" stop-opacity=".96"/></radialGradient></defs>'+
 '<rect width="1200" height="1200" fill="url(#bg)"/><rect x="30" y="30" width="1140" height="1140" fill="none" stroke="#e9c27f" stroke-width="5"/><rect x="58" y="58" width="1084" height="1084" fill="none" stroke="#e9c27f" stroke-opacity=".38" stroke-width="2"/>'+
 '<text x="600" y="125" text-anchor="middle" fill="#f5d28f" font-size="58" font-weight="700" font-family="Vazirmatn,Tahoma,sans-serif">'+title+'</text>'+
 '<circle cx="600" cy="650" r="470" fill="url(#plate)" stroke="#d7a96d" stroke-opacity=".4" stroke-width="4"/><circle cx="600" cy="650" r="445" fill="none" stroke="#f2d6a5" stroke-opacity=".17" stroke-width="2"/>'+
 '<text x="600" y="646" text-anchor="middle" fill="#f3cf92" font-size="35" font-family="Vazirmatn,Tahoma,sans-serif" opacity=".8">شب‌نشینی یلدا</text>'+
 '<text x="600" y="690" text-anchor="middle" fill="#e9d8bd" font-size="21" font-family="Vazirmatn,Tahoma,sans-serif" opacity=".65">قصه · شعر · دورهمی</text>'+
 objects+'<text x="600" y="1102" text-anchor="middle" fill="#efd29d" font-size="28" font-family="Vazirmatn,Tahoma,sans-serif">نقطه‌مکث · شب یلدا مبارک</text></svg>';
};
const downloadBlob=(blob,filename)=>{
 const url=URL.createObjectURL(blob),a=h('a',{href:url,download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
};
const saveSvg=h('button',{class:'button button-outline',type:'button',text:'ذخیرهٔ SVG',onclick:()=>downloadBlob(new Blob([makeSvg()],{type:'image/svg+xml;charset=utf-8'}),'sofre-yalda.svg')});
const savePng=h('button',{class:'button button-yalda',type:'button',text:'ذخیرهٔ تصویر سفره',onclick:()=>{
 const svgBlob=new Blob([makeSvg()],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(svgBlob),img=new Image();
 img.onload=()=>{
  const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=2400;
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
  canvas.toBlob(blob=>{if(blob)downloadBlob(blob,'sofre-yalda-2400.png');URL.revokeObjectURL(url);},'image/png');
 };
 img.onerror=()=>{URL.revokeObjectURL(url);note.textContent='ساخت تصویر ممکن نشد؛ نسخهٔ SVG را ذخیره کن.';};
 img.src=url;
}});
const tableTools=h('div',{class:'xp-row xp-table-tools'},
 h('button',{class:'button button-outline',type:'button',text:'چیدمان تصادفی',onclick:shuffleLayout}),
 h('button',{class:'button button-outline',type:'button',text:'خالی کردن سفره',onclick:clearTable}),
 savePng,saveSvg);
body.append(h('p',{class:'xp-items-intro',text:'هندوانه، انار، آجیل، شمع و حافظ؛ نشانه‌ها را انتخاب کن و هرجا دوست داری بگذار.'}),chips,count,h('div',{class:'xp-table-layout'},table,emojiTray),note,name,tableTools);
place();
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
function sky(){
const body=panel('xp-sky','یک آرزو','آسمان آرزوها','روی آسمان بزن و یک ستارهٔ درخشان روشن کن؛ تعداد و نام‌ها پایین‌تر دیده می‌شوند.');
const cv=h('canvas',{class:'xp-sky',height:'280','aria-label':'آسمان پرستاره؛ برای روشن کردن ستاره کلیک کن'});
const count=h('p',{class:'xp-note xp-sky-count',text:'برای روشن کردن ستاره، روی آسمان بزن.'});
body.append(cv,count);
const g=cv.getContext('2d');
const H=280;let W=600,dpr=1,t=0,shoot=null,visible=false,raf=0,wishes=0;
const stars=Array.from({length:112},()=>({x:Math.random(),y:Math.random(),r:Math.random()<.14?2.1:Math.random()*1.25+.75,p:Math.random()*6,a:.68+Math.random()*.28,warm:Math.random()<.32,custom:false}));
const size=()=>{
 const rect=cv.getBoundingClientRect();W=Math.max(280,rect.width||600);dpr=Math.min(window.devicePixelRatio||1,2.5);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);draw();
};
const draw=()=>{
 g.clearRect(0,0,W,H);
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#07142b');bg.addColorStop(.5,'#18254b');bg.addColorStop(1,'#35213e');
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 const haze=g.createRadialGradient(W*.5,H*.55,8,W*.5,H*.55,W*.72);haze.addColorStop(0,'rgba(125,82,123,.2)');haze.addColorStop(1,'rgba(12,22,47,0)');
 g.fillStyle=haze;g.fillRect(0,0,W,H);
 // Connect a few bright points into subtle constellations.
 const groups=[[3,15,37,44],[22,31,68,80],[51,59,90,104]];
 groups.forEach(group=>{
  g.beginPath();group.forEach((index,i)=>{const s=stars[index];if(i===0)g.moveTo(s.x*W,s.y*H);else g.lineTo(s.x*W,s.y*H);});
  g.strokeStyle='rgba(238,207,151,.14)';g.lineWidth=.8;g.stroke();
 });
 stars.forEach(s=>{
  const alpha=s.custom?1:s.a+Math.sin(t*.035+s.p)*.12;
  const x=s.x*W,y=s.y*H;
  g.beginPath();g.shadowColor=s.custom?'#ffe2a0':s.warm?'#ffcf83':'#cfe6ff';
  g.shadowBlur=s.custom?18:s.r>1.7?12:5;
  g.fillStyle=s.custom?'rgba(255,224,160,1)':s.warm?'rgba(255,221,166,'+alpha+')':'rgba(224,239,255,'+alpha+')';
  g.arc(x,y,s.r,0,Math.PI*2);g.fill();g.shadowBlur=0;
  if(s.r>1.8||s.custom){
   g.strokeStyle='rgba(255,226,169,'+(s.custom?.48:.24)+')';g.lineWidth=1;
   g.beginPath();g.moveTo(x-s.r*2.7,y);g.lineTo(x+s.r*2.7,y);g.moveTo(x,y-s.r*2.7);g.lineTo(x,y+s.r*2.7);g.stroke();
  }
  if(s.custom){
   g.beginPath();g.strokeStyle='rgba(255,224,160,.45)';g.lineWidth=1.4;
   g.arc(x,y,s.r+7+Math.sin(t*.05+s.p)*2,0,Math.PI*2);g.stroke();
  }
 });
 if(shoot){
  const trail=g.createLinearGradient(shoot.x-48,shoot.y-19,shoot.x,shoot.y);
  trail.addColorStop(0,'rgba(255,255,255,0)');trail.addColorStop(1,'rgba(255,239,194,.9)');
  g.strokeStyle=trail;g.lineWidth=2;g.beginPath();g.moveTo(shoot.x-48,shoot.y-19);g.lineTo(shoot.x,shoot.y);g.stroke();
  shoot.x+=7;shoot.y+=2.6;if(shoot.x>W+60)shoot=null;
 }else if(!reduce&&Math.random()<.006)shoot={x:Math.random()*W*.55,y:Math.random()*H*.4};
};
const animate=()=>{
 if(!visible||document.hidden){raf=0;return;}
 t++;draw();
 if(!reduce)raf=requestAnimationFrame(animate);
 else raf=0;
};
const start=()=>{
 if(raf)return;
 draw();
 if(!reduce)raf=requestAnimationFrame(animate);
};
const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
 const next=entries[0]?.isIntersecting||false;
 visible=next;
 if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0;}
}):null;
if(observer)observer.observe(cv);else visible=true;
addEventListener('resize',size,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)start();else if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}});
cv.addEventListener('click',e=>{
 const rect=cv.getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 stars.push({x,y,r:4.2,p:Math.random()*6,a:1,warm:true,custom:true});
 playYaldaSound('star');
 wishes++;count.textContent=fa(wishes)+' ستاره در این بازدید روشن کردی ✦';
 if(!raf)draw();
});
size();visible=true;start();
}

[sofre,chelle,quiz,reader,memories,plan,midnight,sky].forEach(f=>{try{f();}catch(e){console.warn('yalda-extras:',f.name,e);}});
function quickBurst(target,glyph){
 if(!target)return;
 const rect=target.getBoundingClientRect(),host=document.createElement('span');
 host.className='yalda-quick-burst';host.style.left=(rect.left+rect.width/2)+'px';host.style.top=(rect.top+rect.height/2)+'px';
 for(let i=0;i<10;i++){
  const bit=document.createElement('i');bit.textContent=glyph;
  bit.style.setProperty('--dx',Math.cos(Math.PI*2*i/10)*(38+Math.random()*45)+'px');
  bit.style.setProperty('--dy',Math.sin(Math.PI*2*i/10)*(30+Math.random()*48)+'px');
  bit.style.setProperty('--delay',Math.random()*.12+'s');host.append(bit);
 }
 document.body.append(host);setTimeout(()=>host.remove(),1200);
}
function quickToast(message){
 const toast=h('div',{class:'yalda-quick-toast',role:'status',text:message});
 document.body.append(toast);setTimeout(()=>toast.classList.add('is-visible'),10);
 setTimeout(()=>{toast.classList.remove('is-visible');setTimeout(()=>toast.remove(),250);},1900);
}
function setupGatheringMenu(){
 document.querySelectorAll('[data-yalda-quick]').forEach(button=>button.addEventListener('click',()=>{
  const action=button.dataset.yaldaQuick,details=button.closest('details');
  if(action==='watermelon'){
   const target=$('.yalda-watermelon-art');target?.classList.remove('is-surprise');void target?.offsetWidth;target?.classList.add('is-surprise');
   quickBurst(target,'✦');playYaldaSound('fruit');quickToast('یک قاچ سرخ برای شروع شب 🍉');
  }else if(action==='candle'){
   const toggle=$('#candle-toggle'),on=!document.body.classList.contains('candle-mode');
   if(on!==document.body.classList.contains('candle-mode'))toggle?.click();
   const target=$('.yalda-candle-art');target?.classList.remove('is-surprise');void target?.offsetWidth;target?.classList.add('is-surprise');
   quickBurst(target,'✦');playYaldaSound('candle');quickToast(on?'نور شمع روشن شد 🕯️':'نور شمع آرام گرفت');
  }else if(action==='pomegranate'){
   $('#open-pomegranate')?.click();quickToast('یک دانه، یک غزل ❤️');
  }else if(action==='sofre'){
   const section=$('#xp-sofre');section?.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
   requestAnimationFrame(()=>{const target=$('.xp-table',section||document);target?.classList.remove('is-surprise');void target?.offsetWidth;target?.classList.add('is-surprise');quickBurst(target,'✦');});
   playYaldaSound('plate');quickToast('وقت چیدن سفره است ✨');
  }
  if(details)details.open=false;
 }));
 document.querySelectorAll('.gathering-menu-links a').forEach(link=>link.addEventListener('click',()=>{const details=link.closest('details');if(details)details.open=false;}));
 const sound=document.querySelector('[data-sound-toggle]');
 const syncSound=()=>{if(!sound)return;sound.setAttribute('aria-pressed',String(soundEnabled));sound.textContent=soundEnabled?'🔊 صدا روشن است':'🔇 صدا خاموش است';};
 sound?.addEventListener('click',()=>{
  soundEnabled=!soundEnabled;window.__yaldaSoundEnabled=soundEnabled;store.set('sound-enabled',soundEnabled);syncSound();
  if(soundEnabled)playYaldaSound('star');
 });
 syncSound();
}
setupGatheringMenu();setupQuickbar();