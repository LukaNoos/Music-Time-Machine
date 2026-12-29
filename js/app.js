function actualiser() {
    const shown = rows.filter(r => match(r));
    TM.text('total', shown.length + ' passages sur ' + rows.length);
    TM.text('compteur-total', rows.length);
    TM.text('compteur-affiches', shown.length);
    TM.text('compteur-groupes', new Set(shown.map(r => r.Groupe)).size);
    for (const [name, fn] of Object.entries({
            tri: () => afficherTri(),
            carte: () => carte(shown),
            infos: () => panel(shown),
            frise: () => timeline()
        })) TM.run(name, fn);
}

function initData(data){

    rows = data;

    off = {
        statut: new Set(),
        Pays: new Set(),
        Groupe: new Set(),
        Lieu: new Set()
    };

    sel = {};

    TM.all('q').forEach(
        e => e.value = ''
    );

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
        initData(rows)
    });
    TM.on('none', 'click', () => {
        off.Groupe = new Set(rows.map(r => r.Groupe));
        actualiser()
    });
    TM.on('all', 'click', () => {
        off.Groupe.clear();
        actualiser()
    });
    TM.on('pall', 'click', () => {
        off.Pays.clear();
        actualiser()
    });
    TM.on('pnone', 'click', () => {
        off.Pays = new Set(rows.map(r => r.Pays));
        actualiser()
    });
    TM.on('blank', 'click', () => {
        const csv = 'Tri;Groupe;Statut;Lieu;Pays;Salle;Scène;Festival/Soirée;Jour;Mois;Année;Tournée/feat/orga;Guests\\r\\n';
        const url = URL.createObjectURL(new Blob(['\\uFEFF', csv], {
            type: 'text/csv;charset=utf-8'
        }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'concerts_vierge.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    TM.on('file', 'change', async e => {
        if (!e.target.files[0]) return;
        const b = await e.target.files[0].arrayBuffer();
        let t;
        try {
            t = new TextDecoder('utf-8', {
                fatal: true
            }).decode(b)
        } catch {
            t = new TextDecoder('ibm866').decode(b)
        }
        load(t.replace(/^\\uFEFF/, ''));
    });
    initData(window.CONCERTS || []);
}
init();