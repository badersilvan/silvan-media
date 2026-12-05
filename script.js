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

    prev.hidden = false;
    next.hidden = false;
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    grid.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', function () { place(); state(); });
    window.addEventListener('load', function () { place(); state(); });
    place();
    state();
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
