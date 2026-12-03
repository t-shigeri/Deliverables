import { palettes, choosePalette, useChoice, usePalette } from '../lib/palette';
import { seasons, chooseSeason, useSeason, useSeasonChoice } from '../lib/season';

// 配色と季節を見比べるための切り替えボタン（開発中だけ表示）
export default function PalettePicker() {
  const choice = useChoice();
  const current = usePalette();
  const now = palettes.find((p) => p.id === current);
  const sChoice = useSeasonChoice();
  const season = useSeason();
  const sNow = seasons.find((s) => s.id === season);
  return (
    <div className="palette-picker">
      <div role="group" aria-label="配色の切り替え">
        <span>色</span>
        <button aria-pressed={choice === 'auto'} onClick={() => choosePalette('auto')}>
          時間で変わる{choice === 'auto' && now ? `（今は${now.name}）` : ''}
        </button>
        {palettes.map((p) => (
          <button key={p.id} aria-pressed={choice === p.id} onClick={() => choosePalette(p.id)}>
            <i aria-hidden="true">
              {p.colors.map((c) => <b key={c} style={{ background: c }} />)}
            </i>
            {p.time ? `${p.time}・${p.name}` : p.name}
          </button>
        ))}
      </div>
      <div role="group" aria-label="季節の切り替え">
        <span>季節</span>
        <button aria-pressed={sChoice === 'auto'} onClick={() => chooseSeason('auto')}>
          今の季節{sChoice === 'auto' && sNow ? `（${sNow.name}）` : ''}
        </button>
        {seasons.map((s) => (
          <button key={s.id} aria-pressed={sChoice === s.id} onClick={() => chooseSeason(s.id)}>
            {s.name}・{s.note}
          </button>
        ))}
      </div>
    </div>
  );
}
