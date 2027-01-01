// Coming-soon-Schalter: Solange COMING_SOON auf true steht, landen alle Besucher auf comingsoon.html.
// Impressum und Datenschutz bleiben erreichbar (gesetzlich vorgeschrieben).
// Wenn die Seite online gehen soll: unten true durch false ersetzen.
//
// Vorschau für dich: einmal ?vorschau an eine Adresse hängen (z. B. deineseite.ch/?vorschau),
// danach siehst du in diesem Browser die ganze Seite. Mit ?vorschau=aus schaltest du es wieder ab.
(function () {
    var COMING_SOON = false;
    if (!COMING_SOON) return;

    try {
        var m = /[?&]vorschau(?:=([^&]*))?/.exec(location.search);
        if (m) {
            if (m[1] === 'aus') localStorage.removeItem('sm-vorschau');
            else localStorage.setItem('sm-vorschau', '1');
        }
        if (localStorage.getItem('sm-vorschau') === '1') return;
    } catch (e) { /* Speicher nicht verfügbar: normal weiterleiten */ }

    /* Weiterleitung relativ zu dieser Datei, damit sie auch aus dem Ordner «Angebote» funktioniert */
    var me = document.currentScript;
    var base = me && me.src ? me.src.replace(/[^\/]*$/, '') : '';
    var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '').toLowerCase();
    if (['comingsoon', 'impressum', 'datenschutz'].indexOf(page) === -1) {
        location.replace(base + 'comingsoon.html');
    }
})();