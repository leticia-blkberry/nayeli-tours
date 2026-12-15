// ===== Configuración =====
// Número de WhatsApp con código de país, solo dígitos (ej. México: "5219511234567").
// Mientras esté vacío, los botones de WhatsApp abren Messenger de la página de Facebook.
const WHATSAPP_NUMBER = "529511067789";
const MESSENGER_URL = "https://m.me/Nayetours";
// Calendario de disponibilidad (Google Calendar, solo consulta).
// Pega aquí el ID del calendario (ej. "abc123@group.calendar.google.com") o el enlace
// completo de "Insertar código". Déjalo vacío para ocultar el calendario.
// En Google Calendar, comparte el calendario como público con "Ver solo libre/ocupado".
const GOOGLE_CALENDAR = "";

// ===== Idioma de la página (español / inglés) =====
const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || location.href;
const LANG = (document.documentElement.lang || "es").toLowerCase().startsWith("en") ? "en" : "es";
const T = {
  es: {
    waDefault: "¡Hola! Quiero información sobre Nadxheelii Tours.",
    newTab: " (se abre en una pestaña nueva)",
    openMenu: "Abrir menú", closeMenu: "Cerrar menú",
    pause: "Pausar animaciones", resume: "Reanudar animaciones",
    errService: "Elige el servicio que te interesa.", errDate: "Elige la fecha que prefieres.",
    errPast: "Elige una fecha de hoy en adelante.", errTime: "Elige un horario (o «Soy flexible»).",
    errPeople: "Escribe un número de personas entre 1 y 30.", errName: "Escribe tu nombre.",
    errAdult: "Para la experiencia con hongos todas las personas deben ser mayores de 18 años.",
    checkOne: "Revisa el campo marcado.", checkMany: (n) => `Revisa los ${n} campos marcados.`,
    locale: "es-MX", localLabel: "hora local",
    egg: { title: "Recolecta Honguitos", intro: "Atrapa los honguitos con la canasta y esquiva las piñas. Tienes 3 vidas.",
      keys: "Flechas ← → o A / D para moverte. En el teléfono, arrastra o toca a los lados.", play: "Jugar", again: "Jugar otra vez",
      close: "Cerrar", score: "Honguitos", lives: "Vidas", best: "Récord", over: (n, b) => `¡Fin del juego! Recolectaste ${n} honguitos. Récord: ${b}.`,
      canvas: "Juego: una canasta en el bosque de noche atrapa honguitos que caen", shroom: "Honguito escondido: abrir el juego" },
    msgIntro: "¡Hola! Quiero *solicitar* una fecha (entiendo que aún no está confirmada):",
    lService: "Servicio", lDate: "Fecha", lTime: "Horario", lPeople: "Personas", lName: "Nombre", lNotes: "Comentarios",
    msgAdult: "• Todas las personas son mayores de 18 años.",
    msgEnd: "Quedo pendiente de su confirmación. ¡Gracias!",
    sent: "Abrimos WhatsApp con tu solicitud. Envía el mensaje para que lo recibamos. Tu fecha queda confirmada solo cuando te respondamos.",
    blocked: "Tu navegador bloqueó la ventana. ", openWa: "Abrir WhatsApp con tu solicitud",
    blockedEnd: ". Tu fecha queda confirmada solo cuando te respondamos.",
  },
  en: {
    waDefault: "Hi! I'd like information about Nadxheelii Tours.",
    newTab: " (opens in a new tab)",
    openMenu: "Open menu", closeMenu: "Close menu",
    pause: "Pause animations", resume: "Resume animations",
    errService: "Choose the service you're interested in.", errDate: "Choose your preferred date.",
    errPast: "Choose a date from today onward.", errTime: "Choose a time (or “I'm flexible”).",
    errPeople: "Enter a number of people between 1 and 30.", errName: "Enter your name.",
    errAdult: "For the mushroom experience, everyone must be over 18.",
    checkOne: "Please check the highlighted field.", checkMany: (n) => `Please check the ${n} highlighted fields.`,
    locale: "en-US", localLabel: "local time",
    egg: { title: "Mushroom Harvest", intro: "Catch the mushrooms with the basket and dodge the pine cones. You have 3 lives.",
      keys: "Arrow keys ← → or A / D to move. On a phone, drag or tap the sides.", play: "Play", again: "Play again",
      close: "Close", score: "Mushrooms", lives: "Lives", best: "Best", over: (n, b) => `Game over! You gathered ${n} mushrooms. Best: ${b}.`,
      canvas: "Game: a basket in the forest at night catches falling mushrooms", shroom: "Hidden mushroom: open the game" },
    msgIntro: "Hi! I'd like to *request* a date (I understand it isn't confirmed yet):",
    lService: "Service", lDate: "Date", lTime: "Time", lPeople: "People", lName: "Name", lNotes: "Comments",
    msgAdult: "• Everyone in the group is over 18.",
    msgEnd: "I'll wait for your confirmation. Thank you!",
    sent: "We opened WhatsApp with your request. Send the message so we receive it. Your date is confirmed only once we reply.",
    blocked: "Your browser blocked the window. ", openWa: "Open WhatsApp with your request",
    blockedEnd: ". Your date is confirmed only once we reply.",
  },
}[LANG];

// ===== Enlaces de WhatsApp =====
document.querySelectorAll(".js-whatsapp").forEach((el) => {
  const msg = el.dataset.msg || T.waDefault;
  el.href = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
    : MESSENGER_URL;
  el.target = "_blank";
  el.rel = "noopener";
});

// ===== Menú móvil =====
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
if (toggle && nav) toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
});
if (nav) nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  })
);

