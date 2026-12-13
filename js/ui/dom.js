/* Utilidades de interfaz: plantillas, voz, componentes chicos del design system */
import { state } from "../store.js";
import { shown } from "../engine/conjugate.js";
import { icon, spot } from "./art.js";
export { icon };
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const sample=(a,n)=>shuffle(a).slice(0,n);

/* Forma conjugada descompuesta. Se muestra sin marcas de concordancia: «allé(e)(s)» → «allés».
   (La corrección sigue aceptando todas las variantes; esto es solo presentación.) */
export const segHTML=f=>f?f.segs.map(s=>{ const t=shown(s.s); return t?`<span class="sg-${s.k}">${esc(t)}</span>`:""; }).join(""):'<span class="muted">—</span>';
export const formText=f=>f?shown(f.text):"";

/* Voz francesa del dispositivo (Web Speech API). No hay audio grabado: depende de las voces instaladas. */
let FR=null;
function voice(){ if(FR)return FR; const vs=speechSynthesis.getVoices(); FR=vs.find(v=>/fr[-_]FR/i.test(v.lang)&&/google|natural|amélie|thomas|audrey/i.test(v.name))||vs.find(v=>/fr[-_]FR/i.test(v.lang))||vs.find(v=>/^fr/i.test(v.lang)); return FR; }
if("speechSynthesis" in window) speechSynthesis.onvoiceschanged=()=>{FR=null;voice()};
export const canSpeak=()=>"speechSynthesis" in window;
export function speak(text,rate){
 if(!canSpeak())return toast("Este navegador no tiene síntesis de voz.");
 speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(shown(text).replace(/\(s\)/g,""));
 u.lang="fr-FR"; const v=voice(); if(v)u.voice=v; u.rate=rate||state().settings.rate||0.95; speechSynthesis.speak(u);
}
export const hasFrenchVoice=()=>canSpeak()&&!!voice();
export const sayBtn=(t,cls="",label="Escuchar")=>`<button type="button" class="say ${cls}" data-say="${esc(t)}" aria-label="${label}: ${esc(shown(t))}" title="${label}">${icon("speaker",{size:cls.includes("xl")?30:cls.includes("lg")?22:18})}</button>`;
export const slowBtn=t=>`<button type="button" class="say txt" data-say="${esc(t)}" data-rate="0.6" aria-label="Escuchar lento">${icon("slow",{size:18})} lento</button>`;
document.addEventListener("click",e=>{ const b=e.target.closest("[data-say]"); if(b){ e.preventDefault(); speak(b.dataset.say,b.dataset.rate?+b.dataset.rate:undefined);} });

export function toast(msg,ms=2600){ let t=$("#toast"); if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.append(t)} t.innerHTML=msg; t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("on"),ms); }

/* Medidor. v=null → «Sin evaluar» (distinto de 0). */
export const bar=(v,color="",label="")=>v==null?`<span class="unrated">Sin evaluar</span>`:`<div class="meter" role="progressbar" aria-label="${esc(label||"Dominio")}" aria-valuenow="${Math.round(v*100)}" aria-valuemin="0" aria-valuemax="100"${color?` style="--c:${color}"`:""}><i style="width:${Math.max(0,Math.min(100,v*100)).toFixed(1)}%"></i></div>`;
export const chip=(label,attrs="",on=false)=>`<button type="button" class="chip" aria-pressed="${on}" ${attrs}>${label}</button>`;
export const lvlTag=l=>l?`<span class="tag lvl-${l}">${l}</span>`:"";
export const tierTag=t=>`<span class="tier tier-${t}" title="Tier ${t}">${t}</span>`;
export const STATUS_CLASS={nuevo:"st-new",aprendiendo:"st-learn",consolidando:"st-cons",aprendido:"st-ok",dominado:"st-master",repasar:"st-due"};
export const MOD_COLOR={verb:"var(--m-verb)",vocab:"var(--m-vocab)",gram:"var(--m-gram)",comp:"var(--m-comp)"};
export function modal(html,{wide=false,label="Detalle"}={}){
 const d=document.createElement("dialog"); d.className="modal"+(wide?" wide":""); d.setAttribute("aria-label",label);
 d.innerHTML=`<button class="icon-btn x" aria-label="Cerrar">${icon("x")}</button>${html}`;
 document.body.append(d); d.showModal();
 d.addEventListener("click",e=>{ if(e.target===d||e.target.closest(".x")) d.close(); });
 d.addEventListener("close",()=>d.remove());
 return d;
}
export const fmtMin=s=>s<60?Math.round(s)+" s":s<3600?Math.round(s/60)+" min":(s/3600).toFixed(1).replace(".",",")+" h";
/* Encabezado de página con migas opcionales */
export const pageHead=({title,lede="",crumb=null,actions="",eyebrow=""})=>`${crumb?`<a class="crumb" href="${crumb[0]}">${icon("back",{size:16})}${esc(crumb[1])}</a>`:""}<header class="ph"><div>${eyebrow?`<p class="eyebrow">${eyebrow}</p>`:""}<h1>${title}</h1>${lede?`<p class="lede">${lede}</p>`:""}</div>${actions?`<div class="actions">${actions}</div>`:""}</header>`;
/* Estado vacío con ilustración */
export const empty=(art,title,text,action="")=>`<div class="empty">${spot(art)}<div><h3>${title}</h3><p>${text}</p>${action?`<div class="actions" style="margin-top:12px">${action}</div>`:""}</div></div>`;
export const legendSegs=()=>`<p class="legend" aria-label="Colores de las formas verbales"><span><span class="sg-st">raíz</span></span><span><span class="sg-en">terminación</span></span><span><span class="sg-ax">auxiliar</span></span><span><span class="sg-pp">participio</span></span><span><span class="sg-ir">excepción</span></span></p>`;
