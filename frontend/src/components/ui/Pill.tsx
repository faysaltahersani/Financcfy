export type PillTone = "success" | "warning" | "danger" | "neutral" | "info";

const TONE_CLASSES: Record<PillTone, string> = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-600",
  neutral: "bg-slate-100 text-slate-600",
  info: "bg-sky-100 text-sky-700",
};

export default function Pill({ tone, children }: { tone: PillTone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
