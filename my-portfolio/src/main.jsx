import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import { startPalette } from './lib/palette';
import { startSeason } from './lib/season';

// 見ている時間帯で配色、季節で降ってくるものを決める（開発中は、切り替えボタンで選んだものを覚えておく）
startPalette({ remember: import.meta.env.DEV });
startSeason({ remember: import.meta.env.DEV });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
