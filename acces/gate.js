/* Contrôle d'accès de l'application : session requise, profil vérifié, alertes de mise à jour du cabinet. */
(function () {
  'use strict';
  const login = new URL('../acces/index.html', document.currentScript.src).href;
  const A = window.DMAuth;
  if (!A || !A.hasSession()) { location.replace(login); throw new Error('Connexion requise'); }
  const ROLES = { medecin: 'Médecin', infirmier: 'Infirmier(ère)', secretaire: 'Secrétaire', admin: 'Administrateur' };
  let me = null;
  function css(el, s) { el.style.cssText = s; return el; }
  function el(tag, s, txt) { const e = document.createElement(tag); css(e, s || ''); if (txt) e.textContent = txt; return e; }
  function bar() {
    const b = el('div', 'position:fixed;left:8px;bottom:8px;z-index:9999;background:var(--panel,#fff);color:var(--ink,#16202c);border:1px solid var(--line,#dde3ea);border-radius:8px;padding:4px 10px;font:12px system-ui;display:flex;gap:10px;align-items:center;opacity:.92');
    b.append(el('span', '', (me.prenom || '') + ' ' + (me.nom || '') + ' · ' + ROLES[me.role]));
    const cab = el('a', 'color:inherit', 'Mon cabinet'); cab.href = new URL('../acces/cabinet.html', login).href; b.append(cab);
    if (me.role === 'admin') { const ad = el('a', 'color:inherit', 'Administration'); ad.href = new URL('../acces/admin.html', login).href; b.append(ad); }
    const out = el('a', 'color:inherit;cursor:pointer', 'Déconnexion'); out.addEventListener('click', function () { try { window.api.rememberSet(null, false); window.api.vaultLock(); } catch (e) { /* ignoré */ } A.signOut(); location.replace(login); }); b.append(out);
    document.body.append(b);
  }
  let banner = null;
  function showBanner(u) {
    if (banner) banner.remove();
    banner = el('div', 'position:fixed;top:0;left:0;right:0;z-index:9998;background:#fff3d6;color:#5b3b00;border-bottom:1px solid #f0d9a4;padding:6px 12px;font:13px system-ui;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap');
    banner.append(el('span', '', 'Dossiers mis à jour par ' + u.auteur + ' le ' + new Date(u.le).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) + '. Récupérez sa sauvegarde dans le dossier partagé du cabinet, puis restaurez-la.'));
    const ok = el('button', 'font:inherit;padding:2px 10px;cursor:pointer', 'Compris'); ok.addEventListener('click', function () { try { localStorage.setItem('dm.maj.vu', u.le); } catch (e) { /* ignoré */ } banner.remove(); banner = null; });
    banner.append(ok); document.body.append(banner);
  }
  async function poll() {
    if (!me || !me.cabinet_id) return;
    try {
      const u = await A.rpc('dernieres_mises_a_jour', { p_limit: 1 }); const last = u && u[0];
      let vu = ''; try { vu = localStorage.getItem('dm.maj.vu') || ''; } catch (e) { /* ignoré */ }
      if (last && !last.moi && (!vu || new Date(last.le) > new Date(vu))) showBanner(last);
    } catch (e) { /* hors ligne : ignoré */ }
  }
  window.DMGate = { me: function () { return me; }, signalSave: function () { return A.rpc('signaler_mise_a_jour', { p_version: 'sauvegarde', p_appareil: (navigator.platform || 'poste') }).catch(function () { /* ignoré */ }); } };
  setInterval(function () { A.profile().then(function (p) { if (!p || p.statut !== 'verifie') { A.signOut(); location.replace(login); } }).catch(function (e) { if (e.status === 401) { A.signOut(); location.replace(login); } }); }, 30 * 60000);
  A.profile().then(function (p) {
    if (!p || p.statut !== 'verifie') { A.signOut(); location.replace(login); return; }
    me = p; const go = function () { bar(); poll(); setInterval(poll, 60000); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }).catch(function (e) { if (e.status === 401) { A.signOut(); location.replace(login); } });
})();
