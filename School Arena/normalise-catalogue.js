/* normalise-catalogue.js — run in the School Arena folder: node normalise-catalogue.js
   Backs up activities_info.json, then normalises the catalogue:
   - strips ACT- prefixes (with the two documented exceptions)
   - removes TEAM-CHESS (chess is CLB-CHESS)
   - removes duplicate IDs
   - adds group / requires_subdiscipline_selection / sub_disciplines
   Preserves the existing type, category, info, rules and the top-level ui block.
   Prints a gap report against competition-types.js and scorecard-engine.js. */
const fs = require('fs');

const FILE = 'activities_info.json';
const GROUP = { sport: 'Sports', athletics: 'Athletics', martial: 'Martial Arts', aquatic: 'Aquatics', club: 'Clubs', society: 'Societies' };
const SUB = {
  'TEAM-RACQUET-TARGET': ['Tennis', 'Badminton', 'Table Tennis', 'Pickleball', 'Target Games'],
  'ROUNDERS-SOFTBALL': ['Rounders', 'Softball'],
  'TRACK-SPRINTS-HURDLES': ['60 m Sprint', '100 m Sprint', '200 m Sprint', '400 m Sprint', 'Middle / Long Distance', 'Hurdles'],
  'TRACK-RELAYS': ['4 × 100 m Relay', '4 × 400 m Relay', 'Mixed 4 × 400 m Relay', 'Medley Relay'],
  'THROWS': ['Shot Put', 'Discus Throw', 'Javelin Throw'],
  'ROAD-RUNNING': ['5K', '10K', 'Half Marathon'],
  'COMBINED-EVENTS': ['Youth Pentathlon', 'Heptathlon', 'Octathlon', 'Decathlon'],
  'DUATHLON': ['Duathlon', 'Cross Duathlon'],
  'TRIATHLON-AQUATHLON': ['Triathlon', 'Aquathlon', 'Biathle']
};
const RENAME = { 'TEAM-HANDBALL': 'TEAM-HANDBALL', 'ULTIMATE': 'ULTIMATE-FRISBEE' };

function canonical(id) {
  let x = String(id || '');
  if (RENAME[x] && RENAME[x] !== x) x = RENAME[x];
  if (/^ACT-/.test(x)) x = x.replace(/^ACT-/, '');
  return RENAME[x] || x;
}

const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
fs.writeFileSync('activities_info.backup.json', JSON.stringify(raw, null, 2));

const seen = new Set(), out = [], notes = [];
for (const a of (raw.activities || [])) {
  let id = canonical(a.id);
  if (id === 'TEAM-CHESS') { notes.push('Removed TEAM-CHESS (chess is CLB-CHESS).'); continue; }
  if (seen.has(id)) { notes.push('Duplicate skipped: ' + id); continue; }
  seen.add(id);
  const sub = SUB[id] || [];
  out.push({
    id,
    name: a.name,
    type: a.type,
    category: a.category,
    group: GROUP[a.type] || a.group || a.type,
    requires_subdiscipline_selection: sub.length > 0,
    sub_disciplines: sub,
    info: a.info,
    rules: a.rules
  });
}

const result = { schemaVersion: '1.1' };
if (raw.ui) result.ui = raw.ui;
result.activities = out;
fs.writeFileSync(FILE, JSON.stringify(result, null, 2));

const comp = fs.readFileSync('competition-types.js', 'utf8');
const score = fs.readFileSync('scorecard-engine.js', 'utf8');
const noComp = out.filter(a => !comp.includes(`'${a.id}':`)).map(a => a.id);
const noScore = out.filter(a => !score.includes(`'${a.id}':`)).map(a => a.id);

console.log(`Activities written: ${out.length}`);
notes.forEach(n => console.log('  - ' + n));
console.log(`No competition mapping (${noComp.length}): ${noComp.join(', ') || 'none'}`);
console.log(`No scorecard format (${noScore.length}): ${noScore.join(', ') || 'none'}`);
