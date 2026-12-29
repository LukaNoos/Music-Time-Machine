# Timemachine V3.2 – premier test
Base : archive V3 corrigée et template personnalisé fournis.
Lancer `python index.py`, puis ouvrir index.html.
Ne pas supprimer les commentaires techniques <!-- STYLES -->, <!-- DONNEES -->, <!-- SCRIPTS -->.
Modifier template.html pour les textes et css/perso.css pour l'apparence.
Les attributs data-tm identifient les rôles JS ; les id historiques restent pour compatibilité CSS.
Compteurs disponibles : data-tm="total" (texte complet), data-tm="compteur-total", data-tm="compteur-affiches", data-tm="compteur-groupes".
Les compteurs peuvent être répétés ou absents. Les modules sont isolés par try/catch et les cibles principales sont facultatives.
Les contenus dynamiques de listes et de détails restent générés en JS. Les poignées utilisent encore data-v et data-label.
Le cache YouTube n'était pas présent dans l'archive fournie ; ajouter cache_concerts.json si disponible.
Test navigateur bloqué par l'environnement ; génération et syntaxe JS vérifiées.
