// Mobiles Menü: öffnen/schliessen und automatisch schliessen beim Tippen auf einen Link
(function () {
    var toggle = document.getElementById('menuToggle');
    var menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    function setOpen(open) {
        menu.classList.toggle('mobile-active', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
        setOpen(!menu.classList.contains('mobile-active'));
    });

    // Schliesst das Menü bei jedem Link (auch bei Anker-Links wie #kontakt)
    menu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            setOpen(false);
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 900) setOpen(false);
    });
})();

// Bildwechsel pro Projekt: automatisch in Reihenfolge, Punkte zum direkten Auswählen
(function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.slideshow').forEach(function (show) {
        var slides = show.querySelectorAll('.slide');
        var dots = show.querySelectorAll('.dot');
        var interval = parseInt(show.getAttribute('data-interval'), 10) || 4500;
        var current = 0;
        var timer = null;

        function showSlide(i) {
            current = (i + slides.length) % slides.length;
            slides.forEach(function (s, n) { s.classList.toggle('active', n === current); });
            dots.forEach(function (d, n) { d.classList.toggle('active', n === current); });
        }

        function start() {
            if (reduceMotion || slides.length < 2) return;
            stop();
            timer = setInterval(function () { showSlide(current + 1); }, interval);
        }

        function stop() {
            if (timer) { clearInterval(timer); timer = null; }
        }

        dots.forEach(function (dot, n) {
            dot.addEventListener('click', function () {
                showSlide(n);
                start(); // Timer neu starten, damit das gewählte Bild genug Zeit hat
            });
        });

        start();
    });
})();

