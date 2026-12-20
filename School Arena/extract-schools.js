/* extract-schools.js — run in the School Arena folder: node extract-schools.js
   Generates schools.json from ../data/botswana_all_schools.js (the Botswana
   schools directory already used by School_View.html), plus the Ethan test school. */
const fs = require('fs');
const { pathToFileURL } = require('url');
const path = require('path');

(async function () {
  const src = path.resolve(__dirname, '..', 'data', 'botswana_all_schools.js');
  const mod = await import(pathToFileURL(src).href);
  const schools = (mod.BOTSWANA_SCHOOLS || []).map(function (s) {
    return {
      schoolId: s.id,
      name: s.name,
      town: s.location || '',
      region: s.region || '',
      country: 'BW',
      sector: s.sector || '',
      level: s.level || '',
      status: 'Listed'
    };
  });

  const ids = new Set();
  const dupes = [];
  schools.forEach(function (s) {
    if (ids.has(s.schoolId)) dupes.push(s.schoolId);
    ids.add(s.schoolId);
  });

  schools.push({
    schoolId: 'SCH-ETHAN',
    name: 'Ethan English Medium School',
    town: 'Gaborone',
    region: 'South East',
    country: 'BW',
    sector: 'Private',
    level: 'Primary',
    status: 'Active',
    test: true
  });

  fs.writeFileSync(path.join(__dirname, 'schools.json'), JSON.stringify({
    schemaVersion: '1.0', country: 'BW', schools: schools
  }, null, 2));

  console.log('Wrote schools.json with ' + schools.length + ' schools. Duplicate IDs: ' + dupes.length);
  if (dupes.length) console.log('Duplicate IDs: ' + dupes.join(', '));
})().catch(function (e) {
  console.error(e.message);
  process.exit(1);
});
