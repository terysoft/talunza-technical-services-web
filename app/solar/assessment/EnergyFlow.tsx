import type { ReactNode } from 'react';
import styles from './studio.module.css';

export default function EnergyFlow({ stages }: { stages: { title: string; detail: ReactNode }[] }) {
  return <ol className={styles.flow}>
    {stages.map(({ title, detail }, index) => <li key={title}>
      {index > 0 && <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>}
      <div><strong>{title}</strong><small>{detail}</small></div>
    </li>)}
  </ol>;
}
