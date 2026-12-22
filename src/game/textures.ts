import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodFloorTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#311f16';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankH = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const tone = i % 2 === 0 ? 4 : -4;
    ctx.fillStyle = `rgb(${54 + tone}, ${34 + tone}, ${24 + tone})`;
    ctx.fillRect(0, y + 2, 512, plankH - 3);

    // Richer wood grain lines + knots
    ctx.strokeStyle = 'rgba(20, 10, 6, 0.34)';
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 16; g++) {
      const gy = y + 5 + ((g * 7.5) % (plankH - 9));
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 4, 340, gy - ((g % 2) * 3), 512, gy);
      ctx.stroke();
    }

    // Subtle specular sheen highlight
    ctx.fillStyle = 'rgba(255, 225, 195, 0.035)';
    ctx.fillRect(0, y + 3, 512, 6);

    // Joint seam
    const seamX = ((i * 197 + 90) % 420) + 45;
    ctx.fillStyle = '#120a07';
    ctx.fillRect(seamX, y, 3, plankH);
    ctx.fillRect(0, y, 512, 2);
  }
  return finalizeTexture(canvas, 9, 9, anisotropy, true);
}

export function createWoodBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 512 / 8;
  for (let i = 0; i < 8; i++) {
    const y = i * plankH;
    ctx.fillStyle = '#1f1f1f';
    ctx.fillRect(0, y, 512, 3);
    const seamX = ((i * 197 + 90) % 420) + 45;
    ctx.fillRect(seamX, y, 3, plankH);
    ctx.strokeStyle = 'rgba(60,60,60,0.45)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 12; g++) {
      const gy = y + 6 + g * 4.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(512, gy);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, 9, 9, anisotropy, false);
}