// ===== Encabezado al hacer scroll =====
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Galería: si falta una foto, se muestra una ilustración =====
document.querySelectorAll(".g-item img").forEach((img) => {
  const fail = () => img.closest(".g-item").classList.add("no-img");
  if (img.complete && img.naturalWidth === 0) fail();
  img.addEventListener("error", fail);
});

// ===== Animación al aparecer =====
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".section-head, .journey, .faq-item, .svc, .tour, .g-item, .review, .event, .care-list li")
    .forEach((el) => { el.classList.add("reveal"); io.observe(el); });
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Magia: estrellas, esporas brillantes y destellos del cursor =====
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Botón "Pausar animaciones": cada animación se registra aquí para detenerse/reanudarse
let motionPaused = false;
const motionHooks = [];

// Estrellas en el cielo del hero
const starsGroup = document.getElementById("stars");
if (starsGroup) {
  const ns = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 300; i++) {
    const c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", (Math.random() * 3200 - 880).toFixed(1));
    c.setAttribute("cy", (Math.pow(Math.random(), 1.6) * 560).toFixed(1));
    c.setAttribute("r", (Math.random() * 1.3 + 0.3).toFixed(2));
    c.style.animationDelay = `${(-Math.random() * 3).toFixed(2)}s`;
    c.style.animationDuration = `${(2 + Math.random() * 4).toFixed(2)}s`;
    starsGroup.appendChild(c);
  }
}

