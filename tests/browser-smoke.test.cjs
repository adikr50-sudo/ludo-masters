'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');

function startServer() {
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json',
    '.css': 'text/css; charset=utf-8'
  };
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'www/index.html' : path.join('www', pathname.replace(/^\/+/, ''));
    const file = path.resolve(root, relative);
    if (!file.startsWith(path.join(root, 'www') + path.sep) && file !== path.join(root, 'www', 'index.html')) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

test('mobile browser smoke: game boots, match modes work, settings respond and screenshot is captured', async t => {
  const server = await startServer();
  const address = server.address();
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errors = [];
  t.after(async () => {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  });

  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:' + address.port + '/', { waitUntil: 'networkidle' });

  assert.equal(await page.title(), 'LUDO MASTERS');
  assert.equal(await page.locator('.player-card').count(), 4);
  assert.equal(await page.locator('#playerDiceTop .player-card').count(), 2, 'two player cards should sit above the board');
  assert.equal(await page.locator('#playerDiceBottom .player-card').count(), 2, 'two player cards should sit below the board');
  assert.equal(await page.locator('.player-die').count(), 4, 'each player must have an individual die');
  assert.deepEqual(await page.locator('.player-card img').evaluateAll(images => images.map(image => image.complete && image.naturalWidth > 0)), [true, true, true, true], 'all four full-body character illustrations must load');
  assert.deepEqual(await page.locator('.player-card').evaluateAll(cards => cards.map(card => card.dataset.seat)), ['1', '0', '2', '3'], 'player cards must be arranged blue/red above and yellow/green below');
  assert.ok(await page.locator('#board').locator('>*').count() > 0, 'board should render SVG cells');
  assert.equal(await page.locator('#setup').isVisible(), true);

  await page.locator('[data-cpu-count="2"]').click();
  assert.equal(await page.locator('.player-card:not(.inactive)').count(), 2);
  assert.equal((await page.locator('#modeTag').innerText()).trim(), 'VS CPU');
  assert.equal(await page.locator('[data-player-roll="0"]').isEnabled(), true);
  assert.equal(await page.locator('[data-player-roll="2"]').isEnabled(), false);

  await page.locator('#newGame').click();
  await page.locator('[data-cpu-count="3"]').click();
  assert.equal(await page.locator('.player-card:not(.inactive)').count(), 3);
  assert.equal(await page.locator('[data-player-roll="1"]').isEnabled(), false);

  await page.locator('#newGame').click();
  await page.locator('[data-count="4"]').click();
  assert.equal(await page.locator('.player-card:not(.inactive)').count(), 4);
  assert.equal((await page.locator('#modeTag').innerText()).trim(), 'LOCAL GAME');

  await page.locator('#settings').click();
  assert.equal(await page.locator('#settingsPanel').isVisible(), true);
  await page.locator('#volume').fill('40');
  assert.equal((await page.locator('#volumeValue').innerText()).trim(), '40%');
  await page.locator('#closeSettings').click();

  await page.locator('[data-nav="Analysis"]').click();
  assert.equal(await page.locator('#navPanel').isVisible(), true);
  await page.locator('#closeNav').click();

  fs.mkdirSync(path.join(root, 'artifacts'), { recursive: true });
  await page.screenshot({
    path: path.join(root, 'artifacts', 'ludo-masters-mobile.png'),
    fullPage: true
  });

  assert.deepEqual(errors, [], 'browser must not emit uncaught page errors');
});
