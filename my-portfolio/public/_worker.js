// Cloudflare Pages の _worker.js（ビルドで dist/ にそのままコピーされる）。
// _routes.json で /api/* だけがここを通り、ほかのページは今までどおり静的ファイルで返る。
//
// /api/weather      : 見ている人のおおよその位置で、今そこで雨が降っているかを返す
// /api/auth/*       : 管理画面のログイン（GitHubでログインし、決めた1人だけを通す）
// /api/admin/*      : Journalの記事と画像を、GitHubのリポジトリへ直接コミットする
//
// 管理画面に必要な環境変数（Cloudflare Pages の設定で登録。値はコードに書かない）
//   GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET : GitHub の OAuth App（ログイン用）
//   GITHUB_TOKEN    : このリポジトリの中身だけ書ける fine-grained トークン（コミット用）
//   ADMIN_GITHUB_ID : ログインを許す GitHub アカウントの数字のID
//   SESSION_SECRET  : ログイン状態の署名に使う長いランダム文字列

const REPO = 't-shigeri/Deliverables';
const BRANCH = 'main';
const POSTS_DIR = 'my-portfolio/src/content/journal';
const IMAGES_DIR = 'my-portfolio/public/journal/uploads';
const IMAGES_URL = '/journal/uploads';

const SESSION_COOKIE = '__Host-session';
const STATE_COOKIE = '__Host-oauth_state';
const SESSION_DAYS = 30;
const SLUG_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,60}$/;
const MAX_POST_BYTES = 200 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;
    try {
      if (pathname === '/api/weather' && method === 'GET') return await weather(request);
      if (pathname === '/api/auth/login' && method === 'GET') return login(url, env);
      if (pathname === '/api/auth/callback' && method === 'GET') return await callback(request, url, env);
      if (pathname === '/api/auth/logout' && method === 'POST') return logout(request, url);
      if (pathname.startsWith('/api/admin/')) return await admin(request, url, env);
    } catch {
      return json({ error: 'サーバーでエラーが起きました' }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};

// ---------- 天気 ----------
// 位置は外部へ細かく渡さないよう0.1度（約10km）に丸める。天気は Open-Meteo（キー不要）の現在の天気コードで判定する。

// 霧雨・雨・着氷性の雨・にわか雨・雷雨（雪は含めない）
const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

const weatherReply = (body) =>
  new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // 位置ごとに答えが違うので共有キャッシュには載せない。同じ人なら10分は再利用
      'cache-control': 'private, max-age=600',
    },
  });

