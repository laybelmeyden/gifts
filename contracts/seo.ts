import { routes } from './routes';

export const INDEXABLE_PATHS = [routes.home, routes.rules, routes.signUp] as const;

export const ROBOTS_DISALLOW = ['/api/', routes.admin, routes.adminVideo, '/u/'] as const;

export const noIndexRobots = { index: false, follow: false } as const;
