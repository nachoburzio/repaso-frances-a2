/* Muestra cualquier ejercicio del motor, mide el tiempo, corrige, explica y registra el resultado. */
import { record, state } from "../store.js";
import { segHTML, esc, speak, toast, shuffle } from "./dom.js";
import { ERR_LABEL } from "../engine/diagnose.js";
import { TENSE, persons, PERS_LABEL, lookup, norm } from "../engine/conjugate.js";

const KEYS=["é","è","ê","à","â","ç","ù","û","ô","î","ï","ë","œ","'"];
const keypad=()=>`<div class="keypad" aria-label="Teclado de acentos">${KEYS.map(k=>`<button type="button" data-k="${k}">${k}</button>`).join("")}</div>`;
function bindKeypad(root){
 let last=null;
 root.addEventListener("focusin",e=>{ if(e.target.matches("input[type=text]")) last=e.target; });
 root.addEventListener("pointerdown",e=>{ if(e.target.closest(".keypad button")) e.preventDefault(); });
 root.addEventListener("click",e=>{ const b=e.target.closest(".keypad button"); if(!b)return; const inp=last||root.querySelector("input[type=text]:not([disabled])"); if(!inp||inp.disabled)return;
  const s=inp.selectionStart??inp.value.length, en=inp.selectionEnd??s; inp.value=inp.value.slice(0,s)+b.dataset.k+inp.value.slice(en); inp.focus(); inp.setSelectionRange(s+1,s+1); });
}

