/* ============================================
   FÉERИЯ — Main JavaScript (Premium Edition)
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initHeader();
  initScrollReveal();
  initParallax();
  initGalleryFilters();
  initLightbox();
  initReviewsCarousel();
  initStatsCounter();
  initBurgerMenu();
  initMagneticButtons();
});

/* ---- Magnetic Buttons (Wow Effect) ---- */
function initMagneticButtons() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      this.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });
    btn.addEventListener('mouseleave', function() {
      this.style.transform = 'translate(0px, 0px)';
    });
  });
}

/* ---- Scroll Progress Bar ---- */
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? window.scrollY / h : 0;
    bar.style.transform = `scaleX(${pct})`;
  }, { passive: true });
}

/* ---- Header scroll effect ---- */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const check = () => {
    const scrolled = window.scrollY > 60;
    header.classList.toggle('is-scrolled', scrolled);
    // Transition from transparent (on hero) to solid
    header.classList.toggle('is-top', window.scrollY < 10);
  };
  window.addEventListener('scroll', check, { passive: true });
  check();

  // Active nav link highlight
  const sections = document.querySelectorAll('section[id], footer[id]');
  const links = document.querySelectorAll('.header__nav-link');

  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 200) cur = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('is-active', l.getAttribute('href') === '#' + cur);
    });
  }, { passive: true });
}

/* ---- Burger Menu ---- */
function initBurgerMenu() {
  const burger = document.querySelector('.header__burger');
  const nav = document.querySelector('.header__nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    burger.classList.toggle('is-active');
    nav.classList.toggle('is-open');
    document.body.style.overflow = nav.classList.contains('is-open') ? 'hidden' : '';
  });

  nav.querySelectorAll('.header__nav-link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('is-active');
      nav.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });
}

/* ---- Scroll Reveal (IntersectionObserver) ---- */
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        // Add stagger delay based on sibling index
        const parent = e.target.parentElement;
        if (parent) {
          const siblings = parent.querySelectorAll('[data-reveal]');
          const idx = Array.from(siblings).indexOf(e.target);
          if (idx > 0) {
            e.target.style.transitionDelay = `${idx * 0.15}s`;
          }
        }
        e.target.classList.add('is-visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

  els.forEach(el => observer.observe(el));
}

/* ---- Multi-layer Parallax ---- */
function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const winH = window.innerHeight;

        parallaxEls.forEach(el => {
          const speed = parseFloat(el.dataset.parallax) || 0.3;
          const rect = el.getBoundingClientRect();

          if (rect.bottom > 0 && rect.top < winH) {
            // Center-based calculation for smoother effect
            const center = rect.top + rect.height / 2;
            const offset = (center - winH / 2) * speed;
            el.style.transform = `translate3d(0, ${offset}px, 0) scale(1.02)`;
          }
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ---- Gallery Filters ---- */
function initGalleryFilters() {
  const btns = document.querySelectorAll('.gallery__filter-btn');
  const categories = document.querySelectorAll('.gallery__category');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.dataset.filter;

      categories.forEach(cat => {
        if (filter === 'all' || cat.dataset.category === filter) {
          cat.style.display = '';
          cat.style.animation = 'fadeInUp 0.5s ease both';
        } else {
          cat.style.display = 'none';
        }
      });
    });
  });
}

