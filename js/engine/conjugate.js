/* Motor de conjugación: reglas generales + familias + excepciones declaradas en data/verbs.js.
   No usa IA. Cada forma se devuelve descompuesta en segmentos para colorearla:
   sj sujeto · rf pronombre reflexivo · st raíz · en terminación · ax auxiliar · pp participio · ir irregular · w otras palabras */
import { FAMILIES, VERBS } from "../data/verbs.js";
import { TENSES, TENSE } from "../data/tenses.js";

export const PERS = ["je","tu","il","nous","vous","ils"];
export const PERS_LABEL = ["je","tu","il / elle / on","nous","vous","ils / elles"];
const REFL = ["me","te","se","nous","vous","se"];
const VOW = /^[aeiouyàâäéèêëîïôöûùüœh]/i;
const END = {
 er:["e","es","e","ons","ez","ent"], ir2:["is","is","it","issons","issez","issent"], re:["s","s","","ons","ez","ent"],
 imp:["ais","ais","ait","ions","iez","aient"], fut:["ai","as","a","ons","ez","ont"], subj:["e","es","e","ions","iez","ent"]
};
const AGR = ["(e)","(e)","(e)","(e)s","(e)(s)","(e)s"];
export const FAM = Object.fromEntries(FAMILIES.map(f=>[f.id,f]));
export const VERB = Object.fromEntries(VERBS.map(v=>[v.inf,v]));
/* h aspirada: no hay elisión (je hais, je hurle, de hausser) */
const H_ASP = /^(hai|haï|hurl|hauss|heurt|hoch)/i;
export const elides = w => VOW.test(w) && !H_ASP.test(w);

const replaceLast = (s,a,b)=>{const i=s.lastIndexOf(a);return i<0?s:s.slice(0,i)+b+s.slice(i+1)};
const parseT = (t,prefix="")=>t.trim().split(/\s+/).map(x=>{
 if(x==="-")return null;
 if(x[0]==="!")return {stem:prefix+x.slice(1),end:"",irr:true};
 const [s,e=""]=x.split("|");return {stem:prefix+s,end:e};
});
/* ajustes ortográficos al unir raíz + terminación */
function join(stem,end){
 if(/ge$/.test(stem)&&/^[ie]/.test(end))stem=stem.slice(0,-1);
 if(/ç$/.test(stem)&&/^[ie]/.test(end))stem=stem.slice(0,-1)+"c";
 return {stem,end};
}
const txt = c => c? c.stem+c.end : null;

