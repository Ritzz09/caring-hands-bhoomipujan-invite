// Two pinned, scroll-scrubbed 3D scenes after the card opens:
//  1. शुभ मुहूर्त व स्थळ: a paper card rises out of the depth over a turning gold mandala,
//     with the toran, kalash and diya flying in at different depths.
//  2. Closing: the warm-regards card over the proposed campus, which then flips away into the
//     final line over the girls' image, with diya, petals and logo.
import gsap from 'gsap';

// ---- fill these in when available ----
export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Kalashram+Ambi+Talegaon+Dabhade+Maval+Pune';
export const CONTACTS = [
  // { name: 'नाव', phone: '+919999999999' },
];

const START = new Date('2026-12-23T14:30:00+05:30');
const END = new Date('2026-12-23T16:30:00+05:30');
const TITLE = 'भूमिपूजन सोहळा · केअरिंग हँड्स';
const PLACE = 'कलाश्रम प्रकल्प, आंबी गाव, तळेगाव दाभाडे, ता. मावळ, जि. पुणे';
const INFO = '२०० वंचित मुलींसाठी प्रस्तावित शाळा इमारत व वसतिगृहाचा भूमिपूजन सोहळा. शुभहस्ते: मा. श्री. गिरीशजी मालपाणी व मा. सौ. रजनीताई परांजपे.';

