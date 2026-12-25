// Web Push tanpa pustaka luar: penyulitan RFC 8291 (aes128gcm) dan tandatangan VAPID RFC 8292.
const S = crypto.subtle, te = new TextEncoder();
export const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
export async function sulit(teks, p256dh, auth) {
  const ua = un64(p256dh), pair = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), as = new Uint8Array(await S.exportKey('raw', pair.publicKey));
  const shared = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, pair.privateKey, 256));
  const ikm = await hkdf(un64(auth), shared, join(te.encode('WebPush: info\0'), ua, as), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await S.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const ct = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, key, join(te.encode(teks), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), as, ct);
}
export async function kunciBaru() { const k = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); return { awam: b64(await S.exportKey('raw', k.publicKey)), rahsia: await S.exportKey('jwk', k.privateKey) }; }
export async function vapid(endpoint, awam, rahsia) {
  const key = await S.importKey('jwk', rahsia, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), j = (o) => b64(te.encode(JSON.stringify(o)));
  const t = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://ppogie.github.io/bandar-kereta/' });
  return `vapid t=${t}.${b64(await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(t)))}, k=${awam}`;
}
