#!/usr/bin/env python3
"""Genera las páginas de cada servicio (v1 y v2) a partir de la portada.

Copia el <head>, el encabezado y el pie de página de index.html (v1) y de
v2/index.html (v2), ajusta las rutas para una carpeta más abajo y agrega el
contenido de cada servicio. Vuelve a correrlo después de cambiar el encabezado,
el pie o los datos de un servicio:

    python3 tools/service_pages.py

Los datos vienen de los mensajes de la clienta (ver CLAUDE.md): no inventes
precios, horarios ni políticas aquí.
"""
import html
import json
import re
from pathlib import Path

sys_path_tools = Path(__file__).resolve().parent
import sys
sys.path.insert(0, str(sys_path_tools))
from titlecase import all_titles  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://leticia-blkberry.github.io/nayeli-tours/"
ARROW = ('<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" '
         'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>')
CHECK = ('<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12.5l4 4 8-9" fill="none" '
         'stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')
DEPOSIT = "Para cualquiera de nuestros servicios se requiere un anticipo del 50% para mayor seguridad."

PAGES = [
    {
        "slug": "honguitos",
        "name": "Honguitos con guía",
        "service": "Medicina con hongos",
        "title": "Honguitos con guía en San José del Pacífico, Oaxaca · Nadxheelii Tours",
        "description": "Experiencia con hongos mágicos en el bosque de San José del Pacífico, acompañada por tu guía. De 3 a 4 horas, $800 MXN por persona (a partir de 2). Solo mayores de 18 años.",
        "kicker": "Medicina · Experiencia principal",
        "h1": "Honguitos con guía en San José del Pacífico",
        "lead": "Nuestra experiencia principal: exploración consciente con hongos mágicos, acompañada por tu guía en todo momento. La experiencia se realiza en el bosque.",
        "price": "$800", "unit": "MXN por persona", "price_value": "800",
        "price_note": "A partir de 2 personas · $1,000 MXN si vienes solo. Si no requieres acompañamiento, también puedes solo adquirirlos; pregúntanos.",
        "img": "images/galeria/hongos.jpg", "w": 900, "h": 1074,
        "alt": "Racimo de hongos silvestres que crecen en el bosque",
        "facts": [("Duración", "de 3 a 4 horas aprox."), ("Lugar", "en el bosque"),
                  ("Precio", "$800 MXN por persona, a partir de 2"), ("Si vienes solo", "$1,000 MXN"),
                  ("Temporada de lluvias", "de junio a septiembre el precio puede variar")],
        "lists": [("Incluye", ["Tu guía en todo momento", "Honguitos medicinales"]),
                  ("Qué llevar", ["Llegar en ayunas", "Agua y fruta por si se necesita", "Ropa abrigadora y cómoda",
                                  "Impermeable en temporada de lluvias"])],
        "requirements": "Solo mayores de 18 años. Si tienes alguna condición de salud o tomas medicamentos, platícalo con nosotros antes de reservar.",
        "msg": "¡Hola! Quiero información sobre la experiencia de honguitos con guía con Nadxheelii Tours.",
    },
    {
        "slug": "temazcal",
        "name": "Temazcal",
        "service": "Temazcal",
        "title": "Temazcal en San José del Pacífico, Oaxaca · Nadxheelii Tours",
        "description": "Temazcal privado en San José del Pacífico: limpia energética, baño de vapor con plantas medicinales, miel para exfoliar y té caliente. $500 MXN por persona (a partir de 2).",
        "kicker": "Temazcal · San José del Pacífico",
        "h1": "Temazcal en San José del Pacífico",
        "lead": "Antes de iniciar hacemos una limpia energética. Después, un baño de vapor con plantas medicinales y música relajante, con miel para exfoliar la piel y té caliente durante el temazcal.",
        "price": "$500", "unit": "MXN por persona", "price_value": "500",
        "price_note": "Temazcal privado, a partir de 2 personas · Grupos: precio especial.",
        "img": "images/servicios/temazcal.jpg", "w": 720, "h": 960,
        "alt": "Temazcal tradicional: horno de adobe redondo con techo de lámina, leña y brasas en la base",
        "facts": [("Duración", "1 hora"), ("Capacidad", "hasta 6 personas"),
                  ("Privado", "$500 MXN por persona, a partir de 2"), ("Grupos", "precio especial")],
        "lists": [("Incluye", ["Limpia energética antes de iniciar", "Baño de vapor con plantas medicinales",
                               "Miel para exfoliar la piel", "Té caliente durante el temazcal", "Música relajante"]),
                  ("Qué llevar", ["Toalla", "Traje de baño o shorts", "Ropa abrigadora para la salida"])],
        "requirements": "No padecer claustrofobia ni presión alta.",
        "msg": "¡Hola! Quiero información sobre el temazcal con Nadxheelii Tours.",
    },
    {
        "slug": "senderismo",
        "name": "Senderismo",
        "service": "Senderismo",
        "title": "Senderismo en San José del Pacífico, Oaxaca · Nadxheelii Tours",
        "description": "Caminatas guiadas por el bosque de niebla de San José del Pacífico, con ruta al Cerro La Postema (7 km). Aprox. 3 horas, $250 MXN por persona (a partir de 2).",
        "kicker": "Senderismo · San José del Pacífico",
        "h1": "Senderismo en San José del Pacífico",
        "lead": "Recorridos guiados entre pinos, musgo y neblina. Manejamos diferentes rutas; una de ellas sube al Cerro La Postema.",
        "price": "$250", "unit": "MXN por persona", "price_value": "250",
        "price_note": "A partir de 2 personas · Más de 10 personas: precio especial.",
        "img": "images/senderismo/bosque-niebla.jpg", "w": 720, "h": 960,
        "img_lg": "images/senderismo/bosque-niebla-lg.jpg",
        "alt": "Caminantes entre pinos altos cubiertos de musgo, en el bosque de niebla con el suelo cubierto de hojas de pino",
        "videos": [("videos/senderismo-1.mp4", "images/senderismo/video-1.jpg", "Caminata por un sendero de tierra entre árboles altos y neblina"),
                   ("videos/senderismo-2.mp4", "images/senderismo/video-2.jpg", "Rayos de sol atraviesan la niebla del bosque")],
        "facts": [("Duración", "aprox. 3 horas (según la ruta)"), ("Ruta Cerro La Postema", "7 km, aprox. 2 h 30 min"),
                  ("Grupo", "sin límite definido"), ("Más de 10 personas", "precio especial")],
        "lists": [("Qué llevar", ["Ropa y calzado cómodos", "Agua", "Muchas ganas de explorar"])],
        "requirements": "No tener alguna enfermedad crónica.",
        "msg": "¡Hola! Quiero información sobre senderismo con Nadxheelii Tours.",
    },
    {
        "slug": "hospedaje",
        "name": "Hospedaje",
        "service": "Hospedaje",
        "title": "Hospedaje en San José del Pacífico, Oaxaca · Nadxheelii Tours",
        "description": "Habitaciones sencillas y acogedoras en San José del Pacífico, rodeadas de bosque. $500 MXN la noche para 2 personas, con baño privado, agua caliente, toallas y papel higiénico.",
        "kicker": "Hospedaje · San José del Pacífico",
        "h1": "Hospedaje en San José del Pacífico",
        "lead": "Habitaciones sencillas y acogedoras para descansar rodeado de bosque, con espacios para contemplar, hamacas y vistas al atardecer.",
        "price": "$500", "unit": "MXN por noche", "price_value": "500",
        "price_note": "Para 2 personas.",
        "img": "images/servicios/hospedaje.jpg", "w": 720, "h": 960,
        "alt": "Habitación de madera con cama matrimonial, cobija tejida de colores y puerta abierta a un balcón con vista al bosque",
        "facts": [("Precio", "$500 MXN la noche"), ("Capacidad", "2 personas")],
        "lists": [("Incluye", ["Baño privado", "Agua caliente", "Toallas", "Papel higiénico"])],
        "requirements": None,
        "msg": "¡Hola! Quiero información sobre hospedaje con Nadxheelii Tours.",
    },
    {
        "slug": "mushroom-shop",
        "name": "The Mushroom Shop",
        "service": None,
        "title": "The Mushroom Shop · Tiendita de artesanías en San José del Pacífico · Nadxheelii Tours",
        "description": "The Mushroom Shop, la tiendita de artesanías de Nadxheelii Tours en San José del Pacífico, Oaxaca. Llévate un recuerdo de la montaña.",
        "kicker": "Tiendita de artesanías · San José del Pacífico",
        "h1": "The Mushroom Shop",
        "lead": "Llévate un recuerdo de la montaña: visita nuestra tiendita de artesanías. Pregúntanos por WhatsApp qué tenemos disponible.",
        "price": None,
        "img": "images/mushroom-shop.jpg", "w": 600, "h": 800,
        "alt": "Fachada de The Mushroom Shop de noche: letrero de neón con hongos de colores, foquitos cálidos y gorros tejidos colgados en la ventana",
        "facts": [], "lists": [], "requirements": None,
        "msg": "¡Hola! Quiero información sobre The Mushroom Shop.",
    },
]

