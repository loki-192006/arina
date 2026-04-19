/* =============================================
   ARINA DANCE STUDIO — script.js
   ============================================= */

// ─── Loader ───────────────────────────────────
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 900);
  }, 2000);
});

// ─── Navbar Scroll Behavior ───────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ─── Mobile Nav Toggle ────────────────────────
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Close mobile nav on outside click
document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ─── Scroll Reveal ────────────────────────────
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

reveals.forEach(el => revealObserver.observe(el));

// ─── Counter Animation ────────────────────────
const counters = document.querySelectorAll('.stat-num');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.target, 10);
    const isDecimal = el.classList.contains('stat-decimal');
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(ease * target);
      el.textContent = isDecimal ? current.toFixed(0) : current;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

counters.forEach(el => counterObserver.observe(el));

// ─── Particle Canvas ──────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  const resize = () => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  };

  const createParticle = () => ({
    x: Math.random() * canvas.width,
    y: canvas.height + 20,
    size: Math.random() * 2.5 + 0.5,
    speedY: Math.random() * 0.8 + 0.3,
    speedX: (Math.random() - 0.5) * 0.4,
    opacity: Math.random() * 0.6 + 0.2,
    color: Math.random() > 0.6
      ? `rgba(201,168,76,${Math.random() * 0.6 + 0.2})`
      : `rgba(194,24,91,${Math.random() * 0.4 + 0.1})`,
  });

  const animate = () => {
    animId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (particles.length < 50 && Math.random() > 0.92) {
      particles.push(createParticle());
    }

    particles = particles.filter(p => p.y > -10);

    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      p.opacity -= 0.0015;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  // Only run particles when hero is visible
  const heroObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      resize();
      animate();
    } else {
      cancelAnimationFrame(animId);
    }
  }, { threshold: 0 });

  const hero = document.querySelector('.hero');
  if (hero) heroObs.observe(hero);

  window.addEventListener('resize', resize, { passive: true });
  resize();
})();

// ─── Gallery Lightbox ─────────────────────────
(function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbContent = document.getElementById('lightboxContent');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  let currentIndex = 0;
  let currentVideo = null;

  const closeLB = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    if (currentVideo) {
      currentVideo.pause();
      currentVideo = null;
    }
    setTimeout(() => { lbContent.innerHTML = ''; }, 300);
  };

  const openItem = (index) => {
    const item = galleryItems[index];
    if (!item) return;
    const type = item.dataset.type;
    const src = item.dataset.src;
    lbContent.innerHTML = '';

    if (type === 'video') {
      const vid = document.createElement('video');
      vid.src = src;
      vid.controls = true;
      vid.autoplay = true;
      vid.setAttribute('playsinline', '');
      vid.style.maxWidth = '90vw';
      vid.style.maxHeight = '80vh';
      vid.style.borderRadius = '16px';
      lbContent.appendChild(vid);
      currentVideo = vid;
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.style.maxWidth = '90vw';
      img.style.maxHeight = '80vh';
      img.style.objectFit = 'contain';
      img.style.borderRadius = '16px';
      lbContent.appendChild(img);
    }

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    currentIndex = index;
  };

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openItem(idx));
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.addEventListener('keypress', (e) => { if (e.key === 'Enter') openItem(idx); });
  });

  lbClose.addEventListener('click', closeLB);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLB(); });

  lbPrev.addEventListener('click', () => {
    const prev = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    openItem(prev);
  });
  lbNext.addEventListener('click', () => {
    const next = (currentIndex + 1) % galleryItems.length;
    openItem(next);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') lbPrev.click();
    if (e.key === 'ArrowRight') lbNext.click();
  });
})();

// ─── Reviews Slider ───────────────────────────
(function initReviews() {
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('revPrev');
  const nextBtn = document.getElementById('revNext');
  if (!track) return;

  const cards = track.querySelectorAll('.review-card');
  let current = 0;
  let autoSlide;

  const getVisible = () => window.innerWidth < 600 ? 1 : window.innerWidth < 900 ? 1 : 2;

  const slide = (dir) => {
    const vis = getVisible();
    const max = Math.max(0, cards.length - vis);
    current = Math.max(0, Math.min(current + dir, max));
    const cardWidth = cards[0].offsetWidth + 20;
    track.style.transform = `translateX(-${current * cardWidth}px)`;
  };

  prevBtn.addEventListener('click', () => { slide(-1); resetAuto(); });
  nextBtn.addEventListener('click', () => { slide(1); resetAuto(); });

  const resetAuto = () => {
    clearInterval(autoSlide);
    autoSlide = setInterval(() => {
      const vis = getVisible();
      const max = cards.length - vis;
      if (current >= max) current = -1;
      slide(1);
    }, 4000);
  };

  resetAuto();

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { slide(diff > 0 ? 1 : -1); resetAuto(); }
  }, { passive: true });
})();

// ─── Gallery Video Hover Preview ──────────────
document.querySelectorAll('.gi-video-thumb video').forEach(vid => {
  const parent = vid.closest('.gallery-item');
  parent.addEventListener('mouseenter', () => { vid.play().catch(() => {}); });
  parent.addEventListener('mouseleave', () => { vid.pause(); vid.currentTime = 0; });
});

// ─── Active Nav Link on Scroll ────────────────
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const onScroll = () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        navAnchors.forEach(a => a.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${sec.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();

// ─── Smooth Scroll for All Anchors ────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});