/* opts: {title, next:()=>exercise|null, total, timed:segundos, lives, onEnd(stats), exitHref} */
export function runSession(root,opts){
 const st={n:0,ok:0,xp:0,errs:{},lives:opts.lives||0,streak:0,best:0,start:Date.now(),items:[]};
 let ex=null,t0=0,done=false,timerH=null;
 root.innerHTML=`<div class="runner"><div class="run-top"><a class="back" href="${opts.exitHref||"#/"}">← Salir</a><b>${esc(opts.title||"Práctica")}</b><span class="run-stat"></span></div><div class="run-prog">${opts.total?`<div class="bar"><i></i></div>`:""}</div><div class="run-card" aria-live="polite"></div></div>`;
 const card=root.querySelector(".run-card"), stat=root.querySelector(".run-stat");
 bindKeypad(root);
 if(opts.timed){ const end=Date.now()+opts.timed*1000; timerH=setInterval(()=>{ const s=Math.max(0,Math.ceil((end-Date.now())/1000)); stat.dataset.time=s; upd(); if(s<=0){clearInterval(timerH);finish();} },250); }
 function upd(){ stat.innerHTML=`${opts.timed?`<span class="clock">⏱ ${stat.dataset.time||opts.timed}s</span>`:""}${opts.lives?`<span class="lives">${"♥".repeat(st.lives)}${"♡".repeat(Math.max(0,opts.lives-st.lives))}</span>`:""}<span>✓ ${st.ok}/${st.n}</span><span class="streak" title="racha">🔥 ${st.streak}</span>`;
  const b=root.querySelector(".run-prog .bar i"); if(b) b.style.width=(st.n/opts.total*100)+"%"; }
 function next(){
  if(done)return;
  if(opts.total&&st.n>=opts.total) return finish();
  ex=opts.next(st); if(!ex) return finish();
  t0=Date.now(); render(); upd();
  if(ex.speakOnShow&&state().settings.autoplay!==false) setTimeout(()=>speak(ex.speakOnShow),250);
 }
 function render(){
  const head=`<div class="ex-label">${esc(ex.label||"")}</div>${ex.prompt||""}`;
  let body="";
  switch(ex.kind){
   case "write": body=`<form class="ans">${ex.long?`<textarea rows="2" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${esc(ex.placeholder||"")}" aria-label="Respuesta"></textarea>`:`<input type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(ex.placeholder||"Tu respuesta")}" aria-label="Respuesta">`}<button class="btn primary">Comprobar</button></form>${ex.keypad?keypad():""}<button class="link reveal" type="button">No sé · ver respuesta</button>`; break;
   case "choice": body=`<div class="opts">${ex.options.map((o,i)=>`<button class="opt" data-v="${esc(o.value)}"><kbd>${i+1}</kbd>${o.label}</button>`).join("")}</div>`; break;
   case "table": body=`<form class="ans tbl"><table class="ctab">${ex.rows.map((r,i)=>`<tr><th>${r.label}</th><td>${r.given?`<span class="given">${r.given}</span>`:`<input type="text" data-i="${i}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${esc(r.label)}">`}</td></tr>`).join("")}</table><button class="btn primary">Comprobar</button></form>${keypad()}`; break;
   case "build": body=`<div class="build"><p class="muted">Raíz</p><div class="opts row" data-g="stem">${ex.stems.map(s=>`<button class="opt sg-st" data-v="${esc(s)}">${esc(s)}-</button>`).join("")}</div><p class="muted">Terminación</p><div class="opts row" data-g="end">${ex.ends.map(s=>`<button class="opt sg-en" data-v="${esc(s)}">-${esc(s)}</button>`).join("")}</div><div class="built"></div><button class="btn primary" disabled>Comprobar</button></div>`; break;
   case "match": { const right=shuffle(ex.pairs); body=`<div class="match"><div>${ex.pairs.map(p=>`<button class="opt" data-l="${esc(p[0])}">${esc(p[1])}</button>`).join("")}</div><div>${right.map(p=>`<button class="opt" data-r="${esc(p[0])}">${esc(p[2])}</button>`).join("")}</div></div>`; break; }
   case "order": body=`<div class="order"><div class="slot" aria-label="Tu frase"></div><div class="pool">${ex.words.map(o=>`<button class="tile" data-i="${o.i}">${esc(o.w)}</button>`).join("")}</div><button class="btn primary">Comprobar</button></div>`; break;
   case "flash": body=`<div class="flash"><div class="front">${ex.front}</div><div class="fl-back" hidden>${ex.back}</div><button class="btn primary flip">Mostrar traducción</button><div class="grade" hidden><button class="btn bad" data-g="0">No lo sabía</button><button class="btn ok" data-g="2">Lo sabía</button></div></div>`; break;
   case "reverse": body=`<form class="ans rev"><label>Infinitivo<select name="inf">${ex.infs.map(i=>`<option>${esc(i)}</option>`).join("")}</select></label><label>Tiempo<select name="t">${ex.tenses.map(t=>`<option value="${t}">${TENSE[t].name}</option>`).join("")}</select></label><label>Persona<select name="p">${[0,1,2,3,4,5].map(p=>`<option value="${p}">${PERS_LABEL[p]}</option>`).join("")}</select></label><button class="btn primary">Comprobar</button></form>`; break;
  }
  card.innerHTML=`<div class="ex">${head}${body}<div class="fb" hidden></div></div>`;
  const inp=card.querySelector("input[type=text],textarea"); if(inp&&matchMedia("(hover:hover)").matches) inp.focus();
  wire();
 }
 function wire(){
  const f=card.querySelector("form.ans");
  if(ex.kind==="write"){
   f.addEventListener("submit",e=>{e.preventDefault(); const v=f.querySelector("input,textarea").value; if(!v.trim())return; settle(ex.check(v),v);});
   f.querySelector("textarea")?.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();f.requestSubmit();} });
   card.querySelector(".reveal").onclick=()=>settle({res:0,msg:"",err:"",exp:ex.solution?.text},"");
  }
  if(ex.kind==="choice") card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ const ok=ex.correct.includes(b.dataset.v); settle({res:ok?2:0,msg:ex.explain||""},b.dataset.v,b); });
  if(ex.kind==="table") f.addEventListener("submit",e=>{e.preventDefault(); let worst=2,errs=[];
   ex.rows.forEach((r,i)=>{ if(r.given)return; const inp=f.querySelector(`[data-i="${i}"]`); const c=r.check(inp.value); inp.disabled=true;
    inp.classList.add(c.res===2?"ok":c.res===1?"acc":"ko"); worst=Math.min(worst,c.res);
    if(c.res<2){ const s=document.createElement("div"); s.className="sol"; s.innerHTML=segHTML(r.sol)+(c.res===0&&c.msg?`<small>${c.msg}</small>`:""); inp.after(s); if(c.err)errs.push(c.err);} });
   settle({res:worst,msg:worst===2?"¡Tabla completa!":"",err:errs[0]||""},"tabla"); });
  if(ex.kind==="build"){ const sel={}; const go=card.querySelector(".build .btn");
   card.querySelectorAll(".build .opts").forEach(g=>g.addEventListener("click",e=>{ const b=e.target.closest(".opt"); if(!b)return; g.querySelectorAll(".opt").forEach(x=>x.classList.remove("on")); b.classList.add("on"); sel[g.dataset.g]=b.dataset.v;
    card.querySelector(".built").innerHTML=`<span class="sg-st">${esc(sel.stem||"…")}</span><span class="sg-en">${esc(sel.end??"…")}</span>`; go.disabled=!(sel.stem!=null&&sel.end!=null); }));
   go.onclick=()=>{ const ok=sel.stem===ex.correct.stem&&sel.end===ex.correct.end; settle({res:ok?2:0,msg:ex.explain,err:ok?"":sel.stem!==ex.correct.stem?"raiz":"terminacion"},sel.stem+sel.end); }; }
  if(ex.kind==="match"){ let L=null,hits=0,miss=0; card.querySelector(".match").addEventListener("click",e=>{ const b=e.target.closest(".opt"); if(!b||b.disabled)return;
    if(b.dataset.l){ card.querySelectorAll("[data-l]").forEach(x=>x.classList.remove("on")); b.classList.add("on"); L=b; return; }
    if(b.dataset.r&&L){ if(b.dataset.r===L.dataset.l){ b.disabled=L.disabled=true; b.classList.add("good"); L.classList.add("good"); L.classList.remove("on"); hits++; speak(L.textContent); L=null;
      if(hits===ex.pairs.length) settle({res:miss===0?2:miss<=2?1:0,msg:miss?`${miss} intento(s) fallido(s).`:"¡Perfecto!"},"match"); }
     else { miss++; b.classList.add("bad"); setTimeout(()=>b.classList.remove("bad"),500); } } }); }
  if(ex.kind==="order"){ const slot=card.querySelector(".slot"), pool=card.querySelector(".pool");
   card.querySelector(".order").addEventListener("click",e=>{ const t=e.target.closest(".tile"); if(!t)return; (t.parentElement===pool?slot:pool).append(t); });
   card.querySelector(".order .btn").onclick=()=>{ const s=[...slot.querySelectorAll(".tile")].map(t=>t.textContent).join(" "); const ok=norm(s)===norm(ex.answer);
    settle({res:ok?2:0,msg:`${esc(ex.answer.replace(/ ([?!.])$/,"$1"))} <button class="say" data-say="${esc(ex.answer)}">🔊</button>`},s); }; }
  if(ex.kind==="flash"){ card.querySelector(".flip").onclick=e=>{ card.querySelector(".fl-back").hidden=false; e.target.hidden=true; card.querySelector(".grade").hidden=false; };
   card.querySelectorAll(".grade .btn").forEach(b=>b.onclick=()=>settle({res:+b.dataset.g,msg:""},"flash")); }
  if(ex.kind==="reverse") f.addEventListener("submit",e=>{e.preventDefault(); const inf=f.inf.value,t=f.t.value,p=+f.p.value;
   const ok=ex.valid.some(x=>x.inf===inf&&x.tense===t&&x.p===p);
   const all=ex.valid.filter(x=>x.tense!=="inf").map(x=>`${x.inf} · ${TENSE[x.tense].name} · ${PERS_LABEL[x.p]}`);
   settle({res:ok?2:0,msg:`Interpretaciones válidas:<br>${[...new Set(all)].slice(0,6).map(esc).join("<br>")}`,err:ok?"":"reverse"},`${inf}|${t}|${p}`); });
  card.addEventListener("keydown",e=>{ if(ex.kind==="choice"&&/^[1-9]$/.test(e.key)&&!card.querySelector(".fb:not([hidden])")){ card.querySelectorAll(".opt")[+e.key-1]?.click(); } });
 }
 function settle(r,given,btn){
  if(card.querySelector(".fb:not([hidden])"))return;
  const ms=Date.now()-t0;
  card.querySelectorAll("input,textarea,select,.opt,.tile,.ans .btn,.build .btn,.order .btn,.reveal").forEach(x=>x.disabled=true);
  if(ex.kind==="choice") card.querySelectorAll(".opt").forEach(b=>{ if(ex.correct.includes(b.dataset.v)) b.classList.add("good"); else if(b===btn) b.classList.add("bad"); });
  const inp=card.querySelector(".ans input[type=text],.ans textarea"); if(inp) inp.classList.add(r.res===2?"ok":r.res===1?"acc":"ko");
  // registro
  const keysEach=ex.keysEach||[];
  const rec=record(ex.key,r.res,{ms,mod:ex.mod,err:r.err,pk:ex.pk,inf:ex.inf,diff:ex.diff,keys:[...(ex.keys||[]),...keysEach],expMs:ex.expMs});
  st.n++; if(r.res>0){st.ok++;st.streak++;st.best=Math.max(st.best,st.streak);} else {st.streak=0; if(opts.lives)st.lives--; if(r.err)st.errs[r.err]=(st.errs[r.err]||0)+1;}
  st.xp+=rec.xp; st.items.push({label:ex.label,res:r.res,exp:r.exp||ex.solution?.text||""});
  const fb=card.querySelector(".fb"); fb.hidden=false;
  const sol=ex.solution&&ex.solution.segs?`<div class="solution">${segHTML(ex.solution)} <button class="say" data-say="${esc(ex.solution.text)}" aria-label="Escuchar">🔊</button></div>`:ex.solution&&r.res<2?`<div class="solution">${esc(ex.solution.text)}</div>`:"";
  fb.className="fb "+(r.res===2?"good":r.res===1?"meh":"bad");
  fb.innerHTML=`<div class="fb-h">${r.res===2?"✓ ¡Bien!":r.res===1?"≈ Casi: acentos":"✗ No"}${r.err&&r.err!=="otro"&&r.res<2&&ERR_LABEL[r.err]?` <span class="errtag">${ERR_LABEL[r.err]}</span>`:""}${rec.xp?` <span class="xp">+${rec.xp} XP</span>`:""}</div>${r.res<2||ex.kind!=="write"?sol:""}${r.msg?`<div class="fb-msg">${r.msg}</div>`:""}${ex.after&&r.res===2?`<div class="fb-msg muted">${esc(ex.after)}</div>`:""}<button class="btn primary nextb">${opts.total&&st.n>=opts.total||opts.lives&&st.lives<=0?"Ver resultado":"Siguiente →"}</button>`;
  const nb=fb.querySelector(".nextb"); nb.focus({preventScroll:true}); nb.onclick=()=>{ if(opts.lives&&st.lives<=0) return finish(); next(); };
  fb.scrollIntoView({block:"nearest",behavior:"smooth"});
  upd();
  if(opts.timed&&r.res===2) setTimeout(()=>{ if(!done&&card.contains(nb)) next(); },700);
 }
 function finish(){
  if(done)return; done=true; clearInterval(timerH);
  const secs=Math.round((Date.now()-st.start)/1000), pct=st.n?Math.round(st.ok/st.n*100):0;
  const errs=Object.entries(st.errs).sort((a,b)=>b[1]-a[1]);
  const res=opts.onEnd?opts.onEnd(st):null;
  card.innerHTML=`<div class="ex done"><h2>Resultado</h2><div class="big-num">${st.ok}/${st.n}</div><p>${pct}% de aciertos · ${Math.round(secs/60)||"<1"} min · +${st.xp} XP · mejor racha ${st.best}</p>
   ${res||""}
   ${errs.length?`<h3>Qué falló</h3><ul class="errs">${errs.map(([k,n])=>`<li><b>${ERR_LABEL[k]||k}</b> × ${n}</li>`).join("")}</ul><p class="muted">Los errores quedaron registrados por patrón: la próxima sesión te va a dar otros verbos del mismo patrón para comprobar la regla.</p>`:""}
   <div class="row-btns"><button class="btn primary again">Otra vez</button><a class="btn" href="${opts.exitHref||"#/"}">Volver</a></div></div>`;
  card.querySelector(".again").onclick=()=>runSession(root,opts);
 }
 next();
}
