// Renders one share card with headless Chrome once every image and font has loaded.
// Usage: node tools/og/render.mjs a|b [output.jpg]   (default output: public/og-image.jpg)
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const [variant = 'a', out = new URL('../../public/og-image.jpg', import.meta.url).pathname] = process.argv.slice(2);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--hide-scrollbars', '--remote-debugging-port=9338', `--user-data-dir=${mkdtempSync(tmpdir() + '/og-')}`, 'about:blank'],
  { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await wait(3000);
const tabs = await (await fetch('http://localhost:9338/json')).json();
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); pending[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { pending[++id] = r; ws.send(JSON.stringify({ id, method, params })); });

await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: new URL(`card.html?${variant}`, import.meta.url).href });
await wait(1000);
await send('Runtime.evaluate', { awaitPromise: true, expression: `Promise.all([document.fonts.ready,
  ...[...document.querySelectorAll('#${variant} img')].map((i) => i.decode())])` });
await wait(800);
const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
writeFileSync(out, Buffer.from(data, 'base64'));
chrome.kill();
process.exit(0);
