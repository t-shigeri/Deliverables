import { useSyncExternalStore } from 'react';

// 季節ごとに、トップの空や見出しに降ってくるもの・飛ぶものが変わる
export const seasons = [
  { id: 'spring', name: '春', note: '桜の花びら' },
  { id: 'summer', name: '夏', note: 'カモメが混ざる' },
  { id: 'autumn', name: '秋', note: '紅葉' },
  { id: 'winter', name: '冬', note: '雪' },
];

// 月（1〜12）から季節を決める（見ている人の端末の日付）
export function seasonForMonth(month) {
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

const KEY = 'season';
const root = () => document.documentElement;

function apply(choice) {
  const id = choice === 'auto' ? seasonForMonth(new Date().getMonth() + 1) : choice;
  if (root().dataset.season !== id) root().dataset.season = id;
}

export function getSeasonChoice() {
  return root().dataset.seasonChoice || 'auto';
}

export function getSeason() {
  return root().dataset.season || 'winter';
}

export function chooseSeason(choice) {
  root().dataset.seasonChoice = choice;
  apply(choice);
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* 保存できなくても切り替え自体はできる */
  }
}

// 起動時に一度だけ呼ぶ。remember が true なら前回選んだ季節に戻す（開発中の見比べ用）
export function startSeason({ remember = false } = {}) {
  let choice = 'auto';
  if (remember) {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'auto' || seasons.some((s) => s.id === saved)) choice = saved;
    } catch {
      /* 読めなければ今の季節 */
    }
    // URLに ?season=spring のように付けると、その季節で開く
    const fromUrl = new URLSearchParams(location.search).get('season');
    if (fromUrl && seasons.some((s) => s.id === fromUrl)) choice = fromUrl;
  }
  root().dataset.seasonChoice = choice;
  apply(choice);
}

function subscribe(cb) {
  const mo = new MutationObserver(cb);
  mo.observe(root(), { attributes: true, attributeFilter: ['data-season', 'data-season-choice'] });
  return () => mo.disconnect();
}

export function useSeason() {
  return useSyncExternalStore(subscribe, getSeason, () => 'winter');
}

export function useSeasonChoice() {
  return useSyncExternalStore(subscribe, getSeasonChoice, () => 'auto');
}
