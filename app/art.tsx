import { colors, type Device } from "./network";

// Symbols share a 72 × 60 drawing space. Each device inherits its site's light.
export function Artwork() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="lid" x2=".4" y2="1">
          <stop stopColor="#d4edff" />
          <stop offset=".45" stopColor="#90adc9" />
          <stop offset="1" stopColor="#587a9c" />
        </linearGradient>
        <linearGradient id="metal" x2="0" y2="1">
          <stop stopColor="#557695" />
          <stop offset="1" stopColor="#213850" />
        </linearGradient>
        <linearGradient id="body">
          <stop stopColor="#48647e" />
          <stop offset=".32" stopColor="#233e58" />
          <stop offset=".85" stopColor="#13293f" />
          <stop offset="1" stopColor="#476783" />
        </linearGradient>
        <linearGradient id="glass" x2=".85" y2="1">
          <stop stopColor="currentColor" stopOpacity=".95" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id="brick" x2="0" y2="1">
          <stop stopColor="#ffaf67" />
          <stop offset="1" stopColor="#dc4934" />
        </linearGradient>
        <g id="Router">
          <path
            d="M6 21v17a30 12 0 0 0 60 0V21"
            fill="url(#body)"
            stroke="#84abc8"
          />
          <path
            d="M6 32a30 12 0 0 0 60 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <ellipse
            cx="36"
            cy="21"
            rx="30"
            ry="13"
            fill="url(#metal)"
            stroke="#b2ddf8"
          />
          <ellipse
            cx="36"
            cy="20"
            rx="28"
            ry="11"
            fill="currentColor"
            opacity=".65"
          />
          <path
            fill="white"
            d="m15 15 11-1-2 2 10 3-4 1-10-3-2 2zm42 10-11 1 2-2-10-3 4-1 10 3 2-2zm-26-4-2 4-3-1-9 3-3-2 9-3-3-1zm10-2 2-4 3 1 9-3 3 2-9 3 3 1z"
          />
          {[14, 18, 22].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={31 + (x - 14) * 0.29}
              r="1.15"
              fill="#69ffcf"
            />
          ))}
        </g>
        <g id="Switch">
          <path
            d="M2 28 17 13h50l4 15v14l-14 6H2Z"
            fill="#29445d"
            stroke="#90aece"
          />
          <path d="M2 28 17 13h50L57 28Z" fill="url(#lid)" />
          <path d="m57 28 10-15 4 15-14 6" fill="#66839e" />
          <path fill="url(#metal)" stroke="#94b5d0" d="M2 28h55v20H2z" />
          <path fill="#071827" d="M6 32h46v12H6z" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M${8 + i * 5.6} 35h3.6m-3.6 6h3.6`}
              stroke={i % 3 ? "#587893" : "#65ffd1"}
              strokeWidth="2.3"
            />
          ))}
          <path
            d="M3 28h54l10-15"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M24 19h23m-5-2 5 2-7 2m1 2H19l6-2m-6 2 4 2"
            stroke="#f4fbff"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
        <g id="PC">
          <path d="M29 37h13l2 10 9 4-3 3H18v-3l10-4z" fill="url(#lid)" />
          <path d="M9 7h51l4 3v31l-4 3H9z" fill="#6786a4" />
          <rect
            x="6"
            y="7"
            width="55"
            height="37"
            rx="3"
            fill="#132637"
            stroke="#bcd4ea"
            strokeWidth="1.6"
          />
          <rect
            x="10"
            y="11"
            width="47"
            height="27"
            rx="1"
            fill="currentColor"
            opacity=".8"
          />
          <rect
            x="10"
            y="11"
            width="47"
            height="27"
            rx="1"
            fill="url(#glass)"
            opacity=".33"
          />
          <path d="M10 11h33L20 38H10Z" fill="white" opacity=".13" />
          <circle cx="34" cy="41" r="1" fill="white" />
          <path d="M15 52h36l5 5H9Z" fill="#9cb1c8" />
        </g>
        <g id="Server">
          <path
            d="M16 10 27 3h30v46l-11 8H16Z"
            fill="#314963"
            stroke="#8eafc9"
          />
          <path d="M16 10 27 3h30l-11 7" fill="url(#lid)" />
          <path d="M16 10h30v47H16Z" fill="url(#metal)" stroke="#8eafc9" />
          {[14, 24, 34, 44].map((y) => (
            <g key={y}>
              <rect x="19" y={y} width="24" height="8" rx="1" fill="#0d1f31" />
              <path d={`M22 ${y + 4}h10`} stroke="#7096b4" strokeWidth="2" />
              <circle cx="39" cy={y + 4} r="1.6" fill="#42ffd5" />
            </g>
          ))}
        </g>
        <g id="Firewall">
          <path d="M8 15 19 7h46v35l-11 9H8Z" fill="#95382a" stroke="#f3a473" />
          <path d="M8 15 19 7h46l-11 8Z" fill="#ffc28a" />
          <path d="M8 15h46v36H8z" fill="url(#brick)" />
          <path
            d="M8 24h46l11-8M8 33h46l11-8M8 42h46l11-8M20 15v9m22-9v9M31 24v9M20 33v9m22-9v9M31 42v9"
            fill="none"
            stroke="#8e3428"
            strokeWidth="2"
          />
          <path
            d="M34 21c0 8 7 9 7 16a9 9 0 1 1-18 0l3-8 2 5Z"
            fill="#ffefba"
          />
          <path d="M33 33q-10 12 0 12 7-1 0-12" fill="#ff8842" />
        </g>
      </defs>
    </svg>
  );
}
export function Glyph({ d }: { d: Device }) {
  return (
    <svg
      width="52"
      height="44"
      color={colors[d.site]}
      viewBox="0 0 72 60"
      aria-hidden
    >
      <use href={"#" + d.kind} />
    </svg>
  );
}
