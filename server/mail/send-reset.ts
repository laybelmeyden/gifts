import 'server-only';
import { mailActionVars, mailCopy } from '../../contracts/mail';
import { renderMailHtml } from '../../contracts/mail-html';
import { sendMail } from './send';

type ResetMail = {
  to: string;
  url: string;
};

export async function sendResetPasswordMail({ to, url }: ResetMail) {
  const origin = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
  const vars = mailActionVars(url);
  if (!process.env.SMTP_HOST) {
    console.info(`[mail] reset ${to} ${url}`);
  }
  await sendMail({
    to,
    subject: mailCopy('reset', vars).subject,
    html: renderMailHtml('reset', vars, origin),
  });
}
