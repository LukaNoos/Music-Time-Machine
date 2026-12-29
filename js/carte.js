let map = null,
    layer = null;

function initCarte() {
    const target = $('map');
    if (!target) return;
    if (!window.L) {
        target.textContent = 'Carte indisponible : Leaflet n’a pas chargé.';
        return;
    }
    map = L.map(target).setView([47, 3], 5);
    layer = L.layerGroup().addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);
}

function carte(shown) {
    if (!layer) return;
    layer.clearLayers();
    const counts = {};
    shown.forEach(r => {
        if (r.Lieu) counts[r.Lieu] = (counts[r.Lieu] || 0) + 1
    });
    Object.entries(counts).forEach(([v, n]) => {
        if (!GEO[v]) return;
        L.circleMarker(GEO[v], {
            radius: 4 + Math.sqrt(n),
            color: '#fff',
            weight: 1,
            fillColor: '#d42a6c',
            fillOpacity: .9
        }).bindTooltip(`${v} : ${n}`).on('click', () => {
            sel.lieu = sel.lieu === v ? null : v;
            sel.pays = null;
            actualiser()
        }).addTo(layer);
    });
}