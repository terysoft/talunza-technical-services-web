import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  alternates: { canonical: 'https://talunza.co.zw/technical/solar/assessment/' },
};

export default function AssessmentLayout({ children }: { children: ReactNode }) {
  return children;
}
