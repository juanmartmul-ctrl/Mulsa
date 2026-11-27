/* =========================================================
   Espacio Actúa — Reseñas de Google en directo
   Usa la API oficial de Google Places (Maps JavaScript API).
   Solo hace falta poner la clave en window.EA_CONFIG.googleApiKey
   (index.html). Sin clave, se muestra la nota y el enlace a Google.
   ========================================================= */
(function () {
  const cfg = window.EA_CONFIG || {};
  const root = document.querySelector('[data-reviews-section]');
  if (!root || !cfg.googleApiKey) return;

  const CACHE_KEY = 'ea-reviews-v1';
  const CACHE_MS = 6 * 60 * 60 * 1000; // 6 h por visitante

  function stars(n) {
    const s = document.createElement('span');
    s.className = 'stars';
    s.style.setProperty('--r', n);
    s.setAttribute('aria-label', `${n} de 5 estrellas`);
    s.textContent = '★★★★★';
    return s;
  }

  function render(data) {
    if (!data) return;
    const fmt = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (data.rating) {
      root.querySelector('[data-rating]').textContent = fmt(data.rating);
      root.querySelector('[data-stars]').style.setProperty('--r', data.rating);
    }
    if (data.count) root.querySelector('[data-count]').textContent = data.count;
    if (data.url) root.querySelectorAll('[data-reviews-link]').forEach((a) => { a.href = data.url; });

    const list = (data.reviews || []).filter((r) => r.text);
    if (!list.length) return;
    const track = root.querySelector('[data-reviews]');
    const row = document.createElement('div');
    row.className = 'reviews__row';
    list.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'review';
      const head = document.createElement('div');
      head.className = 'review__head';
      if (r.photo) {
        const img = document.createElement('img');
        img.src = r.photo; img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
        head.appendChild(img);
      } else {
        const ini = document.createElement('span');
        ini.className = 'review__ini';
        ini.textContent = (r.name || '?').trim().charAt(0).toUpperCase();
        head.appendChild(ini);
      }
      const who = document.createElement('div');
      const name = document.createElement(r.uri ? 'a' : 'span');
      name.className = 'review__name';
      name.textContent = r.name || 'Usuario de Google';
      if (r.uri) { name.href = r.uri; name.target = '_blank'; name.rel = 'noopener'; }
      const when = document.createElement('small');
      when.textContent = r.when || '';
      who.append(name, when);
      head.appendChild(who);
      const p = document.createElement('p');
      p.textContent = r.text;
      card.append(head, stars(r.rating || 5), p);
      row.appendChild(card);
    });
    // Duplicamos la fila para que el carrusel sea infinito
    track.append(row, row.cloneNode(true));
    track.lastChild.setAttribute('aria-hidden', 'true');
    track.style.setProperty('--n', list.length);
    track.hidden = false;
    root.querySelector('[data-reviews-attr]').hidden = false;
    root.classList.add('has-reviews');
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (c && Date.now() - c.t < CACHE_MS) { render(c.d); return; }
  } catch (e) { /* sin almacenamiento: seguimos */ }

  window.__eaMapsReady = async function () {
    try {
      const { Place } = await google.maps.importLibrary('places');
      let place;
      if (cfg.placeId) {
        place = new Place({ id: cfg.placeId, requestedLanguage: 'es' });
      } else {
        const { places } = await Place.searchByText({ textQuery: cfg.placeQuery, fields: ['id'], maxResultCount: 1, language: 'es', region: 'es' });
        place = places && places[0];
      }
      if (!place) return;
      await place.fetchFields({ fields: ['rating', 'userRatingCount', 'reviews', 'googleMapsURI'] });
      const d = {
        rating: place.rating, count: place.userRatingCount, url: place.googleMapsURI,
        reviews: (place.reviews || []).map((r) => ({
          name: r.authorAttribution && r.authorAttribution.displayName,
          photo: r.authorAttribution && r.authorAttribution.photoURI,
          uri: r.authorAttribution && r.authorAttribution.uri,
          rating: r.rating, text: r.text, when: r.relativePublishTimeDescription
        }))
      };
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
      render(d);
    } catch (e) {
      console.warn('No se pudieron cargar las reseñas de Google:', e);
    }
  };
  const s = document.createElement('script');
  s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.googleApiKey)}&v=weekly&loading=async&language=es&region=ES&callback=__eaMapsReady`;
  s.async = true;
  document.head.appendChild(s);
})();
