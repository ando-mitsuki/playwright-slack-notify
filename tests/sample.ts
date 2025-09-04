import { test, expect } from '@playwright/test';
import { createUiWatchers } from '../utils/watchers';

test('ログイン後にエラー文言が出ていないこと', async ({ page }) => {
  const ui = createUiWatchers(page);

  await page.goto('/login');
  // 実アプリのセレクタに合わせて修正
  await page.getByLabel(/Email/i).fill(process.env.E2E_USER || 'user@example.com');
  await page.getByLabel(/Password/i).fill(process.env.E2E_PASS || 'secret');
  await page.getByRole('button', { name: /Sign in/i }).click();

  // 正常系UI
  await expect(page.getByRole('navigation')).toBeVisible();

  // ここでSymfony系のエラーメッセージが出ていないかチェック
  await ui.assertNoUiError();
});
