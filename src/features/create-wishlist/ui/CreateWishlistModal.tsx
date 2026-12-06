'use client';

import { t } from '@contracts/i18n';
import {
  createWishlistSchema,
  OCCASION_COVERS,
  WISHLIST_OCCASIONS,
  WISHLIST_VISIBILITIES,
  type WishlistCover,
  type WishlistDetail,
  type WishlistOccasion,
  type WishlistVisibility,
} from '@contracts/wishlist';
import { CoverIcon, coverTone } from '@entities/wishlist';
import { ApiError } from '@shared/api';
import { cx, fieldErrors, fromIsoDate, maskDate, toIsoDate, type FieldErrors } from '@shared/lib';
import { Button, DateCalendar, Modal, useModal, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type CSSProperties } from 'react';
import { createWishlist } from '../api/create-wishlist';
import { updateWishlist } from '../api/update-wishlist';
import styles from './CreateWishlistModal.module.css';

export const CREATE_WISHLIST_MODAL = 'create-wishlist';
export const EDIT_WISHLIST_MODAL = 'edit-wishlist';

type EditableWishlist = Pick<
  WishlistDetail,
  'id' | 'title' | 'occasion' | 'date' | 'cover' | 'imageUrl' | 'visibility'
>;

type CreateWishlistModalProps = {
  wishlist?: EditableWishlist;
};

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

const text = t.createWishlist;

const COVER_THUMBS: WishlistCover[] = ['heart', 'cake', 'gift'];
const PHOTO_PREVIEW_MS = 400;

function isPresetTitle(value: string) {
  const trimmed = value.trim();
  return WISHLIST_OCCASIONS.some((item) => text.occasions[item] === trimmed);
}

const visibilityIcon: Record<WishlistVisibility, string | undefined> = {
  link: styles.linkIcon,
  friends: styles.friendsIcon,
  private: styles.lockIcon,
};

export function CreateWishlistModal({ wishlist }: CreateWishlistModalProps) {
  return (
    <Modal
      name={wishlist ? EDIT_WISHLIST_MODAL : CREATE_WISHLIST_MODAL}
      title={wishlist ? text.editTitle : text.title}
      size="xl"
      className={styles.dialog}
    >
      <CreateWishlistForm wishlist={wishlist} />
    </Modal>
  );
}