VERSIONS = {
    "v1": {"src": ROOT / "index.html", "out": ROOT, "assets": "", "wa_class": "js-whatsapp",
           "wa_href": "../#contacto", "hongos": "../#svc-hongos", "canonical": True, "link": "inline-link", "more_btn": "btn btn-sm btn-ghost", "shrooms": True},
    "v2": {"src": ROOT / "v2" / "index.html", "out": ROOT / "v2", "assets": "../", "wa_class": "js-wa",
           "wa_href": "https://wa.me/529511067789", "hongos": "../#v2-hongos", "canonical": False, "link": "tl", "sizes": "100vw"},
}

SKIP = re.compile(r"^(#contenido$|https?:|mailto:|tel:|data:|/|javascript:)")


def relink(fragment, top="../"):
    """Rutas de la portada -> rutas una carpeta más abajo.

    `top` is where "#top" goes: the home page for the logo in the header,
    the top of this same page for "Volver arriba" in the footer."""
    def fix(m):
        attr, val = m.group(1), m.group(2)
        if SKIP.match(val):
            return m.group(0)
        if val == "#top":
            val = top
        elif val.startswith("#"):
            val = "../" + val
        else:
            val = "../" + val
        return f'{attr}="{val}"'
    return re.sub(r'\b(href|src|poster)="([^"]*)"', fix, fragment)