async function weather(request) {
  const lat = Number(request.cf?.latitude);
  const lon = Number(request.cf?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return weatherReply({ rain: false, known: false });

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&current=weather_code`;
  try {
    const res = await fetch(url, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!res.ok) return weatherReply({ rain: false, known: false });
    const data = await res.json();
    const code = data?.current?.weather_code;
    return weatherReply({ rain: RAIN_CODES.has(code), known: Number.isInteger(code) });
  } catch {
    return weatherReply({ rain: false, known: false });
  }
}

// ---------- 共通 ----------

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

function redirect(location, cookies = []) {
  const headers = new Headers({ location, 'cache-control': 'no-store' });
  for (const c of cookies) headers.append('set-cookie', c);
  return new Response(null, { status: 302, headers });
}

function readCookie(request, name) {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

const configured = (env) =>
  ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GITHUB_TOKEN', 'ADMIN_GITHUB_ID', 'SESSION_SECRET'].every((k) => env[k]);

// 文字列 ⇔ base64url / base64（UTF-8として扱う）
const enc = new TextEncoder();
const dec = new TextDecoder();
function bytesToBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const base64ToBytes = (b64) => Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0));
const toB64url = (bytes) => bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => base64ToBytes(s.replace(/-/g, '+').replace(/_/g, '/'));
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');

// ---------- ログイン（GitHub OAuth） ----------

function login(url, env) {
  if (!configured(env)) return json({ error: '管理画面の設定がまだです' }, 503);
  const state = randomHex(16);
  const auth = new URL('https://github.com/login/oauth/authorize');
  auth.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  auth.searchParams.set('redirect_uri', `${url.origin}/api/auth/callback`);
  auth.searchParams.set('state', state);
  auth.searchParams.set('allow_signup', 'false');
  // scope は付けない：知りたいのは「誰か」だけで、ログインした人のリポジトリには触らない
  // GitHubから戻ってくる移動は別サイトからなので、state の Cookie は Lax にする
  return redirect(auth.toString(), [`${STATE_COOKIE}=${state}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=600`]);
}

async function callback(request, url, env) {
  if (!configured(env)) return json({ error: '管理画面の設定がまだです' }, 503);
  const clearState = `${STATE_COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0`;
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  if (!code || !state || state !== readCookie(request, STATE_COOKIE)) {
    return redirect('/admin/?error=state', [clearState]);
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/auth/callback`,
    }),
  });
  const token = (await tokenRes.json().catch(() => ({}))).access_token;
  if (!token) return redirect('/admin/?error=token', [clearState]);

  const userRes = await fetch('https://api.github.com/user', {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'portfolio-admin' },
  });
  const user = userRes.ok ? await userRes.json() : null;
  // 決めた1人（数字のIDで比べる。ユーザー名は変えられるので使わない）以外は通さない
  if (!user || String(user.id) !== String(env.ADMIN_GITHUB_ID)) return redirect('/admin/?error=denied', [clearState]);

  const session = await signSession({ id: user.id, login: user.login, exp: Date.now() + SESSION_DAYS * 864e5 }, env);
  return redirect('/admin/', [
    clearState,
    `${SESSION_COOKIE}=${session}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`,
  ]);
}

function logout(request, url) {
  if (!sameOrigin(request, url)) return json({ error: 'forbidden' }, 403);
  return json({ ok: true }, 200, { 'set-cookie': `${SESSION_COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0` });
}

// ログイン状態は「中身.署名」。署名は SESSION_SECRET を使ったHMACなので、ブラウザ側では書き換えられない
const hmacKey = (env) =>
  crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

async function signSession(payload, env) {
  const body = toB64url(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(body)));
  return `${body}.${toB64url(sig)}`;
}

async function readSession(request, env) {
  const raw = readCookie(request, SESSION_COOKIE);
  if (!raw || !raw.includes('.')) return null;
  const [body, sig] = raw.split('.');
  try {
    // verify は比べる時間が一定なので、署名を1文字ずつ当てていく攻撃に強い
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(dec.decode(fromB64url(body)));
    if (!(payload.exp > Date.now()) || String(payload.id) !== String(env.ADMIN_GITHUB_ID)) return null;
    return payload;
  } catch {
    return null;
  }
}

// ほかのサイトから送らせる攻撃（CSRF）よけ：書き込みは同じサイトの画面からだけ受け付ける
function sameOrigin(request, url) {
  return request.headers.get('origin') === url.origin;
}

// ---------- 管理（記事と画像） ----------

async function admin(request, url, env) {
  if (!configured(env)) return json({ error: '管理画面の設定がまだです' }, 503);
  const user = await readSession(request, env);
  if (!user) return json({ error: 'ログインしてください' }, 401);
  const { pathname } = url;
  const method = request.method;

  if (method !== 'GET') {
    if (!sameOrigin(request, url)) return json({ error: 'forbidden' }, 403);
    if (!(request.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'JSONで送ってください' }, 415);
  }

  if (pathname === '/api/admin/me' && method === 'GET') return json({ login: user.login });
  if (pathname === '/api/admin/posts' && method === 'GET') return listPosts(env);
  if (pathname === '/api/admin/images' && method === 'POST') return uploadImage(request, env);

  const m = pathname.match(/^\/api\/admin\/posts\/([^/]+)$/);
  if (m) {
    const slug = decodeURIComponent(m[1]);
    if (!SLUG_RE.test(slug)) return json({ error: 'URL用の名前は「日付-英小文字・数字・ハイフン」にしてください' }, 400);
    if (method === 'GET') return getPost(slug, env);
    if (method === 'PUT') return savePost(request, slug, env);
  }
  return json({ error: 'not found' }, 404);
}

