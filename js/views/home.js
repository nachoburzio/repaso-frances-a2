import { state, streak, statusOf, masteryOf, dueKeys, setSetting, today, exportJSON, importJSON, resetAll, save } from "../store.js";
import { levelEstimate, recommendation, sessionMix, buildSession } from "../adaptive.js";
import { VERBS, FAMILIES, TENSE, verbsOf } from "../engine/conjugate.js";
import { ROUTE } from "../data/tenses.js";
import { LESSONS } from "../data/grammar.js";
import { allWords, allCategories } from "../lexicon.js";
import { esc, bar, fmtMin, toast, hasFrenchVoice, canSpeak } from "../ui/dom.js";
import { runSession } from "../ui/runner.js";
import { ERR_LABEL } from "../engine/diagnose.js";

export const MODULES=[
 ["vocab","Vocabulaire","Palabras por categorías, con género y audio","#/vocab","m-voc","Aa"],
 ["gram","Grammaire","Reglas, comparaciones y ejercicios","#/grammaire","m-gram","§"],
 ["verb","Verbes","Familias, motor de conjugación y 12 juegos","#/verbes","m-verb","→"],
 ["jeux","Jeux","Memory, ahorcado, sprint, supervivencia…","#/jeux","m-jeux","★"],
 ["read","Compréhension écrite","Lector interactivo y tus propios textos","#/lecture","m-read","¶"],
 ["oral","Compréhension orale","Dictados, sonidos y velocidad","#/oral","m-oral","♪"],
 ["conv","Conversation","Situaciones reales y construcción de frases","#/conversation","m-conv","“”"],
 ["rev","Révision intelligente","Lo que te toca repasar hoy","#/revision","m-rev","↻"],
 ["prog","Mon progrès","Estadísticas reales y matriz de dominio","#/progres","m-prog","↗"],
 ["dico","Dictionnaire","Buscá palabras y formas conjugadas","#/dico","m-dico","⌕"]
];
const isKnown=k=>["aprendido","dominado"].includes(statusOf(k));
export function metrics(){
 const C=state().cards, keys=Object.keys(C);
 const wIds=new Set(keys.filter(k=>k.startsWith("w:")).map(k=>k.slice(2).replace(/:(r|p|g)$/,"")));
 const wordsLearned=[...wIds].filter(id=>isKnown("w:"+id+":r")||isKnown("w:"+id+":p")).length;
 const vSeen=new Set(keys.filter(k=>k.startsWith("v:")).map(k=>k.split(":")[1]));
 const verbsMastered=[...vSeen].filter(inf=>keys.filter(k=>k.startsWith("v:"+inf+":")&&isKnown(k)).length>=2).length;
 const rules=LESSONS.filter(l=>isKnown("g:"+l.id)).length, rulesSeen=LESSONS.filter(l=>C["g:"+l.id]).length;
 return {wordsLearned,wordsSeen:wIds.size,verbsMastered,verbsSeen:vSeen.size,rules,rulesSeen,due:dueKeys().length};
}
function ring(v,label,sub){ const r=34,c=2*Math.PI*r,p=Math.min(1,v); return `<div class="ring"><svg viewBox="0 0 80 80" width="88" height="88" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="rg-bg"/><circle cx="40" cy="40" r="${r}" class="rg-fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" transform="rotate(-90 40 40)"/></svg><div><b>${label}</b><small>${sub}</small></div></div>`; }
export function heatmap(weeks=20){
 const D=state().days, end=new Date(); end.setHours(12); const start=new Date(end); start.setDate(start.getDate()-(weeks*7-1)-((end.getDay()+6)%7)+6-6);
 const first=new Date(end); first.setDate(first.getDate()-weeks*7+1); while(first.getDay()!==1) first.setDate(first.getDate()-1);
 let cells="", d=new Date(first), col=0; const max=Math.max(5,...Object.values(D).map(x=>x.n));
 while(d<=end){ const k=today(d.getTime()), n=D[k]?.n||0, lvl=n===0?0:Math.min(4,Math.ceil(n/max*4));
  const row=(d.getDay()+6)%7; cells+=`<rect x="${col*13}" y="${row*13}" width="11" height="11" rx="2" class="h${lvl}"><title>${k}: ${n} ejercicios</title></rect>`; if(row===6)col++; d.setDate(d.getDate()+1); }
 return `<svg class="heat" viewBox="0 0 ${(col+1)*13} 91" role="img" aria-label="Calendario de actividad">${cells}</svg><div class="heat-legend">menos <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> más</div>`;
}
export function weekly(n=10){
 const D=state().days, out=[]; const now=new Date(); now.setHours(12);
 for(let w=n-1;w>=0;w--){ let ex=0,ok=0,sec=0; for(let i=0;i<7;i++){ const d=new Date(now); d.setDate(d.getDate()-w*7-i); const x=D[today(d.getTime())]; if(x){ex+=x.n;ok+=x.ok;sec+=x.sec;} } out.push({ex,ok,sec,acc:ex?ok/ex:null}); }
 return out;
}
export function weeklyChart(){
 const W=weekly(10), mx=Math.max(1,...W.map(w=>w.sec/60)), H=120, bw=28;
 const pts=W.map((w,i)=>w.acc==null?null:[i*bw*1.4+bw/2+8,H-w.acc*H]).filter(Boolean);
 return `<svg class="chart" viewBox="0 0 ${W.length*bw*1.4+16} ${H+28}" role="img" aria-label="Evolución semanal: minutos (barras) y precisión (línea)">
  ${[0,.5,1].map(y=>`<line x1="0" x2="100%" y1="${H-y*H}" y2="${H-y*H}" class="grid"/>`).join("")}
  ${W.map((w,i)=>`<rect x="${i*bw*1.4+8}" y="${H-w.sec/60/mx*H}" width="${bw}" height="${w.sec/60/mx*H}" rx="4" class="cbar"><title>${Math.round(w.sec/60)} min · ${w.ex} ejercicios</title></rect><text x="${i*bw*1.4+8+bw/2}" y="${H+18}" class="clab">${i===W.length-1?"esta":"-"+(W.length-1-i)}</text>`).join("")}
  ${pts.length>1?`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" class="cline"/>`:""}${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="cdot"/>`).join("")}
 </svg><div class="legend"><span class="lg-bar"></span> minutos <span class="lg-line"></span> % de aciertos</div>`;
}

export function dashboard(root){
 const S=state(), m=metrics(), lv=levelEstimate(), rec=recommendation(), td=S.days[today()]||{n:0,ok:0,sec:0,xp:0}, goal=S.settings.goal;
 root.innerHTML=`
 <section class="hero">
  <div class="hero-l">
   <p class="eyebrow">Tu academia de francés</p>
   <h1>${lv.hasData?`Nivel estimado <span class="lvl-big">${lv.cur==="A0"?"inicio":lv.cur}</span>`:"Bienvenido/a"}</h1>
   ${lv.hasData?`<p>Hacia <b>${lv.next}</b>: ${Math.round(lv.progress*100)} %</p>${bar(lv.progress,"thick")}<p class="fine">Estimación de la app según lo que dominás. No es una certificación oficial del MCER.</p>`:`<p>Configurá tu nivel en <a href="#/ajustes">Ajustes</a> (ahora: <b>${S.settings.level}</b>) o hacé el <a href="#/diagnostico">diagnóstico inicial</a> opcional.</p>`}
  </div>
  <div class="hero-r">
   <a class="cta" href="#/sesion/${S.settings.lastMin||15}">Continuar aprendiendo <span>→</span></a>
   <div class="durs" role="group" aria-label="Duración de la sesión">${[5,10,15,20,30,60].map(n=>`<a class="chip ${n===(S.settings.lastMin||15)?"on":""}" href="#/sesion/${n}">${n} min</a>`).join("")}</div>
   <p class="fine">La sesión mezcla aprendizaje nuevo, repaso y tus errores (≈40 % verbos).</p>
  </div>
 </section>
 <section class="stats">
  ${ring(td.sec/60/goal,`${Math.round(td.sec/60)} / ${goal} min`,"objetivo de hoy")}
  <div class="stat"><b>🔥 ${streak()}</b><small>días de racha</small></div>
  <div class="stat"><b>${S.xp}</b><small>XP (solo por aciertos)</small></div>
  <div class="stat"><b>${m.wordsLearned}</b><small>palabras aprendidas · ${m.wordsSeen} vistas</small></div>
  <div class="stat"><b>${m.verbsMastered}</b><small>verbos dominados · ${m.verbsSeen} practicados</small></div>
  <div class="stat"><b>${m.rules}</b><small>reglas dominadas · ${m.rulesSeen} vistas</small></div>
  <a class="stat link" href="#/revision"><b>${m.due}</b><small>repasos pendientes</small></a>
 </section>
 <section class="rec card"><span class="rec-ic" aria-hidden="true">✦</span><div><p class="eyebrow">Recomendación</p><p>${rec.text}</p></div><a class="btn" href="${rec.href}">Ir</a></section>
 <section class="modules">${MODULES.map(([id,n,d,h,c,ic])=>`<a class="mod ${c}" href="${h}"><span class="mod-ic" aria-hidden="true">${ic}</span><b>${n}</b><small>${d}</small></a>`).join("")}</section>
 <section class="grid2">
  <div class="card"><h2>Actividad</h2>${heatmap(20)}</div>
  <div class="card"><h2>Evolución semanal</h2>${weeklyChart()}</div>
 </section>`;
}

export function session(root,min){
 setSetting("lastMin",min);
 const {items,mix}=buildSession(min); let i=0;
 runSession(root,{title:`Sesión de ${min} min`,total:items.length,next:()=>items[i++]||null,exitHref:"#/",
  onEnd:()=>`<p class="muted">Mezcla de esta sesión: verbos ${Math.round(mix.weights.verb*100)} % · vocabulario ${Math.round(mix.weights.vocab*100)} % · gramática ${Math.round(mix.weights.gram*100)} % · comprensión ${Math.round(mix.weights.comp*100)} %.</p>`});
}

export function progress(root){
 const S=state(), lv=levelEstimate(), m=metrics();
 const ts=ROUTE;
 const fams=FAMILIES.filter(f=>verbsOf(f.id).length);
 const cell=(f,t)=>{ const k="p:"+f.id+":"+t, c=S.cards[k], v=masteryOf(k); const n=(S.pv[f.id+":"+t]||[]).length;
  return `<td><a href="#/verbes/exos?fams=${encodeURIComponent(f.id)}&tenses=${t}&mode=conj" class="mx" style="--m:${v.toFixed(2)}" title="${f.name} · ${TENSE[t].name}: ${c?Math.round(v*100)+" % · "+c.ok+"✓ "+c.ko+"✗ · "+n+" verbo(s) distintos":"sin práctica"}">${c?Math.round(v*100):""}</a></td>`; };
 const errTypes={}; S.log.filter(x=>x.r===0&&x.e).forEach(x=>errTypes[x.e]=(errTypes[x.e]||0)+1);
 const em=Math.max(1,...Object.values(errTypes));
 const cats=allCategories().map(([id,n,ic])=>{ const ws=allWords().filter(w=>w.cat===id); const seen=ws.filter(w=>S.cards["w:"+w.id+":r"]||S.cards["w:"+w.id+":p"]); const mm=seen.length?seen.reduce((a,w)=>a+Math.max(masteryOf("w:"+w.id+":r"),masteryOf("w:"+w.id+":p")),0)/ws.length:0; return {n,ic,seen:seen.length,tot:ws.length,mm}; }).filter(c=>c.seen).sort((a,b)=>b.mm-a.mm);
 const byTense=ts.map(t=>{ const ks=Object.keys(S.cards).filter(k=>k.startsWith("p:")&&k.endsWith(":"+t)); return {t,v:ks.length?ks.reduce((a,k)=>a+masteryOf(k),0)/fams.length:0,n:ks.length}; });
 const tot=S.log.length, ok=S.log.filter(x=>x.r>0).length;
 const statusCount={}; Object.keys(S.cards).forEach(k=>{ const s=statusOf(k); statusCount[s]=(statusCount[s]||0)+1; });
 root.innerHTML=`<h1>Mon progrès</h1>
 <p class="muted">Todo lo que ves sale de tus respuestas reales (${tot} ejercicios registrados). Completar una lección no es lo mismo que dominarla: «dominado» exige varias respuestas correctas espaciadas en el tiempo.</p>
 <section class="grid3">
  <div class="card"><h2>Nivel estimado</h2><div class="lvl-big">${lv.cur==="A0"?"inicio":lv.cur}</div>${["A1","A2","B1"].map(L=>`<p class="lrow"><b>${L}</b> verbos ${bar(lv.detail[L].verb)} vocabulario ${bar(lv.detail[L].vocab)} gramática ${bar(lv.detail[L].gram)}</p>`).join("")}<p class="fine">No es una certificación oficial.</p></div>
  <div class="card"><h2>Precisión histórica</h2><div class="big-num">${tot?Math.round(ok/tot*100):0} %</div><p>${ok} de ${tot} correctos · ${fmtMin(Object.values(S.days).reduce((a,d)=>a+d.sec,0))} de estudio</p>
   <table class="mini-t">${["nuevo","aprendiendo","repasar","consolidando","aprendido","dominado"].map(s=>`<tr><td>${{nuevo:"Nuevo",aprendiendo:"En aprendizaje",repasar:"Necesita repaso",consolidando:"En consolidación",aprendido:"Aprendido",dominado:"Dominado"}[s]}</td><td>${statusCount[s]||0}</td></tr>`).join("")}</table></div>
  <div class="card"><h2>Errores frecuentes</h2>${Object.keys(errTypes).length?Object.entries(errTypes).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="hb"><span>${ERR_LABEL[k]||k}</span>${bar(n/em,"red")}<b>${n}</b></div>`).join(""):`<p class="muted">Todavía no hay errores registrados.</p>`}</div>
 </section>
 <section class="card"><h2>Matriz de dominio de verbos</h2><p class="muted">Familias en filas, tiempos en columnas. Cada celda muestra el dominio estimado (0–100) y abre ejercicios de esa combinación. Una familia necesita aciertos con varios verbos distintos para subir.</p>
  <div class="scroll"><table class="matrix"><thead><tr><th>Familia</th>${ts.map(t=>`<th><a href="#/temps/${t}">${TENSE[t].name}</a></th>`).join("")}</tr></thead><tbody>${fams.map(f=>`<tr><th><a href="#/famille/${encodeURIComponent(f.id)}">${f.name}</a></th>${ts.map(t=>cell(f,t)).join("")}</tr>`).join("")}</tbody></table></div></section>
 <section class="grid2">
  <div class="card"><h2>Dominio por tiempo verbal</h2>${byTense.map(x=>`<div class="hb"><span>${TENSE[x.t].name}</span>${bar(x.v)}<b>${Math.round(x.v*100)}</b></div>`).join("")}</div>
  <div class="card"><h2>Vocabulario por categoría</h2>${cats.length?cats.map(c=>`<div class="hb"><span>${c.ic} ${esc(c.n)}</span>${bar(c.mm,"green")}<b>${c.seen}/${c.tot}</b></div>`).join(""):`<p class="muted">Practicá vocabulario para ver tus categorías fuertes y débiles.</p>`}</div>
 </section>
 <section class="grid2"><div class="card"><h2>Actividad</h2>${heatmap(26)}</div><div class="card"><h2>Evolución semanal</h2>${weeklyChart()}</div></section>`;
}

export function settings(root){
 const S=state().settings;
 root.innerHTML=`<h1>Ajustes</h1>
 <form class="card form" id="setf">
  <label>Nivel de trabajo <select name="level">${["A1","A2","B1","B2"].map(l=>`<option ${l===S.level?"selected":""}>${l}</option>`).join("")}</select><small>Filtra verbos, tiempos, palabras y lecciones hasta ese nivel.</small></label>
  <label>Objetivo diario (minutos) <input type="number" name="goal" min="5" max="180" value="${S.goal}"></label>
  <label>Palabras nuevas por bloque <select name="block">${[5,10,15].map(n=>`<option ${n===S.block?"selected":""}>${n}</option>`).join("")}</select></label>
  <label>Velocidad de la voz <input type="range" name="rate" min="0.5" max="1.3" step="0.05" value="${S.rate}"><small>${hasFrenchVoice()?"Voz francesa del dispositivo detectada.":canSpeak()?"No se detectó una voz francesa: instalá una en los ajustes del sistema para mejor pronunciación.":"Este navegador no tiene síntesis de voz."}</small></label>
  <label>Tema <select name="theme">${[["auto","Automático"],["light","Claro"],["dark","Oscuro"]].map(([v,l])=>`<option value="${v}" ${v===S.theme?"selected":""}>${l}</option>`).join("")}</select></label>
  <button class="btn primary">Guardar</button>
 </form>
 <section class="card"><h2>Tus datos</h2><p>El progreso se guarda en este dispositivo (almacenamiento local del navegador). Para pasarlo a otro dispositivo, exportalo y volvé a importarlo.</p>
  <div class="row-btns"><button class="btn" id="exp">Exportar progreso</button><label class="btn">Importar progreso<input type="file" id="imp" accept="application/json" hidden></label><button class="btn bad" id="rst">Borrar todo</button></div></section>
 <section class="card"><h2>Otra herramienta</h2><p><a href="repaso/">Página de repaso de Mon alter ego 2 (dossiers 4 a 8)</a>: sigue disponible con su propio progreso.</p></section>`;
 const f=root.querySelector("#setf");
 f.onsubmit=e=>{ e.preventDefault(); const fd=new FormData(f); setSetting("level",fd.get("level")); setSetting("goal",+fd.get("goal")||15); setSetting("block",+fd.get("block")); setSetting("rate",+fd.get("rate")); setSetting("theme",fd.get("theme")); applyTheme(); toast("Ajustes guardados"); };
 root.querySelector("#exp").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([exportJSON()],{type:"application/json"})); a.download="academie-francais-progreso-"+today()+".json"; a.click(); };
 root.querySelector("#imp").onchange=e=>{ const file=e.target.files[0]; if(!file)return; file.text().then(t=>{ try{ importJSON(t); toast("Progreso importado"); location.reload(); }catch(err){ toast("No se pudo importar: "+err.message); } }); };
 root.querySelector("#rst").onclick=()=>{ if(confirm("¿Borrar todo el progreso de esta app? No se puede deshacer.")){ resetAll(); location.hash="#/"; location.reload(); } };
}
export function applyTheme(){ const t=state().settings.theme; document.documentElement.dataset.theme=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t; }
