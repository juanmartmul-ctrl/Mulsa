# Espacio Actúa — Web nueva

Rediseño de la web de **Espacio Actúa** (centro de psicología y nutrición en Zaragoza): página única, rápida y con efectos 3D.

## Qué incluye
- Portada con el logo de la marca reconstruido en 3D con miles de partículas (Three.js): se forma al entrar, gira con el ratón y se deshace al hacer scroll.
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
js/logo3d.js   logo en partículas 3D
js/main.js     animaciones e interacciones
assets/img/    logo y fotos (de la web actual)
```

## Pendiente de confirmar con el cliente
- Dirección y horario (no aparecen en su web actual).
- Si el 619 55 31 34 tiene WhatsApp (se podría añadir un botón).
- Tarifas y bonos, si quieren mostrarlas.
- Enlaces a aviso legal, privacidad y cookies.