def esc(t):
    return html.escape(t, quote=True)


def body(p, v):
    a = v["assets"]
    wa = (f'<a class="sp-btn sp-btn-ghost {v["wa_class"]}" href="{v["wa_href"]}" data-msg="{esc(p["msg"])}">'
          f'Preguntar por WhatsApp</a>')
    if p["service"]:
        actions = (f'<a class="sp-btn" href="../?servicio={p["service"].replace(" ", "%20")}#reservar" data-service="{p["service"]}">'
                   f'Solicitar fecha {ARROW}</a>\n          {wa}')
    else:
        actions = wa
    price = ""
    if p["price"]:
        price = (f'\n        <p class="sp-price"><span>{p["price"]}</span> {p["unit"]}</p>'
                 f'\n        <p class="sp-price-note">{p["price_note"]}</p>')
    blocks = []
    if p["facts"]:
        rows = "".join(f'<div><dt>{k}</dt><dd>{val}</dd></div>' for k, val in p["facts"])
        blocks.append(f'<section class="sp-block" aria-labelledby="sp-datos"><h2 id="sp-datos">Datos</h2>'
                      f'<dl class="sp-facts">{rows}</dl></section>')
    for i, (title, items) in enumerate(p["lists"]):
        lis = "".join(f'<li>{CHECK}{x}</li>' for x in items)
        blocks.append(f'<section class="sp-block" aria-labelledby="sp-l{i}"><h2 id="sp-l{i}">{title}</h2>'
                      f'<ul class="sp-list">{lis}</ul></section>')
    if p["requirements"]:
        blocks.append(f'<section class="sp-block" aria-labelledby="sp-req"><h2 id="sp-req">Requisitos</h2>'
                      f'<p>{p["requirements"]}</p><p class="sp-more-link"><a class="{v.get("more_btn", v["link"])}" href="../#faq-salud">Ver requisitos de salud</a></p></section>')
    details = ""
    if blocks:
        details = '\n    <div class="sp-wrap sp-details">\n      ' + "\n      ".join(blocks) + "\n    </div>"
    videos = ""
    if p.get("videos"):
        # Clips de la clienta: sin audio; se reproducen solos solo si se permiten animaciones (main.js)
        figs = "".join(f'<figure class="sp-video-fig"><video class="sp-video" src="{a}../{src}" poster="{a}../{poster}" width="960" height="540" '
                       f'muted loop playsinline preload="none" controls aria-label="{esc(cap)}"></video><figcaption>{cap}</figcaption></figure>'
                       for src, poster, cap in p["videos"])
        videos = (f'\n    <section class="sp-wrap sp-videos" aria-labelledby="sp-vid"><h2 id="sp-vid">Así se vive el sendero</h2>'
                  f'<div class="sp-video-grid">{figs}</div></section>')
    note = ""
    if p["service"]:
        note = (f'\n    <div class="sp-wrap"><p class="sp-note"><strong>Esto es una solicitud, no una reservación.</strong> '
                f'Tu fecha queda confirmada únicamente cuando te respondamos por WhatsApp. {DEPOSIT} '
                f'<a class="{v["link"]}" href="../#faq-como-reservo">¿Cómo reservo?</a></p></div>')
    others = []
    for o in PAGES:
        if o["slug"] == p["slug"]:
            continue
        others.append((f'../{o["slug"]}/', o["name"], o["kicker"].split(" · ")[0]))
    cards = "".join(f'<li><a class="sp-btn sp-other" href="{href}">{n}{ARROW}</a></li>' for href, n, k in others)
    shrooms = ""
    if v.get("shrooms"):
        # Hongos del logo en las esquinas inferiores, como en la portada (decorativos)
        g = "".join(f'<g transform="rotate({r} {cx} {cy})"><g class="shroom {c}"><image href="{a}../images/icon-hongo.png" x="{x}" y="{y}" width="{w}" height="{w}"/></g></g>'
                    for r, cx, cy, c, x, y, w in [(6, 150, 274, "s2", 72.1, 136.7, 155.8), (-12, 40, 286, "s3", -27.5, 167.0, 135.1),
                                                  (-4, 95, 314, "s1", -16.7, 117.1, 223.4), (10, 245, 306, "s3", 182.7, 196.1, 124.7),
                                                  (16, 305, 314, "s2", 263.4, 240.8, 83.1)])
        shrooms = "".join(f'\n    <svg class="sp-shrooms sp-shrooms-{side}" viewBox="0 0 340 340" aria-hidden="true" focusable="false">{g}</svg>'
                          for side in ("left", "right"))
    # Ruta de navegación (breadcrumb): solo v1; v2 no la usa (pedido de la clienta)
    crumbs = ""
    if v.get("crumbs"):
        crumbs = ('\n    <nav class="sp-wrap sp-crumbs" aria-label="Ruta de navegación">\n'
                  f'      <ol><li><a href="../">Inicio</a></li><li><a href="../#servicios">Servicios</a></li><li><span aria-current="page">{p["name"]}</span></li></ol>\n'
                  '    </nav>')
    srcset = ""
    # WebP más ligero cuando existe junto al JPEG (solo las fotos que ganan sin perder calidad)
    webp = p["img"].rsplit(".", 1)[0] + ".webp"
    has_webp = (ROOT / webp).exists() and not p.get("img_lg")
    webp_src = f'<picture><source srcset="{a}../{webp}" type="image/webp">' if has_webp else ""
    webp_end = "</picture>" if has_webp else ""
    if p.get("img_lg"):
        srcset = f' srcset="{a}../{p["img"]} 720w, {a}../{p["img_lg"]} 1200w" sizes="{v.get("sizes", "(min-width: 900px) 45vw, 100vw")}"'
    return f'''  <main id="contenido" tabindex="-1" class="sp">
   <div class="sp-top">{shrooms}{crumbs}
    <section class="sp-wrap sp-hero" aria-labelledby="sp-title">
      <div class="sp-hero-text">
        <p class="sp-kicker">{p["kicker"]}</p>
        <h1 id="sp-title">{p["h1"]}</h1>
        <p class="sp-lead">{p["lead"]}</p>{price}
        <div class="sp-actions">
          {actions}
        </div>
      </div>
      <figure class="sp-photo">{webp_src}<img src="{a}../{p["img"]}"{srcset} alt="{esc(p["alt"])}" width="{p["w"]}" height="{p["h"]}" decoding="async" fetchpriority="high">{webp_end}</figure>
    </section>
   </div>{details}{videos}{note}
    <section class="sp-wrap sp-more" aria-labelledby="sp-otros">
      <h2 id="sp-otros">Otros servicios</h2>
      <ul class="sp-others">{cards}</ul>
    </section>
  </main>
'''


