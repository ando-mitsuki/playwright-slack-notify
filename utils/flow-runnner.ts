import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { expect, Page } from '@playwright/test';
import { notifySlack } from './notify';
import dotenv from 'dotenv';

// .envファイルを読み込み
dotenv.config();

type Flow = {
  name: string;
  baseURL?: string;
  steps: Step[];
};

type Step =
  | { goto: string }
  | { expect: LocatorSpec & { state: 'visible' | 'hidden' | 'attached' | 'detached' } }
  | { notify: { text: string } };

type LocatorSpec = { by: 'css' | 'role' | 'label' | 'testId' | 'text'; target: string; name?: string };

export async function runFlow(page: Page, flowPath: string) {
  const flow = load(flowPath);
  const base = resolveVars(flow.baseURL) || process.env.BASE_URL || '';
  const abs = (u: string) => (u.startsWith('http') ? u : base ? base.replace(/\/$/, '') + u : u);

  for (const step of flow.steps) {
    if ('goto' in step) {
      await page.goto(abs(resolveVars(step.goto)));
      continue;
    }
    if ('expect' in step) {
      const loc = getLocator(page, step.expect);
      const s = step.expect.state;
      if (s === 'visible') await expect(loc).toBeVisible();
      if (s === 'hidden') await expect(loc).toBeHidden();
      if (s === 'attached') await expect(loc).toBeAttached();
      if (s === 'detached') await expect(loc).toBeDetached();
      continue;
    }
    if ('notify' in step) {
      await notifySlack(resolveVars(step.notify.text));
      continue;
    }
    throw new Error(`Unsupported step: ${JSON.stringify(step)}`);
  }
}

function load(p: string): Flow {
  const txt = fs.readFileSync(path.resolve(p), 'utf8');
  const doc = yaml.load(txt) as Flow;
  if (!doc?.steps?.length) throw new Error(`Flow has no steps: ${p}`);
  return doc;
}

function resolveVars(s?: string) {
  if (!s) return s;
  return s.replace(/\{\{(\w+)\}\}/g, (_, k) => process.env[k] ?? '');
}

function getLocator(page: Page, spec: LocatorSpec) {
  switch (spec.by) {
    case 'css': return page.locator(spec.target);
    case 'role': return page.getByRole(spec.target as any, spec.name ? { name: spec.name, exact: false } : undefined);
    case 'label': return page.getByLabel(spec.target, { exact: false });
    case 'testId': return page.getByTestId(spec.target);
    case 'text': return page.getByText(spec.target, { exact: false });
  }
}
