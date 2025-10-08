import React from 'react';

export const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16 8V6a2 2 0 00-2-2H10a2 2 0 00-2 2v2m-1 4h12M5 12a7 7 0 0114 0v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6z"
    />
  </svg>
);