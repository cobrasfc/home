// Saves one screenshot with headless Edge/Chrome (no npm packages). Node 22+.
//
//   node screenshot.mjs <url> <out.png> [--width 1280] [--height 900] [--selector "#rego-minis"]
//                       [--at 2027-02-13T00:01:00+11:00] [--run "js to run after load"]
//
// --at       makes the page think it is that moment, for date-dependent states
// --selector captures one element; without it the whole page is captured
// --run      e.g. "document.querySelector('[data-open-price]').click()"; its result is printed as JSON
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: opt, positionals: [url, out] } = parseArgs({
	allowPositionals: true,
	options: {
		width: { type: 'string', default: '1280' }, height: { type: 'string', default: '900' },
		selector: { type: 'string' }, at: { type: 'string' }, run: { type: 'string' }
	}
});
const browserPath = [
	process.env.FACTORY_BROWSER,
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome'
].find((p) => p && existsSync(p));
if (!url || !out || !browserPath) {
	console.error(browserPath ? 'Usage: screenshot.mjs <url> <out.png> [options]' : 'No Edge or Chrome found; set FACTORY_BROWSER.');
	process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), 'factory-shot-'));
const browser = spawn(browserPath, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
	'--remote-debugging-port=0', '--edge-skip-compat-layer-relaunch', `--user-data-dir=${profile}`, 'about:blank']);
const timeout = setTimeout(() => { console.error('Timed out after 45s'); browser.kill(); process.exit(1); }, 45_000);

const endpoint = await new Promise((resolve) => {
	let log = '';
	browser.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
});
const targets = await (await fetch(`http://${new URL(endpoint).host}/json`)).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve) => ws.addEventListener('open', resolve));

let nextId = 0;
const waiting = new Map();
const requests = new Map();
const failed = []; // files that didn't load: the page would look wrong, so there is no screenshot
let loaded;
const load = new Promise((resolve) => { loaded = resolve; });
ws.addEventListener('message', ({ data }) => {
	const m = JSON.parse(data);
	if (m.method === 'Page.loadEventFired') loaded();
	if (m.method === 'Network.requestWillBeSent') requests.set(m.params.requestId, m.params.request.url);
	if (m.method === 'Network.loadingFailed' && !m.params.canceled) failed.push(`${requests.get(m.params.requestId)} (${m.params.errorText})`);
	if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failed.push(`${m.params.response.url} (HTTP ${m.params.response.status})`);
	const w = waiting.get(m.id);
	if (w) m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
	waiting.set(++nextId, { resolve, reject });
	ws.send(JSON.stringify({ id: nextId, method, params }));
});
const evaluate = async (expression) => {
	const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
	if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
	return r.result.value;
};

let exitCode = 0;
try {
	const width = Number(opt.width);
	await send('Emulation.setDeviceMetricsOverride', { width, height: Number(opt.height), deviceScaleFactor: 1, mobile: width < 768 });
	await send('Page.enable');
	await send('Network.enable');
	if (opt.at) {
		const now = new Date(opt.at).getTime();
		if (Number.isNaN(now)) throw new Error(`Bad --at date: ${opt.at}`);
		await send('Page.addScriptToEvaluateOnNewDocument', {
			source: `{ const D = Date, shift = ${now} - D.now();
				globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + shift); } static now() { return D.now() + shift; } }; }`
		});
	}
	const nav = await send('Page.navigate', { url });
	if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
	await load;
	await evaluate('document.fonts.ready.then(() => true)');
	if (opt.run) {
		console.log(JSON.stringify(await evaluate(opt.run)));
		await new Promise((resolve) => setTimeout(resolve, 300));
	}
	if (failed.length) throw new Error(`Some files didn't load:\n${failed.join('\n')}`);
	const clip = opt.selector && await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(opt.selector)}).getBoundingClientRect();
		return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()`);
	const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, ...(clip ? { clip } : {
		clip: { x: 0, y: 0, width, height: await evaluate('document.documentElement.scrollHeight'), scale: 1 }
	}) });
	writeFileSync(out, Buffer.from(shot.data, 'base64'));
	console.log(`Saved ${out}`);
} catch (error) {
	console.error(error.message);
	exitCode = 1;
}
clearTimeout(timeout);
const closed = new Promise((resolve) => browser.once('exit', resolve));
await Promise.race([send('Browser.close').catch(() => {}), closed]);
await Promise.race([closed, new Promise((resolve) => setTimeout(resolve, 3000))]);
try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch { /* the temp folder can stay */ }
process.exit(exitCode);
