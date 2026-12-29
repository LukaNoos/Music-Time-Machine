function initYoutube() {
    const player = $('yt'),
        head = player?.firstElementChild;
    if (!player) return;
    TM.on('ytx', 'click', () => {
        player.style.display = 'none';
        const f = player.querySelector('iframe');
        if (f) f.src = ''
    });
    if (!head) return;
    head.onpointerdown = e => {
        if (e.target.closest('button')) return;
        const r = player.getBoundingClientRect(),
            dx = e.clientX - r.left,
            dy = e.clientY - r.top;
        head.setPointerCapture(e.pointerId);
        head.onpointermove = m => Object.assign(player.style, {
            left: m.clientX - dx + 'px',
            top: m.clientY - dy + 'px',
            right: 'auto',
            bottom: 'auto'
        });
        head.onpointerup = () => head.onpointermove = null;
    };
}