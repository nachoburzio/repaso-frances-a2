/* Léxico unificado: vocabulario esencial + Mon alter ego 2 + palabras agregadas por el usuario */
import { WORDS, CATEGORIES, withArticle } from "./data/vocab.js";
import { MAE2, MAE2_LESSONS } from "./data/vocab-mae2.js";
import { state } from "./store.js";
const VOW=/^[aeiouyàâäéèêëîïôöûùüœh]/i;
const maeCats=[...new Set(MAE2.map(r=>r[0][0]))].map(d=>["mae"+d,"Mon alter ego 2 · Dossier "+d,"📘"]);
const MAEW=MAE2.map(([l,fr,es,g])=>({id:"mae:"+fr,fr,es,cat:"mae"+l[0],lesson:l,lessonName:MAE2_LESSONS[l]||"",lvl:"A2",img:"",pos:g?"sustantivo":"",g,src:"mae2",full:fr}));
export function allCategories(){ return [...CATEGORIES,...maeCats,...(state().custom.length?[["custom","Mis palabras","⭐"]]:[])]; }
export function allWords(){
 const custom=state().custom.map(w=>({...w,cat:"custom",src:"user"}));
 return [...WORDS,...MAEW,...custom];
}
export const wordById=id=>allWords().find(w=>w.id===id);
export const display=w=>w.src==="mae2"||w.src==="user"?w.fr:withArticle(w);
/* respuestas aceptadas para escribir la palabra en francés */
export function frAnswers(w){
 const base=w.fr.replace(/^(le |la |les |l'|un |une |des )/i,"").replace(/\s*\(.*?\)\s*/g," ").trim();
 const out=new Set([w.fr,base,display(w)]);
 if(w.indef) out.add(w.indef+" "+base);
 base.split(/\s*\/\s*/).forEach(x=>out.add(x));
 return [...out].map(s=>s.toLowerCase());
}
export const LEVELS=["A1","A2","B1","B2"];
export const lvlOk=(l,max)=>LEVELS.indexOf(l)<=LEVELS.indexOf(max||state().settings.level);
export const articleFor=w=>w.def||null;
export { withArticle, VOW };
