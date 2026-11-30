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
      "車両・駅・路線はすべてメンバーが一からモデリングしています。開発の様子は NEWS と ROUTE/PROGRESS で随時お知らせします。",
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
      { title: "コミュニティ", text: "2万人を超えるコミュニティで、イベントも開催中。", image: "", video: "" },
      { title: "オリジナル車両", text: "メンバーが制作したオリジナルの車両・駅を収録。", image: "", video: "" },
    ],
  },

  // ---------- お知らせ（NEWS） ----------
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
  // image  : images/progress/ に画像を入れてファイル名を書く（なければ ""）
  // video  : 映像。YouTube のURL（https://youtu.be/…）か、images/progress/ に入れた mp4（なければ ""）
  // status : "完成" "制作中" "計画中" "停止中" など自由
  // color  : カードの色（例 "#00775a" 緑, "#0b3c78" 紺, "#e07a12" オレンジ, "#c0392b" 赤）
  // items  : 細かい進捗。label と percent(0〜100) をいくつでも
  progress: [
    {
      name: "本線",
      status: "制作中",
      color: "#00775a",
      image: "",
      video: "",
      text: "路線名・区間をお書きください。",
      items: [
        { label: "線路", percent: 90 },
        { label: "駅", percent: 60 },
        { label: "架線・信号", percent: 40 },
      ],
    },
    {
      name: "支線",
      status: "計画中",
      color: "#0b3c78",
      image: "",
      video: "",
      text: "路線名・区間をお書きください。",
      items: [
        { label: "線路", percent: 20 },
        { label: "駅", percent: 0 },
      ],
    },
    {
      name: "新型車両",
      status: "制作中",
      color: "#e07a12",
      image: "",
      video: "",
      text: "車両名をお書きください。",
      items: [
        { label: "外装", percent: 80 },
        { label: "内装", percent: 50 },
        { label: "走行音", percent: 30 },
      ],
    },
  ],
};
