// Ported from the reference (app/portal/buyer/login/page.tsx): the code is the reference's; only import paths differ.
import { OtpLoginForm } from "@/ref/components/portal/OtpLoginForm";

export default function BuyerPortalLoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-zinc-900">TriFid — Buyer Portal</h1>
        <p className="mb-6 text-sm text-zinc-500">Sign in with your registered mobile number.</p>
        <OtpLoginForm partyType="BUYER" dashboardPath="/portal/buyer/dashboard" />
      </div>
    </div>
  );
}
