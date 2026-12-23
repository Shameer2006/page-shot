import {
  WALL_CAPTION_PRESETS,
  WALL_TEACHER_REMARKS,
  WallGrade,
} from './config';

export interface WallCardData {
  nickname: string;
  ink: string;
  roll_no: string;
  result: string; // e.g. "WON 3-1" or "LOST 1-3"
  kills_for: number;
  kills_against: number;
  pages_flipped: number;
  bullets_fired: number;
  best_streak: number;
  weapon: string;
  grade: WallGrade;
  remark_id: number;
  rank: string;
  caption_preset?: number;
  is_weekly_topper?: boolean;
}

export const REPORT_CARD_WIDTH = 600;
export const REPORT_CARD_HEIGHT = 840;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDoodleAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ink: string,
): void {
  ctx.save();
  ctx.fillStyle = '#F7F2E4';
  ctx.fillRect(x, y, w, h);
  const cx = x + w / 2;
  const cy = y + h * 0.42;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy - 22, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Eyes & smile
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(cx - 9, cy - 26, 3, 0, Math.PI * 2);
  ctx.arc(cx + 9, cy - 26, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - 18, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Body
  ctx.beginPath();
  ctx.moveTo(cx, cy + 4);
  ctx.lineTo(cx, cy + 56);
  // Arms
  ctx.moveTo(cx - 28, cy + 24);
  ctx.lineTo(cx, cy + 16);
  ctx.lineTo(cx + 28, cy + 22);
  // Legs
  ctx.moveTo(cx, cy + 56);
  ctx.lineTo(cx - 22, cy + 88);
  ctx.moveTo(cx, cy + 56);
  ctx.lineTo(cx + 22, cy + 88);
  ctx.stroke();
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
}

/** Draws a simple deterministic mini QR-like badge pattern for the challenge URL. */
function drawChallengeBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seedStr: string,
): void {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, size, size);
  ctx.strokeRect(x, y, size, size);

  const cells = 7;
  const pad = 6;
  const cell = (size - pad * 2) / cells;
  let h = 1337;
  for (let i = 0; i < seedStr.length; i++) {
    h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
  }
  ctx.fillStyle = '#1E293B';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const corner =
        (r < 2 && c < 2) || (r < 2 && c >= cells - 2) || (r >= cells - 2 && c < 2);
      h = (Math.imul(1103515245, h) + 12345) | 0;
      if (corner || ((h >>> 16) & 1) === 1) {
        ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell - 0.5, cell - 0.5);
      }
    }
  }
  ctx.restore();
}