export function createWallpaperTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#2a2220');
  grad.addColorStop(0.5, '#332926');
  grad.addColorStop(1, '#231b1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Victorian vertical stripe + subtle damask motif
  ctx.fillStyle = 'rgba(20, 14, 13, 0.42)';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 20, 512);
  }

  ctx.strokeStyle = 'rgba(130, 102, 88, 0.16)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 512; x += 64) {
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.quadraticCurveTo(x + 14, y, x, y + 16);
      ctx.quadraticCurveTo(x - 14, y, x, y - 16);
      ctx.stroke();
    }
  }

  // Aged grime spots
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(12, 9, 9, ${0.05 + (i % 4) * 0.025})`;
    ctx.beginPath();
    ctx.arc((i * 119) % 512, (i * 183) % 512, 10 + (i % 6) * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, 5, 2, anisotropy, true);
}

export function createTileTexture(
  baseHex = '#2c3135',
  groutHex = '#191c1e',
  repeat = 5,
  anisotropy = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, 512, 512);
  const size = 128;
  for (let y = 0; y < 512; y += size) {
    for (let x = 0; x < 512; x += size) {
      ctx.fillStyle = baseHex;
      ctx.fillRect(x + 3, y + 3, size - 6, size - 6);
      // Marble veining
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 20);
      ctx.quadraticCurveTo(x + 64, y + 54, x + 110, y + 102);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, repeat, repeat, anisotropy, true);
}

export function createRugTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#47151b';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#9b7b43';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 468);
  ctx.strokeStyle = '#250b0e';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 428, 428);

  // Ornamental central medallion
  ctx.strokeStyle = 'rgba(201, 165, 98, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(256, 256, 110, 78, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(256, 256, 62, 44, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Corner ornaments
  for (const [cx, cy] of [
    [76, 76],
    [436, 76],
    [76, 436],
    [436, 436],
  ]) {
    ctx.fillStyle = 'rgba(182, 141, 64, 0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createWindowMoonTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 384);
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#101d2e');
  grad.addColorStop(0.55, '#1d324d');
  grad.addColorStop(1, '#0c1420');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Pale moon halo
  const moon = ctx.createRadialGradient(170, 95, 10, 170, 95, 95);
  moon.addColorStop(0, 'rgba(215, 232, 255, 0.85)');
  moon.addColorStop(0.25, 'rgba(145, 182, 230, 0.35)');
  moon.addColorStop(1, 'rgba(25, 45, 75, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, 256, 384);

  // Mullion grid
  ctx.fillStyle = '#181210';
  ctx.fillRect(122, 0, 12, 384);
  ctx.fillRect(0, 124, 256, 10);
  ctx.fillRect(0, 252, 256, 10);
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createWeddingPortraitTexture(
  anisotropy = 4,
  eerieNewVersion = false,
  secretCodeText?: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);
  const bg = ctx.createRadialGradient(256, 260, 40, 256, 320, 420);
  if (eerieNewVersion) {
    bg.addColorStop(0, '#36161a');
    bg.addColorStop(1, '#12080a');
  } else {
    bg.addColorStop(0, '#3b2e26');
    bg.addColorStop(1, '#17110e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);

  // Soft studio vignette frame
  ctx.strokeStyle = 'rgba(212, 163, 106, 0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 604);

  // Groom shoulders, suit jacket, crisp white shirt V & tie
  ctx.fillStyle = '#14151a';
  ctx.beginPath();
  ctx.moveTo(116, 592);
  ctx.lineTo(126, 326);
  ctx.quadraticCurveTo(192, 294, 258, 326);
  ctx.lineTo(266, 592);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e7e2d9';
  ctx.beginPath();
  ctx.moveTo(172, 314);
  ctx.lineTo(212, 314);
  ctx.lineTo(192, 396);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#25262e';
  ctx.fillRect(189, 324, 6, 58);

  // Groom head & hair
  ctx.fillStyle = '#28201d';
  ctx.beginPath();
  ctx.ellipse(192, 236, 46, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#151518';
  ctx.beginPath();
  ctx.ellipse(192, 198, 46, 26, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Bride flowing gown & lace shading
  const gownGrad = ctx.createLinearGradient(240, 316, 410, 590);
  if (eerieNewVersion) {
    gownGrad.addColorStop(0, '#a30f18');
    gownGrad.addColorStop(1, '#4c0509');
  } else {
    gownGrad.addColorStop(0, '#efe7da');
    gownGrad.addColorStop(1, '#bfb3a1');
  }
  ctx.fillStyle = gownGrad;
  ctx.beginPath();
  ctx.moveTo(270, 322);
  ctx.lineTo(380, 322);
  ctx.lineTo(422, 592);
  ctx.lineTo(234, 592);
  ctx.closePath();
  ctx.fill();

  // Bride subtle veil behind head & head oval
  ctx.fillStyle = eerieNewVersion ? 'rgba(130, 15, 22, 0.42)' : 'rgba(240, 234, 224, 0.32)';
  ctx.beginPath();
  ctx.ellipse(324, 274, 66, 98, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = eerieNewVersion ? '#c9b0a6' : '#ddd0c2';
  ctx.beginPath();
  ctx.ellipse(324, 254, 42, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181314';
  ctx.beginPath();
  ctx.ellipse(324, 218, 44, 26, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Small bridal bouquet
  ctx.fillStyle = eerieNewVersion ? '#5c0a12' : '#d998a4';
  for (let b = 0; b < 5; b++) {
    ctx.beginPath();
    ctx.arc(286 + (b % 3) * 14, 440 + Math.floor(b / 3) * 12, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (eerieNewVersion) {
    ctx.fillStyle = '#e5cfc5';
    ctx.beginPath();
    ctx.ellipse(192, 236, 34, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(324, 252, 32, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141418';
    ctx.fillRect(160, 184, 64, 28);
    ctx.fillStyle = '#1f1616';
    ctx.fillRect(176, 228, 8, 8);
    ctx.fillRect(200, 228, 8, 8);

    ctx.fillStyle = '#141112';
    ctx.fillRect(292, 200, 64, 28);
    ctx.fillStyle = '#d61c1c';
    ctx.fillRect(308, 244, 8, 8);
    ctx.fillRect(332, 244, 8, 8);

    ctx.fillStyle = '#d8bfb5';
    ctx.beginPath();
    ctx.arc(256, 436, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2d9c2';
    ctx.font = 'bold 30px serif';
    ctx.textAlign = 'center';
    ctx.fillText('MÃI MÃI BÊN NHAU', 256, 616);
  } else if (secretCodeText) {
    ctx.fillStyle = 'rgba(15, 11, 10, 0.78)';
    ctx.fillRect(84, 496, 344, 92);
    ctx.strokeStyle = '#d4a36a';
    ctx.lineWidth = 4;
    ctx.strokeRect(84, 496, 344, 92);
    ctx.fillStyle = '#f5d799';
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(secretCodeText, 256, 560);
  } else {
    ctx.strokeStyle = 'rgba(155, 16, 22, 0.78)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(150, 190);
    ctx.lineTo(236, 296);
    ctx.moveTo(230, 192);
    ctx.lineTo(156, 290);
    ctx.stroke();
  }

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createCalendarTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#e8dfd1';
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = '#7a1920';
  ctx.fillRect(0, 0, 256, 56);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KỶ NIỆM CƯỚI', 128, 36);

  ctx.fillStyle = '#2a2420';
  ctx.font = '18px monospace';
  for (let i = 0; i < 15; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = 36 + col * 45;
    const y = 105 + row * 62;
    ctx.fillText(String(i + 1), x, y);
    if (i === 0 || i === 6 || i === 11) {
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = i === 0 ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(x, y - 6, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createMirrorTexture(cleared: boolean, anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (!cleared) {
    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 280);
    grad.addColorStop(0, '#96a6ab');
    grad.addColorStop(1, '#58676c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc((i * 89) % 512, (i * 137) % 512, 36 + (i % 4) * 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#3a4a4e');
    grad.addColorStop(0.5, '#667a80');
    grad.addColorStop(1, '#2f3d42');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#a8121c';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('Anh còn nhớ chúng ta', 256, 170);
    ctx.fillText('đã hạnh phúc bao nhiêu lần?', 256, 212);

    const drawHeart = (cx: number, cy: number) => {
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(cx, cy + 28);
      ctx.bezierCurveTo(cx - 42, cy - 8, cx - 28, cy - 42, cx, cy - 16);
      ctx.bezierCurveTo(cx + 28, cy - 42, cx + 42, cy - 8, cx, cy + 28);
      ctx.fill();
    };
    drawHeart(196, 330);
    drawHeart(316, 330);
  }
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createClockFaceTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#e7ddc9';
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#332418';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.fillStyle = '#201812';
  ctx.font = 'bold 34px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const ang = ((h - 3) * Math.PI) / 6;
    const x = 256 + Math.cos(ang) * 190;
    const y = 256 + Math.sin(ang) * 190;
    ctx.fillText(String(h), x, y);
  }
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createDressLaceTexture(
  stainIntensity: number,
  anisotropy = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#efe9df';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(215, 206, 194, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 28) {
    for (let x = 0; x < 512; x += 28) {
      ctx.beginPath();
      ctx.arc(x + 14, y + 14, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (stainIntensity > 0) {
    const drops = Math.floor(20 + stainIntensity * 65);
    for (let i = 0; i < drops; i++) {
      const cx = (i * 173 + 39) % 512;
      const cy = 200 + ((i * 227) % 312);
      const r = 16 + (i % 5) * (10 + stainIntensity * 14);
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      grad.addColorStop(0, `rgba(128, 8, 16, ${0.42 * stainIntensity})`);
      grad.addColorStop(1, 'rgba(90, 4, 10, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, 2, 2, anisotropy, true);
}

export function createConcreteTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#1f1e20';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 2.5;
    const v = 18 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgba(${v},${v},${v + 2},0.35)`;
    ctx.fillRect(x, y, r, r);
  }

  // Damp water streaks & dark mold patches
  for (let s = 0; s < 14; s++) {
    const sx = Math.random() * size;
    const sy = Math.random() * size * 0.4;
    const grad = ctx.createLinearGradient(sx, sy, sx, sy + 180);
    grad.addColorStop(0, 'rgba(8, 10, 8, 0.48)');
    grad.addColorStop(1, 'rgba(8, 10, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(sx - 12, sy, 24 + Math.random() * 20, 180);
  }

  ctx.strokeStyle = 'rgba(10, 10, 12, 0.65)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 6; c++) {
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let k = 0; k < 7; k++) {
      cx += (Math.random() - 0.5) * 48;
      cy += Math.random() * 40;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  return finalizeTexture(canvas, 2, 2, anisotropy, true);
}

