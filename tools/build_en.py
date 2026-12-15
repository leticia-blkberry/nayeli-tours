# -*- coding: utf-8 -*-
"""Genera la versión en inglés del sitio (/en/) a partir de las páginas en español.

Uso:  python3 tools/build_en.py      (tools/service_pages.py lo ejecuta al final)

- Traduce cada página en español (portada, páginas de servicio, 404) con el
  diccionario de tools/i18n_en.py: textos, atributos (alt, aria-label, title…),
  metadatos y JSON-LD. Si falta alguna traducción, avisa y no escribe nada.
- Ajusta rutas: los recursos (css/js/images/videos) suben un nivel; los enlaces
  internos se quedan dentro de /en/.
- Escribe el selector ES | EN con el enlace correcto en cada página (ambos idiomas),
  las etiquetas hreflang y agrega las páginas en inglés al sitemap.
"""
import html as H
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from i18n_en import EN  # noqa: E402
from titlecase import all_titles  # noqa: E402

# Los títulos en español van en Title Case; el diccionario puede tener la clave en otra capitalización
_EN_LOWER = {k.lower(): v for k, v in EN.items()}


def _lookup(key):
    if key in EN:
        return EN[key]
    return _EN_LOWER.get(key.lower())

SITE = "https://leticia-blkberry.github.io/nayeli-tours/"
BASE = "/nayeli-tours/"
PAGES = ["index.html", "honguitos/index.html", "temazcal/index.html", "senderismo/index.html",
         "hospedaje/index.html", "mushroom-shop/index.html", "404.html"]
ASSET = re.compile(r"^(?:\.\./)*(?:css|js|images|videos)/")
T_ATTRS = ("alt", "aria-label", "title", "placeholder", "data-msg", "data-words", "label")
META_T = re.compile(r'(<meta (?:name="description"|property="og:(?:title|description|site_name|image:alt)") content=")([^"]*)(")')
JSON_SKIP = {"@context", "@type", "url", "image", "telephone", "priceCurrency", "price", "@id",
             "sameAs", "addressCountry", "postalCode"}
missing = []


def tr(s):
    """Traduce un texto (crudo HTML); conserva espacios alrededor."""
    core = s.strip()
    if not core or not re.search(r"[A-Za-zÁÉÍÓÚáéíóúÑñ]", core):
        return s
    key = H.unescape(core)
    if _lookup(key) is None:
        missing.append(key)
        return s
    lead = s[: len(s) - len(s.lstrip())]
    trail = s[len(s.rstrip()):]
    return lead + H.escape(_lookup(key), quote=False) + trail


def page_url(rel, en):
    """URL pública de una página ('' = portada) en un idioma."""
    return SITE + ("en/" if en else "") + rel


def fix_url(u, depth_rel, absolute):
    """Ajusta una URL de la página en español para la copia en inglés."""
    if not u or u.startswith(("#", "mailto:", "tel:", "data:", "javascript:")):
        return u
    if u.startswith(SITE):
        rest = u[len(SITE):]
        return u if ASSET.match(rest) or rest.startswith("en/") else SITE + "en/" + rest
    if u.startswith("http"):
        return u
    if u.startswith(BASE):
        rest = u[len(BASE):]
        return u if ASSET.match(rest) or rest.startswith("en/") else BASE + "en/" + rest
    if u.startswith("/"):
        return u
    # relativa
    if ASSET.match(u):
        return "../" + u
    return u


def translate_tag(tag, rel, absolute):
    # atributos traducibles
    def a_sub(m):
        name, val = m.group(1), m.group(2)
        if name in T_ATTRS:
            return f'{name}="{tr_attr(val)}"'
        if name in ("href", "src", "data-src", "poster", "action"):
            return f'{name}="{fix_url(val, rel, absolute)}"'
        if name == "srcset":
            parts = [p.strip() for p in val.split(",")]
            out = []
            for p in parts:
                bits = p.split(" ", 1)
                bits[0] = fix_url(bits[0], rel, absolute)
                out.append(" ".join(bits))
            return f'{name}="{", ".join(out)}"'
        if name == "content" and (val.startswith(SITE) or ASSET.match(val)):
            return f'{name}="{fix_url(val, rel, absolute)}"'
        return m.group(0)
    return re.sub(r'([a-zA-Z:-]+)="([^"]*)"', a_sub, tag)


def tr_attr(val):
    raw = H.unescape(val).strip()
    if not raw or not re.search(r"[A-Za-zÁÉÍÓÚáéíóúÑñ]", raw):
        return val
    if _lookup(raw) is None:
        missing.append(raw)
        return val
    return H.escape(_lookup(raw))


def tr_json(o):
    if isinstance(o, dict):
        return {k: (fix_url(v, "", True) if k in ("url", "image", "@id") and isinstance(v, str)
                    else v if k in JSON_SKIP else tr_json(v)) for k, v in o.items()}
    if isinstance(o, list):
        return [tr_json(v) for v in o]
    if isinstance(o, str):
        return tr(o) if re.search(r"[A-Za-z]", o) else o
    return o


