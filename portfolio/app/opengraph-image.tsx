import { ImageResponse } from 'next/og';

export const alt = 'Juan Cruz Larraya — Ingeniero electrónico';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#000', color: '#fff' }}>
        <div style={{ fontSize: 100, letterSpacing: -4 }}>Juan Cruz Larraya</div>
        <div style={{ fontSize: 38, marginTop: 24, color: '#E2B54A' }}>Ingeniero electrónico · Automatización e IIoT</div>
        <div style={{ fontSize: 28, marginTop: 90, color: '#888' }}>juanlarraya.com.ar</div>
      </div>
    ),
    size,
  );
}
