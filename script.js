/* ============================================================
   Grand Global Hotel — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. NAVBAR — scroll behavior + mobile menu
  // ============================================================
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    });
  });

  // Active link highlighting based on scroll
  const sections  = document.querySelectorAll('section[id]');
  const allLinks  = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 100;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        allLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${sec.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }

  // ============================================================
  // 2. HERO SLIDER
  // ============================================================
  const slides  = document.querySelectorAll('.hero-slide');
  const dots    = document.querySelectorAll('.dot');
  let current   = 0;
  let sliderTimer;

  function goToSlide(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function nextSlide() { goToSlide(current + 1); }

  function startSlider() {
    sliderTimer = setInterval(nextSlide, 5000);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(sliderTimer);
      goToSlide(parseInt(dot.dataset.index));
      startSlider();
    });
  });

  startSlider();

  // ============================================================
  // 3. SCROLL REVEAL
  // ============================================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.1}s`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ============================================================
  // 4. GALLERY LIGHTBOX
  // ============================================================
  const galleryItems  = document.querySelectorAll('.gallery-item');
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');
  const lightboxCap   = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');
  let lightboxIndex   = 0;

  const galleryData = Array.from(galleryItems).map(item => ({
    src: item.querySelector('img').src,
    caption: item.dataset.caption || ''
  }));

  function openLightbox(index) {
    lightboxIndex = index;
    lightboxImg.src = galleryData[index].src;
    lightboxImg.alt = galleryData[index].caption;
    lightboxCap.textContent = galleryData[index].caption;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lightboxImg.src = ''; }, 300);
  }

  function prevLightbox() {
    lightboxIndex = (lightboxIndex - 1 + galleryData.length) % galleryData.length;
    lightboxImg.src = galleryData[lightboxIndex].src;
    lightboxCap.textContent = galleryData[lightboxIndex].caption;
  }

  function nextLightbox() {
    lightboxIndex = (lightboxIndex + 1) % galleryData.length;
    lightboxImg.src = galleryData[lightboxIndex].src;
    lightboxCap.textContent = galleryData[lightboxIndex].caption;
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', prevLightbox);
  lightboxNext.addEventListener('click', nextLightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  prevLightbox();
    if (e.key === 'ArrowRight') nextLightbox();
  });

  // ============================================================
  // 5. BOOKING FORM
  // ============================================================
  const checkAvailBtn   = document.getElementById('checkAvailBtn');
  const bookingForm     = document.getElementById('bookingForm');
  const bookingSuccess  = document.getElementById('bookingSuccess');

  // Set min date to today
  const today = new Date().toISOString().split('T')[0];
  const checkinInput  = document.getElementById('checkin');
  const checkoutInput = document.getElementById('checkout');

  if (checkinInput)  checkinInput.min  = today;
  if (checkoutInput) checkoutInput.min = today;

  // Update checkout min when checkin changes
  if (checkinInput) {
    checkinInput.addEventListener('change', () => {
      if (checkoutInput) {
        checkoutInput.min = checkinInput.value;
        if (checkoutInput.value && checkoutInput.value <= checkinInput.value) {
          checkoutInput.value = '';
        }
      }
    });
  }

  if (checkAvailBtn) {
    checkAvailBtn.addEventListener('click', () => {
      const checkin  = checkinInput?.value;
      const checkout = checkoutInput?.value;
      const name     = document.getElementById('fullname')?.value.trim();
      const email    = document.getElementById('email')?.value.trim();
      const roomtype = document.getElementById('roomtype')?.value;

      // Basic validation
      if (!checkin || !checkout || !name || !email || !roomtype) {
        shakeForm();
        showToast('Please fill in all fields to check availability.');
        return;
      }

      if (!isValidEmail(email)) {
        showToast('Please enter a valid email address.');
        return;
      }

      // Simulate submission
      checkAvailBtn.textContent = 'Checking…';
      checkAvailBtn.disabled = true;

      setTimeout(() => {
        bookingForm.style.display = 'none';
        bookingSuccess.style.display = 'block';
        bookingSuccess.style.animation = 'fadeUp 0.5s ease both';
      }, 1200);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeForm() {
    const card = document.querySelector('.booking-form-card');
    if (!card) return;
    card.style.animation = 'shake 0.4s ease';
    setTimeout(() => { card.style.animation = ''; }, 400);
  }

  // ============================================================
  // 6. TOAST NOTIFICATION
  // ============================================================
  function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    toast.style.cssText = `
      position: fixed;
      bottom: 100px;
      right: 24px;
      background: var(--charcoal);
      color: #fff;
      padding: 14px 22px;
      border-radius: 10px;
      font-size: 0.88rem;
      font-family: 'DM Sans', sans-serif;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25);
      z-index: 9999;
      animation: fadeUp 0.3s ease;
      max-width: 280px;
      border-left: 3px solid var(--gold);
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  // ============================================================
  // 7. SMOOTH SCROLL for anchor links
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ============================================================
  // 8. SHAKE ANIMATION (CSS injected)
  // ============================================================
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-8px); }
      40%       { transform: translateX(8px); }
      60%       { transform: translateX(-5px); }
      80%       { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(shakeStyle);

  // ============================================================
  // 9. COUNTER ANIMATION for stat badges
  // ============================================================
  function animateCounter(el, target, suffix = '') {
    let current = 0;
    const duration = 1800;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current) + suffix;
      if (current >= target) clearInterval(timer);
    }, 16);
  }

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-counter]').forEach(el => statObserver.observe(el));

  // ============================================================
  // 10. INITIAL SCROLL CHECK
  // ============================================================
  handleScroll();

});
