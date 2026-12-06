import { Logo, ButtonLink } from '@shared/ui';
import type { ReactNode } from 'react';
import styles from './AuthPanel.module.css';

type AuthScreenProps = {
  art: ReactNode;
  children: ReactNode;
};

export function AuthScreen({ art, children }: AuthScreenProps) {
  return (
    <div className={`${styles.screen} starfield`}>
      <div className={styles.art}>
        <Logo className={styles.brand} />
        <div className={styles.scene}>{art}</div>
      </div>
      <div className={styles.column}>
        <PixelHeartMark />
        <div className={styles.formWrap}>{children}</div>
      </div>
    </div>
  );
}

export function AuthBack({ href, label }: { href: string; label: string }) {
  return (
    <ButtonLink variant="link" href={href} className={styles.back}>
      <span className={styles.arrow} aria-hidden="true" />
      {label}
    </ButtonLink>
  );
}

export function AuthHeading({ title, lead }: { title: string; lead: string }) {
  return (
    <>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>{lead}</p>
    </>
  );
}

function PixelHeartMark() {
  return (
    <svg className={styles.mark} viewBox="0 0 7 6" aria-hidden="true">
      <rect x="1" y="0" width="2" height="1" fill="#e9d5ff" />
      <rect x="4" y="0" width="2" height="1" fill="#e9d5ff" />
      <rect x="0" y="1" width="7" height="2" fill="#c084fc" />
      <rect x="2" y="1" width="1" height="1" fill="#f5f3ff" />
      <rect x="1" y="3" width="5" height="1" fill="#a855f7" />
      <rect x="2" y="4" width="3" height="1" fill="#7c3aed" />
      <rect x="3" y="5" width="1" height="1" fill="#5b21b6" />
    </svg>
  );
}
