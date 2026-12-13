import { LESSONS, GRAMMAR_GROUPS, PENDING_GRAMMAR } from "../data/grammar.js";
import { grammarEx } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { statusOf, masteryOf } from "../store.js";
import { esc, sayBtn, bar, lvlTag, STATUS_CLASS } from "../ui/dom.js";
import { STATUS_LABEL } from "../engine/srs.js";
import { TENSE } from "../engine/conjugate.js";

export function grammar(root){
 root.innerHTML=`<h1>Grammaire</h1><p class="lead">Cada regla: explicación, cuándo sí y cuándo no, tabla, ejemplos, comparación, excepciones, errores típicos, truco, ejercicios guiados, ejercicios sin ayuda y evaluación.</p>
 <div class="row-btns"><a class="btn" href="#/grammaire/compare">Comparaciones de reglas que se confunden</a><a class="btn" href="#/grammaire/phrase">Analizar una oración (colores)</a></div>
 ${GRAMMAR_GROUPS.map(([g,n])=>`<h2>${n}</h2><div class="lessons">${LESSONS.filter(l=>l.grp===g).map(l=>{ const s=statusOf("g:"+l.id);
  return `<a class="lesson" href="#/lecon/${l.id}">${lvlTag(l.lvl)}<b>${esc(l.title)}</b><span class="st ${STATUS_CLASS[s]}">${STATUS_LABEL[s]}</span>${bar(masteryOf("g:"+l.id))}</a>`; }).join("")}</div>`).join("")}
 <p class="fine">Próximas lecciones: ${PENDING_GRAMMAR.join(" · ")}. Los tiempos verbales están en <a href="#/verbes">Verbes</a>.</p>`;
}
const list=a=>a&&a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
export function lesson(root,id){
 const L=LESSONS.find(l=>l.id===id); if(!L){ root.innerHTML="Lección no encontrada"; return; }
 const T=L.table;
 root.innerHTML=`<a class="back" href="#/grammaire">← Grammaire</a><h1>${esc(L.title)}</h1><p class="tags">${lvlTag(L.lvl)}${L.ref?L.ref.map(t=>`<a class="pill" href="#/temps/${t}">${TENSE[t].name} →</a>`).join(""):""}</p>
 <ol class="lsteps">
  <li><h3>Explicación</h3><p>${esc(L.explain)}</p></li>
  <li class="two"><div><h3>Cuándo se usa</h3>${list(L.when)}</div><div><h3>Cuándo no</h3>${list(L.whenNot)||"<p class='muted'>—</p>"}</div></li>
  <li><h3>Estructura</h3><p class="formula">${esc(L.structure)}</p></li>
  <li><h3>Tabla de referencia</h3><div class="scroll"><table class="cmp"><thead><tr>${T.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${T.rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></li>
  <li><h3>Ejemplos</h3>${L.examples.map(([fr,es])=>`<p class="sent">${esc(fr)} ${sayBtn(fr)}<br><small>${esc(es)}</small></p>`).join("")}</li>
  ${L.id==="cod-coi"?`<li><h3>Transformación paso a paso</h3>${transformWidget()}</li>`:""}
  <li><h3>Comparación</h3><p>${esc(L.compare)}</p></li>
  <li class="two"><div><h3>Excepciones</h3>${list(L.exceptions)}</div><div><h3>Errores frecuentes</h3>${list(L.errors)}</div></li>
  <li><h3>Truco</h3><p class="callout">💡 ${esc(L.trick)}</p></li>
 </ol>
 <div class="row-btns"><button class="btn" id="g1">Ejercicios guiados (${L.guided.length})</button><button class="btn" id="g2">Sin ayuda (${L.free.length})</button><button class="btn primary" id="g3">Evaluación de dominio</button></div>
 <div id="gx"></div>`;
 const gx=root.querySelector("#gx");
 const go=(guided,items,title)=>{ let i=0; runSession(gx,{title,total:items,next:()=>grammarEx(L,{guided,i:guided?i++%L.guided.length:i++%L.free.length}),exitHref:location.hash}); gx.scrollIntoView({behavior:"smooth"}); };
 root.querySelector("#g1").onclick=()=>go(true,L.guided.length,"Guiados · "+L.title);
 root.querySelector("#g2").onclick=()=>go(false,L.free.length,"Sin ayuda · "+L.title);
 root.querySelector("#g3").onclick=()=>{ let i=0; runSession(gx,{title:"Evaluación · "+L.title,total:L.free.length+L.guided.length,next:()=>grammarEx(L,{guided:false}),exitHref:location.hash,
  onEnd:st=>`<p>${st.ok/st.n>=0.8?"Buen dominio: la regla queda programada para repasarse más adelante.":"Todavía no está consolidada: el sistema te la va a volver a proponer pronto."}</p>`}); gx.scrollIntoView({behavior:"smooth"}); };
 const tw=root.querySelector(".tw"); if(tw) bindTransform(tw);
}
/* Je donne un livre à Marie → Je le lui donne */
const STEPS=[
 {html:`<span class="gs-sj">Je</span> <span class="gs-v">donne</span> <span class="gs-cod">un livre</span> <span class="gs-coi">à Marie</span>.`,why:"Sujeto, verbo, COD (¿qué doy? un livre) y COI (¿a quién? à Marie)."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-cod">le</span> <span class="gs-v">donne</span> <span class="gs-coi">à Marie</span>.`,why:"Un livre (masculino) → le. El pronombre pasa delante del verbo."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-coi">lui</span> <span class="gs-v">donne</span> <span class="gs-cod">un livre</span>.`,why:"À Marie (persona con à) → lui. También va delante del verbo."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-cod">le</span> <span class="gs-coi">lui</span> <span class="gs-v">donne</span>.`,why:"Los dos juntos: orden fijo me/te/se/nous/vous → le/la/les → lui/leur → y → en. Por eso «le lui» (y nunca «lui le»)."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-neg">ne</span> <span class="gs-cod">le</span> <span class="gs-coi">lui</span> <span class="gs-v">ai</span> <span class="gs-neg">pas</span> <span class="gs-v">donné</span>.`,why:"En passé composé y negación, los pronombres siguen pegados al auxiliar, dentro de ne … pas."}
];
function transformWidget(){ return `<div class="tw"><p class="key"><span class="gs-sj">sujeto</span> <span class="gs-v">verbo</span> <span class="gs-cod">COD</span> <span class="gs-coi">COI</span> <span class="gs-neg">negación</span></p><div class="tw-s big-sent"></div><p class="tw-why"></p><div class="row-btns"><button class="btn tw-prev">←</button><span class="tw-n"></span><button class="btn primary tw-next">Siguiente paso →</button></div>
 <table class="cmp order-t"><tr><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>me, te, se, nous, vous</td><td>le, la, les</td><td>lui, leur</td><td>y</td><td>en</td></tr></table></div>`; }
function bindTransform(tw){ let i=0; const draw=()=>{ tw.querySelector(".tw-s").innerHTML=STEPS[i].html+` <button class="say" data-say="${STEPS[i].html.replace(/<[^>]+>/g,"")}">🔊</button>`; tw.querySelector(".tw-why").textContent=STEPS[i].why; tw.querySelector(".tw-n").textContent=`${i+1}/${STEPS.length}`; };
 tw.querySelector(".tw-next").onclick=()=>{ i=(i+1)%STEPS.length; draw(); }; tw.querySelector(".tw-prev").onclick=()=>{ i=(i-1+STEPS.length)%STEPS.length; draw(); }; draw(); }

const CMPS=[
 ["COD vs COI","¿El verbo lleva à delante de la persona?",[["J'aide Paul → je l'aide.","aider + COD"],["Je parle à Paul → je lui parle.","parler à + COI"],["J'appelle ma mère → je l'appelle.","appeler + COD"],["Je téléphone à ma mère → je lui téléphone.","téléphoner à + COI"]]],
 ["Y vs EN","¿La preposición es à (o un lugar) o es de / partitivo?",[["Je vais à Rome → j'y vais.","lugar → y"],["Je pense à mon examen → j'y pense.","à + cosa → y"],["Je viens de Rome → j'en viens.","de + lugar → en"],["Je mange des pommes → j'en mange.","partitivo → en"]]],
 ["Posesivos vs demostrativos","¿De quién es o cuál es?",[["mon livre / ce livre","mi libro / este libro"],["ma maison / cette maison","mi casa / esta casa"],["mon amie / cet ami","mon delante de vocal femenina · cet delante de vocal masculina"]]],
 ["Partitivo vs indefinido vs definido","¿Cantidad indeterminada, una unidad o algo en general?",[["Je bois du café.","cantidad indeterminada"],["Je bois un café.","una taza"],["J'aime le café.","en general (gustos)"],["Je ne bois pas de café.","negación → de"]]],
 ["C'est vs il est","¿Determinante + sustantivo o adjetivo solo?",[["C'est un bon médecin.","determinante → c'est"],["Il est médecin.","profesión sola → il est"],["C'est difficile.","comentario general"]]],
 ["Qui vs que","¿Sigue un verbo o un sujeto?",[["Le livre qui est sur la table.","qui + verbo"],["Le livre que je lis.","que + sujeto"]]]
];
export function compare(root){
 root.innerHTML=`<a class="back" href="#/grammaire">← Grammaire</a><h1>Reglas que se confunden</h1><section class="grid2">${CMPS.map(([h,q,ex])=>`<div class="card"><h3>${h}</h3><p class="callout">${esc(q)}</p>${ex.map(([fr,w])=>`<p class="sent">${esc(fr)} ${sayBtn(fr.split("→")[0])}<br><small>${esc(w)}</small></p>`).join("")}</div>`).join("")}</section>`;
}
/* Analizador visual de oraciones de ejemplo */
const PHRASES=[
 [["Je","sj"],["donne","v"],["un livre","cod"],["à Marie","coi"]],
 [["Nous","sj"],["ne","neg"],["regardons","v"],["pas","neg"],["la télé","cod"]],
 [["Elle","sj"],["lui","coi"],["a","v"],["offert","v"],["des fleurs","cod"]],
 [["Mes parents","sj"],["habitent","v"],["à Lyon","circ"]],
 [["Je","sj"],["les","cod"],["ai","v"],["vus","v"],["hier","circ"]],
 [["Tu","sj"],["en","en"],["veux","v"],["?",""]]
];
export function phrase(root){
 root.innerHTML=`<a class="back" href="#/grammaire">← Grammaire</a><h1>Analizar una oración</h1>
 <p class="key"><span class="gs-sj">sujeto</span> <span class="gs-v">verbo</span> <span class="gs-cod">COD / pron. COD</span> <span class="gs-coi">COI / pron. COI</span> <span class="gs-neg">negación</span> <span class="gs-circ">complemento circunstancial</span> <span class="gs-en">en / y</span></p>
 ${PHRASES.map(p=>`<p class="big-sent">${p.map(([w,k])=>`<span class="gs-${k}" title="${{sj:"sujeto",v:"verbo",cod:"COD",coi:"COI",neg:"negación",circ:"circunstancial",en:"pronombre en"}[k]||""}">${esc(w)}</span>`).join(" ")} ${sayBtn(p.map(x=>x[0]).join(" "))}</p>`).join("")}
 <p class="fine">Pendiente: analizar oraciones escritas por vos (requiere un analizador sintáctico confiable; no se simula).</p>`;
}
