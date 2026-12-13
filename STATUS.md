# Estado de la implementación

Última actualización: 13/12/2026 · versión 2 (rediseño completo; detalle por etapa en docs/REDISENO.md).

## Novedades de la versión 2
- Design system propio (tokens, modo claro y oscuro, catálogo en #/sistema), con nueva navegación: sidebar en escritorio y 5 pestañas en el móvil.
- Ilustraciones e iconos SVG propios; ya no se muestran emojis.
- Verbos:
  - **757 verbos** ordenados por frecuencia (Lexique 3.83, CC BY-SA 4.0), en tres tiers: S = 1–100, A = 101–300, B = 301+ (para B2/C1)
  - 57 familias de conjugación
- **Terminaciones:** página propia, bloque en cada tiempo y 3 modos nuevos (elegí la terminación, ¿qué tiempo es?, clasificá por tiempo).
- Las formas se muestran sin marcas de concordancia; la corrección acepta todas las variantes.
- ExerciseShell:
  - modo foco
  - reescritura tras un error sin doble registro
  - «ver la regla»
  - sprint con pausa y modo sin reloj
  - Boss con barra de vida
  - XP sin repetición
- Progreso:
  - períodos de 7, 30 y 90 días
  - reconocimiento, producción y retención
  - «sin evaluar» distinto de 0
  - logros calculados con datos reales
- Lo que sigue más abajo describe la versión 1: todo se mantiene salvo los cambios indicados acá.

## ✅ Implementado y funcionando

**Fase 1 · Fundamentos**
- Dashboard:
  - nivel estimado (avisa que no es una certificación MCER) y progreso hacia el siguiente nivel
  - objetivo diario configurable, tiempo de estudio, racha y XP (solo por respuestas correctas)
  - palabras aprendidas, verbos dominados, reglas dominadas y repasos pendientes
  - recomendación personalizada, calendario de actividad y evolución semanal
  - botón «Continuar aprendiendo» con duración de 5 a 60 minutos
- Navegación entre los 10 módulos, adaptada a computadora, tablet y celular, con modo claro y oscuro.
- Persistencia local versionada, con exportación e importación del progreso.
- Modelos de datos separados: verbos, familias, tiempos, vocabulario y categorías, lecciones, ejercicios generados, intentos (log), tarjetas de progreso (cards), cola de repaso (vencimientos FSRS), textos y récords.

**Fase 2 · Verbos**
- Motor de conjugación:
  - 175 verbos en la v1 (757 en la v2), 42 familias en la v1 (57 en la v2) (7 variantes del 1.er grupo, el 2.º grupo y 34 familias o modelos del 3.er grupo) y 14 tiempos y modos
  - cubre cambios de raíz, variaciones ortográficas (-ger, -cer, e/è, é/è, ll/tt, -yer) y excepciones verificadas
  - acepta variantes válidas (je paie / je paye, je préférerai / je préfèrerai)
- Descomposición visual de cada forma: raíz (azul), terminación (naranja), auxiliar (violeta), participio (verde), excepción (rojo).
- Ficha de cada verbo:
  - traducción, audio, grupo, familia, nivel, régimen (COD/COI) y estructuras con preposición
  - auxiliar, participios, raíces, bases del futuro y del imparfait
  - las 14 tablas, verbos relacionados, progreso por tiempo y favorito
- Mapa de familias, donde cada familia indica «con este patrón conjugás N verbos de la base».
- Páginas de cada tiempo: uso, cuándo no, formación, marcadores, comparación y ejemplos.
- Comparadores:
  - un verbo en todos los tiempos, con equivalente en español y línea de tiempo
  - varios verbos lado a lado
  - 5 comparaciones clave: PC/imparfait, futur proche/simple, futur/conditionnel, indicatif/subjonctif, être/avoir
- 12 modos de ejercicio: Conjugation Challenge, Complete the Table, Build the Verb, Guess the Pattern, Find the Exception, Auxiliary Challenge, Reverse Conjugation (acepta todas las interpretaciones válidas), Error Hunter, Context Challenge, Time Machine, Verb Family Challenge y Mixed. Además, Verb Sprint de 60 segundos.
- Filtros: tiempo, familia, persona, nivel, solo irregulares, favoritos, con errores frecuentes y pendientes de repaso.
- Diagnóstico de errores:
  - distingue raíz, terminación, persona, tiempo, auxiliar, participio, concordancia, excepción, ortografía, acentuación y patrón de otra familia
  - el error se registra contra el patrón (familia × tiempo), no solo contra el verbo
- Transferencia:
  - un patrón no sube de dominio con un solo verbo
  - al practicar un patrón con errores, la app elige otros verbos de la misma familia
- Tests automáticos del motor (`node --test tests/*.test.js`).

**Fase 3 · Vocabulario**
- 494 palabras esenciales en 34 categorías, más 252 de *Mon alter ego 2*.
- Cada palabra tiene género, artículos, plural (con reglas y excepciones), femenino de los adjetivos, nivel, ilustración cuando corresponde, ejemplo y error frecuente de hispanohablantes.
- Ficha con audio, palabras relacionadas, estado de aprendizaje y opción de agregarla a una lista.
- Bloques de palabras nuevas de 5, 10 o 15: presentación y después recuperación.
- Modalidades: flashcards, francés → español, español → francés (el artículo, si se escribe, tiene que ser el correcto), imagen → palabra, audio → palabra, artículo correcto, completar la frase, asociar, ordenar letras y la intrusa.
- Diccionario:
  - búsqueda en francés y en español, y por formas conjugadas (por ejemplo «prenaient» → prendre, imparfait, ils)
  - favoritos y listas
  - agregar palabras a mano, importar «francés ; español» y exportar

**Fase 4 · Gramática**
- 16 lecciones, cada una con la estructura completa de 13 partes y sus ejercicios guiados, sin ayuda y de evaluación.
- Transformación visual paso a paso: «Je donne un livre à Marie» → «Je le lui donne».
- Comparaciones de reglas que se confunden (COD/COI, Y/EN, posesivos/demostrativos, partitivo/indefinido/definido, c'est/il est, qui/que).
- Analizador de oraciones modelo con colores por función.

**Fase 5 · Aprendizaje adaptativo**
- FSRS-4.5 con estados: nuevo, en aprendizaje, en consolidación, aprendido, dominado y necesita repaso. Una respuesta correcta sola no alcanza para «aprendido».
- Reconocimiento y producción se registran por separado para cada palabra.
- Por cada intento se registra: aciertos, errores, tiempo de respuesta, última práctica, próxima revisión, historial, dificultad, estabilidad y tipo de error.
- Sesiones de 5 a 60 minutos:
  - distribución inicial 40 % verbos, 25 % vocabulario, 20 % gramática y 15 % comprensión
  - se ajusta según los repasos vencidos y la tasa de error reciente
  - mezcla contenido nuevo, repaso y errores
- Mon progrès:
  - evolución del nivel y precisión histórica
  - distribución por estado, errores frecuentes y dominio por tiempo verbal
  - vocabulario por categoría, calendario y evolución semanal
  - matriz familias × tiempos, donde cada celda abre ejercicios de esa combinación
- Diagnóstico inicial opcional de 18 preguntas, que configura el nivel de trabajo.

**Fase 6 · Comprensión y conversación (parcial)**
- Lector interactivo: 5 textos de A1 a B1 con preguntas. Al tocar una palabra se ven su traducción, el infinitivo y el tiempo si es un verbo, y el audio; se puede guardar.
- Textos propios: se pegan o se cargan como .txt.
- Oral:
  - dictados con velocidad normal y lenta
  - pares mínimos (u/ou, e/é/è, nasales, finales mudas)
  - escuchar y elegir
  - shadowing con transcripción opcional, aclarando que no es una evaluación fonética
  - velocidad regulable y 7 fichas de pronunciación
- Conversación: 8 situaciones reales con diálogo y audio, práctica de rol y construcción de frases.
- 13 juegos: Memory, Word Match, Sentence Builder, Hangman, Listening, Image Quiz, Grammar, Translation, Error Hunter, Daily Challenge, Verb Sprint, Survival y Boss Battle, con récords.

## ⏳ Pendiente (próximas fases)
- Tiempos: passé simple (para lectura); participe passé y présent como fichas propias.
- Gramática:
  - pronombres posesivos (lección propia) y orden completo de varios pronombres (como ejercicios)
  - lequel/auquel, preposiciones de tiempo, adverbios en -ment, expresiones de cantidad
  - causa/consecuencia, finalidad, oposición/concesión, hipótesis con si, voz pasiva y discurso indirecto
- Vocabulario:
  - llegar a 500 palabras esenciales y ampliar hacia 5.000
  - IPA verificada por palabra
  - sinónimos y antónimos (hacen falta los datos)
- Juegos: Crossword y Word Search.
- Lectura:
  - traducción por oración y por párrafo (con traducciones verificadas)
  - más textos, noticias adaptadas y textos profesionales
- Ampliar los verbos hacia 500.
- Revisión lingüística externa del contenido.

## ⛔ Bloqueado (requiere algo fuera de la app estática)
- **Tutor de IA conversacional:** necesita un servidor propio que guarde la clave de la API, porque no puede exponerse en el frontend. La sección lo explica y no simula un tutor.
- **Importar PDF y OCR de documentos escaneados:** requiere incorporar y validar una librería de extracción (pdf.js, Tesseract). Por ahora se pega el texto, y la app no muestra extracciones poco confiables.
- **Sincronizar entre dispositivos:** requiere un backend con autenticación (Firebase o Supabase). Mientras tanto se usa exportar/importar.
- **Puntuación de pronunciación:** no hay tecnología confiable en el navegador. Solo se ofrece la transcripción, aclarando que no es una evaluación.
