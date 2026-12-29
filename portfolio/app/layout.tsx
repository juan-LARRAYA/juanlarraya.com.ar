import type { Metadata } from "next";
import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import { LangProvider } from "@/lib/i18n/LangContext";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/favicon/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon.ico', sizes: 'any' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/favicon/apple-touch-icon.png',
    other: [
      { rel: 'manifest', url: '/favicon/site.webmanifest' },
    ],
  },
  title: "Juan Cruz Larraya — Ingeniero electrónico, automatización e IIoT",
  description: "Ingeniero electrónico (FIUBA) de Buenos Aires. Automatización industrial, IIoT, hardware, firmware y desarrollo web. Proyectos y CV.",
  authors: [{ name: "Juan Cruz Larraya", url: "https://www.juanlarraya.com.ar" }],
  metadataBase: new URL("https://www.juanlarraya.com.ar"),
  // «./» se resuelve contra la ruta de cada página. El título y la descripción sociales salen de los de la página.
  alternates: { canonical: "./" },
  openGraph: { type: "website", url: "./", siteName: "Juan Cruz Larraya", locale: "es_AR", alternateLocale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`antialiased ${mono.variable} ${sans.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var o=localStorage.getItem('theme-override');var t=o||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);})();` }} />
        <LangProvider>
          {children}
        </LangProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
