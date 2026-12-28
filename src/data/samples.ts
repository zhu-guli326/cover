import { PORTRAIT_SRC } from '../lib/portrait';

export interface SampleImage {
  id: string;
  name: string;
  file: string;
  src: string;
}

export const SAMPLES: SampleImage[] = [
  { id: 'me', name: '我的自画像', file: 'me.jpg', src: PORTRAIT_SRC },
  { id: 'cafe', name: '咖啡碰杯', file: 'cafe.jpg', src: '/samples/cafe.jpg' },
  { id: 'desk', name: '书桌一角', file: 'desk.jpg', src: '/samples/desk.jpg' },
  { id: 'mountain', name: '山野日落', file: 'mountain.jpg', src: '/samples/mountain.jpg' },
];

export interface DemoPreset {
  kicker: string;
  title: string;
  subtitle: string;
}

export const DEMO_PRESETS: Record<string, DemoPreset> = {
  me: {
    kicker: '封面教程',
    title: '一张照片\n做出高级封面',
    subtitle: '换标题就能直接用',
  },
};

export const DEFAULT_AUTHOR = '@封面事务所';
