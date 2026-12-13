/* Aprendizaje adaptativo: sesiones personalizadas, estimación de nivel y recomendaciones.
   Distribución inicial 40 % verbos · 25 % vocabulario · 20 % gramática · 15 % comprensión,
   ajustada por repasos pendientes y tasa de error reciente de cada módulo. */
import { state, dueKeys, statusOf, masteryOf } from "./store.js";
import { V, VO, grammarEx, compEx, defaultFilter, wordPool } from "./exercises.js";
import { VERBS, FAM, TENSE, core, verbsOf, FAMILIES } from "./engine/conjugate.js";
import { ROUTE } from "./data/tenses.js";
import { LESSONS } from "./data/grammar.js";
import { allWords, wordById, lvlOk } from "./lexicon.js";
import { pick, shuffle } from "./ui/dom.js";
const LV=["A1","A2","B1","B2"];
const BASE={verb:.40,vocab:.25,gram:.20,comp:.15};

function recentErr(mod){ const L=state().log.filter(x=>x.m===mod).slice(-60); if(L.length<5) return 0.3; return L.filter(x=>x.r===0).length/L.length; }
export function sessionMix(minutes){
 const due={verb:dueKeys("v:").length+dueKeys("p:").length/2,vocab:dueKeys("w:").length,gram:dueKeys("g:").length,comp:dueKeys("d:").length+dueKeys("r:").length};
 const w={}; for(const m in BASE) w[m]=BASE[m]*(1+Math.min(1,due[m]/12)*0.5+recentErr(m)*0.6);
 const tot=Object.values(w).reduce((a,b)=>a+b,0); const n=Math.max(5,Math.round(minutes*2.4));
 const c={}; let used=0; for(const m in w){ c[m]=Math.round(n*w[m]/tot); used+=c[m]; } c.verb+=n-used;
 return {n,counts:c,weights:Object.fromEntries(Object.entries(w).map(([k,v])=>[k,v/tot])),due};
}
/* Patrones débiles: familia×tiempo con errores recientes */
export function weakPatterns(){ return Object.entries(state().errs).filter(([,e])=>e.n>=1).sort((a,b)=>b[1].n-a[1].n).map(([k,e])=>({k,fam:k.split(":")[0],t:k.split(":")[1],n:e.n,types:e.types,inf:e.inf})); }

