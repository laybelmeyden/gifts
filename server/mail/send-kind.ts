import 'server-only';
import { mailCopy, type MailKind, type MailVars } from '../../contracts/mail';
import { renderMailHtml } from '../../contracts/mail-html';
import { sendMail } from './send';

export async function sendKindMail(kind: MailKind, to: string, vars: MailVars) {
  if (!to) return;
  const origin = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
  if (!process.env.SMTP_HOST) {
    console.info(`[mail] ${kind} ${to} ${vars.actionPath}`);
  }
  await sendMail({
    to,
    subject: mailCopy(kind, vars).subject,
    html: renderMailHtml(kind, vars, origin),
  });
}

export async function trySendKindMail(kind: MailKind, to: string, vars: MailVars) {
  try {
    await sendKindMail(kind, to, vars);
  } catch (error) {
    console.error(`[mail] ${kind} ${to}`, error);
  }
}
