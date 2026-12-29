import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import TrackVisit from './components/TrackVisit';
import { translations } from '@/lib/i18n/translations';

// Datos estructurados para buscadores y agentes: sólo lo que ya es público en la página.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://www.juanlarraya.com.ar/#persona',
      name: 'Juan Cruz Larraya',
      url: 'https://www.juanlarraya.com.ar',
      jobTitle: 'Ingeniero electrónico',
      description: translations.es.about.bio2,
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Facultad de Ingeniería, Universidad de Buenos Aires (FIUBA)' },
      address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
      knowsAbout: ['Automatización industrial', 'IIoT', ...translations.es.about.skills],
      sameAs: ['https://www.linkedin.com/in/juan-cruz-larraya', 'https://github.com/juan-LARRAYA'],
    },
    {
      '@type': 'WebSite',
      name: 'Juan Cruz Larraya',
      url: 'https://www.juanlarraya.com.ar',
      inLanguage: ['es', 'en'],
      author: { '@id': 'https://www.juanlarraya.com.ar/#persona' },
    },
  ],
};

export default function Home() {
  return (
    <main style={{ background: 'var(--bg-dark)', minHeight: '100vh', position: 'relative' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackVisit />
      <Hero />
      <About />
      <Projects />
      <Contact />
      <Footer />
    </main>
  );
}
