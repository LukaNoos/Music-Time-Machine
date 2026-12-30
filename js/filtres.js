// ==================================================
// IDENTIFIANTS GÉOGRAPHIQUES
// ==================================================

function lieuKey(r) {
    return JSON.stringify([
        r.Pays || '',
        r.Lieu || ''
    ]);
}

function salleKey(r) {
    return JSON.stringify([
        r.Pays || '',
        r.Lieu || '',
        r.Salle || ''
    ]);
}

function festivalKey(r) {
    return JSON.stringify([
        r.Pays || '',
        r.Lieu || '',
        r['Festival/Soirée'] || ''
    ]);
}


// ==================================================
// SÉLECTION GÉOGRAPHIQUE PAR CONCERT
// ==================================================

// Contient les concerts désactivés géographiquement.

function geoActif(r) {
    return !off.Geo.has(r);
}


// Modifier l'état d'un ensemble de concerts.

function selectionnerGeo(concerts, actif) {
    concerts.forEach(r => {
        if (actif) {
            off.Geo.delete(r);
        } else {
            off.Geo.add(r);
        }
    });
}


// Une catégorie est cochée si au moins un de ses
// concerts est autorisé géographiquement.

function categorieGeoActive(concerts) {
    return concerts.some(r => geoActif(r));
}


// ==================================================
// FILTRAGE GLOBAL
// ==================================================

function match(r, skip = '', time = true) {
    const ignorer = field =>
        Array.isArray(skip)
            ? skip.includes(field)
            : skip === field;

    // Permet de conserver toutes les options
    // géographiques accessibles dans les menus.

    const ignorerGeo = [
        'Pays',
        'Lieu',
        'Salle',
        'Festival/Soirée'
    ].some(field => ignorer(field));

    return (
        (ignorer('statut') || !off.statut.has(r.statut)) &&

        (ignorer('Groupe') || !off.Groupe.has(r.Groupe)) &&

        (ignorerGeo || geoActif(r)) &&

        (
            !TM.value('q') ||
            normal(Object.values(r).join(' '))
                .includes(normal(TM.value('q')))
        ) &&

        (
            !time ||
            (
                (!sel.y || r['Année'] == sel.y) &&
                (!sel.m || r.Mois == sel.m) &&
                (!sel.d || r.Jour == sel.d)
            )
        ) &&

        (
            ignorerGeo ||
            !sel.pays ||
            r.Pays === sel.pays
        ) &&

        (
            ignorerGeo ||
            !sel.lieu ||
            r.Lieu === sel.lieu
        )
    );
}