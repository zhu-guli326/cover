import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Info,
  LayoutGrid,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { CompareModal } from './components/CompareModal';
import { CoverCanvas } from './components/CoverCanvas';
import { FeedPreview } from './components/FeedPreview';
import { SliderRow } from './components/SliderRow';
import { ReferenceWall } from './components/ReferenceWall';
import { REFERENCES, type ReferenceItem } from './data/references';
import {
  PALETTES,
  PALETTE_MAP,
  PLAIN_SCHEME,
  SCHEMES,
  SCHEME_IDS,
  SCHEME_MAP,
  TONES,
} from './data/palettes';
import { DEFAULT_AUTHOR, DEMO_PRESETS, SAMPLES } from './data/samples';
import { exportAllCovers, exportSingleCover } from './lib/export';
import { loadCoverImage, readFileAsDataURL, type CoverImage } from './lib/image';
import type { CoverState, SchemeId } from './types';

const INITIAL_PRESET = DEMO_PRESETS.me;

const INITIAL_STATE: CoverState = {
  title: INITIAL_PRESET.title,
  subtitle: INITIAL_PRESET.subtitle,
  kicker: INITIAL_PRESET.kicker,
  author: DEFAULT_AUTHOR,
  paletteId: 'lime',
  scheme: 'person',
  imageZoom: 1,
  imageX: 0,
  imageY: 0,
  tone: 'original',
  dim: 0,
};

interface ToastState {
  id: number;
  message: string;
  tone: 'default' | 'error';
}

