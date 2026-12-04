// =====================================================================
//  🌐 日本語 / English の切り替え（自動翻訳）
//
//  ・見る人のブラウザの言語が日本語なら日本語、それ以外なら英語で自動表示されます。
//    右上の「JA / EN」ボタンでも切り替えられます。
//  ・★ 英語は書かなくてOK！ 日本語だけ書けば、英語表示のとき自動で翻訳されます。
//    （翻訳結果は見る人のブラウザに保存されるので、2回目からはすぐ表示されます）
//  ・自動翻訳の言い回しが気になるところだけ、項目名のうしろに _en を付けて自分で英語を書けます。
//    例:  title: "題名",   title_en: "Title in English",
//         text:  "本文",   text_en:  "Text in English",
//         bio: ["紹介文"],  bio_en: ["Bio in English"],
//    （_en を書いたところは、自動翻訳より _en が優先されます）
//  ・人名・ゲーム名などの固有名詞は、下の glossary に「日本語: "英語"」と書いておくと、
//    いつもその英語になります（例: 河越電鉄 → Kawagoe Electric Railway）。
//  ・人の名前（name）は翻訳されません。日付（2026年11月16日 など）は自動で「Nov 16, 2026」の形になります。
// =====================================================================

// =====================================================================
//  ✏️ 文字の書き方テンプレート（Discord と同じ書き方が使えます）
//
//  お知らせ・紹介文・駅の説明など、文章を書く場所ならどこでも使えます。
//  ※ 行の先頭に書く記号は、そのあとに「半角スペース」を入れてください。
//
//    # 大きい見出し            ← # が1つ = いちばん大きい
//    ## 中くらいの見出し       ← # が2つ
//    ### 小さめの見出し        ← # が3つ
//    -# とても小さい文字       ← 補足・注意書きに
//    **太字**   *斜体*   __下線__   ~~取り消し線~~   `コード風`
//    ||ネタバレ||              ← クリックすると読める
//    > 引用
//    - 箇条書き（行ごとに - を付ける）
//    [表示する文字](https://example.com)   ← リンク
//
//  複数行で書くときは、文章を " " ではなく ` ` （バッククォート）で囲むと、
//  そのまま改行して書けます。例:
//
//    text: `# 大型アップデート
//    **新しい車両**を追加しました！
//    - 外装を刷新
//    - 走行音を追加
//    -# ※一部の路線は準備中です`,
//
//  使える場所: news の text / about の lead と text / creators の bio と history の text /
//             routes の note・各駅の text・updates の text
// =====================================================================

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

  // ---------- 固有名詞の英語（自動翻訳で、いつもこの英語になります） ----------
  glossary: {
    "河越電鉄": "Kawagoe Electric Railway",
    "ロブロックス": "Roblox",
    "川越線": "Kawagoe Line",
    "河越線": "Kawagoe Line",
    "埼京線": "Saikyo Line",
    "りんかい線": "Rinkai Line",
    "フリードライブ": "free-drive",
    // "日本語": "English",   ← 増やすときはコピーして使う
  },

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
    lead_en: [
      "Kawagoe Electric Railway (KAWAGOE GROUP) is a free-drive railway game on Roblox. Drive trains freely as a driver and travel around fictional routes.",
      "All vehicles, stations and routes are modeled from scratch by our members. You can follow development progress [here](route.html).",
    ],
    cards: [
      {
        title: "フリードライブ",
        title_en: "Free Drive",
        items: [
          { name: "川越線", name_en: "Kawagoe Line", status: "開発中", note: "" },
          { name: "埼京線", name_en: "Saikyo Line", status: "予定", note: "川越線の開発後、作成開始", note_en: "Production starts after the Kawagoe Line is developed" },
          { name: "りんかい線の再現", name_en: "Rinkai Line (recreation)", status: "予定", note: "埼京線の完成後、開発開始", note_en: "Development starts after the Saikyo Line is completed" },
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
      date: "2026. 11. 30",
      tag: "Webサイト",
      title: "河越電鉄｜Kawagoe Electric Railway 公式Webサイト開設",
      title_en: "Kawagoe Electric Railway official website is now open",
      text: "Robloxゲーム「河越電鉄」の情報を発信する公式ポータルサイトを開設しました。車両や路線の開発進捗状況、公式コミュニティへのご案内を掲載していきます。",
      text_en: "We have opened the official portal site for the Roblox game \"Kawagoe Electric Railway\". We will post development progress for vehicles and routes, plus information about our official community.",
    },
    // ↓ コピーして使ってください（先頭の // を消すと表示されます）
    // {
    //   date: "2026. 12. 1",
    //   tag: "開発進捗",
    //   title: "題名",
    //   text: `## 川越線の制作が進みました
    //   **線路の敷設**が完了しました！
    //   - 大宮〜指扇
    //   - 日進
    //   -# 続報をお待ちください`,
    // },
  ],

  // ---------- クリエイター（CREATORS） ----------
  // groups : 上のタブ。この順番で並びます。各クリエイターの group にどれかを書く
  groups: ["CEO〈最高経営責任者〉", "CCO〈最高執行責任者〉", "開発者", "広報"],

  // 一覧に顔と名前が並び、クリックすると大きな詳細ページが開きます。
  //   image   : images/creators/ に画像を入れてファイル名を書く（なければ "" → 頭文字を表示）
  //   history : 活動履歴。game に作品名を書くと、文中のその部分が緑色に（gameUrl を書くとリンクに）
  //   sites   : roblox・x・instagram・youtube・booth・discord のリンク先URL。空 "" のものは表示されません
  //   font    : "pixel" と書くと、この人の「名前」だけピクセル風のフォントになります（書かなければ通常）
  //   account : 「外部アカウントリンク」ボタンのURL（guns.lol などのまとめページ）。空 "" なら非表示
  //   sites   の roblox : RobloxアカウントのURL（「アカウント・リンク」の先頭に Roblox として表示）
  creators: [
    {
      name: "Reo._.da",
      reading: "れお",
      group: "開発者",
      role: "モデラ―",
      image: "images/creators/reo.jpeg",
      skills: "モデラ―・オーディオ編集・プログラミング・動画編集",
      skills_en: "Modeling, audio editing, programming, video editing",
      bio_en: [
        "Active in a wide range of fields centered on digital content creation, including video production, 3D modeling, video editing, audio editing and programming.",
        "From video, sound and visual expression to technical implementation through programming, I take a multi-faceted approach to creating without being bound by genre. Working across technologies and tools, I keep exploring new forms of expression and production methods.",
      ],
      bio: [
        "映像制作、3Dモデリング、動画編集、オーディオ編集、プログラミングなど、デジタルコンテンツ制作を中心に幅広い分野で活動。",
        "映像・音響・ビジュアル表現からプログラミングによる技術的な実装まで、",
        "ジャンルにとらわれず多角的なアプローチで制作に取り組む。さまざまな技術やツールを横断しながら、新しい表現や制作手法を探求している。",
      ],
      history: [
        { date: "2025年4月",  text: "ロブロックスのフリードライブ鉄道ゲーム「三河鉄道｜Mikawa Railway」を制作。現在のコミュニティー人数は2万人超え。", game: "三河鉄道｜Mikawa Railway", gameUrl: "", text_en: "Created the Roblox free-drive railway game \"三河鉄道｜Mikawa Railway\". The community now has over 20,000 members." },
        { date: "2026年1月",  text: "ロブロックスの運行型鉄道ゲーム「新星地下鉄｜Sihnsei Railway」を制作。現在は休業中。", game: "新星地下鉄｜Sihnsei Railway", gameUrl: "", text_en: "Created the Roblox operation-style railway game \"新星地下鉄｜Sihnsei Railway\". Currently on hiatus." },
        { date: "2026年5月",  text: "高クオリティ―な3Dモデリングの受付を開始した。", text_en: "Started accepting commissions for high-quality 3D modeling." },
        { date: "2026年11月", text: "河越電鉄｜Kawagoe Electric Railwayの開発チームに加わる。", text_en: "Joined the Kawagoe Electric Railway development team." },
        { date: "2026年12月", text: "河越電鉄｜Kawagoe Electric Railwayのサイトデザインを考案、制作。", text_en: "Designed and built the Kawagoe Electric Railway website." },
      ],
      account: "https://guns.lol/reo._.da",
      sites: {
        roblox: "https://www.roblox.com/ja/users/4019821297/profile",
        x: "https://x.com/PR_purinkun",
        instagram: "https://www.instagram.com/reo._.da7/?hl=ja",
        youtube: "",
        booth: "https://reotetsu.booth.pm/",
        discord: "https://discord.com/users/1349649971854577674",
      },
    },
    {
      name: "Sigure_dao",
      reading: "しぐれ",
      group: "開発者",
      role: "プログラマー",
      image: "images/creators/sigur.webp",
      skills: "プログラミング",
      bio: [
        "# どぱがきである",
      ],
      history: [
        { date: "2026年11月", text: "河越電鉄｜Kawagoe Electric Railwayの開発チームに加わる。", text_en: "Joined the Kawagoe Electric Railway development team." },
        { date: "2026年12月", text: "河越電鉄｜Kawagoe Electric Railwayのサイト制作。", text_en: "Designed and built the Kawagoe Electric Railway website." },
      ],
      account: "",
      sites: {
        roblox: "https://www.roblox.com/ja/users/11422211618/profile",
        x: "",
        instagram: "",
        youtube: "",
        booth: "",
        discord: "https://discord.com/users/1565492234999177367",
      },
    },
    {
      name: "しろ",
      reading: "しろ",
      group: "CEO〈最高経営責任者〉",
      role: "CEO〈最高経営責任者〉",
      image: "images/creators/sirotya.png",
      skills: "ステッカー,方向幕,LED,サインシステム各類,テロップ,デザイン",
      bio: ["PowerPointで主にテレビテロップの再現や駅名標の再現をしています。"],
      history: [
        { date: "2025年5月", text: "Xを開設" },
        { date: "2025年8月", text: "本格的にテロップを再現" },
        { date: "2026年7月", text: "フォロワー3100人突破" },
        { date: "2026年11月", text: "河越電鉄を設立、CEO就任" },
      ],
      account: "",
      sites: { roblox: "https://www.roblox.com/ja/users/11420012989/profile", x: "https://x.com/shiro_telop", instagram: "", youtube: "", booth: "", discord: "https://discord.com/users/1400426285129404478" },
    },
    {
      name: "oioi masato",
      reading: "おいおい まさと",
      group: "CCO〈最高執行責任者〉",
      role: "CCO〈最高執行責任者〉",
      image: "images/creators/oioi.png",
      skills: "未記入",
      bio: ["未記入"],
      history: [ { date: "未記入", text: "未記入" } ],
      account: "",
      sites: { roblox: "https://www.roblox.com/ja/users/9793341735/profile", x: "", instagram: "", youtube: "", booth: "", discord: "https://discord.com/users/1105509004077183008" },
    },
    {
      name: "StudiowikiGST",
      font: "pixel",
      reading: "スタジオウィキ",
      group: "開発者",
      role: "開発者",
      image: "images/creators/studiowiki.png",
      skills: "プログラミング、3Dモデリング、アニメーション制作、背景・環境デザイン、CAD・物理シミュレーション、Linux・サーバー管理、UI・グラフィックデザイン、プロジェクト・コミュニティ運営",
      bio: [
        "独学でプログラミングと3D制作を学んだ開発者・3Dアーティスト。物理演算を活用したサンドボックスゲームや技術シミュレーションを得意とし、ゲームシステムの開発、サーバーインフラの構築、コミュニティ運営、工学分野に関連する開発など、幅広い活動を行っている。",
      ],
      history: [
        {
          date: "2025年11月～現在",
          text: "Mikawa Railway - 開発者。Robloxの物理演算やゲームエンジンの技術的制約に関する研究開発、および鉄道システムの基盤開発を担当。",
        },
        {
          date: "2025年4月～現在",
          text: "TH Kingdom of Thailand Roleplay - 内部保安調査担当。3Dモデルやデジタルアセットの盗用調査、情報漏洩、不正プログラム利用者、不正アクセスなどへの対応を担当。",
        },
        {
          date: "2025年2月～現在",
          text: "JP Studio - フルスタックプログラマー。プレイヤーデータベース、鉄道関連プログラム、ゲーム管理ツールなど、バックエンドシステムの主要な開発を担当。",
        },
        {
          date: "2024年4月～現在",
          text: "THAISCALE Railway Company - 開発協力者。Ro-Scale鉄道システム向けのゲームアセットやスクリプトの制作、コミュニティイベントに協力。",
        },
        {
          date: "2020年9月～現在",
          text: "Thai Rail Community Game Advisory - 主任開発者・運営責任者。Roblox上で最も歴史のあるタイの鉄道ファンコミュニティの運営を担当。プログラミング、Webサービス開発、背景制作、UI・グラフィックデザイン、広報など幅広い分野を統括。",
        },
        {
          date: "2022年11月～2026年10月",
          text: "Hakura Railway - 開発協力者・システム管理者。Discordサーバーの管理やBot、Hakura PA Music Bot、Hakura Notifyなどのバックエンド・Webサービスの開発および管理を担当。Hakura Atomic Research Laboratoryのゲーム開発にも参加。",
        },
        {
          date: "2025年9月～2026年4月",
          text: "Kernix Studios - 短期ゲーム開発者。Fading HeightsやCountryBall Landなどのインディーゲームプロジェクトに参加し、ゲームプレイシステムの開発を担当。",
        },
        {
          date: "2023年1月～2026年3月",
          text: "Thailand's Creative & Virtual Agency (Meta) - 講師。専門技術を指導できる人材の不足に対応するため招かれ、小学生・中学生15名を対象に、コンピューター、プログラミング、3Dデザイン、デジタル起業について週末に実践的な指導を実施。",
        },
        {
          date: "2025年9月",
          text: "Infinite Villager Structures - 制作者。Minecraftのオーバーワールドを、村の建造物が無限に密集して生成される世界へと変換する、独立型ワールド生成データパックを制作。",
        },
        {
          date: "2025年1月",
          text: "Official Ro-Scale Trains - 功労協力者。DCC Programmer、DCC Controller、DCC Consist Editorなどのツールについて、3Dモデルとプログラムを刷新。その成果は後に複数のRoblox鉄道ゲームで採用された。",
        },
        {
          date: "2023年9月",
          text: "Jenson Nuclear Power Plant Research Center - 3Dモデラー・プログラマー。友人と共同で、原子の相互作用、熱出力、発電など、実際の原子力発電所の運転を再現する加圧水型原子炉（PWR）シミュレーターを開発。",
        },
        {
          date: "2023年8月",
          text: "Foxtrot-9 Nuclear Reactor - 3Dモデラー・プログラマー。少人数のチームで、RobloxのQuantum Scienceグループに着想を得たファンメイドの原子炉レプリカとゲームシステムの拡張を開発。",
        },
        {
          date: "2021年7月",
          text: "Project: Null Zones - 制作者。Kane PixelsのBackrooms作品に着想を得たショーケースゲームを制作。Robloxの高度なカスタムPBR表現、環境演出、アニメーションを活用したストーリー表現を実装。",
        },
        {
          date: "2021年9月",
          text: "Aperture Ruins - 制作者。Portal 2およびPortal Stories: Melを題材に、独自の環境デザインや空間表現を披露するショーケースゲームを制作。",
        },
        {
          date: "2018年2月～2022年7月",
          text: "Project: Fast-TH - 制作者。企画から開発まで完全に独力で行った初の完成済み鉄道ゲーム。大きな注目を集め、Thai Rail Communityへの参加や、その後の本格的な開発活動につながる最初の重要なプロジェクトとなった。",
        },
      ],
      account: "",
      sites: {
        roblox: "https://www.roblox.com/ja/users/1197203582/profile",
        x: "https://x.com/GST_RBLX_TRC",
        instagram: "",
        youtube: "https://www.youtube.com/channel/UCFoZL_1gHnQflu7S6N4AHRw",
        booth: "",
        discord: "https://discord.com/users/660026599097368588",
        github: "https://github.com/StudiowikiGST",
      },
    },
    {
      name: "仙台ちょっぱーchopper",
      reading: "せんだいチョッパー",
      group: "広報",
      role: "広報",
      image: "images/creators/senndai.png",
      skills: "マクドナルドに関する知識が豊富で、ハンバーガーのラップを包むことが得意です。また、走ることが速く、パソコンにもある程度詳しいです。",
      bio: ["Webサイトの制作やオンラインコミュニティの運営などに関心があり、さまざまな活動に取り組んでいます。新しいことにも積極的に挑戦し、幅広い経験を積んでいきたいと考えています。"],
      history: [
        { date: "2025年", text: "オンラインコミュニティの運営やWebサイト制作などに取り組み" },
        { date: "2026年", text: "河越電鉄関連の活動にも参加しています。" },
      ],
      account: "",
      sites: { roblox: "", x: "", instagram: "", youtube: "", booth: "", discord: "https://discord.com/users/1446115056377921621" },
    },
    {
      name: "dfef",
      reading: "dfef",
      group: "広報",
      role: "広報",
      image: "images/creators/dfef.jpg",
      skills: "動画編集等",
      bio: [""],
      history: [ { date: "非公開", text: "非公開" } ],
      account: "",
      sites: { roblox: "https://www.roblox.com/ja/users/7569198211/profile", x: "", instagram: "", youtube: "", booth: "", discord: "https://discord.com/users/1102883177661464597" },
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
    //   sites: { roblox: "", x: "", instagram: "", youtube: "", booth: "", discord: "" },
    // },
  ],

  // ---------- 路線図（ROUTE/PROGRESS の上の部分） ----------
  // 駅をクリックすると、その駅の開発状況が下に出ます。
  //   status が "完成" "終了" "停止中" のものは、自動で「過去の路線」に移ります（同じ路線図のまま残ります）。
  //   stations : 駅を左から順に。percent は 0〜100。
  //     status : 駅の下に出る小さなラベル（例 "完成" "開発中" "線路完了" "未着手"）。空 "" なら % を表示
  //     text   : 駅をクリックしたときに出る説明（空ならまだ準備中と表示）
  //   updates  : 更新履歴（新しいものを上に）
  routes: [
    {
      title: "河越線",
      title_en: "Kawagoe Line",
      note: "各駅をクリックすると、現在の開発ステータスを確認できます。",
      badge: "完成後 α版として一般公開予定",
      badge_en: "Public alpha release planned after completion",
      color: "#00964a",
      status: "制作中",
      date: "2026年11月16日〜",
      stations: [
        { name: "河越",   en: "Kawagoe",       percent: 1, status: "着手中", text: "" },
        { name: "南古屋", en: "Minami-Furuya", percent: 3, status: "着手中", text: "" },
        { name: "古茂塚", en: "Komotsuka",     percent: 1, status: "着手中", text: "" },
        { name: "西大正", en: "Nishi-Taisyo",  percent: 0, status: "未着手", text: "" },
        { name: "月進",   en: "Gesin",         percent: 0, status: "未着手", text: "" },
        { name: "大正",   en: "Taisyo",        percent: 0, status: "未着手", text: "" },
      ],
      updates: [
        { date: "2026年11月16日", text: "制作を開始", text_en: "Production started" },
      ],
    },
    {
      title: "埼京線（大崎〜大宮 区間）仮",
      title_en: "Saikyo Line (Osaki – Omiya) tentative",
      note: "各駅をクリックすると、現在の開発ステータスを確認できます。",
      badge: "川越線の完成後に作成開始",
      badge_en: "Production starts after the Kawagoe Line is completed",
      color: "#00a37e",
      status: "待機中",
      date: "",
      stations: [
        { name: "大崎", en: "Osaki", percent: 0, status: "未着手", text: "" },
        { name: "恵比寿", en: "Ebisu", percent: 0, status: "未着手", text: "" },
        { name: "渋谷", en: "Shibuya", percent: 0, status: "未着手", text: "" },
        { name: "新宿", en: "Shinjuku", percent: 0, status: "未着手", text: "" },
        { name: "池袋", en: "Ikebukuro", percent: 0, status: "未着手", text: "" },
        { name: "板橋", en: "Itabashi", percent: 0, status: "未着手", text: "" },
        { name: "十条", en: "Jujo", percent: 0, status: "未着手", text: "" },
        { name: "赤羽", en: "Akabane", percent: 0, status: "未着手", text: "" },
        { name: "北赤羽", en: "Kita-Akabane", percent: 0, status: "未着手", text: "" },
        { name: "浮間舟渡", en: "Ukima-Funado", percent: 0, status: "未着手", text: "" },
        { name: "戸田公園", en: "Toda-koen", percent: 0, status: "未着手", text: "" },
        { name: "戸田", en: "Toda", percent: 0, status: "未着手", text: "" },
        { name: "北戸田", en: "Kita-Toda", percent: 0, status: "未着手", text: "" },
        { name: "武蔵浦和", en: "Musashi-Urawa", percent: 0, status: "未着手", text: "" },
        { name: "中浦和", en: "Naka-Urawa", percent: 0, status: "未着手", text: "" },
        { name: "南与野", en: "Minami-Yono", percent: 0, status: "未着手", text: "" },
        { name: "与野本町", en: "Yono-Honmachi", percent: 0, status: "未着手", text: "" },
        { name: "北与野", en: "Kita-Yono", percent: 0, status: "未着手", text: "" },
        { name: "大宮", en: "Omiya", percent: 0, status: "未着手", text: "" },
      ],
      updates: [],
    },
    {
      title: "りんかい線（大崎〜新木場 区間）仮",
      title_en: "Rinkai Line (Osaki – Shin-Kiba) tentative",
      note: "各駅をクリックすると、現在の開発ステータスを確認できます。",
      badge: "埼京線の完成後に開発開始",
      badge_en: "Development starts after the Saikyo Line is completed",
      color: "#0b5fb0",
      status: "待機中",
      date: "",
      stations: [
        { name: "大崎", en: "Osaki", percent: 0, status: "未着手", text: "" },
        { name: "大井町", en: "Oimachi", percent: 0, status: "未着手", text: "" },
        { name: "品川シーサイド", en: "Shinagawa Seaside", percent: 0, status: "未着手", text: "" },
        { name: "天王洲アイル", en: "Tennozu Isle", percent: 0, status: "未着手", text: "" },
        { name: "東京テレポート", en: "Tokyo Teleport", percent: 0, status: "未着手", text: "" },
        { name: "国際展示場", en: "Kokusai-tenjijo", percent: 0, status: "未着手", text: "" },
        { name: "東雲", en: "Shinonome", percent: 0, status: "未着手", text: "" },
        { name: "新木場", en: "Shin-Kiba", percent: 0, status: "未着手", text: "" },
      ],
      updates: [],
    },
    // ↓ 完成した路線を残す例（先頭の // を消す。status を "完成" にすると「過去の路線」に入ります）
    // {
    //   title: "○○線（△△〜□□ 区間）",
    //   note: "",
    //   badge: "2026年12月 完成",
    //   color: "#0b3c78",
    //   status: "完成",
    //   date: "2026年12月 完成",
    //   stations: [
    //     { name: "△△", en: "Aaa", percent: 100, status: "完成", text: "説明" },
    //     { name: "□□", en: "Bbb", percent: 100, status: "完成", text: "説明" },
    //   ],
    //   updates: [ { date: "2026年12月", text: "完成・公開" } ],
    // },
  ],
};
