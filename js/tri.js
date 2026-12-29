const paysOuverts = new Set();
const expanded = new Set();
let alphabetReady = false;
const lettres = ['0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function lettre(v) {
    const c = (normal(v)[0] || '').toUpperCase();
    return /^[A-Z]$/.test(c) ? c : '0-9';
}

function options(rows, field) {
    return [...new Set(rows.map(r => r[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
}

function counts(rows, field) {
    const m = new Map();
    rows.forEach(r => m.set(r[field], (m.get(r[field]) || 0) + 1));
    return m;
}

function checkList(id, field, data) {
    const box = $(id);
    if (!box) return;
    box.replaceChildren();
    const count = counts(data, field);
    options(data, field).forEach(v => {
        const label = el('label', null, box),
            c = el('input', null, label);
        c.type = 'checkbox';
        c.checked = !off[field].has(v);
        c.onchange = () => {
            c.checked ? off[field].delete(v) : off[field].add(v);
            actualiser()
        };
        label.append(' ' + v + ' (' + count.get(v) + ')');
    });
}

function afficherGroupes(data) {
    const count = counts(data, 'Groupe'),
        vals = options(data, 'Groupe'),
        by = {};
    lettres.forEach(l => by[l] = []);
    vals.forEach(v => by[lettre(v)].push(v));
    const nav = $('alphabet'),
        box = $('Groupe');
    if (nav) nav.replaceChildren();
    if (box) box.replaceChildren();
    lettres.forEach(l => {
        const list = by[l],
            btn = nav ? el('button', l, nav) : document.createElement('button');
        btn.disabled = !list.length;
        btn.title = l + ' : ' + list.length + ' groupes';
        btn.setAttribute('aria-expanded', expanded.has(l));
        btn.classList.toggle('on', expanded.has(l));
        btn.onclick = () => {
            expanded.has(l) ? expanded.delete(l) : expanded.add(l);
            actualiser()
        };
        if (!list.length || !box) return;
        const d = el('details', null, box);
        d.open = expanded.has(l) || !!TM.value('q');
        d.ontoggle = () => {
            if (TM.value('q')) return;
            if (d.open) expanded.add(l);
            else expanded.delete(l);
            btn.setAttribute('aria-expanded', d.open);
            btn.classList.toggle('on', d.open)
        };
        const s = el('summary', l + ' — ' + list.length + ' groupes', d);
        const actions = el('div', null, d);
        for (const [text, checked] of [
                ['Tout cocher', true],
                ['Tout décocher', false]
            ]) {
            const b = el('button', text, actions);
            b.onclick = () => {
                list.forEach(v => checked ? off.Groupe.delete(v) : off.Groupe.add(v));
                actualiser()
            }
        }
        list.forEach(v => {
            const lab = el('label', null, d),
                c = el('input', null, lab);
            c.type = 'checkbox';
            c.checked = !off.Groupe.has(v);
            c.onchange = () => {
                c.checked ? off.Groupe.delete(v) : off.Groupe.add(v);
                actualiser()
            };
            lab.append(' ' + v + ' (' + count.get(v) + ')')
        });
    });
    TM.text('groupCount', vals.length + ' groupes disponibles');
}

function afficherPays(data) {

    const box = TM.all('Pays');

    if (!box.length) return;

    const pays = options(data, 'Pays');

    box.forEach(conteneur => {

        conteneur.replaceChildren();

        pays.forEach(nomPays => {

            const concertsPays = data.filter(
                r => r.Pays === nomPays
            );

            // Sous-menu dépliable du pays
            const details = el(
                'details',
                null,
                conteneur
            );

            details.className = 'filtre-pays';
			
			details.open = paysOuverts.has(nomPays);

			details.addEventListener('toggle', () => {

			if (details.open) {
        paysOuverts.add(nomPays);
    } 
			else {
        paysOuverts.delete(nomPays);
    }
});

            // Titre du pays
            const summary = el(
                'summary',
                null,
                details
            );

            const lignePays = el(
                'label',
                null,
                summary
            );

            const casePays = el(
                'input',
                null,
                lignePays
            );

            casePays.type = 'checkbox';

            casePays.checked =
                !off.Pays.has(nomPays);

            lignePays.append(
                ' ' + nomPays +
                ' (' + concertsPays.length + ')'
            );

            // Evite de déplier le pays
            // lorsque l'on clique sur sa case
            casePays.addEventListener(
                'click',
                event => event.stopPropagation()
            );

            casePays.onchange = () => {

                if (casePays.checked) {
                    off.Pays.delete(nomPays);
                } else {
                    off.Pays.add(nomPays);
                }

                actualiser();
            };

            // Localités appartenant au pays
            const localites = options(
                concertsPays,
                'Lieu'
            );

            const liste = el(
                'div',
                null,
                details
            );

            liste.className = 'liste-localites';

            localites.forEach(localite => {

                const label = el(
                    'label',
                    null,
                    liste
                );

                const checkbox = el(
                    'input',
                    null,
                    label
                );

                checkbox.type = 'checkbox';

                checkbox.checked =
                    !off.Lieu.has(localite);

                checkbox.onchange = () => {

                    if (checkbox.checked) {
                        off.Lieu.delete(localite);
                    } else {
                        off.Lieu.add(localite);
                    }

                    actualiser();
                };

                const nombre = concertsPays.filter(
                    r => r.Lieu === localite
                ).length;

                label.append(
                    ' ' + localite +
                    ' (' + nombre + ')'
                );
            });
        });
    });
}

function afficherTri(){

    afficherGroupes(
        rows.filter(
            r => match(r,'Groupe')
        )
    );

    checkList(
        'statut',
        'statut',
        rows.filter(
            r => match(r,'statut')
        )
    );

    afficherPays(
        rows.filter(
            r => match(r,'Pays')
        )
    );
}