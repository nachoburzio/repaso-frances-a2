/* Hubs de navegación (Aprender, Practicar) y catálogo del design system */
import { state, masteryOf, dueKeys, statusOf } from "../store.js";
import { VERBS, FAMILIES, TENSE } from "../engine/conjugate.js";
import { ROUTE } from "../data/tenses.js";
import { LESSONS } from "../data/grammar.js";
import { READINGS, SCENES } from "../data/texts.js";
import { allWords } from "../lexicon.js";
import { esc, icon, pageHead, bar, sayBtn, chip, lvlTag, tierTag, segHTML, legendSegs, empty } from "../ui/dom.js";
import { spot, catArt, wordArt, heroArt, ICON_NAMES, CAT_IDS, WORD_IDS, SPOT_IDS, LOGO } from "../ui/art.js";
import { conjugate } from "../engine/conjugate.js";

const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function areaMastery(){
 const C=state().cards, ks=Object.keys(C);
 const of=pre=>{ const k=ks.filter(x=>x.startsWith(pre)); return k.length?avg(k.map(masteryOf)):null; };
 return {verb:of("p:"),vocab:of("w:"),gram:of("g:")};
}
export function learnHub(root){
 const m=areaMastery(), words=allWords().length;
 const mod=(href,art,title,sub,v,color,feature=false)=>`<a class="mod${feature?" mod-feature":""}" href="${href}">${spot(art)}<div><b>${title}</b><small>${sub}</small>${v===undefined?"":bar(v,color,title)}</div></a>`;
 root.innerHTML=`${pageHead({title:"Aprender",lede:"Teoría, modelos y material para leer y escuchar. Cada módulo tiene su propia forma de presentar el contenido."})}
 <div class="mods">
  ${mod("#/verbes","verb","Verbes",`${VERBS.length} verbos ordenados por frecuencia, ${FAMILIES.length} familias de conjugación, terminaciones por tiempo`,m.verb,"var(--m-verb)",true)}
  ${mod("#/vocab","vocab","Vocabulaire",`${words} palabras por categorías, con género, plural y audio`,m.vocab,"var(--m-vocab)")}
  ${mod("#/grammaire","gram","Grammaire",`${LESSONS.length} lecciones con reglas, contrastes y ejercicios`,m.gram,"var(--m-gram)")}
  ${mod("#/lecture","read","Lecture",`${READINGS.length} textos con lector interactivo; podés agregar los tuyos`)}
  ${mod("#/oral","oral","Oral","Dictados, pares mínimos, shadowing y pronunciación")}
  ${mod("#/conversation","conv","Conversation",`${SCENES.length} situaciones reales con diálogo y práctica de rol`)}
 </div>`;
}
export function practiceHub(root){
 const due=dueKeys().length, R=state().records;
 const row=(href,ic,title,sub,c="",extra="")=>`<li><a class="row" href="${href}"><span class="row-ic"${c?` style="color:${c}"`:""}>${icon(ic)}</span><span class="row-main"><b>${title}</b><small>${sub}</small></span>${extra}${icon("chev")}</a></li>`;
 root.innerHTML=`${pageHead({title:"Practicar",lede:"Elegí cómo practicar. La sesión recomendada mezcla todo según tus repasos y errores; el resto te deja enfocarte en una cosa."})}
 <div class="practice-grid">
  <div>
   <section class="today" style="grid-template-columns:1fr"><div class="today-body"><p class="eyebrow">Recomendado</p><h2>Sesión adaptativa</h2><p class="muted">Repasos vencidos, patrones con errores y el siguiente paso del recorrido, intercalados.</p><div class="dur">${[5,10,15,20,30].map(n=>`<a class="chip" href="#/sesion/${n}" aria-pressed="${n===(state().settings.lastMin||15)}">${n} min</a>`).join("")}</div><a class="btn btn-primary btn-lg" href="#/sesion/${state().settings.lastMin||15}">${icon("play",{size:18})} Empezar</a></div></section>
   <h2 style="margin:32px 0 12px">Por módulo</h2>
   <ul class="list">
    ${row("#/verbes/exos","verb","Verbos","15 modos: conjugar, terminaciones, reconocer el tiempo, tablas…","var(--m-verb)")}
    ${row("#/verbes/exos?mode=ending&end=1","layers","Terminaciones","Para no confundir imparfait, futuro, condicional y subjonctif","var(--m-verb)")}
    ${row("#/vocab/practice","vocab","Vocabulario","10 modalidades: imagen, audio, artículo, completar…","var(--m-vocab)")}
    ${row("#/grammaire","gram","Gramática","Ejercicios guiados y sin ayuda en cada lección","var(--m-gram)")}
    ${row("#/oral/dictee","oral","Dictados","Escuchá y escribí la frase","var(--m-comp)")}
   </ul>
  </div>
  <div>
   <h2 style="margin-bottom:12px">Repaso</h2>
   <ul class="list">${row("#/revision","review","Repaso espaciado",due?`${due} tarjetas vencidas`:"Nada vencido por ahora","var(--error)",due?`<span class="badge">${due}</span>`:"")}</ul>
   <h2 style="margin:32px 0 12px">Juegos</h2>
   <ul class="list">
    ${row("#/jeu/sprint","bolt","Verb Sprint","60 segundos de conjugación, con pausa","",R.sprint?`<span class="small muted">récord ${R.sprint}</span>`:"")}
    ${row("#/jeu/boss","trophy","Boss Battle","15 preguntas difíciles contra la barra del jefe","",R.boss?`<span class="small muted">récord ${R.boss}</span>`:"")}
    ${row("#/jeu/memory","grid","Memory","Pares francés–español","",R.memory?`<span class="small muted">récord ${R.memory}</span>`:"")}
    ${row("#/jeux","games","Todos los juegos","13 juegos con récords propios")}
   </ul>
  </div>
 </div>`;
}

