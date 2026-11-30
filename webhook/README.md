# 更新を Discord に通知する（webhook）

`content.js` を編集して保存（コミット）すると、Discord のチャンネルに「サイトが更新されました」と届きます。

## 設定（GitHub の画面だけでできます）
1. Discord：通知したいチャンネルの ⚙ → 連携サービス → ウェブフック → 新しいウェブフック → 「ウェブフックURLをコピー」
2. GitHub：このリポジトリの Settings → Secrets and variables → Actions → New repository secret
   - Name: `DISCORD_WEBHOOK_URL`
   - Secret: コピーしたURL
3. GitHub：Add file → Create new file で、ファイル名に `.github/workflows/notify-discord.yml` と入力し、
   `webhook/notify-discord.yml` の中身を貼り付けて Commit

## 注意
- Webhook URL は **content.js やコードに絶対に書かないでください**（公開されて誰でも投稿できてしまいます）。必ず Secret に入れます。
- URL が漏れたら、Discord 側でそのウェブフックを削除して作り直してください。
