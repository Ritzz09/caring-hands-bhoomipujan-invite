// Section 1 — Kalashram in 3D.
// The relit photo of the real building is split into depth layers (far sky plate, building
// with the doorway cut out). Inside the doorway stand real 3D carved teak doors in a wooden
// frame. As the camera dollies in, the doors swing open on both sides and reveal the
// invitation card glowing inside; the camera settles on the card and the HTML card takes over.
import * as THREE from 'three';
import layers from './layers.json';

const PLANE_H = 10;
const SKY_Z = -40;
const CARD_Z = -1.15;
export const CARD_ASPECT = 0.7;

export function createScene(canvas, manager) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x2a1408);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 200);

  const loader = new THREE.TextureLoader(manager);
  const tex = (url) => {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  // right leaf uses the same carving mirrored; filled in once the image arrives
  const doorTexR = new THREE.Texture();
  doorTexR.colorSpace = THREE.SRGBColorSpace; doorTexR.wrapS = THREE.RepeatWrapping; doorTexR.repeat.x = -1;
  const doorTex = loader.load('/assets/door-leaf.webp', (t) => { doorTexR.image = t.image; doorTexR.needsUpdate = true; });
  doorTex.colorSpace = THREE.SRGBColorSpace;
  doorTex.anisotropy = doorTexR.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const cardTex = new THREE.CanvasTexture(document.createElement('canvas')); cardTex.colorSpace = THREE.SRGBColorSpace;
  const sets = {};
  const loadSet = (name) => (sets[name] ||= {
    building: tex(`/assets/${name}-building.webp`),
    sky: tex(`/assets/${name}-sky.webp`),
  });

  const world = new THREE.Group();
  scene.add(world);
  let cur = null;

  const basic = (map, extra = {}) =>
    new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true, ...extra });
  const stencilled = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc };

  const woodSide = new THREE.MeshStandardMaterial({ color: 0x4a2a12, roughness: 0.6, metalness: 0.05 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x5b3415, roughness: 0.5, metalness: 0.08 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9962e, roughness: 0.3, metalness: 0.9 });

  function makeLeaf(w, h, map) {
    const face = new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.08 });
    const back = new THREE.MeshStandardMaterial({ map, color: 0x8a6a50, roughness: 0.65 });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), [woodSide, woodSide, woodSide, woodSide, face, back]);
    return leaf;
  }

  function build(name) {
    world.clear();
    const set = loadSet(name);
    const meta = layers[name];
    const planeW = PLANE_H * (meta.w / meta.h);
    const [nx0, nx1, ny0, ny1] = meta.door;
    const door = {
      cx: ((nx0 + nx1) / 2 - 0.5) * planeW, cy: (0.5 - (ny0 + ny1) / 2) * PLANE_H,
      w: (nx1 - nx0) * planeW, h: (ny1 - ny0) * PLANE_H,
    };

    const sky = new THREE.Mesh(new THREE.PlaneGeometry(planeW, PLANE_H), basic(set.sky, { transparent: false }));
    sky.position.z = SKY_Z;
    const building = new THREE.Mesh(new THREE.PlaneGeometry(planeW, PLANE_H), basic(set.building, { depthWrite: false }));
    building.renderOrder = 3;
    world.add(sky, building);

    // everything inside the doorway is only visible through it
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(door.w, door.h),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1,
        stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
    hole.position.set(door.cx, door.cy, 0.01);
    hole.renderOrder = -1;
    world.add(hole);

    // warm lit room behind the card
    const room = new THREE.Mesh(new THREE.PlaneGeometry(door.w * 2.4, door.h * 2.2),
      new THREE.MeshBasicMaterial({ map: radialTex('#ffcf7a', '#5a2a0c'), toneMapped: false, ...stencilled }));
    room.position.set(door.cx, door.cy, CARD_Z - 0.6);
    world.add(room);

    // the invitation card standing in the doorway
    let ch = door.h * 0.84, cw = ch * CARD_ASPECT;
    if (cw > door.w * 0.8) { cw = door.w * 0.8; ch = cw / CARD_ASPECT; }
    const card = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch),
      new THREE.MeshBasicMaterial({ map: cardTex, toneMapped: false, ...stencilled }));
    card.position.set(door.cx, door.cy - door.h * 0.03, CARD_Z);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(cw * 1.9, ch * 1.5),
      new THREE.MeshBasicMaterial({ map: radialTex('#fff0c0'), transparent: true, depthWrite: false, opacity: 0,
        blending: THREE.AdditiveBlending, toneMapped: false, ...stencilled }));
    halo.position.set(card.position.x, card.position.y, CARD_Z - 0.05);
    world.add(card, halo);

    // carved wooden frame (chaukat) with thickness
    const fw = door.w * 0.055, fd = 0.32;
    const jamb = (x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(fw, door.h + fw, fd), frameMat); m.position.set(x, door.cy - fw / 2, -fd / 2); return m; };
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(door.w + fw * 2, fw * 1.3, fd), frameMat);
    lintel.position.set(door.cx, door.cy + door.h / 2 - fw * 0.65, -fd / 2);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(door.w + fw * 2, fw * 0.6, fd * 1.2), frameMat);
    sill.position.set(door.cx, door.cy - door.h / 2 + fw * 0.3, -fd / 2);
    world.add(jamb(door.cx - door.w / 2 + fw / 2), jamb(door.cx + door.w / 2 - fw / 2), lintel, sill);
    // brass studs along the lintel
    const stud = new THREE.SphereGeometry(fw * 0.16, 12, 8);
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(stud, brass);
      s.position.set(door.cx - door.w / 2 + fw + (i + 0.5) * ((door.w - fw * 2) / 9), lintel.position.y, 0.01);
      world.add(s);
    }

    // two leaves hinged inside the frame, swinging inward
    const iw = door.w - fw * 2, ih = door.h - fw * 1.9;
    const lw = iw / 2, cyIn = door.cy - fw * 0.3;
    const hingeL = new THREE.Group(); hingeL.position.set(door.cx - iw / 2, cyIn, -0.12);
    const hingeR = new THREE.Group(); hingeR.position.set(door.cx + iw / 2, cyIn, -0.12);
    const leafL = makeLeaf(lw, ih, doorTex); leafL.position.x = lw / 2; hingeL.add(leafL);
    const leafR = makeLeaf(lw, ih, doorTexR); leafR.position.x = -lw / 2; hingeR.add(leafR);
    // brass ring pulls near the meeting edge
    const ringG = new THREE.TorusGeometry(lw * 0.07, lw * 0.012, 8, 24);
    const rL = new THREE.Mesh(ringG, brass); rL.position.set(lw * 0.42, -ih * 0.02, 0.07); leafL.add(rL);
    const rR = new THREE.Mesh(ringG, brass); rR.position.set(-lw * 0.42, -ih * 0.02, 0.07); leafR.add(rR);
    world.add(hingeL, hingeR);

    // light leaking through the gap, then flooding out
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(door.w * 2.6, door.h * 1.9),
      new THREE.MeshBasicMaterial({ map: radialTex('#ffe2a0'), transparent: true, opacity: 0, depthWrite: false,
        blending: THREE.AdditiveBlending, toneMapped: false }));
    glow.position.set(door.cx, door.cy, 0.05);
    glow.renderOrder = 6;
    world.add(glow);

    cur = { name, planeW, door, card, halo, cw, ch, hingeL, hingeR, glow, sky };
    inside.position.set(door.cx, door.cy, CARD_Z + 0.4);
  }

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xffe3b0, 0x3a200c, 1.5));
  const sun = new THREE.DirectionalLight(0xffc27a, 2.2); sun.position.set(-6, 4, 8); scene.add(sun);
  const inside = new THREE.PointLight(0xffc070, 0, 8, 1.4); scene.add(inside);

  // ---------- marigold petals ----------
  const PETALS = window.innerWidth < 700 ? 110 : 190;
  const petalMat = new THREE.MeshBasicMaterial({ map: petalTex(), transparent: true, side: THREE.DoubleSide,
    depthWrite: false, toneMapped: false, alphaTest: 0.05 });
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.075), petalMat, PETALS);
  petals.renderOrder = 5; petals.frustumCulled = false;
  const col = new THREE.Color();
  const newPetal = (anyY) => ({
    x: (Math.random() - 0.5) * 16, y: anyY ? (Math.random() - 0.5) * 12 : 6.5 + Math.random() * 2,
    z: 0.3 + Math.random() * 22, vy: 0.25 + Math.random() * 0.35, sw: Math.random() * 6.28, sp: 0.6 + Math.random(),
    rx: Math.random() * 6, ry: Math.random() * 6, vr: 0.6 + Math.random() * 1.6,
    c: ['#ffb21e', '#ff8a12', '#ffcf3d', '#f26b0f', '#ffe08a'][(Math.random() * 5) | 0],
  });
  const pState = Array.from({ length: PETALS }, () => newPetal(true));
  pState.forEach((p, i) => petals.setColorAt(i, col.set(p.c)));
  scene.add(petals);

  // ---------- golden dust ----------
  const DUST = window.innerWidth < 700 ? 450 : 900;
  const dPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dPos[i * 3] = (Math.random() - 0.5) * 14; dPos[i * 3 + 1] = (Math.random() - 0.5) * 10; dPos[i * 3 + 2] = 0.3 + Math.random() * 20;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.05, map: radialTex('#fff1c4'), transparent: true,
    opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  dust.renderOrder = 4;
  scene.add(dust);

  // ---------- camera ----------
  const state = { p: 0, mx: 0, my: 0, smx: 0, smy: 0 };
  let D = 15, zEnd = 4, startY = 0, tanH = 0.3;

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const want = camera.aspect > 0.95 ? 'wide' : 'portrait';
    if (!cur || cur.name !== want) build(want);
    camera.fov = camera.aspect > 0.95 ? 30 : 36;
    tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix();
    D = Math.min(PLANE_H / (2 * tanH), cur.planeW / (2 * tanH * camera.aspect)) * 0.93;
    startY = PLANE_H * (camera.aspect < 0.95 ? 0.15 : 0.13);
    D *= camera.aspect < 0.95 ? 1.06 : 1.07;
    // final framing: the whole card fits on screen with a small margin
    const margin = camera.aspect < 0.95 ? 1.1 : 1.22;
    const dEnd = Math.max(cur.ch / (2 * tanH), cur.cw / (2 * tanH * camera.aspect)) * margin;
    zEnd = CARD_Z + dEnd;
    cur.sky.scale.setScalar(((D - SKY_Z) / D) * 1.25);
    cur.sky.position.y = 1.2;
  }

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const lerp = (a, b, t) => a + (b - a) * t;

  let last = performance.now(), running = true;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!cur || !running) return;
    const p = state.p, d = cur.door;
    state.smx = lerp(state.smx, state.mx, 0.05);
    state.smy = lerp(state.smy, state.my, 0.05);

    const a = ease(seg(p, 0.05, 0.86));
    const z = lerp(D, zEnd, a);
    const tx = cur.card.position.x, ty = cur.card.position.y;
    const cx = lerp(0, tx, a), cy = lerp(startY, ty, a);
    const sway = 1 - seg(p, 0.7, 0.86);
    camera.position.set(cx + state.smx * 0.35 * sway, cy + 0.12 * Math.sin(now / 2400) * sway - state.smy * 0.2 * sway, z);
    camera.lookAt(cx + state.smx * 0.1 * sway, cy - state.smy * 0.06 * sway, z - 10);

    // doors: a sliver of light first, then they swing wide
    const crack = seg(p, 0.34, 0.42), o = ease(seg(p, 0.42, 0.68));
    cur.hingeL.rotation.y = crack * 0.06 + o * 1.62;
    cur.hingeR.rotation.y = -(crack * 0.06 + o * 1.62);
    cur.glow.material.opacity = crack * 0.3 * (1 - o) + o * 0.12 * (1 - seg(p, 0.7, 0.86));
    cur.halo.material.opacity = 0.35 + 0.15 * Math.sin(now / 900);
    inside.intensity = (crack * 0.3 + o) * 14;

    for (let i = 0; i < PETALS; i++) {
      const s = pState[i];
      s.y -= s.vy * dt; s.sw += dt * s.sp; s.rx += dt * s.vr; s.ry += dt * s.vr * 0.7;
      if (s.y < -6.5 || s.z > camera.position.z + 0.5) {
        Object.assign(s, newPetal(false));
        s.z = Math.max(0.3, camera.position.z - 1 - Math.random() * 18);
        petals.setColorAt(i, col.set(s.c)); petals.instanceColor.needsUpdate = true;
      }
      tmp.position.set(s.x + Math.sin(s.sw) * 0.35 + d.cx * a, s.y + d.cy * a, s.z);
      tmp.rotation.set(s.rx, s.ry, s.sw);
      tmp.updateMatrix();
      petals.setMatrixAt(i, tmp.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
    dust.position.y = Math.sin(now / 5000) * 0.15;

    renderer.render(scene, camera);
  }
  const tmp = new THREE.Object3D();

  const v = new THREE.Vector3();
  function cardRect() {
    if (!cur) return null;
    const { card, cw, ch } = cur;
    const pts = [[-cw / 2, ch / 2], [cw / 2, -ch / 2]].map(([x, y]) => {
      v.set(card.position.x + x, card.position.y + y, card.position.z).project(camera);
      return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
    });
    return { x: pts[0][0], y: pts[0][1], w: pts[1][0] - pts[0][0], h: pts[1][1] - pts[0][1] };
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    state.mx = (e.clientX / innerWidth) * 2 - 1; state.my = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  resize();
  renderer.setAnimationLoop(frame);
  if (import.meta.env.DEV) window.__dbg = { scene, renderer, camera, cur: () => cur };
  return {
    setProgress: (p) => { state.p = p; },
    tilt: (x, y) => { state.mx = x; state.my = y; },
    setCard: (canvasEl) => { cardTex.dispose(); cardTex.image = canvasEl; cardTex.needsUpdate = true; },
    cardRect,
    pause: (b) => { running = !b; },
    warm: () => renderer.compile(scene, camera),
  };
}

function radialTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  if (outer) { r.addColorStop(0, inner); r.addColorStop(1, outer); }
  else { r.addColorStop(0, inner); r.addColorStop(0.35, inner + 'aa'); r.addColorStop(1, inner + '00'); }
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function petalTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 44;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(24, 22, 2, 32, 22, 32);
  r.addColorStop(0, '#ffffff'); r.addColorStop(0.6, '#f4f4f4'); r.addColorStop(1, '#bdbdbd');
  g.fillStyle = r;
  g.beginPath(); g.moveTo(2, 22);
  g.bezierCurveTo(10, 0, 50, 0, 62, 20); g.bezierCurveTo(52, 42, 12, 44, 2, 22); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(6, 22); g.lineTo(58, 8 + i * 7); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
