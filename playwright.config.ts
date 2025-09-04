import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/tests',
  reporter: [['list']], // 今回はレポーター不要（成功時に自前でSlack通知）
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:4431',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
