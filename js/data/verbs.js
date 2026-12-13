import { RANK, EXTRA } from "./verbs-freq.js";
/* Familias y verbos. Contenido declarativo: el motor (engine/conjugate.js) lo interpreta.
   Plantillas de presente: "raíz|terminación" por persona (je tu il nous vous ils).
   "!" = forma irregular (se marca en rojo). "-" = no existe (verbos impersonales).
   Fuente: conjugación estándar del francés (modelos tradicionales de 1.º, 2.º y 3.er grupo);
   cada familia se valida con tests/conjugate.test.js contra formas escritas a mano. */

export const FAMILIES = [
 // ---------- 1.er grupo ----------
 {id:"parler",group:1,kind:"er",model:"parler",name:"Parler",pattern:"-e, -es, -e",lvl:"A1",
  desc:"Raíz = infinitivo sin -er. Terminaciones -e, -es, -e, -ons, -ez, -ent. Je parle, tu parles, il parle e ils parlent suenan igual: -e, -es y -ent son mudas."},
 {id:"manger",group:1,kind:"er",v:"ger",model:"manger",name:"Manger (-ger)",pattern:"-e, -es, -e",lvl:"A1",
  desc:"Verbos en -ger: se agrega una e delante de a / o para conservar el sonido [ʒ]: nous mangeons, je mangeais, en mangeant."},
 {id:"commencer",group:1,kind:"er",v:"cer",model:"commencer",name:"Commencer (-cer)",pattern:"-e, -es, -e",lvl:"A1",
  desc:"Verbos en -cer: c → ç delante de a / o para conservar el sonido [s]: nous commençons, je commençais."},
 {id:"acheter",group:1,kind:"er",v:"e_è",model:"acheter",name:"Acheter / lever",pattern:"-e, -es, -e",lvl:"A2",
  desc:"La e de la raíz pasa a è cuando la sílaba siguiente es muda: j'achète, ils achètent, pero nous achetons. En futuro y condicional, è en todas las personas: j'achèterai."},
 {id:"préférer",group:1,kind:"er",v:"é_è",model:"préférer",name:"Préférer (é → è)",pattern:"-e, -es, -e",lvl:"A2",
  desc:"La é de la raíz pasa a è delante de una sílaba muda: je préfère, ils préfèrent, pero nous préférons. En futuro se mantiene é (je préférerai); la ortografía de 1990 también admite je préfèrerai."},
 {id:"appeler",group:1,kind:"er",v:"dbl",model:"appeler",name:"Appeler / jeter",pattern:"-e, -es, -e",lvl:"A2",
  desc:"Duplican la consonante delante de una sílaba muda: j'appelle, je jette, pero nous appelons. Futuro con doble consonante: j'appellerai, je jetterai."},
 {id:"payer",group:1,kind:"er",v:"yer",model:"payer",name:"Payer / envoyer (-yer)",pattern:"-e, -es, -e",lvl:"A2",
  desc:"-oyer / -uyer: y → i delante de e muda (je nettoie, j'envoie). -ayer admite las dos: je paie / je paye. Futuro: je paierai, je nettoierai; envoyer es irregular: j'enverrai."},
 {id:"protéger",group:1,kind:"er",v:"é_è ger",model:"protéger",name:"Protéger (é → è y -ger)",pattern:"-e, -es, -e",lvl:"B1",
  desc:"Suma dos cambios: é → è delante de una sílaba muda (je protège, ils protègent) y una e delante de a / o (nous protégeons, je protégeais)."},
 // ---------- 2.º grupo ----------
 {id:"finir",group:2,kind:"ir2",model:"finir",name:"Finir (2.º grupo)",pattern:"-is, -is, -it",lvl:"A1",
  desc:"Plural con -iss-: nous finissons, ils finissent. Esa raíz larga (finiss-) también da el imparfait (je finissais), el subjonctif (que je finisse) y el participio presente (finissant). Participio pasado en -i."},
 // ---------- 3.er grupo ----------
 {id:"vendre",group:3,kind:"re",model:"vendre",name:"Vendre (-dre)",pattern:"-s, -s, —",lvl:"A1",
  desc:"Raíz = infinitivo sin -re. La 3.ª persona singular no lleva terminación: il vend, il attend, il répond. Participio en -u: vendu."},
 {id:"partir",group:3,kind:"partir",model:"partir",name:"Partir / dormir",pattern:"-s, -s, -t",lvl:"A1",
  desc:"Dos raíces: en singular se cae la consonante final de la raíz (je pars, je dors, je sers); en plural vuelve (nous partons, nous dormons, nous servons). Participio en -i. Ojo: partir y sortir usan être; dormir, servir, sentir y mentir usan avoir."},
 {id:"venir",group:3,kind:"sfx",sfx:"venir",model:"venir",name:"Venir",pattern:"-s, -s, -t",lvl:"A1",
  t:"vien|s vien|s vien|t ven|ons ven|ez vienn|ent",pp:"venu",fut:"viendr",
  desc:"Tres raíces: vien-, ven-, vienn-. Futuro viendr-. Venir, revenir, devenir y se souvenir usan être; prévenir usa avoir."},
 {id:"tenir",group:3,kind:"sfx",sfx:"tenir",model:"tenir",name:"Tenir",pattern:"-s, -s, -t",lvl:"A2",
  t:"tien|s tien|s tien|t ten|ons ten|ez tienn|ent",pp:"tenu",fut:"tiendr",
  desc:"Mismo patrón que venir (tien-, ten-, tienn-; futuro tiendr-) pero con avoir: j'ai tenu, j'ai obtenu."},
 {id:"prendre",group:3,kind:"sfx",sfx:"prendre",model:"prendre",name:"Prendre",pattern:"-s, -s, —",lvl:"A1",
  t:"prend|s prend|s prend| pren|ons pren|ez prenn|ent",pp:"pris",fut:"prendr",
  desc:"Tres raíces: prend- (singular), pren- (nous, vous), prenn- (ils). La d queda en il prend. Participio pris."},
 {id:"mettre",group:3,kind:"sfx",sfx:"mettre",model:"mettre",name:"Mettre",pattern:"-s, -s, —",lvl:"A1",
  t:"met|s met|s met| mett|ons mett|ez mett|ent",pp:"mis",fut:"mettr",
  desc:"Singular con una t (je mets, il met), plural con dos (nous mettons). Participio mis."},
 {id:"ouvrir",group:3,kind:"sfx",sfx:"rir",model:"ouvrir",name:"Ouvrir / offrir",pattern:"-e, -es, -e",lvl:"A2",
  t:"r|e r|es r|e r|ons r|ez r|ent",pp:"ert",fut:"rir",
  desc:"Terminan en -rir pero en presente se conjugan como un verbo en -er: j'ouvre, tu offres (imperativo sin s: ouvre !). Participio en -ert: ouvert, offert, découvert, souffert."},
 {id:"écrire",group:3,kind:"sfx",sfx:"crire",model:"écrire",name:"Écrire",pattern:"-s, -s, -t",lvl:"A1",
  t:"cri|s cri|s cri|t criv|ons criv|ez criv|ent",pp:"crit",fut:"crir",
  desc:"Plural con v: nous écrivons, ils écrivent. Participio en -crit: écrit, décrit, inscrit."},
 {id:"conduire",group:3,kind:"sfx",sfx:"uire",model:"conduire",name:"Conduire / construire",pattern:"-s, -s, -t",lvl:"A2",
  t:"ui|s ui|s ui|t uis|ons uis|ez uis|ent",pp:"uit",fut:"uir",
  desc:"Plural con s: nous conduisons, ils construisent. Participio en -uit: conduit, construit, produit, traduit, détruit."},
 {id:"recevoir",group:3,kind:"sfx",sfx:"cevoir",model:"recevoir",name:"Recevoir",pattern:"-s, -s, -t",lvl:"A2",
  t:"çoi|s çoi|s çoi|t cev|ons cev|ez çoiv|ent",pp:"çu",fut:"cevr",
  desc:"c → ç delante de o / u: je reçois, reçu. Tres raíces: reçoi-, recev-, reçoiv-. Futuro recevr-."},
 {id:"connaître",group:3,kind:"sfx",sfx:"aître",model:"connaître",name:"Connaître / paraître",pattern:"-s, -s, -t",lvl:"A1",
  t:"ai|s ai|s aî|t aiss|ons aiss|ez aiss|ent",pp:"u",fut:"aîtr",
  desc:"Plural con -ss-: nous connaissons. Acento circunflejo delante de t: il connaît (la ortografía de 1990 admite connait). Participio connu, paru, disparu."},
 {id:"peindre",group:3,kind:"sfx",sfx:"indre",model:"peindre",name:"Peindre / craindre",pattern:"-s, -s, -t",lvl:"A2",
  t:"in|s in|s in|t ign|ons ign|ez ign|ent",pp:"int",fut:"indr",
  desc:"-eindre, -aindre, -oindre: la d desaparece en presente (je peins, il peint) y aparece -gn- en plural (nous peignons). Participio en -int: peint, craint, éteint, rejoint."},
 {id:"voir",group:3,kind:"sfx",sfx:"voir",model:"voir",name:"Voir",pattern:"-s, -s, -t",lvl:"A1",
  t:"voi|s voi|s voi|t voy|ons voy|ez voi|ent",pp:"vu",fut:"verr",
  desc:"i → y en nous / vous: nous voyons. Futuro irregular verr-: je verrai. (prévoir hace je prévoirai.)"},
 {id:"lire",group:3,kind:"sfx",sfx:"lire",model:"lire",name:"Lire",pattern:"-s, -s, -t",lvl:"A1",
  t:"li|s li|s li|t lis|ons lis|ez lis|ent",pp:"lu",fut:"lir",
  desc:"Plural con s: nous lisons. Participio lu."},
 {id:"dire",group:3,kind:"sfx",sfx:"dire",model:"dire",name:"Dire",pattern:"-s, -s, -t",lvl:"A1",
  t:"di|s di|s di|t dis|ons !dites dis|ent",pp:"dit",fut:"dir",
  desc:"Como lire, salvo vous dites (no «disez»). Ojo: contredire, interdire y prédire hacen vous contredisez."},
 {id:"croire",group:3,kind:"sfx",sfx:"croire",model:"croire",name:"Croire",pattern:"-s, -s, -t",lvl:"A2",
  t:"croi|s croi|s croi|t croy|ons croy|ez croi|ent",pp:"cru",fut:"croir",
  desc:"i → y en nous / vous: nous croyons. Imparfait nous croyions. Participio cru."},
 {id:"boire",group:3,kind:"sfx",sfx:"boire",model:"boire",name:"Boire",pattern:"-s, -s, -t",lvl:"A1",
  t:"boi|s boi|s boi|t buv|ons buv|ez boiv|ent",pp:"bu",fut:"boir",
  desc:"Tres raíces: boi-, buv-, boiv-. Imparfait con la raíz de nous: je buvais. Participio bu."},
 {id:"courir",group:3,kind:"sfx",sfx:"courir",model:"courir",name:"Courir",pattern:"-s, -s, -t",lvl:"A2",
  t:"cour|s cour|s cour|t cour|ons cour|ez cour|ent",pp:"couru",fut:"courr",
  desc:"Una sola raíz cour-. Futuro con doble r: je courrai."},
 {id:"vivre",group:3,kind:"sfx",sfx:"vivre",model:"vivre",name:"Vivre",pattern:"-s, -s, -t",lvl:"A1",
  t:"vi|s vi|s vi|t viv|ons viv|ez viv|ent",pp:"vécu",fut:"vivr",
  desc:"Singular sin la v final (je vis), plural con v (nous vivons). Participio vécu."},
 {id:"suivre",group:3,kind:"sfx",sfx:"suivre",model:"suivre",name:"Suivre",pattern:"-s, -s, -t",lvl:"A2",
  t:"sui|s sui|s sui|t suiv|ons suiv|ez suiv|ent",pp:"suivi",fut:"suivr",
  desc:"Je suis puede ser de suivre o de être: decide el contexto. Participio suivi."},
 {id:"rire",group:3,kind:"sfx",sfx:"rire",model:"rire",name:"Rire",pattern:"-s, -s, -t",lvl:"A2",
  t:"ri|s ri|s ri|t ri|ons ri|ez ri|ent",pp:"ri",fut:"rir",
  desc:"Una sola raíz ri-. Imparfait y subjonctif con doble i: nous riions."},
 {id:"savoir",group:3,kind:"sfx",sfx:"savoir",model:"savoir",name:"Savoir",pattern:"-s, -s, -t",lvl:"A1",
  t:"sai|s sai|s sai|t sav|ons sav|ez sav|ent",pp:"su",fut:"saur",
  subj:"sach|e sach|es sach|e sach|ions sach|iez sach|ent",ppr:"sachant",imper:"- !sache - !sachons !sachez -",
  desc:"Futuro saur-. Subjonctif, imperativo y participio presente con sach-: que je sache, sache !, sachant."},
 {id:"pouvoir",group:3,kind:"sfx",sfx:"pouvoir",model:"pouvoir",name:"Pouvoir",pattern:"-x, -x, -t",lvl:"A1",
  t:"peu|x peu|x peu|t pouv|ons pouv|ez peuv|ent",pp:"pu",fut:"pourr",
  subj:"puiss|e puiss|es puiss|e puiss|ions puiss|iez puiss|ent",noImper:true,
  desc:"-x, -x, -t. Tres raíces: peu-, pouv-, peuv-. Futuro pourr- (doble r). Subjonctif puiss-. Sin imperativo."},
 {id:"vouloir",group:3,kind:"sfx",sfx:"vouloir",model:"vouloir",name:"Vouloir",pattern:"-x, -x, -t",lvl:"A1",
  t:"veu|x veu|x veu|t voul|ons voul|ez veul|ent",pp:"voulu",fut:"voudr",
  subj:"veuill|e veuill|es veuill|e voul|ions voul|iez veuill|ent",imper:"- !veuille - !veuillons !veuillez -",
  desc:"-x, -x, -t. Raíces veu-, voul-, veul-. Futuro voudr-. Je voudrais (condicional) para pedir con cortesía. Veuillez = fórmula formal."},
 {id:"devoir",group:3,kind:"sfx",sfx:"devoir",model:"devoir",name:"Devoir",pattern:"-s, -s, -t",lvl:"A1",
  t:"doi|s doi|s doi|t dev|ons dev|ez doiv|ent",pp:"dû",fut:"devr",noImper:true,
  desc:"Raíces doi-, dev-, doiv-. Futuro devr-. Participio dû (el acento solo en masculino singular: due, dus, dues)."},
 {id:"falloir",group:3,kind:"sfx",sfx:"falloir",model:"falloir",name:"Falloir (impersonal)",pattern:"solo «il»",lvl:"A2",
  t:"- - !faut - - -",pp:"fallu",fut:"faudr",imp:"fall",subj:"- - faill|e - - -",ppr:"-",noImper:true,impersonal:true,
  desc:"Solo existe con il: il faut, il fallait, il a fallu, il faudra, il faudrait, qu'il faille."},
 {id:"pleuvoir",group:3,kind:"sfx",sfx:"pleuvoir",model:"pleuvoir",name:"Pleuvoir (impersonal)",pattern:"solo «il»",lvl:"A1",
  t:"- - !pleut - - -",pp:"plu",fut:"pleuvr",imp:"pleuv",subj:"- - pleuv|e - - -",ppr:"pleuvant",noImper:true,impersonal:true,
  desc:"Solo con il: il pleut, il pleuvait, il a plu, il pleuvra."},
 {id:"être",group:3,kind:"sfx",sfx:"être",model:"être",name:"Être",pattern:"irregular",lvl:"A1",
  t:"!suis !es !est !sommes !êtes !sont",pp:"été",fut:"ser",imp:"ét",
  subj:"!sois !sois !soit !soyons !soyez !soient",ppr:"étant",imper:"- !sois - !soyons !soyez -",
  desc:"Totalmente irregular. Imparfait ét- (única excepción a la regla de nous). Futuro ser-. Auxiliar de los verbos de movimiento y de todos los pronominales."},
 {id:"avoir",group:3,kind:"sfx",sfx:"avoir",model:"avoir",name:"Avoir",pattern:"irregular",lvl:"A1",
  t:"!ai !as !a av|ons av|ez !ont",pp:"eu",fut:"aur",
  subj:"!aie !aies !ait !ayons !ayez !aient",ppr:"ayant",imper:"- !aie - !ayons !ayez -",
  desc:"Irregular en singular y en ils (ont). Futuro aur-. Es el auxiliar de la mayoría de los verbos."},
 {id:"aller",group:3,kind:"sfx",sfx:"aller",model:"aller",name:"Aller",pattern:"irregular",lvl:"A1",
  t:"!vais !vas !va all|ons all|ez !vont",pp:"allé",fut:"ir",
  subj:"aill|e aill|es aill|e all|ions all|iez aill|ent",imper:"- !va - all|ons all|ez -",
  desc:"Termina en -er pero no es del 1.er grupo. Futuro ir- (j'irai). Usa être. Imperativo va (pero vas-y)."},
 {id:"faire",group:3,kind:"sfx",sfx:"faire",model:"faire",name:"Faire",pattern:"-s, -s, -t",lvl:"A1",
  t:"fai|s fai|s fai|t fais|ons !faites !font",pp:"fait",fut:"fer",
  subj:"fass|e fass|es fass|e fass|ions fass|iez fass|ent",
  desc:"Vous faites y ils font son irregulares. Futuro fer-. Subjonctif fass-. Nous faisons se pronuncia [fəzɔ̃]."},
 {id:"mourir",group:3,kind:"sfx",sfx:"mourir",model:"mourir",name:"Mourir",pattern:"-s, -s, -t",lvl:"A2",
  t:"meur|s meur|s meur|t mour|ons mour|ez meur|ent",pp:"mort",fut:"mourr",
  desc:"meur- cuando el acento cae en la raíz, mour- en nous / vous. Futuro mourr-. Usa être: il est mort."},
 {id:"naître",group:3,kind:"sfx",sfx:"naître",model:"naître",name:"Naître",pattern:"-s, -s, -t",lvl:"A2",
  t:"nai|s nai|s naî|t naiss|ons naiss|ez naiss|ent",pp:"né",fut:"naîtr",
  desc:"Presente como connaître, pero participio né y auxiliar être: je suis né(e)."},
 {id:"plaire",group:3,kind:"sfx",sfx:"plaire",model:"plaire",name:"Plaire",pattern:"-s, -s, -t",lvl:"B1",
  t:"plai|s plai|s plaî|t plais|ons plais|ez plais|ent",pp:"plu",fut:"plair",
  desc:"Se usa sobre todo así: ça me plaît (me gusta), s'il vous plaît. Participio plu (igual que pleuvoir)."},
 {id:"interdire",group:3,kind:"sfx",sfx:"dire",model:"interdire",name:"Interdire / contredire",pattern:"-s, -s, -t",lvl:"B1",
  t:"di|s di|s di|t dis|ons dis|ez dis|ent",pp:"dit",fut:"dir",
  desc:"Como dire, pero con vous interdisez, vous contredisez, vous prédisez (no «-dites»)."},
 {id:"asseoir",group:3,kind:"sfx",sfx:"asseoir",model:"s'asseoir",name:"S'asseoir",pattern:"-ds, -ds, -d",lvl:"A2",
  t:"assied|s assied|s assied| assey|ons assey|ez assey|ent",pp:"assis",fut:"assiér",
  desc:"Raíces assied- (singular) y assey- (plural). Futuro assiér-: je m'assiérai. Participio assis. También existe la variante je m'assois, nous nous assoyons."},
 {id:"valoir",group:3,kind:"sfx",sfx:"valoir",model:"valoir",name:"Valoir",pattern:"-x, -x, -t",lvl:"B1",
  t:"vau|x vau|x vau|t val|ons val|ez val|ent",pp:"valu",fut:"vaudr",subj:"vaill|e vaill|es vaill|e val|ions val|iez vaill|ent",noImper:true,
  desc:"-x, -x, -t como pouvoir y vouloir. Futuro vaudr-. Subjonctif vaill-. Muy frecuente en il vaut mieux (es mejor) y ça vaut la peine (vale la pena)."},
 {id:"suffire",group:3,kind:"sfx",sfx:"suffire",model:"suffire",name:"Suffire",pattern:"-s, -s, -t",lvl:"B1",
  t:"suffi|s suffi|s suffi|t suffis|ons suffis|ez suffis|ent",pp:"suffi",fut:"suffir",
  desc:"Plural con s (nous suffisons). Participio suffi, sin t. Ça suffit ! = ¡basta!"},
 {id:"battre",group:3,kind:"sfx",sfx:"battre",model:"battre",name:"Battre",pattern:"-s, -s, —",lvl:"B1",
  t:"bat|s bat|s bat| batt|ons batt|ez batt|ent",pp:"battu",fut:"battr",
  desc:"Como mettre: una t en singular (je bats, il bat) y dos en plural (nous battons). Participio battu. Igual: combattre, abattre, débattre."},
 {id:"taire",group:3,kind:"sfx",sfx:"taire",model:"se taire",name:"Se taire",pattern:"-s, -s, -t",lvl:"B1",
  t:"tai|s tai|s tai|t tais|ons tais|ez tais|ent",pp:"tu",fut:"tair",
  desc:"Como plaire pero sin acento circunflejo: il se tait. Participio tu. Tais-toi ! = ¡callate!"},
 {id:"fuir",group:3,kind:"sfx",sfx:"fuir",model:"fuir",name:"Fuir",pattern:"-s, -s, -t",lvl:"B1",
  t:"fui|s fui|s fui|t fuy|ons fuy|ez fui|ent",pp:"fui",fut:"fuir",
  desc:"i → y en nous / vous: nous fuyons. Participio fui. S'enfuir se conjuga igual, con être."},
 {id:"vaincre",group:3,kind:"sfx",sfx:"vaincre",model:"vaincre",name:"Vaincre / convaincre",pattern:"-cs, -cs, -c",lvl:"B2",
  t:"vainc|s vainc|s vainc| vainqu|ons vainqu|ez vainqu|ent",pp:"vaincu",fut:"vaincr",
  desc:"c → qu delante de vocal: nous convainquons, que je convainque. Il convainc no lleva t. Participio convaincu."},
 {id:"rompre",group:3,kind:"sfx",sfx:"rompre",model:"rompre",name:"Rompre / interrompre",pattern:"-s, -s, -t",lvl:"B1",
  t:"romp|s romp|s romp|t romp|ons romp|ez romp|ent",pp:"rompu",fut:"rompr",
  desc:"Una sola raíz romp-; la 3.ª persona singular lleva t: il interrompt. Participio rompu, interrompu."},
 {id:"résoudre",group:3,kind:"sfx",sfx:"soudre",model:"résoudre",name:"Résoudre",pattern:"-s, -s, -t",lvl:"B2",
  t:"sou|s sou|s sou|t solv|ons solv|ez solv|ent",pp:"solu",fut:"soudr",
  desc:"Singular sin d (je résous, il résout), plural con -solv- (nous résolvons). Participio résolu."},
 {id:"conclure",group:3,kind:"sfx",sfx:"clure",model:"conclure",name:"Conclure",pattern:"-s, -s, -t",lvl:"B1",
  t:"clu|s clu|s clu|t clu|ons clu|ez clu|ent",pp:"clu",fut:"clur",
  desc:"Una sola raíz conclu-. Participio conclu (pero inclure → inclus)."},
 {id:"traire",group:3,kind:"sfx",sfx:"traire",model:"distraire",name:"Distraire / extraire",pattern:"-s, -s, -t",lvl:"B2",
  t:"trai|s trai|s trai|t tray|ons tray|ez trai|ent",pp:"trait",fut:"trair",
  desc:"i → y en nous / vous: nous distrayons, que nous distrayions. Participio distrait."},
 {id:"haïr",group:3,kind:"sfx",sfx:"haïr",model:"haïr",name:"Haïr",pattern:"-s, -s, -t",lvl:"B1",
  t:"hai|s hai|s hai|t haïss|ons haïss|ez haïss|ent",pp:"haï",fut:"haïr",
  desc:"Como finir pero con diéresis, salvo en el singular del presente: je hais (una sílaba), nous haïssons. H aspirada: je hais (no «j'hais»)."},
 {id:"accueillir",group:3,kind:"sfx",sfx:"ueillir",model:"accueillir",name:"Accueillir / cueillir",pattern:"-e, -es, -e",lvl:"B1",
  t:"ueill|e ueill|es ueill|e ueill|ons ueill|ez ueill|ent",pp:"ueilli",fut:"ueiller",
  desc:"Presente como un verbo en -er (j'accueille, tu accueilles); futuro j'accueillerai. Participio accueilli."},
 {id:"émouvoir",group:3,kind:"sfx",sfx:"mouvoir",model:"émouvoir",name:"Émouvoir",pattern:"-s, -s, -t",lvl:"B2",
  t:"meu|s meu|s meu|t mouv|ons mouv|ez meuv|ent",pp:"mu",fut:"mouvr",
  desc:"Tres raíces: émeu-, émouv-, émeuv- (como devoir). Futuro émouvr-. Participio ému."}
];

