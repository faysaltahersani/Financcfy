import Avatar from "@/components/ui/Avatar";

export default function ReportCard({
  title,
  subtitle,
  dateRange,
  children,
}: {
  title: string;
  subtitle?: string;
  dateRange: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-6 py-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <Avatar initials="MT" className="mb-1 h-16 w-16 bg-brand-100 text-lg text-brand-800" />
        <p className="font-bold text-slate-900">{title}</p>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
        <p className="text-sm text-slate-500">{dateRange}</p>
      </div>

      <div className="mt-6">{children}</div>

      <div className="mt-8 flex items-end justify-between border-t border-gray-100 pt-4 text-xs text-slate-500">
        <div>
          <p className="text-slate-700">Md Tanzil Ul Raheem</p>
          <p className="border-t border-slate-300 pt-0.5 text-brand-700">Prepared by</p>
          <p className="mt-1 text-slate-400">https://accounts.financfy.com</p>
        </div>
        <div className="text-center">
          <p className="border-t border-slate-300 pt-0.5 text-brand-700">Verified by</p>
        </div>
        <div className="text-right">
          <p className="border-t border-slate-300 pt-0.5 text-brand-700">Authorized by</p>
          <p className="mt-1 text-slate-500">
            Report generated at: {new Date().toLocaleDateString("en-GB").split("/").join("/")}
          </p>
        </div>
      </div>
    </div>
  );
}
