import { NextResponse } from 'next/server';
import { contactSchema } from '@/lib/contact';

// Limite simple : 5 envois par adresse IP toutes les 10 minutes (mémoire du processus ;
// suffisant pour un seul serveur, à remplacer par Redis/Upstash si plusieurs instances).
const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > MAX;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (limited(ip)) return NextResponse.json({ error: 'Trop de messages envoyés. Réessayez dans quelques minutes.' }, { status: 429 });

  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 }); }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const k = String(i.path[0]);
      if (k === 'website') return NextResponse.json({ ok: true }); // robot : on fait comme si
      errors[k] ??= i.message;
    }
    return NextResponse.json({ errors }, { status: 400 });
  }
  const d = parsed.data;

  const key = process.env.RESEND_API_KEY, from = process.env.CONTACT_FROM, to = process.env.CONTACT_TO;
  if (!key || !from || !to) {
    return NextResponse.json({ error: "L'envoi en ligne n'est pas configuré." }, { status: 503 });
  }

  const subject = `[Site] ${d.subject || 'Contact'} — ${d.name}`.slice(0, 180);
  const text = `Nom : ${d.name}\nCourriel : ${d.email}\nObjet : ${d.subject || 'non précisé'}\n\n${d.message}`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], reply_to: d.email, subject, text, html: `<pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>` }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!res || !res.ok) {
    console.error('contact: envoi Resend échoué', res?.status);
    return NextResponse.json({ error: "L'envoi a échoué. Réessayez ou écrivez-nous directement." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
