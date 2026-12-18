"""Genera la portada general y, por rubro, portada / How it works / Pricing / FAQ.
Uso:  python _build/build.py     (desde la carpeta del repo)
El texto de cada rubro sale de _build/content/<rubro>.json; cabecera, pie y botones de shell.py."""
import json, os, re, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
from shell import *
import deco

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def write(path, s):
    p = os.path.join(ROOT, path.strip("/"), "index.html"); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf8", newline="\n").write(s)

def page(h, slug, current, body, scripts=""):
    if slug and RUBROS[slug].get("hidden"):  # rubros feb-mar: precio y cupo de pilotos desde el CRM (assets/precios.js)
        scripts += '<script src="/assets/precios.js"></script>'
    return h + f'<body>\n{icons()}\n{header(slug, current)}\n<main id="top">\n{body}\n</main>\n{footer(slug)}\n<script src="/assets/np.js"></script>{scripts}\n</body>\n</html>\n'

# ---- trozos del contenido viejo ----
def unwrap(f):
    f = f.strip()
    if f.startswith('<div class="container'):
        f = re.sub(r'^<div class="container[^"]*">', '', f); f = re.sub(r'</div>\s*$', '', f)
    return f.strip()
def drop_h2(f): return re.sub(r'<h2[^>]*>.*?</h2>\s*', '', f, count=1, flags=re.S)
def get_h2(f): return re.sub(r'<[^>]+>', '', re.search(r'<h2[^>]*>(.*?)</h2>', f, re.S).group(1)).strip()
def clean(f, slug):
    f = re.sub(r'<div class="actions">(?:(?!</div>).)*cal\.com(?:(?!</div>).)*</div>\s*', '', f, flags=re.S)   # fuera los botones a Cal.com
    f = re.sub(r'<a [^>]*cal\.com[^>]*>.*?</a>', '', f, flags=re.S)
    f = re.sub(r'<div class="actions">\s*</div>\s*', '', f)
    f = f.replace('src="../img/', 'src="/img/').replace('src="img/', 'src="/img/')
    f = f.replace('href="start/', f'href="/{slug}/start/').replace(' id="plans-h"', '').replace(' id="faq-h"', '')
    f = re.sub(r'<h3 style="[^"]*">', '<h3 class="sub">', f)
    f = re.sub(r' id="(?:week|real|how|pilot|says)-h"', '', f)
    for a, b in TEXT.items(): f = f.replace(a, b)
    if RUBROS[slug].get("sin_start"):  # sin /start/ todavia: los botones de los planes llevan a la reunion y el texto no promete compra directa
        f = re.sub(r'<a ([^>]*)href="/' + slug + r'/start/[^"]*"([^>]*)>(?:[^<]|<span[^>]*>[^<]*</span>)*</a>', lambda m: f'<a {m.group(1).replace("data-piloto ", "")}href="{book_href(slug)}" data-book="{slug}" rel="noopener"{m.group(2)}>{BOOK_TEXT}</a>', f)
        f = re.sub(r"No call needed\.[^<]*", "Book a free 15-minute call with our team. We confirm the details and send your payment link.", f)
        f = f.replace("Pick a plan. Buy it here, or book a call first.", "Pick a plan, then book a call.")
    return f
# Textos que mencionaban reuniones con Nico: ahora las atiende el equipo.
TEXT = {
  "Pick a plan. Buy it here, or talk to me first.": "Pick a plan. Buy it here, or book a call first.",
  "a 20-minute call with me": "a 20-minute review call with our team",
  "No call needed.": "No call needed.",
  "&amp;": "and",
  "/img/nico-real.webp": "/img/nico-portrait.webp",
  "Nico Peak in a suit, smiling": "Nico Peak in a dark blazer",
}
def rows_icons(f, names):
    it = iter(names)
    return re.sub(r'<li><h3>', lambda m: f'<li>{ic(next(it))}<h3>', f)
def two_icons(f):
    f = f.replace('<div><h3>', f'<div><h3>{ic("check", "ic sm")}', 1)
    i = f.rfind('<div><h3>'); return f[:i] + f'<div><h3>{ic("undo", "ic sm")}' + f[i + len('<div><h3>'):]
def split_send(pilot):
    m = re.search(r'<h3 class="sub">What you send (?:me|us)</h3>\s*<ul class="send">.*?</ul>', pilot, re.S)
    return pilot.replace(m.group(0), ''), m.group(0)
def blk(inner, cls="blk"): return f'<section class="{cls}"><div class="wrap">\n{inner}\n</div></section>'
def title_block(h1, lead=None):
    return f'<section class="hero"><div class="wrap"><h1>{h1}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '') + '</div></section>'

