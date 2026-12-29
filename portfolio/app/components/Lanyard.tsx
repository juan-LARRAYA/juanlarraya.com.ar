'use client';

import { useEffect, useRef } from 'react';
import { useLang } from '@/lib/i18n/LangContext';

type P = { x: number; y: number; px: number; py: number; pin?: boolean };
type C = { a: P; b: P; len: number };

const N = 12; // segmentos de la cinta
const TEXT = 'JUAN CRUZ LARRAYA  ·  ';
const CARD = '#E2B54A';

export default function Lanyard({ compact = false }: { compact?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useLang();
  const tagline = useRef(t.hero.tagline);
  tagline.current = t.hero.tagline;

  useEffect(() => {
    const wrapEl = wrap.current!;
    const canvas = cv.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const logo = new Image();
    logo.src = '/images/logo-final-256.webp';

    let W = 0, H = 0, dpr = 1;
    let strapLen = 0, cw = 0, ch = 0, dropH = 0, homeX = 0;
    let strap: P[] = [], card: P[] = [], cons: C[] = [];
    let anchor: P = { x: 0, y: 0, px: 0, py: 0, pin: true };
    let dropT = 0;
    let drag: { dx: number; dy: number } | null = null;
    let ptr = { x: 0, y: 0 };
    let visible = true, raf = 0, last = performance.now(), acc = 0;
    let colors = { bg: '#000', fg: '#fff', muted: '#666', border: '#333', card: '#0a0a0a', accent: '#E2B54A' };
    let colorTick = 0;
    let fontFam = 'ui-monospace, monospace';

    const mk = (x: number, y: number, pin = false): P => ({ x, y, px: x, py: y, pin });
    const link = (a: P, b: P) => cons.push({ a, b, len: Math.hypot(a.x - b.x, a.y - b.y) });

    function readColors() {
      fontFam = getComputedStyle(document.body).fontFamily || fontFam;
      const cs = getComputedStyle(document.documentElement);
      const g = (v: string, d: string) => cs.getPropertyValue(v).trim() || d;
      colors = {
        bg: g('--bg-dark', '#000'), fg: g('--text-primary', '#fff'), muted: g('--accent-muted', '#666'),
        border: g('--border-color', '#333'), card: g('--bg-medium', '#0a0a0a'), accent: g('--accent-amber', '#E2B54A'),
      };
    }

    function step() {
      const pts = [...strap, ...card];
      for (const p of pts) {
        if (p.pin) continue;
        const vx = (p.x - p.px) * 0.992, vy = (p.y - p.py) * 0.992;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + 0.55;
      }
      if (drag) {
        const mx = (card[0].x + card[2].x) / 2, my = (card[0].y + card[2].y) / 2;
        const ddx = (ptr.x - drag.dx - mx) * 0.3, ddy = (ptr.y - drag.dy - my) * 0.3;
        for (const p of card) { p.x += ddx; p.y += ddy; }
      }
      // paredes: la credencial nunca sale del lienzo (ni arrastrándola)
      const wall = () => {
        for (const p of card) { p.x = Math.min(W - 6, Math.max(6, p.x)); p.y = Math.min(H - 6, p.y); }
        for (const p of strap) if (!p.pin) { p.x = Math.min(W - 6, Math.max(6, p.x)); }
      };
      for (let it = 0; it < 14; it++) {
        wall();
        for (const c of cons) {
          const dx = c.b.x - c.a.x, dy = c.b.y - c.a.y;
          const d = Math.hypot(dx, dy) || 0.0001, diff = (d - c.len) / d;
          const wa = c.a.pin ? 0 : 1, wb = c.b.pin ? 0 : 1, ws = wa + wb;
          if (!ws) continue;
          c.a.x += dx * diff * (wa / ws); c.a.y += dy * diff * (wa / ws);
          c.b.x -= dx * diff * (wb / ws); c.b.y -= dy * diff * (wb / ws);
        }
      }
    }

    function build() {
      const r = wrapEl.getBoundingClientRect();
      if (r.width < 40) return;
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      cw = compact ? 190 : Math.min(250, W * 0.62); ch = cw * 1.45;
      strapLen = compact ? 250 : Math.max(110, H - ch - 70);
      dropH = strapLen + ch + 80;
      const seg = strapLen / N, cx = compact ? W - Math.min(190, W * 0.15) : W / 2, off = reduce ? 0 : -dropH;
      homeX = cx;
      cons = [];
      anchor = mk(cx, off, true);
      strap = [anchor];
      for (let i = 1; i <= N; i++) strap.push(mk(cx + (reduce ? 0 : Math.sin(i) * 3), off + i * seg));
      for (let i = 0; i < N; i++) link(strap[i], strap[i + 1]);
      const top = off + strapLen + 14;
      card = [mk(cx - cw / 2, top), mk(cx + cw / 2, top), mk(cx + cw / 2, top + ch), mk(cx - cw / 2, top + ch)];
      link(card[0], card[1]); link(card[1], card[2]); link(card[2], card[3]); link(card[3], card[0]);
      link(card[0], card[2]); link(card[1], card[3]);
      link(strap[N], card[0]); link(strap[N], card[1]);
      dropT = 0;
      if (reduce) { for (let k = 0; k < 400; k++) step(); }
    }

    function moveAnchor(dt: number) {
      if (reduce) return;
      dropT = Math.min(dropT + dt, 1.25);
      const u = dropT / 1.25;
      // baja con rebote (easeOutBack) y un latigazo lateral
      const c1 = 1.9, c3 = c1 + 1;
      const e = 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      anchor.y = -dropH * (1 - e);
      anchor.x = homeX + Math.sin(u * 7) * 70 * (1 - u);
    }

    function wrapText(txt: string, x: number, y: number, maxW: number, lh: number) {
      let line = '';
      for (const w of txt.split(' ')) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test;
      }
      if (line) ctx.fillText(line, x, y);
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const pts = strap;
      const FF = fontFam;
      // cinta oscura
      ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 26;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1;
      for (const off of [-10, 10]) {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
          const ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
          const x = pts[i].x + Math.cos(ang) * off, y = pts[i].y + Math.sin(ang) * off;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      // texto a lo largo de la cinta
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      ctx.fillStyle = '#7a7a7a'; ctx.font = '600 11px ' + FF;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const total = cum[cum.length - 1];
      let s = 10, ci = 0, seg = 0;
      while (s < total - 6) {
        const chr = TEXT[ci % TEXT.length]; ci++;
        const adv = ctx.measureText(chr).width + 2.2;
        const mid = s + adv / 2;
        while (seg < cum.length - 2 && cum[seg + 1] < mid) seg++;
        const a = pts[seg], b = pts[seg + 1], l = cum[seg + 1] - cum[seg] || 1, k = (mid - cum[seg]) / l;
        ctx.save();
        ctx.translate(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
        ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2);
        ctx.fillText(chr, 0, 0);
        ctx.restore();
        s += adv;
      }
      // mosquetón metálico
      const clip = pts[N], prev = pts[N - 1];
      const ca = Math.atan2(clip.y - prev.y, clip.x - prev.x) - Math.PI / 2;
      ctx.save(); ctx.translate(clip.x, clip.y); ctx.rotate(ca);
      ctx.fillStyle = '#2b2b2b'; ctx.fillRect(-13, -6, 26, 10);
      ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-7, -2, 14, 26, 7); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(card[0].x + cw * 0.5, card[0].y + 8); ctx.lineTo(clip.x, clip.y + 14); ctx.stroke();
      // tarjeta: espacio local con transformación afín
      const ax = (card[1].x - card[0].x) / cw, ay = (card[1].y - card[0].y) / cw;
      const bx = (card[3].x - card[0].x) / ch, by = (card[3].y - card[0].y) / ch;
      ctx.setTransform(dpr * ax, dpr * ay, dpr * bx, dpr * by, dpr * card[0].x, dpr * card[0].y);
      const R = cw * 0.07;
      ctx.fillStyle = CARD; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, R); ctx.fill();
      ctx.save(); ctx.clip();
      // brillo diagonal que se mueve con la inclinación
      const tilt = Math.atan2(ay, ax);
      const c = 0.5 + tilt * 1.6 + (card[0].x - W / 2) / W * 0.6;
      const g = ctx.createLinearGradient(0, ch * 0.2, cw, ch * 0.8);
      const cl = (v: number) => Math.min(1, Math.max(0, v));
      g.addColorStop(cl(c - 0.28), 'rgba(255,255,255,0)');
      g.addColorStop(cl(c), 'rgba(255,255,255,0.42)');
      g.addColorStop(cl(c + 0.28), 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      // marco de datos
      const pad = cw * 0.08, ink = '#0b0b0b';
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1;
      const hy = ch * 0.17, ty = ch * 0.74, by2 = ch * 0.86;
      ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(cw, hy); ctx.moveTo(cw * 0.78, 0); ctx.lineTo(cw * 0.78, hy);
      ctx.moveTo(0, ty); ctx.lineTo(cw, ty); ctx.moveTo(0, by2); ctx.lineTo(cw, by2); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(cw / 2, hy * 0.28, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = ink; ctx.font = '700 ' + Math.round(cw * 0.065) + 'px ' + FF;
      ctx.fillText('JCL', pad, hy * 0.78);
      if (logo.complete && logo.naturalWidth) {
        const bs = hy * 0.62; ctx.save(); ctx.beginPath(); ctx.roundRect(cw * 0.78 + (cw * 0.22 - bs) / 2, (hy - bs) / 2 + 3, bs, bs, 4); ctx.clip();
        ctx.drawImage(logo, cw * 0.78 + (cw * 0.22 - bs) / 2, (hy - bs) / 2 + 3, bs, bs); ctx.restore();
      }
      ctx.fillStyle = ink; ctx.font = '600 ' + Math.round(cw * 0.135) + 'px ' + FF;
      ctx.fillText('Juan Cruz', pad, ch * 0.5); ctx.fillText('Larraya', pad, ch * 0.5 + cw * 0.16);
      ctx.font = '500 ' + Math.max(9, Math.round(cw * 0.05)) + 'px ' + FF;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillText('FIUBA', pad, (ty + by2) / 2 + 4);
      ctx.fillText('JUANLARRAYA.COM.AR', pad, (by2 + ch) / 2 + 4);
      ctx.restore();
      ctx.strokeStyle = drag ? '#fff' : 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, R); ctx.stroke();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || W < 40 || card.length < 4) { last = now; return; }
      const dt = Math.min((now - last) / 1000, 0.05); last = now; acc += dt;
      if (++colorTick % 30 === 1) readColors();
      while (acc >= 1 / 60) { moveAnchor(1 / 60); step(); acc -= 1 / 60; }
      draw();
    }

    // interacción: arrastrar la tarjeta
    const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: Math.min(W, Math.max(0, e.clientX - r.left)), y: Math.min(H, Math.max(0, e.clientY - r.top)) }; };
    const overCard = (p: { x: number; y: number }) => {
      const mx = (card[0].x + card[2].x) / 2, my = (card[0].y + card[2].y) / 2;
      return Math.abs(p.x - mx) < cw / 2 + 6 && Math.abs(p.y - my) < ch / 2 + 6;
    };
    const target: EventTarget = compact ? window : canvas;
    let justDragged = 0;
    const down = (e: Event) => {
      const pe = e as PointerEvent;
      if (!visible || card.length < 4) return;
      const p = local(pe); if (!overCard(p)) return;
      const mx = (card[0].x + card[2].x) / 2, my = (card[0].y + card[2].y) / 2;
      drag = { dx: p.x - mx, dy: p.y - my }; ptr = p;
      if (!compact) canvas.setPointerCapture(pe.pointerId);
      document.documentElement.style.cursor = 'grabbing'; document.body.style.userSelect = 'none';
      pe.preventDefault();
    };
    const move = (e: Event) => {
      const p = local(e as PointerEvent); ptr = p;
      if (!drag) document.documentElement.style.cursor = visible && card.length > 3 && overCard(p) ? 'grab' : '';
    };
    const up = () => {
      if (drag) justDragged = performance.now();
      drag = null; document.documentElement.style.cursor = ''; document.body.style.userSelect = '';
    };
    // soltar la tarjeta encima del botón no debe disparar su enlace
    const swallowClick = (e: Event) => { if (performance.now() - justDragged < 250) { e.preventDefault(); e.stopPropagation(); } };
    target.addEventListener('pointerdown', down);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
    window.addEventListener('click', swallowClick, true);

    build(); readColors();
    const ro = new ResizeObserver(() => { const r = wrapEl.getBoundingClientRect(); if (Math.abs(r.width - W) > 1) build(); });
    ro.observe(wrapEl);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(wrapEl);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      target.removeEventListener('pointerdown', down); target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up);
      window.removeEventListener('click', swallowClick, true);
      document.documentElement.style.cursor = ''; document.body.style.userSelect = '';
    };
  }, []);

  return (
    <div ref={wrap} style={{ position: 'relative', width: '100%', height: compact ? '100%' : 'min(720px, 92vh)', minHeight: compact ? 0 : 560 }}>
      <canvas ref={cv} style={{ display: 'block', touchAction: 'pan-y', pointerEvents: compact ? 'none' : 'auto' }} aria-hidden="true" />
    </div>
  );
}
