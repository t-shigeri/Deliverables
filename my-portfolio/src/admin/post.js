// Journalの記事ファイル（先頭の --- で囲んだ部分＋本文）を、フォームの値と行き来させる。
// 書き方はサイト側の src/lib/journal.js が読める形（1行に「名前: 値」）に合わせる。

export const TYPES = [
  ['blog', 'ブログ'],
  ['vlog', 'vlog'],
  ['hobby', '趣味'],
];

const KNOWN = ['title', 'date', 'type', 'summary', 'youtube', 'cover', 'draft'];
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const SUFFIX_RE = /^[a-z0-9-]{1,60}$/;

export function today(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const randomSuffix = () => Math.random().toString(36).slice(2, 6).padEnd(4, '0');

export function emptyPost() {
  return { title: '', date: today(), type: 'blog', summary: '', youtube: '', cover: '', draft: false, body: '', extra: {} };
}

export function parsePost(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const post = { ...emptyPost(), date: '', extra: {} };
  if (!m) return { ...post, body: text };
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    if (!KNOWN.includes(key)) post.extra[key] = val;
    else post[key] = key === 'draft' ? val === 'true' : val;
  }
  post.body = m[2].replace(/^\n/, '');
  return post;
}

// 値に改行が入ると次の行の項目と混ざるので、1行にまとめる
const oneLine = (v) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim();

export function buildPost(post) {
  const lines = [`title: ${oneLine(post.title)}`, `date: ${oneLine(post.date)}`, `type: ${oneLine(post.type)}`];
  if (oneLine(post.summary)) lines.push(`summary: ${oneLine(post.summary)}`);
  if (oneLine(post.youtube)) lines.push(`youtube: ${oneLine(post.youtube)}`);
  if (oneLine(post.cover)) lines.push(`cover: ${oneLine(post.cover)}`);
  if (post.draft) lines.push('draft: true');
  for (const [k, v] of Object.entries(post.extra || {})) lines.push(`${k}: ${oneLine(v)}`);
  const body = String(post.body ?? '').replace(/\r\n/g, '\n').replace(/\s+$/, '');
  return `---\n${lines.join('\n')}\n---\n\n${body}\n`;
}

// YouTubeのURLを貼られても、動画のIDだけを取り出す
export function youtubeId(input) {
  const s = oneLine(input);
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
  return m ? m[1] : s;
}

// 保存する前の確認。問題があればその説明を返す
export function checkPost(post, suffix) {
  if (!oneLine(post.title)) return 'タイトルを入れてください';
  if (!DATE_RE.test(post.date)) return '日付を入れてください';
  if (suffix !== undefined && !SUFFIX_RE.test(suffix)) return 'URL用の名前は、英小文字・数字・ハイフンで入れてください';
  return null;
}
