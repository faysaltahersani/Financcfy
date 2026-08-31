"use client";

export default function DashboardGreeting() {
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="leading-tight">
      <p className="text-base font-bold text-slate-900">Hello, Md Tanzil Ul Raheem! 👋</p>
      <p className="text-xs text-gray-400">{today}</p>
    </div>
  );
}
