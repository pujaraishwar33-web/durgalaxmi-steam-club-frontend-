import { useEffect } from 'react';
import { matchPath } from 'react-router-dom';

export const CLUB_TITLE_SUFFIX = 'Durgalaxmi STEAM Club';

const STATIC_ROUTE_TITLES: ReadonlyArray<{ path: string; title: string }> = [
  { path: '/', title: 'Home' },
  { path: '/about', title: 'About Us' },
  { path: '/team', title: 'Our Team' },
  { path: '/projects', title: 'Projects' },
  { path: '/events', title: 'Events' },
  { path: '/gallery', title: 'Gallery' },
  { path: '/news', title: 'News' },
  { path: '/contact', title: 'Contact' },
];

const DYNAMIC_DETAIL_PATTERNS = ['/events/:id', '/news/:slug'] as const;

export function formatDocumentTitle(pageTitle?: string | null): string {
  const trimmed = pageTitle?.trim();
  return trimmed ? `${trimmed} | ${CLUB_TITLE_SUFFIX}` : CLUB_TITLE_SUFFIX;
}

export function resolveStaticRouteTitle(pathname: string): string | null {
  for (const route of STATIC_ROUTE_TITLES) {
    if (matchPath({ path: route.path, end: true }, pathname)) {
      return formatDocumentTitle(route.title);
    }
  }

  for (const pattern of DYNAMIC_DETAIL_PATTERNS) {
    if (matchPath({ path: pattern, end: true }, pathname)) {
      return null;
    }
  }

  return formatDocumentTitle('Page Not Found');
}

export function useDocumentTitle(pageTitle?: string | null): void {
  useEffect(() => {
    document.title = formatDocumentTitle(pageTitle);
  }, [pageTitle]);
}
