/* ==========================================================================
   Web de marca personal · Abogado — Interacciones y animaciones
   Sin dependencias. Respeta "prefers-reduced-motion".
   ========================================================================== */
(() => {
  "use strict";

  /* ------------------------------------------------------------------
     CONFIGURACIÓN — edite estos datos
     ------------------------------------------------------------------ */
  const CONFIG = {
    // Número de WhatsApp en formato internacional, sin "+" ni espacios.
    whatsapp: "34600000000",
    whatsappMessage: "Hola, me gustaría solicitar una consulta.",
    // Correo que recibe las solicitudes si no se configura un servicio de formularios.
    email: "contacto@tudominio.es",
    // Opcional: endpoint de Formspree, Getform, Basin, etc. (p. ej. "https://formspree.io/f/xxxxxx").
    // Si se deja vacío, el formulario abre el cliente de correo del visitante con el mensaje preparado.
    formEndpoint: "",
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ------------------------------------------------------------------
     Intro cinematográfica
     ------------------------------------------------------------------ */
  const intro = $(".intro");
  const startPage = () => {
    document.body.classList.remove("is-loading");
    document.documentElement.classList.add("is-ready");
  };

  if (intro) {
    const seen = sessionStorage.getItem("introSeen");
    if (reduceMotion || seen) {
      intro.remove();
      startPage();
    } else {
      document.body.classList.add("is-loading");
      const finish = () => {
        intro.classList.add("is-done");
        setTimeout(startPage, 350);
        setTimeout(() => intro.remove(), 1400);
        sessionStorage.setItem("introSeen", "1");
      };
      const minTime = new Promise((r) => setTimeout(r, 2300));
      const loaded = new Promise((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", r, { once: true })));
      Promise.all([minTime, loaded]).then(finish);
      setTimeout(finish, 5000); // salvaguarda
      intro.addEventListener("click", finish, { once: true });
    }
  } else {
    requestAnimationFrame(startPage);
  }

  /* ------------------------------------------------------------------
     Cabecera, barra de progreso y botones flotantes
     ------------------------------------------------------------------ */
  const header = $(".header");
  const progress = $(".progress");
  const toTop = $(".to-top");
  const wa = $(".whatsapp");
  let lastY = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
      const navOpen = $(".nav")?.classList.contains("is-open");
      header.classList.toggle("is-hidden", !navOpen && y > 600 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove("is-hidden");
    }
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop?.classList.toggle("is-visible", y > 900);
    wa?.classList.toggle("is-visible", y > 300);
    parallax(y);
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ------------------------------------------------------------------
     Parallax sutil
     ------------------------------------------------------------------ */
  const parallaxEls = $$("[data-parallax]");
  function parallax() {
    if (reduceMotion || !parallaxEls.length) return;
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const offset = (r.top + r.height / 2 - vh / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }
  onScroll();

  /* ------------------------------------------------------------------
     Menú móvil
     ------------------------------------------------------------------ */
  const burger = $(".burger");
  const nav = $(".nav");
  const closeNav = () => {
    nav?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };
  burger?.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$(".nav a").forEach((a) => a.addEventListener("click", closeNav));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeNav());

  /* ------------------------------------------------------------------
     Enlace activo según sección visible
     ------------------------------------------------------------------ */
  const navLinks = $$('.nav__link[href*="#"]');
  const sections = navLinks.map((l) => document.getElementById(l.hash.slice(1))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          navLinks.forEach((l) => l.classList.toggle("is-active", l.hash === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ------------------------------------------------------------------
     Animaciones al hacer scroll
     ------------------------------------------------------------------ */
  // Divide títulos marcados en líneas animables
  $$("[data-split]").forEach((el) => {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p, i) => `<span class="split-line"><span style="transition-delay:${i * 0.12}s">${p.trim()}</span></span>`).join("");
    if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "");
    el.style.opacity = 1;
  });

  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const delay = parseFloat(el.dataset.delay || 0);
        el.style.transitionDelay = `${delay}s`;
        el.classList.add("is-visible");
        io.unobserve(el);
      });
    }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach((el) => io.observe(el));

    // Escalonado automático en grupos
    $$("[data-stagger]").forEach((group) => {
      const step = parseFloat(group.dataset.stagger) || 0.1;
      [...group.children].forEach((child, i) => {
        if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "up");
        child.dataset.delay = (i * step).toFixed(2);
        io.observe(child);
      });
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Tarjetas de especialidades: brillo y tilt 3D
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    $$(".service").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transition = "transform .8s cubic-bezier(.22,1,.36,1), border-color .5s, box-shadow .6s";
        card.style.transform = "";
        setTimeout(() => (card.style.transition = ""), 800);
      });
    });

    /* Botones magnéticos */
    $$("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
    });

    /* Cursor personalizado */
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add("is-active");
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("is-active"));
    const loop = () => {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .service, .post, input, select, textarea, label"));
    });
  }

  /* ------------------------------------------------------------------
     Pestañas (Sobre mí)
     ------------------------------------------------------------------ */
  $$("[data-tabs]").forEach((tabs) => {
    const btns = $$('[role="tab"]', tabs);
    const select = (btn) => {
      btns.forEach((b) => {
        const on = b === btn;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => select(b));
      b.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length];
        next.focus(); select(next);
      });
    });
  });

  /* ------------------------------------------------------------------
     Preguntas frecuentes
     ------------------------------------------------------------------ */
  $$(".faq__q").forEach((q) => {
    q.addEventListener("click", () => {
      const open = q.getAttribute("aria-expanded") === "true";
      $$(".faq__q").forEach((o) => o.setAttribute("aria-expanded", "false"));
      q.setAttribute("aria-expanded", String(!open));
    });
  });

  /* ------------------------------------------------------------------
     Filtros del blog
     ------------------------------------------------------------------ */
  const filters = $$(".filter");
  filters.forEach((f) => {
    f.addEventListener("click", () => {
      filters.forEach((o) => { o.classList.remove("is-active"); o.setAttribute("aria-pressed", "false"); });
      f.classList.add("is-active");
      f.setAttribute("aria-pressed", "true");
      const cat = f.dataset.filter;
      $$(".post[data-cat]").forEach((p) => {
        const show = cat === "all" || p.dataset.cat === cat;
        p.classList.toggle("is-hidden", !show);
        if (show) { p.classList.remove("is-visible"); requestAnimationFrame(() => p.classList.add("is-visible")); }
      });
    });
  });

  /* ------------------------------------------------------------------
     Enlaces de WhatsApp
     ------------------------------------------------------------------ */
  const waUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMessage)}`;
  $$("[data-whatsapp]").forEach((a) => {
    a.href = waUrl;
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ------------------------------------------------------------------
     Compartir artículo
     ------------------------------------------------------------------ */
  $$("[data-share]").forEach((a) => {
    const url = encodeURIComponent(location.href);
    const title = encodeURIComponent(document.title);
    const map = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
    };
    const type = a.dataset.share;
    if (type === "copy") {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navigator.clipboard?.writeText(location.href).then(() => {
          a.setAttribute("aria-label", "Enlace copiado");
          a.title = "Enlace copiado";
        });
      });
    } else if (map[type]) {
      a.href = map[type]; a.target = "_blank"; a.rel = "noopener";
    }
  });

  /* ------------------------------------------------------------------
     Formulario de contacto
     ------------------------------------------------------------------ */
  const form = $("#contact-form");
  if (form) {
    const status = $(".form__status", form);
    const setStatus = (type, msg) => {
      status.className = `form__status is-${type}`;
      status.textContent = msg;
    };
    const validate = () => {
      let ok = true;
      $$("[required]", form).forEach((input) => {
        const field = input.closest(".field");
        const valid = input.type === "checkbox" ? input.checked : input.checkValidity() && input.value.trim() !== "";
        field?.classList.toggle("is-invalid", !valid);
        if (!valid) ok = false;
      });
      return ok;
    };
    $$("input, textarea, select", form).forEach((el) =>
      el.addEventListener("input", () => el.closest(".field")?.classList.remove("is-invalid"))
    );

    const syncSelects = () => $$("select", form).forEach((s) => s.classList.toggle("has-value", !!s.value));
    $$("select", form).forEach((s) => s.addEventListener("change", syncSelects));
    form.addEventListener("reset", () => setTimeout(syncSelects));

    // Preselecciona el asunto desde enlaces con data-subject
    $$("[data-subject]").forEach((a) =>
      a.addEventListener("click", () => {
        const sel = $("#area", form);
        if (sel) { sel.value = a.dataset.subject; syncSelects(); }
      })
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.website.value) return; // antispam (honeypot)
      if (!validate()) {
        setStatus("error", "Revise los campos marcados, por favor.");
        $(".is-invalid input, .is-invalid textarea, .is-invalid select", form)?.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;

      if (CONFIG.formEndpoint) {
        try {
          const res = await fetch(CONFIG.formEndpoint, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new FormData(form),
          });
          if (!res.ok) throw new Error();
          form.reset();
          setStatus("success", "Gracias. He recibido su mensaje y le responderé lo antes posible.");
        } catch {
          setStatus("error", `No se pudo enviar. Escríbame directamente a ${CONFIG.email} o llámeme.`);
        } finally {
          btn.disabled = false;
        }
        return;
      }

      // Alternativa sin servidor: abre el correo del visitante con el mensaje preparado
      const body = [
        `Nombre: ${data.nombre}`,
        `Teléfono: ${data.telefono || "-"}`,
        `Email: ${data.email}`,
        `Área: ${data.area}`,
        `Preferencia de contacto: ${data.preferencia || "-"}`,
        "",
        data.mensaje,
      ].join("\n");
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Solicitud de consulta · " + data.area)}&body=${encodeURIComponent(body)}`;
      setStatus("success", "Se ha abierto su aplicación de correo con el mensaje preparado. Solo tiene que pulsar «Enviar».");
      btn.disabled = false;
    });
  }

  /* ------------------------------------------------------------------
     Aviso de cookies (solo técnicas; amplíe si añade analítica)
     ------------------------------------------------------------------ */
  const cookies = $(".cookies");
  if (cookies && !localStorage.getItem("cookieChoice")) {
    setTimeout(() => cookies.classList.add("is-visible"), 2800);
    $$("[data-cookies]", cookies).forEach((b) =>
      b.addEventListener("click", () => {
        localStorage.setItem("cookieChoice", b.dataset.cookies);
        cookies.classList.remove("is-visible");
        // Si añade Google Analytics u otras herramientas, cárguelas aquí solo cuando b.dataset.cookies === "accept".
      })
    );
  }

  /* Año del pie */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
