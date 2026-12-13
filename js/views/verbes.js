import { conjugate, core, persons, PERS_LABEL, VERBS, VERB, FAMILIES, FAM, TENSES, TENSE, verbsOf } from "../engine/conjugate.js";
import { ROUTE, PENDING_TENSES } from "../data/tenses.js";
import { state, save, masteryOf, statusOf, toggleFav } from "../store.js";
import { V, VERB_MODES, defaultFilter } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, segHTML, sayBtn, bar, lvlTag, chip, toast, STATUS_CLASS } from "../ui/dom.js";
import { STATUS_LABEL } from "../engine/srs.js";

const GROUPS=[[1,"1.er grupo","Verbos en -er (salvo aller). Un solo modelo con pequeñas variaciones ortográficas."],[2,"2.º grupo","Verbos en -ir con -iss- en plural (finir). Totalmente regulares."],[3,"3.er grupo","Todo lo demás, organizado en familias que se comportan igual."]];
const KEY=`<p class="key"><span class="sg-st">raíz</span> <span class="sg-en">terminación</span> <span class="sg-ax">auxiliar</span> <span class="sg-pp">participio</span> <span class="sg-ir">excepción</span></p>`;
const tableHTML=(inf,t)=>{ const f=conjugate(inf,t); const ps=persons(t).filter(p=>f[p]); if(!ps.length) return `<p class="muted">No existe.</p>`;
 return `<table class="conj">${ps.map(p=>`<tr><td>${segHTML(f[p])}</td><td>${sayBtn(f[p].text)}</td></tr>`).join("")}</table>`; };

export function overview(root){
 const vs=VERBS.length;
 root.innerHTML=`<h1>Verbes</h1>
 <p class="lead">No se trata de memorizar ${vs} tablas: con unas pocas reglas y familias conjugás casi todo. Raíz + terminación + (auxiliar) = forma.</p>
 <nav class="tools">
  <a class="tool m-verb" href="#/verbes/exos"><b>Ejercicios</b><small>12 modos con filtros</small></a>
  <a class="tool" href="#/verbes/liste"><b>Todos los verbos</b><small>${vs} verbos con ficha</small></a>
  <a class="tool" href="#/comparer"><b>Comparador de tiempos</b><small>un verbo en todos los tiempos, con línea de tiempo</small></a>
  <a class="tool" href="#/comparer-verbes"><b>Comparar verbos</b><small>dos o más verbos lado a lado</small></a>
  <a class="tool" href="#/progres"><b>Matriz de dominio</b><small>familias × tiempos</small></a>
 </nav>
 <h2>Recorrido de tiempos</h2>
 <ol class="route">${ROUTE.map(t=>{ const T=TENSE[t]; const fm=FAMILIES.map(f=>masteryOf("p:"+f.id+":"+t)); const v=fm.reduce((a,b)=>a+b,0)/fm.length;
  return `<li><a href="#/temps/${t}"><span>${lvlTag(T.lvl)} <b>${T.name}</b><small>${esc(T.es)}</small></span>${bar(v)}</a></li>`; }).join("")}</ol>
 <p class="fine">Pendiente: ${PENDING_TENSES.join(" · ")}.</p>
 <h2>Mapa de familias</h2>
 ${GROUPS.map(([g,n,d])=>`<section class="fam-group"><h3>${n}</h3><p class="muted">${d}</p><div class="fams">${FAMILIES.filter(f=>f.group===g).map(f=>{ const n=verbsOf(f.id).length; const fm=masteryOf("p:"+f.id+":pres");
  return `<a class="fam" href="#/famille/${encodeURIComponent(f.id)}"><b>${f.name}</b><span class="pat">${esc(f.pattern)}</span><small>${n} verbo${n>1?"s":""} en la base</small>${bar(fm)}</a>`; }).join("")}</div></section>`).join("")}`;
}

export function list(root,q=""){
 root.innerHTML=`<h1>Todos los verbos</h1><input class="search" type="search" placeholder="Buscar verbo en francés o español…" value="${esc(q)}" aria-label="Buscar verbo"><div class="vlist"></div>`;
 const draw=()=>{ const s=root.querySelector(".search").value.toLowerCase().trim();
  const vs=VERBS.filter(v=>!s||v.inf.includes(s)||v.es.toLowerCase().includes(s));
  root.querySelector(".vlist").innerHTML=vs.map(v=>`<a class="vrow" href="#/verbe/${encodeURIComponent(v.inf)}"><b>${esc(v.inf)}</b><span>${esc(v.es)}</span><small>${FAM[v.fam].name}</small>${lvlTag(v.lvl)}</a>`).join("")||`<p class="muted">Sin resultados.</p>`; };
 root.querySelector(".search").oninput=draw; draw();
}

