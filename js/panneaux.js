function initPanneaux() {

    const config = {
        g: {
            ouvert: '←',
            ferme: '→'
        },
        d: {
            ouvert: '→',
            ferme: '←'
        },
        b: {
            ouvert: '↓',
            ferme: '↑'
        }
    };

    document.querySelectorAll('[data-v]').forEach(bouton => {

        const volet = bouton.dataset.v;
        const label = bouton.dataset.label || '';
        const fleches = config[volet];

        if (!fleches) return;

        // Création des éléments visuels
        bouton.replaceChildren();

        const titre = document.createElement('span');
        titre.className = 'volet-titre';
        titre.textContent = label;

        const fleche = document.createElement('span');
        fleche.className = 'volet-fleche';
        fleche.setAttribute('aria-hidden', 'true');

        bouton.append(titre, fleche);

        // Mise à jour selon l'état du panneau
        function actualiserBouton() {

            const ferme =
                document.body.classList.contains(volet);

            fleche.textContent =
                ferme ? fleches.ferme : fleches.ouvert;

            bouton.classList.toggle('on', !ferme);

            bouton.setAttribute(
                'aria-expanded',
                String(!ferme)
            );

            bouton.setAttribute(
                'aria-label',
                (ferme ? 'Ouvrir ' : 'Fermer ') + label
            );
        }

        // Clic sur le bouton
        bouton.addEventListener('click', () => {

            document.body.classList.toggle(volet);

            actualiserBouton();

            // Redimensionnement de la carte Leaflet
            if (typeof map !== 'undefined' && map) {

                requestAnimationFrame(() => {
                    map.invalidateSize();
                });

                setTimeout(() => {
                    map.invalidateSize();
                }, 320);
            }
        });

        actualiserBouton();
    });
}