def head(src_head, p, v, url):
    h = relink(src_head)
    h = re.sub(r"<title>.*?</title>", f"<title>{esc(p['title'])}</title>", h, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(p["description"])}">', h)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{esc(p["h1"])} · Nadxheelii Tours">', h)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(p["description"])}">', h)
    h = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{SITE}{p["img"]}">', h)
    extra = ""
    if v["canonical"]:
        extra += f'  <link rel="canonical" href="{url}">\n'
        if p["service"]:
            data = {"@context": "https://schema.org", "@type": "Service", "name": p["h1"], "serviceType": p["name"],
                    "description": p["lead"], "url": url, "image": SITE + p["img"],
                    "areaServed": "San José del Pacífico, Oaxaca, México",
                    "provider": {"@type": "LocalBusiness", "name": "Nadxheelii Tours", "telephone": "+52 951 106 7789",
                                 "address": {"@type": "PostalAddress", "addressLocality": "San José del Pacífico",
                                             "addressRegion": "Oaxaca", "addressCountry": "MX"}},
                    "offers": {"@type": "Offer", "price": p["price_value"], "priceCurrency": "MXN",
                               "description": f'{p["price"]} {p["unit"]}. {p["price_note"]}'}}
        else:
            data = {"@context": "https://schema.org", "@type": "Store", "name": p["name"], "description": p["lead"],
                    "url": url, "image": SITE + p["img"], "telephone": "+52 951 106 7789",
                    "address": {"@type": "PostalAddress", "addressLocality": "San José del Pacífico",
                                "addressRegion": "Oaxaca", "addressCountry": "MX"}}
        extra += '  <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>\n"
    return h.replace("</head>", extra + "</head>")


