// Draws the closed invitation cover (a maroon gatefold card with gold work) once to a canvas.
// The same canvas is the 3D card's texture in the doorway and the face of the HTML gatefold,
// so the hand-off from WebGL to HTML is invisible.
const W = 840, H = 1200; // 0.7 aspect, matches CARD_ASPECT

const img = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

export async function drawCover() {
  await Promise.all([
    document.fonts.load('80px "Rozha One"', 'भूमिपूजन'),
    document.fonts.load('30px "Tiro Devanagari Marathi"', 'सस्नेह निमंत्रण'),
  ]).catch(() => {});
  const [corner, kalash, divider, toran] = await Promise.all(['/assets/corner.webp', '/assets/kalash.webp', '/assets/divider.webp', '/assets/toran.webp'].map(img));

  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');

  // velvet maroon with a soft centre light
  const bg = g.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H / 2, H * 0.75);
  bg.addColorStop(0, '#8e1b27'); bg.addColorStop(0.55, '#5d0d18'); bg.addColorStop(1, '#2f050b');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // faint damask dots
  g.fillStyle = 'rgba(255,210,140,0.05)';
  for (let y = 30; y < H; y += 46) for (let x = (y / 46) % 2 ? 23 : 0; x < W; x += 46) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }

  const gold = g.createLinearGradient(0, 0, W, H);
  gold.addColorStop(0, '#fbe3a1'); gold.addColorStop(0.35, '#d7a548'); gold.addColorStop(0.6, '#fff0c2'); gold.addColorStop(1, '#b88330');
  // double gold border
  g.strokeStyle = gold; g.lineWidth = 6; g.strokeRect(26, 26, W - 52, H - 52);
  g.lineWidth = 2; g.strokeRect(44, 44, W - 88, H - 88);

  // corners
  if (corner) {
    const s = 230;
    const put = (sx, sy, x, y) => { g.save(); g.translate(x, y); g.scale(sx, sy); g.drawImage(corner, 0, 0, s, s); g.restore(); };
    put(1, 1, 34, 34); put(-1, 1, W - 34, 34); put(1, -1, 34, H - 34); put(-1, -1, W - 34, H - 34);
  }

  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f6d58e';
  g.font = '30px "Tiro Devanagari Marathi"';
  g.fillText('॥ श्री गणेशाय नमः ॥', W / 2, 250);

  // kalash in a halo
  const halo = g.createRadialGradient(W / 2, 470, 10, W / 2, 470, 260);
  halo.addColorStop(0, 'rgba(255,215,130,0.55)'); halo.addColorStop(1, 'rgba(255,215,130,0)');
  g.fillStyle = halo; g.fillRect(0, 200, W, 560);
  if (kalash) g.drawImage(kalash, W / 2 - 135, 290, 270, 371);

  g.fillStyle = gold;
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
  g.font = '118px "Rozha One"';
  g.fillText('भूमिपूजन', W / 2, 740);
  g.font = '54px "Rozha One"';
  g.fillText('सोहळा', W / 2, 832);
  g.shadowColor = 'transparent';
  if (divider) g.drawImage(divider, W / 2 - 200, 870, 400, 67);
  g.fillStyle = '#f6dca4';
  g.font = '40px "Tiro Devanagari Marathi"';
  g.fillText('सस्नेह निमंत्रण', W / 2, 975);
  g.font = '26px "Tiro Devanagari Marathi"';
  g.fillStyle = 'rgba(246,220,164,.8)';
  g.fillText('केअरिंग हँड्स परिवार', W / 2, 1025);

  if (toran) { g.drawImage(toran, 30, 22, W - 60, (W - 60) * 460 / 1800); }

  // gatefold seam
  g.strokeStyle = 'rgba(20,0,4,.55)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(W / 2, 30); g.lineTo(W / 2, H - 30); g.stroke();
  g.strokeStyle = 'rgba(255,220,160,.18)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(W / 2 + 2, 30); g.lineTo(W / 2 + 2, H - 30); g.stroke();
  return c;
}
