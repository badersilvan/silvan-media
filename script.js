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
