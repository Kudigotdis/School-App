import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');
const REQUIRED_FILES = [
  'chess-coaches.json', 'chess-lessons.json', 'chess-puzzles.json', 'chess-openings.json', 'chess-endgames.json',
  'chess-drills.json', 'chess-glossary.json', 'chess-achievements.json', 'chess-articles.json',
  'chess-chess_today.json', 'chess-avatars.json'
];

const errors = [];
const warnings = [];
const loaded = {};

function error(message) { errors.push(message); }
function warn(message) { warnings.push(message); }
function isObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function firstArray(doc, keys = []) {
  if (Array.isArray(doc)) return doc;
  if (!isObject(doc)) return null;
  for (const key of keys) if (Array.isArray(doc[key])) return doc[key];
  return null;
}
function checkUniqueIds(items, label) {
  const seen = new Set();
  for (const [index, item] of items.entries()) {
    if (!isObject(item) || typeof item.id !== 'string' || !item.id.trim()) {
      error(`${label}[${index}] is missing a non-empty string id.`);
      continue;
    }
    if (seen.has(item.id)) error(`${label} has duplicate id "${item.id}".`);
    seen.add(item.id);
  }
  return seen;
}
function checkRequired(item, fields, label) {
  for (const field of fields) {
    if (item?.[field] === undefined || item[field] === null || item[field] === '') {
      error(`${label} is missing required field "${field}".`);
    }
  }
}
function arrayOrEmpty(value) { return Array.isArray(value) ? value : []; }
function normalizeName(value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}
function loadFile(file) {
  const fullPath = path.join(DATA_DIR, file);
  if (!fs.existsSync(fullPath)) {
    warn(`Missing data/${file}; skipped until the file is added.`);
    return null;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    loaded[file] = parsed;
    return parsed;
  } catch (e) {
    error(`data/${file} is not valid JSON: ${e.message}`);
    return null;
  }
}

if (!fs.existsSync(DATA_DIR)) {
  error('The data/ folder does not exist. Create it and add your JSON files.');
} else {
  for (const file of REQUIRED_FILES) loadFile(file);
}

// Coaches
const coachesDoc = loaded['chess-coaches.json'];
const coaches = coachesDoc ? firstArray(coachesDoc, ['coaches']) : [];
if (coachesDoc && !coaches) error('chess-coaches.json must be an array or contain a coaches array.');
const coachList = coaches || [];
const coachIds = checkUniqueIds(coachList, 'coaches');
const coachNames = new Set();
for (const [i, coach] of coachList.entries()) {
  const label = `coaches[${i}]`;
  checkRequired(coach, ['name', 'level', 'rating', 'playstyle', 'ai'], label);
  if (coach?.name) coachNames.add(normalizeName(coach.name));
  for (const key of ['rating', 'depth', 'randomness', 'blunderRate']) {
    if (coach?.ai && coach.ai[key] === undefined) error(`${label}.ai is missing "${key}".`);
  }
}
if (coachList.length && coachList.length !== 20) warn(`Expected 20 coaches from the project notes; found ${coachList.length}.`);
const kudi = coachList.find(c => c?.id === 'coach_kudi');
if (coachList.length && !kudi) error('chess-coaches.json does not contain id "coach_kudi" for Kudi.');
if (kudi) {
  if (normalizeName(kudi.name) !== 'kudi') error('coach_kudi should have name "Kudi".');
  if (String(kudi.gender ?? '').toLowerCase() !== 'male') error('Kudi should have gender "male".');
  if (Number(kudi.age) !== 40) error('Kudi should have age 40.');
  if (normalizeName(kudi.level) !== 'beginner') error('Kudi should have level "Beginner".');
}

