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
    id: 'washmap',
    title: 'WashMap',
    kind: 'solo',
    status: 'wip',
    year: '2025',
    summary: '近くのトイレを地図からすぐ探せるWebアプリ。',
    role: '企画、デザイン、実装まですべて1人で担当。',
    tech: ['React', 'Vite', 'Google Maps API'],
    highlights: [
      '地図上のピンと一覧が連動し、どちらからでも選べる',
      '起動時のスプラッシュ画面',
    ],
    motif: 'map',
    links: { repo: 'https://github.com/t-shigeri/Deliverables/tree/main/washmap' },
  },
  {
    id: 'portfolio',
    title: 'このポートフォリオ',
    kind: 'solo',
    status: 'live',
    year: '2026',
    summary: '名前の「燕」をモチーフにした、疾走感のあるポートフォリオサイト。',
    role: 'デザインと実装。',
    tech: ['React', 'Vite', 'React Three Fiber', 'Framer Motion'],
    highlights: [
      '3Dで燕の群れが風を切るトップ画面',
      'Markdownファイルを置くだけで増やせるJournal（ブログ・vlog・趣味）',
      'ページごとの遅延読み込みで初回表示を軽く',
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
