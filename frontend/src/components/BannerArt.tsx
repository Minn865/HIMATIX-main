export type BannerArtName = 'tickets' | 'dashboard' | 'profile';

const C = {
  brand: '#7656F6',
  brandDark: '#5A3DD8',
  coral: '#FF6B6B',
  sunny: '#FFCA45',
  mint: '#42FCA6',
  sky: '#4CA9FF',
  ink: '#292438',
  pink: '#F8B3B5',
};

function Confetti() {
  return (
    <g aria-hidden="true">
      <circle cx="40" cy="60" r="7" fill={C.sunny} />
      <circle cx="360" cy="40" r="5" fill={C.coral} />
      <circle cx="372" cy="250" r="8" fill={C.mint} />
      <circle cx="28" cy="230" r="5" fill={C.sky} />
      <rect x="330" y="120" width="12" height="12" rx="3" fill={C.brand} transform="rotate(25 336 126)" />
      <rect x="60" y="150" width="10" height="10" rx="3" fill={C.coral} transform="rotate(-20 65 155)" />
      <path d="M300 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={C.sunny} />
      <path d="M90 250l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={C.brand} />
    </g>
  );
}

function Tickets() {
  return (
    <>
      <Confetti />
      {/* tiket belakang */}
      <g transform="rotate(10 250 170)">
        <rect x="120" y="120" width="230" height="120" rx="20" fill={C.sunny} />
        <circle cx="120" cy="180" r="12" fill="#fff" opacity="0.9" />
        <circle cx="350" cy="180" r="12" fill="#fff" opacity="0.9" />
        <rect x="150" y="150" width="90" height="10" rx="5" fill="#fff" opacity="0.7" />
        <rect x="150" y="172" width="60" height="10" rx="5" fill="#fff" opacity="0.5" />
      </g>
      {/* tiket depan */}
      <g transform="rotate(-8 200 140)">
        <rect x="50" y="70" width="270" height="140" rx="22" fill="url(#tk)" />
        <circle cx="50" cy="140" r="14" fill="#fff" />
        <circle cx="320" cy="140" r="14" fill="#fff" />
        <line x1="240" y1="86" x2="240" y2="194" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" strokeDasharray="6 7" />
        <text x="78" y="108" fill="#fff" fontSize="12" fontWeight="800" letterSpacing="2" opacity="0.85">
          MUSIC FESTIVAL
        </text>
        <text x="78" y="140" fill="#fff" fontSize="28" fontWeight="800">
          Summer Fest
        </text>
        <rect x="78" y="156" width="100" height="9" rx="4.5" fill="#fff" opacity="0.5" />
        <rect x="78" y="173" width="70" height="9" rx="4.5" fill="#fff" opacity="0.35" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={256 + i * 7} y="112" width={i % 2 ? 3 : 5} height="62" fill="#fff" opacity="0.9" />
        ))}
        <text x="256" y="192" fill="#fff" fontSize="10" fontWeight="800" letterSpacing="1">
          E-TICKET
        </text>
      </g>
      {/* ikon musik */}
      <g className="animate-float motion-reduce:animate-none" style={{ transformOrigin: '320px 70px' }}>
        <circle cx="320" cy="70" r="30" fill={C.coral} />
        <path
          d="M312 84a6 6 0 1 1-6-6 6 6 0 0 1 6 6zm20-8a6 6 0 1 1-6-6 6 6 0 0 1 6 6zM312 84V58l20-6v24"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <linearGradient id="tk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.brand} />
          <stop offset="1" stopColor={C.sky} />
        </linearGradient>
      </defs>
    </>
  );
}

