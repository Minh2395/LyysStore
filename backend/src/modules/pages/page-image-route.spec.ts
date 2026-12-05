import { normalizePageImageRoute } from './page-image-route';

describe('normalizePageImageRoute', () => {
  it.each(['register', '/register', '/auth/register/'])(
    'normalizes %s to the registered Register route',
    (route) => {
      expect(normalizePageImageRoute(route)).toBe('/auth/register');
    },
  );
});
