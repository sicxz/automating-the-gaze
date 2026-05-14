const { chromium } = require('playwright');
const fs = require('fs');

const URL_BASE = 'https://readymag.website/u3528502321/6188073/';

const PAGES = [
  { num: 1, uri: 'automatingthegaze',        height: 1798, startY: 0 },
  { num: 2, uri: 'machinevision',            height: 8552, startY: 1798 },
  { num: 3, uri: 'harmandconsent',           height: 4919, startY: 10350 },
  { num: 4, uri: 'failureandresponsibility', height: 6135, startY: 15269 },
  { num: 5, uri: 'resources',                height: 1344, startY: 21404 },
];

const VW = 1024;
const VH = 1600; // viewport height for each chunk

function chunksFor(height) {
  if (height <= VH) return [0];
  const result = [];
  let y = 0;
  while (y + VH < height) {
    result.push(y);
    y += VH;
  }
  // final chunk pinned to bottom
  result.push(height - VH);
  return result;
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/Users/tmasingale/Library/Caches/ms-playwright/chromium-1194/chrome-mac/Chromium.app/Contents/MacOS/Chromium',
  });
  const ctx = await browser.newContext({
    viewport: { width: VW, height: VH },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  // Navigate to root first to load assets
  await page.goto(URL_BASE, { waitUntil: 'networkidle', timeout: 60_000 });
  // dismiss cookies / nav
  await page.evaluate(() => {
    document.getElementById('CybotCookiebotDialog')?.remove();
  });
  // initial scroll-through to trigger lazy load of everything
  await page.evaluate(async () => {
    for (let y = 0; y <= 23000; y += 500) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 600));
  });

  // Hide chrome nav between captures
  await page.evaluate(() => {
    const css = `
      .navigation-arrow, .toolbar, .fancy-button { display: none !important; }
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  });

  fs.mkdirSync('chunks', { recursive: true });

  for (const p of PAGES) {
    // Navigate to page via URI for clean state
    await page.goto(URL_BASE + p.uri + '/', { waitUntil: 'networkidle', timeout: 60_000 });
    await page.evaluate(() => {
      document.getElementById('CybotCookiebotDialog')?.remove();
      const style = document.createElement('style');
      style.textContent = '.navigation-arrow, .toolbar, .fancy-button { display: none !important; }';
      document.head.appendChild(style);
    });
    await page.waitForTimeout(1200);

    // Sometimes navigating sets scroll to start of that page. Read actual offset.
    const startY = await page.evaluate(() => window.scrollY);
    const effectiveStartY = startY || p.startY;
    // We'll always anchor from p.startY (computed) and trust that
    const offsets = chunksFor(p.height);
    for (let i = 0; i < offsets.length; i++) {
      const targetY = p.startY + offsets[i];
      await page.evaluate(async (y) => {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 800));
        window.dispatchEvent(new Event('scroll'));
        await new Promise(r => setTimeout(r, 600));
      }, targetY);
      const outPath = `chunks/p${p.num}-i${String(i).padStart(2, '0')}-y${offsets[i]}.png`;
      await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width: VW, height: VH } });
      console.log(`captured ${outPath}  (bodyY=${targetY})`);
    }
  }

  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
