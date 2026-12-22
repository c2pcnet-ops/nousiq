// Tavi stable API gateway (Cloudflare Worker, free plan)
// Permanent URL: https://tavi-api.<account>.workers.dev
// Discovers the current Kaggle backend from config.json and proxies /api/* with streaming.
const CONFIG_URL = 'https://c2pcnet-ops.github.io/nousiq/config.json';
let cached = { url: '', at: 0 };
async function backend() {
const now = Date.now();
if (cached.url && now - cached.at < 30000) return cached.url;
const r = await fetch(CONFIG_URL + '?t=' + now, { cf: { cacheTtl: 0 } });
const j = await r.json();
cached = { url: String(j.backend || '').replace(/\/$/, ''), at: now };
return cached.url;
}
function cors(h) {
h.set('Access-Control-Allow-Origin', 'https://c2pcnet-ops.github.io');
h.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
h.set('Access-Control-Allow-Headers', 'Content-Type');
return h;
}
export default {
async fetch(req) {
const u = new URL(req.url);
if (req.method === 'OPTIONS') return new Response(null, { headers: cors(new Headers()) });
if (u.pathname === '/' ) return new Response(JSON.stringify({ ok: true, service: 'Tavi 1.7.1 by Nousiq', gateway: 'stable' }), { headers: cors(new Headers({ 'Content-Type': 'application/json' })) });
try {
const base = await backend();
if (!base) throw new Error('backend not configured');
const target = base + u.pathname + u.search;
const init = { method: req.method, headers: { 'Content-Type': req.headers.get('Content-Type') || 'application/json' } };
if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.text();
const res = await fetch(target, init);
const h = cors(new Headers(res.headers));
h.delete('content-length');
return new Response(res.body, { status: res.status, headers: h });
} catch (e) {
return new Response(JSON.stringify({ ok: false, error: 'Tavi server offline. Start the Kaggle notebook and update config.json.' }), { status: 502, headers: cors(new Headers({ 'Content-Type': 'application/json' })) });
}
}
};
