/** 固定自画像：me.jpg 是原照片，me-cutout.webp 是去掉背景、带白边的人像。换照片时替换这两个文件即可 */
export const PORTRAIT_SRC = '/portrait/me.jpg';
const CUTOUT_SRC = '/portrait/me-cutout.webp';

let cutout: HTMLImageElement | null = null;
let pending: Promise<void> | null = null;

export function loadPortrait(): Promise<void> {
  pending ??= new Promise((resolve) => {
    const el = new Image();
    el.onload = () => {
      cutout = el;
      resolve();
    };
    el.onerror = () => {
      pending = null;
      resolve();
    };
    el.src = CUTOUT_SRC;
  });
  return pending;
}

export function getPortrait(): HTMLImageElement | null {
  return cutout;
}

/** 当前底图是不是自画像原照片 */
export function isPortraitPhoto(image: HTMLImageElement | null): boolean {
  return Boolean(image?.src.includes('portrait/me.'));
}
