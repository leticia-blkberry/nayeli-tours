# -*- coding: utf-8 -*-
"""Títulos en Title Case (pedido de la clienta 12/2026).

headings(html, lang) pone en Title Case el texto de los <h1>–<h3> (salvo el nombre
de la marca en el pie, .footer-title), sin tocar el marcado interno (<em>, <span>…).
Las palabras menores (artículos, preposiciones, conjunciones) quedan en minúscula
salvo al inicio; las palabras que ya llevan mayúsculas (nombres propios) no cambian.
"""
import re

MINOR = {
    "es": {"a", "al", "de", "del", "el", "la", "las", "los", "lo", "y", "e", "o", "u", "en", "con", "por", "para", "sin"},
    "en": {"a", "an", "the", "and", "but", "or", "nor", "of", "in", "on", "at", "to", "for", "with", "by", "from", "as", "per", "via", "into", "de", "del"},
}
WORD = re.compile(r"[^\W\d_]+(?:['’][^\W\d_]+)?", re.U)
HEAD = re.compile(r"<(h[1-3])\b([^>]*)>(.*?)</\1>", re.S)


def _case(text, lang, state):
    def fix(m):
        w = m.group(0)
        first = state["first"]
        state["first"] = False
        if w != w.lower():
            return w
        if not first and w in MINOR[lang]:
            return w
        return w[0].upper() + w[1:]
    return WORD.sub(fix, text)


def title(inner, lang):
    state = {"first": True}
    parts = re.split(r"(<[^>]+>)", inner)
    return "".join(p if p.startswith("<") else _case(p, lang, state) for p in parts)


def headings(html, lang):
    def sub(m):
        if "footer-title" in m.group(2):
            return m.group(0)
        return f"<{m.group(1)}{m.group(2)}>{title(m.group(3), lang)}</{m.group(1)}>"
    return HEAD.sub(sub, html)
