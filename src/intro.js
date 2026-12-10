// Entry: thousands of golden sparks gather into a kalash (with mango leaves and coconut),
// shimmer while the scene loads, then burst upward when the guest opens the invitation.
export function createIntro(canvas) {
  const g = canvas.getContext('2d');
  let W, H, dpr, glowC, solidC, pts = [], t0 = performance.now(), mode = 'form', burstAt = 0, raf;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function shape(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const u = size / 100;
    x.fillStyle = '#fff';
    // mango leaves fanning out from the rim
    const leaf = (ang, len) => {
      x.save(); x.translate(50 * u, 40 * u); x.rotate(ang);
      x.beginPath(); x.moveTo(0, 0);
      x.quadraticCurveTo(len * 0.35 * u, -len * 0.18 * u, len * u, 0);
      x.quadraticCurveTo(len * 0.35 * u, len * 0.18 * u, 0, 0);
      x.fill(); x.restore();
    };
    [-2.55, -2.2, -1.9, -1.24, -0.94, -0.59].forEach((a, i) => leaf(a, i === 2 || i === 3 ? 22 : 26));
    // coconut
    x.beginPath(); x.ellipse(50 * u, 29 * u, 9 * u, 12 * u, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(46 * u, 19 * u); x.quadraticCurveTo(50 * u, 6 * u, 54 * u, 19 * u); x.fill();
    // rim + neck
    x.fillRect(36 * u, 40 * u, 28 * u, 4 * u);
    x.beginPath(); x.moveTo(40 * u, 44 * u); x.lineTo(60 * u, 44 * u); x.lineTo(57 * u, 50 * u); x.lineTo(43 * u, 50 * u); x.fill();
    // belly
    x.beginPath();
    x.moveTo(43 * u, 50 * u);
    x.bezierCurveTo(18 * u, 54 * u, 16 * u, 82 * u, 36 * u, 88 * u);
    x.lineTo(64 * u, 88 * u);
    x.bezierCurveTo(84 * u, 82 * u, 82 * u, 54 * u, 57 * u, 50 * u);
    x.fill();
    // base
    x.fillRect(38 * u, 88 * u, 24 * u, 3 * u);
    // engraved bands + swastik-free simple motif (kept as gaps)
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = 1.1 * u;
    [[58, 30], [79, 31]].forEach(([y, hw]) => {
      x.beginPath(); x.moveTo((50 - hw) * u, y * u); x.quadraticCurveTo(50 * u, (y + 3) * u, (50 + hw) * u, y * u); x.stroke();
    });
    x.beginPath(); x.arc(50 * u, 68 * u, 5 * u, 0, Math.PI * 2); x.stroke();
    return x.getImageData(0, 0, size, size);
  }

  function setup() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const size = Math.min(W * 0.74, H * 0.44, 380);
    const ox = W / 2 - size / 2, oy = Math.min(H * 0.1, 90) + (H * 0.5 - size) * 0.35;
    const img = shape(Math.round(size));
    const step = W < 600 ? 2.5 : 2.8;
    // golden silhouette + soft glow drawn under the sparks
    const tc = document.createElement('canvas'); tc.width = img.width; tc.height = img.height;
    const tx2 = tc.getContext('2d'); tx2.putImageData(img, 0, 0);
    tx2.globalCompositeOperation = 'source-in';
    const gr = tx2.createLinearGradient(0, 0, 0, img.height);
    gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(0.5, '#f0b24a'); gr.addColorStop(1, '#b8701f');
    tx2.fillStyle = gr; tx2.fillRect(0, 0, img.width, img.height);
    solidC = { c: tc, x: ox, y: oy };
    glowC = document.createElement('canvas'); glowC.width = W; glowC.height = H;
    const gx = glowC.getContext('2d');
    gx.shadowColor = 'rgba(255,170,60,.9)'; gx.shadowBlur = 40; gx.shadowOffsetX = W * 2;
    gx.drawImage(tc, ox - W * 2, oy);
    gx.shadowBlur = 90; gx.drawImage(tc, ox - W * 2, oy);
    const targets = [];
    for (let y = 0; y < img.height; y += step) for (let x = 0; x < img.width; x += step) {
      const a = img.data[((y | 0) * img.width + (x | 0)) * 4 + 3];
      if (a > 120) targets.push([ox + x, oy + y]);
    }
    pts = targets.map(([tx, ty], i) => {
      const ang = Math.random() * Math.PI * 2, r = Math.max(W, H) * (0.55 + Math.random() * 0.5);
      return {
        sx: W / 2 + Math.cos(ang) * r, sy: H * 0.4 + Math.sin(ang) * r, tx, ty,
        d: Math.random() * 0.9 + (ty - oy) / size * 0.6, s: 0.7 + Math.random() * 1.3,
        tw: Math.random() * 6.28, hue: Math.random(), vx: 0, vy: 0,
      };
    });
    t0 = performance.now() - (mode === 'form' ? 0 : 4000);
  }

  const easeOut = (t) => 1 - (1 - t) ** 3;
  function draw(now) {
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, W, H);
    const fk = mode === 'burst' ? Math.max(0, 1 - (now - burstAt) / 600) : Math.min(1, formedRatio * 1.15);
    if (glowC && fk > 0) {
      g.globalAlpha = 0.55 * fk; g.drawImage(glowC, 0, 0, W, H);
      g.globalAlpha = 0.22 * fk; g.drawImage(solidC.c, solidC.x, solidC.y);
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'lighter';
    let formed = 0;
    for (const p of pts) {
      let x, y, k;
      if (mode === 'burst') {
        const bt = (now - burstAt) / 1000;
        p.vy -= 0.06 + p.hue * 0.05; p.vx *= 0.99;
        p.x += p.vx; p.y += p.vy;
        x = p.x; y = p.y; k = Math.max(0, 1 - bt / 1.4);
      } else {
        const lt = reduce ? 1 : Math.min(1, Math.max(0, (t - p.d) / 1.8));
        const e = easeOut(lt);
        const wob = lt < 1 ? Math.sin(lt * 6 + p.tw) * (1 - e) * 30 : 0;
        x = p.sx + (p.tx - p.sx) * e + wob;
        y = p.sy + (p.ty - p.sy) * e;
        if (lt >= 1) { formed++; x += Math.sin(now / 700 + p.tw) * 0.5; y += Math.cos(now / 900 + p.tw) * 0.5; }
        p.x = x; p.y = y;
        k = 0.35 + 0.65 * e;
      }
      const tw = 0.6 + 0.4 * Math.sin(now / 260 + p.tw * 3);
      const a = k * tw;
      g.fillStyle = p.hue > 0.82 ? `rgba(255,250,230,${a})` : p.hue > 0.4 ? `rgba(255,205,110,${a})` : `rgba(240,150,40,${a})`;
      const s = p.s;
      g.fillRect(x - s / 2, y - s / 2, s, s);
      if (p.hue > 0.93) { g.fillStyle = `rgba(255,220,150,${a * 0.18})`; g.fillRect(x - s * 2, y - s * 2, s * 4, s * 4); }
    }
    g.globalCompositeOperation = 'source-over';
    return formed / pts.length;
  }

  let formedRatio = 0;
  const loop = (now) => { formedRatio = draw(now); };
  setup();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(function tick(now) { loop(now); raf = requestAnimationFrame(tick); });
  addEventListener('resize', setup);

  return {
    formed: () => formedRatio > 0.97 || reduce,
    burst() {
      mode = 'burst'; burstAt = performance.now();
      for (const p of pts) { p.vx = (p.x - W / 2) * 0.02 + (Math.random() - 0.5) * 2; p.vy = -Math.random() * 3; }
    },
    stop() { cancelAnimationFrame(raf); removeEventListener('resize', setup); },
  };
}
