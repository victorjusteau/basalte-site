'use client';
import { useEffect, useState } from 'react';
import { subjects, site } from '@/lib/data';
import { PREFILL_EVENT, type Prefill } from '@/lib/prefill';

type Errors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;
type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'fallback'; body: string } | { kind: 'error'; msg: string };

export default function ContactForm() {
  const [v, setV] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [err, setErr] = useState<Errors>({});
  const [st, setSt] = useState<State>({ kind: 'idle' });

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail;
      setV((x) => ({ ...x, subject: (subjects as readonly string[]).includes(d.subject) ? d.subject : 'Autre', message: d.message }));
    };
    window.addEventListener(PREFILL_EVENT, on);
    return () => window.removeEventListener(PREFILL_EVENT, on);
  }, []);

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSt({ kind: 'sending' });
    setErr({});
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const data = (await res.json().catch(() => ({}))) as { errors?: Errors; error?: string };
      if (res.ok) { setSt({ kind: 'sent' }); setV({ name: '', email: '', subject: '', message: '', website: '' }); return; }
      if (res.status === 400 && data.errors) { setErr(data.errors); setSt({ kind: 'idle' }); return; }
      if (res.status === 503) {
        setSt({ kind: 'fallback', body: `${v.name} <${v.email}>\nObjet : ${v.subject || 'non précisé'}\n\n${v.message}` });
        return;
      }
      setSt({ kind: 'error', msg: data.error ?? "L'envoi a échoué. Réessayez ou écrivez-nous directement." });
    } catch {
      setSt({ kind: 'error', msg: 'Connexion impossible. Réessayez ou écrivez-nous directement.' });
    }
  }

  const field = (k: 'name' | 'email' | 'message', label: string, props: Record<string, unknown> = {}) => (
    <div>
      <label htmlFor={k === 'name' ? 'nm' : k}>{label}</label>
      {k === 'message'
        ? <textarea id={k} value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} aria-describedby={`${k}-e`} required />
        : <input id={k === 'name' ? 'nm' : k} value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} aria-describedby={`${k}-e`} required {...props} />}
      <span className="e" id={`${k}-e`}>{err[k]}</span>
    </div>
  );

  return (
    <>
      <form className="cf" onSubmit={submit} noValidate>
        {field('name', 'Nom', { autoComplete: 'name' })}
        {field('email', 'Courriel', { type: 'email', autoComplete: 'email' })}
        <div>
          <label htmlFor="subject">Objet</label>
          <select id="subject" value={v.subject} onChange={set('subject')}>
            <option value="">—</option>
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="e">{err.subject}</span>
        </div>
        {field('message', 'Message')}
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Ne pas remplir</label>
          <input id="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} />
        </div>
        <button type="submit" disabled={st.kind === 'sending'}>{st.kind === 'sending' ? 'Envoi…' : 'Envoyer'}</button>
      </form>
      <div className="ok" role="status" hidden={st.kind === 'idle' || st.kind === 'sending'}>
        {st.kind === 'sent' && <p style={{ margin: 0 }}>Message envoyé. Nous vous répondons sous deux jours ouvrés.</p>}
        {st.kind === 'error' && <p style={{ margin: 0, color: 'var(--err)' }}>{st.msg}</p>}
        {st.kind === 'fallback' && (
          <>
            <p style={{ margin: '0 0 12px' }}>L&apos;envoi en ligne n&apos;est pas encore configuré. Envoyez ce message depuis votre messagerie :</p>
            <pre>{st.body}</pre>
            <a className="u" href={`mailto:${site.email}?subject=${encodeURIComponent(v.subject || 'Contact')}&body=${encodeURIComponent(st.body)}`}>Ouvrir dans ma messagerie</a>
          </>
        )}
      </div>
    </>
  );
}
