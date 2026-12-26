'use client';

import { createElement, useEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n/LangContext';

interface BoardViewerProps {
  model: string;
  poster: string;
  name: string;
  width: number;
  height: number;
}

type Status = 'photo' | 'loading' | 'ready' | 'error';

// La foto se ve siempre; el visor (three.js + modelo) se descarga recién al pedirlo.
export default function BoardViewer({ model, poster, name, width, height }: BoardViewerProps) {
  const { t } = useLang();
  const viewerRef = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>('photo');
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);

  async function open() {
    setStatus('loading');
    setProgress(0);
    try {
      const { ModelViewerElement } = await import('@google/model-viewer');
      // El decodificador meshopt ya viene en el bundle; la URL sólo lo activa, así que alcanza un script vacío.
      ModelViewerElement.meshoptDecoderLocation = 'data:text/javascript,';
      setMounted(true);
    } catch {
      setStatus('error');
    }
  }

  function close() {
    setMounted(false);
    setStatus('photo');
  }

  useEffect(() => {
    const el = viewerRef.current;
    if (!mounted || !el) return;
    const onProgress = (e: Event) =>
      setProgress((e as CustomEvent<{ totalProgress: number }>).detail.totalProgress);
    const onLoad = () => setStatus('ready');
    const onError = () => {
      setMounted(false);
      setStatus('error');
    };
    el.addEventListener('progress', onProgress);
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    // El src se asigna después de escuchar, para no perder el evento si el modelo está en caché.
    el.setAttribute('src', model);
    return () => {
      el.removeEventListener('progress', onProgress);
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [mounted, model]);

  const labels = t.projects.viewer;

  return (
    <div className={status === 'ready' ? 'board-viewer is-3d' : 'board-viewer'}>
      {status !== 'ready' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt={name} width={width} height={height} loading="lazy" decoding="async" />
      )}
      {mounted &&
        createElement('model-viewer', {
          ref: viewerRef,
          alt: `${name} — ${labels.alt}`,
          'camera-controls': '',
          'touch-action': 'pan-y',
          'camera-orbit': '-25deg 42deg 88%',
          'min-camera-orbit': 'auto 0deg 25%',
          'max-camera-orbit': 'auto 180deg 160%',
          'environment-image': 'legacy',
          'shadow-intensity': '0',
          'tone-mapping': 'none',
          'interaction-prompt': 'none',
        })}
      {status === 'ready' && <span className="board-viewer-hint">{labels.hint}</span>}
      <button
        type="button"
        className="proj-audio-btn"
        onClick={status === 'ready' ? close : open}
        disabled={status === 'loading'}
        aria-live="polite"
      >
        {status === 'photo' && labels.open}
        {status === 'loading' && `${labels.loading} ${Math.round(progress * 100)}%`}
        {status === 'ready' && labels.close}
        {status === 'error' && labels.error}
      </button>
    </div>
  );
}
