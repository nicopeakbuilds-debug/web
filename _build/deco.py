"""Ilustraciones de línea propias de cada rubro (SVG a mano, blanco con poca opacidad)."""
import math, random

ICONS = {
 "rub_hair": '<path d="M12 14V3M12 14C10.500 10 9 7 7 5M12 14c1.500-4 3-7 5-9"/><path d="M12 14c-2 0-3.200 1.700-3.200 3.700S10 22 12 22s3.200-2.300 3.200-4.300S14 14 12 14z"/>',
 "rub_plastic": '<path d="M9.5 3C6.5 4 5 7 6 10l-1.5 2.5 2 1V16c0 2 1.5 3 3 3V21h6v-4c3-1.5 4-5 3.5-8-.5-3.500-3.500-6-7-6z"/>',
 "rub_roofing": '<path d="M3 12l9-8 9 8"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/>',
 "rub_hvac": '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/><path d="M17 6h3M17 9h2"/>',
 "rub_plumbing": '<path d="M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
 "add": '<path d="M12 5v14M5 12h14"/>',
}

def _offset(pts, d):
    """Desplaza una línea poligonal ortogonal d unidades (esquinas a inglete)."""
    out = []
    for i, p in enumerate(pts):
        a = pts[i - 1] if i else None; b = pts[i + 1] if i < len(pts) - 1 else None
        def nrm(u, v):
            dx, dy = v[0] - u[0], v[1] - u[1]; l = math.hypot(dx, dy) or 1
            return (-dy / l, dx / l)
        n1 = nrm(a, p) if a else None; n2 = nrm(p, b) if b else None
        if n1 and n2:
            sx, sy = n1[0] + n2[0], n1[1] + n2[1]; k = 1 + n1[0] * n2[0] + n1[1] * n2[1]
            out.append((p[0] + sx * d / k, p[1] + sy * d / k))
        else:
            n = n1 or n2; out.append((p[0] + n[0] * d, p[1] + n[1] * d))
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in out)

def _roof():
    s = []
    for k, (y, op) in enumerate(((290, 1), (250, .7), (212, .45))):
        pts = [(x, y - (70 if (i % 2) else 0) - k * 6) for i, x in enumerate(range(-60, 1300, 110 + 14 * k))]
        s.append(f'<path d="M' + " L".join(f"{x} {yy}" for x, yy in pts) + f'" opacity="{op}"/>')
        s.append(f'<path d="M' + " L".join(f"{x} {yy + 14}" for x, yy in pts) + f'" opacity="{op * .6}"/>')
    s.append('<path d="M880 130v-44h30v62M872 86h46" opacity=".8"/><path d="M620 300v40M700 300v40M780 300v40" opacity=".3"/>')
    return "".join(s)

def _hvac():
    s = []
    for r in (96, 70): s.append(f'<circle cx="960" cy="170" r="{r}"/>')
    s.append("".join(f'<path d="M{960 + 108 * math.cos(a):.1f} {170 + 108 * math.sin(a):.1f}L{960 + 122 * math.cos(a):.1f} {170 + 122 * math.sin(a):.1f}" opacity=".7"/>' for a in [i * math.pi / 12 for i in range(24)]))
    s.append('<path d="M960 170l42-36" stroke-width="1.6"/><circle cx="960" cy="170" r="5"/><path d="M932 205a38 38 0 0 0 56 0" opacity=".6"/>')
    for i, y in enumerate((120, 170, 220, 270)):
        s.append(f'<path d="M0 {y}c60-30 120 30 180 0s120 30 180 0 120 30 180 0 120 30 180 0" opacity="{.8 - i * .15}"/>')
    s.append('<path d="M150 60v60M120 78l60 24M120 102l60-24" opacity=".55"/>')
    return "".join(s)

def _pipes():
    s = []
    for pts, op in (([(0, 120), (380, 120), (380, 250), (820, 250), (820, 90), (1240, 90)], 1), ([(0, 330), (560, 330), (560, 300)], .5), ([(1000, 340), (1000, 190), (1240, 190)], .55)):
        for d in (-12, 12): s.append(f'<path d="{_offset(pts, d)}" opacity="{op}"/>')
        for (x, y), (x2, y2) in zip(pts, pts[1:]):
            mx, my = (x + x2) / 2, (y + y2) / 2
            if abs(x2 - x) > 200 and op > .6: s.append(f'<path d="M{mx - 18:.0f} {my - 18:.0f}v36M{mx + 18:.0f} {my - 18:.0f}v36" opacity="{op}"/>' if y == y2 else '')
    for x, y, o in ((600, 270, .8), (600, 318, .5), (1060, 110, .8), (1060, 160, .45)):
        s.append(f'<path d="M{x} {y}c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" opacity="{o}"/>')
    return "".join(s)

def _hair():
    rnd = random.Random(7); s = []
    s.append('<path d="M60 340C300 150 900 150 1140 340" opacity=".6"/>')
    for i in range(46):
        t = i / 45; x = 120 + t * 960; y = 340 - 190 * math.sin(math.pi * t) * .95 - 6
        dx = (t - .5) * 160 + rnd.uniform(-20, 20); l = rnd.uniform(70, 150)
        s.append(f'<path d="M{x:.0f} {y:.0f}c{dx * .2:.0f} -{l * .4:.0f} {dx * .8:.0f} -{l * .7:.0f} {dx:.0f} -{l:.0f}" opacity="{rnd.uniform(.25, .8):.2f}"/>')
    for x, y in ((150, 280), (1050, 280), (600, 130)): s.append(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="13" opacity=".5"/><path d="M{x} {y - 13}v-26" opacity=".5"/>')
    return "".join(s)

def _plastic():
    s = []
    for i in range(11):
        y = 60 + i * 26; a = 80 - i * 6
        s.append(f'<path d="M-20 {y + 140}C260 {y - a} 560 {y + a * 1.6} 860 {y + 30}S1100 {y - 60} 1240 {y + 40}" opacity="{.85 - i * .06:.2f}"/>')
    s.append('<path d="M230 330L560 70" opacity=".8"/><path d="M560 70c20-6 36 0 46 10-16 4-34 10-46-10z" opacity=".8"/>')
    return "".join(s)

HERO = {"roofing": _roof, "hvac": _hvac, "plumbing": _pipes, "hair-transplant": _hair, "plastic-surgery": _plastic}

SEP = {
 "roofing": ('M0 20L12 6l12 14', 24),
 "hvac": ('M0 12c6-8 12-8 18 0s12 8 18 0', 36),
 "plumbing": ('M0 12h22m4 0h10M30 6v12M24 6v12M30 18c1 3 2 4 2 5a2 2 0 0 1-4 0c0-1 1-2 2-5z', 54),
 "hair-transplant": ('M0 20c4-10 8-14 12-16M12 20c4-10 8-14 12-16', 24),
 "plastic-surgery": ('M0 12C14 2 28 22 42 12S70 2 84 12', 84),
}

def hero(slug):
    return f'<div class="deco" aria-hidden="true"><svg viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice">{HERO[slug]()}</svg></div>'

def sep(slug):
    d, w = SEP[slug]
    return (f'<svg class="sep" aria-hidden="true" width="100%" height="28"><defs><pattern id="sp-{slug}" width="{w}" height="28" patternUnits="userSpaceOnUse">'
            f'<path d="{d}" transform="translate(0 4)"/></pattern></defs><rect width="100%" height="28" fill="url(#sp-{slug})"/></svg>')
