/* Motor de ejercicios: genera ejercicios a partir de datos estructurados y del motor de conjugación.
   La interfaz (ui/runner.js) solo los muestra. Ningún ejercicio está escrito "a mano" dentro de la interfaz. */
import { conjugate, core, persons, PERS_LABEL, VERBS, FAMILIES, FAM, TENSES, TENSE, verbsOf, presentPattern, lookup, norm, flat, verbPart, masc, shown } from "./engine/conjugate.js";
import { diagnose } from "./engine/diagnose.js";
import { ROUTE } from "./data/tenses.js";
import { ENDINGS, SIMPLE_T, CONFUSIONS } from "./data/endings.js";
import { CONTEXT, READINGS, DICTATIONS, MINIMAL, SCENES } from "./data/texts.js";
import { LESSONS } from "./data/grammar.js";
import { allWords, display, frAnswers, lvlOk, allCategories } from "./lexicon.js";
import { state } from "./store.js";
import { segHTML, esc, shuffle, pick, sample, sayBtn, slowBtn, icon } from "./ui/dom.js";
import { wordArt, hasWordArt } from "./ui/art.js";

const LV=["A1","A2","B1","B2"];
const tLabel=t=>TENSE[t].name;
const pLabel=p=>PERS_LABEL[p];

/* ---------- filtros ---------- */
export function defaultFilter(){ const L=state().settings.level; return {tenses:ROUTE.filter(t=>LV.indexOf(TENSE[t].lvl)<=LV.indexOf(L)),fams:null,lvl:L,persons:[0,1,2,3,4,5],irregular:false,fav:false,errors:false,due:false,verbs:null,tiers:["S","A"],book:false}; }
export function verbPool(F){
 let vs=F.tiers&&F.tiers.length?VERBS.filter(v=>F.tiers.includes(v.tier)):VERBS.filter(v=>LV.indexOf(v.lvl)<=LV.indexOf(F.lvl||"B2"));
 if(F.book) vs=vs.filter(v=>v.book);
 if(F.verbs&&F.verbs.length) vs=VERBS.filter(v=>F.verbs.includes(v.inf));
 if(F.fams&&F.fams.length) vs=vs.filter(v=>F.fams.includes(v.fam));
 if(F.irregular) vs=vs.filter(v=>FAM[v.fam].group===3);
 if(F.fav){ const fav=state().fav; const f=vs.filter(v=>fav.includes("v:"+v.inf)); if(f.length)vs=f; }
 if(F.errors){ const e=state().errs; const fams=new Set(Object.entries(e).filter(([,x])=>x.n>=1).map(([k])=>k.split(":")[0])); const f=vs.filter(v=>fams.has(v.fam)); if(f.length)vs=f; }
 if(F.due){ const now=Date.now(), C=state().cards; const f=vs.filter(v=>Object.keys(C).some(k=>k.startsWith("v:"+v.inf+":")&&C[k].due<=now)); if(f.length)vs=f; }
 return vs.length?vs:VERBS.filter(v=>v.lvl==="A1");
}
function pickVT(F,{simpleOnly=false,need=null}={}){
 const vs=verbPool(F); let ts=(F.tenses&&F.tenses.length?F.tenses:["pres"]);
 if(simpleOnly) ts=ts.filter(t=>["pres","imp","fut","cond","subj"].includes(t)); if(!ts.length) ts=["pres"];
 for(let i=0;i<60;i++){
  const v=pick(vs), t=pick(ts), forms=conjugate(v.inf,t);
  const ps=persons(t).filter(p=>forms[p]&&(F.persons||[0,1,2,3,4,5]).includes(p)||TENSE[t].single&&forms[0]);
  if(!ps.length) continue; if(need&&!need(v,t)) continue;
  return {v,t,p:pick(ps),forms};
 }
 const v=VERBS[0]; return {v,t:"pres",p:0,forms:conjugate(v.inf,"pres")};
}
const vkey=(inf,t)=>"v:"+inf+":"+t;
const pkey=(inf,t)=>"p:"+core(inf).v.fam+":"+t;
const vmeta=(inf,t,extra={})=>({mod:"verb",key:vkey(inf,t),keys:[pkey(inf,t)],pk:core(inf).v.fam+":"+t,inf,diff:TENSE[t].lvl==="A1"?1:TENSE[t].lvl==="A2"?2:3,...extra});
const personTxt=(p,t)=>TENSE[t].single?"":`<span class="tag pers">${pLabel(p)}</span>`;
const verbHead=(inf,t,p)=>`<div class="ex-verb"><b class="inf">${esc(inf)}</b> ${sayBtn(inf)}<span class="es">${esc(core(inf).v.es)}</span></div><div class="ex-tags"><span class="tag tense">${tLabel(t)}</span>${personTxt(p,t)}</div>`;
const writeCheck=(inf,t,p)=>v=>{ const d=diagnose(inf,t,p,v); return {res:d.res,msg:d.msg||"",err:d.type||"",exp:d.exp}; };

