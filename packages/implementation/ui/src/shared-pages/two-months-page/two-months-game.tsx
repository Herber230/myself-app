'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import { CarRear, CarSide, CarTop } from './cars.js';
import {
  LAST_STOP,
  type StopId,
  STOPS,
  TWO_MONTHS_COPY as COPY,
} from './copy.js';
import type { Face } from './ghost.js';
import { Scenery, StopIcon } from './scenery.js';
import { play, type Sound } from './sounds.js';

type Phase = 'intro' | 'game' | 'finale';

/** One drive to a stop; `turn` tells two drives to the same stop apart. */
interface Ride {
  turn: number;
  stop: StopId;
}

/** How long a stop plays before the next can be tapped. */
export const RIDE_MS = 2600;
/** How long the concert plays before the car drives on by itself. */
export const CONCERT_MS = 7500;
/** How long a ghost keeps the face a tap gave it. */
export const FACE_MS = 1400;

const TAPPED_FACES: readonly Face[] = ['wow', 'love', 'wink'];
const SPARKS = ['heart', 'star', 'dot'] as const;
const SPARK_SHAPES: Record<(typeof SPARKS)[number], string> = {
  heart: 'M0 9S-10 2-10-4A5 5 0 0 1 0-6 5 5 0 0 1 10-4C10 2 0 9 0 9Z',
  star: 'M0-10l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
  dot: 'M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z',
};

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

const at = (seconds: number) => ({ '--at': `${seconds}s` }) as CSSProperties;

/** Kept outside the component, so it runs on arrival and not on each render. */
const focusOnArrival = (heading: HTMLHeadingElement | null) => heading?.focus();

/** A heading that takes the focus as its screen replaces the one before. */
function ArrivalHeading({ children }: { children: ReactNode }) {
  return (
    <h1 ref={focusOnArrival} tabIndex={-1} className="sr-only">
      {children}
    </h1>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="two-intro" aria-label={COPY.title}>
      <div className="two-lane" aria-hidden="true" />
      <h1 className="two-intro-title">
        <span className="two-in" style={at(0.2)}>
          {COPY.intro.lead}
        </span>{' '}
        <span className="two-in two-you" style={at(1.5)}>
          {COPY.intro.you}
        </span>
      </h1>
      <svg className="two-intro-car" viewBox="0 0 120 250" aria-hidden="true">
        <CarTop />
      </svg>
      <button type="button" className="two-button" onClick={onStart}>
        {COPY.intro.start}
      </button>
    </section>
  );
}

function Route({ visited }: { visited: readonly StopId[] }) {
  return (
    <div className="two-route" aria-hidden="true">
      {STOPS.map((stop, n) => (
        <span
          key={stop}
          className="two-lamp"
          data-on={n < visited.length || undefined}
          data-last={stop === LAST_STOP || undefined}
        />
      ))}
    </div>
  );
}

/** The cars stuck ahead: where each waits, and how near it is. */
const TRAFFIC = [
  [2, 218, 1.1],
  [62, 200, 0.7],
  [286, 200, 0.7],
  [322, 218, 1.1],
] as const;

