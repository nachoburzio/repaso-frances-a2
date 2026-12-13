import * as H from "./views/home.js";
import * as VB from "./views/verbes.js";
import * as VC from "./views/vocab.js";
import * as G from "./views/grammaire.js";
import * as M from "./views/more.js";
import { $ } from "./ui/dom.js";

const view=$("#view");
const routes=[
 [/^$/,()=>H.dashboard(view),""],
 [/^sesion\/(\d+)$/,m=>H.session(view,+m[1]),""],
 [/^progres$/,()=>H.progress(view),"prog"],
 [/^ajustes$/,()=>H.settings(view),""],
 [/^diagnostico$/,()=>M.diagnostic(view),""],
 [/^verbes$/,()=>VB.overview(view),"verb"],
 [/^verbes\/liste$/,(m,q)=>VB.list(view,q.q||""),"verb"],
 [/^verbes\/exos$/,(m,q)=>VB.exercises(view,q),"verb"],
 [/^verbe\/(.+)$/,m=>VB.verbPage(view,decodeURIComponent(m[1])),"verb"],
 [/^famille\/(.+)$/,m=>VB.familyPage(view,decodeURIComponent(m[1])),"verb"],
 [/^temps\/(\w+)$/,m=>VB.tensePage(view,m[1]),"verb"],
 [/^comparer$/,(m,q)=>VB.comparer(view,q.v||"manger",+(q.p||0)),"verb"],
 [/^comparer-verbes$/,(m,q)=>VB.comparerVerbs(view,q.v?q.v.split(",").map(decodeURIComponent):undefined,q.t||"pres"),"verb"],
 [/^vocab$/,(m,q)=>VC.vocab(view,q),"vocab"],
 [/^vocab\/learn$/,(m,q)=>VC.learn(view,q),"vocab"],
 [/^vocab\/practice$/,(m,q)=>VC.practice(view,q),"vocab"],
 [/^vocab\/practice-list$/,(m,q)=>VC.practiceList(view,q),"dico"],
 [/^dico$/,(m,q)=>VC.dico(view,q),"dico"],
 [/^grammaire$/,()=>G.grammar(view),"gram"],
 [/^grammaire\/compare$/,()=>G.compare(view),"gram"],
 [/^grammaire\/phrase$/,()=>G.phrase(view),"gram"],
 [/^lecon\/(.+)$/,m=>G.lesson(view,m[1]),"gram"],
 [/^jeux$/,()=>M.jeux(view),"jeux"],
 [/^jeu\/(\w+)$/,m=>M.jeu(view,m[1]),"jeux"],
 [/^lecture$/,()=>M.lecture(view),"read"],
 [/^lire\/(\w+)$/,m=>M.reader(view,m[1]),"read"],
 [/^oral$/,()=>M.oral(view),"oral"],
 [/^oral\/(\w+)$/,m=>M.oralMode(view,m[1]),"oral"],
 [/^conversation$/,()=>M.conversation(view),"conv"],
 [/^scene\/(\w+)$/,m=>M.scene(view,m[1]),"conv"],
 [/^revision$/,()=>M.revision(view),"rev"]
];
function route(){
 const raw=location.hash.replace(/^#\/?/,""), [path,qs=""]=raw.split("?");
 const q=Object.fromEntries(new URLSearchParams(qs));
 if("speechSynthesis" in window) speechSynthesis.cancel();
 for(const [rx,fn,mod] of routes){ const m=path.match(rx); if(m){
  document.querySelectorAll("[data-mod]").forEach(a=>a.classList.toggle("on",a.dataset.mod===mod||(!mod&&a.dataset.mod==="home"&&path==="")));
  try{ fn(m,q); }catch(e){ console.error(e); view.innerHTML=`<div class="card"><h2>Algo falló</h2><p>${String(e.message||e)}</p><a href="#/">Volver al inicio</a></div>`; }
  window.scrollTo(0,0); view.focus({preventScroll:true}); return; } }
 view.innerHTML=`<p>Página no encontrada. <a href="#/">Inicio</a></p>`;
}
window.addEventListener("hashchange",route);
H.applyTheme(); matchMedia("(prefers-color-scheme: dark)").addEventListener("change",H.applyTheme);
route();
if("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
