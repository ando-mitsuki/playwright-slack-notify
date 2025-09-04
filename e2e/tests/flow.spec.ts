import { test } from '@playwright/test';
import { runFlow } from '../../utils/flow-runnner';
import { notifySlack } from '../../utils/notify';

test('指定ページの可用性チェック（成功/失敗とも通知）', async ({ page }) => {
  const base = process.env.BASE_URL || '';
  try {
    await runFlow(page, 'e2e/flows/site-check.yml');
    await notifySlack(`✅ OK: ページ表示に成功しました ${base || '(相対URL)'}`);
  } catch (e: any) {
    // 失敗通知（エラーメッセージを短く）
    const msg = (e?.message || String(e)).split('\n')[0].slice(0, 500);
    await notifySlack(`❌ NG: ページ表示に失敗しました ${base || ''}\n原因: ${msg}`);
    throw e; // テストは失敗として記録したい場合は再throw（外してもOK）
  }
});