// Projektreihe (Startseite): Pfeile springen ein Projekt weiter, Wischen funktioniert auf allen Geräten
(function () {
    var slider = document.querySelector('.projects-slider');
    if (!slider) return;
    var grid = slider.querySelector('.projects-grid');
    var prev = slider.querySelector('.slider-prev');
    var next = slider.querySelector('.slider-next');
    var projects = grid.querySelectorAll('.project');
    if (!prev || !next || projects.length < 2) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function step() {
        return projects[1].offsetLeft - projects[0].offsetLeft;
    }

    function go(dir) {
        grid.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    function place() {
        var s = slider.getBoundingClientRect();
        var shot = projects[0].querySelector('.slideshow').getBoundingClientRect();
        var top = shot.top - s.top + shot.height / 2 - prev.offsetHeight / 2;
        var vw = document.documentElement.clientWidth;
        prev.style.top = next.style.top = top + 'px';
        prev.style.left = (grid.getBoundingClientRect().left - s.left + 14) + 'px';
        next.style.left = (vw - s.left - next.offsetWidth - 14) + 'px';
    }

    function state() {
        var max = grid.scrollWidth - grid.clientWidth;
        prev.disabled = grid.scrollLeft <= 2;
        next.disabled = grid.scrollLeft >= max - 2;
    }

    // Beim Laden steht das mittlere Projekt in der Mitte der Seite
    var touched = false;
    ['pointerdown', 'wheel', 'keydown'].forEach(function (ev) {
        grid.addEventListener(ev, function () { touched = true; }, { passive: true });
    });

    function centerMiddle() {
        var mid = projects[Math.floor(projects.length / 2)];
        var m = mid.getBoundingClientRect();
        var g = grid.getBoundingClientRect();
        grid.scrollLeft += (m.left + m.width / 2) - (g.left + g.width / 2);
    }

    prev.hidden = false;
    next.hidden = false;
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    grid.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', function () { place(); state(); });
    window.addEventListener('load', function () {
        if (!touched) centerMiddle();
        place();
        state();
    });
    centerMiddle();
    place();
    state();
})();

// Pfeil im Startbild: verschwindet, sobald man scrollt
(function () {
    var hint = document.querySelector('.scroll-hint');
    if (!hint) return;

    function update() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        hint.classList.toggle('is-hidden', y > 10);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
})();

// Header: ab dem ersten Scrollen nur unscharf, nach dem grossen Bild (Startseite, Myself) dunkel.
// Seiten ohne grosses Bild: ab dem ersten Scrollen dunkel.
(function () {
    var header = document.querySelector('.header');
    if (!header) return;
    var hero = document.querySelector('.hero, .about-hero');

    function update() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        var scrolled = y > 20;
        var dark = scrolled;
        if (hero) {
            var heroEnd = hero.offsetTop + hero.offsetHeight;
            dark = y + header.offsetHeight > heroEnd;
        }
        header.classList.toggle('is-scrolled', scrolled);
        header.classList.toggle('is-dark', dark);
        var max = document.documentElement.scrollHeight - window.innerHeight;
        header.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();

// Galerie: Klick auf ein Bild öffnet die Grossansicht (Pfeile, Pfeiltasten, Esc, Klick daneben)
(function () {
    var box = document.getElementById('lightbox');
    var links = Array.prototype.slice.call(document.querySelectorAll('.gallery-link'));
    if (!box || !links.length) return;

    var img = box.querySelector('.lightbox-img');
    var closeBtn = box.querySelector('.lightbox-close');
    var prevBtn = box.querySelector('.lightbox-prev');
    var nextBtn = box.querySelector('.lightbox-next');
    var current = 0;
    var lastFocus = null;

    function show(i) {
        current = (i + links.length) % links.length;
        var thumb = links[current].querySelector('img');
        img.src = links[current].getAttribute('href');
        img.alt = thumb ? thumb.alt : '';
    }

    function open(i) {
        lastFocus = document.activeElement;
        show(i);
        box.hidden = false;
        document.body.classList.add('lightbox-open');
        closeBtn.focus();
    }

    function close() {
        box.hidden = true;
        img.src = '';
        document.body.classList.remove('lightbox-open');
        if (lastFocus) lastFocus.focus();
    }

    links.forEach(function (link, i) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            open(i);
        });
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { show(current - 1); });
    nextBtn.addEventListener('click', function () { show(current + 1); });

    // Klick auf den dunklen Hintergrund schliesst
    box.addEventListener('click', function (e) {
        if (e.target === box) close();
    });

    document.addEventListener('keydown', function (e) {
        if (box.hidden) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft') show(current - 1);
        else if (e.key === 'ArrowRight') show(current + 1);
    });
})();

// Ein- und Ausblenden beim Scrollen: Jedes Element ist nur sichtbar, solange es im Bildfenster liegt.
// Scrollt man nach unten, blenden oben die Elemente aus und unten kommen neue herein. Beim Hochscrollen umgekehrt.
// Wirkt auf allen Seiten, die script.js einbinden (ohne JavaScript bleibt alles sichtbar).
(function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var selector = [
        '.hero-marquee', '.hero-subtext', '.hero .btn-group',
        'main .section-head', 'main .heading-lg:not(.hero-title)', 'main p', 'main .btn-group', 'main .detail-actions',
        '.legal-body > *', '.card', '.offer-card', '.projects-slider', '.project', '.contact-box', '.contact-image',
        '.about-box', '.gallery-item', '.gallery-link', '.footer-col', '.footer-bottom'
    ].join(',');

    var all = Array.prototype.slice.call(document.querySelectorAll(selector));
    var items = [];
    all.forEach(function (el) {
        if (items.some(function (it) { return it.el === el; })) return;
        if (el.closest('.sr-only, .lightbox, .header, .viewfinder')) return;
        // nur das äusserste Element behandeln (z.B. die ganze Karte statt Titel, Text und Button einzeln)
        for (var p = el.parentElement; p; p = p.parentElement) {
            if (all.indexOf(p) !== -1) return;
        }
        items.push({ el: el, vis: null });
    });
    if (!items.length) return;

    items.forEach(function (it) {
        var el = it.el;
        var cs = window.getComputedStyle(el);
        // bestehende Übergänge (z.B. Hover-Effekte) behalten und die Ein-/Ausblendung dazu setzen
        var base = cs.transitionProperty.indexOf('none') === -1 ? cs.transition + ', ' : '';
        el.style.transition = base +
            'opacity 0.7s ease var(--rv-d, 0s), ' +
            'translate 0.8s cubic-bezier(0.22, 0.61, 0.36, 1) var(--rv-d, 0s), ' +
            'filter 0.7s ease var(--rv-d, 0s)';
        el.classList.add('rv');
        el.setAttribute('data-rv', 'below');
    });

    var queued = false;

    function update() {
        queued = false;
        var vh = window.innerHeight;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        var atTop = y < 2;
        var atEnd = y + vh >= document.documentElement.scrollHeight - 2;
        var topLine = atTop ? -1e5 : Math.max(80, vh * 0.09); // knapp unter der Leiste
        var bottomLine = atEnd ? 1e5 : vh - 8;
        var count = 0;

        // erst alles messen, dann Klassen setzen (vermeidet unnötige Neuberechnungen)
        var states = items.map(function (it) {
            var r = it.el.getBoundingClientRect();
            var above = r.bottom < topLine + Math.min(r.height * 0.4, 140);
            var below = r.top > bottomLine - Math.min(r.height * 0.25, 100);
            return { vis: !above && !below, above: above };
        });

        items.forEach(function (it, i) {
            var s = states[i];
            if (s.vis === it.vis && (s.vis || it.pos === (s.above ? 'above' : 'below'))) return;
            var el = it.el;
            if (s.vis) {
                // gleichzeitig erscheinende Elemente leicht versetzt
                el.style.setProperty('--rv-d', Math.min(count++, 4) * 0.07 + 's');
                el.classList.add('is-in');
            } else {
                el.style.setProperty('--rv-d', '0s');
                el.setAttribute('data-rv', s.above ? 'above' : 'below');
                el.classList.remove('is-in');
                it.pos = s.above ? 'above' : 'below';
            }
            it.vis = s.vis;
        });
    }

    function request() {
        if (!queued) { queued = true; requestAnimationFrame(update); }
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(request);

    // Ausgangszustand zeichnen lassen, danach einblenden, damit schon beim Laden eingeblendet wird
    void document.body.offsetHeight;
    update();
})();

// Startbild: beim Scrollen fliegen das S und das M des Titels in die Leiste und werden zum Logo,
// der Rest des Titels blendet aus.
(function () {
    var title = document.querySelector('.hero-title');
    var hero = document.querySelector('.hero');
    var logo = document.querySelector('.logo-mark');
    if (!title || !hero || !logo) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var initials = Array.prototype.slice.call(title.querySelectorAll('.script-initial'));
    var targets = Array.prototype.slice.call(logo.querySelectorAll('.logo-script'));
    if (initials.length !== 2 || targets.length !== 2) return;

    var body = document.body;
    var range = document.createRange();
    var items = [];
    var dist = 400;
    var queued = false;

    // Rahmen der Buchstabenfläche (nicht der Box), damit die Grösse beider Seiten genau vergleichbar ist
    function glyph(el) {
        range.selectNodeContents(el);
        return range.getBoundingClientRect();
    }

    function measure() {
        initials.forEach(function (el) { el.style.transform = ''; });
        var sy = window.pageYOffset || 0;
        items = initials.map(function (el, i) {
            var box = el.getBoundingClientRect();
            var g = glyph(el);
            var t = glyph(targets[i]);
            return {
                x: box.left,          // Lage der Box (Seitenkoordinaten, ohne Verschiebung)
                y: box.top + sy,
                rx: g.left - box.left, // Lage der Buchstabenfläche innerhalb der Box
                ry: g.top - box.top,
                tx: t.left,            // Ziel: Buchstabe im Logo (fest in der Leiste)
                ty: t.top,
                s: t.width / g.width   // Verkleinerung
            };
        });
        dist = Math.max(220, window.innerHeight * 0.45);
    }

    function update() {
        queued = false;
        var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
        var p = Math.min(1, Math.max(0, sy / dist));
        var e = p * p * (3 - 2 * p);

        title.style.setProperty('--rest-o', String(Math.max(0, 1 - e * 2.4)));
        body.classList.toggle('morphing', p > 0 && p < 1);
        body.classList.toggle('morph-done', p >= 1);

        items.forEach(function (it, i) {
            if (p === 0) { initials[i].style.transform = ''; return; }
            var s = 1 + e * (it.s - 1);
            var ny = it.y - sy; // wo der Buchstabe ohne Animation gerade stünde
            var tx = (1 - e) * (it.x + it.rx) + e * it.tx - it.x - s * it.rx;
            var ty = (1 - e) * (ny + it.ry) + e * it.ty - ny - s * it.ry;
            initials[i].style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
        });
    }

    function request() {
        if (!queued) { queued = true; requestAnimationFrame(update); }
    }

    function remeasure() { measure(); update(); }

    body.classList.add('title-morph');
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    remeasure();
})();

// Kontakt: «Anfrage senden» löst mit einem kurzen Weissblitz aus, danach öffnet sich das Mailprogramm
(function () {
    var btn = document.querySelector('.shutter-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault();
        var flash = document.createElement('div');
        flash.className = 'shutter-flash';
        flash.setAttribute('aria-hidden', 'true');
        document.body.appendChild(flash);
        var href = btn.href;
        setTimeout(function () { window.location.href = href; }, 260);
        setTimeout(function () { flash.remove(); }, 650);
    });
})();