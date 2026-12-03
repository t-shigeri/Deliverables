// src/content/journal/ にある .md ファイルを自動で読み込む
const files = import.meta.glob('../content/journal/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parse(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta = {};
  let body = raw;
  if (m) {
    body = m[2];
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i < 0) continue;
      const key = line.slice(0, i).trim();
      let val = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      if (val === 'true') val = true;
      else if (val === 'false') val = false;
      meta[key] = val;
    }
  }
  return { meta, body };
}

export const typeLabel = { blog: 'ブログ', vlog: 'vlog', hobby: '趣味' };

export const posts = Object.entries(files)
  .map(([path, raw]) => {
    const slug = path.split('/').pop().replace(/\.md$/, '');
    const { meta, body } = parse(raw);
    return {
      slug,
      title: meta.title || slug,
      date: meta.date || '',
      type: typeLabel[meta.type] ? meta.type : 'blog',
      summary: meta.summary || '',
      youtube: meta.youtube || '',
      cover: meta.cover || '',
      draft: meta.draft === true,
      body,
    };
  })
  // 下書き（draft: true）は開発中だけ表示し、本番には出さない
  .filter((p) => import.meta.env.DEV || !p.draft)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export function formatDate(d) {
  if (!d) return '';
  const [y, m, day] = d.split('-').map(Number);
  return `${y}年${m}月${day}日`;
}
