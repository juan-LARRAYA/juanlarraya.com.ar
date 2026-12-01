'use client';

import Link from 'next/link';
import { useLang } from '@/lib/i18n/LangContext';

export default function Contact() {
  const { t } = useLang();
  return (
    <section id="contacto" className="col" style={{ paddingTop: '4rem', paddingBottom: '5rem' }}>
      <h2 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '1rem' }}>{t.contact.heading}</h2>
      <ul style={{ listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
        <li><a className="line-link" href="mailto:juanlarraya00@gmail.com">juanlarraya00@gmail.com</a></li>
        <li><a className="line-link" href="https://www.linkedin.com/in/juan-cruz-larraya" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a className="line-link" href="https://github.com/juan-LARRAYA" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        <li><Link className="line-link" href="/cv">CV</Link></li>
      </ul>
    </section>
  );
}
