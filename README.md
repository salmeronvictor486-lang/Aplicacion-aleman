# Murmel, alemán para Suiza

Aplicación web para aprender alemán desde cero hasta la base de B1, explicada en español y pensada para vivir en Suiza. 36 unidades, 252 lecciones, audio, dictados, pronunciación, historias, exámenes y repaso espaciado. Sin vidas, anuncios ni límites.

## Abrirla

Necesita un servidor web (los navegadores no dejan leer el audio abriendo el archivo con doble clic):

```bash
python3 -m http.server 8000
```

Y después `http://localhost:8000`. También funciona en cualquier alojamiento estático, sin compilar nada. En GitHub Pages: Settings → Pages → Deploy from a branch → carpeta `/ (root)`.

**Dónde se guarda el progreso.** Publicada como artifact de Claude, en la cuenta de Claude de cada persona, de forma privada. En cualquier otro sitio, en el navegador; desde Perfil se puede exportar e importar una copia.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `index.html` | Página y estilos |
| `app.js` | Pantallas, audio, micrófono y guardado |
| `motor.js` | Lee el curso, crea los ejercicios, corrige y programa los repasos |
| `dibujos.js` | Marmota, personajes, paisajes e iconos en SVG |
| `curso/a1.js`, `a2.js`, `b1.js` | Todo el contenido |
| `audio/` | Un MP3 por unidad e `indice.js`, que dice en qué byte empieza cada frase |
| `herramientas/` | Generación del audio |
| `pruebas/` | Comprobaciones automáticas |
| `.nojekyll` | Hace que GitHub Pages sirva los archivos tal cual |

## Formato del curso

Cada unidad empieza con `# nivel | título | subtítulo` y sigue con secciones:

| Sección | Contenido |
| --- | --- |
| `@v` | Vocabulario: `der Zug=el tren` |
| `@f` | Frases: `alemán=español`; las alternativas válidas se separan con ` / ` |
| `@g` | Guía de gramática; las líneas con `\|` son tablas y las que empiezan por `>`, ejemplos |
| `@h` | Huecos: `Ich [bin\|bist\|ist] Anna.`; la primera opción es la correcta |
| `@r` | Elegir la respuesta adecuada |
| `@d` | Diálogo, `Personaje: frase=traducción`, y preguntas con `?` |
| `@s` | Nota sobre Suiza |

Se escribe con `ß`. La aplicación muestra `ss` si está activada la ortografía suiza.

## Pruebas

```bash
node pruebas/prueba.js
```

```bash
node pruebas/navegador.js
```

La primera valida el curso, el motor y que no falte ningún audio. La segunda recorre la aplicación con Playwright.

## Regenerar el audio

Hace falta si cambias un texto en alemán. Las instrucciones están al principio de `herramientas/grabar.py`. La voz es Thorsten, de Piper, con licencia CC0.
