const $=(s,r=document)=>r.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('is-visible');clearTimeout(toast.id);toast.id=setTimeout(()=>t.classList.remove('is-visible'),2200);};

function particles(){if(reduce)return;const c=el('canvas');c.id='cx-particles';c.setAttribute('aria-hidden','true');document.body.prepend(c);const g=c.getContext('2d');let w=0,h=0,on=true;const N=matchMedia('(max-width:700px)').matches?22:42;const ps=[];
const size=()=>{w=c.width=innerWidth;h=c.height=innerHeight;};size();addEventListener('resize',size);
for(let i=0;i<N;i++)ps.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+.4,v:Math.random()*.25+.08,p:Math.random()*6.28,k:Math.random()<.7?'217,180,106':'139,221,233'});
const loop=()=>{if(!on)return;g.clearRect(0,0,w,h);for(const p of ps){p.y-=p.v;p.p+=.02;p.x+=Math.sin(p.p)*.2;if(p.y<-5){p.y=h+5;p.x=Math.random()*w;}g.beginPath();g.fillStyle='rgba('+p.k+','+(.25+Math.sin(p.p*2)*.2+.2)+')';g.arc(p.x,p.y,p.r,0,6.283);g.fill();}requestAnimationFrame(loop);};
document.addEventListener('visibilitychange',()=>{const was=on;on=!document.hidden;if(on&&!was)loop();});loop();}

function anar(){const host=el('div','cx-anar');host.setAttribute('aria-hidden','true');let seeds='';
for(let i=0;i<16;i++){const x=Math.round(Math.random()*40-20),y=Math.round(60+Math.random()*80);seeds+='<circle class="cx-seed" cx="'+Math.round(50+Math.random()*20)+'" cy="'+Math.round(50+Math.random()*20)+'" r="3.2" style="--dx:'+x+'px;--dy:'+y+'px;animation-delay:'+(.35+i*.03).toFixed(2)+'s"/>';}
host.innerHTML='<svg viewBox="0 0 120 120" width="150" height="150"><g class="cx-half cx-l"><path d="M60 20A40 40 0 0 0 60 100Z"/></g><g class="cx-half cx-r"><path d="M60 20A40 40 0 0 1 60 100Z"/></g><path class="cx-crown" d="M48 24 54 10 60 19 66 10 72 24Z"/>'+seeds+'</svg>';
document.body.append(host);setTimeout(()=>host.remove(),1800);}

function reveal(){const q=$('#content-text');if(!q||reduce)return;let busy=false;
const run=()=>{if(busy)return;const t=q.textContent;if(!t||q.querySelector('.cx-w'))return;busy=true;const f=document.createDocumentFragment();let buf='',i=0;
const flush=()=>{if(buf){const s=el('span','cx-w',buf);s.style.animationDelay=(i++*70)+'ms';f.append(s);buf='';}};
for(const ch of t){if(ch.trim()===''){flush();f.append(ch);}else buf+=ch;}flush();q.replaceChildren(f);busy=false;};
new MutationObserver(run).observe(q,{childList:true,characterData:true,subtree:true});run();}

function swipe(){const c=$('.quote-card');if(!c)return;let x0=null,y0=0;
c.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;});
c.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dy)<45){c.classList.remove('cx-sl','cx-sr');void c.offsetWidth;c.classList.add(dx<0?'cx-sl':'cx-sr');const n=$('#next-content');if(n)n.click();}});}

function candle(){const bar=$('.quote-actions');if(!bar)return;const b=el('button','button button-outline','حالت شمع');b.type='button';b.setAttribute('aria-pressed','false');
const move=e=>{document.body.style.setProperty('--cx',e.clientX+'px');document.body.style.setProperty('--cy',e.clientY+'px');};
b.addEventListener('click',()=>{const on=document.body.classList.toggle('cx-candle');b.setAttribute('aria-pressed',String(on));b.textContent=on?'خاموش کردن شمع':'حالت شمع';if(on)addEventListener('pointermove',move);else removeEventListener('pointermove',move);});bar.append(b);}

