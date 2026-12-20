import React from 'react';

const paths = {
  home: 'M3 10l9-7 9 7v10h-7v-6h-4v6H3z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  folder: 'M3 6h7l2 2h9v11H3z',
  book: 'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14',
  award: 'M16 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M8 13l-2 8 6-3 6 3-2-8',
  check: 'M5 12l5 5L20 7',
  code: 'M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16',
  circle: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18',
  'arrow-right': 'M4 12h15M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  'external-link': 'M13 5h6v6M19 5l-9 9M19 14v5H5V5h5',
  alert: 'M12 3l10 18H2z M12 9v5M12 17h.01',
  refresh: 'M20 7v5h-5M4 17v-5h5M6 9a7 7 0 0 1 12-2l2 5M4 12l2 5a7 7 0 0 0 12-2',
  chevron: 'M9 6l6 6-6 6'
};

export default function Icon({ name, className = '' }) {
  return <svg className={`dashboard-icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
