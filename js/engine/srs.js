/* Repetición espaciada: FSRS-4.5 (Free Spaced Repetition Scheduler, J. Ye, open-spaced-repetition)
   con sus parámetros por defecto. Notas: 1 = olvidé, 2 = difícil, 3 = bien, 4 = fácil.
   Retención objetivo 90 %: el intervalo sugerido es igual a la estabilidad (en días). */
const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
const DECAY=-0.5, FACTOR=19/81, DAY=864e5;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const retrievability=(elapsedDays,S)=>Math.pow(1+FACTOR*elapsedDays/S,DECAY);
const D0=g=>clamp(W[4]-(g-3)*W[5],1,10);

export function newCard(){ return {S:0,D:0,reps:0,lapses:0,last:0,due:0,ok:0,ko:0,ms:0,hist:[]}; }

/* Registra una revisión. now en ms. Devuelve la tarjeta actualizada (no muta). */
export function review(card,g,now=Date.now(),ms=0){
 const c={...card,hist:[...(card.hist||[]),[now,g]].slice(-20)};
 if(!c.reps){ c.S=W[g-1]; c.D=D0(g); }
 else {
  const t=Math.max(0,(now-c.last)/DAY), R=retrievability(t,c.S);
  c.D=clamp(W[7]*D0(3)+(1-W[7])*(c.D-W[6]*(g-3)),1,10);
  if(g===1){ c.S=Math.min(c.S, W[11]*Math.pow(c.D,-W[12])*(Math.pow(c.S+1,W[13])-1)*Math.exp(W[14]*(1-R))); c.lapses++; }
  else c.S=c.S*(1+Math.exp(W[8])*(11-c.D)*Math.pow(c.S,-W[9])*(Math.exp(W[10]*(1-R))-1)*(g===2?W[15]:1)*(g===4?W[16]:1));
 }
 c.reps++; c.last=now; if(g>1)c.ok++; else c.ko++;
 c.ms = c.ms? Math.round(c.ms*0.7+ms*0.3) : ms;
 // un fallo vuelve a aparecer en la misma sesión / al día siguiente; si no, intervalo = S días
 const days = g===1? 0.007 : Math.max(g===2?0.5:1, c.S);
 c.due=now+days*DAY;
 return c;
}

/* Estado de aprendizaje legible (no basta con acertar una vez para "dominado") */
export function status(card,now=Date.now()){
 if(!card||!card.reps) return "nuevo";
 const R=retrievability(Math.max(0,(now-card.last)/DAY),card.S);
 if(card.due<now && R<0.85) return "repasar";
 if(card.hist.length && card.hist[card.hist.length-1][1]===1) return "aprendiendo";
 if(card.reps<2||card.S<2) return "aprendiendo";          // una sola respuesta correcta no alcanza
 if(card.reps<3||card.ok<3||card.S<7) return "consolidando";
 if(card.S<21||card.ok<4) return "aprendido";
 return "dominado";
}
export const STATUS_LABEL={nuevo:"Nuevo",aprendiendo:"En aprendizaje",consolidando:"En consolidación",aprendido:"Aprendido",dominado:"Dominado",repasar:"Necesita repaso"};
export const STATUS_ORDER=["nuevo","aprendiendo","repasar","consolidando","aprendido","dominado"];
/* dominio 0..1 para gráficos */
export function mastery(card,now=Date.now()){
 if(!card||!card.reps) return 0;
 const R=retrievability(Math.max(0,(now-card.last)/DAY),card.S);
 const s=Math.min(1,Math.log(1+card.S)/Math.log(1+30));
 return Math.max(0,Math.min(1, s*R*Math.min(1,card.ok/4)));
}
/* nota a partir del resultado: acierto con acentos mal o lento = 2; rápido = 4 */
export function grade(result,ms,expectedMs=12000){
 if(result===0) return 1;
 if(result===1) return 2;
 if(ms && ms<expectedMs*0.35) return 4;
 if(ms && ms>expectedMs*1.6) return 2;
 return 3;
}
