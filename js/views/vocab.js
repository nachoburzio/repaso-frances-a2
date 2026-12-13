import { allWords, allCategories, display, wordById, lvlOk, LEVELS } from "../lexicon.js";
import { state, save, statusOf, masteryOf, toggleFav } from "../store.js";
import { VO, VOCAB_MODES, wordPool } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, sayBtn, bar, lvlTag, modal, toast, STATUS_CLASS, segHTML, icon, pageHead, empty, chip } from "../ui/dom.js";
import { catArt, wordArt, hasWordArt } from "../ui/art.js";
import { STATUS_LABEL, STATUS_ORDER } from "../engine/srs.js";
import { lookup, VERB, TENSE, PERS_LABEL, conjugate, VERBS, norm, flat } from "../engine/conjugate.js";

const wStatus=w=>{ const a=statusOf("w:"+w.id+":r"), b=statusOf("w:"+w.id+":p"); return STATUS_ORDER.indexOf(a)>STATUS_ORDER.indexOf(b)?a:b; };
const gMark=w=>w.g==="m"?`<span class="gmark m" title="masculino">m.</span>`:w.g==="f"?`<span class="gmark f" title="femenino">f.</span>`:"";
/* artículo coloreado por género (color + abreviatura, no solo color) */
const artHTML=w=>{ const d=display(w); if(!w.def) return esc(d); const art=w.def==="l'"?"l'":w.def; const rest=d.slice(art.length).trimStart(); return `<span class="art-${w.g||"x"}">${esc(art)}</span>${art.endsWith("'")?"":" "}${esc(rest)}`; };
const pic=w=>`<span class="wpic">${hasWordArt(w.id)?wordArt(w.id):`<span class="small muted" aria-hidden="true">${esc((w.fr.replace(/^(le |la |les |l')/,"")[0]||"").toUpperCase())}</span>`}</span>`;
export function wordSheet(w){
 const fav=state().fav.includes("w:"+w.id);
 const rel=allWords().filter(x=>x.cat===w.cat&&x.id!==w.id).slice(0,8);
 const d=modal(`<div class="wsheet"><div class="wsheet-top">${hasWordArt(w.id)?wordArt(w.id,w.es):catArt(w.cat)}<div><h2 lang="fr"><span>${artHTML(w)}</span> ${sayBtn(display(w),"lg")}</h2><p class="lede" style="margin:4px 0 0">${esc(w.es)}</p></div></div>
  <dl class="dl">${w.pos?`<dt>Categoría</dt><dd>${esc(w.pos)}</dd>`:""}${w.g?`<dt>Género</dt><dd>${w.g==="m"?"masculino":w.g==="f"?"femenino":"—"}</dd>`:""}${w.def?`<dt>Artículos</dt><dd lang="fr">${esc(w.def)} · ${esc(w.indef||"—")}</dd>`:""}${w.plural&&w.plural!==w.fr?`<dt>Plural</dt><dd lang="fr">${esc(w.plural)} ${sayBtn(w.plural)}</dd>`:w.plural?`<dt>Plural</dt><dd>${esc(w.plural)} (igual)</dd>`:""}${w.fem&&w.fem!==w.fr?`<dt>Femenino</dt><dd lang="fr">${esc(w.fem)} ${sayBtn(w.fem)}</dd>`:""}<dt>Nivel</dt><dd>${lvlTag(w.lvl)}</dd>${w.lessonName?`<dt>Lección</dt><dd>${esc(w.lesson)} · ${esc(w.lessonName)}</dd>`:""}<dt>Estado</dt><dd><span class="st ${STATUS_CLASS[wStatus(w)]}">${STATUS_LABEL[wStatus(w)]}</span></dd></dl>
  ${w.ex?`<div class="ex-sent">${sayBtn(w.ex)}<p lang="fr">${esc(w.ex)}</p></div>`:""}${w.err?`<div class="callout warn">${icon("alert")}<p><b>Error frecuente:</b> ${esc(w.err)}</p></div>`:""}${w.note?`<p>${esc(w.note)}</p>`:""}
  ${rel.length?`<div><h3 style="margin-bottom:6px">De la misma categoría</h3><p lang="fr">${rel.map(r=>`<button class="link" data-w="${esc(r.id)}">${esc(display(r))}</button>`).join(" · ")}</p></div>`:""}
  <p class="def">IPA: pendiente de verificar con una fuente fonética (no se inventa). Audio: voz francesa del dispositivo.</p>
  <div class="actions"><button class="btn${fav?" btn-success":""} fav" aria-pressed="${fav}">${icon("star",{size:18})} ${fav?"En favoritos":"Favorito"}</button><select class="addlist" aria-label="Agregar a una lista"><option value="">Agregar a una lista…</option>${Object.keys(state().lists).map(l=>`<option>${esc(l)}</option>`).join("")}</select></div></div>`,{label:display(w)});
 d.querySelector(".fav").onclick=e=>{ const on=toggleFav("w:"+w.id); const b=e.currentTarget; b.classList.toggle("btn-success",on); b.setAttribute("aria-pressed",on); b.innerHTML=`${icon("star",{size:18})} ${on?"En favoritos":"Favorito"}`; };
 d.querySelector(".addlist").onchange=e=>{ const l=e.target.value; if(!l)return; const L=state().lists[l]; if(!L.includes(w.id))L.push(w.id); save(); toast(`Agregada a «${esc(l)}»`); e.target.value=""; };
 d.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ d.close(); wordSheet(wordById(b.dataset.w)); });
}
const catStats=id=>{ const ws=allWords().filter(w=>w.cat===id); const C=state().cards; const seen=ws.filter(w=>C["w:"+w.id+":r"]||C["w:"+w.id+":p"]).length; const m=seen?ws.reduce((a,w)=>a+Math.max(masteryOf("w:"+w.id+":r"),masteryOf("w:"+w.id+":p")),0)/ws.length:null; return {n:ws.length,seen,m}; };

export function vocab(root,params={}){
 const cats=allCategories();
 const cat=params.cat||"";
 if(!cat){
  const core=cats.filter(c=>!c[0].startsWith("mae")&&c[0]!=="custom"), mae=cats.filter(c=>c[0].startsWith("mae")), mine=cats.filter(c=>c[0]==="custom");
  const grid=list=>`<div class="cat-grid">${list.map(([id,n])=>{ const s=catStats(id);
   return `<a class="cat" href="#/vocab?cat=${id}">${catArt(id)}<b>${esc(n)}</b><span class="cat-meta"><span>${s.seen}/${s.n}</span>${bar(s.m,"var(--m-vocab)","Dominio de "+n)}</span></a>`; }).join("")}</div>`;
  root.innerHTML=`${pageHead({title:"Vocabulaire",lede:`${allWords().length} palabras. Los sustantivos se aprenden siempre con su artículo: el color y la abreviatura marcan el género (<span class="art-m">le</span> masculino, <span class="art-f">la</span> femenino).`,actions:`<a class="btn btn-primary" href="#/vocab/learn">${icon("plus",{size:18})} Bloque nuevo</a><a class="btn" href="#/vocab/practice">${icon("practice",{size:18})} Practicar</a>`})}
  <h2 style="margin-bottom:16px">Vocabulario esencial</h2>${grid(core)}
  <h2 style="margin:48px 0 16px">Mon alter ego 2</h2>${grid(mae)}
  ${mine.length?`<h2 style="margin:48px 0 16px">Tus palabras</h2>${grid(mine)}`:""}
  <p class="def" style="margin-top:32px">¿Buscás una palabra o una forma conjugada? Usá el <a href="#/dico">diccionario</a>.</p>`;
  return;
 }
 const c=cats.find(x=>x[0]===cat), ws=allWords().filter(w=>w.cat===cat), s=catStats(cat);
 if(!c){ root.innerHTML=empty("vocab","Categoría no encontrada","",`<a class="btn" href="#/vocab">Volver</a>`); return; }
 const byLvl=LEVELS.map(l=>[l,ws.filter(w=>w.lvl===l)]).filter(x=>x[1].length);
 root.innerHTML=`<a class="crumb" href="#/vocab">${icon("back",{size:16})}Categorías</a>
 <div class="cat-hero">${catArt(cat,c[1])}<div><h1>${esc(c[1])}</h1><p class="lede">${s.n} palabras · ${s.seen} ${s.seen===1?"vista":"vistas"}</p>${bar(s.m,"var(--m-vocab)","Dominio de la categoría")}<div class="actions" style="margin-top:16px"><a class="btn btn-primary" href="#/vocab/learn?cat=${cat}">${icon("plus",{size:18})} Aprender un bloque</a><a class="btn" href="#/vocab/practice?cat=${cat}">${icon("practice",{size:18})} Practicar</a></div></div></div>
 ${byLvl.map(([l,list])=>`<div class="section-head" style="margin-top:32px"><h2>${lvlTag(l)} <span class="muted small" style="font-weight:400">${list.length} palabras</span></h2></div><div class="words">${list.map(w=>{ const st=wStatus(w); return `<button class="word" data-w="${esc(w.id)}">${pic(w)}<span><b lang="fr">${artHTML(w)}</b><small>${esc(w.es)}</small></span><span class="st ${STATUS_CLASS[st]}" title="${STATUS_LABEL[st]}"><span class="vh">${STATUS_LABEL[st]}</span></span></button>`; }).join("")}</div>`).join("")}`;
 root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>wordSheet(wordById(b.dataset.w)));
}
/* Bloque de palabras nuevas: primero se presentan (flashcards) y después se recuperan */
export function learn(root,params={}){
 const n=state().settings.block||10, seen=new Set(Object.keys(state().cards).filter(k=>k.startsWith("w:")).map(k=>k.slice(2).replace(/:(r|p|g)$/,"")));
 const pool=wordPool({cat:params.cat}).filter(w=>!seen.has(w.id));
 if(!pool.length){ root.innerHTML=`<a class="crumb" href="#/vocab">${icon("back",{size:16})}Vocabulaire</a>${empty("done","Ya viste todas","Ya pasaste por todas las palabras de este grupo en tu nivel.",`<a class="btn btn-primary" href="#/vocab/practice${params.cat?"?cat="+params.cat:""}">Practicarlas</a>`)}`; return; }
 const block=pool.slice(0,n), ids=block.map(x=>x.id);
 const q=[...block.map(w=>VO.flash({},w)),...block.map(()=>VO.fr2es({ids})),...block.map(w=>VO.es2fr({ids:[w.id]}))];
 let i=0; runSession(root,{title:`Bloque de ${block.length} palabras`,total:q.length,next:()=>q[i++],exitHref:params.cat?"#/vocab?cat="+params.cat:"#/vocab"});
}
export function practice(root,params={}){
 let mode=params.mode||"mixed";
 const W={cat:params.cat||"",fav:false};
 const desc={mixed:"Todas las modalidades",flash:"Mostrá y evaluate",fr2es:"Reconocer el significado",es2fr:"Producir la palabra",img:"Ilustración → palabra",audio:"Oído → palabra",article:"Género y artículo",complete:"La palabra en su frase",match:"Cinco parejas",scramble:"Ordenar letras",intruder:"Encontrar la que no va"};
 root.innerHTML=`<a class="crumb" href="#/vocab">${icon("back",{size:16})}Vocabulaire</a>${pageHead({title:"Practicar vocabulario"})}
 <div class="mode-grid" role="group" aria-label="Modalidad">${[["mixed","Todo mezclado"],...VOCAB_MODES].map(([id,n])=>`<button class="mode" data-m="${id}" aria-pressed="${id===mode}"><b>${n}</b><small>${desc[id]||""}</small></button>`).join("")}</div>
 <div class="actions" style="margin-top:24px"><label class="inline-field">Categoría <select id="cat"><option value="">Todas (hasta tu nivel)</option>${allCategories().map(([id,n])=>`<option value="${id}" ${id===W.cat?"selected":""}>${esc(n)}</option>`).join("")}</select></label><label class="inline-field"><input type="checkbox" id="fav"> Solo favoritos</label></div>
 <div class="start-bar"><p class="summary" style="margin:0">12 ejercicios</p><button class="btn btn-primary" id="go">${icon("play",{size:18})} Empezar</button></div>`;
 root.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{ root.querySelectorAll(".mode").forEach(x=>x.setAttribute("aria-pressed",x===b)); mode=b.dataset.m; });
 root.querySelector("#go").onclick=()=>{ W.cat=root.querySelector("#cat").value; W.fav=root.querySelector("#fav").checked;
  const modes=VOCAB_MODES.map(m=>m[0]).filter(m=>m!=="flash");
  runSession(root,{title:"Vocabulario",total:12,next:()=>VO[mode==="mixed"?modes[Math.floor(Math.random()*modes.length)]:mode](W),exitHref:location.hash}); };
}

/* ---------- Diccionario ---------- */
export function dico(root,params={}){
 const S=state();
 root.innerHTML=`${pageHead({title:"Dictionnaire",lede:"Buscá palabras en francés o español, o pegá una forma conjugada: la app te dice de qué verbo, tiempo y persona es."})}
 <div class="search">${icon("dico")}<input type="search" id="dq" placeholder="prenaient, j'ai fait, ventana…" value="${esc(params.q||"")}" aria-label="Buscar"></div>
 <div class="dres" aria-live="polite" style="margin-top:24px"></div>
 <div class="two" style="margin-top:48px">
  <section><h2 style="margin-bottom:12px">Mis listas</h2><ul class="list lists"></ul><form class="actions" id="newl" style="margin-top:12px"><input name="n" placeholder="Nombre de la lista" aria-label="Nombre de la lista nueva"><button class="btn">${icon("plus",{size:18})} Crear</button></form></section>
  <section><h2 style="margin-bottom:12px">Agregar palabras</h2><form class="form" id="addw"><div class="two" style="gap:12px"><label class="field">Francés <input name="fr" required lang="fr"></label><label class="field">Español <input name="es" required></label></div><div class="two" style="gap:12px"><label class="field">Género <select name="g"><option value="">—</option><option value="m">masculino</option><option value="f">femenino</option></select></label><label class="field">Nota o ejemplo <input name="note"></label></div><div><button class="btn btn-primary">Agregar</button></div></form>
   <details style="margin-top:20px"><summary style="cursor:pointer;font-weight:600">Importar o exportar</summary><p class="muted small">Pegá líneas «francés ; español», una por línea.</p><textarea id="impv" rows="3" aria-label="Vocabulario a importar"></textarea><div class="actions" style="margin-top:8px"><button class="btn" id="impb">${icon("upload",{size:18})} Importar</button><button class="btn" id="expv">${icon("download",{size:18})} Exportar mis palabras y listas</button></div></details></section>
 </div>`;
 const res=root.querySelector(".dres");
 const wordRow=w=>`<button class="word" data-w="${esc(w.id)}">${pic(w)}<span><b lang="fr">${artHTML(w)}</b><small>${esc(w.es)}</small></span>${gMark(w)}</button>`;
 const draw=()=>{ const q=root.querySelector("#dq").value.trim(); if(!q){ res.innerHTML=favHTML(); bindRes(); return; }
  const nq=flat(norm(q));
  const forms=lookup(q).filter(x=>x.tense!=="inf");
  const vs=VERBS.filter(v=>flat(v.inf).includes(nq)||flat(norm(v.es)).includes(nq)).slice(0,10);
  const ws=allWords().filter(w=>flat(norm(w.fr)).includes(nq)||flat(norm(w.es)).includes(nq)).slice(0,30);
  res.innerHTML=`${forms.length?`<h3 style="margin-bottom:8px">Forma conjugada</h3><div class="forms">${[...new Map(forms.map(x=>[x.inf+x.tense+x.p,x])).values()].slice(0,8).map(x=>`<a class="fres" href="#/verbe/${encodeURIComponent(x.inf)}"><b lang="fr">${esc(x.inf)}</b> · ${TENSE[x.tense].name}${TENSE[x.tense].single?"":" · "+(PERS_LABEL[x.p]||"")}<br><span class="serif" lang="fr" style="font-size:18px">${segHTML(conjugate(x.inf,x.tense)[x.p])}</span><small>${esc(VERB[x.inf].es)}</small></a>`).join("")}</div>`:""}
   ${vs.length?`<h3 style="margin:24px 0 8px">Verbos</h3><div class="vgrid">${vs.map(v=>`<a class="vitem" href="#/verbe/${encodeURIComponent(v.inf)}"><span class="rk">${v.rank||""}</span><b lang="fr">${esc(v.inf)}</b><small>${esc(v.es)}</small></a>`).join("")}</div>`:""}
   ${ws.length?`<h3 style="margin:24px 0 8px">Palabras</h3><div class="words">${ws.map(wordRow).join("")}</div>`:""}
   ${!forms.length&&!vs.length&&!ws.length?empty("dico","Sin resultados",`«${esc(q)}» no está en el diccionario de la app. Podés agregarla con el formulario de abajo.`):""}`;
  bindRes(); };
 const favHTML=()=>{ const f=S.fav.filter(x=>x.startsWith("w:")).map(x=>wordById(x.slice(2))).filter(Boolean); const fv=S.fav.filter(x=>x.startsWith("v:")).map(x=>x.slice(2)).filter(v=>VERB[v]);
  return `<h2 style="margin-bottom:12px">Favoritos</h2>${f.length||fv.length?`${fv.length?`<div class="vgrid">${fv.map(v=>`<a class="vitem" href="#/verbe/${encodeURIComponent(v)}"><b lang="fr">${esc(v)}</b><small>${esc(VERB[v].es)}</small></a>`).join("")}</div>`:""}${f.length?`<div class="words">${f.map(wordRow).join("")}</div>`:""}`:empty("dico","Sin favoritos todavía","Marcá palabras o verbos con la estrella para tenerlos acá.")}`; };
 const bindRes=()=>res.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>wordSheet(wordById(b.dataset.w)));
 const drawLists=()=>{ root.querySelector(".lists").innerHTML=Object.entries(S.lists).map(([n,ids])=>`<li><div class="row"><span class="row-main"><b>${esc(n)}</b><small>${ids.length} palabra${ids.length===1?"":"s"}</small></span>${ids.length?`<a class="btn btn-sm" href="#/vocab/practice-list?l=${encodeURIComponent(n)}">Practicar</a>`:`<span class="small muted">vacía</span>`}</div></li>`).join(""); };
 root.querySelector("#dq").oninput=draw;
 root.querySelector("#newl").onsubmit=e=>{ e.preventDefault(); const n=e.target.n.value.trim(); if(n&&!S.lists[n]){ S.lists[n]=[]; save(); drawLists(); e.target.reset(); toast(`Lista «${esc(n)}» creada`); } };
 root.querySelector("#addw").onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target); const fr=fd.get("fr").trim(), es=fd.get("es").trim();
  S.custom.push({id:"user:"+Date.now(),fr,es,g:fd.get("g"),note:fd.get("note"),lvl:"A1",pos:fd.get("g")?"sustantivo":"",img:""}); save(); e.target.reset(); toast("Palabra agregada a «Mis palabras»"); };
 root.querySelector("#impb").onclick=()=>{ const lines=root.querySelector("#impv").value.split("\n").map(l=>l.split(/[;\t|]/)).filter(p=>p.length>=2&&p[0].trim()&&p[1].trim());
  lines.forEach((p,i)=>S.custom.push({id:"user:"+Date.now()+"-"+i,fr:p[0].trim(),es:p[1].trim(),g:"",lvl:"A1",pos:"",img:""})); save(); toast(`${lines.length} palabras importadas`); root.querySelector("#impv").value=""; };
 root.querySelector("#expv").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify({custom:S.custom,lists:S.lists,fav:S.fav},null,1)],{type:"application/json"})); a.download="mis-palabras.json"; a.click(); };
 drawLists(); draw();
}
export function practiceList(root,params){ const ids=(state().lists[params.l]||[]).filter(id=>wordById(id)); if(!ids.length){ root.innerHTML=empty("vocab","Lista vacía","Agregá palabras desde su ficha.",`<a class="btn" href="#/dico">Volver</a>`); return; }
 const modes=["fr2es","es2fr","audio"]; let i=0;
 runSession(root,{title:"Lista: "+params.l,total:Math.min(15,ids.length*2),next:()=>VO[modes[i++%3]]({ids}),exitHref:"#/dico"}); }
