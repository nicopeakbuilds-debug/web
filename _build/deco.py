"""Íconos y separadores de línea de cada rubro (SVG a mano)."""

ICONS = {
 "rub_hair": '<path d="M3 20c5-2.500 13-2.500 18 0"/><path d="M12 18.500C13 13 11 9 12 4M8 18.500C7.500 13 6 9 4 6.500M16 18.500c.500-5.500 2-9.500 4-12"/>',
 "rub_plastic": '<path d="M9.5 3C6.5 4 5 7 6 10l-1.5 2.5 2 1V16c0 2 1.5 3 3 3V21h6v-4c3-1.5 4-5 3.5-8-.5-3.500-3.500-6-7-6z"/>',
 "rub_roofing": '<path d="M3 12l9-8 9 8"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/>',
 "rub_hvac": '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/><path d="M17 6h3M17 9h2"/>',
 "rub_plumbing": '<path d="M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
 "rub_electrical": '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 "rub_garage": '<path d="M3 10l9-6 9 6v10H3z"/><path d="M6 20v-8h12v8M6 15h12M6 18h12"/>',
 "rub_med": '<path d="M12 21s-7-4.500-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 11c0 5.500-7 10-7 10z"/>',
 "rub_lasik": '<path d="M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 "rub_dental": '<path d="M7 3c-2.500 0-4 2-4 4.500 0 3 1.500 5 2 8 .500 3 1.500 5.500 3 5.500 1.500 0 1.500-4 4-4s2.500 4 4 4c1.500 0 2.500-2.500 3-5.500.500-3 2-5 2-8C21 5 19.500 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
 "rub_personal": '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
 "add": '<path d="M12 5v14M5 12h14"/>',
}

SEP = {
 "roofing": ('M0 20L12 6l12 14', 24),
 "hvac": ('M0 12c6-8 12-8 18 0s12 8 18 0', 36),
 "plumbing": ('M0 12h22m4 0h10M30 6v12M24 6v12M30 18c1 3 2 4 2 5a2 2 0 0 1-4 0c0-1 1-2 2-5z', 54),
 "hair-transplant": ('M0 20c4-10 8-14 12-16M12 20c4-10 8-14 12-16', 24),
 "plastic-surgery": ('M0 12C14 2 28 22 42 12S70 2 84 12', 84),
 "electrical": ('M0 12l8-8v6h8l-8 10v-6H0', 30),
 "garage-doors": ('M0 8h30M0 14h30M0 20h30', 30),
 "med-spa": ('M0 12C14 2 28 22 42 12S70 2 84 12', 84),
 "lasik": ('M0 12c8-8 22-8 30 0-8 8-22 8-30 0z', 36),
 "dental-implants": ('M0 12C14 2 28 22 42 12S70 2 84 12', 84),
 "personal-injury": ('M0 12h40M20 4v16', 40),
}

def sep(slug):
    d, w = SEP[slug]
    return (f'<svg class="sep" aria-hidden="true" width="100%" height="28"><defs><pattern id="sp-{slug}" width="{w}" height="28" patternUnits="userSpaceOnUse">'
            f'<path d="{d}" transform="translate(0 4)"/></pattern></defs><rect width="100%" height="28" fill="url(#sp-{slug})"/></svg>')
