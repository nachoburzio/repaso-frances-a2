/* Identidad gráfica de Académie: iconos de una sola familia e ilustraciones SVG propias.
   Estilo «riso»: cada forma es una mancha de color desplazada 2 px bajo un trazo de tinta.
   Motivos recurrentes: el arco (ventana / puerta) y el acento agudo «´» como firma.
   Colores por variables CSS (--il-*), así funcionan en modo claro y oscuro.
   Licencia: ilustraciones propias del proyecto. Inventario de assets: docs/REDISENO.md y la página #/sistema. */

/* ---------- iconos (24 × 24, trazo 1.75) ---------- */
const I = {
 home:'<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
 learn:'<path d="M3 5.5c2.7-1 6-1 9 1 3-2 6.3-2 9-1V19c-2.7-1-6-1-9 1-3-2-6.3-2-9-1z"/><path d="M12 6.5V20"/>',
 practice:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>',
 progress:'<path d="M5 20v-6M12 20V9M19 20V4"/>',
 more:'<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
 verb:'<rect x="3" y="9" width="8" height="6" rx="2"/><path d="M11 12h3M14 6.5h5M14 12h5M14 17.5h5M14 6.5v11"/>',
 vocab:'<rect x="4" y="3" width="14" height="18" rx="2"/><path d="M8 16l3-8 3 8M9 13.5h4"/>',
 gram:'<rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="8.5" y="3.5" width="7" height="7" rx="1.5"/>',
 games:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/>',
 read:'<path d="M5 3.5h9l5 5V20a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 20z"/><path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
 oral:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5.5H5a1 1 0 0 1-1-1zM20 15h-3v5.5h2a1 1 0 0 0 1-1z"/>',
 conv:'<path d="M4 5h16v11H9.5L5 19.5V16H4z"/>',
 review:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5V9h-4.5"/>',
 dico:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>',
 settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 flame:'<path d="M12 3c.8 3 5 5.2 5 10a5 5 0 0 1-10 0c0-2.2 1-3.7 2.2-4.8.1 1.8.9 2.8 2 3.1C11 8.5 10.5 6 12 3z"/>',
 bolt:'<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.5a2.5 2.5 0 0 0 2.6 3.5M16 6h2.5a2.5 2.5 0 0 1-2.6 3.5M12 13v3.5M8.5 20.5h7M10 16.5h4v4h-4z"/>',
 star:'<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
 speaker:'<path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 bulb:'<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.4 10.9c.6.5.9 1.1.9 1.9v.2h5v-.2c0-.8.3-1.4.9-1.9A6 6 0 0 0 12 3z"/>',
 alert:'<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17h.01"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 chev:'<path d="m9 5.5 6.5 6.5L9 18.5"/>',
 back:'<path d="M15 5.5 8.5 12l6.5 6.5"/>',
 play:'<path d="M7.5 5v14l11.5-7z"/>',
 pause:'<path d="M8.5 5v14M15.5 5v14"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
 filter:'<path d="M4 5h16l-6.2 7.5V19l-3.6-1.8v-4.7z"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
 info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 list:'<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
 grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 columns:'<rect x="3.5" y="4" width="7.5" height="16" rx="1.5"/><rect x="13" y="4" width="7.5" height="16" rx="1.5"/>',
 matrix:'<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
 route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
 download:'<path d="M12 4v11M7 10l5 5 5-5M4.5 20h15"/>',
 upload:'<path d="M12 15V4M7 9l5-5 5 5M4.5 20h15"/>',
 calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
 sparkle:'<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5z"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 moon:'<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',
 swap:'<path d="M7 7h12M15 3.5 19 7l-4 3.5M17 17H5M9 13.5 5 17l4 3.5"/>',
 trash:'<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
 external:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
 layers:'<path d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="m3 12.5 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
 slow:'<path d="M3 17h13a4 4 0 0 0 4-4v-1.5a4.5 4.5 0 0 0-9 0V17"/><path d="M20 12.5h1.5M6 17v2M14 17v2"/>'
};
export const icon=(n,{size=20,label=""}={})=>`<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${I[n]||""}</svg>`;
export const ICON_NAMES=Object.keys(I);

