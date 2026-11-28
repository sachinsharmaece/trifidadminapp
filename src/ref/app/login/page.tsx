// Ported from the reference (app/login/page.tsx). The reference reads `searchParams` on the server; here the page reads the same `?error=` in the browser.
import { useSearchParams } from "@/ref/next/navigation";
import { loginAction } from "@/ref/app/login/actions";

export default function LoginPage() {
  const error = useSearchParams().get("error");

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-zinc-900">TriFid Admin</h1>
        <p className="mb-6 text-sm text-zinc-500">Staff sign in — test database only.</p>

        {error && (
          <p className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Incorrect email or password.
          </p>
        )}

        <form action={loginAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="rounded border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="mt-2 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-xs text-zinc-400">
          Demo users: admin / purchase / sales / logistics / accounts / controller / founder
          @trifid.test, password &quot;demo1234&quot;.
        </p>
      </div>
    </div>
  );
}
