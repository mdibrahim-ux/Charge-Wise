/**
 * Crisp architectural isometric SVG fallback for the ChargeWise 3D Journey scene.
 * Displayed when WebGL is unavailable, on constrained devices, or while lazy-loading.
 */
export function ChargeWiseSceneFallback({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-home-surface ${className}`}
      role="img"
      aria-label="Isometric illustration of a battery-aware electric scooter route with a mid-route charging stop"
    >
      <svg
        viewBox="0 0 640 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[640px]"
      >
        {/* Architectural isometric terrain slab */}
        <polygon
          points="320,62 578,194 320,348 62,216"
          fill="#222222"
          stroke="#363636"
          strokeWidth="1.5"
        />
        <polygon points="62,216 320,348 320,374 62,242" fill="#1C1C1C" />
        <polygon points="578,194 320,348 320,374 578,220" fill="#191919" />

        {/* Subtle topographic contour grid */}
        <g stroke="#333333" strokeWidth="1" opacity="0.7">
          <line x1="126" y1="183" x2="384" y2="315" />
          <line x1="191" y1="150" x2="449" y2="282" />
          <line x1="255" y1="117" x2="513" y2="249" />
          <line x1="126" y1="249" x2="384" y2="95" />
          <line x1="191" y1="282" x2="449" y2="128" />
          <line x1="255" y1="315" x2="513" y2="161" />
        </g>

        {/* Charcoal roadbed */}
        <path
          d="M158 242 C215 248, 250 184, 326 196 C392 206, 434 148, 488 162"
          stroke="#3A3A3A"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Electric Lime route highlight */}
        <path
          d="M158 242 C215 248, 250 184, 326 196 C392 206, 434 148, 488 162"
          stroke="#D7FF00"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Origin beacon (Electric Cyan) */}
        <ellipse cx="158" cy="242" rx="14" ry="8" fill="#2A2A2A" stroke="#00C8FF" strokeWidth="2" />
        <line x1="158" y1="242" x2="158" y2="210" stroke="#4A4A4A" strokeWidth="2.5" />
        <circle cx="158" cy="206" r="7" fill="#00C8FF" />

        {/* Mid-route charging pylon (Neon Mint) */}
        <ellipse cx="326" cy="196" rx="15" ry="9" fill="#2A2A2A" stroke="#00E6A8" strokeWidth="2" />
        <rect x="319" y="152" width="14" height="42" rx="3" fill="#333333" stroke="#474747" />
        <rect x="324" y="160" width="4" height="24" rx="2" fill="#00E6A8" />

        {/* Destination beacon (Hot Pink) */}
        <ellipse cx="488" cy="162" rx="14" ry="8" fill="#2A2A2A" stroke="#FF3D81" strokeWidth="2" />
        <line x1="488" y1="162" x2="488" y2="130" stroke="#4A4A4A" strokeWidth="2.5" />
        <circle cx="488" cy="126" r="7" fill="#FF3D81" />

        {/* Energy marker along route */}
        <circle cx="242" cy="204" r="9" fill="#F7F8FF" stroke="#D7FF00" strokeWidth="3" />

        {/* Architectural battery monolith */}
        <g transform="translate(88, 92)">
          <rect x="10" y="0" width="16" height="6" rx="2" fill="#4A4A4A" />
          <rect
            x="0"
            y="7"
            width="36"
            height="84"
            rx="6"
            fill="#292929"
            stroke="#3D3D3D"
            strokeWidth="1.5"
          />
          <rect x="5" y="34" width="26" height="52" rx="3" fill="#D7FF00" />
          <line x1="-2" y1="74" x2="38" y2="74" stroke="#FF8A00" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
}
