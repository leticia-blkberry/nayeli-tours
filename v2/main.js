// Nadxheelii Tours — Versión 2
const WHATSAPP_NUMBER = "529511067789";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
let motionOff = false;
try { motionOff = localStorage.getItem("nt2-motion-off") === "1"; } catch (e) {}

// ===== Enlaces de WhatsApp con mensaje =====
document.querySelectorAll(".js-wa").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(a.dataset.msg || "¡Hola!")}`;
  a.target = "_blank";
  a.rel = "noopener";
});

// ===== Pestaña nueva: aviso para lectores de pantalla =====
document.querySelectorAll('a[target="_blank"]').forEach((a) => {
  if (a.querySelector(".sr-only.new-tab")) return;
  const s = document.createElement("span");
  s.className = "sr-only new-tab";
  s.textContent = " (se abre en una pestaña nueva)";
  a.append(s);
  if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", a.getAttribute("aria-label") + " (se abre en una pestaña nueva)");
});

// ===== Año =====
const y = document.getElementById("year");
if (y) y.textContent = new Date().getFullYear();

// ===== Menú móvil =====
(() => {
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  if (!btn || !nav) return;
  const set = (open) => {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); }
  });
  // Tocar o hacer clic fuera del menú lo cierra
  document.addEventListener("click", (e) => {
    if (btn.getAttribute("aria-expanded") === "true" && !nav.contains(e.target)) set(false);
  });
  // Si el foco sale del menú con Tab, se cierra
  nav.addEventListener("focusout", (e) => {
    if (btn.getAttribute("aria-expanded") === "true" && e.relatedTarget && !nav.contains(e.relatedTarget)) set(false);
  });
  // Al pasar a escritorio, reiniciar el estado del menú
  matchMedia("(min-width: 1001px)").addEventListener("change", (m) => { if (m.matches) set(false); });
})();

// ===== Contadores =====
const countUp = (el, delay) => {
  const to = Number(el.dataset.to), suffix = el.dataset.suffix || "";
  const final = to.toLocaleString("es-MX") + suffix;
  el.setAttribute("aria-label", final);
  if (reduceMotion || motionOff) { el.textContent = final; return; }
  el.textContent = "0" + suffix;
  setTimeout(() => {
    const t0 = performance.now(), dur = 1800;
    const step = (t) => {
      if (motionOff) { el.textContent = final; return; }
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("es-MX") + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, delay);
};
document.querySelectorAll(".hero-stats .count").forEach((el) => countUp(el, 500));

// ===== Al entrar en pantalla: contador de opiniones, estrellas y aparición suave =====
(() => {
  const onView = document.querySelectorAll(".count-view");
  const quotes = document.querySelectorAll(".quote");
  const pieces = document.querySelectorAll(".head, .bento-card, .steps, .reviews-score, .quote, .g, .split > *, .checks li, .faq-side, .qa, .event-list li, .res > *, .footer-big");
  if (!("IntersectionObserver" in window)) {
    onView.forEach((el) => countUp(el, 0));
    quotes.forEach((q) => q.classList.add("on"));
    return;
  }
  const once = (els, fn, opts) => {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { fn(en.target); io.unobserve(en.target); }
    }), opts || { threshold: 0.35 });
    els.forEach((el) => io.observe(el));
  };
  onView.forEach((el) => { if (!reduceMotion && !motionOff) el.textContent = "0" + (el.dataset.suffix || ""); });
  once(onView, (el) => countUp(el, 0));
  once(quotes, (q) => q.classList.add("on"));
  if (reduceMotion) return;
  pieces.forEach((el) => {
    el.classList.add("rise");
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("rise"));
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el) * 0.08, 0.5).toFixed(2)}s`);
  });
  once(pieces, (el) => el.classList.add("in"), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
})();

// ===== Cómo funciona: flechas que desplazan una tarjeta =====
(() => {
  const list = document.querySelector(".steps");
  if (!list) return;
  document.querySelectorAll(".round[data-scroll]").forEach((b) => b.addEventListener("click", () => {
    const card = list.querySelector(".step");
    const w = card ? card.getBoundingClientRect().width + 18 : 300;
    list.scrollBy({ left: Number(b.dataset.scroll) * w, behavior: reduceMotion ? "auto" : "smooth" });
  }));
})();