export async function renderReportCardCanvas(
  card: WallCardData,
  photoUrl?: string | null,
  challengeUrl = '',
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = REPORT_CARD_WIDTH;
  canvas.height = REPORT_CARD_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  const ink = card.ink || '#2563EB';
  const won = card.result.toUpperCase().startsWith('WON');
  const remark =
    WALL_TEACHER_REMARKS[card.remark_id % WALL_TEACHER_REMARKS.length] ??
    WALL_TEACHER_REMARKS[0];
  const caption =
    typeof card.caption_preset === 'number'
      ? WALL_CAPTION_PRESETS[card.caption_preset]?.text
      : undefined;

  // 1. Cream ruled paper base
  ctx.fillStyle = '#FDF8EC';
  drawRoundedRect(ctx, 0, 0, 600, 840, 18);
  ctx.fill();

  // Ruled lines
  ctx.strokeStyle = 'rgba(207, 224, 242, 0.9)';
  ctx.lineWidth = 1.5;
  for (let y = 96; y < 810; y += 32) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(582, y);
    ctx.stroke();
  }
  // Margin line
  ctx.strokeStyle = 'rgba(242, 160, 160, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 18);
  ctx.lineTo(52, 822);
  ctx.stroke();

  // Outer 4px ink border (gold double frame if weekly topper!)
  ctx.strokeStyle = card.is_weekly_topper ? '#D97706' : ink;
  ctx.lineWidth = card.is_weekly_topper ? 8 : 6;
  drawRoundedRect(ctx, 6, 6, 588, 828, 16);
  ctx.stroke();

  // 2. Header
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'center';
  ctx.font = "bold 54px 'Patrick Hand', 'Comic Sans MS', cursive, sans-serif";
  ctx.fillText('Report card', 300, 74);

  if (card.is_weekly_topper) {
    ctx.fillStyle = '#D97706';
    ctx.font = "bold 20px 'Patrick Hand', cursive, sans-serif";
    ctx.fillText('★ TOPPER OF THE WEEK ★', 300, 102);
  }

  // Dashed divider
  ctx.save();
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(42, 114);
  ctx.lineTo(558, 114);
  ctx.stroke();
  ctx.restore();

  // 3. Polaroid frame (84x102 scaled ~2.35x -> 198x240)
  const px = 48;
  const py = 148;
  const pw = 198;
  const ph = 240;

  ctx.save();
  ctx.translate(px + pw / 2, py + ph / 2);
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(30,20,10,0.16)';
  ctx.fillRect(-pw / 2 + 5, -ph / 2 + 6, pw, ph);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2.5;
  ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);

  const imgX = -pw / 2 + 12;
  const imgY = -ph / 2 + 12;
  const imgW = pw - 24;
  const imgH = ph - 58;

  let drewPhoto = false;
  if (photoUrl) {
    try {
      const img = await loadImage(photoUrl);
      ctx.save();
      ctx.beginPath();
      ctx.rect(imgX, imgY, imgW, imgH);
      ctx.clip();
      const scale = Math.max(imgW / img.width, imgH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      ctx.restore();
      drewPhoto = true;
    } catch {
      drewPhoto = false;
    }
  }
  if (!drewPhoto) {
    drawDoodleAvatar(ctx, imgX, imgY, imgW, imgH, ink);
  }
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(imgX, imgY, imgW, imgH);

  // Nickname below photo
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'center';
  ctx.font = "bold 26px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(card.nickname.slice(0, 16), 0, ph / 2 - 16);

  // Yellow tape strip
  ctx.fillStyle = 'rgba(251, 233, 138, 0.88)';
  ctx.strokeStyle = 'rgba(181, 152, 43, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.save();
  ctx.rotate(0.14);
  ctx.fillRect(-38, -ph / 2 - 14, 76, 24);
  ctx.strokeRect(-38, -ph / 2 - 14, 76, 24);
  ctx.restore();
  ctx.restore();

  // 4. Right side stats
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E293B';
  const sx = 282;
  ctx.font = "bold 28px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(`Roll no. ${card.roll_no}`, sx, 192);
  ctx.font = "25px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(`Pages flipped: ${card.pages_flipped}`, sx, 238);
  ctx.fillText(`Bullets fired: ${card.bullets_fired}`, sx, 278);
  ctx.fillText(`Best streak: ${card.best_streak}`, sx, 318);
  ctx.fillText(`Weapon: ${card.weapon}`, sx, 358);

  // 5. Rotated Stamp + Circled Grade
  ctx.save();
  ctx.translate(220, 466);
  ctx.rotate(-0.14);
  const stampColor = won ? '#DC2626' : '#475569';
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, -118, -36, 236, 72, 10);
  ctx.stroke();
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.font = "bold 44px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(card.result, 0, 15);
  ctx.restore();

  // Circled Grade
  ctx.save();
  ctx.translate(468, 466);
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 48, -0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.font = "bold 56px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(card.grade, 0, 18);
  ctx.restore();

  // 6. Teacher's remark box
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 44, 548, 512, 128, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = "bold 22px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText("Teacher's remark:", 64, 584);
  ctx.fillStyle = '#1E293B';
  ctx.font = "bold 27px 'Patrick Hand', cursive, sans-serif";
  wrapText(ctx, remark, 64, 622, 472, 32);

  if (caption) {
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = "bold 24px 'Patrick Hand', cursive, sans-serif";
    ctx.fillText(`"${caption}"`, 300, 712);
  }

  // 7. Footer: rank, ink name, mini QR badge
  ctx.strokeStyle = 'rgba(43,43,43,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 738);
  ctx.lineTo(556, 738);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = "bold 22px 'Patrick Hand', cursive, sans-serif";
  ctx.fillText(`Rank: ${card.rank}`, 50, 774);
  ctx.fillText(`Page Shot · Last Bench Wall`, 50, 804);

  drawChallengeBadge(ctx, 488, 748, 66, challengeUrl || `${card.roll_no}-${card.result}`);

  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function exportReportCardPng(
  card: WallCardData,
  format: 'card' | 'square' | 'story',
  photoUrl?: string | null,
  challengeUrl = '',
): Promise<Blob> {
  const base = await renderReportCardCanvas(card, photoUrl, challengeUrl);
  if (format === 'card') {
    return canvasToBlob(base, 'image/png');
  }
  const out = document.createElement('canvas');
  if (format === 'square') {
    out.width = 1080;
    out.height = 1080;
  } else {
    out.width = 1080;
    out.height = 1920;
  }
  const ctx = out.getContext('2d')!;
  ctx.fillStyle = '#C8965A';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle cork dots
  ctx.fillStyle = 'rgba(110, 65, 25, 0.16)';
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % out.width;
    const y = (i * 151) % out.height;
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  const maxW = out.width * 0.86;
  const maxH = out.height * 0.84;
  const scale = Math.min(maxW / base.width, maxH / base.height);
  const dw = base.width * scale;
  const dh = base.height * scale;
  ctx.shadowColor = 'rgba(30,20,10,0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.drawImage(base, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
  return canvasToBlob(out, 'image/png');
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Export failed'))),
      mime,
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareReportCard(
  blob: Blob,
  title: string,
  text: string,
  url: string,
): Promise<'shared' | 'downloaded' | 'copied'> {
  const file = new File([blob], 'page-shot-report-card.png', {type: 'image/png'});
  if (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({files: [file]})
  ) {
    try {
      await navigator.share({title, text, url, files: [file]});
      return 'shared';
    } catch {
      // User cancelled or failed; fall back
    }
  }
  downloadBlob(blob, 'page-shot-report-card.png');
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'downloaded';
  }
}
