// Coming-soon-Schalter: Solange COMING_SOON auf true steht, landen alle Besucher auf comingsoon.html.
// Impressum und Datenschutz bleiben erreichbar (gesetzlich vorgeschrieben).
// Wenn die Seite online gehen soll: unten true durch false ersetzen.
(function () {
    var COMING_SOON = true;
    if (!COMING_SOON) return;
    var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '').toLowerCase();
    if (['comingsoon', 'impressum', 'datenschutz'].indexOf(page) === -1) {
        location.replace('comingsoon.html');
    }
})();