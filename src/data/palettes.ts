import type { Palette, SchemeId, SchemeMeta, ToneId } from '../types';

export const PALETTES: Palette[] = [
  {
    id: 'lime',
    name: '荧光黄',
    en: 'LIME',
    bg: '#F7F7F5',
    ink: '#0A0A0B',
    muted: '#55555C',
    paper: '#FFFFFF',
    accent: '#EAF53B',
    onAccent: '#0A0A0B',
    accent2: '#2F62F0',
    onAccent2: '#FFFFFF',
    glow: '#EAF53B',
    photoText: '#FFFFFF',
  },
  {
    id: 'butter',
    name: '奶油杏',
    en: 'BUTTER',
    bg: '#F2E7D3',
    ink: '#231C15',
    muted: '#8B7A66',
    paper: '#FFFBF3',
    accent: '#E4512B',
    onAccent: '#FFF8EC',
    accent2: '#F1C75B',
    onAccent2: '#2B2117',
    glow: '#FFB45E',
    photoText: '#FFF9F0',
  },
  {
    id: 'ink',
    name: '墨黑红',
    en: 'MIDNIGHT',
    bg: '#171614',
    ink: '#F4EDE1',
    muted: '#A79E90',
    paper: '#22211E',
    accent: '#FF5B38',
    onAccent: '#1B1410',
    accent2: '#E8C36A',
    onAccent2: '#1D1710',
    glow: '#FF6A45',
    photoText: '#FFF8ED',
  },
  {
    id: 'tomato',
    name: '番茄黄',
    en: 'TOMATO',
    bg: '#E64A2E',
    ink: '#FFF4E4',
    muted: '#F8C7B7',
    paper: '#FFF6E8',
    accent: '#FFD45C',
    onAccent: '#2F160E',
    accent2: '#231C18',
    onAccent2: '#FFF4E4',
    glow: '#FFE08A',
    photoText: '#FFF9EF',
  },
  {
    id: 'forest',
    name: '森林金',
    en: 'FOREST',
    bg: '#223A2E',
    ink: '#F3EBDD',
    muted: '#A9BAAE',
    paper: '#F5EEE2',
    accent: '#E7C268',
    onAccent: '#1C2A20',
    accent2: '#D96545',
    onAccent2: '#FFF6EB',
    glow: '#F0CD7E',
    photoText: '#FFF9F0',
  },
  {
    id: 'mist',
    name: '雾蓝',
    en: 'MIST',
    bg: '#DDE7EF',
    ink: '#172B3C',
    muted: '#5C7287',
    paper: '#F8FBFD',
    accent: '#FF5B36',
    onAccent: '#FFF7EE',
    accent2: '#2E5BDA',
    onAccent2: '#F7FAFF',
    glow: '#FF7A57',
    photoText: '#FFFFFF',
  },
  {
    id: 'berry',
    name: '莓果',
    en: 'BERRY',
    bg: '#F1D3D7',
    ink: '#3A1B25',
    muted: '#875D66',
    paper: '#FFF8F6',
    accent: '#B3244D',
    onAccent: '#FFF5F3',
    accent2: '#F3B45A',
    onAccent2: '#3B1F1F',
    glow: '#FFD08A',
    photoText: '#FFF8F4',
  },
];

export const SCHEMES: SchemeMeta[] = [
  {
    id: 'person',
    name: '人物出镜',
    en: 'PERSON',
    tagline: '固定出镜，手指标题',
    description: '抠好的自画像固定在下方，标题在头顶；换了图片，图片会变成背景。',
    fit: '教程 · 干货 · 系列封面',
  },
  {
    id: 'highlight',
    name: '高亮大字',
    en: 'HIGHLIGHT',
    tagline: '荧光块高亮，一眼看清',
    description: '图片铺满，粗体大字压在上方，标题最后一行用荧光块高亮，副标题放进底部白条。',
    fit: '教程 · 干货 · 人物出镜',
  },
  {
    id: 'editorial',
    name: '杂志封面',
    en: 'EDITORIAL',
    tagline: '大图叠字，像一本独立杂志',
    description: '整张图片铺满画面，衬线大标题压在底部，像一本认真排版的独立杂志。',
    fit: '氛围图 · 探店 · 旅行',
  },
  {
    id: 'bold',
    name: '大字海报',
    en: 'BOLD TYPE',
    tagline: '上图下文，标题就是记忆点',
    description: '上半部分放图，下半部分用超粗大字打出观点，信息直接、在信息流里更抓眼。',
    fit: '干货 · 清单 · 观点',
  },
  {
    id: 'gallery',
    name: '留白画框',
    en: 'GALLERY',
    tagline: '画册留白，干净又高级',
    description: '图片像装进画框，四周留出呼吸感，衬线标题安静地放在下方。',
    fit: '家居 · 阅读 · 审美',
  },
  {
    id: 'collage',
    name: '便签拼贴',
    en: 'COLLAGE',
    tagline: '歪一点，生活感就出来了',
    description: '相纸、胶带和手账式标题条叠在一起，热闹、随意，但每一条信息都看得清。',
    fit: '日常 · Plog · 好物',
  },
  {
    id: 'film',
    name: '氛围电影',
    en: 'CINEMATIC',
    tagline: '居中排版，像电影定格画面',
    description: '全屏氛围图加上暗角与胶片颗粒，标题居中，情绪和故事感更满。',
    fit: '风景 · 情绪 · 故事',
  },
];

/** 不叠加任何文字和装饰：参考封面设为底图时默认用它，保证原图完整 */
export const PLAIN_SCHEME: SchemeMeta = {
  id: 'plain',
  name: '保留原图',
  en: 'PLAIN',
  tagline: '不加文字，原样输出',
  description: '只放图片，不叠加任何文字和装饰。',
  fit: '参考封面 · 成品图',
};

export const SCHEME_IDS: SchemeId[] = SCHEMES.map((s) => s.id);

export const SCHEME_MAP: Record<SchemeId, SchemeMeta> = [PLAIN_SCHEME, ...SCHEMES].reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SchemeId, SchemeMeta>,
);

export const PALETTE_MAP: Record<string, Palette> = PALETTES.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<string, Palette>,
);

export const TONES: { id: ToneId; label: string; filter: string }[] = [
  { id: 'original', label: '原图', filter: 'none' },
  {
    id: 'warm',
    label: '暖阳',
    filter: 'saturate(1.1) sepia(0.16) contrast(1.04) brightness(1.03)',
  },
  {
    id: 'film',
    label: '胶片',
    filter: 'contrast(1.08) saturate(0.84) sepia(0.2) brightness(0.99)',
  },
  {
    id: 'cool',
    label: '冷调',
    filter: 'saturate(0.9) hue-rotate(-8deg) contrast(1.05) brightness(1.02)',
  },
  {
    id: 'mono',
    label: '黑白',
    filter: 'grayscale(1) contrast(1.08) brightness(1.02)',
  },
  {
    id: 'fade',
    label: '褪色',
    filter: 'saturate(0.72) contrast(0.92) brightness(1.07) sepia(0.06)',
  },
];

export const TONE_MAP: Record<ToneId, (typeof TONES)[number]> = TONES.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<ToneId, (typeof TONES)[number]>,
);