export default function App() {
  const [state, setState] = useState<CoverState>(INITIAL_STATE);
  const [image, setImage] = useState<CoverImage | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [sampleId, setSampleId] = useState('me');
  const [view, setView] = useState<'cover' | 'feed'>('cover');
  const [compareOpen, setCompareOpen] = useState(false);
  const [page, setPage] = useState<'references' | 'editor'>('references');
  const [referenceId, setReferenceId] = useState(REFERENCES[0]?.id ?? '');
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [frameBox, setFrameBox] = useState({ width: 480, height: 640 });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const dragDepth = useRef(0);
  const toastTimer = useRef<number | null>(null);

  const activePalette = PALETTE_MAP[state.paletteId] ?? PALETTES[0];
  const activeMeta = SCHEME_MAP[state.scheme];

  const showToast = useCallback(
    (message: string, tone: 'default' | 'error' = 'default') => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      setToast({ id: Date.now(), message, tone });
      toastTimer.current = window.setTimeout(() => setToast(null), 2800);
    },
    [],
  );

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  // 首次进入：载入示例图片
  useEffect(() => {
    let alive = true;
    const sample = SAMPLES[0];
    loadCoverImage(sample.src, sample.file)
      .then((loaded) => {
        if (!alive) return;
        setImage(loaded);
        setImageLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setImageLoading(false);
        showToast('示例图片加载失败，请上传一张自己的图片', 'error');
      });
    return () => {
      alive = false;
    };
  }, [showToast]);

  // 根据画布区域可用空间，计算 3:4 预览尺寸
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      const availW = Math.max(190, rect.width - (rect.width < 560 ? 96 : 136));
      const availH = Math.max(250, rect.height - 8);
      const width = Math.floor(Math.min(availW, (availH * 3) / 4));
      setFrameBox({ width, height: Math.round((width * 4) / 3) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [page]);

  const update = (patch: Partial<CoverState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const cycleScheme = (step: number) => {
    setState((prev) => {
      const index = SCHEME_IDS.indexOf(prev.scheme);
      const scheme = SCHEME_IDS[(index + step + SCHEME_IDS.length) % SCHEME_IDS.length];
      return { ...prev, scheme };
    });
  };

  // 键盘左右键切换方案
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (compareOpen || page !== 'editor') return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      cycleScheme(event.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compareOpen, page]);

  const applyFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('请上传 JPG、PNG 或 WebP 格式的图片', 'error');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      showToast('图片超过 30MB，请压缩后再上传', 'error');
      return;
    }
    setImageLoading(true);
    try {
      const dataUrl = await readFileAsDataURL(file);
      const loaded = await loadCoverImage(dataUrl, file.name);
      setImage(loaded);
      setSampleId('');
      setState((prev) => ({ ...prev, imageZoom: 1, imageX: 0, imageY: 0 }));
      showToast('封面图片已更新');
    } catch {
      showToast('图片读取失败，请换一张试试', 'error');
    } finally {
      setImageLoading(false);
    }
  };

  // Ctrl+V 直接粘贴图片
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (compareOpen || page !== 'editor') return;
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void applyFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareOpen, page]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void applyFile(file);
    event.target.value = '';
  };

  const handleSampleClick = async (id: string) => {
    if (imageLoading) return;
    if (id === sampleId && image) return;
    const sample = SAMPLES.find((item) => item.id === id);
    if (!sample) return;

    setImageLoading(true);
    try {
      const loaded = await loadCoverImage(sample.src, sample.file);
      setImage(loaded);
      setSampleId(id);
      setState((prev) => ({ ...prev, imageZoom: 1, imageX: 0, imageY: 0, scheme: id === 'me' ? 'person' : prev.scheme }));
      showToast(id === 'me' ? '已换回自画像' : `已切换示例图片 · ${sample.name}`);
    } catch {
      showToast('示例图片加载失败，请稍后重试', 'error');
    } finally {
      setImageLoading(false);
    }
  };

  const resetImageAdjust = () => {
    update({ imageZoom: 1, imageX: 0, imageY: 0, dim: 0, tone: 'original' });
  };

  const openReference = (id: string) => {
    setReferenceId(id);
    setPage('references');
  };

  const applyReference = async (reference: ReferenceItem) => {
    setImageLoading(true);
    try {
      const loaded = await loadCoverImage(reference.src, reference.fileName);
      setImage(loaded);
      setSampleId('');
      setState((prev) => ({ ...prev, imageZoom: 1, imageX: 0, imageY: 0, dim: 0, tone: 'original', scheme: 'plain' }));
      setView('cover');
      setPage('editor');
      showToast(`已放进画布 · ${reference.title}`);
    } catch {
      showToast('参考图载入失败，请再试一次', 'error');
    } finally {
      setImageLoading(false);
    }
  };

  const handleExportCurrent = async () => {
    if (!image) {
      showToast('图片还没准备好，请稍等一下', 'error');
      return;
    }
    if (exporting) return;
    setExporting('current');
    try {
      await exportSingleCover(state, state.scheme, image.el);
      showToast(`已导出「${activeMeta.name}」· 1242 × 1656 PNG`);
    } catch {
      showToast('导出失败，请再试一次', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleExportAll = async () => {
    if (!image) {
      showToast('图片还没准备好，请稍等一下', 'error');
      return;
    }
    if (exporting) return;
    setExporting('all');
    try {
      await exportAllCovers(state, image.el);
      showToast('全部版式已打包为 ZIP 下载');
    } catch {
      showToast('打包失败，请再试一次', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleExportScheme = async (scheme: SchemeId) => {
    if (!image) {
      showToast('图片还没准备好，请稍等一下', 'error');
      return;
    }
    if (exporting) return;
    setExporting(scheme);
    try {
      await exportSingleCover(state, scheme, image.el);
      showToast(`已导出「${SCHEME_MAP[scheme].name}」· PNG`);
    } catch {
      showToast('导出失败，请再试一次', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleDragEnter = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void applyFile(file);
  };

  const exportingAnything = exporting !== null;
  const exportDisabled = exportingAnything || imageLoading || !image;
  const imageAdjusted =
    state.imageZoom !== 1 ||
    state.imageX !== 0 ||
    state.imageY !== 0 ||
    state.dim !== 0 ||
    state.tone !== 'original';
  const usingOwnImage = Boolean(image) && sampleId === '';

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            封
          </span>
          <h1>封面事务所</h1>
        </div>

        <nav className="page-switch" aria-label="页面">
          <button
            type="button"
            className={page === 'references' ? 'active' : ''}
            onClick={() => setPage('references')}
            aria-current={page === 'references' ? 'page' : undefined}
          >
            参考封面 <b>{REFERENCES.length}</b>
          </button>
          <button
            type="button"
            className={page === 'editor' ? 'active' : ''}
            onClick={() => setPage('editor')}
            aria-current={page === 'editor' ? 'page' : undefined}
          >
            做封面
          </button>
        </nav>

        <div className="topbar-actions">
          {page === 'editor' && (
          <button
            type="button"
            className="btn primary"
            onClick={handleExportCurrent}
            disabled={exportDisabled}
          >
            {exporting === 'current' ? (
              <Loader2 size={17} className="spin" />
            ) : (
              <Download size={17} />
            )}
            {exporting === 'current' ? '正在导出…' : '导出 PNG'}
          </button>
          )}
        </div>
      </header>

      {page === 'references' && (
        <ReferenceWall
          references={REFERENCES}
          selectedId={referenceId}
          onSelect={setReferenceId}
          onUse={(reference) => {
            void applyReference(reference);
          }}
        />
      )}

      {page === 'editor' && (
      <div className="workspace">
        {/* ------------------------------ 左侧：文字与图片 ------------------------------ */}
        <aside className="panel" aria-label="封面内容设置">
          <section className="group" aria-label="文字">
            <div className="field">
              <div className="field-head">
                <label htmlFor="cover-title">标题</label>
                <span className="counter">{state.title.length}/28</span>
              </div>
              <textarea
                id="cover-title"
                className="input title-input"
                rows={2}
                maxLength={28}
                value={state.title}
                placeholder={'写下标题\n回车换行'}
                onChange={(event) => update({ title: event.target.value })}
              />
            </div>

            <div className="field">
              <div className="field-head">
                <label htmlFor="cover-subtitle">副标题</label>
                <span className="counter">{state.subtitle.length}/30</span>
              </div>
              <input
                id="cover-subtitle"
                className="input"
                type="text"
                maxLength={30}
                value={state.subtitle}
                placeholder="一句话补充卖点或场景"
                onChange={(event) => update({ subtitle: event.target.value })}
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label htmlFor="cover-kicker">角标</label>
                <input
                  id="cover-kicker"
                  className="input"
                  type="text"
                  maxLength={22}
                  value={state.kicker}
                  placeholder="例：城市漫步"
                  onChange={(event) => update({ kicker: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="cover-author">署名</label>
                <input
                  id="cover-author"
                  className="input"
                  type="text"
                  maxLength={18}
                  value={state.author}
                  placeholder="@你的名字"
                  onChange={(event) => update({ author: event.target.value })}
                />
              </div>
            </div>
          </section>

          <section className="group" aria-label="图片">
            <div className="field-head">
              <span className="label">图片</span>
              {imageAdjusted && (
                <button type="button" className="text-btn" onClick={resetImageAdjust}>
                  <RotateCcw size={13} />
                  还原画面
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
              aria-label="上传封面图片"
              tabIndex={-1}
            />

            <div className="image-row">
              <button
                type="button"
                className={`image-tile upload ${usingOwnImage ? 'active' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                title={usingOwnImage ? image?.name : '上传图片'}
              >
                {usingOwnImage && image && <img src={image.src} alt="" />}
                <span className="upload-label">
                  <Upload size={16} />
                  {usingOwnImage ? '换图' : '上传'}
                </span>
              </button>
              {SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className={`image-tile ${sampleId === sample.id ? 'active' : ''}`}
                  onClick={() => void handleSampleClick(sample.id)}
                  disabled={imageLoading}
                  aria-pressed={sampleId === sample.id}
                  aria-label={sample.id === 'me' ? sample.name : `示例图片：${sample.name}`}
                  title={sample.name}
                >
                  <img src={sample.src} alt="" />
                </button>
              ))}
            </div>
            <p className="note">也可以把图片拖到封面上，或直接粘贴</p>

            <div className="tones" role="group" aria-label="色调">
              {TONES.map((tone) => (
                <button
                  key={tone.id}
                  type="button"
                  className={`tone ${state.tone === tone.id ? 'active' : ''}`}
                  onClick={() => update({ tone: tone.id })}
                  aria-pressed={state.tone === tone.id}
                >
                  {tone.label}
                </button>
              ))}
            </div>

            <div className="sliders">
              <SliderRow
                id="adj-zoom"
                label="放大"
                min={1}
                max={2}
                value={state.imageZoom}
                display={`${state.imageZoom.toFixed(2)}×`}
                onChange={(imageZoom) => update({ imageZoom })}
              />
              <SliderRow
                id="adj-x"
                label="左右"
                min={-1}
                max={1}
                origin={0}
                value={state.imageX}
                display={`${Math.round(state.imageX * 100)}`}
                onChange={(imageX) => update({ imageX })}
              />
              <SliderRow
                id="adj-y"
                label="上下"
                min={-1}
                max={1}
                origin={0}
                value={state.imageY}
                display={`${Math.round(state.imageY * 100)}`}
                onChange={(imageY) => update({ imageY })}
              />
              <SliderRow
                id="adj-dim"
                label="压暗"
                min={0}
                max={0.6}
                value={state.dim}
                display={`${Math.round(state.dim * 100)}%`}
                onChange={(dim) => update({ dim })}
              />
            </div>
            <p className="note">移不动的时候，先放大一点</p>
          </section>
        </aside>

        {/* ------------------------------ 中间：封面 ------------------------------ */}
        <main
          className={`stage ${dragging ? 'is-dragging' : ''}`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="view-switch" role="group" aria-label="预览方式">
            <button
              type="button"
              className={view === 'cover' ? 'active' : ''}
              onClick={() => setView('cover')}
              aria-pressed={view === 'cover'}
            >
              封面
            </button>
            <button
              type="button"
              className={view === 'feed' ? 'active' : ''}
              onClick={() => setView('feed')}
              aria-pressed={view === 'feed'}
            >
              信息流效果
            </button>
          </div>

          <div className="canvas-wrap" ref={canvasWrapRef}>
            <button
              type="button"
              className="stage-nav"
              onClick={() => cycleScheme(-1)}
              aria-label="上一版"
              title="上一版（键盘 ←）"
            >
              <ChevronLeft size={22} />
            </button>

            <div
              className={`canvas-frame ${view === 'feed' ? 'is-feed' : ''}`}
              style={
                view === 'feed'
                  ? { width: Math.round((frameBox.height * 390) / 712), height: frameBox.height }
                  : { width: frameBox.width, height: frameBox.height }
              }
            >
              {view === 'feed' ? (
                <FeedPreview
                  state={state}
                  palette={activePalette}
                  image={image?.el ?? null}
                  height={frameBox.height}
                />
              ) : (
                <CoverCanvas
                  state={state}
                  scheme={state.scheme}
                  palette={activePalette}
                  image={image?.el ?? null}
                  outputWidth={1242}
                />
              )}
              {imageLoading && (
                <div className="canvas-loading">
                  <Loader2 size={22} className="spin" />
                  <span>图片载入中…</span>
                </div>
              )}
              {dragging && (
                <div className="drop-overlay">
                  <ImagePlus size={34} />
                  <span>松手，替换封面图片</span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="stage-nav"
              onClick={() => cycleScheme(1)}
              aria-label="下一版"
              title="下一版（键盘 →）"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="scheme-row" role="group" aria-label="版式">
            {[PLAIN_SCHEME, ...SCHEMES].map((scheme) => (
              <button
                key={scheme.id}
                type="button"
                className={`scheme-chip ${state.scheme === scheme.id ? 'active' : ''}`}
                onClick={() => update({ scheme: scheme.id })}
                aria-pressed={state.scheme === scheme.id}
                title={scheme.tagline}
              >
                {scheme.name}
              </button>
            ))}
            <button type="button" className="scheme-chip" onClick={() => setCompareOpen(true)}>
              <LayoutGrid size={15} />
              并排对比
            </button>
          </div>

          <div className="palettes" role="group" aria-label="配色">
            {PALETTES.map((palette) => {
              const active = state.paletteId === palette.id;
              return (
                <button
                  key={palette.id}
                  type="button"
                  className={`palette ${active ? 'active' : ''}`}
                  onClick={() => update({ paletteId: palette.id })}
                  aria-pressed={active}
                >
                  <span className="palette-swatch" aria-hidden="true">
                    <i style={{ background: palette.bg }} />
                    <i style={{ background: palette.accent }} />
                    <i style={{ background: palette.ink }} />
                  </span>
                  {palette.name}
                </button>
              );
            })}
          </div>
        </main>

        {/* ------------------------------ 右侧：参考封面 ------------------------------ */}
        <aside className="ref-side" aria-label="参考封面">
          {REFERENCES.map((reference) => (
            <button
              key={reference.id}
              type="button"
              className="ref-side-item"
              onClick={() => openReference(reference.id)}
              title={reference.title}
            >
              <img src={reference.src} alt={reference.title} loading="lazy" />
            </button>
          ))}
        </aside>
      </div>
      )}

      {compareOpen && (
        <CompareModal
          state={state}
          palette={activePalette}
          image={image?.el ?? null}
          exporting={exporting}
          onClose={() => setCompareOpen(false)}
          onSelect={(scheme) => {
            update({ scheme });
            setCompareOpen(false);
          }}
          onExportScheme={handleExportScheme}
          onExportAll={handleExportAll}
        />
      )}

      {toast && (
        <div
          key={toast.id}
          className={`toast ${toast.tone === 'error' ? 'is-error' : ''}`}
          role="status"
        >
          {toast.tone === 'error' ? <Info size={16} /> : <Check size={16} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