def coming(slug):
    nicho = RUBROS[slug]["nicho"]
    trades = nicho in ("roofing", "hvac", "plumbing", "electrical", "garage")
    items = [("callback", "60-second callback on new web leads", "Starts as soon as the form is sent."),
        ("software", "Connects to your software", "Works with Jobber, Housecall Pro and ServiceTitan." if trades else "Works with your scheduling software.")]
    if trades: items.insert(0, ("transfer", "Live emergency transfer", "Urgent calls ring your on-call phone."))
    elif nicho == "plastica": items.insert(0, ("transfer", "Live post-op transfer", "Post-op concerns reach your on-call surgeon live."))
    lis = "".join(f'<li><div class="coming-top">{ic(i, "ic")}<h3>{t}</h3><span class="chip">Coming soon</span></div><p>{x}</p></li>' for i, t, x in items)
    return blk(f'{deco.sep(slug)}<h2>What we are building next.</h2><ul class="coming c{len(items)}">{lis}</ul><p class="fine">Coming soon to Founder plans. You are never charged for features that are not live yet.</p>')

def spots(slug):
    if slug in ("hvac", "plumbing") or RUBROS[slug].get("hidden"):
        return '<p class="spots"><i></i><span>We take a limited number of pilots each month</span></p>'
    return '<p class="spots"><i></i><span class="solo-abierto">We take <span data-cupo-n>40</span> pilots a month</span><span class="solo-lleno">This month is full: join the waitlist</span></p>'

def sticky(html, slug):
    """Celular: el boton del piloto queda fijo abajo mientras se lee."""
    return html.replace('<body>', '<body class="has-sticky">', 1).replace('</main>', '</main>\n<div class="sticky-cta">' + pilot_btn(slug) + '</div>', 1)