const deva = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function initDetails() {
  const scrub = (trigger) => gsap.timeline({ defaults: { ease: 'none' },
    scrollTrigger: { trigger, start: 'top top', end: 'bottom bottom', scrub: 0.8 } });

  // depth of the layers inside each 3D card (set via GSAP so later tweens keep it)
  gsap.set('.z1', { z: 40 }); gsap.set('.z2', { z: 70 }); gsap.set('.z3', { z: 100 }); gsap.set('.dv2', { z: 55 });

  // ---------- scene 1 ----------
  const m = '#muhurt';
  gsap.set(`${m} .card3d`, { rotateX: 62, z: -500, y: 120, opacity: 0 });
  gsap.set(`${m} .layer`, { opacity: 0 });
  gsap.set(`${m} .toranT`, { y: '-110%', rotate: 0 });
  gsap.set(`${m} .kalashL`, { x: '-60%', y: 80, rotate: -12, opacity: 0 });
  gsap.set(`${m} .diyaR`, { x: '60%', y: 80, rotate: 12, opacity: 0 });
  scrub(m)
    .to(`${m} .mandala`, { rotate: 70, scale: 1.15, duration: 1 }, 0)
    .to(`${m} .toranT`, { y: '0%', duration: 0.22, ease: 'back.out(1.4)' }, 0.02)
    .to(`${m} .card3d`, { rotateX: 0, z: 0, y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.05)
    .to(`${m} .kalashL`, { x: '0%', y: 0, rotate: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.18)
    .to(`${m} .diyaR`, { x: '0%', y: 0, rotate: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.22)
    .to(`${m} .layer`, { opacity: 1, stagger: 0.05, duration: 0.12 }, 0.28)
    .fromTo(`${m} .dd`, { scale: 1.6, z: 200 }, { scale: 1, z: 0, duration: 0.2, ease: 'power3.out' }, 0.3)
    // hold, then the card tilts back and sinks as the next scene arrives
    .to(`${m} .card3d`, { rotateX: -18, y: -60, z: -220, opacity: 0.2, duration: 0.2, ease: 'power1.in' }, 0.8)
    .to([`${m} .kalashL`, `${m} .diyaR`], { y: 60, opacity: 0, duration: 0.15 }, 0.82);
  // the toran keeps swaying gently
  gsap.to(`${m} .toranT`, { rotate: 1.2, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // ---------- scene 2 ----------
  const c = '#closing';
  gsap.set(`${c} .card3d`, { rotateY: -55, rotateX: 18, z: -600, opacity: 0 });
  gsap.set(`${c} .layer`, { opacity: 0, y: 24 });
  gsap.set(`${c} .bgA`, { scale: 1.35 });
  gsap.set(`${c} .finale > *`, { opacity: 0, y: 30 });
  gsap.set(`${c} .finale .diya`, { scale: 0.6 });
  scrub(c)
    .to(`${c} .bgA`, { scale: 1, duration: 0.55 }, 0)
    .to(`${c} .card3d`, { rotateY: 0, rotateX: 0, z: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.03)
    .to(`${c} .layer`, { opacity: 1, y: 0, stagger: 0.04, duration: 0.1 }, 0.16)
    // card flips away like a turned page
    .to(`${c} .card3d`, { rotateY: 100, x: '-30vw', z: -300, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0.5)
    .to(`${c} .bgB`, { opacity: 1, duration: 0.15 }, 0.55)
    .to(`${c} .tagA`, { opacity: 0, duration: 0.05 }, 0.55)
    .to(`${c} .tagB`, { opacity: 1, duration: 0.05 }, 0.6)
    .fromTo(`${c} .bgB`, { scale: 1.25 }, { scale: 1.05, duration: 0.45 }, 0.55)
    .set(`${c} .finale`, { opacity: 1, pointerEvents: 'auto' }, 0.62)
    .to(`${c} .finale > *`, { opacity: 1, y: 0, stagger: 0.05, duration: 0.12, ease: 'power2.out' }, 0.63)
    .to(`${c} .finale .diya`, { scale: 1, duration: 0.15, ease: 'back.out(2)' }, 0.63)
    .set({}, {}, 1);

  // ---------- pointer / device tilt drives depth parallax ----------
  const root = document.documentElement.style;
  const setTilt = (x, y) => { root.setProperty('--mx', x.toFixed(3)); root.setProperty('--my', y.toFixed(3)); };
  addEventListener('pointermove', (e) => setTilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    setTilt(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 50) / 30)));
  });

  // ---------- golden sparks rising in each stage (only while visible) ----------
  document.querySelectorAll('.stage .spark').forEach(sparks);

  // ---------- countdown ----------
  const cells = Object.fromEntries([...document.querySelectorAll('#count b')].map((b) => [b.dataset.k, b]));
  const tick = () => {
    let s = Math.max(0, Math.floor((START - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const mi = Math.floor(s / 60); s -= mi * 60;
    cells.d.textContent = deva(d); cells.h.textContent = deva(h); cells.m.textContent = deva(mi); cells.s.textContent = deva(s);
  };
  tick(); setInterval(tick, 1000);

  // ---------- calendar & map ----------
  document.querySelector('#gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(TITLE)}&dates=${stamp(START)}/${stamp(END)}`
    + `&location=${encodeURIComponent(PLACE)}&details=${encodeURIComponent(INFO)}`;
  document.querySelector('#map').href = MAP_URL;

  // ---------- contacts (shown once numbers are filled in) ----------
  const box = document.querySelector('#contacts');
  if (CONTACTS.length) {
    box.hidden = false;
    box.innerHTML = CONTACTS.map((k) => {
      const num = k.phone.replace(/[^\d+]/g, '');
      return `<a class="btn" href="tel:${num}">📞 ${k.name}</a><a class="btn ghost" href="https://wa.me/${num.replace('+', '')}" target="_blank" rel="noopener">WhatsApp</a>`;
    }).join('');
  }

  // ---------- marigold petals over the closing ----------
  const petals = document.querySelector('#closing .petals');
  const cols = ['#ffb21e', '#ff8a12', '#ffcf3d', '#f26b0f'];
  for (let i = 0; i < (innerWidth < 700 ? 18 : 30); i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.background = cols[i % 4];
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    p.style.animationDuration = 7 + Math.random() * 7 + 's';
    p.style.animationDelay = -Math.random() * 14 + 's';
    petals.appendChild(p);
  }
}

function sparks(cv) {
  const g = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  let W = 0, H = 0, on = false;
  const N = innerWidth < 700 ? 50 : 90;
  const pts = [];
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = (p, any) => Object.assign(p, { x: Math.random() * W, y: any ? Math.random() * H : H + 10,
    r: 0.6 + Math.random() * 2, v: 12 + Math.random() * 40, w: Math.random() * 6.28, a: 0.3 + Math.random() * 0.7 });
  size(); addEventListener('resize', size);
  for (let i = 0; i < N; i++) pts.push(spawn({}, true));
  let last = performance.now();
  const loop = (now) => {
    if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      p.y -= p.v * dt; p.w += dt; p.x += Math.sin(p.w) * 0.3;
      if (p.y < -10) spawn(p, false);
      const tw = 0.5 + 0.5 * Math.sin(p.w * 3);
      g.fillStyle = `rgba(255,${200 + (p.r * 20) | 0},120,${p.a * tw})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill();
    }
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    const was = on; on = e.isIntersecting;
    if (on && !was) { last = performance.now(); requestAnimationFrame(loop); }
  }).observe(cv);
}
