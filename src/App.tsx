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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Images,
  Info,
  LayoutGrid,
  Loader2,
  MousePointerClick,
  Package,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { CompareModal } from './components/CompareModal';
import { CoverCanvas } from './components/CoverCanvas';
import { ReferenceModal } from './components/ReferenceModal';
import { REFERENCES, type ReferenceItem } from './data/references';
import {
  PALETTES,
  PALETTE_MAP,
  SCHEMES,
  SCHEME_IDS,
  SCHEME_MAP,
  TONES,
} from './data/palettes';
import { DEFAULT_AUTHOR, DEMO_PRESETS, SAMPLES } from './data/samples';
import { exportAllCovers, exportSingleCover } from './lib/export';
import { loadCoverImage, readFileAsDataURL, type CoverImage } from './lib/image';
import type { CoverState, SchemeId } from './types';

const INITIAL_PRESET = DEMO_PRESETS.cafe;

const INITIAL_STATE: CoverState = {
  title: INITIAL_PRESET.title,
  subtitle: INITIAL_PRESET.subtitle,
  kicker: INITIAL_PRESET.kicker,
  author: DEFAULT_AUTHOR,
  paletteId: 'butter',
  scheme: 'editorial',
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
  const [sampleId, setSampleId] = useState('cafe');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [referencesOpen, setReferencesOpen] = useState(false);
  const [refInitialId, setRefInitialId] = useState<string | null>(null);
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
  const activeIndex = SCHEME_IDS.indexOf(state.scheme);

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
      const availW = Math.max(190, rect.width - 112);
      const availH = Math.max(250, rect.height - 22);
      const width = Math.floor(Math.min(availW, (availH * 3) / 4));
      setFrameBox({ width, height: Math.round((width * 4) / 3) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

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
      if (compareOpen || referencesOpen) return;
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
  }, [compareOpen, referencesOpen]);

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
      if (compareOpen || referencesOpen) return;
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
  }, [compareOpen, referencesOpen]);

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
      setState((prev) => ({ ...prev, imageZoom: 1, imageX: 0, imageY: 0 }));
      showToast(`已切换示例图片 · ${sample.name}`);
    } catch {
      showToast('示例图片加载失败，请稍后重试', 'error');
    } finally {
      setImageLoading(false);
    }
  };

  const resetImageAdjust = () => {
    update({ imageZoom: 1, imageX: 0, imageY: 0, dim: 0, tone: 'original' });
  };

  const openReferences = (id: string | null = null) => {
    setRefInitialId(id);
    setReferencesOpen(true);
  };

  const closeReferences = () => {
    setReferencesOpen(false);
    setRefInitialId(null);
  };

  const applyReference = async (reference: ReferenceItem) => {
    setImageLoading(true);
    try {
      const loaded = await loadCoverImage(reference.src, reference.fileName);
      setImage(loaded);
      setSampleId('');
      setState((prev) => ({ ...prev, imageZoom: 1, imageX: 0, imageY: 0 }));
      closeReferences();
      showToast(`已设为底图 · ${reference.title}`);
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
      showToast('5 版封面已打包为 ZIP 下载');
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

  const toneLabel = TONES.find((t) => t.id === state.tone)?.label ?? '原图';
  const adjustSummary = `${toneLabel} · ${state.imageZoom.toFixed(1)}×${
    state.dim > 0 ? ` · 压暗 ${Math.round(state.dim * 100)}%` : ''
  }`;
  const exportingAnything = exporting !== null;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            封
          </span>
          <div className="brand-copy">
            <div className="brand-name">
              封面事务所
              <span className="brand-ratio">3:4</span>
            </div>
            <div className="brand-sub">COVER STUDIO FOR XIAOHONGSHU</div>
          </div>
        </div>

        <div className="topbar-center">
          <span className="live-dot" aria-hidden="true" />
          小红书 3:4 封面工作台
          <span className="slash">/</span>
          一张图，五个方案
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn ghost"
            onClick={() => openReferences()}
          >
            <Images size={16} />
            参考封面
            <span className="btn-count">{REFERENCES.length}</span>
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => setCompareOpen(true)}
          >
            <LayoutGrid size={16} />
            五版对比
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handleExportCurrent}
            disabled={exportingAnything || imageLoading || !image}
          >
            {exporting === 'current' ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <Download size={16} />
            )}
            {exporting === 'current' ? '正在导出…' : '导出当前封面'}
          </button>
        </div>
      </header>

      <div className="workspace">
        {/* ------------------------------ 左侧：内容 ------------------------------ */}
        <aside className="panel left" aria-label="封面内容设置">
          <section className="side-section">
            <div className="section-head">
              <span className="section-index">01</span>
              <h2>封面图片</h2>
              <span className="section-hint">3:4 竖版</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
              aria-label="上传封面图片"
            />

            <div className="image-card">
              <div className="image-thumb">
                {image ? (
                  <img src={image.src} alt="当前封面图片" />
                ) : (
                  <Loader2 size={18} className="spin" />
                )}
              </div>
              <div className="image-meta">
                <span className="image-name">{image ? image.name : '正在载入示例图片…'}</span>
                <span className="image-dim">
                  {image ? `${image.width} × ${image.height} px · 已就绪` : '稍等一下'}
                </span>
              </div>
              <button
                type="button"
                className="btn tiny"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={13} />
                换图
              </button>
            </div>

            <div className="samples">
              <span className="samples-label">示例</span>
              {SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className={`sample-chip ${sampleId === sample.id ? 'active' : ''}`}
                  onClick={() => void handleSampleClick(sample.id)}
                  disabled={imageLoading}
                  title={`切换为示例图片：${sample.name}`}
                >
                  <img src={sample.src} alt="" />
                  <span>{sample.name}</span>
                </button>
              ))}
            </div>
            <p className="side-note">拖图片到画布，或 Ctrl / ⌘ + V 粘贴，都能直接换图</p>

            <button
              type="button"
              className={`adjust-toggle ${adjustOpen ? 'open' : ''}`}
              onClick={() => setAdjustOpen((prev) => !prev)}
              aria-expanded={adjustOpen}
            >
              <span className="adjust-toggle-left">
                <SlidersHorizontal size={15} />
                调整画面
              </span>
              <span className="adjust-summary">{adjustSummary}</span>
              <ChevronDown size={16} className="chev" />
            </button>

            {adjustOpen && (
              <div className="adjust-body">
                <div className="slider-row">
                  <label htmlFor="adj-zoom">放大</label>
                  <input
                    id="adj-zoom"
                    type="range"
                    min={1}
                    max={2}
                    step={0.01}
                    value={state.imageZoom}
                    onChange={(event) => update({ imageZoom: Number(event.target.value) })}
                  />
                  <span className="slider-val">{state.imageZoom.toFixed(2)}×</span>
                </div>
                <div className="slider-row">
                  <label htmlFor="adj-x">左右</label>
                  <input
                    id="adj-x"
                    type="range"
                    min={-1}
                    max={1}
                    step={0.01}
                    value={state.imageX}
                    onChange={(event) => update({ imageX: Number(event.target.value) })}
                  />
                  <span className="slider-val">{Math.round(state.imageX * 100)}</span>
                </div>
                <div className="slider-row">
                  <label htmlFor="adj-y">上下</label>
                  <input
                    id="adj-y"
                    type="range"
                    min={-1}
                    max={1}
                    step={0.01}
                    value={state.imageY}
                    onChange={(event) => update({ imageY: Number(event.target.value) })}
                  />
                  <span className="slider-val">{Math.round(state.imageY * 100)}</span>
                </div>

                <div className="tone-block">
                  <span className="mini-label">色调</span>
                  <div className="chips">
                    {TONES.map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        className={`chip ${state.tone === tone.id ? 'active' : ''}`}
                        onClick={() => update({ tone: tone.id })}
                        aria-pressed={state.tone === tone.id}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="slider-row">
                  <label htmlFor="adj-dim">压暗</label>
                  <input
                    id="adj-dim"
                    type="range"
                    min={0}
                    max={0.6}
                    step={0.01}
                    value={state.dim}
                    onChange={(event) => update({ dim: Number(event.target.value) })}
                  />
                  <span className="slider-val">{Math.round(state.dim * 100)}%</span>
                </div>

                <div className="adjust-foot">
                  <span>放大后才能移动画面</span>
                  <button type="button" className="text-btn" onClick={resetImageAdjust}>
                    <RotateCcw size={12} />
                    重置画面
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="side-section">
            <div className="section-head">
              <span className="section-index">02</span>
              <h2>封面文字</h2>
              <span className="section-hint">已实时同步到 5 版</span>
            </div>

            <div className="field">
              <div className="field-head">
                <label htmlFor="cover-title">封面主标题</label>
                <span className="counter">{state.title.length}/28</span>
              </div>
              <textarea
                id="cover-title"
                className="input title-input"
                rows={2}
                maxLength={28}
                value={state.title}
                placeholder={'例：把周末\n浪费在咖啡馆'}
                onChange={(event) => update({ title: event.target.value })}
              />
              <p className="field-hint">回车可手动换行，字号会自动适配版式</p>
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
                <label htmlFor="cover-kicker">角标 / 栏目</label>
                <input
                  id="cover-kicker"
                  className="input"
                  type="text"
                  maxLength={22}
                  value={state.kicker}
                  placeholder="CITY WALK · VOL.01"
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

          <section className="side-section">
            <div className="section-head">
              <span className="section-index">03</span>
              <h2>配色方案</h2>
              <span className="section-hint">{activePalette.name}</span>
            </div>

            <div className="palette-grid">
              {PALETTES.map((palette) => {
                const active = state.paletteId === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    className={`palette-btn ${active ? 'active' : ''}`}
                    onClick={() => update({ paletteId: palette.id })}
                    aria-pressed={active}
                    title={`${palette.name} · ${palette.en}`}
                  >
                    <span className="palette-swatch" aria-hidden="true">
                      <i style={{ background: palette.bg }} />
                      <i style={{ background: palette.accent }} />
                      <i style={{ background: palette.ink }} />
                    </span>
                    <span className="palette-name">
                      {palette.name}
                      {active && <Check size={11} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="side-section last">
            <div className="section-head">
              <span className="section-index">04</span>
              <h2>参考封面</h2>
              <span className="section-hint">{REFERENCES.length} 张已入库</span>
            </div>

            <div className="ref-strip">
              {REFERENCES.slice(0, 4).map((reference) => (
                <button
                  key={reference.id}
                  type="button"
                  className="ref-strip-thumb"
                  onClick={() => openReferences(reference.id)}
                  title={reference.title}
                >
                  <img src={reference.src} alt={reference.title} loading="lazy" />
                </button>
              ))}
              <button
                type="button"
                className="ref-strip-more"
                onClick={() => openReferences()}
                title="查看全部参考封面"
              >
                <strong>+{REFERENCES.length - 4}</strong>
                <span>全部</span>
              </button>
            </div>
            <p className="side-note">
              你收集的封面参考都在这里，点开可以看大图，或一键设为底图。
            </p>
          </section>
        </aside>

        {/* ------------------------------ 中间：画布 ------------------------------ */}
        <main
          className={`stage ${dragging ? 'is-dragging' : ''}`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="stage-head">
            <div className="stage-heading">
              <span className="stage-index">0{activeIndex + 1}</span>
              <div>
                <h1>
                  {activeMeta.name}
                  <span className="stage-en">{activeMeta.en}</span>
                </h1>
                <p>{activeMeta.description}</p>
              </div>
            </div>
            <div className="stage-specs">
              <span className="spec-chip">3:4 竖版</span>
              <span className="spec-chip">1242 × 1656 px</span>
            </div>
          </div>

          <div className="canvas-wrap" ref={canvasWrapRef}>
            <button
              type="button"
              className="stage-nav prev"
              onClick={() => cycleScheme(-1)}
              aria-label="上一版方案"
            >
              <ChevronLeft size={20} />
            </button>

            <div
              className="canvas-frame"
              style={{ width: frameBox.width, height: frameBox.height }}
            >
              <CoverCanvas
                state={state}
                scheme={state.scheme}
                palette={activePalette}
                image={image?.el ?? null}
                outputWidth={1242}
              />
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
              className="stage-nav next"
              onClick={() => cycleScheme(1)}
              aria-label="下一版方案"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="stage-foot">
            <span>
              <MousePointerClick size={14} />
              点击右侧卡片切换方案
            </span>
            <span className="dot">·</span>
            <span>键盘 ← → 也能切换</span>
            <span className="dot">·</span>
            <span>导出为 1242 × 1656 PNG</span>
          </div>
        </main>

        {/* ------------------------------ 右侧：五版方案 ------------------------------ */}
        <aside className="panel right" aria-label="封面方案选择">
          <div className="right-head">
            <div>
              <div className="eyebrow">COVER OPTIONS</div>
              <h2>选一版封面</h2>
            </div>
            <span className="count-pill">5 选 1</span>
          </div>

          <div className="scheme-list">
            {SCHEMES.map((scheme, index) => {
              const active = state.scheme === scheme.id;
              return (
                <button
                  key={scheme.id}
                  type="button"
                  className={`scheme-card ${active ? 'active' : ''}`}
                  onClick={() => update({ scheme: scheme.id })}
                  aria-pressed={active}
                >
                  <span className="scheme-thumb">
                    <CoverCanvas
                      state={state}
                      scheme={scheme.id}
                      palette={activePalette}
                      image={image?.el ?? null}
                      outputWidth={324}
                    />
                  </span>
                  <span className="scheme-info">
                    <span className="scheme-top">
                      <span className="scheme-no">0{index + 1}</span>
                      {index === 0 && !active && <span className="rec-tag">推荐</span>}
                      {active && (
                        <span className="scheme-current">
                          <Check size={11} />
                          当前
                        </span>
                      )}
                    </span>
                    <span className="scheme-name">{scheme.name}</span>
                    <span className="scheme-desc">{scheme.tagline}</span>
                    <span className="scheme-fit">{scheme.fit}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="right-foot">
            <button
              type="button"
              className="btn dark full"
              onClick={() => setCompareOpen(true)}
            >
              <LayoutGrid size={16} />
              并排对比 5 版
            </button>
            <button
              type="button"
              className="link-btn"
              onClick={handleExportAll}
              disabled={exportingAnything || imageLoading || !image}
            >
              {exporting === 'all' ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <Package size={14} />
              )}
              {exporting === 'all' ? '正在打包 5 版…' : '一次下载全部 5 张 (ZIP)'}
            </button>
          </div>
        </aside>
      </div>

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

      {referencesOpen && (
        <ReferenceModal
          references={REFERENCES}
          initialId={refInitialId}
          onClose={closeReferences}
          onUse={(reference) => {
            void applyReference(reference);
          }}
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