/* ---------- ejercicios de verbos ---------- */
export const VERB_MODES=[
 ["conj","Conjugation Challenge","Infinitivo, persona y tiempo: escribí la forma."],
 ["table","Complete the Table","Completá las casillas vacías de la tabla."],
 ["build","Build the Verb","Armá la forma eligiendo raíz y terminación."],
 ["pattern","Guess the Pattern","¿A qué familia de conjugación pertenece?"],
 ["exception","Find the Exception","¿Qué verbo no sigue el patrón de los otros?"],
 ["aux","Auxiliary Challenge","¿avoir o être en los tiempos compuestos?"],
 ["reverse","Reverse Conjugation","Ves la forma: decí infinitivo, tiempo y persona."],
 ["error","Error Hunter","Encontrá la forma mal conjugada."],
 ["context","Context Challenge","Completá la frase con el tiempo correcto."],
 ["time","Time Machine","Pasá la frase a otro tiempo."],
 ["family","Verb Family Challenge","Aplicá el modelo de la familia a otro verbo."],
 ["ending","Elegí la terminación","Raíz, tiempo y persona: ¿qué terminación va?"],
 ["whichtense","¿Qué tiempo es?","Mirá la terminación y reconocé el tiempo."],
 ["sorttense","Clasificá por tiempo","Uní cada forma con su tiempo."],
 ["mixed","Mixed Challenge","Todo mezclado."]
];
/* forma sin «que» y sin marcas de concordancia: para que decida la terminación */
const bare=f=>shown(String(f.text).replace(/^(que |qu')/,""));
const contrast=(inf,p,ts)=>ts.map(t=>{ const f=conjugate(inf,t)[p]; return f?`<span class="ctr"><small>${tLabel(t)}</small> ${segHTML(f)}</span>`:""; }).join("");
export const V={
 conj(F){ const {v,t,p,forms}=pickVT(F);
  return {...vmeta(v.inf,t),kind:"write",label:"Conjugación",prompt:verbHead(v.inf,t,p),keypad:true,placeholder:TENSE[t].single?"en …":pLabel(p).split(" ")[0]+" …",
   check:writeCheck(v.inf,t,p),solution:forms[p],expMs:9000}; },
 table(F){ const {v,t,forms}=pickVT(F,{need:(v,t)=>!TENSE[t].single&&!core(v.inf).impersonal&&t!=="imper"});
  const idx=persons(t).filter(p=>forms[p]); const blanks=new Set(sample(idx,Math.min(idx.length,Math.random()<.4?idx.length:4)));
  return {...vmeta(v.inf,t),kind:"table",label:"Tabla",prompt:verbHead(v.inf,t,null).replace(/<span class="tag pers">.*?<\/span>/,""),
   rows:idx.map(p=>({p,label:pLabel(p),given:blanks.has(p)?null:segHTML(forms[p]),check:writeCheck(v.inf,t,p),sol:forms[p]})),expMs:30000}; },
 build(F){ const {v,t,p,forms}=pickVT(F,{simpleOnly:true,need:(v,t)=>!core(v.inf).impersonal});
  const f=forms[p], st=f.segs.find(s=>s.k==="st"), en=f.segs.find(s=>s.k==="en");
  if(!st||!en) return V.conj(F);
  const c=core(v.inf);
  const stems=shuffle([...new Set([st.s,...c.roots,c.fut,c.base.slice(0,-2),c.nous||st.s,c.base.replace(/e$/,"")])].filter(x=>x)).slice(0,6);
  if(!stems.includes(st.s)) stems[0]=st.s;
  const ENDS={pres:["e","es","s","t","x","ons","ez","ent","is","it"],imp:["ais","ait","ions","iez","aient"],fut:["ai","as","a","ons","ez","ont"],cond:["ais","ait","ions","iez","aient"],subj:["e","es","ions","iez","ent"]};
  const ends=shuffle([...new Set([en.s,...sample(ENDS[t]||ENDS.pres,5)])]).slice(0,5); if(!ends.includes(en.s))ends[0]=en.s;
  return {...vmeta(v.inf,t),kind:"build",label:"Construir",prompt:verbHead(v.inf,t,p),stems:shuffle(stems),ends:shuffle(ends),correct:{stem:st.s,end:en.s},solution:f,
   explain:`${FAM[c.v.fam].name}: ${FAM[c.v.fam].desc}`,expMs:9000}; },
 pattern(F){ const vs=verbPool(F).filter(v=>v.inf!==FAM[v.fam].model); const v=pick(vs.length?vs:verbPool(F)); const fam=FAM[v.fam];
  const others=sample(FAMILIES.filter(f=>f.id!==fam.id&&(f.group===fam.group||Math.random()<.3)),3);
  return {mod:"verb",key:"f:"+fam.id,inf:v.inf,diff:2,kind:"choice",label:"Familia",
   prompt:`<p class="q">¿Con qué modelo se conjuga <b>${esc(v.inf)}</b> ${sayBtn(v.inf)}? <span class="es">(${esc(v.es)})</span></p>`,
   options:shuffle([fam,...others]).map(f=>({value:f.id,label:`${f.name} <small>${f.pattern}</small>`})),correct:[fam.id],
   explain:`<b>${esc(v.inf)}</b> → familia <b>${fam.name}</b>. ${fam.desc}<div class="mini">${segHTML(conjugate(v.inf,"pres")[0])} · ${segHTML(conjugate(v.inf,"pres")[3])} · ${segHTML(conjugate(v.inf,"pres")[5])}</div>`}; },
 exception(F){
  const fams=FAMILIES.filter(f=>verbsOf(f.id).length>=3); const A=pick(fams); const three=sample(verbsOf(A.id),3);
  const pat=presentPattern(three[0].inf), end=A.model.slice(-2);
  let cand=VERBS.filter(v=>v.fam!==A.id&&v.inf.slice(-2)===end&&presentPattern(v.inf)!==pat); if(!cand.length) cand=VERBS.filter(v=>v.fam!==A.id&&presentPattern(v.inf)!==pat);
  const odd=pick(cand);
  return {mod:"verb",key:"f:"+A.id,diff:2,kind:"choice",label:"Excepción",
   prompt:`<p class="q">Tres verbos siguen el mismo patrón en presente. ¿Cuál es la excepción?</p>`,
   options:shuffle([...three,odd]).map(v=>({value:v.inf,label:esc(v.inf)})),correct:[odd.inf],
   explain:`${three.map(v=>`<b>${esc(v.inf)}</b>`).join(", ")} → ${A.name} (${A.pattern}): ${three.map(v=>segHTML(conjugate(v.inf,"pres")[3])).join(", ")}.<br><b>${esc(odd.inf)}</b> → ${FAM[odd.fam].name}: ${segHTML(conjugate(odd.inf,"pres")[0])}, ${segHTML(conjugate(odd.inf,"pres")[3])}.`}; },
 aux(F){ const pool=verbPool(F); const e=pool.filter(v=>v.aux==="être"), a=pool.filter(v=>v.aux==="avoir");
  const v=Math.random()<.5&&e.length?pick(e):pick(a.length?a:pool); const c=core(v.inf), ans=c.refl||v.aux==="être"?"être":"avoir";
  const f=conjugate(v.inf,"pc")[0];
  return {mod:"verb",key:"a:"+v.inf,inf:v.inf,diff:1,kind:"choice",label:"Auxiliar",
   prompt:`<p class="q">Passé composé de <b>${esc(v.inf)}</b> ${sayBtn(v.inf)} <span class="es">(${esc(v.es)})</span>: ¿con qué auxiliar?</p>`,
   options:[{value:"avoir",label:"avoir"},{value:"être",label:"être"}],correct:[ans],
   explain:`${segHTML(f)}. ${c.refl?"Todos los verbos pronominales usan être.":ans==="être"?"Verbo de movimiento o cambio de estado: être (y el participio concuerda con el sujeto).":"La gran mayoría de los verbos usa avoir."} ${v.note||""}`}; },
 reverse(F){ const {v,t,p,forms}=pickVT(F,{need:(v,t)=>!TENSE[t].single&&t!=="imper"});
  const form=masc(verbPart(forms[p])), valid=lookup(form).filter(x=>x.tense!=="inf");
  const infs=shuffle([...new Set([v.inf,...sample(verbPool(F).map(x=>x.inf),3)])]);
  const ts=shuffle([...new Set([t,...sample(F.tenses&&F.tenses.length>1?F.tenses:ROUTE.slice(0,8),3)])]).filter(x=>!TENSE[x].single&&x!=="imper").slice(0,4);
  return {...vmeta(v.inf,t),kind:"reverse",label:"Al revés",prompt:`<p class="q">¿Qué forma es esta?</p><div class="big-form">${esc(form)} ${sayBtn(form)}</div>`,
   infs,tenses:ts,valid,expMs:15000,solution:forms[p]}; },
 error(F){ const {v,t,forms}=pickVT(F,{need:(v,t)=>!TENSE[t].single&&!core(v.inf).impersonal&&t!=="imper"});
  const idx=persons(t).filter(p=>forms[p]); const ps=sample(idx,4); const bad=pick(ps);
  const wrongs=wrongForms(v.inf,t,bad); const wrong=pick(wrongs);
  if(!wrong) return V.conj(F);
  const opts=ps.map(p=>({value:String(p),label:p===bad?esc(shown(wrong)):esc(shown(forms[p].text))}));
  return {...vmeta(v.inf,t),kind:"choice",label:"Cazador de errores",prompt:`<p class="q">${esc(v.inf)} en <b>${tLabel(t)}</b>: una forma está mal. ¿Cuál?</p>`,
   options:opts,correct:[String(bad)],explain:`Lo correcto es <b>${segHTML(forms[bad])}</b>. ${diagnose(v.inf,t,bad,wrong).msg||""}`}; },
 context(F){ const pool=CONTEXT.filter(c=>verbPool({...F,fams:null}).some(v=>v.inf===c[1])||true).filter(c=>!F.tenses||!F.tenses.length||F.tenses.includes(c[2])||c[2]==="pres");
  const [s,inf,t,p,hint]=pick(pool.length?pool:CONTEXT); const f=conjugate(inf,t)[p];
  return {...vmeta(inf,t),key:"c:ctx:"+s,keys:[vkey(inf,t),pkey(inf,t)],kind:"write",label:"En contexto",
   prompt:`<p class="sent">${esc(s).replace("___","<span class='gap'>___</span>")}</p><p class="muted">(${esc(inf)})</p>`,keypad:true,placeholder:"forma del verbo",
   check:val=>{ const d=diagnose(inf,t,p,val); if(!d.ok&&d.type==="tiempo")d.msg+=" Pista: "+hint+"."; return {res:d.res,msg:d.msg||(d.ok?`${tLabel(t)}: ${hint}.`:""),err:d.type,exp:d.exp}; },
   solution:f,after:`${tLabel(t)} — ${hint}.`,expMs:14000}; },
 time(F){ const pool=CONTEXT.filter(c=>(c[0].match(/___/g)||[]).length===1&&!["imper","subj"].includes(c[2]));
  const [s,inf,t,p]=pick(pool); const targets=(F.tenses&&F.tenses.length?F.tenses:["pres","pc","imp","fut"]).filter(x=>x!==t&&!["imper","ger","subj","subjp"].includes(x));
  const t2=pick(targets.length?targets:["pc","fut"].filter(x=>x!==t)); const f1=conjugate(inf,t)[p], f2=conjugate(inf,t2)[p];
  if(!f1||!f2) return V.conj(F);
  const shown=s.replace("___",masc(verbPart(f1)));
  return {...vmeta(inf,t2),kind:"write",label:"Máquina del tiempo",prompt:`<p class="sent">${esc(shown)}</p><p>Pasá el verbo <b>${esc(masc(verbPart(f1)))}</b> a <span class="tag tense">${tLabel(t2)}</span></p>`,
   keypad:true,placeholder:"nueva forma",check:writeCheck(inf,t2,p),solution:f2,expMs:15000}; },
 family(F){ const fams=FAMILIES.filter(f=>verbsOf(f.id).length>=2&&(!F.fams||!F.fams.length||F.fams.includes(f.id))); const fam=pick(fams.length?fams:FAMILIES.filter(f=>verbsOf(f.id).length>=2));
  const model=fam.model, other=pick(verbsOf(fam.id).filter(v=>v.inf!==model));
  const ts=(F.tenses&&F.tenses.length?F.tenses:["pres"]).filter(t=>!TENSE[t].single&&t!=="imper"); const t=pick(ts.length?ts:["pres"]);
  const ps=persons(t).filter(p=>conjugate(model,t)[p]&&conjugate(other.inf,t)[p]); const p=pick(ps);
  return {...vmeta(other.inf,t),kind:"write",label:"Familia",prompt:`<p class="q">Modelo <b>${esc(model)}</b> → ${segHTML(conjugate(model,t)[p])}</p><p>Ahora con <b>${esc(other.inf)}</b> ${sayBtn(other.inf)} <span class="es">(${esc(other.es)})</span></p><div class="ex-tags"><span class="tag tense">${tLabel(t)}</span><span class="tag pers">${pLabel(p)}</span></div>`,
   keypad:true,placeholder:pLabel(p).split(" ")[0]+" …",check:writeCheck(other.inf,t,p),solution:conjugate(other.inf,t)[p],after:fam.desc,expMs:12000}; },
 ending(F){ const ts=(F.tenses||[]).filter(t=>SIMPLE_T.includes(t)); const pool=ts.length?ts:SIMPLE_T;
  for(let k=0;k<40;k++){
   const {v,t,p,forms}=pickVT({...F,tenses:pool},{need:(v,t)=>!core(v.inf).impersonal}); const f=forms[p];
   const en=f.segs.find(x=>x.k==="en"); if(!en||f.segs.some(x=>x.k==="ir")) continue;
   const others=SIMPLE_T.filter(x=>x!==t), ends=new Set([en.s]);
   for(const t2 of shuffle(others)){ const g=conjugate(v.inf,t2)[p]; const e2=g&&g.segs.find(x=>x.k==="en"); if(e2&&e2.s) ends.add(e2.s); }
   const fill={0:["e","ais","ai","s"],1:["es","ais","as","s"],2:["e","ait","a","t"],3:["ons","ions","rons","issons"],4:["ez","iez","rez","issez"],5:["ent","aient","ont","issent"]}[p];
   for(const x of shuffle(fill)){ if(ends.size>=4)break; ends.add(x); }
   const pre=f.segs.filter(x=>["w","sj","rf"].includes(x.k)).map(x=>esc(x.s)).join(""), st=f.segs.filter(x=>x.k==="st").map(x=>x.s).join("");
   return {...vmeta(v.inf,t),kind:"choice",label:"Terminaciones",
    prompt:`${verbHead(v.inf,t,p)}<div class="stem-q"><span class="muted">${pre}</span><span class="sg-st">${esc(st)}</span><span class="gap">?</span></div>`,
    options:shuffle([...ends].slice(0,4)).map(e=>({value:e,label:`<span class="sg-en">-${esc(e)}</span>`})),correct:[en.s],
    explain:`${segHTML(f)} ${sayBtn(f.text)}<p class="fb-rule"><b>${tLabel(t)}:</b> ${esc(ENDINGS[t].key||ENDINGS[t].base)}</p><div class="ctrs">${contrast(v.inf,p,others)}</div>`,solution:f,expMs:7000};
  }
  return V.conj(F); },
 whichtense(F){ const ALL=["pres","imp","fut","cond","subj","pc","pqp","futant","condp","subjp"]; const ts=(F.tenses||[]).filter(t=>ALL.includes(t));
  const {v,t,p,forms}=pickVT({...F,tenses:ts.length?ts:SIMPLE_T},{need:(v,t)=>!TENSE[t].single&&t!=="imper"});
  const form=bare(forms[p]); const grp=SIMPLE_T.includes(t)?SIMPLE_T:["pc","pqp","futant","condp","subjp"];
  const opts=[t,...ENDINGS[t].confuse.filter(x=>grp.includes(x))]; for(const x of shuffle(grp)){ if(opts.length>=4)break; if(!opts.includes(x))opts.push(x); }
  const uniq=[...new Set(opts)].slice(0,4);
  const ok=uniq.filter(t2=>conjugate(v.inf,t2).some(g=>g&&bare(g)===form));
  return {...vmeta(v.inf,t),kind:"choice",label:"¿Qué tiempo es?",
   prompt:`<p class="q">Mirá la terminación. ¿Qué tiempo es?</p><div class="big-form" lang="fr">${esc(form)} ${sayBtn(form)}</div><p class="muted">${esc(v.inf)} · ${esc(v.es)}</p>`,
   options:shuffle(uniq).map(x=>({value:x,label:tLabel(x)})),correct:ok,
   explain:`${ok.length>1?`<p><b>Las dos respuestas son válidas:</b> ${ok.map(tLabel).join(" y ")} tienen la misma forma en esta persona.</p>`:""}<p class="fb-rule"><b>${tLabel(t)}:</b> ${esc(ENDINGS[t].key||ENDINGS[t].base)}</p><div class="ctrs">${contrast(v.inf,p,uniq)}</div>`,expMs:6000}; },
 sorttense(F){ for(let k=0;k<30;k++){ const g=pick(CONFUSIONS.filter(c=>c.tenses.length>=3)); const {v,p}=pickVT({...F,tenses:g.tenses},{need:(v,t)=>!core(v.inf).impersonal});
   const fs=g.tenses.map(t=>[t,conjugate(v.inf,t)[p]]).filter(x=>x[1]); const seen=new Set(), pairs=[];
   for(const [t,f] of shuffle(fs)){ const b=bare(f); if(seen.has(b))continue; seen.add(b); pairs.push([t,esc(b),tLabel(t)]); if(pairs.length===4)break; }
   if(pairs.length<3) continue;
   return {...vmeta(v.inf,pairs[0][0]),keys:pairs.map(x=>vkey(v.inf,x[0])),kind:"match",label:"Clasificá: "+g.name,
    prompt:`<p class="q">Uní cada forma de <b>${esc(v.inf)}</b> con su tiempo. ${esc(g.why)}</p>`,pairs,expMs:20000}; }
  return V.whichtense(F); },
 mixed(F){ const m=pick(["conj","conj","table","build","pattern","aux","reverse","error","context","time","family","exception","ending","whichtense","sorttense"]); return V[m](F); }
};
/* formas incorrectas verosímiles para Error Hunter */
function wrongForms(inf,t,p){
 const forms=conjugate(inf,t), c=core(inf), right=forms[p].text, out=new Set();
 const sj=forms[p].segs.filter(s=>s.k==="sj"||s.k==="rf"||(s.k==="w"&&/^qu/.test(s.s))).map(s=>s.s).join("");
 for(const q of [0,1,2,3,4,5]) if(q!==p&&forms[q]){ const other=verbPart(forms[q]); if(other!==verbPart(forms[p])) out.add(sj+other); }
 if(t==="pres"){ const st=c.base.slice(0,-2); out.add(sj+st+["e","es","e","ons","ez","ent"][p]); out.add(sj+st+["s","s","t","ons","ez","ent"][p]); }
 if(["pc","pqp","futant","condp"].includes(t)){ const auxW=c.aux==="être"||c.refl?"avoir":"être"; const af=conjugate(auxW,{pc:"pres",pqp:"imp",futant:"fut",condp:"cond"}[t])[p]; out.add((p===0&&/^[aeéè]/.test(verbPart(af))?"j'":["je ","tu ","il ","nous ","vous ","ils "][p])+verbPart(af)+" "+c.pp); }
 if(t==="fut"||t==="cond"){ out.add(sj.replace(/^j'$/,"je ")+c.base+(t==="fut"?["ai","as","a","ons","ez","ont"]:["ais","ais","ait","ions","iez","aient"])[p]); }
 return [...out].map(x=>x.replace(/^je ([aeéèiou])/,"j'$1")).filter(x=>x!==right&&!x.includes("(e)"));
}

/* ---------- vocabulario ---------- */
export const VOCAB_MODES=[["flash","Flashcards"],["fr2es","Francés → español"],["es2fr","Español → francés"],["img","Imagen → palabra"],["audio","Audio → palabra"],["article","¿Qué artículo?"],["complete","Completar la frase"],["match","Asociar"],["scramble","Ordenar letras"],["intruder","La intrusa"]];
export function wordPool(W){
 let ws=allWords().filter(w=>lvlOk(w.lvl,W.lvl||state().settings.level));
 if(W.cat) ws=ws.filter(w=>w.cat===W.cat);
 if(W.ids) ws=allWords().filter(w=>W.ids.includes(w.id));
 if(W.fav){ const f=state().fav; ws=ws.filter(w=>f.includes("w:"+w.id)); }
 return ws.length?ws:allWords().filter(w=>w.lvl==="A1");
}
const wkey=(w,k)=>"w:"+w.id+":"+k;
const wHead=w=>hasWordArt(w.id)?`<div class="word-pic">${wordArt(w.id)}</div>`:"";
const optsFrom=(w,pool,field,n=4)=>shuffle([w,...sample(pool.filter(x=>x.id!==w.id&&x[field]!==w[field]),n-1)]);
export const VO={
 flash(W,w){ w=w||pick(wordPool(W));
  return {mod:"vocab",key:wkey(w,"r"),diff:1,kind:"flash",label:"Flashcard",word:w,
   front:`${wHead(w)}<div class="big-form">${esc(display(w))} ${sayBtn(display(w))}</div>${w.pos?`<p class="muted">${esc(w.pos)}${w.g?` · ${w.g==="m"?"masculino":"femenino"}`:""}${w.plural&&w.plural!==w.fr?` · plural: ${esc(w.plural)}`:""}${w.fem&&w.fem!==w.fr?` · femenino: ${esc(w.fem)}`:""}</p>`:""}`,
   back:`<div class="big-es">${esc(w.es)}</div>${w.ex?`<p class="sent">${esc(w.ex)} ${sayBtn(w.ex)}</p>`:""}${w.err?`<p class="callout warn small">${icon("alert",{size:18})}<span>${esc(w.err)}</span></p>`:""}`}; },
 fr2es(W){ const pool=wordPool(W), w=pick(pool);
  return {mod:"vocab",key:wkey(w,"r"),diff:1,kind:"choice",label:"Francés → español",prompt:`${wHead(w)}<div class="big-form">${esc(display(w))} ${sayBtn(display(w))}</div>`,
   options:optsFrom(w,pool,"es").map(x=>({value:x.id,label:esc(x.es)})),correct:[w.id],explain:w.ex?`<span class="sent">${esc(w.ex)}</span>`:"",speakOnShow:display(w)}; },
 es2fr(W){ const w=pick(wordPool(W));
  return {mod:"vocab",key:wkey(w,"p"),diff:2,kind:"write",label:"Español → francés",prompt:`${wHead(w)}<div class="big-es">${esc(w.es)}</div>${w.g&&w.src==="core"?`<p class="muted">Escribila con su artículo (${w.def==="les"?"plural":w.g==="m"?"masculino":"femenino"}).</p>`:""}`,keypad:true,placeholder:"en francés",
   check:v=>wordCheck(w,v),solution:{text:display(w)},expMs:9000,word:w}; },
 img(W){ const pool=wordPool(W).filter(w=>hasWordArt(w.id)); if(pool.length<4) return VO.fr2es(W); const w=pick(pool);
  return {mod:"vocab",key:wkey(w,"r"),diff:1,kind:"choice",label:"Imagen → palabra",prompt:`<div class="word-pic lg">${wordArt(w.id,"Ilustración")}</div>`,
   options:optsFrom(w,pool,"fr").map(x=>({value:x.id,label:esc(display(x))})),correct:[w.id],explain:`${esc(display(w))} = ${esc(w.es)} ${sayBtn(display(w))}`}; },
 audio(W){ const pool=wordPool(W), w=pick(pool);
  return {mod:"vocab",key:wkey(w,"r"),diff:2,kind:"choice",label:"Audio → palabra",prompt:`<div class="listen">${sayBtn(display(w),"xl")}<p class="muted">Escuchá y elegí lo que oíste.</p></div>`,speakOnShow:display(w),
   options:optsFrom(w,pool,"fr").map(x=>({value:x.id,label:esc(display(x))})),correct:[w.id],explain:`${esc(display(w))} = ${esc(w.es)}`}; },
 article(W){ const pool=wordPool(W).filter(w=>w.def&&w.src==="core"&&!/^[A-ZÉ]/.test(w.fr)); if(!pool.length) return VO.fr2es(W); const w=pick(pool); const indef=Math.random()<.4&&w.indef;
  const opts=indef?["un","une","des"]:["le","la","l'","les"]; const ans=indef?w.indef:w.def;
  return {mod:"vocab",key:wkey(w,"g"),diff:1,kind:"choice",label:"Artículo",prompt:`${wHead(w)}<div class="big-form">___ ${esc(w.fr)}</div><p class="muted">${esc(w.es)}</p>`,
   options:opts.map(o=>({value:o,label:o})),correct:[ans],explain:`<b>${esc(indef?w.indef+" "+w.fr:display(w))}</b> (${w.g==="m"?"masculino":"femenino"}${w.def==="les"?", plural":""}). ${w.err?esc(w.err):""}`}; },
 complete(W){ const pool=wordPool(W).filter(w=>w.ex&&w.ex.toLowerCase().includes(w.fr.toLowerCase())); if(!pool.length) return VO.es2fr(W); const w=pick(pool);
  const rx=new RegExp(w.fr.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"); const gap=w.ex.replace(rx,"___");
  return {mod:"vocab",key:wkey(w,"p"),diff:2,kind:"write",label:"Completar",prompt:`<p class="sent">${esc(gap).replace("___","<span class='gap'>___</span>")}</p><p class="muted">(${esc(w.es)})</p>`,keypad:true,
   check:v=>{ const ok=norm(v)===norm(w.fr); const ac=!ok&&flat(norm(v))===flat(norm(w.fr)); return {res:ok?2:ac?1:0,msg:ok?"":ac?`Revisá los acentos: <b>${esc(w.fr)}</b>`:`Era <b>${esc(w.fr)}</b>: ${esc(w.ex)}`,exp:w.fr}; },solution:{text:w.fr},expMs:10000}; },
 match(W){ const ws=sample(wordPool(W),5);
  return {mod:"vocab",key:"m:"+ws.map(w=>w.id).join(","),keysEach:ws.map(w=>wkey(w,"r")),diff:1,kind:"match",label:"Asociar",prompt:`<p class="q">Uní cada palabra con su traducción.</p>`,pairs:ws.map(w=>[w.id,display(w),w.es])}; },
 scramble(W){ const pool=wordPool(W).filter(w=>w.fr.length>=4&&w.fr.length<=12&&!/\s/.test(w.fr)); if(!pool.length) return VO.es2fr(W); const w=pick(pool);
  let letters=shuffle([...w.fr]); if(letters.join("")===w.fr) letters=letters.reverse();
  return {mod:"vocab",key:wkey(w,"p"),diff:2,kind:"write",label:"Ordenar letras",prompt:`<div class="tiles">${letters.map(l=>`<span>${esc(l)}</span>`).join("")}</div><p class="muted">${esc(w.es)}</p>`,keypad:true,
   check:v=>{ const ok=norm(v)===norm(w.fr); return {res:ok?2:flat(norm(v))===flat(norm(w.fr))?1:0,msg:ok?"":`Era <b>${esc(w.fr)}</b>`,exp:w.fr}; },solution:{text:w.fr}}; },
 intruder(W){ const cats=allCategories().map(c=>c[0]).filter(c=>allWords().filter(w=>w.cat===c&&lvlOk(w.lvl)).length>=4&&!c.startsWith("mae"));
  const A=W.cat&&cats.includes(W.cat)?W.cat:pick(cats); const B=pick(cats.filter(c=>c!==A));
  const three=sample(allWords().filter(w=>w.cat===A&&lvlOk(w.lvl)),3), odd=pick(allWords().filter(w=>w.cat===B&&lvlOk(w.lvl)));
  const cn=c=>allCategories().find(x=>x[0]===c)[1];
  return {mod:"vocab",key:wkey(odd,"r"),diff:1,kind:"choice",label:"La intrusa",prompt:`<p class="q">¿Qué palabra no pertenece al grupo?</p>`,
   options:shuffle([...three,odd]).map(w=>({value:w.id,label:esc(display(w))})),correct:[odd.id],explain:`${three.map(w=>esc(display(w))).join(", ")} → ${cn(A)}. <b>${esc(display(odd))}</b> (${esc(odd.es)}) → ${cn(B)}.`}; }
};
export function wordCheck(w,v){
 const a=norm(v), acc=frAnswers(w).map(norm);
 if(w.def&&w.src==="core"){ // si escribe artículo, tiene que ser el correcto
  const art=a.match(/^(le |la |les |l'|un |une |des )/);
  const bare=a.replace(/^(le |la |les |l'|un |une |des )/,"");
  if(art&&(norm(w.fr)===bare||flat(norm(w.fr))===flat(bare))&&!acc.includes(a)&&!acc.map(flat).includes(flat(a)))
   return {res:0,err:"genero",msg:`La palabra está bien, pero el artículo no: <b>${esc(display(w))}</b> (${w.g==="m"?"masculino":"femenino"}). ${w.err?esc(w.err):""}`,exp:display(w)};
 }
 if(acc.includes(a)) return {res:2,msg:"",exp:display(w)};
 if(acc.map(flat).includes(flat(a))) return {res:1,msg:`Revisá los acentos: <b>${esc(display(w))}</b>`,exp:display(w)};
 return {res:0,msg:`Era <b>${esc(display(w))}</b>.`,exp:display(w)};
}

/* ---------- gramática ---------- */
export function grammarEx(lesson,{guided=false,i=null}={}){
 const L=typeof lesson==="string"?LESSONS.find(l=>l.id===lesson):lesson;
 const list=guided?L.guided:L.free; const e=i==null?pick(list):list[i];
 const base={mod:"gram",key:"g:"+L.id,diff:L.lvl==="A1"?1:2,label:L.title};
 const prompt=`<p class="sent">${esc(e.q).replace("___","<span class='gap'>___</span>")}</p>${guided&&e.h?`<p class="hint">Pista: ${esc(e.h)}</p>`:""}`;
 if(e.o) return {...base,kind:"choice",prompt,options:e.o.map(o=>({value:o,label:esc(o)})),correct:e.a,explain:e.w?esc(e.w):""};
 const clean=s=>norm(s).replace(/…/g," ").replace(/\s+/g," ").trim();
 return {...base,kind:"write",prompt,keypad:true,check:v=>{ const a=clean(v), ok=e.a.map(clean);
  if(ok.includes(a)) return {res:2,msg:e.w?esc(e.w):""}; if(ok.map(flat).includes(flat(a))) return {res:1,msg:`Revisá los acentos: <b>${esc(e.a[0])}</b>`};
  return {res:0,msg:`Respuesta: <b>${esc(e.a[0])}</b>. ${e.w?esc(e.w):""}`}; },solution:{text:e.a[0]}};
}
/* ---------- comprensión ---------- */
export function dictationEx(lvl){ const pool=DICTATIONS.filter(d=>lvlOk(d[0],lvl)); const [l,s]=pick(pool);
 return {mod:"comp",key:"d:"+s,diff:2,kind:"write",label:"Dictado",prompt:`<div class="listen">${sayBtn(s,"xl")} ${slowBtn(s)}<p class="muted">Escuchá y escribí la frase completa.</p></div>`,speakOnShow:s,
  check:v=>diffCheck(s,v),solution:{text:s},expMs:25000,long:true}; }
export function diffCheck(target,v){
 const tw=norm(target).split(" "), vw=norm(v).split(" ");
 const marks=tw.map((w,i)=>vw[i]===w?`<span class="okw">${esc(w)}</span>`:flat(vw[i]||"")===flat(w)?`<span class="accw">${esc(w)}</span>`:`<span class="kow">${esc(w)}</span>`);
 const exact=norm(v)===norm(target), acc=flat(norm(v))===flat(norm(target));
 return {res:exact?2:acc?1:0,msg:`${marks.join(" ")}<br><small>verde = bien · amarillo = acento · rojo = falta o error</small>`,exp:target};
}
export function minimalEx(){ const set=pick(MINIMAL); const pair=pick(set.pairs); const t=pick(pair);
 return {mod:"comp",key:"o:"+set.id,diff:2,kind:"choice",label:"Discriminar sonidos · "+set.title,prompt:`<div class="listen">${sayBtn(t,"xl")}<p class="muted">¿Qué escuchaste?</p></div>`,speakOnShow:t,
  options:pair.map(x=>({value:x,label:esc(x)})),correct:[t],explain:`Era <b>${esc(t)}</b>. Escuchá las dos: ${pair.map(x=>`${esc(x)} ${sayBtn(x)}`).join(" · ")}`}; }
export function orderEx(sentence,key){ const words=sentence.replace(/([?!.])$/," $1").split(" ").filter(Boolean);
 return {mod:"comp",key:key||"b:"+sentence,diff:2,kind:"order",label:"Construir la frase",prompt:`<p class="q">Ordená las palabras.</p>`,words:shuffle(words.map((w,i)=>({w,i}))),answer:words.join(" ")}; }
export function readingEx(r,qi){ const q=r.q[qi];
 return {mod:"comp",key:"r:"+r.id+":"+qi,diff:2,kind:"choice",label:"Comprensión · "+r.title,prompt:`<p class="q">${esc(q.q)}</p>`,options:q.o.map((o,i)=>({value:String(i),label:esc(o)})),correct:[String(q.a)]}; }
export function compEx(lvl){ const r=Math.random();
 if(r<.35) return dictationEx(lvl); if(r<.55) return minimalEx();
 if(r<.8){ const sc=pick(SCENES.filter(s=>lvlOk(s.lvl,lvl))); return orderEx(pick(sc.build),"b:"+sc.id); }
 const rd=pick(READINGS.filter(x=>lvlOk(x.lvl,lvl))); const ex=readingEx(rd,Math.floor(Math.random()*rd.q.length));
 return {...ex,prompt:`<details class="rtext"><summary>Texto: ${esc(rd.title)}</summary><p>${esc(rd.text).replace(/\n/g,"<br>")}</p></details>`+ex.prompt}; }
