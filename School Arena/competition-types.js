/* =====================================================================
   SCHOOL ARENA — COMPETITION / LEAGUE / TOURNAMENT TYPES
   Covers all 28 activities: 10 SPORT, 10 CLUB, 8 SOCIETY.
   Paste this block after your ACTIVITIES / SPORT / CLUB / SOCIETY data.
   ===================================================================== */

/* ---------- 1. Registry of competition types ---------- */
const COMPETITION_TYPES = {

  /* --- Match / fixture formats (head-to-head scoring) --- */
  'head-to-head': {
    id: 'head-to-head',
    label: 'Head-to-Head',
    structure: 'single',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'One-off fixture between two sides.',
    aliases: ['Head-to-Head', 'Head to Head', 'H2H']
  },
  'league-round': {
    id: 'league-round',
    label: 'League Round',
    structure: 'single',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'One matchday fixture within a running league.',
    aliases: ['League Round', 'League Fixture', 'Matchday']
  },
  'league-single-rr': {
    id: 'league-single-rr',
    label: 'League — Single Round-Robin',
    structure: 'round_robin',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Every entry plays every other entry once. Standings: points, score difference, name.',
    aliases: ['Round-robin', 'Round Robin', 'League', 'RR']
  },
  'league-double-rr': {
    id: 'league-double-rr',
    label: 'League — Double Round-Robin (Home & Away)',
    structure: 'double_round_robin',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Every entry plays every other entry home and away.',
    aliases: ['Home & Away', 'Double Round-robin', 'Double Round Robin']
  },
  'knockout': {
    id: 'knockout',
    label: 'Knockout / Cup',
    structure: 'knockout',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Single-elimination bracket.',
    aliases: ['Knockout', 'Cup', 'Single Elimination', 'Bracket']
  },
  'group-knockout': {
    id: 'group-knockout',
    label: 'Group Stage + Knockout',
    structure: 'group_knockout',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Pool/group round-robin, then knockout for qualifiers.',
    aliases: ['Pools + Knockout', 'Group + Knockout', 'Group Stage']
  },
  'swiss': {
    id: 'swiss',
    label: 'Swiss System Tournament',
    structure: 'swiss',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Fixed number of rounds; players paired on similar scores.',
    aliases: ['Swiss', 'Swiss System']
  },
  'ladder': {
    id: 'ladder',
    label: 'Ladder / Ranking Challenge',
    structure: 'ladder',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'Players/teams challenge up the ladder; winner takes the higher rung.',
    aliases: ['Ladder', 'Ranking Challenge']
  },
  'friendly': {
    id: 'friendly',
    label: 'Friendly',
    structure: 'single',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    countsForStandings: false,
    description: 'Non-league practice fixture; does not count for standings.',
    aliases: ['Friendly', 'Practice Match']
  },
  'tournament': {
    id: 'tournament',
    label: 'Tournament',
    structure: 'tournament',
    scoring: 'head_to_head',
    scope: ['inter_school', 'inter_house'],
    description: 'General tournament — choose bracket or pool format when building.',
    aliases: ['Tournament', 'Tourney']
  },

  /* --- Multi-event / points-place formats --- */
  'festival': {
    id: 'festival',
    label: 'Gala / Festival (Multi-Event)',
    structure: 'festival',
    scoring: 'points_place',
    scope: ['inter_school', 'inter_house'],
    description: 'Several short events run together; places earn points.',
    aliases: ['Gala', 'Festival', 'Sports Festival', 'Gala / Festival']
  },
  'athletics-meet': {
    id: 'athletics-meet',
    label: 'Track & Field Meet',
    structure: 'meet',
    scoring: 'points_place',
    scope: ['inter_school', 'inter_house'],
    description: 'Standard track & field meet; places score team points.',
    aliases: ['Meet', 'Athletics Meet', 'Track & Field Meet']
  },
  'inter-house-athletics-day': {
    id: 'inter-house-athletics-day',
    label: 'Inter-House Athletics Day',
    structure: 'meet',
    scoring: 'points_place',
    scope: ['inter_house'],
    description: 'House vs house athletics day; places score house points.',
    aliases: ['Inter-House Athletics Day', 'Sports Day', 'Athletics Day']
  },
  'cross-country': {
    id: 'cross-country',
    label: 'Cross-Country / Road Race',
    structure: 'meet',
    scoring: 'points_place',
    scope: ['inter_school', 'inter_house'],
    description: 'Distance race; finishing places score team points.',
    aliases: ['Cross-Country', 'Cross Country', 'Road Race']
  },

  /* --- Judged / showcase formats --- */
  'judged-contest': {
    id: 'judged-contest',
    label: 'Adjudicated Contest / Eisteddfod',
    structure: 'judged',
    scoring: 'judged',
    scope: ['inter_school', 'inter_house'],
    description: 'Performance or entry scored by adjudicators against criteria.',
    aliases: ['Contest', 'Eisteddfod', 'Adjudicated', 'Adjudicated Contest']
  },
  'rubric-challenge': {
    id: 'rubric-challenge',
    label: 'Project / Rubric Challenge',
    structure: 'judged',
    scoring: 'judged',
    scope: ['inter_school', 'inter_house'],
    description: 'Project, build or portfolio scored on a rubric.',
    aliases: ['Challenge', 'Project Challenge', 'Rubric Challenge', 'Hackathon', 'Build-Off']
  },
  'showcase': {
    id: 'showcase',
    label: 'Showcase / Exhibition',
    structure: 'showcase',
    scoring: 'none',
    scope: ['inter_school', 'inter_house'],
    countsForStandings: false,
    description: 'Non-competitive display or performance.',
    aliases: ['Showcase', 'Exhibition', 'Display', 'Concert']
  },
  'conference': {
    id: 'conference',
    label: 'Conference / Committee Session',
    structure: 'conference',
    scoring: 'judged',
    scope: ['inter_school', 'inter_house'],
    description: 'Model UN / committee-style session; awards for resolutions and delegates.',
    aliases: ['Conference', 'Model UN Conference', 'Committee Session', 'MUN']
  }
};

