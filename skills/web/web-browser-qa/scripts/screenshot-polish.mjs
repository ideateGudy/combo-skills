#!/usr/bin/env node
/**
 * Captures 1440px desktop and 390px mobile screenshots for the DESIGN.md polish pass
 * and checks for horizontal overflow and broken images.
 *
 * Usage:
 *   node skills/web/web-browser-qa/scripts/screenshot-polish.mjs --url http://localhost:5173 --out .agent/qa
 *
 * Requires Playwright installed in the target project (`npm i -D playwright`).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function getArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const url = getArg('--url', 'http://localhost:5173');
const outDir = getArg('--out', '.agent/qa');

const { chromium } = await import('playwright');
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const browser = await chromium.launch();
const report = [];

try {
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    const screenshotPath = join(outDir, `${vp.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });

    const metrics = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const brokenImages = [...document.querySelectorAll('img')]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src') || '(no src)');
      return { overflow, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, brokenImages };
    });

    report.push({ viewport: vp.name, screenshot: screenshotPath, ...metrics, consoleErrors: errors });
    await page.close();
  }
} finally {
  await browser.close();
}

const reportPath = join(outDir, 'polish-report.json');
writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`Saved QA screenshots and report to ${reportPath}`);
console.log(JSON.stringify(report, null, 2));
