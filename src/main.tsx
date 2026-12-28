import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// 只引入用得到的字重与子集，减少首屏字体体积

import '@fontsource/noto-sans-sc/chinese-simplified-400.css';
import '@fontsource/noto-sans-sc/latin-400.css';
import '@fontsource/noto-sans-sc/chinese-simplified-700.css';
import '@fontsource/noto-sans-sc/latin-700.css';
import '@fontsource/noto-sans-sc/chinese-simplified-900.css';
import '@fontsource/noto-sans-sc/latin-900.css';


import './styles.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
