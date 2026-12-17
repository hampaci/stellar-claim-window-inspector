const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const playwrightPath = process.env.PLAYWRIGHT_MODULE_PATH;
let playwright;
if (playwrightPath) {
  playwright = require(path.resolve(playwrightPath));
} else {
  try {
    playwright = require('playwright-core');
  } catch {
    // Keep the original workspace's shared installation as a convenience fallback.
    playwright = require(path.resolve(__dirname, '../anomapay-check/node_modules/.demo-tools/node_modules/playwright-core'));
  }
}
const { chromium } = playwright;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:4183', { waitUntil: 'networkidle' });

    async function choose(name) {
      await page.locator('#example').selectOption(name);
      await page.locator('#load').click();
      await page.locator('#results article').first().waitFor();
    }
    async function summaryRows() {
      return page.locator('#results article').evaluateAll(nodes => nodes.map(n => ({
        className: n.className,
        text: n.innerText,
      })));
    }

    await choose('exclusive');
    let rows = await summaryRows();
    assert.deepEqual(rows.map(r => r.className), ['exclusive', 'exclusive']);
    assert.match(rows[0].text, /Time-eligible: Recipient/);
    assert.match(rows[1].text, /Time-eligible: Sender/);
    assert.equal(await page.locator('#summary').innerText().then(s => s.includes('disagree with intent')), false);
    await page.screenshot({ path: path.join(__dirname, 'app-desktop.png'), fullPage: true });

    await choose('overlap');
    rows = await summaryRows();
    assert.ok(rows.some(r => r.className.includes('overlap')));
    assert.ok(rows.some(r => r.text.includes('Recipient, Sender')));
    assert.ok(rows.some(r => r.text.includes('intent mismatch')));

    await choose('gap');
    rows = await summaryRows();
    assert.ok(rows.some(r => r.className.includes('gap')));
    assert.ok(rows.some(r => r.text.includes('Time-eligible: nobody')));

    const malicious = '<img src=x onerror="window.__xss=1">';
    const t = Math.floor(Date.now() / 1000);
    await page.locator('#input').fill(JSON.stringify({
      fromTime: String(t), claimants: [{ destination: malicious, predicate: { unconditional: true } }],
    }));
    await page.locator('#analyze').click();
    assert.equal(await page.locator('#results img').count(), 0);
    assert.equal(await page.evaluate(() => window.__xss || 0), 0);
    assert.ok((await page.locator('#results').innerText()).includes(malicious));

    await page.locator('#input').fill('{ malformed');
    await page.locator('#analyze').click();
    assert.ok(await page.locator('#error').innerText());
    assert.equal(await page.locator('#results article').count(), 0);
    assert.equal(await page.locator('#export').isVisible(), false);

    await choose('exclusive');
    await page.locator('#input').fill(await page.locator('#input').inputValue() + ' ');
    assert.equal(await page.locator('#results article').count(), 0);
    assert.equal(await page.locator('#export').isVisible(), false);
    assert.match(await page.locator('#summary').innerText(), /Input changed/);
    await page.locator('#analyze').click();
    assert.equal(await page.locator('#results article').count(), 2);
    assert.equal(await page.locator('#export').isVisible(), true);

    const [download] = await Promise.all([
      page.waitForEvent('download'), page.locator('#export').click(),
    ]);
    assert.equal(download.suggestedFilename(), 'claim-window-report.json');
    const downloadPath = await download.path();
    const report = JSON.parse(fs.readFileSync(downloadPath, 'utf8'));
    assert.equal(report.intervals.length, 2);
    assert.equal(report.intervals[0].eligible[0], 'Recipient');

    const evidence = JSON.parse(fs.readFileSync(path.join(__dirname, 'demo-evidence.json'), 'utf8'));
    const liveCase = evidence.cases.find(c => c.label === 'No future time path');
    assert.ok(liveCase, 'demo-evidence.json must include the no-future-time-path Testnet case');
    await page.locator('#balance').fill(liveCase.balanceId);
    await page.locator('#fetch').click();
    await page.waitForFunction(() => document.querySelector('#results article')?.innerText.includes('Time-eligible: nobody'), null, { timeout: 30000 });
    assert.match(await page.locator('#summary').innerText(), /terminal time-path gap/);
    assert.match((await summaryRows()).at(-1).text, /Time-eligible: nobody/);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      overflowers: [...document.querySelectorAll('body *')].map(e => ({
        tag: e.tagName, id: e.id, className: typeof e.className === 'string' ? e.className : '',
        scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, text: (e.innerText || '').slice(0, 90),
      })).filter(e => e.scrollWidth > e.clientWidth + 2).slice(0, 8),
    }));
    await page.screenshot({ path: path.join(__dirname, 'app-mobile.png'), fullPage: true });
    assert.ok(dimensions.document <= dimensions.viewport, `horizontal overflow: ${JSON.stringify(dimensions)}`);
    assert.deepEqual(errors, []);
    console.log('PASS: exclusive/overlap/gap examples, text-only malicious label, malformed input reset, edit invalidation/reanalysis, JSON download, live Testnet terminal gap lookup, mobile overflow, screenshots');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