/* ---------- primitivas de ilustración ---------- */
const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
const rr=(x,y,w,h,r=0)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w-2*r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h-2*r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const P=(d,col)=>`<path d="${d}" fill="var(--il-${col})" fill-rule="evenodd" transform="translate(2 2)"/><path d="${d}" class="il-o" fill-rule="evenodd"/>`;
const L=d=>`<path d="${d}" class="il-o"/>`;
const T=(x,y,s,txt,size=18)=>`<text x="${x}" y="${y}" class="il-t" font-size="${size}">${txt}</text>`;
const G=(rot,cx,cy,inner)=>`<g transform="rotate(${rot} ${cx} ${cy})">${inner}</g>`;
const ACC=(x,y)=>`<path d="M${x} ${y+7}l7-8" class="il-acc"/>`;
const scene=(tone,body,{w=160,h=120,arch=true,label=""}={})=>`<svg class="il" viewBox="0 0 ${w} ${h}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="var(--il-bg-${tone})"/>${arch?`<path d="M${w*.16} ${h}V${h*.52}a${w*.34} ${w*.34} 0 0 1 ${w*.68} 0V${h}z" fill="var(--il-tint-${tone})"/>`:""}${body}${ACC(w-26,14)}</svg>`;

/* ---------- portadas de categorías de vocabulario (4:3) ---------- */
const CAT={
 famille:["sage",P("M50 100V80a16 16 0 0 1 32 0v20z","blue")+P(c(66,54,11),"skin")+P("M88 100V89a11 11 0 0 1 22 0v11z","ochre")+P(c(99,76,8),"skin")+L("M80 88q5 5 10 4")],
 corps:["terra",P("M64 76l-12-12a6 6 0 0 1 8.5-8.5l11 10","skin")+P(rr(66,34,10,40,5),"skin")+P(rr(78,28,10,46,5),"skin")+P(rr(90,32,10,42,5),"skin")+P(rr(102,42,9,34,4.5),"skin")+P("M64 64h48v14a22 22 0 0 1-22 22h-4a22 22 0 0 1-22-22z","skin")],
 sante:["sage",P(c(70,60,26),"paper")+P("M64 44h12v10h10v12H76v10H64V66H54V54h10z","terra")+G(-35,112,80,P(rr(96,73,32,14,7),"blue")+L("M112 73v14"))],
 aliments:["ochre",G(-18,62,74,P(rr(18,64,88,18,9),"ochre")+L("M36 67l7 12M54 67l7 12M72 67l7 12M90 67l7 12"))+P("M106 56h30v18a15 15 0 0 1-30 0z","blue")+L("M136 62h4a6 6 0 0 1 0 12h-5M114 48c-3-4 3-6 0-10M127 48c-3-4 3-6 0-10")],
 fruits:["terra",P("M74 46c-8-6-28-4-28 16 0 18 14 32 28 28 14 4 28-10 28-28 0-20-20-22-28-16z","terra")+L("M74 46c0-6 2-10 6-13")+P("M78 40c6-9 16-8 19-5-5 8-12 10-19 5z","sage")+G(28,122,72,P("M115 54h14l-7 42z","ochre")+L("M118 64h7M119 74h5M122 54l-6-10M122 54V42M122 54l6-10"))],
 cuisine:["blue",P(rr(92,68,44,9,4.5),"ochre")+P(c(68,72,25),"blue")+P("M56 70c0-9 9-13 15-11 9 2 11 11 7 17-4 6-15 6-19 2z","paper")+P(c(68,70,5),"ochre")+L("M58 36c-3-4 3-6 0-10M70 36c-3-4 3-6 0-10")],
 maison:["terra",P(rr(98,30,8,18,1),"terra")+P(rr(46,58,68,42,2),"paper")+P("M38 62 80 28l42 34z","terra")+P(rr(72,76,16,24,2),"blue")+P(rr(52,66,12,12,2),"sky")+P(rr(96,66,12,12,2),"sky")],
 vetements:["plum",P("M58 38l14-7c2 7 14 7 16 0l14 7 14 16-12 8-6-5v43H62V57l-6 5-12-8z","blue")+L("M72 31c2 7 14 7 16 0")],
 couleurs:["ochre",P("M80 30c26 0 44 15 44 34 0 13-11 15-19 12-8-2-13 3-11 10 2 8-4 14-14 14-26 0-44-16-44-35s18-35 44-35z","paper")+P(c(62,52,6),"terra")+P(c(82,45,6),"ochre")+P(c(101,52,6),"blue")+P(c(58,72,6),"sage")],
 animaux:["sage",L("M100 96c16 0 18-18 8-24")+P("M60 100c0-24 6-38 20-38s20 14 20 38z","ochre")+P("M68 46l1-15 10 8z","ochre")+P("M92 46l-1-15-10 8z","ochre")+P(c(80,52,14),"ochre")+L("M75 51h.01M85 51h.01M78 57q2 2 4 0")],
 nature:["sage",P(c(42,36,9),"ochre")+P(rr(76,70,8,30,2),"terra")+P(c(80,54,22),"sage")+P(rr(113,80,6,20,2),"terra")+P(c(116,70,14),"sage")+L("M22 100h116")],
 climat:["blue",P(c(64,48,15),"ochre")+L("M64 25v-6M41 48h-6M48 32l-4-4M80 32l4-4")+P("M66 84a13 13 0 0 1 3-26 18 18 0 0 1 34 3 12 12 0 0 1 3 23z","paper")+L("M78 92l-3 7M90 92l-3 7M102 92l-3 7")],
 ville:["plum",P(rr(38,52,26,48,2),"blue")+P(rr(66,34,28,66,2),"paper")+P(rr(96,60,26,40,2),"plum")+L("M46 62h10M46 72h10M46 82h10M74 44h12M74 54h12M74 64h12M74 74h12M104 70h10M104 80h10M28 100h104")],
 transport:["ochre",L("M80 34v-9M70 22h20")+P(rr(50,34,60,58,10),"blue")+P(rr(57,42,46,22,4),"sky")+P(c(62,78,4),"ochre")+P(c(98,78,4),"ochre")+P(c(64,96,6),"ink")+P(c(96,96,6),"ink")],
 voyage:["terra",L("M70 46v-8h20v8")+P(rr(54,46,52,46,6),"terra")+L("M68 46v46M92 46v46")+P(c(62,96,4),"ink")+P(c(98,96,4),"ink")+P("M106 56l12 4-2 8-12-4z","ochre")],
 pays:["blue",P(c(80,60,30),"sky")+P("M62 44c6-6 16-4 18 2s-4 10 2 14 2 12-6 12-12-8-14-14 0-8 0-14z","sage")+P("M90 68c4-4 12-4 14 2s-4 12-10 10-6-8-4-12z","sage")+L("M80 30c-12 16-12 44 0 60M50 60h60M80 90v6M68 100h24")],
 metiers:["plum",P("M56 100V82a24 24 0 0 1 48 0v18z","blue")+P(c(80,46,12),"skin")+P("M80 60l-5 7 5 16 5-16z","terra")+L("M70 60l10 8 10-8")],
 travail:["blue",L("M70 52v-8h20v8")+P(rr(50,52,60,40,6),"ochre")+L("M50 68h60")+P(rr(76,64,8,8,2),"paper")],
 etudes:["plum",P("M54 60v14c0 8 52 8 52 0V60l-26 10z","plum")+P("M80 34 128 52 80 70 32 52z","blue")+L("M118 56v18")+P(c(118,77,3),"ochre")],
 sports:["sage",P(c(80,62,26),"paper")+P("M80 52l9 7-3 11h-12l-3-11z","ink")+L("M80 52V36M89 59l13-5M86 70l7 11M74 70l-7 11M71 59l-13-5")],
 tech:["blue",P(rr(50,38,60,40,4),"blue")+P(rr(56,44,48,28,2),"paper")+P("M40 84h80l-6 10H46z","paper")+L("M64 54h20M64 62h12")],
 argent:["ochre",G(-8,72,58,P(rr(40,42,64,34,4),"sage")+P(c(72,59,8),"paper"))+P(c(98,80,16),"ochre")+L("M104 74a8 8 0 1 0 0 12M90 78h10M90 82h10")+P(c(124,90,10),"ochre")],
 achats:["terra",G(20,70,44,P(rr(64,24,10,36,5),"ochre"))+P("M54 54h52l-4 46H58z","terra")+L("M68 54v-8a12 12 0 0 1 24 0v8")],
 emotions:["ochre",P(c(64,60,20),"ochre")+L("M57 55h.01M71 55h.01M56 66q8 8 16 0")+P(c(106,68,15),"sky")+L("M101 65h.01M111 65h.01M100 76q6-5 12 0")],
 personnalite:["plum",P("M44 100V92a22 22 0 0 1 44 0v8z","plum")+P(c(66,56,15),"skin")+P("M92 30h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6h-26l-10 8 2-8h-6a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6z","paper")+L("M104 45h.01M112 45h.01M120 45h.01")],
 routine:["sky",P(c(62,40,8),"terra")+P(c(98,40,8),"terra")+P(c(80,64,26),"paper")+L("M80 64V50M80 64l10 6M64 86l-6 10M96 86l6 10")],
 temps:["terra",P(rr(50,38,60,56,6),"paper")+P("M50 44a6 6 0 0 1 6-6h48a6 6 0 0 1 6 6v8H50z","terra")+P(c(86,76,6),"ochre")+L("M64 32v12M96 32v12M62 64h.01M74 64h.01M86 64h.01M98 64h.01M62 76h.01M74 76h.01M98 76h.01M62 88h.01M74 88h.01")],
 nombres:["blue",P(rr(36,62,26,38,4),"paper")+P(rr(66,50,26,50,4),"sky")+P(rr(96,38,26,62,4),"ochre")+T(49,88,0,"1",20)+T(79,80,0,"2",20)+T(109,74,0,"3",20)],
 adjectifs:["sage",P(c(64,66,26),"blue")+P(c(114,84,11),"ochre")],
 adverbes:["ochre",P("M42 70h56v-12l24 18-24 18v-12H42z","terra")+L("M28 62h8M24 76h12M28 90h8")],
 prepositions:["blue",P(rr(56,62,48,36,3),"ochre")+L("M56 62l8-9h32l8 9")+P(c(80,42,8),"blue")+P(c(122,90,8),"sage")],
 connecteurs:["plum",P(rr(36,50,54,26,13)+rr(44,58,38,10,5),"blue")+P(rr(70,58,54,26,13)+rr(78,66,38,10,5),"ochre")],
 idiomes:["terra",P("M38 36h84a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H72l-14 12 3-12H38a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8z","paper")+T(80,66,0,"« … »",20)],
 quotidien:["sage",P("M36 34h88a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8H76l-14 12 3-12H36a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8z","paper")+T(80,62,0,"Salut !",18)],
 custom:["ochre",P(rr(48,30,52,66,4),"paper")+L("M58 46h32M58 56h32M58 66h22")+G(35,110,66,P(rr(104,38,10,48,2),"ochre")+P("M104 86h10l-5 10z","paper"))]
};
const MAE=n=>["blue",P("M28 50c16-7 36-7 52 3 16-10 36-10 52-3v46c-16-6-36-6-52 3-16-9-36-9-52-3z","paper")+L("M80 53v46M38 64h30M38 74h30M92 64h30M92 74h30")+T(80,38,0,"Dossier "+n,13)];
export function catArt(id,label=""){ const d=CAT[id]||(id.startsWith("mae")?MAE(id.slice(3)):CAT.custom); return scene(d[0],d[1],{label}); }
export const CAT_IDS=Object.keys(CAT);

