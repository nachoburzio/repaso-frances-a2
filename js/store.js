/* Persistencia local (localStorage) con versión de esquema, exportación e importación.
   Cada palabra, verbo×tiempo, patrón (familia×tiempo) y regla tiene su propia tarjeta FSRS. */
import { newCard, review, status, mastery, grade } from "./engine/srs.js";
const KEY="academie-fr-v1";
const DEF=()=>({v:1,created:Date.now(),settings:{goal:15,level:"A2",theme:"auto",block:10,rate:0.95},
 cards:{},log:[],days:{},xp:0,errs:{},pv:{},fav:[],lists:{"Mi lista":[]},custom:[],texts:[],records:{},diag:null,intro:{}});
let S;
try{ S=JSON.parse(localStorage.getItem(KEY))||DEF(); }catch(e){ S=DEF(); }
S={...DEF(),...S,settings:{...DEF().settings,...(S.settings||{})}};
let timer=null;
export function save(){ clearTimeout(timer); timer=setTimeout(()=>{ try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){console.warn("No se pudo guardar",e)} },150); }
export const state=()=>S;
export const today=(t=Date.now())=>{ const d=new Date(t); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
export const card=k=>S.cards[k];

/* Registrar un intento. res: 0 mal, 1 bien salvo acentos, 2 bien.
   opts: {ms, mod:'verb'|'vocab'|'gram'|'comp', err, pk (patrón), inf, diff (1..3), keys: claves extra a actualizar} */
export function record(key,res,opts={}){
 const now=Date.now(), g=grade(res,opts.ms,opts.expMs);
 for(const k of [key,...(opts.keys||[])]){ S.cards[k]=review(S.cards[k]||newCard(),g,now,opts.ms||0); }
 // transferencia: un patrón no se domina con un solo verbo
 if(opts.pk){
  if(res>0){ const a=S.pv[opts.pk]||[]; if(opts.inf&&!a.includes(opts.inf))a.push(opts.inf); S.pv[opts.pk]=a.slice(-20);
   if(S.errs[opts.pk]) S.errs[opts.pk].n=Math.max(0,S.errs[opts.pk].n-0.5); }
  else { const e=S.errs[opts.pk]||{n:0,types:{}}; e.n++; e.last=now; e.types[opts.err||"otro"]=(e.types[opts.err||"otro"]||0)+1; if(opts.inf)e.inf=opts.inf; S.errs[opts.pk]=e; }
 }
 // XP sin farmeo: repetir la misma clave acertada hace menos de 2 minutos no suma XP (el repaso sí cuenta)
 const recentOk=S.log.slice(-60).some(x=>x.k===key&&x.r>0&&now-x.t<120000);
 const xp = recentOk?0: res===2? 10*(opts.diff||1) : res===1? 4*(opts.diff||1) : 0;
 S.xp+=xp;
 const d=today(now), day=S.days[d]||(S.days[d]={n:0,ok:0,sec:0,xp:0});
 day.n++; if(res>0)day.ok++; day.sec+=Math.min(opts.ms||8000,60000)/1000; day.xp+=xp;
 S.log.push({t:now,k:key,m:opts.mod||"",r:res,ms:opts.ms||0,e:opts.err||"",pk:opts.pk||""});
 if(S.log.length>5000) S.log=S.log.slice(-5000);
 save();
 return {xp,g,noXp:recentOk&&res>0};
}
/* Segundos de estudio por módulo en un día, calculados del registro real (misma regla que days.sec) */
export function secondsByModule(day=today()){
 const out={verb:0,vocab:0,gram:0,comp:0};
 for(const x of S.log){ if(today(x.t)!==day) continue; const m=out[x.m]!=null?x.m:"comp"; out[m]+=Math.min(x.ms||8000,60000)/1000; }
 return out;
}
export function streak(){
 let n=0, t=Date.now();
 if(!S.days[today(t)]) t-=864e5;
 while(S.days[today(t)]&&S.days[today(t)].n>0){ n++; t-=864e5; }
 return n;
}
export const statusOf=k=>status(S.cards[k]);
export const masteryOf=k=>mastery(S.cards[k]);
export function dueKeys(prefix="",now=Date.now()){ return Object.entries(S.cards).filter(([k,c])=>k.startsWith(prefix)&&c.due<=now).sort((a,b)=>a[1].due-b[1].due).map(([k])=>k); }
export function toggleFav(id){ const i=S.fav.indexOf(id); if(i<0)S.fav.push(id); else S.fav.splice(i,1); save(); return i<0; }
export function setSetting(k,v){ S.settings[k]=v; save(); }
export function exportJSON(){ return JSON.stringify(S); }
export function importJSON(txt){ const o=JSON.parse(txt); if(!o||o.v!==1||!o.cards) throw new Error("Archivo no válido"); S={...DEF(),...o}; save(); }
export function resetAll(){ S=DEF(); save(); }
