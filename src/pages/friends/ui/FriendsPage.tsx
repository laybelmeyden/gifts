'use client';

import { FRIENDS_NAME_FILTER_MIN, uniqueOwners, type FollowedWishlist } from '@contracts/friends';
import { t } from '@contracts/i18n';
import { FollowForm } from '@features/follow-wishlist';
import { routes } from '@shared/config';
import { cx, ruPlural } from '@shared/lib';
import { HeroScene } from '@widgets/hero-scene';
import Link from 'next/link';
import { useState } from 'react';
import styles from './FriendsPage.module.css';

const text = t.friends;
const TONES = 6;
const SOON_DAYS = 14;

function avatarTone(name: string) {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return sum % TONES;
}

function letter(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '♥';
}

function when(list: FollowedWishlist) {
  if (list.daysLeft === null) return text.noDate;
  if (list.daysLeft === 0) return text.today;
  if (list.daysLeft < 0) return t.myLists.passed;
  return text.inDays(list.daysLeft);
}

function dateTone(daysLeft: number | null) {
  if (daysLeft === null || daysLeft < 0) return styles.whenNone;
  if (daysLeft <= SOON_DAYS) return styles.whenSoon;
  return styles.whenLater;
}

function holidaysThisMonth(lists: FollowedWishlist[]) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  return lists.filter((list) => {
    if (!list.date || list.daysLeft === null || list.daysLeft < 0) return false;
    const date = new Date(`${list.date}T00:00:00`);
    return date.getMonth() === month && date.getFullYear() === year;
  }).length;
}

export function FriendsPage({ lists }: { lists: FollowedWishlist[] }) {
  const [filter, setFilter] = useState<string | 'all'>('all');
  const owners = uniqueOwners(lists);
  const showFilters = owners.length >= FRIENDS_NAME_FILTER_MIN;
  const active = filter !== 'all' && !owners.some((owner) => owner.id === filter) ? 'all' : filter;
  const shown = active === 'all' ? lists : lists.filter((list) => list.ownerId === active);
  const upcoming = shown
    .filter((list) => list.daysLeft !== null && list.daysLeft >= 0)
    .slice()
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));
  const holidays = holidaysThisMonth(lists);
  const month = text.monthsIn[new Date().getMonth()] ?? '';

  if (lists.length === 0) {
    return (
      <section className={cx(styles.page, styles.emptyPage)}>
        <HeroScene empty />
        <h1>{text.emptyTitle}</h1>
        <p>{text.emptyText}</p>
        <div className={styles.emptyForm}>
          <FollowForm />
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <h1>{text.title}</h1>
        {lists.length > 0 && (
          <p>
            {text.lead(
              lists.length,
              ruPlural(lists.length, text.people),
              holidays,
              ruPlural(holidays, text.holidays),
              month,
            )}
          </p>
        )}
      </header>

      <FollowForm />

      {showFilters && (
        <div className={styles.filters} role="radiogroup" aria-label={text.filters}>
          <button
            className={cx('px', styles.chip, active === 'all' && styles.chipOn)}
            type="button"
            role="radio"
            aria-checked={active === 'all'}
            onClick={() => setFilter('all')}
          >
            {text.allChip} · {lists.length}
          </button>
          {owners.map((owner) => (
            <button
              key={owner.id}
              className={cx('px', styles.chip, active === owner.id && styles.chipOn)}
              type="button"
              role="radio"
              aria-checked={active === owner.id}
              onClick={() => setFilter(owner.id)}
            >
              {owner.name} · {owner.count}
            </button>
          ))}
        </div>
      )}

      {upcoming.length > 0 && (
        <section className={styles.block}>
          <h2>{text.upcoming}</h2>
          <div className={styles.soon}>
            {upcoming.map((list, index) => {
              const date = list.date ? new Date(`${list.date}T00:00:00Z`) : null;
              const tone = avatarTone(list.ownerName);
              return (
                <Link
                  key={list.id}
                  className={cx('px', styles.soonCard, index === 0 && styles.soonOn)}
                  href={routes.sharedWishlist(list.id)}
                >
                  <span className={styles.soonDate}>
                    <strong>{date ? String(date.getUTCDate()) : '—'}</strong>
                    <small>{date ? text.monthsShort[date.getUTCMonth()] : text.noDate}</small>
                  </span>
                  <span className={styles.soonWho}>
                    <span
                      className={cx('px', styles.avatar, styles.soonAvatar, styles[`tone${tone}`])}
                      aria-hidden="true"
                    >
                      {letter(list.ownerName)}
                    </span>
                    <span className={styles.soonMeta}>
                      <strong>{list.ownerName}</strong>
                      <small>{t.createWishlist.occasions[list.occasion]}</small>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className={styles.block}>
        <h2>{text.all(shown.length)}</h2>
        <div className={styles.grid}>
          {shown.map((list) => {
            const tone = avatarTone(list.ownerName);
            return (
              <Link key={list.id} className={cx('px', styles.card)} href={routes.sharedWishlist(list.id)}>
                <span className={cx('px', styles.avatar, styles[`tone${tone}`])} aria-hidden="true">
                  {letter(list.ownerName)}
                </span>
                <span className={styles.info}>
                  <strong>{list.ownerName}</strong>
                  <small>
                    {t.createWishlist.occasions[list.occasion]}
                    {list.title ? ` · ${list.title}` : ''}
                  </small>
                </span>
                <span className={cx('px', styles.when, dateTone(list.daysLeft))}>
                  {when(list)}
                  <span className={styles.whenArrow} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </section>
  );
}
