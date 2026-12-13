import { state, save, dueKeys, setSetting, record } from "../store.js";
import { V, VO, grammarEx, compEx, dictationEx, minimalEx, orderEx, readingEx, wordPool, defaultFilter, diffCheck } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, sayBtn, speak, shuffle, pick, sample, toast, modal, segHTML, lvlTag } from "../ui/dom.js";
import { READINGS, SCENES, MINIMAL, DICTATIONS } from "../data/texts.js";
import { LESSONS } from "../data/grammar.js";
import { allWords, display, wordById, lvlOk } from "../lexicon.js";
import { lookup, VERB, TENSE, PERS_LABEL, conjugate, norm, flat, FAM } from "../engine/conjugate.js";
import { weakPatterns } from "../adaptive.js";
import { ERR_LABEL } from "../engine/diagnose.js";

const best=(id,v)=>{ const r=state().records; const old=r[id]||0; if(v>old){ r[id]=v; save(); return `<p>🏆 ¡Nuevo récord! (${v})</p>`; } return `<p>Tu récord: ${old}</p>`; };
/* ---------- Jeux ---------- */
const GAMES=[
 ["memory","Memory Cards","Encontrá los pares francés–español."],["match","Word Match","Asociá palabras con su traducción."],
 ["builder","Sentence Builder","Ordená las palabras para formar la frase."],["hangman","Hangman","Adiviná la palabra letra por letra."],
 ["listening","Listening Challenge","Escuchá y elegí."],["image","Image Quiz","¿Qué es esto?"],["grammar","Grammar Challenge","Reglas mezcladas."],
 ["translation","Translation Challenge","Del español al francés."],["error","Error Hunter","Encontrá la forma mal conjugada."],
 ["daily","Daily Challenge","10 desafíos, iguales para todo el día."],["sprint","Verb Sprint","60 segundos de conjugación."],
 ["survival","Survival Mode","Todo mezclado: 3 vidas."],["boss","Boss Battle","15 preguntas difíciles: vencé al jefe."]
];
export function jeux(root){
 const R=state().records;
 root.innerHTML=`<h1>Jeux</h1><p class="lead">Los juegos usan tu vocabulario, tus verbos y tus reglas. Los puntos salen solo de respuestas correctas, y cada juego guarda tu récord.</p>
 <div class="games">${GAMES.map(([id,n,d])=>`<a class="game" href="#/jeu/${id}"><b>${n}</b><small>${d}</small>${R[id]?`<span class="rec">récord ${R[id]}</span>`:""}</a>`).join("")}</div>
 <p class="fine">Pendientes: Crossword y Word Search (necesitan un generador de grillas; en la próxima fase).</p>`;
}
export function jeu(root,id){
 const L=state().settings.level, F=defaultFilter(), ex="#/jeux";
 const simple=(title,gen,total=10)=>runSession(root,{title,total,next:gen,exitHref:ex,onEnd:st=>best(id,st.ok)});
 switch(id){
  case "memory": return memory(root);
  case "hangman": return hangman(root);
  case "match": return simple("Word Match",()=>VO.match({}),5);
  case "builder": { const all=[...SCENES.filter(s=>lvlOk(s.lvl,L)).flatMap(s=>s.build),...DICTATIONS.filter(d=>lvlOk(d[0],L)).map(d=>d[1])]; return simple("Sentence Builder",()=>orderEx(pick(all))); }
  case "listening": return simple("Listening Challenge",()=>Math.random()<.5?VO.audio({}):minimalEx());
  case "image": return simple("Image Quiz",()=>VO.img({}));
  case "grammar": return simple("Grammar Challenge",()=>grammarEx(pick(LESSONS.filter(l=>lvlOk(l.lvl,L)))));
  case "translation": return simple("Translation Challenge",()=>VO.es2fr({}));
  case "error": return simple("Error Hunter",()=>V.error(F));
  case "sprint": return runSession(root,{title:"Verb Sprint",timed:60,next:()=>V.conj(F),exitHref:ex,onEnd:st=>best("sprint",st.ok)});
  case "survival": return runSession(root,{title:"Survival Mode",lives:3,next:()=>pick([()=>V.mixed(F),()=>VO[pick(["fr2es","es2fr","article","audio"])]({}),()=>grammarEx(pick(LESSONS.filter(l=>lvlOk(l.lvl,L))))])(),exitHref:ex,onEnd:st=>best("survival",st.ok)});
  case "boss": { const HF={...F,tenses:F.tenses.length>4?F.tenses.slice(-5):F.tenses,irregular:true}; let hp=15;
   return runSession(root,{title:"Boss Battle 👹",total:15,lives:3,next:st=>{ return pick([()=>V.conj(HF),()=>V.table(HF),()=>V.time(HF),()=>V.reverse(HF),()=>grammarEx(pick(LESSONS.filter(l=>l.lvl!=="A1")))])(); },exitHref:ex,
    onEnd:st=>`<p>${st.ok>=12?"🏆 ¡Venciste al jefe!":"El jefe ganó esta vez. Revisá los errores y volvé."}</p>`+best("boss",st.ok)}); }
  case "daily": { const seed=+new Date().toISOString().slice(0,10).replace(/-/g,""); let s=seed; const rnd=()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
   const orig=Math.random; Math.random=rnd; const items=[]; try{ for(let i=0;i<10;i++) items.push(i%3===0?V.conj(F):i%3===1?VO[["fr2es","es2fr","article"][i%3]]({}):grammarEx(LESSONS.filter(l=>lvlOk(l.lvl,L))[Math.floor(rnd()*LESSONS.filter(l=>lvlOk(l.lvl,L)).length)])); } finally { Math.random=orig; }
   let i=0; return runSession(root,{title:"Daily Challenge "+new Date().toLocaleDateString("es-AR"),total:10,next:()=>items[i++],exitHref:ex,onEnd:st=>best("daily",st.ok)}); }
 }
 root.innerHTML="Juego no encontrado";
}
function memory(root){
 const ws=sample(wordPool({}).filter(w=>w.es.length<22),6); const cards=shuffle(ws.flatMap(w=>[{id:w.id,t:display(w),fr:1},{id:w.id,t:w.es}]));
 let open=[],found=0,moves=0,t0=Date.now();
 root.innerHTML=`<div class="runner"><div class="run-top"><a class="back" href="#/jeux">← Salir</a><b>Memory Cards</b><span class="run-stat">movimientos: <b id="mv">0</b></span></div><div class="memory">${cards.map((c,i)=>`<button class="mcard" data-i="${i}" aria-label="carta"><span>${esc(c.t)}</span></button>`).join("")}</div></div>`;
 root.querySelector(".memory").addEventListener("click",e=>{ const b=e.target.closest(".mcard"); if(!b||b.classList.contains("up")||open.length===2)return; b.classList.add("up"); const c=cards[+b.dataset.i]; if(c.fr)speak(c.t); open.push([b,c]);
  if(open.length===2){ moves++; root.querySelector("#mv").textContent=moves; const [[b1,c1],[b2,c2]]=open;
   if(c1.id===c2.id){ b1.classList.add("done"); b2.classList.add("done"); open=[]; found++; record("w:"+c1.id+":r",2,{mod:"vocab",ms:4000,diff:1});
    if(found===ws.length){ const score=Math.max(1,30-moves); setTimeout(()=>{ root.querySelector(".memory").insertAdjacentHTML("afterend",`<div class="ex done"><h2>¡Completo!</h2><p>${moves} movimientos · ${Math.round((Date.now()-t0)/1000)} s</p>${best("memory",score)}<div class="row-btns"><button class="btn primary again">Otra vez</button><a class="btn" href="#/jeux">Volver</a></div></div>`); root.querySelector(".again").onclick=()=>memory(root); },400); } }
   else setTimeout(()=>{ b1.classList.remove("up"); b2.classList.remove("up"); open=[]; },900); } });
}
function hangman(root){
 const pool=wordPool({}).filter(w=>/^[a-zàâäéèêëîïôöûùüçœ-]{4,10}$/i.test(w.fr)); const w=pick(pool); const target=w.fr.toLowerCase(), base=flat(target);
 let tried=new Set(), errors=0; const MAX=7;
 const draw=()=>{ const shown=[...target].map((ch,i)=>tried.has(base[i])||ch==="-"?ch:"_").join(" "); const won=!shown.includes("_"), lost=errors>=MAX;
  root.innerHTML=`<div class="runner"><div class="run-top"><a class="back" href="#/jeux">← Salir</a><b>Hangman</b><span class="run-stat">errores ${errors}/${MAX}</span></div><div class="ex hang">
   <p class="muted">Pista: ${esc(w.es)} ${w.img||""}</p><div class="hang-word">${esc(shown)}</div><div class="hang-bar"><i style="width:${errors/MAX*100}%"></i></div>
   ${won||lost?`<div class="fb ${won?"good":"bad"}"><div class="fb-h">${won?"✓ ¡Ganaste!":"✗ Era: "+esc(display(w))}</div>${sayBtn(display(w))}${won?best("hangman",(state().records.hangmanStreak=(state().records.hangmanStreak||0)+1)):""}<div class="row-btns"><button class="btn primary again">Otra palabra</button></div></div>`:
   `<div class="letters">${"abcdefghijklmnopqrstuvwxyz".split("").map(l=>`<button data-l="${l}" ${tried.has(l)?"disabled":""} class="${tried.has(l)?(base.includes(l)?"good":"bad"):""}">${l}</button>`).join("")}</div>`}</div></div>`;
  if(won||lost){ if(lost){ state().records.hangmanStreak=0; save(); } record("w:"+w.id+":p",won?2:0,{mod:"vocab",ms:20000,diff:1}); root.querySelector(".again").onclick=()=>hangman(root); return; }
  root.querySelector(".letters").onclick=e=>{ const b=e.target.closest("[data-l]"); if(!b)return; const l=b.dataset.l; tried.add(l); if(!base.includes(l)) errors++; draw(); }; };
 draw();
}

