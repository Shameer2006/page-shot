import {getSpecialInkDef} from './profile';
import {
  BoxPartStyles,
  HeadVariant,
  MatchScoreCardData,
  PartVariant,
  ScoreCardFormat,
} from './types';

export const SCORE_CARD_TAUNTS: ReadonlyArray<string> = [
  'Beat me if you can!',
  'Easy wipe!',
  'Rematch?',
  'Too slow!',
  'Pure luck!',
  'Book closed!',
];

const DESK_CARD_PALETTES: Record<
  string,
  {bg: string; grainLight: string; grainDark: string; shadow: string}
> = {
  desk_oak: {
    bg: '#F2B766',
    grainLight: '#FFD592',
    grainDark: '#D99A4E',
    shadow: 'rgba(65, 34, 8, 0.30)',
  },
  desk_library: {
    bg: '#7C5233',
    grainLight: '#A8744A',
    grainDark: '#4D2F1A',
    shadow: 'rgba(28, 12, 4, 0.42)',
  },
  desk_art: {
    bg: '#D7E3DC',
    grainLight: '#EAE2D6',
    grainDark: '#B9CFC3',
    shadow: 'rgba(62, 88, 76, 0.25)',
  },
  desk_night: {
    bg: '#1E293B',
    grainLight: '#334155',
    grainDark: '#0F172A',
    shadow: 'rgba(2, 6, 23, 0.55)',
  },
};

const PAPER_CARD_BG: Record<string, string> = {
  paper_ruled: '#FDF8EC',
  paper_graph: '#FAF9F0',
  paper_dotted: '#FDFBF4',
  paper_blank: '#FCF7E8',
};

