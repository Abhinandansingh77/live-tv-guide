/* Live TV guide prototype: generated sample data.
   Deterministic (seeded), so every reviewer sees the same channels.
   Assumptions (not in the brief): genre split beyond sports/news/entertainment,
   package names, and which packages this user owns. */
(function () {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const R = rng(20261215);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const MIN = 60000;

  const GENRES = [
    { id: 'sports', label: 'Sports', icon: 'ti-ball-football', count: 120, start: 101 },
    { id: 'news', label: 'News', icon: 'ti-news', count: 80, start: 221 },
    { id: 'entertainment', label: 'Entertainment', icon: 'ti-device-tv', count: 60, start: 301 },
    { id: 'movies', label: 'Movies', icon: 'ti-movie', count: 90, start: 361 },
    { id: 'kids', label: 'Kids', icon: 'ti-mood-kid', count: 50, start: 451 },
    { id: 'music', label: 'Music', icon: 'ti-music', count: 40, start: 501 },
    { id: 'lifestyle', label: 'Lifestyle', icon: 'ti-coffee', count: 60, start: 541 },
  ];

  const NAMES = {
    sports: [['Arena', 'Stadium', 'Victory', 'Pitch', 'Apex', 'Velocity', 'Champion', 'Striker', 'Racetrack', 'Fairway'], ['Sports', 'Sport', 'Action', 'Live', 'Extra']],
    news: [['Pulse', 'Meridian', 'Frontline', 'Ledger', 'Compass', 'Bulletin', 'Horizon', 'Capital', 'Signal', 'Metro'], ['News', 'News 24', 'World', 'Business', 'Today']],
    entertainment: [['Lumen', 'Vista', 'Spark', 'Prism', 'Nova', 'Mosaic', 'Echo', 'Halo'], ['TV', 'Plus', 'One', 'Max', 'Channel']],
    movies: [['Reel', 'Cinema', 'Marquee', 'Premiere', 'Screen', 'Studio', 'Matinee', 'Classic'], ['Movies', 'Films', 'Cinema', 'Hits', 'Max']],
    kids: [['Toon', 'Jelly', 'Pebble', 'Rocket', 'Sprout', 'Doodle'], ['Kids', 'Junior', 'Club', 'Fun']],
    music: [['Tempo', 'Groove', 'Encore', 'Rhythm', 'Amp', 'Chorus'], ['Music', 'Hits', 'Live', 'FM']],
    lifestyle: [['Harvest', 'Nomad', 'Atelier', 'Wander', 'Kitchen', 'Home', 'Bloom', 'Atlas'], ['Life', 'Living', 'Travel', 'Style', 'Food']],
  };

  // [title, durations in minutes]
  const SHOWS = {
    sports: [['Football: City vs United', [120]], ['Cricket: India vs Australia', [180]], ['Grand Prix Qualifying', [90]], ['Tennis: Quarter Final', [150]], ['Basketball: Kings vs Hawks', [150]], ['Rally Championship: Stage 4', [90]], ['Kabaddi League Live', [60]], ['Golf: Final Round', [180]], ['Boxing: Title Fight Night', [120]], ['Match Day Highlights', [60]], ['Sports Centre', [30]], ['Transfer Talk', [30]], ['Rugby: Cup Semi Final', [120]], ['Hockey League Live', [120]], ['Cycling: Mountain Stage', [180]], ['Badminton Open Final', [90]], ['Motorsport Weekly', [30]]],
    news: [['World Tonight', [30, 60]], ['Business Briefing', [30]], ['Headlines at the Hour', [30]], ['Market Watch', [30, 60]], ['The Debate', [60]], ['Global Report', [30]], ['Newsroom Live', [60]], ['Weather Update', [15]], ['Tech Today', [30]], ['Politics Hour', [60]], ['Special Coverage', [60]]],
    entertainment: [['The Late Show', [60]], ['Masterchef Challenge', [60]], ['Comedy Night', [30, 60]], ['Family Quiz', [30]], ['Reality Island', [60]], ['Talent Hunt', [90]], ['The Inheritance', [60]], ['Sitcom Classics', [30]], ['Game Night Live', [60]], ['Celebrity Interviews', [30]]],
    movies: [['The Last Horizon', [135]], ['Midnight Run', [105]], ['Echoes of Tomorrow', [150]], ['The Silent Valley', [120]], ['Steel Hearts', [135]], ['A Summer in Goa', [120]], ['Neon Streets', [105]], ['The Clockmaker', [120]], ['Ocean Deep', [105]], ['Return of the Ranger', [150]], ['Paper Planes', [90]], ['The Wedding Party', [135]]],
    kids: [['Toon Town', [15, 30]], ['Space Pups', [30]], ['The Busy Bees', [15]], ['Dino Rangers', [30]], ['Puzzle Quest', [30]], ['Little Explorers', [15, 30]], ['Robo Friends', [30]], ['Story Time', [15]]],
    music: [['Top 40 Countdown', [60]], ['Unplugged Sessions', [60]], ['Live in Concert', [120]], ['Retro Hits', [60]], ['Indie Spotlight', [30]], ['Party Mix', [60]]],
    lifestyle: [['Street Food Diaries', [30]], ['Home Makeover', [60]], ['Mountain Trails', [60]], ['Kitchen Rescue', [30]], ['Style File', [30]], ['Gardening Hour', [60]], ['Road Trip India', [60]], ['Wellness Weekly', [30]]],
  };

  const SYNOPSIS = {
    sports: ['Live coverage with build-up, expert analysis and post-match reaction.', 'Every key moment, live, with commentary from the best in the game.', 'The biggest stories, results and interviews from around the world of sport.'],
    news: ['The day’s top stories with live reports from around the world.', 'Analysis of the headlines and what they mean for you.', 'Rolling coverage of the stories that matter, as they happen.'],
    entertainment: ['Big laughs, big names and plenty of surprises.', 'The season’s most talked-about show returns with a new episode.', 'Unscripted fun for the whole family.'],
    movies: ['A gripping feature film with an unforgettable ending.', 'An acclaimed drama about the choices that define us.', 'Action, heart and a race against time.'],
    kids: ['Colourful adventures for young viewers.', 'Learning made fun with songs, stories and friends.'],
    music: ['Non-stop hits from the artists everyone is talking about.', 'Intimate live performances from rising stars.'],
    lifestyle: ['Inspiring ideas for food, home and travel.', 'Real people, real projects and practical tips.'],
  };

  // Entitlement model: tier is a property of the channel, owned is a property of this user.
  function entitlement(genre) {
    const r = R();
    switch (genre) {
      case 'sports': return r < 0.4 ? { tier: 'fta', pack: null, owned: true } : { tier: 'premium', pack: 'Sports Pack', owned: false };
      case 'news': return r < 0.8 ? { tier: 'fta', pack: null, owned: true } : { tier: 'premium', pack: 'News+ Pack', owned: false };
      case 'entertainment': return r < 0.5 ? { tier: 'fta', pack: null, owned: true } : { tier: 'premium', pack: 'Entertainment Plus', owned: true };
      case 'movies': return r < 0.7 ? { tier: 'premium', pack: 'Movies Pack', owned: true } : { tier: 'premium', pack: 'Cinema Max', owned: false };
      case 'kids': return { tier: 'premium', pack: 'Kids Plus', owned: true };
      case 'music': return { tier: 'premium', pack: 'Music Pack', owned: false };
      default: return r < 0.5 ? { tier: 'fta', pack: null, owned: true } : { tier: 'premium', pack: 'Lifestyle+', owned: false };
    }
  }

  const now = Date.now();
  const base = Math.floor(now / (30 * MIN)) * 30 * MIN; // guide starts at the current half hour
  const HORIZON = base + 24 * 60 * MIN;

  const channels = [];
  let pid = 0;
  GENRES.forEach((g) => {
    const used = {};
    for (let i = 0; i < g.count; i++) {
      let name = pick(NAMES[g.id][0]) + ' ' + pick(NAMES[g.id][1]);
      used[name] = (used[name] || 0) + 1;
      if (used[name] > 1) name += ' ' + used[name];
      const ch = Object.assign({ id: 'c' + (g.start + i), number: g.start + i, name, genre: g.id, programs: [] }, entitlement(g.id));
      let t = base - (1 + Math.floor(R() * 10)) * 15 * MIN;
      const shows = SHOWS[g.id];
      while (t < HORIZON + 3 * 60 * MIN) {
        const s = pick(shows);
        const dur = pick(s[1]) * MIN;
        ch.programs.push({ id: 'p' + pid++, title: s[0], start: t, end: t + dur, synopsis: pick(SYNOPSIS[g.id]) });
        t += dur;
      }
      channels.push(ch);
    }
  });

  // Edge cases for the prototype
  const noInfo = [channels.find((c) => c.genre === 'entertainment' && c.number > 306), channels.find((c) => c.genre === 'lifestyle' && c.number > 560)];
  noInfo.forEach((c) => { c.programs = [{ id: 'p' + pid++, title: null, noInfo: true, start: base - 24 * 60 * MIN, end: HORIZON + 24 * 60 * MIN, synopsis: '' }]; });
  const failing = channels.find((c) => c.genre === 'news' && c.owned && c.number > 223);
  failing.failsOnce = true;

  // "Recently watched": owned channels only
  const owned = (g) => channels.filter((c) => c.genre === g && c.owned && !c.programs[0].noInfo);
  const recent = [owned('news')[0], owned('sports')[0], failing, owned('movies')[2], owned('sports')[3], owned('kids')[1], owned('entertainment')[0], owned('news')[5]].filter(Boolean);
  const recentIds = [...new Set(recent.map((c) => c.id))];

  window.EPG = { channels, genres: GENRES, recentIds, base, horizon: HORIZON, MIN, popularity: (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; return h; } };
})();
