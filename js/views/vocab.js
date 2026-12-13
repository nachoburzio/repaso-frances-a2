import { allWords, allCategories, display, wordById, lvlOk, LEVELS } from "../lexicon.js";
import { state, save, statusOf, masteryOf, toggleFav } from "../store.js";
import { VO, VOCAB_MODES, wordPool } from "../exercises.js";
import { runSession } from "../ui/runner.js";
import { esc, sayBtn, bar, lvlTag, modal, toast, STATUS_CLASS, segHTML } from "../ui/dom.js";
import { STATUS_LABEL } from "../engine/srs.js";
import { lookup, VERB, TENSE, PERS_LABEL, conjugate, VERBS, norm, flat } from "../engine/conjugate.js";

const wStatus=w=>{ const a=statusOf("w:"+w.id+":r"), b=statusOf("w:"+w.id+":p"); const o=["nuevo","aprendiendo","repasar","consolidando","aprendido","dominado"]; return o.indexOf(a)>o.indexOf(b)?a:b; };
export function wordSheet(w){
 const fav=state().fav.includes("w:"+w.id);
 const rel=allWords().filter(x=>x.cat===w.cat&&x.id!==w.id).slice(0,8);
 const d=modal(`<div class="wsheet">${w.img?`<div class="emoji xl">${w.img}</div>`:""}<h2>${esc(display(w))} ${sayBtn(display(w),"big")}</h2><p class="lead">${esc(w.es)}</p>
  <dl class="dl">${w.pos?`<dt>Categoría</dt><dd>${esc(w.pos)}</dd>`:""}${w.g?`<dt>Género</dt><dd>${w.g==="m"?"masculino":w.g==="f"?"femenino":"—"}</dd>`:""}${w.def?`<dt>Artículos</dt><dd>${esc(w.def)} · ${esc(w.indef||"—")}</dd>`:""}${w.plural&&w.plural!==w.fr?`<dt>Plural</dt><dd>${esc(w.plural)} ${sayBtn(w.plural)}</dd>`:w.plural?`<dt>Plural</dt><dd>${esc(w.plural)} (igual)</dd>`:""}${w.fem&&w.fem!==w.fr?`<dt>Femenino</dt><dd>${esc(w.fem)} ${sayBtn(w.fem)}</dd>`:""}<dt>Nivel</dt><dd>${lvlTag(w.lvl)}</dd>${w.lessonName?`<dt>Lección</dt><dd>${esc(w.lesson)} · ${esc(w.lessonName)}</dd>`:""}<dt>Estado</dt><dd><span class="st ${STATUS_CLASS[wStatus(w)]}">${STATUS_LABEL[wStatus(w)]}</span></dd></dl>
  ${w.ex?`<p class="sent">${esc(w.ex)} ${sayBtn(w.ex)}</p>`:""}${w.err?`<p class="warn">⚠ Error frecuente: ${esc(w.err)}</p>`:""}${w.note?`<p>${esc(w.note)}</p>`:""}
  ${rel.length?`<h3>Relacionadas</h3><p>${rel.map(r=>`<button class="link" data-w="${esc(r.id)}">${esc(display(r))}</button>`).join(" · ")}</p>`:""}
  <p class="fine">IPA: pendiente de verificar con una fuente fonética (no se inventa). Audio: voz francesa del dispositivo.</p>
  <div class="row-btns"><button class="btn fav ${fav?"on":""}">${fav?"★ En favoritos":"☆ Favorito"}</button><select class="addlist" aria-label="Agregar a lista"><option value="">+ Agregar a lista…</option>${Object.keys(state().lists).map(l=>`<option>${esc(l)}</option>`).join("")}</select></div></div>`);
 d.querySelector(".fav").onclick=e=>{ const on=toggleFav("w:"+w.id); e.target.classList.toggle("on",on); e.target.textContent=on?"★ En favoritos":"☆ Favorito"; };
 d.querySelector(".addlist").onchange=e=>{ const l=e.target.value; if(!l)return; const L=state().lists[l]; if(!L.includes(w.id))L.push(w.id); save(); toast(`Agregada a «${esc(l)}»`); e.target.value=""; };
 d.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ d.close(); wordSheet(wordById(b.dataset.w)); });
}

