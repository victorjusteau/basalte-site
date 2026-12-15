'use client';
import { prefillContact, type Prefill } from '@/lib/prefill';

export default function PrefillLink({ children, prefill }: { children: React.ReactNode; prefill: Prefill }) {
  return (
    <a className="u" href="#contact" onClick={(e) => { e.preventDefault(); prefillContact(prefill); }}>
      {children}
    </a>
  );
}
