import { useEffect } from 'react';
import { Check, Download, Loader2, Package, X } from 'lucide-react';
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
        <header className="modal-head">
          <h2 id="compare-modal-title">版式对比</h2>
          <div className="modal-head-actions">
            <button
              type="button"
              className="btn quiet"
              onClick={onExportAll}
              disabled={busy || !image}
            >
              {exporting === 'all' ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Package size={17} />
              )}
              {exporting === 'all' ? '正在打包…' : `下载全部 ${SCHEMES.length} 张`}
            </button>
            <button className="icon-btn" type="button" onClick={onClose} aria-label="关闭对比" autoFocus>
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="compare-scroll">
          <div className="compare-grid">
            {SCHEMES.map((scheme) => {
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
                    <h3>{scheme.name}</h3>
                    <p className="compare-tagline">{scheme.tagline}</p>
                    <p className="compare-fit">适合 {scheme.fit}</p>
                    <div className="compare-actions">
                      <button
                        type="button"
                        className={`btn small ${active ? 'primary' : 'ghost'}`}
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
                        className="icon-btn"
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
      </div>
    </div>
  );
}