export function vocab(root,params={}){
 const cats=allCategories();
 const cat=params.cat||"";
 if(!cat){
  root.innerHTML=`<h1>Vocabulaire</h1><p class="lead">${allWords().length} palabras. Los sustantivos se aprenden siempre con su artículo y su género.</p>
  <div class="row-btns"><a class="btn primary" href="#/vocab/learn">Aprender un bloque nuevo</a><a class="btn" href="#/vocab/practice">Practicar (todas las modalidades)</a><a class="btn" href="#/dico">Diccionario y listas</a></div>
  <div class="cats">${cats.map(([id,n,ic])=>{ const ws=allWords().filter(w=>w.cat===id); const seen=ws.filter(w=>state().cards["w:"+w.id+":r"]||state().cards["w:"+w.id+":p"]).length; const m=ws.reduce((a,w)=>a+Math.max(masteryOf("w:"+w.id+":r"),masteryOf("w:"+w.id+":p")),0)/(ws.length||1);
   return `<a class="cat" href="#/vocab?cat=${id}"><span class="emoji">${ic}</span><b>${esc(n)}</b><small>${seen}/${ws.length} vistas</small>${bar(m,"green")}</a>`; }).join("")}</div>`;
  return;
 }
 const c=cats.find(x=>x[0]===cat), ws=allWords().filter(w=>w.cat===cat);
 const byLvl=LEVELS.map(l=>[l,ws.filter(w=>w.lvl===l)]).filter(x=>x[1].length);
 root.innerHTML=`<a class="back" href="#/vocab">← Categorías</a><h1>${c?c[2]+" "+esc(c[1]):"Categoría"}</h1>
 <div class="row-btns"><a class="btn primary" href="#/vocab/learn?cat=${cat}">Aprender (bloque)</a><a class="btn" href="#/vocab/practice?cat=${cat}">Practicar esta categoría</a></div>
 ${byLvl.map(([l,list])=>`<h2>${lvlTag(l)}</h2><div class="words">${list.map(w=>{ const s=wStatus(w); return `<button class="word" data-w="${esc(w.id)}">${w.img?`<span class="emoji">${w.img}</span>`:""}<b>${esc(display(w))}</b><small>${esc(w.es)}</small><span class="dot ${STATUS_CLASS[s]}" title="${STATUS_LABEL[s]}"></span></button>`; }).join("")}</div>`).join("")}`;
 root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>wordSheet(wordById(b.dataset.w)));
}
/* Bloque de palabras nuevas: primero se presentan (flashcards) y después se recuperan */
export function learn(root,params={}){
 const n=state().settings.block||10, seen=new Set(Object.keys(state().cards).filter(k=>k.startsWith("w:")).map(k=>k.slice(2).replace(/:(r|p|g)$/,"")));
 let pool=wordPool({cat:params.cat}).filter(w=>!seen.has(w.id));
 if(!pool.length){ root.innerHTML=`<a class="back" href="#/vocab">← Vocabulaire</a><p>Ya viste todas las palabras de este grupo en tu nivel. <a href="#/vocab/practice${params.cat?"?cat="+params.cat:""}">Practicalas</a>.</p>`; return; }
 const block=pool.slice(0,n), ids=block.map(x=>x.id);
 const q=[...block.map(w=>VO.flash({},w)),...block.map(w=>{ const e=VO.fr2es({ids}); return e; }),...block.map(w=>VO.es2fr({ids:[w.id]}))];
 let i=0; runSession(root,{title:`Bloque de ${block.length} palabras`,total:q.length,next:()=>q[i++],exitHref:"#/vocab"});
}
export function practice(root,params={}){
 let mode=params.mode||"mixed";
 const W={cat:params.cat||"",fav:false};
 root.innerHTML=`<a class="back" href="#/vocab">← Vocabulaire</a><h1>Practicar vocabulario</h1>
 <div class="modes">${[["mixed","Todo mezclado"],...VOCAB_MODES].map(([id,n])=>`<button class="mode ${id===mode?"on":""}" data-m="${id}"><b>${n}</b></button>`).join("")}</div>
 <label class="inline">Categoría <select id="cat"><option value="">Todas (hasta tu nivel)</option>${allCategories().map(([id,n])=>`<option value="${id}" ${id===W.cat?"selected":""}>${esc(n)}</option>`).join("")}</select></label>
 <label class="inline"><input type="checkbox" id="fav"> Solo favoritos</label>
 <div class="row-btns"><button class="btn primary big" id="go">Empezar (12)</button></div>`;
 root.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{ root.querySelectorAll(".mode").forEach(x=>x.classList.remove("on")); b.classList.add("on"); mode=b.dataset.m; });
 root.querySelector("#go").onclick=()=>{ W.cat=root.querySelector("#cat").value; W.fav=root.querySelector("#fav").checked;
  const modes=VOCAB_MODES.map(m=>m[0]).filter(m=>m!=="flash");
  runSession(root,{title:"Vocabulario",total:12,next:()=>VO[mode==="mixed"?modes[Math.floor(Math.random()*modes.length)]:mode](W),exitHref:location.hash}); };
}

