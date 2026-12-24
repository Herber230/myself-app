/**
 * The page's copy. A shared page is English only and reached by its link
 * alone, so it keeps its words beside it rather than in the site's catalogs.
 */

/** Every plan she can tap. The concert opens once the other seven are in. */
export const STOPS = [
  'coffee',
  'movies',
  'gym',
  'matcha',
  'tree',
  'beach',
  'mystery',
  'concert',
] as const;

export type StopId = (typeof STOPS)[number];

/** The stop kept for last. */
export const LAST_STOP: StopId = 'concert';

interface StopCopy {
  /** On its button. */
  label: string;
  title: string;
  line: string;
}

const STOP_COPY: Record<StopId, StopCopy> = {
  coffee: {
    label: 'Coffee',
    title: 'Coffee and cake',
    line: 'You pick the cake. I’ll steal a bite.',
  },
  movies: {
    label: 'Movies',
    title: 'A night at the movies',
    line: 'No idea what we’d watch. Already want to go.',
  },
  gym: {
    label: 'Gym',
    title: 'The gym, together',
    line: 'One day our schedules will agree. Leg day is negotiable.',
  },
  matcha: {
    label: 'Matcha',
    title: 'Matcha, obviously',
    line: 'For you: matcha. For me: matcha with anything that hides the matcha.',
  },
  tree: {
    label: 'Little tree',
    title: 'A little tree and gingerbread houses',
    line: 'Still on our list. The houses may not survive us.',
  },
  beach: {
    label: 'Beach',
    title: 'A road trip to the beach',
    line: 'You choose the music. I’ll drive.',
  },
  mystery: {
    label: 'Mystery',
    title: 'A little piece of my world',
    line: 'Someday, if you feel like it, I’ll teach you a step.',
  },
  concert: {
    label: 'Concert',
    title: 'February: the concert',
    line: 'Your favorite band. Me, next to you, learning the lyrics.',
  },
};

export const TWO_MONTHS_COPY = {
  title: 'Two months',
  description: 'A small drive through the plans I keep making.',
  intro: {
    lead: 'Two months in, and I keep catching myself making plans.',
    you: 'With you.',
    start: 'Let’s plan something',
  },
  game: {
    label: 'Our plans',
    title: 'Where to first?',
    line: 'Tap a plan. I’ll drive.',
    progress: (done: number) => `Stop ${done} of ${STOPS.length}`,
    locked: (left: number) =>
      `Save this one for last. ${left} ${left === 1 ? 'plan' : 'plans'} to go.`,
    half: 'Halfway there. Keep going!',
    open: 'The last stop is open!',
    after: 'Wait… there’s one more stop.',
    car: 'Honk the horn',
    ghosts: 'Say hi to the ghosts',
    mute: 'Turn sound off',
    unmute: 'Turn sound on',
    question: '?',
  },
  stops: STOP_COPY,
  finale: {
    label: 'One more stop',
    lines: [
      'We were going to decorate a tree.',
      'Traffic had other plans.',
      'So we drove around all night, with a camera and coffee.',
    ],
    never: 'It was never about the plan.',
    always: 'It was always about you.',
    plate: '2 MONTHS',
    again: 'Play again',
  },
} as const;
