/* Vocabulario esencial A1–B1, por categorías. Lista curada a mano (vocabulario cotidiano de alta frecuencia).
   Formato por línea: francés | español | género o categoría gramatical | nivel | ilustración | plural (o femenino del adjetivo) | ejemplo | error frecuente de hispanohablantes | femenino (personas)
   Género: m, f, mp/fp (solo plural), mH (h aspirada: sin elisión), adj, adv, prep, conj, expr, num.
   Las ilustraciones son emojis del sistema (sin problemas de licencia). La pronunciación usa la voz francesa del dispositivo.
   Pendiente: transcripción IPA verificada por palabra (no se inventa: se agregará desde una fuente fonética). */
export const CATEGORIES = [
 ["famille","Familia y relaciones","👪"],["corps","Cuerpo humano","🖐️"],["sante","Salud","🩺"],["aliments","Alimentos y bebidas","🥖"],
 ["fruits","Frutas y verduras","🍎"],["cuisine","Cocina","🍳"],["maison","Casa y muebles","🏠"],["vetements","Ropa y accesorios","👕"],
 ["couleurs","Colores y formas","🎨"],["animaux","Animales","🐾"],["nature","Naturaleza","🌳"],["climat","Clima","🌦️"],
 ["ville","Ciudad","🏙️"],["transport","Transporte","🚆"],["voyage","Viajes","🧳"],["pays","Países y nacionalidades","🌍"],
 ["metiers","Profesiones","🧑‍💼"],["travail","Trabajo y oficina","💼"],["etudes","Estudios","🎓"],["sports","Deportes","⚽"],
 ["tech","Tecnología","💻"],["argent","Economía y dinero","💶"],["achats","Compras","🛒"],["emotions","Emociones","😊"],
 ["personnalite","Personalidad y descripción","🙂"],["routine","Rutinas diarias","⏰"],["temps","Tiempo y fechas","📅"],["nombres","Números","🔢"],
 ["adjectifs","Adjetivos frecuentes","✨"],["adverbes","Adverbios","⏩"],["prepositions","Preposiciones","📍"],["connecteurs","Conectores","🔗"],
 ["idiomes","Expresiones idiomáticas","💬"],["quotidien","Expresiones cotidianas","👋"]
];
const RAW = {
famille:`père|padre|m|A1|👨||Mon père travaille à Lyon.
mère|madre|f|A1|👩||Ma mère s'appelle Ana.
parents|padres|mp|A1|👨‍👩‍👧
frère|hermano|m|A1|👦||J'ai deux frères.
sœur|hermana|f|A1|👧
fils|hijo|m|A1||fils
fille|hija, chica|f|A1|👧
enfant|niño/a, hijo/a|m|A1|🧒||Ils ont trois enfants.||enfant
grand-père|abuelo|m|A1|👴|grands-pères
grand-mère|abuela|f|A1|👵|grands-mères
mari|marido|m|A1
femme|mujer, esposa|f|A1|👩||||Se pronuncia [fam].
oncle|tío|m|A1
tante|tía|f|A1
cousin|primo|m|A1||||cousine
ami|amigo|m|A1|🤝||C'est mon ami Paul.||amie
copain|amigo, novio|m|A2||||copine
voisin|vecino|m|A2|🏘️|||voisine
bébé|bebé|m|A1|👶
couple|pareja|m|A2|💑
famille|familia|f|A1|👪`,
corps:`tête|cabeza|f|A1|🙂||J'ai mal à la tête.
œil|ojo|m|A1|👁️|yeux||Plural irregular: un œil, des yeux.
bouche|boca|f|A1|👄
nez|nariz|m|A1|👃|nez||Masculino en francés: le nez.
oreille|oreja|f|A1|👂
main|mano|f|A1|✋
bras|brazo|m|A1|💪|bras
jambe|pierna|f|A1|🦵
pied|pie|m|A1|🦶||Je vais au travail à pied.
dos|espalda|m|A1||dos|J'ai mal au dos.|Masculino: le dos (la espalda).
cœur|corazón|m|A2|❤️
dent|diente|f|A1|🦷||Je me brosse les dents.|Femenino en francés: la dent.
cheveux|pelo|mp|A1|💇||Elle a les cheveux longs.|En plural: les cheveux.
ventre|panza|m|A2
doigt|dedo|m|A2|☝️`,
sante:`médecin|médico/a|m|A1|🧑‍⚕️||Je vais chez le médecin.
hôpital|hospital|m|A1|🏥|hôpitaux
pharmacie|farmacia|f|A1|💊
médicament|medicamento|m|A2|💊
fièvre|fiebre|f|A2|🤒
rhume|resfrío|m|A2|🤧
douleur|dolor|f|A2|||Femenino: la douleur.
malade|enfermo|adj|A1|🤒|malade|Je suis malade.
santé|salud|f|A2||à ta santé !
rendez-vous|turno, cita|m|A1|📅|rendez-vous|J'ai rendez-vous chez le dentiste.`,
aliments:`pain|pan|m|A1|🍞||Je voudrais du pain.
fromage|queso|m|A1|🧀
viande|carne|f|A1|🥩
poisson|pescado, pez|m|A1|🐟
poulet|pollo|m|A1|🍗
œuf|huevo|m|A1|🥚
lait|leche|m|A1|🥛||Je bois du lait.|Masculino: le lait.
eau|agua|f|A1|💧|eaux|Une bouteille d'eau, s'il vous plaît.
vin|vino|m|A1|🍷
bière|cerveza|f|A1|🍺
café|café|m|A1|☕||Un café, s'il vous plaît.
thé|té|m|A1|🍵
sucre|azúcar|m|A1
sel|sal|m|A2|🧂||Tu peux me passer le sel ?|Masculino: le sel.
beurre|manteca|m|A1|🧈
riz|arroz|m|A1|🍚|riz
pâtes|fideos, pasta|fp|A1|🍝
gâteau|torta|m|A1|🍰|gâteaux
chocolat|chocolate|m|A1|🍫
jus|jugo|m|A1|🧃|jus
repas|comida (momento)|m|A2|🍽️|repas
petit-déjeuner|desayuno|m|A1|🥐|petits-déjeuners
déjeuner|almuerzo|m|A1|🍽️
dîner|cena|m|A1|🍽️
soupe|sopa|f|A1|🍲
sandwich|sándwich|m|A1|🥪|sandwichs`,
fruits:`pomme|manzana|f|A1|🍎||Je mange une pomme.
poire|pera|f|A1|🍐
banane|banana|f|A1|🍌
orange|naranja|f|A1|🍊
fraise|frutilla|f|A1|🍓
raisin|uva|m|A1|🍇|||Masculino: le raisin.
citron|limón|m|A1|🍋
pêche|durazno|f|A2|🍑
cerise|cereza|f|A2|🍒
tomate|tomate|f|A1|🍅|||Femenino: la tomate.
pomme de terre|papa|f|A1|🥔|pommes de terre
carotte|zanahoria|f|A1|🥕
salade|lechuga, ensalada|f|A1|🥗
oignon|cebolla|m|A2|🧅|||Masculino: l'oignon (un oignon).
haricot|poroto|mH|A2|🫘|||H aspirada: le haricot, sin elisión.
champignon|hongo|m|A2|🍄
légume|verdura|m|A1|🥦||Il faut manger des légumes.|Masculino: le légume.
fruit|fruta|m|A1|🍉|||Masculino: le fruit.`,
cuisine:`cuisine|cocina|f|A1|🍳
assiette|plato (vajilla)|f|A2|🍽️
verre|vaso|m|A1|🥛||Un verre d'eau.
tasse|taza|f|A1|☕
couteau|cuchillo|m|A2|🔪|couteaux
fourchette|tenedor|f|A2|🍴
cuillère|cuchara|f|A2|🥄
casserole|olla|f|A2|🍲
four|horno|m|A2
recette|receta|f|A2|📜
frigo|heladera|m|A2|🧊`,
maison:`maison|casa|f|A1|🏠||J'habite dans une maison.
appartement|departamento|m|A1|🏢
chambre|habitación, dormitorio|f|A1|🛏️
salon|living|m|A1|🛋️
salle de bains|baño|f|A1|🛁|salles de bains
toilettes|inodoro, baño|fp|A1|🚽
porte|puerta|f|A1|🚪
fenêtre|ventana|f|A1|🪟
table|mesa|f|A1
chaise|silla|f|A1|🪑
lit|cama|m|A1|🛏️|||Masculino: le lit.
canapé|sofá|m|A2|🛋️
armoire|ropero|f|A2
clé|llave|f|A1|🔑
étage|piso (nivel)|m|A2||J'habite au troisième étage.
jardin|jardín|m|A1|🌳
loyer|alquiler|m|A2|💶`,
vetements:`vêtement|prenda de ropa|m|A1|👕
chemise|camisa|f|A1|👔
pantalon|pantalón|m|A1|👖||Un pantalon (en singular).
robe|vestido|f|A1|👗
jupe|pollera|f|A1
chaussure|zapato|f|A1|👞|||Femenino: la chaussure.
manteau|tapado, abrigo|m|A1|🧥|manteaux
veste|saco, campera|f|A1|🧥
pull|pulóver|m|A1
chapeau|sombrero|m|A1|🎩|chapeaux
sac|cartera, bolso|m|A1|👜
lunettes|anteojos|fp|A2|👓
écharpe|bufanda|f|A2|🧣
montre|reloj (de pulsera)|f|A2|⌚`,
couleurs:`rouge|rojo|adj|A1|🔴|rouge
bleu|azul|adj|A1|🔵|bleue
vert|verde|adj|A1|🟢|verte
jaune|amarillo|adj|A1|🟡|jaune
noir|negro|adj|A1|⚫|noire
blanc|blanco|adj|A1|⚪|blanche|||Femenino irregular: blanche.
gris|gris|adj|A1|🩶|grise
marron|marrón|adj|A1|🟤|marron|||Invariable: des chaussures marron.
rose|rosa|adj|A1|🌸|rose
violet|violeta|adj|A1|🟣|violette
orange|naranja (color)|adj|A1|🟠|orange|||Invariable: des pulls orange.
cercle|círculo|m|A2|⭕
carré|cuadrado|m|A2|⬛`,
animaux:`chien|perro|m|A1|🐶||J'ai un chien.
chat|gato|m|A1|🐱
oiseau|pájaro|m|A1|🐦|oiseaux
cheval|caballo|m|A1|🐴|chevaux
vache|vaca|f|A1|🐄
cochon|cerdo|m|A2|🐷
mouton|oveja|m|A2|🐑
lapin|conejo|m|A1|🐰
souris|ratón|f|A2|🐭|souris||Femenino: la souris.
poule|gallina|f|A2|🐔
lion|león|m|A1|🦁
ours|oso|m|A2|🐻|ours
animal|animal|m|A1|🐾|animaux`,
nature:`arbre|árbol|m|A1|🌳
fleur|flor|f|A1|🌸
mer|mar|f|A1|🌊||On va à la mer.|Femenino: la mer.
montagne|montaña|f|A1|⛰️
plage|playa|f|A1|🏖️
rivière|río|f|A2|🏞️
lac|lago|m|A2|🏞️
forêt|bosque|f|A2|🌲|||Femenino: la forêt.
campagne|campo|f|A2|🌾
ciel|cielo|m|A1|🌌|cieux
soleil|sol|m|A1|☀️
lune|luna|f|A1|🌙
étoile|estrella|f|A2|⭐`,
climat:`temps|tiempo (clima o duración)|m|A1|⏳|temps|Quel temps fait-il ?
pluie|lluvia|f|A1|🌧️
neige|nieve|f|A1|❄️
vent|viento|m|A1|💨
nuage|nube|m|A1|☁️|||Masculino: le nuage.
orage|tormenta|m|A2|⛈️|||Masculino: l'orage (un orage).
chaleur|calor|f|A2|🥵|||Femenino: la chaleur.
froid|frío|m|A1|🥶||J'ai froid.
saison|estación (del año)|f|A1
printemps|primavera|m|A1|🌷|printemps|au printemps
été|verano|m|A1|🌞||en été
automne|otoño|m|A1|🍂||en automne
hiver|invierno|m|A1|⛄||en hiver
il fait beau|hace buen tiempo|expr|A1|🌤️`,
ville:`ville|ciudad|f|A1|🏙️
rue|calle|f|A1
place|plaza, lugar|f|A1
quartier|barrio|m|A2
magasin|negocio|m|A1|🏬
boulangerie|panadería|f|A1|🥖
banque|banco|f|A1|🏦|||Femenino: la banque.
poste|correo|f|A2|📮
mairie|municipalidad|f|A2
musée|museo|m|A1|🏛️|||Masculino aunque termina en -ée: le musée.
église|iglesia|f|A2|⛪
parc|parque|m|A1|🌳
pont|puente|m|A2|🌉|||Masculino: le pont.
immeuble|edificio|m|A2|🏢
marché|mercado|m|A1|🧺
restaurant|restaurante|m|A1|🍴
cinéma|cine|m|A1|🎬
école|escuela|f|A1|🏫`,
transport:`voiture|auto|f|A1|🚗||Je vais au travail en voiture.
bus|colectivo|m|A1|🚌|bus
train|tren|m|A1|🚆
métro|subte|m|A1|🚇
avion|avión|m|A1|✈️
vélo|bicicleta|m|A1|🚲||Je vais à vélo.|Masculino: le vélo.
bateau|barco|m|A1|⛴️|bateaux
taxi|taxi|m|A1|🚕
gare|estación de tren|f|A1|🚉
aéroport|aeropuerto|m|A1|🛫
billet|boleto|m|A1|🎫
arrêt|parada|m|A2|🚏`,
voyage:`voyage|viaje|m|A1|🧳|||Masculino: le voyage.
valise|valija|f|A1|🧳
passeport|pasaporte|m|A1|🛂
hôtel|hotel|m|A1|🏨
réservation|reserva|f|A2
vacances|vacaciones|fp|A1|🏝️||On part en vacances.
touriste|turista|m|A1|📸|||touriste
carte|mapa, tarjeta, carta|f|A1|🗺️
plan|plano|m|A2|🗺️
séjour|estadía|m|A2
étranger|extranjero (el exterior)|m|A2|🌐||Je travaille à l'étranger.`,
pays:`France|Francia|f|A1|🇫🇷||Je vais en France.
Espagne|España|f|A1|🇪🇸
Argentine|Argentina|f|A1|🇦🇷||J'habite en Argentine.
Italie|Italia|f|A1|🇮🇹
Allemagne|Alemania|f|A1|🇩🇪
Angleterre|Inglaterra|f|A1|🇬🇧
Canada|Canadá|m|A1|🇨🇦||Il vit au Canada.
Brésil|Brasil|m|A1|🇧🇷
États-Unis|Estados Unidos|mp|A1|🇺🇸||aux États-Unis
Mexique|México|m|A1|🇲🇽||au Mexique|Masculino aunque termina en -e: le Mexique.
français|francés|adj|A1|🇫🇷|française
argentin|argentino|adj|A1|🇦🇷|argentine
espagnol|español|adj|A1|🇪🇸|espagnole
italien|italiano|adj|A1|🇮🇹|italienne
anglais|inglés|adj|A1|🇬🇧|anglaise
allemand|alemán|adj|A1|🇩🇪|allemande`,
metiers:`professeur|profesor/a|m|A1|🧑‍🏫|||professeure
étudiant|estudiante|m|A1|🧑‍🎓|||étudiante
infirmier|enfermero|m|A2|🧑‍⚕️|||infirmière
avocat|abogado|m|A2|⚖️|||avocate
ingénieur|ingeniero/a|m|A2|👷|||ingénieure
serveur|mozo|m|A1|🧑‍🍳|||serveuse
vendeur|vendedor|m|A1|🛍️|||vendeuse
cuisinier|cocinero|m|A2|🧑‍🍳|||cuisinière
boulanger|panadero|m|A2|🥖|||boulangère
acteur|actor|m|A2|🎭|||actrice
journaliste|periodista|m|A2|📰|||journaliste
policier|policía|m|A2|👮|||policière
dentiste|dentista|m|A2|🦷|||dentiste
métier|oficio, profesión|m|A2|🧰`,
travail:`travail|trabajo|m|A1|💼|travaux
bureau|oficina, escritorio|m|A1|🏢|bureaux
entreprise|empresa|f|A2|🏭
réunion|reunión|f|A2|👥
collègue|colega|m|A2|🤝|||collègue
patron|jefe|m|A2|🧑‍💼|||patronne
salaire|sueldo|m|A2|💶|||Masculino: le salaire.
ordinateur|computadora|m|A1|💻|||Masculino: l'ordinateur.
stage|pasantía|m|A2|📋
emploi|empleo|m|A2
CV|currículum|m|A2|📄|CV
entretien|entrevista|m|A2|🗣️||un entretien d'embauche|Masculino: un entretien.`,
etudes:`université|universidad|f|A1|🎓
cours|clase, curso|m|A1|📚|cours
examen|examen|m|A1|📝
livre|libro|m|A1|📖
cahier|cuaderno|m|A1|📓
stylo|birome|m|A1|🖊️
crayon|lápiz|m|A1|✏️
devoirs|tarea|mp|A1|📒
question|pregunta|f|A1|❓
réponse|respuesta|f|A1|💡
exercice|ejercicio|m|A1|✍️
diplôme|título|m|A2|🎓`,
sports:`sport|deporte|m|A1|🏅||Je fais du sport.
football|fútbol|m|A1|⚽||Il joue au football.
tennis|tenis|m|A1|🎾|tennis
natation|natación|f|A1|🏊||Je fais de la natation.
course|carrera|f|A2|🏃
équipe|equipo|f|A2|👥|||Femenino: l'équipe (une équipe).
match|partido|m|A1|🏟️|matchs
ballon|pelota|m|A1|⚽
randonnée|caminata, senderismo|f|A2|🥾
ski|esquí|m|A1|⛷️`,
tech:`téléphone|teléfono|m|A1|☎️
portable|celular|m|A1|📱
écran|pantalla|m|A2|🖥️
clavier|teclado|m|A2|⌨️
internet|internet|m|A1|🌐
site|sitio web|m|A2|🌐
application|aplicación|f|A2|📲
mot de passe|contraseña|m|A2|🔑|mots de passe
message|mensaje|m|A1|💬|||Masculino: le message.
courriel|correo electrónico|m|A2|📧
réseau social|red social|m|A2|📱|réseaux sociaux`,
argent:`argent|dinero, plata|m|A1|💰||Je n'ai pas d'argent.
euro|euro|m|A1|💶
prix|precio|m|A1|🏷️|prix
carte bancaire|tarjeta bancaria|f|A2|💳|cartes bancaires
monnaie|cambio, moneda|f|A2|🪙
cher|caro|adj|A1|💸|chère
bon marché|barato|adj|A2|🏷️|bon marché
facture|factura|f|A2|🧾`,
achats:`courses|compras (del súper)|fp|A1|🛒||Je fais les courses.
supermarché|supermercado|m|A1|🛒
client|cliente|m|A2|🧍|||cliente
caisse|caja|f|A2|🧾
taille|talle|f|A2|📏
pointure|número de calzado|f|A2|👟
soldes|liquidación|mp|A2|🏷️
cadeau|regalo|m|A1|🎁|cadeaux
kilo|kilo|m|A1|⚖️||un kilo de pommes`,
emotions:`content|contento|adj|A1|😊|contente
triste|triste|adj|A1|😢|triste
fatigué|cansado|adj|A1|😴|fatiguée
heureux|feliz|adj|A1|😄|heureuse
fâché|enojado|adj|A2|😠|fâchée
inquiet|preocupado|adj|A2|😟|inquiète
surpris|sorprendido|adj|A2|😮|surprise
peur|miedo|f|A1|😨||J'ai peur des chiens.|Femenino y con avoir: avoir peur.
joie|alegría|f|A2|😃
amour|amor|m|A1|❤️
colère|enojo|f|A2|😡`,
personnalite:`gentil|amable|adj|A1|😇|gentille
sympathique|simpático|adj|A1|🙂|sympathique
timide|tímido|adj|A1|😳|timide
drôle|gracioso|adj|A1|😂|drôle
sérieux|serio|adj|A1|😐|sérieuse
paresseux|vago|adj|A2|🦥|paresseuse
généreux|generoso|adj|A2|🎁|généreuse
curieux|curioso|adj|A2|🧐|curieuse
intelligent|inteligente|adj|A1|🧠|intelligente
patient|paciente|adj|A2|⏳|patiente
beau|lindo|adj|A1|✨|belle||Delante de vocal: un bel homme.
grand|alto, grande|adj|A1|🦒|grande
petit|bajo, chico|adj|A1|🐁|petite
jeune|joven|adj|A1|🧒|jeune
vieux|viejo|adj|A1|👴|vieille||Delante de vocal: un vieil ami.`,
routine:`réveil|despertador|m|A1|⏰
douche|ducha|f|A1|🚿||Je prends une douche.
matin|mañana (parte del día)|m|A1|🌅||le matin
après-midi|tarde|m|A1|🌇|après-midi
soir|noche (temprano), tarde|m|A1|🌆||ce soir
nuit|noche|f|A1|🌙||Bonne nuit !
week-end|fin de semana|m|A1|🗓️|week-ends
d'habitude|normalmente|adv|A1|🔁
tous les jours|todos los días|expr|A1|📆`,
temps:`jour|día|m|A1|📅
semaine|semana|f|A1|🗓️
mois|mes|m|A1|📅|mois
an|año|m|A1|📆||J'ai 30 ans.
année|año (en su duración)|f|A1|📆||Bonne année !
heure|hora|f|A1|🕐||Il est quelle heure ?
minute|minuto|f|A1|⏱️|||Femenino: la minute.
lundi|lunes|m|A1
mardi|martes|m|A1
mercredi|miércoles|m|A1
jeudi|jueves|m|A1
vendredi|viernes|m|A1
samedi|sábado|m|A1
dimanche|domingo|m|A1
janvier|enero|m|A1
hier|ayer|adv|A1|⬅️
aujourd'hui|hoy|adv|A1|📍
demain|mañana (el día siguiente)|adv|A1|➡️
maintenant|ahora|adv|A1|⏱️
date|fecha|f|A2|📅`,
nombres:`un|uno|num|A1|1️⃣
deux|dos|num|A1|2️⃣
trois|tres|num|A1|3️⃣
quatre|cuatro|num|A1|4️⃣
cinq|cinco|num|A1|5️⃣
six|seis|num|A1|6️⃣
sept|siete|num|A1|7️⃣
huit|ocho|num|A1|8️⃣
neuf|nueve|num|A1|9️⃣
dix|diez|num|A1|🔟
onze|once|num|A1
douze|doce|num|A1
vingt|veinte|num|A1
trente|treinta|num|A1
cinquante|cincuenta|num|A1
soixante-dix|setenta|num|A1||||60 + 10 (en Bélgica y Suiza: septante).
quatre-vingts|ochenta|num|A1||||4 × 20.
quatre-vingt-dix|noventa|num|A1||||4 × 20 + 10.
cent|cien|num|A1|💯
mille|mil|num|A1
premier|primero|adj|A1|🥇|première`,
adjectifs:`bon|bueno|adj|A1|👍|bonne
mauvais|malo|adj|A1|👎|mauvaise
nouveau|nuevo|adj|A1|🆕|nouvelle||Delante de vocal: un nouvel ami.
facile|fácil|adj|A1|✅|facile
difficile|difícil|adj|A1|🧗|difficile
important|importante|adj|A2|❗|importante
long|largo|adj|A1|📏|longue
court|corto|adj|A1|✂️|courte
chaud|caliente|adj|A1|🔥|chaude
froid|frío|adj|A1|🧊|froide
plein|lleno|adj|A2|🈵|pleine
vide|vacío|adj|A2|🫙|vide
prêt|listo|adj|A2|✅|prête
libre|libre|adj|A1|🕊️|libre
occupé|ocupado|adj|A1|⛔|occupée`,
adverbes:`très|muy|adv|A1
beaucoup|mucho|adv|A1||J'aime beaucoup le cinéma.|Nunca «très beaucoup».
peu|poco|adv|A1
trop|demasiado|adv|A1
bien|bien|adv|A1
mal|mal|adv|A1
souvent|a menudo|adv|A1
toujours|siempre, todavía|adv|A1
jamais|nunca|adv|A1||Je ne mange jamais de viande.
parfois|a veces|adv|A1
déjà|ya|adv|A1
encore|todavía, otra vez|adv|A2
vite|rápido|adv|A1
ensemble|juntos|adv|A1
ici|acá|adv|A1
là-bas|allá|adv|A1
aussi|también|adv|A1
vraiment|realmente|adv|A2
peut-être|quizás|adv|A1
tard|tarde|adv|A1
tôt|temprano|adv|A1`,
prepositions:`à|a, en|prep|A1||Je vais à Paris.|à + le = au, à + les = aux.
de|de|prep|A1||Je viens de Lyon.|de + le = du, de + les = des.
en|en|prep|A1||en France, en voiture, en été
dans|en, dentro de|prep|A1||dans la boîte
sur|sobre|prep|A1
sous|debajo de|prep|A1
avec|con|prep|A1
sans|sin|prep|A1
pour|para|prep|A1
chez|en casa de|prep|A1||Je suis chez moi.
entre|entre|prep|A1
devant|delante de|prep|A1
derrière|detrás de|prep|A1
à côté de|al lado de|prep|A1
près de|cerca de|prep|A1
loin de|lejos de|prep|A1
pendant|durante|prep|A2
depuis|desde, desde hace|prep|A1||J'habite ici depuis deux ans.
avant|antes|prep|A1
après|después|prep|A1
vers|hacia, a eso de|prep|A2||vers 8 heures`,
connecteurs:`et|y|conj|A1
mais|pero|conj|A1
ou|o|conj|A1|||Sin acento; où (con acento) = donde.
donc|entonces, por lo tanto|conj|A2
parce que|porque|conj|A1
car|ya que|conj|A2
alors|entonces|adv|A1
puis|luego|adv|A1
ensuite|después|adv|A1
enfin|finalmente|adv|A1
d'abord|primero|adv|A1
pourtant|sin embargo|adv|B1
cependant|sin embargo|adv|B1
quand|cuando|conj|A1
si|si|conj|A1
comme|como|conj|A2
pour que|para que (+ subjonctif)|conj|B1
bien que|aunque (+ subjonctif)|conj|B1`,
idiomes:`avoir le cafard|estar bajoneado|expr|B1|🪳
coûter les yeux de la tête|costar un ojo de la cara|expr|B1|💸
poser un lapin|dejar plantado|expr|B1|🐰
avoir un coup de foudre|enamorarse a primera vista|expr|B1|⚡
tomber dans les pommes|desmayarse|expr|B1|🍎
avoir la flemme|tener fiaca|expr|B1|🦥
c'est la vie|así es la vida|expr|A2|🤷
quand les poules auront des dents|cuando las vacas vuelen|expr|B2|🐔`,
quotidien:`bonjour|buen día, hola|expr|A1|👋
bonsoir|buenas noches (al llegar)|expr|A1|🌆
salut|hola, chau (informal)|expr|A1|✌️
au revoir|adiós|expr|A1|👋
merci|gracias|expr|A1|🙏
s'il vous plaît|por favor (usted / ustedes)|expr|A1|🙏
s'il te plaît|por favor (vos)|expr|A1|🙏
excusez-moi|disculpe|expr|A1|🙋
pardon|perdón|expr|A1|😅
de rien|de nada|expr|A1|😊
ça va ?|¿todo bien?|expr|A1|🙂
d'accord|de acuerdo|expr|A1|👌
à bientôt|hasta pronto|expr|A1|👋
bon appétit|buen provecho|expr|A1|🍽️
enchanté|encantado/a|expr|A1|🤝
je ne sais pas|no sé|expr|A1|🤷
il y a|hay|expr|A1|📍||Il y a un café ici.`
};