export function verbPage(root,inf){
 const v=VERB[inf]; if(!v){ root.innerHTML=`<p>No encontré «${esc(inf)}». <a href="#/verbes/liste">Ver la lista</a></p>`; return; }
 const c=core(inf), f=FAM[v.fam], fav=state().fav.includes("v:"+inf);
 const tr={d:"transitivo (COD)",i:"con complemento indirecto (à)",di:"COD + COI (qch à qqn)",n:"intransitivo",p:"pronominal"}[v.tr]||"";
 const related=verbsOf(v.fam).filter(x=>x.inf!==inf);
 root.innerHTML=`<a class="back" href="#/verbes/liste">← Verbos</a>
 <header class="vhead"><div><h1>${esc(inf)} ${sayBtn(inf,"big")}</h1><p class="lead">${esc(v.es)}</p>
  <p class="tags">${lvlTag(v.lvl)}<span class="pill">${f.group}.º grupo</span><a class="pill" href="#/famille/${encodeURIComponent(f.id)}">familia ${f.name}</a><span class="pill">${tr}</span></p></div>
  <div class="vhead-r"><button class="btn fav ${fav?"on":""}" id="fav">${fav?"★ Favorito":"☆ Favorito"}</button><a class="btn primary" href="#/verbes/exos?verbs=${encodeURIComponent(inf)}&mode=mixed">Practicar este verbo</a></div></header>
 <section class="grid3">
  <div class="card"><h3>Datos</h3><dl class="dl"><dt>Auxiliar</dt><dd><span class="sg-ax">${c.refl?"être (pronominal)":v.aux}</span></dd><dt>Participio pasado</dt><dd><span class="sg-pp">${esc(c.pp)}</span></dd><dt>Participio presente</dt><dd>${esc(c.ppr||"—")}</dd><dt>Raíces del presente</dt><dd>${c.roots.map(r=>`<span class="sg-st">${esc(r)}-</span>`).join(" ")||"—"}</dd><dt>Base del futuro</dt><dd><span class="sg-st">${esc(c.fut)}-</span></dd><dt>Base del imparfait</dt><dd><span class="sg-st">${esc(c.impStem||"—")}-</span></dd></dl></div>
  <div class="card"><h3>Patrón: ${f.name}</h3><p>${esc(f.desc)}</p>${v.note?`<p class="warn">${esc(v.note)}</p>`:""}</div>
  <div class="card"><h3>Estructuras</h3>${v.st.length?`<ul>${v.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:`<p class="muted">Sin estructuras especiales registradas.</p>`}${related.length?`<h3>Misma familia</h3><p>${related.map(r=>`<a href="#/verbe/${encodeURIComponent(r.inf)}">${esc(r.inf)}</a>`).join(" · ")}</p>`:""}</div>
 </section>
 ${KEY}
 <section class="tgrid">${ROUTE.map(t=>{ const k="v:"+inf+":"+t, s=statusOf(k);
  return `<article class="tcard"><header><a href="#/temps/${t}"><b>${TENSE[t].name}</b></a><span class="st ${STATUS_CLASS[s]}">${STATUS_LABEL[s]}</span></header>${tableHTML(inf,t)}</article>`; }).join("")}</section>`;
 root.querySelector("#fav").onclick=e=>{ const on=toggleFav("v:"+inf); e.target.classList.toggle("on",on); e.target.textContent=on?"★ Favorito":"☆ Favorito"; };
}

export function familyPage(root,id){
 const f=FAM[id]; if(!f){ root.innerHTML="Familia no encontrada"; return; }
 const vs=verbsOf(id), model=f.model, t="pres", others=vs.filter(v=>v.inf!==model).slice(0,4);
 root.innerHTML=`<a class="back" href="#/verbes">← Verbes</a><h1>${f.name}</h1><p class="tags">${lvlTag(f.lvl)}<span class="pill">${f.group}.º grupo</span><span class="pill">patrón ${esc(f.pattern)}</span></p>
 <p class="lead">${esc(f.desc)}</p>
 <div class="callout">Si aprendés este patrón, conjugás <b>${vs.length}</b> verbo${vs.length>1?"s":""} de la base de la app${vs.length>1?`: ${vs.map(v=>`<a href="#/verbe/${encodeURIComponent(v.inf)}">${esc(v.inf)}</a>`).join(", ")}`:""}.</div>
 ${KEY}
 <h2>Modelo en presente, comparado con otros de la familia</h2>
 <div class="scroll"><table class="cmp"><thead><tr><th></th>${[model,...others.map(o=>o.inf)].map(x=>`<th><a href="#/verbe/${encodeURIComponent(x)}">${esc(x)}</a></th>`).join("")}</tr></thead><tbody>
 ${persons(t).map(p=>`<tr><th>${PERS_LABEL[p]}</th>${[model,...others.map(o=>o.inf)].map(x=>`<td>${segHTML(conjugate(x,t)[p])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <h2>Otros tiempos del modelo</h2>
 <section class="tgrid">${["pc","imp","fut","subj"].map(tt=>`<article class="tcard"><header><b>${TENSE[tt].name}</b></header>${tableHTML(model,tt)}</article>`).join("")}</section>
 <div class="row-btns"><a class="btn primary" href="#/verbes/exos?fams=${encodeURIComponent(id)}&mode=family">Practicar la familia</a><a class="btn" href="#/verbes/exos?fams=${encodeURIComponent(id)}&mode=table">Completar tablas</a></div>`;
}

export function tensePage(root,id){
 const T=TENSE[id]; if(!T){ root.innerHTML="Tiempo no encontrado"; return; }
 const sample=["parler","finir","prendre","aller","être","se lever"];
 root.innerHTML=`<a class="back" href="#/verbes">← Verbes</a><h1>${T.name}</h1><p class="tags">${lvlTag(T.lvl)}<span class="pill">${T.mood}</span><span class="pill">≈ ${esc(T.es)}</span></p>
 <section class="grid2">
  <div class="card"><h3>Cuándo se usa</h3><ul>${T.use.map(u=>`<li>${esc(u)}</li>`).join("")}</ul>${T.notUse.length?`<h3>Cuándo no</h3><ul>${T.notUse.map(u=>`<li>${esc(u)}</li>`).join("")}</ul>`:""}</div>
  <div class="card"><h3>Formación</h3><p>${esc(T.form)}</p>${T.markers.length?`<h3>Marcadores</h3><p>${T.markers.map(m=>`<span class="pill">${esc(m)}</span>`).join(" ")}</p>`:""}${T.compare?`<h3>Comparación</h3><p>${esc(T.compare)}</p>`:""}</div>
 </section>
 ${KEY}
 <section class="tgrid">${sample.map(inf=>`<article class="tcard"><header><a href="#/verbe/${encodeURIComponent(inf)}"><b>${esc(inf)}</b></a><small>${FAM[VERB[inf].fam].name}</small></header>${tableHTML(inf,id)}</article>`).join("")}</section>
 <div class="row-btns"><a class="btn primary" href="#/verbes/exos?tenses=${id}&mode=conj">Practicar ${T.name}</a><a class="btn" href="#/verbes/exos?tenses=${id}&mode=context">En contexto</a><a class="btn" href="#/comparer">Comparar con otros tiempos</a></div>`;
}

const COMPARISONS=[
 ["Passé composé vs imparfait","Acción terminada vs descripción o costumbre.",[["Hier, j'ai mangé une pizza.","Acción puntual."],["Quand j'étais petit, je mangeais beaucoup de pizza.","Costumbre."],["Je mangeais quand il a appelé.","Escena (imparfait) interrumpida por una acción (passé composé)."]]],
 ["Futur proche vs futur simple","Cercano / decidido vs planes, predicciones, escrito.",[["Je vais partir dans cinq minutes.","Inminente."],["Un jour, je partirai au Canada.","Plan lejano, proyecto."]]],
 ["Futur simple vs conditionnel","Lo que va a pasar vs lo que pasaría.",[["Si j'ai le temps, je viendrai.","Condición posible: si + presente → futuro."],["Si j'avais le temps, je viendrais.","Hipótesis: si + imparfait → condicional."]]],
 ["Indicatif vs subjonctif","Hecho vs voluntad, emoción, necesidad, duda.",[["Je sais qu'il vient.","Hecho → indicativo."],["Je veux qu'il vienne.","Voluntad → subjonctif."],["J'espère qu'il viendra.","Ojo: espérer va con indicativo."]]],
 ["Être vs avoir como auxiliares","Movimiento / cambio de estado y pronominales → être.",[["Elle est arrivée.","Movimiento: être + concordancia."],["Elle a mangé.","La mayoría: avoir."],["Elle a sorti la poubelle.","Con COD, sortir usa avoir."]]]
];
const POS={pres:0,imper:0,fproche:1,pc:-1,precent:-0.5,imp:-1.2,fut:1.5,pqp:-2,cond:0.8,ger:0,subj:0,condp:-0.6,futant:1.2,subjp:-0.8};
export function comparer(root,inf="manger",p=0){
 const verbOpts=VERBS.map(v=>`<option ${v.inf===inf?"selected":""}>${esc(v.inf)}</option>`).join("");
 const rows=ROUTE.map(t=>{ const f=conjugate(inf,t); const q=TENSE[t].single?0:f[p]?p:persons(t).find(x=>f[x]); return {t,f:q!=null?f[q]:null}; });
 const W=640,H=70,x=v=>W/2+v*120;
 root.innerHTML=`<a class="back" href="#/verbes">← Verbes</a><h1>Comparador de tiempos</h1>
 <form class="inline" id="cf"><label>Verbo <select name="v">${verbOpts}</select></label><label>Persona <select name="p">${[0,1,2,3,4,5].map(i=>`<option value="${i}" ${i===p?"selected":""}>${PERS_LABEL[i]}</option>`).join("")}</select></label></form>
 <svg class="timeline" viewBox="0 0 ${W} ${H}" role="img" aria-label="Línea de tiempo"><line x1="10" x2="${W-10}" y1="40" y2="40"/><line x1="${W/2}" x2="${W/2}" y1="28" y2="52" class="now"/><text x="${W/2}" y="20" class="tl-now">ahora</text><text x="14" y="64">pasado</text><text x="${W-14}" y="64" text-anchor="end">futuro</text>
  ${rows.filter(r=>["pqp","pc","imp","pres","fproche","fut","futant"].includes(r.t)).map(r=>`<circle cx="${x(POS[r.t])}" cy="40" r="6" class="tl-dot"><title>${TENSE[r.t].name}</title></circle><text x="${x(POS[r.t])}" y="${POS[r.t]%1?58:30}" class="tl-lab">${TENSE[r.t].name.replace("Plus-que-parfait","PQP").replace("Futur antérieur","F. ant.")}</text>`).join("")}</svg>
 ${KEY}
 <div class="scroll"><table class="cmp"><thead><tr><th>Tiempo</th><th>Forma</th><th>≈ español</th><th>Uso principal</th></tr></thead><tbody>${rows.map(r=>`<tr><th><a href="#/temps/${r.t}">${TENSE[r.t].name}</a></th><td>${segHTML(r.f)} ${r.f?sayBtn(r.f.text):""}</td><td>${esc(TENSE[r.t].es)}</td><td><small>${esc(TENSE[r.t].use[0])}</small></td></tr>`).join("")}</tbody></table></div>
 <h2>Comparaciones clave</h2><section class="grid2">${COMPARISONS.map(([h,d,ex])=>`<div class="card"><h3>${h}</h3><p class="muted">${d}</p>${ex.map(([fr,why])=>`<p class="sent">${esc(fr)} ${sayBtn(fr)}<br><small>${esc(why)}</small></p>`).join("")}</div>`).join("")}</section>`;
 const f=root.querySelector("#cf"); f.onchange=()=>{ location.hash=`#/comparer?v=${encodeURIComponent(f.v.value)}&p=${f.p.value}`; };
}
export function comparerVerbs(root,list=["prendre","apprendre","comprendre"],t="pres"){
 const opts=sel=>VERBS.map(v=>`<option ${v.inf===sel?"selected":""}>${esc(v.inf)}</option>`).join("");
 root.innerHTML=`<a class="back" href="#/verbes">← Verbes</a><h1>Comparar verbos</h1>
 <form class="inline" id="cv">${[0,1,2].map(i=>`<label>Verbo ${i+1} <select name="v${i}"><option value="">—</option>${opts(list[i])}</select></label>`).join("")}<label>Tiempo <select name="t">${ROUTE.map(x=>`<option value="${x}" ${x===t?"selected":""}>${TENSE[x].name}</option>`).join("")}</select></label></form>
 ${KEY}<div class="scroll"><table class="cmp"><thead><tr><th></th>${list.filter(Boolean).map(v=>`<th><a href="#/verbe/${encodeURIComponent(v)}">${esc(v)}</a><br><small>${FAM[VERB[v].fam].name}</small></th>`).join("")}</tr></thead><tbody>
 ${persons(t).map(p=>`<tr><th>${TENSE[t].single?"":PERS_LABEL[p]}</th>${list.filter(Boolean).map(v=>`<td>${segHTML(conjugate(v,t)[p])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const f=root.querySelector("#cv"); f.onchange=()=>{ const vs=[f.v0.value,f.v1.value,f.v2.value].filter(Boolean); location.hash=`#/comparer-verbes?v=${vs.map(encodeURIComponent).join(",")}&t=${f.t.value}`; };
}

export function exercises(root,params){
 const F=defaultFilter();
 if(params.tenses) F.tenses=params.tenses.split(",");
 if(params.fams) F.fams=params.fams.split(",");
 if(params.verbs) F.verbs=params.verbs.split(",");
 let mode=params.mode||"conj";
 const draw=()=>{
  root.innerHTML=`<a class="back" href="#/verbes">← Verbes</a><h1>Ejercicios de verbos</h1>
  <div class="modes">${VERB_MODES.map(([id,n,d])=>`<button class="mode ${id===mode?"on":""}" data-m="${id}"><b>${n}</b><small>${d}</small></button>`).join("")}</div>
  <details class="filters" ${innerWidth>700?"open":""}><summary>Filtros</summary>
   <h4>Tiempos</h4><div class="chips">${ROUTE.map(t=>chip(TENSE[t].name,`data-t="${t}"`,F.tenses.includes(t))).join("")}</div>
   <h4>Familias ${F.fams?`<button class="link" data-clear="fams">(todas)</button>`:""}</h4><div class="chips">${FAMILIES.map(f=>chip(f.name,`data-f="${esc(f.id)}"`,F.fams&&F.fams.includes(f.id))).join("")}</div>
   <h4>Personas</h4><div class="chips">${[0,1,2,3,4,5].map(p=>chip(PERS_LABEL[p],`data-p="${p}"`,F.persons.includes(p))).join("")}</div>
   <h4>Otros</h4><div class="chips">${chip("Solo irregulares (3.er grupo)",'data-o="irregular"',F.irregular)}${chip("Favoritos",'data-o="fav"',F.fav)}${chip("Con errores frecuentes",'data-o="errors"',F.errors)}${chip("Pendientes de repaso",'data-o="due"',F.due)}</div>
   <label class="inline">Nivel máximo <select id="lvl">${["A1","A2","B1","B2"].map(l=>`<option ${l===F.lvl?"selected":""}>${l}</option>`).join("")}</select></label>
   ${F.verbs?`<p>Solo: <b>${F.verbs.map(esc).join(", ")}</b> <button class="link" data-clear="verbs">(quitar)</button></p>`:""}
  </details>
  <div class="row-btns"><button class="btn primary big" id="go">Empezar (10 ejercicios)</button><button class="btn" id="sprint">Verb Sprint · 60 s</button></div>`;
  root.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw();});
  root.querySelector(".filters").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b)return;
   if(b.dataset.t){ const t=b.dataset.t; F.tenses=F.tenses.includes(t)?F.tenses.filter(x=>x!==t):[...F.tenses,t]; if(!F.tenses.length)F.tenses=[t]; }
   if(b.dataset.f){ const f=b.dataset.f; const cur=F.fams||[]; F.fams=cur.includes(f)?cur.filter(x=>x!==f):[...cur,f]; if(!F.fams.length)F.fams=null; }
   if(b.dataset.p){ const p=+b.dataset.p; F.persons=F.persons.includes(p)?F.persons.filter(x=>x!==p):[...F.persons,p]; if(!F.persons.length)F.persons=[p]; }
   if(b.dataset.o) F[b.dataset.o]=!F[b.dataset.o];
   if(b.dataset.clear) F[b.dataset.clear]=null;
   draw(); root.querySelector(".filters").open=true; });
  root.querySelector("#lvl").onchange=e=>{F.lvl=e.target.value;};
  root.querySelector("#go").onclick=()=>runSession(root,{title:VERB_MODES.find(m=>m[0]===mode)[1],total:10,next:()=>V[mode](F),exitHref:location.hash});
  root.querySelector("#sprint").onclick=()=>{ const rec=state().records; runSession(root,{title:"Verb Sprint",timed:60,next:()=>V.conj(F),exitHref:location.hash,
   onEnd:st=>{ const best=rec.sprint||0; if(st.ok>best){rec.sprint=st.ok;save();} return `<p>${st.ok>best?"🏆 ¡Nuevo récord!":"Tu récord: "+best}</p>`; }}); };
 };
 draw();
}
