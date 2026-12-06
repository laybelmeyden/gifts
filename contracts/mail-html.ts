import { t } from './i18n';
import { mailCopy, type MailKind, type MailVars } from './mail';

const FONT = "'Comic Sans MS','Comic Sans',cursive,sans-serif";
const TEXT_FONT = "Georgia,'Times New Roman',serif";

function esc(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function mailActionHref(actionPath: string, origin: string) {
  try {
    return new URL(actionPath, `${origin.replace(/\/$/, '')}/`).href;
  } catch {
    return `${origin}${actionPath.startsWith('/') ? actionPath : `/${actionPath}`}`;
  }
}

export function renderMailHtml(kind: MailKind, vars: MailVars, origin: string) {
  const copy = mailCopy(kind, vars);
  const actionHref = mailActionHref(vars.actionPath, origin);
  const heart = `${origin}/hero/heart.png`;
  const facts = copy.facts
    .map(
      (fact) => `
                <tr>
                  <td style="padding:6px 0;color:#a99ccb;font:11px/16px ${TEXT_FONT};letter-spacing:0.06em;text-transform:uppercase;">${esc(fact.label)}</td>
                  <td style="padding:6px 0 6px 16px;color:#f6f1ff;font:16px/22px ${FONT};">${esc(fact.value)}</td>
                </tr>`,
    )
    .join('');
  const factsBlock = facts
    ? `
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 24px;">
                ${facts}
              </table>`
    : '';
  const note = copy.note
    ? `<p style="margin:20px 0 0;color:#6f628f;font:12px/18px ${TEXT_FONT};">${esc(copy.note)}</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#07040d;color:#f6f1ff;">
  <div style="display:none;max-height:0;overflow:hidden;">${esc(copy.lead)}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#07040d;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="560" style="width:560px;max-width:560px;background:#140c24;border:2px solid #4a3775;">
          <tr>
            <td style="padding:28px 32px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:0 10px 0 0;vertical-align:middle;">
                    <img src="${esc(heart)}" width="20" height="18" alt="" style="display:block;border:0;">
                  </td>
                  <td style="color:#f6f1ff;font:16px/1 ${FONT};letter-spacing:0.04em;">${esc(t.common.brand)}</td>
                </tr>
              </table>
              <h1 style="margin:24px 0 12px;color:#f6f1ff;font:28px/32px ${FONT};font-weight:400;">${esc(copy.title)}</h1>
              <p style="margin:0 0 24px;color:#e6dcff;font:16px/24px ${FONT};">${esc(copy.lead)}</p>
              ${factsBlock}
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#ff4d9a;border:2px solid #ffd0ea;">
                    <a href="${esc(actionHref)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;min-width:135px;padding:14px 24px 12px;color:#fff;font:16px/1 ${FONT};text-align:center;text-decoration:none;text-transform:uppercase;">${esc(copy.action)}</a>
                  </td>
                </tr>
              </table>
              ${note}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px 20px;border-top:2px solid #4a3775;color:#6f628f;font:12px/18px ${TEXT_FONT};">
              ${esc(t.mail.footer)}<br>
              <a href="${esc(origin)}" style="color:#b9a3ff;text-decoration:none;">${esc(t.mail.openSite)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
