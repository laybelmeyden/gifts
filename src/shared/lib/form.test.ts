import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { fieldErrors } from './form';

describe('fieldErrors', () => {
  it('keeps the first message per field', () => {
    const schema = z.object({
      title: z.string().min(1, 'нужно название').max(2, 'слишком длинное'),
      price: z.string().min(1, 'нужна цена'),
    });
    const parsed = schema.safeParse({ title: '', price: '' });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(fieldErrors(parsed.error)).toEqual({
      title: 'нужно название',
      price: 'нужна цена',
    });
  });
});
