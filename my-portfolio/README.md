# Enta Shigeri ポートフォリオ

名前の「燕」をテーマにしたポートフォリオです。React + Vite で作っていて、トップの3Dは React Three Fiber で描いています。

## 動かし方

```bash
npm install
npm run dev      # 開発用サーバー（下書きの記事も表示されます）
npm run build    # 本番用に書き出し（dist/）
```

## 作品を追加・編集する

`src/data/works.js` に1件追加すると、Works の一覧と詳細ページに出ます。

- スクリーンショットは `public/works/` に置いて、`image: '/works/my-app.webp'` のように指定します。
- `image` を書かないと、`motif`（chart / map / swallow / drop / sprout）に合わせたイラストが出ます。
- `status` は `live`（公開中）、`wip`（開発中）、`plan`（設計中）のどれかです。
- `decisions` は任意です。`[['見出し', '本文'], ...]` と書くと、詳細ページに「設計で考えたこと」として出ます。

## Journal（ブログ・vlog・趣味）を書く

`src/content/journal/` に Markdown ファイルを1つ置くだけで記事が増えます。ファイル名がURLになります。

```markdown
---
title: 記事のタイトル
date: 2026-12-10
type: blog        # blog / vlog / hobby
summary: 一覧に出る短い説明
youtube: VIDEO_ID # vlog のとき。動画URLの v= の後ろ
cover: /journal/photo.webp  # 任意。public/journal/ に画像を置く
draft: true       # 下書き。開発中だけ表示され、本番には出ません
---

本文を Markdown で書きます。
```

`_template-vlog.md` が vlog のひな形です。

## 構成

- `src/pages/` … 各ページ（Home / Works / WorkDetail / Journal / JournalPost / About / Contact）
- `src/components/HeroScene.jsx` … トップの3D（燕の群れと風の線）
- `src/styles.css` … 色・文字・レイアウトのすべて。色は先頭の `:root` で変えられます
