import { useEffect, useState } from 'react';
import { Download, ImagePlus, Images, X } from 'lucide-react';
import type { ReferenceItem } from '../data/references';

interface ReferenceModalProps {
  references: ReferenceItem[];
  initialId?: string | null;
  onClose: () => void;
  onUse: (reference: ReferenceItem) => void;
}

export function ReferenceModal({
  references,
  initialId,
  onClose,
  onUse,
}: ReferenceModalProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialId && references.some((item) => item.id === initialId)) return initialId;
    return references[0]?.id ?? '';
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!references.length) return null;

  const selectedIndex = Math.max(
    0,
    references.findIndex((item) => item.id === selectedId),
  );
  const selected = references[selectedIndex];

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal ref-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ref-modal-title"
      >
        <header className="modal-head ref-head">
          <div className="modal-head-copy">
            <div className="eyebrow">
              <Images size={13} />
              REFERENCE LIBRARY · 参考封面
            </div>
            <h2 id="ref-modal-title">你的 {references.length} 张封面参考</h2>
            <p className="modal-sub">
              点选任意一张查看大图；喜欢的可以直接设为底图，在 5 个版式里接着改。
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="关闭参考封面"
          >
            <X size={18} />
          </button>
        </header>

        <div className="ref-body">
          <div className="ref-grid" role="group" aria-label="参考封面列表">
            {references.map((reference, index) => {
              const active = reference.id === selected.id;
              return (
                <button
                  key={reference.id}
                  type="button"
                  className={`ref-card ${active ? 'active' : ''}`}
                  onClick={() => setSelectedId(reference.id)}
                  aria-pressed={active}
                  title={reference.title}
                >
                  <span className="ref-thumb">
                    <img
                      src={reference.src}
                      alt={reference.title}
                      loading="lazy"
                      draggable={false}
                    />
                  </span>
                  <span className="ref-card-foot">
                    <span className="ref-card-num">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="ref-card-title">{reference.title}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <aside className="ref-preview" aria-label="当前选中的参考封面">
            <div className="ref-preview-frame">
              <img
                key={selected.id}
                src={selected.src}
                alt={selected.title}
                draggable={false}
              />
            </div>

            <div className="ref-preview-info">
              <div className="ref-preview-tags">
                <span className="lab-tag accent">{selected.category}</span>
                <span className="lab-tag muted">
                  {String(selectedIndex + 1).padStart(2, '0')} / {references.length}
                </span>
              </div>
              <h3>{selected.title}</h3>
              <p>{selected.note}</p>

              <div className="ref-actions">
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => onUse(selected)}
                >
                  <ImagePlus size={15} />
                  设为底图
                </button>
                <a
                  className="btn ghost"
                  href={selected.src}
                  download={selected.fileName}
                >
                  <Download size={15} />
                  下载原图
                </a>
              </div>

              <p className="ref-hint">
                参考图自带文字排版；设为底图后可以在左侧清空标题，或切到「留白画框」等版式继续改。
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
