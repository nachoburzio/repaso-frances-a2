/* Terminaciones por tiempo verbal: de dónde sale la raíz, qué terminaciones lleva cada persona
   y con qué tiempos se confunde. Contenido declarativo; las formas de ejemplo las genera el motor. */
export const ENDINGS = {
 pres:{base:"Raíz del presente. En el 3.er grupo puede cambiar entre singular y plural (prend- / pren- / prenn-).",
  sets:[
   {label:"-er (1.er grupo) · también ouvrir, offrir, accueillir",ex:"parler",ends:["e","es","e","ons","ez","ent"]},
   {label:"-ir del 2.º grupo",ex:"finir",ends:["is","is","it","issons","issez","issent"]},
   {label:"3.er grupo: -s, -s, -t",ex:"partir",ends:["s","s","t","ons","ez","ent"]},
   {label:"-dre: la d de la raíz queda en il",ex:"vendre",ends:["s","s","—","ons","ez","ent"]},
   {label:"pouvoir, vouloir, valoir: -x, -x, -t",ex:"pouvoir",ends:["x","x","t","ons","ez","ent"]}],
  sound:"-e, -es y -ent no se pronuncian: je parle, tu parles, ils parlent suenan igual.",
  irregular:"être, avoir, aller y faire tienen formas propias (je suis, j'ai, je vais, vous faites).",
  confuse:["subj","imp"]},
 imp:{base:"Raíz de nous en presente, sin -ons: nous finiss|ons → je finissais. Única excepción: être → ét- (j'étais).",
  sets:[{label:"Todos los verbos",ex:"finir",ends:["ais","ais","ait","ions","iez","aient"]}],
  sound:"-ais, -ait y -aient suenan igual [ɛ].",
  key:"Sin r delante de la terminación (je parlais). Con r es condicional (je parlerais).",
  confuse:["cond","fut","subj"]},
 fut:{base:"El infinitivo entero (los verbos en -re pierden la e: prendre → prendr-). Raíces irregulares: ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, verr-, devr-, saur-, faudr-, enverr-.",
  sets:[{label:"Todos los verbos",ex:"parler",ends:["ai","as","a","ons","ez","ont"]}],
  sound:"Las terminaciones son las del presente de avoir: ai, as, a, (av)ons, (av)ez, ont.",
  key:"Siempre hay una r antes de la terminación: je parler-ai, je finir-ai, je prendr-ai.",
  confuse:["cond","imp"]},
 cond:{base:"La raíz del futuro + las terminaciones del imparfait.",
  sets:[{label:"Todos los verbos",ex:"parler",ends:["ais","ais","ait","ions","iez","aient"]}],
  sound:"je parlerai [e] y je parlerais [ɛ] suenan muy parecido: decide el contexto (si + imparfait → condicional).",
  key:"r + -ais = condicional (je parlerais). Sin r = imparfait (je parlais). r + -ai = futuro (je parlerai).",
  confuse:["fut","imp"]},
 subj:{base:"La forma de ils en presente, sin -ent: ils finiss|ent → que je finisse. Nous y vous, como el imparfait: que nous finissions.",
  sets:[{label:"Casi todos los verbos",ex:"finir",ends:["e","es","e","ions","iez","ent"]}],
  sound:"En los verbos en -er, el singular y ils son iguales al presente: (que) je parle.",
  irregular:"Raíz propia: être (sois), avoir (aie), aller (aille), faire (fasse), pouvoir (puisse), savoir (sache), vouloir (veuille), valoir (vaille), falloir (faille).",
  confuse:["pres","imp"]},
 imper:{base:"Las formas de tu, nous y vous del presente, sin pronombre sujeto.",
  sets:[{label:"-er (y ouvrir, offrir…): tu sin s",ex:"parler",ends:["—","e","—","ons","ez","—"]},{label:"Los demás verbos",ex:"finir",ends:["—","s","—","ons","ez","—"]}],
  sound:"Parle ! (sin s), pero parles-en ! y vas-y ! para unir con la vocal.",
  irregular:"être (sois, soyons, soyez), avoir (aie, ayons, ayez), savoir (sache…), vouloir (veuillez).",
  confuse:["pres"]},
 fproche:{base:"aller en presente + infinitivo.",aux:"aller",auxT:"pres",sets:[],key:"vais, vas, va, allons, allez, vont + infinitivo: je vais partir.",confuse:["fut","precent"]},
 precent:{base:"venir en presente + de + infinitivo.",aux:"venir",auxT:"pres",sets:[],key:"viens, viens, vient, venons, venez, viennent + de: je viens de partir.",confuse:["fproche","pc"]},
 pc:{base:"avoir o être en presente + participio pasado.",aux:"both",auxT:"pres",sets:[],pp:true,key:"Participios regulares: -er → -é (parlé), 2.º grupo → -i (fini), -dre → -u (vendu).",confuse:["pqp","imp"]},
 pqp:{base:"avoir o être en imparfait + participio pasado.",aux:"both",auxT:"imp",sets:[],pp:true,key:"El auxiliar en imparfait lo distingue del passé composé: j'avais parlé / j'ai parlé.",confuse:["pc","condp"]},
 futant:{base:"avoir o être en futuro + participio pasado.",aux:"both",auxT:"fut",sets:[],pp:true,key:"Auxiliar con r + ai: j'aurai parlé (futuro anterior) / j'aurais parlé (condicional pasado).",confuse:["condp"]},
 condp:{base:"avoir o être en condicional + participio pasado.",aux:"both",auxT:"cond",sets:[],pp:true,key:"j'aurais (con s) = condicional pasado; j'aurai = futuro anterior.",confuse:["futant","pqp"]},
 subjp:{base:"avoir o être en subjonctif + participio pasado.",aux:"both",auxT:"subj",sets:[],pp:true,key:"que j'aie parlé, que je sois parti.",confuse:["pc"]},
 ger:{base:"en + raíz de nous en presente + -ant: nous finiss|ons → en finissant.",sets:[{label:"Todos los verbos",ex:"finir",ends:["ant"]}],irregular:"étant, ayant, sachant.",confuse:[]}
};
/* Grupos de tiempos que se confunden por la terminación */
export const CONFUSIONS = [
 {id:"rais",name:"-ais / -rai / -rais",tenses:["imp","fut","cond"],why:"Imparfait, futuro y condicional comparten letras: la r y la s deciden."},
 {id:"ions",name:"-ons / -ions / -rons / -rions",tenses:["pres","imp","subj","fut","cond"],why:"En nous y vous la diferencia es una i o una r."},
 {id:"subj",name:"Presente vs subjonctif",tenses:["pres","subj"],why:"En -er el singular es idéntico; cambian nous y vous, y los irregulares."},
 {id:"comp",name:"Tiempos compuestos",tenses:["pc","pqp","futant","condp"],why:"El tiempo del auxiliar decide: ai / avais / aurai / aurais."}
];
export const SIMPLE_T=["pres","imp","fut","cond","subj"];
