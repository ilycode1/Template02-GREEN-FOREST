/* ============================================================
       12 VANILLA JS MODULES — SMA Nusantara Bangsa
       Source spec: school_website_prompt.json
       Modules:
         01. Navbar Scroll & Active Link
         02. Hamburger Menu Toggle
         03. Hero Image Slider (autoplay 4s)
         04. Intersection Observer — Reveal Animations
         05. Counter Animation (count-up with easing)
         06. Tab Filter — Kesiswaan
         07. Gallery Lightbox (pure JS)
         08. Testimonial Carousel (autoplay + pause-on-hover)
         09. Card 3D Tilt (mousemove ±8deg)
         10. Hero Parallax Depth (mousemove)
         11. Staggered Card Entrance
         12. Back-to-Top Button
    ============================================================ */

    /* ── MODULE 01: NAVBAR SCROLL & ACTIVE LINK ─────────────── */
    (function navbarModule() {
      const navbar = document.getElementById('navbar');
      if (!navbar) return;

      // Sticky backdrop blur on scroll
      const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);

        // Back-to-top visibility (delegated here to avoid extra listener)
        const btn = document.getElementById('backToTop');
        if (btn) btn.classList.toggle('visible', window.scrollY > 400);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Active nav link via IntersectionObserver
      const sections = document.querySelectorAll('section[id], footer[id]');
      const links    = document.querySelectorAll('.navbar__link');
      if (!sections.length || !links.length) return;

      const navHeight = navbar.offsetHeight;
      const observer  = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            links.forEach(l => l.classList.remove('active'));
            const active = document.querySelector(`.navbar__link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
          }
        });
      }, { rootMargin: `-${navHeight}px 0px -60% 0px`, threshold: 0 });

      sections.forEach(s => observer.observe(s));
    })();

    /* ── MODULE 02: HAMBURGER MENU TOGGLE ───────────────────── */
    (function hamburgerModule() {
      const btn  = document.getElementById('hamburgerBtn');
      const menu = document.getElementById('navMenu');
      if (!btn || !menu) return;

      const toggle = () => {
        const isOpen = menu.classList.toggle('open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      };

      btn.addEventListener('click', toggle);

      // Close on link click
      menu.querySelectorAll('.navbar__link').forEach(link => {
        link.addEventListener('click', () => {
          menu.classList.remove('open');
          btn.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });

      // Close on outside click
      document.addEventListener('click', e => {
        if (!btn.contains(e.target) && !menu.contains(e.target)) {
          menu.classList.remove('open');
          btn.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        }
      });
    })();

    /* ── MODULE 03: HERO IMAGE SLIDER (autoplay 4s) ─────────── */
    (function heroSliderModule() {
      const slider   = document.getElementById('heroSlider');
      const dotsWrap = document.getElementById('heroDots');
      const prevBtn  = document.getElementById('heroPrev');
      const nextBtn  = document.getElementById('heroNext');
      if (!slider) return;

      const slides = slider.querySelectorAll('.hero__slide');
      const dots   = dotsWrap ? dotsWrap.querySelectorAll('.hero__dot') : [];
      let current  = 0;
      let timer    = null;
      const DELAY  = 4000;

      const goTo = idx => {
        slides[current].classList.remove('hero__slide--active');
        if (dots[current]) dots[current].classList.remove('hero__dot--active');
        current = (idx + slides.length) % slides.length;
        slides[current].classList.add('hero__slide--active');
        if (dots[current]) dots[current].classList.add('hero__dot--active');
      };

      const startAuto = () => {
        clearInterval(timer);
        timer = setInterval(() => goTo(current + 1), DELAY);
      };

      const stop = () => clearInterval(timer);

      if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

      dots.forEach(dot => {
        dot.addEventListener('click', () => {
          goTo(parseInt(dot.dataset.dot));
          startAuto();
        });
      });

      // Pause on hover
      slider.addEventListener('mouseenter', stop);
      slider.addEventListener('mouseleave', startAuto);

      // Touch swipe support
      let touchStartX = 0;
      slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      slider.addEventListener('touchend',   e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
      }, { passive: true });

      startAuto();
    })();

    /* ── MODULE 04: INTERSECTION OBSERVER — REVEAL ──────────── */
    (function revealModule() {
      const els = document.querySelectorAll('.reveal');
      if (!els.length) return;

      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          // Staggered delay for sibling elements (Module 11 integration)
          const siblings = entry.target.parentElement
            ? [...entry.target.parentElement.children].filter(c => c.classList.contains('reveal'))
            : [];
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = idx > 0 ? `${idx * 80}ms` : '0ms';
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      els.forEach(el => io.observe(el));
    })();

    /* ── MODULE 05: COUNTER ANIMATION (count-up with easing) ── */
    (function counterModule() {
      const counters = document.querySelectorAll('.stats__number[data-target]');
      if (!counters.length) return;

      const easeOutQuart = t => 1 - Math.pow(1 - t, 4);

      const animateCounter = el => {
        const target   = parseInt(el.dataset.target);
        const duration = target > 1000 ? 2200 : 1600;
        const start    = performance.now();

        const step = now => {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const value    = Math.floor(easeOutQuart(progress) * target);
          el.textContent = value.toLocaleString('id-ID');
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target.toLocaleString('id-ID');
        };
        requestAnimationFrame(step);
      };

      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          io.unobserve(entry.target);
        });
      }, { threshold: 0.3 });

      counters.forEach(c => io.observe(c));
    })();

    /* ── MODULE 06: TAB FILTER — KESISWAAN ─────────────────── */
    (function tabFilterModule() {
      const tabBtns     = document.querySelectorAll('.tab-btn');
      const tabContents = document.querySelectorAll('.tab-content');
      if (!tabBtns.length) return;

      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;

          // Toggle active button
          tabBtns.forEach(b => b.classList.remove('tab-btn--active'));
          btn.classList.add('tab-btn--active');

          // Toggle content with fade
          tabContents.forEach(content => {
            if (content.id === `tab-${target}`) {
              content.classList.add('tab-content--active');
              // Re-trigger reveal for newly shown cards
              content.querySelectorAll('.reveal').forEach((el, i) => {
                el.classList.remove('visible');
                el.style.transitionDelay = `${i * 80}ms`;
                setTimeout(() => el.classList.add('visible'), 30);
              });
            } else {
              content.classList.remove('tab-content--active');
            }
          });
        });
      });
    })();

    /* ── MODULE 07: GALLERY LIGHTBOX (pure JS) ──────────────── */
    (function lightboxModule() {
      const grid       = document.getElementById('galleryGrid');
      const lightbox   = document.getElementById('lightbox');
      const lbImg      = document.getElementById('lightboxImg');
      const lbCaption  = document.getElementById('lightboxCaption');
      const lbClose    = document.getElementById('lightboxClose');
      const lbPrev     = document.getElementById('lightboxPrev');
      const lbNext     = document.getElementById('lightboxNext');
      if (!grid || !lightbox) return;

      const items = [...grid.querySelectorAll('.gallery__item')];
      let current = 0;

      const open = idx => {
        current = (idx + items.length) % items.length;
        const img = items[current].querySelector('img');
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCaption.textContent = items[current].dataset.title || img.alt;
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        lbImg.style.opacity = '0';
        setTimeout(() => { lbImg.style.transition = 'opacity .3s ease'; lbImg.style.opacity = '1'; }, 10);
      };

      const close = () => {
        lightbox.hidden = true;
        document.body.style.overflow = '';
      };

      items.forEach((item, i) => item.addEventListener('click', () => open(i)));
      lbClose.addEventListener('click', close);
      lbPrev.addEventListener('click', () => open(current - 1));
      lbNext.addEventListener('click', () => open(current + 1));

      // Close on overlay click
      lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });

      // Keyboard navigation
      document.addEventListener('keydown', e => {
        if (lightbox.hidden) return;
        if (e.key === 'Escape')     close();
        if (e.key === 'ArrowLeft')  open(current - 1);
        if (e.key === 'ArrowRight') open(current + 1);
      });

      // Touch swipe
      let touchX = 0;
      lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
      lightbox.addEventListener('touchend',   e => {
        const diff = touchX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) open(diff > 0 ? current + 1 : current - 1);
      }, { passive: true });
    })();

    /* ── MODULE 08: TESTIMONIAL CAROUSEL (autoplay + pause) ─── */
    (function testimonialModule() {
      const track    = document.getElementById('testimonialTrack');
      const dotsWrap = document.getElementById('testimonialDots');
      const carousel = document.getElementById('testimonialCarousel');
      if (!track) return;

      const items = track.querySelectorAll('.testimonial-item');
      const dots  = dotsWrap ? dotsWrap.querySelectorAll('.testimonial-dot') : [];
      let current = 0;
      let timer   = null;
      let perView = 1;
      const DELAY = 4500;

      // Responsive items per view
      const updatePerView = () => {
        if (window.innerWidth >= 1024) perView = 3;
        else if (window.innerWidth >= 768) perView = 2;
        else perView = 1;
      };

      const goTo = idx => {
        const total = Math.ceil(items.length / perView);
        current = (idx + total) % total;
        const offset = current * (100 / perView);
        track.style.transform = `translateX(-${offset}%)`;
        dots.forEach((d, i) => d.classList.toggle('testimonial-dot--active', i === current));
      };

      const startAuto = () => { clearInterval(timer); timer = setInterval(() => goTo(current + 1), DELAY); };
      const stopAuto  = () => clearInterval(timer);

      dots.forEach(dot => dot.addEventListener('click', () => {
        goTo(parseInt(dot.dataset.dot)); startAuto();
      }));

      if (carousel) {
        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', startAuto);
      }

      // Touch swipe
      let tX = 0;
      track.addEventListener('touchstart', e => { tX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend',   e => {
        const diff = tX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) { goTo(current + (diff > 0 ? 1 : -1)); startAuto(); }
      }, { passive: true });

      updatePerView();
      window.addEventListener('resize', () => { updatePerView(); goTo(0); }, { passive: true });
      startAuto();
    })();

    /* ── MODULE 09: CARD 3D TILT (mousemove ±8deg) ──────────── */
    (function cardTiltModule() {
      const SELECTORS  = ['.facilities__program-card', '.news-card', '.about__vm-card', '.location__info-card'];
      const MAX_ROT    = 8;

      SELECTORS.forEach(sel => {
        document.querySelectorAll(sel).forEach(card => {
          card.addEventListener('mousemove', e => {
            const rect   = card.getBoundingClientRect();
            const cx     = rect.left + rect.width  / 2;
            const cy     = rect.top  + rect.height / 2;
            const dx     = (e.clientX - cx) / (rect.width  / 2);
            const dy     = (e.clientY - cy) / (rect.height / 2);
            const rotX   = -dy * MAX_ROT;
            const rotY   =  dx * MAX_ROT;
            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(6px)`;
          });

          const reset = () => {
            card.style.transition = 'transform .5s cubic-bezier(0.4,0,0.2,1)';
            card.style.transform  = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
            setTimeout(() => { card.style.transition = ''; }, 500);
          };

          card.addEventListener('mouseleave', reset);
          card.addEventListener('mouseenter', () => { card.style.transition = 'transform .1s ease'; });
        });
      });
    })();

    /* ── MODULE 10: HERO PARALLAX DEPTH (mousemove) ─────────── */
    (function heroParallaxModule() {
      const hero = document.getElementById('hero');
      if (!hero) return;

      // Only on non-touch devices
      if (window.matchMedia('(pointer: coarse)').matches) return;

      let raf = null;
      hero.addEventListener('mousemove', e => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const cx   = rect.width  / 2;
          const cy   = rect.height / 2;
          const dx   = (e.clientX - rect.left - cx) / cx;
          const dy   = (e.clientY - rect.top  - cy) / cy;

          // Slow parallax on background slide
          const activeSlide = hero.querySelector('.hero__slide--active .hero__slide-img');
          if (activeSlide) {
            activeSlide.style.transform = `scale(1.05) translate(${dx * -8}px, ${dy * -8}px)`;
          }

          // Faster parallax on content text
          const content = hero.querySelector('.hero__content');
          if (content) {
            content.style.transform = `translate(${dx * 6}px, ${dy * 6}px)`;
          }
        });
      });

      hero.addEventListener('mouseleave', () => {
        const activeSlide = hero.querySelector('.hero__slide--active .hero__slide-img');
        const content = hero.querySelector('.hero__content');
        if (activeSlide) activeSlide.style.transition = 'transform .8s ease';
        if (content)     content.style.transition     = 'transform .8s ease';
        if (activeSlide) activeSlide.style.transform  = 'scale(1.05) translate(0,0)';
        if (content)     content.style.transform      = 'translate(0,0)';
        setTimeout(() => {
          if (activeSlide) activeSlide.style.transition = '';
          if (content)     content.style.transition     = '';
        }, 800);
      });
    })();

    /* ── MODULE 11: STAGGERED CARD ENTRANCE ─────────────────── */
    /* (integrated into Module 04 Reveal Observer — delay per sibling idx) */

    /* ── MODULE 12: BACK-TO-TOP BUTTON ─────────────────────── */
    (function backToTopModule() {
      const btn = document.getElementById('backToTop');
      if (!btn) return;

      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      // Visibility is toggled by Module 01 onScroll
    })();

    /* ── INIT: Smooth anchor scroll offset (navbar height) ───── */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', e => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const navH = document.getElementById('navbar')?.offsetHeight || 72;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });