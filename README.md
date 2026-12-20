# Web de marca personal para abogado

Sitio web estático premium (HTML + CSS + JavaScript, sin dependencias ni compilación) para dar a conocer a un abogado, reforzar su imagen profesional, posicionarse en Google y captar clientes.

**Estética:** azul marino profundo, blanco y dorado · minimalismo de lujo · tipografías Cormorant Garamond + Manrope.

## Estructura

```
index.html                 Página principal (todas las secciones)
blog/index.html            Listado de artículos con filtros por categoría
blog/*.html                3 artículos de ejemplo (consejos, herencias, laboral)
aviso-legal.html           Plantilla LSSI-CE
privacidad.html            Plantilla RGPD
cookies.html               Plantilla de cookies
404.html                   Página de error
css/styles.css             Todos los estilos y animaciones
js/main.js                 Interacciones + CONFIGURACIÓN (WhatsApp, email, formulario)
img/                       Retrato provisional, favicon, imagen para redes (og-image.png)
robots.txt · sitemap.xml · site.webmanifest
```

## Secciones de la página principal

1. **Presentación**: entrada cinematográfica, nombre destacado, frase de confianza, retrato con revelado animado y botón «Contactar con el abogado».
2. **Sobre mí**: historia, pestañas de Formación, Trayectoria, Filosofía y Valores, áreas de práctica y firma.
3. **Especialidades**: 6 tarjetas animadas con brillo dorado que sigue al cursor e inclinación 3D.
4. **Por qué confiar en mí**: 4 compromisos de trabajo, método en 4 pasos y bloque de compromiso. **No incluye méritos, cifras ni resultados inventados.**
5. **Artículos y consejos jurídicos**: últimas publicaciones y enlace al blog.
6. **Preguntas frecuentes**: acordeón con datos estructurados FAQ para Google.
7. **Contacto**: teléfono, WhatsApp, email, dirección, horario, formulario validado y mapa.

Además: botón flotante de WhatsApp, barra de progreso de lectura, cabecera que se oculta al bajar, menú móvil a pantalla completa, cursor personalizado en escritorio, aviso de cookies y botón para volver arriba. Las animaciones se desactivan si el usuario ha pedido reducir el movimiento en su sistema (`prefers-reduced-motion`).

---

## 1. Personalización (buscar y reemplazar en todos los archivos)

Use «Buscar y reemplazar en archivos» de su editor (VS Code: `Ctrl/Cmd + Shift + H`):

| Texto provisional | Sustituir por |
|---|---|
| `Carlos Martínez` | Nombre ya personalizado (añada el segundo apellido si lo desea) |
| `Ciudad` | Localidad del despacho (clave para el SEO local) |
| `Provincia` | Provincia |
| `tudominio.es` | Dominio real |
| `+34 600 000 000` y `+34600000000` | Teléfono |
| `contacto@tudominio.es` | Email |
| `Calle Ejemplo, 00` · `00000` | Dirección y código postal |
| `Calle+Ejemplo+00+Ciudad` | Dirección en los enlaces de Google Maps |
| `nº 0000` y `Número de colegiado 0000` | Número de colegiado real (no reemplace `0000` a secas: afectaría al código postal) |
| `tu-perfil` | Usuario en LinkedIn, Instagram, X y Facebook |
| `[Año]`, `[Universidad]`, `[Centro]`… | Datos reales de formación y trayectoria |
| `[00000000X]` | NIF (páginas legales) |

> **Importante:** complete solo con información **real y verificable**. Elimine cualquier bloque que no aplique (p. ej. «Formación especializada»). Revise que las especialidades, compromisos y horarios reflejan de verdad la forma de trabajar del despacho.

### WhatsApp, email y formulario — `js/main.js`

```js
const CONFIG = {
  whatsapp: "34600000000",          // con prefijo de país, sin "+" ni espacios
  whatsappMessage: "Hola, me gustaría solicitar una consulta.",
  email: "contacto@tudominio.es",
  formEndpoint: "",                 // opcional
};
```

