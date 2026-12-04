import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import { TYPES, buildPost, checkPost, emptyPost, parsePost, randomSuffix, youtubeId } from './post';

// ---------- サーバーとのやりとり ----------

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `エラーが起きました（${res.status}）`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// 書きかけをこの端末に残しておく（電波が切れたり、画面を閉じたりしても消えないように）
const store = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 残せなくても書くことはできる */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* 同上 */
    }
  },
};

// 写真を長い辺1600pxまで縮めて送る（WebPを作れない端末ではJPEG）
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  for (const max of [1600, 1200, 900]) {
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const toBlob = (type, q) => new Promise((r) => canvas.toBlob(r, type, q));
    let blob = await toBlob('image/webp', 0.82);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.85);
    if (blob && blob.size <= 1.9 * 1024 * 1024) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
  }
  throw new Error('画像が大きすぎて縮められませんでした');
}

const LOGIN_ERRORS = {
  state: 'ログインをやり直してください。',
  token: 'GitHubとのやりとりに失敗しました。もう一度お試しください。',
  denied: 'このGitHubアカウントでは書けません。',
};

// ---------- 画面 ----------

export default function Admin() {
  const [auth, setAuth] = useState({ state: 'loading' }); // loading | out | in | unset
  const [editing, setEditing] = useState(undefined); // undefined: 一覧 / null: 新しく書く / slug: 編集

  const checkAuth = useCallback(() => {
    api('/api/admin/me')
      .then((me) => setAuth({ state: 'in', login: me.login }))
      .catch((e) => setAuth({ state: e.status === 503 ? 'unset' : 'out' }));
  }, []);
  useEffect(checkAuth, [checkAuth]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuth({ state: 'out' });
  };
  const signedOut = useCallback(() => setAuth({ state: 'out' }), []);

  if (auth.state === 'loading') return <main className="adm"><p className="adm-muted">読み込み中…</p></main>;
  if (auth.state !== 'in') return <Login unset={auth.state === 'unset'} />;

  return (
    <main className="adm">
      <header className="adm-top">
        <h1>Journalを書く</h1>
        <div className="adm-top__me">
          <span>@{auth.login}</span>
          <button className="adm-btn adm-btn--quiet adm-btn--sm" onClick={logout}>ログアウト</button>
        </div>
      </header>
      {editing === undefined ? (
        <PostList onOpen={setEditing} onUnauthorized={signedOut} />
      ) : (
        <Editor key={editing ?? 'new'} slug={editing} onBack={() => setEditing(undefined)} onUnauthorized={signedOut} />
      )}
    </main>
  );
}

function Login({ unset }) {
  const error = LOGIN_ERRORS[new URLSearchParams(location.search).get('error')];
  return (
    <main className="adm adm-login">
      <h1>Journalを書く</h1>
      {unset ? (
        <p className="adm-msg adm-msg--error">管理画面の設定（Cloudflareの環境変数）がまだです。READMEの手順を見てください。</p>
      ) : (
        <>
          <p className="adm-muted">サイトの持ち主だけが使えるページです。</p>
          {error && <p className="adm-msg adm-msg--error" role="alert">{error}</p>}
          <a className="adm-btn adm-btn--solid adm-btn--wide" href="/api/auth/login">GitHubでログイン</a>
        </>
      )}
      <a className="adm-link" href="/">サイトへ戻る</a>
    </main>
  );
}

