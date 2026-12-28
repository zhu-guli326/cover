import { TONE_MAP } from '../data/palettes';
import {
  COVER_HEIGHT as H,
  COVER_WIDTH as W,
  type CoverState,
  type ImageSettings,
  type Palette,
  type SchemeId,
} from '../types';
import {
  clamp,
  drawCoverImage,
  drawGradient,
  drawGrain,
  drawLine,
  drawLines,
  drawSparkle,
  drawTape,
  fitSingleLine,
  fitText,
  roundRectPath,
  setFont,
  withAlpha,
} from './draw';
import { FONT_ANTON, FONT_DISPLAY, FONT_SANS, FONT_SERIF } from './fonts';

function getImageSettings(state: CoverState): ImageSettings {
  return {
    zoom: state.imageZoom,
    x: state.imageX,
    y: state.imageY,
    tone: state.tone,
    dim: state.dim,
  };
}

function getDisplayText(state: CoverState) {
  return {
    title: state.title.trim() || '你的封面\n标题写这里',
    subtitle: state.subtitle.trim(),
    kicker: state.kicker.trim() || 'COVER STORY',
    author: state.author.trim() || '@你的名字',
  };
}

// ---------------------------------------------------------------------------
// 01 · 杂志封面 EDITORIAL
// ---------------------------------------------------------------------------
function drawEditorial(ctx: CanvasRenderingContext2D, state: CoverState, p: Palette, image: HTMLImageElement | null) {
  const { title, subtitle, kicker, author } = getDisplayText(state);
  const fg = p.photoText;

  ctx.fillStyle = '#151311';
  ctx.fillRect(0, 0, W, H);
  drawCoverImage(ctx, image, { x: 0, y: 0, w: W, h: H }, getImageSettings(state));

  // 顶部与底部的明暗过渡
  drawGradient(ctx, 0, 0, 0, 560, [
    [0, 'rgba(8, 7, 6, 0.62)'],
    [1, 'rgba(8, 7, 6, 0)'],
  ]);
  drawGradient(ctx, 0, 480, 0, H, [
    [0, 'rgba(8, 7, 6, 0)'],
    [0.25, 'rgba(8, 7, 6, 0.24)'],
    [0.55, 'rgba(8, 7, 6, 0.60)'],
    [0.78, 'rgba(8, 7, 6, 0.84)'],
    [1, 'rgba(8, 7, 6, 0.95)'],
  ]);
  drawGrain(ctx, W, H, 0.22);

  // 顶部栏目条
  ctx.fillStyle = p.glow;
  ctx.fillRect(84, 79, 16, 16);
  const kickerFit = fitSingleLine(ctx, kicker.toUpperCase(), {
    maxWidth: 700,
    maxSize: 26,
    minSize: 18,
    weight: 700,
    family: FONT_SANS,
    tracking: 3.4,
  });
  setFont(ctx, 700, kickerFit.size, FONT_SANS, { tracking: 3.4 });
  ctx.fillStyle = withAlpha(fg, 0.96);
  drawLine(ctx, kickerFit.text, 118, 88, 'left');

  setFont(ctx, 700, 23, FONT_DISPLAY, { tracking: 4 });
  ctx.fillStyle = withAlpha(fg, 0.86);
  drawLine(ctx, 'NO. 01', W - 84, 88, 'right');

  ctx.fillStyle = withAlpha(fg, 0.26);
  ctx.fillRect(84, 132, W - 168, 2);

  // 底部标题、副标题
  const subFit = subtitle
    ? fitText(ctx, subtitle, {
        maxWidth: 1000,
        maxLines: 2,
        maxSize: 36,
        minSize: 24,
        weight: 500,
        family: FONT_SANS,
        lineHeight: 1.5,
        tracking: 0.6,
      })
    : null;
  const subBottom = 1496;
  const subTop = subFit ? subBottom - subFit.height : subBottom;

  const manualBreaks = (title.match(/\n/g) ?? []).length;
  const titleFit = fitText(ctx, title, {
    maxWidth: 1074,
    maxLines: manualBreaks >= 2 ? 3 : 2,
    maxSize: 152,
    minSize: 72,
    weight: 900,
    family: FONT_SERIF,
    lineHeight: 1.13,
    tracking: 2,
  });
  const titleBottom = subFit ? subTop - 32 : subBottom;
  const titleTop = titleBottom - titleFit.height;

  // 标题上方的小色条
  ctx.fillStyle = p.glow;
  ctx.fillRect(84, titleTop - 38, 66, 7);

  if (titleFit.lines.length) {
    setFont(ctx, 900, titleFit.size, FONT_SERIF, { tracking: 2 });
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = fg;
    drawLines(ctx, titleFit.lines, 84, titleTop, titleFit.lineHeight);
    ctx.restore();
  }

  if (subFit && subFit.lines.length) {
    setFont(ctx, 500, subFit.size, FONT_SANS, { tracking: 0.6 });
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = withAlpha(fg, 0.92);
    drawLines(ctx, subFit.lines, 84, subTop, subFit.lineHeight);
    ctx.restore();
  }

  // 页脚
  ctx.fillStyle = withAlpha(fg, 0.3);
  ctx.fillRect(84, 1538, W - 168, 2);

  ctx.fillStyle = p.glow;
  ctx.beginPath();
  ctx.arc(90, 1586, 6, 0, Math.PI * 2);
  ctx.fill();
  const authorFit = fitSingleLine(ctx, author, {
    maxWidth: 560,
    maxSize: 27,
    minSize: 20,
    weight: 500,
    family: FONT_SANS,
    tracking: 0.6,
  });
  setFont(ctx, 500, authorFit.size, FONT_SANS, { tracking: 0.6 });
  ctx.fillStyle = withAlpha(fg, 0.92);
  drawLine(ctx, authorFit.text, 108, 1586, 'left');

  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 3.2 });
  ctx.fillStyle = withAlpha(fg, 0.82);
  drawLine(ctx, 'SWIPE FOR MORE →', W - 84, 1586, 'right');
}

