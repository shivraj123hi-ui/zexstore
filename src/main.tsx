import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyTheme} from './lib/theme.ts';

try {
  const savedTheme = window.localStorage.getItem('zex-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  }
} catch {
  // Ignore storage access errors
}

createRoot(document.getElementById('root')!).render(<App />);
