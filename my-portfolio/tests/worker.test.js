// public/_worker.js のテスト。GitHub への通信は偽物に差し替えて、ログインと保存の流れを確かめる。
// 実行: npm test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../public/_worker.js';

const ORIGIN = 'https://example.pages.dev';
const ADMIN_ID = 12345;
const env = {
  GITHUB_CLIENT_ID: 'cid',
  GITHUB_CLIENT_SECRET: 'csecret',
  GITHUB_TOKEN: 'repo-token',
  ADMIN_GITHUB_ID: String(ADMIN_ID),
  SESSION_SECRET: 'test-secret-that-is-long-enough',
  ASSETS: { fetch: () => new Response('asset') },
};

// GitHub の偽物。呼ばれた内容を calls に残す
let calls;
let githubUser;
let putStatus;
beforeEach(() => {
  calls = [];
  githubUser = { id: ADMIN_ID, login: 'me' };
  putStatus = 201;
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, init });
    if (url === 'https://github.com/login/oauth/access_token') return Response.json({ access_token: 'user-token' });
    if (url === 'https://api.github.com/user') return Response.json(githubUser);
    if (url.includes('/contents/') && init.method === 'PUT') {
      return Response.json({ content: { sha: 'new-sha' } }, { status: putStatus });
    }
    if (url.includes('/contents/my-portfolio/src/content/journal?')) {
      return Response.json([
        { type: 'file', name: '2026-12-01-piano.md' },
        { type: 'file', name: '_template-vlog.md' },
      ]);
    }
    if (url.includes('/contents/my-portfolio/src/content/journal/2026-12-01-piano.md')) {
      const raw = '---\ntitle: 最近ピアノをはじめました\ndate: 2026-12-01\n---\n本文';
      return Response.json({ sha: 'old-sha', content: Buffer.from(raw).toString('base64') });
    }
    return new Response('not found', { status: 404 });
  };
});

const call = (path, init = {}) => worker.fetch(new Request(ORIGIN + path, init), env);
const cookieOf = (res) => res.headers.getSetCookie().map((c) => c.split(';')[0]);

// GitHubでログインした状態の Cookie を作る
async function loginAs(user = githubUser) {
  githubUser = user;
  const start = await call('/api/auth/login');
  const state = new URL(start.headers.get('location')).searchParams.get('state');
  const back = await call(`/api/auth/callback?code=abc&state=${state}`, { headers: { cookie: cookieOf(start).join('; ') } });
  return { back, cookie: cookieOf(back).find((c) => c.startsWith('__Host-session=')) };
}

const write = (path, body, cookie, extra = {}) =>
  call(path, {
    method: 'PUT',
    headers: { cookie, origin: ORIGIN, 'content-type': 'application/json', ...extra },
    body: JSON.stringify(body),
  });

test('ログインしていないと管理APIは401', async () => {
  assert.equal((await call('/api/admin/me')).status, 401);
});

test('設定が足りないときは503で、GitHubへは行かない', async () => {
  const res = await worker.fetch(new Request(ORIGIN + '/api/auth/login'), { ASSETS: env.ASSETS });
  assert.equal(res.status, 503);
  assert.equal(calls.length, 0);
});

test('ログイン開始：GitHubへ飛ばし、stateをCookieに入れる（scopeは付けない）', async () => {
  const res = await call('/api/auth/login');
  const to = new URL(res.headers.get('location'));
  assert.equal(res.status, 302);
  assert.equal(to.origin + to.pathname, 'https://github.com/login/oauth/authorize');
  assert.equal(to.searchParams.get('redirect_uri'), ORIGIN + '/api/auth/callback');
  assert.equal(to.searchParams.has('scope'), false);
  assert.match(res.headers.getSetCookie()[0], /^__Host-oauth_state=[0-9a-f]{32}; .*HttpOnly; SameSite=Lax/);
});

test('stateが合わないとログインさせない', async () => {
  const res = await call('/api/auth/callback?code=abc&state=bad', { headers: { cookie: '__Host-oauth_state=good' } });
  assert.equal(res.headers.get('location'), '/admin/?error=state');
  assert.equal(calls.length, 0);
});

test('決めた本人ならログインでき、/me が使える', async () => {
  const { back, cookie } = await loginAs();
  assert.equal(back.headers.get('location'), '/admin/');
  assert.match(back.headers.getSetCookie().find((c) => c.startsWith('__Host-session=')), /HttpOnly; SameSite=Strict/);
  const me = await call('/api/admin/me', { headers: { cookie } });
  assert.equal(me.status, 200);
  assert.deepEqual(await me.json(), { login: 'me' });
});

test('別のGitHubアカウントはログインできない', async () => {
  const { back, cookie } = await loginAs({ id: 999, login: 'someone' });
  assert.equal(back.headers.get('location'), '/admin/?error=denied');
  assert.equal(cookie, undefined);
});