function Dashboard() {
  const bars = [40, 62, 48, 84, 70, 100];
  return (
    <>
      <Confetti />
      <rect x="60" y="50" width="260" height="190" rx="22" fill="#fff" />
      <rect x="60" y="50" width="260" height="40" rx="22" fill={C.brand} />
      <rect x="60" y="70" width="260" height="20" fill={C.brand} />
      <circle cx="82" cy="70" r="5" fill="#fff" opacity="0.8" />
      <circle cx="98" cy="70" r="5" fill="#fff" opacity="0.6" />
      <circle cx="114" cy="70" r="5" fill="#fff" opacity="0.4" />
      <text x="82" y="118" fill={C.ink} fontSize="12" fontWeight="800">
        Tiket Terjual
      </text>
      <text x="82" y="146" fill={C.brand} fontSize="26" fontWeight="800">
        1.248
      </text>
      {bars.map((h, i) => (
        <rect
          key={i}
          x={170 + i * 22}
          y={218 - h * 0.9}
          width="14"
          height={h * 0.9}
          rx="5"
          fill={[C.sky, C.mint, C.sunny, C.coral, C.pink, C.brand][i]}
        />
      ))}
      <rect x="82" y="168" width="70" height="8" rx="4" fill={C.brand} opacity="0.15" />
      <rect x="82" y="186" width="52" height="8" rx="4" fill={C.brand} opacity="0.1" />
      <rect x="82" y="204" width="64" height="8" rx="4" fill={C.brand} opacity="0.1" />
      {/* QR check-in */}
      <g className="animate-float motion-reduce:animate-none" style={{ transformOrigin: '300px 210px' }}>
        <rect x="262" y="172" width="86" height="86" rx="18" fill={C.ink} />
        <rect x="274" y="184" width="22" height="22" rx="4" fill="#fff" />
        <rect x="314" y="184" width="22" height="22" rx="4" fill="#fff" />
        <rect x="274" y="224" width="22" height="22" rx="4" fill="#fff" />
        <rect x="280" y="190" width="10" height="10" rx="2" fill={C.ink} />
        <rect x="320" y="190" width="10" height="10" rx="2" fill={C.ink} />
        <rect x="280" y="230" width="10" height="10" rx="2" fill={C.ink} />
        <rect x="314" y="224" width="8" height="8" rx="2" fill={C.mint} />
        <rect x="326" y="236" width="10" height="10" rx="2" fill={C.sunny} />
        <rect x="304" y="212" width="6" height="6" rx="1.5" fill="#fff" />
      </g>
      {/* badge centang */}
      <circle cx="318" cy="62" r="24" fill={C.mint} />
      <path d="M307 62l8 8 14-16" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Profile() {
  return (
    <>
      <Confetti />
      <g transform="rotate(-5 190 150)">
        <rect x="80" y="40" width="230" height="210" rx="26" fill="#fff" />
        <rect x="80" y="40" width="230" height="78" rx="26" fill="url(#pf)" />
        <rect x="80" y="90" width="230" height="28" fill="url(#pf)" />
        <circle cx="195" cy="118" r="40" fill="#fff" />
        <circle cx="195" cy="118" r="34" fill={C.pink} />
        <circle cx="195" cy="108" r="12" fill="#fff" />
        <path d="M170 142a25 20 0 0 1 50 0z" fill="#fff" />
        <rect x="140" y="176" width="110" height="12" rx="6" fill={C.ink} opacity="0.85" />
        <rect x="158" y="198" width="74" height="9" rx="4.5" fill={C.ink} opacity="0.2" />
        <rect x="120" y="218" width="150" height="20" rx="10" fill={C.brand} />
        <text x="195" y="232" fill="#fff" fontSize="11" fontWeight="800" textAnchor="middle">
          DAFTAR SEKARANG
        </text>
      </g>
      <g className="animate-float motion-reduce:animate-none" style={{ transformOrigin: '300px 70px' }}>
        <circle cx="300" cy="70" r="28" fill={C.sunny} />
        <path d="M300 54l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff" />
      </g>
      <g className="animate-float-slow motion-reduce:animate-none" style={{ transformOrigin: '90px 220px' }}>
        <rect x="62" y="196" width="60" height="44" rx="12" fill={C.mint} />
        <path d="M76 218l10 10 20-20" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <defs>
        <linearGradient id="pf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.coral} />
          <stop offset="1" stopColor={C.brand} />
        </linearGradient>
      </defs>
    </>
  );
}

export function BannerArt({ name, className }: { name: BannerArtName; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="presentation" aria-hidden="true">
      {name === 'tickets' ? <Tickets /> : name === 'dashboard' ? <Dashboard /> : <Profile />}
    </svg>
  );
}
