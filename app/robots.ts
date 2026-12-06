import { siteUrl } from '@app/site-url';
import { ROBOTS_DISALLOW } from '@contracts/seo';
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const origin = siteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [...ROBOTS_DISALLOW],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: new URL(origin).host,
  };
}