/* ---------- 2. Which competition types fit each activity ---------- */
/* Order matters: the first entry is the sensible default for that activity. */
const ACTIVITY_COMPETITIONS = {

  /* ===== SPORTS (10) ===== */
  'TEAM-FOOTBALL':       ['league-single-rr', 'league-double-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-NETBALL':        ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-ATHLETICS':      ['inter-house-athletics-day', 'athletics-meet', 'festival', 'cross-country'],
  'TEAM-CHESS':          ['league-single-rr', 'swiss', 'knockout', 'ladder', 'head-to-head', 'friendly', 'tournament'],
  'TEAM-BASKETBALL':     ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-VOLLEYBALL':     ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-HOCKEY':         ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-CRICKET':        ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament'],
  'TEAM-RUGBY':          ['league-single-rr', 'knockout', 'group-knockout', 'league-round', 'friendly', 'tournament', 'festival'],
  'TEAM-RACQUET-TARGET': ['knockout', 'group-knockout', 'league-single-rr', 'ladder', 'head-to-head', 'friendly', 'tournament'],

  /* ===== CLUBS (10) ===== */
  'CLB-CHESS':   ['ladder', 'swiss', 'league-single-rr', 'knockout', 'head-to-head', 'friendly', 'showcase'],
  'CLB-DEBATE':  ['knockout', 'league-single-rr', 'league-round', 'head-to-head', 'judged-contest', 'showcase', 'tournament'],
  'CLB-SPELL':   ['knockout', 'league-single-rr', 'head-to-head', 'judged-contest', 'showcase', 'tournament'],
  'CLB-GARDEN':  ['judged-contest', 'rubric-challenge', 'showcase', 'festival'],
  'CLB-MUSIC':   ['judged-contest', 'festival', 'showcase', 'rubric-challenge'],
  'CLB-ART':     ['showcase', 'judged-contest', 'rubric-challenge', 'festival'],
  'CLB-DRAMA':   ['judged-contest', 'festival', 'showcase', 'knockout', 'rubric-challenge'],
  'CLB-READING': ['rubric-challenge', 'judged-contest', 'league-single-rr', 'showcase', 'festival'],
  'CLB-MEDIA':   ['rubric-challenge', 'showcase', 'judged-contest', 'festival'],
  'CLB-GAMES':   ['league-single-rr', 'knockout', 'group-knockout', 'ladder', 'swiss', 'friendly', 'tournament'],

  /* ===== SOCIETIES (8) ===== */
  'SOC-STEM':       ['rubric-challenge', 'knockout', 'group-knockout', 'showcase', 'festival', 'tournament'],
  'SOC-ECO':        ['rubric-challenge', 'judged-contest', 'showcase', 'festival'],
  'SOC-SCIENCE':    ['rubric-challenge', 'judged-contest', 'showcase', 'knockout', 'festival', 'tournament'],
  'SOC-SERVICE':    ['rubric-challenge', 'showcase', 'judged-contest', 'festival'],
  'SOC-ENTERPRISE': ['rubric-challenge', 'judged-contest', 'showcase', 'festival', 'tournament'],
  'SOC-HISTORY':    ['judged-contest', 'rubric-challenge', 'showcase', 'festival', 'knockout', 'tournament'],
  'SOC-MUN':        ['conference', 'judged-contest', 'knockout', 'head-to-head', 'showcase'],
  'SOC-WELLNESS':   ['rubric-challenge', 'festival', 'showcase', 'judged-contest', 'league-single-rr']
};

