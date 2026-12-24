import { type StopId, TWO_MONTHS_COPY } from './copy.js';
import { type Face, Ghost } from './ghost.js';

/**
 * What waits at each stop, in the scene's own units (390 by 300, the
 * pavement at 236): a backdrop on the right, and the two ghosts in front.
 */

const NOTE = 'M0 0a4 3.4 0 1 0 4 3V-14l9-3V-4a4 3.4 0 1 0 3 3V-22L4-17V0Z';

/** A hot coffee, or an iced matcha. */
function Cup({ matcha = false }: { matcha?: boolean }) {
  return (
    <>
      <path
        className={matcha ? 'two-f-matcha' : 'two-f-cream'}
        d="M0 0h44l-6 46H6Z"
      />
      {matcha ? (
        <path
          className="two-ice"
          d="M8 8l9-2 2 9-9 2ZM24 7l9 3-3 9-9-3ZM13 22l9-1 1 9-9 1Z"
        />
      ) : (
        <>
          <path
            className="two-steam"
            d="M14-10q-5-6 0-11t0-11M30-10q-5-6 0-11t0-11"
          />
          <path className="two-f-brown" d="M2 16h40l-2 14H4Z" />
        </>
      )}
      <path className="two-f-white" d="M-3-5h50v8H-3Z" />
    </>
  );
}

const TREE_LIGHTS = [
  [258, 120, 'red'],
  [282, 132, 'yellow'],
  [246, 156, 'yellow'],
  [272, 162, 'blue'],
  [296, 168, 'red'],
  [236, 192, 'blue'],
  [264, 198, 'red'],
  [300, 200, 'yellow'],
] as const;

const HANDS = [186, 214, 344, 370] as const;

