# Espacio Actúa — Web nueva

Rediseño de la web de **Espacio Actúa** (centro de psicología y nutrición en Zaragoza): página única, rápida y con efectos 3D.

## Qué incluye
- Portada azul oscura estilo radiografía: cabeza humana transparente en 3D (azul) con el cerebro brillando en naranja por dentro, generada en tiempo real con Three.js. Gira con el ratón y el scroll.
- Scroll suave (Lenis) y animaciones con GSAP + ScrollTrigger: texto que se revela palabra a palabra, imagen que se abre, servicios en scroll horizontal con giro 3D, cartas apiladas, contadores, parallax.
- Cursor personalizado, botones magnéticos y tarjetas con inclinación 3D (solo escritorio).
- Fichas del equipo con biografía completa en ventana modal.
- FAQ animadas y formulario de cita que prepara un email a info@espacioactua.com.
- Adaptada a móvil (menú a pantalla completa y botón fijo de llamada) y respeta "reducir movimiento".

## Ver en local
```bash
python3 -m http.server 8080
# abrir http://localhost:8080
```

## Publicar
Es una web estática (HTML/CSS/JS): se puede subir tal cual a GitHub Pages, Netlify, Vercel o al hosting actual del cliente.

## Estructura
```
index.html
css/styles.css
js/hero3d.js   escena 3D
js/main.js     animaciones e interacciones
assets/img/    logo y fotos (de la web actual)
```

## Pendiente de confirmar con el cliente
- Dirección y horario (no aparecen en su web actual).
- Si el 619 55 31 34 tiene WhatsApp (se podría añadir un botón).
- Tarifas y bonos, si quieren mostrarlas.
- Enlaces a aviso legal, privacidad y cookies.

## Reseñas
La sección «Lee nuestras reseñas» muestra la nota de Google (4,7) en una tarjeta que lleva a la ficha de Google Maps, donde se ven todas las reseñas y el total. El botón «Dejar una reseña» abre el formulario de Google (https://bit.ly/3VKFKID). La nota está escrita a mano en `index.html` (busca `reviews__num`). El mapa de «Dónde estamos» sí muestra siempre la nota actual de Google.

## Mapa
La sección «Dónde estamos» incrusta la ficha de Google Maps del centro (C/ Clara Campoamor, 28, entrada por María Echarri, frente al portal 22) y tiene un botón «Cómo llegar».

## Formulario de cita
Al pulsar «Solicitar primera cita», la solicitud llega por email a **juanmartmul@gmail.com** mediante el servicio gratuito FormSubmit (sin servidor propio). La dirección está en `js/main.js` (`CITA_EMAIL`).

- La **primera vez** que alguien envía el formulario desde la web publicada, FormSubmit manda a esa dirección un correo de **activación**: hay que pulsar «Activate Form» una sola vez. A partir de ahí, cada solicitud llega directamente.
- El envío directo funciona cuando la web está publicada en internet. Si se abre el archivo en local o falla la conexión, se abre el programa de correo con el mensaje ya preparado para esa misma dirección.

## Reservas con cada psicóloga
Sección «Reserva tu cita»: el visitante elige psicóloga (Pilar, Zulema, Carlota o Estefanía), día (próximas 3 semanas), hora y deja sus datos. La solicitud llega por email a la misma dirección que el formulario (`CITA_EMAIL` en `js/main.js`) y el centro llama para confirmar.

- **Horarios:** están en `js/booking.js`, en `PROS`. Ahora todas tienen el mismo horario de ejemplo (lunes a viernes, 10–14 h y 16–20 h); hay que poner el real de cada una (`days`: 1 = lunes … 5 = viernes; `hours`: horas de inicio).
- No es una agenda conectada: no bloquea huecos ya ocupados. Por eso se presenta como solicitud a confirmar.
- Desde la ficha de cada psicóloga, «Reservar con ella» lleva a la reserva con ella ya elegida.

## Hoja de reservas (Google Sheets)
Las reservas pueden guardarse en una hoja de cálculo de Google (se abre y se descarga como Excel: Archivo → Descargar → Microsoft Excel). Cada reserva es una fila; la web lee la hoja y **bloquea las horas ya reservadas**. Si en la columna «Estado» se escribe «Cancelada», esa hora vuelve a quedar libre.

Puesta en marcha (5 minutos, gratis):
1. En Google Drive crea una hoja de cálculo nueva (por ejemplo «Reservas Espacio Actúa»).
2. Menú **Extensiones → Apps Script**. Borra lo que haya y pega el contenido de `google-apps-script/reservas.gs`. Guarda.
3. **Implementar → Nueva implementación →** tipo **Aplicación web**. «Ejecutar como»: **Yo**. «Quién tiene acceso»: **Cualquier usuario**. Pulsa Implementar y acepta los permisos (Google avisará de que la app no está verificada: «Configuración avanzada → Ir a…»; es tu propio script).
4. Copia la **URL de la aplicación web** (termina en `/exec`) y pégala en `js/booking.js`, en `const SHEET_URL = '...'`.

Con la hoja conectada, el aviso por email de cada reserva lo envía el propio script desde la cuenta de Google a `EMAIL` (al principio de `reservas.gs`). Sin hoja, las reservas siguen llegando por email con FormSubmit.

## Recorrido guiado
Un pequeño cerebro (`assets/img/cerebro-guia.png`) acompaña el scroll por un camino que se va dibujando en zigzag por los márgenes de cada sección (`js/journey.js`). Al final, en la sección de contacto, se convierte en el botón «Reserva tu cita» y lleva a la sección de reservas. En cualquier momento se puede pulsar el cerebro para ir a reservar. Solo se muestra en pantallas de más de 900 px (en móvil taparía el texto).

## Aviso legal, privacidad y cookies

- Los tres textos están en `index.html` como ventanas (`#aviso-legal`, `#privacidad`, `#cookies`) y se abren desde el pie o con esas direcciones (p. ej. `espacioactua.com/#privacidad`). La lógica está en `js/legal.js`.
- Titular tomado del aviso legal actual: M.ª Pilar Giménez Sorribas, NIF 17761566T. **Revisar con el centro** (domicilio nº 26 o 28, plazos de conservación) antes de publicar.
- Aviso de cookies: el mapa de Google solo se carga si el visitante acepta. La elección se guarda en el navegador (`ea-cookies`) y se puede cambiar con «Configurar cookies» en el pie.
- Los formularios de reserva y de primera cita exigen marcar la casilla de privacidad.