def lang_switch(rel, en, absolute):
    """Selector ES | EN para una página (rel = ruta de la página, '' = portada)."""
    if absolute:  # 404: lleva a la portada del otro idioma
        other = BASE + ("" if en else "en/")
    else:
        depth = rel.count("/")
        up = "../" * (depth + (1 if en else 0))
        other = up + ("" if en else "en/") + rel
        other = other or "./"
    if en:
        return ('<div class="lang-switch" role="group" aria-label="Language / Idioma">'
                f'<a class="lang-alt" href="{other}" hreflang="es" lang="es" aria-label="Español">ES</a>'
                '<span class="lang-cur" aria-current="true" lang="en">EN</span></div>')
    return ('<div class="lang-switch" role="group" aria-label="Idioma / Language">'
            '<span class="lang-cur" aria-current="true" lang="es">ES</span>'
            f'<a class="lang-alt" href="{other}" hreflang="en" lang="en" aria-label="English">EN</a></div>')


LS_RE = re.compile(r'<div class="lang-switch"[^>]*>.*?</div>', re.S)
ALT_RE = re.compile(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">')


def alternates(rel):
    return (f'\n  <link rel="alternate" hreflang="es" href="{page_url(rel, False)}">'
            f'\n  <link rel="alternate" hreflang="en" href="{page_url(rel, True)}">'
            f'\n  <link rel="alternate" hreflang="x-default" href="{page_url(rel, False)}">')


def finish_es(src, rel, absolute):
    """Selector y hreflang en la página en español (idempotente)."""
    s = LS_RE.sub(lambda m: lang_switch(rel, False, absolute), src)
    s = ALT_RE.sub("", s)
    if not absolute:
        s = s.replace("</title>", "</title>" + alternates(rel), 1)
    else:
        # 404 en español: las rutas perdidas dentro de /en/ usan la 404 en inglés
        marker = '/nayeli-tours/en/404.html'
        if marker not in s:
            s = s.replace("<head>", '<head>\n  <script>if (/\\/nayeli-tours\\/en(\\/|$)/.test(location.pathname)) '
                          f'location.replace("{marker}");</script>', 1)
    return s


def build_page(rel_file):
    src_path = ROOT / rel_file
    src = src_path.read_text()
    absolute = rel_file == "404.html"
    rel = "" if rel_file in ("index.html", "404.html") else rel_file[: -len("index.html")]
    es = finish_es(src, rel, absolute)
    if es != src:
        src_path.write_text(es)

    s = es
    # Quitar redirecciones de la 404 española (en inglés harían un bucle)
    s = re.sub(r'\n  <script>if \(/[^<]*location\.replace\([^<]*</script>', "", s)
    s = re.sub(r'<html lang="[^"]*"', '<html lang="en"', s, count=1)
    # <option>Texto</option> sin value: el valor se queda en español (lo usan el formulario y ?servicio=)
    s = re.sub(r"<option>([^<]+)</option>", lambda m: f'<option value="{m.group(1)}">{m.group(1)}</option>', s)
    out, i = [], 0
    in_script = None
    for m in re.finditer(r"<!--.*?-->|<(script|style)\b[^>]*>.*?</\1>|<[^>]+>", s, re.S):
        text = s[i:m.start()]
        out.append(tr(text) if text else text)
        tok = m.group(0)
        if tok.startswith("<!--"):
            out.append(tok)
        elif m.group(1) == "script" and 'type="application/ld+json"' in tok:
            o = tok.index(">") + 1
            c = tok.rindex("</script>")
            data = tr_json(json.loads(tok[o:c]))
            out.append(tok[:o] + json.dumps(data, ensure_ascii=False) + tok[c:])
        elif m.group(1) in ("script", "style"):
            head = re.match(r"<(script|style)\b[^>]*>", tok).group(0)
            out.append(translate_tag(head, rel, absolute) + tok[len(head):])
        else:
            out.append(translate_tag(tok, rel, absolute))
        i = m.end()
    out.append(tr(s[i:]))
    s = "".join(out)
    s = META_T.sub(lambda m: m.group(1) + tr_attr(m.group(2)) + m.group(3), s)
    s = LS_RE.sub(lambda m: lang_switch(rel, True, absolute), s)
    s = ALT_RE.sub("", s)
    if not absolute:
        s = s.replace("</title>", "</title>" + alternates(rel), 1)
    s = s.replace('content="es_MX"', 'content="en_US"')
    return all_titles(s, "en")


def build():
    results = {f: build_page(f) for f in PAGES}
    if missing:
        uniq = list(dict.fromkeys(missing))
        print(f"build_en: faltan {len(uniq)} traducciones en tools/i18n_en.py:", file=sys.stderr)
        for m in uniq:
            print("  -", repr(m), file=sys.stderr)
        sys.exit(1)
    written = []
    for f, s in results.items():
        out = ROOT / "en" / f
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(s)
        written.append(str(out.relative_to(ROOT)))
    # Sitemap: agrega las páginas en inglés
    sm = ROOT / "sitemap.xml"
    if sm.exists():
        locs = [l for l in re.findall(r"<loc>([^<]+)</loc>", sm.read_text()) if "/en/" not in l]
        allx = locs + [SITE + "en/" + l[len(SITE):] for l in locs]
        sm.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                      + "".join(f"  <url><loc>{l}</loc></url>\n" for l in allx) + "</urlset>\n")
    return written


if __name__ == "__main__":
    for w in build():
        print("wrote", w)