const cache = new Map();
/* Datos base de un verbo: presente, raíces, participios, futuro, subjonctif, imperativo */
export function core(inf){
 if(cache.has(inf))return cache.get(inf);
 const v=VERB[inf]; if(!v) throw new Error("Verbo desconocido: "+inf);
 const f=FAM[v.fam]; const refl=/^(se |s')/.test(inf); const base=inf.replace(/^(se |s')/,"");
 let pres,pp,fut,alt={};
 if(f.kind==="er"){
  const st=base.slice(0,-2), has=x=>(f.v||"").split(" ").includes(x);
  pres=END.er.map((e,p)=>{
   const mute=[0,1,2,5].includes(p); let s=st;
   if(has("ger")&&p===3)s=st+"e";
   if(has("cer")&&p===3)s=st.slice(0,-1)+"ç";
   if(mute){
    if(has("e_è"))s=replaceLast(st,"e","è");
    if(has("é_è"))s=replaceLast(st,"é","è");
    if(has("dbl"))s=st+st.slice(-1);
    if(has("yer"))s=st.slice(0,-1)+"i";
   }
   return {stem:s,end:e};
  });
  pp=st+"é";
  fut= has("e_è")?replaceLast(st,"e","è")+"er" : has("dbl")?st+st.slice(-1)+"er" : has("yer")?st.slice(0,-1)+"ier" : base;
  if(has("yer")&&/ay$/.test(st)){alt.pres=[0,1,2,5];alt.fut=base} // je paye / je payerai
  if(has("é_è"))alt.fut=replaceLast(st,"é","è")+"er";             // je préfèrerai (1990)
 } else if(f.kind==="ir2"){
  const st=base.slice(0,-2); pres=END.ir2.map(e=>({stem:st,end:e})); pp=st+"i"; fut=base;
 } else if(f.kind==="re"){
  const st=base.slice(0,-2); pres=END.re.map(e=>({stem:st,end:e})); pp=st+"u"; fut=base.slice(0,-1);
 } else if(f.kind==="partir"){
  const st=base.slice(0,-3), c=base.slice(-3,-2);
  pres=[[st,"s"],[st,"s"],[st,"t"],[st+c,"ons"],[st+c,"ez"],[st+c,"ent"]].map(([s,e])=>({stem:s,end:e}));
  pp=base.slice(0,-1); fut=base;
 } else { // sfx
  if(!base.endsWith(f.sfx)) throw new Error(inf+" no termina en "+f.sfx);
  const pre=base.slice(0,base.length-f.sfx.length);
  pres=parseT(f.t,pre); pp=pre+f.pp; fut=pre+f.fut;
 }
 if(v.fut)fut=v.fut;
 if(v.pp)pp=v.pp;
 const nous = pres[3]? txt(pres[3]).replace(/ons$/,"") : null;
 const pre = f.kind==="sfx"? base.slice(0,base.length-f.sfx.length) : "";
 const impStem = f.imp ? pre+f.imp : nous;
 const ppr = f.ppr==="-"?null : f.ppr ? pre+f.ppr : txt(join(nous,"ant"));
 let subj;
 if(f.subj) subj=parseT(f.subj,pre);
 else { const s1=txt(pres[5]).replace(/ent$/,""); subj=END.subj.map((e,p)=>join(p===3||p===4?nous:s1,e)); }
 let imper=[null,null,null,null,null,null];
 if(!f.noImper){
  if(f.imper) imper=parseT(f.imper,pre);
  else { imper[1]={...pres[1]}; if(/es$/.test(txt(pres[1])))imper[1].end=imper[1].end.replace(/s$/,""); imper[3]=pres[3]; imper[4]=pres[4]; }
 }
 const roots=[...new Set(pres.filter(c=>c&&!c.irr).map(c=>c.stem))];
 const r={v,f,refl,base,pres,pp,fut,nous,impStem,ppr,subj,imper,roots,alt,aux:v.aux,impersonal:!!f.impersonal};
 cache.set(inf,r); return r;
}

/* ---------- construcción de formas ---------- */
const S=(k,s)=>({k,s});
function subjSeg(p,next,{que=false}={}){
 const out=[];
 if(que) out.push(S("w", p===2||p===5 ? "qu'" : "que "));
 out.push(S("sj", p===0&&elides(next)?"j'":PERS[p]+" "));
 return out;
}
function reflSeg(p,next){ const r=REFL[p]; return S("rf", /^(me|te|se)$/.test(r)&&elides(next)? r[0]+"'" : r+" "); }
function simple(c,p,refl,opts){
 if(!c)return null;
 const word=c.stem+c.end;
 const body=c.irr?[S("ir",word)]:[S("st",c.stem),...(c.end?[S("en",c.end)]:[])];
 return [...subjSeg(p,refl?REFL[p]:word,opts),...(refl?[reflSeg(p,word)]:[]),...body];
}
const AUXT={pc:"pres",pqp:"imp",futant:"fut",condp:"cond",subjp:"subj"};

export function persons(tense){ const t=TENSE[tense]; return t.single?[0]:t.persons||[0,1,2,3,4,5]; }

