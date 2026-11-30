// =====================================================================
//  河越電鉄サイト  ── 編集用ファイル ──
//  サイトの文章・お知らせ・進捗・リンクは、このファイルだけ直せばOK。
//
//  編集のしかた（GitHub上で直接できます）:
//    1. GitHub でこのファイル（content.js）を開く
//    2. 右上の ✏️（鉛筆マーク）をクリック
//    3. 書き換えて、緑の「Commit changes」を押す → 数分でサイトに反映
//
//  ルール: 文字は "" で囲む / 各項目のあとに , を付ける
// =====================================================================

const SITE = {

  // ---------- 公式リンク ----------
  links: {
    roblox:  "https://www.roblox.com/ja/communities/800757954/Kawagoe-Railway#!/about",
    youtube: "https://youtube.com/@kawagoerailway234",
    discord: "https://discord.gg/HXBqhCrZdJ",
  },

  // ---------- ゲーム（人数表示） ----------
  // Roblox のゲームページURL。プレイ中の人数・累計訪問数をサイトに表示します（取得できないときは表示しません）。
  game: {
    url: "https://www.roblox.com/ja/games/126746870840181/Kawagoe-Railway",
    universeId: "10775676326",
  },

  // ---------- ABOUT ----------
  // lead : 上の説明文（段落ごと）
  // cards: 下のカード。items の status は "開発中" "予定" "完成" など自由。
  //        image / video は任意（image は images/ に入れる。video は YouTube のURL か images/ の mp4）
  about: {
    lead: [
      "河越電鉄（KAWAGOE GROUP）は、Roblox上で遊べるフリードライブ鉄道ゲームです。運転士として電車を自由に運転し、架空の路線を巡ることができます。",
      "車両・駅・路線はすべてメンバーが一からモデリングしています。開発の様子は[こちら](route.html)からご覧いただけます。",
    ],
    cards: [
      {
        title: "フリードライブ",
        items: [
          { name: "川越線", status: "開発中", note: "" },
          { name: "埼京線", status: "予定", note: "川越線の開発後、作成開始" },
          { name: "りんかい線の再現", status: "予定", note: "埼京線の完成後、開発開始" },
        ],
        image: "",
        video: "",
      },
    ],
  },

  // ---------- お知らせ（NEWS） ----------
  // ホームには最新の newsLimit 件だけ表示。ROUTE/PROGRESS ページには過去ぶんも全部表示されます。
  newsLimit: 3,

  // 上に書いたものほど上に表示されます。新しいお知らせは一番上に追加してください。
  // tag は次のどれか: "開発進捗" "車両" "イベント" "路線開発" "Webサイト"
  news: [
    {
      date: "2026. 8. 10",
      tag: "Webサイト",
      title: "河越電鉄｜Kawagoe Electric Railway 公式Webサイト開設",
      text: "Robloxゲーム「河越電鉄」の情報を発信する公式ポータルサイトを開設しました。車両や路線の開発進捗状況、公式コミュニティへのご案内を掲載していきます。",
    },
    // ↓ コピーして使ってください（先頭の // を消すと表示されます）
    // {
    //   date: "2026. 12. 1",
    //   tag: "開発進捗",
    //   title: "題名",
    //   text: "詳細",
    // },
  ],

  // ---------- クリエイター（CREATORS） ----------
  // groups : 上のタブ。この順番で並びます。各クリエイターの group にどれかを書く
  groups: ["代表取締役", "開発者", "広報"],

  // 一覧に顔と名前が並び、クリックすると大きな詳細ページが開きます。
  //   image   : images/creators/ に画像を入れてファイル名を書く（なければ "" → 頭文字を表示）
  //   history : 活動履歴。game に作品名を書くと、文中のその部分が緑色に（gameUrl を書くとリンクに）
  //   sites   : 活動サイトのURL。空 "" のものは表示されません
  //   account : 「外部アカウントリンク」ボタンのURL（Robloxのプロフィールなど）。空なら非表示
  creators: [
    {
      name: "Reo._.da",
      reading: "れお",
      group: "開発者",
      role: "モデラ―",
      image: "images/creators/reo.jpeg",
      skills: "モデラ―・オーディオ編集・プログラミング・動画編集",
      bio: [
        "映像制作、3Dモデリング、動画編集、オーディオ編集、プログラミングなど、デジタルコンテンツ制作を中心に幅広い分野で活動。",
        "映像・音響・ビジュアル表現からプログラミングによる技術的な実装まで、",
        "ジャンルにとらわれず多角的なアプローチで制作に取り組む。さまざまな技術やツールを横断しながら、新しい表現や制作手法を探求している。",
      ],
      history: [
        { date: "2025年4月",  text: "ロブロックスのフリードライブ鉄道ゲーム「三河鉄道｜Mikawa Railway」を制作。現在のコミュニティー人数は2万人超え。", game: "三河鉄道｜Mikawa Railway", gameUrl: "" },
        { date: "2026年1月",  text: "ロブロックスの運行型鉄道ゲーム「新星地下鉄｜Sihnsei Railway」を制作。現在は休業中。", game: "新星地下鉄｜Sihnsei Railway", gameUrl: "" },
        { date: "2026年5月",  text: "高クオリティ―な3Dモデリングの受付を開始した。" },
        { date: "2026年11月", text: "河越電鉄｜Kawagoe Electric Railwayの開発チームに加わる。" },
        { date: "2026年12月", text: "河越電鉄｜Kawagoe Electric Railwayのサイトデザインを考案、制作。" },
      ],
      account: "",
      sites: {
        x: "",
        instagram: "",
        youtube: "",
        booth: "",
        discord: "",
      },
    },
    // ↓ クリエイターを追加するときはコピーして使う（先頭の // を消す）
    // {
    //   name: "名前",
    //   reading: "よみがな",
    //   group: "代表取締役",
    //   role: "代表",
    //   image: "images/creators/ファイル名.png",
    //   skills: "得意なこと",
    //   bio: ["紹介文"],
    //   history: [ { date: "2025年1月", text: "活動内容" } ],
    //   account: "",
    //   sites: { x: "", instagram: "", youtube: "", booth: "", discord: "" },
    // },
  ],

  // ---------- 路線・開発状況（ROUTE/PROGRESS） ----------
  // 絞り込みボタンは category と status から自動で作られます。
  //   category : 種類（例 "路線" "車両" "駅"）
  //   status   : 状態（例 "制作中" "計画中" "完成" "停止中"）。「完成」「終了」「停止中」は"過去"扱いで下に並びます
  //   date     : 開始日や完成日など（表示用の文字。並び順は上から書いた順）
  //   image    : images/progress/ に画像を入れてファイル名を書く（なければ ""）。タップで拡大できます
  //   video    : YouTube のURL か images/progress/ の mp4（なければ ""）
  //   color    : 進捗バーの色（例 "#00775a" 緑, "#0b3c78" 紺, "#e07a12" オレンジ）
  //   items    : 細かい進捗。label と percent(0〜100) をいくつでも（全体%は平均で自動計算）
  //   updates  : 更新履歴（いつ何をしたか）。「更新履歴を見る」で開きます
  progress: [
    {
      name: "本線",
      category: "路線",
      status: "制作中",
      date: "2025年4月〜",
      color: "#00775a",
      image: "",
      video: "",
      text: "路線名・区間をお書きください。",
      items: [
        { label: "線路", percent: 90 },
        { label: "駅", percent: 60 },
        { label: "架線・信号", percent: 40 },
      ],
      updates: [
        { date: "2026年11月", text: "線路の敷設がほぼ完了" },
        { date: "2026年8月", text: "制作を開始" },
      ],
    },
    {
      name: "支線",
      category: "路線",
      status: "計画中",
      date: "",
      color: "#0b3c78",
      image: "",
      video: "",
      text: "路線名・区間をお書きください。",
      items: [
        { label: "線路", percent: 20 },
        { label: "駅", percent: 0 },
      ],
      updates: [],
    },
    {
      name: "新型車両",
      category: "車両",
      status: "制作中",
      date: "",
      color: "#e07a12",
      image: "",
      video: "",
      text: "車両名をお書きください。",
      items: [
        { label: "外装", percent: 80 },
        { label: "内装", percent: 50 },
        { label: "走行音", percent: 30 },
      ],
      updates: [],
    },
    // ↓ 完成したものを残すときの例（先頭の // を消して使う。status を "完成" にすると「過去」に入ります）
    // {
    //   name: "試作車両",
    //   category: "車両",
    //   status: "完成",
    //   date: "2026年3月 完成",
    //   color: "#0b3c78",
    //   image: "images/progress/ファイル名.png",
    //   video: "",
    //   text: "説明",
    //   items: [ { label: "全体", percent: 100 } ],
    //   updates: [ { date: "2026年3月", text: "完成・公開" } ],
    // },
  ],
};
