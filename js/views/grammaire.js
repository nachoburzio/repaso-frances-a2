import { LESSONS, GRAMMAR_GROUPS, PENDING_GRAMMAR } from "../data/grammar.js";
import { grammarEx } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { statusOf, masteryOf, state } from "../store.js";
import { esc, sayBtn, bar, lvlTag, STATUS_CLASS, icon, pageHead, pick, empty } from "../ui/dom.js";
import { spot } from "../ui/art.js";
import { STATUS_LABEL } from "../engine/srs.js";
import { TENSE } from "../engine/conjugate.js";

export function grammar(root){
 const gm=g=>{ const ls=LESSONS.filter(l=>l.grp===g&&state().cards["g:"+l.id]); return ls.length?ls.reduce((a,l)=>a+masteryOf("g:"+l.id),0)/LESSONS.filter(l=>l.grp===g).length:null; };
 root.innerHTML=`<div class="ph-art"><div><h1>Grammaire</h1><p class="lede">Cada lección sigue el mismo recorrido: explicación, cuándo sí y cuándo no, estructura, tabla, ejemplos, contraste, excepciones, errores típicos, truco y práctica en tres niveles.</p>
  <div class="actions" style="margin-top:16px"><a class="btn" href="#/grammaire/compare">${icon("swap",{size:18})} Reglas que se confunden</a><a class="btn" href="#/grammaire/phrase">${icon("eye",{size:18})} Analizar oraciones</a></div></div>${spot("gram")}</div>
 <div class="gram-index">${GRAMMAR_GROUPS.map(([g,n],gi)=>{ const ls=LESSONS.filter(l=>l.grp===g);
  return `<section><div class="section-head" style="margin-bottom:8px"><h2><span class="muted num" style="font:600 13px var(--sans);margin-right:8px">${String(gi+1).padStart(2,"0")}</span>${n}</h2><span style="width:90px">${bar(gm(g),"var(--m-gram)",n)}</span></div>
   <ol class="list" style="padding:0">${ls.map((l,i)=>{ const s=statusOf("g:"+l.id); return `<li><a class="row" href="#/lecon/${l.id}"><span class="num muted small" style="width:28px">${gi+1}.${i+1}</span><span class="row-main"><b>${esc(l.title)}</b><small><span class="st ${STATUS_CLASS[s]}">${STATUS_LABEL[s]}</span></small></span>${lvlTag(l.lvl)}${icon("chev")}</a></li>`; }).join("")}</ol></section>`; }).join("")}</div>
 <p class="def" style="margin-top:32px">Próximas lecciones: ${PENDING_GRAMMAR.join(" · ")}. Los tiempos verbales están en <a href="#/verbes/temps">Verbes</a>.</p>`;
}
const list=a=>a&&a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
export function lesson(root,id){
 const L=LESSONS.find(l=>l.id===id); if(!L){ root.innerHTML=empty("gram","Lección no encontrada","",`<a class="btn" href="#/grammaire">Volver</a>`); return; }
 const T=L.table, s=statusOf("g:"+L.id);
 const secs=[["exp","Explicación"],["uso","Cuándo se usa"],["est","Estructura y tabla"],["ej","Ejemplos"],...(L.id==="cod-coi"?[["paso","Paso a paso"]]:[]),["cmp","Contraste"],["exc","Excepciones y errores"],["pr","Práctica"]];
 const n=k=>String(secs.findIndex(x=>x[0]===k)+1).padStart(2,"0");
 root.innerHTML=`<a class="crumb" href="#/grammaire">${icon("back",{size:16})}Grammaire</a>
 ${pageHead({title:esc(L.title),actions:`<span class="st ${STATUS_CLASS[s]}">${STATUS_LABEL[s]}</span>${lvlTag(L.lvl)}`})}
 <div class="objective">${icon("practice")}<div><b>Objetivo</b><p style="margin:2px 0 0">${esc(L.explain.split(/(?<=\.)\s/)[0])}</p>${L.ref?`<p class="small" style="margin:6px 0 0">Tiempos relacionados: ${L.ref.map(t=>`<a href="#/temps/${t}">${TENSE[t].name}</a>`).join(", ")}</p>`:""}</div></div>
 <div class="lesson-layout">
  <nav class="toc" aria-label="Secciones de la lección">${secs.map(([k,t],i)=>`<a href="#s-${k}" data-toc="${k}"><span>${i+1}</span>${t}</a>`).join("")}</nav>
  <article>
   <section class="lsec" id="s-exp"><h2><span>${n("exp")}</span>Explicación</h2><p>${esc(L.explain)}</p></section>
   <section class="lsec" id="s-uso"><h2><span>${n("uso")}</span>Cuándo se usa</h2><div class="two"><div><h3 style="margin-bottom:6px;color:var(--success)">${icon("check",{size:16})} Sí</h3>${list(L.when)}</div><div><h3 style="margin-bottom:6px;color:var(--error)">${icon("x",{size:16})} No</h3>${list(L.whenNot)||"<p class='muted'>—</p>"}</div></div></section>
   <section class="lsec" id="s-est"><h2><span>${n("est")}</span>Estructura y tabla</h2><p class="formula">${esc(L.structure)}</p>
    <div class="table-wrap" style="margin-top:16px"><table class="table"><thead><tr>${T.head.map(h=>`<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${T.rows.map(r=>`<tr>${r.map((c,i)=>i?`<td lang="fr">${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></section>
   <section class="lsec" id="s-ej"><h2><span>${n("ej")}</span>Ejemplos</h2>${L.examples.map(([fr,es])=>`<div class="ex-sent">${sayBtn(fr)}<p lang="fr">${esc(fr)}<small>${esc(es)}</small></p></div>`).join("")}</section>
   ${L.id==="cod-coi"?`<section class="lsec" id="s-paso"><h2><span>${n("paso")}</span>Paso a paso</h2>${transformWidget()}</section>`:""}
   <section class="lsec" id="s-cmp"><h2><span>${n("cmp")}</span>Contraste</h2><p>${esc(L.compare)}</p>${L.trick?`<div class="callout">${icon("bulb")}<p><b>Truco:</b> ${esc(L.trick)}</p></div>`:""}</section>
   <section class="lsec" id="s-exc"><h2><span>${n("exc")}</span>Excepciones y errores</h2><div class="two"><div><h3 style="margin-bottom:6px">Excepciones</h3>${list(L.exceptions)||"<p class='muted'>—</p>"}</div><div><h3 style="margin-bottom:6px">Errores frecuentes</h3>${list(L.errors)||"<p class='muted'>—</p>"}</div></div></section>
   <section class="lsec" id="s-pr" style="border:0"><h2><span>${n("pr")}</span>Práctica</h2>
    <ul class="list">
     <li><button class="row" id="g1"><span class="row-ic">${icon("bulb")}</span><span class="row-main"><b>Guiada</b><small>${L.guided.length} ejercicios con pista</small></span>${icon("chev")}</button></li>
     <li><button class="row" id="g2"><span class="row-ic">${icon("pen")}</span><span class="row-main"><b>Sin ayuda</b><small>${L.free.length} ejercicios</small></span>${icon("chev")}</button></li>
     <li><button class="row" id="g3"><span class="row-ic" style="color:var(--m-gram)">${icon("trophy")}</span><span class="row-main"><b>Evaluación de dominio</b><small>${L.free.length+L.guided.length} preguntas mezcladas · programa el próximo repaso</small></span>${icon("chev")}</button></li>
    </ul></section>
  </article></div>`;
 const back="#/lecon/"+L.id;
 const go=(guided,items,title)=>{ let i=0; runSession(root,{title,total:items,next:()=>grammarEx(L,{guided,i:guided?i++%L.guided.length:i++%L.free.length}),exitHref:back}); };
 root.querySelector("#g1").onclick=()=>go(true,L.guided.length,"Guiada · "+L.title);
 root.querySelector("#g2").onclick=()=>go(false,L.free.length,"Sin ayuda · "+L.title);
 root.querySelector("#g3").onclick=()=>runSession(root,{title:"Evaluación · "+L.title,total:L.free.length+L.guided.length,next:()=>grammarEx(L,{guided:false}),exitHref:back,
  onEnd:st=>`<p>${st.ok/st.n>=0.8?"Buen dominio: la regla queda programada para repasarse más adelante.":"Todavía no está consolidada: el sistema te la va a volver a proponer pronto."}</p>`});
 const tw=root.querySelector(".tw"); if(tw) bindTransform(tw);
 // TOC activo según la sección visible
 if("IntersectionObserver" in window){ const links=[...root.querySelectorAll("[data-toc]")]; const io=new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting){ links.forEach(a=>a.style.color=a.dataset.toc===e.target.id.slice(2)?"var(--ink)":""); links.forEach(a=>a.style.fontWeight=a.dataset.toc===e.target.id.slice(2)?"600":""); } }); },{rootMargin:"-30% 0px -60% 0px"}); root.querySelectorAll(".lsec").forEach(s=>io.observe(s)); window.addEventListener("academie:leave",()=>io.disconnect(),{once:true}); }
 root.querySelectorAll(".toc a").forEach(a=>a.onclick=e=>{ e.preventDefault(); root.querySelector(a.getAttribute("href")).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}); });
}
/* Je donne un livre à Marie → Je le lui donne */
const STEPS=[
 {html:`<span class="gs-sj">Je</span> <span class="gs-v">donne</span> <span class="gs-cod">un livre</span> <span class="gs-coi">à Marie</span>.`,why:"Sujeto, verbo, COD (¿qué doy? un livre) y COI (¿a quién? à Marie)."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-cod">le</span> <span class="gs-v">donne</span> <span class="gs-coi">à Marie</span>.`,why:"Un livre (masculino) → le. El pronombre pasa delante del verbo."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-coi">lui</span> <span class="gs-v">donne</span> <span class="gs-cod">un livre</span>.`,why:"À Marie (persona con à) → lui. También va delante del verbo."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-cod">le</span> <span class="gs-coi">lui</span> <span class="gs-v">donne</span>.`,why:"Los dos juntos: orden fijo me/te/se/nous/vous → le/la/les → lui/leur → y → en. Por eso «le lui» (y nunca «lui le»)."},
 {html:`<span class="gs-sj">Je</span> <span class="gs-neg">ne</span> <span class="gs-cod">le</span> <span class="gs-coi">lui</span> <span class="gs-v">ai</span> <span class="gs-neg">pas</span> <span class="gs-v">donné</span>.`,why:"En passé composé y negación, los pronombres siguen pegados al auxiliar, dentro de ne … pas."}
];
const GKEY=`<p class="legend"><span class="gs-sj">sujeto</span><span class="gs-v">verbo</span><span class="gs-cod">COD</span><span class="gs-coi">COI</span><span class="gs-neg">negación</span></p>`;
function transformWidget(){ return `<div class="tw">${GKEY}<div class="tw-steps" aria-hidden="true">${STEPS.map(()=>"<i></i>").join("")}</div><div class="tw-s" lang="fr" aria-live="polite"></div><p class="tw-why"></p><div class="actions"><button class="btn tw-prev" aria-label="Paso anterior">${icon("back",{size:18})}</button><span class="tw-n num muted"></span><button class="btn btn-primary tw-next">Siguiente paso ${icon("chev",{size:18})}</button></div>
 <div class="table-wrap" style="margin-top:16px"><table class="table"><caption class="vh">Orden de los pronombres</caption><thead><tr><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody><tr lang="fr"><td>me, te, se, nous, vous</td><td>le, la, les</td><td>lui, leur</td><td>y</td><td>en</td></tr></tbody></table></div></div>`; }
function bindTransform(tw){ let i=0; const draw=()=>{ tw.querySelector(".tw-s").innerHTML="<span>"+STEPS[i].html+"</span> "+sayBtn(STEPS[i].html.replace(/<[^>]+>/g,"")); tw.querySelector(".tw-why").textContent=STEPS[i].why; tw.querySelector(".tw-n").textContent=`${i+1} / ${STEPS.length}`; tw.querySelectorAll(".tw-steps i").forEach((x,j)=>x.classList.toggle("on",j<=i)); };
 tw.querySelector(".tw-next").onclick=()=>{ i=(i+1)%STEPS.length; draw(); }; tw.querySelector(".tw-prev").onclick=()=>{ i=(i-1+STEPS.length)%STEPS.length; draw(); }; draw(); }

const CMPS=[
 ["COD vs COI","¿El verbo lleva à delante de la persona?",[["J'aide Paul → je l'aide.","aider + COD"],["Je parle à Paul → je lui parle.","parler à + COI"],["J'appelle ma mère → je l'appelle.","appeler + COD"],["Je téléphone à ma mère → je lui téléphone.","téléphoner à + COI"]]],
 ["Y vs EN","¿La preposición es à (o un lugar) o es de / partitivo?",[["Je vais à Rome → j'y vais.","lugar → y"],["Je pense à mon examen → j'y pense.","à + cosa → y"],["Je viens de Rome → j'en viens.","de + lugar → en"],["Je mange des pommes → j'en mange.","partitivo → en"]]],
 ["Posesivos vs demostrativos","¿De quién es o cuál es?",[["mon livre / ce livre","mi libro / este libro"],["ma maison / cette maison","mi casa / esta casa"],["mon amie / cet ami","mon delante de vocal femenina · cet delante de vocal masculina"]]],
 ["Partitivo, indefinido o definido","¿Cantidad indeterminada, una unidad o algo en general?",[["Je bois du café.","cantidad indeterminada"],["Je bois un café.","una taza"],["J'aime le café.","en general (gustos)"],["Je ne bois pas de café.","negación → de"]]],
 ["C'est vs il est","¿Determinante + sustantivo o adjetivo solo?",[["C'est un bon médecin.","determinante → c'est"],["Il est médecin.","profesión sola → il est"],["C'est difficile.","comentario general"]]],
 ["Qui vs que","¿Sigue un verbo o un sujeto?",[["Le livre qui est sur la table.","qui + verbo"],["Le livre que je lis.","que + sujeto"]]]
];
export function compare(root){
 root.innerHTML=`<a class="crumb" href="#/grammaire">${icon("back",{size:16})}Grammaire</a>${pageHead({title:"Reglas que se confunden",lede:"Cada par con la pregunta que conviene hacerse para decidir."})}
 <div class="confuse">${CMPS.map(([h,q,ex])=>`<div class="cf"><b>${h}</b><p style="color:var(--m-gram);font-weight:600">${icon("info",{size:16})} ${esc(q)}</p>${ex.map(([fr,w])=>`<div class="ex-sent">${sayBtn(fr.split("→")[0].trim())}<p lang="fr" style="font-size:16px">${esc(fr)}<small>${esc(w)}</small></p></div>`).join("")}</div>`).join("")}</div>`;
}
/* Oraciones analizadas: sirven para la vista coloreada y para el ejercicio de seleccionar segmentos */
const PHRASES=[
 [["Je","sj"],["donne","v"],["un livre","cod"],["à Marie","coi"]],
 [["Nous","sj"],["ne","neg"],["regardons","v"],["pas","neg"],["la télé","cod"]],
 [["Elle","sj"],["lui","coi"],["a","v"],["offert","v"],["des fleurs","cod"]],
 [["Mes parents","sj"],["habitent","v"],["à Lyon","circ"]],
 [["Je","sj"],["les","cod"],["ai","v"],["vus","v"],["hier","circ"]],
 [["Tu","sj"],["en","en"],["veux","v"],["?",""]],
 [["Paul","sj"],["écrit","v"],["une lettre","cod"],["à sa grand-mère","coi"]],
 [["On","sj"],["leur","coi"],["explique","v"],["la règle","cod"]],
 [["Les enfants","sj"],["la","cod"],["cherchent","v"],["partout","circ"]],
 [["Je","sj"],["téléphone","v"],["à mon frère","coi"],["ce soir","circ"]]
];
const GL={sj:"sujeto",v:"verbo",cod:"COD",coi:"COI",neg:"negación",circ:"complemento circunstancial",en:"pronombre en / y"};
export function phrase(root){
 root.innerHTML=`<a class="crumb" href="#/grammaire">${icon("back",{size:16})}Grammaire</a>${pageHead({title:"Analizar oraciones",lede:"Cada función tiene un color y una marca distinta (subrayado, punteado o itálica), así no dependés solo del color.",actions:`<button class="btn btn-primary" id="segx">${icon("practice",{size:18})} Practicar: encontrá el COD y el COI</button>`})}
 <p class="legend"><span class="gs-sj">sujeto</span><span class="gs-v">verbo</span><span class="gs-cod">COD / pron. COD</span><span class="gs-coi">COI / pron. COI</span><span class="gs-neg">negación</span><span class="gs-circ">circunstancial</span><span class="gs-en">en / y</span></p>
 <ul class="list">${PHRASES.map(p=>`<li><div class="row"><span class="row-main"><span class="big-sent" lang="fr" style="font-size:22px">${p.map(([w,k])=>k?`<span class="gs-${k}" title="${GL[k]}">${esc(w)}</span>`:esc(w)).join(" ")}</span></span>${sayBtn(p.map(x=>x[0]).join(" "))}</div></li>`).join("")}</ul>
 <p class="def" style="margin-top:16px">Pendiente: analizar oraciones escritas por vos (requiere un analizador sintáctico confiable; no se simula).</p>`;
 root.querySelector("#segx").onclick=()=>runSession(root,{title:"COD y COI",total:8,exitHref:"#/grammaire/phrase",next:()=>segmentEx()});
}
function segmentEx(){
 const cand=PHRASES.filter(p=>p.some(x=>x[1]==="cod"||x[1]==="coi")); const p=pick(cand);
 const has=["cod","coi"].filter(k=>p.some(x=>x[1]===k)); const k=pick(has);
 const answer=p.map((x,i)=>x[1]===k?i:-1).filter(i=>i>=0);
 return {mod:"gram",key:"g:cod-coi",diff:2,kind:"segment",label:"Funciones de la oración",
  prompt:`<p class="q">Tocá el <b>${k==="cod"?"complemento directo (COD)":"complemento indirecto (COI)"}</b>.</p><p class="muted small">${k==="cod"?"Respondé ¿qué? o ¿a quién? sin preposición.":"Respondé ¿a quién? con à (o es lui / leur)."}</p>`,
  tokens:p.map(x=>x[0]),answer,
  explain:`<p class="serif" lang="fr" style="font-size:20px;margin:0">${p.map(([w,kk])=>kk?`<span class="gs-${kk}">${esc(w)}</span>`:esc(w)).join(" ")}</p>`};
}
