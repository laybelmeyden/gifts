import { t } from '@contracts/i18n';
import { YANDEX_VERIFICATION } from '@contracts/seo';
import type { SessionUser } from '@contracts/user';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AppProviders } from '../providers';
import { siteUrl } from '../site-url';
import { pixelFont, textFont } from '../styles/fonts';
import '../styles/globals.css';

const SITE_NAME = t.meta.siteName;
const SITE_TITLE = `${SITE_NAME} - ${t.meta.description}`;

/** Картинку рисует `app/opengraph-image.tsx`; сюда она не подтягивается сама, если страница задаёт свой openGraph. */
const SHARE_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: t.meta.imageAlt, type: 'image/png' };

/** openGraph и twitter при слиянии заменяются целиком, поэтому страницы собирают их через эту функцию. */
export function shareMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'ru_RU', title, description, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  ...shareMetadata(SITE_TITLE, t.meta.lead),
  title: {
    default: SITE_TITLE,
    template: `${SITE_NAME} - %s`,
  },
  verification: { yandex: YANDEX_VERIFICATION },
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon' },
      { url: '/favicon.png', sizes: '120x120', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};

export const rootViewport: Viewport = {
  themeColor: '#07040d',
};

type RootLayoutProps = {
  user: SessionUser | null;
  children: ReactNode;
};

export function RootLayout({ user, children }: RootLayoutProps) {
  return (
    <html lang="ru" className={`${pixelFont.variable} ${textFont.variable}`}>
      <body>
        <div className="stars" aria-hidden="true" />
        <AppProviders user={user}>{children}</AppProviders>
      </body>
    </html>
  );
}
