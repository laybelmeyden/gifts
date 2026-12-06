import { routes } from './routes';

export const INDEXABLE_PATHS = [routes.home, routes.rules, routes.signUp] as const;

export const ROBOTS_DISALLOW = ['/api/', routes.admin, routes.adminVideo, '/u/'] as const;

export const noIndexRobots = { index: false, follow: false } as const;

export const YANDEX_VERIFICATION = '9e7743ebf5354992';
