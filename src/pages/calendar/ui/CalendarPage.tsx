'use client';

import { eventsOnDay, firstName, upcomingEvents } from '@contracts/calendar';
import type { FollowedWishlist } from '@contracts/friends';
import { t } from '@contracts/i18n';
import type { WishlistOccasion, WishlistSummary } from '@contracts/wishlist';
import { FollowForm } from '@features/follow-wishlist';
import { routes } from '@shared/config';
import { calendarCells, cx, isoFromParts, ruPlural, shiftMonth, todayParts } from '@shared/lib';
import { PixelHeart } from '@shared/ui';
import { HeroScene } from '@widgets/hero-scene';
import Link from 'next/link';
import { useState } from 'react';
import styles from './CalendarPage.module.css';

const text = t.calendar;
const TONES = 6;
const longDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });

type CalendarItem = {
  id: string;
  href: string;
  date: string;
  daysLeft: number | null;
  title: string;
  ownerName: string;
  shortName: string;
  occasion: WishlistOccasion;
  giftCount: number;
  mine: boolean;
};

function avatarTone(name: string) {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return sum % TONES;
}

function letter(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '♥';
}

function asFriend(list: FollowedWishlist): CalendarItem | null {
  if (!list.date) return null;
  return {
    id: list.id,
    href: routes.sharedWishlist(list.id),
    date: list.date,
    daysLeft: list.daysLeft,
    title: list.title,
    ownerName: list.ownerName,
    shortName: firstName(list.ownerName),
    occasion: list.occasion,
    giftCount: list.giftCount,
    mine: false,
  };
}

function asMine(list: WishlistSummary, you: string): CalendarItem | null {
  if (!list.date) return null;
  return {
    id: list.id,
    href: routes.wishlist(list.id),
    date: list.date,
    daysLeft: list.daysLeft,
    title: list.title,
    ownerName: you,
    shortName: text.you,
    occasion: list.occasion,
    giftCount: list.giftCount,
    mine: true,
  };
}

function heading(item: CalendarItem) {
  if (item.mine && item.occasion === 'birthday') return text.yourBirthday;
  if (item.mine) return item.title;
  return item.ownerName;
}

function detail(item: CalendarItem) {
  const when = longDate.format(new Date(`${item.date}T00:00:00Z`));
  if (item.mine) return `${when} · ${item.giftCount} ${ruPlural(item.giftCount, text.gifts)}`;
  return `${t.createWishlist.occasions[item.occasion]} · ${when}`;
}

function eta(item: CalendarItem) {
  if (item.daysLeft === null) return '';
  if (item.daysLeft === 0) return text.today;
  return `${item.daysLeft} ${text.days}`;
}

type CalendarPageProps = {
  name: string;
  friends: FollowedWishlist[];
  mine: WishlistSummary[];
};

export function CalendarPage({ name, friends, mine }: CalendarPageProps) {
  const today = todayParts();
  const you = name.trim() || t.common.defaultName;
  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);
  const [selected, setSelected] = useState(isoFromParts(today));
  const items = [...friends.map(asFriend), ...mine.map((list) => asMine(list, you))].filter(
    (item): item is CalendarItem => item !== null,
  );
  const cells = calendarCells(viewYear, viewMonth);
  const upcoming = upcomingEvents(items);
  const todayIso = isoFromParts(today);

  if (friends.length === 0) {
    return (
      <section className={cx(styles.page, styles.emptyPage)}>
        <HeroScene empty />
        <h1>{t.friends.emptyTitle}</h1>
        <p>{t.friends.emptyText}</p>
        <div className={styles.emptyForm}>
          <FollowForm />
        </div>
      </section>
    );
  }

  function go(delta: number) {
    const next = shiftMonth(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  function pick(year: number, month: number, day: number) {
    if (year !== viewYear || month !== viewMonth) {
      setViewYear(year);
      setViewMonth(month);
    }
    setSelected(isoFromParts({ year, month, day }));
  }

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <h1>{text.title}</h1>
        <p>{text.lead}</p>
      </header>

      <div className={styles.layout}>
        <div className={styles.board}>
          <div className={styles.monthNav}>
            <button
              className={cx('px', styles.monthBtn)}
              type="button"
              aria-label={t.createWishlist.prevMonth}
              onClick={() => go(-1)}
            >
              <span className={cx(styles.arrow, styles.prev)} aria-hidden="true" />
            </button>
            <span className={cx('px', styles.monthLabel)}>
              {text.monthYear(t.createWishlist.months[viewMonth] ?? '', viewYear)}
            </span>
            <button
              className={cx('px', styles.monthBtn)}
              type="button"
              aria-label={t.createWishlist.nextMonth}
              onClick={() => go(1)}
            >
              <span className={cx(styles.arrow, styles.next)} aria-hidden="true" />
            </button>
          </div>

          <div className={styles.weekdays}>
            {t.createWishlist.weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className={styles.days}>
            {cells.map((cell) => {
              const iso = isoFromParts(cell);
              const dayItems = eventsOnDay(items, iso);
              const on = iso === selected;
              const isToday = iso === todayIso;
              return (
                <div
                  key={iso}
                  className={cx(
                    'px',
                    styles.cell,
                    !cell.inMonth && styles.outside,
                    isToday && styles.today,
                    on && styles.cellOn,
                  )}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => pick(cell.year, cell.month, cell.day)}
                >
                  <span className={styles.num}>{cell.day}</span>
                  {dayItems.length > 0 && (
                    <span className={styles.marks}>
                      {dayItems.map((item) => {
                        const tone = avatarTone(item.ownerName);
                        return (
                          <Link
                            key={item.id}
                            className={cx('px', styles.mark)}
                            href={item.href}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <span className={cx('px', styles.dot, styles[`tone${tone}`])} aria-hidden="true">
                              {letter(item.shortName)}
                            </span>
                            <span className={styles.markName}>{item.shortName}</span>
                          </Link>
                        );
                      })}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <aside className={styles.side}>
          <h2>{text.upcoming}</h2>
          {upcoming.map((item) => {
            const tone = avatarTone(item.ownerName);
            return (
              <Link key={item.id} className={cx('px', styles.card)} href={item.href}>
                <span className={cx('px', styles.avatar, styles[`tone${tone}`])} aria-hidden="true">
                  {letter(item.shortName)}
                </span>
                <span className={styles.info}>
                  <strong>{heading(item)}</strong>
                  <small>{detail(item)}</small>
                </span>
                <span className={styles.eta}>
                  <span>{eta(item)}</span>
                  <span className={styles.go} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
          <p className={cx('px', styles.tip)}>
            <PixelHeart className={styles.heart} color="red" />
            {text.tip}
          </p>
        </aside>
      </div>
    </section>
  );
}
