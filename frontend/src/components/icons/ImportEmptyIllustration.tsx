export default function ImportEmptyIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 170 150"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* floating "?" card, peeking out behind the box */}
      <g transform="rotate(8 145 48)">
        <rect x="128" y="26" width="34" height="44" rx="6" fill="#ffffff" stroke="#d1d5db" strokeWidth="1.5" />
        <text x="145" y="55" fontSize="20" fontWeight="700" fill="#9ca3af" textAnchor="middle">
          ?
        </text>
      </g>

      {/* box stand + base */}
      <rect x="98" y="116" width="22" height="7" rx="2" fill="#059669" />
      <rect x="86" y="123" width="46" height="6" rx="3" fill="#059669" />

      {/* green box with sad face */}
      <rect x="70" y="54" width="78" height="62" rx="10" fill="#34d399" stroke="#059669" strokeWidth="2" />
      <circle cx="98" cy="82" r="3" fill="#065f46" />
      <circle cx="120" cy="82" r="3" fill="#065f46" />
      <path d="M96 96 Q109 102 122 96" stroke="#065f46" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* person pushing */}
      <line x1="41" y1="87" x2="70" y2="82" stroke="#9aa4b2" strokeWidth="7" strokeLinecap="round" />
      <path d="M20 78 H41 L45 111 H16 Z" fill="#9aa4b2" />
      <rect x="16" y="108" width="9" height="23" rx="3.5" fill="#9aa4b2" />
      <rect x="35" y="108" width="9" height="23" rx="3.5" fill="#828da0" />
      <circle cx="29" cy="66" r="10" fill="#9aa4b2" />

      {/* small leaves */}
      <path d="M8 132 Q2 118 14 110 Q20 122 8 132 Z" fill="#6ee7b7" />
      <path d="M14 134 Q6 126 10 112 Q22 118 14 134 Z" fill="#34d399" />
      <line x1="14" y1="134" x2="18" y2="140" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