function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'portfolio-admin',
      ...(init.body ? { 'content-type': 'application/json' } : {}),
    },
  });
}

// 記事の先頭（--- で囲んだ部分）から title などを読む。サイト側の src/lib/journal.js と同じ書き方
function frontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = {};
  for (const line of m ? m[1].split(/\r?\n/) : []) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return meta;
}

async function listPosts(env) {
  const res = await gh(env, `${POSTS_DIR}?ref=${BRANCH}`);
  if (!res.ok) return json({ error: '記事の一覧を読めませんでした' }, 502);
  const files = (await res.json())
    .filter((f) => f.type === 'file' && f.name.endsWith('.md') && !f.name.startsWith('_'))
    .map((f) => f.name.replace(/\.md$/, ''))
    .sort()
    .reverse()
    .slice(0, 50);
  // タイトルを出すため中身も読む（記事が増えても新しい50件まで）
  const posts = await Promise.all(
    files.map(async (slug) => {
      const r = await gh(env, `${POSTS_DIR}/${slug}.md?ref=${BRANCH}`);
      if (!r.ok) return { slug, title: slug };
      const meta = frontMatter(dec.decode(base64ToBytes((await r.json()).content)));
      return { slug, title: meta.title || slug, date: meta.date || '', draft: meta.draft === 'true' };
    }),
  );
  return json({ posts });
}

async function getPost(slug, env) {
  const res = await gh(env, `${POSTS_DIR}/${slug}.md?ref=${BRANCH}`);
  if (res.status === 404) return json({ error: '記事が見つかりません' }, 404);
  if (!res.ok) return json({ error: '記事を読めませんでした' }, 502);
  const file = await res.json();
  return json({ slug, sha: file.sha, raw: dec.decode(base64ToBytes(file.content)) });
}

async function savePost(request, slug, env) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.raw !== 'string') return json({ error: '本文がありません' }, 400);
  const bytes = enc.encode(body.raw);
  if (bytes.length > MAX_POST_BYTES) return json({ error: '記事が大きすぎます（200KBまで）' }, 413);
  const meta = frontMatter(body.raw);
  if (!meta.title) return json({ error: 'タイトルを入れてください' }, 400);

  const res = await gh(env, `${POSTS_DIR}/${slug}.md`, {
    method: 'PUT',
    body: JSON.stringify({
      message: `portfolio-Journal「${meta.title}」を${body.sha ? '更新' : '追加'}（管理画面から）`,
      content: bytesToBase64(bytes),
      branch: BRANCH,
      ...(body.sha ? { sha: body.sha } : {}),
    }),
  });
  // 409/422：ほかの場所で先に更新された、または同じ名前の記事がすでにある
  if (res.status === 409 || res.status === 422) {
    return json({ error: body.sha ? 'ほかで更新されています。読み込み直してください' : '同じURL用の名前の記事がすでにあります' }, 409);
  }
  if (!res.ok) return json({ error: 'GitHubに保存できませんでした' }, 502);
  return json({ slug, sha: (await res.json()).content.sha });
}

async function uploadImage(request, env) {
  const body = await request.json().catch(() => null);
  const m = typeof body?.dataUrl === 'string' && body.dataUrl.match(/^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/);
  const ext = m && IMAGE_TYPES[m[1]];
  if (!ext) return json({ error: '画像は WebP / JPEG / PNG にしてください' }, 400);
  const bytes = base64ToBytes(m[2]);
  if (bytes.length > MAX_IMAGE_BYTES) return json({ error: '画像が大きすぎます（2MBまで）' }, 413);

  // ファイル名はサーバーで決める（送られた名前は使わない）
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const name = `${day}-${randomHex(4)}.${ext}`;
  const res = await gh(env, `${IMAGES_DIR}/${name}`, {
    method: 'PUT',
    body: JSON.stringify({ message: 'portfolio-Journalの画像を追加（管理画面から）', content: m[2], branch: BRANCH }),
  });
  if (!res.ok) return json({ error: 'GitHubに画像を保存できませんでした' }, 502);
  return json({ url: `${IMAGES_URL}/${name}` });
}
