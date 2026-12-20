/* shared-store.js
   Legacy IndexedDB store (school_arena_v3). No page loads it now: school_arena_main.html
   uses its own school_arena_v7 store. Team records reference schools by schoolId only. */
(function (global) {
  'use strict';
  const DB_NAME = 'school_arena_v3', STORE = 'kv', KEY = 'state';
  let dbPromise = null;

  function open() {
    if (!dbPromise) {
      dbPromise = new Promise((res, rej) => {
        const r = indexedDB.open(DB_NAME, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STORE);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    }
    return dbPromise;
  }

  async function load() {
    const db = await open();
    return new Promise((res, rej) => {
      const q = db.transaction(STORE).objectStore(STORE).get(KEY);
      q.onsuccess = () => res(q.result || null);
      q.onerror = () => rej(q.error);
    });
  }

  async function save(state) {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, 'readwrite');
      t.objectStore(STORE).put(state, KEY);
      t.oncomplete = () => res(true);
      t.onerror = () => rej(t.error);
    });
  }

  /* Team record shape (shared by both pages):
     id, activityId, schoolId, name, ageGroup, gender, coachId or coachName,
     venue, days[], time, status ('pending' | 'active'), players[], coaches[],
     logo, gallery[], seeking, createdAt */
  async function addTeam(team) {
    if (!team.id || !team.schoolId || !team.activityId || !team.name) {
      throw new Error('a team needs id, schoolId, activityId and name');
    }
    const state = (await load()) || { v: 3, teams: [], students: [], fixtures: [], applications: [], proposals: [], prefs: {} };
    state.teams = state.teams || [];
    if (state.teams.some(t => t.id === team.id)) throw new Error('duplicate team id');
    state.teams.push({ status: 'pending', players: [], coaches: [], days: [], seeking: false, gallery: [], logo: '', ...team });
    await save(state);
    return team.id;
  }

  global.SchoolArenaStore = { open, load, save, addTeam, DB_NAME, STORE, KEY };
})(window);
