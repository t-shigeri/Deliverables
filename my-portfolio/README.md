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

## スマホから Journal を書く（/admin/）

`https://deliverables.pages.dev/admin/` を開き、GitHub でログインすると記事を書けます。
保存すると `src/content/journal/` に .md が直接コミットされ、Cloudflare Pages の自動ビルドで1〜2分後にサイトへ出ます。
写真はスマホ側で縮めてから `public/journal/uploads/` にコミットされます。

- ログインできるのは `ADMIN_GITHUB_ID` の GitHub アカウントだけです。
- **管理画面から書いたあとは、パソコンで作業する前に `git pull` してください**（GitHub 側に新しいコミットが増えています）。
- 保存するたびにビルドが1回走ります（無料プランは月500回まで）。

### 最初の設定（1回だけ）

1. **ログイン用の OAuth App を作る**
   GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: `https://deliverables.pages.dev`
   - Authorization callback URL: `https://deliverables.pages.dev/api/auth/callback`
   - 作成後の **Client ID** と、「Generate a new client secret」で出る **Client secret** を控える
2. **コミット用のトークンを作る**
   GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token
   - Repository access: **Only select repositories** → `Deliverables` だけ
   - Permissions → Repository permissions → **Contents: Read and write**（ほかは触らない）
   - 有効期限が来たら作り直して、下の `GITHUB_TOKEN` を入れ替える
3. **署名用のランダム文字列を作る**
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. **Cloudflare に登録する**
   Cloudflare → Workers & Pages → このプロジェクト → Settings → Variables and Secrets（Production）

   | 名前 | 値 | 種類 |
   |---|---|---|
   | `GITHUB_CLIENT_ID` | 1 の Client ID | Text |
   | `GITHUB_CLIENT_SECRET` | 1 の Client secret | Secret |
   | `GITHUB_TOKEN` | 2 のトークン | Secret |
   | `ADMIN_GITHUB_ID` | `180144547`（t-shigeri の数字のID） | Text |
   | `SESSION_SECRET` | 3 の文字列 | Secret |

   登録したあと、Deployments から最新のデプロイを **Retry deployment** すると反映されます。
5. スマホで `/admin/` を開いてログインし、「ホーム画面に追加」しておくと便利です。

トークンや secret は、コードや .env にも書かず、Cloudflare にだけ置きます。漏れたかもと思ったら、GitHub 側で無効にして作り直してください。

## テスト

```bash
npm test   # 管理画面のサーバー処理（ログイン・保存）と、記事ファイルの読み書きのテスト
```

## 構成

- `src/pages/` … 各ページ（Home / Works / WorkDetail / Journal / JournalPost / About / Contact）
- `src/components/HeroScene.jsx` … トップの3D（燕の群れと風の線）
- `src/styles.css` … 色・文字・レイアウトのすべて。色は先頭の `:root` で変えられます
