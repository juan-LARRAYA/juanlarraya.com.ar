import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/cv', '/tools', '/tools/pid'].map((ruta) => ({ url: `https://www.juanlarraya.com.ar${ruta}` }));
}
