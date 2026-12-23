export const config = { runtime: 'edge' };
const CONFIG = 'https://c2pcnet-ops.github.io/nousiq/config.json';
const DISCOVERY = 'https://ntfy.sh/nousiq-tavi-backend-7f3k9/json?poll=1&since=12h';
function cors(h) {
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Content-Type');
  return h;
}
async function healthy(base) {
  try {
    const r = await fetch(base + '/api/health', { headers: { 'bypass-tunnel-reminder': '1' }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return false;
    const j = await r.json().catch(() => ({}));
    return j.ok === true && String(j.model || '').includes('Tavi');
  } catch { return false; }
}
async function discover() {
  const fixed = 'https://nousiq-tavi.loca.lt'; let first = ''; const seen = new Set();
  /* fixed tunnel tried after cloudflare discovery */
  try {
    const r = await fetch(DISCOVERY, { signal: AbortSignal.timeout(5000) });
    const lines = (await r.text()).trim().split('\n').filter(Boolean).reverse();
    for (const line of lines) {
      try {
        const msg = String(JSON.parse(line).message || '').trim();
        if (/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(msg) && !seen.has(msg)) { seen.add(msg); if (!first) first = msg; if (seen.size > 4) break; if (await healthy(msg)) return msg; }
      } catch {}
    }
  } catch {}
  try {
    if (await healthy(fixed)) return fixed; const cfg = await (await fetch(CONFIG, { signal: AbortSignal.timeout(5000) })).json();
    const base = String(cfg.backend || cfg.gradio_url || '').replace(/\/$/, '');
    if (base && await healthy(base)) return base;
  } catch {}
  return first;
}
export default async function handler(req) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(new Headers()) });
  try {
    const u = new URL(req.url);
    const base = await discover();
    if (!base) throw new Error('no backend');
    const res = await fetch(base + u.pathname, {
      method: req.method,
      headers: { 'Content-Type': 'application/json', 'bypass-tunnel-reminder': '1' },
      body: req.method === 'GET' ? undefined : await req.text()
    });
    const h = cors(new Headers(res.headers));
    h.delete('content-length');
    return new Response(res.body, { status: res.status, headers: h });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'Tavi server offline. Start the Kaggle notebook serve cell; the gateway discovers the backend automatically.' }), { status: 502, headers: cors(new Headers({ 'Content-Type': 'application/json' })) });
  }
}