/* Devuelve un array de 6 (o 1 para el gérondif) con {segs, text} o null */
export function conjugate(inf,tense){
 const c=core(inf), refl=c.refl, out=[null,null,null,null,null,null];
 const okP=p=>!c.impersonal||p===2;
 const make=fn=>{ for(const p of persons(tense)) if(okP(p)) out[p]=fn(p); };
 switch(tense){
  case "pres": make(p=>simple(c.pres[p],p,refl)); break;
  case "imp": make(p=>simple(join(c.impStem,END.imp[p]),p,refl)); break;
  case "fut": make(p=>simple({stem:c.fut,end:END.fut[p]},p,refl)); break;
  case "cond": make(p=>simple({stem:c.fut,end:END.imp[p]},p,refl)); break;
  case "subj": make(p=>simple(c.subj[p],p,refl,{que:true})); break;
  case "imper": make(p=>{ const x=c.imper[p]; if(!x)return null;
    const body=x.irr?[S("ir",x.stem)]:[S("st",x.stem),...(x.end?[S("en",x.end)]:[])];
    return refl?[...body,S("rf",["","-toi","","-nous","-vous",""][p])]:body; }); break;
  case "ger": { if(!c.ppr)return [null];
    const w=c.ppr, irr=/(étant|ayant|sachant)$/.test(w);
    return [mk([S("w","en "),...(refl?[reflSeg(2,w)]:[]),...(irr?[S("ir",w)]:[S("st",w.slice(0,-3)),S("en","ant")])])]; }
  case "fproche": { const al=conjugate("aller","pres");
    make(p=>{ const inf2=c.base; const rf=refl?[reflSeg(p,inf2)]:[];
      return [...subjSeg(p,"v"),S("ax",txt2(al[p])+" "),...rf,S("w",inf2)]; }); break; }
  case "precent": { const ve=conjugate("venir","pres");
    make(p=>{ const inf2=c.base; const de=!refl&&elides(inf2)?"d'":"de ";
      const rf=refl?[reflSeg(p,inf2)]:[];
      return [...subjSeg(p,"v"),S("ax",txt2(ve[p])+" "),S("w",de),...rf,S("w",inf2)]; }); break; }
  default: { // compuestos
    const at=AUXT[tense]; if(!at) throw new Error("Tiempo desconocido "+tense);
    const auxF=conjugate(c.aux==="être"||refl?"être":"avoir",at);
    const agree=c.aux==="être"||refl;
    make(p=>{ const a=txt2(auxF[p]); const pp=c.pp+(agree?AGR[p]:"");
      return [...subjSeg(p,refl?REFL[p]:a,{que:tense==="subjp"}),...(refl?[reflSeg(p,a)]:[]),S("ax",a+" "),S("pp",pp)]; });
  }
 }
 return out.map(s=>s?mk(s):null).slice(0, TENSE[tense].single?1:6);
}
function mk(segs){ return segs.segs?segs:{segs,text:segs.map(x=>x.s).join("")}; }
/* texto del verbo sin sujeto (ni que) */
function txt2(f){ return f.segs.filter(x=>x.k!=="sj"&&!(x.k==="w"&&/^qu/.test(x.s))).map(x=>x.s).join(""); }
export const verbPart = txt2;
/* forma masculina sin marcas de concordancia: (e)(s) → '', (e)s → s, (e) → '' */
/* forma para mostrar, sin marcas entre paréntesis: allé(e)s → allés, allé(e) → allé */
export const shown = s => String(s??"").replace(/\(e\)\(s\)/g,"s").replace(/\(e\)s/g,"s").replace(/\(e\)/g,"");
export const masc = s => s.replace(/\(e\)\(s\)/g,"").replace(/\(e\)s/g,"s").replace(/\(e\)/g,"");

