const paysOuverts = new Set();
const lieuxOuverts = new Set();
const sectionsOuvertes = new Set();
const expanded = new Set();

const lettres = ['0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function lettre(v) {
    const c = (normal(v)[0] || '').toUpperCase();
    return /^[A-Z]$/.test(c) ? c : '0-9';
}


function options(data, field) {
    return [...new Set(
        data.map(r => r[field]).filter(
            v => v && String(v).trim()
        )
    )].sort((a, b) => a.localeCompare(b, 'fr'));
}


function counts(data, field) {
    const m = new Map();

    data.forEach(r => {
        m.set(r[field], (m.get(r[field]) || 0) + 1);
    });

    return m;
}


// ==================================================
// STATUTS
// ==================================================

function checkList(id, field, data) {
    const box = $(id);
    if (!box) return;

    box.replaceChildren();

    const count = counts(data, field);

    options(data, field).forEach(v => {
        const label = el('label', null, box);
        const c = el('input', null, label);

        c.type = 'checkbox';
        c.checked = !off[field].has(v);

        c.onchange = () => {
            if (c.checked) {
                off[field].delete(v);
            } else {
                off[field].add(v);
            }

            actualiser();
        };

        label.append(' ' + v + ' (' + count.get(v) + ')');
    });
}


// ==================================================
// GROUPES ET ALPHABET
// ==================================================

function afficherGroupes(data) {
    const count = counts(data, 'Groupe');
    const vals = options(data, 'Groupe');
    const by = {};

    lettres.forEach(l => by[l] = []);
    vals.forEach(v => by[lettre(v)].push(v));

    const nav = $('alphabet');
    const box = $('Groupe');

    if (nav) nav.replaceChildren();
    if (box) box.replaceChildren();

    lettres.forEach(l => {
        const list = by[l];
        const btn = nav ? el('button', l, nav) : null;

        if (btn) {
            btn.disabled = !list.length;
            btn.title = l + ' : ' + list.length + ' groupes';

            btn.setAttribute(
                'aria-expanded',
                expanded.has(l)
            );

            btn.classList.toggle(
                'on',
                expanded.has(l)
            );

            btn.onclick = () => {
                if (expanded.has(l)) {
                    expanded.delete(l);
                } else {
                    expanded.add(l);
                }

                actualiser();
            };
        }

        if (!list.length || !box) return;

        const d = el('details', null, box);

        d.open = expanded.has(l) || !!TM.value('q');

        d.ontoggle = () => {
            if (TM.value('q')) return;

            if (d.open) {
                expanded.add(l);
            } else {
                expanded.delete(l);
            }

            if (btn) {
                btn.setAttribute('aria-expanded', d.open);
                btn.classList.toggle('on', d.open);
            }
        };

        el(
            'summary',
            l + ' — ' + list.length + ' groupes',
            d
        );

        const actions = el('div', null, d);

        [
            ['Tout cocher', true],
            ['Tout décocher', false]
        ].forEach(([text, checked]) => {
            const b = el('button', text, actions);

            b.onclick = () => {
                list.forEach(v => {
                    if (checked) {
                        off.Groupe.delete(v);
                    } else {
                        off.Groupe.add(v);
                    }
                });

                actualiser();
            };
        });

        list.forEach(v => {
            const lab = el('label', null, d);
            const c = el('input', null, lab);

            c.type = 'checkbox';
            c.checked = !off.Groupe.has(v);

            c.onchange = () => {
                if (c.checked) {
                    off.Groupe.delete(v);
                } else {
                    off.Groupe.add(v);
                }

                actualiser();
            };

            lab.append(
                ' ' + v + ' (' + count.get(v) + ')'
            );
        });
    });

    TM.text(
        'groupCount',
        vals.length + ' groupes disponibles'
    );
}


// ==================================================
// SÉLECTION GÉOGRAPHIQUE
// ==================================================

function reprendreSelectionGeographique() {
    sel.pays = null;
    sel.lieu = null;
}


// Toutes les cases géographiques sont calculées
// à partir des concerts réellement autorisés.
//
// Elles ne dépendent pas du nom seul,
// ni de l'état mémorisé d'une autre checkbox.

function etatGeographique(checkbox, concerts) {
    checkbox.checked = categorieGeoActive(concerts);
}


// Modifier les concerts concernés par une case.

function modifierGeographie(concerts, actif) {
    reprendreSelectionGeographique();

    selectionnerGeo(concerts, actif);

    actualiser();
}


// ==================================================
// SALLES ET FESTIVALS / SOIRÉES
// ==================================================

function ajouterValeurs(
    parent,
    data,
    field,
    nomSection,
    cleOuverture
) {
    const valeurs = options(data, field);

    const details = el('details', null, parent);
    details.className = 'filtre-sous-section';

    details.open = sectionsOuvertes.has(cleOuverture);

    details.ontoggle = () => {
        if (details.open) {
            sectionsOuvertes.add(cleOuverture);
        } else {
            sectionsOuvertes.delete(cleOuverture);
        }
    };

    el(
        'summary',
        nomSection + ' (' + valeurs.length + ')',
        details
    );

    const liste = el('div', null, details);

    valeurs.forEach(v => {

        // Concerts correspondant aux filtres
        // utilisés pour construire le menu.

        const concertsValeur = data.filter(
            r => r[field] === v
        );

        // Tous les concerts de cette catégorie
        // dans cette localité précise.
        //
        // Important : l'état de la case ne doit pas
        // dépendre d'un autre filtre de groupe,
        // de statut, de date ou de recherche.

        const reference = concertsValeur[0];

        const concertsEtat = rows.filter(r =>
            r.Pays === reference.Pays &&
            r.Lieu === reference.Lieu &&
            r[field] === v
        );

        const label = el('label', null, liste);
        const checkbox = el('input', null, label);

        checkbox.type = 'checkbox';

        etatGeographique(
            checkbox,
            concertsEtat
        );

        checkbox.onchange = () => {
            modifierGeographie(
                concertsEtat,
                checkbox.checked
            );
        };

        label.append(
            ' ' + v + ' (' + concertsValeur.length + ')'
        );
    });
}