function Backdrop({ stop }: { stop: StopId }) {
  switch (stop) {
    case 'coffee':
      return (
        <>
          <path className="two-f-brick" d="M196 96h176v140H196Z" />
          <path
            className="two-f-glow"
            d="M210 142h104v66H210ZM326 142h34v94h-34Z"
          />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(n => (
            <path
              key={n}
              className={n % 2 ? 'two-f-white' : 'two-f-red'}
              d={`M${188 + n * 24} 106h24v24a12 12 0 0 1-24 0Z`}
            />
          ))}
          <g transform="translate(262 48)">
            <Cup />
          </g>
          <g transform="translate(336 206)">
            <path className="two-f-cream" d="M0 6L34-6V22H0Z" />
            <path className="two-f-pink" d="M0 6L34-6V2L0 12Z" />
            <circle className="two-f-red" cx="22" cy="-7" r="5" />
          </g>
        </>
      );
    case 'movies':
      return (
        <>
          <path className="two-f-dark" d="M184 60h196v128H184Z" />
          <path className="two-screen" d="M194 70h176v104H194Z" />
          <circle className="two-count" cx="282" cy="122" r="34" />
          <path className="two-count" d="M282 70v104M194 122h176" />
          <path className="two-f-red" d="M184 200h196v36H184Z" />
          <g transform="translate(338 188)">
            <g className="two-f-cream">
              <circle cx="6" cy="0" r="7" />
              <circle cx="17" cy="-6" r="8" />
              <circle cx="28" cy="0" r="7" />
              <circle className="two-kernel" cx="16" cy="-14" r="5" />
              <circle className="two-kernel" cx="26" cy="-12" r="4" />
            </g>
            <path className="two-f-white" d="M-2 2h38l-5 44H3Z" />
            <path className="two-f-red" d="M5 2h7l1 44H8ZM22 2h7l-3 44h-5Z" />
          </g>
        </>
      );
    case 'gym':
      return (
        <>
          <path className="two-f-steel" d="M190 84h186v152H190Z" />
          <path
            className="two-f-mirror"
            d="M202 96h76v96h-76ZM288 96h76v96h-76Z"
          />
          <path className="two-f-dark" d="M190 206h186v5H190Z" />
          {[204, 244, 338].map(x => (
            <path
              key={x}
              className="two-f-dark"
              d={`M${x} 194h7v4h12v-4h7v12h-7v-4h-12v4h-7Z`}
            />
          ))}
        </>
      );
    case 'matcha':
      return (
        <>
          <circle className="two-f-leaf-soft" cx="284" cy="136" r="84" />
          <g transform="translate(230 86) scale(2.4)">
            <path className="two-f-dark" d="M26-22l5 1-5 24h-5Z" />
            <Cup matcha />
          </g>
          <path
            className="two-f-leaf"
            d="M346 84q24-20 30 4-18 14-30-4ZM196 120q-20-18-26 4 14 14 26-4ZM350 160q18-8 20 8-16 6-20-8Z"
          />
        </>
      );
    case 'tree':
      return (
        <>
          <path className="two-f-brown" d="M262 214h16v22h-16Z" />
          <path
            className="two-f-pine"
            d="M270 72l34 52h-14l28 42h-16l30 50H208l30-50h-16l28-42h-14Z"
          />
          <path
            className="two-f-yellow"
            d="M270 56l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z"
          />
          {TREE_LIGHTS.map(([x, y, color]) => (
            <circle
              key={`${x}-${y}`}
              className={`two-bulb two-f-${color}`}
              cx={x}
              cy={y}
              r="5"
            />
          ))}
          <g transform="translate(330 186)">
            <path className="two-f-ginger" d="M2 18h44v32H2Z" />
            <path
              className="two-f-white"
              d="M24-10L54 18l-5 6L24 2-1 24l-5-6Z"
            />
            <path className="two-f-brown" d="M18 32h12v18H18Z" />
            <circle className="two-f-red" cx="10" cy="29" r="3" />
            <circle className="two-f-leaf" cx="38" cy="29" r="3" />
          </g>
        </>
      );
    case 'beach':
      return (
        <>
          <circle className="two-sun" cx="296" cy="122" r="42" />
          <path className="two-f-sea" d="M-900 164h2200v72H-900Z" />
          <path
            className="two-wave"
            d="M170 178q10-7 20 0t20 0 20 0M330 184q10-7 20 0t20 0M60 182q10-7 20 0t20 0M110 200q10-7 20 0t20 0 20 0M10 206q10-7 20 0t20 0"
          />
          <path
            className="two-f-sand"
            d="M150 236q50-28 120-28t140 10q60 6 120 18Z"
          />
          <path
            className="two-f-brown"
            d="M352 226q-2-56 8-96l8 2q-8 44-4 94Z"
          />
          <path
            className="two-f-leaf"
            d="M364 132q-34-26-50 4 24-8 50-4ZM364 132q-20-40-48-26 26 4 48 26ZM364 132q8-36 40-28-24 6-40 28ZM364 132q30-12 40 14-18-14-40-14Z"
          />
        </>
      );
    case 'mystery':
      return (
        <>
          <path className="two-spot" d="M284 20L212 236H356Z" />
          <path
            className="two-f-plum"
            d="M170 40h56q-4 100-30 196H170ZM400 40h-56q4 100 30 196h26Z"
          />
          <text className="two-question" x="284" y="156" textAnchor="middle">
            {TWO_MONTHS_COPY.game.question}
          </text>
          <path className="two-note" transform="translate(228 112)" d={NOTE} />
          <path
            className="two-note two-note-late"
            transform="translate(330 96)"
            d={NOTE}
          />
        </>
      );
    case 'concert':
      return (
        <>
          <g className="two-beams">
            <path className="two-f-pink" d="M210 56L150 236h60Z" />
            <path className="two-f-yellow" d="M258 56L230 236h64Z" />
            <path className="two-f-blue" d="M312 56L290 236h64Z" />
            <path className="two-f-pink" d="M360 56L350 236h60Z" />
          </g>
          <path
            className="two-f-dark"
            d="M176 46h214v12H176ZM184 58h8v178h-8ZM374 58h8v178h-8Z"
          />
          {[210, 258, 312, 360].map(x => (
            <circle key={x} className="two-f-white" cx={x} cy="60" r="7" />
          ))}
          <path
            className="two-f-dark"
            d="M196 150h34v52h-34ZM336 150h34v52h-34ZM192 202h184v34H192Z"
          />
          <circle className="two-speaker" cx="213" cy="184" r="11" />
          <circle className="two-speaker" cx="353" cy="184" r="11" />
          <path
            className="two-star"
            transform="translate(283 128)"
            d="M0-24l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z"
          />
        </>
      );
  }
}

/** The faces each stop puts on them: [hers, mine]. */
const FACES: Record<StopId, readonly [Face, Face]> = {
  coffee: ['happy', 'wink'],
  movies: ['wow', 'happy'],
  gym: ['happy', 'effort'],
  matcha: ['love', 'yuck'],
  tree: ['love', 'happy'],
  beach: ['happy', 'happy'],
  mystery: ['wow', 'wink'],
  concert: ['love', 'happy'],
};

