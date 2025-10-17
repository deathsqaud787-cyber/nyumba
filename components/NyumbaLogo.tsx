import React from 'react';

/**
 * A sophisticated, abstract logo that combines the letter 'N' with the shape of a modern house.
 * Styled with the "Coastal Teal & Parchment" theme colors for a professional brand identity.
 */
export const NyumbaLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
      {/* Base of the 'N' / House - using the secondary color */}
      <path d="M 0 100 L 0 25 L 50 75 L 50 100 Z" fill="#2A525A" />
      {/* Top of the 'N' / Roofline - using the accent color */}
      <path d="M 50 0 L 50 25 L 100 75 L 100 0 Z" fill="#FAEAB1" />
    </g>
  </svg>
);
