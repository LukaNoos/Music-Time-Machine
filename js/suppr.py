import os

dossier = "."

for nom_fichier in os.listdir(dossier):
    if "_formate" in nom_fichier:
        nouveau_nom = nom_fichier.replace("_formate", "")

        chemin_actuel = os.path.join(dossier, nom_fichier)
        chemin_nouveau = os.path.join(dossier, nouveau_nom)

        # Vérification de sécurité pour éviter un crash si un fichier du même nom existe encore
        if not os.path.exists(chemin_nouveau):
            os.rename(chemin_actuel, chemin_nouveau)
            print(f"Renommé : {nom_fichier} -> {nouveau_nom}")
        else:
            print(f"Ignoré (le fichier cible existe déjà) : {nouveau_nom}")

print("Renommage terminé.")
