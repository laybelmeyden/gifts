import { describe, expect, it } from 'vitest';
import { routes, safeNext, withNext } from './routes';

describe('routes', () => {
  it('encodes ids in nested paths', () => {
    expect(routes.wishlist('a b')).toBe('/list/a%20b');
    expect(routes.gift('wl', 'g/1')).toBe('/list/wl/g%2F1');
    expect(routes.friends).toBe('/friends');
    expect(routes.adminMail).toBe('/admin/mail');
    expect(routes.resetPassword).toBe('/reset-password');
    expect(routes.sharedGift('wl', 'g')).toBe('/w/wl/g');
    expect(routes.reserved('wl', 'g')).toBe('/w/wl/g/reserved');
  });
});

describe('safeNext', () => {
  it('allows an internal path', () => {
    expect(safeNext('/list')).toBe('/list');
    expect(safeNext('/list?x=1')).toBe('/list?x=1');
  });

  it('drops open redirects', () => {
    expect(safeNext('https://evil.com')).toBeNull();
    expect(safeNext('//evil.com')).toBeNull();
    expect(safeNext('/\\evil')).toBeNull();
    expect(safeNext('list')).toBeNull();
    expect(safeNext(null)).toBeNull();
  });
});

describe('withNext', () => {
  it('appends the return path', () => {
    expect(withNext(routes.signIn, '/list')).toBe('/sign-in?next=%2Flist');
    expect(withNext(routes.signUp, null)).toBe('/sign-up');
  });
});