/* ---------- comparación de respuestas ---------- */
export function norm(s){
 return String(s).toLowerCase().replace(/[’`´]/g,"'").replace(/\s*'\s*/g,"'").replace(/\s*-\s*/g,"-")
  .replace(/[!?.¡¿,;:]/g," ").replace(/\s+/g," ").trim();
}
export const flat = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"");
const expandAgr = s => {
 let list=[s];
 for(const [m,vals] of [["(e)(s)",["","e","s","es"]],["(e)s",["s","es"]],["(e)",["","e"]]])
  list=list.flatMap(x=>x.includes(m)?vals.map(v=>x.split(m).join(v)):[x]);
 return list;
};
/* Todas las respuestas aceptables para una persona: con o sin sujeto, il/elle/on, ils/elles, que opcional, concordancia */
export function accepted(form,p,inf,tense){
 const verb=txt2(form);
 const full=new Set();
 const subs = p===2?["il","elle","on"]: p===5?["ils","elles"]: [PERS[p]];
 const fem = s=>s==="elle"||s==="elles";
 const vs = expandAgr(verb);
 const forSub = s => { // concordancia según el sujeto
   if(!/\(e\)/.test(verb)) return vs;
   if(s==="il")return [verb.replace("(e)","")];
   if(s==="ils")return [verb.replace("(e)s","s")];
   if(s==="elle")return [verb.replace("(e)","e")];
   if(s==="elles")return [verb.replace("(e)s","es")];
   return vs; };
 const tenseHasSubj = TENSE[tense] && !TENSE[tense].single && tense!=="imper";
 for(const v of vs) full.add(norm(v));
 if(tenseHasSubj) for(const s of subs) for(const v of forSub(s)){
  const sj = s==="je"&&elides(v)?"j'":s+" ";
  full.add(norm(sj+v));
  full.add(norm(sj+verb));
  if(tense==="subj"||tense==="subjp") for(const x of [v,verb]) full.add(norm((/^[ie]/.test(s)?"qu'":"que ")+sj+x));
 }
 if(tense==="ger") full.add(norm(verb.replace(/^en /,""))); // se acepta sin «en», con aviso
 // variantes ortográficas admitidas
 const c=core(inf);
 if(c.alt.pres&&tense==="pres"&&c.alt.pres.includes(p)) for(const x of [...full]) full.add(x.replace(/ie(s|nt)?$/,m=>m.replace("i","y")));
 if(c.alt.fut&&["fut","cond"].includes(tense)) for(const x of [...full]) full.add(x.replace(c.fut,c.alt.fut));
 return [...full];
}
/* 2 = correcto · 1 = correcto salvo acentos · 0 = incorrecto */
export function check(answer,form,p,inf,tense){
 const a=norm(answer); if(!a) return 0;
 const acc=accepted(form,p,inf,tense);
 if(acc.includes(a)) return 2;
 if(acc.map(flat).includes(flat(a))) return 1;
 return 0;
}

/* ---------- utilidades ---------- */
export const verbsOf = famId => VERBS.filter(v=>v.fam===famId);
export function presentPattern(inf){ const c=core(inf); return c.pres.map(x=>x?x.end:"-").join(","); }
export { TENSES, TENSE, FAMILIES, VERBS };

/* Índice inverso: forma conjugada → [{inf, tense, p}] */
let RIDX=null;
export function reverseIndex(){
 if(RIDX)return RIDX;
 RIDX=new Map();
 const add=(k,e)=>{ for(const key of [k,flat(k)]){ if(!RIDX.has(key))RIDX.set(key,[]); const arr=RIDX.get(key); if(!arr.some(x=>x.inf===e.inf&&x.tense===e.tense&&x.p===e.p))arr.push(e);} };
 for(const v of VERBS) for(const t of TENSES){
  conjugate(v.inf,t.id).forEach((f,p)=>{ if(!f)return;
   for(const s of expandAgr(txt2(f))){ const k=norm(s); add(k,{inf:v.inf,tense:t.id,p}); add(norm(s.replace(/^(me |te |se |nous |vous |m'|t'|s')/,"")),{inf:v.inf,tense:t.id,p}); }
  });
  add(norm(v.inf),{inf:v.inf,tense:"inf",p:-1});
 }
 return RIDX;
}
export function lookup(q){
 const k=norm(q).replace(/^(que |qu')/,"").replace(/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )/,"");
 const idx=reverseIndex();
 return idx.get(k)||idx.get(flat(k))||[];
}
