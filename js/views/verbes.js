import { conjugate, core, persons, PERS_LABEL, VERBS, VERB, FAMILIES, FAM, TENSE, verbsOf } from "../engine/conjugate.js";
import { ROUTE, PENDING_TENSES, EXAMPLES, MOODS } from "../data/tenses.js";
import { TIERS } from "../data/verbs.js";
import { ENDINGS, CONFUSIONS, SIMPLE_T } from "../data/endings.js";
import { state, save, masteryOf, statusOf, toggleFav } from "../store.js";
import { V, VERB_MODES, defaultFilter, verbPool } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, segHTML, sayBtn, bar, lvlTag, tierTag, chip, toast, STATUS_CLASS, icon, pageHead, legendSegs, empty, formText } from "../ui/dom.js";
import { STATUS_LABEL } from "../engine/srs.js";

const GROUPS=[[1,"1.er grupo","Verbos en -er (salvo aller). Un solo modelo con pequeñas variaciones ortográficas."],[2,"2.º grupo","Verbos en -ir con -iss- en plural (finir). Totalmente regulares."],[3,"3.er grupo","Todo lo demás, organizado en familias que se comportan igual."]];
const TABS=[["fam","Familias","#/verbes"],["temps","Tiempos","#/verbes/temps"],["end","Terminaciones","#/verbes/terminaisons"],["dico","Diccionario","#/verbes/liste"],["exos","Práctica","#/verbes/exos"]];
const tabs=on=>`<nav class="tabs vtabs" aria-label="Secciones de verbos">${TABS.map(([id,l,h])=>`<a class="tab-btn" href="${h}" ${id===on?'aria-current="page" aria-selected="true"':""}>${l}</a>`).join("")}</nav>`;
const tableHTML=(inf,t)=>{ const f=conjugate(inf,t); const ps=persons(t).filter(p=>f[p]); if(!ps.length) return `<p class="muted small" style="padding:12px 16px;margin:0">No existe en este tiempo.</p>`;
 return `<table><tbody>${ps.map(p=>`<tr><td lang="fr">${segHTML(f[p])}</td><td>${sayBtn(f[p].text)}</td></tr>`).join("")}</tbody></table>`; };
const fmastery=id=>{ const v=ROUTE.map(t=>masteryOf("p:"+id+":"+t)).filter((x,i)=>state().cards["p:"+id+":"+ROUTE[i]]); return v.length?v.reduce((a,b)=>a+b,0)/v.length:null; };

/* ---------- Familias ---------- */
export function overview(root){
 root.innerHTML=`${pageHead({title:"Verbes",lede:`No se trata de memorizar ${VERBS.length} tablas: con unas pocas familias conjugás casi todo. Raíz + terminación (+ auxiliar) = forma.`,actions:`<a class="btn btn-primary" href="#/verbes/exos">${icon("practice",{size:18})} Practicar</a>`})}
 ${tabs("fam")}
 ${legendSegs()}
 ${GROUPS.map(([g,n,d])=>`<section class="section" style="margin-top:32px"><div class="section-head"><div><h2 class="serif" style="font-size:24px">${n}</h2><p class="muted small">${d}</p></div></div>
  <div class="fam-map">${FAMILIES.filter(f=>f.group===g).map(f=>{ const vs=verbsOf(f.id), m=fmastery(f.id), pr=conjugate(f.model,"pres");
   return `<a class="fam" href="#/famille/${encodeURIComponent(f.id)}"><b>${f.name}</b><code>${esc(f.pattern)}</code><span class="small" lang="fr">${segHTML(pr[0])} · ${segHTML(pr[3])}</span><small>${vs.length} verbo${vs.length>1?"s":""} · ${vs.filter(v=>v.tier!=="B").length} de tier S/A</small>${bar(m,"var(--m-verb)","Dominio de la familia")}</a>`; }).join("")}</div></section>`).join("")}
 <section class="section"><div class="section-head"><h2>Herramientas</h2></div><ul class="list">
  <li><a class="row" href="#/comparer"><span class="row-ic">${icon("route")}</span><span class="row-main"><b>Comparador de tiempos</b><small>Un verbo en todos los tiempos, con línea de tiempo</small></span>${icon("chev")}</a></li>
  <li><a class="row" href="#/comparer-verbes"><span class="row-ic">${icon("columns")}</span><span class="row-main"><b>Comparar verbos</b><small>Dos o tres verbos lado a lado</small></span>${icon("chev")}</a></li>
  <li><a class="row" href="#/progres"><span class="row-ic">${icon("matrix")}</span><span class="row-main"><b>Matriz de dominio</b><small>Familias × tiempos, con tus datos</small></span>${icon("chev")}</a></li></ul></section>`;
}

/* ---------- Tiempos ---------- */
const POS={pres:0,imper:0,fproche:1,pc:-1,precent:-0.5,imp:-1.2,fut:1.5,pqp:-2,cond:0.8,ger:0,subj:0,condp:-0.6,futant:1.2,subjp:-0.8};
function timeline(){ const W=720,H=86,x=v=>W/2+v*140; const ts=["pqp","imp","pc","precent","pres","fproche","fut","futant"];
 return `<svg class="timeline" viewBox="0 0 ${W} ${H}" role="img" aria-label="Línea de tiempo de los tiempos del indicativo"><line x1="12" x2="${W-12}" y1="44" y2="44" class="axis"/><line x1="${W/2}" x2="${W/2}" y1="30" y2="58" class="now"/><text x="${W/2}" y="20" class="tl-now">ahora</text><text x="14" y="78">pasado</text><text x="${W-14}" y="78" text-anchor="end">futuro</text>
 ${ts.map((t,i)=>`<circle cx="${x(POS[t])}" cy="44" r="6" class="dot"><title>${TENSE[t].name}</title></circle><text x="${x(POS[t])}" y="${i%2?66:32}" class="tl-lab">${TENSE[t].name.replace("Plus-que-parfait","Plus-que-p.").replace("Futur antérieur","Fut. antérieur").replace("Passé récent","P. récent").replace("Futur proche","F. proche")}</text>`).join("")}</svg>`; }