function CreateWishlistForm({ wishlist }: CreateWishlistModalProps) {
  const router = useRouter();
  const showToast = useToast();
  const { closeModal } = useModal();
  const titleErrorId = useId();
  const photoErrorId = useId();
  const visibilitySoonId = useId();
  const titleChosenId = useId();
  const coverFromUrlId = useId();
  const accessId = useId();
  const dateControlRef = useRef<HTMLSpanElement>(null);
  const photoUrlRef = useRef<HTMLInputElement>(null);
  const existingImage = wishlist?.imageUrl ?? '';
  const [title, setTitle] = useState(wishlist?.title ?? '');
  const [occasion, setOccasion] = useState<WishlistOccasion>(wishlist?.occasion ?? 'birthday');
  const [date, setDate] = useState(wishlist?.date ? fromIsoDate(wishlist.date) : '');
  const [cover, setCover] = useState<WishlistCover>(wishlist?.cover ?? OCCASION_COVERS.birthday);
  const [photoUrl, setPhotoUrl] = useState(isHttpUrl(existingImage) ? existingImage : '');
  const [previewUrl, setPreviewUrl] = useState(existingImage);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [visibility, setVisibility] = useState<WishlistVisibility>(wishlist?.visibility ?? 'link');
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const showPhoto = Boolean(previewUrl) && !photoBroken;
  const titleChosen = Boolean(title.trim()) && !isPresetTitle(title);
  const photoChosen = Boolean(photoUrl.trim());
  const coverMatchesOccasion = cover === OCCASION_COVERS[occasion];

  useEffect(() => {
    const trimmed = photoUrl.trim();
    if (!trimmed) return;
    const timer = window.setTimeout(() => {
      setPreviewUrl(trimmed);
      setPhotoBroken(false);
    }, PHOTO_PREVIEW_MS);
    return () => window.clearTimeout(timer);
  }, [photoUrl]);

  function pickOccasion(next: WishlistOccasion) {
    if (!title.trim() || isPresetTitle(title)) setTitle(text.occasions[next]);
    setOccasion(next);
    if (!photoChosen && coverMatchesOccasion) setCover(OCCASION_COVERS[next]);
    setErrors((current) => ({ ...current, title: undefined }));
  }

  // На тач-экранах подсказка при наведении не видна, поэтому дублируем её тостом.
  function hint(message: string) {
    if (matchMedia('(hover: none)').matches) showToast(message);
  }

  const visibilitySoon = () => hint(text.visibilitySoon);

  function changeDate(next: string) {
    setDate(next);
    setErrors((current) => ({ ...current, date: undefined }));
  }

  function changePhotoUrl(next: string) {
    setPhotoUrl(next);
    if (!next.trim()) {
      setPreviewUrl('');
      setPhotoBroken(false);
    }
    setErrors((current) => ({ ...current, photoUrl: undefined }));
  }

  function clearPhoto() {
    changePhotoUrl('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createWishlistSchema.safeParse({
      title,
      occasion,
      date: date ? (toIsoDate(date) ?? date) : '',
      cover,
      photoUrl,
      visibility,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      if (wishlist) await updateWishlist(wishlist.id, parsed.data);
      else await createWishlist(parsed.data);
      closeModal();
      showToast(wishlist ? text.updated : text.saved);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      else showToast(error instanceof ApiError ? error.message : t.common.networkError);
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>{text.name}</span>
        <span className={cx('px', styles.control, errors.title && styles.invalid)}>
          <input
            className={styles.input}
            name="title"
            value={title}
            placeholder={text.namePlaceholder}
            autoComplete="off"
            autoFocus
            aria-describedby={errors.title ? titleErrorId : undefined}
            onChange={(event) => {
              setTitle(event.target.value);
              setErrors((current) => ({ ...current, title: undefined }));
            }}
          />
        </span>
        {errors.title && (
          <span className={styles.error} id={titleErrorId}>
            * {errors.title}
          </span>
        )}
      </label>

      <div className={styles.field} role="radiogroup" aria-label={text.occasion}>
        <span className={styles.label}>{text.occasion}</span>
        <div className={styles.chips}>
          {WISHLIST_OCCASIONS.map((item) => (
            <HintWrap key={item} locked={titleChosen} tip={text.titleChosen}>
              <button
                className={cx('px', styles.chip, occasion === item && styles.chipOn)}
                type="button"
                role="radio"
                aria-checked={occasion === item}
                aria-disabled={titleChosen || undefined}
                aria-describedby={titleChosen ? titleChosenId : undefined}
                onClick={() => (titleChosen ? hint(text.titleChosen) : pickOccasion(item))}
              >
                <CoverIcon cover={OCCASION_COVERS[item]} />
                {text.occasions[item]}
              </button>
            </HintWrap>
          ))}
        </div>
        <span id={titleChosenId} hidden>
          {text.titleChosen}
        </span>
      </div>

      <div className={styles.main}>
        <span className={cx(styles.label, styles.coverLabel)}>{text.cover}</span>
        <div className={styles.media} role="radiogroup" aria-label={text.cover}>
          <div className={cx('px', styles.preview)} style={{ '--tone': coverTone[cover] } as CSSProperties}>
            {showPhoto ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- превью по ссылке, next/image тут не нужен */}
                <img src={previewUrl} alt="" onError={() => setPhotoBroken(true)} />
                <button
                  className={cx('px', styles.coverClear)}
                  type="button"
                  aria-label={text.clearPhoto}
                  onClick={clearPhoto}
                >
                  <CloseMark />
                </button>
              </>
            ) : (
              <CoverIcon cover={cover} className={styles.previewIcon} />
            )}
          </div>
          <div className={styles.thumbs}>
            {COVER_THUMBS.map((item) => (
              <HintWrap key={item} locked={photoChosen} tip={text.coverFromUrl}>
                <button
                  className={cx('px', styles.thumb, !photoChosen && cover === item && styles.selected)}
                  type="button"
                  role="radio"
                  aria-checked={!photoChosen && cover === item}
                  aria-disabled={photoChosen || undefined}
                  aria-label={text.covers[item]}
                  aria-describedby={photoChosen ? coverFromUrlId : undefined}
                  style={{ '--tone': coverTone[item] } as CSSProperties}
                  onClick={() => (photoChosen ? hint(text.coverFromUrl) : setCover(item))}
                >
                  <CoverIcon cover={item} className={styles.thumbIcon} />
                </button>
              </HintWrap>
            ))}
            <button
              className={cx(styles.thumb, styles.addThumb)}
              type="button"
              aria-label={text.addPhoto}
              onClick={() => photoUrlRef.current?.focus()}
            >
              <span className={cx(styles.thumbIcon, styles.plus)} aria-hidden="true" />
            </button>
          </div>
          <span id={coverFromUrlId} hidden>
            {text.coverFromUrl}
          </span>
        </div>

        <div className={styles.fields}>
          <label className={styles.field}>
            <span className={styles.label}>{text.date}</span>
            <span ref={dateControlRef} className={cx('px', styles.control, errors.date && styles.invalid)}>
              <input
                className={styles.input}
                name="date"
                value={date}
                placeholder={text.datePlaceholder}
                inputMode="numeric"
                autoComplete="off"
                onChange={(event) => changeDate(maskDate(event.target.value))}
              />
              <button
                className={styles.calendar}
                type="button"
                aria-label={text.pickDate}
                aria-expanded={calendarOpen}
                aria-haspopup="dialog"
                onClick={() => setCalendarOpen((open) => !open)}
              />
            </span>
            {calendarOpen && (
              <DateCalendar
                value={date}
                anchorRef={dateControlRef}
                onSelect={(next) => {
                  changeDate(next);
                  setCalendarOpen(false);
                }}
                onClose={() => setCalendarOpen(false)}
              />
            )}
            {errors.date && <span className={styles.error}>* {errors.date}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>{text.photoUrl}</span>
            <span className={cx('px', styles.control, errors.photoUrl && styles.invalid)}>
              <input
                ref={photoUrlRef}
                className={styles.input}
                name="photoUrl"
                value={photoUrl}
                placeholder={text.photoUrlPlaceholder}
                inputMode="url"
                autoComplete="off"
                aria-describedby={errors.photoUrl ? photoErrorId : undefined}
                onChange={(event) => changePhotoUrl(event.target.value)}
              />
              {photoUrl ? (
                <button className={styles.clear} type="button" aria-label={text.clearPhoto} onClick={clearPhoto}>
                  <CloseMark />
                </button>
              ) : null}
              <span className={cx(styles.optionIcon, styles.linkIcon)} aria-hidden="true" />
            </span>
            {errors.photoUrl && (
              <span className={styles.error} id={photoErrorId}>
                * {errors.photoUrl}
              </span>
            )}
          </label>
        </div>
      </div>

      <div className={styles.field}>
        <button
          className={styles.visibilityToggle}
          type="button"
          aria-expanded={visibilityOpen}
          aria-controls={accessId}
          onClick={() => setVisibilityOpen((open) => !open)}
        >
          <span className={styles.label}>{text.visibility}</span>
          <span className={cx(styles.chevron, visibilityOpen && styles.chevronUp)} aria-hidden="true" />
        </button>
        {visibilityOpen && (
          <div className={styles.access} id={accessId} role="radiogroup" aria-label={text.visibility}>
            {WISHLIST_VISIBILITIES.map((item) => {
              const option = (
                <button
                  key={item}
                  className={cx('px', styles.option, visibility === item && styles.optionOn)}
                  type="button"
                  role="radio"
                  aria-checked={visibility === item}
                  aria-disabled={item === 'link' ? undefined : true}
                  aria-describedby={item === 'link' ? undefined : visibilitySoonId}
                  onClick={() => (item === 'link' ? setVisibility(item) : visibilitySoon())}
                >
                  <span className={cx(styles.optionIcon, visibilityIcon[item])} aria-hidden="true" />
                  <strong>{text.visibilities[item].title}</strong>
                  <small>{text.visibilities[item].hint}</small>
                </button>
              );
              return item === 'link' ? (
                option
              ) : (
                <span key={item} className={styles.soon} data-tip={text.visibilitySoon}>
                  {option}
                </span>
              );
            })}
          </div>
        )}
        <span id={visibilitySoonId} hidden>
          {text.visibilitySoon}
        </span>
      </div>

      <div className={styles.actions}>
        <Button variant="link" className={styles.cancel} onClick={closeModal}>
          {text.cancel}
        </Button>
        <Button type="submit" className={styles.save} loading={saving}>
          <span className={styles.check} aria-hidden="true" />
          {wishlist ? text.editSave : text.save}
        </Button>
      </div>
    </form>
  );
}

function HintWrap({ locked, tip, children }: { locked: boolean; tip: string; children: ReactNode }) {
  if (!locked) return children;
  return (
    <span className={styles.soon} data-tip={tip}>
      {children}
    </span>
  );
}

function CloseMark() {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  );
}
