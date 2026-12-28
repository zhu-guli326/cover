import { useEffect } from 'react';
import { Check, Download, LayoutGrid, Loader2, Package, X } from 'lucide-react';
import { SCHEMES } from '../data/palettes';
import type { CoverState, Palette, SchemeId } from '../types';
import { CoverCanvas } from './CoverCanvas';

interface CompareModalProps {
  state: CoverState;
  palette: Palette;
  image: HTMLImageElement | null;
  exporting: string | null;
  onClose: () => void;
  onSelect: (scheme: SchemeId) => void;
  onExportScheme: (scheme: SchemeId) => void;
  onExportAll: () => void;
}

export function CompareModal({
  state,
  palette,
  image,
  exporting,
  onClose,
  onSelect,
  onExportScheme,
  onExportAll,
}: CompareModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const busy = exporting !== null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal compare-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
      >
        <header className="modal-head compare-head">
          <div className="modal-head-copy">
            <div className="eyebrow">
              <LayoutGrid size={13} />
              SIDE BY SIDE · 五版对比
            </div>
            <h2 id="compare-modal-title">第一眼心动，就选它</h2>
            <p className="modal-sub">
              同一张图片和文案，5 种版式并排看，差别一目了然。
            </p>
          </div>
          <div className="compare-head-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={onExportAll}
              disabled={busy || !image}
            >
              {exporting === 'all' ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Package size={15} />
              )}
              {exporting === 'all' ? '正在打包…' : '全部下载 (ZIP)'}
            </button>
            <button className="icon-btn" type="button" onClick={onClose} aria-label="关闭对比">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="compare-scroll">
          <div className="compare-grid">
            {SCHEMES.map((scheme, index) => {
              const active = state.scheme === scheme.id;
              const isExporting = exporting === scheme.id;
              return (
                <div
                  key={scheme.id}
                  className={`compare-card ${active ? 'active' : ''}`}
                >
                  <button
                    type="button"
                    className="compare-preview"
                    onClick={() => onSelect(scheme.id)}
                    aria-label={`选择「${scheme.name}」方案`}
                  >
                    <span className="compare-canvas-wrap">
                      <CoverCanvas
                        state={state}
                        scheme={scheme.id}
                        palette={palette}
                        image={image}
                        outputWidth={600}
                      />
                    </span>
                  </button>

                  <div className="compare-meta">
                    <div className="compare-meta-top">
                      <span className="compare-no">0{index + 1}</span>
                      <h3>{scheme.name}</h3>
                      <span className="compare-en">{scheme.en}</span>
                    </div>
                    <p className="compare-tagline">{scheme.tagline}</p>
                    <p className="compare-fit">{scheme.fit}</p>
                    <div className="compare-actions">
                      <button
                        type="button"
                        className="btn small dark"
                        onClick={() => onSelect(scheme.id)}
                      >
                        {active ? (
                          <>
                            <Check size={13} />
                            当前方案
                          </>
                        ) : (
                          '选这版'
                        )}
                      </button>
                      <button
                        type="button"
                        className="icon-btn bordered"
                        onClick={() => onExportScheme(scheme.id)}
                        disabled={busy || !image}
                        aria-label={`下载「${scheme.name}」PNG`}
                        title="下载这一版 PNG"
                      >
                        {isExporting ? (
                          <Loader2 size={16} className="spin" />
                        ) : (
                          <Download size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="compare-foot">
          <span>点击封面任意位置即可切换方案</span>
          <span className="dot">·</span>
          <span>单张导出 1242 × 1656 px PNG</span>
        </footer>
      </div>
    </div>
  );
}