def build():
    written = []
    for name, v in VERSIONS.items():
        if not v["src"].exists():  # v2 archivada (rama archive-v2): se omite
            continue
        src = v["src"].read_text()
        i_head = src.index("</head>") + len("</head>")
        i_main = src.index('  <main id="contenido"')
        i_end = src.index("  </main>") + len("  </main>\n")
        src_head, top, bottom = src[:i_head], src[i_head:i_main], src[i_end:]
        top, bottom = relink(top), relink(bottom, top="#contenido")
        # The page's own link in the menu/footer: mark the current page.
        for p in PAGES:
            url = SITE + ("v2/" if name == "v2" else "") + p["slug"] + "/"
            foot = bottom.replace(f'href="../{p["slug"]}/"', f'href="./" aria-current="page"')
            here = top.replace(f'href="../{p["slug"]}/"', f'href="./" aria-current="page"')
            page = head(src_head, p, v, url) + here + body(p, v) + foot
            out = v["out"] / p["slug"] / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(all_titles(page, "es"))
            written.append(str(out.relative_to(ROOT)))
    # Sitemap (solo v1; v2 es noindex)
    urls = [SITE] + [SITE + p["slug"] + "/" for p in PAGES]
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    return written


# ===== Páginas 404 (una por versión) =====
# GitHub Pages sirve /404.html (raíz) para cualquier ruta que no existe; esa página
# manda a /v2/404.html cuando la ruta perdida está dentro de /v2/. Como pueden
# mostrarse en cualquier profundidad de URL, todas sus rutas son absolutas.
BASE = "/nayeli-tours/"


