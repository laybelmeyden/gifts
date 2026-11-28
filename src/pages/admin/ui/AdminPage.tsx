'use client';

import type { AdminStats, AdminUser } from '@contracts/admin';
import { t } from '@contracts/i18n';
import type { NavKey } from '@contracts/nav';
import { EDIT_USER_MODAL, EditUserModal, type EditUserField } from '@features/edit-user';
import { RESET_PASSWORD_MODAL, ResetPasswordModal } from '@features/reset-user-password';
import { NavVisibilitySettings } from '@features/toggle-nav-visibility';
import { routes } from '@shared/config';
import { cx, formatHandleLevel, nickFromName, ruPlural } from '@shared/lib';
import { Dropdown, useModal, type DropdownItem } from '@shared/ui';
import { useState, type CSSProperties } from 'react';
import { barShare } from '../lib/share';
import styles from './AdminPage.module.css';

const text = t.admin;

type AdminPageProps = {
  users: AdminUser[];
  stats: AdminStats;
  hiddenNav: NavKey[];
};

export function AdminPage({ users: initialUsers, stats, hiddenNav }: AdminPageProps) {
  const { openModal } = useModal();
  const [users, setUsers] = useState(initialUsers);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const [editField, setEditField] = useState<EditUserField>('name');

  function open(user: AdminUser, modal: string) {
    setTarget(user);
    openModal(modal);
  }

  function edit(user: AdminUser, field: EditUserField) {
    setEditField(field);
    open(user, EDIT_USER_MODAL);
  }

  function saved(user: AdminUser) {
    setUsers((list) => list.map((item) => (item.id === user.id ? { ...item, ...user } : item)));
  }

  function actions(user: AdminUser): DropdownItem[] {
    return [
      { label: text.actions.profile, href: routes.adminUser(user.id) },
      { label: text.actions.gifts, href: routes.adminLists(user.id) },
      { label: text.actions.name, onSelect: () => edit(user, 'name') },
      { label: text.actions.handle, onSelect: () => edit(user, 'handle') },
      { label: text.actions.password, onSelect: () => open(user, RESET_PASSWORD_MODAL), danger: true },
    ];
  }

  const kpis = [
    {
      key: 'people',
      value: stats.users,
      label: ruPlural(stats.users, text.users),
      icon: styles.iconUser,
      tone: styles.kpiPeople,
    },
    {
      key: 'lists',
      value: stats.lists,
      label: ruPlural(stats.lists, text.lists),
      icon: styles.iconList,
      tone: styles.kpiLists,
    },
    {
      key: 'gifts',
      value: stats.gifts,
      label: ruPlural(stats.gifts, text.gifts),
      icon: styles.iconGift,
      tone: styles.kpiGifts,
    },
    { key: 'booked', value: stats.booked, label: text.stats.booked, icon: styles.iconHeart, tone: styles.kpiBooked },
    { key: 'received', value: stats.received, label: text.stats.received, icon: styles.iconCheck, tone: styles.kpiGot },
  ];

  return (
    <section className={styles.page}>
      <header className={styles.intro}>
        <h1>{text.title}</h1>
        <p>{text.lead}</p>
      </header>

      <dl className={styles.kpis}>
        {kpis.map((item) => (
          <div key={item.key} className={cx('px', styles.kpi, item.tone)}>
            <dt>
              <span className={cx(styles.kpiIcon, item.icon)} aria-hidden="true" />
              {item.label}
            </dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.body}>
        <div className={cx('px', styles.chartCard)}>
          <p className={styles.chartTitle}>{text.stats.fate}</p>
          {stats.gifts === 0 ? (
            <p className={styles.empty}>{text.stats.empty}</p>
          ) : (
            <>
              <div className={cx('px', styles.stack)}>
                {stats.free > 0 && <span className={styles.segFree} style={{ flex: stats.free }} />}
                {stats.booked > 0 && <span className={styles.segBooked} style={{ flex: stats.booked }} />}
                {stats.received > 0 && <span className={styles.segGot} style={{ flex: stats.received }} />}
              </div>
              <ul className={styles.legend}>
                <li>
                  <i className={styles.dotFree} />
                  {stats.free} {text.stats.free}
                </li>
                <li>
                  <i className={styles.dotBooked} />
                  {stats.booked} {text.stats.reserved}
                </li>
                <li>
                  <i className={styles.dotGot} />
                  {stats.received} {text.stats.got}
                </li>
              </ul>
            </>
          )}

          <p className={styles.chartTitle}>{text.stats.categories}</p>
          <ul className={styles.bars}>
            {stats.categories.map((item) => (
              <li key={item.id}>
                <span>{t.addGift.categories[item.id]}</span>
                <span className={cx('px', styles.track)}>
                  <span
                    className={cx(styles.fill, styles.fillCat, item.count > 0 && styles.fillOn)}
                    style={{ '--bar': `${barShare(item.count, stats.gifts)}%` } as CSSProperties}
                  />
                </span>
                <b>{item.count}</b>
              </li>
            ))}
          </ul>

          <p className={styles.chartTitle}>{text.stats.desires}</p>
          <ul className={styles.bars}>
            {stats.desires.map((item, index) => (
              <li key={item.id}>
                <span className={styles.desireLabel}>
                  <span className={styles.hearts} aria-hidden="true">
                    {Array.from({ length: index + 1 }, (_, heart) => (
                      <i key={heart} className={styles.heart} />
                    ))}
                  </span>
                  {t.addGift.desires[item.id]}
                </span>
                <span className={cx('px', styles.track)}>
                  <span
                    className={cx(styles.fill, styles.fillDesire, item.count > 0 && styles.fillOn)}
                    style={{ '--bar': `${barShare(item.count, stats.gifts)}%` } as CSSProperties}
                  />
                </span>
                <b>{item.count}</b>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.peopleBlock}>
          <p className={styles.head}>
            <b>{users.length}</b>
            {ruPlural(users.length, text.users)}
          </p>
          <div className={styles.people}>
            {users.map((user) => (
              <article key={user.id} className={cx('px', styles.person)}>
                <span
                  className={cx('px', styles.avatar, user.role === 'admin' && styles.avatarAdmin)}
                  aria-hidden="true"
                >
                  {displayName(user).slice(0, 1).toUpperCase()}
                </span>
                <div className={styles.who}>
                  <strong>{displayName(user)}</strong>
                  <small>
                    {formatHandleLevel(user.handle || nickFromName(displayName(user)))}
                    {' · '}
                    {text.roles[user.role]}
                  </small>
                  <small className={styles.email}>{user.email}</small>
                  <small className={styles.meta}>
                    {user.listCount} {ruPlural(user.listCount, text.lists)}
                    {' · '}
                    {user.giftCount} {ruPlural(user.giftCount, text.gifts)}
                  </small>
                </div>
                <Dropdown label={text.actions.menu} items={actions(user)} placement="below" />
              </article>
            ))}
          </div>
        </div>
      </div>

      <NavVisibilitySettings hidden={hiddenNav} />

      <ResetPasswordModal user={target} />
      <EditUserModal user={target} field={editField} onSaved={saved} />
    </section>
  );
}

function displayName(user: AdminUser) {
  return user.name.trim() || t.common.defaultName;
}