// ---------------------------------------------------------------------------
// 02 · 大字海报 BOLD TYPE
// ---------------------------------------------------------------------------
function drawBold(ctx: CanvasRenderingContext2D, state: CoverState, p: Palette, image: HTMLImageElement | null) {
  const { title, subtitle, kicker, author } = getDisplayText(state);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // 上图下文
  const imageBottom = 940;
  drawCoverImage(ctx, image, { x: 0, y: 0, w: W, h: imageBottom }, getImageSettings(state));

  // 跨在图片下沿的色条
  ctx.fillStyle = p.accent;
  ctx.fillRect(0, imageBottom - 14, 232, 14);

  // 栏目胶囊
  const pillFit = fitSingleLine(ctx, kicker.toUpperCase(), {
    maxWidth: 620,
    maxSize: 27,
    minSize: 19,
    weight: 700,
    family: FONT_SANS,
    tracking: 2.2,
  });
  setFont(ctx, 700, pillFit.size, FONT_SANS, { tracking: 2.2 });
  const pillW = ctx.measureText(pillFit.text).width + 56;
  const pillY = 58;
  const pillH = 62;
  roundRectPath(ctx, 64, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = p.accent;
  ctx.fill();
  ctx.fillStyle = p.onAccent;
  drawLine(ctx, pillFit.text, 64 + 28, pillY + pillH / 2 + 1, 'left');

  // 右上角期数徽章
  const badgeX = W - 128;
  const badgeY = 126;
  ctx.fillStyle = p.accent2;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.onAccent2;
  setFont(ctx, 700, 15, FONT_DISPLAY, { tracking: 2.6 });
  drawLine(ctx, 'VOL.', badgeX, badgeY - 18, 'center');
  setFont(ctx, 400, 44, FONT_ANTON, { tracking: 1.5 });
  drawLine(ctx, '01', badgeX + 1, badgeY + 16, 'center');

  // 图下内容区
  ctx.fillStyle = p.accent;
  ctx.fillRect(72, 992, 34, 6);
  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 4.2 });
  ctx.fillStyle = p.muted;
  drawLine(ctx, 'FEATURE STORY', 122, 996, 'left');
  drawLine(ctx, 'NO. 01', W - 72, 996, 'right');

  const subFit = subtitle
    ? fitText(ctx, subtitle, {
        maxWidth: 1030,
        maxLines: 2,
        maxSize: 34,
        minSize: 24,
        weight: 500,
        family: FONT_SANS,
        lineHeight: 1.48,
        tracking: 0.4,
      })
    : null;
  const subBottom = 1510;
  const subTop = subFit ? subBottom - subFit.height : subBottom;

  const titleFit = fitText(ctx, title, {
    maxWidth: 1100,
    maxLines: 2,
    maxSize: 156,
    minSize: 84,
    weight: 900,
    family: FONT_SANS,
    lineHeight: 1.08,
    tracking: 0.4,
  });
  const titleBottom = subFit ? subTop - 24 : subBottom;
  const titleTop = titleBottom - titleFit.height;

  if (titleFit.lines.length) {
    setFont(ctx, 900, titleFit.size, FONT_SANS, { tracking: 0.4 });
    ctx.fillStyle = p.ink;
    drawLines(ctx, titleFit.lines, 68, titleTop, titleFit.lineHeight);
  }

  if (subFit && subFit.lines.length) {
    setFont(ctx, 500, subFit.size, FONT_SANS, { tracking: 0.4 });
    ctx.fillStyle = p.muted;
    drawLines(ctx, subFit.lines, 72, subTop, subFit.lineHeight);
  }

  // 页脚
  ctx.fillStyle = withAlpha(p.ink, 0.16);
  ctx.fillRect(72, 1544, W - 144, 2);

  ctx.fillStyle = p.accent;
  ctx.fillRect(72, 1585, 13, 13);
  const authorFit = fitSingleLine(ctx, author, {
    maxWidth: 560,
    maxSize: 27,
    minSize: 20,
    weight: 700,
    family: FONT_SANS,
    tracking: 0.4,
  });
  setFont(ctx, 700, authorFit.size, FONT_SANS, { tracking: 0.4 });
  ctx.fillStyle = p.ink;
  drawLine(ctx, authorFit.text, 100, 1592, 'left');

  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 3 });
  ctx.fillStyle = p.muted;
  drawLine(ctx, 'SAVE THIS NOTE →', W - 72, 1592, 'right');
}

