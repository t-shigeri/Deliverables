// src/admin/post.js のテスト。管理画面で読み書きした記事を、サイト側が同じように読めることを確かめる。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPost, parsePost, youtubeId, checkPost, today } from '../src/admin/post.js';

test('既存の記事を読んで書き戻しても、中身が変わらない', () => {
  const raw = readFileSync(new URL('../src/content/journal/2026-12-01-piano.md', import.meta.url), 'utf8');
  const post = parsePost(raw);
  assert.equal(post.title, '最近ピアノをはじめました');
  assert.equal(post.type, 'hobby');
  assert.equal(parsePost(buildPost(post)).body, post.body);
  assert.equal(buildPost(parsePost(buildPost(post))), buildPost(post));
});

test('知らない項目（ひな形などにある項目）は消さずに残す', () => {
  const post = parsePost('---\ntitle: a\ndate: 2026-12-10\nmood: good\n---\n\n本文');
  assert.deepEqual(post.extra, { mood: 'good' });
  assert.match(buildPost(post), /\nmood: good\n/);
});

test('改行の入ったタイトルは1行にまとめる（ほかの項目を壊さない）', () => {
  const raw = buildPost({ title: '1行目\ndraft: true', date: '2026-12-10', type: 'blog', body: 'x' });
  assert.equal(parsePost(raw).draft, false);
  assert.equal(parsePost(raw).title, '1行目 draft: true');
});

test('空の項目は書かず、下書きのときだけ draft: true を書く', () => {
  const base = { title: 't', date: '2026-12-10', type: 'blog', summary: '', youtube: '', cover: '', body: '本文' };
  assert.equal(buildPost(base), '---\ntitle: t\ndate: 2026-12-10\ntype: blog\n---\n\n本文\n');
  assert.match(buildPost({ ...base, draft: true }), /\ndraft: true\n/);
});

test('YouTubeのURLからIDを取り出す', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
    'dQw4w9WgXcQ',
  ]) assert.equal(youtubeId(url), 'dQw4w9WgXcQ', url);
});

test('保存前の確認', () => {
  const ok = { title: 't', date: '2026-12-10' };
  assert.equal(checkPost(ok, 'abc-1'), null);
  assert.match(checkPost({ ...ok, title: ' ' }, 'a'), /タイトル/);
  assert.match(checkPost({ ...ok, date: '' }, 'a'), /日付/);
  assert.match(checkPost(ok, 'ABC'), /URL用の名前/);
  assert.match(checkPost(ok, '../x'), /URL用の名前/);
});

test('今日の日付は端末の日付で YYYY-MM-DD', () => {
  assert.equal(today(new Date(2026, 0, 5)), '2026-01-05');
});
