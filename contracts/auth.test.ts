import { describe, expect, it } from 'vitest';
import { emailSchema, passwordSchema, signInSchema, signUpSchema } from './auth';

describe('emailSchema', () => {
  it('lowercases a valid address', () => {
    const parsed = emailSchema.safeParse('  Liza@Example.COM ');
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data).toBe('liza@example.com');
  });

  it('rejects an empty or malformed address', () => {
    expect(emailSchema.safeParse('').success).toBe(false);
    expect(emailSchema.safeParse('liza').success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('enforces length', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(false);
    expect(passwordSchema.safeParse('12345678').success).toBe(true);
  });
});

describe('sign-in / sign-up', () => {
  it('signs in with email and a non-empty password', () => {
    expect(signInSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
    expect(signInSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });

  it('requires a name on sign-up', () => {
    expect(signUpSchema.safeParse({ name: 'Лиза', email: 'a@b.co', password: '12345678' }).success).toBe(true);
    expect(signUpSchema.safeParse({ name: '', email: 'a@b.co', password: '12345678' }).success).toBe(false);
  });
});
