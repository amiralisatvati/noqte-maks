const $=s=>document.querySelector(s),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1) انفجار دانه‌های انار */
function burst(){
  const el=$("#pomegranate");if(!el||reduce)return;
  const r=el.getBoundingClientRect(),box=document.createElement("div");
  box.className="seed-burst";box.setAttribute("aria-hidden","true");
  box.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height*.55}px`;
  for(let i=0;i<30;i++){
    const s=document.createElement("i"),a=Math.PI*2*i/30+Math.random()*.4,d=70+Math.random()*130;
    s.style.cssText=`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-40}px;--s:${5+Math.random()*6}px;--t:${700+Math.random()*700}ms`;
    box.append(s);
  }
  document.body.append(box);setTimeout(()=>box.remove(),1600);
}
$("#pomegranate")?.addEventListener("click",()=>{if(!$("#pomegranate").classList.contains("is-open"))burst();},true);
$("#open-pomegranate")?.addEventListener("click",()=>{if(!$("#pomegranate").classList.contains("is-open"))burst();},true);

/* 2) حالت بلندخوانی برای فال گروهی */
const actions=document.querySelector(".group-actions");
if(actions){
  const b=document.createElement("button");
  b.type="button";b.className="button button-outline";b.id="reading-mode-btn";b.textContent="حالت بلندخوانی";
  actions.prepend(b);
  let size=1.6;
  const stage=$("#group-poem");
  const bar=document.createElement("div");bar.className="reading-bar";bar.hidden=true;
  bar.innerHTML='<button type="button" data-a="minus" aria-label="کوچک‌تر">A−</button><button type="button" data-a="plus" aria-label="بزرگ‌تر">A+</button><button type="button" data-a="next">نفر بعدی ↩</button><button type="button" data-a="close">بستن ✕</button>';
  document.body.append(bar);
  const apply=()=>stage.style.setProperty("--read-size",size+"rem");
  const set=on=>{document.body.classList.toggle("reading-on",on);bar.hidden=!on;b.setAttribute("aria-pressed",String(on));if(on){apply();bar.querySelector("[data-a=close]").focus();}};
  b.addEventListener("click",()=>set(true));
  bar.addEventListener("click",e=>{
    const a=e.target.closest("button")?.dataset.a;if(!a)return;
    if(a==="plus"){size=Math.min(3.2,size+.2);apply();}
    if(a==="minus"){size=Math.max(1,size-.2);apply();}
    if(a==="next")$("#next-person")?.click();
    if(a==="close")set(false);
  });
  addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("reading-on"))set(false);});
}

/* 3) قالب، قلم و متن تصادفی کارت تبریک */
const verse=$("#greeting-verse");
if(verse){
  const themes={
    night:["#321c32","#6b293e","#1c2b43"],
    anar:["#3a0d1a","#8e1f3a","#2a0a14"],
    aurora:["#0d2a3a","#1f6b6b","#2b1c4a"],
    gold:["#2b2112","#6b4a1c","#1c1a14"]
  };
  const fonts={
    vazir:'"Vazirmatn",Tahoma,sans-serif',
    naskh:'"Noto Naskh Arabic",serif',
    aref:'"Aref Ruqaa",serif',
    tahoma:'Tahoma,sans-serif'
  };
  const controls=document.createElement("div");
  controls.className="greeting-style-controls";
  controls.innerHTML='<label for="greeting-theme">قالب رنگی</label><select id="greeting-theme"><option value="night">شب یلدا</option><option value="anar">اناری</option><option value="aurora">شفق</option><option value="gold">زرین</option></select><label for="greeting-font">فونت نوشته</label><select id="greeting-font"><option value="vazir">وزیرمتن</option><option value="naskh">نسخ</option><option value="aref">عارف</option><option value="tahoma">Tahoma</option></select>';
  const surprise=document.createElement("button");
  surprise.type="button";surprise.className="button button-outline greeting-random";
  surprise.textContent="تصادفی‌سازی متن و ظاهر";
  verse.after(controls);controls.append(surprise);
  const theme=$("#greeting-theme"),font=$("#greeting-font");
  const apply=()=>{
    window.__yaldaTheme=themes[theme.value]||themes.night;
    window.__yaldaFont=fonts[font.value]||fonts.vazir;
    $("#make-greeting")?.click();
  };
  theme.addEventListener("change",apply);font.addEventListener("change",apply);
  surprise.addEventListener("click",()=>{
    if(verse.options.length>1)verse.selectedIndex=Math.floor(Math.random()*verse.options.length);
    const themeKeys=Object.keys(themes),fontKeys=Object.keys(fonts);
    theme.value=themeKeys[Math.floor(Math.random()*themeKeys.length)];
    font.value=fontKeys[Math.floor(Math.random()*fontKeys.length)];
    apply();
  });
  window.__yaldaTheme=themes.night;window.__yaldaFont=fonts.vazir;
  $("#make-greeting")?.click();
}
const verse=$("#greeting-verse");
if(verse){
  const themes={night:["#321c32","#6b293e","#1c2b43"],anar:["#3a0d1a","#8e1f3a","#2a0a14"],aurora:["#0d2a3a","#1f6b6b","#2b1c4a"],gold:["#2b2112","#6b4a1c","#1c1a14"]};
  const wrap=document.createElement("div");
  wrap.innerHTML='<label for="greeting-theme">قالب کارت</label><select id="greeting-theme"><option value="night">شب سرمه‌ای</option><option value="anar">انار</option><option value="aurora">شفق</option><option value="gold">زر</option></select>';
  verse.after(wrap);
  window.__yaldaTheme=themes.night;
  wrap.querySelector("select").addEventListener("change",e=>{window.__yaldaTheme=themes[e.target.value];$("#make-greeting")?.click();});
}
