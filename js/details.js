function panel(shown) {
    const p = $('Lieu');
    if (!p) return;
    p.textContent = '';
    el('h2', sel.lieu || sel.pays || 'Europe', p);
    for (const [t, f] of [
            ['Festivals et soirées', 'Festival/Soirée'],
            ['Salles', 'Salle']
        ]) {
        const c = {};
        shown.forEach(r => r[f] && (c[r[f]] = (c[r[f]] || 0) + 1));
        const d = el('details', null, p);
        el('summary', `${t} (${Object.keys(c).length})`, d);
        Object.entries(c).sort((a, b) => b[1] - a[1]).forEach(([n, k]) => {
            const b = el('button', `${n} : ${k}`, d);
            b.onclick = () => {
                TM.all('q').forEach(e => e.value = n);
                actualiser()
            }
        })
    }
    const key = r => (r['Année'] || 0) * 1e4 + (r.Mois || 0) * 100 + +r.Jour;
    [...shown].sort((a, b) => key(b) - key(a)).slice(0, 100).forEach(r => {
        const a = el('article', null, p),
            date = [r.Jour, MOIS[r.Mois - 1], r['Année']].filter(Boolean).join(' ') || 'Date inconnue';
        el('strong', r.Groupe + (r.Statut ? ` (${r.Statut})` : ''), a);
        el('div', [date, r.Lieu, r.Salle, r['Festival/Soirée'], r['Scène']].filter(Boolean).join(', '), a);
        if (r['Tournée/feat/orga']) el('div', 'Tournée / orga : ' + r['Tournée/feat/orga'], a);
        if (r.Guests) el('div', 'Guests : ' + r.Guests, a);
        const k = 'img|' + [r.Groupe, date, r.Lieu].join('|');
        let u = '';
        try {
            u = localStorage.getItem(k) || ''
        } catch (e) {}
        if (u) {
            const i = el('img', null, a);
            i.src = u;
            i.alt = 'Affiche ou photo'
        }
        const y = el('a', 'Chercher un live sur YouTube', a);
        y.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent([r.Groupe, r['Festival/Soirée'] || r.Salle, r.Lieu, date, 'live'].filter(Boolean).join(' '));
        y.target = '_blank';
        ((window.VIDEOS || {})[videoKey(r)] || []).forEach(v => {
            const x = el('button', '▶ ' + v.titre, el('div', null, a));
            x.onclick = () => {
                const player = $('yt'),
                    frame = player?.querySelector('iframe');
                if (!player || !frame) return;
                player.style.display = 'block';
                TM.text('ytt', r.Groupe);
                frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(v.id)
            }
        });
        const b = el('button', u ? 'Changer l’image' : 'Ajouter une image', el('div', null, a));
        b.onclick = () => {
            const v = prompt('Adresse (URL) de l’image, vide pour retirer', u);
            if (v !== null) {
                try {
                    localStorage.setItem(k, v)
                } catch (e) {}
                actualiser()
            }
        }
    });
    if (shown.length > 100) el('p', '100 passages les plus récents affichés. Filtre pour voir les autres.', p)
}