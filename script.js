/* ===========================
   BEAMS BACKGROUND (hero canvas)
   Adapted from React component → vanilla JS
   Colors locked to Cyberwix brand red (hue 0–18°)
   =========================== */

(function initBeams() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const BEAM_COUNT = 30;
  let beams = [];
  let rafId;

  function createBeam(w, h) {
    const angle = -35 + Math.random() * 10;
    return {
      x:          Math.random() * w * 1.5 - w * 0.25,
      y:          Math.random() * h * 1.5 - h * 0.25,
      width:      30 + Math.random() * 60,
      length:     h * 2.5,
      angle:      angle,
      speed:      0.6 + Math.random() * 1.2,
      opacity:    0.12 + Math.random() * 0.16,
      hue:        Math.random() * 18,          // 0–18° = brand red range
      pulse:      Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
    };
  }

  function resetBeam(beam, index, total) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const col = index % 3;
    const spacing = w / 3;
    beam.y       = h + 100;
    beam.x       = col * spacing + spacing / 2 + (Math.random() - 0.5) * spacing * 0.5;
    beam.width   = 100 + Math.random() * 100;
    beam.speed   = 0.5 + Math.random() * 0.4;
    beam.hue     = (index * 18) / total;       // spread across 0–18° range
    beam.opacity = 0.18 + Math.random() * 0.12;
    return beam;
  }

  function drawBeam(beam) {
    ctx.save();
    ctx.translate(beam.x, beam.y);
    ctx.rotate((beam.angle * Math.PI) / 180);

    const po = beam.opacity * (0.8 + Math.sin(beam.pulse) * 0.2);
    const g  = ctx.createLinearGradient(0, 0, 0, beam.length);
    g.addColorStop(0,   `hsla(${beam.hue}, 85%, 58%, 0)`);
    g.addColorStop(0.1, `hsla(${beam.hue}, 85%, 58%, ${po * 0.5})`);
    g.addColorStop(0.4, `hsla(${beam.hue}, 85%, 58%, ${po})`);
    g.addColorStop(0.6, `hsla(${beam.hue}, 85%, 58%, ${po})`);
    g.addColorStop(0.9, `hsla(${beam.hue}, 85%, 58%, ${po * 0.5})`);
    g.addColorStop(1,   `hsla(${beam.hue}, 85%, 58%, 0)`);

    ctx.fillStyle = g;
    ctx.fillRect(-beam.width / 2, 0, beam.width, beam.length);
    ctx.restore();
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w   = window.innerWidth;
    const h   = window.innerHeight;
    canvas.width        = w * dpr;
    canvas.height       = h * dpr;
    canvas.style.width  = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);
    beams = Array.from({ length: BEAM_COUNT }, () => createBeam(w, h));
  }

  function animate() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.filter = 'blur(35px)';

    const total = beams.length;
    beams.forEach((beam, i) => {
      beam.y     -= beam.speed;
      beam.pulse += beam.pulseSpeed;
      if (beam.y + beam.length < -100) resetBeam(beam, i, total);
      drawBeam(beam);
    });

    rafId = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize);
  animate();
})();


/* ===========================
   NAVBAR scroll glass effect
   =========================== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});


/* ===========================
   MOBILE MENU
   =========================== */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => mobileMenu.classList.remove('open'))
);


/* ===========================
   SCROLL REVEAL
   =========================== */
const revealEls = document.querySelectorAll(
  '.service-card, .process-step, .pricing-card, .industry-tags, .contact-wrap'
);
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity    = '1';
      e.target.style.transform  = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(24px)';
  el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
  observer.observe(el);
});


/* ===========================
   CONTACT FORM — Formspree
   =========================== */
async function handleSubmit(e) {
  e.preventDefault();
  const form    = document.getElementById('contactForm');
  const btn     = document.querySelector('.btn-submit');
  const success = document.getElementById('formSuccess');
  const btnText = btn.querySelector('.btn-text');

  btn.disabled = true;
  btnText.textContent = 'Sending…';

  try {
    const res = await fetch('https://formspree.io/f/xqeokqnv', {
      method:  'POST',
      headers: { 'Accept': 'application/json' },
      body:    new FormData(form),
    });

    if (res.ok) {
      form.reset();
      success.classList.add('show');
      setTimeout(() => success.classList.remove('show'), 6000);
    } else {
      const data = await res.json();
      const msg  = data?.errors?.map(err => err.message).join(', ') || 'Something went wrong. Please try again.';
      alert(msg);
    }
  } catch {
    alert('Network error — please check your connection and try again.');
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Send Message';
  }
}


/* ===========================
   ACTIVE NAV HIGHLIGHT
   =========================== */
const sections    = document.querySelectorAll('section[id]');
const navLinksAll = document.querySelectorAll('.nav-links a:not(.btn-nav)');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinksAll.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--text)' : '';
  });
});
