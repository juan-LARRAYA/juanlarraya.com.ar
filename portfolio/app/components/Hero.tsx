'use client';

import Lanyard from './Lanyard';
import ParticleButton from './ParticleButton';
import { useLang } from '@/lib/i18n/LangContext';

export default function Hero() {
  const { t } = useLang();
  return (
    <section style={{ position: 'relative', minHeight: '100svh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '4rem 1rem' }}>
      <div className="lanyard-slot" aria-hidden="true"><Lanyard compact /></div>
      <div style={{ width: '100%', maxWidth: 940, margin: '0 auto' }}>
        <ParticleButton label="Juan Cruz Larraya" href="#proyectos" ariaLabel={`Juan Cruz Larraya — ${t.hero.ctaPrimary}`} />
        <p className="muted fade-in delay-4" style={{ textAlign: 'center', marginTop: '1.5rem' }}>{t.hero.tagline}</p>
      </div>
    </section>
  );
}