function PostList({ onOpen, onUnauthorized }) {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');
  const hasNewDraft = !!store.get('admin-draft:new');

  useEffect(() => {
    api('/api/admin/posts')
      .then((d) => setPosts(d.posts))
      .catch((e) => (e.status === 401 ? onUnauthorized() : setError(e.message)));
  }, [onUnauthorized]);

  return (
    <>
      <button className="adm-btn adm-btn--solid adm-btn--wide" onClick={() => onOpen(null)}>
        {hasNewDraft ? '書きかけの続きを書く' : '新しく書く'}
      </button>
      <h2 className="adm-h2">これまでの記事</h2>
      {error && <p className="adm-msg adm-msg--error">{error}</p>}
      {!posts && !error && <p className="adm-muted">読み込み中…</p>}
      {posts?.length === 0 && <p className="adm-muted">まだ記事がありません。</p>}
      <ul className="adm-list">
        {posts?.map((p) => (
          <li key={p.slug}>
            <button onClick={() => onOpen(p.slug)}>
              <strong>{p.title}</strong>
              <span>
                {p.date}
                {p.draft && <em>下書き</em>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Editor({ slug, onBack, onUnauthorized }) {
  const [post, setPost] = useState(null);
  const [sha, setSha] = useState(null);
  const [savedSlug, setSavedSlug] = useState(slug);
  const [suffix, setSuffix] = useState(randomSuffix);
  const [tab, setTab] = useState('write');
  const [dirty, setDirty] = useState(false);
  const [restored, setRestored] = useState(false);
  const [msg, setMsg] = useState(null); // { kind: 'busy' | 'ok' | 'error', text }
  const localImages = useRef(new Map()); // 送った画像のURL → この端末での表示用URL（公開前でもプレビューできるように）
  const bodyRef = useRef(null);
  const draftKey = `admin-draft:${savedSlug || 'new'}`;

  // 開いたとき：記事を読み込み、この端末に書きかけがあればそちらを戻す
  useEffect(() => {
    const saved = store.get(`admin-draft:${slug || 'new'}`);
    if (!slug) {
      setPost(saved?.post || emptyPost());
      if (saved?.suffix) setSuffix(saved.suffix);
      setRestored(!!saved);
      return;
    }
    api(`/api/admin/posts/${slug}`)
      .then((d) => {
        setSha(d.sha);
        setPost(saved?.post || parsePost(d.raw));
        setRestored(!!saved);
      })
      .catch((e) => (e.status === 401 ? onUnauthorized() : setMsg({ kind: 'error', text: e.message })));
  }, [slug, onUnauthorized]);

  // 書き換えるたびに、この端末へ書きかけを残す
  useEffect(() => {
    if (dirty && post) store.set(draftKey, { post, suffix });
  }, [dirty, post, suffix, draftKey]);

  // 保存していない変更があるのに閉じようとしたら確認する
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (key, value) => {
    setPost((p) => ({ ...p, [key]: value }));
    setDirty(true);
  };

  const discardLocal = () => {
    store.remove(draftKey);
    setDirty(false);
    if (slug) {
      setPost(null);
      api(`/api/admin/posts/${slug}`).then((d) => {
        setSha(d.sha);
        setPost(parsePost(d.raw));
      });
    } else setPost(emptyPost());
    setRestored(false);
  };

  const insert = (text) => {
    const el = bodyRef.current;
    const body = post.body;
    const at = el ? el.selectionStart : body.length;
    set('body', body.slice(0, at) + text + body.slice(el ? el.selectionEnd : at));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(at + text.length, at + text.length);
    });
  };

  const upload = async (file, where) => {
    if (!file) return;
    setMsg({ kind: 'busy', text: '画像を送っています…' });
    try {
      const { url } = await api('/api/admin/images', { method: 'POST', body: { dataUrl: await shrink(file) } });
      localImages.current.set(url, URL.createObjectURL(file));
      if (where === 'cover') set('cover', url);
      else insert(`\n![写真](${url})\n`);
      setMsg({ kind: 'ok', text: '画像を追加しました（サイトに出るのは保存して公開されてから）' });
    } catch (e) {
      if (e.status === 401) return onUnauthorized();
      setMsg({ kind: 'error', text: e.message });
    }
  };

  const save = async () => {
    const problem = checkPost(post, savedSlug ? undefined : suffix);
    if (problem) return setMsg({ kind: 'error', text: problem });
    const target = savedSlug || `${post.date}-${suffix}`;
    setMsg({ kind: 'busy', text: '保存しています…' });
    try {
      const res = await api(`/api/admin/posts/${target}`, { method: 'PUT', body: { raw: buildPost(post), sha } });
      store.remove(draftKey);
      setSha(res.sha);
      setSavedSlug(res.slug);
      setDirty(false);
      setRestored(false);
      setMsg({
        kind: 'ok',
        text: post.draft ? '下書きとして保存しました（サイトには出ません）' : '保存しました。1〜2分でサイトに出ます',
        link: post.draft ? null : `/journal/${res.slug}`,
      });
    } catch (e) {
      if (e.status === 401) return onUnauthorized();
      setMsg({ kind: 'error', text: e.message });
    }
  };

  const preview = useMemo(() => {
    if (!post || tab !== 'preview') return '';
    let html = marked.parse(post.body || '');
    for (const [url, local] of localImages.current) html = html.split(`src="${url}"`).join(`src="${local}"`);
    return html;
  }, [post, tab]);

  const back = () => {
    if (dirty && !confirm('保存していない変更があります。一覧へ戻りますか？（書きかけはこの端末に残ります）')) return;
    onBack();
  };

  if (!post) {
    return (
      <>
        <button className="adm-link" onClick={onBack}>← 一覧へ</button>
        {msg ? <p className={`adm-msg adm-msg--${msg.kind}`}>{msg.text}</p> : <p className="adm-muted">読み込み中…</p>}
      </>
    );
  }

  const coverSrc = post.cover && (localImages.current.get(post.cover) || post.cover);

  return (
    <>
      <button className="adm-link" onClick={back}>← 一覧へ</button>

      {restored && (
        <p className="adm-msg adm-msg--ok">
          この端末に残っていた書きかけを戻しました。
          <button className="adm-inline" onClick={discardLocal}>書きかけを捨てる</button>
        </p>
      )}

      <div className="adm-form">
        <label className="adm-field">
          タイトル
          <input value={post.title} onChange={(e) => set('title', e.target.value)} required />
        </label>

        <div className="adm-row">
          <label className="adm-field">
            日付
            <input type="date" value={post.date} onChange={(e) => set('date', e.target.value)} required />
          </label>
          <fieldset className="adm-field adm-seg">
            <legend>種類</legend>
            {TYPES.map(([id, name]) => (
              <label key={id}>
                <input type="radio" name="type" value={id} checked={post.type === id} onChange={() => set('type', id)} />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <label className="adm-field">
          一覧に出る短い説明
          <input value={post.summary} onChange={(e) => set('summary', e.target.value)} />
        </label>

        {post.type === 'vlog' && (
          <label className="adm-field">
            YouTubeのURL
            <input
              inputMode="url"
              value={post.youtube}
              onChange={(e) => set('youtube', e.target.value)}
              onBlur={(e) => set('youtube', youtubeId(e.target.value))}
              placeholder="https://youtu.be/..."
            />
          </label>
        )}

        <div className="adm-field">
          <span>表紙の画像（なくてもOK）</span>
          {coverSrc && <img className="adm-cover" src={coverSrc} alt="" />}
          <div className="adm-actions">
            <label className="adm-btn adm-btn--quiet adm-btn--sm">
              {post.cover ? '画像を変える' : '画像を選ぶ'}
              <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0], 'cover')} />
            </label>
            {post.cover && (
              <button className="adm-btn adm-btn--quiet adm-btn--sm" onClick={() => set('cover', '')}>外す</button>
            )}
          </div>
        </div>

        {!savedSlug && (
          <label className="adm-field">
            URL用の名前（英小文字・数字・ハイフン）
            <span className="adm-slug">
              <span>/journal/{post.date}-</span>
              <input
                value={suffix}
                autoCapitalize="none"
                autoCorrect="off"
                onChange={(e) => {
                  setSuffix(e.target.value.toLowerCase());
                  setDirty(true);
                }}
              />
            </span>
          </label>
        )}

        <div className="adm-field">
          <div className="adm-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')}>書く</button>
            <button role="tab" aria-selected={tab === 'preview'} onClick={() => setTab('preview')}>プレビュー</button>
          </div>
          {tab === 'write' ? (
            <>
              <div className="adm-actions">
                <button className="adm-btn adm-btn--quiet adm-btn--sm" onClick={() => insert('\n## ')}>見出し</button>
                <label className="adm-btn adm-btn--quiet adm-btn--sm">
                  写真を入れる
                  <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0], 'body')} />
                </label>
              </div>
              <textarea
                ref={bodyRef}
                className="adm-body"
                value={post.body}
                onChange={(e) => set('body', e.target.value)}
                placeholder="本文（Markdownで書けます。## で見出し、**太字**、- で箇条書き）"
              />
            </>
          ) : (
            <div className="adm-preview">
              <h1>{post.title || '（タイトルなし）'}</h1>
              {coverSrc && <img className="adm-cover" src={coverSrc} alt="" />}
              <div className="prose" dangerouslySetInnerHTML={{ __html: preview }} />
            </div>
          )}
        </div>
      </div>

      <div className="adm-bar">
        {msg && (
          <p className={`adm-msg adm-msg--${msg.kind}`} role={msg.kind === 'error' ? 'alert' : 'status'}>
            {msg.text}
            {msg.link && (
              <>
                {' '}
                <a href={msg.link} target="_blank" rel="noopener noreferrer">記事を開く</a>
              </>
            )}
          </p>
        )}
        <div className="adm-bar__row">
          <label className="adm-check">
            <input type="checkbox" checked={post.draft} onChange={(e) => set('draft', e.target.checked)} />
            下書き（公開しない）
          </label>
          <button className="adm-btn adm-btn--solid" onClick={save} disabled={msg?.kind === 'busy'}>
            {post.draft ? '下書きを保存' : sha ? '更新して公開' : '保存して公開'}
          </button>
        </div>
      </div>
    </>
  );
}
