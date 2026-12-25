"use client";

import { CheckCircle2, CircleSlash, Gauge } from "lucide-react";
import { useMyEligibility } from "@/hooks/insights/actions";
import { formatCurrency } from "@/lib/utils";
import { SACCO_CONFIG } from "@/lib/sacco-config";

// "How much can I borrow?": each active loan product, whether the member can
// apply now and the highest amount their records allow, with the reason.
export function LoanEligibilityCard() {
  if (!SACCO_CONFIG.enableLoanEligibility) return null;
  return <EligibilityCard />;
}

function EligibilityCard() {
  const { data, isLoading, isError } = useMyEligibility();

  return (
    <div className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-stone-100 px-4 py-3">
        <Gauge className="size-4 text-stone-500" />
        <h3 className="text-sm font-semibold text-stone-900">How much can I borrow?</h3>
      </div>
      <div className="divide-y divide-stone-100">
        {isLoading && <p className="px-4 py-3 text-sm text-stone-500">Checking your records...</p>}
        {isError && <p className="px-4 py-3 text-sm text-stone-500">Couldn&apos;t check right now. Try again later.</p>}
        {data?.products?.length === 0 && <p className="px-4 py-3 text-sm text-stone-500">No loan products are open yet.</p>}
        {data?.products?.map((p) => (
          <div key={p.reference} className="space-y-1 px-4 py-3">
            <div className="flex items-start gap-2">
              {p.eligible
                ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                : <CircleSlash className="mt-0.5 size-4 shrink-0 text-stone-400" />}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-stone-900">{p.product}</p>
                <p className="text-xs text-stone-500">
                  {p.interest_rate}% {String(p.interest_method || "").toLowerCase()}
                  {p.max_term_months ? `, up to ${p.max_term_months} months` : ""}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-stone-900">
                {!p.eligible ? "Not yet" : p.max_amount == null ? "No set limit" : `Up to ${formatCurrency(p.max_amount)}`}
              </p>
            </div>
            {(p.eligible ? p.basis : p.reasons)?.map((t) => (
              <p key={t} className="pl-6 text-xs text-stone-500">{t}</p>
            ))}
          </div>
        ))}
      </div>
      {data?.note && <p className="border-t border-stone-100 px-4 py-2 text-[11px] text-stone-400">{data.note}</p>}
    </div>
  );
}
