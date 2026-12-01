// 로그인 화면용 강아지 · 고양이 일러스트 (인라인 SVG)
export default function PetIllustration() {
  return (
    <svg className="pet-illust" viewBox="0 0 320 170" role="img" aria-label="강아지와 고양이">
      {/* 강아지 */}
      <g transform="translate(0 20)">
        <ellipse cx="40" cy="55" rx="22" ry="38" fill="#A9744F" transform="rotate(20 40 55)" />
        <ellipse cx="120" cy="55" rx="22" ry="38" fill="#A9744F" transform="rotate(-20 120 55)" />
        <circle cx="80" cy="75" r="58" fill="#E8C39E" />
        <ellipse cx="80" cy="102" rx="32" ry="24" fill="#FFF4E6" />
        <circle cx="58" cy="68" r="7" fill="#3B2A20" />
        <circle cx="102" cy="68" r="7" fill="#3B2A20" />
        <circle cx="60" cy="65" r="2.2" fill="#fff" />
        <circle cx="104" cy="65" r="2.2" fill="#fff" />
        <ellipse cx="80" cy="90" rx="10" ry="7" fill="#3B2A20" />
        <path d="M80 97 q-9 12 -18 4 M80 97 q9 12 18 4" stroke="#3B2A20" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="80" cy="113" rx="7" ry="9" fill="#FF8A3D" />
        <circle cx="42" cy="88" r="8" fill="#FFB98A" opacity=".6" />
        <circle cx="118" cy="88" r="8" fill="#FFB98A" opacity=".6" />
      </g>
      {/* 고양이 */}
      <g transform="translate(160 20)">
        <path d="M28 40 L38 -2 L68 26 Z" fill="#F2A65A" />
        <path d="M132 40 L122 -2 L92 26 Z" fill="#F2A65A" />
        <path d="M37 32 L41 12 L56 26 Z" fill="#FFD6B8" />
        <path d="M123 32 L119 12 L104 26 Z" fill="#FFD6B8" />
        <circle cx="80" cy="75" r="58" fill="#F2A65A" />
        <path d="M66 22 q14 10 28 0" stroke="#D9823A" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="80" cy="100" rx="30" ry="22" fill="#FFF4E6" />
        <path d="M52 70 q6 -8 12 0" stroke="#3B2A20" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M96 70 q6 -8 12 0" stroke="#3B2A20" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M74 88 h12 l-6 7 z" fill="#FF8A3D" />
        <path d="M80 95 q-7 8 -14 2 M80 95 q7 8 14 2" stroke="#3B2A20" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M30 92 h-24 M30 100 h-22 M130 92 h24 M130 100 h22" stroke="#3B2A20" strokeWidth="2" strokeLinecap="round" />
        <circle cx="44" cy="86" r="8" fill="#FFB98A" opacity=".7" />
        <circle cx="116" cy="86" r="8" fill="#FFB98A" opacity=".7" />
      </g>
    </svg>
  )
}
