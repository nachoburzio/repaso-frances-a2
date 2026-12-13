# Rediseño de Académie (v2) · bitácora por etapas

Fecha: 13/12/2026. Referencias conceptuales (no copiadas): Duolingo, Linear, Brilliant, Busuu, Apple Fitness, Headspace.
Concepto propio: **atelier francés contemporáneo**. Editorial, cálido y adulto. El francés va en serif; la interfaz, en sans.
Capturas de antes y después en `docs/capturas/` (antes-*.png / el resto).

## 1–2 · Auditoría y problemas detectados
- Navegación superior con 11 enlaces y un menú «Más» en el móvil: demasiadas opciones al mismo nivel.
- Grillas de tarjetas idénticas en todas las páginas; el mismo layout se repetía en todos los módulos.
- Emojis como ilustración de categorías y palabras.
- Sin modo foco en los ejercicios, avance automático, sin reintento y sin acceso a la regla.
- Estadísticas que mostraban 0 cuando en realidad no había datos.
- Las formas verbales mostraban marcas de concordancia («allé(e)(s)»).

## 3 · Design system
- **Modificado:** `css/app.css` reescrito con tokens en tres capas (primitivos → semánticos → componentes), modo claro y oscuro, escala tipográfica 12–40, espaciado 4–64, radios 8/12/16, tokens de movimiento y soporte de «reducir movimiento».
- Catálogo vivo en `#/sistema` (colores, tipografía, componentes, iconos, ilustraciones y movimiento).
- **Verificado:** contraste AA de todos los textos sobre fondo y superficie, en claro y oscuro (el texto terciario se oscureció de #6B7689 a #5E6A7D para pasar 4,5:1).

## 4 · Marco de navegación y dashboard
- **Modificado:** sidebar agrupada en escritorio (compacta de 1024 a 1279 px); en el móvil, una barra con 5 destinos (Inicio, Aprender, Practicar, Progreso, Más) y una hoja inferior. Se agregaron los hubs `#/aprender` y `#/practicar`.
- Inicio:
  - sesión recomendada dominante, con la mezcla real de la sesión
  - anillos de minutos de hoy por área (objetivo repartido 40/25/20/15, calculados del registro real)
  - recorrido de tiempos, cola de repaso, patrones con errores, calendario de actividad
  - estados vacíos ilustrados
- **Verificado:** capturas a 390 y 1440 px, en claro y oscuro.

## 5 · Verbos (con el pedido de terminaciones y tiers)
- Pestañas: Familias · Tiempos · Terminaciones · Diccionario · Práctica.
- **Terminaciones:** comparativa de los tiempos simples, «probalo con un verbo», los grupos que se confunden (con práctica por grupo) y la ficha de cada tiempo con raíz, juegos de terminaciones, clave para distinguirlo, pronunciación e irregulares.
- Tres modos nuevos de ejercicio: *Elegí la terminación*, *¿Qué tiempo es?* (acepta las dos respuestas cuando las formas coinciden) y *Clasificá por tiempo*.
- **Base de verbos:** 757 verbos (antes 175) ordenados por frecuencia según Lexique 3.83 (CC BY-SA 4.0).
  - Tier S: rango 1–100. Tier A: 101–300. Tier B: 301 en adelante (B2/C1).
  - Filtros por tier y «solo del libro» en la práctica.
- Las formas se muestran sin marcas: «allé(e)(s)» → «allés». La corrección sigue aceptando todas las variantes.
- Ficha del verbo: mapa de raíces del presente, datos clave y dos vistas (por tiempo y tabla completa).
- **Verificado:**
  - las 757 × 14 tablas conjugan sin errores
  - 31 tablas de referencia nuevas en los tests
  - el probador genera 200 ejercicios por modo con 0 errores

## 6 · Vocabulario y gramática
- Portadas ilustradas por categoría y 85 palabras ilustradas en SVG propio (sin emojis), con artículo coloreado por género más abreviatura.
- Gramática: índice jerárquico, lección con índice lateral fijo y objetivo, y un ejercicio nuevo de seleccionar el COD o el COI en la oración.

## 7 · Ejercicios y juegos (ExerciseShell)
- Modo foco, sin navegación.
- Reescritura tras un error, que no se registra dos veces.
- «Ver la regla» en un diálogo.
- Sin avance automático, salvo en el sprint, que además se pausa al cambiar de pestaña y tiene un modo sin reloj.
- Pantalla previa de cada juego con habilidad, duración y récord.
- Boss Battle sin vidas, con barra de vida del jefe. Survival queda como modo opcional.
- XP sin repetición: la misma clave acertada hace menos de 2 minutos no suma XP.

## 8 · Progreso
- Filtros de 7, 30 y 90 días.
- Reconocimiento, producción y retención por separado, con su definición.
- «Sin evaluar» distinto de 0.
- Errores ordenados, matriz de dominio, dominio por tiempo y por categoría.
- Logros calculados con datos reales.

## 9 · Ilustraciones y microinteracciones
- `js/ui/art.js`, todo propio en SVG y adaptado a modo oscuro:
  - 53 iconos de una misma familia
  - 35 portadas de categoría
  - 85 palabras
  - 12 viñetas de módulo
  - la escena principal y el logo (A con acento agudo)
- Los íconos PNG se regeneraron desde `icon.svg`.
- Microinteracciones: entrada del ejercicio, selección, feedback y resultado. Con «reducir movimiento» todas son instantáneas.

## 10–12 · Responsive, auditoría y correcciones
- Barrido de 32 rutas a 320, 390, 768, 1024 y 1440 px (claro y oscuro): sin errores de consola y sin desbordes horizontales.
- Problemas encontrados y corregidos en la auditoría:
  - columnas de grilla con `1fr` que desbordaban a 390 px
  - la hoja «Más» quedaba enfocable estando cerrada
  - huecos dentro de las formas verbales por `flex gap`
  - escala del gráfico semanal
  - desbordes a 320 px en el estado vacío, los selects y los campos de archivo
  - grilla de modos muy larga en el móvil
- **Pendiente:**
  - transcripción IPA verificada
  - traducción por oración en el lector
  - PDF/OCR
  - tutor con IA (requiere servidor propio para la clave)
  - Crossword y Word Search
  - lecciones de gramática listadas en la app como «próximas»
