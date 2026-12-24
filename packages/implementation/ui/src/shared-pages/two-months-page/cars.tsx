import { TWO_MONTHS_COPY } from './copy.js';
import { Ghost } from './ghost.js';

/**
 * The car, seen three ways: a white fastback with a long hood, two black
 * stripes from nose to tail, black wheels, a black spoiler and a low
 * splitter. A silhouette, with no badge on it.
 */

const SPOKES = [0, 72, 144, 216, 288] as const;

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 82)`}>
      <circle className="two-tire" r="22" />
      <g className="two-wheel">
        <circle className="two-rim" r="15.5" />
        {SPOKES.map(angle => (
          <path
            key={angle}
            className="two-spoke"
            transform={`rotate(${angle})`}
            d="M-1.5-3L-3.5-14.5M1.5-3L3.5-14.5"
          />
        ))}
        <circle className="two-spoke-hub" r="3" />
      </g>
    </g>
  );
}

/** From its side, driving to the right: 320 by 106 units. */
export function CarSide() {
  return (
    <g className="two-car">
      <path className="two-beam" d="M300 58L420 40V104L304 66Z" />
      <path
        className="two-paint"
        d="M13 88L10 64Q8 50 13 44L42 40C72 22 100 5 142 5C170 5 190 22 212 41C246 42 282 46 303 56L310 66L307 78L311 89H278A28 28 0 0 0 222 89H106A28 28 0 0 0 50 89Z"
      />
      <path
        className="two-glass"
        d="M66 39C88 22 112 11 141 11C164 11 180 24 196 40Z"
      />
      <svg x="66" y="11" width="130" height="29" viewBox="66 11 130 29">
        <g className="two-riders">
          <g transform="translate(146 12) scale(.5)">
            <Ghost who="me" face="happy" />
          </g>
          <g transform="translate(112 12) scale(.5)">
            <Ghost who="her" face="happy" />
          </g>
        </g>
      </svg>
      <path className="two-pillar" d="M108 12L98 41" />
      {/* The stripes, as much of them as a side shows. */}
      <path
        className="two-stripe-edge"
        d="M44 40C74 22 102 6 142 6.5M212 42.5C246 43.5 280 47 301 56"
      />
      <path
        className="two-crease"
        d="M22 56C90 50 190 52 292 60M198 42L204 84M100 42L108 80M112 54h11"
      />
      <path className="two-black" d="M194 36l-12-3q-4 6 2 8l12-1Z" />
      <path className="two-black" d="M3 32L47 31L44 37L20 38L17 44H12L13 38Z" />
      <path
        className="two-black"
        d="M106 86H222V92H106ZM272 88H317L314 95H276Z"
      />
      <path className="two-black" d="M214 60l9-2-3 12h-7Z" />
      <path className="two-headlight" d="M284 54L303 58L305 63L290 60Z" />
      <path className="two-taillight" d="M11 48L22 47L21 57L10 58Z" />
      <Wheel x={78} />
      <Wheel x={250} />
    </g>
  );
}

/** From above, nose up: 120 by 250 units. */
export function CarTop() {
  return (
    <g>
      <path
        className="two-black"
        d="M14 36Q60 -2 106 36L104 44H16ZM4 92l14-6v12l-12 2ZM116 92l-14-6v12l12 2Z"
      />
      <path
        className="two-paint"
        d="M18 40Q24 12 60 10Q96 12 102 40C104 62 100 74 101 100V150C100 170 106 184 104 206Q102 234 94 238H26Q18 234 16 206C14 184 20 170 19 150V100C20 74 16 62 18 40Z"
      />
      <path
        className="two-crease"
        d="M30 24C26 50 32 70 34 88M90 24C94 50 88 70 86 88"
      />
      <path
        className="two-glass"
        d="M24 104Q60 80 96 104L88 126Q60 116 32 126Z"
      />
      <path
        className="two-glass"
        d="M33 174Q60 180 87 174L94 206Q60 216 26 206Z"
      />
      <path
        className="two-glass"
        d="M23 110l7 20v38l-7 14ZM97 110l-7 20v38l7 14Z"
      />
      <path
        className="two-black"
        d="M45 11.5L56 10V92.5Q50 93 45 94ZM64 10L75 11.5V94Q70 93 64 92.5ZM45 121.5L56 120.5V177.5L45 176.5ZM64 120.5L75 121.5V176.5L64 177.5ZM45 211h11v27H45ZM64 211h11v27H64Z"
      />
      <path
        className="two-headlight"
        d="M21 34Q26 20 36 16L32 28ZM99 34Q94 20 84 16L88 28Z"
      />
      <path
        className="two-black"
        d="M12 222Q60 230 108 222V233Q60 241 12 233Z"
      />
      <path className="two-taillight" d="M24 238h18v4H26ZM96 238H78v4h16Z" />
    </g>
  );
}

/** Each side's three bars, from the middle out. */
const BARS = [0, 1, 2] as const;

/**
 * From behind, driving away: 240 by 184 units. Its three taillight bars
 * light up one by one, each with a line of the ending (`two-months.css`).
 */
export function CarRear() {
  return (
    <g>
      <path
        className="two-tire"
        d="M22 128h36v52H28q-6 0-6-6ZM218 128h-36v52h30q6 0 6-6Z"
      />
      {/* The camera, on its stick through the roof. */}
      <path className="two-stick" d="M158 16V-14" />
      <rect
        className="two-black"
        x="151"
        y="-36"
        width="14"
        height="24"
        rx="5"
      />
      <circle className="two-lens" cx="158" cy="-28" r="4.5" />
      <path className="two-paint" d="M52 70Q64 14 88 10H152Q176 14 188 70Z" />
      <path className="two-glass" d="M64 66Q74 24 92 20H148Q166 24 176 66Z" />
      <svg x="64" y="20" width="112" height="46" viewBox="64 20 112 46">
        <g transform="translate(72 24) scale(.72)">
          <Ghost who="me" face="happy" />
        </g>
        <g transform="translate(122 24) scale(.72)">
          <Ghost who="her" face="love" />
        </g>
        {/* Two coffees, raised. */}
        {[104, 122].map(x => (
          <g key={x} transform={`translate(${x} 44) scale(.3)`}>
            <path className="two-f-cream" d="M0 0h44l-6 60H6Z" />
            <path className="two-f-red" d="M-4-8h52V4H-4Z" />
          </g>
        ))}
      </svg>
      <path
        className="two-paint"
        d="M22 92Q26 68 54 62H186Q214 68 218 92L224 134Q224 152 208 154H32Q16 152 16 134Z"
      />
      <path className="two-black" d="M100 9.5h14V20h-14ZM126 9.5h14V20h-14Z" />
      <path className="two-black" d="M32 90H208L212 118H28Z" />
      <path className="two-black" d="M100 118h14v30h-14ZM126 118h14v30h-14Z" />
      <path
        className="two-black"
        d="M20 66Q120 46 220 66L217 78Q120 60 23 78Z"
      />
      {BARS.map(bar => (
        <g key={bar} className="two-bar" data-bar={bar}>
          <path d={`M${68 - bar * 13} 95h8l3 18h-8Z`} />
          <path d={`M${172 + bar * 13} 95h-8l-3 18h8Z`} />
        </g>
      ))}
      <rect
        className="two-plate"
        x="84"
        y="122"
        width="72"
        height="20"
        rx="3"
      />
      <text className="two-plate-text" x="120" y="136.5" textAnchor="middle">
        {TWO_MONTHS_COPY.finale.plate}
      </text>
      <path className="two-black" d="M20 146H220L208 166H32Z" />
      <circle className="two-pipe" cx="58" cy="161" r="6" />
      <circle className="two-pipe" cx="73" cy="161" r="6" />
      <circle className="two-pipe" cx="167" cy="161" r="6" />
      <circle className="two-pipe" cx="182" cy="161" r="6" />
    </g>
  );
}
