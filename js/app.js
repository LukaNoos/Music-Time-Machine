function actualiser() {
    const shown = rows.filter(r => match(r));

    TM.text('total', shown.length + ' concerts sur ' + rows.length);
    TM.text('compteur-total', rows.length);
    TM.text('compteur-affiches', shown.length);
    TM.text('compteur-groupes', new Set(shown.map(r => r.Groupe)).size);

    for (const [name, fn] of Object.entries({
        tri: () => afficherTri(),
        carte: () => carte(shown),
        infos: () => panel(shown),
        frise: () => timeline()
    })) {
        TM.run(name, fn);
    }
}


function initData(data) {
    rows = data;

    off = {
        statut: new Set(),
        Pays: new Set(),
        Groupe: new Set(),
        Lieu: new Set(),
        Salle: new Set(),
        FestivalSoiree: new Set(),

        // Nouvelle sélection géographique.
        Geo: new Set()
    };

    sel = {};

    TM.all('q').forEach(e => {
        e.value = '';
    });

    actualiser();
}


function load(t) {
    initData(parse(t));
}


function init() {
    TM.run('carte', initCarte);
    TM.run('panneaux', initPanneaux);
    TM.run('youtube', initYoutube);

    TM.on('q', 'input', actualiser);

    TM.on('reset', 'click', () => {
        if (map) map.setView([47, 3], 5);
        initData(rows);
    });


    // ----------------------------------------------
    // TOUT DÉCOCHER : groupes, localités, salles,
    // festivals et soirées
    // ----------------------------------------------

    TM.on('none', 'click', () => {

        off.Groupe = new Set(
            rows.map(r => r.Groupe).filter(Boolean)
        );

        selectionnerGeo(rows, false);

        actualiser();
    });


    // ----------------------------------------------
    // TOUT COCHER : groupes, localités, salles,
    // festivals et soirées
    // ----------------------------------------------

    TM.on('all', 'click', () => {

        off.Groupe.clear();

        selectionnerGeo(rows, true);

        actualiser();
    });


    // ----------------------------------------------
    // TOUS LES PAYS ET LEURS ENFANTS
    // ----------------------------------------------

    TM.on('pall', 'click', () => {

        sel.pays = null;
        sel.lieu = null;

        selectionnerGeo(rows, true);

        actualiser();
    });


    // ----------------------------------------------
    // AUCUN PAYS ET AUCUN DE SES ENFANTS
    // ----------------------------------------------

    TM.on('pnone', 'click', () => {

        sel.pays = null;
        sel.lieu = null;

        selectionnerGeo(rows, false);

        actualiser();
    });


    // ----------------------------------------------
    // CSV VIERGE
    // ----------------------------------------------

    TM.on('blank', 'click', () => {
        const csv =
            'Tri;Groupe;Statut;Lieu;Pays;Salle;Scène;Festival/Soirée;Jour;Mois;Année;Tournée/feat/orga;Guests\r\n';

        const url = URL.createObjectURL(
            new Blob(['\uFEFF', csv], {
                type: 'text/csv;charset=utf-8'
            })
        );

        const a = document.createElement('a');
        a.href = url;
        a.download = 'concerts_vierge.csv';
        a.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });


    // ----------------------------------------------
    // IMPORT DE FICHIER
    // ----------------------------------------------

    TM.on('file', 'change', async e => {
        if (!e.target.files[0]) return;

        const b = await e.target.files[0].arrayBuffer();

        let t;

        try {
            t = new TextDecoder('utf-8', {
                fatal: true
            }).decode(b);
        } catch {
            t = new TextDecoder('ibm866').decode(b);
        }

        load(t.replace(/^\uFEFF/, ''));
    });


    initData(window.CONCERTS || []);
}

init();