// ---------------------------------------------------------------------------
// 03 · 留白画框 GALLERY
// ---------------------------------------------------------------------------
function drawGallery(ctx: CanvasRenderingContext2D, state: CoverState, p: Palette, image: HTMLImageElement | null) {
  const { title, subtitle, kicker, author } = getDisplayText(state);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // 细边框
  ctx.strokeStyle = withAlpha(p.ink, 0.16);
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  // 顶部信息
  drawSparkle(ctx, 94, 79, 12, p.accent);
  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 4 });
  ctx.fillStyle = withAlpha(p.ink, 0.82);
  drawLine(ctx, 'VOL. 01 · VISUAL NOTES', 118, 79, 'left');

  const kickerFit = fitSingleLine(ctx, kicker.toUpperCase(), {
    maxWidth: 470,
    maxSize: 22,
    minSize: 16,
    weight: 700,
    family: FONT_SANS,
    tracking: 3,
  });
  setFont(ctx, 700, kickerFit.size, FONT_SANS, { tracking: 3 });
  ctx.fillStyle = p.muted;
  drawLine(ctx, kickerFit.text, W - 88, 79, 'right');

  // 画框
  const fx = 80;
  const fy = 116;
  const fw = 1082;
  const fh = 1046;
  const mat = 24;

  // 画框左上角的小标签
  ctx.fillStyle = p.accent;
  ctx.fillRect(fx, fy - 12, 76, 24);

  ctx.save();
  ctx.shadowColor = 'rgba(20, 15, 10, 0.22)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = p.paper;
  roundRectPath(ctx, fx, fy, fw, fh, 8);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = withAlpha(p.ink, 0.08);
  ctx.lineWidth = 2;
  roundRectPath(ctx, fx, fy, fw, fh, 8);
  ctx.stroke();

  drawCoverImage(
    ctx,
    image,
    { x: fx + mat, y: fy + mat, w: fw - mat * 2, h: fh - mat * 2 },
    getImageSettings(state),
  );
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(fx + mat, fy + mat, fw - mat * 2, fh - mat * 2);

  // 留白区：标题 + 星芒
  const titleTop = 1202;
  const titleFit = fitText(ctx, title, {
    maxWidth: 980,
    maxLines: 2,
    maxSize: 108,
    minSize: 64,
    weight: 700,
    family: FONT_SERIF,
    lineHeight: 1.2,
    tracking: 1.4,
  });
  if (titleFit.lines.length) {
    setFont(ctx, 700, titleFit.size, FONT_SERIF, { tracking: 1.4 });
    ctx.fillStyle = p.ink;
    drawLines(ctx, titleFit.lines, 88, titleTop, titleFit.lineHeight);
  }

  drawSparkle(ctx, W - 132, 1264, 26, p.accent, 0.15);
  drawSparkle(ctx, W - 92, 1310, 11, withAlpha(p.ink, 0.35), -0.2);

  if (subtitle) {
    const subFit = fitSingleLine(ctx, subtitle, {
      maxWidth: 980,
      maxSize: 32,
      minSize: 22,
      weight: 500,
      family: FONT_SANS,
      tracking: 0.8,
    });
    setFont(ctx, 500, subFit.size, FONT_SANS, { tracking: 0.8 });
    ctx.fillStyle = p.muted;
    drawLine(ctx, subFit.text, 88, 1504, 'left');
  }

  // 页脚
  ctx.fillStyle = withAlpha(p.ink, 0.16);
  ctx.fillRect(88, 1546, W - 176, 2);

  const authorFit = fitSingleLine(ctx, author, {
    maxWidth: 560,
    maxSize: 27,
    minSize: 20,
    weight: 700,
    family: FONT_SANS,
    tracking: 0.4,
  });
  setFont(ctx, 700, authorFit.size, FONT_SANS, { tracking: 0.4 });
  ctx.fillStyle = p.ink;
  drawLine(ctx, authorFit.text, 88, 1590, 'left');

  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 3.2 });
  ctx.fillStyle = p.muted;
  drawLine(ctx, 'SWIPE →', W - 88, 1590, 'right');
}