/* ---------- Catálogo del design system ---------- */
export function system(root){
 const sw=(name,v,note="")=>`<div class="sw"><i style="background:var(${v})"></i><div><b>${name}</b><br><code>${v}</code>${note?`<br><span class="muted">${note}</span>`:""}</div></div>`;
 const f=conjugate("prendre","pres"), g=conjugate("aller","pc");
 root.innerHTML=`${pageHead({title:"Design system",eyebrow:"Académie",lede:"Atelier francés contemporáneo: editorial, cálido y adulto. Tokens, componentes e ilustraciones que usa toda la app. Esta página es el catálogo vivo: lo que ves acá es el código real."})}
 <section class="section" style="margin-top:0"><div class="section-head"><h2>Principios</h2></div>
  <ol class="small" style="max-width:70ch;padding-left:20px;line-height:1.7"><li><b>La lengua es la protagonista.</b> El francés va en serif; la interfaz, en sans. Así se distingue de un vistazo qué es contenido.</li><li><b>Filas antes que tarjetas.</b> Listas con separadores para datos; superficies solo cuando agrupan una tarea.</li><li><b>Color con significado.</b> Cada módulo tiene un acento; en los verbos, el color descompone la forma (siempre con un segundo indicador: subrayado o peso).</li><li><b>Datos honestos.</b> «Sin evaluar» no es 0. Nada se muestra si no sale de respuestas reales.</li><li><b>Ilustración propia.</b> Estilo «riso»: mancha de color desplazada bajo un trazo de tinta, con el acento agudo como firma. Sin emojis.</li></ol></section>
 <section class="section"><div class="section-head"><h2>Color</h2><p class="muted small">Contraste AA verificado en claro y oscuro.</p></div>
  <div class="swatches">${sw("Fondo","--bg")}${sw("Superficie","--surface")}${sw("Hundido","--sunken")}${sw("Texto","--ink")}${sw("Texto secundario","--ink-2")}${sw("Borde","--line")}${sw("Primario","--primary")}${sw("Éxito","--success")}${sw("Error","--error")}${sw("Aviso","--warn")}</div>
  <h3 style="margin:20px 0 10px">Acentos de módulo</h3><div class="swatches">${sw("Vocabulaire","--m-vocab")}${sw("Verbes","--m-verb")}${sw("Grammaire","--m-gram")}${sw("Compréhension","--m-comp")}</div>
  <h3 style="margin:20px 0 10px">Descomposición verbal</h3>${legendSegs()}<p class="big-form" style="font-size:28px">${segHTML(f[0])} · ${segHTML(f[3])} · ${segHTML(g[3])}</p></section>
 <section class="section"><div class="section-head"><h2>Tipografía</h2><p class="muted small">Pila de sistema: sin descargas, carga instantánea.</p></div>
  <div class="specimen"><h1>Titular serif 32 · Je prends le train</h1><h2>Sección sans 20 · Recorrido de tiempos</h2><h3>Subtítulo 16 · Familias del 3.er grupo</h3><p>Cuerpo 16/1.5 · La sesión mezcla aprendizaje nuevo, repaso y tus errores.</p><p class="small muted">Secundario 14 · Estimación interna, no oficial.</p><p class="eyebrow">Eyebrow 12 · mayúsculas espaciadas</p><p class="sent">Ejemplo en francés (serif 20): Quand j'étais petit, je mangeais beaucoup.</p></div></section>
 <section class="section"><div class="section-head"><h2>Componentes</h2></div>
  <div class="actions"><button class="btn btn-primary">Primario</button><button class="btn">Secundario</button><button class="btn btn-ghost">Fantasma</button><button class="btn btn-danger">Peligro</button><button class="btn" disabled>Deshabilitado</button><button class="btn btn-sm">Chico</button>${sayBtn("Bonjour")}<button class="icon-btn" aria-label="Ajustes">${icon("settings")}</button></div>
  <div class="actions" style="margin-top:16px"><div class="tabs"><button class="tab-btn" aria-selected="true">Familias</button><button class="tab-btn">Tiempos</button><button class="tab-btn">Diccionario</button></div><div class="chips">${chip("Présent","",true)}${chip("Imparfait")}${chip("Futur")}</div></div>
  <div class="actions" style="margin-top:16px">${lvlTag("A1")}${lvlTag("A2")}${lvlTag("B1")}${lvlTag("B2")}${tierTag("S")}${tierTag("A")}${tierTag("B")}<span class="st st-new">Nuevo</span><span class="st st-learn">En aprendizaje</span><span class="st st-cons">En consolidación</span><span class="st st-ok">Aprendido</span><span class="st st-master">Dominado</span><span class="st st-due">Necesita repaso</span></div>
  <div class="practice-grid" style="margin-top:20px"><div class="panel"><h3 style="margin-bottom:12px">Medidores</h3><div class="hbar"><span>Con datos</span>${bar(.62)}<b>62 %</b></div><div class="hbar"><span>Cero real</span>${bar(0)}<b>0 %</b></div><div class="hbar"><span>Sin datos</span>${bar(null)}<b>—</b></div></div>
   <div><div class="fb good" style="margin-top:0"><div class="fb-h">${icon("check")}Correcto <span class="xp">+10 XP</span></div></div><div class="fb bad"><div class="fb-h">${icon("x")}No es correcto <span class="errtag">Terminación incorrecta</span></div><div class="solution"><span lang="fr">${segHTML(f[3])}</span></div></div></div></div>
  <div style="margin-top:20px">${empty("done","Estado vacío","Siempre con una ilustración pertinente y una acción concreta.",`<button class="btn btn-sm">Acción</button>`)}</div></section>
 <section class="section"><div class="section-head"><h2>Iconos</h2><p class="muted small">Una sola familia: 24 px, trazo 1,75, puntas redondeadas.</p></div>
  <div class="icons">${ICON_NAMES.map(n=>`<div>${icon(n,{size:24})}<span>${n}</span></div>`).join("")}</div></section>
 <section class="section"><div class="section-head"><h2>Ilustraciones</h2><p class="muted small">${CAT_IDS.length} portadas de categoría, ${WORD_IDS.length} palabras ilustradas, ${SPOT_IDS.length} viñetas de módulo. Todas propias, SVG, adaptadas a modo oscuro.</p></div>
  <div class="art-grid">${heroArt?`<figure style="grid-column:span 2">${heroArt()}<figcaption>Escena principal · inicio</figcaption></figure>`:""}${LOGO?`<figure><div style="width:80px">${LOGO}</div><figcaption>Logotipo · A con acento agudo</figcaption></figure>`:""}${SPOT_IDS.map(id=>`<figure>${spot(id)}<figcaption>Viñeta · ${id}</figcaption></figure>`).join("")}${CAT_IDS.map(id=>`<figure>${catArt(id)}<figcaption>Portada · ${id}</figcaption></figure>`).join("")}${WORD_IDS.map(id=>`<figure>${wordArt(id)}<figcaption>${esc(id.split(":")[1])}</figcaption></figure>`).join("")}</div></section>
 <section class="section"><div class="section-head"><h2>Movimiento</h2></div><p class="small" style="max-width:70ch">Rápido 120 ms (hover, presionado) · Estado 200 ms (feedback, entrada de ejercicio) · Panel 280 ms (diálogos, hoja inferior). Curva de salida <code>cubic-bezier(.2,.8,.2,1)</code>. Con «reducir movimiento» activado, todas las animaciones se vuelven instantáneas.</p></section>`;
}
