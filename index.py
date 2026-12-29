import csv, io, json, os

os.chdir(os.path.dirname(os.path.abspath(__file__)))


def propre(s):
    s = (s or "").strip().replace("Jarom??", "Jaroměř")
    try:
        return s.encode("cp1252").decode("utf-8").strip()
    except UnicodeError:
        return s.strip()


# 1. Lecture et détection automatique du séparateur de concerts.csv
with open("concerts.csv", "rb") as f:
    brut = f.read()

try:
    texte = brut.decode("utf-8-sig")
except UnicodeDecodeError:
    texte = brut.decode("cp850")

premiere_ligne = texte.splitlines()[0] if texte.splitlines() else ""
sep = ";" if ";" in premiere_ligne else ("\t" if "\t" in premiere_ligne else ",")

lignes_nettoyees = []
for row in csv.reader(io.StringIO(texte), delimiter=sep):
    if any(cell.strip() for cell in row):
        ligne = [propre(cell) for cell in row]
        if len(ligne) > 3 and ligne[3] == "Nanes":
            ligne[3] = "Nantes"
        lignes_nettoyees.append(ligne)

entete_html = [
    "Tri",
    "Groupe",
    "Statut",
    "Lieu",
    "Pays",
    "Salle",
    "Scène",
    "Festival/Soirée",
    "Jour",
    "Mois",
    "Année",
    "Tournée/feat/orga",
    "Guests",
]
if lignes_nettoyees:
    lignes_nettoyees[0] = entete_html

concerts_objets = []
for row in lignes_nettoyees[1:]:
    obj = {}
    for idx, col_name in enumerate(entete_html):
        obj[col_name] = row[idx] if idx < len(row) else ""
    obj["statut"] = obj.get("Statut") or "Actif"
    if obj.get("Groupe"):
        concerts_objets.append(obj)

print(f"CSV lu avec séparateur '{sep}' : {len(concerts_objets)} concerts extraits.")
if concerts_objets:
    print("Exemple ligne 1 :", concerts_objets[0])


# 2. Lecture directe de cache_concerts.json
def cle(groupe, annee, mois, jour, lieu):
    def champ(x):
        return propre(str(x if x is not None else ""))

    def nombre(x):
        s = champ(x)
        return str(int(s)) if s.isdigit() else s

    return "|".join(
        (champ(groupe), nombre(annee), nombre(mois), nombre(jour), champ(lieu))
    )


cles = {
    cle(*(o.get(k) for k in ("Groupe", "Année", "Mois", "Jour", "Lieu")))
    for o in concerts_objets
}
videos = {}

if os.path.exists("cache_concerts.json"):
    with open("cache_concerts.json", encoding="utf-8-sig") as f:
        cache = json.load(f)
    for v in cache.values():
        k = cle(*(v.get(c) for c in ("groupe", "annee", "mois", "jour", "lieu")))
        if k in cles and v.get("video_id"):
            videos.setdefault(k, []).append(
                {"id": v["video_id"], "titre": v.get("titre") or "Voir la vidéo"}
            )

# 3. Lecture du modèle HTML (aucune f-string HTML)
from pathlib import Path

dossier = Path(__file__).resolve().parent
modele = (dossier / "template.html").read_text(encoding="utf-8")

marqueurs = [
    "<!-- STYLES -->",
    "<!-- DONNEES -->",
    "<!-- SCRIPTS -->"
]

for m in marqueurs:
    nombre = modele.count(m)

    if nombre != 1:
        raise ValueError(
            f"Marqueur {m} présent {nombre} fois "
            f"dans template.html (attendu : 1)"
        )

    print(f"OK : {m}")


def json_html(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


css_files = ["css/style.css", "css/panneaux.css", "css/tri.css", "css/perso.css"]
js_files = [
    "js/donnees.js",
    "js/etat.js",
    "js/filtres.js",
    "js/panneaux.js",
    "js/tri.js",
    "js/carte.js",
    "js/details.js",
    "js/frise.js",
    "js/youtube.js",
    "js/app.js",
]
styles = "\n".join((dossier / f).read_text(encoding="utf-8") for f in css_files)
scripts = "\n;\n".join((dossier / f).read_text(encoding="utf-8") for f in js_files)

from pathlib import Path

modele_verification = Path("template.html").read_text(
    encoding="utf-8"
)

for m in marqueurs:
    nombre = modele_verification.count(m)
    if nombre == 0:
        raise ValueError(
            f"\nMarqueur ABSENT : {m}"
            "\nAjoutez-le dans template.html."
            "\nAncien index conservé."
        )
    if nombre > 1:
        raise ValueError(
            f"\nMarqueur DUPLIQUE : {m}"
            f"\nNombre d'occurrences : {nombre}"
            "\nIl doit être présent une seule fois."
            "\nAncien index conservé."
        )

html_complet = (
    modele.replace("<!-- STYLES -->", "<style>" + styles + "</style>")
    .replace(
        "<!-- DONNEES -->",
        "<script>window.CONCERTS="
        + json_html(concerts_objets)
        + ";window.VIDEOS="
        + json_html(videos)
        + ";</script>",
    )
    .replace("<!-- SCRIPTS -->", "<script>" + scripts + "</script>")
)

if "window.CONCERTS=" not in html_complet:
    raise ValueError("Les concerts n'ont pas été injectés.")

if "<!-- DONNEES -->" in html_complet:
    raise ValueError("Le marqueur DONNEES n'a pas été remplacé.")

print(f"Données injectées : {len(concerts_objets)} concerts")

tmp = dossier / "index.html.tmp"
tmp.write_text(html_complet, encoding="utf-8")
tmp.replace(dossier / "index.html")
print(f"Cache : {len(videos)} concerts avec vidéos.")
print(f"Succès ! index.html généré ({len(concerts_objets)} concerts).")