/* ---------- Diccionario ---------- */
export function dico(root,params={}){
 const S=state();
 root.innerHTML=`<h1>Dictionnaire</h1>
 <input class="search big" type="search" placeholder="Palabra en francés o español, o una forma conjugada (prenaient, j'ai fait…)" value="${esc(params.q||"")}" aria-label="Buscar">
 <div class="dres"></div>
 <section class="grid2">
  <div class="card"><h2>Mis listas</h2><div class="lists"></div><form class="inline" id="newl"><input name="n" placeholder="Nueva lista" aria-label="Nombre de la lista"><button class="btn">Crear</button></form></div>
  <div class="card"><h2>Agregar una palabra</h2><form class="form" id="addw"><label>Francés <input name="fr" required></label><label>Español <input name="es" required></label><label>Género <select name="g"><option value="">—</option><option value="m">masculino</option><option value="f">femenino</option></select></label><label>Nota / ejemplo <input name="note"></label><button class="btn primary">Agregar</button></form>
   <h3>Importar vocabulario</h3><p class="muted">Pegá líneas «francés ; español» (una por línea).</p><textarea id="impv" rows="3" aria-label="Vocabulario a importar"></textarea><button class="btn" id="impb">Importar</button> <button class="btn" id="expv">Exportar mis palabras y listas</button></div>
 </section>`;
 const res=root.querySelector(".dres");
 const draw=()=>{ const q=root.querySelector(".search").value.trim(); if(!q){ res.innerHTML=favHTML(); bindRes(); return; }
  const nq=flat(norm(q));
  const forms=lookup(q).filter(x=>x.tense!=="inf");
  const vs=VERBS.filter(v=>flat(v.inf).includes(nq)||flat(norm(v.es)).includes(nq)).slice(0,8);
  const ws=allWords().filter(w=>flat(norm(w.fr)).includes(nq)||flat(norm(w.es)).includes(nq)).slice(0,30);
  res.innerHTML=`${forms.length?`<h3>Forma conjugada</h3><div class="forms">${[...new Map(forms.map(x=>[x.inf+x.tense+x.p,x])).values()].slice(0,8).map(x=>`<a class="fres" href="#/verbe/${encodeURIComponent(x.inf)}"><b>${esc(x.inf)}</b> · ${TENSE[x.tense].name} · ${PERS_LABEL[x.p]||""}<br>${segHTML(conjugate(x.inf,x.tense)[x.p])}<small>${esc(VERB[x.inf].es)}</small></a>`).join("")}</div>`:""}
   ${vs.length?`<h3>Verbos</h3><div class="vlist">${vs.map(v=>`<a class="vrow" href="#/verbe/${encodeURIComponent(v.inf)}"><b>${esc(v.inf)}</b><span>${esc(v.es)}</span>${lvlTag(v.lvl)}</a>`).join("")}</div>`:""}
   ${ws.length?`<h3>Palabras</h3><div class="words">${ws.map(w=>`<button class="word" data-w="${esc(w.id)}">${w.img?`<span class="emoji">${w.img}</span>`:""}<b>${esc(display(w))}</b><small>${esc(w.es)}</small></button>`).join("")}</div>`:""}
   ${!forms.length&&!vs.length&&!ws.length?`<p class="muted">Sin resultados para «${esc(q)}». Podés agregarla abajo.</p>`:""}`;
  bindRes(); };
 const favHTML=()=>{ const f=S.fav.filter(x=>x.startsWith("w:")).map(x=>wordById(x.slice(2))).filter(Boolean); const fv=S.fav.filter(x=>x.startsWith("v:")).map(x=>x.slice(2));
  return `<h3>Favoritos</h3>${f.length||fv.length?`<div class="words">${fv.map(v=>`<a class="word" href="#/verbe/${encodeURIComponent(v)}"><b>${esc(v)}</b><small>verbo</small></a>`).join("")}${f.map(w=>`<button class="word" data-w="${esc(w.id)}"><b>${esc(display(w))}</b><small>${esc(w.es)}</small></button>`).join("")}</div>`:`<p class="muted">Marcá palabras o verbos con ☆ para verlos acá.</p>`}`; };
 const bindRes=()=>res.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>wordSheet(wordById(b.dataset.w)));
 const drawLists=()=>{ root.querySelector(".lists").innerHTML=Object.entries(S.lists).map(([n,ids])=>`<div class="lrow2"><b>${esc(n)}</b> <small>${ids.length} palabras</small> ${ids.length?`<a class="btn sm" href="#/vocab/practice-list?l=${encodeURIComponent(n)}">Practicar</a>`:""}</div>`).join(""); };
 root.querySelector(".search").oninput=draw;
 root.querySelector("#newl").onsubmit=e=>{ e.preventDefault(); const n=e.target.n.value.trim(); if(n&&!S.lists[n]){ S.lists[n]=[]; save(); drawLists(); e.target.reset(); } };
 root.querySelector("#addw").onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target); const fr=fd.get("fr").trim(), es=fd.get("es").trim();
  S.custom.push({id:"user:"+Date.now(),fr,es,g:fd.get("g"),note:fd.get("note"),lvl:"A1",pos:fd.get("g")?"sustantivo":"",img:""}); save(); e.target.reset(); toast("Palabra agregada a «Mis palabras»"); };
 root.querySelector("#impb").onclick=()=>{ const lines=root.querySelector("#impv").value.split("\n").map(l=>l.split(/[;\t|]/)).filter(p=>p.length>=2&&p[0].trim()&&p[1].trim());
  lines.forEach((p,i)=>S.custom.push({id:"user:"+Date.now()+"-"+i,fr:p[0].trim(),es:p[1].trim(),g:"",lvl:"A1",pos:"",img:""})); save(); toast(`${lines.length} palabras importadas`); root.querySelector("#impv").value=""; };
 root.querySelector("#expv").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify({custom:S.custom,lists:S.lists,fav:S.fav},null,1)],{type:"application/json"})); a.download="mis-palabras.json"; a.click(); };
 drawLists(); draw();
}
export function practiceList(root,params){ const ids=state().lists[params.l]||[]; if(!ids.length){ root.innerHTML="Lista vacía"; return; }
 const modes=["fr2es","es2fr","audio"]; let i=0;
 runSession(root,{title:"Lista: "+params.l,total:Math.min(15,ids.length*2),next:()=>VO[modes[i++%3]]({ids}),exitHref:"#/dico"}); }
