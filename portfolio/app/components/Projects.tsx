'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '@/lib/i18n/LangContext';
import BoardViewer from './BoardViewer';

interface ProjectItem {
  name: string;
  year: string;
  tag: string;
  desc: string;
  href: string;
  image: string;
  width: number;
  height: number;
  video?: string;
  model?: string;
  frame?: 'wide' | 'video' | 'mobile';
  imgPosition?: string;
}

function LazyAutoVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (el.preload === 'none') el.preload = 'metadata';
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: '150px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function toggleMute(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const el = ref.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    if (!next) el.play().catch(() => {});
  }

  return (
    <div className="proj-video-wrap">
      <video
        ref={ref}
        src={src}
        poster={poster}
        loop
        muted={muted}
        playsInline
        preload="none"
        aria-label={label}
      />
      <button
        type="button"
        className="proj-audio-btn"
        onClick={toggleMute}
        aria-label={muted ? 'Activar audio' : 'Silenciar audio'}
        aria-pressed={!muted}
      >
        {muted ? 'audio off' : 'audio on'}
      </button>
    </div>
  );
}

export default function Projects() {
  const { t } = useLang();

  const items: ProjectItem[] = [
    {
      name: '1U CubeSat EPS',
      year: '2025',
      tag: 'Hardware · STM32 · PCB',
      desc: t.projects.tpp,
      href: 'https://github.com/juan-LARRAYA/TPP',
      image: '/images/projects/tpp-opt.webp?v=3',
      model: '/models/cubesat-eps.glb',
      width: 1082,
      height: 765,
      frame: 'wide',
      imgPosition: 'center',
    },
    {
      name: 'Gemini Voice',
      year: '2026',
      tag: 'AI · Linux · Voice & Vision',
      desc: t.projects.geminiVoice,
      href: 'https://github.com/juan-LARRAYA/omarchy-gemini-voice',
      image: '/images/projects/gemini-voice-opt.webp?v=3',
      width: 1280,
      height: 720,
      video: '/videos/projects/gemini-voice-demo.mp4?v=2',
      frame: 'video',
      imgPosition: 'center',
    },
    {
      name: 'Linda',
      year: '2025',
      tag: 'ETHGlobal 2nd · Web3 · Mobile',
      desc: t.projects.linda,
      href: 'https://github.com/OwnerOfJK/linda',
      image: '/images/projects/linda-opt.webp?v=3',
      width: 832,
      height: 1480,
      frame: 'mobile',
      imgPosition: 'center',
    },
    {
      name: 'Robo-Mate',
      year: '2025',
      tag: 'Robotics · ESP32 · Vision',
      desc: t.projects.roboMate,
      href: 'https://github.com/juan-LARRAYA/robo-mate',
      image: '/images/projects/robo-mate.webp?v=3',
      width: 1344,
      height: 756,
      frame: 'wide',
      imgPosition: 'center',
    },
    {
      name: 'SenseLora 4G Gateway',
      year: '2025',
      tag: 'Embedded · STM32 · LoRa / 4G',
      desc: t.projects.senseLora,
      href: 'https://github.com/juan-LARRAYA/SenseLora-4G-Gateway',
      image: '/images/projects/senselora-hd.webp?v=3',
      width: 2148,
      height: 1342,
      frame: 'wide',
      imgPosition: 'center',
    },
    {
      name: 'Votación Barrial',
      year: '2024',
      tag: 'Web · Blockchain · NFC',
      desc: t.projects.votacion,
      href: 'https://votacion.juanlarraya.com.ar',
      image: '/images/projects/votacion-opt.webp?v=3',
      width: 2940,
      height: 1860,
      frame: 'wide',
      imgPosition: 'top',
    },
    {
      name: 'CentralMap',
      year: '2024',
      tag: 'Web',
      desc: t.projects.centralMap,
      href: 'https://centralmap.juanlarraya.com.ar',
      image: '/images/projects/centralmap-opt.webp?v=3',
      width: 2102,
      height: 1832,
      frame: 'wide',
      imgPosition: 'top',
    },
  ];

  return (
    <section id="proyectos" className="col" style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>
      <h2 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '2rem' }}>
        {t.projects.heading.replace('.', '')}
      </h2>

      <ul className="proj-showcase-list">
        {items.map((p) => {
          const external = Boolean(p.href?.startsWith('http'));
          return (
            <motion.li
              key={p.name}
              className="proj-showcase-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <a
                className="proj-showcase-link"
                href={p.href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                <div className="proj-showcase-header">
                  <div className="proj-showcase-title-row">
                    <span className="proj-name">{p.name}</span>
                    <span className="proj-tag muted">{p.tag}</span>
                  </div>
                  <p className="proj-showcase-meta">
                    <span className="muted">{p.year} — </span>
                    <span>{p.desc}</span>
                  </p>
                </div>

                {!p.model && <div className={`proj-media-frame proj-media-${p.frame || 'wide'}`}>
                  {p.video ? (
                    <LazyAutoVideo src={p.video} poster={p.image} label={p.name} />
                  ) : p.frame === 'mobile' ? (
                    <div className="proj-mobile-shell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        width={p.width}
                        height={p.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name}
                      width={p.width}
                      height={p.height}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: p.imgPosition || 'center' }}
                    />
                  )}
                </div>}
              </a>
              {/* Fuera del enlace: girar la placa no debe navegar a GitHub */}
              {p.model && (
                <div className={`proj-media-frame proj-media-${p.frame || 'wide'}`}>
                  <BoardViewer model={p.model} poster={p.image} name={p.name} width={p.width} height={p.height} />
                </div>
              )}
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
