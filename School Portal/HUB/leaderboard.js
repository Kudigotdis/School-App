/* Portal Leaderboard SDK (local-first, backend-pluggable)
 * Usage in a game:
 *   PortalLeaderboard.init({ gameId:'blocktris', gameName:'Blocktris', metric:'score', direction:'desc' });
 *   await PortalLeaderboard.submitScore({ score: 1234, meta:{level:3} });
 *   const top = await PortalLeaderboard.getLeaderboard({ scope:'school', period:'all', limit:10 });
 */
(function(global){
  'use strict';
  var CFG = {
    storagePrefix: 'portal.lb.',
    queueKey: 'portal.lb.queue',
    sessionKeys: ['portal.session','portal_user','portal.currentUser','currentUser','schoolPortalSession'],
    adapter: null // set to remote adapter later
  };

  function nowIso(){ return new Date().toISOString(); }
  function uid(){ return 'lb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,10); }
  function safeJson(s, fb){ try { return JSON.parse(s); } catch(_) { return fb; } }
  function lsGet(k, fb){ try { var v = localStorage.getItem(k); return v==null?fb:safeJson(v, fb); } catch(_) { return fb; } }
  function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(_) {} }

  function getPlayer(){
    var s = null;
    for (var i=0;i<CFG.sessionKeys.length;i++){
      var raw = null; try { raw = localStorage.getItem(CFG.sessionKeys[i]); } catch(_){}
      if(!raw) continue;
      s = safeJson(raw, null);
      if(s && typeof s === 'object') break;
      s = null;
    }
    s = s || {};
    var name = s.name || s.displayName || s.fullName || s.username || s.studentName || 'Guest Student';
    var id = s.id || s.userId || s.studentId || s.uid || ('guest_' + (name||'guest').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,24));
    var classId = s.classId || s.className || s.grade || s.class || '';
    var role = s.role || s.userRole || 'student';
    return { playerId: String(id), displayName: String(name), classId: String(classId), role: String(role) };
  }

  function periodStart(period){
    var d = new Date();
    if(period === 'daily'){ d.setHours(0,0,0,0); return d.getTime(); }
    if(period === 'weekly'){ var day=d.getDay(); var diff=(day+6)%7; d.setDate(d.getDate()-diff); d.setHours(0,0,0,0); return d.getTime(); }
    return 0; // all
  }

  function inPeriod(iso, period){ if(!period || period==='all') return true; var t = Date.parse(iso||0); return t >= periodStart(period); }

  function normalizeScore(v){ var n = Number(v); return Number.isFinite(n) ? n : 0; }

  function key(gameId, suffix){ return CFG.storagePrefix + gameId + '.' + suffix; }

  function getRecords(gameId){ return lsGet(key(gameId,'records'), []) || []; }
  function setRecords(gameId, recs){ lsSet(key(gameId,'records'), recs); }

  function sortRecords(recs, direction){
    var dir = direction === 'asc' ? 1 : -1;
    return recs.slice().sort(function(a,b){
      var ds = (normalizeScore(a.score) - normalizeScore(b.score)) * dir;
      if(ds !== 0) return -ds; // desc for desc
      return Date.parse(b.playedAt||0) - Date.parse(a.playedAt||0);
    });
  }

  function bestForPlayer(recs, playerId, direction){
    var mine = recs.filter(function(r){ return r.playerId === playerId; });
    if(!mine.length) return null;
    return sortRecords(mine, direction)[0];
  }

  function queuePush(record){
    var q = lsGet(CFG.queueKey, []) || [];
    q.push(record);
    lsSet(CFG.queueKey, q);
  }

  var LocalAdapter = {
    name: 'local',
    async submit(record){ return { ok:true, id: record.id, synced:false, adapter:'local' }; },
    async list(query){ return { ok:true, items: [], adapter:'local' }; },
    async health(){ return { ok:true, adapter:'local' }; }
  };

  function getAdapter(){ return CFG.adapter || LocalAdapter; }

  var state = { gameId:null, gameName:null, metric:'score', direction:'desc', bounds:null };

  function init(opts){
    opts = opts || {};
    state.gameId = opts.gameId || state.gameId || 'unknown-game';
    state.gameName = opts.gameName || opts.name || state.gameId;
    state.metric = opts.metric || 'score';
    state.direction = opts.direction || 'desc';
    state.bounds = opts.bounds || null;
    return Object.assign({}, state);
  }

  function validateScore(score){
    var n = normalizeScore(score);
    if(!Number.isFinite(n)) return { ok:false, reason:'invalid-score' };
    if(n < 0) return { ok:false, reason:'negative-score' };
    if(state.bounds){
      if(typeof state.bounds.min === 'number' && n < state.bounds.min) return { ok:false, reason:'below-min' };
      if(typeof state.bounds.max === 'number' && n > state.bounds.max) return { ok:false, reason:'above-max' };
    }
    return { ok:true, value:n };
  }

  async function submitScore(payload){
    payload = payload || {};
    var gameId = payload.gameId || state.gameId;
    if(!gameId) throw new Error('PortalLeaderboard.init({gameId}) required');
    var check = validateScore(payload.score);
    if(!check.ok) return { ok:false, error: check.reason };
    var player = getPlayer();
    var rec = {
      id: uid(),
      gameId: gameId,
      gameName: payload.gameName || state.gameName || gameId,
      playerId: player.playerId,
      displayName: player.displayName,
      classId: player.classId || '',
      role: player.role || 'student',
      score: check.value,
      metric: payload.metric || state.metric || 'score',
      direction: payload.direction || state.direction || 'desc',
      durationMs: typeof payload.durationMs === 'number' ? payload.durationMs : null,
      level: payload.level != null ? payload.level : null,
      meta: payload.meta || {},
      playedAt: nowIso(),
      status: 'pending_sync'
    };
    var recs = getRecords(gameId);
    recs.push(rec);
    // cap local history
    if(recs.length > 500) recs = recs.slice(-500);
    setRecords(gameId, recs);

    var prevBest = lsGet(key(gameId,'best.'+player.playerId), null);
    var isBest = !prevBest || ((rec.direction === 'asc') ? rec.score < normalizeScore(prevBest.score) : rec.score > normalizeScore(prevBest.score));
    if(isBest) lsSet(key(gameId,'best.'+player.playerId), rec);

    queuePush({ type:'score.submit', record: rec });
    var adapter = getAdapter();
    var remote = { ok:false, adapter: (adapter && adapter.name) || 'local' };
    try { if(adapter && adapter.submit) remote = await adapter.submit(rec); } catch(e) { remote = { ok:false, error:String(e) }; }
    if(remote && remote.ok){ rec.status='synced'; setRecords(gameId, recs); }
    return { ok:true, record: rec, isBest: isBest, remote: remote };
  }

  async function getLeaderboard(query){
    query = query || {};
    var gameId = query.gameId || state.gameId;
    if(!gameId) throw new Error('gameId required');
    var direction = query.direction || state.direction || 'desc';
    var period = query.period || 'all';
    var scope = query.scope || 'school';
    var limit = Math.max(1, Math.min(100, Number(query.limit||10)));
    var player = getPlayer();
    var recs = getRecords(gameId).filter(function(r){ return inPeriod(r.playedAt, period); });

    if(scope === 'personal') recs = recs.filter(function(r){ return r.playerId === player.playerId; });
    if(scope === 'class') recs = recs.filter(function(r){ return r.classId && player.classId && r.classId === player.classId; });

    // reduce to best-per-player for school/class views
    var map = {};
    recs.forEach(function(r){
      var k = (scope === 'personal') ? r.id : (r.playerId || r.id);
      var cur = map[k];
      if(!cur) { map[k]=r; return; }
      var better = (direction === 'asc') ? (normalizeScore(r.score) < normalizeScore(cur.score)) : (normalizeScore(r.score) > normalizeScore(cur.score));
      if(better) map[k]=r;
    });
    var items = sortRecords(Object.keys(map).map(function(k){ return map[k]; }), direction).slice(0, limit);
    return { ok:true, gameId: gameId, scope: scope, period: period, items: items, player: player, adapter: (getAdapter().name||'local') };
  }

  async function getMyBest(query){
    query = query || {};
    var gameId = query.gameId || state.gameId;
    var player = getPlayer();
    var recs = getRecords(gameId).filter(function(r){ return r.playerId===player.playerId && inPeriod(r.playedAt, query.period||'all'); });
    var best = bestForPlayer(recs, player.playerId, query.direction || state.direction || 'desc');
    return { ok:true, gameId: gameId, player: player, best: best };
  }

  function setAdapter(adapter){ CFG.adapter = adapter; }
  function getConfig(){ return Object.assign({}, state); }

  global.PortalLeaderboard = {
    init: init,
    getPlayer: getPlayer,
    submitScore: submitScore,
    getLeaderboard: getLeaderboard,
    getMyBest: getMyBest,
    setAdapter: setAdapter,
    getConfig: getConfig,
    _internal: { getRecords: getRecords }
  };
})(window);
