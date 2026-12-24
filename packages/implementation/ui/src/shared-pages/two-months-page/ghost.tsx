export type Face = 'happy' | 'wow' | 'love' | 'wink' | 'yuck' | 'effort';

const HEART = 'M0 4S-5 1-5-2A2.5 2.5 0 0 1 0-3 2.5 2.5 0 0 1 5-2C5 1 0 4 0 4Z';

function Features({ face }: { face: Face }) {
  switch (face) {
    case 'happy':
      return (
        <>
          <circle className="two-eye" cx="24" cy="30" r="3.6" />
          <circle className="two-eye" cx="40" cy="30" r="3.6" />
          <path className="two-line" d="M27 40q5 5 10 0" />
        </>
      );
    case 'wow':
      return (
        <>
          <circle className="two-eye" cx="24" cy="29" r="4.6" />
          <circle className="two-eye" cx="40" cy="29" r="4.6" />
          <ellipse className="two-eye" cx="32" cy="43" rx="4" ry="5" />
        </>
      );
    case 'love':
      return (
        <>
          <path className="two-love" transform="translate(23 30)" d={HEART} />
          <path className="two-love" transform="translate(41 30)" d={HEART} />
          <path className="two-line" d="M26 40q6 7 12 0" />
        </>
      );
    case 'wink':
      return (
        <>
          <circle className="two-eye" cx="24" cy="30" r="3.6" />
          <path className="two-line" d="M36 31q4-4 8 0" />
          <path className="two-line" d="M27 40q6 5 10-1" />
        </>
      );
    case 'yuck':
      return (
        <>
          <path
            className="two-line"
            d="M20 26l7 4-7 4M44 26l-7 4 7 4M24 43q2-4 4 0t4 0 4 0 4 0"
          />
          <path className="two-tongue" d="M30 43h7v5a3.5 3.5 0 0 1-7 0Z" />
        </>
      );
    case 'effort':
      return (
        <>
          <path className="two-line" d="M20 27l8 3M44 27l-8 3M26 42h12" />
          <circle className="two-eye" cx="25" cy="32" r="2.6" />
          <circle className="two-eye" cx="39" cy="32" r="2.6" />
          <path className="two-sweat" d="M53 20q4 6 0 8-4-2 0-8Z" />
        </>
      );
  }
}

/**
 * One of the two ghosts, 64 by 72 units: hers wears a little star, mine a
 * cap. Drawn here, as every motif on the shared pages.
 */
export function Ghost({ who, face }: { who: 'her' | 'me'; face: Face }) {
  return (
    <g className="two-ghost" data-who={who} data-face={face}>
      <path
        className="two-ghost-body"
        d="M32 4C16 4 6 16 6 32v34l8-6 8 6 10-6 10 6 8-6 8 6V32C58 16 48 4 32 4z"
      />
      <ellipse className="two-blush" cx="17" cy="38" rx="4" ry="2.4" />
      <ellipse className="two-blush" cx="47" cy="38" rx="4" ry="2.4" />
      <Features face={face} />
      {who === 'her' ? (
        <path
          className="two-star"
          d="M47 4l2.6 5.4 6 .8-4.4 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9-4.4-4.1 6-.8Z"
        />
      ) : (
        <path
          className="two-cap"
          d="M10 19C12 6 22 1 32 1s20 5 22 18l12 2q1 4-3 4L10 21Z"
        />
      )}
    </g>
  );
}
