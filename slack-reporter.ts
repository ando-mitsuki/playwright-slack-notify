// Node18+ で動作（globalThis.fetch を使用）
import type { Reporter, TestCase, TestResult, FullResult } from '@playwright/test';

async function postSlack(payload: any) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return;
  // @ts-ignore
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => { });
}

function field(title: string, value: string) {
  return { type: 'mrkdwn', text: `*${title}*\n${value}` };
}

export default class SlackReporter implements Reporter {
  private total = 0; private passed = 0; private failed = 0; private flaky = 0;

  onTestEnd(test: TestCase, result: TestResult) {
    this.total++;
    if (result.status === 'passed') this.passed++;
    if (result.status === 'failed') this.failed++;
    if (result.status === 'flaky') this.flaky++;

    if (result.status === 'failed') {
      const name = `${test.parent?.title ?? ''} › ${test.title}`;
      const firstLine = (result.error?.message || '').split('\n')[0]?.slice(0, 500) || '-';
      postSlack({
        blocks: [
          { type: 'header', text: { type: 'plain_text', text: '❌ Playwright Test Failed' } },
          { type: 'section', fields: [field('Test', `\`${name}\``), field('Status', '`failed`')] },
          { type: 'section', text: { type: 'mrkdwn', text: `*Error*\n${firstLine}` } },
          {
            type: 'context', elements: [
              { type: 'mrkdwn', text: `Run at: ${new Date().toLocaleString()}` },
              { type: 'mrkdwn', text: `Project: \`${process.env.npm_package_name || '-'}\`` },
            ]
          }
        ]
      });
    }
  }

  async onEnd(result: FullResult) {
    const statusEmoji = result.status === 'passed' ? '✅' : '❌';
    await postSlack({
      blocks: [
        { type: 'header', text: { type: 'plain_text', text: `${statusEmoji} Playwright Run Summary` } },
        {
          type: 'section', fields: [
            field('Total', String(this.total)),
            field('Passed', String(this.passed)),
            field('Failed', String(this.failed)),
            field('Flaky', String(this.flaky)),
            field('Final Status', `\`${result.status}\``),
          ]
        },
        {
          type: 'section', text: {
            type: 'mrkdwn',
            text: 'レポートは `npm run report` でブラウザ表示。トレースは `test-results/` に保存されます。'
          }
        },
      ]
    });
  }
}
