export const config = { runtime: 'edge' };
export default async function handler() {
const r = await fetch('https://extendsclass.com/api/json-storage/bin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ backend: 'https://55101cc29268167898.gradio.live', model: 'Tavi 1.7.1 by Nousiq' }) });
const t = await r.text();
return new Response(JSON.stringify({ status: r.status, result: t }), { headers: { 'Content-Type': 'application/json' } });
}
