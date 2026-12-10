import './style.css';
import gsap from 'gsap';
import { drawCover } from './cover.js';

// Google Maps link for the venue (replace with the exact pin when available)
const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Kalashram+Project+Ambi+Talegaon+Dabhade+Maval+Pune';
const $ = (s) => document.querySelector(s);
const card = $('#card'), openBtn = $('#open'), scroll = $('#scroll');
$('#map').href = MAP_URL;

// Devanagari numerals sit in a face that draws them properly
document.querySelectorAll('h2,.d,.t,.head,.closing,.names li,.body,.v').forEach((el) => {
  el.innerHTML = el.innerHTML.replace(/[०-९][०-९:,.]*/g, (m) => `<span class="num">${m}</span>`);
});

const sizes = () => {
  const cw = Math.min(innerHeight * 0.84, (innerWidth * 0.92) / 0.7) * 0.7;
  return {
    closed: { w: cw, h: cw / 0.7 },
    open: { w: Math.min(innerWidth * 0.94, 620), h: Math.min(innerHeight * 0.95, 960) },
  };
};
let opened = false;
function layout() {
  const s = sizes()[opened ? 'open' : 'closed'];
  card.style.width = s.w + 'px'; card.style.height = s.h + 'px';
}
layout(); addEventListener('resize', layout);

// ---- gold sparks drifting in the background
const cv = $('#sparks'), g = cv.getContext('2d');
let dots = [];
function fit() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
fit(); addEventListener('resize', fit);
for (let i = 0; i < 46; i++) dots.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .00006 + .00002, p: Math.random() * 6 });
let tt = 0;
(function loop() {
  tt += 1; g.clearRect(0, 0, cv.width, cv.height);
  for (const d of dots) {
    d.y -= d.v * 16; if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
    const a = .25 + .35 * Math.sin(tt * .03 + d.p);
    g.fillStyle = `rgba(255,215,130,${a})`;
    g.beginPath(); g.arc(d.x * cv.width, d.y * cv.height, d.r * devicePixelRatio, 0, 7); g.fill();
  }
  requestAnimationFrame(loop);
})();

// ---- cover art -> two doors
drawCover().then((c) => {
  const url = c.toDataURL('image/jpeg', 0.92);
  document.querySelectorAll('.flap .face').forEach((f) => { f.style.backgroundImage = `url(${url})`; });
  gsap.fromTo(card, { opacity: 0, y: 40, rotateX: 14, scale: .92 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.4, ease: 'power3.out' });
  gsap.to(openBtn, { opacity: 1, duration: .8, delay: 1.1, onStart: () => { openBtn.disabled = false; } });
});

// gentle tilt while closed
addEventListener('pointermove', (e) => {
  if (opened) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  gsap.to(card, { rotateY: x * 10, rotateX: -y * 8, duration: .8, ease: 'power2.out', overwrite: 'auto' });
});

// ---- open
openBtn.addEventListener('click', () => {
  if (opened) return;
  opened = true; openBtn.disabled = true;
  const s = sizes().open, lines = [...document.querySelectorAll('.ln')];
  const tl = gsap.timeline();
  tl.to(card, { rotateX: 0, rotateY: 0, duration: .5, ease: 'power2.out' })
    .to(openBtn, { opacity: 0, scale: .9, duration: .35 }, 0)
    .to('.flap.l', { rotateY: -168, duration: 1.5, ease: 'power3.inOut' }, 0.15)
    .to('.flap.r', { rotateY: 168, duration: 1.5, ease: 'power3.inOut' }, 0.15)
    .to('.flap', { opacity: 0, duration: .4 }, 1.25)
    .to(card, { width: s.w, height: s.h, duration: 1.1, ease: 'power3.inOut' }, 1.1)
    .fromTo(lines, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .07, ease: 'power2.out' }, 1.35)
    .add(() => { $('#stage').style.pointerEvents = 'auto'; scroll.focus?.(); });
});
