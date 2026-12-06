import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { PASSWORD_MAX, PASSWORD_MIN } from '../../contracts/auth';
import { USER_ROLES } from '../../contracts/user';
import { db } from '../db';
import * as schema from '../db/schema';
import { sendResetPasswordMail } from '../mail';

function resolveBaseUrl(): string {
  return process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
}

const siteOrigins = ['https://pixelgifts.ru', 'https://www.pixelgifts.ru'];

export const auth = betterAuth({
  appName: 'PixelGifts',
  baseURL: resolveBaseUrl(),
  trustedOrigins: [...new Set([...siteOrigins, resolveBaseUrl()])],
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordMail({ to: user.email, url });
    },
  },
  user: {
    additionalFields: {
      role: {
        type: [...USER_ROLES],
        required: false,
        defaultValue: 'user',
        input: false,
      },
      handle: {
        type: 'string',
        required: false,
        input: false,
      },
      birthday: {
        type: 'string',
        required: false,
        input: false,
      },
      showBookings: {
        type: 'boolean',
        required: false,
        defaultValue: true,
        input: false,
      },
      mailBookings: {
        type: 'boolean',
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 40,
    customRules: {
      '/sign-in/*': { window: 60, max: 8 },
      '/sign-up/*': { window: 60, max: 3 },
      '/request-password-reset': { window: 60, max: 3 },
      '/reset-password': { window: 60, max: 8 },
    },
  },
  advanced: {
    ipAddress: {
      ipAddressHeaders: ['x-forwarded-for', 'x-real-ip'],
      trustedProxies: ['127.0.0.1', '::1'],
    },
  },
  plugins: [nextCookies()],
});
