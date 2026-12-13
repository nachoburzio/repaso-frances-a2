/* Textos de lectura, dictados, frases en contexto y situaciones de conversación (escritos para esta app). */
export const READINGS=[
 {id:"r1",lvl:"A1",type:"Diálogo",title:"Au café",
  text:"— Bonjour ! Qu'est-ce que vous prenez ?\n— Bonjour. Je voudrais un café et un croissant, s'il vous plaît.\n— Avec du lait ?\n— Non, merci. Je bois mon café noir.\n— Très bien. Et pour vous, madame ?\n— Pour moi, un thé et une tartine avec du beurre.\n— Ça fait huit euros cinquante.\n— Voilà. Merci beaucoup !",
  q:[{q:"¿Qué pide el hombre?",o:["Un café y un croissant","Un té y una tostada","Un café con leche"],a:0},{q:"¿Cómo toma el café?",o:["Con leche","Negro","Con azúcar"],a:1},{q:"¿Cuánto pagan?",o:["8,50 €","5,80 €","18,50 €"],a:0}]},
 {id:"r2",lvl:"A1",type:"Texto corto",title:"La journée de Léa",
  text:"Léa a vingt-huit ans. Elle habite à Lyon avec son chat, Moustache. Elle est infirmière à l'hôpital. Le matin, elle se lève à six heures, elle prend une douche et elle boit un café. Elle va au travail à vélo. Le soir, elle rentre vers sept heures. Elle prépare le dîner et elle lit un livre. Le week-end, elle fait de la randonnée à la montagne avec ses amis.",
  q:[{q:"¿En qué trabaja Léa?",o:["Es profesora","Es enfermera","Es médica"],a:1},{q:"¿Cómo va al trabajo?",o:["En bicicleta","En colectivo","A pie"],a:0},{q:"¿Qué hace el fin de semana?",o:["Va al cine","Hace senderismo","Trabaja"],a:1}]},
 {id:"r3",lvl:"A2",type:"Correo",title:"Un message de Tom",
  text:"Salut Julie,\nJe suis enfin arrivé à Montréal ! Le voyage a été long, mais tout s'est bien passé. Quand je suis sorti de l'aéroport, il neigeait et il faisait très froid. Heureusement, ma cousine m'attendait avec une veste chaude. Hier, nous avons visité la vieille ville et nous avons mangé une poutine. C'était délicieux ! La semaine prochaine, je commencerai mon stage dans une entreprise de jeux vidéo. J'ai un peu peur, mais je suis très content.\nÉcris-moi vite !\nTom",
  q:[{q:"¿Qué tiempo hacía cuando Tom salió del aeropuerto?",o:["Hacía calor","Nevaba y hacía frío","Llovía"],a:1},{q:"¿Qué hicieron ayer?",o:["Visitaron la ciudad vieja","Fueron a esquiar","Trabajaron"],a:0},{q:"¿Qué va a hacer la semana próxima?",o:["Volver a Francia","Empezar una pasantía","Visitar a su prima"],a:1}]},
 {id:"r4",lvl:"A2",type:"Historia",title:"Quand j'étais petite",
  text:"Quand j'étais petite, j'habitais dans un petit village à la campagne. Ma grand-mère avait une grande maison avec un jardin. Tous les étés, nous allions chez elle avec mes cousins. Nous jouions dans le jardin toute la journée et le soir, elle nous racontait des histoires. Un jour, nous avons trouvé un petit chien dans la forêt. Il avait faim et il était très fatigué. Ma grand-mère a décidé de le garder. Il s'appelait Filou et il est resté avec nous pendant quinze ans.",
  q:[{q:"¿Dónde vivía la narradora?",o:["En una gran ciudad","En un pueblo en el campo","En la montaña"],a:1},{q:"¿Qué hacía la abuela por la noche?",o:["Contaba historias","Cocinaba tortas","Miraba la tele"],a:0},{q:"¿Por qué se usa passé composé en «nous avons trouvé»?",o:["Es una descripción","Es una costumbre","Es una acción puntual en el relato"],a:2}]},
 {id:"r5",lvl:"B1",type:"Noticia adaptada",title:"Les Français et le vélo",
  text:"De plus en plus de Français utilisent le vélo pour aller au travail. Dans les grandes villes, le nombre de pistes cyclables a beaucoup augmenté ces dernières années. Selon les mairies, ce moyen de transport permet de réduire la pollution et les embouteillages. Pourtant, certains habitants pensent que les pistes ne sont pas assez sûres. Il faudrait, disent-ils, que les villes investissent davantage pour que tout le monde puisse circuler sans danger.",
  q:[{q:"¿Qué aumentó en las grandes ciudades?",o:["El número de autos","El número de ciclovías","La contaminación"],a:1},{q:"¿Qué critican algunos habitantes?",o:["Que las ciclovías no son seguras","Que hay demasiadas bicicletas","Que el transporte es caro"],a:0},{q:"«pour que tout le monde puisse»: ¿qué modo es «puisse»?",o:["Indicativo","Subjuntivo","Condicional"],a:1}]}
];
export const DICTATIONS=[
 ["A1","Je m'appelle Paul et j'habite à Paris."],["A1","Nous avons deux enfants."],["A1","Il fait beau aujourd'hui."],["A1","Je voudrais un café, s'il vous plaît."],
 ["A1","Elle prend le métro tous les matins."],["A1","Tu as quel âge ?"],["A1","Ils sont en vacances en Italie."],["A1","Le musée ouvre à neuf heures."],
 ["A2","Hier, nous sommes allés au cinéma."],["A2","Quand j'étais petit, je jouais au foot."],["A2","Je vais partir demain matin."],["A2","Elle vient de finir ses devoirs."],
 ["A2","Si tu veux, on peut manger ensemble."],["A2","J'aimerais visiter le Canada."],["A2","Il faisait froid et il neigeait."],["A2","Nous nous sommes levés très tôt."],
 ["B1","Il faut que tu viennes avec nous."],["B1","Si j'avais le temps, je voyagerais plus."],["B1","Quand tu auras fini, appelle-moi."],["B1","Je ne pense pas qu'il soit là."]
];
/* Pares mínimos para entrenar el oído */
export const MINIMAL=[
 {id:"u-ou",title:"u [y] / ou [u]",pairs:[["tu","tout"],["vu","vous"],["rue","roue"],["dessus","dessous"],["pu","pou"],["lu","loup"]]},
 {id:"e-é-è",title:"e [ə] / é [e] / è [ɛ]",pairs:[["le","les"],["de","des"],["je parle","j'ai parlé"],["parlé","parlais"],["ces","ce"],["fée","fait"]]},
 {id:"nasales",title:"Vocales nasales",pairs:[["vent","vin"],["bon","banc"],["lent","long"],["pain","pont"],["blanc","blond"],["cinq","cent"]]},
 {id:"finales",title:"Letras finales mudas",pairs:[["il parle","ils parlent"],["petit","petite"],["grand","grande"],["vert","verte"],["il finit","ils finissent"],["il vend","ils vendent"]]}
];
/* Frases en contexto para los verbos: [frase con ___, infinitivo, tiempo, persona, pista] */
export const CONTEXT=[
 ["Hier, nous ___ au restaurant.","aller","pc",3,"hier → acción terminada"],
 ["D'habitude, je ___ le bus pour aller au travail.","prendre","pres",0,"costumbre actual"],
 ["Quand j'étais petit, je ___ beaucoup de BD.","lire","imp",0,"costumbre en el pasado"],
 ["Demain, ils ___ à Marseille.","partir","fut",5,"demain → futuro"],
 ["Si j'avais de l'argent, j'___ une maison.","acheter","cond",0,"si + imparfait → condicional"],
 ["Je ___ un café, s'il vous plaît.","vouloir","cond",0,"pedido cortés"],
 ["Attends, je ___ finir ce message ! (futuro cercano)","aller","pres",0,"aller + infinitivo"],
 ["Elle ___ d'arriver, elle est encore fatiguée.","venir","pres",2,"passé récent"],
 ["Il faut que tu ___ ce soir.","venir","subj",1,"il faut que + subjonctif"],
 ["Quand je suis arrivé, le film ___ déjà ___.","commencer","pqp",2,"anterior a otro pasado"],
 ["Nous ___ en Espagne depuis trois ans.","habiter","pres",3,"depuis + presente"],
 ["Ce matin, elle ___ à six heures.","se lever","pc",2,"acción terminada"],
 ["Il ___ quand le téléphone a sonné.","dormir","imp",2,"acción en curso interrumpida"],
 ["___ la porte, s'il te plaît !","fermer","imper",1,"orden (tu)"],
 ["Si tu ___ le temps, viens avec nous.","avoir","pres",1,"si + presente"],
 ["Quand vous ___ en France, vous parlerez français.","être","fut",4,"quand + futuro"],
 ["À ta place, je ___ plus.","dormir","cond",0,"consejo"],
 ["Avant, on ___ le linge à la main.","laver","imp",2,"costumbre del pasado"],
 ["L'année dernière, ils ___ leur maison.","vendre","pc",5,"acción terminada"],
 ["Je suis content que vous ___ là.","être","subj",4,"emoción + que"],
 ["Quand j'___ fini, je t'appellerai.","avoir","fut",0,"futur antérieur: auxiliar en futuro"],
 ["Vous ___ du sport tous les jours ?","faire","pres",4,"presente"],
 ["Ils ___ beaucoup en lisant.","apprendre","pres",5,"verdad general"],
 ["___ nos devoirs avant de sortir ! (nous)","finir","imper",3,"imperativo nous, sin sujeto"],
 ["Tu ___ me prêter ton stylo ?","pouvoir","cond",1,"pedido cortés"],
 ["Hier soir, je ___ un film génial.","voir","pc",0,"acción terminada"],
 ["Elles ___ très contentes de te voir.","être","pres",5,"presente"],
 ["Quand nous étions en vacances, il ___ beau.","faire","imp",2,"descripción del clima en el pasado"],
 ["Je ne ___ pas la réponse.","savoir","pres",0,"presente"],
 ["Vous ___ la lettre à vos parents ?","écrire","pc",4,"acción terminada"],
 ["Ils ___ du vin rouge au dîner.","boire","pres",5,"presente"],
 ["Nous ___ un taxi pour aller à la gare.","prendre","pc",3,"acción terminada"],
 ["Il ___ que tu partes tôt.","falloir","pres",2,"il faut que"],
 ["Elle ___ toujours la vérité.","dire","pres",2,"presente"],
 ["Vous ___ voir ce film, c'est génial !","devoir","cond",4,"consejo"],
 ["Je ___ en Italie l'été prochain.","aller","fut",0,"futuro"]
];
/* Situaciones de conversación: diálogo modelo + frases para construir */
export const SCENES=[
 {id:"presentarse",lvl:"A1",title:"Presentarse",lines:[["Bonjour, je m'appelle Ana. Et toi ?","Hola, me llamo Ana. ¿Y vos?"],["Moi, c'est Marc. Tu es d'où ?","Yo soy Marc. ¿De dónde sos?"],["Je suis argentine, j'habite à Buenos Aires.","Soy argentina, vivo en Buenos Aires."],["Enchanté ! Tu fais quoi dans la vie ?","¡Encantado! ¿A qué te dedicás?"],["Je suis ingénieure. Et toi ?","Soy ingeniera. ¿Y vos?"]],
  build:["Je m'appelle Ana.","J'habite à Buenos Aires.","Je suis ingénieure.","Tu es d'où ?"]},
 {id:"restaurant",lvl:"A1",title:"Pedir comida",lines:[["Bonsoir, vous avez réservé ?","Buenas noches, ¿tienen reserva?"],["Oui, au nom de Martin, pour deux personnes.","Sí, a nombre de Martin, para dos personas."],["Vous avez choisi ?","¿Ya eligieron?"],["Je vais prendre le poisson, s'il vous plaît.","Voy a pedir el pescado, por favor."],["Et comme boisson ?","¿Y para tomar?"],["Une carafe d'eau, merci.","Una jarra de agua, gracias."],["L'addition, s'il vous plaît !","¡La cuenta, por favor!"]],
  build:["Je vais prendre le poisson.","L'addition, s'il vous plaît.","Une carafe d'eau, merci.","Vous avez choisi ?"]},
 {id:"directions",lvl:"A1",title:"Preguntar direcciones",lines:[["Excusez-moi, où est la gare, s'il vous plaît ?","Disculpe, ¿dónde está la estación, por favor?"],["Allez tout droit, puis tournez à gauche.","Vaya derecho y después doble a la izquierda."],["C'est loin ?","¿Es lejos?"],["Non, c'est à cinq minutes à pied.","No, está a cinco minutos a pie."]],
  build:["Où est la gare ?","Tournez à gauche.","C'est à cinq minutes à pied.","Allez tout droit."]},
 {id:"hotel",lvl:"A2",title:"Reservar alojamiento",lines:[["Bonjour, je voudrais réserver une chambre pour trois nuits.","Buen día, quisiera reservar una habitación por tres noches."],["Pour quelles dates ?","¿Para qué fechas?"],["Du 12 au 15 mars.","Del 12 al 15 de marzo."],["Le petit-déjeuner est compris ?","¿El desayuno está incluido?"],["Oui, il est servi de sept à dix heures.","Sí, se sirve de siete a diez."]],
  build:["Je voudrais réserver une chambre.","Le petit-déjeuner est compris ?","Pour trois nuits.","Du 12 au 15 mars."]},
 {id:"passe",lvl:"A2",title:"Contar el fin de semana",lines:[["Qu'est-ce que tu as fait ce week-end ?","¿Qué hiciste el fin de semana?"],["Samedi, je suis allée au marché et j'ai fait un gâteau.","El sábado fui al mercado e hice una torta."],["Il faisait beau ?","¿Hacía buen tiempo?"],["Oui, alors dimanche, nous avons fait une promenade au parc.","Sí, entonces el domingo dimos un paseo por el parque."]],
  build:["Je suis allée au marché.","Il faisait beau.","Nous avons fait une promenade.","Qu'est-ce que tu as fait ?"]},
 {id:"futur",lvl:"A2",title:"Planes futuros",lines:[["Qu'est-ce que tu vas faire cet été ?","¿Qué vas a hacer este verano?"],["Je vais partir au Canada avec ma sœur.","Me voy a ir a Canadá con mi hermana."],["Génial ! Vous resterez combien de temps ?","¡Genial! ¿Cuánto tiempo se van a quedar?"],["Trois semaines. Si on a assez d'argent, on visitera aussi New York.","Tres semanas. Si tenemos suficiente plata, también vamos a visitar Nueva York."]],
  build:["Je vais partir au Canada.","On visitera aussi New York.","Vous resterez combien de temps ?","Si on a assez d'argent."]},
 {id:"entretien",lvl:"B1",title:"Entrevista laboral",lines:[["Pourquoi voulez-vous travailler chez nous ?","¿Por qué quiere trabajar con nosotros?"],["Parce que votre entreprise est innovante et que j'aimerais développer mes compétences.","Porque su empresa es innovadora y me gustaría desarrollar mis competencias."],["Quelles sont vos qualités ?","¿Cuáles son sus cualidades?"],["Je suis organisée, curieuse et j'aime travailler en équipe.","Soy organizada, curiosa y me gusta trabajar en equipo."]],
  build:["J'aimerais développer mes compétences.","J'aime travailler en équipe.","Je suis organisée et curieuse.","Quelles sont vos qualités ?"]},
 {id:"opinion",lvl:"B1",title:"Dar una opinión",lines:[["Qu'est-ce que tu penses du télétravail ?","¿Qué pensás del teletrabajo?"],["À mon avis, c'est pratique, mais on se sent parfois seul.","En mi opinión, es práctico, pero a veces uno se siente solo."],["Je suis d'accord avec toi. Il faudrait trouver un équilibre.","Estoy de acuerdo con vos. Habría que encontrar un equilibrio."]],
  build:["À mon avis, c'est pratique.","Je suis d'accord avec toi.","Il faudrait trouver un équilibre.","Qu'est-ce que tu penses ?"]}
];
