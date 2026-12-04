import { Link } from 'react-router-dom';
import { palettes, paletteForHour, schedule, usePalette } from '../lib/palette';
import { seasons, useSeason } from '../lib/season';

const byId = (list, id) => list.find((x) => x.id === id);

// 「朝5時・昼10時・夕方16時・夜19時」。palette.js の schedule から作るので、時刻を変えても説明がずれない
const scheduleText = schedule.map(([hour, id]) => `${byId(palettes, id)?.time}${hour}時`).join('・');

// フッターの「いまの空」。時間帯・季節・雨で見た目が変わることを、押すと説明する
export default function SkyNote() {
  const palette = usePalette();
  const season = byId(seasons, useSeason());
  const rain = palette === 'rain';
  // 雨の配色のときも、時間帯は時計から出す
  const timePalette = byId(palettes, rain ? paletteForHour(new Date().getHours()) : palette);
  const sky = [timePalette?.time ?? timePalette?.name, season?.name, rain && '雨'].filter(Boolean).join('・');

  return (
    <details className="sky-note">
      <summary>
        <span className="sky-note__dot" aria-hidden="true" />
        いまの空：{sky}
        <span className="sky-note__more">このサイトの色が変わるしくみ</span>
      </summary>
      <div className="sky-note__body">
        <dl>
          <div>
            <dt>時間帯</dt>
            <dd>見ている人の端末の時計で、{scheduleText}に配色が移り変わります。開いたまま時間をまたいでも、そのまま色が変わります。</dd>
          </div>
          <div>
            <dt>季節</dt>
            <dd>端末の日付から決めています。春は桜、夏はカモメ、秋は紅葉、冬は雪が、トップの空と各ページの見出しに舞います。</dd>
          </div>
          <div>
            <dt>雨</dt>
            <dd>
              見ている場所で本当に雨が降っているときだけ、青い「雨」の配色になります。
              位置情報の許可は求めません。サーバー側でおおよその位置を約10kmに丸めてから天気を調べるので、細かい場所は外に出ません。
            </dd>
          </div>
        </dl>
        <p>
          <Link to="/works/portfolio">設計で考えたことを読む</Link>
        </p>
      </div>
    </details>
  );
}
