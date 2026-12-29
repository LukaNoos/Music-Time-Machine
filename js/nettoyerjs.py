import os
import jsbeautifier
import cssbeautifier
from bs4 import BeautifulSoup

# Dossier courant (là où se trouve ce script)
dossier = "."

# Options communes pour JS et CSS
opts_js = jsbeautifier.default_options()
opts_js.indent_size = 4

opts_css = cssbeautifier.default_options()
opts_css.indent_size = 4

for nom_fichier in os.listdir(dossier):
    # Ignorer les fichiers déjà formatés ou le script lui-même
    if "_formate" in nom_fichier or nom_fichier.endswith(".py"):
        continue

    chemin_complet = os.path.join(dossier, nom_fichier)
    nom, ext = os.path.splitext(nom_fichier)

    if ext == ".js":
        with open(chemin_complet, "r", encoding="utf-8") as f:
            resultat = jsbeautifier.beautify(f.read(), opts_js)

    elif ext == ".css":
        with open(chemin_complet, "r", encoding="utf-8") as f:
            resultat = cssbeautifier.beautify(f.read(), opts_css)

    elif ext == ".html":
        with open(chemin_complet, "r", encoding="utf-8") as f:
            soup = BeautifulSoup(f.read(), "html.parser")
            resultat = soup.prettify()
    else:
        continue

    # Sauvegarde avec "_formate" ajouté au nom pour ne pas écraser l'original
    nouveau_nom = f"{nom}_formate{ext}"
    with open(os.path.join(dossier, nouveau_nom), "w", encoding="utf-8") as f:
        f.write(resultat)

    print(f"Formaté : {nom_fichier} -> {nouveau_nom}")

print("Nettoyage terminé !")
