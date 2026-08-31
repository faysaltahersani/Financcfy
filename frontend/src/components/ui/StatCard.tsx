export type StatTone = "teal" | "green" | "tan" | "gray" | "red";

const ICON_TONE: Record<StatTone, string> = {
  teal: "bg-brand-600",
  green: "bg-emerald-500",
  tan: "bg-amber-400",
  gray: "bg-slate-500",
  red: "bg-rose-400",
};

const BLOCK_TONE: Record<StatTone, string> = {
  teal: "bg-brand-100",
  green: "bg-emerald-100",
  tan: "bg-amber-50",
  gray: "bg-slate-100",
  red: "bg-rose-50",
};

/** Stat pill with a colored +/-/= icon circle (Transactions, Chart of accounts). */
export function StatCard({
  tone,
  symbol,
  amount,
  label,
}: {
  tone: StatTone;
  symbol: "+" | "-" | "=";
  amount: string;
  label: string;
}) {
  return (
    <div className={`flex items-center gap-3 rounded-lg ${BLOCK_TONE[tone]} px-4 py-3.5`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${ICON_TONE[tone]}`}
      >
        {symbol}
      </span>
      <div>
        <p className="text-base font-bold text-slate-900">{amount}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

/** Flat colored stat block, no icon (Sales, Purchases). */
export function StatBlock({ tone, amount, label }: { tone: StatTone; amount: string; label: string }) {
  return (
    <div className={`rounded-lg px-4 py-3.5 ${BLOCK_TONE[tone]}`}>
      <p className="text-lg font-bold text-slate-900">{amount}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
