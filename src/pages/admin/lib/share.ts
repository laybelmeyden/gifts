/** Доля для полоски: 0, если пусто; иначе хотя бы 6%, чтобы единица была видна. */
export function barShare(count: number, total: number) {
  if (count <= 0 || total <= 0) return 0;
  return Math.min(100, Math.max(6, Math.round((count / total) * 100)));
}
