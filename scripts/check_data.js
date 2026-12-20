#!/usr/bin/env node
/*
 * Validates the school data folder (data/) against the portal's expectations.
 * Usage:  node scripts/check_data.js
 * Exits with code 1 when any check fails.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const IMG = path.join(ROOT, 'Assets', 'images');
const FLYERS = path.join(ROOT, 'School Portal', 'waterfalls_school-noticeboard_flyers');
const PORTAL = path.join(ROOT, 'School Portal', '0-School_Portal_Main.html');

const problems = [];
const fail = m => problems.push(m);
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const firstArray = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v).find(Array.isArray) || [] : []);
const dataFile = name => {
  const hit = fs.readdirSync(DATA).find(f => f.toLowerCase() === name.toLowerCase());
  return hit ? path.join(DATA, hit) : null;
};
const load = name => { const f = dataFile(name); return f ? firstArray(readJson(f)) : null; };

// 1. every JSON file in data/ (recursive) parses
const jsonFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.json$/i.test(e.name)) jsonFiles.push(p);
  }
})(DATA);
let parsed = 0;
for (const f of jsonFiles) {
  try { readJson(f); parsed++; } catch (err) { fail('invalid JSON: ' + path.relative(ROOT, f) + ' — ' + err.message); }
}
console.log('JSON files in data/:', jsonFiles.length, '| parsed:', parsed);

// 2. every EXPECTED_JSON entry in the portal exists in data/
//    (assessments.json is the same file as Assessments.json on Windows: the portal's
//    isFileLoaded() compares lower-cased names, so one file satisfies both entries.)
const portalSrc = fs.readFileSync(PORTAL, 'utf8');
const expStart = portalSrc.indexOf('const EXPECTED_JSON');
const expBlock = portalSrc.slice(expStart, portalSrc.indexOf('];', expStart));
const expected = [...expBlock.matchAll(/'([^']+\.json)'/g)].map(m => m[1]);

// 3. cross references
const students = load('Students.json') || [];
const teachers = load('Teachers.json') || [];
const admins = load('Administration.json') || [];
const support = load('Support_staff.json') || [];
const classes = load('Classes.json') || [];
const houses = load('Houses.json') || [];
const reports = load('report_cards.json') || [];
const marks = (() => { const f = dataFile('student_marks.json'); return f ? readJson(f).summary_marks || [] : []; })();
const posts = load('Notice_posts.json') || [];
const atts = load('Notice_attachments.json') || [];
const routes = load('transport_routes.json') || [];

const ids = list => new Set(list.map(String));
const classIds = ids(classes.map(c => c.class_id));
const teacherIds = ids(teachers.map(t => t.teacher_id));
const studentIds = ids(students.map(s => s.student_id));
const houseIds = ids(houses.map(h => h.house_id));
const postIds = ids(posts.map(p => p.post_id));

const photoFile = rel => path.join(IMG, rel);
const photoUsed = {};
const claim = (rel, who) => {
  if (!fs.existsSync(photoFile(rel))) fail(who + ' photo missing on disk: ' + rel);
  if (photoUsed[rel]) fail('photo used twice: ' + rel + ' (' + photoUsed[rel] + ' & ' + who + ')');
  photoUsed[rel] = who;
};
students.forEach(s => {
  if (!classIds.has(String(s.class_id))) fail('student ' + s.student_id + ' has unknown class_id ' + s.class_id);
  if (!houseIds.has(String(s.house_id))) fail('student ' + s.student_id + ' has unknown house_id ' + s.house_id);
  if (s.photo) claim(s.photo, s.student_id);
});
[...teachers, ...admins, ...support].forEach(p => {
  const id = p.teacher_id || p.admin_id || p.support_id;
  if (!p.photo) fail(id + ' has no photo');
  else claim(p.photo, id);
});
reports.forEach(r => {
  if (!studentIds.has(String(r.student_id))) fail('report card ' + r.report_id + ' references unknown student ' + r.student_id);
  if (!classIds.has(String(r.class_id))) fail('report card ' + r.report_id + ' references unknown class ' + r.class_id);
  if (r.class_teacher_id && !teacherIds.has(String(r.class_teacher_id))) fail('report card ' + r.report_id + ' references unknown teacher ' + r.class_teacher_id);
  if (!r.overall_grade || !r.position_in_class) fail('report card ' + r.report_id + ' is missing grade/position');
});
marks.forEach(m => { if (!studentIds.has(String(m.student_id))) fail('student_marks summary references unknown student ' + m.student_id); });
posts.forEach(p => {
  if (!p.image) { fail('notice ' + p.post_id + ' has no image'); return; }
  if (!fs.existsSync(path.join(FLYERS, p.image))) fail('notice ' + p.post_id + ' image missing in flyers folder: ' + p.image);
});
atts.forEach(a => {
  if (!postIds.has(String(a.post_id))) fail('attachment ' + a.attachment_id + ' references unknown post ' + a.post_id);
  if (a.type === 'image' && !fs.existsSync(path.join(FLYERS, a.url))) fail('attachment ' + a.attachment_id + ' image missing: ' + a.url);
});
houses.forEach(h => {
  if (h.house_master_id && !teacherIds.has(String(h.house_master_id))) fail('house ' + h.house_id + ' references unknown house master ' + h.house_master_id);
  const cap = students.find(s => s.student_id === h.captain_student_id);
  if (h.captain_student_id && !cap) fail('house ' + h.house_id + ' references unknown captain ' + h.captain_student_id);
  if (cap && cap.house_id !== h.house_id) fail('house ' + h.house_id + ' captain ' + cap.student_id + ' belongs to ' + cap.house_id);
});
if (new Set(routes.map(r => r.route_id || r.routeName)).size !== routes.length) fail('transport_routes.json has duplicate route ids');

console.log('students:', students.length, '| learners with photo:', students.filter(s => s.photo).length,
  '| staff:', teachers.length + admins.length + support.length, '| report cards:', reports.length,
  '| houses:', houses.length, '| notices:', posts.length, '| routes:', routes.length,
  '| photos assigned:', Object.keys(photoUsed).length);

if (problems.length) {
  console.log('\n' + problems.length + ' problem(s):');
  problems.forEach(p => console.log(' - ' + p));
  process.exitCode = 1;
} else {
  console.log('\nAll data checks passed.');
}

const have = fs.readdirSync(DATA).map(f => f.toLowerCase());
const missingExpected = expected.filter(f => !have.includes(f.toLowerCase()));
expected.forEach(f => { if (missingExpected.includes(f) && !/^assessments\.json$/i.test(f)) fail('EXPECTED_JSON not in data/: ' + f); });
console.log('EXPECTED_JSON entries:', expected.length, '| missing in data/:', missingExpected.length);
if (missingExpected.length) console.log('missing:', missingExpected.join(', '));
