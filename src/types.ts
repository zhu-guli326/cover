export const COVER_WIDTH = 1242;
export const COVER_HEIGHT = 1656;

export type SchemeId = 'plain' | 'person' | 'highlight' | 'editorial' | 'bold' | 'gallery' | 'collage' | 'film';
export type ToneId = 'original' | 'warm' | 'film' | 'cool' | 'mono' | 'fade';

export interface CoverState {
  title: string;
  subtitle: string;
  kicker: string;
  author: string;
  paletteId: string;
  scheme: SchemeId;
  imageZoom: number;
  imageX: number;
  imageY: number;
  tone: ToneId;
  dim: number;
}

export interface ImageSettings {
  zoom: number;
  x: number;
  y: number;
  tone: ToneId;
  dim: number;
}

export interface Palette {
  id: string;
  name: string;
  en: string;
  /** 页面 / 海报底色 */
  bg: string;
  /** 底色上的主文字色 */
  ink: string;
  /** 底色上的次级文字色 */
  muted: string;
  /** 纸张 / 相纸色 */
  paper: string;
  /** 强调色 */
  accent: string;
  onAccent: string;
  /** 第二强调色 */
  accent2: string;
  onAccent2: string;
  /** 压在图上的高亮色 */
  glow: string;
  /** 压在图上的亮色文字 */
  photoText: string;
}

export interface SchemeMeta {
  id: SchemeId;
  name: string;
  en: string;
  tagline: string;
  description: string;
  fit: string;
}