const DEFAULT_COMPETITION_TYPES = ['head-to-head', 'league-single-rr', 'knockout', 'tournament', 'league-round', 'friendly'];

/* ---------- 3. Points rules (matching what the app already uses) ---------- */
const COMPETITION_POINTS = {
  SPORT:   { win: 3, draw: 1, loss: 0, label: '3 pts win · 1 pt draw · 0 loss' },
  CLUB:    { win: 2, draw: 1, loss: 0, label: '2 pts win · 1 pt draw · 0 loss' },
  SOCIETY: { win: 2, draw: 1, loss: 0, label: '2 pts win · 1 pt draw · 0 loss' }
};

/* ---------- 4. Helpers ---------- */
function _compNorm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b\d+\b/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

const COMPETITION_ALIAS_INDEX = (() => {
  const index = {};
  for (const [id, type] of Object.entries(COMPETITION_TYPES)) {
    for (const key of [id, type.label, ...(type.aliases || [])]) {
      index[_compNorm(key)] = id;
    }
  }
  return index;
})();

/** Resolve an id or any legacy format string to a full type object (or null). */
function getCompetitionType(idOrLabel) {
  const id = COMPETITION_ALIAS_INDEX[_compNorm(idOrLabel)] || idOrLabel;
  const type = COMPETITION_TYPES[id];
  return type ? { ...type } : null;
}

/** Competition types available for an activity, optionally filtered by scope. */
function getCompetitionTypes(activityId, scope) {
  const ids = ACTIVITY_COMPETITIONS[activityId] || DEFAULT_COMPETITION_TYPES;
  return ids
    .map(id => COMPETITION_TYPES[id])
    .filter(Boolean)
    .filter(t => !scope || t.scope.includes(scope))
    .map(t => ({ ...t }));
}

/** Points rule for a category (SPORT / CLUB / SOCIETY). */
function getCompetitionPoints(category) {
  return COMPETITION_POINTS[category] || COMPETITION_POINTS.SPORT;
}

/** Whether results count toward standings (Friendlies and Showcases do not). */
function countsForStandings(typeOrId) {
  const t = typeof typeOrId === 'string' ? getCompetitionType(typeOrId) : typeOrId;
  return !t || t.countsForStandings !== false;
}