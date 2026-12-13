/* Diagnóstico de errores de conjugación: no solo "incorrecto", sino qué parte falló y por qué.
   El error se registra contra el PATRÓN (familia × tiempo), no solo contra el verbo. */
import { conjugate, core, verbPart, norm, flat, check, FAM, TENSE, PERS_LABEL, persons } from "./conjugate.js";

export const ERR_LABEL={raiz:"Raíz incorrecta",terminacion:"Terminación incorrecta",persona:"Persona incorrecta",tiempo:"Tiempo verbal incorrecto",
 auxiliar:"Auxiliar incorrecto",participio:"Participio incorrecto",concordancia:"Concordancia",excepcion:"Excepción",ortografia:"Ortografía",acento:"Acentuación",patron:"Patrón de otra familia",otro:"Respuesta incorrecta",genero:"Género / artículo",reverse:"Interpretación"};

function lev(a,b){ const m=a.length,n=b.length; const d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]); for(let j=1;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[m][n]; }
const strip = s => norm(s).replace(/^(que |qu')/,"").replace(/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )/,"");
const noAgr = s => s.replace(/\(e\)\(s\)|\(e\)s|\(e\)/g,"");
/* formas "regulares" que se obtendrían aplicando por error otro modelo */
function regularGuesses(inf,tense,p){
 const c=core(inf), b=c.base, out=[];
 if(tense==="pres"){
  const st2=b.slice(0,-2), st3=b.slice(0,-3);
  out.push(["parler",st2+["e","es","e","ons","ez","ent"][p]]);
  out.push(["finir",st2+["is","is","it","issons","issez","issent"][p]]);
  out.push(["vendre",st2+["s","s","","ons","ez","ent"][p]]);
  out.push(["finir",st2+["s","s","t","ons","ez","ent"][p]]); // nous finons
 }
 if(tense==="fut"||tense==="cond"){ const e=(tense==="fut"?["ai","as","a","ons","ez","ont"]:["ais","ais","ait","ions","iez","aient"])[p];
  out.push(["regular",b+e]); out.push(["regular",b.replace(/e$/,"")+e]); }
 if(["pc","pqp","futant","condp","subjp"].includes(tense)){ out.push(["pp-er",b.slice(0,-2)+"é"]); out.push(["pp-ir",b.slice(0,-2)+"i"]); out.push(["pp-re",b.slice(0,-2)+"u"]); }
 if(tense==="imp") out.push(["imp-inf",b.slice(0,-2)+["ais","ais","ait","ions","iez","aient"][p]]);
 return out;
}

export function diagnose(inf,tense,p,answer){
 const forms=conjugate(inf,tense), form=forms[p], c=core(inf), fam=FAM[c.v.fam];
 const res=check(answer,form,p,inf,tense);
 const exp=form.text, key=fam.id+":"+tense;
 if(res===2) return {ok:true,res,key,exp};
 if(res===1) return {ok:true,res,key,exp,type:"acento",msg:`Correcto, pero revisá los acentos: <b>${exp}</b>.`};
 const a=strip(answer), want=noAgr(verbPart(form));
 const out=(type,msg)=>({ok:false,res:0,type,msg,key,exp,inf,tense,p});
 const tName=TENSE[tense].name;
 // misma forma de otra persona
 for(const q of persons(tense)){ if(q===p||!forms[q])continue;
  if(check(a,forms[q],q,inf,tense)===2||noAgr(verbPart(forms[q]))===a)
   return out("persona",`«${a}» es la forma de <b>${PERS_LABEL[q]}</b>. Para <b>${PERS_LABEL[p]}</b> es <b>${exp}</b>.`); }
 // misma persona en otro tiempo
 for(const t of Object.keys(TENSE)){ if(t===tense)continue; const f2=conjugate(inf,t)[p]; if(!f2)continue;
  if(check(a,f2,p,inf,t)===2) return out("tiempo",`Eso es <b>${TENSE[t].name}</b>. En ${tName} es <b>${exp}</b>.`); }
 const segs=form.segs, ax=segs.find(s=>s.k==="ax"), pp=segs.find(s=>s.k==="pp");
 // tiempos compuestos: auxiliar / participio / concordancia
 if(ax&&pp&&!["fproche","precent"].includes(tense)){
  const words=a.split(" "); const expAux=norm(ax.s);
  const userPP=words[words.length-1], userAux=words.slice(0,-1).join(" ").replace(/^(me |te |se |nous |vous |m'|t'|s')/,"");
  const avoirF=conjugate("avoir",{pc:"pres",pqp:"imp",futant:"fut",condp:"cond",subjp:"subj"}[tense])[p];
  const etreF=conjugate("être",{pc:"pres",pqp:"imp",futant:"fut",condp:"cond",subjp:"subj"}[tense])[p];
  const isAvoir=norm(verbPart(avoirF))===userAux, isEtre=norm(verbPart(etreF))===userAux;
  const want=c.aux==="être"||c.refl?"être":"avoir";
  if((want==="être"&&isAvoir)||(want==="avoir"&&isEtre))
   return out("auxiliar",`${c.inf} usa <b>${want}</b> en los tiempos compuestos${c.refl?" (todos los pronominales usan être)":want==="être"?" (verbo de movimiento / cambio de estado)":""}: <b>${exp}</b>.`+(c.v.note?` ${c.v.note}`:""));
  const ppBase=c.pp;
  if(userAux===expAux||isAvoir||isEtre){
   if(!(isAvoir||isEtre)||userAux===expAux){
    if(flat(userPP).replace(/e?s?$/,"")===flat(ppBase).replace(/e?s?$/,"")||userPP.startsWith(ppBase))
     return out("concordancia",`Con être el participio concuerda con el sujeto: ${PERS_LABEL[p]} → <b>${exp}</b>.`);
    const guess=regularGuesses(inf,tense,p).find(([,g])=>g===userPP);
    if(guess) return out("participio",`El participio de ${c.inf} es <b>${ppBase}</b> (no «${userPP}»): ${fam.name} — ${fam.desc}`);
    return out("participio",`El participio de ${c.inf} es <b>${ppBase}</b>: <b>${exp}</b>.`);
   }
   return out("tiempo",`El auxiliar va en ${{pc:"presente",pqp:"imparfait",futant:"futuro",condp:"condicional",subjp:"subjonctif"}[tense]}: <b>${exp}</b>.`);
  }
 }
 // patrón de otra familia (p. ej. nous finons)
 for(const [model,g] of regularGuesses(inf,tense,p)){
  if(g===a && g!==want){
   if(["parler","finir","vendre"].includes(model)&&model!==fam.id)
    return out("patron",`Aplicaste el patrón de <b>${model}</b>. ${c.inf} pertenece a la familia <b>${fam.name}</b>: ${fam.desc}`);
   if(model==="regular") return out("raiz",`${c.inf} tiene raíz irregular en futuro / condicional: <b>${c.fut}-</b> → <b>${exp}</b>.`);
   if(model==="imp-inf") return out("raiz",`El imparfait se forma con la raíz de <b>nous</b> en presente (${c.nous}-), no con el infinitivo: <b>${exp}</b>.`);
  }
 }
 // simples: raíz vs terminación
 const st=segs.find(s=>s.k==="st"), en=segs.find(s=>s.k==="en"), ir=segs.find(s=>s.k==="ir");
 const last=a.split(" ").pop();
 if(ir) return out("excepcion",`Forma irregular que hay que memorizar: <b>${exp}</b>.`);
 if(st&&en){
  if(last.startsWith(st.s)&&!last.endsWith(en.s))
   return out("terminacion",`La raíz <b>${st.s}-</b> está bien; la terminación de ${PERS_LABEL[p]} en ${tName} es <b>-${en.s}</b>: <b>${exp}</b>.`);
  if(en.s&&last.endsWith(en.s)&&!last.startsWith(st.s)){
   const roots=c.roots.length>1&&tense==="pres"?` ${c.inf} tiene ${c.roots.length} raíces en presente: ${c.roots.map(r=>r+"-").join(", ")}.`:"";
   return out("raiz",`La terminación <b>-${en.s}</b> está bien, pero la raíz es <b>${st.s}-</b>.${roots} → <b>${exp}</b>.`);
  }
 }
 if(lev(flat(a),flat(want))<=2) return out("ortografia",`Casi: revisá la ortografía → <b>${exp}</b>.`);
 return out("otro",`La forma correcta es <b>${exp}</b>.`);
}
