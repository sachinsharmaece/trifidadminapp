import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';

/** Stand-in for "next/link": the same `<Link href>`, on React Router. */
type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | { pathname?: string; query?: Record<string, string> };
  children?: ReactNode;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
};

export default function Link({ href, prefetch: _prefetch, scroll: _scroll, replace, ...rest }: Props) {
  const to =
    typeof href === 'string'
      ? href
      : `${href.pathname ?? ''}${href.query ? `?${new URLSearchParams(href.query).toString()}` : ''}`;
  return <RouterLink to={to} replace={replace} {...rest} />;
}
