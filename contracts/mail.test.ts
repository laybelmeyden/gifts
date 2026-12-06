import { describe, expect, it } from 'vitest';
import { renderMailHtml } from './mail-html';
import { MAIL_KINDS, MAIL_PREVIEWS, mailCopy, mailVarsFor } from './mail';

describe('mailCopy', () => {
  it('covers every kind from previews', () => {
    const kinds = new Set(MAIL_PREVIEWS.map((item) => item.kind));
    expect([...kinds].sort()).toEqual([...MAIL_KINDS].sort());
  });

  it('keeps reset without gift facts', () => {
    const copy = mailCopy('reset', mailVarsFor('reset'));
    expect(copy.facts).toEqual([]);
    expect(copy.action).toBe('Новый пароль');
    expect(copy.note).toBeTruthy();
  });

  it('hides the gifter name when the booking is anonymous', () => {
    const named = mailCopy('bookedOwner', mailVarsFor('bookedOwner'));
    const hidden = mailCopy('bookedOwner', mailVarsFor('bookedOwnerAnonymous'));
    expect(named.lead).toContain('Катя');
    expect(hidden.lead).not.toContain('Катя');
    expect(hidden.facts.at(-1)?.value).toBe('Анонимно');
  });
});

describe('renderMailHtml', () => {
  it('escapes gift titles in the markup', () => {
    const vars = mailVarsFor('remind');
    vars.giftTitle = '<script>alert(1)</script>';
    const html = renderMailHtml('remind', vars, 'https://pixelgifts.ru');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('https://pixelgifts.ru/giving');
  });

  it('keeps an absolute reset url', () => {
    const vars = mailVarsFor('reset');
    vars.actionPath = 'https://pixelgifts.ru/api/auth/reset-password/tok?callbackURL=%2Freset-password';
    const html = renderMailHtml('reset', vars, 'https://pixelgifts.ru');
    expect(html).toContain('https://pixelgifts.ru/api/auth/reset-password/tok?callbackURL=%2Freset-password');
  });
});
