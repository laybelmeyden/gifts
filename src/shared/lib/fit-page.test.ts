import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitPageSize, type TileSize } from './fit-page';

const wishlist: TileSize = { minWidth: 279, minHeight: 240 };
const giftRow: TileSize = { minWidth: 509, minHeight: 100 };

type Box = {
  clientWidth: number;
  clientHeight: number;
  parentElement: Box | null;
};

function box(width: number, height: number, parent: Box | null = null): Box {
  return { clientWidth: width, clientHeight: height, parentElement: parent };
}

function el(node: Box) {
  return node as unknown as HTMLElement;
}

describe('fitPageSize', () => {
  beforeEach(() => {
    vi.stubGlobal('getComputedStyle', () => ({ columnGap: '14px', rowGap: '14px' }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null when nothing has width', () => {
    expect(fitPageSize(el(box(0, 0)), wishlist, 5)).toBeNull();
  });

  it('takes width and height from an ancestor if the grid is collapsed', () => {
    const grid = box(0, 0, box(800, 520));
    expect(fitPageSize(el(grid), wishlist, 5)).toEqual({ pageSize: 4, columns: 2 });
  });

  it('still shows a row when height is 0 so the loader does not spin forever', () => {
    expect(fitPageSize(el(box(600, 0)), wishlist, 5)).toEqual({ pageSize: 2, columns: 2 });
  });

  it('uses the stack page size for a single column even without height', () => {
    expect(fitPageSize(el(box(400, 0)), wishlist, 5)).toEqual({ pageSize: 5, columns: 1 });
  });

  it('fits gift rows into columns and rows', () => {
    expect(fitPageSize(el(box(1100, 400)), giftRow)).toEqual({ pageSize: 6, columns: 2 });
  });
});
