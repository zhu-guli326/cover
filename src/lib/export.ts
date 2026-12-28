import JSZip from 'jszip';
import { PALETTE_MAP, SCHEMES, SCHEME_MAP } from '../data/palettes';
import { renderCoverCanvas } from '../render/cover';
import { ensureCoverFonts } from '../render/fonts';
import { COVER_HEIGHT, COVER_WIDTH, type CoverState, type SchemeId } from '../types';

function fontSample(state: CoverState): string {
  return `${state.title}${state.subtitle}${state.kicker}${state.author}`;
}

function paletteFor(state: CoverState) {
  return PALETTE_MAP[state.paletteId] ?? PALETTE_MAP.butter;
}

function safeName(input: string): string {
  const cleaned = input
    .replace(/…/g, '')
    .replace(/[\\/:*?"<>|\s]+/g, '')
    .slice(0, 24);
  return cleaned || '未命名';
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function renderBlob(
  state: CoverState,
  scheme: SchemeId,
  image: HTMLImageElement,
): Promise<Blob> {
  await ensureCoverFonts(fontSample(state));
  const canvas = document.createElement('canvas');
  canvas.width = COVER_WIDTH;
  canvas.height = COVER_HEIGHT;
  renderCoverCanvas(state, scheme, paletteFor(state), image, canvas);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('生成图片失败'));
    }, 'image/png');
  });
}

export async function exportSingleCover(
  state: CoverState,
  scheme: SchemeId,
  image: HTMLImageElement,
): Promise<void> {
  const blob = await renderBlob(state, scheme, image);
  const filename = `小红书封面_${SCHEME_MAP[scheme].name}_${safeName(state.title)}.png`;
  downloadBlob(blob, filename);
}

export async function exportAllCovers(
  state: CoverState,
  image: HTMLImageElement,
): Promise<void> {
  const zip = new JSZip();
  const baseName = safeName(state.title);

  for (let i = 0; i < SCHEMES.length; i += 1) {
    const scheme = SCHEMES[i];
    const blob = await renderBlob(state, scheme.id, image);
    zip.file(`0${i + 1}_${scheme.name}_${baseName}.png`, blob);
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
  });
  downloadBlob(zipBlob, `小红书封面_全部版式_${baseName}.zip`);
}