// Lessons and their nested lesson IDs
const lessonsDoc = loaded['chess-lessons.json'];
let modules = lessonsDoc ? firstArray(lessonsDoc, ['curriculum']) : [];
if (lessonsDoc && !modules) error('chess-lessons.json must be an array or contain a curriculum array.');
modules ||= [];
const lessons = [];
for (const [mi, module] of modules.entries()) {
  checkRequired(module, ['id', 'title', 'level', 'lessons'], `curriculum[${mi}]`);
  if (!Array.isArray(module?.lessons)) {
    error(`curriculum[${mi}].lessons must be an array.`);
    continue;
  }
  for (const lesson of module.lessons) lessons.push(lesson);
}
const lessonIds = checkUniqueIds(lessons, 'lessons');
if (modules.length && modules.length !== 6) warn(`Expected 6 curriculum modules from the project notes; found ${modules.length}.`);
if (lessons.length && lessons.length !== 18) warn(`Expected 18 lessons from the project notes; found ${lessons.length}.`);
for (const [i, lesson] of lessons.entries()) {
  const label = `lessons[${i}] (${lesson?.id ?? 'no id'})`;
  checkRequired(lesson, ['title', 'level', 'estimatedMinutes'], label);
  for (const prerequisite of arrayOrEmpty(lesson?.prerequisites)) {
    if (!lessonIds.has(prerequisite)) error(`${label} references unknown prerequisite "${prerequisite}".`);
  }
  for (const puzzleId of arrayOrEmpty(lesson?.practicePuzzleIds)) {
    // Resolved after puzzles are loaded.
    lesson.__pendingPuzzleRefs ??= [];
    lesson.__pendingPuzzleRefs.push(puzzleId);
  }
  if (lesson?.blocks !== undefined && !Array.isArray(lesson.blocks)) error(`${label}.blocks must be an array.`);
  for (const [bi, block] of arrayOrEmpty(lesson?.blocks).entries()) {
    if (!['text', 'board', 'quiz'].includes(block?.type)) error(`${label}.blocks[${bi}] has unsupported type "${block?.type}".`);
  }
}

// Puzzles
const puzzlesDoc = loaded['chess-puzzles.json'];
let puzzles = puzzlesDoc ? firstArray(puzzlesDoc, ['puzzles']) : [];
if (puzzlesDoc && !puzzles) error('chess-puzzles.json must be an array or contain a puzzles array.');
puzzles ||= [];
const puzzleIds = checkUniqueIds(puzzles, 'puzzles');
if (puzzles.length && puzzles.length !== 15) warn(`Expected 15 puzzles from the project notes; found ${puzzles.length}.`);
const uciPattern = /^[a-h][1-8][a-h][1-8][qrbn]?$/i;
for (const [i, puzzle] of puzzles.entries()) {
  const label = `puzzles[${i}] (${puzzle?.id ?? 'no id'})`;
  checkRequired(puzzle, ['title', 'theme', 'difficulty', 'rating', 'sideToMove', 'fen', 'solution'], label);
  if (puzzle?.sideToMove && !['w', 'b'].includes(puzzle.sideToMove)) error(`${label}.sideToMove must be "w" or "b".`);
  if (puzzle?.difficulty !== undefined && (!Number.isInteger(Number(puzzle.difficulty)) || Number(puzzle.difficulty) < 1 || Number(puzzle.difficulty) > 5)) {
    error(`${label}.difficulty must be an integer from 1 to 5.`);
  }
  if (puzzle?.fen && String(puzzle.fen).trim().split(/\s+/).length !== 6) warn(`${label}.fen does not look like a standard six-field FEN string.`);
  if (!Array.isArray(puzzle?.solution) || puzzle.solution.length === 0) error(`${label}.solution must be a non-empty UCI move array.`);
  else for (const move of puzzle.solution) if (typeof move !== 'string' || !uciPattern.test(move)) error(`${label}.solution contains invalid UCI move "${move}".`);
}
for (const lesson of lessons) {
  for (const puzzleId of lesson.__pendingPuzzleRefs || []) {
    if (puzzlesDoc && !puzzleIds.has(puzzleId)) error(`Lesson "${lesson.id}" references unknown puzzle "${puzzleId}".`);
  }
  delete lesson.__pendingPuzzleRefs;
}

