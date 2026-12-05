export function normalizePageImageRoute(routePath: string) {
  const trimmed = routePath.trim().toLowerCase();
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const normalized =
    withLeadingSlash === '/' ? '/' : withLeadingSlash.replace(/\/+$/, '');
  return normalized === '/register' ? '/auth/register' : normalized;
}