// ==================================================
// PAYS ET LOCALITÉS
// ==================================================

function afficherPays(data) {
    const conteneurs = TM.all('Pays');

    if (!conteneurs.length) return;

    const pays = options(data, 'Pays');

    conteneurs.forEach(conteneur => {
        conteneur.replaceChildren();

        pays.forEach(nomPays => {

            const concertsPays = data.filter(
                r => r.Pays === nomPays
            );

            // Tous les concerts de ce pays.

            const concertsPaysEtat = rows.filter(
                r => r.Pays === nomPays
            );

            const detailsPays = el(
                'details',
                null,
                conteneur
            );

            detailsPays.className = 'filtre-pays';

            detailsPays.open =
                paysOuverts.has(nomPays) ||
                sel.pays === nomPays;

            detailsPays.ontoggle = () => {
                if (detailsPays.open) {
                    paysOuverts.add(nomPays);
                } else {
                    paysOuverts.delete(nomPays);
                }
            };


            // --------------------------------------
            // CHECKBOX DU PAYS
            // --------------------------------------

            const summaryPays = el(
                'summary',
                null,
                detailsPays
            );

            const labelPays = el(
                'label',
                null,
                summaryPays
            );

            const checkboxPays = el(
                'input',
                null,
                labelPays
            );

            checkboxPays.type = 'checkbox';

            etatGeographique(
                checkboxPays,
                concertsPaysEtat
            );

            labelPays.append(
                ' ' + nomPays +
                ' (' + concertsPays.length + ')'
            );

            checkboxPays.onclick = e => {
                e.stopPropagation();
            };

            checkboxPays.onchange = () => {
                modifierGeographie(
                    concertsPaysEtat,
                    checkboxPays.checked
                );
            };


            // --------------------------------------
            // LISTE DES LOCALITÉS
            // --------------------------------------

            const listeLocalites = el(
                'div',
                null,
                detailsPays
            );

            listeLocalites.className =
                'liste-localites';

            const localites = options(
                concertsPays,
                'Lieu'
            );

            localites.forEach(localite => {

                const concertsLieu = concertsPays.filter(
                    r => r.Lieu === localite
                );

                // Tous les concerts de cette localité
                // dans ce pays uniquement.

                const concertsLieuEtat = rows.filter(
                    r =>
                        r.Pays === nomPays &&
                        r.Lieu === localite
                );

                const cleLieu = lieuKey({
                    Pays: nomPays,
                    Lieu: localite
                });

                const detailsLieu = el(
                    'details',
                    null,
                    listeLocalites
                );

                detailsLieu.className =
                    'filtre-localite';

                detailsLieu.id =
                    'ville-' +
                    encodeURIComponent(nomPays) +
                    '-' +
                    encodeURIComponent(localite);

                detailsLieu.open =
                    lieuxOuverts.has(cleLieu) ||
                    (
                        sel.pays === nomPays &&
                        sel.lieu === localite
                    );

                detailsLieu.ontoggle = () => {
                    if (detailsLieu.open) {
                        lieuxOuverts.add(cleLieu);
                    } else {
                        lieuxOuverts.delete(cleLieu);
                    }
                };


                // ----------------------------------
                // CHECKBOX DE LA LOCALITÉ
                // ----------------------------------

                const summaryLieu = el(
                    'summary',
                    null,
                    detailsLieu
                );

                const labelLieu = el(
                    'label',
                    null,
                    summaryLieu
                );

                const checkboxLieu = el(
                    'input',
                    null,
                    labelLieu
                );

                checkboxLieu.type = 'checkbox';

                etatGeographique(
                    checkboxLieu,
                    concertsLieuEtat
                );

                labelLieu.append(
                    ' ' + localite +
                    ' (' + concertsLieu.length + ')'
                );

                checkboxLieu.onclick = e => {
                    e.stopPropagation();
                };

                checkboxLieu.onchange = () => {
                    modifierGeographie(
                        concertsLieuEtat,
                        checkboxLieu.checked
                    );
                };


                // ----------------------------------
                // SALLES ET FESTIVALS DE LA LOCALITÉ
                // ----------------------------------

                const contenuLieu = el(
                    'div',
                    null,
                    detailsLieu
                );

                contenuLieu.className =
                    'liste-etablissements';


                ajouterValeurs(
                    contenuLieu,
                    concertsLieu,
                    'Salle',
                    'Salles',
                    'salle|' + cleLieu
                );


                ajouterValeurs(
                    contenuLieu,
                    concertsLieu,
                    'Festival/Soirée',
                    'Festivals / soirées',
                    'festival|' + cleLieu
                );
            });
        });
    });
}


// ==================================================
// AFFICHAGE GLOBAL DES FILTRES
// ==================================================

function afficherTri() {

    afficherGroupes(
        rows.filter(r =>
            match(r, 'Groupe')
        )
    );


    checkList(
        'statut',
        'statut',
        rows.filter(r =>
            match(r, 'statut')
        )
    );


    // Les éléments géographiques restent
    // accessibles même lorsqu'ils sont désactivés.

    const donneesMenuPays = rows.filter(r =>
        match(r, [
            'Pays',
            'Lieu',
            'Salle',
            'Festival/Soirée'
        ])
    );

    afficherPays(donneesMenuPays);
}