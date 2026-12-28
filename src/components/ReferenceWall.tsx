import { Download, ImagePlus } from 'lucide-react';
import type { ReferenceItem } from '../data/references';

interface ReferenceWallProps {
  references: ReferenceItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onUse: (reference: ReferenceItem) => void;
}

export function ReferenceWall({
  references,
  selectedId,
  onSelect,
  onUse,
}: ReferenceWallProps) {
  if (!references.length) return null;

  const selected = references.find((item) => item.id === selectedId) ?? references[0];

  return (
        <div className="ref-body">
          <div className="ref-grid" role="group" aria-label="参考封面列表">
            {references.map((reference) => {
              const active = reference.id === selected.id;
              return (
                <button
                  key={reference.id}
                  type="button"
                  className={`ref-card ${active ? 'active' : ''}`}
                  onClick={() => {
                    onSelect(reference.id);
                    // 手机上大图在列表上方，选中后滚回去
                    document.querySelector('.ref-preview')?.scrollIntoView({ block: 'nearest' });
                  }}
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
                  <span className="ref-card-title">{reference.title}</span>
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
              <h3>{selected.title}</h3>
              <p>{selected.note}</p>

              <div className="ref-actions">
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => onUse(selected)}
                >
                  <ImagePlus size={15} />
                  用这张做封面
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
                会原样放进画布，不加任何文字。选了其他版式后，新标题会叠在原图的字上面。
              </p>
            </div>
          </aside>
        </div>
  );
}
