import test from "node:test";
import assert from "node:assert/strict";
import { diagnose } from "../js/engine/diagnose.js";
import { review, newCard, status } from "../js/engine/srs.js";
const t=(inf,tn,p,a)=>diagnose(inf,tn,p,a).type;
test("diagnóstico",()=>{
 assert.equal(t("finir","pres",3,"nous finons"),"patron");
 assert.equal(t("finir","pres",3,"finissez"),"persona");
 assert.equal(t("parler","pres",0,"je parlais"),"tiempo");
 assert.equal(t("aller","pc",0,"j'ai allé"),"auxiliar");
 assert.equal(t("se lever","pc",0,"je m'ai levé"),"auxiliar");
 assert.equal(t("prendre","pc",0,"j'ai prendu"),"participio");
 assert.equal(t("aller","pc",3,"nous sommes allé"),"concordancia");
 assert.equal(t("prendre","pres",5,"ils prendent"),"patron");
 assert.equal(t("venir","fut",0,"je venirai"),"raiz");
 assert.equal(t("faire","imp",0,"je fairais"),"raiz");
 assert.equal(t("être","pres",4,"vous étez"),"excepcion");
 assert.equal(t("parler","pres",3,"nous parlon"),"terminacion");
 assert.equal(diagnose("parler","pc",0,"j'ai parle").type,"acento");
 assert.equal(diagnose("parler","pc",0,"j'ai parlé").ok,true);
});
test("FSRS",()=>{
 let c=newCard(), now=Date.UTC(2026,0,1);
 c=review(c,3,now); assert.ok(c.S>3&&c.S<4);
 assert.equal(status(c,now),"aprendiendo");
 c=review(c,3,now+4*864e5); assert.ok(c.S>8); assert.equal(status(c,now+4*864e5),"consolidando");
 const f=review(c,1,now+20*864e5); assert.ok(f.S<c.S&&f.lapses===1);
 assert.equal(status(f,now+20*864e5),"aprendiendo");
});
