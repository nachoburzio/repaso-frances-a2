/* Tests del motor de conjugación: formas de referencia escritas a mano (no generadas).
   Ejecutar: node --test tests/  (desde la carpeta app) */
import test from "node:test";
import assert from "node:assert/strict";
import { conjugate, check, lookup, VERBS, TENSES, core } from "../js/engine/conjugate.js";

const T=(inf,tense)=>conjugate(inf,tense).map(f=>f?f.text:null);
const REF = {
 "parler|pres":["je parle","tu parles","il parle","nous parlons","vous parlez","ils parlent"],
 "manger|pres":["je mange","tu manges","il mange","nous mangeons","vous mangez","ils mangent"],
 "manger|imp":["je mangeais","tu mangeais","il mangeait","nous mangions","vous mangiez","ils mangeaient"],
 "commencer|pres":["je commence","tu commences","il commence","nous commençons","vous commencez","ils commencent"],
 "commencer|imp":["je commençais","tu commençais","il commençait","nous commencions","vous commenciez","ils commençaient"],
 "acheter|pres":["j'achète","tu achètes","il achète","nous achetons","vous achetez","ils achètent"],
 "acheter|fut":["j'achèterai","tu achèteras","il achètera","nous achèterons","vous achèterez","ils achèteront"],
 "préférer|pres":["je préfère","tu préfères","il préfère","nous préférons","vous préférez","ils préfèrent"],
 "appeler|pres":["j'appelle","tu appelles","il appelle","nous appelons","vous appelez","ils appellent"],
 "jeter|fut":["je jetterai","tu jetteras","il jettera","nous jetterons","vous jetterez","ils jetteront"],
 "nettoyer|pres":["je nettoie","tu nettoies","il nettoie","nous nettoyons","vous nettoyez","ils nettoient"],
 "envoyer|fut":["j'enverrai","tu enverras","il enverra","nous enverrons","vous enverrez","ils enverront"],
 "payer|fut":["je paierai","tu paieras","il paiera","nous paierons","vous paierez","ils paieront"],
 "se lever|pres":["je me lève","tu te lèves","il se lève","nous nous levons","vous vous levez","ils se lèvent"],
 "s'appeler|pres":["je m'appelle","tu t'appelles","il s'appelle","nous nous appelons","vous vous appelez","ils s'appellent"],
 "finir|pres":["je finis","tu finis","il finit","nous finissons","vous finissez","ils finissent"],
 "finir|imp":["je finissais","tu finissais","il finissait","nous finissions","vous finissiez","ils finissaient"],
 "finir|subj":["que je finisse","que tu finisses","qu'il finisse","que nous finissions","que vous finissiez","qu'ils finissent"],
 "vendre|pres":["je vends","tu vends","il vend","nous vendons","vous vendez","ils vendent"],
 "attendre|fut":["j'attendrai","tu attendras","il attendra","nous attendrons","vous attendrez","ils attendront"],
 "partir|pres":["je pars","tu pars","il part","nous partons","vous partez","ils partent"],
 "dormir|pres":["je dors","tu dors","il dort","nous dormons","vous dormez","ils dorment"],
 "servir|pres":["je sers","tu sers","il sert","nous servons","vous servez","ils servent"],
 "venir|pres":["je viens","tu viens","il vient","nous venons","vous venez","ils viennent"],
 "venir|fut":["je viendrai","tu viendras","il viendra","nous viendrons","vous viendrez","ils viendront"],
 "venir|subj":["que je vienne","que tu viennes","qu'il vienne","que nous venions","que vous veniez","qu'ils viennent"],
 "se souvenir|pres":["je me souviens","tu te souviens","il se souvient","nous nous souvenons","vous vous souvenez","ils se souviennent"],
 "obtenir|pres":["j'obtiens","tu obtiens","il obtient","nous obtenons","vous obtenez","ils obtiennent"],
 "prendre|pres":["je prends","tu prends","il prend","nous prenons","vous prenez","ils prennent"],
 "comprendre|subj":["que je comprenne","que tu comprennes","qu'il comprenne","que nous comprenions","que vous compreniez","qu'ils comprennent"],
 "mettre|pres":["je mets","tu mets","il met","nous mettons","vous mettez","ils mettent"],
 "ouvrir|pres":["j'ouvre","tu ouvres","il ouvre","nous ouvrons","vous ouvrez","ils ouvrent"],
 "offrir|pc":["j'ai offert","tu as offert","il a offert","nous avons offert","vous avez offert","ils ont offert"],
 "écrire|pres":["j'écris","tu écris","il écrit","nous écrivons","vous écrivez","ils écrivent"],
 "décrire|pc":["j'ai décrit","tu as décrit","il a décrit","nous avons décrit","vous avez décrit","ils ont décrit"],
 "conduire|pres":["je conduis","tu conduis","il conduit","nous conduisons","vous conduisez","ils conduisent"],
 "construire|pc":["j'ai construit","tu as construit","il a construit","nous avons construit","vous avez construit","ils ont construit"],
 "recevoir|pres":["je reçois","tu reçois","il reçoit","nous recevons","vous recevez","ils reçoivent"],
 "recevoir|fut":["je recevrai","tu recevras","il recevra","nous recevrons","vous recevrez","ils recevront"],
 "connaître|pres":["je connais","tu connais","il connaît","nous connaissons","vous connaissez","ils connaissent"],
 "paraître|pc":["j'ai paru","tu as paru","il a paru","nous avons paru","vous avez paru","ils ont paru"],
 "peindre|pres":["je peins","tu peins","il peint","nous peignons","vous peignez","ils peignent"],
 "craindre|pc":["j'ai craint","tu as craint","il a craint","nous avons craint","vous avez craint","ils ont craint"],
 "voir|pres":["je vois","tu vois","il voit","nous voyons","vous voyez","ils voient"],
 "voir|fut":["je verrai","tu verras","il verra","nous verrons","vous verrez","ils verront"],
 "lire|pres":["je lis","tu lis","il lit","nous lisons","vous lisez","ils lisent"],
 "dire|pres":["je dis","tu dis","il dit","nous disons","vous dites","ils disent"],
 "croire|imp":["je croyais","tu croyais","il croyait","nous croyions","vous croyiez","ils croyaient"],
 "boire|pres":["je bois","tu bois","il boit","nous buvons","vous buvez","ils boivent"],
 "boire|imp":["je buvais","tu buvais","il buvait","nous buvions","vous buviez","ils buvaient"],
 "courir|fut":["je courrai","tu courras","il courra","nous courrons","vous courrez","ils courront"],
 "vivre|pc":["j'ai vécu","tu as vécu","il a vécu","nous avons vécu","vous avez vécu","ils ont vécu"],
 "rire|imp":["je riais","tu riais","il riait","nous riions","vous riiez","ils riaient"],
 "savoir|subj":["que je sache","que tu saches","qu'il sache","que nous sachions","que vous sachiez","qu'ils sachent"],
 "pouvoir|pres":["je peux","tu peux","il peut","nous pouvons","vous pouvez","ils peuvent"],
 "pouvoir|cond":["je pourrais","tu pourrais","il pourrait","nous pourrions","vous pourriez","ils pourraient"],
 "vouloir|subj":["que je veuille","que tu veuilles","qu'il veuille","que nous voulions","que vous vouliez","qu'ils veuillent"],
 "devoir|pres":["je dois","tu dois","il doit","nous devons","vous devez","ils doivent"],
 "être|pres":["je suis","tu es","il est","nous sommes","vous êtes","ils sont"],
 "être|imp":["j'étais","tu étais","il était","nous étions","vous étiez","ils étaient"],
 "être|subj":["que je sois","que tu sois","qu'il soit","que nous soyons","que vous soyez","qu'ils soient"],
 "avoir|pres":["j'ai","tu as","il a","nous avons","vous avez","ils ont"],
 "avoir|fut":["j'aurai","tu auras","il aura","nous aurons","vous aurez","ils auront"],
 "aller|pres":["je vais","tu vas","il va","nous allons","vous allez","ils vont"],
 "aller|fut":["j'irai","tu iras","il ira","nous irons","vous irez","ils iront"],
 "aller|subj":["que j'aille","que tu ailles","qu'il aille","que nous allions","que vous alliez","qu'ils aillent"],
 "aller|pc":["je suis allé(e)","tu es allé(e)","il est allé(e)","nous sommes allé(e)s","vous êtes allé(e)(s)","ils sont allé(e)s"],
 "faire|pres":["je fais","tu fais","il fait","nous faisons","vous faites","ils font"],
 "faire|imp":["je faisais","tu faisais","il faisait","nous faisions","vous faisiez","ils faisaient"],
 "faire|subj":["que je fasse","que tu fasses","qu'il fasse","que nous fassions","que vous fassiez","qu'ils fassent"],
 "mourir|pres":["je meurs","tu meurs","il meurt","nous mourons","vous mourez","ils meurent"],
 "naître|pc":["je suis né(e)","tu es né(e)","il est né(e)","nous sommes né(e)s","vous êtes né(e)(s)","ils sont né(e)s"],
 "se lever|pc":["je me suis levé(e)","tu t'es levé(e)","il s'est levé(e)","nous nous sommes levé(e)s","vous vous êtes levé(e)(s)","ils se sont levé(e)s"],
 "s'installer|pqp":["je m'étais installé(e)","tu t'étais installé(e)","il s'était installé(e)","nous nous étions installé(e)s","vous vous étiez installé(e)(s)","ils s'étaient installé(e)s"],
 "parler|fproche":["je vais parler","tu vas parler","il va parler","nous allons parler","vous allez parler","ils vont parler"],
 "arriver|precent":["je viens d'arriver","tu viens d'arriver","il vient d'arriver","nous venons d'arriver","vous venez d'arriver","ils viennent d'arriver"],
 "se lever|fproche":["je vais me lever","tu vas te lever","il va se lever","nous allons nous lever","vous allez vous lever","ils vont se lever"],
 "s'installer|precent":["je viens de m'installer","tu viens de t'installer","il vient de s'installer","nous venons de nous installer","vous venez de vous installer","ils viennent de s'installer"],
 "finir|condp":["j'aurais fini","tu aurais fini","il aurait fini","nous aurions fini","vous auriez fini","ils auraient fini"],
 "partir|futant":["je serai parti(e)","tu seras parti(e)","il sera parti(e)","nous serons parti(e)s","vous serez parti(e)(s)","ils seront parti(e)s"],
 "prendre|subjp":["que j'aie pris","que tu aies pris","qu'il ait pris","que nous ayons pris","que vous ayez pris","qu'ils aient pris"],
 "étudier|imp":["j'étudiais","tu étudiais","il étudiait","nous étudiions","vous étudiiez","ils étudiaient"],
 "habiter|pres":["j'habite","tu habites","il habite","nous habitons","vous habitez","ils habitent"]
};

