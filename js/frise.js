function timeline() {
    const pool = rows.filter(r => match(r, '', false) && (!sel.pays || r.Pays == sel.pays) && (!sel.lieu || r.Lieu == sel.lieu)),
        c = $('crumb'),
        bars = $('bars');
    if (c) c.textContent = '';
    if (bars) bars.textContent = '';
    const go = (t, o) => {
        if (!c) return;
        el('button', t, c).onclick = () => {
            Object.assign(sel, o);
            actualiser()
        }
    };
    go('Toutes les années', {
        y: 0,
        m: 0,
        d: 0
    });
    if (sel.y) go(sel.y, {
        m: 0,
        d: 0
    });
    if (sel.m) go(MOIS[sel.m - 1], {
        d: 0
    });
    const k = !sel.y ? 'Année' : !sel.m ? 'Mois' : 'Jour',
        set = pool.filter(r => (!sel.y || r['Année'] == sel.y) && (!sel.m || r.Mois == sel.m));
    const ys = pool.map(r => +r['Année']).filter(Boolean),
        a = k == 'Année' ? Math.min(...ys) : 1,
        z = k == 'Année' ? Math.max(...ys) : k == 'Mois' ? 12 : new Date(sel.y, sel.m, 0).getDate();
    if (!ys.length || !bars) return;
    const n = [];
    for (let v = a; v <= z; v++) n.push([v, set.filter(r => r[k] == v).length]);
    const max = Math.max(1, ...n.map(x => x[1]));
    n.forEach(([v, q]) => {
        const b = el('button', null, bars),
            i = el('i', null, b);
        i.style.height = q / max * 55 + 'px';
        b.append(k == 'Mois' ? MOIS[v - 1] : v);
        b.title = q + ' passages';
        if (sel.d == v && k == 'Jour') b.className = 'on';
        b.onclick = () => {
            sel[k == 'Année' ? 'y' : k == 'Mois' ? 'm' : 'd'] = v;
            actualiser()
        }
    })
}