import 'server-only';
import { mailActionVars } from '../../contracts/mail';
import { sendKindMail } from './send-kind';

type ResetMail = {
  to: string;
  url: string;
};

export async function sendResetPasswordMail({ to, url }: ResetMail) {
  await sendKindMail('reset', to, mailActionVars(url));
}