/* ---------- ilustraciones de palabras concretas (1:1) ---------- */
const W={
 "fruits:pomme":P("M48 30c-6-5-24-4-24 14 0 16 12 28 24 25 12 3 24-9 24-25 0-18-18-19-24-14z","terra")+L("M48 30c0-5 2-9 5-11")+P("M51 25c5-7 13-6 16-4-4 7-10 8-16 4z","sage"),
 "fruits:poire":P("M48 26c-6 0-8 8-8 14-8 6-14 14-14 22 0 12 10 18 22 18s22-6 22-18c0-8-6-16-14-22 0-6-2-14-8-14z","sage")+L("M48 26c0-4 1-7 4-9"),
 "fruits:banane":P("M22 40c10 22 34 30 52 18 4-3 4-8-1-8-14 8-32 4-42-12z","ochre")+L("M22 40l-3-5"),
 "fruits:citron":P("M20 50c0-14 14-22 28-22s28 8 28 22-14 22-28 22-28-8-28-22z","ochre")+L("M20 50h-4M76 50h4"),
 "fruits:cerise":L("M40 60c2-16 8-30 22-38M60 62c-2-14 0-28 2-40")+P(c(38,64,11),"terra")+P(c(62,66,11),"terra"),
 "fruits:fraise":P("M24 40c0-6 10-8 24-8s24 2 24 8c0 16-12 34-24 34S24 56 24 40z","terra")+P("M36 34l12-10 12 10-12 4z","sage")+L("M38 48h.01M50 46h.01M58 54h.01M44 58h.01M52 64h.01"),
 "fruits:tomate":P(c(48,52,24),"terra")+P("M38 30l10 6 10-6-4 8 8 2-14 2-14-2 8-2z","sage"),
 "fruits:carotte":G(30,48,50,P("M41 26h14l-7 50z","ochre")+L("M44 38h7M45 50h5M48 26l-6-10M48 26V14M48 26l6-10")),
 "fruits:raisin":P(c(42,40,8),"plum")+P(c(56,40,8),"plum")+P(c(49,53,8),"plum")+P(c(35,53,8),"plum")+P(c(63,53,8),"plum")+P(c(42,66,8),"plum")+P(c(56,66,8),"plum")+L("M49 32v-10"),
 "aliments:pain":G(-20,48,50,P(rr(14,40,68,20,10),"ochre")+L("M28 44l6 10M42 44l6 10M56 44l6 10")),
 "aliments:fromage":P("M18 62 66 30l12 32z","ochre")+P("M18 62h60v14H18z","ochre")+L("M40 54a4 4 0 1 0 0 .1M60 46a3 3 0 1 0 0 .1"),
 "aliments:œuf":P("M48 20c12 0 22 20 22 34s-10 22-22 22-22-8-22-22 10-34 22-34z","paper"),
 "aliments:café":P("M24 38h40v20a20 20 0 0 1-40 0z","blue")+L("M64 44h5a7 7 0 0 1 0 14h-6M34 30c-3-4 3-6 0-10M48 30c-3-4 3-6 0-10")+L("M18 80h56"),
 "aliments:thé":P("M24 40h40v18a20 20 0 0 1-40 0z","sage")+L("M64 46h5a7 7 0 0 1 0 14h-6M44 40V28")+P(rr(39,20,10,10,2),"ochre"),
 "aliments:gâteau":P(rr(20,46,56,30,4),"blush")+P("M20 56c8 6 12-6 20 0s12-6 20 0 12-6 16 0v-6H20z","paper")+P(rr(46,30,4,16,1),"sky")+P("M48 22c3 3 3 6 0 8-3-2-3-5 0-8z","ochre"),
 "aliments:poisson":P("M18 48c12-16 34-18 48 0-14 18-36 16-48 0z","sky")+P("M66 48l14-12v24z","sky")+L("M30 46h.01"),
 "aliments:lait":P("M36 24h24v10l6 10v34H30V44l6-10z","paper")+P(rr(30,52,36,14,0),"sky")+L("M36 34h24"),
 "aliments:sandwich":P("M16 54 48 32l32 22z","ochre")+P("M16 54h64v6H16z","sage")+P("M16 60h64v8H16z","ochre"),
 "cuisine:tasse":P("M24 40h40v18a20 20 0 0 1-40 0z","terra")+L("M64 46h5a7 7 0 0 1 0 14h-6M18 80h56"),
 "cuisine:verre":P("M30 24h36l-4 50H34z","sky")+L("M32 44h32"),
 "cuisine:assiette":P(c(48,50,28),"paper")+L("M48 34a16 16 0 1 0 .1 0"),
 "cuisine:fourchette":L("M40 16v18M48 16v18M56 16v18M40 34a8 8 0 0 0 16 0M48 42v40"),
 "cuisine:couteau":P("M44 16c10 6 12 22 10 34h-10z","paper")+P(rr(42,50,12,32,4),"ochre"),
 "cuisine:cuillère":P("M48 16c8 0 12 8 12 14s-6 12-12 12-12-6-12-12 4-14 12-14z","paper")+P(rr(45,42,6,40,3),"paper"),
 "maison:maison":P("M24 46 48 24l24 22z","terra")+P(rr(28,44,40,34,2),"paper")+P(rr(42,58,12,20,1),"blue"),
 "maison:chaise":P(rr(30,16,8,64,2),"ochre")+P(rr(30,48,40,8,2),"ochre")+P(rr(62,56,8,24,2),"ochre"),
 "maison:lit":P(rr(14,40,14,40,3),"ochre")+P(rr(14,54,68,16,3),"blue")+P(rr(28,46,18,10,4),"paper")+L("M82 54v26"),
 "maison:clé":P(c(30,48,12)+c(30,48,5),"ochre")+P("M42 45h36v6h-6v8h-6v-8H42z","ochre"),
 "maison:porte":P(rr(28,14,40,68,3),"blue")+P(c(58,50,3),"ochre")+L("M20 82h56"),
 "maison:fenêtre":P("M26 80V40a22 22 0 0 1 44 0v40z","sky")+L("M48 18v62M26 52h44"),
 "maison:canapé":P(rr(14,40,68,20,6),"plum")+P(rr(8,48,14,26,4),"plum")+P(rr(74,48,14,26,4),"plum")+P(rr(20,58,56,16,3),"plum"),
 "animaux:chat":L("M64 80c12 0 14-14 6-18")+P("M30 82c0-18 6-28 18-28s18 10 18 28z","ochre")+P("M38 40l1-12 8 7z","ochre")+P("M58 40l-1-12-8 7z","ochre")+P(c(48,44,11),"ochre")+L("M44 43h.01M52 43h.01"),
 "animaux:chien":P("M28 82V60a20 20 0 0 1 40 0v22z","ochre")+P(c(48,40,14),"ochre")+P("M34 32c-6 2-8 12-4 18l6-8z","terra")+P("M62 32c6 2 8 12 4 18l-6-8z","terra")+L("M44 40h.01M52 40h.01M48 46v3"),
 "animaux:oiseau":P("M22 54c0-14 12-22 26-22 10 0 18 6 20 14l10 2-10 4c-2 12-12 18-24 18-12 0-22-6-22-16z","sky")+P("M34 52c8-2 16 2 18 10-10 2-16-2-18-10z","blue")+L("M60 44h.01"),
 "animaux:cheval":P("M24 76V52c0-10 8-16 18-16h10l14-12 4 10-8 8v34","ochre")+L("M30 76v6M60 76v6"),
 "animaux:lapin":P(rr(38,14,8,28,4),"paper")+P(rr(50,14,8,28,4),"paper")+P(c(48,50,14),"paper")+P("M30 82c0-14 8-22 18-22s18 8 18 22z","paper")+L("M44 48h.01M52 48h.01"),
 "animaux:poule":P("M26 60c0-16 12-28 26-28 6 0 8-8 14-8 4 0 6 4 4 8 8 6 8 18 2 28-6 10-18 14-28 12-10-2-18-4-18-12z","paper")+P("M64 24l4-6 4 6z","terra")+L("M64 32h.01M40 80v6M54 80v6"),
 "animaux:vache":P(rr(18,40,60,30,10),"paper")+P(c(36,52,6),"ink")+P(c(60,58,5),"ink")+L("M24 70v12M70 70v12M78 46l8-6"),
 "transport:vélo":P(c(28,62,14)+c(28,62,10),"ink")+P(c(68,62,14)+c(68,62,10),"ink")+L("M28 62l14-24h18l8 24M42 38l12 24h14M40 30h10"),
 "transport:voiture":P("M14 64v-10l10-4 10-14h28l12 14 8 4v10z","terra")+P(rr(36,40,24,10,2),"sky")+P(c(30,66,7),"ink")+P(c(66,66,7),"ink"),
 "transport:bus":P(rr(22,22,52,52,8),"ochre")+P(rr(28,28,40,20,3),"sky")+P(c(34,80,5),"ink")+P(c(62,80,5),"ink"),
 "transport:train":P(rr(26,18,44,56,10),"blue")+P(rr(32,26,32,18,3),"sky")+P(c(38,62,3),"ochre")+P(c(58,62,3),"ochre")+L("M30 74l-6 8M66 74l6 8"),
 "transport:avion":P("M14 52 82 30c6-2 8 6 2 8L58 50l-6 24-8 2 2-22-20 6-6 8-6-2z","sky"),
 "transport:bateau":P("M14 60h68l-10 16H24z","terra")+P("M46 20v36H22z","paper")+L("M46 20v40"),
 "voyage:valise":L("M40 30v-8h16v8")+P(rr(26,30,44,46,5),"terra")+L("M38 30v46M58 30v46"),
 "etudes:livre":P("M14 30c12-5 24-5 34 2 10-7 22-7 34-2v42c-12-5-24-5-34 2-10-7-22-7-34-2z","paper")+L("M48 32v42"),
 "etudes:stylo":G(35,48,48,P(rr(42,14,12,60,3),"blue")+P("M42 74h12l-6 12z","paper")),
 "etudes:crayon":G(35,48,48,P(rr(42,14,12,60,1),"ochre")+P("M42 74h12l-6 12z","skin")),
 "etudes:cahier":P(rr(26,16,44,64,3),"plum")+P(rr(34,30,28,12,2),"paper")+L("M30 22v52"),
 "tech:téléphone":P(rr(32,14,32,68,6),"ink")+P(rr(36,22,24,48,2),"sky"),
 "travail:ordinateur":P(rr(20,22,56,38,3),"blue")+P(rr(25,27,46,28,2),"sky")+P("M12 66h72l-6 8H18z","paper"),
 "vetements:chapeau":P("M14 62c0-6 14-10 34-10s34 4 34 10-14 8-34 8-34-2-34-8z","terra")+P("M30 56c0-18 6-26 18-26s18 8 18 26z","terra")+L("M30 50h36"),
 "vetements:chaussure":P("M14 62V44h18c4 8 14 10 24 10 10 0 22 2 26 8v6H14z","terra")+L("M14 62h68"),
 "vetements:chemise":P("M28 26l12-6c2 6 14 6 16 0l12 6 12 14-10 6-4-4v38H30V42l-4 4-10-6z","sky")+L("M48 26v52"),
 "vetements:lunettes":P(c(30,52,12)+c(30,52,8),"ink")+P(c(66,52,12)+c(66,52,8),"ink")+L("M42 52h12M18 50l-6-6M78 50l6-6"),
 "vetements:montre":P(rr(38,14,20,68,6),"ochre")+P(c(48,48,16),"paper")+L("M48 48v-9M48 48l6 4"),
 "vetements:robe":P("M38 20h20l-2 18 18 42H22l18-42z","plum")+L("M40 38h16"),
 "nature:soleil":P(c(48,48,16),"ochre")+L("M48 18v-6M48 84v-6M18 48h-6M84 48h-6M27 27l-4-4M69 69l4 4M27 69l-4 4M69 27l4-4"),
 "nature:lune":P("M60 20a28 28 0 1 0 16 46A24 24 0 0 1 60 20z","ochre"),
 "nature:étoile":P("m48 16 9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z","ochre"),
 "nature:arbre":P(rr(44,52,8,30,2),"terra")+P(c(48,40,22),"sage"),
 "nature:fleur":L("M48 52v30")+P(c(48,30,8),"terra")+P(c(36,40,8),"terra")+P(c(60,40,8),"terra")+P(c(41,54,8),"terra")+P(c(55,54,8),"terra")+P(c(48,43,6),"ochre")+P("M48 70c-8-2-12 2-14 8 8 2 12-2 14-8z","sage"),
 "climat:nuage":P("M26 66a14 14 0 0 1 4-27 19 19 0 0 1 36 4 12 12 0 0 1 4 23z","paper"),
 "climat:pluie":P("M26 54a14 14 0 0 1 4-27 19 19 0 0 1 36 4 12 12 0 0 1 4 23z","paper")+L("M36 64l-4 10M50 64l-4 10M64 64l-4 10"),
 "climat:neige":L("M48 16v64M20 32l56 32M76 32 20 64M42 20l6 6 6-6M42 76l6-6 6 6"),
 "corps:main":P("M28 56l-8-8a5 5 0 0 1 7-7l7 6","skin")+P(rr(30,22,8,32,4),"skin")+P(rr(40,16,8,36,4),"skin")+P(rr(50,18,8,34,4),"skin")+P(rr(60,26,7,28,3.5),"skin")+P("M28 48h40v12a18 18 0 0 1-18 18h-4a18 18 0 0 1-18-18z","skin"),
 "corps:œil":P("M12 48s14-20 36-20 36 20 36 20-14 20-36 20-36-20-36-20z","paper")+P(c(48,48,10),"blue")+P(c(48,48,4),"ink"),
 "corps:cœur":P("M48 78S16 58 16 38a16 16 0 0 1 32-6 16 16 0 0 1 32 6c0 20-32 40-32 40z","terra"),
 "corps:pied":P("M34 18h20v40c10 4 22 8 22 18v4H30z","skin"),
 "corps:nez":P("M48 18c2 16 14 32 14 44 0 8-6 12-14 12-6 0-10-2-12-6","skin"),
 "sports:ballon":P(c(48,48,26),"paper")+P("M48 38l9 7-3 11h-12l-3-11z","ink")+L("M48 38V22M57 45l13-5M54 56l7 11M42 56l-7 11M39 45l-13-5"),
 "achats:cadeau":P(rr(22,40,52,38,3),"terra")+P(rr(18,32,60,12,2),"terra")+P(rr(44,32,8,46,0),"ochre")+L("M48 32c-4-12-18-12-16-2M48 32c4-12 18-12 16-2")
};
const COLORS={rouge:"#C8372D",bleu:"#2F5DBA",vert:"#2F8A57",jaune:"#F2C230",noir:"#1B1F27",blanc:"#FFFFFF",gris:"#8C929C",marron:"#7A4B2A",rose:"#EE8FB0",violet:"#7B4FB0",orange:"#EE8A2E"};
for(const [k,v] of Object.entries(COLORS)) W["couleurs:"+k]=`<path d="M22 70c-4-18 6-40 26-44 18-4 30 8 28 22-1 8-9 9-12 14-3 6 2 10-2 14-8 8-36 10-40-6z" fill="${v}" transform="translate(2 2)" opacity=".35"/><path d="M22 70c-4-18 6-40 26-44 18-4 30 8 28 22-1 8-9 9-12 14-3 6 2 10-2 14-8 8-36 10-40-6z" fill="${v}" class="il-o" style="fill:${v}"/>`;
W["couleurs:cercle"]=P(c(48,48,26),"blue"); W["couleurs:carré"]=P(rr(22,22,52,52,2),"terra");
export function wordArt(id,label=""){ const d=W[id]; if(!d) return ""; return `<svg class="il il-word" viewBox="0 0 96 96" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}><rect width="96" height="96" rx="0" fill="var(--il-bg-word)"/>${d}</svg>`; }
export const hasWordArt=id=>!!W[id];
export const WORD_IDS=Object.keys(W);