// Other content datasets with stable IDs
const datasets = [
  ['chess-openings.json', ['openings']], ['chess-endgames.json', ['endgames']], ['chess-drills.json', ['drills']],
  ['chess-achievements.json', ['achievements']], ['chess-articles.json', ['articles']], ['chess-avatars.json', ['avatars']]
];
const dataArrays = {};
for (const [file, keys] of datasets) {
  const doc = loaded[file];
  if (!doc) continue;
  const arr = firstArray(doc, keys);
  if (!arr) { error(`${file} must be an array or contain a ${keys[0]} array.`); continue; }
  dataArrays[file] = arr;
  checkUniqueIds(arr, file.replace('.json', ''));
}

// Required cross-references in the project notes
const endgames = dataArrays['chess-endgames.json'] || [];
for (const [i, item] of endgames.entries()) {
  checkRequired(item, ['name', 'fen', 'goal', 'technique', 'difficulty', 'lessonId'], `endgames[${i}]`);
  if (!(Array.isArray(item?.line) ? item.line.length : (Array.isArray(item?.solutionLine) ? item.solutionLine.length : false))) warn(`endgames[${i}] is missing "line/solutionLine" (technique note only).`);
  if (item?.lessonId && lessonsDoc && !lessonIds.has(item.lessonId)) error(`Endgame "${item.id}" references unknown lesson "${item.lessonId}".`);
  if (item?.goal && !['win', 'draw'].includes(item.goal)) error(`Endgame "${item.id}" goal must be "win" or "draw".`);
}
const drills = dataArrays['chess-drills.json'] || [];
for (const [i, drill] of drills.entries()) {
  for (const puzzleId of arrayOrEmpty(drill?.puzzleIds)) {
    if (puzzlesDoc && !puzzleIds.has(puzzleId)) error(`Drill "${drill?.id ?? i}" references unknown puzzle "${puzzleId}".`);
  }
}
const openings = dataArrays['chess-openings.json'] || [];
const openingNames = new Set(openings.map(o => normalizeName(o?.name)));
for (const coach of coachList) {
  for (const repertoireName of arrayOrEmpty(coach?.openingRepertoire)) {
    if (openingNames.size && !openingNames.has(normalizeName(repertoireName))) {
      warn(`Coach "${coach.name}" openingRepertoire entry "${repertoireName}" has no exact normalized name match in chess-openings.json.`);
    }
  }
}

// Glossary: terms rather than IDs
const glossaryDoc = loaded['chess-glossary.json'];
if (glossaryDoc) {
  const terms = firstArray(glossaryDoc, ['glossary', 'terms']);
  if (!terms) error('chess-glossary.json must be an array or contain a glossary/terms array.');
  else {
    const seen = new Set();
    for (const [i, item] of terms.entries()) {
      checkRequired(item, ['term', 'short', 'long'], `glossary[${i}]`);
      const term = normalizeName(item?.term);
      if (term && seen.has(term)) error(`chess-glossary.json has duplicate term "${item.term}".`);
      if (term) seen.add(term);
    }
  }
}

// Daily chess data may be one object or an array of dated records.
const todayDoc = loaded['chess-chess_today.json'];
if (todayDoc) {
  const dailyItems = Array.isArray(todayDoc) ? todayDoc : (Array.isArray(todayDoc.days) ? todayDoc.days : [todayDoc]);
  for (const [i, item] of dailyItems.entries()) {
    if (item?.dailyPuzzleId && puzzlesDoc && !puzzleIds.has(item.dailyPuzzleId)) {
      error(`chess_today entry ${i} references unknown puzzle "${item.dailyPuzzleId}".`);
    }
  }
}

console.log('\nSchool Chess data validation');
console.log('=============================');
console.log(`Files found: ${Object.keys(loaded).length}/${REQUIRED_FILES.length}`);
console.log(`Coaches: ${coachList.length}; modules: ${modules.length}; lessons: ${lessons.length}; puzzles: ${puzzles.length}`);
for (const message of warnings) console.warn(`WARNING: ${message}`);
for (const message of errors) console.error(`ERROR: ${message}`);
if (errors.length) {
  console.error(`\nValidation failed with ${errors.length} error(s) and ${warnings.length} warning(s).`);
  process.exitCode = 1;
} else {
  console.log(`\nNo blocking schema/reference errors found (${warnings.length} warning(s)).`);
}
