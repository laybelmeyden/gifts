import 'server-only';
import { t } from '../../contracts/i18n';
import nodemailer from 'nodemailer';

type SendMailInput = {
  to: string;
  subject: string;
  html: string;
};

export async function sendMail({ to, subject, html }: SendMailInput) {
  const host = process.env.SMTP_HOST;
  const from = process.env.MAIL_FROM ?? t.mail.from;
  if (!host) return;
  const port = Number(process.env.SMTP_PORT ?? '25');
  const local = host === '127.0.0.1' || host === 'localhost' || host === '::1';
  const transporter = nodemailer.createTransport({
    host,
    port,
    name: 'mail.pixelgifts.ru',
    secure: port === 465,
    ignoreTLS: local && port !== 465,
  });
  await transporter.sendMail({
    from: `${t.meta.siteName} <${from}>`,
    to,
    subject,
    html,
  });
}
