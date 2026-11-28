'use client';

import { t } from '@contracts/i18n';
import { cx } from '@shared/lib';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { calendarCells, formatDateParts, parseDateParts, sameDate, shiftMonth, todayParts } from '../lib/date';
import styles from './DateCalendar.module.css';

const text = t.createWishlist;

type DateCalendarProps = {
  value: string;
  anchorRef: RefObject<HTMLElement | null>;
  onSelect: (next: string) => void;
  onClose: () => void;
};

type PopupPosition = { top: number; left: number };

export function DateCalendar({ value, anchorRef, onSelect, onClose }: DateCalendarProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const selected = parseDateParts(value);
  const today = todayParts();
  const initial = selected ?? today;
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const [position, setPosition] = useState<PopupPosition | null>(null);
  const cells = calendarCells(viewYear, viewMonth);

  useLayoutEffect(() => {
    function place() {
      const anchor = anchorRef.current;
      const popup = popupRef.current;
      if (!anchor || !popup) return;
      const rect = anchor.getBoundingClientRect();
      const width = popup.offsetWidth;
      const height = popup.offsetHeight;
      const gap = 8;
      const view = 12;
      let left = rect.left;
      if (left + width > window.innerWidth - view) left = window.innerWidth - width - view;
      if (left < view) left = view;
      let top = rect.bottom + gap;
      if (top + height > window.innerHeight - view) top = rect.top - height - gap;
      if (top < view) top = view;
      setPosition({ top, left });
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchorRef, viewYear, viewMonth]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popupRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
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
  }, [anchorRef, onClose]);

  function go(delta: number) {
    const next = shiftMonth(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  return createPortal(
    <div className={styles.glow} style={position ?? { visibility: 'hidden', top: 0, left: 0 }}>
      <div ref={popupRef} className={cx('px', styles.popup)} role="dialog" aria-label={text.pickDate}>
        <div className={styles.head}>
          <button className={cx('px', styles.nav)} type="button" aria-label={text.prevMonth} onClick={() => go(-1)}>
            <span className={cx(styles.arrow, styles.prev)} aria-hidden="true" />
          </button>
          <span className={styles.month}>
            {text.months[viewMonth]} {viewYear}
          </span>
          <button className={cx('px', styles.nav)} type="button" aria-label={text.nextMonth} onClick={() => go(1)}>
            <span className={cx(styles.arrow, styles.next)} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.weekdays}>
          {text.weekdays.map((day) => (
            <span key={day} className={styles.weekday}>
              {day}
            </span>
          ))}
        </div>
        <div className={styles.days}>
          {cells.map((cell) => {
            const isSelected = sameDate(selected, cell);
            const isToday = sameDate(today, cell);
            return (
              <button
                key={`${cell.year}-${cell.month}-${cell.day}`}
                className={cx(
                  'px',
                  styles.day,
                  !cell.inMonth && styles.outside,
                  isToday && styles.today,
                  isSelected && styles.selected,
                )}
                type="button"
                aria-label={formatDateParts(cell)}
                aria-pressed={isSelected}
                onClick={() => onSelect(formatDateParts(cell))}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
