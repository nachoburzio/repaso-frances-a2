import * as H from "./views/home.js";
import * as HB from "./views/hubs.js";
import * as VB from "./views/verbes.js";
import * as VC from "./views/vocab.js";
import * as G from "./views/grammaire.js";
import * as M from "./views/more.js";
import { $, $$, icon } from "./ui/dom.js";
import { LOGO } from "./ui/art.js";
import { dueKeys } from "./store.js";

const view=$("#view");
/* sección de navegación: home | learn | practice | progress | more */
const routes=[
 [/^$/,()=>H.dashboard(view),"home"],
 [/^aprender$/,()=>HB.learnHub(view),"learn"],
 [/^practicar$/,()=>HB.practiceHub(view),"practice"],
 [/^sistema$/,()=>HB.system(view),"more"],
 [/^sesion\/(\d+)$/,m=>H.session(view,+m[1]),"home"],
 [/^progres$/,(m,q)=>H.progress(view,q),"progress"],
 [/^ajustes$/,()=>H.settings(view),"more"],
 [/^diagnostico$/,()=>M.diagnostic(view),"home"],
 [/^verbes$/,()=>VB.overview(view),"learn"],
 [/^verbes\/temps$/,(m,q)=>VB.tenses(view,q),"learn"],
 [/^verbes\/terminaisons$/,(m,q)=>VB.endingsPage(view,q),"learn"],
 [/^verbes\/liste$/,(m,q)=>VB.list(view,q),"learn"],
 [/^verbes\/exos$/,(m,q)=>VB.exercises(view,q),"practice"],
 [/^verbe\/(.+)$/,(m,q)=>VB.verbPage(view,decodeURIComponent(m[1]),q),"learn"],
 [/^famille\/(.+)$/,m=>VB.familyPage(view,decodeURIComponent(m[1])),"learn"],
 [/^temps\/(\w+)$/,m=>VB.tensePage(view,m[1]),"learn"],
 [/^comparer$/,(m,q)=>VB.comparer(view,q.v||"manger",+(q.p||0)),"learn"],
 [/^comparer-verbes$/,(m,q)=>VB.comparerVerbs(view,q.v?q.v.split(",").map(decodeURIComponent):undefined,q.t||"pres"),"learn"],
 [/^vocab$/,(m,q)=>VC.vocab(view,q),"learn"],
 [/^vocab\/learn$/,(m,q)=>VC.learn(view,q),"learn"],
 [/^vocab\/practice$/,(m,q)=>VC.practice(view,q),"practice"],
 [/^vocab\/practice-list$/,(m,q)=>VC.practiceList(view,q),"practice"],
 [/^dico$/,(m,q)=>VC.dico(view,q),"more"],
 [/^grammaire$/,()=>G.grammar(view),"learn"],
 [/^grammaire\/compare$/,()=>G.compare(view),"learn"],
 [/^grammaire\/phrase$/,()=>G.phrase(view),"learn"],
 [/^lecon\/(.+)$/,m=>G.lesson(view,m[1]),"learn"],
 [/^jeux$/,()=>M.jeux(view),"practice"],
 [/^jeu\/(\w+)$/,(m,q)=>M.jeu(view,m[1],q),"practice"],
 [/^lecture$/,()=>M.lecture(view),"learn"],
 [/^lire\/(\w+)$/,m=>M.reader(view,m[1]),"learn"],
 [/^oral$/,()=>M.oral(view),"learn"],
 [/^oral\/(\w+)$/,m=>M.oralMode(view,m[1]),"practice"],
 [/^conversation$/,()=>M.conversation(view),"learn"],
 [/^scene\/(\w+)$/,m=>M.scene(view,m[1]),"learn"],
 [/^revision$/,()=>M.revision(view),"practice"]
];
/* Navegación: 5 destinos principales (móvil) y sidebar agrupada (escritorio) */
const MAIN=[["home","Inicio","#/","home"],["learn","Aprender","#/aprender","learn"],["practice","Practicar","#/practicar","practice"],["progress","Progreso","#/progres","progress"]];
const SIDE=[
 ["Aprender",[["verb","Verbes","#/verbes","verb"],["vocab","Vocabulaire","#/vocab","vocab"],["gram","Grammaire","#/grammaire","gram"],["read","Lecture","#/lecture","read"],["oral","Oral","#/oral","oral"],["conv","Conversation","#/conversation","conv"]]],
 ["Practicar",[["rev","Repaso","#/revision","review"],["jeux","Juegos","#/jeux","games"]]],
 ["Herramientas",[["dico","Diccionario","#/dico","dico"],["settings","Ajustes","#/ajustes","settings"]]]
];
const SUB={verb:/^(verbes|verbe|famille|temps|comparer)/,vocab:/^vocab($|\/learn)/,gram:/^(grammaire|lecon)/,read:/^(lecture|lire)/,oral:/^oral$/,conv:/^(conversation|scene)/,rev:/^revision/,jeux:/^(jeux|jeu)/,dico:/^dico/,settings:/^ajustes/,home:/^(|sesion.*|diagnostico)$/,progress:/^progres/,learn:/^aprender/,practice:/^practicar|^verbes\/exos|^vocab\/practice/};
function shell(){
 const due=dueKeys().length, badge=due?`<span class="badge" aria-label="${due} repasos pendientes">${due>99?"99+":due}</span>`:"";
 const item=([id,label,href,ic],extra="")=>`<a class="nav-item" data-nav="${id}" href="${href}">${icon(ic,{size:20})}<span>${label}</span>${extra}</a>`;
 $(".sidebar").innerHTML=`<a class="brand" href="#/" aria-label="Académie, inicio">${LOGO}<span>Académie</span></a>
  <nav class="nav-group" aria-label="Principal">${MAIN.map(m=>item(m)).join("")}</nav>
  ${SIDE.map(([g,items])=>`<div class="nav-group"><p class="nav-label">${g}</p>${items.map(m=>item(m,m[0]==="rev"?badge:"")).join("")}</div>`).join("")}
  <div class="side-foot"><button class="nav-item" id="themeBtn" type="button" style="border:0;background:none;width:100%">${icon("moon",{size:20})}<span>Tema</span></button></div>`;
 $(".topbar").innerHTML=`<a class="brand" href="#/" aria-label="Académie, inicio">${LOGO}<span>Académie</span></a><a class="icon-btn" href="#/revision" aria-label="Repaso${due?`: ${due} pendientes`:""}" style="position:relative">${icon("review")}${due?`<span class="badge" style="position:absolute;top:4px;right:2px;height:16px;min-width:16px;font-size:10px;line-height:16px;padding:0 4px">${due>99?"99+":due}</span>`:""}</a><a class="icon-btn" href="#/dico" aria-label="Diccionario">${icon("dico")}</a>`;
 $(".tabbar").innerHTML=MAIN.map(([id,l,h,ic])=>`<a class="tab" data-nav="${id}" href="${h}">${icon(ic,{size:22})}<span>${l}</span></a>`).join("")+`<button class="tab" data-nav="more" type="button" id="moreBtn" aria-haspopup="dialog" aria-controls="sheet">${icon("more",{size:22})}<span>Más</span></button>`;
 $(".sheet-panel").innerHTML=`<div class="sheet-grip"></div>${SIDE.map(([g,items])=>`<p class="nav-label">${g}</p>${items.map(m=>item(m,m[0]==="rev"?badge:"")).join("")}`).join("")}<p class="nav-label">Sistema</p>${item(["sys","Design system","#/sistema","layers"])}`;
 $("#moreBtn").onclick=()=>openSheet(true);
 $("#themeBtn").onclick=()=>{ H.cycleTheme(); };
}
function openSheet(on){ const s=$("#sheet"); s.classList.toggle("open",on); s.setAttribute("aria-hidden",String(!on)); if(on) s.querySelector(".nav-item")?.focus(); }
$("#sheet").addEventListener("click",e=>{ if(e.target.id==="sheet"||e.target.closest("a")) openSheet(false); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") openSheet(false); });
function markNav(path,sec){
 $$("[data-nav]").forEach(a=>{ const id=a.dataset.nav; const on=a.closest(".tabbar")?id===sec:(SUB[id]?SUB[id].test(path):false);
  a.classList.toggle("on",on); if(on)a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
}
function route(){
 const raw=location.hash.replace(/^#\/?/,""), [path,qs=""]=raw.split("?");
 const q=Object.fromEntries(new URLSearchParams(qs));
 if("speechSynthesis" in window) speechSynthesis.cancel();
 document.body.classList.remove("focus");
 window.dispatchEvent(new Event("academie:leave"));
 shell();
 for(const [rx,fn,sec] of routes){ const m=path.match(rx); if(m){
  markNav(path,sec);
  try{ fn(m,q); }catch(e){ console.error(e); view.innerHTML=`<div class="callout warn">${icon("alert")}<div><h2>Algo falló al abrir esta pantalla</h2><p>${String(e.message||e)}</p><a href="#/">Volver al inicio</a></div></div>`; }
  window.scrollTo(0,0); view.focus({preventScroll:true}); return; } }
 view.innerHTML=`<p>Página no encontrada. <a href="#/">Inicio</a></p>`;
}
window.addEventListener("hashchange",route);
window.addEventListener("academie:due",shell);
H.applyTheme(); matchMedia("(prefers-color-scheme: dark)").addEventListener("change",H.applyTheme);
route();
if("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
