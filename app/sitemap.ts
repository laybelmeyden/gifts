import { siteUrl } from '@app/site-url';
import { routes } from '@contracts/routes';
import { INDEXABLE_PATHS } from '@contracts/seo';
import type { MetadataRoute } from 'next';

const CHANGE_FREQUENCY = {
  [routes.home]: 'weekly',
  [routes.rules]: 'yearly',
  [routes.signUp]: 'monthly',
} as const;

const PRIORITY = {
  [routes.home]: 1,
  [routes.rules]: 0.4,
  [routes.signUp]: 0.8,
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  return INDEXABLE_PATHS.map((path) => ({
    url: path === routes.home ? origin : `${origin}${path}`,
    changeFrequency: CHANGE_FREQUENCY[path],
    priority: PRIORITY[path],
  }));
}
