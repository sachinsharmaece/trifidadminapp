// Stands in for the reference's app/logout-action.ts (a server action): the form calls the same action on the server.
import { runServerAction } from '@/ref/next/actions';

export async function logoutAction() {
  await runServerAction('/api/actions/logout');
}
