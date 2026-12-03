import { useState } from 'react';

// クリックするまで動画プレイヤーを読み込まない軽量版の埋め込み
export default function YouTube({ id, title }) {
  const [play, setPlay] = useState(false);
  if (play) {
    return (
      <div className="yt">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button className="yt yt--poster" onClick={() => setPlay(true)} aria-label={`動画「${title}」を再生`}>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" />
      <span className="yt__play" aria-hidden="true" />
    </button>
  );
}