/* ---------- Compréhension écrite: lector interactivo ---------- */
export function lecture(root){
 const T=state().texts;
 root.innerHTML=`<h1>Compréhension écrite</h1><p class="lead">Tocá cualquier palabra para ver su traducción, el infinitivo y el tiempo si es un verbo, escucharla y guardarla.</p>
 <div class="readings">${READINGS.map(r=>`<a class="reading" href="#/lire/${r.id}">${lvlTag(r.lvl)}<b>${esc(r.title)}</b><small>${esc(r.type)} · ${r.q.length} preguntas</small></a>`).join("")}${T.map((t,i)=>`<a class="reading mine" href="#/lire/u${i}"><span class="lvl">mío</span><b>${esc(t.title)}</b><small>${t.text.length} caracteres</small></a>`).join("")}</div>
 <section class="card"><h2>Agregar tu propio texto</h2><form class="form" id="addt"><label>Título <input name="title" required></label><label>Texto en francés <textarea name="text" rows="6" required></textarea></label><label>…o un archivo .txt <input type="file" name="file" accept=".txt,text/plain"></label><button class="btn primary">Guardar texto</button></form>
 <p class="fine">PDF y OCR de documentos escaneados: pendiente. No se incluyó un extractor que no sea confiable; por ahora, copiá y pegá el texto.</p></section>`;
 const f=root.querySelector("#addt");
 f.file.onchange=()=>{ const file=f.file.files[0]; if(file) file.text().then(t=>{ f.text.value=t; if(!f.title.value) f.title.value=file.name.replace(/\.txt$/,""); }); };
 f.onsubmit=e=>{ e.preventDefault(); T.push({title:f.title.value.trim(),text:f.text.value.trim(),added:Date.now()}); save(); location.hash="#/lire/u"+(T.length-1); };
}
const tokenize=t=>t.split(/(\s+|[.,;:!?«»"()—–\n]+)/).filter(x=>x!=="");
export function reader(root,id){
 const r=id.startsWith("u")?{...state().texts[+id.slice(1)],id,lvl:"",q:[],mine:true}:READINGS.find(x=>x.id===id);
 if(!r||!r.text){ root.innerHTML="Texto no encontrado"; return; }
 root.innerHTML=`<a class="back" href="#/lecture">← Textos</a><h1>${esc(r.title)}</h1><div class="row-btns">${sayBtn(r.text,"big")}<span class="muted">Escuchar todo</span>${r.mine?`<button class="btn sm bad" id="del">Borrar texto</button>`:""}</div>
 <article class="reader">${esc(r.text).split("\n").map(par=>`<p>${tokenize(par).map(tk=>/^[\p{L}'’-]+$/u.test(tk)?`<span class="tk">${tk}</span>`:tk).join("")}</p>`).join("")}</article>
 <p class="fine">Traducción por oración o párrafo: pendiente (no se usan traducciones automáticas sin verificar). La traducción por palabra sale del diccionario de la app.</p>
 ${r.q.length?`<button class="btn primary" id="qs">Preguntas de comprensión (${r.q.length})</button><div id="qx"></div>`:""}`;
 root.querySelector(".reader").addEventListener("click",e=>{ const t=e.target.closest(".tk"); if(t) wordPopup(t.textContent); });
 const qs=root.querySelector("#qs"); if(qs) qs.onclick=()=>{ let i=0; runSession(root.querySelector("#qx"),{title:"Comprensión",total:r.q.length,next:()=>readingEx(r,i++),exitHref:location.hash}); };
 const del=root.querySelector("#del"); if(del) del.onclick=()=>{ if(confirm("¿Borrar este texto?")){ state().texts.splice(+id.slice(1),1); save(); location.hash="#/lecture"; } };
}
export function wordPopup(raw){
 const w0=raw.replace(/’/g,"'"), clean=w0.replace(/^(l|d|j|m|t|s|n|qu|c)'/i,"").toLowerCase();
 const forms=[...new Map(lookup(clean).concat(lookup(w0)).filter(x=>x.tense!=="inf").map(x=>[x.inf+x.tense+x.p,x])).values()];
 const infs=lookup(clean).filter(x=>x.tense==="inf");
 const nq=flat(clean); const words=allWords().filter(w=>{ const f=flat(norm(w.fr)).replace(/^(le |la |les |l'|un |une )/,""); return f===nq||flat(norm(w.plural||""))===nq||flat(norm(w.fem||""))===nq; });
 const d=modal(`<h2>${esc(w0)} ${sayBtn(w0,"big")}</h2>
  ${words.map(w=>`<div class="pw"><b>${esc(display(w))}</b> = ${esc(w.es)} <small>${esc(w.pos||"")}${w.g?` · ${w.g==="m"?"masc.":"fem."}`:""}</small> <button class="btn sm" data-save="${esc(w.id)}">Guardar</button></div>`).join("")}
  ${forms.slice(0,4).map(x=>`<div class="pw"><a href="#/verbe/${encodeURIComponent(x.inf)}"><b>${esc(x.inf)}</b></a> (${esc(VERB[x.inf].es)}) · ${TENSE[x.tense].name}${x.p>=0&&!TENSE[x.tense].single?" · "+PERS_LABEL[x.p]:""}<br>${segHTML(conjugate(x.inf,x.tense)[x.p])} <button class="btn sm" data-fav="${esc(x.inf)}">Guardar verbo</button></div>`).join("")}
  ${infs.map(x=>`<div class="pw"><a href="#/verbe/${encodeURIComponent(x.inf)}"><b>${esc(x.inf)}</b></a> = ${esc(VERB[x.inf].es)} (infinitivo)</div>`).join("")}
  ${!words.length&&!forms.length&&!infs.length?`<p class="muted">Esta palabra todavía no está en el diccionario de la app.</p><form class="form" id="qa"><label>Agregar con su traducción <input name="es" placeholder="traducción" required></label><button class="btn">Agregar a «Mis palabras»</button></form>`:""}`);
 d.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{ const L=state().lists; (L["Lecture"]=L["Lecture"]||[]); if(!L["Lecture"].includes(b.dataset.save))L["Lecture"].push(b.dataset.save); save(); toast("Guardada en la lista «Lecture»"); });
 d.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{ const f=state().fav; if(!f.includes("v:"+b.dataset.fav))f.push("v:"+b.dataset.fav); save(); toast("Verbo guardado en favoritos"); });
 const qa=d.querySelector("#qa"); if(qa) qa.onsubmit=e=>{ e.preventDefault(); state().custom.push({id:"user:"+Date.now(),fr:clean,es:qa.es.value.trim(),g:"",lvl:"A1",pos:"",img:""}); save(); toast("Agregada"); d.close(); };
}

/* ---------- Compréhension orale ---------- */
const PRON=[
 ["Vocales nasales","La vocal suena por la nariz y la n / m no se pronuncia: an/en [ɑ̃], on [ɔ̃], in/ain/ein [ɛ̃], un [œ̃].",["vent","vin","bon","pain","un"]],
 ["U y OU","u [y]: labios como para «u» pero diciendo «i» (tu, rue). ou [u]: como la u española (tout, roue).",["tu","tout","rue","roue","vu","vous"]],
 ["É, È y E","é [e] cerrada (parlé), è / ai [ɛ] abierta (père, parlais), e [ə] débil o muda (le, je).",["été","père","je","les","parlais"]],
 ["Liaison","Una consonante final muda se pronuncia delante de vocal: les‿amis [lezami], vous‿avez, ils‿ont (≠ ils sont).",["les amis","vous avez","ils ont","ils sont"]],
 ["Enchaînement","La consonante final pronunciada se une a la vocal siguiente: il‿a, avec‿elle, une‿amie.",["il a","avec elle","une amie"]],
 ["Letras finales mudas","En general no se pronuncian -e, -s, -t, -d, -x, -z, -ent (verbal): ils parlent = il parle.",["il parle","ils parlent","petit","grand","nez"]],
 ["Pronunciación de las conjugaciones","je parle / tu parles / il parle / ils parlent suenan igual; je parlais / il parlait / ils parlaient también. Cambian nous y vous.",["je parle","nous parlons","je parlais","je parlerai","je parlerais"]]
];
export function oral(root){
 const S=state().settings;
 root.innerHTML=`<h1>Compréhension orale</h1>
 <label class="inline">Velocidad de la voz <input type="range" id="rate" min="0.5" max="1.3" step="0.05" value="${S.rate}"> <b id="rv">${S.rate}×</b></label>
 <div class="games">
  <a class="game" href="#/oral/dictee"><b>Dictados</b><small>Escuchá y escribí la frase completa.</small></a>
  <a class="game" href="#/oral/sons"><b>Identificar sonidos</b><small>Pares mínimos: u/ou, é/è, nasales…</small></a>
  <a class="game" href="#/oral/mots"><b>Escuchar y elegir</b><small>Oí una palabra y elegí cuál es.</small></a>
  <a class="game" href="#/oral/shadow"><b>Repetir y shadowing</b><small>Escuchá, repetí en voz alta y comparalo.</small></a>
 </div>
 <h2>Pronunciación</h2><section class="grid2">${PRON.map(([h,d,ex])=>`<div class="card"><h3>${h}</h3><p>${esc(d)}</p><p>${ex.map(x=>`<span class="pill">${esc(x)} ${sayBtn(x)}</span>`).join(" ")}</p></div>`).join("")}</section>
 <p class="fine">El audio usa la voz francesa del dispositivo. La app no puntúa tu pronunciación: no hay una tecnología confiable en el navegador para medirla.</p>`;
 root.querySelector("#rate").oninput=e=>{ setSetting("rate",+e.target.value); root.querySelector("#rv").textContent=e.target.value+"×"; };
}
export function oralMode(root,m){
 const L=state().settings.level, ex="#/oral";
 if(m==="dictee") return runSession(root,{title:"Dictados",total:8,next:()=>dictationEx(L),exitHref:ex});
 if(m==="sons") return runSession(root,{title:"Identificar sonidos",total:12,next:()=>minimalEx(),exitHref:ex});
 if(m==="mots") return runSession(root,{title:"Escuchar y elegir",total:10,next:()=>VO.audio({}),exitHref:ex});
 if(m==="shadow") return shadow(root);
}
function shadow(root){
 const L=state().settings.level, items=[...DICTATIONS.filter(d=>lvlOk(d[0],L)).map(d=>d[1]),...SCENES.filter(s=>lvlOk(s.lvl,L)).flatMap(s=>s.lines.map(l=>l[0]))];
 let s=pick(items); const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const draw=()=>{ root.innerHTML=`<div class="runner"><div class="run-top"><a class="back" href="#/oral">← Salir</a><b>Shadowing</b><span></span></div><div class="ex">
  <p class="muted">1. Escuchá · 2. Repetí en voz alta al mismo tiempo (shadowing) · 3. Repetí solo.</p><p class="big-sent">${esc(s)}</p>
  <div class="row-btns">${sayBtn(s,"big")}<button class="say slow" data-say="${esc(s)}" data-rate="0.6">🐢 lento</button>${SR?`<button class="btn" id="rec">🎤 Grabar y transcribir</button>`:""}<button class="btn primary" id="nx">Otra frase</button></div>
  <div id="out"></div>
  <p class="fine">${SR?"La transcripción muestra lo que el reconocimiento de voz entendió: no es una evaluación fonética de tu pronunciación.":"Este navegador no ofrece reconocimiento de voz; podés practicar igual repitiendo en voz alta."}</p></div></div>`;
  root.querySelector("#nx").onclick=()=>{ s=pick(items); draw(); };
  const rb=root.querySelector("#rec"); if(rb) rb.onclick=()=>{ const r=new SR(); r.lang="fr-FR"; r.interimResults=false; rb.textContent="🎤 Escuchando…"; r.onresult=e=>{ const t=e.results[0][0].transcript; root.querySelector("#out").innerHTML=`<p>Transcripción: <b>${esc(t)}</b></p>${diffCheck(s,t).msg}`; }; r.onend=()=>{ rb.textContent="🎤 Grabar y transcribir"; }; r.onerror=e=>{ root.querySelector("#out").innerHTML=`<p class="warn">No se pudo usar el micrófono (${esc(e.error)}).</p>`; }; r.start(); }; };
 draw();
}

/* ---------- Conversation ---------- */
export function conversation(root){
 root.innerHTML=`<h1>Conversation</h1><p class="lead">Situaciones reales: escuchá el diálogo, practicá un rol y construí las frases clave.</p>
 <div class="readings">${SCENES.map(s=>`<a class="reading" href="#/scene/${s.id}">${lvlTag(s.lvl)}<b>${esc(s.title)}</b><small>${s.lines.length} réplicas</small></a>`).join("")}</div>
 <section class="card blocked"><h2>Tutor con IA · bloqueado por ahora</h2><p>Un tutor que converse, corrija y explique en español necesita un servidor propio que guarde la clave de la API (no puede ir en la página porque quedaría expuesta). Cuando haya ese servidor, se conecta acá. Mientras tanto, nada en esta sección simula un tutor.</p></section>`;
}
export function scene(root,id){
 const sc=SCENES.find(s=>s.id===id); if(!sc){ root.innerHTML="No encontrada"; return; }
 root.innerHTML=`<a class="back" href="#/conversation">← Situaciones</a><h1>${esc(sc.title)}</h1>
 <div class="row-btns"><label class="inline"><input type="checkbox" id="tr" checked> Mostrar español</label><button class="btn" id="all">▶ Escuchar todo</button></div>
 <div class="dialog">${sc.lines.map(([fr,es],i)=>`<div class="line ${i%2?"b":"a"}"><span class="who">${i%2?"B":"A"}</span><div><p>${esc(fr)} ${sayBtn(fr)}</p><small class="es-l">${esc(es)}</small></div></div>`).join("")}</div>
 <div class="row-btns"><button class="btn primary" id="role">Practicar el rol B</button><button class="btn" id="build">Construir las frases clave</button></div><div id="sx"></div>`;
 root.querySelector("#tr").onchange=e=>root.querySelectorAll(".es-l").forEach(x=>x.hidden=!e.target.checked);
 root.querySelector("#all").onclick=()=>{ let i=0; const next=()=>{ if(i>=sc.lines.length)return; const u=new SpeechSynthesisUtterance(sc.lines[i++][0]); u.lang="fr-FR"; u.rate=state().settings.rate; u.onend=next; speechSynthesis.speak(u); }; speechSynthesis.cancel(); next(); };
 root.querySelector("#build").onclick=()=>{ let i=0; runSession(root.querySelector("#sx"),{title:"Frases clave",total:sc.build.length,next:()=>orderEx(sc.build[i++],"b:"+sc.id),exitHref:location.hash}); };
 root.querySelector("#role").onclick=()=>{ const lines=sc.lines.map((l,i)=>({l,i})).filter(x=>x.i%2===1); let k=0;
  runSession(root.querySelector("#sx"),{title:"Rol B",total:lines.length,exitHref:location.hash,next:()=>{ const {l,i}=lines[k++]; const prev=sc.lines[i-1][0];
   return {mod:"comp",key:"s:"+sc.id+":"+i,diff:2,kind:"write",label:"Tu turno",prompt:`<p class="line a"><b>A:</b> ${esc(prev)} ${sayBtn(prev)}</p><p class="muted">Respondé en francés: <i>${esc(l[1])}</i></p>`,speakOnShow:prev,keypad:true,long:true,check:v=>diffCheck(l[0],v),solution:{text:l[0]}}; }}); };
}

/* ---------- Révision intelligente ---------- */
export function revision(root){
 const due=dueKeys(), by={v:0,p:0,w:0,g:0,o:0}; due.forEach(k=>{ const t=k[0]; if(by[t]!=null)by[t]++; else by.o++; });
 const weak=weakPatterns().slice(0,8);
 root.innerHTML=`<h1>Révision intelligente</h1><p class="lead">Repetición espaciada (FSRS): cada palabra, verbo, patrón y regla vuelve justo antes de que se te olvide.</p>
 <section class="stats"><div class="stat"><b>${due.length}</b><small>repasos pendientes</small></div><div class="stat"><b>${by.v}</b><small>verbos × tiempo</small></div><div class="stat"><b>${by.w}</b><small>palabras</small></div><div class="stat"><b>${by.g}</b><small>reglas</small></div></section>
 ${due.length?`<button class="btn primary big" id="go">Repasar ahora (${Math.min(20,due.length)})</button>`:`<p class="callout">No hay repasos vencidos. 🎉 Podés aprender algo nuevo con <a href="#/sesion/10">una sesión</a>.</p>`}
 <h2>Patrones con errores</h2>${weak.length?`<div class="vlist">${weak.map(w=>`<a class="vrow" href="#/verbes/exos?fams=${encodeURIComponent(w.fam)}&tenses=${w.t}&mode=conj"><b>${FAM[w.fam].name}</b><span>${TENSE[w.t].name}</span><small>${Object.entries(w.types).map(([k,n])=>`${ERR_LABEL[k]||k} × ${n}`).join(", ")}</small></a>`).join("")}</div><p class="fine">Al practicar un patrón con errores, la app elige otros verbos de la misma familia para comprobar que entendiste la regla y no solo ese verbo.</p>`:`<p class="muted">Sin patrones problemáticos por ahora.</p>`}`;
 const go=root.querySelector("#go"); if(go) go.onclick=()=>{ const keys=due.slice(0,20); let i=0;
  runSession(root,{title:"Repaso",total:keys.length,exitHref:"#/revision",next:()=>exFromKey(keys[i++])}); };
}
export function exFromKey(k){
 const F=defaultFilter(), p=k.split(":");
 if(p[0]==="v"&&VERB[p[1]]) return V[Math.random()<.7?"conj":"table"]({...F,verbs:[p[1]],tenses:[p[2]]});
 if(p[0]==="p"){ return V.conj({...F,fams:[p[1]],tenses:[p[2]]}); }
 if(p[0]==="w"){ const id=k.slice(2).replace(/:(r|p|g)$/,""); const w=wordById(id); if(w){ const m=k.endsWith(":p")?"es2fr":k.endsWith(":g")&&w.def?"article":pick(["fr2es","audio"]); return VO[m]({ids:[id]}); } }
 if(p[0]==="g"){ const L=LESSONS.find(l=>l.id===p[1]); if(L) return grammarEx(L); }
 if(p[0]==="a"&&VERB[p[1]]) return V.aux({...F,verbs:[p[1]]});
 if(p[0]==="f") return V.pattern({...F,fams:[p[1]]});
 return compEx(state().settings.level);
}

/* ---------- Diagnóstico inicial (opcional) ---------- */
export function diagnostic(root){
 const items=[]; const lv={A1:{n:0,ok:0},A2:{n:0,ok:0},B1:{n:0,ok:0}};
 for(const L of ["A1","A2","B1"]){
  const F={...defaultFilter(),lvl:L,tenses:Object.keys(TENSE).filter(t=>TENSE[t].lvl===L)};
  const gl=LESSONS.filter(l=>l.lvl===L);
  items.push(...[V.conj(F),V.conj(F),VO.fr2es({lvl:L}),VO.es2fr({lvl:L}),gl.length?grammarEx(pick(gl)):VO.article({lvl:L}),compEx(L)].map(e=>({...e,dlvl:L})));
 }
 let i=0;
 root.innerHTML=`<div id="dg"></div>`;
 runSession(root.querySelector("#dg"),{title:"Diagnóstico inicial (18 preguntas)",total:items.length,exitHref:"#/",next:st=>{ if(i>0){ const prev=items[i-1], last=st.items[st.items.length-1]; lv[prev.dlvl].n++; if(last&&last.res>0)lv[prev.dlvl].ok++; } return items[i++]; },
  onEnd:st=>{ const prev=items[items.length-1], last=st.items[st.items.length-1]; lv[prev.dlvl].n++; if(last.res>0)lv[prev.dlvl].ok++;
   let level="A1"; if(lv.A1.ok/lv.A1.n>=.7){ level="A2"; if(lv.A2.ok/lv.A2.n>=.7){ level="B1"; } }
   setSetting("level",level); state().diag={t:Date.now(),lv,level}; save();
   return `<p>Resultado por nivel: A1 ${lv.A1.ok}/${lv.A1.n} · A2 ${lv.A2.ok}/${lv.A2.n} · B1 ${lv.B1.ok}/${lv.B1.n}.</p><p class="callout">Nivel de trabajo configurado: <b>${level}</b>. Es solo un punto de partida (no una certificación): el sistema se va a ajustar con tus respuestas.</p>`; }});
}
