// Ported from the reference (components/portal/OtpLoginForm.tsx): the code is the reference's; only import paths differ.
"use client";

import { useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

/** Shared mobile -> OTP -> verify flow, used by both the buyer and seller portal logins. */
export function OtpLoginForm({ partyType, dashboardPath }: { partyType: "BUYER" | "SELLER"; dashboardPath: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/portal/otp/request", {
        method: "POST",
        body: JSON.stringify({ partyType, mobile }),
      });
      if (!res.ok) {
        const { message: msg } = await readApiError(res);
        setError(msg);
        return;
      }
      const data = await res.json();
      setMessage(data.message);
      setStep("otp");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/portal/otp/verify", {
        method: "POST",
        body: JSON.stringify({ partyType, mobile, otp }),
      });
      if (!res.ok) {
        const { message: msg } = await readApiError(res);
        setError(msg);
        return;
      }
      router.push(dashboardPath);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (step === "mobile") {
    return (
      <form onSubmit={requestCode} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Mobile number
          <input
            type="tel"
            inputMode="numeric"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            autoComplete="tel"
            placeholder="10-digit mobile number"
            className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base focus:border-zinc-500 focus:outline-none sm:text-sm"
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="min-h-11 mt-2 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Send code
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="flex flex-col gap-4">
      {message && <p className="text-sm text-zinc-600">{message}</p>}
      <label className="flex flex-col gap-1 text-sm text-zinc-700">
        Enter the 6-digit code
        <input
          type="text"
          inputMode="numeric"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
          autoComplete="one-time-code"
          className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base tracking-widest focus:border-zinc-500 focus:outline-none sm:text-sm"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="min-h-11 mt-2 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        Verify and sign in
      </button>
      <button
        type="button"
        onClick={() => {
          setStep("mobile");
          setOtp("");
          setError(null);
        }}
        className="text-xs text-zinc-500 underline"
      >
        Use a different mobile number
      </button>
    </form>
  );
}
