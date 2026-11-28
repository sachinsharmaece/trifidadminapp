// Ported from the reference (app/change-password/page.tsx). The reference reads `searchParams` on the server; here the page reads the same `?error=` in the browser.
import { useSearchParams } from "@/ref/next/navigation";
import { changePasswordAction } from "@/ref/app/change-password/actions";

const ERROR_MESSAGES: Record<string, string> = {
  wrong: "Current password is incorrect.",
  mismatch: "New password and confirmation don't match.",
  short: "New password must be at least 8 characters.",
};

export default function ChangePasswordPage() {
  const error = useSearchParams().get("error");

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-zinc-900">Change your password</h1>
        <p className="mb-6 text-sm text-zinc-500">
          Your password was set by an admin. Choose your own before continuing.
        </p>

        {error && ERROR_MESSAGES[error] && (
          <p className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {ERROR_MESSAGES[error]}
          </p>
        )}

        <form action={changePasswordAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Current password
            <input
              name="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base focus:border-zinc-500 focus:outline-none sm:text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            New password
            <input
              name="newPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base focus:border-zinc-500 focus:outline-none sm:text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Confirm new password
            <input
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base focus:border-zinc-500 focus:outline-none sm:text-sm"
            />
          </label>
          <button
            type="submit"
            className="mt-2 min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Change password
          </button>
        </form>
      </div>
    </div>
  );
}
