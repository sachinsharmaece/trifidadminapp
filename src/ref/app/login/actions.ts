// Stands in for the reference's app/login/actions.ts (a server action): the form calls the same action on the server.
import { runServerAction } from '@/ref/next/actions';

export async function loginAction(formData: FormData) {
  await runServerAction('/api/actions/login', formData);
}
