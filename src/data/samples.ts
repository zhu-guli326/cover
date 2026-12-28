export interface SampleImage {
  id: string;
  name: string;
  file: string;
  src: string;
}

export const SAMPLES: SampleImage[] = [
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
  cafe: {
    kicker: 'CITY WALK · VOL.01',
    title: '把周末\n浪费在咖啡馆',
    subtitle: '3 家藏在巷子里的宝藏小店',
  },
};

export const DEFAULT_AUTHOR = '@封面事务所';
