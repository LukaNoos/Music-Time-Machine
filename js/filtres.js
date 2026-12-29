function match(r, skip = '', time = true) {
    return (
        (skip === 'statut' || !off.statut.has(r.statut)) &&

        (skip === 'Pays' || !off.Pays.has(r.Pays)) &&

        (skip === 'Groupe' || !off.Groupe.has(r.Groupe)) &&

        (skip === 'Lieu' || !off.Lieu.has(r.Lieu)) &&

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
            skip === 'Pays' ||
            !sel.pays ||
            r.Pays === sel.pays
        ) &&

        (
            skip === 'Lieu' ||
            !sel.lieu ||
            r.Lieu === sel.lieu
        )
    );
}