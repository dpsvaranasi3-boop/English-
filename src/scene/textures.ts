import * as THREE from 'three';

/** Procedural canvas textures — no external assets needed. */

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cached: Record<string, THREE.Texture> = {};

export function woodFloorTexture(): THREE.Texture {
  if (cached.floor) return cached.floor;
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let y = 0; y < 512; y += plankH) {
    const shade = 0.85 + Math.random() * 0.3;
    ctx.fillStyle = `rgb(${Math.floor(122 * shade)},${Math.floor(86 * shade)},${Math.floor(54 * shade)})`;
    ctx.fillRect(0, y, 512, plankH - 2);
    // grain
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(60,38,20,${0.05 + Math.random() * 0.12})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const gy = y + Math.random() * plankH;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(140, gy + (Math.random() * 6 - 3), 320, gy + (Math.random() * 6 - 3), 512, gy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,25,12,0.55)';
    ctx.fillRect(0, y + plankH - 2, 512, 2);
    // plank joints
    const joints = 2 + Math.floor(Math.random() * 2);
    for (let j = 0; j < joints; j++) {
      const jx = Math.floor(Math.random() * 512);
      ctx.fillRect(jx, y, 2, plankH - 2);
    }
  }
  cached.floor = toTexture(canvas, 5, 6);
  return cached.floor;
}

export function wallTexture(): THREE.Texture {
  if (cached.wall) return cached.wall;
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#e9e0cd';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const v = Math.random();
    ctx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(120,100,70,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  // subtle lower wainscot band drawn separately in geometry; keep plain
  cached.wall = toTexture(canvas, 4, 2);
  return cached.wall;
}

export function blackboardTexture(title = 'CLASS X · ENGLISH'): THREE.Texture {
  const key = `board-${title}`;
  if (cached[key]) return cached[key];
  const { canvas, ctx } = makeCanvas(1024, 384);
  ctx.fillStyle = '#1f3b30';
  ctx.fillRect(0, 0, 1024, 384);
  // chalk dust
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 384, 2, 2);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.textAlign = 'center';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText(title, 512, 120);
  ctx.font = 'italic 44px Georgia, serif';
  ctx.fillText('First Flight  ·  Footprints Without Feet', 512, 210);
  ctx.font = '32px Georgia, serif';
  ctx.fillText('“Success is not final, failure is not fatal: it is the courage to continue that counts.”', 512, 300);
  // chalk tray line
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 988, 348);
  // chalk stick smudges
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(80, 330, 120, 10);
  cached[key] = toTexture(canvas, 1, 1);
  return cached[key];
}

export function posterTexture(kind: 'words' | 'quote' | 'grammar'): THREE.Texture {
  const key = `poster-${kind}`;
  if (cached[key]) return cached[key];
  const { canvas, ctx } = makeCanvas(512, 640);
  // border
  ctx.fillStyle = kind === 'quote' ? '#12213f' : '#fdfbf5';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#c99a3b';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.textAlign = 'center';
  if (kind === 'words') {
    ctx.fillStyle = '#0f1730';
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('WORDS', 256, 180);
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('ARE', 256, 300);
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('POWER', 256, 420);
    ctx.font = 'italic 36px Georgia, serif';
    ctx.fillStyle = '#a97e2c';
    ctx.fillText('— read · write · speak', 256, 540);
  } else if (kind === 'quote') {
    ctx.fillStyle = '#fdfbf5';
    ctx.font = 'italic 44px Georgia, serif';
    const lines = ['“The limits of my', 'language mean the', 'limits of my world.”'];
    lines.forEach((l, i) => ctx.fillText(l, 256, 200 + i * 70));
    ctx.font = '28px Georgia, serif';
    ctx.fillStyle = '#e8c977';
    ctx.fillText('— Ludwig Wittgenstein', 256, 500);
  } else {
    ctx.fillStyle = '#8e1f2f';
    ctx.font = 'bold 78px Georgia, serif';
    ctx.fillText('GRAMMAR', 256, 170);
    ctx.font = '34px Georgia, serif';
    ctx.fillStyle = '#0f1730';
    ['Tenses · Modals', 'Subject–Verb Concord', 'Reported Speech', 'Determiners'].forEach((l, i) =>
      ctx.fillText(l, 256, 280 + i * 62),
    );
  }
  cached[key] = toTexture(canvas, 1, 1);
  return cached[key];
}

export function clockTexture(): THREE.Texture {
  if (cached.clock) return cached.clock;
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#fdfbf5';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1f26';
  ctx.lineWidth = 8;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 96 : 104;
    ctx.strokeStyle = '#1c1f26';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    ctx.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114);
    ctx.stroke();
  }
  ctx.fillStyle = '#1c1f26';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', 128, 48);
  ctx.fillText('3', 222, 138);
  ctx.fillText('6', 128, 232);
  ctx.fillText('9', 34, 138);
  cached.clock = toTexture(canvas, 1, 1);
  return cached.clock;
}

export function skyTexture(): THREE.Texture {
  if (cached.sky) return cached.sky;
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#8ec5ff');
  grad.addColorStop(0.55, '#cfe6ff');
  grad.addColorStop(1, '#fff6df');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // soft clouds
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * 512;
    const y = 60 + Math.random() * 260;
    const r = 30 + Math.random() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  cached.sky = toTexture(canvas, 1, 1);
  return cached.sky;
}

export function disposeTextures() {
  Object.values(cached).forEach((t) => t.dispose());
  cached = {};
}
