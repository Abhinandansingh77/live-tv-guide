/* Program artwork. Each show has a free-licence photo from Unsplash (unsplash.com/license),
   in assets/img/full (1600x900, player and background) and assets/img/thumb (560x315, cards).
   A show without a photo falls back to an illustrated SVG scene for its genre. */
(function () {
  const IMAGES = {
    "Football: City vs United": 'football-city-vs-united',
    "Cricket: India vs Australia": 'cricket-india-vs-australia',
    "Grand Prix Qualifying": 'grand-prix-qualifying',
    "Tennis: Quarter Final": 'tennis-quarter-final',
    "Basketball: Kings vs Hawks": 'basketball-kings-vs-hawks',
    "Rally Championship: Stage 4": 'rally-championship-stage-4',
    "Kabaddi League Live": 'kabaddi-league-live',
    "Golf: Final Round": 'golf-final-round',
    "Boxing: Title Fight Night": 'boxing-title-fight-night',
    "Match Day Highlights": 'match-day-highlights',
    "Sports Centre": 'sports-centre',
    "Transfer Talk": 'transfer-talk',
    "Rugby: Cup Semi Final": 'rugby-cup-semi-final',
    "Hockey League Live": 'hockey-league-live',
    "Cycling: Mountain Stage": 'cycling-mountain-stage',
    "Badminton Open Final": 'badminton-open-final',
    "Motorsport Weekly": 'motorsport-weekly',
    "World Tonight": 'world-tonight',
    "Business Briefing": 'business-briefing',
    "Headlines at the Hour": 'headlines-at-the-hour',
    "Market Watch": 'market-watch',
    "The Debate": 'the-debate',
    "Global Report": 'global-report',
    "Newsroom Live": 'newsroom-live',
    "Weather Update": 'weather-update',
    "Tech Today": 'tech-today',
    "Politics Hour": 'politics-hour',
    "Special Coverage": 'special-coverage',
    "The Late Show": 'the-late-show',
    "Masterchef Challenge": 'masterchef-challenge',
    "Comedy Night": 'comedy-night',
    "Family Quiz": 'family-quiz',
    "Reality Island": 'reality-island',
    "Talent Hunt": 'talent-hunt',
    "The Inheritance": 'the-inheritance',
    "Sitcom Classics": 'sitcom-classics',
    "Game Night Live": 'game-night-live',
    "Celebrity Interviews": 'celebrity-interviews',
    "The Last Horizon": 'the-last-horizon',
    "Midnight Run": 'midnight-run',
    "Echoes of Tomorrow": 'echoes-of-tomorrow',
    "The Silent Valley": 'the-silent-valley',
    "Steel Hearts": 'steel-hearts',
    "A Summer in Goa": 'a-summer-in-goa',
    "Neon Streets": 'neon-streets',
    "The Clockmaker": 'the-clockmaker',
    "Ocean Deep": 'ocean-deep',
    "Return of the Ranger": 'return-of-the-ranger',
    "Paper Planes": 'paper-planes',
    "The Wedding Party": 'the-wedding-party',
    "Toon Town": 'toon-town',
    "Space Pups": 'space-pups',
    "The Busy Bees": 'the-busy-bees',
    "Dino Rangers": 'dino-rangers',
    "Puzzle Quest": 'puzzle-quest',
    "Little Explorers": 'little-explorers',
    "Robo Friends": 'robo-friends',
    "Story Time": 'story-time',
    "Top 40 Countdown": 'top-40-countdown',
    "Unplugged Sessions": 'unplugged-sessions',
    "Live in Concert": 'live-in-concert',
    "Retro Hits": 'retro-hits',
    "Indie Spotlight": 'indie-spotlight',
    "Party Mix": 'party-mix',
    "Street Food Diaries": 'street-food-diaries',
    "Home Makeover": 'home-makeover',
    "Mountain Trails": 'mountain-trails',
    "Kitchen Rescue": 'kitchen-rescue',
    "Style File": 'style-file',
    "Gardening Hour": 'gardening-hour',
    "Road Trip India": 'road-trip-india',
    "Wellness Weekly": 'wellness-weekly'
  };

  function rng(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  const svg = (body, defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;
  const lin = (id, a, b, vertical = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (id, c, o = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

  const SCENES = {
    sports(r) {
      const pitch = ['#2f8f4e', '#2a7d45', '#34995a'][Math.floor(r() * 3)];
      let crowd = '';
      for (let i = 0; i < 260; i++) crowd += `<circle cx="${r() * 1600}" cy="${300 + r() * 170}" r="${2 + r() * 3}" fill="${['#ffffff', '#FFE300', '#87A4EE', '#EB6767'][Math.floor(r() * 4)]}" opacity="${0.25 + r() * 0.5}"/>`;
      return svg(`<rect width="1600" height="900" fill="url(#sky)"/>
        <circle cx="${250 + r() * 200}" cy="120" r="260" fill="url(#fl)"/><circle cx="${1150 + r() * 200}" cy="110" r="260" fill="url(#fl)"/>
        <rect y="280" width="1600" height="220" fill="#101828"/>${crowd}
        <polygon points="0,900 1600,900 1600,520 0,520" fill="${pitch}"/>
        <polygon points="0,900 1600,900 1600,520 0,520" fill="url(#stripe)" opacity=".25"/>
        <g fill="none" stroke="#fff" stroke-width="6" opacity=".85"><rect x="140" y="540" width="1320" height="420"/><line x1="800" y1="540" x2="800" y2="960"/><ellipse cx="800" cy="700" rx="190" ry="90"/></g>
        <circle cx="${600 + r() * 400}" cy="${760 + r() * 60}" r="22" fill="#fff"/>`,
        lin('sky', '#0b1530', '#1e3a6e') + rad('fl', '#fdf6d8', 0.9) +
        `<pattern id="stripe" width="200" height="900" patternUnits="userSpaceOnUse"><rect width="100" height="900" fill="#fff"/></pattern>`);
    },
    news(r) {
      let dots = '';
      for (let x = 60; x < 1600; x += 34) for (let y = 60; y < 520; y += 34) if (Math.sin(x / 140 + r() * 0.6) + Math.cos(y / 90) > 0.4) dots += `<circle cx="${x}" cy="${y}" r="7" fill="#87A4EE" opacity="${0.25 + r() * 0.45}"/>`;
      return svg(`<rect width="1600" height="900" fill="url(#bg)"/>${dots}
        <rect x="${980 + r() * 80}" y="120" width="460" height="280" rx="10" fill="#1d4ed8" opacity=".35"/><rect x="${1010 + r() * 80}" y="150" width="400" height="220" rx="6" fill="url(#scr)"/>
        <ellipse cx="800" cy="690" rx="900" ry="120" fill="#0a1022"/>
        <path d="M200 640 Q800 560 1400 640 L1400 760 L200 760 Z" fill="url(#desk)"/>
        <rect x="0" y="790" width="1600" height="110" fill="#EB6767"/><rect x="0" y="790" width="360" height="110" fill="#FFE300"/>`,
        lin('bg', '#0d1b3e', '#1b2f63') + lin('scr', '#87A4EE', '#3b5bb5') + lin('desk', '#c9d4ee', '#6b7fae'));
    },
    movies(r) {
      const skies = [['#2b1055', '#EB6767'], ['#0f2027', '#E8A05C'], ['#1a1a40', '#E45FC6']];
      const [a, b] = skies[Math.floor(r() * 3)];
      const ridge = (base, amp, col) => { let d = `M0 900 L0 ${base}`; for (let x = 0; x <= 1600; x += 80) d += ` L${x} ${base - r() * amp}`; return `<path d="${d} L1600 900 Z" fill="${col}"/>`; };
      return svg(`<rect width="1600" height="900" fill="url(#sky)"/><circle cx="${500 + r() * 600}" cy="${470 + r() * 60}" r="150" fill="#FFDE36" opacity=".9"/><circle cx="800" cy="500" r="600" fill="url(#glow)"/>
        ${ridge(560, 160, '#3a1f4d')}${ridge(650, 120, '#24132f')}${ridge(760, 80, '#110a18')}
        <rect width="1600" height="70" fill="#000"/><rect y="830" width="1600" height="70" fill="#000"/>`,
        lin('sky', a, b) + rad('glow', '#FFDE36', 0.35));
    },
    kids(r) {
      let stars = '';
      for (let i = 0; i < 8; i++) stars += `<circle cx="${r() * 1600}" cy="${r() * 350}" r="${10 + r() * 16}" fill="${['#FFDE36', '#E45FC6', '#63D2AC', '#87A4EE'][i % 4]}"/>`;
      const cloud = (x, y) => `<g fill="#fff"><circle cx="${x}" cy="${y}" r="60"/><circle cx="${x + 70}" cy="${y - 25}" r="75"/><circle cx="${x + 150}" cy="${y}" r="58"/><rect x="${x}" y="${y}" width="150" height="58"/></g>`;
      return svg(`<rect width="1600" height="900" fill="url(#sky)"/>${stars}${cloud(180 + r() * 200, 200)}${cloud(1000 + r() * 250, 150)}
        <circle cx="${1300 + r() * 120}" cy="180" r="110" fill="#FFDE36"/>
        <ellipse cx="400" cy="900" rx="700" ry="330" fill="#63D2AC"/><ellipse cx="1250" cy="930" rx="760" ry="320" fill="#4fbf97"/>
        <g transform="translate(${650 + r() * 300} 520)"><rect x="-60" y="0" width="120" height="150" rx="20" fill="#E45FC6"/><circle cx="0" cy="-40" r="70" fill="#FFDE36"/><circle cx="-24" cy="-50" r="10" fill="#111212"/><circle cx="24" cy="-50" r="10" fill="#111212"/><path d="M-26 -20 Q0 4 26 -20" stroke="#111212" stroke-width="8" fill="none" stroke-linecap="round"/></g>`,
        lin('sky', '#87A4EE', '#cfe0ff'));
    },
    music(r) {
      let beams = '', heads = '';
      for (let i = 0; i < 5; i++) { const x = 160 + i * 320 + r() * 60; beams += `<polygon points="${x},0 ${x - 260 + r() * 120},900 ${x + 260 - r() * 120},900" fill="${['#E45FC6', '#87A4EE', '#FFDE36', '#63D2AC', '#EB6767'][i]}" opacity=".22"/>`; }
      for (let x = -20; x < 1640; x += 46) heads += `<circle cx="${x + r() * 20}" cy="${790 + r() * 40}" r="${30 + r() * 10}"/>`;
      return svg(`<rect width="1600" height="900" fill="url(#bg)"/>${beams}<circle cx="800" cy="420" r="420" fill="url(#g)"/>
        <rect x="300" y="560" width="1000" height="40" fill="#2a1840"/><g fill="#0a0612">${heads}<rect y="820" width="1600" height="80"/></g>
        <g fill="#0a0612"><rect x="${740 + r() * 60}" y="400" width="44" height="170" rx="20"/><circle cx="${762 + r() * 60}" cy="380" r="34"/></g>`,
        lin('bg', '#12081f', '#3b1a5a') + rad('g', '#E45FC6', 0.5));
    },
    entertainment(r) {
      let spark = '';
      for (let i = 0; i < 40; i++) spark += `<circle cx="${r() * 1600}" cy="${r() * 700}" r="${2 + r() * 5}" fill="#FFDE36" opacity="${0.3 + r() * 0.6}"/>`;
      let folds = '';
      for (let x = 0; x < 1600; x += 80) folds += `<rect x="${x}" width="40" height="900" fill="#000" opacity=".18"/>`;
      return svg(`<rect width="1600" height="900" fill="url(#cur)"/>${folds}<ellipse cx="${700 + r() * 200}" cy="760" rx="520" ry="110" fill="url(#spot)"/>
        <polygon points="${800 + r() * 100},0 ${470},760 ${1130},760" fill="#fff6c8" opacity=".14"/>${spark}
        <path d="M0 0 H1600 V120 Q1200 200 800 120 Q400 200 0 120 Z" fill="#7a1530"/><rect y="800" width="1600" height="100" fill="#1a0d12"/>`,
        lin('cur', '#b3213f', '#5a0f22', false) + rad('spot', '#fff6c8', 0.75));
    },
    lifestyle(r) {
      const plate = (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#f4efe6"/><circle cx="${x}" cy="${y}" r="${s * 0.72}" fill="${c}"/><circle cx="${x - s * 0.2}" cy="${y - s * 0.15}" r="${s * 0.18}" fill="#63D2AC"/><circle cx="${x + s * 0.25}" cy="${y + s * 0.1}" r="${s * 0.14}" fill="#EB6767"/>`;
      let leaves = '';
      for (let i = 0; i < 10; i++) leaves += `<ellipse cx="${r() * 1600}" cy="${r() * 900}" rx="40" ry="16" transform="rotate(${r() * 180} ${r() * 1600} ${r() * 900})" fill="#3d9a6e" opacity=".8"/>`;
      return svg(`<rect width="1600" height="900" fill="url(#wood)"/><g opacity=".12" stroke="#000" stroke-width="3">${[120, 300, 480, 660, 840].map((y) => `<line x1="0" y1="${y}" x2="1600" y2="${y + 20}"/>`).join('')}</g>
        ${plate(520 + r() * 100, 440, 260, '#E8A05C')}${plate(1150 + r() * 80, 300, 170, '#d9534f')}${plate(1180, 690, 130, '#f2c14e')}${leaves}`,
        lin('wood', '#b07a4b', '#7a4e2c', false));
    },
  };

  const cache = {};
  window.Art = {
    url(genre, key, size = 'thumb') {
      if (IMAGES[key]) return `url('assets/img/${size}/${IMAGES[key]}.jpg')`;
      const id = genre + '|' + key;
      if (!cache[id]) cache[id] = `url('data:image/svg+xml;charset=utf-8,${encodeURIComponent(SCENES[genre](rng(id))).replace(/'/g, '%27')}')`;
      return cache[id];
    },
  };
})();