function Finale({ onAgain }: { onAgain: () => void }) {
  return (
    <section className="two-finale" aria-label={COPY.finale.label}>
      <ArrivalHeading>{COPY.finale.label}</ArrivalHeading>
      <svg className="two-city" viewBox="0 0 390 330" aria-hidden="true">
        <path
          className="two-skyline"
          d="M-60 210V120h44V84h40v50h30V60h36v66h24V96h40v114h82V88h34v-30h38v70h28V92h46v40h70v78Z"
        />
        <path className="two-street" d="M150 210h90L460 330H-70Z" />
        <path
          className="two-stars"
          d="M40 30h.1M96-14h.1M150 40h.1M206-30h.1M262 22h.1M330-8h.1M362 50h.1M20-50h.1M290-60h.1"
        />
        <g className="two-traffic">
          {TRAFFIC.map(([x, y, scale]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
              <path
                className="two-jam"
                d="M8 14L14 1h32l6 13q8 2 8 9v17H0V23q0-7 8-9Z"
              />
              <circle className="two-f-red" cx="9" cy="25" r="5" />
              <circle className="two-f-red" cx="51" cy="25" r="5" />
            </g>
          ))}
        </g>
        <g transform="translate(75 132)">
          <g className="two-rear">
            <CarRear />
          </g>
        </g>
      </svg>
      <div className="two-story">
        {COPY.finale.lines.map((line, n) => (
          <p key={line} className="two-in" style={at(1 + n * 2.6)}>
            {line}
          </p>
        ))}
      </div>
      <p className="two-punch">
        <span className="two-in" style={at(9.2)}>
          {COPY.finale.never}
        </span>{' '}
        <span className="two-in two-you" style={at(11)}>
          {COPY.finale.always}
        </span>
      </p>
      <button
        type="button"
        className="two-button two-button-quiet two-in"
        style={at(13)}
        onClick={onAgain}
      >
        {COPY.finale.again}
      </button>
    </section>
  );
}

/**
 * The game: tap a plan and the car drives there. Every order works, except
 * that the concert opens once the other plans are in. After it, the car
 * drives on by itself to the stop nobody planned.
 */
