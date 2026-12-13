/* Utilidades de interfaz: plantillas, voz, componentes chicos */
import { state } from "../store.js";
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const sample=(a,n)=>shuffle(a).slice(0,n);

/* Forma conjugada con colores: raíz azul, terminación naranja, auxiliar violeta, participio verde, irregular rojo */
export const segHTML=f=>f?f.segs.map(s=>`<span class="sg-${s.k}">${esc(s.s)}</span>`).join(""):'<span class="muted">—</span>';

/* Voz francesa del dispositivo (Web Speech API). No hay audio grabado: depende de las voces instaladas. */
let FR=null;
function voice(){ if(FR)return FR; const vs=speechSynthesis.getVoices(); FR=vs.find(v=>/fr[-_]FR/i.test(v.lang)&&/google|natural|amélie|thomas|audrey/i.test(v.name))||vs.find(v=>/fr[-_]FR/i.test(v.lang))||vs.find(v=>/^fr/i.test(v.lang)); return FR; }
if("speechSynthesis" in window) speechSynthesis.onvoiceschanged=()=>{FR=null;voice()};
export const canSpeak=()=>"speechSynthesis" in window;
export function speak(text,rate){
 if(!canSpeak())return toast("Este navegador no tiene síntesis de voz.");
 speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text.replace(/\(e\)|\(s\)/g,""));
 u.lang="fr-FR"; const v=voice(); if(v)u.voice=v; u.rate=rate||state().settings.rate||0.95; speechSynthesis.speak(u);
}
export const hasFrenchVoice=()=>canSpeak()&&!!voice();
export const sayBtn=(t,cls="")=>`<button class="say ${cls}" data-say="${esc(t)}" aria-label="Escuchar"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg></button>`;
document.addEventListener("click",e=>{ const b=e.target.closest("[data-say]"); if(b){ e.preventDefault(); speak(b.dataset.say,b.dataset.rate?+b.dataset.rate:undefined);} });

export function toast(msg,ms=2600){ let t=$("#toast"); if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.append(t)} t.innerHTML=msg; t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("on"),ms); }
export const bar=(v,cls="")=>`<div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(v*100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0,Math.min(100,v*100)).toFixed(1)}%"></i></div>`;
export const chip=(label,attrs="",on=false)=>`<button class="chip ${on?"on":""}" ${attrs}>${label}</button>`;
export const lvlTag=l=>`<span class="lvl lvl-${l}">${l}</span>`;
export const STATUS_CLASS={nuevo:"st-new",aprendiendo:"st-learn",consolidando:"st-cons",aprendido:"st-ok",dominado:"st-master",repasar:"st-due"};
export function modal(html,{wide=false}={}){
 const d=document.createElement("dialog"); d.className="modal"+(wide?" wide":"");
 d.innerHTML=`<button class="x" aria-label="Cerrar">×</button>${html}`;
 document.body.append(d); d.showModal();
 d.addEventListener("click",e=>{ if(e.target===d||e.target.closest(".x")) d.close(); });
 d.addEventListener("close",()=>d.remove());
 return d;
}
export const fmtMin=s=>s<60?Math.round(s)+" s":s<3600?Math.round(s/60)+" min":(s/3600).toFixed(1).replace(".",",")+" h";
