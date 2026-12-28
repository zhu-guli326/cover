import { useEffect, useRef } from 'react';
import { SCHEME_MAP } from '../data/palettes';
import { drawCover } from '../render/cover';
import { ensureCoverFonts } from '../render/fonts';
import {
  COVER_HEIGHT,
  COVER_WIDTH,
  type CoverState,
  type Palette,
  type SchemeId,
} from '../types';

interface CoverCanvasProps {
  state: CoverState;
  scheme: SchemeId;
  palette: Palette;
  image: HTMLImageElement | null;
  /** 画布内部像素宽度，高度按 3:4 自动计算 */
  outputWidth: number;
  className?: string;
}

export function CoverCanvas({
  state,
  scheme,
  palette,
  image,
  outputWidth,
  className,
}: CoverCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputHeight = Math.round((outputWidth * COVER_HEIGHT) / COVER_WIDTH);

  const {
    title,
    subtitle,
    kicker,
    author,
    imageZoom,
    imageX,
    imageY,
    tone,
    dim,
  } = state;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let raf = 0;

    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, outputWidth, outputHeight);
      ctx.scale(outputWidth / COVER_WIDTH, outputHeight / COVER_HEIGHT);
      drawCover(ctx, state, scheme, palette, image);
      ctx.restore();
    };

    const schedule = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(draw);
    };

    schedule();
    ensureCoverFonts(`${title}${subtitle}${kicker}${author}`)
      .then(() => {
        if (!cancelled) schedule();
      })
      .catch(() => undefined);
    document.fonts?.addEventListener('loadingdone', schedule);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
    // 仅视觉字段变化时才重绘；body 只用于生成标题，不影响封面
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    title,
    subtitle,
    kicker,
    author,
    imageZoom,
    imageX,
    imageY,
    tone,
    dim,
    scheme,
    palette,
    image,
    outputWidth,
    outputHeight,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={outputWidth}
      height={outputHeight}
      className={className ? `cover-canvas ${className}` : 'cover-canvas'}
      role="img"
      aria-label={`${SCHEME_MAP[scheme].name}封面预览`}
    />
  );
}
