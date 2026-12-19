"""Pieza comun de todas las paginas: cabecera, menu, pie, iconos. Lo usan build.py y migrar.py."""
import html as H, re

BOOK_URL = "https://crm.nicopeak.cloud/book"
BOOK_TEXT = "Book a free call"          # texto del boton de reunion (ver README / informe)
YT = "https://www.youtube.com/@nico.peak1"
FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300..700&display=swap">'

# slug de la URL, clave de config.js (data-nicho), nombre para frases, precio del piloto
RUBROS = {
  "hair-transplant": dict(visit="consultation", src="hair", nicho="clinicas", name="Hair transplant clinics", short="Hair transplant", pilot=530, terms="/terms/", privacy="/privacy/",
    blurb="Every inquiry answered in under a minute, and the consultation booked.", tag="Every inquiry answered in under a minute, and the consultation booked.", demo_label="See it working"),
  "plastic-surgery": dict(visit="consultation", src="plastic", nicho="plastica", name="Cosmetic surgery practices", short="Cosmetic surgery", pilot=530, terms="/terms/", privacy="/privacy/",
    blurb="Every missed call and web inquiry answered, with no surgical prices and no medical advice.", tag="Every missed call and web inquiry answered in under a minute."),
  "roofing": dict(visit="inspection", src="roofing", nicho="roofing", name="Roofing contractors", short="Roofing", pilot=297, terms="/terms/#roofing", privacy="/privacy/",
    blurb="Every missed call answered in under a minute, with inspection times offered.", tag="Every missed call answered in under a minute, with inspection times offered."),
  "hvac": dict(visit="service visit", src="hvac", nicho="hvac", name="Heating and cooling companies", short="Heating and cooling", pilot=297, terms="/hvac/terms/", privacy="/hvac/privacy/",
    blurb="Every missed call answered in under a minute, with the details taken.", tag="Every missed call answered in under a minute, with the details taken."),
  "plumbing": dict(visit="service visit", src="plumbing", nicho="plumbing", name="Plumbing companies", short="Plumbing", pilot=297, terms="/plumbing/terms/", privacy="/plumbing/privacy/",
    blurb="Every missed call answered in under a minute, with the details taken.", tag="Every missed call answered in under a minute, with the details taken."),
}

