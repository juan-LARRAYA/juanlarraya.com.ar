import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Simulador PID online — Juan Cruz Larraya',
  description: 'Ajustá Kp, Ki y Kd y mirá la respuesta del lazo de control en tiempo real, con las formas de Rockwell y Siemens. Gratis y en el navegador.',
};

export default function PidLayout({ children }: { children: React.ReactNode }) {
  return children;
}