// ---------------------------------------------------------------------------
// 04 · 便签拼贴 COLLAGE
// ---------------------------------------------------------------------------
function drawCollage(ctx: CanvasRenderingContext2D, state: CoverState, p: Palette, image: HTMLImageElement | null) {
  const { title, subtitle, kicker, author } = getDisplayText(state);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // 波点底纹
  ctx.fillStyle = withAlpha(p.ink, 0.08);
  let row = 0;
  for (let y = 26; y < H; y += 38, row += 1) {
    const shift = row % 2 === 0 ? 0 : 19;
    for (let x = 26 + shift; x < W; x += 38) {
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 背景几何色块
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(W - 86, 250, 212, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = withAlpha(p.accent2, 0.22);
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.arc(52, H - 176, 196, 0, Math.PI * 2);
  ctx.stroke();

  // 拍立得相纸
  const cw = 936;
  const ch = 956;
  const pad = 28;
  const iw = cw - pad * 2;
  const ih = ch - pad * 2;
  const px = W / 2 + 6;
  const py = 618;

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((-3.6 * Math.PI) / 180);

  ctx.save();
  ctx.shadowColor = 'rgba(22, 16, 11, 0.28)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 24;
  ctx.shadowOffsetX = 8;
  ctx.fillStyle = p.paper;
  roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 10);
  ctx.fill();
  ctx.restore();

  drawCoverImage(ctx, image, { x: -iw / 2, y: -ih / 2, w: iw, h: ih }, getImageSettings(state));
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-iw / 2, -ih / 2, iw, ih);
  ctx.restore();

  // 两条和纸胶带
  drawTape(ctx, 307, 158, 206, 52, -16, withAlpha(p.accent2, 0.86), withAlpha(p.onAccent2, 0.9));
  drawTape(ctx, 905, 121, 194, 50, 11, withAlpha(p.accent2, 0.86), withAlpha(p.onAccent2, 0.9));

  // 顶部栏目标签
  const pillFit = fitSingleLine(ctx, kicker.toUpperCase(), {
    maxWidth: 560,
    maxSize: 26,
    minSize: 18,
    weight: 700,
    family: FONT_SANS,
    tracking: 2,
  });
  setFont(ctx, 700, pillFit.size, FONT_SANS, { tracking: 2 });
  const pillW = ctx.measureText(pillFit.text).width + 56;
  const pillH = 62;
  const pillCx = 64 + pillW / 2;
  const pillCy = 64 + pillH / 2;

  ctx.save();
  ctx.translate(pillCx, pillCy);
  ctx.rotate((-5.5 * Math.PI) / 180);
  ctx.save();
  ctx.shadowColor = 'rgba(20, 14, 10, 0.2)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
  ctx.fillStyle = p.accent;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = p.onAccent;
  drawLine(ctx, pillFit.text, 0, 1, 'center');
  ctx.restore();

  // 手账标题条
  const titleFit = fitText(ctx, title, {
    maxWidth: 910,
    maxLines: 2,
    maxSize: 122,
    minSize: 66,
    weight: 900,
    family: FONT_SANS,
    lineHeight: 1.04,
    tracking: 0.6,
  });

  if (titleFit.lines.length) {
    const stripH = Math.round(titleFit.size * 1.27);
    const gap = 12;
    const totalH = titleFit.lines.length * stripH + (titleFit.lines.length - 1) * gap;
    const stripBottom = 1442;
    const startTop = stripBottom - totalH;
    const text1 = p.id === 'tomato' ? '#7A1E0F' : p.bg;

    titleFit.lines.forEach((line, index) => {
      setFont(ctx, 900, titleFit.size, FONT_SANS, { tracking: 0.6 });
      const textW = ctx.measureText(line).width;
      const stripW = textW + 72;
      const left = index === 0 ? 86 : 127;
      const cx = left + stripW / 2;
      const cy = startTop + index * (stripH + gap) + stripH / 2;
      const angle = index === 0 ? -2.4 : 1.5;
      const fill = index === 0 ? p.ink : p.accent2;
      const textColor = index === 0 ? text1 : p.onAccent2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.save();
      ctx.shadowColor = 'rgba(20, 14, 10, 0.22)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      roundRectPath(ctx, -stripW / 2, -stripH / 2, stripW, stripH, 8);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = textColor;
      drawLine(ctx, line, 0, 2, 'center');
      ctx.restore();
    });
  }

  // 副标题纸条
  if (subtitle) {
    const subFit = fitSingleLine(ctx, subtitle, {
      maxWidth: 930,
      maxSize: 32,
      minSize: 22,
      weight: 700,
      family: FONT_SANS,
      tracking: 0.8,
    });
    setFont(ctx, 700, subFit.size, FONT_SANS, { tracking: 0.8 });
    const textW = ctx.measureText(subFit.text).width;
    const cardW = Math.min(textW + 64, 1004);
    const cardH = 68;
    const cx = 96 + cardW / 2;
    const cy = 1474 + cardH / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-1.2 * Math.PI) / 180);
    ctx.save();
    ctx.shadowColor = 'rgba(20, 14, 10, 0.18)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 6);
    ctx.fillStyle = p.paper;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = p.ink;
    drawLine(ctx, subFit.text, -cardW / 2 + 32, 1, 'left');
    ctx.restore();
  }

  // 页脚
  ctx.fillStyle = p.accent;
  ctx.fillRect(96, 1591, 14, 14);
  const authorFit = fitSingleLine(ctx, author, {
    maxWidth: 560,
    maxSize: 26,
    minSize: 19,
    weight: 700,
    family: FONT_SANS,
    tracking: 0.4,
  });
  setFont(ctx, 700, authorFit.size, FONT_SANS, { tracking: 0.4 });
  ctx.fillStyle = p.ink;
  drawLine(ctx, authorFit.text, 124, 1598, 'left');

  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 3 });
  ctx.fillStyle = withAlpha(p.ink, 0.65);
  drawLine(ctx, 'SWIPE →', W - 92, 1598, 'right');
}

