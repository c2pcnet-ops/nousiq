export const config = { runtime: 'edge' };
const CONFIG = 'https://c2pcnet-ops.github.io/nousiq/config.json';
function cors(h) {
h.set('Access-Control-Allow-Origin', 'https://c2pcnet-ops.github.io');
h.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
h.set('Access-Control-Allow-Headers', 'Content-Type');
return h;
}
export default async function handler(req) {
if (req.method === 'OPTIONS') return new Response(null, { headers: cors(new Headers()) });
try {
const u = new URL(req.url);
const cfg = await (await fetch(CONFIG + '?t=' + Date.now())).json();
const base = String(cfg.backend || '').replace(/\/$/, '');
if (!base) throw new Error('no backend');
const res = await fetch(base + u.pathname, {
method: req.method,
headers: { 'Content-Type': 'application/json' },
body: req.method === 'GET' ? undefined : await req.text()
});
const h = cors(new Headers(res.headers));
h.delete('content-length');
return new Response(res.body, { status: res.status, headers: h });
} catch (e) {
return new Response(JSON.stringify({ ok: false, error: 'Tavi server offline. Start the Kaggle notebook and update config.json.' }), { status: 502, headers: cors(new Headers({ 'Content-Type': 'application/json' })) });
}
}
