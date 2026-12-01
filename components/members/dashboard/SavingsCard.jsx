import React from "react";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

const SavingsCard = ({ account, memberPath = "member" }) => {
  const ref = account?.reference || account?.account_number;
  return (
    <Link href={`/${memberPath}/savings/${ref}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 p-4 bg-white border border-stone-100 rounded hover:bg-stone-50 transition-colors shadow-sm cursor-pointer mb-2">
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none text-stone-900">
            {account?.account_type}
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            {account?.account_number}
          </p>
        </div>
        <div className="shrink-0 text-right font-semibold text-primary">
          {formatCurrency(account?.balance)}
        </div>
      </div>
    </Link>
  );
};

export default SavingsCard;
