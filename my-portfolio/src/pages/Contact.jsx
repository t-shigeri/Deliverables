import { useState } from 'react';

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
    <section className="band page-top">
      <div className="wrap contact">
        <header className="page-head">
          <h1>Contact</h1>
          <p>制作のご相談、チーム開発のお誘い、サイトの感想など、お気軽にどうぞ。</p>
        </header>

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
    </section>
  );
}
