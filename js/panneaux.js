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


    // ========================================
    // GESTION DES VOLETS
    // ========================================

    document.querySelectorAll('[data-v]').forEach(bouton => {

        const volet = bouton.dataset.v;
        const label = bouton.dataset.label || '';
        const fleches = config[volet];

        if (!fleches) return;


        // ====================================
        // CRÉATION DES ÉLÉMENTS VISUELS
        // ====================================

        bouton.replaceChildren();

        const titre = document.createElement('span');
        titre.className = 'volet-titre';
        titre.textContent = label;

        const fleche = document.createElement('span');
        fleche.className = 'volet-fleche';

        fleche.setAttribute('aria-hidden', 'true');

        bouton.append(titre, fleche);


        // ====================================
        // ACTUALISATION DU BOUTON
        // ====================================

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


        // ====================================
        // CLIC SUR LE BOUTON
        // ====================================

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


    // ========================================
    // INITIALISATION DU PANNEAU PAYS
    // ========================================

    initPopDimensions();

    initPopDrag();
}


// ============================================
// DIMENSIONS DU PANNEAU PAYS
// ============================================

function initPopDimensions() {

    const pop = document.querySelector('#pop');

    if (!pop) return;

    const details = pop.querySelector(':scope > details');

    if (!details) return;


    // Suppression des dimensions personnalisées.
    // Les dimensions définies dans le CSS
    // redeviennent automatiquement prioritaires.

    function reinitialiserDimensions() {

        pop.style.removeProperty('width');
        pop.style.removeProperty('height');

        pop.style.removeProperty('min-width');
        pop.style.removeProperty('min-height');

        pop.style.removeProperty('max-width');
        pop.style.removeProperty('max-height');
    }


    // Réinitialisation à chaque ouverture
    // et à chaque fermeture du panneau.

    details.addEventListener('toggle', () => {

        reinitialiserDimensions();
    });
}


// ============================================
// DÉPLACEMENT DU PANNEAU PAYS
// ============================================

function initPopDrag() {

    const pop = document.querySelector('#pop');

    const zone = pop?.parentElement;

    const grip = pop?.querySelector('.pop-poignee');

    if (!pop || !zone || !grip) return;

    let drag = null;

    grip.style.cursor = 'grab';

    grip.style.userSelect = 'none';

    grip.style.touchAction = 'none';


    // ========================================
    // DÉBUT DU DÉPLACEMENT
    // ========================================

    grip.addEventListener('pointerdown', e => {

        e.preventDefault();

        if (e.button !== 0) return;

        const r = pop.getBoundingClientRect();

        const z = zone.getBoundingClientRect();

        drag = {

            x: e.clientX - r.left,

            y: e.clientY - r.top
        };

        pop.style.left =
            (r.left - z.left) + 'px';

        pop.style.top =
            (r.top - z.top) + 'px';

        pop.style.right = 'auto';

        grip.setPointerCapture(e.pointerId);
    });


    // ========================================
    // DÉPLACEMENT
    // ========================================

    grip.addEventListener('pointermove', e => {

        if (!drag) return;

        const z = zone.getBoundingClientRect();

        const x = Math.max(0, Math.min(

            e.clientX - z.left - drag.x,

            zone.clientWidth - pop.offsetWidth
        ));

        const y = Math.max(0, Math.min(

            e.clientY - z.top - drag.y,

            zone.clientHeight - pop.offsetHeight
        ));

        pop.style.left = x + 'px';

        pop.style.top = y + 'px';
    });


    // ========================================
    // FIN DU DÉPLACEMENT
    // ========================================

    grip.addEventListener('pointerup', () => {

        drag = null;
    });

    grip.addEventListener('pointercancel', () => {

        drag = null;
    });
}

/* ========================================
   REPLI DE L'ENTÊTE ET DES OPTIONS
   ======================================== */

function initHeaderToggle() {

    const bouton = document.getElementById("handleHeader");

    if (!bouton) return;

    const fleche = bouton.querySelector(".header-fleche");

    const texte = bouton.querySelector(".header-bouton-texte");

    bouton.addEventListener("click", () => {

        const ferme = document.body.classList.toggle(
            "header-ferme"
        );

        bouton.setAttribute(
            "aria-expanded",
            String(!ferme)
        );

        fleche.textContent = ferme ? "▼" : "▲";

        texte.textContent = ferme
            ? "Afficher l'entête"
            : "Replier l'entête";


        /* Adapter la carte à sa nouvelle taille */

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                if (
                    typeof map !== "undefined" &&
                    map &&
                    typeof map.invalidateSize === "function"
                ) {
                    map.invalidateSize();
                }

                window.dispatchEvent(
                    new Event("resize")
                );

            });

        });

    });

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initHeaderToggle
    );

} else {

    initHeaderToggle();

}