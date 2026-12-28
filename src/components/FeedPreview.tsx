import { Heart } from 'lucide-react';
import { REFERENCES } from '../data/references';
import { PORTRAIT_SRC } from '../lib/portrait';
import type { CoverState, Palette } from '../types';
import { CoverCanvas } from './CoverCanvas';

interface FeedPreviewProps {
  state: CoverState;
  palette: Palette;
  image: HTMLImageElement | null;
  /** 预览区可用高度，内部按 390 × 712 绘制后整体缩放 */
  height: number;
}

const NEIGHBOURS = [REFERENCES[3], REFERENCES[7], REFERENCES[5]].filter(Boolean);

export function FeedPreview({ state, palette, image, height }: FeedPreviewProps) {
  return (
    <div className="feed" style={{ transform: `scale(${height / 712})` }}>
      <div className="feed-tabs" aria-hidden="true">
        <span>关注</span>
        <strong>发现</strong>
        <span>同城</span>
      </div>
      <div className="feed-columns">
        <div className="feed-card">
          <div className="feed-cover">
            <CoverCanvas
              state={state}
              scheme={state.scheme}
              palette={palette}
              image={image}
              outputWidth={621}
            />
          </div>
          <div className="feed-title">{state.title.replace(/\s*\n\s*/g, '') || '笔记标题'}</div>
          <div className="feed-author">
            <img src={PORTRAIT_SRC} alt="" />
            {state.author.replace(/^@/, '') || '你的名字'}
            <Heart size={13} />
          </div>
        </div>
        {NEIGHBOURS.map((item) => (
          <div className="feed-card" key={item.id} aria-hidden="true">
            <div className="feed-cover">
              <img src={item.src} alt="" />
            </div>
            <div className="feed-title">{item.title}</div>
            <div className="feed-author">
              参考封面
              <Heart size={13} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
