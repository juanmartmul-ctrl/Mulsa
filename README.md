# Mulsa — Web de agencia de diseño web y marketing digital

Landing page de venta hecha con HTML, CSS y JavaScript puros, sin dependencias ni proceso de compilación.

## Estructura

```
index.html      Página completa (SEO, Open Graph, datos estructurados Schema.org)
css/styles.css  Estilos: tokens de diseño, componentes, animaciones, responsive
js/main.js      Interacciones: loader, menú, revelado al hacer scroll, contadores,
                parallax, tarjetas 3D, precios, FAQ, formulario, modales legales
favicon.svg     Icono
robots.txt      Indexación
sitemap.xml     Mapa del sitio
```

## Verla en local

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Antes de publicar: qué tienes que cambiar

1. **Email y envío del formulario**: en `js/main.js`, objeto `CONFIG`.
   - `email`: tu dirección de contacto (se actualiza sola en toda la página).
   - `formEndpoint`: URL que recibe el formulario por POST (por ejemplo, un
     formulario de [Formspree](https://formspree.io) del tipo
     `https://formspree.io/f/XXXXXXX`). Si lo dejas vacío, el formulario abre el
     programa de correo del visitante con la solicitud ya redactada.
   - Cambia también `hola@mulsa.es` en el `index.html` (datos estructurados y enlaces `mailto`) si usas otro email.
2. **Dominio**: sustituye `https://www.mulsa.es/` en `index.html` (canonical y Open Graph), `robots.txt` y `sitemap.xml`.
3. **Testimonios**: la sección «Opiniones» tiene 3 tarjetas de muestra con texto entre
   corchetes. **No inventes opiniones**: pon opiniones reales (con permiso del cliente)
   y quita la clase `testimonial--placeholder` de cada tarjeta. Si aún no tienes,
   puedes borrar el bloque `.testimonials__grid` y dejar solo la garantía.
4. **Datos legales**: en `js/main.js` (objeto `legal`), completa razón social, NIF y
   domicilio en el aviso legal y la política de privacidad.
5. **Precios y plazos**: revisa los importes de la sección `#precios`, los datos
   estructurados del `<head>` y las opciones del desplegable del formulario
   (deben coincidir con los textos `data-plan` de los botones).
6. **Garantía**: la sección de garantía promete rehacer el diseño o devolver el anticipo.
   Mantenla solo si de verdad la ofreces.

## Detalles técnicos

- Imágenes de Unsplash (licencia libre) servidas con `srcset` y carga diferida.
- Respeta `prefers-reduced-motion`: sin animaciones para quien lo pida.
- Si JavaScript falla, el contenido sigue visible (el loader y las animaciones solo se activan con JS).
- Formulario con validación accesible, campo trampa anti-spam y preselección del plan elegido.
- Animaciones con `transform`/`opacity` y `requestAnimationFrame` para mantener 60 fps.
