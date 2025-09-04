import dotenv from 'dotenv';

// .envファイルを読み込み
dotenv.config();

// Node 18+ 前提（fetch 標準）
// 環境変数 SLACK_WEBHOOK_URL に Incoming Webhook URL を設定して使います。
export async function notifySlack(text: string) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) {
    console.warn('SLACK_WEBHOOK_URL is not set; skip Slack notify');
    return;
  }
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
}
