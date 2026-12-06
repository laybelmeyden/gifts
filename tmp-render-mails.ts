import { writeFileSync } from 'node:fs';
import { MAIL_PREVIEWS, mailCopy, mailVarsFor } from './contracts/mail';
import { renderMailHtml } from './contracts/mail-html';

const origin = 'https://pixelgifts.ru';
const letters = MAIL_PREVIEWS.map((item) => {
  const vars = mailVarsFor(item.id);
  const copy = mailCopy(item.kind, vars);
  return {
    id: item.id,
    subject: `[тест] ${copy.subject}`,
    html: renderMailHtml(item.kind, vars, origin),
  };
});

writeFileSync(new URL('./tmp-mails.json', import.meta.url), JSON.stringify(letters));
console.log(letters.map((item) => item.id).join(','));