/* inf | traducción | familia | auxiliar (a/e) | nivel | régimen (d=COD, i=COI, di=ambos, n=intransitivo, p=pronominal) | estructuras (;) */
const RAW = `parler|hablar|parler|a|A1|i|parler à qqn;parler de qch;parler français
aimer|amar, gustar|parler|a|A1|d|aimer qqn / qch;aimer + infinitivo (j'aime lire)
travailler|trabajar|parler|a|A1|n|travailler dans une entreprise;travailler pour qqn
habiter|vivir (residir)|parler|a|A1|n|habiter à Paris;habiter en France
regarder|mirar|parler|a|A1|d|regarder qqn / qch (sin preposición: regarder la télé)
écouter|escuchar|parler|a|A1|d|écouter qqn / qch (sin preposición: écouter la radio)
chercher|buscar|parler|a|A1|d|chercher qqn / qch (sin preposición: je cherche mes clés)
trouver|encontrar|parler|a|A1|d|trouver qch;trouver que + opinión
donner|dar|parler|a|A1|di|donner qch à qqn
demander|pedir, preguntar|parler|a|A1|di|demander qch à qqn;demander à qqn de faire qch
penser|pensar|parler|a|A1|i|penser à qqn / qch;penser que…;penser qch de qqn (opinión)
jouer|jugar, tocar|parler|a|A1|i|jouer à + juego o deporte (jouer au foot);jouer de + instrumento (jouer du piano)
arriver|llegar|parler|e|A1|n|arriver à + lugar;arriver à faire qch (lograr)
rester|quedarse|parler|e|A1|n|rester à la maison
entrer|entrar|parler|e|A1|n|entrer dans + lugar
rentrer|volver (a casa)|parler|e|A1|n|rentrer à la maison (être);rentrer la voiture (avoir, con COD)
tomber|caer(se)|parler|e|A2|n|tomber malade;tomber amoureux de qqn
monter|subir|parler|e|A2|n|monter dans le train (être);monter les valises (avoir, con COD)
passer|pasar|parler|a|A1|d|passer un examen (avoir);passer chez qqn (être);passer du temps à faire qch
retourner|volver, regresar|parler|e|A2|n|retourner à + lugar (être);retourner une carte (avoir)
aider|ayudar|parler|a|A1|d|aider qqn à faire qch (COD: je l'aide)
téléphoner|llamar por teléfono|parler|a|A1|i|téléphoner à qqn (COI: je lui téléphone)
montrer|mostrar|parler|a|A1|di|montrer qch à qqn
raconter|contar (relatar)|parler|a|A2|di|raconter qch à qqn
rencontrer|conocer (a alguien), encontrarse con|parler|a|A2|d|rencontrer qqn
oublier|olvidar|parler|a|A1|d|oublier qch;oublier de faire qch
préparer|preparar|parler|a|A1|d|préparer le dîner
visiter|visitar (un lugar)|parler|a|A1|d|visiter un musée (a una persona: rendre visite à qqn)
adorer|adorar|parler|a|A1|d|adorer + infinitivo
détester|detestar|parler|a|A1|d|détester + infinitivo
chanter|cantar|parler|a|A1|d|chanter une chanson
danser|bailar|parler|a|A1|n|
marcher|caminar, funcionar|parler|a|A1|n|ça marche = funciona / de acuerdo
porter|llevar (puesto), cargar|parler|a|A1|d|porter une veste
laisser|dejar|parler|a|A2|d|laisser qch à qqn;laisser qqn faire qch
garder|guardar, cuidar|parler|a|A2|d|garder des enfants
continuer|continuar|parler|a|A2|d|continuer à / de faire qch
décider|decidir|parler|a|A2|d|décider de faire qch
accepter|aceptar|parler|a|A2|d|accepter de faire qch
refuser|rechazar, negarse|parler|a|A2|d|refuser de faire qch
apporter|traer|parler|a|A2|di|apporter qch à qqn
utiliser|usar|parler|a|A2|d|
étudier|estudiar|parler|a|A1|d|
créer|crear|parler|a|A2|d|créer une entreprise
gagner|ganar|parler|a|A2|d|gagner de l'argent
coûter|costar|parler|a|A1|n|ça coûte combien ?
fermer|cerrar|parler|a|A1|d|
laver|lavar|parler|a|A1|d|laver la vaisselle
commencer|empezar|commencer|a|A1|d|commencer à faire qch
annoncer|anunciar|commencer|a|B1|di|annoncer qch à qqn
lancer|lanzar|commencer|a|A2|d|
manger|comer|manger|a|A1|d|
voyager|viajar|manger|a|A1|n|
nager|nadar|manger|a|A1|n|
changer|cambiar|manger|a|A2|d|changer qch;changer de + sustantivo (changer de travail)
partager|compartir|manger|a|A2|di|partager qch avec qqn
ranger|ordenar|manger|a|A2|d|ranger sa chambre
acheter|comprar|acheter|a|A1|di|acheter qch à qqn
lever|levantar|acheter|a|A2|d|lever la main
se lever|levantarse|acheter|e|A1|p|
se promener|pasear|acheter|e|A1|p|
emmener|llevar (a alguien)|acheter|a|A2|d|emmener qqn quelque part
préférer|preferir|préférer|a|A1|d|préférer qch à qch;préférer + infinitivo
espérer|esperar (tener esperanza)|préférer|a|A2|d|espérer que + futuro;espérer + infinitivo
répéter|repetir|préférer|a|A1|d|
appeler|llamar|appeler|a|A1|d|appeler qqn (COD: je l'appelle)
s'appeler|llamarse|appeler|e|A1|p|
jeter|tirar, arrojar|appeler|a|A2|d|
payer|pagar|payer|a|A1|d|payer qch (sin preposición);payer par carte / en espèces
essayer|probar, intentar|payer|a|A2|d|essayer de faire qch
nettoyer|limpiar|payer|a|A2|d|
envoyer|enviar|payer|a|A2|di|envoyer qch à qqn
se coucher|acostarse|parler|e|A1|p|
se réveiller|despertarse|parler|e|A1|p|
s'habiller|vestirse|parler|e|A1|p|
se laver|lavarse|parler|e|A1|p|
s'installer|instalarse|parler|e|A2|p|
se reposer|descansar|parler|e|A2|p|
se dépêcher|apurarse|parler|e|A2|p|
finir|terminar|finir|a|A1|d|finir de faire qch
choisir|elegir|finir|a|A1|d|
réussir|tener éxito, aprobar|finir|a|A2|d|réussir un examen;réussir à faire qch
grandir|crecer|finir|a|A2|n|
réfléchir|reflexionar|finir|a|A2|i|réfléchir à qch
remplir|llenar, completar|finir|a|A2|d|remplir un formulaire
obéir|obedecer|finir|a|B1|i|obéir à qqn
agir|actuar|finir|a|B1|n|il s'agit de = se trata de
maigrir|adelgazar|finir|a|A2|n|
grossir|engordar|finir|a|A2|n|
vendre|vender|vendre|a|A1|di|vendre qch à qqn
attendre|esperar (aguardar)|vendre|a|A1|d|attendre qqn / qch (sin preposición: j'attends le bus)
répondre|responder|vendre|a|A1|i|répondre à qqn / qch
entendre|oír|vendre|a|A1|d|s'entendre avec qqn = llevarse bien
perdre|perder|vendre|a|A1|d|
descendre|bajar|vendre|e|A2|n|descendre du bus (être);descendre les valises (avoir, con COD)
rendre|devolver|vendre|a|A2|di|rendre qch à qqn;rendre visite à qqn
partir|irse, salir de viaje|partir|e|A1|n|partir de / pour / en
sortir|salir|partir|e|A1|n|sortir de + lugar (être);sortir la poubelle (avoir, con COD)
dormir|dormir|partir|a|A1|n|
servir|servir|partir|a|A2|d|servir à = servir para
sentir|sentir, oler|partir|a|A2|d|se sentir bien / mal
mentir|mentir|partir|a|B1|i|mentir à qqn
venir|venir|venir|e|A1|n|venir de + lugar;venir de + infinitivo (passé récent)
revenir|volver|venir|e|A1|n|
devenir|llegar a ser, convertirse en|venir|e|A2|n|
se souvenir|acordarse|venir|e|A2|p|se souvenir de qqn / qch
prévenir|avisar|venir|a|B1|d|prévenir qqn de qch (usa avoir: j'ai prévenu)
tenir|sostener, tener|tenir|a|A2|d|tenir à qqn / qch = apreciar, estar apegado
obtenir|obtener|tenir|a|A2|d|
retenir|retener, recordar|tenir|a|B1|d|
appartenir|pertenecer|tenir|a|B1|i|appartenir à qqn
prendre|tomar, agarrar|prendre|a|A1|d|prendre le métro;prendre un café
apprendre|aprender, enseñar|prendre|a|A1|d|apprendre à faire qch;apprendre qch à qqn (enseñar)
comprendre|entender, comprender|prendre|a|A1|d|
reprendre|retomar|prendre|a|B1|d|
surprendre|sorprender|prendre|a|B1|d|
mettre|poner|mettre|a|A1|d|mettre la table;se mettre à faire qch = ponerse a
permettre|permitir|mettre|a|A2|di|permettre à qqn de faire qch
promettre|prometer|mettre|a|A2|di|promettre à qqn de faire qch
remettre|volver a poner, entregar|mettre|a|B1|di|remettre qch à qqn
admettre|admitir|mettre|a|B1|d|
ouvrir|abrir|ouvrir|a|A1|d|
offrir|regalar, ofrecer|ouvrir|a|A2|di|offrir qch à qqn
découvrir|descubrir|ouvrir|a|A2|d|
couvrir|cubrir|ouvrir|a|B1|d|
souffrir|sufrir|ouvrir|a|B1|n|souffrir de qch
écrire|escribir|écrire|a|A1|di|écrire qch à qqn
décrire|describir|écrire|a|A2|d|
s'inscrire|inscribirse|écrire|e|A2|p|s'inscrire à un cours
conduire|manejar, conducir|conduire|a|A2|d|
construire|construir|conduire|a|A2|d|
produire|producir|conduire|a|B1|d|
traduire|traducir|conduire|a|A2|d|traduire du français en espagnol
détruire|destruir|conduire|a|B1|d|
recevoir|recibir|recevoir|a|A2|d|
apercevoir|divisar, percibir|recevoir|a|B1|d|s'apercevoir de qch = darse cuenta
décevoir|decepcionar|recevoir|a|B1|d|
connaître|conocer|connaître|a|A1|d|connaître qqn / un lugar (savoir: datos o saber hacer algo)
reconnaître|reconocer|connaître|a|A2|d|
paraître|parecer|connaître|a|B1|n|il paraît que = parece que, dicen que
disparaître|desaparecer|connaître|a|B1|n|
peindre|pintar|peindre|a|A2|d|
éteindre|apagar|peindre|a|A2|d|éteindre la lumière
craindre|temer|peindre|a|B1|d|
rejoindre|reunirse con, alcanzar|peindre|a|A2|d|rejoindre qqn
voir|ver|voir|a|A1|d|
revoir|volver a ver|voir|a|A2|d|
lire|leer|lire|a|A1|d|
relire|releer|lire|a|A2|d|
élire|elegir (por votación)|lire|a|B1|d|
dire|decir|dire|a|A1|di|dire qch à qqn;dire à qqn de faire qch
croire|creer|croire|a|A2|d|croire qqn;croire à / en qch;croire que
boire|beber, tomar|boire|a|A1|d|
courir|correr|courir|a|A2|n|
parcourir|recorrer|courir|a|B1|d|
vivre|vivir|vivre|a|A1|n|
survivre|sobrevivir|vivre|a|B1|i|survivre à qch
suivre|seguir|suivre|a|A2|d|suivre un cours
poursuivre|perseguir, proseguir|suivre|a|B1|d|
rire|reír|rire|a|A2|n|rire de qqn / qch
sourire|sonreír|rire|a|A2|i|sourire à qqn
savoir|saber|savoir|a|A1|d|savoir + infinitivo (saber hacer);savoir que
pouvoir|poder|pouvoir|a|A1|d|pouvoir + infinitivo
vouloir|querer|vouloir|a|A1|d|vouloir + infinitivo;vouloir que + subjonctif
devoir|deber, tener que|devoir|a|A1|d|devoir + infinitivo;devoir qch à qqn (deber dinero)
falloir|hacer falta, tener que|falloir|a|A2|n|il faut + infinitivo;il faut que + subjonctif
pleuvoir|llover|pleuvoir|a|A1|n|
être|ser, estar|être|a|A1|n|
avoir|tener, haber|avoir|a|A1|d|avoir besoin de qch;avoir envie de qch;avoir faim / soif / froid
aller|ir|aller|e|A1|n|aller à + ciudad o lugar;aller en + país femenino
faire|hacer|faire|a|A1|d|faire du sport;faire les courses
refaire|rehacer|faire|a|B1|d|
mourir|morir|mourir|e|A2|n|
naître|nacer|naître|e|A2|n|
plaire|gustar, agradar|plaire|a|B1|i|plaire à qqn (ça me plaît)`;

