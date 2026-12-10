import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createIntro } from './intro.js';
import { createScene } from './scene.js';
import { drawCover } from './cover.js';
import { initDetails } from './details.js';

gsap.registerPlugin(ScrollTrigger);
history.scrollRestoration = 'manual';
scrollTo(0, 0);
document.body.classList.add('locked');

const $ = (s) => document.querySelector(s);
const pct = $('#pct'), enter = $('#enter');

// ---------- loading ----------
let loaded = false;
const manager = new THREE.LoadingManager();
manager.onProgress = (_u, n, total) => { pct.textContent = Math.round((n / total) * 100); };
manager.onLoad = () => { loaded = true; pct.textContent = '100'; };

// wrap Devanagari numerals that sit in the display face
document.querySelectorAll('h1,h2,h3,.when,.time,.head,.closing-line,.names li,.dateblock span').forEach((el) => {
  el.innerHTML = el.innerHTML.replace(/[०-९][०-९:,.]*/g, (m) => `<span class="num">${m}</span>`);
});

const intro = createIntro($('#kalash'));
const scene = createScene($('#gl'), manager);

// the closed card: one drawing for the 3D card and the HTML gatefold
let coverReady = false;
drawCover().then((cv) => {
  scene.setCard(cv);
  const url = cv.toDataURL('image/jpeg', 0.9);
  document.querySelectorAll('.flap .face').forEach((f) => { f.style.backgroundImage = `url(${url})`; });
  coverReady = true;
});

// text arrives once the kalash has gathered
const tl = gsap.timeline({ delay: 1.6 });
tl.to('.mantra', { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' })
  .to('.logo', { opacity: 0.95, duration: 1 }, '-=0.6')
  .to('.invites', { opacity: 1, duration: 1.1 }, '-=0.5');

const ready = setInterval(() => {
  if (loaded && coverReady && intro.formed() && tl.progress() > 0.8) {
    clearInterval(ready);
    scene.warm();
    enter.disabled = false;
    gsap.to('.load', { opacity: 0, duration: 0.4 });
    gsap.to(enter, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.6)' });
  }
}, 120);

// ---------- music (optional royalty-free track at /assets/music.mp3) ----------
const audio = new Audio('/assets/music.mp3');
audio.loop = true; audio.volume = 0;
const soundBtn = $('#sound');
let hasMusic = false;
audio.addEventListener('canplaythrough', () => { hasMusic = true; }, { once: true });
audio.addEventListener('error', () => { hasMusic = false; });
audio.load();
soundBtn.addEventListener('click', () => {
  if (audio.paused) { audio.play(); soundBtn.classList.remove('off'); }
  else { audio.pause(); soundBtn.classList.add('off'); }
});

// ---------- device tilt (phones) ----------
function enableTilt() {
  const on = (e) => {
    if (e.gamma == null) return;
    scene.tilt(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 50) / 30)));
  };
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') {
    D.requestPermission().then((s) => s === 'granted' && addEventListener('deviceorientation', on)).catch(() => {});
  } else if (D) addEventListener('deviceorientation', on);
}

// ---------- enter ----------
enter.addEventListener('click', () => {
  enter.disabled = true;
  enableTilt();
  if (hasMusic) {
    audio.play().then(() => { soundBtn.hidden = false; gsap.to(audio, { volume: 0.55, duration: 3 }); }).catch(() => {});
  }
  intro.burst();
  gsap.timeline()
    .to('.intro-text', { opacity: 0, y: -20, duration: 0.6, ease: 'power2.in' })
    .to('#intro', { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, '-=0.1')
    .add(() => {
      $('#intro').remove(); intro.stop();
      document.body.classList.remove('locked');
      startScroll();
    })
    .from('.hero > *', { opacity: 0, y: 24, stagger: 0.14, duration: 1, ease: 'power3.out' }, '-=0.5')
    .to('#cue', { opacity: 1, duration: 0.8 }, '-=0.3');
});

// ---------- scroll-driven story ----------
const CAM_END = 0.6;                 // camera finishes its move at 60% of #s1
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;

function startScroll() {
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: true, syncTouchLerp: 0.08 });
  lenis.on('scroll', ScrollTrigger.update);
  if (import.meta.env.DEV) window.__lenis = lenis;
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const cue = $('#cue');
  const gate = $('#gate'), card = $('#card'), dim = $('#gate .dim');
  const flapL = $('.flap.l'), flapR = $('.flap.r'), lines = [...document.querySelectorAll('.card .ln')];
  let P = 0, fit = null;

  function layout() {
    const H = Math.min(innerHeight * 0.84, (innerWidth * 0.92) / 0.7), W = H * 0.7;
    fit = { x: (innerWidth - W) / 2, y: innerHeight * 0.47 - H / 2, w: W, h: H };
    card.style.width = W + 'px'; card.style.height = H + 'px';
  }
  layout(); addEventListener('resize', layout);

  // runs every frame: keeps the HTML card glued to the 3D card until it lifts off
  gsap.ticker.add(() => {
    const show = seg(P, 0.49, 0.53);
    gate.style.visibility = show > 0 ? 'visible' : 'hidden';
    if (!show) return;
    const r = scene.cardRect();
    const t = ease(seg(P, 0.54, 0.68));
    const x = lerp(r.x, fit.x, t), y = lerp(r.y, fit.y, t), sc = lerp(r.w / fit.w, 1, t);
    card.style.opacity = show;
    card.style.transform = `translate3d(${x}px,${y}px,0) scale(${sc})`;
    dim.style.opacity = t;
    const o = ease(seg(P, 0.6, 0.77));
    flapL.style.transform = `rotateY(${-o * 168}deg)`;
    flapR.style.transform = `rotateY(${o * 168}deg)`;
    flapL.style.opacity = flapR.style.opacity = 1 - seg(P, 0.74, 0.8);
    lines.forEach((el, i) => {
      const k = ease(seg(P, 0.68 + i * 0.025, 0.74 + i * 0.025));
      el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 14}px)`;
    });
  });

  ScrollTrigger.create({
    trigger: '#s1', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (st) => { P = st.progress; scene.setProgress(Math.min(1, P / CAM_END)); if (P > 0.005) { gsap.killTweensOf(cue); cue.style.opacity = Math.max(0, 1 - P * 40); } },
  });
  // WebGL rests once the detail pages cover the screen
  ScrollTrigger.create({ trigger: '#details', start: 'top top', end: 'bottom top',
    onToggle: (st) => scene.pause(st.isActive) });

  const c = (v) => v * CAM_END;
  const story = gsap.timeline({
    scrollTrigger: { trigger: '#s1', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    defaults: { ease: 'none' },
  });
  story
    .to('#hero', { opacity: 0, y: -40, filter: 'blur(6px)', duration: 0.06 }, c(0.03))
    .fromTo('#cap1', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.04 }, c(0.16))
    .to('#cap1', { opacity: 0, y: -20, duration: 0.04 }, c(0.33))
    .fromTo('#cap2', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.04 }, c(0.48))
    .to('#cap2', { opacity: 0, y: -20, duration: 0.04 }, c(0.68))
    .to('#vignette', { opacity: 0.4, duration: 0.06 }, c(0.6))
    .to('#vignette', { opacity: 0, duration: 0.04 }, 0.46)
    .fromTo('#cap3', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.92)
    .set({}, {}, 1);

  initDetails();
}
