export default function Avatar({
  initials,
  className = "bg-brand-100 text-brand-800",
}: {
  initials: string;
  className?: string;
}) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${className}`}
    >
      {initials}
    </span>
  );
}
