"""Terms de los rubros de feb-mar 2027 (18/12), copiadas de /hvac/terms/ con el texto de cada rubro.
Uso: python _build/a_mano/terms_rubros_feb.py   (despues: python _build/build.py, que renueva cabecera y pie)"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = open(os.path.join(ROOT, "hvac/terms/index.html"), encoding="utf8").read()
SERV_PRICES = "Founder plan, month to month: <span data-precio=\"armado\">$750</span> one-time setup, which includes the first month, then <span data-precio=\"mensual\">$500</span> a month. Paid up front: 6 months <span data-precio=\"m6\">$3,250</span>, 12 months <span data-precio=\"m12\">$4,800</span>. Paying by card adds 5%. <span data-solo-piloto>Pilot, only for the first 10 companies in this industry: <span data-precio=\"piloto\">$297</span>, once, for 7 days. </span>The Founder price goes up 25% for every 15 Founder clients in this industry, up to twice the starting price; if you already started, your price stays the same while you stay."
CLINIC_PRICES = "Founder plan, month to month: <span data-precio=\"armado\">$1,200</span> one-time setup, which includes the first month, then <span data-precio=\"mensual\">$800</span> a month. Paid up front: 6 months <span data-precio=\"m6\">$5,200</span>, 12 months <span data-precio=\"m12\">$7,700</span>. Paying by card adds 5%. <span data-solo-piloto>Pilot, only for the first 10 practices in this industry: <span data-precio=\"piloto\">$530</span>, once, for 7 days. </span>The Founder price goes up 25% for every 15 Founder clients in this industry, up to twice the starting price; if you already started, your price stays the same while you stay."
NO_MED = ("The assistant says it is an AI and that the call may be recorded. It never gives medical advice, never says whether someone is a good candidate, "
          "never quotes a price you did not approve, does not send or receive photos and does not discuss insurance. If someone describes an urgent symptom, "
          "it tells them to call your office or 911 and alerts your team. Besides the pilot guarantee, we do not promise a number of patients or revenue.")
MED_DATA = (" This service is only for practices that do not bill any medical or dental insurance; we do not sign business associate agreements.")
R = {
 "electrical": dict(who="electrical contractors", prices=SERV_PRICES, booked="a customer picked a day and time for a service visit",
   unit="service visits", not_do="The assistant says it is an AI and that the call may be recorded. It does not dispatch anyone, does not give repair or safety advice, and never diagnoses a problem. If someone mentions sparks, a burning smell, smoke, fire, a downed power line or someone who got shocked, it tells them to get away from it and call 911 and alerts your team. Besides the pilot guarantee, we do not promise a number of jobs or revenue."),
 "garage-doors": dict(who="garage door companies", prices=SERV_PRICES, booked="a customer picked a day and time for a service visit",
   unit="service visits", not_do="The assistant says it is an AI and that the call may be recorded. It does not dispatch anyone, does not give repair or safety advice (never about springs, cables or openers), and never diagnoses a problem. If someone mentions a person or pet hurt, sparks, smoke or fire, it tells them to call 911 and alerts your team. Besides the pilot guarantee, we do not promise a number of jobs or revenue."),
 "med-spa": dict(who="med spas", prices=CLINIC_PRICES, booked="a client picked a day and time for a consultation", unit="consultations", not_do=NO_MED + MED_DATA),
 "lasik": dict(who="LASIK practices", prices=CLINIC_PRICES, booked="a patient picked a day and time for a consultation", unit="consultations", not_do=NO_MED + MED_DATA),
 "dental-implants": dict(who="full-arch dental implant practices", prices=CLINIC_PRICES, booked="a patient picked a day and time for a consultation", unit="consultations", not_do=NO_MED + MED_DATA),
 # PENDIENTE (Nico): precio y garantia de abogados. Sin precio publico; nunca un cobro por caso (reglas del colegio).
 "personal-injury": dict(who="personal injury law firms", prices="Pricing for law firms is agreed in writing before you pay. It is a flat fee: it never depends on a case, a client signing with you or a settlement. <span data-solo-piloto>The 7-day pilot is only for the first 10 firms. </span>Prices go up 25% for every 15 Founder clients in this industry, up to twice the starting price; if you already started, your price stays the same while you stay.",
   booked="a potential client picked a day and time for a case review call", unit="case review calls",
   not_do="The assistant says it is an AI and that the call may be recorded. It never gives legal advice, never says whether someone has a case or what it is worth, never says your firm represents them, and never discusses fees you did not approve. You stay responsible for your intake, your conflict checks and the advertising rules of your bar. Besides the pilot guarantee, we do not promise a number of cases or revenue."),
}
def sec(html, h2, new):
    m = re.search(r'(<h2>' + re.escape(h2) + r'</h2><p class="lead">)(.*?)(</p>)', html, re.S)
    assert m, h2
    return html[:m.start(2)] + new + html[m.end(2):]
for slug, r in R.items():
    t = BASE.replace("https://nicopeak.cloud/hvac/terms/", f"https://nicopeak.cloud/{slug}/terms/").replace("heating and cooling companies", r["who"])
    old_prices = re.search(r'<h2>Plans and prices</h2><p class="lead">(.*?)Prices are in US dollars', t, re.S).group(1)
    t = t.replace(old_prices, r["prices"] + " ")
    t = re.sub(r"\s*The Founder price holds until February 28, 2027\. From March 1 it goes up\.", "", t)
    t = t.replace("The founder price stays the same while you stay, if you start it by the date above.", "The price you start with stays the same while you stay.")
    t = t.replace("</body>", '<script src="/assets/precios.js"></script>\n</body>', 1)
    t = sec(t, "Pilot guarantee", f"If fewer than 3 {r['unit']} are booked in the 7 days, you get the full pilot payment back, to the same payment method. Booked means {r['booked']}, from a new inquiry or your old list. Test entries and people already on your calendar do not count. The pilot does not renew by itself.")
    t = sec(t, "What it does not do", r["not_do"])
    t = t.replace('href="/hvac/', f'href="/{slug}/')
    assert "heating" not in t.lower() and "furnace" not in t.lower() and "gas smell" not in t, slug
    p = os.path.join(ROOT, slug, "terms", "index.html"); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf8", newline="\n").write(t)
    print("escrito", p)
