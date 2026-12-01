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

// Header: ab dem ersten Scrollen dunkel
(function () {
    var header = document.querySelector('.header');
    if (!header) return;

    function update() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        header.classList.toggle('is-scrolled', y > 20);
    }

    window.addEventListener('scroll', update, { passive: true });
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

// Ladebildschirm (Startseite): Bilder -> Logo -> Seite. Klick, Esc, Enter oder Leertaste überspringt.
(function () {
    var intro = document.getElementById('intro');
    if (!intro) return;
    var root = document.documentElement;

    if (root.classList.contains('intro-skipped')) {
        intro.parentNode.removeChild(intro);
        return;
    }

    // Beim Start immer oben beginnen (kein Wiederherstellen einer alten Scroll-Position)
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    function finish() {
        if (intro.classList.contains('is-done')) return;
        intro.classList.add('is-done');
        root.classList.remove('intro-active');
        // nach dem Ladebildschirm oben auf der Startseite landen
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        root.style.scrollBehavior = '';
        if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
        try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
        setTimeout(function () {
            if (intro.parentNode) intro.parentNode.removeChild(intro);
        }, 900);
    }

    // erst starten, wenn Bilder und Schrift geladen sind (höchstens 2,5 s warten)
    var waits = Array.prototype.map.call(intro.querySelectorAll('img'), function (img) {
        if (img.decode) return img.decode().catch(function () {});
        return new Promise(function (resolve) {
            if (img.complete) resolve();
            else { img.onload = resolve; img.onerror = resolve; }
        });
    });
    if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);

    Promise.race([
        Promise.all(waits),
        new Promise(function (resolve) { setTimeout(resolve, 2500); })
    ]).then(function () {
        intro.classList.add('is-playing');
    });

    // Ende: sobald das Logo wieder ausgeblendet ist
    intro.querySelector('.intro-logo').addEventListener('animationend', finish);
    setTimeout(finish, 10000); // Sicherheitsnetz

    intro.addEventListener('click', finish);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    });
})();
