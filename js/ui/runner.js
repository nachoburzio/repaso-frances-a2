/* ExerciseShell: muestra cualquier ejercicio del motor, mide el tiempo, corrige, explica y registra el resultado.
   - Modo foco: mientras corre una sesión se oculta la navegación.
   - Un solo registro por ejercicio: reescribir tras un error es práctica y no se vuelve a puntuar.
   - Sin avance automático, salvo en modos cronometrados (sprint).
   - «Ver la regla» abre la teoría del tiempo verbal o de la lección sin salir del ejercicio. */
import { record, state } from "../store.js";
import { segHTML, esc, speak, shuffle, icon, modal, sayBtn, formText } from "./dom.js";
import { ERR_LABEL } from "../engine/diagnose.js";
import { TENSE, PERS_LABEL, norm, persons } from "../engine/conjugate.js";
import { ENDINGS } from "../data/endings.js";
import { LESSONS } from "../data/grammar.js";

const KEYS=["é","è","ê","à","â","ç","ù","û","ô","î","ï","ë","œ","'"];
const keypad=()=>`<div class="keypad" role="group" aria-label="Teclado de acentos">${KEYS.map(k=>`<button type="button" data-k="${k}" aria-label="Insertar ${k}">${k}</button>`).join("")}</div>`;
function bindKeypad(root){
 let last=null;
 root.addEventListener("focusin",e=>{ if(e.target.matches("input[type=text],textarea")) last=e.target; });
 root.addEventListener("pointerdown",e=>{ if(e.target.closest(".keypad button")) e.preventDefault(); });
 root.addEventListener("click",e=>{ const b=e.target.closest(".keypad button"); if(!b)return; const inp=last&&!last.disabled&&root.contains(last)?last:root.querySelector("input[type=text]:not([disabled]),textarea:not([disabled])"); if(!inp)return;
  const s=inp.selectionStart??inp.value.length, en=inp.selectionEnd??s; inp.value=inp.value.slice(0,s)+b.dataset.k+inp.value.slice(en); inp.focus(); inp.setSelectionRange(s+1,s+1); });
}
/* Teoría asociada al ejercicio */
export function ruleFor(ex){
 const k=ex.key||""; let t=null;
 if(/^v:/.test(k)) t=k.split(":").pop(); else if(ex.pk) t=ex.pk.split(":")[1];
 if(t&&TENSE[t]){ const T=TENSE[t], E=ENDINGS[t];
  const sets=E&&E.sets.length?`<div class="end-sets">${E.sets.map(s=>`<div class="end-set"><h3>${esc(s.label)}</h3>${(s.ends.length===1?[0]:persons(t)).map(p=>`<div class="end-row"><span>${s.ends.length===1?"":PERS_LABEL[p].split(" ")[0]}</span><b class="sg-en">${s.ends[s.ends.length===1?0:p]==="—"?"—":"-"+esc(s.ends[s.ends.length===1?0:p])}</b></div>`).join("")}</div>`).join("")}</div>`:"";
  return {title:T.name,html:`<p class="eyebrow">Regla · ${T.mood}</p><h2 class="serif" style="font-size:26px;margin-bottom:8px">${T.name}</h2><p class="muted">≈ ${esc(T.es)}</p>
   <h3 style="margin-top:16px">Cómo se forma</h3><p>${esc(E?E.base:T.form)}</p>${sets}${E&&E.key?`<div class="callout" style="margin-top:12px">${icon("bulb")}<p>${esc(E.key)}</p></div>`:""}
   <h3 style="margin-top:16px">Cuándo se usa</h3><ul>${T.use.map(u=>`<li>${esc(u)}</li>`).join("")}</ul><p><a href="#/temps/${t}">Abrir la ficha completa del tiempo</a></p>`};
 }
 if(/^g:/.test(k)){ const L=LESSONS.find(l=>l.id===k.slice(2)); if(L) return {title:L.title,html:`<p class="eyebrow">Regla</p><h2 class="serif" style="font-size:26px;margin-bottom:8px">${esc(L.title)}</h2><p>${esc(L.explain)}</p><p class="formula">${esc(L.structure)}</p>${L.trick?`<div class="callout" style="margin-top:12px">${icon("bulb")}<p>${esc(L.trick)}</p></div>`:""}<p style="margin-top:12px"><a href="#/lecon/${L.id}">Abrir la lección completa</a></p>`}; }
 return null;
}

