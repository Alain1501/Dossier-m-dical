(function () {
  const A = window.DMAuth, h = window.h, app = document.getElementById('app'), APP = A.ROOT + 'renderer/index.html';
  const ROLES = { medecin: 'Médecin', infirmier: 'Infirmier(ère)', secretaire: 'Secrétaire', admin: 'Administrateur' };
  function fmt(d) { return new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }); }
  async function main() {
    if (!A.hasSession()) { location.href = A.ROOT + 'acces/index.html'; return; }
    let me; try { me = await A.profile(); } catch (e) { app.append(h('div', { class: 'card' }, h('div', { class: 'msg err' }, e.message))); return; }
    if (!me || me.statut !== 'verifie') { location.href = A.ROOT + 'acces/index.html'; return; }
    const card = h('div', { class: 'card' }); app.textContent = ''; app.append(card);
    card.append(h('h1', null, 'Mon cabinet'), h('p', { class: 'sub' }, (me.prenom || '') + ' ' + (me.nom || '') + ', ' + ROLES[me.role] + ' · ' + me.email),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: APP }, 'Retour à l\'application'), me.role === 'admin' ? h('a', { class: 'btn', href: 'admin.html' }, 'Administration') : null, h('button', { onclick: function () { A.signOut(); location.href = A.ROOT + 'acces/index.html'; } }, 'Se déconnecter')));
    const out = h('div'); card.append(out);
    const flash = function (k, t) { out.textContent = ''; out.append(h('div', { class: 'msg ' + k }, t)); };
    if (!me.cabinet_id) { card.append(h('p', { class: 'sub' }, 'Aucun cabinet rattaché à ce compte.')); return; }
    const list = h('div'), maj = h('div'); card.append(h('h2', null, 'Membres du cabinet'), list);
    if (me.role === 'medecin') {
      const email = h('input', { type: 'email', placeholder: 'adresse e-mail de la personne' }), role = h('select', null, h('option', { value: 'secretaire' }, 'Secrétaire'), h('option', { value: 'infirmier' }, 'Infirmier(ère)'));
      card.append(h('h2', null, 'Donner un accès'), h('p', { class: 'sub' }, 'La personne crée son compte avec cette adresse e-mail. Dites-le-lui de votre côté : aucun e-mail d\'invitation n\'est envoyé par le site.'),
        h('div', { class: 'row' }, h('div', { style: 'flex:2;min-width:220px' }, email), h('div', { style: 'flex:1;min-width:140px' }, role), h('button', { class: 'primary', onclick: async function () { try { await A.rpc('inviter', { p_email: email.value, p_role: role.value }); email.value = ''; flash('ok', 'Accès préparé.'); load(); } catch (e) { flash('err', e.message); } } }, 'Ajouter')));
    }
    card.append(h('h2', null, 'Dernières mises à jour des dossiers'), h('p', { class: 'sub' }, 'Seuls l\'auteur, la date et l\'appareil sont connus du site. Aucune donnée de patient ne le traverse.'), maj);
    async function load() {
      const m = await A.rpc('mon_cabinet'); list.textContent = '';
      list.append(h('table', null, h('tr', null, ['Nom', 'Profil', 'E-mail', ''].map(function (t) { return h('th', null, t); })), (m || []).map(function (x) {
        return h('tr', null, h('td', null, x.en_attente ? 'Invitation en attente' : (x.prenom || '') + ' ' + (x.nom || '')), h('td', null, ROLES[x.role]), h('td', null, x.email),
          h('td', null, me.role === 'medecin' && x.id !== me.id ? h('button', { class: 'link', onclick: async function () { try { await A.rpc('retirer_membre', { p_id: x.id }); load(); } catch (e) { flash('err', e.message); } } }, 'Retirer') : null));
      })));
      const u = await A.rpc('dernieres_mises_a_jour', { p_limit: 10 }); maj.textContent = '';
      maj.append((u || []).length ? h('table', null, (u || []).map(function (x) { return h('tr', null, h('td', null, fmt(x.le)), h('td', null, x.moi ? 'Vous' : x.auteur + ' (' + ROLES[x.role] + ')'), h('td', null, x.appareil || '')); })) : h('p', { class: 'sub' }, 'Aucune mise à jour enregistrée.'));
    }
    load().catch(function (e) { flash('err', e.message); });
  }
  main();
})();
