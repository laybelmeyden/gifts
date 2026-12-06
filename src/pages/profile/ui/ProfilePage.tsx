'use client';

import { t } from '@contracts/i18n';
import { updateProfileSchema, type ProfileStats } from '@contracts/profile';
import { updateProfile, updateUserProfile } from '@features/edit-profile';
import { GazyavaRain, type GazyavaRainHandle } from '@features/gazyava';
import { authClient, ApiError } from '@shared/api';
import { routes } from '@shared/config';
import {
  fieldErrors,
  formatHandleLevel,
  fromShortDate,
  maskShortDate,
  nickFromName,
  ruPlural,
  toShortDate,
  type FieldErrors,
} from '@shared/lib';
import { Button, DateCalendar, Input, Switch, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import styles from './ProfilePage.module.css';

type ProfilePageProps = {
  /** Чужой профиль, который открыл админ: сохраняем через админский API и не показываем выход. */
  userId?: string;
  /** Домен текущего сайта, например pixelgifts.ru: из него строится ссылка на профиль. */
  host: string;
  name: string;
  email: string;
  handle: string | null;
  birthday: string | null;
  showBookings: boolean;
  mailBookings: boolean;
  stats: ProfileStats;
};

const text = t.profile;

export function ProfilePage({
  userId,
  host,
  name: initialName,
  email: initialEmail,
  handle: initialHandle,
  birthday: initialBirthday,
  showBookings: initialShowBookings,
  mailBookings: initialMailBookings,
  stats: { lists, wishes, received },
}: ProfilePageProps) {
  const router = useRouter();
  const showToast = useToast();
  const [leaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [name, setName] = useState(initialName);
  const [handle, setHandle] = useState(initialHandle ?? nickFromName(initialName));
  const [email, setEmail] = useState(initialEmail);
  const [birthday, setBirthday] = useState(initialBirthday ?? '');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [showBookings, setShowBookings] = useState(initialShowBookings);
  const [mailBookings, setMailBookings] = useState(initialMailBookings);
  const gazyavaRef = useRef<GazyavaRainHandle>(null);
  const birthdayControlRef = useRef<HTMLSpanElement>(null);
  const avatarClicks = useRef(0);
  const nick = handle.trim() || nickFromName(name);
  const displayName = name.trim() || t.common.defaultName;
  const letter = displayName.slice(0, 1).toUpperCase();

  function tapOwnAvatar() {
    avatarClicks.current += 1;
    if (avatarClicks.current < 10) return;
    avatarClicks.current = 0;
    gazyavaRef.current?.start();
  }

  async function leave() {
    setLeaving(true);
    try {
      await authClient.signOut();
    } catch {
      showToast(t.common.networkError);
      setLeaving(false);
      return;
    }
    router.replace(routes.home);
    router.refresh();
  }

  async function copyLink() {
    const url = `${location.origin}/${nick}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(text.linkCopied);
    } catch {
      showToast(text.copyFailed);
    }
  }

  const leaveButton = (className: string) =>
    !userId && (
      <Button variant="link" className={`${styles.leave} ${className}`} loading={leaving} onClick={() => void leave()}>
        <span className={styles.leaveIcon} aria-hidden="true" />
        {text.signOut}
      </Button>
    );

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateProfileSchema.safeParse({
      name,
      handle,
      email,
      birthday,
      showBookings,
      mailBookings,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const saved = userId ? await updateUserProfile(userId, parsed.data) : await updateProfile(parsed.data);
      setName(saved.name);
      setHandle(saved.handle ?? parsed.data.handle);
      setEmail(saved.email);
      setBirthday(saved.birthday ?? '');
      setShowBookings(saved.showBookings);
      setMailBookings(saved.mailBookings);
      showToast(text.saved);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setErrors(error.fields);
      } else if (error instanceof ApiError) {
        showToast(error.message);
      } else {
        showToast(t.common.networkError);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={styles.page}>
      <h1>{text.title}</h1>
      <div className={styles.layout}>
        <aside className={`px ${styles.card}`}>
          {userId ? (
            <span className={`px ${styles.avatar}`} aria-hidden="true">
              {letter}
            </span>
          ) : (
            <button type="button" className={`px ${styles.avatar}`} onClick={tapOwnAvatar}>
              {letter}
            </button>
          )}
          <strong className={styles.cardName}>{displayName}</strong>
          <small className={styles.cardHandle}>{formatHandleLevel(nick)}</small>
          <div className={styles.stats}>
            <span>
              <b>{lists}</b>
              {ruPlural(lists, text.stats.lists)}
            </span>
            <span>
              <b>{wishes}</b>
              {ruPlural(wishes, text.stats.wishes)}
            </span>
            <span>
              <b>{received}</b>
              {ruPlural(received, text.stats.received)}
            </span>
          </div>
          <div className={`px ${styles.linkRow}`}>
            <div className={styles.linkIcon} aria-hidden="true" />
            <div className={styles.linkText}>
              {host}/{nick}
            </div>
            <button className={styles.copy} type="button" aria-label={text.copyLink} onClick={() => void copyLink()}>
              <div className={styles.copyIcon} aria-hidden="true" />
            </button>
          </div>
          {leaveButton(styles.leaveDesktop)}
        </aside>

        <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
          <p className={styles.kicker}>{text.personal}</p>
          <div className={styles.fields}>
            <Input
              label={t.fields.name}
              name="name"
              value={name}
              autoComplete="name"
              error={errors.name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
            />
            <Input
              label={t.fields.handle}
              name="handle"
              value={handle}
              autoComplete="username"
              error={errors.handle}
              onChange={(event) => {
                setHandle(event.target.value);
                setErrors((current) => ({ ...current, handle: undefined }));
              }}
            />
            <Input
              label={t.fields.email}
              name="email"
              type="email"
              value={email}
              autoComplete="email"
              error={errors.email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
              }}
            />
            <div className={styles.birthday}>
              <Input
                label={t.fields.birthday}
                name="birthday"
                value={birthday}
                placeholder={t.fields.birthdayPlaceholder}
                inputMode="numeric"
                autoComplete="bday"
                error={errors.birthday}
                controlRef={birthdayControlRef}
                end={
                  <button
                    className={styles.calendar}
                    type="button"
                    aria-label={t.createWishlist.pickDate}
                    aria-expanded={calendarOpen}
                    aria-haspopup="dialog"
                    onClick={() => setCalendarOpen((open) => !open)}
                  />
                }
                onChange={(event) => {
                  setBirthday(maskShortDate(event.target.value));
                  setErrors((current) => ({ ...current, birthday: undefined }));
                }}
              />
              {calendarOpen && (
                <DateCalendar
                  value={fromShortDate(birthday)}
                  anchorRef={birthdayControlRef}
                  onSelect={(next) => {
                    setBirthday(toShortDate(next));
                    setErrors((current) => ({ ...current, birthday: undefined }));
                    setCalendarOpen(false);
                  }}
                  onClose={() => setCalendarOpen(false)}
                />
              )}
            </div>
          </div>

          <p className={styles.kicker}>{text.settingsTitle}</p>
          <div className={styles.settings}>
            <div className={styles.setting}>
              <span>
                <strong>{text.settings.bookings.title}</strong>
                <small>{text.settings.bookings.hint}</small>
              </span>
              <Switch checked={showBookings} label={text.settings.bookings.title} onChange={setShowBookings} />
            </div>
            <div className={styles.setting}>
              <span>
                <strong>{text.settings.mailBookings.title}</strong>
                <small>{text.settings.mailBookings.hint}</small>
              </span>
              <Switch checked={mailBookings} label={text.settings.mailBookings.title} onChange={setMailBookings} />
            </div>
          </div>

          <Button type="submit" className={styles.save} loading={saving}>
            {text.save}
          </Button>
        </form>
        {leaveButton(styles.leaveMobile)}
      </div>
      {userId ? null : <GazyavaRain ref={gazyavaRef} />}
    </section>
  );
}
