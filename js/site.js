/*
 * ahmadyaseen.com home page.
 * Story steps, the chip's blocks, inline episodes, live numbers, the contact
 * form, and a few secrets. The 3D scene lives in js/chip3d.js and talks to this
 * file through `chip:*` events on the document.
 */
(function () {
    'use strict';

    var doc = document;
    var root = doc.documentElement;
    var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function $(sel, el) { return (el || doc).querySelector(sel); }
    function $$(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
    function isFlat() { return root.classList.contains('flat-story'); }
    function emit(name, detail) { doc.dispatchEvent(new CustomEvent(name, { detail: detail })); }

    /* ---------- header ---------- */
    var topBar = $('.top');

    /* ---------- toast ---------- */
    var toastEl = $('#toast');
    var toastTimer;
    function toast(message, ms) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, ms || 4200);
    }

    /* ---------- story steps ---------- */
    var story = $('[data-story]');
    var STAGES = 5;
    var stage = -1;
    var beats = story ? $$('.beat', story) : [];
    var railBtns = story ? $$('.rail-btn', story) : [];

    function storyProgress() {
        var rect = story.getBoundingClientRect();
        var total = story.offsetHeight - window.innerHeight;
        return total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    }

    function setStage(s) {
        if (s === stage) return;
        stage = s;
        beats.forEach(function (b) { b.classList.toggle('is-active', Number(b.dataset.beat) === s); });
        railBtns.forEach(function (btn) {
            var g = Number(btn.dataset.goto);
            btn.classList.toggle('is-active', g === s);
            btn.classList.toggle('is-done', g < s);
            if (g === s) btn.setAttribute('aria-current', 'step');
            else btn.removeAttribute('aria-current');
        });
    }

    function updateStage() {
        if (!story || isFlat()) return;
        setStage(Math.round(storyProgress() * STAGES));
    }

    function stageScrollY(s) {
        var total = story.offsetHeight - window.innerHeight;
        return story.offsetTop + (s / STAGES) * total + 2;
    }

    function scrollToStage(s) {
        window.scrollTo({ top: stageScrollY(s), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    railBtns.forEach(function (btn) {
        btn.addEventListener('click', function () { scrollToStage(Number(btn.dataset.goto)); });
    });

    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            ticking = false;
            if (topBar) topBar.classList.toggle('is-scrolled', window.scrollY > 8);
            updateStage();
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    /* ---------- the chip's blocks ---------- */
    var panels = $$('.panel');
    var legendBtns = $$('.legend-item');
    var flatDie = $('#flat-die');
    var selected = null;
    var hovered = null;

    function lightFlatDie(key) {
        if (!flatDie) return;
        $$('.on', flatDie).forEach(function (el) { el.classList.remove('on'); });
        flatDie.classList.toggle('has-active', !!key);
        if (!key) return;
        $$('[data-b]', flatDie).forEach(function (el) {
            if (el.getAttribute('data-b').split(' ').indexOf(key) !== -1) el.classList.add('on');
        });
    }

    function renderBlock() {
        var key = hovered || selected;
        panels.forEach(function (p) { p.hidden = p.dataset.panel !== (key || 'intro'); });
        legendBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.block === key)); });
        $$('.die-hit[data-block]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.block === key)); });
        lightFlatDie(key);
        emit('chip:highlight', { block: key });
    }

    legendBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            selected = selected === btn.dataset.block ? null : btn.dataset.block;
            hovered = null;
            renderBlock();
        });
        btn.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse') return;
            hovered = btn.dataset.block;
            renderBlock();
        });
        btn.addEventListener('pointerleave', function () {
            if (!hovered) return;
            hovered = null;
            renderBlock();
        });
    });

    $$('.die-hit[data-block]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            selected = selected === btn.dataset.block ? null : btn.dataset.block;
            hovered = null;
            renderBlock();
        });
        btn.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse') return;
            hovered = btn.dataset.block;
            renderBlock();
        });
        btn.addEventListener('pointerleave', function () {
            if (!hovered) return;
            hovered = null;
            renderBlock();
        });
    });

    renderBlock();

    doc.addEventListener('chip:hover', function (e) {
        hovered = e.detail && e.detail.block;
        renderBlock();
    });
    doc.addEventListener('chip:select', function (e) {
        selected = e.detail && e.detail.block;
        hovered = null;
        renderBlock();
    });

    var DOODLE = "You found the die doodle. Chip designers really do hide tiny drawings in silicon. Mine is a little stone, because that's where every chip starts.";
    doc.addEventListener('chip:doodle', function () { toast(DOODLE, 7000); });
    var doodleBtn = $('[data-doodle]');
    if (doodleBtn) doodleBtn.addEventListener('click', function () { toast(DOODLE, 7000); });

    /* ---------- AYK initials ---------- */
    $$('.initials').forEach(function (wrap) {
        var btn = $('.initials-btn', wrap);
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = !wrap.classList.contains('is-open');
            wrap.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
        doc.addEventListener('click', function () {
            wrap.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
        });
        btn.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { wrap.classList.remove('is-open'); btn.blur(); }
        });
    });

    /* ---------- episodes ---------- */
    var track = $('#reel-track');
    var playing = null;

    function stopEpisode() {
        if (!playing) return;
        playing.iframe.remove();
        playing.btn.hidden = false;
        playing = null;
    }

    function playEpisode(btn) {
        if (playing && playing.btn === btn) return;
        stopEpisode();
        var iframe = doc.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.video + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
        iframe.title = (btn.getAttribute('aria-label') || 'Episode').replace(/^Play /, '');
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        iframe.loading = 'eager';
        btn.hidden = true;
        btn.parentElement.appendChild(iframe);
        playing = { btn: btn, iframe: iframe };
    }

    $$('.ep-play').forEach(function (btn) {
        btn.addEventListener('click', function () { playEpisode(btn); });
    });

    $$('[data-play]').forEach(function (link) {
        link.addEventListener('click', function () {
            var btn = $('.ep-play[data-video="' + link.dataset.play + '"]');
            var series = $('#videos');
            if (!btn || !series) return;
            series.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            var card = btn.closest('.ep');
            if (track && card) {
                track.scrollTo({ left: card.offsetLeft - track.offsetLeft - 4, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
            setTimeout(function () { playEpisode(btn); }, reduceMotion ? 0 : 650);
        });
    });

    var navPrev = $('.reel-nav--prev');
    var navNext = $('.reel-nav--next');
    function updateReelNav() {
        if (!track || !navPrev || !navNext) return;
        navPrev.disabled = track.scrollLeft < 8;
        navNext.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    }
    $$('.reel-nav').forEach(function (btn) {
        btn.addEventListener('click', function () {
            track.scrollBy({ left: Number(btn.dataset.reel) * track.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    });
    if (track) {
        track.addEventListener('scroll', updateReelNav, { passive: true });
        window.addEventListener('resize', updateReelNav);
        updateReelNav();
    }

    /* ---------- live numbers ---------- */
    function compact(n) {
        function trunc(v) {
            var d = v >= 100 ? 0 : v >= 10 ? 1 : 2;
            var f = Math.pow(10, d);
            return String(Math.floor(v * f + 1e-9) / f);
        }
        if (n >= 1e6) return trunc(n / 1e6) + 'M';
        if (n >= 1e3) return trunc(n / 1e3) + 'K';
        return String(n);
    }

    function setStat(name, value) {
        $$('[data-stat="' + name + '"]').forEach(function (el) { el.textContent = compact(value); });
    }

    function loadStats() {
        if (!window.fetch || location.protocol === 'file:') return;
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
        fetch('/api/stats', { headers: { accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
            .then(function (res) { return res.ok ? res.json() : null; })
            .then(function (data) {
                clearTimeout(timer);
                if (!data) return;
                if (data.youtube && typeof data.youtube.subscribers === 'number') setStat('yt-subs', data.youtube.subscribers);
                if (data.instagram && typeof data.instagram.followers === 'number') setStat('ig-followers', data.instagram.followers);
                if (data.episodes) {
                    var total = 0;
                    var complete = true;
                    $$('[data-views]').forEach(function (el) {
                        var v = data.episodes[el.dataset.views];
                        if (typeof v === 'number') {
                            el.textContent = compact(v);
                            total += v;
                        } else {
                            complete = false;
                        }
                    });
                    if (complete) setStat('series-views', total);
                }
            })
            .catch(function () { clearTimeout(timer); });
    }
    loadStats();

    /* ---------- email ---------- */
    $$('[data-copy]').forEach(function (btn) {
        var status = btn.parentElement.querySelector('.copy-status');
        btn.addEventListener('click', function () {
            var text = btn.dataset.copy;
            var done = function () {
                if (status) status.textContent = 'Copied';
                setTimeout(function () { if (status) status.textContent = ''; }, 2200);
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(done).catch(function () { if (status) status.textContent = 'Press Ctrl+C to copy'; });
            } else {
                var ta = doc.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'absolute';
                ta.style.left = '-9999px';
                doc.body.appendChild(ta);
                ta.select();
                try { doc.execCommand('copy'); done(); } catch (err) { /* nothing to do */ }
                ta.remove();
            }
        });
    });

    /* ---------- contact form (Netlify Forms) ---------- */
    var form = $('.contact-form');
    if (form) {
        var formStatus = $('.form-status', form);
        var sendBtn = $('button[type="submit"]', form);
        if (/[?&]sent=1/.test(location.search) && formStatus) {
            formStatus.textContent = "Sent. I'll get back to you soon.";
            formStatus.className = 'form-status is-ok';
        }
        form.addEventListener('submit', function (e) {
            if (!window.fetch) return;
            e.preventDefault();
            sendBtn.disabled = true;
            formStatus.className = 'form-status';
            formStatus.textContent = 'Sending...';
            fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(new FormData(form)).toString(),
            }).then(function (res) {
                if (!res.ok) throw new Error(String(res.status));
                form.reset();
                formStatus.textContent = "Sent. I'll get back to you soon.";
                formStatus.className = 'form-status is-ok';
            }).catch(function () {
                formStatus.textContent = "That didn't send. Email me at hi@ahmadyaseen.com instead.";
                formStatus.className = 'form-status is-error';
            }).then(function () { sendBtn.disabled = false; });
        });
    }

    /* ---------- secrets ---------- */
    var autoplay = null;

    function cancelAutoplay() {
        if (!autoplay) return;
        cancelAnimationFrame(autoplay.raf);
        autoplay = null;
        ['wheel', 'touchstart', 'pointerdown'].forEach(function (t) { window.removeEventListener(t, cancelAutoplay); });
    }

    function playStory() {
        if (!story) return;
        if (isFlat() || reduceMotion) {
            toast('Patthar se Processor Tak: the whole story is in the videos below.');
            var series = $('#videos');
            if (series) series.scrollIntoView({ behavior: 'auto', block: 'start' });
            return;
        }
        cancelAutoplay();
        var from = stageScrollY(0);
        var to = stageScrollY(STAGES);
        var duration = 10500;
        var t0 = performance.now();
        window.scrollTo({ top: from, behavior: 'auto' });
        toast('Patthar se Processor Tak. Sit back.', 3000);
        autoplay = { raf: 0 };
        ['wheel', 'touchstart', 'pointerdown'].forEach(function (t) { window.addEventListener(t, cancelAutoplay, { passive: true }); });
        (function step(now) {
            if (!autoplay) return;
            var t = Math.min(1, (now - t0) / duration);
            var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            window.scrollTo(0, from + (to - from) * eased);
            if (t < 1) {
                autoplay.raf = requestAnimationFrame(step);
            } else {
                cancelAutoplay();
                toast("And that's how a stone learns to think.", 4200);
            }
        })(t0);
    }

    function overclock() {
        toast('Overclocked to 6.2 GHz. The fans are not happy about this.', 4000);
        setTimeout(function () { toast('Thermal throttling. Back to a sensible 3.2 GHz.', 3600); }, 4400);
        if (isFlat()) {
            if (flatDie) {
                flatDie.scrollIntoView({ behavior: 'auto', block: 'center' });
                flatDie.classList.add('is-hot');
                setTimeout(function () { flatDie.classList.remove('is-hot'); }, 4400);
            }
            return;
        }
        if (stage !== STAGES) {
            scrollToStage(STAGES);
            setTimeout(function () { emit('chip:overclock'); }, reduceMotion ? 0 : 900);
        } else {
            emit('chip:overclock');
        }
    }

    var typed = '';
    var KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    var keys = [];
    doc.addEventListener('keydown', function (e) {
        var t = e.target;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
        var k = (e.key || '').toLowerCase();
        keys.push(k);
        if (keys.length > KONAMI.length) keys.shift();
        if (keys.join(',') === KONAMI.join(',')) {
            keys = [];
            overclock();
            return;
        }
        if (k.length === 1) {
            typed = (typed + k).slice(-12);
            if (/(patthar|pathar)$/.test(typed)) {
                typed = '';
                playStory();
            }
        }
    });

    if (window.console && console.log) {
        console.log('%cAYK', 'font: 32px Anton, Impact, sans-serif; color: #27a2a7;');
        console.log(
            'Hi, you opened DevTools. A few things to try on this page:\n' +
            '  - type "patthar" anywhere\n' +
            '  - the Konami code\n' +
            '  - look closely at the bottom-right corner of the chip\n' +
            '  - double-click the portrait at the top\n\n' +
            'Found a bug or a security issue? hi@ahmadyaseen.com\n' +
            '(details in /.well-known/security.txt)'
        );
    }
})();