const COMPARISONS=[
 ["Passé composé vs imparfait","Acción terminada vs descripción o costumbre.",[["Hier, j'ai mangé une pizza.","Acción puntual."],["Quand j'étais petit, je mangeais beaucoup de pizza.","Costumbre."],["Je mangeais quand il a appelé.","Escena (imparfait) interrumpida por una acción (passé composé)."]]],
 ["Futur proche vs futur simple","Cercano o decidido vs planes, predicciones, escrito.",[["Je vais partir dans cinq minutes.","Inminente."],["Un jour, je partirai au Canada.","Plan lejano, proyecto."]]],
 ["Futur simple vs conditionnel","Lo que va a pasar vs lo que pasaría.",[["Si j'ai le temps, je viendrai.","Condición posible: si + presente → futuro."],["Si j'avais le temps, je viendrais.","Hipótesis: si + imparfait → condicional."]]],
 ["Indicatif vs subjonctif","Hecho vs voluntad, emoción, necesidad, duda.",[["Je sais qu'il vient.","Hecho → indicativo."],["Je veux qu'il vienne.","Voluntad → subjonctif."],["J'espère qu'il viendra.","Ojo: espérer va con indicativo."]]],
 ["Être vs avoir como auxiliares","Movimiento o cambio de estado y pronominales → être.",[["Elle est arrivée.","Movimiento: être + concordancia."],["Elle a mangé.","La mayoría: avoir."],["Elle a sorti la poubelle.","Con COD, sortir usa avoir."]]]
];
export function tenses(root,q={}){
 const inf=VERB[q.v]?q.v:"parler";
 const QUICK=["parler","finir","être","avoir","aller","faire","prendre","venir"];
 const hl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b class="hl-v">$1</b>');
 const plain=s=>s.replace(/\*\*/g,"");
 const conjT=t=>{ const f=conjugate(inf,t); const ps=persons(t).filter(p=>f[p]); if(!ps.length) return `<p class="muted small">${esc(inf)} no se usa en este tiempo.</p>`;
  return `<table class="tconj"><tbody>${ps.map(p=>`<tr><td lang="fr">${segHTML(f[p])}</td></tr>`).join("")}</tbody></table>`; };
 const mast=t=>{ const fm=FAMILIES.map(f=>"p:"+f.id+":"+t).filter(k=>state().cards[k]); return fm.length?fm.reduce((a,k)=>a+masteryOf(k),0)/FAMILIES.length:null; };
 const sec=t=>{ const T=TENSE[t], E=ENDINGS[t];
  return `<section class="tsec" id="t-${t}" aria-labelledby="th-${t}">
  <header class="tsec-h"><div class="tsec-t"><h3 id="th-${t}">${T.name}</h3>${lvlTag(T.lvl)}</div><p class="tsec-es">${esc(T.es)}</p></header>
  <div class="tsec-b">
   <div class="tsec-conj"><p class="tsec-k">Cómo se forma</p><p class="small">${esc(E?E.base:T.form)}</p>${conjT(t)}</div>
   <div class="tsec-ex"><p class="tsec-k">Ejemplos de uso</p><ol class="uses">${EXAMPLES[t].map(([u,fr,es])=>`<li><span class="use-l">${esc(u)}</span><div class="use-fr">${sayBtn(plain(fr))}<p lang="fr">${hl(fr)}</p></div><p class="use-es">${esc(es)}</p></li>`).join("")}</ol>
    ${T.notUse&&T.notUse.length?`<p class="small tsec-no">${icon("alert",{size:16})} ${esc(T.notUse[0])}</p>`:""}
    ${T.markers&&T.markers.length?`<p class="small muted tsec-mk">Lo anuncian: <span lang="fr">${T.markers.map(esc).join(" · ")}</span></p>`:""}
    <div class="tsec-f"><a class="btn btn-sm" href="#/temps/${t}">Ficha completa ${icon("chev",{size:16})}</a><a class="btn btn-sm btn-ghost" href="#/verbes/exos?tenses=${t}">${icon("practice",{size:16})} Practicar</a><span class="tsec-m">${bar(mast(t),"var(--m-verb)",T.name)}</span></div>
   </div></div></section>`; };
 root.innerHTML=`${pageHead({title:"Verbes",lede:"Los 14 tiempos, uno debajo del otro: cómo se forman, conjugados con el verbo que elijas, y ejemplos de uso traducidos."})}
 ${tabs("temps")}
 <div class="tpick"><span class="tpick-l">Conjugar con</span><div class="chips">${QUICK.map(v=>chip(v,`data-v="${v}" lang="fr"`,v===inf)).join("")}</div>
  <label class="inline-field">Otro <select id="tv">${VERBS.filter(v=>v.tier!=="B"||v.inf===inf).map(v=>`<option ${v.inf===inf?"selected":""}>${esc(v.inf)}</option>`).join("")}</select></label></div>
 <nav class="tnav" aria-label="Ir a un tiempo">${MOODS.map(([m,,ts])=>`<span class="tnav-m">${m}</span>${ts.map(t=>`<button type="button" data-go="${t}">${TENSE[t].name}</button>`).join("")}`).join("")}</nav>
 ${legendSegs()}
 ${MOODS.map(([m,d,ts])=>`<div class="mood"><div class="mood-h"><h2>${m}</h2><p class="muted small">${d}</p></div>${m==="Indicatif"?`<div class="tl-wrap">${timeline()}</div>`:""}${ts.map(sec).join("")}</div>`).join("")}
 <p class="def">Pendiente: ${PENDING_TENSES.join(" · ")}.</p>
 <section class="section"><div class="section-head"><h2>Comparaciones clave</h2></div><div class="confuse">${COMPARISONS.map(([h,d,ex])=>`<div class="cf"><b>${h}</b><p>${d}</p>${ex.map(([fr,why])=>`<div class="ex-sent">${sayBtn(fr)}<p lang="fr">${esc(fr)}<small>${esc(why)}</small></p></div>`).join("")}</div>`).join("")}</div></section>`;
 const go=v=>{ location.hash="#/verbes/temps?v="+encodeURIComponent(v); };
 root.querySelectorAll(".tpick [data-v]").forEach(b=>b.onclick=()=>go(b.dataset.v));
 root.querySelector("#tv").onchange=e=>go(e.target.value);
 root.querySelectorAll(".tnav [data-go]").forEach(b=>b.onclick=()=>{ const el=root.querySelector("#t-"+b.dataset.go); el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"}); });
 if(q.t&&root.querySelector("#t-"+q.t)) requestAnimationFrame(()=>root.querySelector("#t-"+q.t).scrollIntoView({block:"start"}));
}

/* ---------- Terminaciones (pedido: por tiempo, con ejercicios para no confundirlos) ---------- */
export function endingsPage(root,q={}){
 const inf=VERB[q.v]?q.v:"parler";
 const cols=["pres","imp","fut","cond","subj"];
 const setFor=t=>ENDINGS[t].sets[0];
 const ex=t=>conjugate(inf,t);
 root.innerHTML=`${pageHead({title:"Verbes",lede:"Las terminaciones de cada tiempo, juntas para que se vea qué las distingue. La regla corta: la <b>r</b> marca futuro y condicional; la <b>-i-</b> de nous/vous marca imparfait, subjonctif y condicional."})}
 ${tabs("end")}
 <div class="actions" style="margin-bottom:24px"><a class="btn btn-primary" href="#/verbes/exos?mode=ending&end=1">${icon("practice",{size:18})} Elegí la terminación</a><a class="btn" href="#/verbes/exos?mode=whichtense&end=1">¿Qué tiempo es?</a><a class="btn" href="#/verbes/exos?mode=sorttense&end=1">Clasificá por tiempo</a></div>
 <section aria-labelledby="cmp-h"><div class="section-head"><h2 id="cmp-h">Comparativa de los tiempos simples</h2><p class="muted small">Terminaciones del modelo regular de cada tiempo.</p></div>
  <div class="table-wrap"><table class="table endings-table"><thead><tr><th>Persona</th>${cols.map(t=>`<th scope="col"><a href="#/temps/${t}">${TENSE[t].name}</a></th>`).join("")}</tr></thead>
  <tbody>${[0,1,2,3,4,5].map(p=>`<tr><th scope="row">${PERS_LABEL[p]}</th>${cols.map(t=>{ const e=setFor(t).ends[p]; const pre=t==="fut"||t==="cond"?'<span class="sg-st">r</span>':""; return `<td${p>=3&&t!=="pres"&&t!=="fut"?' class="hl"':""}>${pre}<span class="sg-en">-${esc(e)}</span></td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
  <p class="def">Presente: modelo -er (hay cinco juegos: ver la ficha). En sombreado, la -i- de nous/vous que comparten imparfait, condicional y subjonctif.</p></section>

 <section class="section" aria-labelledby="live-h"><div class="section-head"><h2 id="live-h">Probalo con un verbo</h2>
  <label class="inline-field">Verbo <select id="vsel">${VERBS.filter(v=>v.tier!=="B").map(v=>`<option ${v.inf===inf?"selected":""}>${esc(v.inf)}</option>`).join("")}</select></label></div>
  <div class="table-wrap"><table class="table by-person"><thead><tr><th>Persona</th>${cols.map(t=>`<th>${TENSE[t].name}</th>`).join("")}</tr></thead><tbody>${[0,1,2,3,4,5].map(p=>`<tr><td>${PERS_LABEL[p]}</td>${cols.map(t=>`<td lang="fr">${segHTML(ex(t)[p])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  ${legendSegs()}</section>

 <section class="section" aria-labelledby="conf-h"><div class="section-head"><h2 id="conf-h">Los que se confunden</h2></div>
  <div class="confuse">${CONFUSIONS.map(c=>`<div class="cf"><b>${esc(c.name)}</b><p>${esc(c.why)}</p><p class="small" lang="fr">${c.tenses.slice(0,4).map(t=>{ const f=ex(t)[3]; return f?`<span class="ctr" style="display:inline-block;margin:0 12px 6px 0"><small>${TENSE[t].name}</small> ${segHTML(f)}</span>`:""; }).join("")}</p><a class="btn btn-sm" href="#/verbes/exos?mode=${c.id==="comp"?"whichtense":"sorttense"}&tenses=${c.tenses.join(",")}">Practicar este grupo</a></div>`).join("")}</div></section>

 <section class="section" aria-labelledby="each-h"><div class="section-head"><h2 id="each-h">Tiempo por tiempo</h2></div>
  ${ROUTE.filter(t=>ENDINGS[t]).map(t=>endingBlock(t)).join("")}</section>`;
 root.querySelector("#vsel").onchange=e=>{ location.hash="#/verbes/terminaisons?v="+encodeURIComponent(e.target.value); };
}
function endingBlock(t,withTitle=true){ const E=ENDINGS[t], T=TENSE[t];
 return `<div class="lsec" id="end-${t}">${withTitle?`<h2><span>${lvlTag(T.lvl)}</span><a href="#/temps/${t}" style="color:inherit;text-decoration:none">${T.name}</a></h2>`:""}
  <p><b>Raíz:</b> ${esc(E.base)}</p>
  ${E.sets.length?`<div class="end-sets">${E.sets.map(s=>`<div class="end-set"><h3>${esc(s.label)}</h3>${s.ends.length===1?`<div class="end-row"><span>${esc(s.ex)}</span><b class="sg-en">-${esc(s.ends[0])}</b></div>`:persons(t).map(p=>{ const e=s.ends[p]; const f=conjugate(s.ex,t)[p]; return `<div class="end-row"><span>${PERS_LABEL[p].split(" ")[0]}</span><span><b class="sg-en">${e==="—"?"—":"-"+esc(e)}</b> <span class="muted small" lang="fr">${f?esc(formText(f)):""}</span></span></div>`; }).join("")}</div>`).join("")}</div>`:""}
  ${E.key?`<div class="callout" style="margin-top:12px">${icon("bulb")}<p>${esc(E.key)}</p></div>`:""}
  ${E.sound?`<p class="small" style="margin-top:12px">${icon("speaker",{size:16})} ${esc(E.sound)}</p>`:""}
  ${E.irregular?`<p class="small">${icon("alert",{size:16})} ${esc(E.irregular)}</p>`:""}
  ${E.confuse&&E.confuse.length?`<p class="small muted">Se confunde con: ${E.confuse.map(c=>`<a href="#/temps/${c}">${TENSE[c].name}</a>`).join(", ")}</p>`:""}</div>`; }

/* ---------- Diccionario de verbos, por tier de frecuencia ---------- */
export function list(root,q={}){
 const sel={tiers:new Set((q.tiers||"S,A,B").split(",")),book:q.book==="1"};
 root.innerHTML=`${pageHead({title:"Verbes",lede:`${VERBS.length} verbos ordenados por frecuencia de uso real (Lexique 3.83: subtítulos de películas y libros en francés). Tier S y A son los que conviene dominar ahora; el tier B queda para B2/C1.`})}
 ${tabs("dico")}
 <div class="search" style="margin-bottom:12px">${icon("dico")}<input type="search" id="vq" placeholder="Buscar en francés o español…" value="${esc(q.q||"")}" aria-label="Buscar verbo"></div>
 <div class="chips" role="group" aria-label="Filtrar">${["S","A","B"].map(t=>chip(`${tierTag(t)} ${TIERS[t].split(" · ")[1]}`,`data-tier="${t}"`,sel.tiers.has(t))).join("")}${chip(`${icon("learn",{size:16})} Solo del libro`,'data-book="1"',sel.book)}</div>
 <div id="vres" aria-live="polite"></div>
 <p class="def" style="margin-top:24px">Fuente de frecuencias: Lexique 3.83 (New, Pallier et al., lexique.org, licencia CC BY-SA 4.0): promedio de la frecuencia del lema en subtítulos y en libros. Rango 1–100 = tier S, 101–300 = tier A, 301 en adelante = tier B. «suivre» aparece más arriba de lo real porque comparte la forma «suis» con être.</p>`;
 const draw=()=>{ const s=root.querySelector("#vq").value.toLowerCase().trim();
  let vs=VERBS.filter(v=>sel.tiers.has(v.tier)&&(!sel.book||v.book)&&(!s||v.inf.toLowerCase().includes(s)||v.es.toLowerCase().includes(s)));
  root.querySelector("#vres").innerHTML=vs.length?["S","A","B"].filter(t=>sel.tiers.has(t)).map(t=>{ const g=vs.filter(v=>v.tier===t); if(!g.length)return "";
   return `<div class="tier-head">${tierTag(t)}<h2>${TIERS[t].split(" · ")[1]}</h2><span class="muted small">${g.length} verbos</span></div>
    <div class="vgrid">${g.map(v=>`<a class="vitem" href="#/verbe/${encodeURIComponent(v.inf)}"><span class="rk">${v.rank||""}</span><b lang="fr">${esc(v.inf)}</b><small>${esc(v.es)}</small></a>`).join("")}</div>`; }).join("")
   :empty("dico","Sin resultados",`No hay verbos con «${esc(s)}» en los filtros elegidos.`);
 };
 root.querySelector("#vq").oninput=draw;
 root.querySelectorAll("[data-tier]").forEach(b=>b.onclick=()=>{ const t=b.dataset.tier; if(sel.tiers.has(t)&&sel.tiers.size>1) sel.tiers.delete(t); else sel.tiers.add(t); b.setAttribute("aria-pressed",sel.tiers.has(t)); draw(); });
 root.querySelector("[data-book]").onclick=e=>{ sel.book=!sel.book; e.currentTarget.setAttribute("aria-pressed",sel.book); draw(); };
 draw();
}

/* ---------- Ficha de un verbo ---------- */
export function verbPage(root,inf,q={}){
 const v=VERB[inf]; if(!v){ root.innerHTML=empty("dico","No encontré ese verbo",`«${esc(inf)}» no está en la base.`,`<a class="btn" href="#/verbes/liste">Ver la lista</a>`); return; }
 const c=core(inf), f=FAM[v.fam], fav=state().fav.includes("v:"+inf), view=q.view==="tabla"?"tabla":"tiempos";
 const tr={d:"transitivo (COD)",i:"con complemento indirecto (à)",di:"COD + COI (qch à qqn)",n:"intransitivo",p:"pronominal"}[v.tr]||"";
 const related=verbsOf(v.fam).filter(x=>x.inf!==inf).slice(0,12);
 const pres=conjugate(inf,"pres");
 const stemCell=p=>{ const fm=pres[p]; if(!fm) return ""; const irr=fm.segs.some(s=>s.k==="ir"); const ri=c.pres&&c.pres[p]?c.roots.indexOf(c.pres[p].stem):-1;
  return `<div class="stem-cell ${irr?"irr":ri>=0?"r"+Math.min(2,ri):""}"><span lang="fr">${segHTML(fm)}</span></div>`; };
 root.innerHTML=`<a class="crumb" href="#/verbes/liste">${icon("back",{size:16})}Diccionario de verbos</a>
 <header class="vhead"><div><h1 lang="fr">${esc(inf)} ${sayBtn(inf,"lg")}</h1><p class="es">${esc(v.es)}</p>
  <div class="actions">${tierTag(v.tier)}<span class="tag">${v.rank?"n.º "+v.rank+" en frecuencia":"sin dato de frecuencia"}</span>${lvlTag(v.lvl)}<span class="tag">${f.group}.º grupo</span><a class="tag" href="#/famille/${encodeURIComponent(f.id)}">familia ${f.name}</a>${tr?`<span class="tag">${tr}</span>`:""}${v.book?`<span class="tag">Mon alter ego 2</span>`:""}</div></div>
  <div class="actions"><button class="btn${fav?" btn-success":""}" id="fav" aria-pressed="${fav}">${icon("star",{size:18})} ${fav?"En favoritos":"Favorito"}</button><a class="btn btn-primary" href="#/verbes/exos?verbs=${encodeURIComponent(inf)}&mode=mixed">${icon("practice",{size:18})} Practicar este verbo</a></div></header>
 <div class="facts">
  <div class="fact"><small>Auxiliar</small><b class="sg-ax">${c.refl?"être (pronominal)":v.aux}</b></div>
  <div class="fact"><small>Participio pasado</small><b class="sg-pp" lang="fr">${esc(c.pp)}</b></div>
  <div class="fact"><small>Participio presente</small><b lang="fr">${esc(c.ppr||"—")}</b></div>
  <div class="fact"><small>Base del futuro</small><b class="sg-st" lang="fr">${esc(c.fut)}-</b></div>
  <div class="fact"><small>Base del imparfait</small><b class="sg-st" lang="fr">${esc(c.impStem||"—")}-</b></div></div>
 <div class="two" style="margin-bottom:32px">
  <section><h2 style="margin-bottom:8px">Mapa de raíces del presente</h2><p class="muted small">Cada color es una raíz distinta: así se ve dónde cambia el verbo.</p><div class="stem-map">${[0,3,1,4,2,5].map(stemCell).join("")}</div>
   <div class="stem-keys">${c.roots.slice(0,3).map((r,i)=>`<span class="stem-cell r${i}" style="font-size:14px;padding:2px 10px"><span class="sg-st">${esc(r)}-</span></span>`).join("")}${pres.some(x=>x&&x.segs.some(s=>s.k==="ir"))?`<span class="stem-cell irr" style="font-size:14px;padding:2px 10px">forma irregular</span>`:""}</div></section>
  <section><h2 style="margin-bottom:8px">Patrón: ${f.name}</h2><p>${esc(f.desc)}</p>${v.note?`<div class="callout warn">${icon("alert")}<p>${esc(v.note)}</p></div>`:""}
   ${v.st.length?`<h3 style="margin:16px 0 6px">Estructuras</h3><ul lang="fr">${v.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
   ${related.length?`<h3 style="margin:16px 0 6px">Misma familia</h3><p lang="fr">${related.map(r=>`<a href="#/verbe/${encodeURIComponent(r.inf)}">${esc(r.inf)}</a>`).join(" · ")}</p>`:""}</section></div>
 <div class="section-head"><h2>Conjugación</h2><div class="tabs" role="tablist" aria-label="Vista"><a class="tab-btn" role="tab" aria-selected="${view==="tiempos"}" href="#/verbe/${encodeURIComponent(inf)}">${icon("grid",{size:16})} Por tiempo</a><a class="tab-btn" role="tab" aria-selected="${view==="tabla"}" href="#/verbe/${encodeURIComponent(inf)}?view=tabla">${icon("matrix",{size:16})} Tabla completa</a></div></div>
 ${legendSegs()}
 ${view==="tabla"?`<div class="table-wrap"><table class="table by-person"><thead><tr><th>Persona</th>${ROUTE.map(t=>`<th><a href="#/temps/${t}">${TENSE[t].name}</a></th>`).join("")}</tr></thead><tbody>${[0,1,2,3,4,5].map(p=>`<tr><td>${PERS_LABEL[p]}</td>${ROUTE.map(t=>{ const fm=conjugate(inf,t); const ok=TENSE[t].single?p===0:true; return `<td lang="fr">${ok&&fm[p]?segHTML(fm[p]):'<span class="muted">—</span>'}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`
 :`<div class="ct-grid">${ROUTE.map(t=>{ const k="v:"+inf+":"+t, s=statusOf(k);
  return `<article class="ct"><header><a href="#/temps/${t}">${TENSE[t].name}</a><span class="st ${STATUS_CLASS[s]}">${STATUS_LABEL[s]}</span></header>${tableHTML(inf,t)}</article>`; }).join("")}</div>`}`;
 root.querySelector("#fav").onclick=e=>{ const on=toggleFav("v:"+inf); const b=e.currentTarget; b.classList.toggle("btn-success",on); b.setAttribute("aria-pressed",on); b.innerHTML=`${icon("star",{size:18})} ${on?"En favoritos":"Favorito"}`; };
}

export function familyPage(root,id){
 const f=FAM[id]; if(!f){ root.innerHTML=empty("verb","Familia no encontrada","",`<a class="btn" href="#/verbes">Volver</a>`); return; }
 const vs=verbsOf(id), model=f.model, t="pres", others=vs.filter(v=>v.inf!==model).slice(0,4);
 root.innerHTML=`<a class="crumb" href="#/verbes">${icon("back",{size:16})}Familias</a>
 ${pageHead({title:`Familia ${f.name}`,lede:esc(f.desc),actions:`<a class="btn btn-primary" href="#/verbes/exos?fams=${encodeURIComponent(id)}&mode=family">${icon("practice",{size:18})} Practicar la familia</a><a class="btn" href="#/verbes/exos?fams=${encodeURIComponent(id)}&mode=table">Completar tablas</a>`})}
 <div class="actions" style="margin:-8px 0 20px">${lvlTag(f.lvl)}<span class="tag">${f.group}.º grupo</span><span class="tag">patrón ${esc(f.pattern)}</span></div>
 <div class="callout">${icon("info")}<p>Con este patrón conjugás <b>${vs.length}</b> verbo${vs.length>1?"s":""} de la base${vs.length>1?`: <span lang="fr">${vs.slice(0,30).map(v=>`<a href="#/verbe/${encodeURIComponent(v.inf)}">${esc(v.inf)}</a>`).join(", ")}${vs.length>30?"…":""}</span>`:""}.</p></div>
 ${legendSegs()}
 <h2 style="margin:24px 0 12px">El modelo en presente, junto a otros de la familia</h2>
 <div class="table-wrap"><table class="table by-person"><thead><tr><th>Persona</th>${[model,...others.map(o=>o.inf)].map(x=>`<th><a href="#/verbe/${encodeURIComponent(x)}" lang="fr">${esc(x)}</a></th>`).join("")}</tr></thead><tbody>
 ${persons(t).map(p=>`<tr><td>${PERS_LABEL[p]}</td>${[model,...others.map(o=>o.inf)].map(x=>`<td lang="fr">${segHTML(conjugate(x,t)[p])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <h2 style="margin:32px 0 12px">Otros tiempos del modelo</h2>
 <div class="ct-grid">${["pc","imp","fut","subj"].map(tt=>`<article class="ct"><header><a href="#/temps/${tt}">${TENSE[tt].name}</a></header>${tableHTML(model,tt)}</article>`).join("")}</div>`;
}

export function tensePage(root,id){
 const T=TENSE[id]; if(!T){ root.innerHTML=empty("verb","Tiempo no encontrado","",`<a class="btn" href="#/verbes/temps">Volver</a>`); return; }
 const sample=["parler","finir","prendre","aller","être","se lever"];
 root.innerHTML=`<a class="crumb" href="#/verbes/temps">${icon("back",{size:16})}Tiempos</a>
 ${pageHead({title:T.name,lede:`${T.mood} · ≈ ${esc(T.es)}`,actions:`<a class="btn btn-primary" href="#/verbes/exos?tenses=${id}&mode=conj">${icon("practice",{size:18})} Practicar</a><a class="btn" href="#/verbes/exos?tenses=${id}&mode=context">En contexto</a>`})}
 <div class="lesson-layout">
  <nav class="toc" aria-label="En esta página"><a href="#t-uso"><span>1</span>Cuándo se usa</a><a href="#t-form"><span>2</span>Formación y terminaciones</a><a href="#t-ej"><span>3</span>Modelos</a></nav>
  <div>
   <section class="lsec" id="t-uso"><h2><span>01</span>Cuándo se usa</h2><div class="two"><div><ul>${T.use.map(u=>`<li>${esc(u)}</li>`).join("")}</ul></div><div>${T.notUse.length?`<h3 style="margin-bottom:6px">Cuándo no</h3><ul>${T.notUse.map(u=>`<li>${esc(u)}</li>`).join("")}</ul>`:""}</div></div>
    ${T.markers.length?`<p style="margin-top:12px">${T.markers.map(m=>`<span class="tag" lang="fr" style="margin:0 6px 6px 0">${esc(m)}</span>`).join("")}</p>`:""}${T.compare?`<div class="callout" style="margin-top:12px">${icon("swap")}<p>${esc(T.compare)}</p></div>`:""}</section>
   <section class="lsec" id="t-form"><h2><span>02</span>Formación y terminaciones</h2><p>${esc(T.form)}</p>${ENDINGS[id]?endingBlock(id,false):""}
    ${ENDINGS[id]&&ENDINGS[id].sets.length?`<a class="btn btn-sm" href="#/verbes/exos?mode=ending&tenses=${id}">Practicar sus terminaciones</a>`:""}</section>
   <section class="lsec" id="t-ej" style="border:0"><h2><span>03</span>Modelos</h2>${legendSegs()}<div class="ct-grid">${sample.map(inf=>`<article class="ct"><header><a href="#/verbe/${encodeURIComponent(inf)}" lang="fr">${esc(inf)}</a><small class="muted">${FAM[VERB[inf].fam].name}</small></header>${tableHTML(inf,id)}</article>`).join("")}</div></section>
  </div></div>`;
}

export function comparer(root,inf="manger",p=0){
 if(!VERB[inf]) inf="manger";
 const rows=ROUTE.map(t=>{ const f=conjugate(inf,t); const q=TENSE[t].single?0:f[p]?p:persons(t).find(x=>f[x]); return {t,f:q!=null?f[q]:null}; });
 root.innerHTML=`<a class="crumb" href="#/verbes">${icon("back",{size:16})}Verbes</a>${pageHead({title:"Comparador de tiempos",lede:"Un verbo, una persona, todos los tiempos."})}
 <form class="actions" id="cf" style="margin-bottom:16px"><label class="inline-field">Verbo <select name="v">${VERBS.filter(v=>v.tier!=="B"||v.inf===inf).map(v=>`<option ${v.inf===inf?"selected":""}>${esc(v.inf)}</option>`).join("")}</select></label><label class="inline-field">Persona <select name="p">${[0,1,2,3,4,5].map(i=>`<option value="${i}" ${i===p?"selected":""}>${PERS_LABEL[i]}</option>`).join("")}</select></label></form>
 <div class="panel-flat" style="margin-bottom:24px">${timeline()}</div>
 ${legendSegs()}
 <div class="table-wrap"><table class="table"><thead><tr><th>Tiempo</th><th>Forma</th><th>≈ español</th><th>Uso principal</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row"><a href="#/temps/${r.t}">${TENSE[r.t].name}</a></th><td lang="fr" class="serif" style="font-size:17px;white-space:nowrap">${segHTML(r.f)} ${r.f?sayBtn(r.f.text):""}</td><td>${esc(TENSE[r.t].es)}</td><td class="small">${esc(TENSE[r.t].use[0])}</td></tr>`).join("")}</tbody></table></div>`;
 const f=root.querySelector("#cf"); f.onchange=()=>{ location.hash=`#/comparer?v=${encodeURIComponent(f.v.value)}&p=${f.p.value}`; };
}
export function comparerVerbs(root,list=["prendre","apprendre","comprendre"],t="pres"){
 list=list.filter(v=>VERB[v]); if(!list.length) list=["prendre"];
 const opts=sel=>VERBS.filter(v=>v.tier!=="B"||v.inf===sel).map(v=>`<option ${v.inf===sel?"selected":""}>${esc(v.inf)}</option>`).join("");
 root.innerHTML=`<a class="crumb" href="#/verbes">${icon("back",{size:16})}Verbes</a>${pageHead({title:"Comparar verbos",lede:"Hasta tres verbos lado a lado en el mismo tiempo."})}
 <form class="actions" id="cv" style="margin-bottom:16px">${[0,1,2].map(i=>`<label class="inline-field">Verbo ${i+1} <select name="v${i}"><option value="">—</option>${opts(list[i])}</select></label>`).join("")}<label class="inline-field">Tiempo <select name="t">${ROUTE.map(x=>`<option value="${x}" ${x===t?"selected":""}>${TENSE[x].name}</option>`).join("")}</select></label></form>
 ${legendSegs()}<div class="table-wrap"><table class="table by-person"><thead><tr><th>Persona</th>${list.map(v=>`<th><a href="#/verbe/${encodeURIComponent(v)}" lang="fr">${esc(v)}</a><br><small class="muted" style="text-transform:none;letter-spacing:0">${FAM[VERB[v].fam].name}</small></th>`).join("")}</tr></thead><tbody>
 ${persons(t).map(p=>`<tr><td>${TENSE[t].single?"":PERS_LABEL[p]}</td>${list.map(v=>`<td lang="fr">${segHTML(conjugate(v,t)[p])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const f=root.querySelector("#cv"); f.onchange=()=>{ const vs=[f.v0.value,f.v1.value,f.v2.value].filter(Boolean); location.hash=`#/comparer-verbes?v=${vs.map(encodeURIComponent).join(",")}&t=${f.t.value}`; };
}

/* ---------- Práctica de verbos ---------- */
const NEWM=new Set(["ending","whichtense","sorttense"]);
export function exercises(root,params){
 const F=defaultFilter();
 if(params.tenses) F.tenses=params.tenses.split(",").filter(t=>TENSE[t]);
 else if(params.end) F.tenses=SIMPLE_T.filter(t=>F.tenses.includes(t)).length?SIMPLE_T.filter(t=>F.tenses.includes(t)):["pres","imp","fut"];
 if(params.fams) F.fams=params.fams.split(",");
 if(params.verbs) F.verbs=params.verbs.split(",");
 if(params.tiers) F.tiers=params.tiers.split(",");
 if(params.book) F.book=true;
 let mode=VERB_MODES.some(m=>m[0]===params.mode)?params.mode:"conj";
 const exit=location.hash;
 const draw=()=>{
  const pool=verbPool(F);
  root.innerHTML=`${pageHead({title:"Verbes",lede:"Elegí el tipo de ejercicio y ajustá qué verbos y tiempos entran."})}
  ${tabs("exos")}
  <h2 style="margin-bottom:12px">Tipo de ejercicio</h2>
  <div class="mode-grid" role="group" aria-label="Tipo de ejercicio">${VERB_MODES.map(([id,n,d])=>`<button class="mode${NEWM.has(id)?" new":""}" data-m="${id}" aria-pressed="${id===mode}"><b>${n}</b><small>${d}</small></button>`).join("")}</div>
  <div class="filters" style="margin-top:32px">
   <div><h3>Tiempos</h3><div class="chips">${ROUTE.map(t=>chip(TENSE[t].name,`data-t="${t}"`,F.tenses.includes(t))).join("")}</div></div>
   <div><h3>Verbos por frecuencia</h3><div class="chips">${["S","A","B"].map(t=>chip(`${tierTag(t)} ${TIERS[t].split(" · ")[1]}`,`data-tier="${t}"`,F.tiers.includes(t))).join("")}${chip(`${icon("learn",{size:16})} Solo del libro`,'data-o="book"',F.book)}</div></div>
   <div><h3>Personas</h3><div class="chips">${[0,1,2,3,4,5].map(p=>chip(PERS_LABEL[p],`data-p="${p}"`,F.persons.includes(p))).join("")}</div></div>
   <div><h3>Más filtros</h3><div class="chips">${chip("Solo irregulares (3.er grupo)",'data-o="irregular"',F.irregular)}${chip("Favoritos",'data-o="fav"',F.fav)}${chip("Con errores frecuentes",'data-o="errors"',F.errors)}${chip("Pendientes de repaso",'data-o="due"',F.due)}</div></div>
   <details${F.fams?" open":""}><summary style="cursor:pointer;font-weight:600">Familias ${F.fams?`(${F.fams.length} elegidas)`:"(todas)"}</summary><div class="chips" style="margin-top:8px">${F.fams?`<button class="chip" data-clear="fams">${icon("x",{size:14})} Quitar filtro</button>`:""}${FAMILIES.map(f=>chip(f.name,`data-f="${esc(f.id)}"`,!!(F.fams&&F.fams.includes(f.id)))).join("")}</div></details>
   ${F.verbs?`<p>Solo: <b lang="fr">${F.verbs.map(esc).join(", ")}</b> <button class="link" data-clear="verbs">quitar</button></p>`:""}
  </div>
  <div class="start-bar"><p class="summary" style="margin:0"><b>${VERB_MODES.find(m=>m[0]===mode)[1]}</b> · ${F.verbs?F.verbs.length:pool.length} verbos · ${F.tenses.length} tiempo${F.tenses.length>1?"s":""}</p><button class="btn btn-primary" id="go">${icon("play",{size:18})} Empezar · 10</button><button class="btn" id="sprint">${icon("bolt",{size:18})} Sprint 60 s</button></div>`;
  root.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{ mode=b.dataset.m; root.querySelectorAll(".mode").forEach(x=>x.setAttribute("aria-pressed",x===b)); root.querySelector(".summary b").textContent=VERB_MODES.find(m=>m[0]===mode)[1]; });
  root.querySelector(".filters").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b)return;
   if(b.dataset.t){ const t=b.dataset.t; F.tenses=F.tenses.includes(t)?F.tenses.filter(x=>x!==t):[...F.tenses,t]; if(!F.tenses.length)F.tenses=[t]; }
   if(b.dataset.tier){ const t=b.dataset.tier; F.tiers=F.tiers.includes(t)?F.tiers.filter(x=>x!==t):[...F.tiers,t]; if(!F.tiers.length)F.tiers=[t]; }
   if(b.dataset.f){ const f=b.dataset.f; const cur=F.fams||[]; F.fams=cur.includes(f)?cur.filter(x=>x!==f):[...cur,f]; if(!F.fams.length)F.fams=null; }
   if(b.dataset.p){ const p=+b.dataset.p; F.persons=F.persons.includes(p)?F.persons.filter(x=>x!==p):[...F.persons,p]; if(!F.persons.length)F.persons=[p]; }
   if(b.dataset.o) F[b.dataset.o]=!F[b.dataset.o];
   if(b.dataset.clear) F[b.dataset.clear]=null;
   const y=scrollY; draw(); scrollTo(0,y); });
  root.querySelector("#go").onclick=()=>runSession(root,{title:VERB_MODES.find(m=>m[0]===mode)[1],total:10,next:()=>V[mode](F),exitHref:exit});
  root.querySelector("#sprint").onclick=()=>{ const rec=state().records; runSession(root,{title:"Verb Sprint",timed:60,next:()=>V.conj(F),exitHref:exit,
   onEnd:st=>{ const best=rec.sprint||0; if(st.ok>best){rec.sprint=st.ok;save();} return `<p>${st.ok>best?`${icon("trophy",{size:18})} Nuevo récord.`:"Tu récord: "+best}</p>`; }}); };
 };
 draw();
}