function group(){const prompt=$('#hafez-prompt');if(!prompt)return;
const box=el('details','cx-group');const form=el('div','cx-group-form');const inp=el('input');inp.placeholder='نام نفر بعدی';inp.maxLength=20;inp.setAttribute('aria-label','نام نفر');
const add=el('button','button button-light-outline','افزودن');add.type='button';const list=el('div','cx-names');const turn=el('p','cx-turn');
form.append(inp,add);box.append(el('summary',null,'فال گروهی (چند نفر، نوبتی)'),form,list,turn);prompt.after(box);
let names=[],idx=0;
const draw=()=>{list.replaceChildren(...names.map((n,i)=>{const c=el('button','filter-chip'+(i===idx?' is-selected':''),n+' ×');c.type='button';c.title='حذف';c.addEventListener('click',()=>{names.splice(i,1);if(idx>=names.length)idx=0;draw();});return c;}));turn.textContent=names.length?'نوبت: '+names[idx]:'';};
const addName=()=>{const v=inp.value.trim();if(v&&names.length<12&&!names.includes(v)){names.push(v);inp.value='';draw();}};
add.addEventListener('click',addName);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addName();}});
const t=$('#hafez-poem-title');if(t)new MutationObserver(()=>{if(!names.length)return;toast('فال '+names[idx]+' باز شد ✦');idx=(idx+1)%names.length;draw();}).observe(t,{childList:true,characterData:true,subtree:true});}

function wrap(g,text,max){const out=[];text.split(String.fromCharCode(10)).forEach(line=>{let cur='';line.split(' ').forEach(w=>{const t=cur?cur+' '+w:w;if(g.measureText(t).width>max&&cur){out.push(cur);cur=w;}else cur=t;});out.push(cur);});return out;}
async function paint(cv,name,text,author){try{await document.fonts.load('700 56px "NM Ruqaa"');await document.fonts.load('500 26px "Noto Naskh Arabic"');}catch(e){}
const g=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0b1630');bg.addColorStop(1,'#1d2450');g.fillStyle=bg;g.fillRect(0,0,W,H);
for(let i=0;i<70;i++){g.fillStyle='rgba(255,235,190,'+(Math.random()*.7+.1)+')';g.beginPath();g.arc(Math.random()*W,Math.random()*H*.6,Math.random()*1.6+.3,0,6.28);g.fill();}
g.strokeStyle='rgba(217,180,106,.6)';g.lineWidth=2;g.strokeRect(22,22,W-44,H-44);g.textAlign='center';g.direction='rtl';
g.fillStyle='#b3243b';g.beginPath();g.arc(cx,130,48,0,6.28);g.fill();g.strokeStyle='#d9b46a';g.lineWidth=3;g.stroke();
g.fillStyle='#d9344f';g.beginPath();g.moveTo(cx-18,86);g.lineTo(cx-10,62);g.lineTo(cx,78);g.lineTo(cx+10,62);g.lineTo(cx+18,86);g.closePath();g.fill();g.stroke();
g.fillStyle='#d9b46a';g.font='700 56px "NM Ruqaa","Noto Naskh Arabic",serif';g.fillText('یلدا مبارک',cx,250);
if(name){g.fillStyle='#f3e7cc';g.font='500 24px Vazirmatn,sans-serif';g.fillText('برای '+name,cx,290);}
g.fillStyle='#f6efdf';g.font='500 26px "Noto Naskh Arabic",serif';let lines=wrap(g,text,W-120);if(lines.length>5){lines=lines.slice(0,5);lines[4]+=' …';}
let y=name?340:320;lines.forEach(l=>{g.fillText(l,cx,y);y+=44;});
g.fillStyle='#bda06a';g.font='400 20px Vazirmatn,sans-serif';if(author)g.fillText('— '+author,cx,y+12);
g.fillStyle='rgba(217,180,106,.85)';g.font='700 24px "NM Ruqaa",serif';g.fillText('نقطه‌مکث',cx,H-52);}