// ---------------------------------------------------------------------------
// 05 · 氛围电影 CINEMATIC
// ---------------------------------------------------------------------------
function drawFilm(ctx: CanvasRenderingContext2D, state: CoverState, p: Palette, image: HTMLImageElement | null) {
  const { title, subtitle, kicker, author } = getDisplayText(state);
  const fg = p.photoText;

  ctx.fillStyle = '#0d0c0b';
  ctx.fillRect(0, 0, W, H);
  drawCoverImage(ctx, image, { x: 0, y: 0, w: W, h: H }, getImageSettings(state));

  // 轻微的整体色调
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  drawGradient(ctx, 0, 0, 0, 480, [
    [0, 'rgba(6, 6, 6, 0.64)'],
    [1, 'rgba(6, 6, 6, 0)'],
  ]);
  drawGradient(ctx, 0, 640, 0, H, [
    [0, 'rgba(6, 6, 6, 0)'],
    [0.45, 'rgba(6, 6, 6, 0.42)'],
    [0.8, 'rgba(6, 6, 6, 0.82)'],
    [1, 'rgba(6, 6, 6, 0.94)'],
  ]);

  // 标题区域再压暗一点，保证白字可读
  const radial = ctx.createRadialGradient(W / 2, 810, 60, W / 2, 810, 640);
  radial.addColorStop(0, 'rgba(6, 6, 6, 0.34)');
  radial.addColorStop(0.62, 'rgba(6, 6, 6, 0.16)');
  radial.addColorStop(1, 'rgba(6, 6, 6, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 160, W, 1300);

  drawGrain(ctx, W, H, 0.5);

  // 内边框
  ctx.strokeStyle = withAlpha(fg, 0.5);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // 顶部刊头
  const kickerFit = fitSingleLine(ctx, kicker.toUpperCase(), {
    maxWidth: 900,
    maxSize: 25,
    minSize: 17,
    weight: 700,
    family: FONT_SANS,
    tracking: 6,
  });
  setFont(ctx, 700, kickerFit.size, FONT_SANS, { tracking: 6 });
  ctx.fillStyle = withAlpha(fg, 0.94);
  drawLine(ctx, kickerFit.text, W / 2, 114, 'center');

  ctx.fillStyle = p.glow;
  roundRectPath(ctx, W / 2 - 26, 146, 52, 4, 2);
  ctx.fill();

  // 居中内容块
  const manualBreaks = (title.match(/\n/g) ?? []).length;
  const titleFit = fitText(ctx, title, {
    maxWidth: 980,
    maxLines: manualBreaks >= 2 ? 3 : 2,
    maxSize: 132,
    minSize: 64,
    weight: 900,
    family: FONT_SERIF,
    lineHeight: 1.24,
    tracking: 3,
  });
  const subFit = subtitle
    ? fitText(ctx, subtitle, {
        maxWidth: 840,
        maxLines: 2,
        maxSize: 35,
        minSize: 24,
        weight: 500,
        family: FONT_SANS,
        lineHeight: 1.55,
        tracking: 1.2,
      })
    : null;

  const ornamentArea = 30;
  const ornGap = 34;
  const lineGapTop = 40;
  const lineGapBottom = 38;
  const hasSub = Boolean(subFit && subFit.lines.length);
  const totalH =
    ornamentArea +
    ornGap +
    titleFit.height +
    (hasSub ? lineGapTop + 4 + lineGapBottom + (subFit?.height ?? 0) : 0);
  const blockCenter = 790;
  const y = blockCenter - totalH / 2;

  // 星芒装饰
  drawSparkle(ctx, W / 2, y + 15, 14, p.glow);
  drawSparkle(ctx, W / 2 - 28, y + 20, 5.5, withAlpha(p.glow, 0.72), 0.3);
  drawSparkle(ctx, W / 2 + 28, y + 12, 4.5, withAlpha(p.glow, 0.6), -0.2);

  const titleTop = y + ornamentArea + ornGap;
  if (titleFit.lines.length) {
    setFont(ctx, 900, titleFit.size, FONT_SERIF, { tracking: 3 });
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = fg;
    drawLines(ctx, titleFit.lines, W / 2, titleTop, titleFit.lineHeight, 'center');
    ctx.restore();
  }

  const lineY = titleTop + titleFit.height + lineGapTop;
  ctx.fillStyle = p.glow;
  roundRectPath(ctx, W / 2 - 39, lineY, 78, 4, 2);
  ctx.fill();

  if (hasSub && subFit) {
    const subTop = lineY + 4 + lineGapBottom;
    setFont(ctx, 500, subFit.size, FONT_SANS, { tracking: 1.2 });
    ctx.fillStyle = withAlpha(fg, 0.93);
    drawLines(ctx, subFit.lines, W / 2, subTop, subFit.lineHeight, 'center');
  }

  // 页脚
  ctx.fillStyle = withAlpha(fg, 0.28);
  ctx.fillRect(82, 1526, W - 164, 2);

  const authorFit = fitSingleLine(ctx, author, {
    maxWidth: 560,
    maxSize: 26,
    minSize: 19,
    weight: 500,
    family: FONT_SANS,
    tracking: 0.8,
  });
  setFont(ctx, 500, authorFit.size, FONT_SANS, { tracking: 0.8 });
  ctx.fillStyle = withAlpha(fg, 0.9);
  drawLine(ctx, authorFit.text, 82, 1580, 'left');

  setFont(ctx, 700, 21, FONT_DISPLAY, { tracking: 3.2 });
  ctx.fillStyle = withAlpha(fg, 0.82);
  drawLine(ctx, 'SWIPE →', W - 82, 1580, 'right');
}

// ---------------------------------------------------------------------------

export function drawCover(
  ctx: CanvasRenderingContext2D,
  state: CoverState,
  scheme: SchemeId,
  palette: Palette,
  image: HTMLImageElement | null,
): void {
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (scheme) {
    case 'bold':
      drawBold(ctx, state, palette, image);
      break;
    case 'gallery':
      drawGallery(ctx, state, palette, image);
      break;
    case 'collage':
      drawCollage(ctx, state, palette, image);
      break;
    case 'film':
      drawFilm(ctx, state, palette, image);
      break;
    case 'editorial':
    default:
      drawEditorial(ctx, state, palette, image);
      break;
  }

  ctx.restore();
}

/** 供导出使用：把当前状态画到 1242×1656 的离屏画布 */
export function renderCoverCanvas(
  state: CoverState,
  scheme: SchemeId,
  palette: Palette,
  image: HTMLImageElement | null,
  canvas: HTMLCanvasElement,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / W, canvas.height / H);
  drawCover(ctx, state, scheme, palette, image);
  ctx.restore();
}

export { TONE_MAP, clamp };