/* ---- Lightbox ---- */
function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  if (!lightbox) return;

  const img = lightbox.querySelector('.lightbox__image');
  const counter = lightbox.querySelector('.lightbox__counter');
  const closeBtn = lightbox.querySelector('.lightbox__close');
  const prevBtn = lightbox.querySelector('.lightbox__nav--prev');
  const nextBtn = lightbox.querySelector('.lightbox__nav--next');

  let images = [];
  let currentIndex = 0;

  document.querySelectorAll('.gallery__project').forEach(item => {
    item.addEventListener('click', () => {
      images = [];
      document.querySelectorAll('.gallery__category').forEach(cat => {
        if (cat.style.display !== 'none') {
          cat.querySelectorAll('.gallery__project').forEach(i => {
            images.push({
              src: i.querySelector('img').src,
              title: i.querySelector('.gallery__project-title')?.textContent || '',
              desc: i.querySelector('.gallery__project-desc')?.textContent || ''
            });
          });
        }
      });

      currentIndex = images.findIndex(i => i.src === item.querySelector('img').src);
      if (currentIndex < 0) currentIndex = 0;
      openLightbox();
    });
  });

  function openLightbox() {
    updateImage();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function updateImage() {
    if (!images.length) return;
    img.src = images[currentIndex].src;
    counter.textContent = `${currentIndex + 1} / ${images.length}`;
  }

  function goNext() {
    currentIndex = (currentIndex + 1) % images.length;
    updateImage();
  }

  function goPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateImage();
  }

  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', goNext);
  prevBtn.addEventListener('click', goPrev);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  });
}

/* ---- Reviews Carousel ---- */
function initReviewsCarousel() {
  const track = document.querySelector('.reviews__track');
  const slides = document.querySelectorAll('.reviews__slide');
  const dots = document.querySelectorAll('.reviews__dot');
  const prevBtn = document.querySelector('.reviews__nav-btn--prev');
  const nextBtn = document.querySelector('.reviews__nav-btn--next');
  if (!track || !slides.length) return;

  let current = 0;
  let slidesPerView = window.innerWidth >= 1024 ? 2 : 1;
  const totalPages = Math.ceil(slides.length / slidesPerView);
  let autoplayId;

  function goTo(index) {
    current = Math.max(0, Math.min(index, totalPages - 1));
    track.style.transform = `translateX(-${current * (100 / slidesPerView)}%)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
  }

  function next() { goTo((current + 1) % totalPages); }
  function prev() { goTo((current - 1 + totalPages) % totalPages); }

  function startAutoplay() { autoplayId = setInterval(next, 5000); }
  function stopAutoplay() { clearInterval(autoplayId); }

  if (nextBtn) nextBtn.addEventListener('click', () => { stopAutoplay(); next(); startAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { stopAutoplay(); prev(); startAutoplay(); });
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { stopAutoplay(); goTo(i); startAutoplay(); });
  });

  // Touch Swipe Support
  let touchStartX = 0;
  let touchEndX = 0;
  track.addEventListener('touchstart', e => { 
    touchStartX = e.changedTouches[0].screenX; 
    stopAutoplay();
  }, { passive: true });
  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 40) next();
    if (touchEndX - touchStartX > 40) prev();
    startAutoplay();
  }, { passive: true });

  window.addEventListener('resize', () => {
    slidesPerView = window.innerWidth >= 1024 ? 2 : 1;
    goTo(0);
  });

  goTo(0);
  startAutoplay();
}

/* ---- Stats Counter Animation ---- */
function initStatsCounter() {
  const numbers = document.querySelectorAll('.stats__number');
  if (!numbers.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateNumber(e.target);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  numbers.forEach(n => observer.observe(n));

  function animateNumber(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.floor(eased * target);
      el.textContent = val + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }
}

/* ---- Horizontal Scroll Drag ---- */
function initHorizontalDrag() {
  document.querySelectorAll('.services__scroll').forEach(container => {
    let isDown = false;
    let startX, scrollLeft;

    container.addEventListener('mousedown', e => {
      isDown = true;
      container.style.cursor = 'grabbing';
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });

    container.addEventListener('mouseleave', () => { isDown = false; container.style.cursor = 'grab'; });
    container.addEventListener('mouseup', () => { isDown = false; container.style.cursor = 'grab'; });

    container.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      container.scrollLeft = scrollLeft - (x - startX) * 1.5;
    });

    container.style.cursor = 'grab';
  });
}
