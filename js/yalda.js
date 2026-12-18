import {getRandomFaal} from "./hafez.js";
const $=s=>document.querySelector(s),reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
const hourly=[{a:0,b:5,t:"نیمه‌شب است؛ آرام‌تر بخوان، آرام‌تر بمان."},{a:5,b:9,t:"سپیده نزدیک می‌شود؛ هیچ شبی تا ابد نمی‌ماند."},{a:9,b:12,t:"صبح رسیده؛ قصهٔ دیشب را با خودت نگه دار."},{a:12,b:17,t:"روز روشن است؛ برای یک نفر، قصه‌ای از دیشب تعریف کن."},{a:17,b:20,t:"غروب است؛ چراغ‌ها را روشن کن و انار را قسمت کن."},{a:20,b:24,t:"شب تازه شروع شده؛ حافظ را نزدیک‌تر بیاور."}];
function updateHour(){const h=new Date().getHours(),item=hourly.find(x=>h>=x.a&&h<x.b);if($("#hourly-message")&&item)$("#hourly-message").textContent=item.t;}updateHour();setInterval(updateHour,60000);
$("#candle-toggle")?.addEventListener("click",()=>{const on=!document.body.classList.contains("candle-mode");document.body.classList.toggle("candle-mode",on);$("#candle-toggle").setAttribute("aria-pressed",String(on));$("#candle-toggle").textContent=on?"خاموش کردن شمع":"روشن کردن شمع";});
window.addEventListener("pointermove",e=>{if(document.body.classList.contains("candle-mode")){document.body.style.setProperty("--light-x",e.clientX+"px");document.body.style.setProperty("--light-y",e.clientY+"px");}},{passive:true});
let fallbacks=[];
const fruit=$("#pomegranate"),reveal=$("#pomegranate-reveal");
async function openFruit(){
  const on=!fruit.classList.contains("is-open");
  fruit.classList.toggle("is-open",on);
  $("#open-pomegranate").setAttribute("aria-expanded",String(on));
  fruit.setAttribute("aria-label",on?"بستن انار":"باز کردن انار");
  reveal.hidden=!on;
  if(!on)return;
  reveal.textContent="دانه‌ها که پیدا شدند، حافظ هم از راه می‌رسد…";
  reveal.scrollIntoView({behavior:reduce?"auto":"smooth",block:"nearest"});
  try{
    const poem=await getRandomFaal(fallbacks);
    const text=document.createElement("span");
    text.style.whiteSpace="pre-line";
    text.textContent=poem.text;
    const source=document.createElement("a");
    source.className="source-link";
    source.href=poem.sourceUrl||"https://ganjoor.net";
    source.target="_blank";
    source.rel="noopener noreferrer";
    source.textContent="حافظ · "+(poem.title||"غزل")+" ↗";
    reveal.replaceChildren(text,document.createElement("br"),source);
  }catch{reveal.textContent="این بار فال گشوده نشد؛ کمی بعد دوباره امتحان کن.";}
}
fruit?.addEventListener("click",openFruit);
$("#open-pomegranate")?.addEventListener("click",openFruit);
let people=[],turn=0,results=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fallbackReady=fetch("./data/hafez-fallbacks.json").then(r=>r.ok?r.json():[]).then(d=>{if(Array.isArray(d))fallbacks=d;}).catch(()=>{});
function localFaal(){if(!fallbacks.length)return null;const f=fallbacks[Math.floor(Math.random()*fallbacks.length)];return {...f,offlineFallback:true};}

