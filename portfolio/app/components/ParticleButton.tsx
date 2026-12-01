'use client';

import { useEffect, useRef } from 'react';

const MAX_CELLS = 18000; // tope de celdas muestreadas: menos partículas = más fluido
const MAX_ACTIVE = 4500; // tope de partículas moviéndose a la vez

function parseColor(ctx: CanvasRenderingContext2D, css: string): [number, number, number] {
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const x = c.getContext('2d')!;
  x.fillStyle = css; x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  void ctx;
  return [d[0], d[1], d[2]];
}

/**
 * Botón grande con disolución por partículas: al pasar el cursor, los píxeles
 * de la zona se dispersan como arena y vuelven a su lugar.
 */
export default function ParticleButton({ label, href, ariaLabel }: { label: string; href: string; ariaLabel: string }) {
  const wrap = useRef<HTMLAnchorElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapEl = wrap.current!;
    const canvas = cv.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, CELL = 3, R = 95;
    let base: HTMLCanvasElement | null = null;
    let hx = new Float32Array(0), hy = hx, px = hx, py = hx, vx = hx, vy = hx;
    let isP = new Uint8Array(0), inList = new Uint8Array(0);
    let list: number[] = [];
    let fg = '#fff';
    let raf = 0, visible = true, dead = false;
    const mouse = { x: -999, y: -999, on: false };
    let lastX = -999, lastY = -999;
    let sweepStart = -1, sweepOn = !reduce;

    async function build() {
      const r = wrapEl.getBoundingClientRect();
      W = Math.floor(r.width);
      if (W < 40) return; // oculto o sin layout todavía
      R = W < 500 ? 62 : 95;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const body = getComputedStyle(document.body);
      const root = getComputedStyle(document.documentElement);
      const fam = (body.getPropertyValue('--font-sans').trim() || 'Arial') + ', Arial, sans-serif';
      try { await document.fonts.load('600 40px ' + fam); } catch { /* sigue con la fuente de respaldo */ }
      if (dead) return;
      fg = root.getPropertyValue('--text-primary').trim() || '#fff';
      const bg = root.getPropertyValue('--bg-dark').trim() || '#000';

      // tamaño del texto para que ocupe ~86% del ancho
      const probe = document.createElement('canvas').getContext('2d')!;
      probe.font = '600 100px ' + fam; (probe as unknown as { letterSpacing: string }).letterSpacing = '-3px';
      const tw = probe.measureText(label).width;
      const fs = Math.min((W * 0.86) / (tw / 100), 150);
      H = Math.round(fs * 2.25);

      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      wrapEl.style.height = H + 'px';

      base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height;
      const b = base.getContext('2d')!;
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.fillStyle = fg; b.beginPath(); b.roundRect(0, 0, W, H, 6); b.fill();
      b.fillStyle = bg; b.font = '600 ' + fs + 'px ' + fam; b.textAlign = 'center'; b.textBaseline = 'middle';
      (b as unknown as { letterSpacing: string }).letterSpacing = -(fs * 0.03) + 'px';
      b.fillText(label, W / 2, H / 2 + fs * 0.04);

      CELL = Math.max(3, Math.ceil(Math.sqrt((W * H) / MAX_CELLS)));
      // muestreo: cada celda "encendida" es una partícula
      cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
      const n = cols * rows;
      hx = new Float32Array(n); hy = new Float32Array(n); px = new Float32Array(n); py = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n); isP = new Uint8Array(n); inList = new Uint8Array(n); list = [];
      const data = b.getImageData(0, 0, base.width, base.height).data;
      const [fr, fgc, fb] = parseColor(ctx, fg);
      const fgLum = 0.3 * fr + 0.59 * fgc + 0.11 * fb;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        hx[k] = px[k] = i * CELL; hy[k] = py[k] = j * CELL;
        const sx = Math.min(base.width - 1, Math.round((i * CELL + CELL / 2) * dpr));
        const sy = Math.min(base.height - 1, Math.round((j * CELL + CELL / 2) * dpr));
        const o = (sy * base.width + sx) * 4;
        if (data[o + 3] > 220 && Math.abs(0.3 * data[o] + 0.59 * data[o + 1] + 0.11 * data[o + 2] - fgLum) < 45) isP[k] = 1;
      }
      draw();
    }

    function activate(k: number) { if (!inList[k] && list.length < MAX_ACTIVE) { inList[k] = 1; list.push(k); } }

    function kick(mx: number, my: number) {
      const c0 = Math.max(0, Math.floor((mx - R) / CELL)), c1 = Math.min(cols - 1, Math.floor((mx + R) / CELL));
      const r0 = Math.max(0, Math.floor((my - R) / CELL)), r1 = Math.min(rows - 1, Math.floor((my + R) / CELL));
      for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
        const k = j * cols + i;
        if (!isP[k]) continue;
        const dx = px[k] - mx, dy = py[k] - my, d = Math.hypot(dx, dy);
        if (d > R) continue;
        const f = Math.pow(1 - d / R, 1.4);
        if (Math.random() > f * 1.1 + 0.08) continue;
        activate(k);
        if (!inList[k]) continue;
        const nx = dx / (d || 1), ny = dy / (d || 1), rnd = 0.4 + Math.random();
        vx[k] += nx * f * 6 * rnd + (Math.random() - 0.5) * f * 3;
        vy[k] += ny * f * 4 * rnd + (Math.random() - 0.5) * f * 9;
      }
    }

    function update() {
      let w = 0;
      for (let n = 0; n < list.length; n++) {
        const k = list[n];
        vx[k] = vx[k] * 0.86 + (hx[k] - px[k]) * 0.016;
        vy[k] = vy[k] * 0.86 + (hy[k] - py[k]) * 0.016;
        px[k] += vx[k]; py[k] += vy[k];
        if (Math.abs(hx[k] - px[k]) < 0.3 && Math.abs(hy[k] - py[k]) < 0.3 && Math.abs(vx[k]) + Math.abs(vy[k]) < 0.05) {
          px[k] = hx[k]; py[k] = hy[k]; vx[k] = vy[k] = 0; inList[k] = 0;
        } else list[w++] = k;
      }
      list.length = w;
    }

    function draw() {
      if (!base) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      if (!list.length) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      for (const k of list) ctx.rect(hx[k] - 0.3, hy[k] - 0.3, CELL + 0.6, CELL + 0.6);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = fg;
      ctx.beginPath();
      for (const k of list) ctx.rect(px[k], py[k], CELL, CELL);
      ctx.fill();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || !base || document.hidden) return;
      let m = mouse;
      if (sweepOn) {
        if (sweepStart < 0) sweepStart = now + 700;
        const t = (now - sweepStart) / 1900;
        if (t >= 0 && t <= 1) {
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          m = { x: -R + (W + 2 * R) * e, y: H * (0.5 + 0.22 * Math.sin(t * 9)), on: true };
        } else if (t > 1) sweepOn = false;
      }
      if (m.on) {
        if (lastX < -900) { lastX = m.x; lastY = m.y; }
        const dist = Math.hypot(m.x - lastX, m.y - lastY), steps = Math.min(8, Math.max(1, Math.ceil(dist / (R * 0.45))));
        for (let n = 1; n <= steps; n++) kick(lastX + ((m.x - lastX) * n) / steps, lastY + ((m.y - lastY) * n) / steps);
        lastX = m.x; lastY = m.y;
      } else { lastX = -999; }
      if (list.length || m.on) { update(); draw(); }
    }

    const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const move = (e: PointerEvent) => { sweepOn = false; const p = local(e); mouse.x = p.x; mouse.y = p.y; mouse.on = true; };
    const leave = () => { mouse.on = false; };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);

    build();
    const ro = new ResizeObserver(() => { const r = wrapEl.getBoundingClientRect(); if (Math.abs(r.width - W) > 1) build(); });
    ro.observe(wrapEl);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(wrapEl);
    const mo = new MutationObserver(() => build());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    raf = requestAnimationFrame(frame);

    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointerleave', leave); canvas.removeEventListener('pointercancel', leave);
    };
  }, [label]);

  return (
    <a ref={wrap} href={href} aria-label={ariaLabel} style={{ display: 'block', width: '100%', minHeight: 90, cursor: 'pointer' }}>
      <h1 className="sr-only">{label}</h1>
      <canvas ref={cv} style={{ display: 'block', touchAction: 'pan-y' }} aria-hidden="true" />
    </a>
  );
}
