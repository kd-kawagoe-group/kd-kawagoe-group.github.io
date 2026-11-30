# アクセス記録（管理者専用）

GitHub Pages は誰でも見られる静的サイトなので、IP や閲覧履歴を **リポジトリに保存してはいけません**。
この Worker は Cloudflare 上で動き、記録は Cloudflare D1（非公開データベース）に入ります。
管理画面はパスワード（Cloudflare の Secret）でしか開けません。

## 記録される内容
日時 / IP アドレス / 国・地域・都市（推定）/ 閲覧ページ / 参照元 / ブラウザ。90 日で自動削除。

## セットアップ（初回のみ・10 分程度）
Cloudflare の無料アカウントが必要です。

```bash
cd tracker
npx wrangler login
npx wrangler d1 create kd-tracker          # 出力の database_id を wrangler.toml に貼る
npx wrangler d1 execute kd-tracker --remote --file=schema.sql
npx wrangler secret put ADMIN_USER         # 管理者のユーザー名を入力
npx wrangler secret put ADMIN_PASSWORD     # 16 文字以上のランダムなパスワードを入力
npx wrangler deploy                        # 表示された https://kd-tracker.xxxx.workers.dev を控える
```

最後に `assets/main.js` の先頭の `TRACKER_URL` に、その URL を入れて push します。

## 見方
`https://kd-tracker.xxxx.workers.dev/admin` を開き、ユーザー名とパスワードを入力。
IP をクリックするとその人が見たページの一覧、右上の CSV で書き出しできます。

## さらに固くしたい場合（推奨）
Cloudflare ダッシュボード → Zero Trust → Access で `/admin*` にアプリを作り、
自分のメールアドレスだけを許可すると、パスワードの前にメール認証が入り二重ロックになります。

## 注意
- パスワードはチャットや GitHub に貼らないでください。
- 公開リポジトリには URL 以外の秘密情報は含まれていません（URL を知られても記録は見られません）。
