import { refreshSession } from '@/ref/session';

/**
 * Calls one of the reference's server actions (they run on the server, see the server's src/ref/index.ts) with the
 * form's fields, then goes where the action redirects, as Next does after a form's server action.
 */
export async function runServerAction(url: string, formData: FormData = new FormData()): Promise<void> {
  const res = await fetch(url, { method: 'POST', body: formData, headers: { 'x-server-action': '1' } });
  const { redirect } = (await res.json().catch(() => ({ redirect: null }))) as { redirect: string | null };
  await refreshSession();
  if (redirect) window.location.assign(redirect);
}
