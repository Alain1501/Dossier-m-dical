(function () {
  const A = window.DMAuth, h = window.h, app = document.getElementById('app');
  const ROLES = { medecin: 'Médecin', infirmier: 'Infirmier(ère)', secretaire: 'Secrétaire', admin: 'Administrateur' };
  const ST = { verifie: 'Vérifié', a_controler: 'À contrôler', suspendu: 'Suspendu', en_attente: 'En attente' };
  let filtre = 'a_revoir';
  async function main() {
    if (!A.hasSession()) { location.href = A.ROOT + 'acces/index.html'; return; }
    const card = h('div', { class: 'card' }); app.textContent = ''; app.append(card);
    const out = h('div'), tabs = h('div', { class: 'tabs' }), body = h('div');
    card.append(h('h1', null, 'Administration des comptes'), h('div', { class: 'row' }, h('a', { class: 'btn', href: 'cabinet.html' }, 'Mon cabinet'), h('a', { class: 'btn', href: A.ROOT + 'renderer/index.html' }, 'Application')), tabs, out, body);
    const flash = function (k, t) { out.textContent = ''; out.append(h('div', { class: 'msg ' + k }, t)); };
    async function act(fn, ok) { try { await fn(); flash('ok', ok); load(); } catch (e) { flash('err', e.message); } }
    async function load() {
      tabs.textContent = '';
      [['a_revoir', 'À revoir'], ['a_controler', 'À contrôler'], ['suspendu', 'Suspendus'], ['tous', 'Tous']].forEach(function (f) { tabs.append(h('button', { class: filtre === f[0] ? 'on' : '', onclick: function () { filtre = f[0]; load(); } }, f[1])); });
      let rows; try { rows = await A.rpc('admin_lister', { p_filtre: filtre }); } catch (e) { body.textContent = ''; flash('err', e.status === 401 ? 'Connectez-vous.' : e.message); return; }
      body.textContent = '';
      if (!rows.length) { body.append(h('p', { class: 'sub' }, 'Rien à afficher.')); return; }
      body.append(h('div', { style: 'overflow-x:auto' }, h('table', null, h('tr', null, ['Date', 'Nom', 'Profil', 'RPPS', 'E-mail', 'État', 'Note', ''].map(function (t) { return h('th', null, t); })), rows.map(function (r) {
        return h('tr', null, h('td', null, new Date(r.cree_le).toLocaleDateString('fr-FR')), h('td', null, (r.prenom || '') + ' ' + (r.nom || '')), h('td', null, ROLES[r.role]), h('td', null, r.rpps || ''), h('td', null, r.email),
          h('td', null, h('span', { class: 'chip' }, ST[r.statut] + (r.revu ? '' : ' · non revu'))), h('td', null, r.note || ''),
          h('td', null, r.role === 'admin' ? null : h('div', { class: 'row', style: 'margin:0' },
            r.statut !== 'verifie' ? h('button', { onclick: function () { act(function () { return A.rpc('admin_statut', { p_id: r.id, p_statut: 'verifie', p_note: 'Validé par l\'administrateur' }); }, 'Compte validé.'); } }, 'Valider') : (!r.revu ? h('button', { onclick: function () { act(function () { return A.rpc('admin_marquer_revu', { p_id: r.id }); }, 'Marqué comme revu.'); } }, 'Revu') : null),
            r.statut !== 'suspendu' ? h('button', { onclick: function () { act(function () { return A.rpc('admin_statut', { p_id: r.id, p_statut: 'suspendu', p_note: 'Suspendu par l\'administrateur' }); }, 'Compte suspendu.'); } }, 'Suspendre') : null,
            h('button', { class: 'danger', onclick: function () { if (confirm('Supprimer définitivement le compte de ' + r.email + ' ?')) act(function () { return A.rpc('admin_supprimer', { p_id: r.id }); }, 'Compte supprimé.'); } }, 'Supprimer'))));
      }))));
    }
    load();
  }
  main();
})();