def build_rubro(slug, r):
    d = json.load(open(os.path.join(ROOT, "_build/content", r["src"] + ".json"), encoding="utf8"))
    price = "$%d" % r["pilot"] if r["pilot"] else None
    assert price is None or (price in d["plans"] and price in d["assure"]), slug      # los precios salen del contenido viejo: tienen que coincidir
    nic, label = r["nicho"], r["name"]
    base = f"/{slug}/"
    # --- portada: titulo corto, video, 2 botones ---
    demo_url = f"{base}how-it-works/" if r.get("sin_start") else f"{base}demo/"  # sin /demo/ todavia
    demo = f'<a href="{demo_url}">See it working</a>'
    home = f'''<section class="hero-home"><div class="wrap">
<span class="eyebrow">{label}</span>
<h1>{d["h1"]}</h1>
<p class="tag">{r["tag"]}</p>
<div class="video" data-src="/video/{slug}.mp4" data-poster="/img/poster-c.webp" data-label="Intro video for {label.lower()}">
<img src="/img/poster-c.webp" alt="" width="1920" height="1080" fetchpriority="high">
<a class="vplay" href="{demo_url}" aria-label="Watch how it works, 60 seconds"><span class="pbtn">{ic("playsolid", "")}</span><span class="pcap">Watch how it works <small>(60 s)</small></span></a></div>
{cta(slug)}
<p class="assure">{re.sub(r"^[^.]*\$\d[\d,]*\.\s*", "", d["assure"])}</p><p class="assure tight">A free 15-minute video call with one of our closers.</p>
{spots(slug)}
<ul class="perks">
<li>{ic("clock")}<b>Answers in under a minute</b><span>Every call and web inquiry, day or night.</span></li>
<li>{ic("calendar")}<b>Books the {r["visit"]}</b><span>People pick a day and time themselves.</span></li>
<li>{ic("bell")}<b>Tells your team</b><span>An email alert when a person is needed, and a daily report.</span></li></ul>
</div></section>'''
    desc = d["desc"]
    write(base, page(head(d["title"], desc, base, nicho=nic, slug=slug, ld=True), slug, None, home))
    # --- How it works ---
    pilot_main, send = split_send(clean(unwrap(d["pilot"]), slug))
    parts = [title_block("How it works.", d["lead"])]
    parts.append(blk(drop_h2(clean(unwrap(d["week"]), slug)).join([f'<h2>{get_h2(d["week"])}</h2>\n', ''])))
    if "says" in d:
        s = clean(unwrap(d["says"]), slug); parts.append(blk(f'<h2>{get_h2(s)}</h2>' + rows_icons(drop_h2(s), ["tag", "plus", "image", "alert"])))
    if "real" in d:
        parts.append(blk(clean(unwrap(d["real"]), slug)))
    hw = clean(unwrap(d["how"]), slug); parts.append(blk(f'<h2>{get_h2(hw)}</h2>' + rows_icons(drop_h2(hw), ["form", "phone", "repeat", "bell"])))
    parts.append(blk(send.replace('<h3 class="sub">', '<h2>').replace('</h3>', '</h2>', 1)))
    parts.append(blk(f'{cta(slug)}<p class="assure" style="margin-inline:0">Want to see it first? {demo}.</p>', "blk pad-s"))
    write(base + "how-it-works/", sticky(page(head(f"How it works | Nico Peak for {label.lower()}", f"What the AI receptionist does for {label.lower()}, step by step, and what you send to start.", base + "how-it-works/"), slug, "how-it-works", "\n".join(parts)), slug))
    # --- Pricing ---
    pl = clean(unwrap(d["plans"]), slug)
    pt = pilot_main
    parts = [title_block("Pricing.", None),
             blk(f'<h2>{get_h2(pt)}</h2>' + two_icons(drop_h2(pt))).replace('<section class="blk">', '<section class="blk" data-solo-piloto>' if r.get("hidden") else '<section class="blk">', 1),  # rubros feb-mar: el bloque del piloto se oculta cuando el CRM dice 0 pilotos
             blk(f'<h2>{get_h2(pl)}</h2>' + drop_h2(pl)),
             coming(slug),
             blk(f'<div class="actions">{book_btn(slug, "btn btn-alt")}</div>', "blk pad-s")]
    write(base + "pricing/", sticky(page(head(f"Pricing | Nico Peak for {label.lower()}", (f"The 7-day pilot ({price}) and the Founder plan, with the full refund guarantee." if price else "The 7-day pilot and the Founder plan, and how pricing works."), base + "pricing/"), slug, "pricing", "\n".join(parts)), slug))
    # --- FAQ ---
    fq = clean(unwrap(d["faq"]), slug)
    pr = clean(d["person"], slug)
    person = re.search(r'<div class="person">.*</div>\s*$', pr, re.S).group(0)
    person = re.sub(r'<div class="actions">.*?</div>', '', person, flags=re.S)    # ya hay botones abajo
    person = person.replace('<div class="person">', '<div class="person card">', 1)
    parts = [title_block(get_h2(fq)), blk(re.search(r'<div class="faq">.*</div>', fq, re.S).group(0), "blk pad-t0"), blk(person), blk(cta(slug), "blk pad-s")]
    write(base + "faq/", page(head(f"FAQ | Nico Peak for {label.lower()}", f"Answers for owners of {label.lower()}: pricing, the pilot, privacy and what happens after 7 days.", base + "faq/"), slug, "faq", "\n".join(parts)))

# ---- portada general: Nico y su marca ----
def build_general():
    cards = "".join(f'<a class="trade card" href="/{s}/">{ic("rub_" + s.split("-")[0])}<h3>{v["name"]}</h3><p>{v["blurb"]}</p><span class="go">See how it works {ic("arrow", "ic arr")}</span></a>' for s, v in RUBROS.items() if not v.get("hidden"))
    body = f'''<section class="hero-home left"><div class="wrap about">
<div><span class="eyebrow">For clinics and home services</span>
<h1 style="margin-top:22px">I build AI receptionists that answer every call.</h1>
<p class="lead">I help small businesses stop losing customers to missed calls and slow replies.</p>
<div class="actions"><a class="btn" href="#trades">Pick your industry</a></div></div>
<figure><img src="/img/nico-hero.webp" alt="Nico Peak in a dark blazer, holding its lapels" width="864" height="1080" fetchpriority="high"></figure>
</div></section>
<section class="blk pad"><div class="wrap"><h2>What it does</h2>
<ul class="rows">
<li>{ic("clock")}<h3>Answers in under a minute</h3><p>Every missed call and web inquiry gets a reply, day or night.</p></li>
<li>{ic("calendar")}<h3>Books the appointment</h3><p>People pick a day and time from a link, with no phone tag.</p></li>
<li>{ic("repeat")}<h3>Follows up</h3><p>Old inquiries get a message in your company’s name, and STOP ends it.</p></li>
<li>{ic("bell")}<h3>Tells your team</h3><p>An alert when a person is needed, and a report every day.</p></li></ul></div></section>
<section class="blk" id="trades"><div class="wrap"><h2>Pick your industry</h2><div class="trades" style="margin-top:40px">{cards}
<div class="trade card">{ic("add")}<h3>Not on the list?</h3><p><a href="mailto:nico@nicopeak.cloud">Write to me</a> and tell me what your business does.</p></div></div></div></section>
<section class="blk pad"><div class="wrap center"><h2>See the work on YouTube.</h2>
<div class="actions"><a class="btn" href="{YT}" target="_blank" rel="noopener">Watch on YouTube</a></div></div></section>'''
    h = head("Nico Peak | AI receptionists for small businesses", "Nico Peak builds AI receptionists that answer every missed call and web inquiry in under a minute for clinics, roofers, heating and cooling and plumbing companies.", "/", slug="hair-transplant", ld=True)
    write("/", re.sub(r'<p class="foot-row foot-trades">.*?</p>', "", page(h, None, None, body), flags=re.S))