/* ---------- escenas y viñetas de módulo ---------- */
const SPOT={
 verb:["ochre",P(rr(18,40,30,16,6),"blue")+L("M48 48h8M56 26v44M56 26h8M56 48h8M56 70h8")+P(rr(64,19,22,14,5),"ochre")+P(rr(64,41,22,14,5),"ochre")+P(rr(64,63,22,14,5),"ochre")],
 vocab:["blue",P(rr(30,24,40,50,5),"paper")+P(rr(24,30,40,50,5),"paper")+P("M44 70c-4-3-14-2-14 8 0 9 7 15 14 13 7 2 14-4 14-13 0-10-10-11-14-8z","terra")+L("M44 70c0-3 1-5 3-6")],
 gram:["plum",P(rr(20,52,26,26,4),"blue")+P(rr(50,52,26,26,4),"ochre")+P(rr(35,22,26,26,4),"plum")],
 read:["sage",P("M14 32c12-5 24-5 34 2 10-7 22-7 34-2v40c-12-5-24-5-34 2-10-7-22-7-34-2z","paper")+L("M48 34v40M22 44h18M22 52h18M56 44h18M56 52h12")],
 oral:["terra",L("M24 56V48a24 24 0 0 1 48 0v8")+P(rr(18,52,14,24,4),"blue")+P(rr(64,52,14,24,4),"blue")],
 conv:["sage",P("M16 24h40a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H32l-10 8 2-8h-8a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z","paper")+P("M44 46h36a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6h-6l2 8-10-8H44a6 6 0 0 1-6-6V52a6 6 0 0 1 6-6z","sky")],
 games:["ochre",G(-12,40,50,P(rr(20,30,40,40,8),"paper")+L("M30 40h.01M50 60h.01M40 50h.01"))+G(14,66,56,P(rr(52,42,28,28,6),"terra")+L("M60 50h.01M72 62h.01"))],
 review:["blue",L("M70 48a22 22 0 1 1-7-15.5")+L("M70 24v10H60")+P("M36 48l8 8 16-16","sage")],
 prog:["sage",P(c(48,50,28)+c(48,50,22),"terra")+P(c(48,50,18)+c(48,50,12),"ochre")+P(c(48,50,8)+c(48,50,3),"blue")],
 dico:["plum",P("M18 30c10-4 20-4 30 2 10-6 20-6 30-2v38c-10-4-20-4-30 2-10-6-20-6-30-2z","paper")+P(c(58,52,13)+c(58,52,8),"ink")+L("M67 61l12 12")],
 lock:["sky",P("M16 24h40a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H32l-10 8 2-8h-8a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z","paper")+P(rr(54,50,26,22,4),"ochre")+L("M60 50v-6a7 7 0 0 1 14 0v6")],
 done:["sage",P(c(48,50,26),"paper")+L("M36 50l9 9 17-18")+P("M16 82c8-10 20-10 26 0","sage")+P("M54 82c8-10 20-10 26 0","sage")]
};
export function spot(id,label=""){ const d=SPOT[id]||SPOT.vocab; return scene(d[0],d[1],{w:96,h:96,arch:true,label}); }
export const SPOT_IDS=Object.keys(SPOT);

