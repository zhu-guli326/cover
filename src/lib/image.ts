export interface CoverImage {
  el: HTMLImageElement;
  src: string;
  name: string;
  width: number;
  height: number;
}

export function loadCoverImage(src: string, name: string): Promise<CoverImage> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.decoding = 'async';
    el.onload = () => {
      if (!el.naturalWidth || !el.naturalHeight) {
        reject(new Error('图片尺寸无效'));
        return;
      }
      resolve({
        el,
        src,
        name,
        width: el.naturalWidth,
        height: el.naturalHeight,
      });
    };
    el.onerror = () => reject(new Error('图片加载失败'));
    el.src = src;
  });
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('读取图片失败'));
    };
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}
