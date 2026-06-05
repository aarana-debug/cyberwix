/* ===========================
   PCB MOTHERBOARD BACKGROUND
   Active circuit traces + data bus pulses
   =========================== */

(function initPCB() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const GRID        = 55;
  const PULSE_COUNT = 22;
  let W, H, hSegs, vSegs, viaNodes, pulses;

  function rnd(a, b)    { return a + Math.random() * (b - a); }
  function rndInt(a, b) { return Math.floor(rnd(a, b + 1)); }

  function build() {
    const dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width        = W * dpr;
    canvas.height       = H * dpr;
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cols = Math.ceil(W / GRID) + 2;
    const rows = Math.ceil(H / GRID) + 2;
    hSegs = []; vSegs = []; viaNodes = [];

    /* horizontal traces */
    for (let r = 0; r <= rows; r++) {
      const y = r * GRID;
      let x = 0;
      while (x < W + GRID) {
        if (Math.random() > 0.28) {
          const len = rndInt(2, 7) * GRID;
          hSegs.push({ y, x1: x, x2: x + len });
          x += len;
        }
        x += GRID * (Math.random() > 0.5 ? 1 : 0);
        if (Math.random() > 0.85) x += GRID;
      }
    }

    /* vertical traces */
    for (let c = 0; c <= cols; c++) {
      const x = c * GRID;
      let y = 0;
      while (y < H + GRID) {
        if (Math.random() > 0.32) {
          const len = rndInt(2, 6) * GRID;
          vSegs.push({ x, y1: y, y2: y + len });
          y += len;
        }
        y += GRID * (Math.random() > 0.5 ? 1 : 0);
        if (Math.random() > 0.8) y += GRID;
      }
    }

    /* vias at trace intersections */
    const hsByY = {};
    hSegs.forEach(s => { (hsByY[s.y] = hsByY[s.y] || []).push(s); });
    vSegs.forEach(v => {
      for (let gy = 0; gy <= rows; gy++) {
        const y = gy * GRID;
        if (v.y1 <= y && v.y2 >= y) {
          (hsByY[y] || []).forEach(h => {
            if (h.x1 <= v.x && h.x2 >= v.x && Math.random() > 0.35)
              viaNodes.push({ x: v.x, y, r: 1.5 + Math.random() * 1.5 });
          });
        }
      }
    });

    pulses = [];
    for (let i = 0; i < PULSE_COUNT; i++) spawnPulse();
  }

  function spawnPulse() {
    const useH = Math.random() > 0.45 && hSegs.length;
    if (useH) {
      const s = hSegs[rndInt(0, hSegs.length - 1)];
      const r = Math.random() > 0.5;
      pulses.push({ x: r ? s.x1 : s.x2, y: s.y, dx: r ? 1 : -1, dy: 0,
        endX: r ? s.x2 : s.x1, endY: s.y,
        trail: [], maxTrail: rndInt(12, 28), speed: rnd(1.2, 2.8), alpha: rnd(0.65, 1) });
    } else if (vSegs.length) {
      const s = vSegs[rndInt(0, vSegs.length - 1)];
      const d = Math.random() > 0.5;
      pulses.push({ x: s.x, y: d ? s.y1 : s.y2, dx: 0, dy: d ? 1 : -1,
        endX: s.x, endY: d ? s.y2 : s.y1,
        trail: [], maxTrail: rndInt(12, 28), speed: rnd(1.2, 2.8), alpha: rnd(0.65, 1) });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* dim traces */
    ctx.lineWidth    = 1;
    ctx.strokeStyle  = 'rgba(212,43,43,0.07)';
    hSegs.forEach(s => { ctx.beginPath(); ctx.moveTo(s.x1, s.y); ctx.lineTo(s.x2, s.y); ctx.stroke(); });
    vSegs.forEach(s => { ctx.beginPath(); ctx.moveTo(s.x, s.y1); ctx.lineTo(s.x, s.y2); ctx.stroke(); });

    /* vias */
    viaNodes.forEach(v => {
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.fillStyle   = 'rgba(212,43,43,0.18)'; ctx.fill();
      ctx.strokeStyle = 'rgba(212,43,43,0.25)'; ctx.lineWidth = 0.5; ctx.stroke();
    });

    /* pulse trails + heads */
    pulses.forEach(p => {
      p.trail.forEach((pt, i) => {
        const t = (i + 1) / p.trail.length;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,43,43,${t * 0.35 * p.alpha})`; ctx.fill();
      });
      ctx.shadowColor = '#D42B2B'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,100,80,${p.alpha})`; ctx.fill();
      ctx.shadowBlur = 0;
    });

    /* update pulses */
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > p.maxTrail) p.trail.shift();
      p.x += p.dx * p.speed;
      p.y += p.dy * p.speed;
      const done = (p.dx > 0 && p.x >= p.endX) || (p.dx < 0 && p.x <= p.endX) ||
                   (p.dy > 0 && p.y >= p.endY) || (p.dy < 0 && p.y <= p.endY);
      if (done) { pulses.splice(i, 1); spawnPulse(); }
    }
    while (pulses.length < PULSE_COUNT) spawnPulse();

    requestAnimationFrame(draw);
  }

  build();
  window.addEventListener('resize', build);
  draw();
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
