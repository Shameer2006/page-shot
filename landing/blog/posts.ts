export type BlogCategory =
  | 'Guides'
  | 'Nostalgia'
  | 'Lists'
  | 'Strategy'
  | 'Dev Story';

export type BlogSection =
  | {type: 'h2'; text: string}
  | {type: 'p'; text: string}
  | {type: 'ul'; items: string[]}
  | {type: 'ol'; items: string[]}
  | {type: 'callout'; title: string; text: string}
  | {type: 'table'; headers: string[]; rows: string[][]};

export interface BlogPost {
  slug: string;
  title: string;
  metaDescription: string;
  targetKeyword: string;
  category: BlogCategory;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-play-book-page-game-rules',
    title: 'How to play the book page game: rules in 2 minutes',
    metaDescription:
      'Learn the classic game played with book page numbers in under 2 minutes: setup, 6 stick-figure stages, shooting, reloading, and a quick worked example.',
    targetKeyword: 'game played with book page numbers',
    category: 'Guides',
    readTime: '2 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Pick 4 digits, flip a random page, check the last digit, and build your stick-figure duelists from Head to Bullet.',
    sections: [
      {
        type: 'p',
        text: 'If you only have two minutes before the bell rings, here is everything you need to play the classic game played with book page numbers—either on ruled paper or online in Last Bench Duel.',
      },
      {type: 'h2', text: '1. Setup: pick your 4 boxes'},
      {
        type: 'p',
        text: 'Each player picks 4 unique digits from 0 to 9. Write them in four small boxes on your half of the notebook page. Each box holds one stick-figure fighter.',
      },
      {type: 'h2', text: '2. Flip a page'},
      {
        type: 'p',
        text: 'On your turn, flip open a textbook to any page between 10 and 999. Ignore the rest of the number and look strictly at the last digit.',
      },
      {
        type: 'callout',
        title: 'Worked example',
        text: 'You flip page 247. The last digit is 7. If one of your boxes is 7, that fighter advances by one stage!',
      },
      {type: 'h2', text: '3. Draw in exact order'},
      {
        type: 'ol',
        items: [
          'Head (circle)',
          'Body (vertical line)',
          'Legs (two angled strokes)',
          'Arms (two side strokes)',
          'Gun (or Katana / AK-47 / Gatling in Last Bench Duel)',
          'Bullet (ready to fire!)',
        ],
      },
      {type: 'h2', text: '4. Shoot, reload, and win'},
      {
        type: 'p',
        text: 'Once a fighter reaches stage 6 (Bullet), spend your shot to erase any rival box (+1 knockout). After firing, that box drops back to stage 5 and needs its matching digit twice to reload, then three times for the shot after. First to 3 knockouts wins.',
      },
    ],
  },
  {
    slug: 'school-paper-game-last-bench',
    title: 'The school paper game we all played on the last bench',
    metaDescription:
      'Remember flipping textbooks in the back row and drawing stick-figure fighters? A nostalgic look at the school paper games we played before smartphones.',
    targetKeyword: 'school paper games',
    category: 'Nostalgia',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Why a torn double-line sheet, a cheap ballpoint pen, and a heavy textbook created the best five-minute rivalries in school.',
    sections: [
      {
        type: 'p',
        text: 'Before everyone stared at phones during free periods, the best entertainment sat right inside your school bag. A fat science textbook and the last blank page of a rough notebook were enough to start a tournament.',
      },
      {type: 'h2', text: 'Every class had its own rules'},
      {
        type: 'p',
        text: 'Some benches played strict turns. Others allowed "shared roll" so your friend could silently cheer whenever you accidentally flipped their lucky number. Nobody wrote the rules down—they passed from bench to bench like folklore.',
      },
      {type: 'h2', text: 'Why we remember it so clearly'},
      {
        type: 'ul',
        items: [
          'Zero setup—just four boxes and a pen.',
          'Loud reactions every time someone flipped the final digit they needed.',
          'Hand-drawn fighters full of personality (weird hats, giant swords, crooked smiles).',
          'Instant rematch the second the teacher turned back to the blackboard.',
        ],
      },
      {
        type: 'p',
        text: 'Last Bench Duel keeps that exact notebook feel—ruled lines, ink colours, wobbling stick figures, and a textbook flip—ready whenever you want a quick round with a friend.',
      },
    ],
  },
  {
    slug: 'book-cricket-vs-page-number-duel',
    title: 'Book cricket vs the page number duel: which is better?',
    metaDescription:
      'Comparing book cricket with the page number stick-figure duel. See why players looking for a book cricket alternative love the tactical twist.',
    targetKeyword: 'book cricket alternative',
    category: 'Guides',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Both classics use the last digit of a random textbook page—here is how their pacing, choices, and excitement compare.',
    sections: [
      {
        type: 'p',
        text: 'Book cricket is the undisputed king of textbook games, and for good reason: everyone knows how it works in ten seconds. But if you want a book cricket alternative with real decisions and head-to-head tension, the page number duel is hard to beat.',
      },
      {
        type: 'table',
        headers: ['Feature', 'Book Cricket', 'Page Number Duel'],
        rows: [
          ['Page mechanic', 'Last digit = runs (0 is out)', 'Last digit builds one of 4 fighters'],
          ['Strategy', 'Mostly pure luck', 'Pick digits, target rival boxes, manage reloads'],
          ['Turn speed', 'One player bats for a while', 'Fast alternating turns'],
          ['Rematch energy', 'High-score chase', 'First to 3 knockouts'],
        ],
      },
      {type: 'h2', text: 'The verdict'},
      {
        type: 'p',
        text: 'Keep book cricket for lazy solo innings when you want to smash fours and sixes. Switch to the page number duel when you want a tense two-player battle where a single flip can load a bullet and flip the entire match.',
      },
    ],
  },
  {
    slug: '10-pen-and-paper-games-for-2-players',
    title: '10 pen and paper games for 2 players in class',
    metaDescription:
      'A curated list of 10 classic pen and paper games for two players—starting with the page number stick-figure duel, dots and boxes, SOS, and more.',
    targetKeyword: 'pen and paper games for two',
    category: 'Lists',
    readTime: '4 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Ten timeless notebook games for two players that need nothing more than a blank page and two pens.',
    sections: [
      {
        type: 'ol',
        items: [
          'Page Number Duel (Last Bench Duel) — Pick 4 digits, flip a page, draw stick fighters from Head to Bullet, and erase your rival.',
          'Book Cricket — Flip pages for 1, 2, 4, or 6 runs; ending in 0 means you are out.',
          'Dots and Boxes — Connect adjacent dots to claim squares and chain extra turns.',
          'SOS — Write S or O on a grid; completing S-O-S earns a point and another move.',
          'Ultimate Tic-Tac-Toe — Nine mini grids inside one big board for serious strategy.',
          'Hangman — Classic word guessing with a stick figure on the line.',
          'Sprouts — Draw curves between dots without crossing lines until nobody can move.',
          'Paper Soccer — Flick or draw lines toward your rival’s goal on graph paper.',
          'Battleship (Grid) — Secretly place ships on a 10×10 grid and call out coordinates.',
          'Bulls and Cows — Guess a secret 4-digit code using exact and partial match clues.',
        ],
      },
      {
        type: 'p',
        text: 'Want to try #1 right now without tearing out paper? Tap Play Now to jump into a solo, pass-and-play, or online duel.',
      },
    ],
  },
  {
    slug: 'how-to-draw-stick-figure-fighter-step-by-step',
    title: 'How to draw a stick figure fighter step by step',
    metaDescription:
      'Draw crisp, expressive notebook stick-figure fighters in 6 easy steps—from Head and Body to weapons and action poses.',
    targetKeyword: 'notebook stick figure game',
    category: 'Guides',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Master the six stages of a notebook stick-figure duelist and learn quick doodles to make every fighter stand out.',
    sections: [
      {
        type: 'p',
        text: 'The charm of a notebook stick figure game comes from readable silhouettes drawn in seconds. You do not need art training—just clean strokes in six consistent stages.',
      },
      {
        type: 'ol',
        items: [
          'Head: Draw a slightly wobbly circle near the top of your box. Add two dots for eyes to give attitude.',
          'Body: Drop one straight vertical line down from the chin.',
          'Legs: Sketch a wide inverted V for a steady battle stance.',
          'Arms: Angle one arm slightly back for balance and the other forward to hold your weapon.',
          'Weapon: Add a blocky pistol, curved katana blade, stubby rifle, or chunky gatling barrel.',
          'Bullet: Place a bright orange dot or star flash at the barrel tip so everyone knows it is loaded!',
        ],
      },
      {
        type: 'callout',
        title: 'Quick doodle upgrade',
        text: 'Swap the plain circle head for a cat ear silhouette, square robot visor, ninja headband, or wavy ghost sheet to give each box its own identity.',
      },
    ],
  },
  {
    slug: 'strategy-guide-which-numbers-to-pick',
    title: 'Strategy guide: which numbers to pick for your 4 boxes',
    metaDescription:
      'Is 1-2-3-4 better than 2-5-7-9? Smart page number game strategy for picking digits, timing shots, and handling reloads.',
    targetKeyword: 'page number game strategy',
    category: 'Strategy',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Every digit 0–9 has the same 1-in-10 odds—so the real edge comes from target selection, reload timing, and house rules.',
    sections: [
      {
        type: 'p',
        text: 'Players love arguing over lucky digits. Mathematically, in a fair textbook flip every last digit from 0 to 9 appears with the same 10% probability—so your advantage comes from what you do *after* you flip.',
      },
      {type: 'h2', text: '1. Avoid overlapping with your rival (in Share Roll mode)'},
      {
        type: 'p',
        text: 'When Share Roll is on, sharing digits with a rival speeds up both pads equally. Picking slightly different digits lets you build momentum on your own turns without accidentally handing them a bullet.',
      },
      {type: 'h2', text: '2. Target the highest-stage rival box'},
      {
        type: 'p',
        text: 'It is tempting to erase a rival’s fresh stage-1 box, but erasing a stage-5 or stage-6 box deletes five times as many flips of progress. Always check who is closest to firing back.',
      },
      {type: 'h2', text: '3. Respect the reload climb'},
      {
        type: 'p',
        text: 'Your first bullet costs 6 hits. After shooting, the next bullet costs 2 hits, then 3, then 4. Sometimes it is smarter to bring a second box up to stage 6 instead of relying on one heavily taxed fighter.',
      },
    ],
  },
  {
    slug: 'maths-behind-page-number-game',
    title: 'The maths behind the game: is 0 to 9 really fair?',
    metaDescription:
      'Explore the probability of last digits in book page numbers, expected flips to load a bullet, and why real textbooks have subtle quirks.',
    targetKeyword: 'last digit probability game',
    category: 'Strategy',
    readTime: '4 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'How many flips does it really take to reach stage 6? A fun breakdown of last-digit probability for students and teachers.',
    sections: [
      {
        type: 'p',
        text: 'In a digital duel where every flip picks uniformly from pages 10 to 999, there are 990 possible pages—exactly 99 pages ending in each digit from 0 through 9. That makes every digit a clean 10% (1 in 10) chance.',
      },
      {type: 'h2', text: 'How many flips to build a fighter?'},
      {
        type: 'p',
        text: 'You hold 4 unique digits, so on any single flip you have a 40% (4 in 10) chance of advancing *some* box. To fill a single specific box from 0 to 6 takes an expected 6 ÷ 0.10 = 60 flips on its own—or far fewer turns when all four boxes race simultaneously!',
      },
      {type: 'h2', text: 'Are real paper textbooks actually fair?'},
      {
        type: 'ul',
        items: [
          'Worn spines and folded corners bias human hands toward the middle of a book.',
          'Even/odd page numbers always sit on opposite sides, so thumb pressure subtly favors one digit parity.',
          'A seeded PRNG like mulberry32 eliminates spine bias completely.',
        ],
      },
    ],
  },
  {
    slug: '15-games-to-play-with-a-book-and-a-pen',
    title: '15 games to play with a book and a pen',
    metaDescription:
      'Fifteen creative games to play with a book and a pen—perfect for free periods, long train rides, and zero-battery afternoons.',
    targetKeyword: 'games to play with a book',
    category: 'Lists',
    readTime: '4 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'No Wi-Fi, no problem. Fifteen clever challenges you can start with any book and one ballpoint pen.',
    sections: [
      {
        type: 'ol',
        items: [
          'Last Bench Duel (Page Number Fighter Duel)',
          'Book Cricket (classic last-digit innings)',
          'Random Word Story — Flip three pages, pick three random words, write a 2-minute story.',
          'Dictionary Bluff — One player knows the real definition; everyone else invents fake ones.',
          'First-Sentence Quiz — Read line 1 of a chapter and guess the subject.',
          'Vowel Count Race — Race to tally every vowel in a single paragraph.',
          'Hidden Number Hunt — Flip to the first page divisible by 7.',
          'Blackout Poetry — Circle words on a copied paragraph to build a short poem.',
          'Margin Flipbook — Draw a bouncing ball across 15 corner pages.',
          'Page-Sum High Roller — Add all digits of a flipped page; highest sum wins.',
          'Last-Digit Bingo — Make a 3×3 digit card and cross off flips.',
          'Two-Minute Speed Sketch — Flip a noun and sketch it in 120 seconds.',
          'Synonym Ladder — Turn one word into another by swapping one meaning at a time.',
          'Line-Number Hangman — Use a book word picked by page + line number.',
          'Trivia Dice — Use the last digit of a page to choose which quiz category you answer.',
        ],
      },
    ],
  },
  {
    slug: 'games-to-play-when-teacher-is-late',
    title: 'Games to play when the teacher is late',
    metaDescription:
      'Quick, quiet classroom games with no phone required—built for those five-minute windows while waiting for class to start.',
    targetKeyword: 'classroom games no phone',
    category: 'Lists',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Short, whisper-quiet games that start in ten seconds and pack away in two seconds when footsteps echo in the hallway.',
    sections: [
      {
        type: 'p',
        text: 'The golden rule of waiting-period games is simple: fast start, zero noise, and instant pause when the door opens.',
      },
      {
        type: 'ul',
        items: [
          'Page Number Duel — Silent flips, four boxes, instant brag rights.',
          '20 Questions — One student thinks of an object; the row gets 20 yes/no guesses.',
          'Word Chain — Each word must begin with the last letter of the previous word.',
          'Thumb War — Classic silent desk showdown.',
          'Two Truths and a Lie — Fast icebreaker for a whole bench.',
          'Dots and Boxes — Easy to freeze mid-game and finish after class.',
        ],
      },
      {
        type: 'p',
        text: 'For after-school rematches, use Last Bench Duel online to send your desk partner a 5-character room code.',
      },
    ],
  },
  {
    slug: 'how-we-built-last-bench-duel',
    title: 'How we built Last Bench Duel (dev story)',
    metaDescription:
      'Behind the scenes of building Last Bench Duel: notebook UI in CSS/SVG, deterministic WebRTC friend rooms, and zero-account architecture.',
    targetKeyword: 'indie browser game dev',
    category: 'Dev Story',
    readTime: '4 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'How a nostalgic school-desk doodle turned into a fast React + TypeScript browser game with peer-to-peer rooms and a cork-board wall.',
    sections: [
      {
        type: 'p',
        text: 'We wanted Last Bench Duel to feel like pulling a spiral notebook out of a backpack—not like a heavy casino app full of pop-ups and forced sign-in screens.',
      },
      {type: 'h2', text: '1. Pure web notebook aesthetic'},
      {
        type: 'p',
        text: 'Instead of huge sprite sheets, almost every visual—ruled lines, margin stripe, spiral rings, stick figures, sticky notes, and cork-board grain—is lightweight CSS and inline SVG paired with Patrick Hand.',
      },
      {type: 'h2', text: '2. Zero-database online rooms'},
      {
        type: 'p',
        text: 'Online Friend Duel uses PeerJS WebRTC so moves travel directly browser-to-browser. The host owns the game state and a seeded mulberry32 PRNG, validating every guest intent for fairness.',
      },
      {type: 'h2', text: '3. Prerendered static SEO'},
      {
        type: 'p',
        text: 'A tiny post-build Node script generates route-specific HTML, clean canonicals, and an up-to-date sitemap right after Vite builds—giving instant load times without adding a heavy SSR server.',
      },
    ],
  },
  {
    slug: 'rules-variations-house-rules',
    title: 'Rules variations: shared roll, rest turn, reload rule',
    metaDescription:
      'Customize your Last Bench Duel matches with classroom house rules: Share Roll, Rest After Shot, and Reload Scope explained.',
    targetKeyword: 'house rules page game',
    category: 'Guides',
    readTime: '3 min read',
    publishedAt: '2026-12-26',
    excerpt:
      'Every school had its own twist on the page number duel. Here is how our built-in house-rule switches change the pace.',
    sections: [
      {
        type: 'p',
        text: 'The best part of any classroom game is inventing tweaks with your friends. Last Bench Duel builds the three most popular house rules right into the match setup.',
      },
      {type: 'h2', text: 'Share Roll'},
      {
        type: 'p',
        text: 'When turned ON, any flipped page whose last digit matches a box on *either* player’s pad advances that box. Matches finish much faster and every flip feels suspenseful for both players.',
      },
      {type: 'h2', text: 'Rest After Shot'},
      {
        type: 'p',
        text: 'When turned ON, firing a bullet costs your momentum—you take a quick breather before flipping again, giving your rival a fighting chance to retaliate.',
      },
      {type: 'h2', text: 'Reload Scope'},
      {
        type: 'p',
        text: 'In standard play, each fighter tracks its own escalating reload cost (shots fired + 1 matching hits). Switching Reload Scope lets you tweak how punishing repeated shots from the same box feel.',
      },
      {
        type: 'callout',
        title: 'Try it on paper too',
        text: 'Visit the Rules & Printable Sheet page to download or print a clean two-player duel sheet for your next offline round.',
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