export function TwoMonthsGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [visited, setVisited] = useState<readonly StopId[]>([]);
  /** The ride under way and, while it leaves, the one before. */
  const [rides, setRides] = useState<readonly Ride[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [refused, setRefused] = useState(0);
  const [honks, setHonks] = useState(0);
  const [face, setFace] = useState<Face>();
  const [spark, setSpark] = useState<(typeof SPARKS)[number]>('heart');
  const [muted, setMuted] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const faceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stopTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    clearTimeout(faceTimer.current);
  };
  useEffect(() => stopTimers, []);

  const later = (run: () => void, ms: number) => {
    timers.current.push(setTimeout(run, ms));
  };
  const sound = (name: Sound) => {
    if (!muted) play(name);
  };

  const ride = rides.at(-1);
  const done = visited.length;
  const left = STOPS.length - 1 - done;
  const over = visited.includes(LAST_STOP);

  function drive(stop: StopId) {
    if (busy || over) return;
    if (stop === LAST_STOP && left > 0) {
      setNotice(COPY.game.locked(left));
      setRefused(n => n + 1);
      sound('locked');
      return;
    }
    const isNew = !visited.includes(stop);
    const count = isNew ? done + 1 : done;
    if (isNew) setVisited([...visited, stop]);
    setRides([...rides.slice(-1), { turn: (ride?.turn ?? 0) + 1, stop }]);
    setSpark(pick(SPARKS));
    setFace(undefined);
    setNotice('');
    setBusy(true);
    sound(stop === LAST_STOP ? 'concert' : 'stop');
    later(() => {
      setBusy(false);
      if (stop === LAST_STOP) setNotice(COPY.game.after);
      else if (isNew && count === STOPS.length / 2) setNotice(COPY.game.half);
      else if (isNew && count === STOPS.length - 1) setNotice(COPY.game.open);
    }, RIDE_MS);
    if (stop === LAST_STOP) {
      later(() => {
        sound('finale');
        setPhase('finale');
      }, CONCERT_MS);
    }
  }

  function honk() {
    setHonks(n => n + 1);
    sound('honk');
  }

  function greet() {
    setFace(pick(TAPPED_FACES));
    sound('hello');
    clearTimeout(faceTimer.current);
    faceTimer.current = setTimeout(() => setFace(undefined), FACE_MS);
  }

  function again() {
    stopTimers();
    setVisited([]);
    setRides([]);
    setNotice('');
    setFace(undefined);
    setPhase('intro');
  }

  if (phase === 'intro') {
    return (
      <Intro
        onStart={() => {
          sound('stop');
          setPhase('game');
        }}
      />
    );
  }
  if (phase === 'finale') return <Finale onAgain={again} />;

  const { title, line } = ride ? COPY.stops[ride.stop] : COPY.game;

  return (
    <section className="two-game" aria-label={COPY.game.label}>
      <ArrivalHeading>{COPY.game.label}</ArrivalHeading>
      <header className="two-top">
        <Route visited={visited} />
        <div className="two-status">
          <p className="two-progress">{COPY.game.progress(done)}</p>
          <button
            type="button"
            className="two-sound"
            aria-label={muted ? COPY.game.unmute : COPY.game.mute}
            onClick={() => setMuted(!muted)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4Z" />
              <path
                d={
                  muted ? 'M16 9l6 6M22 9l-6 6' : 'M16 9q3 3 0 6M19 6q6 6 0 12'
                }
              />
            </svg>
          </button>
        </div>
      </header>

      <div className="two-scene" data-stop={ride?.stop ?? 'start'}>
        <svg
          viewBox="0 0 390 300"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
        >
          <path
            className="two-stars"
            d="M60-60h.1M150-30h.1M250-70h.1M330-40h.1M110-110h.1M290-120h.1M30 40h.1M78 84h.1M120 30h.1M166 66h.1M226 26h.1M300 34h.1M352 70h.1M50 130h.1M140 120h.1"
          />
          <path
            className="two-hills"
            d="M-300 236V190q60-50 130-20t120-10 130 6 130-30 130 24 130-20 220 40v56Z"
          />
          <path className="two-pavement" d="M-300 232h990v14h-990Z" />
          <path className="two-road" d="M-300 246h990v60h-990Z" />
          {rides.map(({ turn, stop }) => (
            <g
              key={turn}
              className="two-stop"
              data-leaving={turn !== ride?.turn || undefined}
            >
              <Scenery
                stop={stop}
                face={turn === ride?.turn ? face : undefined}
              />
            </g>
          ))}
          <path
            key={`road-${ride?.turn}`}
            className="two-dashes"
            data-driving={ride ? '' : undefined}
            d="M-300 288H1500"
          />
          {ride ? (
            <g key={`sparks-${ride.turn}`} className="two-sparks">
              {[0, 1, 2, 3, 4, 5].map(n => (
                <g key={n} transform={`translate(${222 + n * 24} 160)`}>
                  <path
                    className="two-spark"
                    data-kind={spark}
                    style={{ '--n': n } as CSSProperties}
                    d={SPARK_SHAPES[spark]}
                  />
                </g>
              ))}
            </g>
          ) : null}
          <g transform="translate(8 224) scale(.6)">
            <g
              key={`car-${ride?.turn}`}
              className="two-drive"
              data-driving={ride ? '' : undefined}
            >
              <g
                key={honks}
                className="two-honk"
                data-honked={honks > 0 || undefined}
              >
                <CarSide />
              </g>
            </g>
          </g>
        </svg>
        <button
          type="button"
          className="two-touch two-touch-car"
          aria-label={COPY.game.car}
          onClick={honk}
        />
        {ride ? (
          <button
            type="button"
            className="two-touch two-touch-ghosts"
            aria-label={COPY.game.ghosts}
            onClick={greet}
          />
        ) : null}
      </div>

      <div className="two-caption" aria-live="polite">
        <div key={ride?.turn ?? 0} className="two-caption-text">
          <h2>{title}</h2>
          <p>{line}</p>
        </div>
        <p key={`${notice}-${refused}`} className="two-notice">
          {notice}
        </p>
      </div>

      <div className="two-plans" data-busy={busy || over || undefined}>
        {STOPS.map((stop, n) => {
          const locked = stop === LAST_STOP && left > 0;
          return (
            <button
              key={stop}
              type="button"
              className="two-plan"
              style={{ '--n': n } as CSSProperties}
              data-done={visited.includes(stop) || undefined}
              data-locked={locked || undefined}
              // Odd and even, so the shake plays again on each refusal.
              data-refused={
                locked && refused > 0
                  ? refused % 2
                    ? 'odd'
                    : 'even'
                  : undefined
              }
              data-ready={(stop === LAST_STOP && !locked && !over) || undefined}
              aria-disabled={busy || over || locked || undefined}
              onClick={() => drive(stop)}
            >
              <StopIcon stop={stop} />
              <span>{COPY.stops[stop].label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
