// 作品データ。ここに1件追加すると Works ページと詳細ページに出ます。
// image: スクリーンショットを public/works/ に置いて '/works/xxx.webp' のように指定。
//        未指定のときは motif に合わせたイラストが自動で表示されます。
// status: 'live'（公開中） / 'wip'（開発中） / 'plan'（設計中）
export const works = [
  {
    id: 'dokuzetsu-kakeibo',
    title: '毒舌家計簿',
    kind: 'team',
    status: 'wip',
    year: '2026',
    summary: 'AIが毒舌で節約をうながす家計簿アプリ。チームで開発しています。',
    role: 'カレンダー機能の担当。加えて、AI月次分析まわりも実装しました。',
    tech: ['LLM API'],
    highlights: [
      'カレンダー機能の設計と実装',
      'AI月次分析：LLMとの接続から分析結果の画面までを実装',
      '目標を達成したときの演出と、目標設定画面',
    ],
    motif: 'chart',
    links: {},
  },
  {
    id: 'portfolio',
    title: 'このポートフォリオ',
    kind: 'solo',
    status: 'live',
    year: '2026',
    summary: '名前の「燕」をモチーフにした、疾走感のあるポートフォリオサイト。',
    role: 'デザインと実装。',
    tech: ['React', 'Vite', 'React Three Fiber', 'Framer Motion', 'Cloudflare Pages', 'Open-Meteo API'],
    highlights: [
      '3Dで燕の群れが風を切るトップ画面',
      '時間帯で配色が、季節で舞うものが変わり、見ている場所で本当に雨が降っているときだけ「雨」の配色になる',
      'Markdownファイルを置くだけで増やせるJournal（ブログ・vlog・趣味）',
      'ページごとの遅延読み込みで初回表示を軽く',
    ],
    decisions: [
      [
        '位置は約10kmに丸めてから使う',
        '雨かどうかを調べるのに、ブラウザの位置情報の許可は求めません。Cloudflareがアクセス元から付けるおおよその緯度経度を、サーバー側で0.1度（約10km）に丸めてから天気API（Open-Meteo）へ渡します。見に来ただけの人に許可のポップアップを出したくなかったのと、細かい場所を外に渡さないためです。',
      ],
      [
        'サーバーを通すのは /api/* だけ',
        'Cloudflare Pages の _worker.js を使っていますが、_routes.json で /api/* だけを通しています。ページそのものは今までどおり静的ファイルのまま返るので、表示の速さは変わりません。',
      ],
      [
        'キャッシュは人ごとに',
        '答えは見ている場所で変わるので、共有キャッシュには載せず、同じ人の端末でだけ10分再利用します。天気APIへの問い合わせも、同じ地域からなら10分ぶんまとめて、APIに負担をかけないようにしました。',
      ],
      [
        '分からないときは何も変えない',
        '位置や天気が取れなかったときは、時間帯の配色のまま表示します。天気の確認はページの表示を待たせずに裏で行うので、演出のせいで表示が遅れたり壊れたりすることはありません。',
      ],
    ],
    motif: 'swallow',
    links: {
      demo: 'https://deliverables.pages.dev',
      repo: 'https://github.com/t-shigeri/Deliverables/tree/main/my-portfolio',
    },
  },
  {
    id: 'skin-type',
    title: '肌タイプ診断アプリ',
    kind: 'team',
    status: 'wip',
    year: '2026',
    summary: '肌タイプを診断するアプリ。チームで開発しました。',
    role: '',
    tech: [],
    highlights: [],
    motif: 'drop',
    links: {},
  },
  {
    id: 'farm-sim',
    title: '農業シミュレーション',
    kind: 'solo',
    status: 'plan',
    year: '2026',
    summary: '日本地図にピンを刺すと、気温や気候、土壌から育つ作物を予測するアプリ。',
    role: '企画と設計を進めています。',
    tech: ['TypeScript', 'React'],
    highlights: ['Webとスマホの両方で使える形を想定', '最初から全国を対象に'],
    motif: 'sprout',
    links: {},
  },
];

export const statusLabel = { live: '公開中', wip: '開発中', plan: '設計中' };
export const kindLabel = { solo: '個人', team: 'チーム' };
