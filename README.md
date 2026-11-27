# Espacio Actúa — Web nueva

Rediseño de la web de **Espacio Actúa** (centro de psicología y nutrición en Zaragoza): página única, rápida y con efectos 3D.

## Qué incluye
- Portada con escena 3D en tiempo real (Three.js + shaders): una forma orgánica con los colores del logo que reacciona al ratón y al scroll.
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

## Reseñas de Google en directo
La sección «Reseñas» lee las reseñas reales de la ficha de Google del centro con la API oficial de Google Places, así que se actualizan solas.

1. En Google Cloud Console, crea un proyecto y activa **Maps JavaScript API** y **Places API (New)**.
2. Crea una clave de API y restríngela al dominio de la web (por ejemplo `https://espacioactua.com/*`).
3. Pega la clave en `index.html`, en `window.EA_CONFIG.googleApiKey`.

Google devuelve como máximo 5 reseñas (las más relevantes), además de la nota media y el número total. Sin clave, la sección muestra la nota y los botones para leer o dejar reseñas en Google.

## Mapa
La sección «Dónde estamos» incrusta la ficha de Google Maps del centro (C/ Clara Campoamor, 28, entrada por María Echarri, frente al portal 22) y tiene un botón «Cómo llegar».
