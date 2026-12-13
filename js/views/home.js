import { state, streak, statusOf, masteryOf, dueKeys, setSetting, today, exportJSON, importJSON, resetAll, save, secondsByModule } from "../store.js";
import { levelEstimate, recommendation, sessionMix, buildSession, weakPatterns, nextTense } from "../adaptive.js";
import { VERB, FAMILIES, FAM, TENSE, verbsOf } from "../engine/conjugate.js";
import { ROUTE } from "../data/tenses.js";
import { LESSONS } from "../data/grammar.js";
import { allWords, allCategories, wordById, display } from "../lexicon.js";
import { esc, bar, fmtMin, toast, hasFrenchVoice, canSpeak, icon, pageHead, empty, MOD_COLOR, chip } from "../ui/dom.js";
import { heroArt } from "../ui/art.js";
import { runSession } from "../ui/runner.js";
import { ERR_LABEL } from "../engine/diagnose.js";
import { STATUS_LABEL } from "../engine/srs.js";

const AREAS=[["verb","Verbos",.40],["vocab","Vocabulario",.25],["gram","Gramática",.20],["comp","Comprensión",.15]];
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
/* Nombre legible de una tarjeta de repaso */
export function keyLabel(k){
 const p=k.split(":");
 if(p[0]==="v"&&VERB[p[1]]) return {t:p[1],s:TENSE[p[2]]?TENSE[p[2]].name:"",m:"verb"};
 if(p[0]==="p"&&FAM[p[1]]) return {t:"Familia "+FAM[p[1]].name,s:TENSE[p[2]]?TENSE[p[2]].name:"",m:"verb"};
 if(p[0]==="a"&&VERB[p[1]]) return {t:p[1],s:"auxiliar en passé composé",m:"verb"};
 if(p[0]==="f"&&FAM[p[1]]) return {t:"Familia "+FAM[p[1]].name,s:"reconocer el patrón",m:"verb"};
 if(p[0]==="w"){ const w=wordById(k.slice(2).replace(/:(r|p|g)$/,"")); if(w) return {t:display(w),s:k.endsWith(":p")?"producción (es → fr)":k.endsWith(":g")?"género / artículo":"reconocimiento",m:"vocab"}; }
 if(p[0]==="g"){ const L=LESSONS.find(l=>l.id===p[1]); if(L) return {t:L.title,s:"regla",m:"gram"}; }
 return {t:"Comprensión",s:"",m:"comp"};
}
/* Anillos de actividad: minutos de hoy por área frente al objetivo repartido 40/25/20/15 */
function rings(){
 const goal=state().settings.goal||15, sec=secondsByModule();
 const R=[54,42,30,18], C=r=>2*Math.PI*r;
 const svg=`<svg class="rings" viewBox="0 0 132 132" role="img" aria-label="Minutos de hoy por área frente al objetivo">${AREAS.map(([id,,w],i)=>{ const v=Math.min(1,sec[id]/60/(goal*w)); return `<circle cx="66" cy="66" r="${R[i]}" class="ring-bg" stroke-width="9"/><circle cx="66" cy="66" r="${R[i]}" class="ring-fg" stroke="${MOD_COLOR[id]}" stroke-width="9" stroke-dasharray="${C(R[i])}" stroke-dashoffset="${C(R[i])*(1-v)}" transform="rotate(-90 66 66)"${v===0?' stroke-opacity="0"':""}/>`; }).join("")}</svg>`;
 const leg=AREAS.map(([id,n,w])=>`<div><i style="background:${MOD_COLOR[id]}"></i><span>${n}</span><b class="num">${Math.round(sec[id]/60)}<span class="muted" style="font-weight:400">/${Math.max(1,Math.round(goal*w))} min</span></b></div>`).join("");
 return {svg,leg,total:Object.values(sec).reduce((a,b)=>a+b,0)/60,goal};
}
export function heatmap(weeks=20){
 const D=state().days, end=new Date(); end.setHours(12);
 const first=new Date(end); first.setDate(first.getDate()-weeks*7+1); while(first.getDay()!==1) first.setDate(first.getDate()-1);
 let cells="", d=new Date(first), col=0, active=0, total=0; const max=Math.max(5,...Object.values(D).map(x=>x.n));
 while(d<=end){ const k=today(d.getTime()), n=D[k]?.n||0, lvl=n===0?0:Math.min(4,Math.ceil(n/max*4)); if(n){active++;total+=n;}
  const row=(d.getDay()+6)%7; cells+=`<rect x="${col*13+18}" y="${row*13}" width="11" height="11" class="h${lvl}"><title>${k}: ${n} ejercicios</title></rect>`; if(row===6)col++; d.setDate(d.getDate()+1); }
 const days=["L","","M","","V","","D"].map((l,i)=>l?`<text x="0" y="${i*13+9}" class="axis-t" style="font:500 9px var(--sans);fill:var(--ink-3)">${l}</text>`:"").join("");
 return `<svg class="heat" viewBox="0 0 ${(col+1)*13+18} 91" role="img" aria-label="Actividad de las últimas ${weeks} semanas: ${active} días con práctica, ${total} ejercicios">${days}${cells}</svg><div class="heat-legend"><span>menos</span><i style="background:var(--line-2)"></i><i style="background:color-mix(in srgb,var(--success) 25%,var(--surface))"></i><i style="background:color-mix(in srgb,var(--success) 48%,var(--surface))"></i><i style="background:color-mix(in srgb,var(--success) 72%,var(--surface))"></i><i style="background:var(--success)"></i><span>más</span></div>`;
}
export function weekly(n=10){
 const D=state().days, out=[]; const now=new Date(); now.setHours(12);
 for(let w=n-1;w>=0;w--){ let ex=0,ok=0,sec=0; for(let i=0;i<7;i++){ const d=new Date(now); d.setDate(d.getDate()-w*7-i); const x=D[today(d.getTime())]; if(x){ex+=x.n;ok+=x.ok;sec+=x.sec;} } out.push({ex,ok,sec,acc:ex?ok/ex:null}); }
 return out;
}
export function weeklyChart(n=10){
 const W=weekly(n), mx=Math.max(10,...W.map(w=>w.sec/60)), H=150, L=34, step=(560-L)/W.length, bw=Math.min(28,step*.55);
 const pts=W.map((w,i)=>w.acc==null?null:[L+i*step+bw/2,H-w.acc*H]).filter(Boolean);
 return `<svg class="chart" viewBox="0 0 ${L+W.length*step} ${H+26}" role="img" aria-label="Evolución semanal: minutos por semana (barras) y porcentaje de aciertos (línea)">
  ${[0,.5,1].map(y=>`<line x1="${L-6}" x2="${L+W.length*step}" y1="${H-y*H}" y2="${H-y*H}" class="grid"/><text x="0" y="${H-y*H+4}" class="axis-t">${Math.round(y*100)}%</text>`).join("")}
  ${W.map((w,i)=>`<rect x="${L+i*step}" y="${H-w.sec/60/mx*H}" width="${bw}" height="${Math.max(0,w.sec/60/mx*H)}" rx="3" class="bar"><title>${Math.round(w.sec/60)} min · ${w.ex} ejercicios${w.acc!=null?" · "+Math.round(w.acc*100)+" % aciertos":""}</title></rect><text x="${L+i*step+bw/2}" y="${H+18}" class="axis-t" text-anchor="middle">${i===W.length-1?"esta":"−"+(W.length-1-i)}</text>`).join("")}
  ${pts.length>1?`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" class="line"/>`:""}${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="pt"/>`).join("")}
 </svg><div class="chart-legend"><span><i class="lg-bar"></i> minutos (máx. ${Math.round(mx)})</span><span><i class="lg-line"></i> % de aciertos</span></div>`;
}
/* dominio medio de un tiempo en las familias A1 (misma regla que nextTense) */
const tenseMastery=t=>{ const m=FAMILIES.filter(f=>f.lvl==="A1").map(f=>masteryOf("p:"+f.id+":"+t)); return m.reduce((a,b)=>a+b,0)/m.length; };
const tensePracticed=t=>Object.keys(state().cards).some(k=>k.startsWith("p:")&&k.endsWith(":"+t));

export function dashboard(root){
 const S=state(), m=metrics(), lv=levelEstimate(), rec=recommendation(), min=S.log.length?(S.settings.lastMin||15):10, mix=sessionMix(min);
 const hasData=S.log.length>0, R=rings(), due=dueKeys(), weak=weakPatterns().slice(0,4), nt=nextTense();
 const hour=new Date().getHours(), hello=hour<12?"Bonjour":hour<19?"Bon après-midi":"Bonsoir";
 const dateStr=new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"});
 const mixBar=`<div class="mix" aria-hidden="true">${AREAS.map(([id,,])=>`<i style="width:${(mix.weights[id]*100).toFixed(1)}%;background:${MOD_COLOR[id]}"></i>`).join("")}</div><div class="mix-legend">${AREAS.map(([id,n])=>`<span><i style="background:${MOD_COLOR[id]}"></i>${n} ${mix.counts[id]}</span>`).join("")}</div>`;
 root.innerHTML=`<div class="greet"><div><p class="eyebrow">${esc(dateStr)}</p><h1>${hello}.</h1></div>${hasData?`<p class="muted">${icon("flame",{size:18})} <b class="num">${streak()}</b> ${streak()===1?"día seguido":"días seguidos"} · nivel de trabajo <b>${S.settings.level}</b></p>`:""}</div>
 <div class="home" style="margin-top:24px">
  <div class="home-main">
   <section class="today" aria-labelledby="today-h">
    <div class="today-body">
     <p class="eyebrow">Sesión recomendada</p>
     <h2 id="today-h">${hasData?`${mix.n} ejercicios mezclados, ${min} minutos`:"Tu primera sesión: 10 minutos"}</h2>
     <p class="muted" style="margin:0">${hasData?`${due.length?`Incluye <b>${Math.min(due.length,mix.n)}</b> de tus ${due.length} repasos vencidos`:"No tenés repasos vencidos"}${weak.length?` y vuelve sobre <b>${FAM[weak[0].fam].name} · ${TENSE[weak[0].t].name}</b>, tu patrón con más errores`:""}. Sigue el recorrido en <b>${TENSE[nt].name}</b>.`:"El sistema arranca por lo básico y se ajusta con cada respuesta. No hace falta configurar nada."}</p>
     ${mixBar}
     <div class="dur" role="group" aria-label="Duración de la sesión">${[5,10,15,20,30].map(n=>`<a class="chip" aria-pressed="${n===min}" href="#/sesion/${n}" data-min="${n}">${n} min</a>`).join("")}</div>
     <div class="go-row"><a class="btn btn-primary btn-lg" href="#/sesion/${hasData?min:10}">${icon("play",{size:18})} Empezar sesión</a>${!hasData?`<a class="btn btn-ghost" href="#/diagnostico">Hacer el diagnóstico (18 preguntas)</a>`:`<a class="btn btn-ghost" href="${rec.href}">${icon("sparkle",{size:18})} Otra sugerencia</a>`}</div>
    </div>
    ${heroArt()}
   </section>

   <section aria-labelledby="route-h">
    <div class="section-head"><h2 id="route-h">Recorrido de tiempos</h2><a class="link" href="#/verbes/temps">Ver todos</a></div>
    <ol class="path">${ROUTE.slice(0,10).map(t=>{ const v=tenseMastery(t), pr=tensePracticed(t); const c=!pr?"":v>=.8?"p3":v>=.4?"p2":"p1";
     return `<li class="${t===nt?"next":""}"><span class="node ${c}" aria-hidden="true"></span><a href="#/temps/${t}">${TENSE[t].name}<small>${pr?Math.round(v*100)+" %":"sin evaluar"}</small></a></li>`; }).join("")}</ol>
   </section>

   <section aria-labelledby="queue-h">
    <div class="section-head"><h2 id="queue-h">Para repasar</h2>${due.length?`<a class="btn btn-sm" href="#/revision">${icon("review",{size:16})} Repasar ${Math.min(20,due.length)}</a>`:""}</div>
    ${due.length?`<ul class="list queue">${due.slice(0,5).map(k=>{ const L=keyLabel(k); return `<li><div class="row"><span class="row-ic" style="color:${MOD_COLOR[L.m]}">${icon(L.m==="verb"?"verb":L.m==="vocab"?"vocab":L.m==="gram"?"gram":"read",{size:20})}</span><span class="row-main"><b lang="fr">${esc(L.t)}</b><small>${esc(L.s)}</small></span><span class="st st-due">vencido</span></div></li>`; }).join("")}${due.length>5?`<li><a class="row" href="#/revision"><span class="row-main"><b>${due.length-5} más</b></span>${icon("chev")}</a></li>`:""}</ul>`
     :empty("review",hasData?"Nada vencido":"Todavía no hay repasos",hasData?"Lo que practicaste vuelve justo antes de que se te olvide. Hoy no te toca nada.":"Cuando practiques, cada palabra, verbo y regla se programa para volver en el momento justo.")}
   </section>

   ${weak.length?`<section aria-labelledby="weak-h"><div class="section-head"><h2 id="weak-h">Patrones con errores</h2><a class="link" href="#/revision">Detalle</a></div>
    <ul class="list">${weak.map(w=>`<li><a class="row" href="#/verbes/exos?fams=${encodeURIComponent(w.fam)}&tenses=${w.t}&mode=conj"><span class="row-main"><b>${FAM[w.fam].name} · ${TENSE[w.t].name}</b><small>${Object.entries(w.types).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k,n])=>`${ERR_LABEL[k]||k} × ${n}`).join(" · ")}</small></span><span class="small muted">practicar</span>${icon("chev")}</a></li>`).join("")}</ul></section>`:""}
  </div>

  <aside class="home-side" aria-label="Resumen">
   <section class="panel"><h2>Hoy</h2><div class="rings-card">${R.svg}<div class="ring-leg">${R.leg}</div></div><p class="muted small" style="margin:12px 0 0">${Math.round(R.total)} de ${R.goal} min del objetivo diario. <a href="#/ajustes">Cambiar objetivo</a></p></section>
   <section class="kpis" aria-label="Indicadores">
    <div class="kpi">${icon("flame")}<b>${streak()}</b><small>días de racha</small></div>
    <a class="kpi" href="#/revision" style="text-decoration:none;color:inherit">${icon("review")}<b>${m.due}</b><small>repasos pendientes</small></a>
    <div class="kpi">${icon("vocab")}<b>${m.wordsLearned}</b><small>palabras aprendidas · ${m.wordsSeen} vistas</small></div>
    <div class="kpi">${icon("verb")}<b>${m.verbsMastered}</b><small>verbos dominados · ${m.verbsSeen} practicados</small></div>
   </section>
   <section class="panel"><div class="section-head" style="margin-bottom:8px"><h2>Actividad</h2><a class="link small" href="#/progres">Progreso</a></div>${heatmap(16)}
    ${lv.hasData?`<p class="small" style="margin:12px 0 0">Nivel estimado <b>${lv.cur==="A0"?"inicial":lv.cur}</b> · hacia ${lv.next}: ${Math.round(lv.progress*100)} %</p>${bar(lv.progress,"","Avance hacia "+lv.next)}<p class="def">Estimación interna según lo que dominás; no es una certificación del MCER.</p>`:""}</section>
  </aside>
 </div>`;
 root.querySelectorAll("[data-min]").forEach(a=>a.addEventListener("click",()=>setSetting("lastMin",+a.dataset.min)));
}

export function session(root,min){
 setSetting("lastMin",min);
 const {items,mix}=buildSession(min); let i=0;
 runSession(root,{title:`Sesión de ${min} min`,total:items.length,next:()=>items[i++]||null,exitHref:"#/",
  onEnd:()=>`<p class="muted small">Mezcla de esta sesión: verbos ${Math.round(mix.weights.verb*100)} % · vocabulario ${Math.round(mix.weights.vocab*100)} % · gramática ${Math.round(mix.weights.gram*100)} % · comprensión ${Math.round(mix.weights.comp*100)} %.</p>`});
}

/* ---------- Progreso ---------- */
function longestStreak(){ const ks=Object.keys(state().days).filter(k=>state().days[k].n>0).sort(); let best=0,cur=0,prev=null;
 for(const k of ks){ const t=new Date(k+"T12:00").getTime(); cur=prev&&t-prev<1.5*864e5?cur+1:1; best=Math.max(best,cur); prev=t; } return best; }
export function badges(){
 const S=state(), m=metrics(), tot=Object.values(S.days).reduce((a,d)=>a+d.n,0), cards=Object.keys(S.cards).length;
 const famA1=FAMILIES.filter(f=>f.lvl==="A1"&&verbsOf(f.id).length), famDone=famA1.filter(f=>S.cards["p:"+f.id+":pres"]).length;
 return [
  ["Primer paso","Respondé tu primer ejercicio.",tot>=1,Math.min(1,tot)],
  ["Centenario","100 ejercicios respondidos.",tot>=100,Math.min(1,tot/100)],
  ["Quinientos","500 ejercicios respondidos.",tot>=500,Math.min(1,tot/500)],
  ["Constancia","7 días seguidos con práctica.",longestStreak()>=7,Math.min(1,longestStreak()/7)],
  ["Cincuenta palabras","50 palabras aprendidas (estado «aprendido» o «dominado»).",m.wordsLearned>=50,Math.min(1,m.wordsLearned/50)],
  ["Diez verbos","10 verbos dominados en al menos dos tiempos.",m.verbsMastered>=10,Math.min(1,m.verbsMastered/10)],
  ["Todas las familias","Practicar en presente cada familia A1.",famDone===famA1.length,famDone/famA1.length],
  ["Al día","Sin repasos vencidos teniendo 30 tarjetas o más.",cards>=30&&m.due===0,cards>=30?(m.due===0?1:.5):cards/30]
 ];
}
export function progress(root,q={}){
 const S=state(), lv=levelEstimate(), days=+(q.d||30), since=Date.now()-days*864e5;
 const L=S.log.filter(x=>x.t>=since), tot=L.length, ok=L.filter(x=>x.r>0).length;
 const secs=Object.entries(S.days).filter(([k])=>new Date(k+"T12:00").getTime()>=since).reduce((a,[,d])=>a+d.sec,0);
 const active=Object.entries(S.days).filter(([k,d])=>d.n&&new Date(k+"T12:00").getTime()>=since).length;
 const acc=a=>a.length?a.filter(x=>x.r>0).length/a.length:null;
 const recog=L.filter(x=>/^w:.*:r$/.test(x.k)||/^[fa]:/.test(x.k)), prod=L.filter(x=>/^w:.*:p$/.test(x.k)||/^v:/.test(x.k));
 const firstSeen={}; for(const x of S.log){ if(firstSeen[x.k]==null) firstSeen[x.k]=x.t; }
 const reten=L.filter(x=>x.t-firstSeen[x.k]>864e5);
 const pct=v=>v==null?`<span class="unrated">Sin evaluar</span>`:Math.round(v*100)+" %";
 const ts=ROUTE, fams=FAMILIES.filter(f=>verbsOf(f.id).length);
 const cell=(f,t)=>{ const k="p:"+f.id+":"+t, c=S.cards[k], v=masteryOf(k); const n=(S.pv[f.id+":"+t]||[]).length;
  return `<td><a href="#/verbes/exos?fams=${encodeURIComponent(f.id)}&tenses=${t}&mode=conj" class="mx${c?" v"+(v>=.6?" hi":""):""}" style="--m:${v.toFixed(2)}" aria-label="${f.name}, ${TENSE[t].name}: ${c?Math.round(v*100)+" por ciento, "+n+" verbos distintos":"sin evaluar"}">${c?Math.round(v*100):""}</a></td>`; };
 const errTypes={}; L.filter(x=>x.r===0&&x.e).forEach(x=>errTypes[x.e]=(errTypes[x.e]||0)+1);
 const errs=Object.entries(errTypes).sort((a,b)=>b[1]-a[1]), em=Math.max(1,...errs.map(e=>e[1]));
 const byTense=ts.map(t=>{ const ks=fams.map(f=>"p:"+f.id+":"+t).filter(k=>S.cards[k]); return {t,v:ks.length?ks.reduce((a,k)=>a+masteryOf(k),0)/fams.length:null}; });
 const cats=allCategories().map(([id,n])=>{ const ws=allWords().filter(w=>w.cat===id); const seen=ws.filter(w=>S.cards["w:"+w.id+":r"]||S.cards["w:"+w.id+":p"]); const mm=seen.length?seen.reduce((a,w)=>a+Math.max(masteryOf("w:"+w.id+":r"),masteryOf("w:"+w.id+":p")),0)/ws.length:0; return {n,seen:seen.length,tot:ws.length,mm}; }).filter(c=>c.seen).sort((a,b)=>b.mm-a.mm);
 const statusCount={}; Object.keys(S.cards).forEach(k=>{ const s=statusOf(k); statusCount[s]=(statusCount[s]||0)+1; });
 const B=badges();
 root.innerHTML=`${pageHead({title:"Progreso",lede:"Todo sale de tus respuestas reales. «Dominado» exige varias respuestas correctas espaciadas en el tiempo: completar una lección no alcanza.",actions:`<div class="tabs period" role="tablist" aria-label="Período">${[7,30,90].map(d=>`<a class="tab-btn" role="tab" aria-selected="${d===days}" href="#/progres?d=${d}">${d} días</a>`).join("")}</div>`})}
 ${!S.log.length?empty("prog","Todavía no hay datos","Cuando respondas ejercicios vas a ver acá tu precisión, tus errores frecuentes y el dominio de cada tiempo verbal. Nada se inventa.",`<a class="btn btn-primary" href="#/sesion/10">Empezar una sesión de 10 min</a>`):""}
 <div class="dash" style="margin-top:8px">
  <section class="span-12"><div class="stat-strip">
   <div><b class="num">${tot}</b><small>ejercicios en ${days} días</small></div>
   <div><b class="num">${pct(acc(L))}</b><small>aciertos</small></div>
   <div><b class="num">${fmtMin(secs)}</b><small>de estudio</small></div>
   <div><b class="num">${active}</b><small>días con práctica</small></div>
   <div><b class="num">${lv.hasData?(lv.cur==="A0"?"inicial":lv.cur):"—"}</b><small>nivel estimado${lv.hasData?` · ${Math.round(lv.progress*100)} % hacia ${lv.next}`:""}</small></div>
  </div><p class="def">Nivel estimado: combinación interna de dominio en verbos (40 %), vocabulario (35 %) y gramática (25 %). No es una certificación oficial.</p></section>

  <section class="panel span-5"><h2>Reconocer, producir, retener</h2>
   <div class="hbar"><span>Reconocimiento</span>${bar(acc(recog),"var(--m-vocab)","Reconocimiento")}<b>${pct(acc(recog))}</b></div>
   <div class="hbar"><span>Producción</span>${bar(acc(prod),"var(--m-verb)","Producción")}<b>${pct(acc(prod))}</b></div>
   <div class="hbar"><span>Retención</span>${bar(acc(reten),"var(--m-comp)","Retención")}<b>${pct(acc(reten))}</b></div>
   <p class="def">Reconocimiento: elegir la traducción, el auxiliar o la familia (${recog.length} respuestas). Producción: escribir la palabra o el verbo (${prod.length}). Retención: aciertos en elementos vistos por primera vez hace más de un día (${reten.length}).</p></section>

  <section class="panel span-7"><h2>Errores frecuentes</h2>${errs.length?errs.map(([k,n])=>`<div class="hbar"><span>${ERR_LABEL[k]||k}</span>${bar(n/em,"var(--error)",ERR_LABEL[k]||k)}<b class="num">${n}</b></div>`).join(""):`<p class="muted">Sin errores registrados en este período.</p>`}</section>

  <section class="panel span-7"><h2>Evolución semanal</h2>${weeklyChart(days<=7?4:days<=30?8:13)}</section>
  <section class="panel span-5"><h2>Actividad</h2>${heatmap(days<=30?12:20)}
   <table class="table" style="margin-top:12px"><caption class="vh">Tarjetas por estado</caption><tbody>${["nuevo","aprendiendo","repasar","consolidando","aprendido","dominado"].map(s=>`<tr><th scope="row"><span class="st ${({nuevo:"st-new",aprendiendo:"st-learn",consolidando:"st-cons",aprendido:"st-ok",dominado:"st-master",repasar:"st-due"})[s]}">${STATUS_LABEL[s]}</span></th><td class="num" style="text-align:right">${statusCount[s]||0}</td></tr>`).join("")}</tbody></table></section>

  <section class="span-12"><div class="section-head"><h2>Matriz de dominio · familias × tiempos</h2><p class="muted small">Cada celda abre ejercicios de esa combinación. Celda punteada = sin evaluar.</p></div>
   <div class="matrix-wrap"><table class="matrix"><thead><tr><th><span class="vh">Familia</span></th>${ts.map(t=>`<th><a href="#/temps/${t}"><span>${TENSE[t].name}</span></a></th>`).join("")}</tr></thead><tbody>${fams.map(f=>`<tr><th scope="row"><a href="#/famille/${encodeURIComponent(f.id)}">${f.name}</a></th>${ts.map(t=>cell(f,t)).join("")}</tr>`).join("")}</tbody></table></div></section>

  <section class="panel span-6"><h2>Dominio por tiempo verbal</h2>${byTense.map(x=>`<div class="hbar"><a href="#/temps/${x.t}">${TENSE[x.t].name}</a>${bar(x.v,"var(--m-verb)",TENSE[x.t].name)}<b class="num">${x.v==null?"—":Math.round(x.v*100)}</b></div>`).join("")}</section>
  <section class="panel span-6"><h2>Vocabulario por categoría</h2>${cats.length?cats.map(c=>`<div class="hbar"><span>${esc(c.n)}</span>${bar(c.mm,"var(--m-vocab)",c.n)}<b class="num">${c.seen}/${c.tot}</b></div>`).join(""):`<p class="muted">Practicá vocabulario para ver tus categorías fuertes y débiles.</p>`}</section>

  <section class="span-12"><div class="section-head"><h2>Logros</h2><p class="muted small">Calculados con tus datos; no se otorgan por abrir pantallas.</p></div>
   <div class="badges">${B.map(([n,d,got,p])=>`<div class="badge-item ${got?"got":""}"><span class="medal">${icon(got?"trophy":"lock",{size:20})}</span><div><b>${n}</b><small>${d}</small>${got?"":bar(p,"var(--warn)",n)}</div></div>`).join("")}</div></section>
 </div>`;
}

export function settings(root){
 const S=state().settings;
 root.innerHTML=`${pageHead({title:"Ajustes"})}
 <div class="practice-grid">
 <form class="panel form" id="setf">
  <label class="field">Nivel de trabajo <select name="level">${["A1","A2","B1","B2"].map(l=>`<option ${l===S.level?"selected":""}>${l}</option>`).join("")}</select><small>Filtra tiempos, palabras y lecciones hasta ese nivel. Los verbos se filtran por tier de frecuencia.</small></label>
  <label class="field">Objetivo diario (minutos) <input type="number" name="goal" min="5" max="180" value="${S.goal}"><small>Se reparte 40 % verbos, 25 % vocabulario, 20 % gramática y 15 % comprensión en los anillos del inicio.</small></label>
  <label class="field">Palabras nuevas por bloque <select name="block">${[5,10,15].map(n=>`<option ${n===S.block?"selected":""}>${n}</option>`).join("")}</select></label>
  <label class="field">Velocidad de la voz <input type="range" name="rate" min="0.5" max="1.3" step="0.05" value="${S.rate}"><small>${hasFrenchVoice()?"Voz francesa del dispositivo detectada.":canSpeak()?"No se detectó una voz francesa: instalá una en los ajustes del sistema para mejor pronunciación.":"Este navegador no tiene síntesis de voz."}</small></label>
  <label class="field">Tema <select name="theme">${[["auto","Automático (sistema)"],["light","Claro"],["dark","Oscuro"]].map(([v,l])=>`<option value="${v}" ${v===S.theme?"selected":""}>${l}</option>`).join("")}</select></label>
  <div><button class="btn btn-primary">Guardar</button></div>
 </form>
 <div style="display:grid;gap:20px;align-content:start">
 <section class="panel"><h2>Tus datos</h2><p class="muted">El progreso se guarda en este dispositivo (almacenamiento local del navegador). Para pasarlo a otro, exportalo y volvé a importarlo.</p>
  <div class="actions"><button class="btn" id="exp">${icon("download",{size:18})} Exportar</button><label class="btn">${icon("upload",{size:18})} Importar<input type="file" id="imp" accept="application/json" hidden></label><button class="btn btn-danger" id="rst">${icon("trash",{size:18})} Borrar todo</button></div></section>
 <section class="panel"><h2>Otras herramientas</h2><ul class="list" style="border:0"><li><a class="row" href="repaso/"><span class="row-main"><b>Repaso de Mon alter ego 2</b><small>Dossiers 4 a 8, con su propio progreso</small></span>${icon("external",{size:18})}</a></li><li><a class="row" href="#/sistema"><span class="row-main"><b>Design system</b><small>Colores, tipografía, componentes e ilustraciones de la app</small></span>${icon("chev")}</a></li></ul></section>
 </div></div>`;
 const f=root.querySelector("#setf");
 f.onsubmit=e=>{ e.preventDefault(); const fd=new FormData(f); setSetting("level",fd.get("level")); setSetting("goal",+fd.get("goal")||15); setSetting("block",+fd.get("block")); setSetting("rate",+fd.get("rate")); setSetting("theme",fd.get("theme")); applyTheme(); toast("Ajustes guardados"); };
 root.querySelector("#exp").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([exportJSON()],{type:"application/json"})); a.download="academie-francais-progreso-"+today()+".json"; a.click(); };
 root.querySelector("#imp").onchange=e=>{ const file=e.target.files[0]; if(!file)return; file.text().then(t=>{ try{ importJSON(t); toast("Progreso importado"); location.reload(); }catch(err){ toast("No se pudo importar: "+err.message); } }); };
 root.querySelector("#rst").onclick=()=>{ if(confirm("¿Borrar todo el progreso de esta app? No se puede deshacer. Te conviene exportarlo antes.")){ resetAll(); location.hash="#/"; location.reload(); } };
}
export function applyTheme(){ const t=state().settings.theme; const th=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t; document.documentElement.dataset.theme=th; document.querySelector('meta[name=theme-color]:not([media])')?.remove(); }
export function cycleTheme(){ const cur=document.documentElement.dataset.theme; setSetting("theme",cur==="dark"?"light":"dark"); applyTheme(); toast(cur==="dark"?"Tema claro":"Tema oscuro"); }
