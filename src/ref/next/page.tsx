import type { ComponentType } from 'react';
import { useParams, useSearchParams } from 'react-router';

/**
 * Renders a reference page the way Next does: with `params` (and `searchParams`) props, each a promise the page
 * reads with `use()`. The promises are already settled (marked so React reads them without waiting), and the same
 * promise is handed out for the same values, so `use()` sees a stable value.
 */
type Settled<T> = Promise<T> & { status: 'fulfilled'; value: T };
const cache = new Map<string, Settled<unknown>>();

function settled<T>(value: T): Settled<T> {
  const key = JSON.stringify(value);
  let promise = cache.get(key) as Settled<T> | undefined;
  if (!promise) {
    promise = Object.assign(Promise.resolve(value), { status: 'fulfilled' as const, value });
    cache.set(key, promise);
  }
  return promise;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each page names its own params
export function NextPage({ page: Page }: { page: ComponentType<any> }) {
  const params = useParams();
  const [search] = useSearchParams();
  return <Page params={settled({ ...params })} searchParams={settled(Object.fromEntries(search))} />;
}