const BOOK_N = RAW.trim().split("\n").length;
/* Excepciones verificadas una por una */
const OVR = {
 "envoyer":{fut:"enverr",note:"Futuro irregular: j'enverrai (no «envoierai»)."},
 "aller":{note:"Imperativo va, pero vas-y."},
 "passer":{note:"Con COD usa avoir (j'ai passé un examen); en el sentido de pasar por un lugar, être (je suis passé chez toi)."},
 "monter":{note:"Con COD usa avoir: j'ai monté les valises."},
 "descendre":{note:"Con COD usa avoir: j'ai descendu les valises."},
 "sortir":{note:"Con COD usa avoir: j'ai sorti la poubelle."},
 "rentrer":{note:"Con COD usa avoir: j'ai rentré la voiture."},
 "retourner":{note:"Con COD usa avoir: j'ai retourné la carte."},
 "prévenir":{note:"Aunque se conjuga como venir, usa avoir: j'ai prévenu."},
 "dormir":{note:"A diferencia de partir y sortir, usa avoir: j'ai dormi."},
 "étudier":{note:"Imparfait y subjonctif con doble i: nous étudiions."},
 "créer":{note:"Participio con doble é: créé, créée."},
 "devoir":{note:"Participio dû, pero due, dus, dues."},
 "renvoyer":{fut:"renverr",note:"Futuro irregular como envoyer: je renverrai."},
 "prévoir":{fut:"prévoir",note:"Futuro regular: je prévoirai (no «préverrai» como voir)."},
 "pourvoir":{fut:"pourvoir",note:"Futuro regular: je pourvoirai."},
 "luire":{pp:"lui",note:"Participio lui (sin t, a diferencia de conduire)."},
 "apparaître":{note:"Usa être en el uso actual: il est apparu."},
 "convaincre":{note:"Convaincre de + infinitivo: convaincre qqn de faire qch."}
};
export const TIERS={S:"Tier S · los 100 más usados",A:"Tier A · del 101 al 300",B:"Tier B · del 301 en adelante (B2/C1)"};
export const tierOf=r=>!r?"B":r<=100?"S":r<=300?"A":"B";

export const VERBS = (RAW.trim()+"\n"+EXTRA.trim()).split("\n").map((l,i)=>{
 const [inf,es,fam,aux,lvl,tr,st]=l.split("|");
 const rank=RANK[inf]||null;
 return {inf,es,fam,aux:aux==="e"?"être":"avoir",lvl,tr,st:st?st.split(";"):[],rank,tier:tierOf(rank),book:i<BOOK_N,...(OVR[inf]||{})};
}).sort((a,b)=>(a.rank||9999)-(b.rank||9999));
