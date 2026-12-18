'use client';

import { useLang } from '@/lib/i18n/LangContext';

export default function About() {
  const { t } = useLang();
  return (
    <section id="sobre-mi" className="col" style={{ paddingTop: '6rem', paddingBottom: '2rem' }}>
      <h2 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '1.5rem' }}>{t.about.heading}</h2>
      <p style={{ marginBottom: '1rem' }}>{t.about.bio1}</p>
      <p style={{ marginBottom: '1.5rem', color: 'var(--accent-amber)' }}>{t.about.bio2}</p>
      <p className="muted">{t.about.skills.join(' · ')}</p>
    </section>
  );
}