/* Construye la lista de ejercicios de una sesión */
export function buildSession(minutes){
 const L=state().settings.level, F=defaultFilter(), mix=sessionMix(minutes), out=[];
 // VERBOS: repasos vencidos → patrones débiles (con OTRO verbo de la misma familia) → nuevos del recorrido
 const vdue=dueKeys("v:").map(k=>k.split(":")).filter(x=>VERBS.some(v=>v.inf===x[1]));
 const weak=weakPatterns();
 for(let i=0;i<mix.counts.verb;i++){
  let ex;
  if(i%3===0&&vdue.length){ const [,inf,t]=vdue.shift(); ex=V[pick(["conj","conj","table"])]({...F,verbs:[inf],tenses:[t]}); ex.why="Repaso programado"; }
  else if(i%3===1&&weak.length){ const w=weak[i%weak.length]; const others=verbsOf(w.fam).filter(v=>v.inf!==w.inf&&lvlOk(v.lvl,L)).map(v=>v.inf);
   ex=V.conj({...F,verbs:others.length?others:[w.inf],tenses:[w.t]}); ex.why=`Comprobar la regla: ${FAM[w.fam].name} · ${TENSE[w.t].name}`; }
  else { const t=nextTense(); ex=V[pick(["conj","conj","build","table","context","aux","family","pattern","ending","whichtense"])]({...F,tenses:[t]}); ex.why="Práctica del recorrido"; }
  out.push(ex);
 }
 // VOCABULARIO: vencidas primero, luego un bloque de palabras nuevas (flashcard + recuperación)
 const wdue=dueKeys("w:").map(k=>k.slice(2).replace(/:(r|p|g)$/,"")).map(wordById).filter(Boolean);
 const seen=new Set(Object.keys(state().cards).filter(k=>k.startsWith("w:")).map(k=>k.slice(2).replace(/:(r|p|g)$/,"")));
 const fresh=shuffle(allWords().filter(w=>lvlOk(w.lvl,L)&&!seen.has(w.id)&&w.src==="core")).slice(0,Math.min(state().settings.block||10,Math.ceil(mix.counts.vocab/2)));
 const vq=[];
 for(const w of wdue.slice(0,mix.counts.vocab)) vq.push(pick([VO.es2fr,VO.fr2es,VO.audio,VO.article]).call(null,{ids:[w.id]}));
 for(const w of fresh){ if(vq.length>=mix.counts.vocab)break; vq.push(VO.flash({},w)); }
 while(vq.length<mix.counts.vocab) vq.push(VO[pick(["fr2es","es2fr","img","audio","article","complete"])]({lvl:L}));
 out.push(...vq);
 // GRAMÁTICA: lecciones vencidas, luego la próxima no dominada
 const gl=LESSONS.filter(l=>lvlOk(l.lvl,L));
 const gdue=dueKeys("g:").map(k=>k.slice(2));
 for(let i=0;i<mix.counts.gram;i++){ const id=gdue[i]||(gl.find(l=>["nuevo","aprendiendo","repasar"].includes(statusOf("g:"+l.id)))||pick(gl)).id; out.push(grammarEx(id)); }
 // COMPRENSIÓN Y PRODUCCIÓN
 for(let i=0;i<mix.counts.comp;i++) out.push(compEx(L));
 // intercalar: no 10 verbos seguidos
 return {items:interleave(out),mix};
}
function interleave(a){ const g={}; a.forEach(x=>(g[x.mod]=g[x.mod]||[]).push(x)); const out=[]; let any=true; while(any){ any=false; for(const m of ["verb","vocab","verb","gram","comp"]) if(g[m]&&g[m].length){ out.push(g[m].shift()); any=true; } } return out; }
/* próximo tiempo del recorrido que todavía no está consolidado */
export function nextTense(){
 const L=state().settings.level;
 for(const t of ROUTE){ if(LV.indexOf(TENSE[t].lvl)>LV.indexOf(L)) break;
  const m=FAMILIES.filter(f=>f.lvl==="A1").map(f=>masteryOf("p:"+f.id+":"+t)); const avg=m.reduce((a,b)=>a+b,0)/m.length;
  if(avg<0.5) return t; }
 return pick(ROUTE.filter(t=>LV.indexOf(TENSE[t].lvl)<=LV.indexOf(L)));
}
/* Estimación de nivel (no es una certificación CEFR) */
export function levelEstimate(){
 const C=state().cards, res={};
 for(const L of ["A1","A2","B1"]){
  const vs=VERBS.filter(v=>v.lvl===L).slice(0,40), ts=ROUTE.filter(t=>TENSE[t].lvl===L);
  const words=allWords().filter(w=>w.lvl===L&&w.src==="core"), gl=LESSONS.filter(l=>l.lvl===L);
  const vm=avg(FAMILIES.filter(f=>f.lvl===L||L==="A1").flatMap(f=>(ts.length?ts:["pres"]).map(t=>masteryOf("p:"+f.id+":"+t))));
  const wm=avg(words.map(w=>Math.max(masteryOf("w:"+w.id+":r"),masteryOf("w:"+w.id+":p"))));
  const gm=avg(gl.map(l=>masteryOf("g:"+l.id)));
  res[L]={verb:vm,vocab:wm,gram:gm,total:vm*.4+wm*.35+gm*.25};
 }
 let cur="A0"; for(const L of ["A1","A2","B1"]) if(res[L].total>=0.6) cur=L; else break;
 const next=cur==="A0"?"A1":cur==="A1"?"A2":cur==="A2"?"B1":"B2";
 return {cur,next,progress:res[next]?res[next].total:0,detail:res,hasData:Object.keys(C).length>0};
}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
export function recommendation(){
 const w=weakPatterns()[0], due=dueKeys().length, S=state();
 if(!Object.keys(S.cards).length) return {text:"Empezá con una sesión de 10 minutos: el sistema va a ver qué sabés y ajustar el resto.",href:"#/sesion/10"};
 if(due>15) return {text:`Tenés ${due} repasos vencidos. Una sesión corta de repaso evita que se te olviden.`,href:"#/revision"};
 if(w) return {text:`Tu punto débil ahora: <b>${FAM[w.fam].name}</b> en <b>${TENSE[w.t].name}</b> (${Math.round(w.n)} errores). Practicalo con otros verbos de la familia.`,href:`#/verbes/exos?fams=${encodeURIComponent(w.fam)}&tenses=${w.t}&mode=conj`};
 const t=nextTense(); return {text:`Siguiente paso del recorrido: <b>${TENSE[t].name}</b>.`,href:`#/temps/${t}`};
}
