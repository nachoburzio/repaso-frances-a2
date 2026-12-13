import { state, save, dueKeys, setSetting, record } from "../store.js";
import { V, VO, grammarEx, compEx, dictationEx, minimalEx, orderEx, readingEx, wordPool, defaultFilter, diffCheck } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, sayBtn, slowBtn, speak, shuffle, pick, sample, toast, modal, segHTML, lvlTag, icon, pageHead, empty, bar } from "../ui/dom.js";
import { spot, wordArt, hasWordArt } from "../ui/art.js";
import { READINGS, SCENES, MINIMAL, DICTATIONS } from "../data/texts.js";
import { LESSONS } from "../data/grammar.js";
import { allWords, display, wordById, lvlOk } from "../lexicon.js";
import { lookup, VERB, TENSE, PERS_LABEL, conjugate, norm, flat, FAM } from "../engine/conjugate.js";
import { weakPatterns } from "../adaptive.js";
import { ERR_LABEL } from "../engine/diagnose.js";
import { keyLabel } from "./home.js";

const best=(id,v)=>{ const r=state().records; const old=r[id]||0; if(v>old){ r[id]=v; save(); return `<p class="okw">${icon("trophy",{size:18})} Nuevo récord: ${v}</p>`; } return `<p class="muted">Tu récord: ${old}</p>`; };
/* ---------- Jeux ---------- */
const GAMES=[
 ["sprint","Verb Sprint","60 segundos para conjugar todo lo que puedas. Se pausa si cambiás de pestaña.","Conjugación rápida","60 s","bolt","verb"],
 ["error","Error Hunter","Cuatro formas de un verbo: una está mal conjugada.","Reconocer errores","10 preguntas","eye","verb"],
 ["boss","Boss Battle","15 preguntas de tiempos difíciles e irregulares. Cada acierto le baja vida al jefe; no hay vidas que perder.","Verbos y gramática avanzados","15 preguntas","trophy","verb"],
 ["memory","Memory Cards","Encontrá los pares francés–español en la menor cantidad de movimientos.","Memoria de vocabulario","6 pares","grid","vocab"],
 ["match","Word Match","Asociá cinco palabras con su traducción.","Reconocimiento","5 rondas","swap","vocab"],
 ["hangman","Hangman","Adiviná la palabra letra por letra, con la traducción como pista.","Ortografía","1 palabra","pen","vocab"],
 ["image","Image Quiz","Mirá la ilustración y elegí la palabra.","Vocabulario visual","10 preguntas","eye","vocab"],
 ["listening","Listening Challenge","Escuchá y elegí lo que oíste: palabras y pares mínimos.","Comprensión auditiva","10 preguntas","oral","vocab"],
 ["translation","Translation Challenge","Del español al francés, escribiendo.","Producción","10 preguntas","conv","vocab"],
 ["builder","Sentence Builder","Ordená las palabras para formar la frase.","Sintaxis","10 frases","list","mix"],
 ["grammar","Grammar Challenge","Reglas mezcladas de tu nivel.","Gramática","10 preguntas","gram","mix"],
 ["daily","Daily Challenge","10 desafíos iguales para todo el día.","Mezcla","10 preguntas","calendar","mix"],
 ["survival","Survival Mode","Todo mezclado hasta que pierdas las tres vidas. Opcional, para cuando querés presión.","Mezcla","sin límite","heart","mix"]
];
const GCAT=[["verb","Verbos","var(--m-verb)"],["vocab","Vocabulario","var(--m-vocab)"],["mix","Mezcla","var(--m-gram)"]];
export function jeux(root){
 const R=state().records;
 root.innerHTML=`<div class="ph-art"><div><h1>Jeux</h1><p class="lede">Los juegos usan tus verbos, tu vocabulario y tus reglas, y cuentan para el repaso espaciado. Los puntos salen solo de respuestas correctas; cada juego guarda tu récord.</p></div>${spot("games")}</div>
 ${GCAT.map(([c,n,col])=>`<section class="game-cat"><h2 style="margin-bottom:4px">${n}</h2><div class="game-list">${GAMES.filter(g=>g[6]===c).map(([id,name,d,skill,dur,ic])=>`<a class="game" href="#/jeu/${id}" style="--c:${col}"><span class="row-ic">${icon(ic)}</span><span><b>${name}</b><small>${skill} · ${dur}</small></span><span class="rec">${R[id]?`récord<br><b class="num" style="font-size:15px;color:var(--ink)">${R[id]}</b>`:""}</span></a>`).join("")}</div></section>`).join("")}
 <p class="def" style="margin-top:32px">Pendientes: Crossword y Word Search (necesitan un generador de grillas confiable).</p>`;
}
export function jeu(root,id,q={}){
 const g=GAMES.find(x=>x[0]===id); if(!g){ root.innerHTML=empty("games","Juego no encontrado","",`<a class="btn" href="#/jeux">Volver</a>`); return; }
 const [,name,d,skill,dur,ic,cat]=g, R=state().records;
 root.innerHTML=`<a class="crumb" href="#/jeux">${icon("back",{size:16})}Juegos</a>
 <div class="preview"><div><p class="eyebrow">${GCAT.find(c=>c[0]===cat)[1]}</p><h1>${name}</h1><p class="lede">${esc(d)}</p>
  <dl><dt>Habilidad</dt><dd>${skill}</dd><dt>Duración</dt><dd>${dur}</dd><dt>Tu récord</dt><dd>${R[id]?R[id]:"todavía no jugaste"}</dd>${id==="sprint"?`<dt>Modo</dt><dd><label class="inline-field" style="font-weight:500"><input type="checkbox" id="untimed"> Sin reloj (10 preguntas, sin presión)</label></dd>`:""}</dl>
  <button class="btn btn-primary btn-lg" id="start">${icon("play",{size:18})} Jugar</button></div>${spot(cat==="verb"?"verb":cat==="vocab"?"vocab":"games")}</div>`;
 root.querySelector("#start").onclick=()=>start(root,id,root.querySelector("#untimed")?.checked);
}
function start(root,id,untimed){
 const L=state().settings.level, F=defaultFilter(), ex="#/jeu/"+id;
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
  case "sprint": return untimed?runSession(root,{title:"Verb Sprint · sin reloj",total:10,next:()=>V.conj(F),exitHref:ex}):runSession(root,{title:"Verb Sprint",timed:60,next:()=>V.conj(F),exitHref:ex,onEnd:st=>best("sprint",st.ok)});
  case "survival": return runSession(root,{title:"Survival Mode",lives:3,next:()=>pick([()=>V.mixed(F),()=>VO[pick(["fr2es","es2fr","article","audio"])]({}),()=>grammarEx(pick(LESSONS.filter(l=>lvlOk(l.lvl,L))))])(),exitHref:ex,onEnd:st=>best("survival",st.ok)});
  case "boss": { const HF={...F,tenses:F.tenses.length>4?F.tenses.slice(-5):F.tenses,irregular:true};
   return runSession(root,{title:"Boss Battle",total:15,boss:{hp:12},next:()=>pick([()=>V.conj(HF),()=>V.table(HF),()=>V.time(HF),()=>V.reverse(HF),()=>V.whichtense(HF),()=>grammarEx(pick(LESSONS.filter(l=>l.lvl!=="A1")))])(),exitHref:ex,
    onEnd:st=>`<p>${st.hp<=0?`${icon("trophy",{size:18})} Le bajaste toda la vida al jefe con ${st.n} preguntas.`:`Al jefe le quedó ${st.hp} de 12 de vida. Revisá los errores y volvé.`}</p>`+best("boss",st.ok)}); }
  case "daily": { const seed=+new Date().toISOString().slice(0,10).replace(/-/g,""); let s=seed; const rnd=()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
   const orig=Math.random; Math.random=rnd; const items=[]; const gl=LESSONS.filter(l=>lvlOk(l.lvl,L)); try{ for(let i=0;i<10;i++) items.push(i%3===0?V.conj(F):i%3===1?VO[["fr2es","es2fr","article"][i%3]]({}):grammarEx(gl[Math.floor(rnd()*gl.length)])); } finally { Math.random=orig; }
   let i=0; return runSession(root,{title:"Daily Challenge · "+new Date().toLocaleDateString("es-AR"),total:10,next:()=>items[i++],exitHref:ex,onEnd:st=>best("daily",st.ok)}); }
 }
}
function memory(root){
 const ws=sample(wordPool({}).filter(w=>w.es.length<22),6); const cards=shuffle(ws.flatMap(w=>[{id:w.id,t:display(w),fr:1},{id:w.id,t:w.es}]));
 let open=[],found=0,moves=0; const t0=Date.now();
 document.body.classList.add("focus");
 root.innerHTML=`<div class="shell"><div class="shell-top"><a class="icon-btn" href="#/jeu/memory" aria-label="Salir">${icon("x")}</a><div class="shell-title">Memory Cards</div><div class="shell-stat"><span class="num">movimientos <b id="mv">0</b></span></div></div><div class="memory" role="grid" aria-label="Cartas">${cards.map((c,i)=>`<button class="mcard" data-i="${i}" aria-label="Carta ${i+1}, boca abajo"><span${c.fr?' lang="fr"':""}>${esc(c.t)}</span></button>`).join("")}</div><div id="mres"></div></div>`;
 root.querySelector(".memory").addEventListener("click",e=>{ const b=e.target.closest(".mcard"); if(!b||b.classList.contains("up")||b.classList.contains("done")||open.length===2)return; b.classList.add("up"); const c=cards[+b.dataset.i]; b.setAttribute("aria-label",c.t); if(c.fr)speak(c.t); open.push([b,c]);
  if(open.length===2){ moves++; root.querySelector("#mv").textContent=moves; const [[b1,c1],[b2,c2]]=open;
   if(c1.id===c2.id){ b1.classList.add("done"); b2.classList.add("done"); open=[]; found++; record("w:"+c1.id+":r",2,{mod:"vocab",ms:4000,diff:1});
    if(found===ws.length){ const score=Math.max(1,30-moves); document.body.classList.remove("focus"); setTimeout(()=>{ root.querySelector("#mres").innerHTML=`<div class="ex done celebrate" style="margin-top:20px"><p class="eyebrow">Completo</p><div class="big">${moves}</div><p class="muted">movimientos · ${Math.round((Date.now()-t0)/1000)} s</p>${best("memory",score)}<div class="actions" style="justify-content:center"><button class="btn btn-primary again">Otra vez</button><a class="btn" href="#/jeux">Volver</a></div></div>`; root.querySelector(".again").onclick=()=>memory(root); },300); } }
   else setTimeout(()=>{ b1.classList.remove("up"); b2.classList.remove("up"); b1.setAttribute("aria-label","Carta boca abajo"); b2.setAttribute("aria-label","Carta boca abajo"); open=[]; },900); } });
}
function hangman(root){
 const pool=wordPool({}).filter(w=>/^[a-zàâäéèêëîïôöûùüçœ-]{4,10}$/i.test(w.fr)); const w=pick(pool); const target=w.fr.toLowerCase(), base=flat(target);
 const tried=new Set(); let errors=0; const MAX=7;
 document.body.classList.add("focus");
 const draw=()=>{ const shownW=[...target].map((ch,i)=>tried.has(base[i])||ch==="-"?ch:"_").join(" "); const won=!shownW.includes("_"), lost=errors>=MAX;
  root.innerHTML=`<div class="shell"><div class="shell-top"><a class="icon-btn" href="#/jeu/hangman" aria-label="Salir">${icon("x")}</a><div class="shell-title">Hangman</div><div class="shell-stat"><span class="hp num">${icon("heart",{size:16})} ${MAX-errors}</span></div></div>
   <div class="shell-prog"><i style="width:${(MAX-errors)/MAX*100}%;background:var(--error)"></i></div><div class="ex">
   ${hasWordArt(w.id)?`<div class="word-pic">${wordArt(w.id)}</div>`:""}<p class="muted" style="text-align:center">Pista: ${esc(w.es)}</p><div class="hang-word" lang="fr" aria-label="Palabra: ${shownW.replace(/_/g,"hueco")}">${esc(shownW)}</div>
   ${won||lost?`<div class="fb ${won?"good":"bad"}"><div class="fb-h">${icon(won?"check":"x")}${won?"Adivinaste":"Era: "+esc(display(w))}</div><div class="solution" lang="fr">${esc(display(w))} ${sayBtn(display(w))}</div>${won?best("hangman",(state().records.hangmanStreak=(state().records.hangmanStreak||0)+1)):""}<div class="fb-actions"><button class="btn btn-primary again">Otra palabra</button><a class="btn" href="#/jeux">Volver</a></div></div>`:
   `<div class="letters" role="group" aria-label="Letras">${"abcdefghijklmnopqrstuvwxyz".split("").map(l=>`<button data-l="${l}" ${tried.has(l)?"disabled":""} class="${tried.has(l)?(base.includes(l)?"good":"bad"):""}">${l}</button>`).join("")}</div>`}</div></div>`;
  if(won||lost){ document.body.classList.remove("focus"); if(lost){ state().records.hangmanStreak=0; save(); } record("w:"+w.id+":p",won?2:0,{mod:"vocab",ms:20000,diff:1}); root.querySelector(".again").onclick=()=>hangman(root); return; }
  root.querySelector(".letters").onclick=e=>{ const b=e.target.closest("[data-l]"); if(!b)return; const l=b.dataset.l; tried.add(l); if(!base.includes(l)) errors++; draw(); root.querySelector(".letters")?.querySelector(`[data-l="${l}"]`)?.focus(); }; };
 draw();
}

