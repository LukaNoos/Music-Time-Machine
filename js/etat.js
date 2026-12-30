
const $ = role => document.querySelector('[data-tm="' + role + '"]');

const TM = {
    all: role => document.querySelectorAll('[data-tm="' + role + '"]'),
    text: (role, value) =>
        document.querySelectorAll('[data-tm="' + role + '"]')
            .forEach(e => e.textContent = value),
    value: role => $(role)?.value || '',
    on: (role, event, fn) =>
        document.querySelectorAll('[data-tm="' + role + '"]')
            .forEach(e => e.addEventListener(event, fn)),
    run: (name, fn) => {
        try {
            fn();
        } catch (e) {
            console.warn('Timemachine / ' + name, e);
        }
    }
};

function el(tag, text, parent) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (parent) parent.append(e);
    return e;
}

let rows = [];

let off = {
    statut: new Set(),
    Pays: new Set(),
    Groupe: new Set(),
    Lieu: new Set(),
    Salle: new Set(),
    FestivalSoiree: new Set()
};

let sel = {};

function nombre(v) {
    return v == null || v === '' ? '' : String(Number(v));
}

function videoKey(r) {
    return [
        r.Groupe,
        r['Année'],
        nombre(r.Mois),
        nombre(r.Jour),
        r.Lieu
    ].join('|');
}

function normal(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}