test("formas de referencia",()=>{
 for(const [k,exp] of Object.entries(REF)){ const [inf,t]=k.split("|"); assert.deepEqual(T(inf,t),exp,k); }
});
test("imperativo",()=>{
 const im=inf=>conjugate(inf,"imper").filter(Boolean).map(f=>f.text);
 assert.deepEqual(im("parler"),["parle","parlons","parlez"]);
 assert.deepEqual(im("ouvrir"),["ouvre","ouvrons","ouvrez"]);
 assert.deepEqual(im("aller"),["va","allons","allez"]);
 assert.deepEqual(im("être"),["sois","soyons","soyez"]);
 assert.deepEqual(im("avoir"),["aie","ayons","ayez"]);
 assert.deepEqual(im("savoir"),["sache","sachons","sachez"]);
 assert.deepEqual(im("finir"),["finis","finissons","finissez"]);
 assert.deepEqual(im("prendre"),["prends","prenons","prenez"]);
 assert.deepEqual(im("se lever"),["lève-toi","levons-nous","levez-vous"]);
 assert.deepEqual(im("pouvoir"),[]);
});
test("gérondif",()=>{
 const g=inf=>conjugate(inf,"ger")[0].text;
 assert.equal(g("parler"),"en parlant"); assert.equal(g("manger"),"en mangeant"); assert.equal(g("commencer"),"en commençant");
 assert.equal(g("finir"),"en finissant"); assert.equal(g("faire"),"en faisant"); assert.equal(g("être"),"en étant");
 assert.equal(g("avoir"),"en ayant"); assert.equal(g("savoir"),"en sachant"); assert.equal(g("se lever"),"en se levant");
 assert.equal(g("s'installer"),"en s'installant"); assert.equal(g("boire"),"en buvant");
});
test("impersonales",()=>{
 assert.deepEqual(T("falloir","pres"),[null,null,"il faut",null,null,null]);
 assert.equal(T("falloir","imp")[2],"il fallait"); assert.equal(T("falloir","pc")[2],"il a fallu");
 assert.equal(T("falloir","fut")[2],"il faudra"); assert.equal(T("falloir","subj")[2],"qu'il faille");
 assert.equal(T("pleuvoir","pc")[2],"il a plu");
});
test("todos los verbos y tiempos se generan sin errores",()=>{
 for(const v of VERBS) for(const t of TENSES) conjugate(v.inf,t.id);
});
test("corrección de respuestas",()=>{
 const f=(inf,t,p)=>conjugate(inf,t)[p];
 assert.equal(check("nous sommes allés",f("aller","pc",3),3,"aller","pc"),2);
 assert.equal(check("nous sommes allées",f("aller","pc",3),3,"aller","pc"),2);
 assert.equal(check("nous sommes allé",f("aller","pc",3),3,"aller","pc"),0);
 assert.equal(check("elle est allée",f("aller","pc",2),2,"aller","pc"),2);
 assert.equal(check("elle est allé",f("aller","pc",2),2,"aller","pc"),0);
 assert.equal(check("sommes allés",f("aller","pc",3),3,"aller","pc"),2);
 assert.equal(check("j'ai parle",f("parler","pc",0),0,"parler","pc"),1);
 assert.equal(check("parlons",f("parler","pres",3),3,"parler","pres"),2);
 assert.equal(check("Je  m’appelle",f("s'appeler","pres",0),0,"s'appeler","pres"),2);
 assert.equal(check("je paye",f("payer","pres",0),0,"payer","pres"),2);
 assert.equal(check("je préfèrerai",f("préférer","fut",0),0,"préférer","fut"),2);
 assert.equal(check("que je sois",f("être","subj",0),0,"être","subj"),2);
 assert.equal(check("sois",f("être","subj",0),0,"être","subj"),2);
 assert.equal(check("lève-toi",f("se lever","imper",1),1,"se lever","imper"),2);
 assert.equal(check("lève - toi !",f("se lever","imper",1),1,"se lever","imper"),2);
});
test("búsqueda inversa",()=>{
 const r=lookup("prenaient");
 assert.ok(r.some(x=>x.inf==="prendre"&&x.tense==="imp"&&x.p===5));
 const s=lookup("je suis");
 assert.ok(s.some(x=>x.inf==="être")&&s.some(x=>x.inf==="suivre"));
 assert.ok(lookup("ont pris").some(x=>x.inf==="prendre"&&x.tense==="pc"));
});
test("raíces",()=>{
 assert.deepEqual(core("prendre").roots,["prend","pren","prenn"]);
 assert.deepEqual(core("parler").roots,["parl"]);
});
