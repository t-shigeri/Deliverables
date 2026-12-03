import { useState } from 'react';
import PageHero from '../components/PageHero';

const topics = [
  ['制作のご相談', 'サイトやアプリの画面づくり、アニメーションの実装など。'],
  ['チーム開発のお誘い', 'ハッカソンや共同制作など。フロントエンドを中心に担当できます。'],
  ['サイトの感想', '「この動きが好き」「ここが見づらい」など、ひとことでも嬉しいです。'],
];

export default function Contact() {
  const [state, setState] = useState('idle'); // idle | sending | sent | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('https://formspree.io/f/manorjzd', {
        method: 'POST',
        body: new FormData(e.target),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error();
      e.target.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <>
      <PageHero title="Contact" overlap lead="このフォームから送ると、メールで直接届きます。" />
      <section className="band band--after-hero">
        <div className="wrap contact-grid">
          <div className="contact-topics">
            <h2>こんなご連絡をお待ちしています</h2>
            <dl>
              {topics.map(([t, d]) => (
                <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
              ))}
            </dl>
            <p className="muted">
              コードは <a href="https://github.com/t-shigeri" target="_blank" rel="noopener noreferrer">GitHub</a> で公開しています。
            </p>
          </div>

          <div className="contact-panel">
            {state === 'sent' ? (
              <div className="sent" role="status">
                <h2>送信しました</h2>
                <p>メッセージありがとうございます。内容を確認して、メールでお返事します。</p>
                <button className="btn" onClick={() => setState('idle')}>もう1通送る</button>
              </div>
            ) : (
              <form className="form" onSubmit={handleSubmit}>
                <label>
                  お名前
                  <input type="text" name="name" autoComplete="name" required />
                </label>
                <label>
                  メールアドレス
                  <input type="email" name="email" autoComplete="email" required />
                </label>
                <label>
                  メッセージ
                  <textarea name="message" rows="6" required />
                </label>
                {state === 'error' && (
                  <p className="form__error" role="alert">
                    送信できませんでした。通信状況を確かめて、もう一度送ってください。
                  </p>
                )}
                <button className="btn btn--solid" type="submit" disabled={state === 'sending'}>
                  {state === 'sending' ? '送信中…' : '送信する'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