function cardDialog(){const d=el('dialog','image-dialog cx-dialog');d.setAttribute('aria-labelledby','cx-title');
const head=el('div','dialog-head');const hw=el('div');hw.append(el('p','eyebrow','برای کسی که دوستش داری'));const h=el('h2',null,'کارت تبریک یلدا');h.id='cx-title';hw.append(h);
const x=el('button','dialog-close','×');x.type='button';x.setAttribute('aria-label','بستن');head.append(hw,x);
const lab=el('label','select-label','نام گیرنده (اختیاری)');lab.htmlFor='cx-name';const inp=el('input');inp.id='cx-name';inp.maxLength=24;inp.placeholder='مثلاً سارا';
const pw=el('div','image-preview-wrap');const cv=el('canvas');cv.width=540;cv.height=675;cv.setAttribute('aria-label','پیش‌نمایش کارت یلدا');pw.append(cv);
const acts=el('div','dialog-actions');const dl=el('button','button button-primary','ذخیره‌ی تصویر');const sh=el('button','button button-outline','ارسال');dl.type='button';sh.type='button';acts.append(dl,sh);
d.append(head,lab,inp,pw,acts);document.body.append(d);
const q=()=>{const n=$('#content-text');return n?n.textContent.trim():'';};const a=()=>{const n=$('#content-author');return n?n.textContent.replace('—','').trim():'';};
const redraw=()=>paint(cv,inp.value.trim(),q(),a());inp.addEventListener('input',redraw);x.addEventListener('click',()=>d.close());
const blob=()=>new Promise(r=>cv.toBlob(r,'image/png'));
dl.addEventListener('click',async()=>{const b=await blob();const u=URL.createObjectURL(b);const l=el('a');l.href=u;l.download='yalda-noqte-maks.png';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);});
sh.addEventListener('click',async()=>{const b=await blob();const f=new File([b],'yalda-noqte-maks.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'یلدا مبارک'});}catch(e){}}else toast('ابتدا تصویر را ذخیره کن و بفرست');});
return{open(){redraw();d.showModal();}};}
function card(){const bar=$('.quote-actions');if(!bar)return;const d=cardDialog();const b=el('button','button button-outline','کارت یلدا');b.type='button';b.addEventListener('click',()=>d.open());bar.append(b);}

const TALES=['پیرزن هر شب یلدا یک انار را آرام می‌شکافت و می‌گفت: هر دانه‌اش یک روز خوب است. نوه‌اش پرسید: اگر دانه‌ی ترش بیاید؟ خندید و گفت: آن روزی است که شیرینی را بهتر می‌فهمیم.','شب بلند بود و کودک ترسید. مادربزرگ شمعی روشن کرد و گفت: شب را نباید کوتاه کرد؛ فقط باید کنار هم نشست تا کوتاه به نظر برسد.','مردی که همیشه عجله داشت، شب یلدا ساعتش را در کشو گذاشت. صبح که بیدار شد، دید خورشید بدون ساعت هم سر وقت آمده است.','دو دوست سال‌ها حرف نزده بودند. شب یلدا یکی هندوانه‌ای فرستاد با یک برگه: بلندترین شب سال، جای کوتاه‌ترین کینه. آن شب تلفن زنگ زد.','کتاب حافظ را باز کردند و کسی نیت نکرد؛ فقط همه ساکت شدند. گاهی خودِ سکوتِ دور هم، فال خوبی است.'];
function stories(){const anchor=$('#favorites');if(!anchor)return;const s=el('section','section-block page-section cx-stories');s.id='stories';s.setAttribute('aria-labelledby','cx-st');
const h=el('h2',null,'قصه‌ی کوتاهِ امشب');h.id='cx-st';const p=el('p','cx-story-text');p.setAttribute('aria-live','polite');const b=el('button','button button-outline','قصه‌ی بعدی');b.type='button';
let i=new Date().getDate()%TALES.length;const show=()=>{p.textContent=TALES[i];};b.addEventListener('click',()=>{i=(i+1)%TALES.length;show();});show();
s.append(el('p','eyebrow','برای بلندترین شب'),h,p,el('p','cx-story-tag','متن تألیفی نقطه‌مکث'),b);anchor.before(s);}

const init=()=>{particles();reveal();swipe();candle();card();group();stories();document.addEventListener('click',e=>{if(e.target.closest('#get-faal,#new-faal'))anar();});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
