'use client';

import { t } from '@contracts/i18n';
import { renderMailHtml } from '@contracts/mail-html';
import { MAIL_PREVIEWS, mailCopy, mailVarsFor, type MailPreviewId } from '@contracts/mail';
import { cx } from '@shared/lib';
import { useState } from 'react';
import styles from './MailPreviewPage.module.css';

const text = t.mail;

type MailPreviewPageProps = {
  origin: string;
};

export function MailPreviewPage({ origin }: MailPreviewPageProps) {
  const [id, setId] = useState<MailPreviewId>('reset');
  const preview = MAIL_PREVIEWS.find((item) => item.id === id) ?? MAIL_PREVIEWS[0];
  const vars = mailVarsFor(preview.id);
  const copy = mailCopy(preview.kind, vars);
  const html = renderMailHtml(preview.kind, vars, origin);

  return (
    <section className={styles.page}>
      <div className={styles.head}>
        <h1>{text.previewTitle}</h1>
        <p>{text.previewLead}</p>
      </div>
      <div className={styles.filters} role="radiogroup" aria-label={text.previewTitle}>
        {MAIL_PREVIEWS.map((item) => {
          const nav = mailCopy(item.kind, mailVarsFor(item.id)).nav;
          const on = item.id === preview.id;
          return (
            <button
              key={item.id}
              className={cx('px', styles.chip, on && styles.chipOn)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setId(item.id)}
            >
              {nav}
            </button>
          );
        })}
      </div>
      <dl className={styles.meta}>
        <div>
          <dt>{text.fromLabel}</dt>
          <dd>{text.from}</dd>
        </div>
        <div>
          <dt>{text.subjectLabel}</dt>
          <dd>{copy.subject}</dd>
        </div>
      </dl>
      <iframe
        className={styles.frame}
        title={copy.subject}
        srcDoc={html}
        sandbox="allow-popups allow-popups-to-escape-sandbox"
      />
    </section>
  );
}
