'use client';

import { useCallback, useLayoutEffect, useState } from 'react';

export type TileSize = {
  minWidth: number;
  minHeight: number;
};

export type FitPage = {
  pageSize: number;
  columns: number;
};

/** Ищем ширину/высоту у сетки или у предков: пустая сетка часто схлопывается в 0. */
function slotSize(el: HTMLElement) {
  let width = 0;
  let height = 0;
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (width < 1 && node.clientWidth > 0) width = node.clientWidth;
    if (height < 1 && node.clientHeight > 0) height = node.clientHeight;
    if (width >= 1 && height >= 1) break;
  }
  if (width < 1 && typeof document !== 'undefined') width = document.documentElement.clientWidth;
  return { width, height };
}

function columnCount(el: HTMLElement, width: number, minWidth: number) {
  const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
  return Math.max(1, Math.floor((width + gap) / (minWidth + gap)));
}

export function fitPageSize(el: HTMLElement, tile: TileSize, singleColumnPageSize?: number): FitPage | null {
  const { width, height } = slotSize(el);
  if (width < 1) return null;
  const cols = columnCount(el, width, tile.minWidth);
  if (singleColumnPageSize && cols <= 1) return { pageSize: singleColumnPageSize, columns: cols };
  const gapY = parseFloat(getComputedStyle(el).rowGap) || 0;
  const rows = height < 1 ? 1 : Math.max(1, Math.floor((height + gapY) / (tile.minHeight + gapY)));
  return { pageSize: cols * rows, columns: cols };
}

type FitPageOptions = {
  /** Не дергать размер страницы на каждый пиксель ресайза — карточки не мигают. */
  delay?: number;
  /** Одна колонка: не считать ряды по высоте, а показать столько карточек. */
  singleColumnPageSize?: number;
};

const FALLBACK_PAGE_SIZE = 8;

export function useFitPageSize(tile: TileSize, options: FitPageOptions = {}) {
  const { delay = 160, singleColumnPageSize } = options;
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [fit, setFit] = useState<FitPage | null>(null);
  const gridRef = useCallback((node: HTMLElement | null) => {
    setEl((current) => (current === node ? current : node));
  }, []);

  useLayoutEffect(() => {
    if (!el) return;

    let alive = true;
    let ready = false;
    let timer = 0;
    let raf = 0;
    let frames = 0;
    const fallback: FitPage = { pageSize: singleColumnPageSize ?? FALLBACK_PAGE_SIZE, columns: 1 };

    const commit = (next: FitPage) => {
      if (!alive) return;
      ready = true;
      setFit((current) =>
        current && current.pageSize === next.pageSize && current.columns === next.columns ? current : next,
      );
    };

    const apply = () => {
      const next = fitPageSize(el, tile, singleColumnPageSize);
      if (next == null) return false;
      commit(next);
      return true;
    };

    const retry = () => {
      if (apply()) return;
      if (frames++ < 10) {
        raf = requestAnimationFrame(retry);
        return;
      }
      commit(fallback);
    };

    retry();

    const observer = new ResizeObserver(() => {
      if (!ready) {
        apply();
        return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        apply();
      }, delay);
    });
    observer.observe(el);
    if (el.parentElement) observer.observe(el.parentElement);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [el, tile, delay, singleColumnPageSize]);

  return { gridRef, pageSize: fit?.pageSize ?? null, columns: fit?.columns ?? 0 };
}
