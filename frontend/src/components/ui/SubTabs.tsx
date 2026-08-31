export type SubTab = { key: string; label: string };

export default function SubTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: readonly SubTab[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex gap-6 overflow-x-auto border-b border-gray-200">
      {tabs.map(({ key, label }) => {
        const isActive = key === active;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`relative shrink-0 whitespace-nowrap pb-2.5 text-sm font-medium transition-colors ${
              isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {label}
            {isActive && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />}
          </button>
        );
      })}
    </div>
  );
}
