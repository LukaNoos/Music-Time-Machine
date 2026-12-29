const GEO = {
    "Anvers": [51.22, 4.40],
    "Arcachon": [44.66, -1.17],
    "Bruxelles": [50.85, 4.35],
    "Kuurne": [50.85, 3.28],
    "Barakaldo": [43.30, -2.99],
    "Bilbao": [43.26, -2.93],
    "Viveiro": [43.66, -7.59],
    "Amnéville": [49.26, 6.14],
    "Angoulême": [45.65, 0.16],
    "Artix": [43.40, -0.57],
    "Assieu": [45.41, 4.87],
    "Auzas": [43.17, 0.89],
    "Belfort": [47.64, 6.86],
    "Bordeaux": [44.84, -0.58],
    "Bourlon": [50.18, 3.12],
    "Braud-et-Saint-Louis": [45.25, -0.62],
    "Bègles": [44.81, -0.55],
    "Carhaix": [48.28, -3.57],
    "Cenon": [44.86, -0.53],
    "Chambéry": [45.57, 5.92],
    "Clermont-Ferrand": [45.78, 3.09],
    "Clisson": [47.09, -1.28],
    "Colombier-Saugnieu": [45.71, 5.11],
    "Feyzin": [45.67, 4.86],
    "Gigors-et-Lozeron": [44.80, 5.12],
    "La Rochelle": [46.16, -1.15],
    "La-Teste-de-Buch": [44.63, -1.14],
    "La Teste-de-Buch": [44.63, -1.14],
    "Le Haillan": [44.87, -0.68],
    "Limoges": [45.83, 1.26],
    "Lyon": [45.76, 4.84],
    "Marmande": [44.50, 0.17],
    "Montaigu": [46.98, -1.31],
    "Montpellier": [43.61, 3.88],
    "Mérignac": [44.84, -0.65],
    "Nantes": [47.22, -1.55],
    "Orléans": [47.90, 1.90],
    "Paris": [48.86, 2.35],
    "Pessac": [44.81, -0.63],
    "Poitiers": [46.58, 0.34],
    "Ramonville-Saint-Agne": [43.55, 1.48],
    "Rillieux-la-Pape": [45.82, 4.90],
    "Saint-Alban": [43.69, 1.41],
    "Saint-Denis": [48.94, 2.36],
    "Saint-Etienne": [45.44, 4.39],
    "Saint-Jean-de-Védas": [43.58, 3.83],
    "Saint-Maurice-de-Gourdans": [45.82, 5.19],
    "Saint-Médard-en-Jalles": [44.90, -0.72],
    "Saint-Nolff": [47.70, -2.65],
    "Seignosse": [43.69, -1.37],
    "Simandre-sur-Suran": [46.22, 5.41],
    "Talence": [44.80, -0.59],
    "Theix": [47.63, -2.65],
    "Torcy": [48.85, 2.65],
    "Toulouse": [43.60, 1.44],
    "Tournefeuille": [43.58, 1.35],
    "Vaulx-en-Velin": [45.78, 4.92],
    "Vieure": [46.50, 2.88],
    "Villeurbanne": [45.77, 4.88],
    "Maastricht": [50.85, 5.69],
    "Tilburg": [51.56, 5.09],
    "Moledo do Minho": [41.85, -8.87],
    "Londres": [51.51, -0.13],
    "Chevennez": [47.39, 7.00],
    "Genève": [46.20, 6.15],
    "Val de Bagnes": [46.08, 7.22],
    "Vollèges": [46.09, 7.17],
    "Jaroměř": [50.36, 15.92]
};

const MOIS = "janv févr mars avr mai juin juil août sept oct nov déc".split(" ");

function parse(t) {
    const L = [];
    let r = [],
        c = '',
        q = false;
    for (let i = 0; i < t.length; i++) {
        const x = t[i];
        if (q) {
            if (x == '"') {
                if (t[i + 1] == '"') {
                    c += x;
                    i++
                } else q = false
            } else c += x
        } else if (x == '"' && !c) q = true;
        else if (x == ';') {
            r.push(c);
            c = ''
        } else if (x == '\\n') {
            r.push(c.replace('\\r', ''));
            L.push(r);
            r = [];
            c = ''
        } else c += x
    }
    if (c || r.length) {
        r.push(c);
        L.push(r)
    }
    const h = L.shift();
    return L.map(l => {
        const o = {};
        h.forEach((k, i) => o[k.trim()] = (l[i] || '').trim().replace('Jarom??', 'Jaroměř'));
        o.statut = o.Statut || 'Actif';
        return o
    }).filter(o => o.Groupe)
}
