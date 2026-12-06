import { z } from 'zod';
import { emailSchema, nameSchema } from './auth';
import { t } from './i18n';

const reservedHandles = new Set([
  'admin',
  'api',
  'auth',
  'gifts',
  'list',
  'login',
  'me',
  'profile',
  'register',
  'rules',
  'sign-in',
  'sign-up',
  'u',
]);

const HANDLE_MIN = 2;
const HANDLE_MAX = 24;
const v = t.validation;

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(HANDLE_MIN, v.handleMin(HANDLE_MIN))
  .max(HANDLE_MAX, v.handleMax(HANDLE_MAX))
  .regex(/^[a-z][a-z0-9_]*$/, v.handleFormat)
  .refine((value) => !reservedHandles.has(value), v.handleReserved);

/** 96 при 2026 → 1996; 24 → 2024. Окно — последние 100 лет. */
export function yearFromShort(yy: number, nowYear = new Date().getFullYear()) {
  const two = nowYear % 100;
  return yy <= two ? nowYear - two + yy : nowYear - two - 100 + yy;
}

export const birthdaySchema = z
  .string()
  .trim()
  .refine((value) => value === '' || /^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])(\.\d{2})?$/.test(value), v.birthdayFormat)
  .refine((value) => {
    if (!value) return true;
    const [dayText, monthText, yearText] = value.split('.');
    const day = Number(dayText);
    const month = Number(monthText);
    if (!yearText) {
      const days = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month] ?? 0;
      return day <= days;
    }
    const year = yearFromShort(Number(yearText));
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }, v.birthdayFormat);

export const updateProfileSchema = z.object({
  name: nameSchema,
  handle: handleSchema,
  email: emailSchema,
  birthday: birthdaySchema,
  showBookings: z.boolean(),
  mailBookings: z.boolean(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export type ProfileStats = {
  lists: number;
  wishes: number;
  received: number;
};

export type ProfileFields = {
  name: string;
  email: string;
  handle: string | null;
  birthday: string | null;
  showBookings: boolean;
  mailBookings: boolean;
};
