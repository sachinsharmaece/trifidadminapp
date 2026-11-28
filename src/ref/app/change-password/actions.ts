// Stands in for the reference's app/change-password/actions.ts (a server action): the form calls the same action on the server.
import { runServerAction } from '@/ref/next/actions';

export async function changePasswordAction(formData: FormData) {
  await runServerAction('/api/actions/change-password', formData);
}
