'use client';

import {
  createGiftSchema,
  GIFT_CATEGORIES,
  GIFT_COVERS,
  GIFT_DESIRES,
  type GiftCategory,
  type GiftCover,
  type GiftDesire,
  type GiftDetail,
  updateGiftSchema,
} from '@contracts/gift';
import { t } from '@contracts/i18n';
import { updateGift } from '@entities/gift';
import { coverTone } from '@entities/wishlist';
import { ApiError } from '@shared/api';
import { cx, fieldErrors, type FieldErrors } from '@shared/lib';
import { Button, Modal, useModal, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { createGift } from '../api/create-gift';
import styles from './AddGiftModal.module.css';

export const ADD_GIFT_MODAL = 'add-gift';

const text = t.addGift;
const PHOTO_PREVIEW_MS = 400;

type AddGiftModalProps = {
  wishlistId: string;
  /** Если передан, модалка редактирует этот подарок вместо создания нового. */
  gift?: GiftDetail;
};

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export function AddGiftModal({ wishlistId, gift }: AddGiftModalProps) {
  return (
    <Modal name={ADD_GIFT_MODAL} title={gift ? t.gift.editTitle : text.title} size="xl" className={styles.dialog}>
      <AddGiftForm wishlistId={wishlistId} gift={gift} />
    </Modal>
  );
}

function AddGiftForm({ wishlistId, gift }: AddGiftModalProps) {
  const router = useRouter();
  const showToast = useToast();
  const { closeModal } = useModal();
  const coverFromUrlId = useId();
  const photoUrlRef = useRef<HTMLInputElement>(null);
  const existingImage = gift?.imageUrl ?? '';
  const [productUrl, setProductUrl] = useState(gift?.productUrl ?? '');
  const [title, setTitle] = useState(gift?.title ?? '');
  const [price, setPrice] = useState(gift?.price ?? '');
  const [category, setCategory] = useState<GiftCategory>(gift?.category ?? 'home');
  const [desire, setDesire] = useState<GiftDesire>(gift?.desire ?? 'want');
  const [comment, setComment] = useState(gift?.comment ?? '');
  const [cover, setCover] = useState<GiftCover>(gift?.cover ?? 'gift');
  const [photoUrl, setPhotoUrl] = useState(isHttpUrl(existingImage) ? existingImage : '');
  const [previewUrl, setPreviewUrl] = useState(existingImage);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const showPhoto = Boolean(previewUrl) && !photoBroken;
  const photoChosen = Boolean(photoUrl.trim()) || (previewUrl.startsWith('data:') && showPhoto);

  useEffect(() => {
    const trimmed = photoUrl.trim();
    if (!trimmed) return;
    const timer = window.setTimeout(() => {
      setPreviewUrl(trimmed);
      setPhotoBroken(false);
    }, PHOTO_PREVIEW_MS);
    return () => window.clearTimeout(timer);
  }, [photoUrl]);

  function hint(message: string) {
    if (matchMedia('(hover: none)').matches) showToast(message);
  }

  function clearError(field: string) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function changePhotoUrl(next: string) {
    setPhotoUrl(next);
    if (!next.trim()) {
      setPreviewUrl('');
      setPhotoBroken(false);
    }
    clearError('photo');
  }

  function photoToSave() {
    const trimmed = photoUrl.trim();
    if (trimmed) return trimmed;
    if (previewUrl.startsWith('data:')) return previewUrl;
    return '';
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = {
      productUrl,
      title,
      price,
      category,
      desire,
      comment,
      cover,
      photo: photoToSave(),
    };
    const parsed = gift ? updateGiftSchema.safeParse(fields) : createGiftSchema.safeParse({ wishlistId, ...fields });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      if (gift) await updateGift(gift.id, fields);
      else await createGift({ wishlistId, ...fields });
      closeModal();
      showToast(gift ? t.gift.edited : text.saved);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      else showToast(error instanceof ApiError ? error.message : t.common.networkError);
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
      <Field label={text.name} error={errors.title}>
        <input
          className={styles.input}
          name="title"
          value={title}
          placeholder={text.namePlaceholder}
          autoComplete="off"
          autoFocus
          onChange={(event) => {
            setTitle(event.target.value);
            clearError('title');
          }}
        />
      </Field>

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
                  onClick={() => changePhotoUrl('')}
                >
                  <CloseMark />
                </button>
              </>
            ) : (
              <span className={cx(styles.coverIcon, styles[cover])} aria-hidden="true" />
            )}
          </div>
          <div className={styles.thumbs}>
            {GIFT_COVERS.map((item) => (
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
                  <span className={cx(styles.thumbIcon, styles[item])} aria-hidden="true" />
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
          <Field label={text.productUrl} error={errors.productUrl}>
            <input
              className={styles.input}
              name="productUrl"
              value={productUrl}
              placeholder={text.productUrlPlaceholder}
              inputMode="url"
              autoComplete="off"
              onChange={(event) => {
                setProductUrl(event.target.value);
                clearError('productUrl');
              }}
            />
            <span className={cx(styles.icon, styles.linkIcon)} aria-hidden="true" />
          </Field>
          <Field label={text.photoUrl} error={errors.photo}>
            <input
              ref={photoUrlRef}
              className={styles.input}
              name="photoUrl"
              value={photoUrl}
              placeholder={text.photoUrlPlaceholder}
              inputMode="url"
              autoComplete="off"
              onChange={(event) => changePhotoUrl(event.target.value)}
            />
            {photoUrl || previewUrl.startsWith('data:') ? (
              <button
                className={styles.clear}
                type="button"
                aria-label={text.clearPhoto}
                onClick={() => changePhotoUrl('')}
              >
                <CloseMark />
              </button>
            ) : null}
            <span className={cx(styles.icon, styles.linkIcon)} aria-hidden="true" />
          </Field>
          <div className={styles.pair}>
            <Field label={text.price} error={errors.price}>
              <input
                className={styles.input}
                name="price"
                value={price}
                placeholder={text.pricePlaceholder}
                inputMode="decimal"
                autoComplete="off"
                onChange={(event) => {
                  setPrice(event.target.value);
                  clearError('price');
                }}
              />
            </Field>
            <Field label={text.category}>
              <CategorySelect value={category} onChange={setCategory} />
            </Field>
          </div>
        </div>
      </div>

      <div className={styles.group} role="radiogroup" aria-label={text.desire}>
        <span className={styles.label}>{text.desire}</span>
        <div className={styles.desires}>
          {GIFT_DESIRES.map((item, index) => (
            <button
              key={item}
              className={cx('px', styles.desire, desire === item && styles.desireOn)}
              type="button"
              role="radio"
              aria-checked={desire === item}
              onClick={() => setDesire(item)}
            >
              <span className={styles.hearts} aria-hidden="true">
                {Array.from({ length: index + 1 }, (_, heart) => (
                  <span key={heart} className={styles.heart} />
                ))}
              </span>
              {text.desires[item]}
            </button>
          ))}
        </div>
      </div>

      <Field label={text.comment} error={errors.comment}>
        <input
          className={styles.input}
          name="comment"
          value={comment}
          placeholder={text.commentPlaceholder}
          autoComplete="off"
          onChange={(event) => {
            setComment(event.target.value);
            clearError('comment');
          }}
        />
      </Field>

      <div className={styles.actions}>
        <Button variant="link" className={styles.cancel} onClick={closeModal}>
          {text.cancel}
        </Button>
        <Button type="submit" variant="pink" className={styles.save} loading={saving}>
          <span className={cx(styles.icon, styles.check)} aria-hidden="true" />
          {gift ? t.gift.editSave : text.save}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  const errorId = useId();
  return (
    <label className={styles.field} aria-describedby={error ? errorId : undefined}>
      <span className={styles.label}>{label}</span>
      <span className={cx('px', styles.control, error && styles.invalid)}>{children}</span>
      {error && (
        <span className={styles.error} id={errorId}>
          * {error}
        </span>
      )}
    </label>
  );
}

function CategorySelect({ value, onChange }: { value: GiftCategory; onChange: (next: GiftCategory) => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={triggerRef}
        className={styles.selectTrigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {text.categories[value]}
        <span className={styles.caret} aria-hidden="true" />
      </button>
      {open && (
        <CategoryMenu
          value={value}
          triggerRef={triggerRef}
          onSelect={(next) => {
            onChange(next);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function CategoryMenu({
  value,
  triggerRef,
  onSelect,
  onClose,
}: {
  value: GiftCategory;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onSelect: (next: GiftCategory) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    function place() {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const control = trigger.closest('span') ?? trigger;
      const rect = control.getBoundingClientRect();
      const height = menu.offsetHeight;
      const gap = 8;
      const view = 12;
      let top = rect.bottom + gap;
      if (top + height > window.innerHeight - view) top = rect.top - height - gap;
      if (top < view) top = view;
      setPosition({ top, left: rect.left, width: rect.width });
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [triggerRef]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <div className={styles.menuGlow} style={position ?? { visibility: 'hidden', top: 0, left: 0 }}>
      <div
        ref={menuRef}
        className={cx('px', styles.menu)}
        style={position ? { width: position.width } : undefined}
        role="listbox"
        aria-label={text.category}
      >
        {GIFT_CATEGORIES.map((item) => (
          <button
            key={item}
            className={cx(styles.menuItem, item === value && styles.menuItemOn)}
            type="button"
            role="option"
            aria-selected={item === value}
            onClick={() => onSelect(item)}
          >
            {text.categories[item]}
          </button>
        ))}
      </div>
    </div>,
    document.body,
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