// ===== Eventos: parallax del fondo =====
(() => {
  const sec = document.getElementById("eventos");
  const bg = sec && sec.querySelector(".events-bg");
  if (!bg || reduceMotion) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    if (motionOff) { bg.style.setProperty("--p", "0px"); return; }
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const progress = (innerHeight / 2 - (r.top + r.height / 2)) / (innerHeight + r.height);
    bg.style.setProperty("--p", `${(progress * r.height * 0.3).toFixed(1)}px`);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();

// ===== Pausar animaciones (WCAG 2.2.2) =====
(() => {
  const btn = document.querySelector(".motion-toggle");
  const video = document.querySelector(".hero-video");
  const apply = () => {
    root.classList.toggle("motion-off", motionOff);
    if (btn) {
      btn.setAttribute("aria-pressed", String(motionOff));
      const label = motionOff ? "Reanudar animaciones" : "Pausar animaciones";
      btn.setAttribute("aria-label", label);
      btn.title = label;
    }
    if (video) {
      if (motionOff || reduceMotion) video.pause();
      else video.play().catch(() => {});
    }
  };
  if (video && reduceMotion) { video.removeAttribute("autoplay"); video.pause(); }
  apply();
  if (btn) btn.addEventListener("click", () => {
    motionOff = !motionOff;
    try { localStorage.setItem("nt2-motion-off", motionOff ? "1" : "0"); } catch (e) {}
    apply();
  });
})();

// ===== "Solicitar fecha" desde un servicio: preselecciona el servicio =====
document.querySelectorAll("[data-service]").forEach((a) => a.addEventListener("click", () => {
  const sel = document.getElementById("sol-servicio");
  if (!sel) return;
  sel.value = a.dataset.service;
  sel.dispatchEvent(new Event("change"));
}));

// ===== Formulario de solicitud: arma un mensaje de WhatsApp, NO reserva =====
(() => {
  const form = document.getElementById("solicitud");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const service = $("sol-servicio"), date = $("sol-fecha"), time = $("sol-hora"),
    people = $("sol-personas"), name = $("sol-nombre"), notes = $("sol-notas"), adult = $("sol-mayor");
  const adultBox = form.querySelector("[data-adult]");
  const status = form.querySelector(".form-status");

  const today = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  date.min = iso(today);

  const errorEl = (f) => $(f.id + "-error");
  const clear = (f) => { f.removeAttribute("aria-invalid"); errorEl(f).textContent = ""; };
  const fail = (f, msg) => { f.setAttribute("aria-invalid", "true"); errorEl(f).textContent = msg; };
  const needsAdult = () => /Medicina|paquete/.test(service.value);
  const syncAdult = () => { adultBox.hidden = !needsAdult(); if (adultBox.hidden) clear(adult); };
  service.addEventListener("change", syncAdult);
  syncAdult();

  const validate = () => {
    [service, date, time, people, name, adult].forEach(clear);
    const bad = [];
    if (!service.value) { fail(service, "Elige el servicio que te interesa."); bad.push(service); }
    if (!date.value) { fail(date, "Elige la fecha que prefieres."); bad.push(date); }
    else if (date.value < date.min) { fail(date, "Elige una fecha de hoy en adelante."); bad.push(date); }
    if (!time.value) { fail(time, "Elige un horario (o «Soy flexible»)."); bad.push(time); }
    const n = Number(people.value);
    if (!Number.isInteger(n) || n < 1 || n > 30) { fail(people, "Escribe un número de personas entre 1 y 30."); bad.push(people); }
    if (!name.value.trim()) { fail(name, "Escribe tu nombre."); bad.push(name); }
    if (needsAdult() && !adult.checked) { fail(adult, "Para la experiencia con hongos todas las personas deben ser mayores de 18 años."); bad.push(adult); }
    return bad;
  };
  [service, date, time, people, name, adult].forEach((f) =>
    f.addEventListener(f.type === "checkbox" || f.tagName === "SELECT" ? "change" : "input", () => { if (f.getAttribute("aria-invalid")) clear(f); }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad.length) {
      status.textContent = bad.length === 1 ? "Revisa el campo marcado." : `Revisa los ${bad.length} campos marcados.`;
      bad[0].focus();
      return;
    }
    const [yy, m, d] = date.value.split("-").map(Number);
    const fecha = new Date(yy, m - 1, d).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const lines = [
      "¡Hola! Quiero *solicitar* una fecha (entiendo que aún no está confirmada):",
      `• Servicio: ${service.value}`,
      `• Fecha: ${fecha}`,
      `• Horario: ${time.value}`,
      `• Personas: ${people.value}`,
      `• Nombre: ${name.value.trim()}`,
    ];
    if (notes.value.trim()) lines.push(`• Comentarios: ${notes.value.trim()}`);
    if (needsAdult()) lines.push("• Todas las personas son mayores de 18 años.");
    lines.push("", "Quedo pendiente de su confirmación. ¡Gracias!");
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    const win = window.open(url, "_blank");
    if (win) {
      win.opener = null;
      status.textContent = "Abrimos WhatsApp con tu solicitud. Envía el mensaje para que lo recibamos. Tu fecha queda confirmada solo cuando te respondamos.";
    } else {
      status.textContent = "";
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.className = "tl"; a.textContent = "Abrir WhatsApp con tu solicitud";
      status.append("Tu navegador bloqueó la ventana. ", a, ". Tu fecha queda confirmada solo cuando te respondamos.");
    }
  });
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

// ===== Al cambiar entre menú móvil y de escritorio, cerrar el desplegable "Servicios" =====
matchMedia("(min-width: 1001px)").addEventListener("change", () => {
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