function createInkStyle(
  ctx: CanvasRenderingContext2D,
  inkHex: string,
  specialInkId: string | undefined,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string | CanvasGradient {
  const special = getSpecialInkDef(specialInkId);
  if (special && special.gradientStops && special.gradientStops.length > 0) {
    const gx1 = Number.isFinite(x1) ? x1 : 0;
    const gy1 = Number.isFinite(y1) ? y1 : 0;
    const gx2 = Number.isFinite(x2) ? x2 : 100;
    const gy2 = Number.isFinite(y2) ? y2 : 100;
    const grad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
    for (const stop of special.gradientStops) {
      grad.addColorStop(parseFloat(stop.offset) / 100, stop.color);
    }
    return grad;
  }
  return inkHex || '#1D4ED8';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Traces a realistic hand-torn notebook sheet path with serrated top & bottom edges.
 */
function traceTornPaperPath(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  w: number,
  h: number,
  toothAmp: number,
  toothStep: number,
) {
  const right = left + w;
  const bottom = top + h;
  ctx.beginPath();

  // Top serrated tear edge (deterministic organic pattern)
  ctx.moveTo(left, top + toothAmp * 0.5);
  let i = 0;
  for (let x = left + toothStep; x < right; x += toothStep) {
    const wave = Math.sin(i * 1.9 + 0.4) * 0.45 + Math.cos(i * 3.1) * 0.35;
    const peak = i % 2 === 0 ? -toothAmp * 0.45 : toothAmp * 0.65;
    ctx.lineTo(x, top + toothAmp * 0.45 + peak * (0.65 + wave * 0.35));
    i++;
  }
  ctx.lineTo(right, top + toothAmp * 0.45);

  // Right straight edge
  ctx.lineTo(right, bottom - toothAmp * 0.45);

  // Bottom serrated tear edge
  i = 0;
  for (let x = right - toothStep; x > left; x -= toothStep) {
    const wave = Math.cos(i * 2.2 + 1.1) * 0.4 + Math.sin(i * 3.4) * 0.35;
    const peak = i % 2 === 0 ? toothAmp * 0.55 : -toothAmp * 0.45;
    ctx.lineTo(x, bottom - toothAmp * 0.45 + peak * (0.65 + wave * 0.35));
    i++;
  }
  ctx.lineTo(left, bottom - toothAmp * 0.45);

  ctx.closePath();
}

/**
 * Draws a vector stick fighter on Canvas matching StickFigureSvg.tsx coordinates (0..110 x 0..92).
 */
function drawStickFighterOnCanvas(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    size: number;
    stage: number;
    partStyles: BoxPartStyles;
    inkHex: string;
    specialInkId?: string;
    penStyleId?: string;
    isCpu: boolean;
  },
) {
  const {cx, cy, size, stage, partStyles, inkHex, specialInkId, penStyleId, isCpu} =
    opts;
  const scale = size / 100;
  const strokeScale =
    penStyleId === 'pen_marker'
      ? 1.32
      : penStyleId === 'pen_crayon'
        ? 1.24
        : penStyleId === 'pen_fountain'
          ? 1.14
          : penStyleId === 'pen_pencil'
            ? 0.9
            : 1.0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(isCpu ? -scale : scale, scale);
  ctx.translate(-55, -46);

  // Subtle dashed ground line
  ctx.save();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.setLineDash([4, 4]);
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(16, 82);
  ctx.quadraticCurveTo(55, 84, 94, 81);
  ctx.stroke();
  ctx.restore();

  const ink = createInkStyle(ctx, inkHex, specialInkId, 18, 6, 98, 84);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawStage = Math.max(0, Math.min(6, stage));

  // If fighter never got past empty, show clean dashed placeholder silhouette
  if (drawStage === 0) {
    ctx.save();
    ctx.strokeStyle = '#64748B';
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(48, 22, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(48, 31.5);
    ctx.lineTo(48, 56);
    ctx.lineTo(37, 78);
    ctx.moveTo(48, 56);
    ctx.lineTo(59, 78);
    ctx.moveTo(35, 44);
    ctx.lineTo(63, 42);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  const headVariant: HeadVariant = partStyles?.head ?? 0;
  const bodyVariant: PartVariant = partStyles?.body ?? 0;
  const legsVariant: PartVariant = partStyles?.legs ?? 0;
  const armsVariant: PartVariant = partStyles?.arms ?? 0;
  const gunVariant: PartVariant = partStyles?.gun ?? 0;
  const paperFill = '#FDF8EC';

  // --- STAGE 3: LEGS ---
  if (drawStage >= 3) {
    ctx.lineWidth = 3.2 * strokeScale;
    if (legsVariant === 1) {
      // Boots
      ctx.beginPath();
      ctx.moveTo(46.5, 58);
      ctx.lineTo(39, 73);
      ctx.moveTo(48.5, 58);
      ctx.lineTo(56, 73);
      ctx.stroke();

      ctx.fillStyle = paperFill;
      ctx.lineWidth = 2.6 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(42.5, 73);
      ctx.lineTo(35, 73);
      ctx.lineTo(29.5, 78);
      ctx.lineTo(31.5, 81);
      ctx.lineTo(42, 81);
      ctx.lineTo(43, 75.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(52.5, 73);
      ctx.lineTo(60, 73);
      ctx.lineTo(65.5, 78);
      ctx.lineTo(63.5, 81);
      ctx.lineTo(53, 81);
      ctx.lineTo(52, 75.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (legsVariant === 2) {
      // Action crouch
      ctx.beginPath();
      ctx.moveTo(46.5, 58);
      ctx.lineTo(34, 65.5);
      ctx.lineTo(26, 80);
      ctx.lineTo(20, 79.5);
      ctx.moveTo(48.5, 58);
      ctx.lineTo(62.5, 65);
      ctx.lineTo(59, 80);
      ctx.lineTo(68, 80);
      ctx.stroke();
    } else if (legsVariant === 3) {
      // Spring zigzag
      ctx.lineWidth = 2.9 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(46.5, 58);
      ctx.lineTo(38, 62);
      ctx.lineTo(45, 66);
      ctx.lineTo(36, 70);
      ctx.lineTo(43.5, 74);
      ctx.lineTo(35, 78.5);
      ctx.lineTo(41, 80.5);
      ctx.moveTo(49, 58);
      ctx.lineTo(57.5, 62);
      ctx.lineTo(50.5, 66);
      ctx.lineTo(59.5, 70);
      ctx.lineTo(52, 74);
      ctx.lineTo(60.5, 78.5);
      ctx.lineTo(54.5, 80.5);
      ctx.stroke();
    } else {
      // Classic A-frame
      ctx.beginPath();
      ctx.moveTo(47, 58);
      ctx.quadraticCurveTo(41, 69, 35, 80);
      ctx.lineTo(29, 80);
      ctx.moveTo(48, 58);
      ctx.quadraticCurveTo(55, 69, 61, 80);
      ctx.lineTo(67, 80);
      ctx.stroke();
    }
  }

  // --- STAGE 2: BODY ---
  if (drawStage >= 2) {
    ctx.lineWidth = 3.2 * strokeScale;
    ctx.fillStyle = paperFill;
    if (bodyVariant === 1) {
      // Hoodie
      ctx.beginPath();
      ctx.moveTo(41, 33);
      ctx.quadraticCurveTo(48, 30.5, 55, 33);
      ctx.lineTo(57.5, 57);
      ctx.quadraticCurveTo(48, 59.5, 38.5, 57);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2.0 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(42, 33);
      ctx.quadraticCurveTo(48, 37.5, 54, 33);
      ctx.moveTo(46, 36);
      ctx.lineTo(45, 43.5);
      ctx.moveTo(50, 36);
      ctx.lineTo(51, 42.5);
      ctx.moveTo(42.5, 49.5);
      ctx.lineTo(53.5, 49.5);
      ctx.lineTo(54.5, 55.5);
      ctx.lineTo(41.5, 55.5);
      ctx.closePath();
      ctx.stroke();
    } else if (bodyVariant === 2) {
      // Armor
      ctx.beginPath();
      ctx.moveTo(38, 34);
      ctx.lineTo(58, 34);
      ctx.lineTo(54.5, 57.5);
      ctx.lineTo(41.5, 57.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2.0 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(41.5, 52);
      ctx.lineTo(54.5, 52);
      ctx.strokeRect(46, 50, 4, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(45, 38.5);
      ctx.lineTo(51, 38.5);
      ctx.lineTo(51, 43);
      ctx.lineTo(48, 46.5);
      ctx.lineTo(45, 43);
      ctx.closePath();
      ctx.stroke();
    } else if (bodyVariant === 3) {
      // Cape
      ctx.beginPath();
      ctx.moveTo(46, 33);
      ctx.bezierCurveTo(37, 35, 27, 45, 21, 59);
      ctx.quadraticCurveTo(30, 55.5, 36.5, 59.5);
      ctx.quadraticCurveTo(42, 56, 46.5, 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(48, 31);
      ctx.bezierCurveTo(47, 41, 49, 49, 47.5, 58);
      ctx.stroke();
    } else {
      // Stick
      ctx.beginPath();
      ctx.moveTo(48, 31);
      ctx.bezierCurveTo(47, 41, 49, 49, 47.5, 58);
      ctx.stroke();
    }
  }

  // --- STAGE 1: HEAD ---
  if (drawStage >= 1) {
    ctx.lineWidth = 3.0 * strokeScale;
    ctx.fillStyle = paperFill;
    if (headVariant === 4) {
      // Cat
      ctx.beginPath();
      ctx.moveTo(38, 18);
      ctx.lineTo(36, 7);
      ctx.lineTo(44.5, 13);
      ctx.quadraticCurveTo(48, 12.2, 51.5, 13);
      ctx.lineTo(60, 7);
      ctx.lineTo(58, 18);
      ctx.bezierCurveTo(59, 25, 54.5, 31, 48, 31);
      ctx.bezierCurveTo(41.5, 31, 37, 25, 38, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(44.2, 20.5, 1.7, 0, Math.PI * 2);
      ctx.arc(52, 20.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.5 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(33.5, 21.5);
      ctx.lineTo(39, 22);
      ctx.moveTo(34, 25);
      ctx.lineTo(39.2, 24.2);
      ctx.moveTo(62.5, 21.5);
      ctx.lineTo(57, 22);
      ctx.moveTo(62, 25);
      ctx.lineTo(56.8, 24.2);
      ctx.moveTo(44.5, 25.2);
      ctx.quadraticCurveTo(46.2, 27.2, 48, 25);
      ctx.quadraticCurveTo(49.8, 27.2, 51.5, 25.2);
      ctx.stroke();
    } else if (headVariant === 5) {
      // Robot
      ctx.lineWidth = 2.0 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(48, 11.5);
      ctx.lineTo(48, 8.5);
      ctx.lineTo(45.5, 7.2);
      ctx.lineTo(50.5, 5.4);
      ctx.lineTo(48, 3.8);
      ctx.stroke();
      ctx.fillStyle = '#FBE98A';
      ctx.beginPath();
      ctx.arc(48, 3.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = paperFill;
      ctx.lineWidth = 2.9 * strokeScale;
      drawRoundedRect(ctx, 36.5, 11.5, 23, 19.5, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, 40, 15.5, 16, 7, 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(44.5, 19, 1.6, 0, Math.PI * 2);
      ctx.arc(51.5, 19, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(42, 26.2);
      ctx.lineTo(54, 26.2);
      ctx.stroke();
    } else if (headVariant === 6) {
      // Ninja
      ctx.beginPath();
      ctx.moveTo(38.5, 16);
      ctx.quadraticCurveTo(31, 13.5, 27, 16.5);
      ctx.moveTo(38, 18.2);
      ctx.quadraticCurveTo(30.5, 20.5, 26, 24.5);
      ctx.stroke();
      ctx.fillStyle = paperFill;
      ctx.beginPath();
      ctx.arc(48, 21, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      drawRoundedRect(ctx, 37.2, 14, 21.4, 5.2, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(43.5, 14.6, 9, 4);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(38.6, 25);
      ctx.quadraticCurveTo(48, 23.2, 57, 25);
      ctx.lineTo(55, 29.2);
      ctx.quadraticCurveTo(48, 31.8, 40.8, 29.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(42.2, 21.8);
      ctx.lineTo(46.8, 22.8);
      ctx.moveTo(54.4, 21.8);
      ctx.lineTo(49.8, 22.8);
      ctx.stroke();
    } else if (headVariant === 7) {
      // Ghost
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(38, 22);
      ctx.bezierCurveTo(37, 12.5, 42.5, 8.5, 48, 8.5);
      ctx.bezierCurveTo(53.5, 8.5, 59, 12.5, 58, 22);
      ctx.lineTo(59, 30.2);
      ctx.quadraticCurveTo(55.8, 27.6, 53, 30.6);
      ctx.quadraticCurveTo(50.5, 28, 48, 31);
      ctx.quadraticCurveTo(45.5, 28, 43, 30.6);
      ctx.quadraticCurveTo(40.2, 27.6, 37, 30.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(44.2, 19.5, 2.0, 3.0, 0, 0, Math.PI * 2);
      ctx.ellipse(52, 19.5, 2.0, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48.1, 24.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (headVariant === 1) {
      // Spiky
      ctx.beginPath();
      ctx.moveTo(38, 19);
      ctx.bezierCurveTo(37, 26, 42, 31, 48, 31);
      ctx.bezierCurveTo(54, 31, 58, 26, 58, 19);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(37, 19);
      ctx.lineTo(34, 13);
      ctx.lineTo(40, 15);
      ctx.lineTo(43, 6);
      ctx.lineTo(48, 13);
      ctx.lineTo(53, 6);
      ctx.lineTo(55, 14);
      ctx.lineTo(62, 12);
      ctx.lineTo(58, 19);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(45, 21, 1.6, 0, Math.PI * 2);
      ctx.arc(52, 21, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(44, 25.5);
      ctx.quadraticCurveTo(49, 27.5, 54, 23.5);
      ctx.stroke();
    } else if (headVariant === 2) {
      // Cap
      ctx.beginPath();
      ctx.moveTo(39, 18);
      ctx.bezierCurveTo(38, 26, 42, 31, 48, 31);
      ctx.bezierCurveTo(54, 31, 58, 26, 57, 18);
      ctx.stroke();
      ctx.fillStyle = paperFill;
      ctx.beginPath();
      ctx.moveTo(37, 17);
      ctx.bezierCurveTo(38, 10, 44, 8, 51, 9.5);
      ctx.bezierCurveTo(56, 10.5, 58, 14, 58, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(36, 17);
      ctx.lineTo(66, 16);
      ctx.quadraticCurveTo(58, 19.5, 37, 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(45, 23.2, 1.5, 0, Math.PI * 2);
      ctx.arc(52, 23.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(45, 27);
      ctx.quadraticCurveTo(49.5, 28, 53.5, 26);
      ctx.stroke();
    } else if (headVariant === 3) {
      // Crown
      ctx.beginPath();
      ctx.arc(48, 22, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FBE98A';
      ctx.beginPath();
      ctx.moveTo(40, 15.5);
      ctx.lineTo(38, 6);
      ctx.lineTo(44, 11.5);
      ctx.lineTo(48, 4);
      ctx.lineTo(52, 11.5);
      ctx.lineTo(58, 6);
      ctx.lineTo(56, 15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(45, 20.5, 1.5, 0, Math.PI * 2);
      ctx.arc(52, 20.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(43.5, 24.5);
      ctx.quadraticCurveTo(48.5, 29, 53.5, 24.5);
      ctx.stroke();
    } else {
      // Classic head
      ctx.beginPath();
      ctx.arc(48, 21, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(45, 19.5, 1.6, 0, Math.PI * 2);
      ctx.arc(52, 19.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(45, 24.2);
      ctx.quadraticCurveTo(49, 27.6, 53, 24.2);
      ctx.stroke();
    }
  }

  // --- STAGE 4: ARMS ---
  if (drawStage >= 4) {
    ctx.lineWidth = 3.1 * strokeScale;
    ctx.fillStyle = paperFill;
    if (armsVariant === 1) {
      // Flexed
      ctx.beginPath();
      ctx.moveTo(46.5, 39);
      ctx.bezierCurveTo(40, 42, 34.5, 43.5, 32, 40);
      ctx.bezierCurveTo(29.5, 36.5, 32, 31.5, 35.5, 32.5);
      ctx.moveTo(49, 39);
      ctx.bezierCurveTo(53.5, 44, 59, 44, 62.5, 41);
      ctx.lineTo(67.5, 39.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(36, 32, 2.5, 0, Math.PI * 2);
      ctx.arc(67.5, 39.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (armsVariant === 2) {
      // Gloved
      ctx.beginPath();
      ctx.moveTo(46.5, 39);
      ctx.quadraticCurveTo(36, 44, 30, 49);
      ctx.moveTo(49, 39);
      ctx.lineTo(63.5, 39.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(28, 51, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(66, 39.5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (armsVariant === 3) {
      // Tactical
      ctx.beginPath();
      ctx.moveTo(46.5, 39);
      ctx.lineTo(34.5, 46);
      ctx.lineTo(44.5, 54.5);
      ctx.moveTo(49, 39);
      ctx.lineTo(58, 43);
      ctx.lineTo(68, 39.5);
      ctx.stroke();
    } else {
      // Classic
      ctx.beginPath();
      ctx.moveTo(47, 39);
      ctx.quadraticCurveTo(36, 46, 31, 54);
      ctx.moveTo(48, 39);
      ctx.quadraticCurveTo(59, 40, 69, 39);
      ctx.stroke();
    }
  }

  // --- STAGE 5: WEAPON ---
  if (drawStage >= 5) {
    ctx.lineWidth = 2.6 * strokeScale;
    ctx.fillStyle = paperFill;
    if (gunVariant === 1) {
      // Katana
      ctx.beginPath();
      ctx.moveTo(60.5, 45.5);
      ctx.lineTo(70.5, 37);
      ctx.lineTo(72.5, 39.5);
      ctx.lineTo(62.5, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(72, 35.5);
      ctx.quadraticCurveTo(86, 25.5, 100.5, 13);
      ctx.quadraticCurveTo(99.5, 17.5, 97, 20.5);
      ctx.quadraticCurveTo(86.5, 30.5, 74.5, 39);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 3.2 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(68.2, 32.5);
      ctx.lineTo(75.2, 41.2);
      ctx.stroke();
    } else if (gunVariant === 2) {
      // AK-47
      ctx.beginPath();
      ctx.moveTo(54.5, 37.5);
      ctx.lineTo(63.5, 36);
      ctx.lineTo(63.5, 41.5);
      ctx.lineTo(54.5, 44.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(65.5, 41);
      ctx.lineTo(64, 48);
      ctx.lineTo(68.5, 48.2);
      ctx.lineTo(70, 41);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(73.5, 41);
      ctx.quadraticCurveTo(76.5, 48, 81, 52.5);
      ctx.lineTo(77, 54);
      ctx.quadraticCurveTo(72.5, 49, 70, 41);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(63.5, 35.2);
      ctx.lineTo(79, 35.2);
      ctx.lineTo(80, 33.4);
      ctx.lineTo(88.5, 33.6);
      ctx.lineTo(89.5, 36);
      ctx.lineTo(89.5, 40.2);
      ctx.lineTo(78.5, 41.2);
      ctx.lineTo(63.5, 41.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(89.5, 36.8);
      ctx.lineTo(97.5, 36.8);
      ctx.moveTo(94.5, 36.8);
      ctx.lineTo(95.8, 31.4);
      ctx.lineTo(96.8, 36.8);
      ctx.stroke();
    } else if (gunVariant === 3) {
      // Gatling Gun
      ctx.beginPath();
      ctx.moveTo(65.5, 33.2);
      ctx.lineTo(67.5, 27.5);
      ctx.lineTo(78, 27.5);
      ctx.lineTo(79.5, 33.2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(73.5, 46.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillRect(64, 33, 16.5, 10.2);
      ctx.strokeRect(64, 33, 16.5, 10.2);

      ctx.beginPath();
      ctx.moveTo(80.5, 34.4);
      ctx.lineTo(97, 34.4);
      ctx.moveTo(80.5, 38.2);
      ctx.lineTo(97.5, 38.2);
      ctx.moveTo(80.5, 42);
      ctx.lineTo(97, 42);
      ctx.moveTo(86, 32.6);
      ctx.lineTo(86, 43.8);
      ctx.moveTo(93.8, 32.6);
      ctx.lineTo(93.8, 43.8);
      ctx.stroke();
    } else {
      // Pistol
      ctx.beginPath();
      ctx.moveTo(66, 33);
      ctx.lineTo(90, 32.4);
      ctx.lineTo(90, 39.2);
      ctx.lineTo(75, 39.8);
      ctx.lineTo(72.5, 49);
      ctx.lineTo(66.5, 49);
      ctx.lineTo(67, 40);
      ctx.lineTo(66, 39.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(71, 35.8);
      ctx.lineTo(86.5, 35.4);
      ctx.stroke();
    }
  }

  // --- STAGE 6: READY ACCENT ---
  if (drawStage >= 6) {
    ctx.strokeStyle = '#D85A30';
    ctx.fillStyle = '#D85A30';
    if (gunVariant === 1) {
      ctx.beginPath();
      ctx.arc(99, 15, 6.5, 0, Math.PI * 2);
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(99, 8);
      ctx.lineTo(100.8, 13.4);
      ctx.lineTo(106, 15);
      ctx.lineTo(100.8, 16.6);
      ctx.lineTo(99, 22);
      ctx.lineTo(97.2, 16.6);
      ctx.lineTo(92, 15);
      ctx.lineTo(97.2, 13.4);
      ctx.closePath();
      ctx.fill();
    } else {
      const mx = gunVariant === 0 ? 95 : 101;
      const my = gunVariant === 0 ? 35.8 : gunVariant === 2 ? 36.8 : 38.2;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawRoundedRect(ctx, mx - 4, my - 2.8, 10.5, 5.6, 2.8);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws bold hand-sketched pencil tally marks representing kills (groups of 5 crossed).
 */
function drawPencilTallyMarks(
  ctx: CanvasRenderingContext2D,
  count: number,
  centerX: number,
  centerY: number,
  height: number,
  color: string | CanvasGradient,
) {
  const safeCount = Math.max(0, Math.min(10, count));
  if (safeCount === 0) {
    ctx.save();
    ctx.font = `700 ${Math.round(height * 0.72)}px 'Patrick Hand', 'Comic Sans MS', cursive`;
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('—', centerX, centerY);
    ctx.restore();
    return;
  }

  const gap = height * 0.36;
  const groups = Math.ceil(safeCount / 5);
  const totalW =
    safeCount * gap + (groups - 1) * height * 0.3 - (groups > 0 ? gap * 0.3 : 0);
  let startX = centerX - totalW / 2;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(4, height * 0.14);
  ctx.lineCap = 'round';

  for (let g = 0; g < groups; g++) {
    const inGroup = Math.min(5, safeCount - g * 5);
    const verticals = Math.min(4, inGroup);
    const groupLeft = startX;
    for (let i = 0; i < verticals; i++) {
      const x = startX + i * gap;
      const tilt = ((i % 2 === 0 ? 1 : -1) * height) * 0.05;
      ctx.beginPath();
      ctx.moveTo(x - tilt, centerY - height * 0.48);
      ctx.lineTo(x + tilt, centerY + height * 0.48);
      ctx.stroke();
    }
    if (inGroup === 5) {
      ctx.beginPath();
      ctx.moveTo(groupLeft - height * 0.12, centerY + height * 0.36);
      ctx.lineTo(groupLeft + 3 * gap + height * 0.12, centerY - height * 0.34);
      ctx.stroke();
    }
    startX += 4 * gap + height * 0.45;
  }

  ctx.restore();
}

function drawPaperPattern(
  ctx: CanvasRenderingContext2D,
  paperStyleId: string,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  ctx.save();
  if (paperStyleId === 'paper_graph') {
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
    ctx.lineWidth = 2;
    const step = 36;
    for (let y = top; y <= top + h; y += step) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + w, y);
      ctx.stroke();
    }
    for (let x = left; x <= left + w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + h);
      ctx.stroke();
    }
  } else if (paperStyleId === 'paper_dotted') {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.32)';
    const step = 40;
    for (let y = top + 24; y < top + h; y += step) {
      for (let x = left + 24; x < left + w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (paperStyleId === 'paper_blank') {
    ctx.fillStyle = 'rgba(160, 130, 90, 0.08)';
    for (let i = 0; i < 65; i++) {
      const px = left + ((i * 197) % w);
      const py = top + ((i * 311) % h);
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Classic ruled #CFE0F2 notebook lines
    ctx.strokeStyle = '#CFE0F2';
    ctx.lineWidth = 2.6;
    const lineStep = 44;
    for (let y = top + 44; y < top + h; y += lineStep) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + w, y);
      ctx.stroke();
    }
  }

  // Red vertical margin line (#F2A0A0)
  const marginX = left + 108;
  ctx.strokeStyle = '#F2A0A0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(marginX, top);
  ctx.lineTo(marginX, top + h);
  ctx.stroke();

  ctx.restore();
}

function drawHolePunches(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  h: number,
  deskBg: string,
) {
  const holeX = left + 52;
  const positions = [0.2, 0.5, 0.8];
  for (const frac of positions) {
    const cy = top + h * frac;
    ctx.save();
    ctx.fillStyle = deskBg;
    ctx.beginPath();
    ctx.arc(holeX, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43, 43, 43, 0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner depth shadow arc
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(holeX + 1.5, cy + 1.5, 16, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders the crisp Torn-Notebook Score Card PNG onto the supplied HTML5 canvas.
 * Supports `square` (1080×1080) and `story` (1080×1920).
 */
export function renderScoreCardToCanvas(
  canvas: HTMLCanvasElement,
  data: MatchScoreCardData,
  format: ScoreCardFormat,
  tauntText: string,
): void {
  const W = 1080;
  const H = format === 'story' ? 1920 : 1080;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isStory = format === 'story';
  const desk =
    DESK_CARD_PALETTES[data.deskThemeId] ?? DESK_CARD_PALETTES.desk_oak;
  const paperBg = PAPER_CARD_BG[data.paperStyleId] ?? '#FDF8EC';

  // --- 1. Warm Wood Desk Background ---
  ctx.save();
  ctx.fillStyle = desk.bg;
  ctx.fillRect(0, 0, W, H);

  // Hand-placed horizontal wood grain streaks
  const streakCount = isStory ? 18 : 11;
  for (let i = 0; i < streakCount; i++) {
    const sy = (H / (streakCount + 1)) * (i + 1);
    ctx.fillStyle = i % 2 === 0 ? desk.grainLight : desk.grainDark;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, sy, W, i % 3 === 0 ? 10 : 6);
  }
  ctx.globalAlpha = 1;

  // Soft overhead warm light vignette
  const vignette = ctx.createRadialGradient(
    W * 0.5,
    H * 0.42,
    W * 0.12,
    W * 0.5,
    H * 0.5,
    Math.max(W, H) * 0.72,
  );
  vignette.addColorStop(0, 'rgba(255, 240, 200, 0.24)');
  vignette.addColorStop(1, 'rgba(30, 14, 4, 0.36)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // --- 2. Torn Serrated Notebook Sheet ---
  const sheetPadX = isStory ? 56 : 50;
  const sheetPadY = isStory ? 72 : 44;
  const sheetLeft = sheetPadX;
  const sheetTop = sheetPadY;
  const sheetW = W - sheetPadX * 2;
  const sheetH = H - sheetPadY * 2;
  const toothAmp = 14;
  const toothStep = 24;

  // Drop shadow behind torn sheet
  ctx.save();
  ctx.translate(10, 14);
  traceTornPaperPath(ctx, sheetLeft, sheetTop, sheetW, sheetH, toothAmp, toothStep);
  ctx.fillStyle = desk.shadow;
  ctx.fill();
  ctx.restore();

  // Sheet fill & clipped ruled pattern
  ctx.save();
  traceTornPaperPath(ctx, sheetLeft, sheetTop, sheetW, sheetH, toothAmp, toothStep);
  ctx.fillStyle = paperBg;
  ctx.fill();
  ctx.clip();
  drawPaperPattern(ctx, data.paperStyleId, sheetLeft, sheetTop, sheetW, sheetH);
  ctx.restore();

  // Crisp subtle paper edge outline
  ctx.save();
  traceTornPaperPath(ctx, sheetLeft, sheetTop, sheetW, sheetH, toothAmp, toothStep);
  ctx.strokeStyle = '#5F7480';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Left binding hole punches
  drawHolePunches(ctx, sheetLeft, sheetTop, sheetH, desk.bg);

  // Content safe area (strictly clear of left red margin line)
  const contentLeft = sheetLeft + 132;
  const contentRight = sheetLeft + sheetW - 44;
  const contentW = contentRight - contentLeft;
  const contentCx = (contentLeft + contentRight) / 2;

  // --- 3. Hand-Drawn Header: Page Shot + Ink Flourish ---
  const headerY = isStory ? sheetTop + 118 : sheetTop + 82;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isStory
    ? "700 108px 'Caveat', 'Patrick Hand', cursive"
    : "700 84px 'Caveat', 'Patrick Hand', cursive";
  ctx.fillStyle = '#1E293B';
  ctx.fillText('Page Shot', contentCx, headerY);

  // Orange ink doodle flourish beneath title
  ctx.strokeStyle = '#D85A30';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(contentCx - 165, headerY + (isStory ? 54 : 42));
  ctx.bezierCurveTo(
    contentCx - 50,
    headerY + (isStory ? 66 : 52),
    contentCx + 55,
    headerY + (isStory ? 44 : 34),
    contentCx + 170,
    headerY + (isStory ? 52 : 41),
  );
  ctx.stroke();

  // Small subtitle line
  ctx.font = isStory
    ? "700 30px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 24px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    `NOTEBOOK DUEL SCORECARD  ·  ${data.difficulty.toUpperCase()}`,
    contentCx,
    headerY + (isStory ? 96 : 74),
  );
  ctx.restore();

  // --- 4. Slanted Rubber-Stamp Result (WON 3–1 / LOST 1–3) ---
  const stampY = isStory ? sheetTop + 345 : sheetTop + 252;
  const stampLabel = data.won
    ? `WON ${data.playerKills}–${data.rivalKills}`
    : `LOST ${data.playerKills}–${data.rivalKills}`;
  const stampColor = createInkStyle(
    ctx,
    data.winnerInkHex,
    data.winnerSpecialInkId,
    contentCx - 240,
    stampY - 56,
    contentCx + 240,
    stampY + 56,
  );

  ctx.save();
  ctx.translate(contentCx, stampY);
  ctx.rotate(-0.075);
  const stampW = isStory ? 580 : 480;
  const stampH = isStory ? 132 : 104;
  drawRoundedRect(ctx, -stampW / 2, -stampH / 2, stampW, stampH, 16);
  ctx.fillStyle = 'rgba(255, 253, 245, 0.85)';
  ctx.fill();
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 9;
  ctx.stroke();

  // Inner double border stamp detail
  drawRoundedRect(
    ctx,
    -stampW / 2 + 12,
    -stampH / 2 + 12,
    stampW - 24,
    stampH - 24,
    10,
  );
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.font = isStory
    ? "700 84px 'Caveat', 'Patrick Hand', cursive"
    : "700 68px 'Caveat', 'Patrick Hand', cursive";
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampLabel, 0, 2);
  ctx.restore();

  // Optional mini rubber-stamp when a Challenge Link duel was beaten!
  if (data.challengeBeaten) {
    ctx.save();
    ctx.translate(contentCx + (isStory ? 190 : 210), stampY + (isStory ? 76 : 56));
    ctx.rotate(0.11);
    drawRoundedRect(ctx, -158, -28, 316, 56, 10);
    ctx.fillStyle = '#FEF9C3';
    ctx.fill();
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.font = "700 28px 'Patrick Hand', 'Comic Sans MS', cursive";
    ctx.fillStyle = '#15803D';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHALLENGE BEATEN!', 0, 1);
    ctx.restore();
  }

  // --- 5. Both Fighters Face-Off Box + Pencil Tally Kills ---
  const faceOffTop = isStory ? sheetTop + 492 : sheetTop + 340;
  const faceOffH = isStory ? 465 : 292;
  ctx.save();
  drawRoundedRect(ctx, contentLeft, faceOffTop, contentW, faceOffH, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.fill();
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.stroke();

  const leftFighterX = contentLeft + contentW * 0.25;
  const rightFighterX = contentLeft + contentW * 0.75;
  const figCenterY = faceOffTop + (isStory ? 210 : 138);
  const figSize = isStory ? 248 : 178;

  // Player Fighter (Left)
  drawStickFighterOnCanvas(ctx, {
    cx: leftFighterX,
    cy: figCenterY,
    size: figSize,
    stage: Math.max(1, data.playerFighter.stage),
    partStyles: data.playerFighter.partStyles,
    inkHex: data.playerFighter.inkHex,
    specialInkId: data.playerFighter.specialInkId,
    penStyleId: data.playerFighter.penStyleId,
    isCpu: false,
  });

  // Top Rival Fighter (Right, mirrored facing player)
  drawStickFighterOnCanvas(ctx, {
    cx: rightFighterX,
    cy: figCenterY,
    size: figSize,
    stage: Math.max(1, data.rivalFighter.stage),
    partStyles: data.rivalFighter.partStyles,
    inkHex: data.rivalFighter.inkHex,
    specialInkId: undefined,
    penStyleId: 'pen_ballpoint',
    isCpu: true,
  });

  // Center sketched VS badge
  ctx.save();
  ctx.translate(contentCx, figCenterY);
  ctx.rotate(-0.08);
  ctx.beginPath();
  ctx.arc(0, 0, isStory ? 48 : 36, 0, Math.PI * 2);
  ctx.fillStyle = '#D85A30';
  ctx.fill();
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.font = isStory
    ? "700 44px 'Caveat', 'Patrick Hand', cursive"
    : "700 34px 'Caveat', 'Patrick Hand', cursive";
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 0, 2);
  ctx.restore();

  // Names
  const nameY = faceOffTop + (isStory ? 355 : 228);
  const pInk = createInkStyle(
    ctx,
    data.playerFighter.inkHex,
    data.playerFighter.specialInkId,
    leftFighterX - 90,
    nameY - 20,
    leftFighterX + 90,
    nameY + 20,
  );
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isStory
    ? "700 40px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 30px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = pInk;
  ctx.fillText(
    `${data.playerName} (#${data.playerFighter.digit})`,
    leftFighterX,
    nameY,
  );

  ctx.fillStyle = data.rivalFighter.inkHex;
  ctx.fillText(
    `${data.rivalName} (#${data.rivalFighter.digit})`,
    rightFighterX,
    nameY,
  );

  // Bold Pencil Tally Marks for kills
  const tallyY = faceOffTop + (isStory ? 416 : 262);
  drawPencilTallyMarks(
    ctx,
    data.playerKills,
    leftFighterX,
    tallyY,
    isStory ? 48 : 34,
    pInk,
  );
  drawPencilTallyMarks(
    ctx,
    data.rivalKills,
    rightFighterX,
    tallyY,
    isStory ? 48 : 34,
    data.rivalFighter.inkHex,
  );
  ctx.restore();

  // --- 6. Handwritten Match Stats + Yellow Sticky Note Taunt ---
  if (isStory) {
    // Stacked vertically for generous 9:16 readability
    const statsTop = faceOffTop + faceOffH + 46;
    const statsH = 265;
    drawRoundedRect(ctx, contentLeft, statsTop, contentW, statsH, 18);
    ctx.fillStyle = 'rgba(255, 253, 245, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#5F7480';
    ctx.lineWidth = 4;
    ctx.stroke();

    const statItems = [
      {label: 'PAGES FLIPPED', value: `${data.pagesFlipped}`},
      {label: 'BULLETS FIRED', value: `${data.bulletsFired}`},
      {label: 'BEST DIGIT', value: `#${data.favoriteDigit}`},
      {label: 'TOTAL FLIPS', value: `${data.turnsTaken}`},
    ];
    const colW = contentW / 2;
    statItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = contentLeft + col * colW + colW / 2;
      const sy = statsTop + 68 + row * 124;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = "700 26px 'Patrick Hand', 'Comic Sans MS', cursive";
      ctx.fillStyle = '#64748B';
      ctx.fillText(item.label, sx, sy - 24);
      ctx.font = "700 58px 'Caveat', 'Patrick Hand', cursive";
      ctx.fillStyle = '#1E293B';
      ctx.fillText(item.value, sx, sy + 20);
    });

    // Taped Yellow Sticky Note Taunt
    const stickyW = contentW * 0.88;
    const stickyH = 195;
    const stickyCx = contentCx;
    const stickyCy = statsTop + statsH + 160;
    drawStickyNoteTaunt(ctx, stickyCx, stickyCy, stickyW, stickyH, tauntText, true);
  } else {
    // Side-by-side compact layout for 1:1 square
    const rowTop = faceOffTop + faceOffH + 28;
    const rowH = 178;
    const statsW = contentW * 0.56;
    drawRoundedRect(ctx, contentLeft, rowTop, statsW, rowH, 16);
    ctx.fillStyle = 'rgba(255, 253, 245, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#5F7480';
    ctx.lineWidth = 4;
    ctx.stroke();

    const statItems = [
      {label: 'PAGES', value: `${data.pagesFlipped}`},
      {label: 'SHOTS', value: `${data.bulletsFired}`},
      {label: 'BEST #', value: `#${data.favoriteDigit}`},
      {label: 'FLIPS', value: `${data.turnsTaken}`},
    ];
    const colW = statsW / 2;
    statItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = contentLeft + col * colW + colW / 2;
      const sy = rowTop + 46 + row * 84;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = "700 20px 'Patrick Hand', 'Comic Sans MS', cursive";
      ctx.fillStyle = '#64748B';
      ctx.fillText(item.label, sx, sy - 16);
      ctx.font = "700 42px 'Caveat', 'Patrick Hand', cursive";
      ctx.fillStyle = '#1E293B';
      ctx.fillText(item.value, sx, sy + 18);
    });

    const stickyW = contentW * 0.4;
    const stickyCx = contentLeft + statsW + 24 + stickyW / 2 - 4;
    const stickyCy = rowTop + rowH / 2 + 4;
    drawStickyNoteTaunt(ctx, stickyCx, stickyCy, stickyW, rowH - 8, tauntText, false);
  }

  // --- 7. Footer Badge: School-Grade Rank + Stamped Challenge Code Box ---
  const footerH = isStory ? 180 : 120;
  const footerTop = sheetTop + sheetH - footerH - (isStory ? 62 : 38);

  // Dashed divider line above footer
  ctx.save();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(contentLeft, footerTop - 16);
  ctx.lineTo(contentRight, footerTop - 16);
  ctx.stroke();
  ctx.restore();

  // Left side: Rank Badge Pill + Score
  const badgeW = isStory ? 350 : 300;
  const badgeH = isStory ? 114 : 88;
  const badgeY = footerTop + (footerH - badgeH) / 2;
  drawRoundedRect(ctx, contentLeft, badgeY, badgeW, badgeH, 16);
  ctx.fillStyle = '#2B2B2B';
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = isStory
    ? "700 22px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 18px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#FBE98A';
  ctx.fillText('SCHOOL-GRADE RANK', contentLeft + 24, badgeY + badgeH * 0.34);
  ctx.font = isStory
    ? "700 42px 'Caveat', 'Patrick Hand', cursive"
    : "700 34px 'Caveat', 'Patrick Hand', cursive";
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    `${data.rankLabel}  ·  ${data.score} pts`,
    contentLeft + 24,
    badgeY + badgeH * 0.72,
  );

  // Right side: Honest Stamped Challenge Code Box (NO fake broken QR matrix!)
  const codeBoxW = isStory ? 410 : 385;
  const codeBoxH = isStory ? 114 : 88;
  const codeBoxX = contentRight - codeBoxW;
  drawRoundedRect(ctx, codeBoxX, badgeY, codeBoxW, codeBoxH, 14);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.strokeStyle = '#D85A30';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isStory
    ? "700 21px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 17px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#D85A30';
  ctx.fillText(
    'SEEDED CHALLENGE CODE',
    codeBoxX + codeBoxW / 2,
    badgeY + codeBoxH * 0.28,
  );
  ctx.font = isStory
    ? "700 40px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 32px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#1E293B';
  ctx.fillText(
    data.challengeCode,
    codeBoxX + codeBoxW / 2,
    badgeY + codeBoxH * 0.62,
  );
  ctx.font = isStory
    ? "700 17px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 14px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    'Open share link for same pages!',
    codeBoxX + codeBoxW / 2,
    badgeY + codeBoxH * 0.86,
  );
}

function drawStickyNoteTaunt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  tauntText: string,
  isStory: boolean,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(isStory ? -0.025 : 0.032);

  // Soft shadow
  ctx.fillStyle = 'rgba(43, 43, 43, 0.22)';
  drawRoundedRect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 8);
  ctx.fill();

  // Sticky note yellow body (#FBE98A)
  ctx.fillStyle = '#FBE98A';
  ctx.strokeStyle = '#B48A1E';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Translucent tape strip at top
  ctx.save();
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.strokeStyle = 'rgba(43, 43, 43, 0.2)';
  ctx.lineWidth = 2;
  ctx.fillRect(-58, -h / 2 - 14, 116, 30);
  ctx.strokeRect(-58, -h / 2 - 14, 116, 30);
  ctx.restore();

  // Handwritten taunt label + wrapped quote
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isStory
    ? "700 22px 'Patrick Hand', 'Comic Sans MS', cursive"
    : "700 18px 'Patrick Hand', 'Comic Sans MS', cursive";
  ctx.fillStyle = '#92400E';
  ctx.fillText('“NOTE TO RIVAL”', 0, -h * 0.27);

  ctx.font = isStory
    ? "700 58px 'Caveat', 'Patrick Hand', cursive"
    : "700 40px 'Caveat', 'Patrick Hand', cursive";
  ctx.fillStyle = '#1E293B';
  wrapCenteredText(ctx, `“${tauntText}”`, 0, h * 0.1, w - 38, isStory ? 56 : 40);

  ctx.restore();
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, x, startY + idx * lineHeight);
  });
}

export function canvasToPngBlob(
  canvas: HTMLCanvasElement,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
}
