
let map = null,
    layer = null;


function initCarte() {
    const target = $('map');

    if (!target) return;

    if (!window.L) {
        target.textContent =
            'Carte indisponible : Leaflet n’a pas chargé.';
        return;
    }

    map = L.map(target).setView([47, 3], 5);

    layer = L.layerGroup().addTo(map);

    L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            attribution: '© OpenStreetMap'
        }
    ).addTo(map);
}


function carte(shown) {
    if (!layer) return;

    layer.clearLayers();

    const counts = new Map();

    shown.forEach(r => {
        if (!r.Lieu) return;

        const key = lieuKey(r);

        if (!counts.has(key)) {
            counts.set(key, {
                lieu: r.Lieu,
                pays: r.Pays,
                nombre: 0
            });
        }

        counts.get(key).nombre++;
    });


    counts.forEach((info, key) => {
        const { lieu, pays, nombre } = info;

        if (!GEO[lieu]) return;

        L.circleMarker(GEO[lieu], {
            radius: 4 + Math.sqrt(nombre),
            color: '#fff',
            weight: 1,
            fillColor: '#d42a6c',
            fillOpacity: .9
        })

        .bindTooltip(
            `${lieu} (${pays || 'Pays inconnu'}) : ${nombre}`
        )

        .on('click', () => {

      
            const concert = rows.find(
                r => lieuKey(r) === key
            );

            if (!concert) return;


            // ======================================
            // DEUXIÈME CLIC SUR LA MÊME VILLE
            // Réinitialisation géographique
            // ======================================

            if (
                sel.lieu === lieu &&
                sel.pays === pays
            ) {
                sel.lieu = null;
                sel.pays = null;

                // Réactiver tous les concerts
                // géographiquement désactivés.
                off.Geo.clear();

                actualiser();

                return;
            }


            // ======================================
            // SÉLECTION DE LA VILLE ET DU PAYS
            // ======================================

            sel.pays = pays;
            sel.lieu = lieu;


            // ======================================
            // DÉSACTIVER LES AUTRES CONCERTS
            // ======================================

            // Conserver uniquement les concerts
            // correspondant à cette localité précise.
            //
            // La comparaison utilise lieuKey()
            // afin de distinguer les villes portant
            // le même nom dans différents pays.

            rows.forEach(r => {

                if (lieuKey(r) === key) {

                    off.Geo.delete(r);

                } else {

                    off.Geo.add(r);

                }

            });


            // ======================================
            // ACTUALISER TOUS LES VOLETS
            // ======================================

            // Le panneau Pays recalculera les états
            // des pays, villes, salles et festivals
            // à partir de off.Geo.

            actualiser();


            // ======================================
            // REJOINDRE LA VILLE DANS LE PANNEAU PAYS
            // ======================================

            requestAnimationFrame(() => {

                const id = 'ville-' +
                    encodeURIComponent(pays) +
                    '-' +
                    encodeURIComponent(lieu);

                const cible = document.getElementById(id);

                if (cible) {

                    cible.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                        inline: 'nearest'
                    });

                }

            });

        })

        .addTo(layer);

    });
}