/* opts: {title, next:()=>exercise|null, total, timed:segundos, lives, boss:{hp}, onEnd(stats), exitHref} */
export function runSession(root,opts){
 const st={n:0,ok:0,xp:0,errs:{},lives:opts.lives||0,hp:opts.boss?opts.boss.hp:0,streak:0,best:0,start:Date.now(),items:[]};
 let ex=null,t0=0,done=false,timerH=null,left=opts.timed||0,paused=false,settled=false;
 document.body.classList.add("focus");
 root.innerHTML=`<div class="shell">
  <div class="shell-top"><a class="icon-btn" href="${opts.exitHref||"#/"}" aria-label="Salir del ejercicio">${icon("x")}</a><div class="shell-title">${esc(opts.title||"Práctica")}</div><div class="shell-stat"></div></div>
  ${opts.total||opts.boss?`<div class="shell-prog" role="progressbar" aria-label="${opts.boss?"Vida del jefe":"Progreso de la sesión"}" aria-valuemin="0" aria-valuemax="100"><i style="width:${opts.boss?100:0}%;${opts.boss?"background:var(--error)":""}"></i></div>`:""}
  <div class="shell-card" aria-live="polite"></div></div>`;
 const card=root.querySelector(".shell-card"), stat=root.querySelector(".shell-stat");
 bindKeypad(root);
 function vis(){ if(document.hidden&&opts.timed&&!done&&!paused){ paused=true; upd(); renderPause(); } }
 const leave=()=>{ clearInterval(timerH); document.removeEventListener("visibilitychange",vis); window.removeEventListener("academie:leave",leave); };
 window.addEventListener("academie:leave",leave);
 if(opts.timed){
  document.addEventListener("visibilitychange",vis);
  timerH=setInterval(()=>{ if(paused||done)return; left-=0.25; if(left<=0){ left=0; finish(); return; } if(Math.abs(left-Math.round(left))<0.01) upd(); },250);
 }
 function upd(){
  stat.innerHTML=`${opts.timed?`<span class="clock num" aria-label="Tiempo restante">${icon("clock",{size:16})} ${Math.ceil(left)} s</span><button class="icon-btn" id="pz" aria-label="${paused?"Reanudar":"Pausar"}" style="width:36px;height:36px">${icon(paused?"play":"pause",{size:18})}</button>`:""}${opts.lives?`<span class="hp" aria-label="${st.lives} vidas">${icon("heart",{size:16})} ${st.lives}</span>`:""}<span class="num" aria-label="${st.ok} correctas de ${st.n}">${icon("check",{size:16})} ${st.ok}/${st.n}</span>`;
  const pz=stat.querySelector("#pz"); if(pz) pz.onclick=()=>{ paused=!paused; upd(); renderPause(); };
  const b=root.querySelector(".shell-prog i"); if(b){ const v=opts.boss?st.hp/opts.boss.hp:Math.min(1,st.n/opts.total); b.style.width=(v*100)+"%"; b.parentElement.setAttribute("aria-valuenow",Math.round(v*100)); }
 }
 function renderPause(){ const o=root.querySelector(".pause-ov");
  if(paused&&!o){ card.insertAdjacentHTML("beforebegin",`<div class="pause-ov callout" style="margin-bottom:16px">${icon("pause")}<div><b>En pausa.</b> El reloj está detenido y el ejercicio, oculto. <button class="link" id="resume">Reanudar</button></div></div>`); card.hidden=true; root.querySelector("#resume").onclick=()=>{ paused=false; upd(); renderPause(); }; }
  if(!paused&&o){ o.remove(); card.hidden=false; } }
 function next(){
  if(done)return;
  if(opts.total&&st.n>=opts.total) return finish();
  if(opts.boss&&st.hp<=0) return finish();
  ex=opts.next(st); if(!ex) return finish();
  t0=Date.now(); settled=false; render(); upd();
  if(ex.speakOnShow&&state().settings.autoplay!==false) setTimeout(()=>speak(ex.speakOnShow),250);
 }
 function render(){
  const head=`<div class="ex-label">${esc(ex.label||"")}</div>${ex.why?`<p class="ex-why">${esc(ex.why)}</p>`:""}${ex.prompt||""}`;
  let body="";
  switch(ex.kind){
   case "write": body=`<form class="ans">${ex.long?`<textarea rows="2" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${esc(ex.placeholder||"")}" aria-label="Tu respuesta"></textarea>`:`<input type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(ex.placeholder||"Tu respuesta")}" aria-label="Tu respuesta" lang="fr">`}<button class="btn btn-primary">Comprobar</button></form>${ex.keypad?keypad():""}<button class="link reveal" type="button">No sé · ver la respuesta</button>`; break;
   case "choice": body=`<div class="opts">${ex.options.map((o,i)=>`<button class="opt" data-v="${esc(o.value)}"><kbd>${i+1}</kbd><span>${o.label}</span></button>`).join("")}</div>`; break;
   case "table": body=`<form class="ans tbl"><table class="ctab">${ex.rows.map((r,i)=>`<tr><th scope="row">${r.label}</th><td>${r.given?`<span class="given">${r.given}</span>`:`<input type="text" data-i="${i}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${esc(r.label)}" lang="fr">`}</td></tr>`).join("")}</table><button class="btn btn-primary">Comprobar</button></form>${keypad()}`; break;
   case "build": body=`<div class="build"><p class="eyebrow" style="margin-top:12px">Raíz</p><div class="opts row" data-g="stem">${ex.stems.map(s=>`<button class="opt sg-st" data-v="${esc(s)}">${esc(s)}-</button>`).join("")}</div><p class="eyebrow" style="margin-top:12px">Terminación</p><div class="opts row" data-g="end">${ex.ends.map(s=>`<button class="opt sg-en" data-v="${esc(s)}">-${esc(s)}</button>`).join("")}</div><div class="built" aria-live="polite"></div><button class="btn btn-primary" disabled>Comprobar</button></div>`; break;
   case "match": { const right=shuffle(ex.pairs); body=`<div class="match"><div>${ex.pairs.map(p=>`<button class="opt" data-l="${esc(p[0])}">${p[1]}</button>`).join("")}</div><div>${right.map(p=>`<button class="opt" data-r="${esc(p[0])}">${esc(p[2])}</button>`).join("")}</div></div>`; break; }
   case "order": body=`<div class="order"><div class="slot" aria-label="Tu frase"></div><div class="pool">${ex.words.map(o=>`<button class="tile" data-i="${o.i}">${esc(o.w)}</button>`).join("")}</div><button class="btn btn-primary">Comprobar</button></div>`; break;
   case "flash": body=`<div class="flash"><div class="front">${ex.front}</div><div class="fl-back" hidden>${ex.back}</div><button class="btn btn-primary flip">Mostrar traducción</button><div class="grade" hidden><button class="btn btn-danger" data-g="0">${icon("x",{size:18})} No lo sabía</button><button class="btn btn-success" data-g="2">${icon("check",{size:18})} Lo sabía</button></div></div>`; break;
   case "reverse": body=`<form class="ans rev"><label>Infinitivo<select name="inf">${ex.infs.map(i=>`<option>${esc(i)}</option>`).join("")}</select></label><label>Tiempo<select name="t">${ex.tenses.map(t=>`<option value="${t}">${TENSE[t].name}</option>`).join("")}</select></label><label>Persona<select name="p">${[0,1,2,3,4,5].map(p=>`<option value="${p}">${PERS_LABEL[p]}</option>`).join("")}</select></label><button class="btn btn-primary">Comprobar</button></form>`; break;
   case "segment": body=`<div class="seg-q" lang="fr">${ex.tokens.map((w,i)=>`<button class="seg" data-i="${i}">${esc(w)}</button>`).join(" ")}</div><p class="muted small">Tocá la parte de la oración que corresponde.</p>`; break;
  }
  card.innerHTML=`<div class="ex">${head}${body}<div class="fb" hidden></div></div>`;
  const inp=card.querySelector("input[type=text],textarea"); if(inp&&matchMedia("(hover:hover)").matches) inp.focus();
  wire();
 }
 function wire(){
  const f=card.querySelector("form.ans");
  if(ex.kind==="write"){
   f.addEventListener("submit",e=>{e.preventDefault(); const v=f.querySelector("input,textarea").value; if(!v.trim())return; if(settled) return retryCheck(v); settle(ex.check(v),v);});
   f.querySelector("textarea")?.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();f.requestSubmit();} });
   card.querySelector(".reveal").onclick=()=>settle({res:0,msg:"",err:"",exp:ex.solution?.text},"");
  }
  if(ex.kind==="choice") card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ const ok=ex.correct.includes(b.dataset.v); settle({res:ok?2:0,msg:ex.explain||""},b.dataset.v,b); });
  if(ex.kind==="table") f.addEventListener("submit",e=>{e.preventDefault(); let worst=2,errs=[];
   ex.rows.forEach((r,i)=>{ if(r.given)return; const inp=f.querySelector(`[data-i="${i}"]`); const c=r.check(inp.value); inp.disabled=true;
    inp.classList.add(c.res===2?"ok":c.res===1?"acc":"ko"); worst=Math.min(worst,c.res);
    if(c.res<2){ const s=document.createElement("div"); s.className="sol"; s.innerHTML=segHTML(r.sol)+(c.res===0&&c.msg?`<small>${c.msg}</small>`:""); inp.after(s); if(c.err)errs.push(c.err);} });
   settle({res:worst,msg:worst===2?"Tabla completa.":"",err:errs[0]||""},"tabla"); });
  if(ex.kind==="build"){ const sel={}; const go=card.querySelector(".build > .btn");
   card.querySelectorAll(".build .opts").forEach(g=>g.addEventListener("click",e=>{ const b=e.target.closest(".opt"); if(!b||b.disabled)return; g.querySelectorAll(".opt").forEach(x=>x.classList.remove("on")); b.classList.add("on","pick"); sel[g.dataset.g]=b.dataset.v;
    card.querySelector(".built").innerHTML=`<span class="sg-st">${esc(sel.stem||"…")}</span><span class="sg-en">${esc(sel.end??"…")}</span>`; go.disabled=!(sel.stem!=null&&sel.end!=null); }));
   go.onclick=()=>{ const ok=sel.stem===ex.correct.stem&&sel.end===ex.correct.end; settle({res:ok?2:0,msg:ex.explain,err:ok?"":sel.stem!==ex.correct.stem?"raiz":"terminacion"},sel.stem+sel.end); }; }
  if(ex.kind==="match"){ let L=null,hits=0,miss=0; card.querySelector(".match").addEventListener("click",e=>{ const b=e.target.closest(".opt"); if(!b||b.disabled)return;
    if(b.dataset.l){ card.querySelectorAll("[data-l]").forEach(x=>x.classList.remove("on")); b.classList.add("on"); L=b; return; }
    if(b.dataset.r&&L){ if(b.dataset.r===L.dataset.l){ b.disabled=L.disabled=true; b.classList.add("good"); L.classList.add("good"); L.classList.remove("on"); hits++; speak(L.textContent); L=null;
      if(hits===ex.pairs.length) settle({res:miss===0?2:miss<=2?1:0,msg:miss?`${miss} intento(s) fallido(s).`:"Todas las parejas a la primera."},"match"); }
     else { miss++; b.classList.add("bad"); setTimeout(()=>b.classList.remove("bad"),500); } } }); }
  if(ex.kind==="order"){ const slot=card.querySelector(".slot"), pool=card.querySelector(".pool");
   card.querySelector(".order").addEventListener("click",e=>{ const t=e.target.closest(".tile"); if(!t||t.disabled)return; (t.parentElement===pool?slot:pool).append(t); });
   card.querySelector(".order > .btn").onclick=()=>{ const s=[...slot.querySelectorAll(".tile")].map(t=>t.textContent).join(" "); const ok=norm(s)===norm(ex.answer);
    settle({res:ok?2:0,msg:`<span class="serif" style="font-size:18px">${esc(ex.answer.replace(/ ([?!.])$/,"$1"))}</span> ${sayBtn(ex.answer)}`},s); }; }
  if(ex.kind==="flash"){ card.querySelector(".flip").onclick=e=>{ card.querySelector(".fl-back").hidden=false; e.currentTarget.hidden=true; card.querySelector(".grade").hidden=false; card.querySelector(".grade .btn").focus(); };
   card.querySelectorAll(".grade .btn").forEach(b=>b.onclick=()=>settle({res:+b.dataset.g,msg:""},"flash")); }
  if(ex.kind==="reverse") f.addEventListener("submit",e=>{e.preventDefault(); const inf=f.inf.value,t=f.t.value,p=+f.p.value;
   const ok=ex.valid.some(x=>x.inf===inf&&x.tense===t&&x.p===p);
   const all=ex.valid.filter(x=>x.tense!=="inf").map(x=>`${x.inf} · ${TENSE[x.tense].name} · ${PERS_LABEL[x.p]}`);
   settle({res:ok?2:0,msg:`Interpretaciones válidas:<br>${[...new Set(all)].slice(0,6).map(esc).join("<br>")}`,err:ok?"":"reverse"},`${inf}|${t}|${p}`); });
  if(ex.kind==="segment") card.querySelectorAll(".seg").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; const ok=ex.answer.includes(i);
   card.querySelectorAll(".seg").forEach(x=>{ if(ex.answer.includes(+x.dataset.i)) x.classList.add("good"); }); if(!ok) b.classList.add("bad");
   settle({res:ok?2:0,msg:ex.explain||""},String(i)); });
 }
 card.addEventListener("keydown",e=>{ if(!ex)return; if(ex.kind==="choice"&&/^[1-9]$/.test(e.key)&&!settled){ card.querySelectorAll(".opt")[+e.key-1]?.click(); } });
 /* Reescritura tras un error: se corrige pero no se vuelve a registrar */
 function retryCheck(v){ const r=ex.check(v), inp=card.querySelector(".ans input,.ans textarea"); inp.classList.remove("ok","ko","acc"); inp.classList.add(r.res===2?"ok":r.res===1?"acc":"ko");
  const box=card.querySelector(".retry-res"); if(box) box.innerHTML=r.res===2?`<span class="okw">${icon("check",{size:16})} Ahora sí. (Es práctica: no cambia el puntaje.)</span>`:r.res===1?`<span class="accw">Casi: revisá los acentos.</span>`:`<span class="kow">Todavía no.</span>`;
  if(r.res===2){ inp.disabled=true; card.querySelector(".ans .btn").disabled=true; card.querySelector(".nextb").focus(); } }
 function settle(r,given,btn){
  if(settled)return; settled=true;
  const ms=Date.now()-t0;
  card.querySelectorAll("input,textarea,select,.opt,.tile,.ans .btn,.build .btn,.order .btn,.reveal,.seg").forEach(x=>x.disabled=true); const rv=card.querySelector(".reveal"); if(rv) rv.hidden=true;
  if(ex.kind==="choice") card.querySelectorAll(".opt").forEach(b=>{ if(ex.correct.includes(b.dataset.v)) b.classList.add("good"); else if(b===btn) b.classList.add("bad"); });
  const inp=card.querySelector(".ans input[type=text],.ans textarea"); if(inp) inp.classList.add(r.res===2?"ok":r.res===1?"acc":"ko");
  const rec=record(ex.key,r.res,{ms,mod:ex.mod,err:r.err,pk:ex.pk,inf:ex.inf,diff:ex.diff,keys:[...(ex.keys||[]),...(ex.keysEach||[])],expMs:ex.expMs});
  st.n++; if(r.res>0){st.ok++;st.streak++;st.best=Math.max(st.best,st.streak); if(opts.boss) st.hp=Math.max(0,st.hp-1);} else {st.streak=0; if(opts.lives)st.lives--; if(r.err)st.errs[r.err]=(st.errs[r.err]||0)+1;}
  st.xp+=rec.xp; st.items.push({label:ex.label,res:r.res,exp:r.exp||ex.solution?.text||"",key:ex.key});
  const fb=card.querySelector(".fb"); fb.hidden=false;
  const sol=ex.solution&&ex.solution.segs?`<div class="solution"><span lang="fr">${segHTML(ex.solution)}</span> ${sayBtn(ex.solution.text)}</div>`:ex.solution&&r.res<2?`<div class="solution">${esc(formText(ex.solution))}</div>`:"";
  const rule=ruleFor(ex);
  const canRetry=ex.kind==="write"&&r.res<2;
  const last=opts.total&&st.n>=opts.total||opts.lives&&st.lives<=0||opts.boss&&st.hp<=0;
  fb.className="fb "+(r.res===2?"good":r.res===1?"meh":"bad");
  fb.innerHTML=`<div class="fb-h">${icon(r.res===2?"check":r.res===1?"info":"x")}${r.res===2?"Correcto":r.res===1?"Casi: revisá los acentos":given===""?"La respuesta":"No es correcto"}${r.err&&r.err!=="otro"&&r.res<2&&ERR_LABEL[r.err]?` <span class="errtag">${ERR_LABEL[r.err]}</span>`:""}${rec.xp?` <span class="xp">+${rec.xp} XP</span>`:rec.noXp?` <span class="xp" style="color:var(--ink-3)" title="Ya la acertaste hace menos de 2 minutos">sin XP · repetida</span>`:""}</div>
   ${r.res<2||ex.kind!=="write"?sol:""}${r.msg?`<div class="fb-msg">${r.msg}</div>`:""}${ex.after&&r.res===2?`<div class="fb-msg muted">${esc(ex.after)}</div>`:""}
   ${canRetry?`<p class="retry-res small" aria-live="polite"></p>`:""}
   <div class="fb-actions"><button class="btn btn-primary nextb">${last?"Ver resultado":"Siguiente"} ${icon("chev",{size:18})}</button>${canRetry?`<button class="btn retry" type="button">${icon("pen",{size:18})} Reescribirla bien</button>`:""}${rule?`<button class="btn btn-ghost rule" type="button">${icon("learn",{size:18})} Ver la regla</button>`:""}</div>`;
  const nb=fb.querySelector(".nextb"); nb.focus({preventScroll:true}); nb.onclick=()=>{ if(opts.lives&&st.lives<=0) return finish(); next(); };
  const rb=fb.querySelector(".retry"); if(rb) rb.onclick=()=>{ const i=card.querySelector(".ans input,.ans textarea"); i.disabled=false; card.querySelector(".ans .btn").disabled=false; i.value=""; i.classList.remove("ko","acc"); i.focus(); rb.remove(); };
  const ru=fb.querySelector(".rule"); if(ru) ru.onclick=()=>modal(rule.html,{label:"Regla: "+rule.title});
  fb.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  upd();
  if(opts.timed&&r.res===2) setTimeout(()=>{ if(!done&&!paused&&card.contains(nb)) next(); },600);
 }
 function finish(){
  if(done)return; done=true; leave();
  document.body.classList.remove("focus");
  const secs=Math.round((Date.now()-st.start)/1000), pct=st.n?Math.round(st.ok/st.n*100):0;
  const errs=Object.entries(st.errs).sort((a,b)=>b[1]-a[1]);
  const res=opts.onEnd?opts.onEnd(st):null;
  root.querySelector(".shell-prog")?.remove(); root.querySelector(".pause-ov")?.remove(); card.hidden=false;
  card.innerHTML=`<div class="ex done celebrate"><p class="eyebrow">Resultado</p><div class="big">${st.ok}<span class="muted" style="font-size:28px">/${st.n}</span></div>
   <div class="result-stats"><div><b>${pct} %</b>aciertos</div><div><b>${Math.round(secs/60)||"<1"} min</b>de práctica</div><div><b>+${st.xp}</b>XP</div><div><b>${st.best}</b>mejor racha</div></div>
   ${res||""}
   ${errs.length?`<h3 style="margin-top:16px">Qué falló</h3><ul class="errs">${errs.map(([k,n])=>`<li><b>${ERR_LABEL[k]||k}</b> × ${n}</li>`).join("")}</ul><p class="muted small">Los errores quedaron registrados por patrón: la próxima sesión te da otros verbos del mismo patrón para comprobar la regla.</p>`:""}
   <div class="actions" style="justify-content:center;margin-top:20px"><button class="btn btn-primary again">${icon("review",{size:18})} Otra vez</button><a class="btn" href="${opts.exitHref||"#/"}">Volver</a></div></div>`;
  card.querySelector(".again").onclick=()=>runSession(root,opts);
  root.querySelector(".shell-top .icon-btn").setAttribute("aria-label","Volver");
 }
 next();
}
