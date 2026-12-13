# Académie · francés de A1 a B2

Academia personal de francés para hispanohablantes: verbos por familias y patrones, vocabulario con género y audio, gramática con estructura fija, repetición espaciada (FSRS) y progreso real.

**App:** https://nachoburzio.github.io/repaso-frances-a2/
**Página de repaso de Mon alter ego 2 (dossiers 4 a 8):** https://nachoburzio.github.io/repaso-frances-a2/repaso/ (se conserva, con su propio progreso)

Estado de cada funcionalidad: ver [STATUS.md](STATUS.md). Bitácora del rediseño v2 (design system, ilustraciones, auditoría): [docs/REDISENO.md](docs/REDISENO.md).

**Fuentes de datos:** frecuencia de verbos de [Lexique 3.83](http://www.lexique.org) (New, Pallier et al., licencia CC BY-SA 4.0). Las ilustraciones e iconos son propios del proyecto (SVG en `js/ui/art.js`).

## Decisiones técnicas

| Decisión | Por qué |
|---|---|
| JavaScript con módulos ES, sin paso de compilación | Se conserva el stack del proyecto anterior (GitHub Pages estático, sin servidor ni build). Se publica con un `git push` y funciona como app instalable en el iPhone. React/TypeScript/Tailwind agregarían un pipeline de compilación sin cambiar lo que la app puede hacer hoy. |
| `localStorage` versionado + exportar/importar | El progreso queda en el dispositivo, sin cuenta ni servidor. El esquema lleva versión (`v:1`) para migraciones futuras. Firebase/Supabase quedan para cuando haga falta sincronizar entre dispositivos. |
| Web Speech API | Pronunciación con la voz francesa del dispositivo, sin audios con licencia dudosa. Si no hay voz francesa instalada, la app lo avisa. |
| FSRS-4.5 con parámetros por defecto | Algoritmo de repetición espaciada documentado y abierto (open-spaced-repetition). Hay una tarjeta por cada palabra (reconocimiento y producción por separado), verbo × tiempo, patrón (familia × tiempo) y regla. |
| SVG propio para los gráficos | Sin dependencias externas: funciona sin conexión. |

## Arquitectura (capas separadas)

```
index.html, css/app.css          interfaz (marco, estilos, modo claro/oscuro)
js/main.js                       router por hash
js/views/*.js                    pantallas: home (dashboard, progreso, ajustes), verbes, vocab (+ diccionario),
                                 grammaire, more (juegos, lectura, oral, conversación, repaso, diagnóstico)
js/ui/runner.js                  muestra cualquier ejercicio, corrige, explica y registra
js/ui/dom.js                     utilidades de interfaz y voz
js/exercises.js                  MOTOR DE EJERCICIOS: genera ejercicios desde los datos (nada escrito a mano en la UI)
js/adaptive.js                   sesiones personalizadas, estimación de nivel, recomendaciones
js/engine/conjugate.js           MOTOR DE CONJUGACIÓN: reglas + familias + excepciones, búsqueda inversa
js/engine/diagnose.js            diagnóstico de errores (raíz, terminación, persona, tiempo, auxiliar, participio, concordancia…)
js/engine/srs.js                 MOTOR DE REPETICIÓN ESPACIADA (FSRS)
js/store.js                      PERSISTENCIA y registro de intentos
js/data/*.js                     CONTENIDO: verbos y familias, tiempos, vocabulario, gramática, textos
tests/*.test.js                  tests del motor de conjugación, del diagnóstico y de FSRS
```

Agregar contenido no requiere tocar la interfaz: un verbo nuevo es una línea en `js/data/verbs.js` (y una familia nueva, un objeto); una palabra, una línea en `js/data/vocab.js`; una lección, un objeto en `js/data/grammar.js`.

## Tests

```
node --test tests/*.test.js
```

El motor se valida contra formas de referencia escritas a mano: 83 tablas completas, más imperativos, gérondifs, impersonales, la corrección de respuestas y la búsqueda inversa. También se comprueba que los 175 verbos se conjugan en los 14 tiempos sin errores.

## Fuentes y licencias

- Conjugaciones: reglas tradicionales del francés (1.º, 2.º y 3.er grupo), con excepciones declaradas y verificadas por tests. No se usa IA generativa para conjugar ni para corregir.
- Vocabulario esencial: lista curada a mano de vocabulario cotidiano. El vocabulario de *Mon alter ego 2* viene de la página de repaso.
- Ilustraciones: emojis del sistema. Audio: síntesis de voz del dispositivo.
- La transcripción IPA por palabra queda pendiente hasta tener una fuente fonética verificable; no se inventa.
