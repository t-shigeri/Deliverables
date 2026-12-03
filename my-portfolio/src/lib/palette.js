import { useSyncExternalStore } from 'react';

// 配色の候補。色の中身は styles.css の :root[data-palette='…'] に書いてある。
// colors は切り替えボタンの見本（燕の背・空・喉）。
export const palettes = [
  { id: 'haze', name: '春霞', time: '朝', colors: ['#25204a', '#d9d4f7', '#ff4d7d'] },
  { id: 'wakaba', name: '若葉', time: '昼', colors: ['#11322a', '#cfe8c6', '#e8453c'] },
  { id: 'dusk', name: '夕焼け', time: '夕方', colors: ['#2b1a30', '#ffcdb2', '#ff5a36'] },
  { id: 'night', name: '夜空', time: '夜', colors: ['#0c0f2e', '#e8eaff', '#ff7a5c'] },
  { id: 'ai', name: '藍', colors: ['#14213d', '#cfe3f3', '#e4502f'] },
  { id: 'rain', name: '雨', time: '雨のとき', colors: ['#0a2a66', '#b5cdf6', '#f5b700'] },
];

// 時間帯ごとの配色：[この時刻から, 配色]（見ている人の端末の時計で決まる）
export const schedule = [
  [5, 'haze'], // 朝 5:00〜
  [10, 'wakaba'], // 昼 10:00〜
  [16, 'dusk'], // 夕方 16:00〜
  [19, 'night'], // 夜 19:00〜翌5:00
];

export function paletteForHour(hour) {
  let id = schedule[schedule.length - 1][1]; // 0〜4時は前日の夜のまま
  for (const [start, pid] of schedule) if (hour >= start) id = pid;
  return id;
}

const KEY = 'palette';
const root = () => document.documentElement;

// 見ている人の場所で本当に雨が降っているときだけ true（/api/weather で確かめる）
let raining = false;

function apply(choice) {
  const id = choice === 'auto' ? (raining ? 'rain' : paletteForHour(new Date().getHours())) : choice;
  if (root().dataset.palette !== id) root().dataset.palette = id;
  // スマホのブラウザのバーの色も合わせる
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root()).getPropertyValue('--deep').trim() || '#14213d';
}

// 'auto'（時間で変わる）か、配色のid
export function getChoice() {
  return root().dataset.paletteChoice || 'auto';
}

// 今あたっている配色のid
export function getPalette() {
  return root().dataset.palette || 'ai';
}

export function choosePalette(choice) {
  root().dataset.paletteChoice = choice;
  apply(choice);
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* 保存できなくても切り替え自体はできる */
  }
}

// 起動時に一度だけ呼ぶ。remember が true なら前回選んだ配色に戻す（開発中の見比べ用）
export function startPalette({ remember = false } = {}) {
  let choice = 'auto';
  if (remember) {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'auto' || palettes.some((p) => p.id === saved)) choice = saved;
    } catch {
      /* 読めなければ時間で変わる配色 */
    }
    // URLに ?palette=night のように付けると、その配色で開く
    const fromUrl = new URLSearchParams(location.search).get('palette');
    if (fromUrl && palettes.some((p) => p.id === fromUrl)) choice = fromUrl;
  }
  root().dataset.paletteChoice = choice;
  apply(choice);
  // 開いたまま時間帯をまたいだら、色も移り変わる
  setInterval(() => {
    if (getChoice() === 'auto') apply('auto');
  }, 60 * 1000);
  // 雨かどうかは公開サイトでだけ確かめる（開発中は切り替えボタンの「雨」で見る）
  if (!import.meta.env.DEV) {
    checkRain();
    setInterval(checkRain, 15 * 60 * 1000);
  }
}

async function checkRain() {
  try {
    const res = await fetch('/api/weather');
    if (!res.ok) return;
    const data = await res.json();
    raining = data.rain === true;
    if (getChoice() === 'auto') apply('auto');
  } catch {
    /* 天気が分からなければ時間帯の色のまま */
  }
}

function subscribe(cb) {
  const mo = new MutationObserver(cb);
  mo.observe(root(), { attributes: true, attributeFilter: ['data-palette', 'data-palette-choice'] });
  return () => mo.disconnect();
}

// 配色が切り替わると再描画される
export function usePalette() {
  return useSyncExternalStore(subscribe, getPalette, () => 'ai');
}

export function useChoice() {
  return useSyncExternalStore(subscribe, getChoice, () => 'auto');
}

// 3Dの燕など、CSSの外で色が必要なところ向けに今の色を読む
export function readColors() {
  const cs = getComputedStyle(root());
  const v = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  return { ink: v('--ink', '#14213d'), wing: v('--wing', '#1f3a66'), throat: v('--throat', '#e4502f') };
}
