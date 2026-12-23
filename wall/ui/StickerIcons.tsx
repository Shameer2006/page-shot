import React from 'react';
import {WallSticker} from '../config';

/** Custom inline SVG sticker icons (no emoji). */
export const StickerIcon: React.FC<{sticker: WallSticker; size?: number}> = ({
  sticker,
  size = 18,
}) => {
  switch (sticker) {
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5l2.9 6.1 6.6.9-4.8 4.7 1.2 6.6L12 17.6 6.1 20.8l1.2-6.6L2.5 9.5l6.6-.9L12 2.5z"
            fill="#FACC15"
            stroke="#2B2B2B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'check':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.4" />
          <path
            d="M7.5 12.5l3 3 6-6.5"
            stroke="#15803D"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'rematch':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"
            stroke="#2563EB"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'nice_aim':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="#D85A30" strokeWidth="2.2" fill="#FFEDD5" />
          <circle cx="12" cy="12" r="4.2" stroke="#D85A30" strokeWidth="2" />
          <circle cx="12" cy="12" r="1.5" fill="#D85A30" />
        </svg>
      );
  }
};
