import '@myself-app/implementation-ui/shared-pages/two-months-page/two-months.css';

import {
  TWO_MONTHS_COPY,
  TwoMonthsPageView,
} from '@myself-app/implementation-ui/shared-pages';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: TWO_MONTHS_COPY.title,
  description: TWO_MONTHS_COPY.description,
  alternates: { canonical: '/for/spooky/two-months/' },
  robots: { index: false, follow: false },
};

/** The plans ahead, as a small drive (a shared page). */
export default function TwoMonthsPage() {
  return <TwoMonthsPageView />;
}