function status(t){$("#group-status").textContent=t;}
function renderTurn(){$("#group-current-name").textContent=people[turn]||"—";$("#group-turn-count").textContent="نفر "+(turn+1).toLocaleString("fa-IR")+" از "+people.length.toLocaleString("fa-IR");}
async function drawFaal(){const btn=$("#next-person");btn.disabled=true;renderTurn();$("#group-book").classList.remove("is-open");$("#group-poem-title").textContent="لحظه‌ای برای نیت";$("#group-poem-text").textContent="چند لحظه مکث کن…";status("در حال گشودن فال حافظ");try{await Promise.race([fallbackReady,wait(1500)]);const p=(await Promise.race([getRandomFaal(fallbacks),wait(7000).then(()=>localFaal())]))||await getRandomFaal(fallbacks);results[turn]={name:people[turn],title:p.title,text:p.text,sourceUrl:p.sourceUrl};$("#group-poem-title").textContent="فالِ "+people[turn]+" · "+p.title;$("#group-poem-text").textContent=p.text;$("#group-poem-source").href=p.sourceUrl||"https://ganjoor.net";$("#group-book").classList.add("is-open");status(p.offlineFallback?"اتصال برقرار نشد؛ از غزل پشتیبان استفاده شد.":"فال از گنجور دریافت شد.");}catch{status("فال دریافت نشد؛ اتصال را بررسی کن و دوباره تلاش کن.");}finally{btn.disabled=false;}}
$("#start-group")?.addEventListener("click",()=>{const names=[...new Set($("#group-names").value.split(/[،,؛;\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,20);if(!names.length){$("#group-names").focus();status("حداقل نام یک نفر را وارد کن.");return;}people=names;turn=0;results=[];$("#group-setup").hidden=true;$("#group-session").hidden=false;drawFaal();});
$("#next-person")?.addEventListener("click",()=>{if(!people.length)return;turn=(turn+1)%people.length;drawFaal();});
$("#reset-group")?.addEventListener("click",()=>{people=[];results=[];turn=0;$("#group-session").hidden=true;$("#group-setup").hidden=false;$("#group-names").focus();status("");});
$("#share-group")?.addEventListener("click",async()=>{const summary=results.filter(Boolean).map(x=>"فالِ "+x.name+"\n"+x.title+"\n"+x.text+"\n"+x.sourceUrl).join("\n\n");if(!summary){status("هنوز فالی برای اشتراک‌گذاری ندارید.");return;}const value="شب‌نشینی یلدای ما در نقطه‌مکث\n\n"+summary+"\n\nhttps://amiralisatvati.github.io/noqte-maks/yalda.html";try{await navigator.clipboard.writeText(value);status("فال‌های این جمع کپی شدند.");}catch{status("کپی خودکار ممکن نشد؛ متن فال‌ها را می‌توانی انتخاب کنی.");}});
const canvas=$("#yalda-canvas"),ctx=canvas?.getContext("2d"),recipient=$("#recipient-name"),verse=$("#greeting-verse");
function wrap(context,text,max){const rows=[];for(const p of String(text).split("\n")){let line="";for(const word of p.split(/\s+/)){const candidate=line?line+" "+word:word;if(line&&context.measureText(candidate).width>max){rows.push(line);line=word;}else line=candidate;}if(line)rows.push(line);}return rows;}
function drawCard(){
if(!ctx)return;
const w=canvas.width,h=canvas.height;
const palette=window.__yaldaTheme||["#321c32","#6b293e","#1c2b43"];
const gradient=ctx.createLinearGradient(0,0,w,h);
gradient.addColorStop(0,palette[0]);gradient.addColorStop(.52,palette[1]);gradient.addColorStop(1,palette[2]);
ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
ctx.strokeStyle="rgba(238,195,126,.82)";ctx.lineWidth=3;ctx.strokeRect(28,28,w-56,h-56);
ctx.strokeStyle="rgba(238,195,126,.3)";ctx.lineWidth=2;ctx.strokeRect(46,46,w-92,h-92);
ctx.textAlign="center";ctx.direction="rtl";ctx.fillStyle="#f3c77f";
ctx.font='700 40px "Vazirmatn",Tahoma,sans-serif';ctx.fillText("شب یلدا مبارک",w/2,135);
ctx.fillStyle="#f7e7d2";ctx.font='400 23px "Vazirmatn",Tahoma,sans-serif';
ctx.fillText(recipient.value.trim()?"برای "+recipient.value.trim():"برای تو که این شب را روشن می‌کنی",w/2,198);
const family=window.__yaldaFont||'"Noto Naskh Arabic",serif';
let size=32,rows=[];
const content=verse.value||"شب یلدا مبارک";
const makeRows=()=>{ctx.font="500 "+size+"px "+family;return wrap(ctx,content,430);};
rows=makeRows();
while(rows.length>6&&size>20){size-=2;rows=makeRows();}
const line=Math.min(62,Math.max(44,Math.round(size*1.72)));
const blockHeight=rows.length*line;
const start=265+Math.max(0,(250-blockHeight)/2)+line*.55;
ctx.fillStyle="#f2ca91";ctx.font="500 "+size+"px "+family;
rows.slice(0,7).forEach((row,i)=>ctx.fillText(row,w/2,start+i*line,438));
ctx.fillStyle="#edcf9f";ctx.font='400 18px "Vazirmatn",Tahoma,sans-serif';
ctx.fillText("نقطه‌مکث · برای لحظه‌هایی که به یک کلمه نیاز داری",w/2,h-92);
ctx.font="400 14px Arial,sans-serif";ctx.direction="ltr";
ctx.fillText("amiralisatvati.github.io/noqte-maks",w/2,h-56);
ctx.direction="rtl";ctx.fillStyle="#e5b66e";
for(let i=0;i<18;i++){const a=Math.PI*2*i/18;ctx.beginPath();ctx.arc(w/2+Math.cos(a)*205,h/2+Math.sin(a)*225,i%3===0?4:2,0,Math.PI*2);ctx.fill();}
}
$("#make-greeting")?.addEventListener("click",drawCard);recipient?.addEventListener("input",drawCard);verse?.addEventListener("change",drawCard);
function download(blob){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="noqte-maks-yalda.png";a.click();URL.revokeObjectURL(url);}
$("#download-greeting")?.addEventListener("click",()=>{drawCard();canvas.toBlob(b=>{if(b)download(b);},"image/png");});
$("#share-greeting")?.addEventListener("click",()=>{drawCard();canvas.toBlob(async b=>{if(!b)return;const file=new File([b],"noqte-maks-yalda.png",{type:"image/png"});if(navigator.canShare?.({files:[file]})){try{await navigator.share({title:"شب یلدا مبارک",text:"یک کارت یلدایی از نقطه‌مکث",files:[file]});}catch(e){if(e.name!=="AbortError")download(b);}}else download(b);},"image/png");});drawCard();
function particles(){const c=$("#night-particles"),p=c?.getContext("2d");if(!p||reduce)return;let w=0,h=0,frame=0,pointer={x:-1000,y:-1000};addEventListener("pointermove",e=>{pointer={x:e.clientX,y:e.clientY};},{passive:true});const dots=Array.from({length:42},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.8+.5,s:Math.random()*.24+.08,a:Math.random()*7}));function resize(){const d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;p.setTransform(d,0,0,d,0,0);}resize();addEventListener("resize",resize,{passive:true});function draw(){if(!document.hidden){p.clearRect(0,0,w,h);frame++;for(const q of dots){q.y-=q.s;if(q.y< -4){q.y=h+4;q.x=Math.random()*w;}const dx=q.x-pointer.x,dy=q.y-pointer.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<105){q.x+=(dx/dist)*(105-dist)*.018;q.y+=(dy/dist)*(105-dist)*.018;}p.beginPath();p.fillStyle="rgba(242,198,130,"+(.25+(Math.sin(frame*.012+q.a)+1)*.22)+")";p.arc(q.x,q.y,q.r,0,Math.PI*2);p.fill();}}requestAnimationFrame(draw);}requestAnimationFrame(draw);}particles();

$("#group-names")?.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();$("#start-group").click();}});
if(location.hash==="#group-faal")setTimeout(()=>$("#group-names")?.focus({preventScroll:true}),400);
const dup=document.createElement("style");dup.textContent="#cx-particles{display:none!important}";document.head.append(dup);