export function createTornPhotoTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 384);

  // Dark aged photo backing
  ctx.fillStyle = '#0e0c0b';
  ctx.fillRect(0, 0, 512, 384);

  // Left half of torn wedding photo
  ctx.save();
  ctx.translate(42, 48);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#d8ccb9';
  ctx.fillRect(0, 0, 185, 250);
  ctx.fillStyle = '#2b2421';
  ctx.fillRect(14, 14, 155, 218);
  // Bride silhouette
  ctx.fillStyle = '#e7dfd3';
  ctx.beginPath();
  ctx.arc(105, 92, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(105, 118);
  ctx.lineTo(68, 224);
  ctx.lineTo(142, 224);
  ctx.closePath();
  ctx.fill();
  // Jagged white rip edge on right
  ctx.fillStyle = '#ebe3d5';
  ctx.beginPath();
  ctx.moveTo(185, 0);
  for (let y = 0; y <= 250; y += 16) {
    ctx.lineTo(176 + ((y * 7) % 14), y);
  }
  ctx.lineTo(185, 250);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right torn scrap lying tilted nearby
  ctx.save();
  ctx.translate(275, 76);
  ctx.rotate(0.22);
  ctx.fillStyle = '#d4c8b4';
  ctx.fillRect(0, 0, 175, 240);
  ctx.fillStyle = '#241e1c';
  ctx.fillRect(10, 14, 150, 212);
  // Groom silhouette torn across face
  ctx.fillStyle = '#141418';
  ctx.beginPath();
  ctx.arc(68, 86, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(42, 110, 54, 114);
  // Jagged white tear along left
  ctx.fillStyle = '#e5dccb';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let y = 0; y <= 240; y += 16) {
    ctx.lineTo(10 - ((y * 5) % 12), y);
  }
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  // Dried blood smudge
  ctx.fillStyle = 'rgba(110, 12, 16, 0.52)';
  ctx.beginPath();
  ctx.arc(46, 142, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createHospitalNoticeTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);

  ctx.fillStyle = '#dcd0b8';
  ctx.fillRect(0, 0, 512, 640);

  // Paper aging & water/tear stains
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = 'rgba(120, 96, 68, 0.14)';
    ctx.beginPath();
    ctx.arc(80 + i * 70, 180 + (i % 3) * 140, 42 + (i % 2) * 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#3b332b';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 468, 596);

  ctx.fillStyle = '#221d18';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BỆNH VIỆN PHỤ SẢN', 256, 72);

  ctx.font = 'bold 26px serif';
  ctx.fillStyle = '#6f1419';
  ctx.fillText('GIẤY BÁO TỬ / MẤT CON', 256, 122);

  ctx.strokeStyle = '#6f1419';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 142);
  ctx.lineTo(448, 142);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#26201a';
  ctx.font = '19px serif';
  const lines = [
    'Sản phụ: Người vợ',
    'Tình trạng: Thai nhi ngừng phát triển',
    'Kết luận: Không thể giữ được con.',
    '',
    'Gia đình đã được thông báo trực tiếp.',
    'Khuyến nghị theo dõi tâm lý sản phụ',
    'tránh kích động sau mất mát lớn.',
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 48, 200 + idx * 42);
  });

  // Red hospital stamp
  ctx.save();
  ctx.translate(362, 515);
  ctx.rotate(-0.22);
  ctx.strokeStyle = 'rgba(150, 22, 26, 0.78)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(150, 22, 26, 0.78)';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐÃ XÁC NHẬN', 0, 6);
  ctx.restore();

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#111a12';
  ctx.fillRect(0, 0, 512, 512);

  // Organic damp earth / moss patches
  for (let p = 0; p < 48; p++) {
    const px = (p * 173 + 29) % 512;
    const py = (p * 269 + 53) % 512;
    const pr = 22 + (p % 5) * 14;
    const grad = ctx.createRadialGradient(px, py, 2, px, py, pr);
    grad.addColorStop(0, p % 2 === 0 ? 'rgba(18, 30, 18, 0.55)' : 'rgba(22, 20, 14, 0.45)');
    grad.addColorStop(1, 'rgba(17, 26, 18, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 6200; i++) {
    const x = (i * 197 + 11) % 512;
    const y = (i * 313 + 37) % 512;
    ctx.fillStyle =
      i % 4 === 0 ? '#1b2b18' : i % 4 === 1 ? '#0c140d' : i % 4 === 2 ? '#233520' : '#182216';
    ctx.fillRect(x, y, 2, 5 + (i % 4));
  }
  return finalizeTexture(canvas, 7, 7, anisotropy, true);
}

