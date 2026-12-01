'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useLang } from '@/lib/i18n/LangContext';

export default function Projects() {
  const { t } = useLang();
  const [hover, setHover] = useState<number | null>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28 }), y = useSpring(my, { stiffness: 260, damping: 28 });

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const m = (e: MouseEvent) => { mx.set(e.clientX + 28); my.set(e.clientY - 90); };
    window.addEventListener('mousemove', m);
    return () => window.removeEventListener('mousemove', m);
  }, [mx, my]);

  const items = [
    { name: 'Servicios Web', tag: 'Linux · Widget', desc: t.projects.serviciosWeb, image: '/images/projects/servicios-web.png' },
    { name: 'Omarchy Docker', tag: 'Linux · Widget', desc: t.projects.omarchyDocker, href: 'https://github.com/juan-LARRAYA/omarchy-docker', image: '/images/projects/omarchy-docker-demo.png' },
    { name: 'BT Parking', tag: 'Mobile · Bluetooth', desc: t.projects.btParking, href: 'https://github.com/juan-LARRAYA/bt-parking', image: '/images/projects/bt-parking-v2.png' },
    { name: 'Binexa', tag: 'Web', desc: t.projects.binexa, href: 'https://binexa.juanlarraya.com.ar', image: '/images/projects/binexa.png' },
    { name: 'Linda', tag: 'Web3 · Mobile', desc: t.projects.linda, href: 'https://github.com/OwnerOfJK/linda', image: '/images/projects/linda.png' },
    { name: 'openVision', tag: 'IA · Computer Vision', desc: t.projects.openVision, href: 'https://vision.juanlarraya.com.ar', image: '/images/projects/OpenVision Demo.png' },
    { name: 'Votación Barrial', tag: 'Web', desc: t.projects.votacion, href: 'https://votacion.juanlarraya.com.ar', image: '/images/projects/votacion-barrial.png' },
    { name: 'CentralMap', tag: 'Web', desc: t.projects.centralMap, href: 'https://centralmap.juanlarraya.com.ar', image: '/images/projects/central_map.png' },
    { name: 'TPP CubeSat', tag: 'Hardware · Embebido', desc: t.projects.tpp, href: 'https://github.com/juan-LARRAYA/TPP', image: '/images/projects/TPP Photo 1.png' },
  ];

  return (
    <section id="proyectos" className="col" style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>
      <h2 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '1.5rem' }}>{t.projects.heading.replace('.', '')}</h2>
      <ul style={{ listStyle: 'none', borderBottom: '1px solid var(--border-color)' }}>
        {items.map((p, i) => {
          const external = Boolean(p.href?.startsWith('http'));
          return (
            <motion.li
              key={p.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.05, ease: 'easeOut' }}
            >
              <a
                className="proj-row"
                href={p.href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                onMouseEnter={(e) => { mx.set(e.clientX + 28); my.set(e.clientY - 90); x.jump(e.clientX + 28); y.jump(e.clientY - 90); setHover(i); }}
                onMouseLeave={() => setHover(null)}
              >
                <span className="proj-name">{p.name}</span>
                <span className="proj-tag muted">{p.tag}</span>
                <span className="proj-desc muted">{p.desc}</span>
              </a>
            </motion.li>
          );
        })}
      </ul>

      {/* vista previa que sigue al cursor */}
      <AnimatePresence>
        {hover !== null && (
          <motion.div
            key="preview"
            aria-hidden="true"
            className="proj-preview"
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18 }}
          >
            <Image src={items[hover].image} alt="" fill sizes="280px" style={{ objectFit: 'cover', objectPosition: 'top' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
