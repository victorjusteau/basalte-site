/** Pré-remplit le formulaire de contact depuis une autre section (estimation, offres d'emploi). */
export type Prefill = { subject: string; message: string };
export const PREFILL_EVENT = 'basalte:prefill';

export function prefillContact(detail: Prefill) {
  window.dispatchEvent(new CustomEvent<Prefill>(PREFILL_EVENT, { detail }));
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('contact')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  window.setTimeout(() => document.getElementById('nm')?.focus({ preventScroll: true }), 800);
}
