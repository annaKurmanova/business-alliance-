/* =========================================================
   Theme toggle (с сохранением в localStorage)
   ========================================================= */
(function initTheme() {
    const root = document.documentElement;
    const toggle = document.getElementById('themeToggle');
    const stored = localStorage.getItem('theme');

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');
    root.setAttribute('data-theme', initial);

    if (toggle) {
        toggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }
})();

/* =========================================================
   Mobile menu
   ========================================================= */
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');

if (burger && nav) {
    burger.addEventListener('click', () => nav.classList.toggle('is-open'));

    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => nav.classList.remove('is-open'));
    });
}

/* =========================================================
   Catalog slider
   ========================================================= */
const track = document.getElementById('catalogTrack');
const prevBtn = document.getElementById('catalogPrev');
const nextBtn = document.getElementById('catalogNext');

if (track && prevBtn && nextBtn) {
    let index = 0;

    const getCards = () => Array.from(track.children);

    const getVisibleCount = () => {
        const w = window.innerWidth;
        if (w <= 720) return 1;
        if (w <= 960) return 2;
        return 3;
    };

    const getMaxIndex = () => {
        const total = getCards().length;
        return Math.max(0, total - getVisibleCount());
    };

    const getStep = () => {
        const card = getCards()[0];
        if (!card) return 0;
        const style = getComputedStyle(track);
        const gap = parseFloat(style.columnGap || style.gap) || 0;
        return card.getBoundingClientRect().width + gap;
    };

    const update = () => {
        const max = getMaxIndex();
        if (index > max) index = max;
        if (index < 0) index = 0;
        track.style.transform = `translateX(-${index * getStep()}px)`;
    };

    prevBtn.addEventListener('click', () => {
        index = Math.max(0, index - 1);
        update();
    });

    nextBtn.addEventListener('click', () => {
        index = Math.min(getMaxIndex(), index + 1);
        update();
    });

    window.addEventListener('resize', update);
    update();
}

/* =========================================================
   Reveal-on-scroll (автоназначение data-reveal + каскад)
   ========================================================= */
(function initReveal() {
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.section, .footer').forEach(el => {
            el.style.opacity = '1';
        });
        return;
    }

    const groups = [
        { selector: '.about__text, .about__stats', delay: true },
        { selector: '.partner', delay: true },
        { selector: '.card', delay: true },
        { selector: '.step', delay: true },
        { selector: '.hero__content' },
        { selector: '.how__head, .how__image' },
        { selector: '.catalog__head' },
        { selector: '.contacts__info, .contact-form' },
        { selector: '.footer__brand, .footer__nav, .footer__bottom' },
    ];

    groups.forEach(({ selector, delay }) => {
        const items = document.querySelectorAll(selector);
        items.forEach((el, i) => {
            if (!el.hasAttribute('data-reveal')) {
                el.setAttribute('data-reveal', '');
            }
            if (delay) {
                const d = Math.min(i, 5);
                if (d > 0) el.setAttribute('data-delay', String(d));
            }
        });
    });

    const io = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
})();

/* =========================================================
   Кнопка «Наверх»
   ========================================================= */
(function initToTop() {
    const btn = document.getElementById('toTop');
    if (!btn) return;

    const toggle = () => {
        if (window.scrollY > 600) {
            btn.classList.add('is-visible');
        } else {
            btn.classList.remove('is-visible');
        }
    };

    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

/* =========================================================
   Форма обратной связи (валидация + имитация отправки)
   ========================================================= */
(function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (!form) return;

    const fields = {
        name: { el: form.querySelector('#name'), required: true, label: 'имя' },
        phone: { el: form.querySelector('#phone'), required: true, label: 'телефон' },
        email: { el: form.querySelector('#email'), required: true, label: 'email' },
        consent: { el: form.querySelector('#consent'), required: true, label: 'согласие' },
    };

    const setStatus = (text, type) => {
        if (!status) return;
        status.textContent = text;
        status.classList.remove('is-success', 'is-error');
        if (type) status.classList.add(type);
    };

    const validateField = ({ el, required }) => {
        if (!el) return true;
        let valid = true;

        if (el.type === 'checkbox') {
            valid = !required || el.checked;
        } else {
            const val = el.value.trim();
            valid = !required || val.length > 0;

            if (valid && el.type === 'email') {
                valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
            }
            if (valid && el.type === 'tel') {
                valid = /^[\d\s()+\-]{10,}$/.test(val);
            }
        }

        el.classList.toggle('is-invalid', !valid);
        return valid;
    };

    Object.values(fields).forEach(field => {
        if (!field.el) return;
        const eventName = field.el.type === 'checkbox' ? 'change' : 'input';
        field.el.addEventListener(eventName, () => validateField(field));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let allValid = true;
        Object.values(fields).forEach(field => {
            if (!validateField(field)) allValid = false;
        });

        if (!allValid) {
            setStatus('Проверьте выделенные поля и попробуйте ещё раз.', 'is-error');
            return;
        }

        setStatus('Отправляем заявку…', '');

        // Имитация отправки на сервер
        setTimeout(() => {
            setStatus('Спасибо! Заявка отправлена — мы свяжемся с вами в течение рабочего дня.', 'is-success');
            form.reset();
            Object.values(fields).forEach(field => field.el && field.el.classList.remove('is-invalid'));
        }, 900);
    });
})();