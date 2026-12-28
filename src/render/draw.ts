import { TONE_MAP } from '../data/palettes';
import { COVER_HEIGHT, COVER_WIDTH, type ImageSettings } from '../types';

export type Align = 'left' | 'center' | 'right';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FontOptions {
  italic?: boolean;
  tracking?: number;
}

type Ctx2D = CanvasRenderingContext2D & { letterSpacing?: string };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

export function setFont(
  ctx: CanvasRenderingContext2D,
  weight: number | string,
  size: number,
  family: string,
  options: FontOptions = {},
): void {
  ctx.font = `${options.italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  (ctx as Ctx2D).letterSpacing = options.tracking ? `${options.tracking}px` : '0px';
}

export function drawLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
): void {
  if (!text) return;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: [number, string][],
): void {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, COVER_WIDTH, COVER_HEIGHT);
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const r = Math.min(Math.max(radius, 0), w / 2, h / 2);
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

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  rotation = 0,
): void {
  const k = radius * 0.2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(k, -k, radius, 0);
  ctx.quadraticCurveTo(k, k, 0, radius);
  ctx.quadraticCurveTo(-k, k, -radius, 0);
  ctx.quadraticCurveTo(-k, -k, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 文本换行与自适应字号
// ---------------------------------------------------------------------------

const NO_LINE_START = /^[，。！？、；：,.!?;:）)】」』》”’…—~～%％]/;
const TOKEN_RE = /[A-Za-z0-9@#&+._'’\-–—:/]+|\s+|[\s\S]/gu;

function tokenize(paragraph: string): string[] {
  return paragraph.match(TOKEN_RE) ?? [];
}

/** 按宽度逐字/逐词换行，保留用户输入的 \n 强制换行 */
export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    let current = '';
    const tokens = tokenize(trimmed);

    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        if (current && !current.endsWith(' ')) current += ' ';
        continue;
      }

      // 超长的英文单词 / 链接：按字符拆开
      const pieces = ctx.measureText(token).width > maxWidth ? Array.from(token) : [token];

      for (const piece of pieces) {
        const candidate = current + piece;
        if (ctx.measureText(candidate).width <= maxWidth || !current.trim()) {
          current = candidate;
        } else if (NO_LINE_START.test(piece)) {
          // 标点不落单在行首：宁可让这一行略微溢出
          current = candidate;
        } else {
          lines.push(current.trimEnd());
          current = piece;
        }
      }
    }

    if (current.trim()) lines.push(current.trimEnd());
  }

  return lines;
}

export function truncateLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number,
): string {
  if (ctx.measureText(line).width <= maxWidth) return line;
  const chars = Array.from(line);
  while (chars.length > 1) {
    chars.pop();
    const candidate = `${chars.join('').trimEnd()}…`;
    if (ctx.measureText(candidate).width <= maxWidth) return candidate;
  }
  return '…';
}

export interface FitOptions {
  maxWidth: number;
  maxLines: number;
  maxSize: number;
  minSize: number;
  weight: number | string;
  family: string;
  lineHeight?: number;
  tracking?: number;
  italic?: boolean;
  step?: number;
}

export interface FittedText {
  size: number;
  lines: string[];
  lineHeight: number;
  height: number;
}

/** 在 maxSize → minSize 之间寻找能放进 maxLines 的最大字号 */
export function fitText(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  opts: FitOptions,
): FittedText {
  const text = rawText.trim();
  const lineHeight = opts.lineHeight ?? 1.2;
  const step = opts.step ?? 2;

  if (!text) {
    return { size: opts.maxSize, lines: [], lineHeight: 0, height: 0 };
  }

  const wrapAt = (size: number) => {
    setFont(ctx, opts.weight, size, opts.family, { tracking: opts.tracking, italic: opts.italic });
    return wrapText(ctx, text, opts.maxWidth);
  };

  for (let size = opts.maxSize; size >= opts.minSize; size -= step) {
    const lines = wrapAt(size);
    if (lines.length <= opts.maxLines) {
      const lh = size * lineHeight;
      return { size, lines, lineHeight: lh, height: lines.length * lh };
    }
  }

  const size = opts.minSize;
  let lines = wrapAt(size);
  if (lines.length > opts.maxLines) {
    lines = lines.slice(0, opts.maxLines);
    lines[lines.length - 1] = truncateLine(ctx, lines[lines.length - 1], opts.maxWidth);
  }
  const lh = size * lineHeight;
  return { size, lines, lineHeight: lh, height: lines.length * lh };
}

export interface SingleLineFit {
  size: number;
  text: string;
}

export function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  opts: Omit<FitOptions, 'maxLines'>,
): SingleLineFit {
  const text = rawText.replace(/\s*\n\s*/g, ' ').trim();
  if (!text) return { size: opts.maxSize, text: '' };

  const step = opts.step ?? 1;
  for (let size = opts.maxSize; size >= opts.minSize; size -= step) {
    setFont(ctx, opts.weight, size, opts.family, { tracking: opts.tracking, italic: opts.italic });
    if (ctx.measureText(text).width <= opts.maxWidth) {
      return { size, text };
    }
  }
  const size = opts.minSize;
  setFont(ctx, opts.weight, size, opts.family, { tracking: opts.tracking, italic: opts.italic });
  return { size, text: truncateLine(ctx, text, opts.maxWidth) };
}

/** 以 yTop 为顶部绘制多行文字（行内垂直居中，行距稳定） */
export function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  yTop: number,
  lineHeight: number,
  align: Align = 'left',
): void {
  for (let i = 0; i < lines.length; i += 1) {
    drawLine(ctx, lines[i], x, yTop + lineHeight * (i + 0.5), align);
  }
}

// ---------------------------------------------------------------------------
// 图片绘制
// ---------------------------------------------------------------------------

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  rect: Rect,
  settings: ImageSettings,
): void {
  const { x, y, w, h } = rect;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (!img || !img.complete || img.naturalWidth === 0) {
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#4a4339');
    bg.addColorStop(1, '#211d18');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    drawSparkle(ctx, x + w / 2, y + h / 2 - 26, 34, 'rgba(255, 244, 230, 0.55)');
    setFont(ctx, 500, 26, '"Noto Sans SC", sans-serif', { tracking: 2 });
    ctx.fillStyle = 'rgba(255, 244, 230, 0.7)';
    drawLine(ctx, '正在准备封面…', x + w / 2, y + h / 2 + 38, 'center');
    ctx.restore();
    return;
  }

  const zoom = clamp(settings.zoom, 1, 2.5);
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const overflowX = Math.max(0, (dw - w) / 2);
  const overflowY = Math.max(0, (dh - h) / 2);
  const dx = x + (w - dw) / 2 + clamp(settings.x, -1, 1) * overflowX;
  const dy = y + (h - dh) / 2 + clamp(settings.y, -1, 1) * overflowY;

  const filter = TONE_MAP[settings.tone]?.filter ?? 'none';
  const supportsFilter = typeof ctx.filter === 'string';
  if (supportsFilter) ctx.filter = filter;
  ctx.drawImage(img, dx, dy, dw, dh);
  if (supportsFilter) ctx.filter = 'none';

  if (settings.dim > 0) {
    ctx.fillStyle = `rgba(10, 8, 7, ${clamp(settings.dim, 0, 0.7)})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 胶片颗粒（固定种子，保证预览与导出完全一致）
// ---------------------------------------------------------------------------

let grainTile: HTMLCanvasElement | null = null;

function getGrainTile(): HTMLCanvasElement | null {
  if (grainTile) return grainTile;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 180;
  tile.height = 180;
  const g = tile.getContext('2d');
  if (!g) return null;
  const imageData = g.createImageData(tile.width, tile.height);
  let seed = 20260214;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < imageData.data.length; i += 4) {
    const white = random() > 0.48;
    const value = white ? 255 : 0;
    imageData.data[i] = value;
    imageData.data[i + 1] = value;
    imageData.data[i + 2] = value;
    imageData.data[i + 3] = Math.floor(random() * 96);
  }
  g.putImageData(imageData, 0, 0);
  grainTile = tile;
  return tile;
}

export function drawGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.4,
): void {
  const tile = getGrainTile();
  if (!tile) return;
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** 在旋转坐标系中画一段胶带 */
export function drawTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg: number,
  fill: string,
  lineColor: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillStyle = fill;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.32;
  for (let y = -h / 2 + 12; y < h / 2; y += 11) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, y);
    ctx.lineTo(w / 2 - 6, y);
    ctx.stroke();
  }
  ctx.restore();
}
