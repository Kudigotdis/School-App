/* School Portal module loader - config-driven, no hard-coded module arrays.
 * Usage:
 *   const ctx = await PortalLoader.getVisibleForRole('student');
 *   PortalLoader.registerMenus(ctx.modules, (m) => renderMenuItem(m));
 */
(function (global) {
  const REGISTRY_URL = './app.modules.json';

  async function loadRegistry(url) {
    const res = await fetch(url || REGISTRY_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Registry load failed: ' + res.status + ' ' + res.statusText);
    return res.json();
  }

  function normalizeEntry(entry) {
    if (!entry) return '';
    return String(entry).replace(/^\.\//, '');
  }

  function visible(items, role) {
    return (items || [])
      .filter(function (x) { return x && x.enabled === true; })
      .filter(function (x) { return !role || !x.roles || x.roles.indexOf(role) !== -1; })
      .slice()
      .sort(function (a, b) { return ((a.menu && a.menu.order) || 999) - ((b.menu && b.menu.order) || 999); })
      .map(function (x) { return Object.assign({}, x, { entry: normalizeEntry(x.entry), path: normalizeEntry(x.path) }); });
  }

  async function discoverManifest(item) {
    // Option A: per-module manifest at Modules/<id>/manifest.json (flat-html layout)
    var manifestUrl = item.manifest ? './' + normalizeEntry(item.manifest)
      : (item.path ? './' + normalizeEntry(item.path).replace(/\.html$/i, '') + '/manifest.json' : null);
    if (!manifestUrl) return item;
    try {
      var r = await fetch(manifestUrl, { cache: 'no-store' });
      if (!r.ok) return item;
      var m = await r.json();
      // Manifest can override display metadata; registry remains source of truth for enabled/roles/order unless missing.
      return Object.assign({}, item, {
        name: m.name || item.name,
        roles: (m.roles && m.roles.length) ? m.roles : item.roles,
        menu: Object.assign({}, item.menu || {}, m.menu || {}),
        version: m.version || item.version,
        manifestUrl: manifestUrl,
        entry: normalizeEntry(item.entry || (m.entry ? manifestUrl.replace(/manifest\.json$/i, '') + m.entry.replace(/^\.\.\//,'') : item.entry))
      });
    } catch (_) {
      return item;
    }
  }

  async function discoverManifests(items) {
    return Promise.all((items || []).map(discoverManifest));
  }

  async function getVisibleForRole(role, opts) {
    var reg = await loadRegistry(opts && opts.registryUrl);
    var modules = await discoverManifests(reg.modules || []);
    return {
      app: reg.app,
      roles: reg.roles || [],
      dashboards: visible(reg.dashboards || [], role),
      modules: visible(modules, role),
      allModules: (reg.modules || []).slice().sort(function(a,b){return ((a.menu&&a.menu.order)||999)-((b.menu&&b.menu.order)||999);}),
      allDashboards: (reg.dashboards || []).slice()
    };
  }

  function registerRoutes(items, onRoute) { (items || []).forEach(function (it) { if (onRoute) onRoute(it); }); return items; }
  function registerMenus(items, onMenu) { (items || []).forEach(function (it) { if (onMenu) onMenu(it); }); return items; }

  function resolveEntry(item, base) {
    var entry = normalizeEntry(item && item.entry);
    if (!entry) return '';
    if (/^https?:\/\//i.test(entry)) return entry;
    return (base || '') + entry;
  }

  global.PortalLoader = {
    loadRegistry: loadRegistry,
    getVisibleForRole: getVisibleForRole,
    registerRoutes: registerRoutes,
    registerMenus: registerMenus,
    resolveEntry: resolveEntry,
    normalizeEntry: normalizeEntry
  };
})(window);
