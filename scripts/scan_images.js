#!/usr/bin/env node
/*
 * Scans Assets/images and compares it with
 *   - the photo lists embedded in School Portal/0-School_Portal_Main.html
 *     (CLASS_IMG_DIR, CLASS_IMG_FILES, STAFF_IMG_DIR, STAFF_IMG_FILES)
 *   - the "photo" values stored in data/Students.json, Teachers.json,
 *     Administration.json and Support_staff.json
 * Usage:  node scripts/scan_images.js
 * Exits with code 1 when an image is missing or a list disagrees with disk.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'Assets', 'images');
const PORTAL = path.join(ROOT, 'School Portal', '0-School_Portal_Main.html');
const problems = [];
const fail = m => problems.push(m);

const imgExt = /\.(jpe?g|png|gif|webp|bmp)$/i;
const diskFiles = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => imgExt.test(f)).sort() : [];

// ---- portal lists ----
const src = fs.readFileSync(PORTAL, 'utf8');
const block = (startMarker, endMarker) => {
  const i = src.indexOf(startMarker);
  if (i < 0) return '';
  const j = src.indexOf(endMarker, i);
  return j < 0 ? '' : src.slice(i, j);
};
const dirBlock = block('const CLASS_IMG_DIR = {', '};');
const filesBlock = block('const CLASS_IMG_FILES = {', '\n};');
const staffFilesLine = (src.match(/const STAFF_IMG_FILES = \[([\s\S]*?)\];/) || ['', ''])[1];

const portalDirs = {};
for (const m of dirBlock.matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)) portalDirs[m[1]] = m[2];
const portalFiles = {};
for (const m of filesBlock.matchAll(/'([^']+)'\s*:\s*\[([^\]]*)\]/g)) {
  portalFiles[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
}
const staffFiles = [...staffFilesLine.matchAll(/"([^"]+)"/g)].map(x => x[1]);

const resolveDir = rel => path.join(ROOT, rel.replace(/^\.\.\//, '').replace(/\//g, path.sep));
for (const [cls, rel] of Object.entries(portalDirs)) {
  const files = portalFiles[cls];
  if (!files) continue;
  const dir = resolveDir(rel);
  const onDisk = diskFiles(dir);
  files.forEach(f => { if (!onDisk.includes(f)) fail('portal ' + cls + ' lists missing image ' + path.relative(ROOT, dir) + '/' + f); });
  onDisk.forEach(f => { if (!files.includes(f)) fail('image on disk not listed by portal ' + cls + ': ' + f); });
}
{
  const dir = path.join(IMG, 'Staff');
  const onDisk = diskFiles(dir);
  staffFiles.forEach(f => { if (!onDisk.includes(f)) fail('STAFF_IMG_FILES lists missing image ' + f); });
  onDisk.forEach(f => { if (!staffFiles.includes(f)) fail('Staff image on disk not listed in STAFF_IMG_FILES: ' + f); });
}

// ---- data photo assignments ----
const rd = name => {
  const dir = path.join(ROOT, 'data');
  const hit = fs.readdirSync(dir).find(f => f.toLowerCase() === name.toLowerCase());
  return hit ? JSON.parse(fs.readFileSync(path.join(dir, hit), 'utf8')) : {};
};
const arr = v => Array.isArray(v) ? v : Object.values(v).find(Array.isArray) || [];
const people = [
  ...arr(rd('Students.json')).map(s => ({ id: s.student_id || s.id, name: [s.first_name, s.last_name].filter(Boolean).join(' '), photo: s.photo })),
  ...arr(rd('Teachers.json')).map(t => ({ id: t.teacher_id, name: t.full_name, photo: t.photo })),
  ...arr(rd('Administration.json')).map(a => ({ id: a.admin_id, name: a.full_name, photo: a.photo })),
  ...arr(rd('Support_staff.json')).map(s => ({ id: s.support_id, name: s.full_name, photo: s.photo }))
];

const used = {};       // folder -> Set(file)
const byFolder = {};
people.forEach(p => {
  if (!p.photo) return;
  if (!/^[^/]+\/[^/]+$/.test(p.photo)) { fail(p.id + ' photo is not "<folder>/<file>": ' + p.photo); return; }
  const [folder, file] = p.photo.split('/');
  const full = path.join(IMG, folder, file);
  if (!fs.existsSync(full)) fail(p.id + ' (' + p.name + ') photo missing on disk: Assets/images/' + p.photo);
  if ((byFolder[p.photo] || []).length) fail('photo assigned twice: ' + p.photo + ' -> ' + byFolder[p.photo].concat(p.id).join(', '));
  (byFolder[p.photo] = byFolder[p.photo] || []).push(p.id);
  (used[folder] = used[folder] || new Set()).add(file);
});

console.log('\npeople with a photo:', people.filter(p => p.photo).length, 'of', people.length);
console.log('folder'.padEnd(14), 'disk'.padStart(5), 'used'.padStart(5), 'free'.padStart(5));
const folders = [...new Set([...fs.readdirSync(IMG, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name), ...Object.keys(used)])].sort();
folders.forEach(folder => {
  const onDisk = diskFiles(path.join(IMG, folder));
  const u = used[folder] || new Set();
  const unused = onDisk.filter(f => !u.has(f));
  console.log(folder.padEnd(14), String(onDisk.length).padStart(5), String(u.size).padStart(5), String(unused.length).padStart(5));
  if (unused.length && unused.length <= 4) console.log('   unused:', unused.join(', '));
});

console.log('\ndata/*.json photo folders used:', Object.keys(used).sort().join(', ') || '(none)');

if (problems.length) {
  console.log('\n' + problems.length + ' problem(s):');
  problems.slice(0, 40).forEach(p => console.log(' - ' + p));
  if (problems.length > 40) console.log(' ... and ' + (problems.length - 40) + ' more');
  process.exitCode = 1;
} else {
  console.log('\nAll image checks passed.');
}

console.log('portal lists: class photo dirs:', Object.keys(portalDirs).length,
  '| class file lists:', Object.keys(portalFiles).length, '| staff images:', staffFiles.length);
