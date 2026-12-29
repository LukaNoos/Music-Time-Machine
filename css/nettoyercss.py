import cssbeautifier

# Configuration des options de formatage
options = cssbeautifier.default_options()
options.indent_size = 4  # Nombre d'espaces pour l'indentation
options.newline_between_rules = True  # Saut de ligne entre chaque règle CSS

# Chemins des fichiers
fichier_entree = "style.css"
fichier_sortie = "style2.css"

# Lecture, formatage et sauvegarde
with open(fichier_entree, "r", encoding="utf-8") as f:
    contenu_css = f.read()

css_formate = cssbeautifier.beautify(contenu_css, options)

with open(fichier_sortie, "w", encoding="utf-8") as f:
    f.write(css_formate)

print("Fichier CSS formaté avec succès !")