export function createGravelTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#201f20';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5400; i++) {
    const x = (i * 149 + 7) % 512;
    const y = (i * 271 + 19) % 512;
    const sz = 2 + (i % 3);
    ctx.fillStyle = 'rgba(8, 8, 9, 0.48)';
    ctx.fillRect(x + 1, y + 1, sz, sz);
    ctx.fillStyle =
      i % 4 === 0 ? '#373536' : i % 4 === 1 ? '#1a1919' : i % 4 === 2 ? '#45403d' : '#2d2b2a';
    ctx.fillRect(x, y, sz, sz);
  }
  return finalizeTexture(canvas, 4, 8, anisotropy, true);
}

export function createShedTimelinePhotoTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#d9ccb2';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#3a2b1f';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 360);

  ctx.fillStyle = '#2a1d15';
  ctx.font = 'bold 24px serif';
  ctx.textAlign = 'center';
  ctx.fillText('NHỮNG NGÀY HẠNH PHÚC', 256, 54);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#5c4636';
  ctx.fillText('Thứ tự kỷ vật trong cuộc sống của hai vợ chồng', 256, 82);

  const items = [
    { num: '1', label: 'HOA', color: '#be4b5c', desc: 'Ngày đầu gặp' },
    { num: '2', label: 'NHẪN', color: '#c49635', desc: 'Lời hẹn ước' },
    { num: '3', label: 'TRÁI TIM', color: '#a31c24', desc: 'Mái ấm yêu thương' },
    { num: '4', label: 'NÔI EM BÉ', color: '#456a88', desc: 'Đón con chào đời' },
  ];
  items.forEach((it, idx) => {
    const cx = 74 + idx * 120;
    ctx.fillStyle = '#efe5d2';
    ctx.fillRect(cx - 48, 114, 96, 210);
    ctx.strokeStyle = '#8b7256';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 48, 114, 96, 210);

    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.arc(cx, 180, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff8ec';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(it.num, cx, 188);

    ctx.fillStyle = '#241a13';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(it.label, cx, 245);
    ctx.fillStyle = '#5b493c';
    ctx.font = '12px serif';
    ctx.fillText(it.desc, cx, 272);
  });

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createWallpaperBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical wainscot & damask relief
  ctx.fillStyle = '#525252';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 20, 512);
  }
  ctx.strokeStyle = '#ababab';
  ctx.lineWidth = 2.5;
  for (let x = 32; x < 512; x += 64) {
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.quadraticCurveTo(x + 14, y, x, y + 16);
      ctx.quadraticCurveTo(x - 14, y, x, y - 16);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, 5, 2, anisotropy, false);
}

