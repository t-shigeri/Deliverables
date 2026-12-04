import React from 'react';
import ReactDOM from 'react-dom/client';
import Admin from './Admin';
// 記事のプレビューをサイトと同じ見た目にするため、サイトのスタイルも読む
import '../styles.css';
import './admin.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Admin />
  </React.StrictMode>
);
