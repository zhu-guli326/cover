import { loadPortrait } from '../lib/portrait';

export const FONT_SERIF = '"Noto Serif SC", "Songti SC", "STSong", serif';
export const FONT_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
export const FONT_DISPLAY = '"DM Sans Variable", "Noto Sans SC", sans-serif';
export const FONT_PLAYFAIR = '"Playfair Display", "Noto Serif SC", serif';
export const FONT_ANTON = '"Anton", "DM Sans Variable", sans-serif';

const FONT_SPECS: { font: string; sample: string }[] = [
  { font: '400 48px "Noto Sans SC"', sample: '封面标题副标题署名' },
  { font: '500 48px "Noto Sans SC"', sample: '封面标题副标题署名' },
  { font: '700 48px "Noto Sans SC"', sample: '封面标题副标题署名' },
  { font: '900 48px "Noto Sans SC"', sample: '封面标题副标题署名' },
  { font: '700 48px "Noto Serif SC"', sample: '封面标题副标题署名' },
  { font: '900 48px "Noto Serif SC"', sample: '封面标题副标题署名' },
  { font: '500 32px "Playfair Display"', sample: 'Cover Story 0123456789' },
  { font: '600 32px "Playfair Display"', sample: 'Cover Story 0123456789' },
  { font: 'italic 500 32px "Playfair Display"', sample: 'Cover Story 0123456789' },
  { font: '400 32px "Anton"', sample: 'VOL. 01 0123456789' },
  { font: '600 24px "DM Sans Variable"', sample: 'COVER STORY 0123456789' },
  { font: '700 24px "DM Sans Variable"', sample: 'COVER STORY 0123456789' },
];

const FALLBACK_SAMPLE = '封面标题副标题 0123456789 COVER STORY VOL. NO. SWIPE FOR MORE →';

let loadedSample = '';

/**
 * Canvas 不会像 DOM 那样自动等待字体子集加载。
 * 在绘制 / 导出前用实际文案主动触发一次字体加载，避免首帧回退字体。
 */
export async function ensureCoverFonts(sample: string): Promise<void> {
  await loadPortrait();
  const text = `${sample}${FALLBACK_SAMPLE}`;
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.all(
      FONT_SPECS.map((spec) => document.fonts.load(spec.font, `${spec.sample}${text}`)),
    );
    loadedSample = text;
  } catch {
    // 字体加载失败时直接回退到系统字体，不影响导出
  }
}

export function getLoadedSample(): string {
  return loadedSample;
}