export function createRoadAsphaltTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#14171c';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tire tracks & rain-slick sheen
  const trackGradL = ctx.createLinearGradient(110, 0, 220, 0);
  trackGradL.addColorStop(0, 'rgba(10, 12, 16, 0)');
  trackGradL.addColorStop(0.5, 'rgba(8, 10, 14, 0.55)');
  trackGradL.addColorStop(1, 'rgba(10, 12, 16, 0)');
  ctx.fillStyle = trackGradL;
  ctx.fillRect(110, 0, 110, 512);

  const trackGradR = ctx.createLinearGradient(292, 0, 402, 0);
  trackGradR.addColorStop(0, 'rgba(10, 12, 16, 0)');
  trackGradR.addColorStop(0.5, 'rgba(8, 10, 14, 0.55)');
  trackGradR.addColorStop(1, 'rgba(10, 12, 16, 0)');
  ctx.fillStyle = trackGradR;
  ctx.fillRect(292, 0, 110, 512);

  // Aggregate mineral grit
  for (let i = 0; i < 6500; i++) {
    const x = (i * 193 + 17) % 512;
    const y = (i * 331 + 41) % 512;
    const v = 22 + (i % 18);
    ctx.fillStyle = `rgba(${v}, ${v + 3}, ${v + 8}, 0.42)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Faded edge curbs & center dashed yellow line
  ctx.fillStyle = 'rgba(175, 180, 190, 0.22)';
  ctx.fillRect(14, 0, 7, 512);
  ctx.fillRect(491, 0, 7, 512);

  ctx.fillStyle = 'rgba(205, 162, 68, 0.48)';
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(252, y, 8, 66);
  }

  return finalizeTexture(canvas, 1, 14, anisotropy, true);
}

export function createRoadRoughnessBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, 512, 512);

  // Smooth rain puddles (dark = low roughness / mirror-like)
  for (let i = 0; i < 16; i++) {
    const px = (i * 157 + 60) % 440 + 36;
    const py = (i * 223 + 30) % 460 + 26;
    const pr = 36 + (i % 5) * 16;
    const g = ctx.createRadialGradient(px, py, 6, px, py, pr);
    g.addColorStop(0, '#1e1e1e');
    g.addColorStop(0.65, '#353535');
    g.addColorStop(1, 'rgba(154, 154, 154, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, 1, 14, anisotropy, false);
}

export function createSidingFacadeTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 12;
  const h = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const y = i * h;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#252830');
    g.addColorStop(0.85, '#191c22');
    g.addColorStop(1, '#0d0f13');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 512, h);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, y + h - 3, 512, 3);
  }
  return finalizeTexture(canvas, 6, 4, anisotropy, true);
}

export function createCarDashTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = '#070a0f';
  ctx.fillRect(0, 0, 512, 192);

  const drawDial = (cx: number, cy: number, r: number, needleAng: number, color: string, label: string) => {
    ctx.strokeStyle = 'rgba(140, 195, 255, 0.48)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    for (let t = 0; t <= 8; t++) {
      const a = Math.PI * 0.75 + (t / 8) * Math.PI * 1.5;
      ctx.strokeStyle = t >= 7 ? '#ef4444' : '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
      ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
      ctx.stroke();
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAng) * (r - 14), cy + Math.sin(needleAng) * (r - 14));
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 28);
  };

  drawDial(142, 98, 66, Math.PI * 1.28, '#38bdf8', 'KM/H');
  drawDial(370, 98, 66, Math.PI * 1.15, '#fb923c', 'RPM');

  // Center digital info strip
  ctx.fillStyle = '#0e1726';
  ctx.fillRect(224, 54, 64, 86);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(224, 54, 64, 86);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('11:32', 256, 86);
  ctx.fillStyle = '#a3e635';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('D', 256, 118);

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createCarPhoneScreenTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 448);
  const bg = ctx.createLinearGradient(0, 0, 0, 448);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#1e1b2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 448);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('11:32', 128, 78);

  ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
  ctx.fillRect(18, 120, 220, 178);
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 120, 220, 178);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fca5a5';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Vợ yêu', 32, 152);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('11:32 PM', 170, 152);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '15px sans-serif';
  ctx.fillText('Anh sắp về chưa?', 32, 190);
  ctx.fillText('Em đợi anh cả ngày rồi.', 32, 220);
  ctx.fillText('Nhớ lái xe cẩn thận nhé.', 32, 250);
  ctx.fillStyle = '#fb7185';
  ctx.fillText('Em yêu anh ❤️', 32, 278);

  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createTileBumpTexture(repeat = 5, anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(0, 0, 512, 512);
  const size = 128;
  for (let y = 0; y < 512; y += size) {
    for (let x = 0; x < 512; x += size) {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
      ctx.strokeStyle = 'rgba(155, 155, 155, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 5, y + 5, size - 10, size - 10);
    }
  }
  return finalizeTexture(canvas, repeat, repeat, anisotropy, false);
}

export function createConcreteBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 199 + 13) % 512;
    const y = (i * 277 + 29) % 512;
    const v = 50 + (i % 90);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeTexture(canvas, 2, 2, anisotropy, false);
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 250, 238, 1)');
  grad.addColorStop(0.22, 'rgba(255, 214, 150, 0.72)');
  grad.addColorStop(0.55, 'rgba(255, 165, 85, 0.22)');
  grad.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMarbleTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd9d2';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 95, 102, 0.26)' : 'rgba(135, 130, 124, 0.16)';
    ctx.lineWidth = 1.2 + (i % 3) * 0.9;
    ctx.beginPath();
    let x = ((i * 89) % 512);
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += Math.sin(i * 1.7 + s * 0.9) * 32 + 12;
      y += 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return finalizeTexture(canvas, 2, 2, anisotropy, true);
}

export function createFurnitureWoodTexture(anisotropy = 4, dark = false): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = dark ? '#2a160e' : '#4a2216';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = (i * 3.2) % 512;
    const tone = dark
      ? i % 2 === 0 ? 'rgba(18, 8, 4, 0.28)' : 'rgba(68, 36, 22, 0.2)'
      : i % 2 === 0 ? 'rgba(30, 12, 7, 0.24)' : 'rgba(105, 52, 32, 0.22)';
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1.6 + (i % 3) * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 8, 340, y - Math.cos(i) * 8, 512, y);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 2, 2, anisotropy, true);
}

export function createVelvetFabricTexture(
  hexBase = '#54161e',
  hexShade = '#330a0f',
  anisotropy = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = hexBase;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = hexShade;
  for (let y = 0; y < 256; y += 4) {
    for (let x = (y % 8 === 0 ? 0 : 2); x < 256; x += 4) {
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 4, 4, anisotropy, true);
}

export function createFabricBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? '#9c9c9c' : '#646464';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = 'rgba(200, 200, 200, 0.25)';
    ctx.fillRect(x, 0, 1, 256);
  }
  return finalizeTexture(canvas, 5, 5, anisotropy, false);
}

export function createBrickHearthTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#181312';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 10;
  const cols = 5;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 44 + ((r * 13 + c * 29) % 24);
      ctx.fillStyle = `rgb(${shade + 18}, ${Math.floor(shade * 0.55)}, ${Math.floor(shade * 0.45)})`;
      ctx.fillRect(c * cw + offset + 4, r * rh + 4, cw - 8, rh - 8);
    }
  }
  const soot = ctx.createRadialGradient(256, 360, 20, 256, 280, 280);
  soot.addColorStop(0, 'rgba(10, 8, 8, 0.72)');
  soot.addColorStop(1, 'rgba(10, 8, 8, 0)');
  ctx.fillStyle = soot;
  ctx.fillRect(0, 0, 512, 512);
  return finalizeTexture(canvas, 2, 2, anisotropy, true);
}

export function createOilPaintingTexture(
  variant: 0 | 1 | 2 | 3 | 4,
  anisotropy = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  if (variant === 0) {
    // Stormy Manor
    bg.addColorStop(0, '#0f1826');
    bg.addColorStop(0.65, '#1d2633');
    bg.addColorStop(1, '#0c1012');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#c8d6eb';
    ctx.beginPath();
    ctx.arc(135, 135, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101218';
    ctx.fillRect(140, 280, 230, 175);
    ctx.beginPath();
    ctx.moveTo(120, 285);
    ctx.lineTo(255, 185);
    ctx.lineTo(390, 285);
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.fillRect(195, 330, 26, 38);
  } else if (variant === 1) {
    // Crimson Roses in Dark Vase
    bg.addColorStop(0, '#1c1214');
    bg.addColorStop(1, '#0d090a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#3b4a56';
    ctx.beginPath();
    ctx.ellipse(256, 460, 72, 105, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [rx, ry, cr] of [[210, 240, 34], [285, 225, 38], [248, 295, 32], [195, 305, 26]]) {
      ctx.fillStyle = '#8b1e28';
      ctx.beginPath();
      ctx.arc(rx, ry, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#be2b38';
      ctx.beginPath();
      ctx.arc(rx - 6, ry - 6, cr * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 2) {
    // Moonlit Cradle Silhouette
    bg.addColorStop(0, '#11192b');
    bg.addColorStop(1, '#1a1414');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = 'rgba(205, 225, 255, 0.28)';
    ctx.fillRect(280, 95, 130, 230);
    ctx.strokeStyle = '#5a3a28';
    ctx.lineWidth = 10;
    ctx.strokeRect(130, 370, 210, 110);
  } else if (variant === 3) {
    // Violin & Sheet Music Still Life
    bg.addColorStop(0, '#231610');
    bg.addColorStop(1, '#120b08');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#d7c8ab';
    ctx.save();
    ctx.translate(290, 400);
    ctx.rotate(-0.2);
    ctx.fillRect(-90, -70, 180, 140);
    ctx.restore();
    ctx.fillStyle = '#6f2f1a';
    ctx.beginPath();
    ctx.ellipse(215, 355, 58, 86, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(248, 150, 16, 175);
  } else {
    // Misty Pine Lake
    bg.addColorStop(0, '#18222c');
    bg.addColorStop(0.55, '#2b3944');
    bg.addColorStop(1, '#10161c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = 'rgba(220, 232, 245, 0.35)';
    ctx.fillRect(0, 330, 512, 65);
    ctx.fillStyle = '#0c1315';
    for (let x = 20; x < 500; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, 340);
      ctx.lineTo(x + 26, 195 + (x % 40));
      ctx.lineTo(x + 52, 340);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(185, 148, 82, 0.42)';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 604);
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

export function createUltrasoundTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#111417';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#1b242c';
  ctx.fillRect(36, 46, 440, 275);
  // Sector scan cone
  const coneGrad = ctx.createRadialGradient(256, 70, 12, 256, 210, 210);
  coneGrad.addColorStop(0, '#7c8c99');
  coneGrad.addColorStop(0.6, '#394652');
  coneGrad.addColorStop(1, '#0c1116');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(256, 65);
  ctx.arc(256, 65, 225, Math.PI * 0.25, Math.PI * 0.75);
  ctx.closePath();
  ctx.fill();
  // Soft fetal silhouette inside scan
  ctx.fillStyle = 'rgba(224, 232, 240, 0.65)';
  ctx.beginPath();
  ctx.ellipse(246, 188, 32, 22, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(282, 168, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('28 WEEKS · 148 BPM', 46, 355);
  return finalizeTexture(canvas, 1, 1, anisotropy, true);
}