const canvas = document.getElementById("magic");
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  // Colores del logo: crema y tonos salvia
  const colors = ["243,238,225", "243,238,225", "208,209,195", "173,180,166"];
  let w, h, dpr, spores = [], sparks = [];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    const count = innerWidth < 700 ? 22 : 45;
    while (spores.length < count) spores.push(newSpore(true));
    spores.length = count;
  };
  const newSpore = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 20,
    r: (Math.random() * 1.8 + 0.6) * dpr,
    vy: -(Math.random() * 0.25 + 0.08) * dpr,
    phase: Math.random() * Math.PI * 2,
    sway: Math.random() * 0.6 + 0.2,
    c: colors[(Math.random() * colors.length) | 0],
  });

  const glowDot = (x, y, r, c, a) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    g.addColorStop(0, `rgba(${c},${a})`);
    g.addColorStop(0.25, `rgba(${c},${a * 0.45})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 6, 0, Math.PI * 2);
    ctx.fill();
  };

  let t = 0, running = true;
  const tick = () => {
    if (!running || motionPaused) return;
    t += 0.016;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const s of spores) {
      s.y += s.vy;
      s.x += Math.sin(t * s.sway + s.phase) * 0.25 * dpr;
      if (s.y < -20) Object.assign(s, newSpore(false));
      const a = 0.35 + 0.35 * Math.sin(t * 1.5 + s.phase);
      glowDot(s.x, s.y, s.r, s.c, a);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.02 * dpr; p.life -= 0.022;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      glowDot(p.x, p.y, p.r, p.c, p.life * 0.9);
    }
    ctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(tick);
  };

  // Destellos que siguen el cursor (solo con mouse)
  if (window.matchMedia("(pointer: fine)").matches) {
    let last = 0;
    window.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - last < 28) return;
      last = now;
      sparks.push({
        x: e.clientX * dpr, y: e.clientY * dpr,
        vx: (Math.random() - 0.5) * 0.8 * dpr, vy: (Math.random() - 0.8) * 0.8 * dpr,
        r: (Math.random() * 1.2 + 0.6) * dpr, life: 1,
        c: colors[(Math.random() * colors.length) | 0],
      });
      if (sparks.length > 60) sparks.shift();
    }, { passive: true });
  }

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running && !motionPaused) requestAnimationFrame(tick);
  });
  motionHooks.push((paused) => { if (paused) ctx.clearRect(0, 0, w, h); else if (running) requestAnimationFrame(tick); });
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(tick);
}

// ===== Máquina de escribir: servicios del logo =====
const typed = document.querySelector(".typed");
if (typed && !reduceMotion) {
  const out = typed.querySelector(".typed-text");
  const words = typed.dataset.words.split("|");
  // Los lectores de pantalla leen la lista completa; el texto animado queda oculto para ellos
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = words.join(" ");
  typed.prepend(sr);
  out.setAttribute("aria-hidden", "true");
  out.textContent = "";
  let w = 0, i = 0, deleting = false, timerId;
  const later = (fn, ms) => { timerId = setTimeout(fn, ms); };
  motionHooks.push((paused) => {
    clearTimeout(timerId);
    if (paused) { out.textContent = words[w]; i = words[w].length; deleting = true; }
    else later(step, 1200);
  });
  const step = () => {
    const word = words[w];
    if (!deleting) {
      out.textContent = word.slice(0, ++i);
      if (i === word.length) { deleting = true; return later(step, 1800); }
      return later(step, 85);
    }
    out.textContent = word.slice(0, --i);
    if (i === 0) { deleting = false; w = (w + 1) % words.length; return later(step, 350); }
    later(step, 40);
  };
  later(step, 2000);
}

// ===== Video de la portada: sin reproducción automática con movimiento reducido =====
// El video (≈0.9 MB) se carga después de la página: primero se ve el póster y el resto del sitio carga antes.
const heroVideo = document.querySelector(".hero-video");
if (heroVideo && reduceMotion) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause();
  heroVideo.controls = true;
}
if (heroVideo && heroVideo.dataset.src) {
  const loadHeroVideo = () => {
    heroVideo.src = heroVideo.dataset.src;
    heroVideo.removeAttribute("data-src");
    if (!reduceMotion && !document.documentElement.classList.contains("motion-off")) {
      heroVideo.preload = "auto";
      heroVideo.play().catch(() => {});
    }
  };
  const later = () => setTimeout(loadHeroVideo, 300);
  if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
}

// ===== Recorrido interactivo: Llegada → Caminata → Experiencia → Integración =====
document.querySelectorAll("[data-journey]").forEach((root) => {
  const stops = [...root.querySelectorAll(".journey-stop")];
  const panels = [...root.querySelectorAll(".journey-panel")];
  const timer = root.querySelector(".journey-timer");
  const last = stops.length - 1;
  let current = 0;

  const show = (i, focus) => {
    current = (i + stops.length) % stops.length;
    stops.forEach((s, k) => {
      const on = k === current;
      s.classList.toggle("is-active", on);
      s.classList.toggle("is-done", k < current);
      s.setAttribute("aria-selected", String(on));
      s.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p, k) => p.classList.toggle("is-active", k === current));
    root.style.setProperty("--fill", `${(current / last) * 100}%`);
    if (focus) stops[current].focus();
    // restart the countdown bar
    if (timer) { timer.style.animation = "none"; void timer.offsetWidth; timer.style.animation = ""; }
  };

  // Autoplay (never with reduced motion); stops for good once the visitor takes over
  let autoplay = !reduceMotion;
  const stopAutoplay = () => { autoplay = false; root.classList.remove("is-playing"); };
  if (timer) timer.addEventListener("animationend", () => { if (autoplay) show(current + 1); });

  stops.forEach((s, k) => s.addEventListener("click", () => { stopAutoplay(); show(k); }));
  root.querySelectorAll(".journey-arrow").forEach((b) =>
    b.addEventListener("click", () => { stopAutoplay(); show(current + Number(b.dataset.dir)); }));
  root.querySelector(".journey-track").addEventListener("keydown", (e) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); stopAutoplay(); show(e.key === "Home" ? 0 : last, true); return; }
    if (!k) return;
    e.preventDefault(); stopAutoplay(); show(current + k, true);
  });

  // Pause while hovered or focused
  const pause = (on) => root.classList.toggle("is-paused", on);
  root.addEventListener("mouseenter", () => pause(true));
  root.addEventListener("mouseleave", () => pause(root.contains(document.activeElement)));
  root.addEventListener("focusin", () => pause(true));
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) pause(false); });

  // Only run while the section is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => root.classList.toggle("is-playing", autoplay && en.isIntersecting), { threshold: 0.4 }).observe(root);
  } else if (autoplay) root.classList.add("is-playing");

  root.classList.add("is-ready");
  show(0);
});

// ===== Video: también se detiene con el botón de pausa =====
if (heroVideo && !reduceMotion) {
  motionHooks.push((paused) => { if (paused) heroVideo.pause(); else if (heroVideo.src) heroVideo.play().catch(() => {}); });
}

// ===== Botón "Pausar animaciones" (WCAG 2.2.2): detiene video, partículas, texto y animaciones =====
const motionBtn = document.querySelector(".motion-toggle");
if (motionBtn && !reduceMotion) {
  const applyMotion = (paused) => {
    motionPaused = paused;
    document.documentElement.classList.toggle("motion-off", paused);
    motionBtn.setAttribute("aria-pressed", String(paused));
    const label = paused ? T.resume : T.pause;
    motionBtn.setAttribute("aria-label", label);
    motionBtn.title = label;
    motionHooks.forEach((fn) => fn(paused));
  };
  let saved = false;
  try { saved = localStorage.getItem("nt-motion-off") === "1"; } catch (e) {}
  if (saved) applyMotion(true);
  motionBtn.addEventListener("click", () => {
    const paused = !motionPaused;
    applyMotion(paused);
    try { localStorage.setItem("nt-motion-off", paused ? "1" : "0"); } catch (e) {}
  });
}

// ===== Enlaces que abren otra pestaña: avisar a los lectores de pantalla =====
document.querySelectorAll('a[target="_blank"]').forEach((a) => {
  if (a.querySelector(".sr-only")) return;
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = T.newTab;
  a.append(note);
  if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", a.getAttribute("aria-label") + T.newTab);
});

// ===== Menú móvil: Escape para cerrar y foco ordenado =====
const closeNav = (returnFocus) => {
  if (!nav || !nav.classList.contains("open")) return;
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
  toggle.setAttribute("aria-label", T.openMenu);
  if (returnFocus) toggle.focus();
};
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(true); });
if (nav && toggle) nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle.setAttribute("aria-label", T.openMenu)));
if (nav && toggle) toggle.addEventListener("click", () => {
  toggle.setAttribute("aria-label", nav.classList.contains("open") ? T.closeMenu : T.openMenu);
  if (nav.classList.contains("open")) setTimeout(() => nav.querySelector("a").focus(), 50);
});

// ===== Disponibilidad: Google Calendar incrustado (solo lectura, no reserva) =====
(() => {
  const box = document.querySelector("[data-calendar]");
  if (!box || !GOOGLE_CALENDAR.trim()) return;
  const narrow = window.matchMedia("(max-width: 700px)").matches;
  let src;
  if (/^https?:\/\//.test(GOOGLE_CALENDAR)) {
    const u = new URL(GOOGLE_CALENDAR);
    if (u.hostname !== "calendar.google.com") return; // solo se acepta Google Calendar
    src = u;
  } else {
    src = new URL("https://calendar.google.com/calendar/embed");
    src.searchParams.set("src", GOOGLE_CALENDAR.trim());
  }
  const set = { ctz: "America/Mexico_City", hl: "es", mode: narrow ? "AGENDA" : "WEEK",
    showTitle: "0", showPrint: "0", showCalendars: "0", showTz: "0", wkst: "2" };
  Object.entries(set).forEach(([k, v]) => src.searchParams.set(k, v));
  box.querySelector("iframe").src = src.toString();
  box.hidden = false;
  box.closest(".booking").classList.add("has-calendar");
})();

// ===== Formulario de solicitud: arma un mensaje de WhatsApp, NO reserva =====
(() => {
  const form = document.getElementById("solicitud");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const service = $("sol-servicio"), date = $("sol-fecha"), time = $("sol-hora"),
    people = $("sol-personas"), name = $("sol-nombre"), notes = $("sol-notas"), adult = $("sol-mayor");
  const adultBox = form.querySelector("[data-adult]");
  const status = form.querySelector(".form-status");

  // No se pueden pedir fechas pasadas
  const today = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  date.min = iso(today);

  const needsAdult = () => /Medicina|paquete/.test(service.value);
  const syncAdult = () => { adultBox.hidden = !needsAdult(); if (adultBox.hidden) clear(adult); };
  service.addEventListener("change", syncAdult);

  const errorEl = (f) => $(f.id + "-error");
  const clear = (f) => { f.removeAttribute("aria-invalid"); errorEl(f).textContent = ""; };
  const fail = (f, msg) => { f.setAttribute("aria-invalid", "true"); errorEl(f).textContent = msg; };

  const validate = () => {
    [service, date, time, people, name, adult].forEach(clear);
    const bad = [];
    if (!service.value) { fail(service, T.errService); bad.push(service); }
    if (!date.value) { fail(date, T.errDate); bad.push(date); }
    else if (date.value < date.min) { fail(date, T.errPast); bad.push(date); }
    if (!time.value) { fail(time, T.errTime); bad.push(time); }
    const n = Number(people.value);
    if (!Number.isInteger(n) || n < 1 || n > 30) { fail(people, T.errPeople); bad.push(people); }
    if (!name.value.trim()) { fail(name, T.errName); bad.push(name); }
    if (needsAdult() && !adult.checked) { fail(adult, T.errAdult); bad.push(adult); }
    return bad;
  };
  // Al corregir un campo, quitar su error
  [service, date, time, people, name, adult].forEach((f) =>
    f.addEventListener(f.type === "checkbox" || f.tagName === "SELECT" ? "change" : "input", () => { if (f.getAttribute("aria-invalid")) clear(f); }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad.length) {
      status.textContent = bad.length === 1 ? T.checkOne : T.checkMany(bad.length);
      bad[0].focus();
      return;
    }
    const [y, m, d] = date.value.split("-").map(Number);
    const fecha = new Date(y, m - 1, d).toLocaleDateString(T.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const lines = [
      T.msgIntro,
      `• ${T.lService}: ${service.options[service.selectedIndex].text}`,
      `• ${T.lDate}: ${fecha}`,
      `• ${T.lTime}: ${time.options ? time.options[time.selectedIndex].text : time.value}`,
      `• ${T.lPeople}: ${people.value}`,
      `• ${T.lName}: ${name.value.trim()}`,
    ];
    if (notes.value.trim()) lines.push(`• ${T.lNotes}: ${notes.value.trim()}`);
    if (needsAdult()) lines.push(T.msgAdult);
    lines.push("", T.msgEnd);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    status.textContent = win
      ? T.sent
      : "";
    if (!win) {
      status.innerHTML = "";
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = T.openWa;
      status.append(T.blocked, a, T.blockedEnd);
    }
  });
})();

// ===== Día / noche: se vuelve a revisar cada 5 minutos (salvo ?modo=dia|noche) =====
(() => {
  const forced = (location.search.match(/[?&]modo=(dia|noche)/) || [])[1];
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = () => {
    const h = new Date().getHours();
    const day = forced ? forced === "dia" : h >= 7 && h < 19;
    document.documentElement.classList.toggle("is-day", day);
    if (meta) meta.content = day ? "#1f5a42" : "#061a10";
  };
  apply();
  if (!forced) setInterval(apply, 5 * 60 * 1000);
})();

// ===== Paisaje en pantallas muy anchas: mostrar toda la altura (sin recortar montañas) =====
(() => {
  const svg = document.querySelector(".hero-land");
  const hero = document.querySelector(".hero");
  if (!svg || !hero) return;
  const fit = () => {
    const wide = hero.clientWidth / hero.clientHeight > 1440 / 900;
    svg.setAttribute("preserveAspectRatio", wide ? "xMidYMax meet" : "xMidYMax slice");
  };
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(hero);
  else window.addEventListener("resize", fit);
})();

// ===== Servicios: pestañas (clic, flechas, Inicio/Fin) =====
document.querySelectorAll("[data-tabs]").forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  const show = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].classList.toggle("is-active", on);
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => show(k));
    t.addEventListener("keydown", (e) => {
      const last = tabs.length - 1;
      const to = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      show((to + tabs.length) % tabs.length, true);
    });
  });
  root.classList.add("is-ready");
});

// ===== "Solicitar fecha" desde un servicio: preselecciona el servicio en el formulario =====
document.querySelectorAll("[data-service]").forEach((a) => a.addEventListener("click", () => {
  const sel = document.getElementById("sol-servicio");
  if (!sel) return;
  sel.value = a.dataset.service;
  sel.dispatchEvent(new Event("change"));
}));

// ===== Enlaces a un servicio (#svc-...): abren esa pestaña y llevan a la sección =====
const openService = (id, smooth) => {
  const tab = document.getElementById(id + "-tab");
  const section = document.getElementById("servicios");
  if (!tab || !section) return false;
  tab.click();
  section.scrollIntoView({ behavior: smooth && !reduceMotion ? "smooth" : "auto", block: "start" });
  tab.focus({ preventScroll: true });
  return true;
};
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#svc-"]');
  if (!a) return;
  if (openService(a.getAttribute("href").slice(1), true)) {
    e.preventDefault();
    history.replaceState(null, "", a.getAttribute("href"));
  }
});
if (location.hash.startsWith("#svc-")) openService(location.hash.slice(1), false);
window.addEventListener("hashchange", () => { if (location.hash.startsWith("#svc-")) openService(location.hash.slice(1), true); });

// ===== Transiciones de película en los elementos: entran uno tras otro al llegar a cada sección =====
(() => {
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("film");
  const pieces = [".section-head > *", ".svc-tab", ".svc-panels", ".journey-track", ".journey-panels", ".journey-controls",
    ".review", ".g-item", ".care > div", ".care-list li", ".faq-item", ".event", ".request-notice", ".booking > *",
    ".contact-info > *", ".map", ".container > .note"].join(", ");
  const scenes = [...document.querySelectorAll("main > section:not(.hero)")];
  scenes.forEach((sec) => {
    sec.classList.add("scene");
    [...sec.querySelectorAll(pieces)].forEach((el, i) => {
      el.classList.remove("reveal", "in");          // this effect replaces the simple fade
      el.classList.add("film-in");
      el.style.setProperty("--d", `${Math.min(i * 0.09, 1.1).toFixed(2)}s`);
    });
  });
  // Plays when ~15% of the section is visible; resets once it leaves the screen
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting && en.intersectionRatio >= 0.15) en.target.classList.add("is-playing");
    else if (!en.isIntersecting) en.target.classList.remove("is-playing");
  }), { threshold: [0, 0.15] });
  scenes.forEach((s) => io.observe(s));
  // Jumping to a section from the menu replays its sequence
  window.addEventListener("hashchange", () => {
    const t = document.querySelector(location.hash.startsWith("#svc-") ? "#servicios" : location.hash);
    const sec = t && t.closest(".scene");
    if (sec) { sec.classList.remove("is-playing"); requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.add("is-playing"))); }
  });
})();

// ===== Eventos: parallax del fondo (la foto se mueve más lento que la página) =====
(() => {
  const sec = document.getElementById("eventos");
  if (!sec || reduceMotion) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    if (motionPaused) { sec.style.setProperty("--parallax", "0px"); return; }
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    // -1 cuando la sección entra por abajo, +1 cuando sale por arriba
    const p = ((r.top + r.height / 2) - innerHeight / 2) / ((innerHeight + r.height) / 2);
    sec.style.setProperty("--parallax", `${(p * r.height * 0.18).toFixed(1)}px`);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  motionHooks.push(() => update());
  update();
})();

// ===== Portada: los números cuentan desde 0 (100%, 985+) =====
(() => {
  const els = [...document.querySelectorAll(".hero-stats .count")];
  if (!els.length || reduceMotion) return;
  let rafId;
  const finish = () => { cancelAnimationFrame(rafId); els.forEach((el) => { el.textContent = el.dataset.to + (el.dataset.suffix || ""); }); };
  motionHooks.push((paused) => { if (paused) finish(); });
  if (motionPaused) return;
  // lectores de pantalla: siempre el valor final
  els.forEach((el) => {
    const final = el.dataset.to + (el.dataset.suffix || "");
    el.setAttribute("aria-label", final);
    el.textContent = "0" + (el.dataset.suffix || "");
  });
  const start = performance.now() + 2200, dur = 1800;   // empieza cuando aparecen las cifras en la intro
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / dur));
    els.forEach((el) => { el.textContent = Math.round(ease(t) * Number(el.dataset.to)) + (el.dataset.suffix || ""); });
    if (t < 1) rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
})();

// ===== Contadores al aparecer en pantalla (ej. "100% nos recomienda") y estrellas de reseñas =====
(() => {
  const run = (el) => {
    const to = Number(el.dataset.to), suf = el.dataset.suffix || "";
    if (reduceMotion || motionPaused) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 1800, ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(ease(t) * to) + suf;
      if (t < 1 && !motionPaused) requestAnimationFrame(tick); else el.textContent = Math.round((motionPaused ? 1 : ease(t)) * to) + suf;
    };
    requestAnimationFrame(tick);
  };
  const counters = [...document.querySelectorAll(".count-on-view")];
  counters.forEach((el) => {
    el.setAttribute("aria-label", el.dataset.to + (el.dataset.suffix || ""));
    if (!reduceMotion) el.textContent = "0" + (el.dataset.suffix || "");
  });
  const reviews = [...document.querySelectorAll(".review")];
  // Estrellas: empiezan como contorno y se rellenan una por una (solo con animaciones permitidas)
  if (!reduceMotion && reviews.length) document.documentElement.classList.add("stars-fill");
  if (!("IntersectionObserver" in window)) { counters.forEach(run); reviews.forEach((r) => r.classList.add("stars-on")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    if (en.target.classList.contains("count-on-view")) run(en.target);
    else en.target.classList.add("stars-on");
    io.unobserve(en.target);
  }), { threshold: 0.4 });
  counters.forEach((el) => io.observe(el));
  reviews.forEach((r) => io.observe(r));
})();

// ===== ?servicio=… (desde las páginas de cada servicio): preselecciona el servicio =====
(() => {
  const want = new URLSearchParams(location.search).get("servicio");
  const sel = document.getElementById("sol-servicio");
  if (!want || !sel) return;
  const opt = [...sel.options].find((o) => o.value === want);
  if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change")); }
})();

// ===== Atajos a una pregunta (#faq-...): abre esa pregunta al llegar =====
(() => {
  const openFrom = (hash) => {
    if (!hash || hash.length < 2) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el && el.tagName === "DETAILS") el.open = true;
  };
  openFrom(location.hash);
  window.addEventListener("hashchange", () => openFrom(location.hash));
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#faq-"]');
    if (a) openFrom(a.getAttribute("href"));
  });
})();

// ===== Menú "Servicios" desplegable (páginas de cada servicio) =====
document.querySelectorAll(".nav-dd").forEach((dd) => {
  const btn = dd.querySelector(".nav-dd-btn"), list = dd.querySelector(".nav-dd-list");
  if (!btn || !list) return;
  const set = (open) => { btn.setAttribute("aria-expanded", String(open)); list.hidden = !open; };
  set(false);
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", (e) => { if (!dd.contains(e.target)) set(false); });
  dd.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { e.stopPropagation(); set(false); btn.focus(); }
  });
  dd.addEventListener("focusout", (e) => { if (e.relatedTarget && !dd.contains(e.relatedTarget)) set(false); });
  list.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
});

// ===== Al ensanchar la ventana a escritorio con el menú móvil abierto, cerrarlo =====
// (si no, el cuerpo se queda con overflow: hidden y la página no se puede desplazar)
matchMedia("(min-width: 1181px)").addEventListener("change", (m) => { if (m.matches) closeNav(false); });

// ===== Al cambiar entre menú móvil y de escritorio, cerrar el desplegable "Servicios" =====
matchMedia("(min-width: 1181px)").addEventListener("change", () => {
  document.querySelectorAll(".nav-dd-btn").forEach((b) => b.setAttribute("aria-expanded", "false"));
  document.querySelectorAll(".nav-dd-list").forEach((l) => { l.hidden = true; });
});

// Páginas de servicio: palomitas de "Incluye" / "Qué llevar" que se marcan una por una
(() => {
  const lists = document.querySelectorAll(".sp-list");
  if (!lists.length || reduceMotion || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("sp-anim");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.3 });
  lists.forEach((ul) => { [...ul.children].forEach((li, i) => li.style.setProperty("--i", i)); io.observe(ul); });
})();

// ===== Videos de las páginas de servicio: se reproducen solos (sin audio) solo con animaciones permitidas =====
(() => {
  const vids = [...document.querySelectorAll("video.sp-video")];
  if (!vids.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return; // quedan con controles para reproducirlos a mano
  const html = document.documentElement;
  const visible = new Set();
  const sync = () => vids.forEach((v) => {
    const auto = !html.classList.contains("motion-off");
    v.controls = !auto;
    if (auto && visible.has(v)) v.play().catch(() => {}); else if (auto) v.pause();
    if (!auto) v.pause();
  });
  vids.forEach((v) => { v.preload = "metadata"; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    sync();
  }, { threshold: 0.25 });
  vids.forEach((v) => io.observe(v));
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ["class"] });
  sync();
})();

// ===== Hora actual en San José del Pacífico (zona del centro de México, sin horario de verano) =====
(() => {
  const outs = document.querySelectorAll(".js-localtime");
  if (!outs.length || !window.Intl) return;
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat(T.locale, { timeZone: "America/Mexico_City", hour: "numeric", minute: "2-digit" });
  } catch (e) { return; }
  // La hora y la etiqueta van en elementos separados: en teléfonos la barra superior muestra solo la hora
  outs.forEach((o) => {
    o.textContent = "";
    const t = document.createElement("span"); t.className = "lt-time";
    const l = document.createElement("span"); l.className = "lt-label"; l.textContent = " " + T.localLabel;
    o.append(t, l);
  });
  const tick = () => {
    const txt = fmt.format(new Date());
    outs.forEach((o) => { const t = o.firstChild; if (t.textContent !== txt) t.textContent = txt; });
  };
  tick();
  document.querySelectorAll(".local-time").forEach((el) => { el.hidden = false; });
  setInterval(tick, 15000);
})();

// ===== Huevo de pascua: «Recolecta Honguitos» (escribe «hongo» o toca 5 veces el logo del pie) =====
(() => {
  const E = T.egg;
  let box, cv, ctx, hud, msg, playBtn, lastFocus, raf = 0, running = false;
  let state;
  const shroom = new Image();
  shroom.src = new URL("../images/icon-hongo.png", SCRIPT_SRC).href;
  const keys = { left: false, right: false };
  const readBest = () => { try { return +localStorage.getItem("nt-egg-best") || 0; } catch (e) { return 0; } };
  const saveBest = (n) => { try { localStorage.setItem("nt-egg-best", String(n)); } catch (e) { /* sin almacenamiento */ } };

  const build = () => {
    box = document.createElement("div");
    box.className = "egg";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "egg-title");
    box.innerHTML = `<div class="egg-card">
      <div class="egg-top"><h2 id="egg-title">${E.title}</h2><button type="button" class="egg-close" aria-label="${E.close}">×</button></div>
      <p class="egg-hud" aria-hidden="true"></p>
      <canvas width="480" height="360" role="img" aria-label="${E.canvas}"></canvas>
      <p class="egg-msg" role="status">${E.intro} ${E.keys}</p>
      <button type="button" class="btn btn-whatsapp egg-play">${E.play}</button>
    </div>`;
    document.body.append(box);
    cv = box.querySelector("canvas"); ctx = cv.getContext("2d");
    hud = box.querySelector(".egg-hud"); msg = box.querySelector(".egg-msg"); playBtn = box.querySelector(".egg-play");
    box.querySelector(".egg-close").addEventListener("click", close);
    playBtn.addEventListener("click", start);
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Tab") { // foco atrapado dentro del diálogo
        const f = [...box.querySelectorAll("button")];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      const k = e.key.toLowerCase();
      if (running && (k === "arrowleft" || k === "a")) { keys.left = true; e.preventDefault(); }
      if (running && (k === "arrowright" || k === "d")) { keys.right = true; e.preventDefault(); }
    });
    box.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.left = false;
      if (k === "arrowright" || k === "d") keys.right = false;
    });
    const point = (e) => {
      if (!running) return;
      const r = cv.getBoundingClientRect();
      state.target = ((e.clientX - r.left) / r.width) * cv.width;
    };
    cv.addEventListener("pointerdown", (e) => { point(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "mouse") point(e); });
    cv.addEventListener("pointerup", () => { if (state) state.target = null; });
  };

  const open = () => {
    if (box && !box.hidden) return;
    if (!box) build();
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.classList.add("egg-open");
    state = null; drawScene(); updateHud(0, 3);
    msg.textContent = `${E.intro} ${E.keys}`;
    playBtn.textContent = E.play; playBtn.hidden = false;
    playBtn.focus();
  };
  function close() {
    running = false; cancelAnimationFrame(raf);
    box.hidden = true;
    document.body.classList.remove("egg-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  const updateHud = (score, lives) => { hud.textContent = `${E.score}: ${score} · ${E.lives}: ${"♥".repeat(lives) || "0"} · ${E.best}: ${readBest()}`; };

  function start() {
    state = { x: cv.width / 2, target: null, items: [], score: 0, lives: 3, t: 0, next: 0, flash: 0 };
    running = true; playBtn.hidden = true;
    msg.textContent = "";
    box.querySelector(".egg-close").focus({ preventScroll: true });
    cv.focus && cv.setAttribute("tabindex", "-1");
    let prev = performance.now();
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      step(dt); drawScene();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  const step = (dt) => {
    const st = state, W = cv.width, H = cv.height;
    st.t += dt;
    const speed = 300;
    if (keys.left) st.x -= speed * dt;
    if (keys.right) st.x += speed * dt;
    if (st.target != null) st.x += Math.max(-speed * dt, Math.min(speed * dt, st.target - st.x));
    st.x = Math.max(40, Math.min(W - 40, st.x));
    // aparición: más rápido con el tiempo
    st.next -= dt;
    if (st.next <= 0) {
      const cone = Math.random() < Math.min(0.35, 0.15 + st.t / 200);
      st.items.push({ x: 20 + Math.random() * (W - 40), y: -24, v: 90 + Math.min(170, st.t * 4) + Math.random() * 50, cone, r: (Math.random() - .5) * .6 });
      st.next = Math.max(0.35, 1.0 - st.t / 90);
    }
    for (const it of st.items) it.y += it.v * dt;
    const by = H - 34;
    st.items = st.items.filter((it) => {
      if (it.y > by - 14 && it.y < by + 14 && Math.abs(it.x - st.x) < 46) {
        if (it.cone) { st.lives -= 1; st.flash = 0.25; } else { st.score += 1; }
        updateHud(st.score, Math.max(0, st.lives));
        return false;
      }
      return it.y < H + 30;
    });
    st.flash = Math.max(0, st.flash - dt);
    if (st.lives <= 0) {
      running = false;
      const best = Math.max(readBest(), st.score); saveBest(best);
      updateHud(st.score, 0);
      msg.textContent = E.over(st.score, best);
      playBtn.textContent = E.again; playBtn.hidden = false; playBtn.focus();
    }
  };

  // Escena: bosque de noche con los colores del logo
  const drawScene = () => {
    const W = cv.width, H = cv.height, st = state;
    ctx.fillStyle = st && st.flash > 0 ? "#1f5a42" : "#0b2d1c";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(243,238,225,.55)";
    for (let i = 0; i < 26; i++) { const x = (i * 97) % W, y = (i * 53) % 150; ctx.fillRect(x, y, 2, 2); }
    ctx.fillStyle = "#061a10";
    for (let i = 0; i < 9; i++) {
      const x = i * 62 - 10, h = 90 + ((i * 37) % 60);
      ctx.beginPath(); ctx.moveTo(x, H - 20); ctx.lineTo(x + 30, H - 20 - h); ctx.lineTo(x + 60, H - 20); ctx.fill();
    }
    ctx.fillStyle = "#0d2d1f"; ctx.fillRect(0, H - 20, W, 20);
    if (!st) { drawItem({ x: W / 2 - 40, y: 120, cone: false, r: -.2 }); drawItem({ x: W / 2 + 40, y: 150, cone: true, r: .2 }); drawBasket(W / 2); return; }
    st.items.forEach(drawItem);
    drawBasket(st.x);
  };
  const drawItem = (it) => {
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r);
    if (it.cone) { // piña de pino
      ctx.fillStyle = "#adb4a6";
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#0b2d1c"; ctx.lineWidth = 2;
      for (let k = -10; k <= 10; k += 6) { ctx.beginPath(); ctx.moveTo(-10, k); ctx.lineTo(0, k + 5); ctx.lineTo(10, k); ctx.stroke(); }
    } else if (shroom.complete && shroom.naturalWidth) {
      ctx.drawImage(shroom, -20, -20, 40, 40);
    } else {
      ctx.fillStyle = "#f3eee1"; ctx.beginPath(); ctx.arc(0, -4, 14, Math.PI, 0); ctx.fill(); ctx.fillRect(-4, -4, 8, 14);
    }
    ctx.restore();
  };
  const drawBasket = (x) => {
    const y = cv.height - 34;
    ctx.fillStyle = "#f3eee1";
    ctx.beginPath(); ctx.moveTo(x - 44, y - 10); ctx.lineTo(x + 44, y - 10); ctx.lineTo(x + 34, y + 14); ctx.lineTo(x - 34, y + 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#0b2d1c"; ctx.lineWidth = 2;
    for (let k = -30; k <= 30; k += 12) { ctx.beginPath(); ctx.moveTo(x + k, y - 9); ctx.lineTo(x + k * .8, y + 13); ctx.stroke(); }
    ctx.strokeStyle = "#f3eee1"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 10, 30, Math.PI, 0); ctx.stroke();
  };

  // Disparadores secretos
  const words = ["hongo", "mushroom"];
  let typed = "";
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    typed = (typed + e.key.toLowerCase()).slice(-10);
    if (words.some((w) => typed.endsWith(w))) { typed = ""; open(); }
  });
  // Código Konami: ↑ ↑ ↓ ↓ ← → ← → B A
  const konami = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let kpos = 0;
  document.addEventListener("keydown", (e) => {
    if (box && !box.hidden) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    const k = e.key.toLowerCase();
    kpos = k === konami[kpos] ? kpos + 1 : (k === konami[0] ? 1 : 0);
    if (kpos === konami.length) { kpos = 0; open(); }
  });
  // Enlace secreto: cualquier página con #juego o #game
  const fromHash = () => { if (/^#(juego|game)$/i.test(location.hash)) open(); };
  fromHash();
  window.addEventListener("hashchange", fromHash);
  // Tocar 3 veces la luna (o el sol de día) en la portada
  const orb = document.querySelector(".sky-orb");
  if (orb) {
    let otaps = 0, otimer = 0;
    (orb.closest(".hero") || document.body).addEventListener("click", (e) => {
      if (e.target.closest("a, button, input, select, textarea, label")) return;
      const r = orb.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) > r.width * 0.32) return;
      otaps += 1; clearTimeout(otimer);
      otimer = setTimeout(() => { otaps = 0; }, 2500);
      if (otaps >= 3) { otaps = 0; open(); }
    });
  }
  // Un honguito aparece al azar en el pie (unos 10 s); un toque abre el juego
  const foot = document.querySelector(".site-footer");
  if (foot) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "egg-shroom";
    btn.hidden = true;
    btn.setAttribute("aria-label", E.shroom);
    btn.innerHTML = `<img src="${shroom.src}" alt="" width="28" height="28">`;
    foot.appendChild(btn);
    let inView = false, showT = 0, hideT = 0, held = false, firstShown = false;
    const rand = (a, b) => a + Math.random() * (b - a);
    const hide = () => {
      if (held) { hideT = setTimeout(hide, 1000); return; } // no desaparece bajo el cursor o con foco
      btn.classList.remove("is-up");
      hideT = setTimeout(() => { btn.hidden = true; schedule(rand(12000, 30000)); }, 400);
    };
    const show = () => {
      if (!inView || (box && !box.hidden)) { schedule(rand(3000, 8000)); return; }
      place();
      btn.hidden = false; firstShown = true;
      requestAnimationFrame(() => requestAnimationFrame(() => btn.classList.add("is-up")));
      hideT = setTimeout(hide, 10000);
    };
    // Busca un lugar libre en todo el pie (sin tapar texto, enlaces, íconos, el mapa ni los botones flotantes)
    // y evita repetir el lugar anterior.
    let lastSpot = null;
    const obstacles = () => {
      const out = [];
      const add = (r) => { if (r.width && r.height) out.push(r); };
      const walker = document.createTreeWalker(foot, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim() || btn.contains(n)) continue;
        range.selectNodeContents(n); [...range.getClientRects()].forEach(add);
      }
      foot.querySelectorAll("a, button, img, svg, iframe, input, .map, .btn").forEach((el) => {
        if (el !== btn && !btn.contains(el)) add(el.getBoundingClientRect());
      });
      document.querySelectorAll(".quick-actions > *").forEach((el) => add(el.getBoundingClientRect()));
      return out;
    };
    const place = () => {
      const f = foot.getBoundingClientRect(), S = 44, pad = 8;
      const obs = obstacles();
      const free = (x, y) => obs.every((r) => x + S + pad <= r.left || x - pad >= r.right || y + S + pad <= r.top || y - pad >= r.bottom);
      const minX = f.left + 8, maxX = f.right - S - 8;
      const minY = f.top - 14, maxY = Math.min(f.bottom, innerHeight) - S - 8;
      let spot = null;
      for (let i = 0; i < 200 && !spot; i++) {
        const x = rand(minX, maxX), y = rand(minY, Math.max(minY, maxY));
        if (y + S < 0 || !free(x, y)) continue;
        if (lastSpot && Math.hypot(x - f.left - lastSpot[0], y - f.top - lastSpot[1]) < 160 && i < 150) continue;
        spot = [x - f.left, y - f.top];
      }
      if (!spot) spot = [rand(.08, .88) * f.width - S / 2, -14]; // reserva: el borde superior del pie
      lastSpot = spot;
      btn.style.left = `${Math.round(spot[0])}px`;
      btn.style.top = `${Math.round(spot[1])}px`;
    };
    window.addEventListener("resize", () => { if (!btn.hidden) { clearTimeout(hideT); held = false; hide(); } });
    function schedule(ms) { clearTimeout(showT); showT = setTimeout(show, ms); }
    ["pointerenter", "focus"].forEach((ev) => btn.addEventListener(ev, () => { held = true; }));
    ["pointerleave", "blur"].forEach((ev) => btn.addEventListener(ev, () => { held = false; }));
    btn.addEventListener("click", () => {
      clearTimeout(hideT); held = false;
      btn.classList.remove("is-up"); btn.hidden = true;
      open();
      schedule(rand(15000, 35000));
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((ents) => {
        const was = inView; inView = ents[0].isIntersecting;
        if (inView && !was && btn.hidden) schedule(firstShown ? rand(1500, 4000) : 800);
        if (!inView) clearTimeout(showT);
      }, { threshold: 0.15 }).observe(foot);
    }
  }
  const logo = document.querySelector(".footer-logo");
  if (logo) {
    let taps = 0, timer = 0;
    logo.addEventListener("click", () => {
      taps += 1; clearTimeout(timer);
      timer = setTimeout(() => { taps = 0; }, 2500);
      if (taps >= 5) { taps = 0; open(); }
    });
  }
})();
