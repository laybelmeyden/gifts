import { t } from './i18n';
import { routes } from './routes';

export const MAIL_KINDS = ['reset', 'remind', 'deleted', 'bookedGifter', 'bookedOwner', 'received'] as const;

export type MailKind = (typeof MAIL_KINDS)[number];

export type MailVars = {
  giftTitle: string;
  ownerName: string;
  listTitle: string;
  eventDate: string;
  gifterName: string;
  anonymous: boolean;
  actionPath: string;
};

export type MailFact = { label: string; value: string };

export type MailCopy = {
  nav: string;
  subject: string;
  title: string;
  lead: string;
  action: string;
  note?: string;
  facts: MailFact[];
};

const letters = t.mail.letters;
const facts = t.mail.facts;

export function mailCopy(kind: MailKind, vars: MailVars): MailCopy {
  const giftFact = { label: facts.gift, value: vars.giftTitle };
  const listFact = { label: facts.list, value: vars.listTitle };
  const dateFact = { label: facts.date, value: vars.eventDate };

  if (kind === 'reset') {
    return {
      nav: letters.reset.nav,
      subject: letters.reset.subject,
      title: letters.reset.title,
      lead: letters.reset.lead,
      action: letters.reset.action,
      note: letters.reset.note,
      facts: [],
    };
  }
  if (kind === 'remind') {
    return {
      nav: letters.remind.nav,
      subject: letters.remind.subject(vars.giftTitle, vars.ownerName),
      title: letters.remind.title,
      lead: letters.remind.lead(vars.ownerName, vars.eventDate),
      action: letters.remind.action,
      facts: [giftFact, listFact, dateFact],
    };
  }
  if (kind === 'deleted') {
    return {
      nav: letters.deleted.nav,
      subject: letters.deleted.subject(vars.giftTitle),
      title: letters.deleted.title,
      lead: letters.deleted.lead(vars.ownerName, vars.giftTitle),
      action: letters.deleted.action,
      facts: [giftFact, listFact],
    };
  }
  if (kind === 'bookedGifter') {
    return {
      nav: letters.bookedGifter.nav,
      subject: letters.bookedGifter.subject(vars.giftTitle),
      title: letters.bookedGifter.title,
      lead: letters.bookedGifter.lead(vars.ownerName),
      action: letters.bookedGifter.action,
      facts: [giftFact, listFact],
    };
  }
  if (kind === 'bookedOwner') {
    return {
      nav: vars.anonymous ? letters.bookedOwner.navAnonymous : letters.bookedOwner.nav,
      subject: letters.bookedOwner.subject,
      title: letters.bookedOwner.title,
      lead: vars.anonymous ? letters.bookedOwner.leadAnonymous : letters.bookedOwner.leadNamed(vars.gifterName),
      action: letters.bookedOwner.action,
      facts: [
        listFact,
        {
          label: letters.bookedOwner.whoLabel,
          value: vars.anonymous ? letters.bookedOwner.anonymousWho : vars.gifterName,
        },
      ],
    };
  }
  return {
    nav: letters.received.nav,
    subject: letters.received.subject(vars.giftTitle, vars.ownerName),
    title: letters.received.title,
    lead: letters.received.lead(vars.ownerName, vars.giftTitle),
    action: letters.received.action,
    facts: [giftFact, listFact],
  };
}

const sampleBase: Omit<MailVars, 'anonymous' | 'actionPath'> = {
  giftTitle: 'Пиксельное сердце',
  ownerName: 'Огафий',
  listTitle: 'День рождения',
  eventDate: '9 декабря',
  gifterName: 'Катя',
};

export const MAIL_PREVIEWS = [
  { id: 'reset', kind: 'reset', anonymous: false, actionPath: routes.resetPassword },
  { id: 'remind', kind: 'remind', anonymous: false, actionPath: routes.giving },
  { id: 'deleted', kind: 'deleted', anonymous: false, actionPath: routes.sharedWishlist('preview-list') },
  { id: 'bookedGifter', kind: 'bookedGifter', anonymous: false, actionPath: routes.giving },
  { id: 'bookedOwner', kind: 'bookedOwner', anonymous: false, actionPath: routes.wishlist('preview-list') },
  { id: 'bookedOwnerAnonymous', kind: 'bookedOwner', anonymous: true, actionPath: routes.wishlist('preview-list') },
  { id: 'received', kind: 'received', anonymous: false, actionPath: routes.giving },
] as const;

export type MailPreviewId = (typeof MAIL_PREVIEWS)[number]['id'];

export function mailVarsFor(id: MailPreviewId): MailVars {
  const preview = MAIL_PREVIEWS.find((item) => item.id === id);
  if (!preview) throw new Error(`unknown mail preview ${id}`);
  return { ...sampleBase, anonymous: preview.anonymous, actionPath: preview.actionPath };
}

export function mailActionVars(actionPath: string): MailVars {
  return { ...sampleBase, anonymous: false, actionPath };
}

export function formatMailDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const month = t.mail.months[Number(match[2]) - 1];
  if (!month) return isoDate;
  return `${Number(match[3])} ${month}`;
}

export function mailVars(partial: Partial<MailVars> & Pick<MailVars, 'actionPath'>): MailVars {
  return {
    giftTitle: '',
    ownerName: '',
    listTitle: '',
    eventDate: '',
    gifterName: '',
    anonymous: false,
    ...partial,
  };
}
