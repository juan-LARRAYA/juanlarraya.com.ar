'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '@/lib/i18n/LangContext';

export default function Projects() {
  const { t } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const state = useRef({ tx: 0, ty: 0, x: 0, y: 0, shown: false, raf: 0, active: -1 });

  const items = [
    { name: 'Servicios Web', tag: 'Linux · Widget', desc: t.projects.serviciosWeb, thumb: 'servicios-web' },
    { name: 'Omarchy Docker', tag: 'Linux · Widget', desc: t.projects.omarchyDocker, href: 'https://github.com/juan-LARRAYA/omarchy-docker', thumb: 'omarchy-docker' },
    { name: 'BT Parking', tag: 'Mobile · Bluetooth', desc: t.projects.btParking, href: 'https://github.com/juan-LARRAYA/bt-parking', thumb: 'bt-parking' },
    { name: 'Binexa', tag: 'Web', desc: t.projects.binexa, href: 'https://binexa.juanlarraya.com.ar', thumb: 'binexa' },
    { name: 'Linda', tag: 'Web3 · Mobile', desc: t.projects.linda, href: 'https://github.com/OwnerOfJK/linda', thumb: 'linda' },
    { name: 'openVision', tag: 'IA · Computer Vision', desc: t.projects.openVision, href: 'https://vision.juanlarraya.com.ar', thumb: 'openvision' },
    { name: 'Votación Barrial', tag: 'Web', desc: t.projects.votacion, href: 'https://votacion.juanlarraya.com.ar', thumb: 'votacion' },
    { name: 'CentralMap', tag: 'Web', desc: t.projects.centralMap, href: 'https://centralmap.juanlarraya.com.ar', thumb: 'centralmap' },
    { name: 'TPP CubeSat', tag: 'Hardware · Embebido', desc: t.projects.tpp, href: 'https://github.com/juan-LARRAYA/TPP', thumb: 'tpp' },
  ];

  // La vista previa sigue al cursor con una interpolación corta (sin springs) y
  // todas las miniaturas ya están cargadas en el DOM: mostrarlas es solo cambiar opacidad.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const s = state.current;
    const tick = () => {
      s.x += (s.tx - s.x) * 0.38; s.y += (s.ty - s.y) * 0.38;
      if (box.current) box.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      if (Math.abs(s.tx - s.x) > 0.3 || Math.abs(s.ty - s.y) > 0.3) s.raf = requestAnimationFrame(tick); else s.raf = 0;
    };
    const move = (e: MouseEvent) => {
      s.tx = e.clientX + 28; s.ty = e.clientY - 90;
      if (!s.shown) { s.x = s.tx; s.y = s.ty; }
      if (!s.raf) s.raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(s.raf); };
  }, []);

  function show(i: number, e: React.MouseEvent) {
    const s = state.current;
    s.tx = s.x = e.clientX + 28; s.ty = s.y = e.clientY - 90;
    if (box.current) { box.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`; box.current.style.opacity = '1'; }
    imgs.current.forEach((el, k) => { if (el) el.style.opacity = k === i ? '1' : '0'; });
    s.shown = true; s.active = i;
  }
  function hide() {
    state.current.shown = false;
    if (box.current) box.current.style.opacity = '0';
  }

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
                onMouseEnter={(e) => show(i, e)}
                onMouseLeave={hide}
              >
                <span className="proj-name">{p.name}</span>
                <span className="proj-tag muted">{p.tag}</span>
                <span className="proj-desc muted">{p.desc}</span>
              </a>
            </motion.li>
          );
        })}
      </ul>

      {/* vista previa: miniaturas livianas, precargadas */}
      <div ref={box} aria-hidden="true" className="proj-preview">
        {items.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.thumb}
            ref={(el) => { imgs.current[i] = el; }}
            src={`/images/projects/thumbs/${p.thumb}.webp`}
            alt=""
            width={280}
            height={175}
            decoding="async"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: 0 }}
          />
        ))}
      </div>
    </section>
  );
}
