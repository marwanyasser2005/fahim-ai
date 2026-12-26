/** Renders the brand assets that contain Arabic type. Needs Playwright: node scripts/render-brand-type.mjs */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const data = async (file, type) => `data:${type};base64,${(await readFile(root + file)).toString('base64')}`;
const font = async (name, weight, file) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(${await data(`fonts/${file}`, 'font/woff2')})}`;
const fonts = (await Promise.all([
  font('Alexandria', '100 900', 'alexandria-arabic-wght-normal.woff2'),
  font('AlexandriaL', '100 900', 'alexandria-latin-wght-normal.woff2'),
  font('Plex', '500', 'ibm-plex-sans-arabic-arabic-500-normal.woff2'),
  font('Ruqaa', '700', 'aref-ruqaa-arabic-700-normal.woff2'),
])).join('');
const symbol = (await readFile(`${root}brand/takhta-symbol.svg`, 'utf8'));
const css = `${fonts}*{box-sizing:border-box;margin:0}body{background:transparent;font-family:Alexandria,AlexandriaL}`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const shoot = async (file, width, height, html, scale = 1) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(`<html dir="rtl" lang="ar"><style>${css}</style><body>${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: root + file, omitBackground: true });
  await page.close();
};

await shoot('brand/takhta-logo.png', 640, 220, `<div style="display:flex;align-items:center;justify-content:center;gap:26px;height:220px">${symbol.replace('<svg', '<svg width="150"')}<b style="font-size:104px;font-weight:800;color:#141c44;line-height:1.3">تختة</b></div>`, 2);

await shoot('brand/takhta-social-card.png', 1200, 630, `
<div style="position:relative;width:1200px;height:630px;background:repeating-linear-gradient(#fff 0 47px,#dbe4f7 47px 49px);overflow:hidden">
  <i style="position:absolute;inset-block:0;right:108px;width:3px;background:#f0a3a1"></i>
  <div style="position:absolute;right:156px;top:66px;display:flex;align-items:center;gap:16px">${symbol.replace('<svg', '<svg width="66"')}<b style="font-size:44px;font-weight:800;color:#141c44">تختة</b></div>
  <h1 style="position:absolute;right:156px;top:182px;font-size:86px;font-weight:800;line-height:1.4;color:#141c44">مكانك في<br><span style="background:linear-gradient(transparent 58%,#ffd84d 58% 92%,transparent 92%)">أول تختة.</span></h1>
  <p style="position:absolute;right:156px;top:470px;font:500 31px/1.7 Plex;color:#4a5478">هتعرف أنهي خطوة وقعت فيها، مش بس إنك غلطت.</p>
  <div style="position:absolute;left:86px;top:196px;width:320px;height:320px;transform:rotate(-9deg);border:9px solid #cf2a27;border-radius:50%;display:grid;place-items:center;font:700 112px/1 Ruqaa;color:#cf2a27"><i style="position:absolute;inset:12px;border:3px solid #cf2a27;border-radius:50%"></i>ممتاز</div>
</div>`);

const stamps = ['بداية', 'محاولة', 'ملاحظة', 'فهم سليم', 'عودة', 'دليل', 'ذاكرة', 'ترابط', 'ممتاز'];
for (const [index, word] of stamps.entries()) {
  for (const state of ['completed', 'progress']) {
    const ink = state === 'completed' ? '#cf2a27' : '#8f9bbf';
    const line = state === 'completed' ? 'solid' : 'dashed';
    const size = word.length > 6 ? 82 : 112;
    await shoot(`brand/badges/${state}-0${index + 1}.png`, 400, 400, `
      <div style="position:relative;width:340px;height:340px;margin:30px;transform:rotate(-8deg);border:10px ${line} ${ink};border-radius:50%;color:${ink};display:grid;place-items:center">
        <i style="position:absolute;inset:14px;border:3px solid ${ink};border-radius:50%"></i>
        <b style="font:700 ${size}px/1.25 Ruqaa;transform:translateY(-10px)">${word}</b>
        <span style="position:absolute;bottom:44px;display:flex;gap:7px">${Array.from({ length: 9 }, (_, dot) => `<i style="width:11px;height:11px;border-radius:50%;border:2px solid ${ink};background:${dot <= index ? ink : 'transparent'}"></i>`).join('')}</span>
      </div>`);
  }
}
await browser.close();
console.log('Rendered logo, social card, and 18 stamps.');
