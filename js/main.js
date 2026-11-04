// Mobile nav toggle — re-bound after shared header is injected
function initNav() {
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  if (navToggle && nav && !navToggle.dataset.bound) {
    navToggle.dataset.bound = '1';
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
  }

  document.querySelectorAll('.nav-link, .dropdown a').forEach(link => {
    if (link.dataset.navBound) return;
    link.dataset.navBound = '1';
    link.addEventListener('click', () => {
      const current = document.getElementById('nav');
      if (current && current.classList.contains('open')) {
        current.classList.remove('open');
      }
    });
  });
}

initNav();
document.addEventListener('layout:ready', initNav);

// Header scroll effect
window.addEventListener('scroll', () => {
  const header = document.getElementById('header');
  if (header) {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

function trackWhatsAppClick() {
  if (typeof gtag === 'function') {
    gtag('event', 'conversion', {
      'send_to': 'AW-18539579096/_Gw1CMDNkqsdENiNrohF',
      'value': 1.0,
      'currency': 'INR'
    });
  }
}

// Trip planner form → WhatsApp hand-off (ready for backend later)
function handlePlanner(e) {
  e.preventDefault();
  const form = e.target;
  const dest = form.destination?.value || '';
  const date = form['travel-date']?.value || '';
  const travellers = form.travellers?.value || '';
  const type = form['trip-type']?.value || '';
  const days = form.days?.value || '';
  const budget = form.budget?.value || '';
  const notes = form.notes?.value || '';

  let msg = `Hello, I am planning a trip to ${dest} on ${date}. We are a ${travellers} and we are planning for a ${type} trip.`;
  if (days) msg += ` Duration: ${days} days.`;
  if (budget) msg += ` Budget range: ${budget}.`;
  if (notes) msg += ` Special requirements: ${notes}.`;

  const phone = '919147413941';
  trackWhatsAppClick();
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// Attach to any form with class planner-form
document.querySelectorAll('.planner-form, #tripPlannerForm').forEach(form => {
  form.addEventListener('submit', handlePlanner);
});

// Capture UTM parameters for later backend use
(function captureUTM() {
  const params = new URLSearchParams(window.location.search);
  const utm = {
    source: params.get('utm_source') || 'organic',
    medium: params.get('utm_medium') || '',
    campaign: params.get('utm_campaign') || '',
    page: window.location.pathname
  };
  // Store temporarily so forms can include them when backend is ready
  sessionStorage.setItem('tpm_utm', JSON.stringify(utm));
})();

// Prefill destination on Plan Your Trip from ?destination=
(function prefillDestination() {
  const sel = document.querySelector('select[name="destination"]');
  if (!sel) return;
  const raw = new URLSearchParams(window.location.search).get('destination');
  if (!raw) return;
  const wanted = raw.trim().toLowerCase();
  const match = Array.from(sel.options).find((opt) => opt.value.toLowerCase() === wanted);
  if (match) sel.value = match.value;
})();

// Package itinerary: car travels from Day 1 → last day as the user scrolls
(function itineraryCar() {
  const layout = document.querySelector('.itin-layout');
  const days = document.querySelectorAll('.itin-day');
  const car = document.querySelector('.itin-car');
  const fill = document.querySelector('.itin-road-fill');
  const stops = document.querySelectorAll('.itin-stop');
  if (!layout || !days.length || !car || !fill) return;

  const total = days.length;

  stops.forEach((stop, i) => {
    const pos = total === 1 ? '0%' : ((i / (total - 1)) * 100) + '%';
    stop.style.setProperty('--stop', pos);
    stop.addEventListener('click', () => {
      days[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

  function progress() {
    const first = days[0];
    const last = days[total - 1];
    const start = first.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45;
    const end = last.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;
    const raw = (window.scrollY - start) / Math.max(1, end - start);
    return Math.min(1, Math.max(0, raw));
  }

  function currentDayIndex(p) {
    return Math.min(total - 1, Math.round(p * (total - 1)));
  }

  function render() {
    const p = progress();
    const idx = currentDayIndex(p);
    if (isMobile()) {
      fill.style.width = (p * 100) + '%';
      fill.style.height = '100%';
      car.style.left = (p * 100) + '%';
      car.style.top = '50%';
    } else {
      fill.style.height = (p * 100) + '%';
      fill.style.width = '100%';
      car.style.top = (p * 100) + '%';
      car.style.left = '50%';
    }
    days.forEach((day, i) => day.classList.toggle('active', i === idx));
    stops.forEach((stop, i) => stop.classList.toggle('active', i === idx));
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      render();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener('resize', render);
  render();
})();

// Homepage hero photo fade — gallery images, shuffled, every 2 seconds
(function heroCarousel() {
  const wrap = document.getElementById('heroSlides');
  const dotsWrap = document.getElementById('heroDots');
  if (!wrap || !dotsWrap) return;
  const slides = Array.from(wrap.querySelectorAll('.hero-slide'));
  if (slides.length < 2) return;
  for (let n = slides.length - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * (n + 1));
    [slides[n], slides[j]] = [slides[j], slides[n]];
  }
  slides.forEach((slide, n) => {
    slide.classList.toggle('is-active', n === 0);
    wrap.appendChild(slide);
  });
  let i = 0;
  slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show photo ' + (n + 1));
    if (n === 0) b.classList.add('is-active');
    b.addEventListener('click', () => go(n));
    dotsWrap.appendChild(b);
  });
  function go(n) {
    slides[i].classList.remove('is-active');
    dotsWrap.children[i].classList.remove('is-active');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('is-active');
    dotsWrap.children[i].classList.add('is-active');
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let timer = setInterval(() => go(i + 1), 2000);
  const hero = document.querySelector('.hero');
  hero.addEventListener('mouseenter', () => clearInterval(timer));
  hero.addEventListener('mouseleave', () => {
    clearInterval(timer);
    timer = setInterval(() => go(i + 1), 2000);
  });
})();

// Popular packages: auto-scroll, plus drag, wheel, and arrows
(function popularPackagesMarquee() {
  const scroller = document.getElementById('pkgMarquee');
  if (!scroller) return;
  const track = scroller.querySelector('.pkg-marquee-track');
  if (!track) return;
  track.innerHTML = track.innerHTML + track.innerHTML;
  track.classList.add('is-ready');

  let offset = 0;
  let paused = false;
  let dragging = false;
  let startX = 0;
  let startOffset = 0;
  let moved = 0;
  let half = 0;
  let resumeTimer;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function measure() {
    half = track.scrollWidth / 2;
  }
  function normalize() {
    if (!half) return;
    while (offset <= -half) offset += half;
    while (offset > 0) offset -= half;
  }
  function paint() {
    normalize();
    track.style.transform = 'translateX(' + offset + 'px)';
  }
  function pauseSoon() {
    paused = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { paused = false; }, 1400);
  }
  function nudge(px) {
    offset += px;
    paint();
    pauseSoon();
  }

  measure();
  window.addEventListener('resize', measure);
  paint();

  if (!reduce) {
    function loop() {
      if (!paused && !dragging && half) {
        offset -= 0.55;
        paint();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  scroller.addEventListener('mouseenter', () => { paused = true; });
  scroller.addEventListener('mouseleave', () => { if (!dragging) paused = false; });
  scroller.addEventListener('wheel', (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    e.preventDefault();
    nudge(-delta);
  }, { passive: false });

  let dragArmed = false;
  let pressTarget = null;

  scroller.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = false;
    dragArmed = true;
    paused = true;
    moved = 0;
    startX = e.clientX;
    startOffset = offset;
    pressTarget = e.target.closest('a.pkg-scroll-card');
    if (e.pointerType === 'touch') {
      scroller.setPointerCapture(e.pointerId);
    }
  });
  scroller.addEventListener('pointermove', (e) => {
    if (!dragArmed) return;
    moved = e.clientX - startX;
    if (!dragging && Math.abs(moved) > 8) {
      dragging = true;
      scroller.classList.add('is-dragging');
    }
    if (!dragging) return;
    if (e.cancelable) e.preventDefault();
    offset = startOffset + moved;
    paint();
  }, { passive: false });
  function endDrag(e) {
    if (!dragArmed) return;
    const wasDrag = dragging;
    const card = pressTarget;
    dragArmed = false;
    dragging = false;
    scroller.classList.remove('is-dragging');
    if (wasDrag) {
      pauseSoon();
      return;
    }
    if (card && card.href) {
      window.location.href = card.href;
    }
    paused = false;
  }
  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', () => {
    dragArmed = false;
    dragging = false;
    scroller.classList.remove('is-dragging');
    paused = false;
  });
  scroller.addEventListener('click', (e) => {
    if (Math.abs(moved) > 8) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  const wrap = scroller.closest('.pkg-marquee-wrap');
  if (wrap) {
    wrap.querySelector('.pkg-arrow-prev')?.addEventListener('click', () => nudge(320));
    wrap.querySelector('.pkg-arrow-next')?.addEventListener('click', () => nudge(-320));
  }
})();

// Google review screenshots: seamless column scroll, pause on hover/touch
(function reviewsMarquee() {
  const cols = document.querySelectorAll('.reviews-col');
  if (!cols.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (isMobile && cols.length > 1) {
    const first = cols[0].querySelector('.reviews-col-track');
    cols.forEach((col, i) => {
      if (i === 0) return;
      col.querySelectorAll('img').forEach((img) => first.appendChild(img.cloneNode(true)));
    });
  }

  cols.forEach((col) => {
    const track = col.querySelector('.reviews-col-track');
    if (!track) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
    if (reduce) return;
    const seconds = col.dataset.speed || '45';
    track.style.animationDuration = seconds + 's';
    track.classList.add('is-ready');

    col.addEventListener('touchstart', () => col.classList.add('paused'), { passive: true });
    col.addEventListener('touchend', () => col.classList.remove('paused'));
    col.addEventListener('touchcancel', () => col.classList.remove('paused'));
  });
})();

// Soft rise-in for cards as they enter the viewport
(function scrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = document.querySelectorAll(
    '.dest-card, .fav-card, .why-card, .pkg-cat, .review-card, .guide-card, .content-card'
  );
  if (!cards.length) return;

  cards.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = ((i % 4) * 0.08) + 's';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

  cards.forEach((el) => io.observe(el));
})();
