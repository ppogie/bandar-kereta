// Penghantar notifikasi Bandar Kereta. Hanya pangkalan data boleh memanggilnya (kunci rahsia dalam notis_tetap).
import { kunciBaru, sulit, vapid } from './push.js';
const URL_ = Deno.env.get('SUPABASE_URL')!, KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default;
const db = async (p: string, o: RequestInit = {}) => { const r = await fetch(URL_ + '/rest/v1/' + p, { ...o, headers: { apikey: KEY, ...(KEY.startsWith('ey') ? { Authorization: 'Bearer ' + KEY } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation' } }); if (!r.ok) throw new Error('db ' + r.status); const t = await r.text(); return t ? JSON.parse(t) : null; };
const sama = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('', { status: 405 });
  try {
    let [T] = await db('notis_tetap?select=kunci,awam,rahsia');
    if (!sama(req.headers.get('x-kunci') || '', T.kunci)) return new Response('', { status: 401 });
    if (!T.awam) [T] = await db('notis_tetap?satu=is.true&awam=is.null', { method: 'PATCH', body: JSON.stringify(await kunciBaru()) });
    const no = Number((await req.json()).no); if (!Number.isSafeInteger(no) || no < 1) return Response.json({ ok: true, sedia: true });
    // tuntut log ini supaya tidak dihantar dua kali
    const [L] = await db(`notis_log?no=eq.${no}&hantar=is.null`, { method: 'PATCH', body: JSON.stringify({ hantar: 0, gagal: 0 }) }) || []; if (!L) return Response.json({ ok: false });
    const isi = JSON.stringify({ t: L.tajuk, b: L.isi, j: L.jenis }); let hantar = 0, gagal = 0;
    for (let dari = 0; ; dari += 500) {
      const S = await db(`notis_langgan?select=endpoint,p256dh,auth&order=endpoint&limit=500&offset=${dari - gagal}` + (L.siapa ? `&id=eq.${encodeURIComponent(L.siapa)}` : ''));
      for (let i = 0; i < S.length; i += 20) await Promise.all(S.slice(i, i + 20).map(async (s: { endpoint: string; p256dh: string; auth: string }) => {
        try {
          const r = await fetch(s.endpoint, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000), headers: { Authorization: await vapid(s.endpoint, T.awam, T.rahsia), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: L.jenis === 'malam' ? '4500' : '43200', Urgency: 'high' }, body: await sulit(isi, s.p256dh, s.auth) });
          if (r.ok) hantar++; else if (r.status === 404 || r.status === 410) { gagal++; await db('notis_langgan?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE' }); } else console.log('tolak', new URL(s.endpoint).host, r.status, (await r.text()).slice(0, 120));
        } catch (e) { console.log('ralat', String(e).slice(0, 120)); }
      }));
      if (S.length < 500) break;
    }
    await db(`notis_log?no=eq.${no}`, { method: 'PATCH', body: JSON.stringify({ hantar, gagal }) });
    return Response.json({ ok: true, hantar, gagal });
  } catch (e) { console.log('gagal', String(e).slice(0, 200)); return new Response('', { status: 500 }); }
});
