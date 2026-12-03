// Cloudflare Pages Functions: /api/weather
// 見ている人のおおよその位置（Cloudflareがアクセス元から付ける緯度経度）で、
// 今その場所で雨が降っているかを返す。位置は外部へ細かく渡さないよう0.1度（約10km）に丸める。
// 天気は Open-Meteo（キー不要）の現在の天気コードで判定する。

// 霧雨・雨・着氷性の雨・にわか雨・雷雨（雪は含めない）
const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

const reply = (body) =>
  new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // 位置ごとに答えが違うので共有キャッシュには載せない。同じ人なら10分は再利用
      'cache-control': 'private, max-age=600',
    },
  });

export async function onRequestGet({ request }) {
  const lat = Number(request.cf?.latitude);
  const lon = Number(request.cf?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return reply({ rain: false, known: false });

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&current=weather_code`;
  try {
    const res = await fetch(url, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!res.ok) return reply({ rain: false, known: false });
    const data = await res.json();
    const code = data?.current?.weather_code;
    return reply({ rain: RAIN_CODES.has(code), known: Number.isInteger(code) });
  } catch {
    return reply({ rain: false, known: false });
  }
}
