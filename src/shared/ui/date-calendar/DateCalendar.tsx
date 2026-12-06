'use client';

import { t } from '@contracts/i18n';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import {
  calendarCells,
  formatDateParts,
  parseDateParts,
  sameDate,
  shiftMonth,
  todayParts,
  YEAR_GRID,
  yearGrid,
  yearGridStart,
} from '../../lib/date';
import { cx } from '../../lib';
import styles from './DateCalendar.module.css';

const text = t.createWishlist;

type DateCalendarProps = {
  value: string;
  anchorRef: RefObject<HTMLElement | null>;
  onSelect: (next: string) => void;
  onClose: () => void;
};

type PopupPosition = { top: number; left: number };
type CalendarView = 'days' | 'months' | 'years';

export function DateCalendar({ value, anchorRef, onSelect, onClose }: DateCalendarProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const selected = parseDateParts(value);
  const today = todayParts();
  const initial = selected ?? today;
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const [view, setView] = useState<CalendarView>('days');
  const [position, setPosition] = useState<PopupPosition | null>(null);
  const cells = calendarCells(viewYear, viewMonth);
  const years = yearGrid(viewYear);
  const yearFrom = yearGridStart(viewYear);
  const yearTo = yearFrom + YEAR_GRID - 1;

  useLayoutEffect(() => {
    function place() {
      const anchor = anchorRef.current;
      const popup = popupRef.current;
      if (!anchor || !popup) return;
      const rect = anchor.getBoundingClientRect();
      const width = popup.offsetWidth;
      const height = popup.offsetHeight;
      const gap = 8;
      const edge = 12;
      let left = rect.left;
      if (left + width > window.innerWidth - edge) left = window.innerWidth - width - edge;
      if (left < edge) left = edge;
      let top = rect.bottom + gap;
      if (top + height > window.innerHeight - edge) top = rect.top - height - gap;
      if (top < edge) top = edge;
      setPosition({ top, left });
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchorRef, view, viewYear, viewMonth]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popupRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (view !== 'days') setView('days');
      else onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [anchorRef, onClose, view]);

  function go(delta: number) {
    if (view === 'years') {
      setViewYear(viewYear + delta * YEAR_GRID);
      return;
    }
    if (view === 'months') {
      setViewYear(viewYear + delta);
      return;
    }
    const next = shiftMonth(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  const prevLabel = view === 'years' ? text.prevYears : view === 'months' ? text.prevYear : text.prevMonth;
  const nextLabel = view === 'years' ? text.nextYears : view === 'months' ? text.nextYear : text.nextMonth;

  return createPortal(
    <div className={styles.glow} style={position ?? { visibility: 'hidden', top: 0, left: 0 }}>
      <div ref={popupRef} className={cx('px', styles.popup)} role="dialog" aria-label={text.pickDate}>
        <div className={styles.head}>
          <button className={cx('px', styles.nav)} type="button" aria-label={prevLabel} onClick={() => go(-1)}>
            <span className={cx(styles.arrow, styles.prev)} aria-hidden="true" />
          </button>
          <div className={styles.title}>
            {view === 'years' ? (
              <span className={styles.range}>
                {yearFrom}–{yearTo}
              </span>
            ) : (
              <>
                {view === 'days' && (
                  <button
                    className={styles.caption}
                    type="button"
                    aria-label={text.pickMonth}
                    onClick={() => setView('months')}
                  >
                    {text.months[viewMonth]}
                  </button>
                )}
                <button
                  className={styles.caption}
                  type="button"
                  aria-label={text.pickYear}
                  onClick={() => setView('years')}
                >
                  {viewYear}
                </button>
              </>
            )}
          </div>
          <button className={cx('px', styles.nav)} type="button" aria-label={nextLabel} onClick={() => go(1)}>
            <span className={cx(styles.arrow, styles.next)} aria-hidden="true" />
          </button>
        </div>

        {view === 'days' && (
          <>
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
                    aria-current={isToday ? 'date' : undefined}
                    aria-pressed={isSelected}
                    onClick={() => onSelect(formatDateParts(cell))}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {view === 'months' && (
          <div className={styles.picks}>
            {text.months.map((label, month) => {
              const isSelected = selected?.year === viewYear && selected.month === month;
              const isToday = today.year === viewYear && today.month === month;
              return (
                <button
                  key={label}
                  className={cx('px', styles.pick, isToday && styles.today, isSelected && styles.selected)}
                  type="button"
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => {
                    setViewMonth(month);
                    setView('days');
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {view === 'years' && (
          <div className={styles.picks}>
            {years.map((year) => {
              const isSelected = selected?.year === year;
              const isToday = today.year === year;
              return (
                <button
                  key={year}
                  className={cx('px', styles.pick, isToday && styles.today, isSelected && styles.selected)}
                  type="button"
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => {
                    setViewYear(year);
                    setView('days');
                  }}
                >
                  {year}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
