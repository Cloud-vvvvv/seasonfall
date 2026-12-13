// Screenshot + playtest driver: serves game/, drives headless Chromium
// over CDP, captures the four ?window= presets as 1280x720 JPEGs and runs
// a scripted playtest (mouse clicks + keyboard: 1-9, Space, Esc, arrows).
// Also verifies the game fits 1280x800 with no scroll. No deps.
// Usage: node shoot.mjs [--playtest-only]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME ||
  `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const PORT = 8913, DEBUG_PORT = 9233;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--window-size=1280,800', '--force-device-scale-factor=1',
  `--remote-debugging-port=${DEBUG_PORT}`,
  `--user-data-dir=/tmp/seasonfall-chrome-${process.pid}`,
  'about:blank',
], { stdio: 'ignore' });
const cleanup = () => { server.kill(); chrome.kill(); };
process.on('exit', cleanup);

async function waitForJson(url, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try { const res = await fetch(url); if (res.ok) return await res.json(); } catch { /* retry */ }
    await sleep(250);
  }
  throw new Error(`timed out waiting for ${url}`);
}
const targets = await waitForJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
let nextId = 1;
const pending = new Map(), consoleErrors = [];
ws.addEventListener('message', (msg) => {
  const m = JSON.parse(msg.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    if (m.error) reject(new Error(JSON.stringify(m.error))); else resolve(m.result);
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    consoleErrors.push(m.params.args.map((a) => a.value || a.description || '').join(' '));
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(`exception: ${m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text}`);
  } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
    consoleErrors.push(`log: ${m.params.entry.text}`);
  }
});
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`evaluate failed: ${r.exceptionDetails.text} :: ${expression.slice(0, 90)}`);
  return r.result.value;
}
async function navigate(url) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    if (await evaluate('Boolean(window.__seasonfall)').catch(() => false)) break;
    await sleep(200);
  }
  await sleep(500);
}
async function clickButton(action) {
  const pt = await evaluate(`(() => {
    const b = window.__seasonfall.buttons().find((x) => x.action === ${JSON.stringify(action)});
    if (!b) return null;
    const r = document.getElementById('game').getBoundingClientRect();
    return { x: r.left + (b.x + b.w / 2) * r.width / 1280, y: r.top + (b.y + b.h / 2) * r.height / 720 };
  })()`);
  if (!pt) throw new Error(`button not found: ${action}`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(250);
}
async function key(k, code) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: code || k });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: code || k });
  await sleep(250);
}
function assert(cond, msg) { if (!cond) throw new Error(`playtest assertion: ${msg}`); console.log('  ok:', msg); }

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const base = `http://127.0.0.1:${PORT}`;
const playtestOnly = process.argv.includes('--playtest-only');

if (!playtestOnly) {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  mkdirSync(join(here, 'screenshots'), { recursive: true });
  const shots = [['1-battle.jpg', 1], ['2-map.jpg', 2], ['3-reward.jpg', 3], ['4-end.jpg', 4]];
  for (const [name, win] of shots) {
    await navigate(`${base}/?window=${win}`);
    const summary = await evaluate('window.__seasonfall.summary()');
    const shot = await send('Page.captureScreenshot', {
      format: 'jpeg', quality: 86,
      clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 }, captureBeyondViewport: false,
    });
    const bytes = Buffer.from(shot.data, 'base64');
    if (bytes.length > 262144) throw new Error(`${name} is ${bytes.length} bytes > 256KiB cap`);
    writeFileSync(join(here, 'screenshots', name), bytes);
    console.log(`${name}: ${bytes.length} bytes, state ${JSON.stringify(summary)}`);
  }
}

// ---- 1280x800 fit: no scroll, canvas fully inside viewport ----
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/`);
const fit = await evaluate(`(() => {
  const r = document.getElementById('game').getBoundingClientRect();
  return { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight,
    innerW: innerWidth, innerH: innerHeight, rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height } };
})()`);
console.log('1280x800 fit:', JSON.stringify(fit));
assert(fit.scrollW <= 1280 && fit.scrollH <= 800, 'no page scroll at 1280x800');
assert(fit.rect.left >= 0 && fit.rect.top >= 0 && fit.rect.right <= 1280 && fit.rect.bottom <= 800,
  'canvas fully visible at 1280x800');

// ---- scripted playtest: title -> relic -> map -> battle, keys + mouse ----
console.log('playtest:');
let summary = await evaluate('window.__seasonfall.summary()');
assert(summary.screen === 'title', 'starts on title screen');
await clickButton('start');
summary = await evaluate('window.__seasonfall.summary()');
assert(summary.screen === 'relic', `Start click -> relic choice (${summary.screen})`);
await key('1', 'Digit1');
summary = await evaluate('window.__seasonfall.summary()');
assert(summary.screen === 'map', `key 1 -> map (${summary.screen})`);
assert(summary.relics === 1 && summary.deck === 10, 'relic gained, 10-card deck');
await key('ArrowRight'); await key('Enter');
summary = await evaluate('window.__seasonfall.summary()');
assert(['battle', 'shop', 'rest', 'event'].includes(summary.screen),
  `arrows+Enter entered a node (${summary.screen})`);
if (summary.screen !== 'battle') { // walk until a battle if first node was not one
  for (let i = 0; i < 6 && summary.screen !== 'battle'; i++) {
    await evaluate(`(() => { const s = window.__seasonfall.state;
      if (s.screen === 'shop') window.__seasonfall.dispatch('leave');
      else if (s.screen === 'rest') { window.__seasonfall.dispatch('restheal'); window.__seasonfall.dispatch('leave'); }
      else if (s.screen === 'event') { window.__seasonfall.dispatch('event:2'); window.__seasonfall.dispatch('leave'); }
      else if (s.screen === 'map') { const b = window.__seasonfall.buttons().find((x) => x.action.startsWith('node:'));
        if (b) window.__seasonfall.dispatch(b.action); }
    })()`);
    await sleep(200);
    summary = await evaluate('window.__seasonfall.summary()');
  }
}
assert(summary.screen === 'battle', `reached a battle (${summary.screen})`);
assert(summary.hand >= 5, `hand dealt (${summary.hand} cards)`);
const before = await evaluate('window.__seasonfall.state.stats.cardsPlayed');
let after = before;
for (let i = 0; i < summary.hand && after === before; i++) {
  await key(String(i + 1), `Digit${i + 1}`);
  after = await evaluate('window.__seasonfall.state.stats.cardsPlayed');
}
assert(after > before, `number key played a card (${before} -> ${after})`);
const turnBefore = await evaluate('window.__seasonfall.state.battle ? window.__seasonfall.state.battle.turn : 99');
await key(' ', 'Space');
summary = await evaluate('window.__seasonfall.summary()');
const turnAfter = await evaluate('window.__seasonfall.state.battle ? window.__seasonfall.state.battle.turn : 99');
assert(turnAfter > turnBefore || summary.screen !== 'battle', `Space ended turn (${turnBefore} -> ${turnAfter}, ${summary.screen})`);
await key('Escape');
const deckMode = await evaluate('window.__seasonfall.ui.deckMode');
assert(deckMode === 'view', 'Esc opens deck view');
await key('Escape');
assert(await evaluate('window.__seasonfall.ui.deckMode') === null, 'Esc closes deck view');

if (consoleErrors.length) throw new Error(`console errors:\n${consoleErrors.join('\n')}`);
console.log('no console errors');
console.log('SHOOT + PLAYTEST PASS');
cleanup();
process.exit(0);