/* ---------- Compréhension écrite: lector interactivo ---------- */
export function lecture(root){
 const T=state().texts;
 root.innerHTML=`<div class="ph-art"><div><h1>Lecture</h1><p class="lede">Tocá cualquier palabra para ver su traducción, el infinitivo y el tiempo si es un verbo, escucharla y guardarla.</p></div>${spot("read")}</div>
 <ul class="list">${READINGS.map(r=>`<li><a class="row" href="#/lire/${r.id}"><span class="row-ic" style="color:var(--m-comp)">${icon("read")}</span><span class="row-main"><b lang="fr">${esc(r.title)}</b><small>${esc(r.type)} · ${r.q.length} preguntas de comprensión</small></span>${lvlTag(r.lvl)}${icon("chev")}</a></li>`).join("")}
 ${T.map((t,i)=>`<li><a class="row" href="#/lire/u${i}"><span class="row-ic">${icon("pen")}</span><span class="row-main"><b lang="fr">${esc(t.title)}</b><small>Texto tuyo · ${t.text.length} caracteres</small></span>${icon("chev")}</a></li>`).join("")}</ul>
 <section class="section"><h2 style="margin-bottom:12px">Agregar tu propio texto</h2><form class="form panel" id="addt"><label class="field">Título <input name="title" required></label><label class="field">Texto en francés <textarea name="text" rows="6" required lang="fr"></textarea></label><label class="field">…o un archivo .txt <input type="file" name="file" accept=".txt,text/plain"></label><div><button class="btn btn-primary">Guardar texto</button></div>
 <p class="def">PDF y OCR de documentos escaneados: pendiente. No se incluyó un extractor que no sea confiable; por ahora, copiá y pegá el texto.</p></form></section>`;
 const f=root.querySelector("#addt");
 f.file.onchange=()=>{ const file=f.file.files[0]; if(file) file.text().then(t=>{ f.text.value=t; if(!f.title.value) f.title.value=file.name.replace(/\.txt$/,""); }); };
 f.onsubmit=e=>{ e.preventDefault(); T.push({title:f.title.value.trim(),text:f.text.value.trim(),added:Date.now()}); save(); location.hash="#/lire/u"+(T.length-1); };
}
const tokenize=t=>t.split(/(\s+|[.,;:!?«»"()—–\n]+)/).filter(x=>x!=="");
export function reader(root,id){
 const r=id.startsWith("u")?{...state().texts[+id.slice(1)],id,lvl:"",q:[],mine:true}:READINGS.find(x=>x.id===id);
 if(!r||!r.text){ root.innerHTML=empty("read","Texto no encontrado","",`<a class="btn" href="#/lecture">Volver</a>`); return; }
 const saved=new Set((state().lists["Lecture"]||[]));
 root.innerHTML=`<a class="crumb" href="#/lecture">${icon("back",{size:16})}Textos</a>${pageHead({title:`<span lang="fr">${esc(r.title)}</span>`,lede:r.type?esc(r.type):"",actions:`${sayBtn(r.text,"txt","Escuchar todo")}${r.mine?`<button class="btn btn-sm btn-danger" id="del">${icon("trash",{size:16})} Borrar texto</button>`:""}`})}
 <div class="reader-layout"><article class="reader" lang="fr">${esc(r.text).split("\n").map(par=>`<p>${tokenize(par).map(tk=>/^[\p{L}'’-]+$/u.test(tk)?`<span class="tk" tabindex="0" role="button">${tk}</span>`:tk).join("")}</p>`).join("")}</article>
 <aside class="aside"><div class="panel-flat"><h3 style="margin-bottom:6px">Cómo leer</h3><p class="small muted" style="margin:0">Tocá o seleccioná con Enter cualquier palabra. Las que guardes quedan en la lista «Lecture» del diccionario.</p></div>
  ${r.q.length?`<button class="btn btn-primary btn-block" id="qs">${icon("practice",{size:18})} Preguntas de comprensión (${r.q.length})</button>`:""}
  <p class="def">Traducción por oración o párrafo: pendiente (no se usan traducciones automáticas sin verificar). La traducción por palabra sale del diccionario de la app.</p></aside></div>`;
 const open=t=>wordPopup(t.textContent);
 root.querySelector(".reader").addEventListener("click",e=>{ const t=e.target.closest(".tk"); if(t) open(t); });
 root.querySelector(".reader").addEventListener("keydown",e=>{ const t=e.target.closest(".tk"); if(t&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); open(t); } });
 const qs=root.querySelector("#qs"); if(qs) qs.onclick=()=>{ let i=0; runSession(root,{title:"Comprensión · "+r.title,total:r.q.length,next:()=>readingEx(r,i++),exitHref:location.hash}); };
 const del=root.querySelector("#del"); if(del) del.onclick=()=>{ if(confirm("¿Borrar este texto? No se puede deshacer.")){ state().texts.splice(+id.slice(1),1); save(); location.hash="#/lecture"; } };
}
export function wordPopup(raw){
 const w0=raw.replace(/’/g,"'"), clean=w0.replace(/^(l|d|j|m|t|s|n|qu|c)'/i,"").toLowerCase();
 const forms=[...new Map(lookup(clean).concat(lookup(w0)).filter(x=>x.tense!=="inf").map(x=>[x.inf+x.tense+x.p,x])).values()];
 const infs=lookup(clean).filter(x=>x.tense==="inf");
 const nq=flat(clean); const words=allWords().filter(w=>{ const f=flat(norm(w.fr)).replace(/^(le |la |les |l'|un |une )/,""); return f===nq||flat(norm(w.plural||""))===nq||flat(norm(w.fem||""))===nq; });
 const d=modal(`<h2 class="serif" lang="fr" style="font-size:28px;display:flex;gap:8px;align-items:center">${esc(w0)} ${sayBtn(w0,"lg")}</h2>
  <ul class="list" style="margin-top:12px">
  ${words.map(w=>`<li><div class="row"><span class="row-main"><b lang="fr">${esc(display(w))}</b><small>${esc(w.es)} · ${esc(w.pos||"")}${w.g?` · ${w.g==="m"?"masc.":"fem."}`:""}</small></span><button class="btn btn-sm" data-save="${esc(w.id)}">${icon("plus",{size:16})} Guardar</button></div></li>`).join("")}
  ${forms.slice(0,4).map(x=>`<li><div class="row"><span class="row-main"><b><a href="#/verbe/${encodeURIComponent(x.inf)}" lang="fr">${esc(x.inf)}</a></b><small>${esc(VERB[x.inf].es)} · ${TENSE[x.tense].name}${x.p>=0&&!TENSE[x.tense].single?" · "+PERS_LABEL[x.p]:""}</small><span class="serif" lang="fr">${segHTML(conjugate(x.inf,x.tense)[x.p])}</span></span><button class="btn btn-sm" data-fav="${esc(x.inf)}">${icon("star",{size:16})} Guardar</button></div></li>`).join("")}
  ${infs.map(x=>`<li><a class="row" href="#/verbe/${encodeURIComponent(x.inf)}"><span class="row-main"><b lang="fr">${esc(x.inf)}</b><small>${esc(VERB[x.inf].es)} (infinitivo)</small></span>${icon("chev")}</a></li>`).join("")}</ul>
  ${!words.length&&!forms.length&&!infs.length?`<p class="muted">Esta palabra todavía no está en el diccionario de la app.</p><form class="form" id="qa"><label class="field">Agregala con su traducción <input name="es" placeholder="traducción" required></label><div><button class="btn">${icon("plus",{size:18})} Agregar a «Mis palabras»</button></div></form>`:""}`,{label:w0});
 d.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{ const L=state().lists; (L["Lecture"]=L["Lecture"]||[]); if(!L["Lecture"].includes(b.dataset.save))L["Lecture"].push(b.dataset.save); save(); toast("Guardada en la lista «Lecture»"); b.disabled=true; });
 d.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{ const f=state().fav; if(!f.includes("v:"+b.dataset.fav))f.push("v:"+b.dataset.fav); save(); toast("Verbo guardado en favoritos"); b.disabled=true; });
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
 root.innerHTML=`<div class="ph-art"><div><h1>Oral</h1><p class="lede">Escuchar, distinguir sonidos y repetir. El audio usa la voz francesa del dispositivo.</p>
  <label class="inline-field" style="margin-top:12px">Velocidad <input type="range" id="rate" min="0.5" max="1.3" step="0.05" value="${S.rate}" aria-describedby="rv"> <b id="rv" class="num">${S.rate}×</b></label></div>${spot("oral")}</div>
 <ul class="list">
  <li><a class="row" href="#/oral/dictee"><span class="row-ic">${icon("pen")}</span><span class="row-main"><b>Dictados</b><small>Escuchá y escribí la frase completa</small></span>${icon("chev")}</a></li>
  <li><a class="row" href="#/oral/sons"><span class="row-ic">${icon("oral")}</span><span class="row-main"><b>Identificar sonidos</b><small>Pares mínimos: u/ou, é/è, nasales…</small></span>${icon("chev")}</a></li>
  <li><a class="row" href="#/oral/mots"><span class="row-ic">${icon("speaker")}</span><span class="row-main"><b>Escuchar y elegir</b><small>Oí una palabra y elegí cuál es</small></span>${icon("chev")}</a></li>
  <li><a class="row" href="#/oral/shadow"><span class="row-ic">${icon("mic")}</span><span class="row-main"><b>Repetir y shadowing</b><small>Escuchá, repetí en voz alta y comparalo</small></span>${icon("chev")}</a></li></ul>
 <section class="section"><div class="section-head"><h2>Pronunciación</h2></div><div class="pron">${PRON.map(([h,d,ex])=>`<div class="pron-item"><div><h3>${h}</h3><p>${esc(d)}</p></div><div class="say-chips">${ex.map(x=>`<button class="chip" data-say="${esc(x)}" lang="fr">${icon("speaker",{size:16})} ${esc(x)}</button>`).join("")}</div></div>`).join("")}</div></section>
 <p class="def">La app no puntúa tu pronunciación: no hay una tecnología confiable en el navegador para medirla.</p>`;
 root.querySelector("#rate").oninput=e=>{ setSetting("rate",+e.target.value); root.querySelector("#rv").textContent=e.target.value+"×"; };
}
export function oralMode(root,m){
 const L=state().settings.level, ex="#/oral";
 if(m==="dictee") return runSession(root,{title:"Dictados",total:8,next:()=>dictationEx(L),exitHref:ex});
 if(m==="sons") return runSession(root,{title:"Identificar sonidos",total:12,next:()=>minimalEx(),exitHref:ex});
 if(m==="mots") return runSession(root,{title:"Escuchar y elegir",total:10,next:()=>VO.audio({}),exitHref:ex});
 if(m==="shadow") return shadow(root);
 root.innerHTML=empty("oral","Modo no encontrado","",`<a class="btn" href="#/oral">Volver</a>`);
}
function shadow(root){
 const L=state().settings.level, items=[...DICTATIONS.filter(d=>lvlOk(d[0],L)).map(d=>d[1]),...SCENES.filter(s=>lvlOk(s.lvl,L)).flatMap(s=>s.lines.map(l=>l[0]))];
 let s=pick(items); const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 document.body.classList.add("focus");
 const draw=()=>{ root.innerHTML=`<div class="shell"><div class="shell-top"><a class="icon-btn" href="#/oral" aria-label="Salir">${icon("x")}</a><div class="shell-title">Shadowing</div><div></div></div><div class="ex">
  <ol class="small muted" style="padding-left:20px"><li>Escuchá.</li><li>Repetí en voz alta al mismo tiempo (shadowing).</li><li>Repetí solo.</li></ol><p class="big-sent" lang="fr">${esc(s)}</p>
  <div class="actions">${sayBtn(s,"lg")}${slowBtn(s)}${SR?`<button class="btn" id="rec">${icon("mic",{size:18})} Grabar y transcribir</button>`:""}<button class="btn btn-primary" id="nx">Otra frase ${icon("chev",{size:18})}</button></div>
  <div id="out" aria-live="polite"></div>
  <p class="def">${SR?"La transcripción muestra lo que el reconocimiento de voz entendió: no es una evaluación fonética de tu pronunciación.":"Este navegador no ofrece reconocimiento de voz; podés practicar igual repitiendo en voz alta."}</p></div></div>`;
  root.querySelector("#nx").onclick=()=>{ s=pick(items); draw(); };
  const rb=root.querySelector("#rec"); if(rb) rb.onclick=()=>{ const r=new SR(); r.lang="fr-FR"; r.interimResults=false; rb.innerHTML=`${icon("mic",{size:18})} Escuchando…`; r.onresult=e=>{ const t=e.results[0][0].transcript; root.querySelector("#out").innerHTML=`<p>Transcripción: <b lang="fr">${esc(t)}</b></p>${diffCheck(s,t).msg}`; }; r.onend=()=>{ rb.innerHTML=`${icon("mic",{size:18})} Grabar y transcribir`; }; r.onerror=e=>{ root.querySelector("#out").innerHTML=`<p class="kow">No se pudo usar el micrófono (${esc(e.error)}).</p>`; }; r.start(); }; };
 draw();
}

/* ---------- Conversation ---------- */
export function conversation(root){
 root.innerHTML=`<div class="ph-art"><div><h1>Conversation</h1><p class="lede">Situaciones reales: escuchá el diálogo, practicá un rol y construí las frases clave.</p></div>${spot("conv")}</div>
 <ul class="list">${SCENES.map(s=>`<li><a class="row" href="#/scene/${s.id}"><span class="row-ic" style="color:var(--m-comp)">${icon("conv")}</span><span class="row-main"><b>${esc(s.title)}</b><small>${s.lines.length} réplicas · ${s.build.length} frases clave</small></span>${lvlTag(s.lvl)}${icon("chev")}</a></li>`).join("")}</ul>
 <section class="section"><div class="empty">${spot("lock")}<div><h3>Tutor con IA: bloqueado por ahora</h3><p>Un tutor que converse, corrija y explique necesita un servidor propio que guarde la clave de la API (en la página quedaría expuesta). Cuando exista ese servidor, se conecta acá. Mientras tanto, nada en esta sección simula un tutor.</p></div></div></section>`;
}
export function scene(root,id){
 const sc=SCENES.find(s=>s.id===id); if(!sc){ root.innerHTML=empty("conv","Situación no encontrada","",`<a class="btn" href="#/conversation">Volver</a>`); return; }
 root.innerHTML=`<a class="crumb" href="#/conversation">${icon("back",{size:16})}Situaciones</a>${pageHead({title:esc(sc.title),actions:`<label class="inline-field"><input type="checkbox" id="tr" checked> Mostrar español</label><button class="btn" id="all">${icon("play",{size:18})} Escuchar todo</button>`})}
 <div class="dialog">${sc.lines.map(([fr,es],i)=>`<div class="line ${i%2?"b":"a"}"><span class="who" aria-label="Persona ${i%2?"B":"A"}">${i%2?"B":"A"}</span><div><p lang="fr">${esc(fr)} ${sayBtn(fr)}</p><small class="es-l">${esc(es)}</small></div></div>`).join("")}</div>
 <div class="actions" style="margin-top:24px"><button class="btn btn-primary" id="role">${icon("conv",{size:18})} Practicar el rol B</button><button class="btn" id="build">${icon("list",{size:18})} Construir las frases clave</button></div>`;
 root.querySelector("#tr").onchange=e=>root.querySelectorAll(".es-l").forEach(x=>x.hidden=!e.target.checked);
 root.querySelector("#all").onclick=()=>{ if(!("speechSynthesis" in window)) return toast("Este navegador no tiene síntesis de voz."); let i=0; const next=()=>{ if(i>=sc.lines.length)return; const u=new SpeechSynthesisUtterance(sc.lines[i++][0]); u.lang="fr-FR"; u.rate=state().settings.rate; u.onend=next; speechSynthesis.speak(u); }; speechSynthesis.cancel(); next(); };
 const back="#/scene/"+sc.id;
 root.querySelector("#build").onclick=()=>{ let i=0; runSession(root,{title:"Frases clave · "+sc.title,total:sc.build.length,next:()=>orderEx(sc.build[i++],"b:"+sc.id),exitHref:back}); };
 root.querySelector("#role").onclick=()=>{ const lines=sc.lines.map((l,i)=>({l,i})).filter(x=>x.i%2===1); let k=0;
  runSession(root,{title:"Rol B · "+sc.title,total:lines.length,exitHref:back,next:()=>{ const {l,i}=lines[k++]; const prev=sc.lines[i-1][0];
   return {mod:"comp",key:"s:"+sc.id+":"+i,diff:2,kind:"write",label:"Tu turno",prompt:`<div class="line a" style="margin-bottom:12px"><span class="who">A</span><div><p lang="fr">${esc(prev)} ${sayBtn(prev)}</p></div></div><p class="muted">Respondé en francés: <i>${esc(l[1])}</i></p>`,speakOnShow:prev,keypad:true,long:true,check:v=>diffCheck(l[0],v),solution:{text:l[0]}}; }}); };
}

/* ---------- Repaso ---------- */
export function revision(root){
 const due=dueKeys(), by={v:0,w:0,g:0,o:0}; due.forEach(k=>{ const t=k[0]; if(t==="v"||t==="p"||t==="a"||t==="f")by.v++; else if(by[t]!=null)by[t]++; else by.o++; });
 const weak=weakPatterns().slice(0,8);
 const C=state().cards, soon=Object.entries(C).filter(([,c])=>c.due>Date.now()&&c.due<Date.now()+864e5).length;
 root.innerHTML=`<div class="ph-art"><div><h1>Repaso</h1><p class="lede">Repetición espaciada (FSRS): cada palabra, verbo, patrón y regla vuelve justo antes de que se te olvide.</p>
  ${due.length?`<button class="btn btn-primary btn-lg" id="go" style="margin-top:12px">${icon("play",{size:18})} Repasar ahora · ${Math.min(20,due.length)}</button>`:""}</div>${spot(due.length?"review":"done")}</div>
 <div class="stat-strip" style="margin-bottom:32px"><div><b class="num">${due.length}</b><small>vencidos</small></div><div><b class="num">${by.v}</b><small>de verbos</small></div><div><b class="num">${by.w}</b><small>de vocabulario</small></div><div><b class="num">${by.g}</b><small>de gramática</small></div><div><b class="num">${soon}</b><small>vencen en las próximas 24 h</small></div></div>
 ${due.length?`<h2 style="margin-bottom:12px">En la cola</h2><ul class="list">${due.slice(0,12).map(k=>{ const L=keyLabel(k); return `<li><div class="row"><span class="row-main"><b lang="fr">${esc(L.t)}</b><small>${esc(L.s)}</small></span><span class="st st-due">vencido</span></div></li>`; }).join("")}${due.length>12?`<li><div class="row"><span class="row-main muted">y ${due.length-12} más</span></div></li>`:""}</ul>`
  :empty("done","Nada vencido","Podés aprender algo nuevo con una sesión corta.",`<a class="btn btn-primary" href="#/sesion/10">Sesión de 10 min</a>`)}
 <section class="section"><div class="section-head"><h2>Patrones con errores</h2></div>${weak.length?`<ul class="list">${weak.map(w=>`<li><a class="row" href="#/verbes/exos?fams=${encodeURIComponent(w.fam)}&tenses=${w.t}&mode=conj"><span class="row-main"><b>${FAM[w.fam].name} · ${TENSE[w.t].name}</b><small>${Object.entries(w.types).map(([k,n])=>`${ERR_LABEL[k]||k} × ${n}`).join(", ")}</small></span><span class="small muted">practicar</span>${icon("chev")}</a></li>`).join("")}</ul><p class="def">Al practicar un patrón con errores, la app elige otros verbos de la misma familia para comprobar que entendiste la regla y no solo ese verbo.</p>`:`<p class="muted">Sin patrones problemáticos por ahora.</p>`}</section>`;
 const go=root.querySelector("#go"); if(go) go.onclick=()=>{ const keys=due.slice(0,20); let i=0;
  runSession(root,{title:"Repaso",total:keys.length,exitHref:"#/revision",next:()=>exFromKey(keys[i++])}); };
}
export function exFromKey(k){
 const F=defaultFilter(), p=k.split(":");
 if(p[0]==="v"&&VERB[p[1]]) return V[Math.random()<.7?"conj":"table"]({...F,verbs:[p[1]],tenses:[p[2]]});
 if(p[0]==="p"){ return V.conj({...F,tiers:null,fams:[p[1]],tenses:[p[2]]}); }
 if(p[0]==="w"){ const id=k.slice(2).replace(/:(r|p|g)$/,""); const w=wordById(id); if(w){ const m=k.endsWith(":p")?"es2fr":k.endsWith(":g")&&w.def?"article":pick(["fr2es","audio"]); return VO[m]({ids:[id]}); } }
 if(p[0]==="g"){ const L=LESSONS.find(l=>l.id===p[1]); if(L) return grammarEx(L); }
 if(p[0]==="a"&&VERB[p[1]]) return V.aux({...F,verbs:[p[1]]});
 if(p[0]==="f") return V.pattern({...F,tiers:null,fams:[p[1]]});
 return compEx(state().settings.level);
}

/* ---------- Diagnóstico inicial (opcional) ---------- */
export function diagnostic(root){
 const items=[]; const lv={A1:{n:0,ok:0},A2:{n:0,ok:0},B1:{n:0,ok:0}};
 for(const L of ["A1","A2","B1"]){
  const F={...defaultFilter(),tiers:null,lvl:L,tenses:Object.keys(TENSE).filter(t=>TENSE[t].lvl===L)};
  const gl=LESSONS.filter(l=>l.lvl===L);
  items.push(...[V.conj(F),V.conj(F),VO.fr2es({lvl:L}),VO.es2fr({lvl:L}),gl.length?grammarEx(pick(gl)):VO.article({lvl:L}),compEx(L)].map(e=>({...e,dlvl:L})));
 }
 let i=0;
 runSession(root,{title:"Diagnóstico inicial · 18 preguntas",total:items.length,exitHref:"#/",next:st=>{ if(i>0){ const prev=items[i-1], last=st.items[st.items.length-1]; lv[prev.dlvl].n++; if(last&&last.res>0)lv[prev.dlvl].ok++; } return items[i++]; },
  onEnd:st=>{ const prev=items[items.length-1], last=st.items[st.items.length-1]; lv[prev.dlvl].n++; if(last&&last.res>0)lv[prev.dlvl].ok++;
   let level="A1"; if(lv.A1.ok/lv.A1.n>=.7){ level="A2"; if(lv.A2.ok/lv.A2.n>=.7){ level="B1"; } }
   setSetting("level",level); state().diag={t:Date.now(),lv,level}; save();
   return `<p>Resultado por nivel: A1 ${lv.A1.ok}/${lv.A1.n} · A2 ${lv.A2.ok}/${lv.A2.n} · B1 ${lv.B1.ok}/${lv.B1.n}.</p><div class="callout">${icon("info")}<p>Nivel de trabajo configurado: <b>${level}</b>. Es solo un punto de partida (no una certificación): el sistema se ajusta con tus respuestas.</p></div>`; }});
}