const VOW=/^[aeiouyàâäéèêëîïôöûùüœh]/i;
const POS={m:"sustantivo",f:"sustantivo",mp:"sustantivo (plural)",fp:"sustantivo (plural)",mH:"sustantivo",adj:"adjetivo",adv:"adverbio",prep:"preposición",conj:"conector",expr:"expresión",num:"número"};
export function plural(fr,given){
 if(given) return given;
 if(/[sxz]$/.test(fr)) return fr;
 if(/(eau|au|eu)$/.test(fr)&&!/(pneu|bleu)$/.test(fr)) return fr+"x";
 if(/al$/.test(fr)&&!/(bal|festival|carnaval)$/.test(fr)) return fr.slice(0,-2)+"aux";
 return fr+"s";
}
const PROPER=/^[A-ZÉ]/;
export const WORDS = Object.entries(RAW).flatMap(([cat,txt])=>txt.trim().split("\n").map(l=>{
 const [fr,es,g,lvl,img="",pl="",ex="",err="",fem=""]=l.split("|");
 const noun=/^(m|f|mp|fp|mH)$/.test(g), gender=noun?g[0]:"", plOnly=/p$/.test(g), H=g==="mH";
 const w={id:cat+":"+fr,fr,es,cat,lvl,img,pos:POS[g]||g,g:gender,ex,err,src:"core"};
 if(noun){
  w.def = plOnly?"les":(VOW.test(fr)&&!H?"l'":gender==="m"?"le":"la");
  w.indef = plOnly?"des":gender==="m"?"un":"une";
  if(PROPER.test(fr)) w.indef="";
  w.plural = plOnly||PROPER.test(fr)?null:plural(fr,pl);
  if(fem) w.fem=fem;
 } else if(g==="adj"){ w.fem=pl||fr; }
 return w;
}));
export const withArticle = w => w.def? (w.def==="l'"?"l'"+w.fr:w.def+" "+w.fr) : w.fr;