# ---- Precios del Fundador (plan Fundador 18/12/2026) ----
# Precio escrito = respaldo. En el navegador, assets/precios.js los reemplaza con lo que diga GET /api/precios (ver el contrato en ese archivo).
# Las mismas formulas estan en assets/precios.js: si se cambia una, cambiar la otra.
BASE_PRECIOS = {  # armado, mensual, piloto. el armado incluye el primer mes; 6 meses = armado + 4 mensuales (el sexto gratis); 12 meses = 80 % de 12 mensuales, a la centena.
  "hair-transplant": dict(armado=1200, mensual=800, piloto=530), "plastic-surgery": dict(armado=1200, mensual=800, piloto=530),
  "roofing": dict(armado=750, mensual=500, piloto=297), "hvac": dict(armado=750, mensual=500, piloto=297), "plumbing": dict(armado=750, mensual=500, piloto=297),
}
def precios(slug):
    b = BASE_PRECIOS[slug]; A, M, P = b["armado"], b["mensual"], b["piloto"]
    m6, m12 = A + 4 * M, int(M * 12 * 8 / 10 / 100 + 0.5) * 100
    card = lambda n: -(-n * 105 // 100)          # +5 %, redondeo hacia arriba
    return dict(piloto=P, armado=A, mensual=M, m6=m6, m12=m12, m6c=card(m6), m12c=card(m12),
        ahorro6=A + 5 * M - m6, ahorro12=A + 11 * M - m12, cred_armado=A - P, cred6=m6 - P, cred6c=card(m6) - P, cred12=m12 - P, cred12c=card(m12) - P,
        salida=M // 2, uso6=A + 11 * M // 2, dev6=max(0, m12 - (A + 11 * M // 2)), dev8=max(0, m12 - (A + 15 * M // 2)), dev9=max(0, m12 - (A + 17 * M // 2)))
def fill(text, slug):
    """{{clave}} o {{rubro/clave}} -> <span data-pr="clave">$1,200</span> (precios.js lo actualiza con la API)."""
    def one(m):
        k = m.group(1); s, key = k.split("/") if "/" in k else (slug, k)
        return f'<span data-pr="{k}">${precios(s)[key]:,}</span>'
    return re.sub(r"\{\{([a-z0-9/_-]+)\}\}", one, text)

def icons():
    P = {
     "form": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
     "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
     "repeat": '<path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4"/>',
     "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a2 2 0 0 0 3.4 0"/>',
     "tag": '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1"/>',
     "plus": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
     "image": '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
     "alert": '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
     "play": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
     "check": '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
     "undo": '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
     "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
     "calendar": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
     "playsolid": '<path d="M8 5v14l11-7z"/>',
     "menu": '<path d="M4 8h16M4 16h16"/>',
     "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
     "transfer": '<path d="M3 12h12M11 7l5 5-5 5"/><rect x="19" y="5" width="2.5" height="14" rx="1"/>',
     "callback": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/><path d="M15 3a6 6 0 0 1 6 6"/>',
     "sms": '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
     "software": '<path d="M9 7H7a4 4 0 0 0 0 8h2M15 7h2a4 4 0 0 1 0 8h-2M8 11h8"/>',
     "dm": '<path d="M4 4h11v8H9l-3 3v-3H4z"/><path d="M19 9v8h-2v3l-3-3H9"/>',
    }
    import deco; P.update(deco.ICONS)
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + "".join(
        f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in P.items()) + '</defs></svg>'

def ic(name, cls="ic"):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'

MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9 L29 28 H3 Z" fill="#f3f3f5"/><path d="M16 9 L29 28 H19 Z" fill="#9b9ba4"/><path d="M16 9 V2" stroke="#f3f3f5" stroke-width="1.4"/><path d="M16 2.2 L22 4.2 L16 6.2 Z" fill="#f3f3f5"/></svg>'

def book_href(slug):
    return f"{BOOK_URL}?rubro={slug}"

def book_btn(slug, cls="btn btn-quiet", text=None):
    return f'<a class="{cls}" data-book="{slug}" href="{book_href(slug)}" rel="noopener">{text or BOOK_TEXT}</a>'

def pilot_btn(slug, label=None, cls="btn"):
    r = RUBROS[slug]
    return f'<a class="{cls}" data-piloto href="/{slug}/start/?plan=pilot">{label or "Start the pilot · $%d" % r["pilot"]}</a>'

def cta(slug):
    return f'<div class="actions">{pilot_btn(slug)}{book_btn(slug)}</div>'

def header(slug=None, current=None):
    """Menu de arriba. slug=None: portada general."""
    if slug:
        r = RUBROS[slug]
        links = "".join(f'<a href="/{slug}/{p}/"{" aria-current=\"page\"" if current == p else ""}>{t}</a>' for p, t in
                        [("how-it-works", "How it works"), ("pricing", "Pricing"), ("faq", "FAQ")])
        right = pilot_btn(slug, "Start the pilot")
        home = f"/{slug}/"
    else:
        links = ""
        right = f'<a class="btn btn-alt" href="{YT}" target="_blank" rel="noopener">Watch on YouTube</a>'
        home = "/"
    menu = "" if not links else f'<details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary><nav class="menu-links" aria-label="Menu">{links}</nav></details>'
    return (f'<!--shell:header--><header class="nav"><a class="wordmark" href="{home}">{MARK}Nico Peak</a>'
            f'<nav class="nav-links" aria-label="Main">{links}</nav><div class="nav-end">{right}{menu}</div></header><!--/shell:header-->')

def footer(slug=None, trades_row=True):
    r = RUBROS.get(slug) if slug else None
    terms, priv = (r["terms"], r["privacy"]) if r else ("/terms/", "/privacy/")
    # sin repetir: el logo ya lleva al inicio y al rubro actual; el pie solo suma lo que el menu no tiene
    trades = "".join(f'<a href="/{s}/">{v["short"]}</a>' for s, v in RUBROS.items() if s != slug)
    first = '<a href="/">All industries</a>' if slug else '<a href="/team/">Join the team</a>'
    row2 = f'<p class="foot-row foot-trades">{trades}</p>' if trades_row else ""
    return (f'<!--shell:footer--><footer><div class="wrap"><p class="slogan">It was never about fitting in, but about reaching the peak.</p>'
            f'<p class="foot-row">{first}<a href="{terms}">Terms</a><a href="{priv}">Privacy</a><a href="{priv}#do-not-sell">Do Not Sell or Share My Personal Information</a><a href="mailto:nico@nicopeak.cloud">nico@nicopeak.cloud</a></p>'
            f'{row2}</div></footer><!--/shell:footer-->')

def head(title, desc, path, prefix="", nicho=None, slug=None, extra="", noindex=False, ld=False, og=True):
    canon = f"https://nicopeak.cloud{path}"
    t, d = H.escape(title), H.escape(desc, quote=True)
    ogs = (f'<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{canon}"><meta property="og:type" content="website">'
           '<meta property="og:image" content="https://nicopeak.cloud/img/og.png"><meta name="twitter:card" content="summary_large_image">') if og and not noindex else ""
    ldj = '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "Organization", "name": "Nico Peak", "url": "https://nicopeak.cloud/", "email": "nico@nicopeak.cloud", "founder": {"@type": "Person", "name": "Nico Peak"}}</script>' if ld else ""
    robots = '<meta name="robots" content="noindex">' if noindex else ""
    nn = f' data-nicho="{nicho}"' if nicho else ""
    sl = f' data-slug="{slug}"' if slug else ""
    return (f'<!doctype html>\n<html lang="en"{nn}{sl}>\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">'
            f'<title>{t}</title><meta name="description" content="{d}">{robots}<link rel="canonical" href="{canon}">{ogs}{ldj}'
            f'<link rel="icon" href="/favicon.svg" type="image/svg+xml">{FONT}<link rel="stylesheet" href="/assets/site.css">{extra}'
            f'<script src="/assets/config.js"></script><script src="/assets/precios.js"></script></head>\n')
