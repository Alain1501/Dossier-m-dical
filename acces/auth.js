/* Client minimal pour les comptes (Supabase Auth + fonctions SQL). Aucune donnée de patient. */
(function () {
  'use strict';
  const C = window.DM_CONFIG, KEY = 'dm.session', PKEY = 'dm.profil';
  const ROOT = new URL('../', document.currentScript.src).href;
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignoré */ } }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(KEY); localStorage.removeItem(PKEY); } catch (e) { /* ignoré */ } }
  function norm(r) { return { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (r.expires_in || 3600) - 30, email: r.user && r.user.email, user: r.user }; }
  async function call(path, opts, token) {
    if (!C || !C.key || C.key === 'A_REMPLIR') throw new Error('Le service de comptes n\'est pas encore configuré.');
    const h = Object.assign({ apikey: C.key, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {});
    let r; try { r = await fetch(C.url + path, Object.assign({ headers: h }, opts)); } catch (e) { const er = new Error('Connexion au service impossible. Vérifiez votre connexion internet.'); er.offline = true; throw er; }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
    if (!r.ok) { const m = (j && (j.msg || j.message || j.error_description || j.error)) || ('Erreur ' + r.status); const e = new Error(traduire(m)); e.status = r.status; throw e; }
    return j;
  }
  function traduire(m) {
    const s = String(m);
    if (/Invalid login credentials/i.test(s)) return 'Adresse e-mail ou mot de passe incorrect.';
    if (/Email not confirmed/i.test(s)) return 'Adresse e-mail non confirmée. Ouvrez le lien reçu par e-mail.';
    if (/already registered|already been registered/i.test(s)) return 'Un compte existe déjà avec cette adresse e-mail.';
    if (/Password should be at least/i.test(s)) return 'Le mot de passe est trop court (8 caractères minimum).';
    if (/rate limit/i.test(s)) return 'Trop de tentatives. Réessayez dans quelques minutes.';
    return s;
  }
  async function token() {
    let s = load(); if (!s) return null;
    if (s.expires_at > Math.floor(Date.now() / 1000)) return s.access_token;
    try { const r = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) }); s = norm(r); save(s); return s.access_token; }
    catch (e) { if (e.offline) return s.access_token; clear(); return null; }
  }
  const A = {
    ROOT: ROOT, hasSession: function () { return !!load(); }, email: function () { const s = load(); return s && s.email; },
    async signUp(email, password, meta) { const r = await call('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: email, password: password, data: meta || {}, gotrue_meta_security: {} }) }); if (r && r.access_token) save(norm(r)); return r; },
    async signIn(email, password) { const r = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: password }) }); save(norm(r)); return r; },
    signOut: function () { clear(); },
    async recover(email) { return call('/auth/v1/recover?redirect_to=' + encodeURIComponent((location.protocol === 'file:' && C.site ? C.site : ROOT) + 'acces/index.html'), { method: 'POST', body: JSON.stringify({ email: email }) }); },
    async setPassword(accessToken, password) { return call('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: password }) }, accessToken); },
    async rpc(name, args) { const t = await token(); if (!t) { const e = new Error('Session expirée.'); e.status = 401; throw e; } return call('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args || {}) }, t); },
    async profile(force) {
      try { const p = await A.rpc('mon_profil'); const prof = Array.isArray(p) ? p[0] : p; const ok = prof && prof.id ? prof : null; try { localStorage.setItem(PKEY, JSON.stringify({ p: ok, at: Date.now() })); } catch (e) { /* ignoré */ } return ok; }
      catch (e) { if (e.offline) { try { const c = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (c && c.p && Date.now() - c.at < 7 * 864e5) return c.p; } catch (x) { /* ignoré */ } } throw e; }
    },
    async completeProfile() {
      const s = load(); const m = (s && s.user && s.user.user_metadata) || {};
      if (!m.role || !m.nom) return null;
      const p = await A.rpc('inscrire', { p_role: m.role, p_nom: m.nom, p_prenom: m.prenom || '', p_rpps: m.rpps || null });
      return Array.isArray(p) ? p[0] : p;
    },
  };
  window.DMAuth = A;
})();