def absolutize(fragment, prefix, top):
    def fix(m):
        attr, val = m.group(1), m.group(2)
        if SKIP.match(val):
            return m.group(0)
        if val == "#top":
            val = top
        else:
            val = prefix + val
        return f'{attr}="{val}"'
    return re.sub(r'\b(href|src|poster)="([^"]*)"', fix, fragment)


NF_LINKS = [("", "Inicio"), ("#servicios", "Servicios y precios"), ("honguitos/", "Honguitos con guía"),
            ("senderismo/", "Senderismo"), ("temazcal/", "Temazcal"), ("hospedaje/", "Hospedaje"),
            ("mushroom-shop/", "The Mushroom Shop"), ("#preguntas", "Preguntas frecuentes"),
            ("#reservar", "Solicita tu fecha")]


def build_404():
    written = []
    for name, v in VERSIONS.items():
        if not v["src"].exists():  # v2 archivada: se omite
            continue
        prefix = BASE + ("v2/" if name == "v2" else "")
        src = v["src"].read_text()
        i_head = src.index("</head>") + len("</head>")
        i_main = src.index('  <main id="contenido"')
        i_end = src.index("  </main>") + len("  </main>\n")
        src_head, top, bottom = src[:i_head], src[i_head:i_main], src[i_end:]
        h = absolutize(src_head, prefix, prefix)
        h = re.sub(r"<title>.*?</title>", "<title>Página no encontrada · Nadxheelii Tours</title>", h, flags=re.S)
        h = re.sub(r'<meta name="description" content="[^"]*">',
                   '<meta name="description" content="La página que buscas no existe o cambió de lugar.">', h)
        h = re.sub(r'\s*<meta name="robots" content="[^"]*">', "", h)
        extra = '  <meta name="robots" content="noindex">\n'
        if name == "v1":
            # Rutas perdidas dentro de /v2/ -> página 404 con el diseño de v2
            if (ROOT / "v2" / "index.html").exists():
                extra = ('  <script>if (/\\/nayeli-tours\\/v2\\//.test(location.pathname)) '
                         'location.replace("/nayeli-tours/v2/404.html");</script>\n') + extra
            else:
                # v2 archivada: sus enlaces viejos llevan a la portada de v1
                extra = ('  <script>if (/\\/nayeli-tours\\/v2(\\/|$)/.test(location.pathname)) '
                         'location.replace("/nayeli-tours/");</script>\n') + extra
        h = h.replace("<head>", "<head>\n" + extra.rstrip("\n"), 1) if "<head>\n" in h else h.replace("</head>", extra + "</head>")
        # Sin encabezado ni pie (pedido de la clienta 12/2026): solo el lienzo de esporas arriba
        # y los botones flotantes (pausa + WhatsApp) y el script abajo
        ls = re.search(r'<div class="lang-switch"[^>]*>.*?</div>', top, re.S).group(0)
        top = top[: re.search(r"<body[^>]*>", top).end()] + "\n" + (re.search(r'  <canvas id="magic"[^>]*></canvas>\n', top).group(0) if 'id="magic"' in top else "")
        bottom = bottom[bottom.index('  <aside class="quick-actions"'):]
        top = absolutize(top, prefix, prefix)
        bottom = absolutize(bottom, prefix, "#contenido")
        ls = absolutize(ls, prefix, prefix)
        links = "".join(f'<li><a class="sp-btn sp-other" href="{prefix}{href}">{label}{ARROW}</a></li>'
                        for href, label in NF_LINKS)
        if name == "v1":
            g = "".join(f'<g transform="rotate({r} {cx} {cy})"><g class="shroom {c}"><image href="{BASE}images/icon-hongo.png" x="{x}" y="{y}" width="{w}" height="{w}"/></g></g>'
                        for r, cx, cy, c, x, y, w in [(6, 150, 274, "s2", 72.1, 136.7, 155.8), (-12, 40, 286, "s3", -27.5, 167.0, 135.1),
                                                      (-4, 95, 314, "s1", -16.7, 117.1, 223.4), (10, 245, 306, "s3", 182.7, 196.1, 124.7),
                                                      (16, 305, 314, "s2", 263.4, 240.8, 83.1)])
            media = "".join(f'\n    <svg class="sp-shrooms sp-shrooms-{side}" viewBox="0 0 340 340" aria-hidden="true" focusable="false">{g}</svg>'
                            for side in ("left", "right"))
            photo = ""
            kicker = "Error 404"
        else:
            media = ""
            photo = (f'\n      <figure class="sp-photo"><img src="{BASE}images/galeria/bosque.jpg" alt="" width="1200" height="800" '
                     'decoding="async" fetchpriority="high"></figure>')
            kicker = "Error 404"
        main = f'''  <main id="contenido" tabindex="-1" class="sp nf nf-bare">
   <div class="sp-top">{media}
    <a class="nf-logo" href="{prefix}" aria-label="Nadxheelii Tours, inicio"><img src="{BASE}images/logo-160.jpg" alt="" width="104" height="104"></a>
    <section class="sp-wrap sp-hero" aria-labelledby="nf-title">
      <div class="sp-hero-text">
        <p class="nf-code" aria-hidden="true">404</p>
        <p class="sp-kicker">{kicker}</p>
        <h1 id="nf-title">Este sendero no existe</h1>
        <p class="sp-lead">Parece que te desviaste del camino entre la niebla. La página que buscas no está aquí o cambió de lugar.</p>
        <div class="sp-actions">
          <a class="sp-btn" href="{prefix}">Volver al inicio {ARROW}</a>
          <a class="sp-btn sp-btn-ghost" href="{prefix}#servicios">Ver servicios y precios</a>
        </div>
      </div>{photo}
    </section>
   </div>
    <section class="sp-wrap sp-more nf-more" aria-labelledby="nf-otros">
      <h2 id="nf-otros">¿A dónde quieres ir?</h2>
      <ul class="sp-others">{links}</ul>
      <div class="nf-lang">{ls}</div>
    </section>
  </main>
'''
        out = (ROOT / "404.html") if name == "v1" else (ROOT / "v2" / "404.html")
        out.write_text(all_titles(h + top + main + bottom, "es"))
        written.append(str(out.relative_to(ROOT)))
    return written


if __name__ == "__main__":
    for w in build() + build_404():
        print("wrote", w)
    # Versión en inglés (/en/): se regenera a partir de las páginas en español
    import build_en
    for w in build_en.build():
        print("wrote", w)