export function Scenery({ stop, face }: { stop: StopId; face?: Face }) {
  const [hers, mine] = FACES[stop];
  return (
    <>
      <Backdrop stop={stop} />
      <g className="two-pair">
        <g transform="translate(222 172) scale(.92)">
          <g className="two-hop">
            <Ghost who="her" face={face ?? hers} />
          </g>
        </g>
        <g transform="translate(284 172) scale(.92)">
          <g className="two-hop two-hop-late">
            <Ghost who="me" face={face ?? mine} />
            {stop === 'gym' ? (
              <g className="two-lift">
                <path
                  className="two-f-dark"
                  d="M-14-9h92v5h-92ZM-16-20h8v27h-8ZM-25-15h7v17h-7ZM72-20h8v27h-8ZM82-15h7v17h-7Z"
                />
              </g>
            ) : null}
          </g>
        </g>
      </g>
      {stop === 'concert' ? (
        <g className="two-hands">
          {HANDS.map(x => (
            <path
              key={x}
              className="two-hand"
              d={`M${x} 250v-34a5 5 0 0 1 10 0v34Z`}
            />
          ))}
        </g>
      ) : null}
    </>
  );
}

/** A plan's picture, on its button: 48 by 48 units. */
export function StopIcon({ stop }: { stop: StopId }) {
  return (
    <svg className="two-icon" viewBox="0 0 48 48" aria-hidden="true">
      <Icon stop={stop} />
    </svg>
  );
}

function Icon({ stop }: { stop: StopId }) {
  switch (stop) {
    case 'coffee':
      return (
        <>
          <path className="two-handle" d="M34 21h4a5 5 0 0 1 0 12h-5" />
          <path
            className="two-f-cream"
            d="M8 17h27v13q0 10-9 10h-9q-9 0-9-10Z"
          />
          <path className="two-steam" d="M16 13q-3-4 0-7M25 13q-3-4 0-7" />
        </>
      );
    case 'movies':
      return (
        <>
          <circle className="two-f-cream" cx="15" cy="15" r="6" />
          <circle className="two-f-cream" cx="24" cy="11" r="7" />
          <circle className="two-f-cream" cx="33" cy="15" r="6" />
          <path className="two-f-white" d="M9 18h30l-4 25H13Z" />
          <path className="two-f-red" d="M15 18h6l1 25h-5ZM27 18h6l-3 25h-4Z" />
        </>
      );
    case 'gym':
      return (
        <path
          className="two-f-mirror"
          d="M4 18h5v12H4ZM10 12h7v24h-7ZM17 21h14v6H17ZM31 12h7v24h-7ZM39 18h5v12h-5Z"
        />
      );
    case 'matcha':
      return (
        <>
          <path className="two-f-red" d="M27 3l4 1-4 12h-4Z" />
          <path className="two-f-matcha" d="M11 16h26l-4 28H15Z" />
          <path className="two-f-white" d="M9 12h30v6H9Z" />
        </>
      );
    case 'tree':
      return (
        <>
          <path className="two-f-ginger" d="M21 38h6v7h-6Z" />
          <path
            className="two-f-leaf"
            d="M24 6l10 14h-5l10 12h-5l7 8H7l7-8H9l10-12h-5Z"
          />
          <circle className="two-f-red" cx="20" cy="24" r="2.5" />
          <circle className="two-f-yellow" cx="29" cy="31" r="2.5" />
          <circle className="two-f-yellow" cx="24" cy="6" r="4" />
        </>
      );
    case 'beach':
      return (
        <>
          <circle className="two-f-yellow" cx="33" cy="15" r="8" />
          <path className="two-f-red" d="M5 25a16 16 0 0 1 30-7Z" />
          <path className="two-pole" d="M20 21l9 21" />
          <path className="two-f-sand" d="M4 43q20-10 40 0Z" />
        </>
      );
    case 'mystery':
      return (
        <>
          <path className="two-f-violet" d="M7 20h34v23H7ZM5 13h38v8H5Z" />
          <path
            className="two-f-yellow"
            d="M21 13h6v30h-6ZM24 13q-14-2-10-8t10 8q6-14 10-8t-10 8Z"
          />
        </>
      );
    case 'concert':
      return (
        <>
          <path
            className="two-f-pink"
            d="M5 14h38v7a4 4 0 0 0 0 8v7H5v-7a4 4 0 0 0 0-8Z"
          />
          <path
            className="two-f-white"
            transform="translate(24 25.5) scale(.42)"
            d="M0-24l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z"
          />
        </>
      );
  }
}
