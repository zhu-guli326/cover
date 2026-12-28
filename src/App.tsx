import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { REFERENCES } from './data/references';
import { downloadFile } from './lib/download';
import { buildPrompt } from './lib/prompt';

/** 固定自画像：换照片时替换 public/portrait/me.jpg */
const PORTRAIT_SRC = './portrait/me.jpg';
const TITLE_KEY = 'cover-title';

function readTitle(): string {
  try {
    return localStorage.getItem(TITLE_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [selectedId, setSelectedId] = useState(REFERENCES[0].id);
  const [title, setTitle] = useState(readTitle);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const panelRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLTextAreaElement | null>(null);
  const promptRef = useRef<HTMLTextAreaElement | null>(null);

  const reference = REFERENCES.find((item) => item.id === selectedId) ?? REFERENCES[0];
  const prompt = buildPrompt(reference, title);

  useEffect(() => {
    setCopied(false);
    setMessage('');
    try {
      localStorage.setItem(TITLE_KEY, title);
    } catch {
      // 存不了就只在本次打开时有效
    }
  }, [selectedId, title]);

  const select = (id: string) => {
    setSelectedId(id);
    // 手机上操作区在列表上方，选中后滚回去
    if (window.matchMedia('(max-width: 760px)').matches) {
      panelRef.current?.scrollIntoView({ block: 'start' });
    }
  };

  const copyPrompt = async () => {
    if (!title.trim()) {
      setMessage('先写标题，提示词里才有内容');
      titleRef.current?.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setMessage('');
    } catch {
      promptRef.current?.select();
      setMessage('没能自动复制，文字已选中，按 Ctrl / ⌘ + C 复制');
    }
  };

  const save = async (src: string, filename: string) => {
    setMessage('');
    try {
      await downloadFile(src, filename);
    } catch {
      setMessage('图片没有保存成功，再点一次试试');
    }
  };

  return (
    <div className="app">
      <main className="wall" role="group" aria-label="选一张参考封面">
        {REFERENCES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`card ${item.id === reference.id ? 'active' : ''}`}
            onClick={() => select(item.id)}
            aria-pressed={item.id === reference.id}
          >
            <img src={item.src} alt={item.title} draggable={false} />
          </button>
        ))}
      </main>

      <aside className="panel" ref={panelRef} aria-label="生成提示词">
        <label htmlFor="title">标题</label>
        <textarea
          id="title"
          ref={titleRef}
          className="title"
          rows={2}
          maxLength={40}
          value={title}
          placeholder={'写下标题\n重点放在最后一行'}
          onChange={(event) => setTitle(event.target.value)}
        />

        <div className="pair">
          <figure>
            <img src={reference.src} alt={reference.title} />
            <button type="button" onClick={() => void save(reference.src, reference.fileName)}>
              <Download size={15} />
              图1 参考封面
            </button>
          </figure>
          <figure>
            <img src={PORTRAIT_SRC} alt="我的照片" className="me" />
            <button type="button" onClick={() => void save(PORTRAIT_SRC, '图2_我的照片.jpg')}>
              <Download size={15} />
              图2 我的照片
            </button>
          </figure>
        </div>

        <label htmlFor="prompt">提示词</label>
        <textarea id="prompt" ref={promptRef} className="prompt" readOnly value={prompt} />

        <button type="button" className="copy" onClick={() => void copyPrompt()}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? '已复制' : '复制提示词'}
        </button>
        <p role="status">{message || '把提示词和上面两张图一起发给生图工具'}</p>
      </aside>
    </div>
  );
}
