import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy: number, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createSchoolSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 384);
  // Black granite background
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle marble speckle
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 384, 3, 3);
  }

  // Gold border trim
  ctx.strokeStyle = '#EAB308';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 992, 352);

  // Gold emblem circle at top center
  ctx.beginPath();
  ctx.arc(512, 84, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FACC15';
  ctx.stroke();

  // Emblem inner triangle & star
  ctx.beginPath();
  ctx.moveTo(512, 48);
  ctx.lineTo(482, 106);
  ctx.lineTo(542, 106);
  ctx.closePath();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Main School Name in Gold
  ctx.fillStyle = '#FACC15';
  ctx.font = 'bold 64px "Prompt", "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('โรงเรียนศรีสังวาลย์เชียงใหม่', 512, 215);

  // Subtitle
  ctx.fillStyle = '#FDE68A';
  ctx.font = '500 24px "Noto Sans Thai", sans-serif';
  ctx.fillText('สำนักบริหารงานการศึกษาพิเศษ  ·  อำเภอสันทราย  จังหวัดเชียงใหม่', 512, 300);

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createLarnYaSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#9A3412';
  ctx.font = 'bold 64px "Prompt", "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('หลานย่า', 256, 105);

  ctx.fillStyle = '#EA580C';
  ctx.font = 'bold 28px "Noto Sans Thai", sans-serif';
  ctx.fillText('ร้านค้าเพื่อสวัสดิการชุมชน', 256, 168);

  ctx.fillStyle = '#78350F';
  ctx.font = '600 20px "Noto Sans Thai", sans-serif';
  ctx.fillText('Cafe & Restaurant', 256, 210);

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createHighwayRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }

  // White edge lines
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 18, 512, 10);
  ctx.fillRect(0, 484, 512, 10);

  // Yellow dashed center lane lines
  ctx.fillStyle = '#FACC15';
  for (let x = 20; x < 512; x += 96) {
    ctx.fillRect(x, 248, 54, 16);
  }

  const tex = finalizeTexture(canvas, maxAnisotropy, true);
  tex.repeat.set(16, 1);
  return tex;
}

export function createDomeCourtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 640);
  // Bright blue & terracotta futsal/basketball court
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 0, 1024, 640);

  // Inner court
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(48, 48, 928, 544);

  // Outer boundary
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 928, 544);

  // Center line
  ctx.beginPath();
  ctx.moveTo(512, 48);
  ctx.lineTo(512, 592);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(512, 320, 92, 0, Math.PI * 2);
  ctx.fillStyle = '#F97316';
  ctx.fill();
  ctx.stroke();

  // Keys on left and right
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(48, 210, 140, 220);
  ctx.strokeRect(48, 210, 140, 220);
  ctx.fillRect(836, 210, 140, 220);
  ctx.strokeRect(836, 210, 140, 220);

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createSimpleSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  textColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = textColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = textColor;
  ctx.font = 'bold 44px "Prompt", "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 86);

  if (subtitle) {
    ctx.font = '500 24px "Noto Sans Thai", sans-serif';
    ctx.fillText(subtitle, 256, 140);
  }

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createThaiFlagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 160);
  // Red, White, Blue (double), White, Red (ratios 1:1:2:1:1 -> 6 parts)
  const h = 160 / 6;
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 0, 256, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, h, 256, h);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(0, h * 2, 256, h * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, h * 4, 256, h);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, h * 5, 256, h);
  return finalizeTexture(canvas, maxAnisotropy);
}

export function createWheelchairPathTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 512);
  // Accessible sky-blue / slate non-slip surface
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 0, 128, 512);

  // Subtle paving block lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }

  // Yellow tactile edge strip on the road side (right side of texture) & white outer trim
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(114, 0, 14, 512);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 8, 512);

  // Crisp white wheelchair accessibility symbol in center
  ctx.save();
  ctx.translate(60, 256);
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(0, -28, 7, 0, Math.PI * 2);
  ctx.fill();

  // Back & seat
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.lineTo(-2, 6);
  ctx.lineTo(18, 6);
  ctx.lineTo(24, 26);
  ctx.stroke();

  // Arm
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.lineTo(12, -8);
  ctx.stroke();

  // Wheel arc
  ctx.beginPath();
  ctx.arc(-4, 14, 16, Math.PI * 0.15, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  const tex = finalizeTexture(canvas, maxAnisotropy, true);
  tex.repeat.set(1, 14);
  return tex;
}
