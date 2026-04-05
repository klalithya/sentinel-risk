/* ============================================================
   GeoSpectra – JavaScript
   ============================================================ */

(() => {
  'use strict';

  // ── Navbar scroll behavior ──
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  // ── Active nav link on scroll ──
  const sections = document.querySelectorAll('section[id]');

  const updateActiveNavLink = () => {
    let current = '';
    sections.forEach(section => {
      const sTop = section.offsetTop - 120;
      if (window.scrollY >= sTop) current = section.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };

  // ── Mobile hamburger menu ──
  const hamburger = document.getElementById('hamburger');
  const navLinksList = document.getElementById('nav-links');

  const navLinksListLinks = navLinksList.querySelectorAll('.nav-link');

  hamburger.addEventListener('click', () => {
    navLinksList.classList.toggle('mobile-open');
    const spans = hamburger.querySelectorAll('span');
    hamburger.classList.toggle('open');
    if (hamburger.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close mobile menu on link click
  navLinksListLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinksList.classList.remove('mobile-open');
      hamburger.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  // ── Animated stat counters ──
  const statNums = document.querySelectorAll('.stat-num');
  let statsAnimated = false;

  const animateStats = () => {
    if (statsAnimated) return;
    const heroSection = document.getElementById('home');
    const rect = heroSection.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      statsAnimated = true;
      statNums.forEach(el => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = Math.floor(current);
        }, 25);
      });
    }
  };

  window.addEventListener('scroll', animateStats, { passive: true });
  animateStats(); // run on load too

  // ── Hero particle system ──
  const particleContainer = document.getElementById('hero-particles');
  const PARTICLE_COUNT = 35;

  const createParticle = () => {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 4 + 1;
    const colors = ['#00d4ff', '#00ff9d', '#a78bfa', '#38bdf8'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
      box-shadow: 0 0 ${size * 2}px ${color};
    `;
    particleContainer.appendChild(p);
  };

  for (let i = 0; i < PARTICLE_COUNT; i++) createParticle();

  // ── Intersection Observer for reveal animations ──
  const revealEls = document.querySelectorAll(
    '.service-card, .project-card, .team-card, .tool-category, .testimonial-card, .contact-item'
  );

  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  });

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(el => revealObserver.observe(el));

  // ── Section header text reveal ──
  const headers = document.querySelectorAll('.section-header');
  headers.forEach(h => {
    h.classList.add('reveal');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    observer.observe(h);
  });

  // ── Project filter ──
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        if (show) {
          card.style.opacity = '1';
          card.style.transform = '';
          card.style.pointerEvents = '';
        } else {
          card.style.opacity = '0.15';
          card.style.transform = 'scale(0.97)';
          card.style.pointerEvents = 'none';
        }
      });
    });
  });

  // ── Testimonials slider ──
  const track = document.getElementById('testimonials-track');
  const dots  = document.querySelectorAll('.slider-dot');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');
  const cards   = track.querySelectorAll('.testimonial-card');
  let currentIdx = 0;
  let autoSlideTimer;

  const goToSlide = (idx) => {
    const total = cards.length;
    currentIdx = (idx + total) % total;

    // On mobile, stack vertically; on desktop scroll horizontally
    if (window.innerWidth > 768) {
      const cardWidth = cards[0].offsetWidth + 24; // gap
      track.style.transform = `translateX(-${currentIdx * cardWidth}px)`;
    } else {
      track.style.transform = '';
    }

    dots.forEach((d, i) => d.classList.toggle('active', i === currentIdx));
  };

  prevBtn.addEventListener('click', () => { goToSlide(currentIdx - 1); resetAutoSlide(); });
  nextBtn.addEventListener('click', () => { goToSlide(currentIdx + 1); resetAutoSlide(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goToSlide(i); resetAutoSlide(); });
  });

  const startAutoSlide = () => {
    autoSlideTimer = setInterval(() => goToSlide(currentIdx + 1), 5000);
  };

  const resetAutoSlide = () => {
    clearInterval(autoSlideTimer);
    startAutoSlide();
  };

  startAutoSlide();

  // Recalculate on resize
  window.addEventListener('resize', () => goToSlide(currentIdx), { passive: true });

  // ── Contact form ──
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-contact-btn');
  const submitText = document.getElementById('submit-text');
  const successMsg = document.getElementById('form-success');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simple validation
    const name  = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const msg   = document.getElementById('form-message').value.trim();

    if (!name || !email || !msg) {
      shakeForm();
      return;
    }

    // Simulate send
    submitBtn.disabled = true;
    submitText.textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitText.textContent = 'Send Project Brief';
      successMsg.style.display = 'flex';
      setTimeout(() => { successMsg.style.display = 'none'; }, 5000);
    }, 1800);
  });

  const shakeForm = () => {
    form.style.animation = 'none';
    form.style.transform = 'translateX(-6px)';
    setTimeout(() => {
      form.style.transition = 'transform 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97)';
      form.style.transform = 'translateX(0)';
    }, 100);
  };

  // ── Smooth scrolling for all anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── Duplicate marquee strip items for infinite scroll ──
  const stripItems = document.querySelector('.strip-items');
  if (stripItems) {
    stripItems.innerHTML += stripItems.innerHTML;
  }

  // ── Cursor glow effect ──
  const cursorGlow = document.createElement('div');
  cursorGlow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 9999;
    transform: translate(-50%, -50%);
    transition: left 0.15s ease, top 0.15s ease;
  `;
  document.body.appendChild(cursorGlow);

  document.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top  = e.clientY + 'px';
  });

  // ── Tool pills hover sparkle ──
  document.querySelectorAll('.tool-pill').forEach(pill => {
    pill.addEventListener('mouseenter', function () {
      this.style.transform = 'translateY(-2px) scale(1.03)';
    });
    pill.addEventListener('mouseleave', function () {
      this.style.transform = '';
    });
  });

  console.log('%cGeoSpectra GIS Platform Loaded ✓', 'color: #00d4ff; font-size: 14px; font-weight: bold;');
  console.log('%c📍 Coordinates: 46.2044° N, 6.1432° E', 'color: #00ff9d; font-size: 11px;');
})();