/* Escena principal del inicio: el taller (ventana en arco, mesa, libro abierto, taza, planta) */
export function heroArt(){
 return `<svg class="il il-hero" viewBox="0 0 320 200" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><rect width="320" height="200" fill="var(--il-bg-blue)"/>
 ${P("M52 166V78a52 52 0 0 1 104 0v88z","sky")}${L("M104 26v140M52 112h104")}
 ${P(c(132,60,10),"ochre")}
 ${L("M14 166h292")}
 ${P(rr(232,122,32,44,5),"terra")}${P("M248 122c-14-8-18-26-10-36 8 8 12 22 10 36z","sage")}${P("M248 122c4-16 16-26 28-24-2 14-14 22-28 24z","sage")}${P("M248 122c-4-12-18-16-28-10 6 10 18 14 28 10z","sage")}
 ${P("M150 156c16-7 30-7 42 1 12-8 26-8 42-1v10c-16-6-30-6-42 1-12-7-26-7-42-1z","paper")}${L("M192 157v9")}
 ${P("M176 128h28v14a14 14 0 0 1-28 0z","blue")}${L("M204 132h4a6 6 0 0 1 0 12h-5M184 120c-3-4 3-6 0-10M196 120c-3-4 3-6 0-10")}
 ${ACC(290,18)}</svg>`;
}
/* Logotipo: A serif con acento agudo */
export const LOGO=`<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="var(--primary)"/><path d="M11.5 30 19 11h2l7.5 19M14.6 23h10.8" fill="none" stroke="var(--on-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 8.5l4.5-4" stroke="var(--accent-mark)" stroke-width="2.8" stroke-linecap="round"/></svg>`;
