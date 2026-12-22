export const config = { runtime: 'edge' };
export default async function handler() {
const r = await fetch('https://kvdb.io', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'email=nousiq-tavi@example.com' });
const t = await r.text();
return new Response(JSON.stringify({ status: r.status, bucket: t.trim() }), { headers: { 'Content-Type': 'application/json' } });
}
