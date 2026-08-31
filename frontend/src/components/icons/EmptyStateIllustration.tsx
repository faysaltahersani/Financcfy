export default function EmptyStateIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* sparkles */}
      <circle cx="178" cy="50" r="2" fill="#cbd5e1" />
      <line x1="185" y1="38" x2="190" y2="33" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <line x1="169" y1="30" x2="173" y2="26" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />

      {/* monitor stand + base */}
      <rect x="118" y="117" width="22" height="7" rx="2" fill="#b7cdd2" />
      <rect x="106" y="124" width="46" height="6" rx="3" fill="#b7cdd2" />

      {/* antenna */}
      <line x1="150" y1="55" x2="158" y2="39" stroke="#b7cdd2" strokeWidth="3" strokeLinecap="round" />
      <circle cx="158" cy="35" r="4" fill="#dcebee" stroke="#b7cdd2" strokeWidth="2" />

      {/* monitor body with sad face */}
      <rect x="90" y="54" width="78" height="63" rx="10" fill="#dcebee" stroke="#b7cdd2" strokeWidth="2" />
      <circle cx="118" cy="82" r="3" fill="#8ba7ae" />
      <circle cx="140" cy="82" r="3" fill="#8ba7ae" />
      <path d="M116 96 Q129 102 142 96" stroke="#8ba7ae" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* person pushing */}
      <line x1="61" y1="87" x2="90" y2="82" stroke="#9aa4b2" strokeWidth="7" strokeLinecap="round" />
      <path d="M40 78 H61 L65 111 H36 Z" fill="#9aa4b2" />
      <rect x="36" y="108" width="9" height="23" rx="3.5" fill="#9aa4b2" />
      <rect x="55" y="108" width="9" height="23" rx="3.5" fill="#828da0" />
      <circle cx="49" cy="66" r="10" fill="#9aa4b2" />
    </svg>
  );
}