test('書き換えたCookieや期限切れのCookieは通らない', async () => {
  const { cookie } = await loginAs();
  const [body, sig] = cookie.split('=')[1].split('.');
  const forgedBody = Buffer.from(JSON.stringify({ id: ADMIN_ID, login: 'me', exp: Date.now() + 1e12 })).toString('base64url');
  assert.equal((await call('/api/admin/me', { headers: { cookie: `__Host-session=${forgedBody}.${sig}` } })).status, 401);
  assert.equal((await call('/api/admin/me', { headers: { cookie: `__Host-session=${body}.AAAA` } })).status, 401);

  const realNow = Date.now;
  Date.now = () => realNow() + 31 * 864e5; // 31日後
  try {
    assert.equal((await call('/api/admin/me', { headers: { cookie } })).status, 401);
  } finally {
    Date.now = realNow;
  }
});

test('ほかのサイトからの書き込み（Originが違う・ない）は403', async () => {
  const { cookie } = await loginAs();
  const raw = '---\ntitle: x\n---\n';
  assert.equal((await write('/api/admin/posts/2026-12-10-x', { raw }, cookie, { origin: 'https://evil.example' })).status, 403);
  const noOrigin = await call('/api/admin/posts/2026-12-10-x', {
    method: 'PUT',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  assert.equal(noOrigin.status, 403);
});

test('URL用の名前がおかしいと保存しない（フォルダの外へ書けない）', async () => {
  const { cookie } = await loginAs();
  for (const slug of ['..%2F..%2Fsecret', 'hello', '2026-12-10-Upper', '2026-12-10-a%2Fb']) {
    const res = await write(`/api/admin/posts/${slug}`, { raw: '---\ntitle: x\n---\n' }, cookie);
    assert.equal(res.status, 400, slug);
  }
  assert.equal(calls.filter((c) => c.init.method === 'PUT').length, 0);
});

test('記事を保存すると、日本語のままGitHubへコミットされる', async () => {
  const { cookie } = await loginAs();
  const raw = '---\ntitle: 雨の日の練習\ndate: 2026-12-10\ntype: hobby\n---\n\n今日は♭の多い曲。';
  const res = await write('/api/admin/posts/2026-12-10-rain', { raw }, cookie);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { slug: '2026-12-10-rain', sha: 'new-sha' });

  const put = calls.find((c) => c.init.method === 'PUT');
  assert.equal(put.url, 'https://api.github.com/repos/t-shigeri/Deliverables/contents/my-portfolio/src/content/journal/2026-12-10-rain.md');
  assert.equal(put.init.headers.authorization, 'Bearer repo-token');
  const sent = JSON.parse(put.init.body);
  assert.equal(Buffer.from(sent.content, 'base64').toString('utf8'), raw);
  assert.equal(sent.branch, 'main');
  assert.equal(sent.sha, undefined);
  assert.match(sent.message, /「雨の日の練習」を追加/);
});

test('タイトルがない記事は保存しない', async () => {
  const { cookie } = await loginAs();
  const res = await write('/api/admin/posts/2026-12-10-x', { raw: '本文だけ' }, cookie);
  assert.equal(res.status, 400);
});

test('同時に更新されていたら409で知らせる', async () => {
  const { cookie } = await loginAs();
  putStatus = 409;
  const res = await write('/api/admin/posts/2026-12-01-piano', { raw: '---\ntitle: x\n---\n', sha: 'stale' }, cookie);
  assert.equal(res.status, 409);
});

test('記事の一覧：ひな形（_で始まる）を除き、タイトルを返す', async () => {
  const { cookie } = await loginAs();
  const res = await call('/api/admin/posts', { headers: { cookie } });
  assert.deepEqual((await res.json()).posts, [
    { slug: '2026-12-01-piano', title: '最近ピアノをはじめました', date: '2026-12-01', draft: false },
  ]);
});

test('記事を読むと、日本語の本文とshaが返る', async () => {
  const { cookie } = await loginAs();
  const res = await call('/api/admin/posts/2026-12-01-piano', { headers: { cookie } });
  const data = await res.json();
  assert.equal(data.sha, 'old-sha');
  assert.match(data.raw, /最近ピアノをはじめました/);
});

test('画像：種類が違えば断り、WebPなら名前をサーバーで決めて保存する', async () => {
  const { cookie } = await loginAs();
  const post = (dataUrl) =>
    call('/api/admin/images', {
      method: 'POST',
      headers: { cookie, origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    });
  assert.equal((await post('data:image/svg+xml;base64,PHN2Zz4=')).status, 400);

  const res = await post('data:image/webp;base64,UklGRg==');
  const { url } = await res.json();
  assert.match(url, /^\/journal\/uploads\/\d{8}-[0-9a-f]{8}\.webp$/);
  const put = calls.find((c) => c.init.method === 'PUT');
  assert.ok(put.url.endsWith(`/contents/my-portfolio/public${url}`));
});

test('/api 以外はそのまま静的ファイルへ', async () => {
  assert.equal(await (await call('/about')).text(), 'asset');
});