- **Sin `formEndpoint`**, el formulario abre el programa de correo del visitante con el mensaje ya redactado (funciona sin servidor).
- **Recomendado:** cree un formulario gratuito en [Formspree](https://formspree.io), Getform o Basin y pegue la URL en `formEndpoint`. Los mensajes llegarán directamente a su correo.

### Fotografías

Reemplace el retrato provisional por fotografías profesionales:

1. Guarde la foto principal como `img/retrato-abogado.jpg` (vertical 4:5, mínimo 1000×1250 px, optimizada a menos de 300 KB; idealmente también en `.webp`).
2. En `index.html` y en los artículos cambie `img/retrato-abogado.svg` por `img/retrato-abogado.jpg`.
3. Para «Sobre mí» puede usar una segunda foto (en el despacho, con documentos…) en la etiqueta `<img>` de `.about__img`.

Consejo: fondo neutro u oscuro, traje oscuro y luz lateral suave encajan con la paleta azul y dorada.

### Mapa

Google Maps → busque la dirección → **Compartir → Insertar un mapa** → copie el `src` del iframe y péguelo en el `<iframe>` de la sección `.map` de `index.html`.

### Especialidades

Cada tarjeta es un `<article class="service">` en `index.html`. Edítelas, elimínelas o duplíquelas. Mantenga coherentes la marquesina, el selector «Área de su consulta» del formulario, el pie y el campo `knowsAbout` de los datos estructurados.

---

## 2. Publicar un nuevo artículo

1. Duplique uno de los artículos de `blog/` (p. ej. `blog/que-hacer-despido.html`) con un nombre descriptivo: `blog/custodia-compartida.html`.
2. Cambie: `<title>`, `meta description`, `canonical`, `og:*`, el bloque `BlogPosting` (título, fechas, URL), el `<h1>`, la categoría, la fecha y el contenido dentro de `<div class="prose">`.
3. Añada la tarjeta en `blog/index.html` (con `data-cat="Categoría"`; si la categoría es nueva, añada también su botón de filtro) y, si quiere destacarla, en la sección de artículos de `index.html`.
4. Añada la URL a `sitemap.xml`.

**Consejos SEO para los artículos:** responda a preguntas reales de sus clientes; incluya la especialidad y la ciudad de forma natural («abogado de familia en Ciudad»); use subtítulos `<h2>`; enlace a la sección de contacto; publique con regularidad (1–2 al mes).

---

## 3. SEO local y posicionamiento

Ya incluido:

- Títulos y descripciones optimizados con especialidad + ciudad.
- Datos estructurados de Schema.org: `LegalService`/`Attorney`, `Person`, `WebSite`, `FAQPage`, `Blog` y `BlogPosting`.
- Etiquetas Open Graph y Twitter para compartir en redes con imagen (`img/og-image.png`).
- `sitemap.xml`, `robots.txt`, URL canónicas, HTML semántico, textos alternativos y diseño accesible.
- Carga ligera: sin librerías externas, imágenes diferidas.

Pasos que debe dar al publicar:

1. **Perfil de Empresa en Google** (Google Business Profile): créelo con exactamente el mismo nombre, dirección y teléfono que figuran en la web (coherencia «NAP»). Es el factor más importante del SEO local.
2. **Google Search Console**: verifique el dominio y envíe `https://www.tudominio.es/sitemap.xml`.
3. Dé de alta el despacho en directorios jurídicos y en la guía de su Colegio de la Abogacía con los mismos datos.
4. Pida a sus clientes que dejen reseñas reales en Google.
5. Cuando tenga la foto real, regenere `img/og-image.png` (1200×630 px) si quiere que aparezca en las vistas previas de redes.

> Si añade Google Analytics u otras herramientas de medición, cárguelas solo después de que el usuario acepte las cookies (ver el comentario en `js/main.js`) y actualice `cookies.html`.

---

## 4. Publicación

Al ser un sitio estático, puede alojarse gratis o a bajo coste:

- **Netlify / Vercel / Cloudflare Pages**: arrastre la carpeta o conecte este repositorio. Configure el dominio y HTTPS.
- **GitHub Pages**: Settings → Pages → rama principal, carpeta raíz.
- **Hosting tradicional**: suba todos los archivos por FTP a la carpeta pública (`public_html`). Para que se use la página de error, añada en `.htaccess`: `ErrorDocument 404 /404.html`.

Vista previa local:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

---

## 5. Legal (España)

Las páginas `aviso-legal.html`, `privacidad.html` y `cookies.html` son **plantillas orientativas** con los apartados habituales de la LSSI-CE y el RGPD. Complételas y revíselas antes de publicar. Recuerde también las obligaciones de publicidad de la abogacía recogidas en el Estatuto General de la Abogacía Española y el Código Deontológico: no prometa resultados ni use méritos que no pueda acreditar.

Los artículos de ejemplo tienen carácter informativo general. Revise que el contenido y los plazos siguen vigentes en la fecha de publicación.