def refresh_hand():
    """Paginas hechas a mano (start, demo, terms, privacy, team): se les renueva el menu de arriba y el pie."""
    import glob
    for f in glob.glob(os.path.join(ROOT, "**/index.html"), recursive=True):
        t = open(f, encoding="utf8").read(); old = t
        m = re.search(r'<!--shell:header-->(.*?)<!--/shell:header-->', t, re.S)
        slug = None
        if m:
            home = re.search(r'class="wordmark" href="([^"]+)"', m.group(1)).group(1).strip("/")
            slug = home if home in RUBROS else None
            cur = re.search(r'href="/[a-z-]+/([a-z-]+)/" aria-current="page"', m.group(1))
            t = t.replace(m.group(0), header(slug, cur.group(1) if cur else None))
        fm = re.search(r'<!--shell:footer-->.*?<!--/shell:footer-->', t, re.S)
        if fm: t = t.replace(fm.group(0), footer(slug, trades_row=os.path.abspath(f) != os.path.abspath(os.path.join(ROOT, "index.html"))))
        if t != old: open(f, "w", encoding="utf8", newline="").write(t)

HL = [  # (texto del titulo, frase clave en lima)
 ("I build AI receptionists that answer every call.", "every call."),
 ("A missed call can cost you a roof.", "cost you a roof."), ("A missed call can cost you a furnace job.", "cost you a furnace job."),
 ("A missed call can cost you a burst-pipe job.", "cost you a burst-pipe job."), ("A missed call can cost you an electrical job.", "cost you an electrical job."),
 ("A missed call can cost you a broken-spring job.", "cost you a broken-spring job."), ("A missed call can cost you a client.", "cost you a client."), ("A missed call can cost you a consultation.", "cost you a consultation."),
 ("One missed call can be a $7,000 to $15,000 patient.", "a $7,000 to $15,000 patient."),
 ("How it works.", "it works."), ("Pricing.", "Pricing."), ("Questions owners ask.", "owners ask."),
 ("Ask it what your patients ask.", "your patients ask."), ("Ask it what your customers ask.", "your customers ask."), ("Start the pilot.", "the pilot."),
 ("Get paid when they pay.", "Get paid when they pay."), ("Earn 15% of what the client pays.", "Earn 15% of what the client pays."),
 ("Cobra cuando pagan.", "Cobra cuando pagan."), ("Cobra el 15% de lo que paga el cliente.", "Cobra el 15% de lo que paga el cliente."),
]
def quitar_deco():
    """Saca la ilustracion del rubro de cada pagina: Nico no quiere dibujos ahi (17/12/2026)."""
    for f in glob.glob(os.path.join(ROOT, "**/index.html"), recursive=True):
        t = open(f, encoding="utf8").read()
        n = re.sub(r'<div class="deco" aria-hidden="true">.*?</svg></div>', '', t, flags=re.S).replace(' has-deco"', '"')
        if n != t: open(f, "w", encoding="utf8", newline="").write(n)

def highlight_titles():
    """Pone en lima la frase clave de cada titulo h1 (idempotente)."""
    import glob
    for f in glob.glob(os.path.join(ROOT, "**/index.html"), recursive=True):
        if any(x in f for x in ("_build", "node_modules")): continue
        t = open(f, encoding="utf8").read(); old = t
        def one(m):
            seg = m.group(0)
            for _, key in HL:
                if key in seg and f'<span class="hl">{key}' not in seg:
                    seg = seg.replace(key, f'<span class="hl">{key}</span>', 1)
            return seg
        t = re.sub(r'<h1[^>]*>.*?</h1>', one, t, flags=re.S)
        if t != old: open(f, "w", encoding="utf8", newline="").write(t)

if __name__ == "__main__":
    for s, r in RUBROS.items(): build_rubro(s, r)
    build_general()
    refresh_hand()
    highlight_titles()
    quitar_deco()
    print("listo")
