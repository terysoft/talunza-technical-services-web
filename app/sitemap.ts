import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://talunza.co.zw/technical';
  const paths = ['', '/electrical', '/solar', '/solar/assessment', '/solar/guide', '/connectivity', '/connectivity/infrastructure', '/computers-software', '/incubators', '/incubators/request', '/security', '/catalogue'];
  return paths.map((path, index) => ({
    url: `${base}${path}/`,
    changeFrequency: index === 0 ? 'weekly' : 'monthly',
    priority: index === 0 ? 0.9 : 0.8,
  }));
}
