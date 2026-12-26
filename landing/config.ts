/**
 * Single configuration source for the Last Bench Duel landing page,
 * /how-to-play guide, and JSON-LD structured data.
 */

export const GAME_TITLE = 'Last Bench Duel';
export const SITE_URL = 'https://[YOUR-DOMAIN]'; // Replace [YOUR-DOMAIN] with your live custom domain

/**
 * Set VIDEO_SRC to either:
 * - Self-hosted MP4: '/media/duel-30s.mp4'
 * - YouTube embed URL: 'https://www.youtube-nocookie.com/embed/VIDEO_ID'
 * - Empty string '' to display the poster with "Video coming soon"
 */
export const VIDEO_SRC = '';
export const VIDEO_DURATION_LABEL = '0:30';
export const VIDEO_UPLOAD_DATE = '2026-12-22';

/** Set true once Supabase env vars are configured for the live Last Bench Wall. */
export const IS_WALL_LIVE = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export const IS_ONLINE_LIVE = true;

export const PLAY_MODES = [
  {
    id: 'cpu',
    title: 'Vs CPU',
    subtitle: 'Easy, Normal, Hard',
    description: 'Practice your flips and out-draw smart notebook rivals.',
    href: '/play/vs-cpu',
    comingSoon: false,
  },
  {
    id: 'local',
    title: 'Two on one phone',
    subtitle: 'Pass the phone',
    description: 'Sit side-by-side and battle a friend on the same screen.',
    href: '/play/two-player',
    comingSoon: false,
  },
  {
    id: 'online',
    title: 'Challenge a friend online',
    subtitle: 'Room code or link',
    description: 'Play directly browser-to-browser with no account needed.',
    href: '/play/online',
    comingSoon: !IS_ONLINE_LIVE,
  },
] as const;

export const SKETCH_STAGES = [
  {id: 'head', label: 'Head'},
  {id: 'body', label: 'Body'},
  {id: 'legs', label: 'Legs'},
  {id: 'arms', label: 'Arms'},
  {id: 'gun', label: 'Gun'},
  {id: 'bullet', label: 'Bullet', isBullet: true},
] as const;

export const LANDING_FAQ: ReadonlyArray<{question: string; answer: string}> = [
  {
    question: 'Is it free?',
    answer: 'Yes. No download and no sign-up.',
  },
  {
    question: 'What is the school game this is based on?',
    answer:
      'It is inspired by the classic classroom page-number paper game where friends flip open a textbook, check the last digit of the page number, and draw parts of a stick figure when their number comes up. Last Bench Duel turns that nostalgic break-time duel into a quick, animated match on your phone or laptop.',
  },
  {
    question: 'Can I play with a friend?',
    answer: 'Yes, on one phone or online.',
  },
  {
    question: 'Do I need a book?',
    answer: 'No. The game flips a virtual book for you.',
  },
];

export const VIDEO_TRANSCRIPT =
  'Pick 4 unique digits from 0 to 9. Tap the textbook to flip a random page. The last digit of the page decides which of your fighters grows next: Head, Body, Legs, Arms, Gun, and Bullet. When a fighter loads its Bullet, aim at a rival box and erase it. First player to 3 knockouts wins the duel!';
