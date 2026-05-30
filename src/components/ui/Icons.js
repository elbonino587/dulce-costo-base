import React from "react";

export function IconInsumos({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M18 45 Q18 38 40 38 Q62 38 62 45 L62 58 Q62 68 40 68 Q18 68 18 58Z" fill="#f0e2c0" />
      <ellipse cx="40" cy="45" rx="22" ry="7" fill="#e8d8b8" />
      <path d="M28 38 Q28 30 40 30 Q52 30 52 38" fill="#d4b890" stroke="#d4b890" strokeWidth="2" />
      <path d="M25 50 Q40 47 55 50" stroke="#c4a870" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />
      <rect x="28" y="52" width="24" height="10" rx="3" fill="#f8f0dc" stroke="#d4b890" strokeWidth="1" />
      <text x="40" y="59.5" textAnchor="middle" fontSize="5.5" fill="#8a6030" fontFamily="'Nunito', sans-serif" fontWeight="800">HARINA</text>
      <rect x="50" y="22" width="7" height="18" rx="3.5" fill="#c8883a" transform="rotate(20 53 31)" />
      <ellipse cx="53" cy="23" rx="5" ry="3.5" fill="#d49848" transform="rotate(20 53 23)" />
      <ellipse cx="22" cy="60" rx="10" ry="6" fill="#f0c0c0" />
      <path d="M12 57 Q12 50 22 50 Q32 50 32 57" fill="#f8d0d0" />
      <ellipse cx="22" cy="50" rx="10" ry="3.5" fill="#ffe0e0" />
    </svg>
  );
}

export function IconRecetas({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="16" y="12" width="46" height="58" rx="6" fill="#fff4ea" />
      {[18,26,34,42,50,58,66].map((y,i) => (
        <ellipse key={i} cx="18" cy={y} rx="4" ry="3" fill="#c08850" />
      ))}
      <path d="M52 12 L52 30 L47 26 L42 30 L42 12Z" fill="#f4a0b0" />
      <rect x="26" y="40" width="26" height="10" rx="4" fill="#f8c8d0" />
      <rect x="28" y="33" width="22" height="9" rx="3" fill="#fce0b0" />
      <path d="M28 37 Q39 33 50 37" fill="#fff4ea" />
      <line x1="26" y1="54" x2="52" y2="54" stroke="#e8c8b0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="59" x2="46" y2="59" stroke="#e8c8b0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="56" y1="26" x2="64" y2="50" stroke="#f4a0b0" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="57" cy="24" rx="5" ry="7" fill="none" stroke="#f4a0b0" strokeWidth="2" />
      <text x="28" y="27" fontSize="8" fill="#f4a0b0">♥</text>
    </svg>
  );
}

export function IconCalculadora({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="16" y="12" width="48" height="58" rx="12" fill="#e8d0f8" />
      <rect x="22" y="18" width="36" height="14" rx="5" fill="#c8d8a0" />
      <text x="51" y="29" textAnchor="end" fontSize="8" fill="#506030" fontFamily="monospace" fontWeight="bold">123.45</text>
      <text x="26" y="29" fontSize="8" fill="#8a6030">♥</text>
      {["C","%","÷"].map((l,i) => (
        <g key={l}>
          <rect x={22+i*13} y="36" width="11" height="9" rx="3" fill="#f4a0b0" />
          <text x={27.5+i*13} y="43" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">{l}</text>
        </g>
      ))}
      <rect x="61" y="36" width="11" height="9" rx="3" fill="#c9a8e0" />
      <text x="66.5" y="43" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">×</text>
      {["7","8","9"].map((l,i) => (
        <g key={l}>
          <rect x={22+i*13} y="48" width="11" height="9" rx="3" fill="#f8f0e8" />
          <text x={27.5+i*13} y="55" textAnchor="middle" fontSize="7" fill="#8a5060" fontWeight="bold">{l}</text>
        </g>
      ))}
      <rect x="61" y="48" width="11" height="9" rx="3" fill="#c9a8e0" />
      <text x="66.5" y="55" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">–</text>
      {["4","5","6"].map((l,i) => (
        <g key={l}>
          <rect x={22+i*13} y="60" width="11" height="9" rx="3" fill="#f8f0e8" />
          <text x={27.5+i*13} y="67" textAnchor="middle" fontSize="7" fill="#8a5060" fontWeight="bold">{l}</text>
        </g>
      ))}
      <rect x="61" y="60" width="11" height="9" rx="3" fill="#f4a0b0" />
      <text x="66.5" y="67" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">+</text>
    </svg>
  );
}

export function IconFacturacion({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="16" y="12" width="36" height="48" rx="4" fill="#fff4f0" />
      <rect x="14" y="10" width="40" height="52" rx="5" fill="#f8e8d8" opacity="0.5" />
      <path d="M16 56 Q20 60 24 56 Q28 60 32 56 Q36 60 40 56 Q44 60 48 56 L48 60 Q44 64 40 60 Q36 64 32 60 Q28 64 24 60 Q20 64 16 60Z" fill="#f8e8d8" />
      <line x1="22" y1="22" x2="44" y2="22" stroke="#f4a0b0" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="28" x2="44" y2="28" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="33" x2="40" y2="33" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="38" x2="44" y2="38" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="43" x2="38" y2="43" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="49" x2="44" y2="49" stroke="#c9a8e0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="58" cy="28" r="14" fill="#f4a0b0" />
      <circle cx="58" cy="28" r="11" fill="#ffc0d0" />
      <text x="58" y="33" textAnchor="middle" fontSize="14" fill="white">✓</text>
      <text x="28" y="19" fontSize="6" fill="#f4a0b0">♥</text>
    </svg>
  );
}

export function LogoDulceCosto({ height = 32 }) {
  const w = height * 3.4;
  return (
    <svg width={w} height={height} viewBox="0 0 170 48" fill="none" aria-label="Dulce Costo">
      <text x="4" y="36" fontSize="30" fontFamily="'Nunito', sans-serif" fontWeight="900"
        fill="#f4a0b0" stroke="#e87090" strokeWidth="1.5" paintOrder="stroke">
        Dulce
      </text>
      <text x="97" y="36" fontSize="30" fontFamily="'Nunito', sans-serif" fontWeight="900"
        fill="#c9a8e0" stroke="#a878c8" strokeWidth="1.5" paintOrder="stroke">
        Costo
      </text>
      <text x="93" y="14" fontSize="10" fill="#f4a0b0" textAnchor="middle">♥</text>
    </svg>
  );
}
