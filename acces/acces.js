(function () {
  const A = window.DMAuth, h = window.h, app = document.getElementById('app'), APP = A.ROOT + 'renderer/index.html';
  let mode = 'connexion';
  const hash = new URLSearchParams(location.hash.slice(1));
  function msg(kind, text) { return h('div', { class: 'msg ' + (kind || '') }, text); }
  function show(node) { app.textContent = ''; app.append(h('div', { class: 'card' }, h('h1', null, 'Dossier Médical'), node)); }
  function field(label, input) { return h('div', null, h('label', null, label), input); }

  async function after() {   // après connexion : vérifie le profil et ouvre l'application
    let p = await A.profile();
    if (!p) { p = await A.completeProfile(); if (!p) return profilForm(); }
    if (p.statut === 'verifie') { location.href = APP; return; }
    A.signOut();
    show(h('div', null, msg(p.statut === 'suspendu' ? 'err' : '', p.statut === 'suspendu' ? 'Ce compte est suspendu. Contactez l\'administrateur.' : 'Votre compte est en cours de vérification. ' + (p.note ? p.note + ' ' : '') + 'Vous recevrez l\'accès après contrôle par l\'administrateur.'), h('button', { onclick: function () { render(); } }, 'Retour')));
  }
  function profilForm() {
    const role = h('select', null, h('option', { value: 'medecin' }, 'Médecin'), h('option', { value: 'infirmier' }, 'Infirmier(ère)'), h('option', { value: 'secretaire' }, 'Secrétaire (sur invitation d\'un médecin)'));
    const nom = h('input', { type: 'text', autocomplete: 'family-name' }), prenom = h('input', { type: 'text', autocomplete: 'given-name' }), rpps = h('input', { type: 'text', inputmode: 'numeric', maxlength: '11', placeholder: '11 chiffres' });
    const out = h('div'), rppsBox = field('Numéro RPPS', rpps);
    role.addEventListener('change', function () { rppsBox.hidden = role.value === 'secretaire'; });
    show(h('div', null, h('p', { class: 'sub' }, 'Complétez votre profil professionnel.'), field('Profil', role), field('Nom', nom), field('Prénom', prenom), rppsBox, out,
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async function (e) {
        e.target.disabled = true; out.textContent = '';
        try { const p = await A.rpc('inscrire', { p_role: role.value, p_nom: nom.value, p_prenom: prenom.value, p_rpps: role.value === 'secretaire' ? null : rpps.value.trim() }); const pr = Array.isArray(p) ? p[0] : p; if (pr.statut === 'verifie') { location.href = APP; } else { A.signOut(); show(msg('', 'Votre compte est en cours de vérification. ' + (pr.note || '') + ' L\'administrateur sera informé.')); } }
        catch (er) { out.append(msg('err', er.message)); e.target.disabled = false; }
      } }, 'Valider'), h('button', { class: 'link', onclick: function () { A.signOut(); render(); } }, 'Annuler'))));
  }
  function connexion() {
    const email = h('input', { type: 'email', autocomplete: 'username' }), pw = h('input', { type: 'password', autocomplete: 'current-password' }), out = h('div');
    const go = async function (e) { e.target.disabled = true; out.textContent = ''; try { await A.signIn(email.value.trim(), pw.value); await after(); } catch (er) { out.append(msg('err', er.message)); e.target.disabled = false; } };
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') go({ target: e.target }); });
    show(h('div', null, h('p', { class: 'sub' }, 'Connectez-vous pour accéder à votre espace.'), field('Adresse e-mail', email), field('Mot de passe', pw), out,
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: go }, 'Se connecter'), h('button', { onclick: function () { mode = 'inscription'; render(); } }, 'Créer un compte')),
      h('div', { class: 'row' }, h('button', { class: 'link', onclick: async function () { out.textContent = ''; if (!email.value) { out.append(msg('err', 'Saisissez votre adresse e-mail.')); return; } try { await A.recover(email.value.trim()); out.append(msg('ok', 'Si cette adresse existe, un lien de réinitialisation vient d\'être envoyé.')); } catch (er) { out.append(msg('err', er.message)); } } }, 'Mot de passe oublié'))));
  }
  function inscription() {
    const role = h('select', null, h('option', { value: 'medecin' }, 'Médecin'), h('option', { value: 'infirmier' }, 'Infirmier(ère)'), h('option', { value: 'secretaire' }, 'Secrétaire (sur invitation d\'un médecin)'));
    const nom = h('input', { type: 'text', autocomplete: 'family-name' }), prenom = h('input', { type: 'text', autocomplete: 'given-name' }), rpps = h('input', { type: 'text', inputmode: 'numeric', maxlength: '11' });
    const email = h('input', { type: 'email', autocomplete: 'username' }), pw = h('input', { type: 'password', autocomplete: 'new-password' }), pw2 = h('input', { type: 'password', autocomplete: 'new-password' });
    const cg = h('input', { type: 'checkbox' }), out = h('div'), rppsBox = field('Numéro RPPS (11 chiffres)', rpps);
    role.addEventListener('change', function () { rppsBox.hidden = role.value === 'secretaire'; });
    show(h('div', null, h('p', { class: 'sub' }, 'Création d\'un compte professionnel. Le numéro RPPS est vérifié automatiquement dans l\'Annuaire Santé.'),
      field('Profil', role), field('Nom', nom), field('Prénom', prenom), rppsBox, field('Adresse e-mail', email), field('Mot de passe (8 caractères minimum)', pw), field('Confirmer le mot de passe', pw2),
      h('label', { style: 'display:flex;gap:8px;align-items:flex-start;color:inherit' }, cg, h('span', null, 'J\'ai lu les ', h('a', { href: 'mentions.html', target: '_blank' }, 'mentions légales et la politique de confidentialité'), '.')), out,
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async function (e) {
        out.textContent = '';
        if (!nom.value.trim() || !prenom.value.trim()) return out.append(msg('err', 'Nom et prénom obligatoires.'));
        if (role.value !== 'secretaire' && !/^[0-9]{11}$/.test(rpps.value.trim())) return out.append(msg('err', 'Le numéro RPPS comporte 11 chiffres.'));
        if (pw.value.length < 8) return out.append(msg('err', 'Mot de passe : 8 caractères minimum.'));
        if (pw.value !== pw2.value) return out.append(msg('err', 'Les mots de passe ne correspondent pas.'));
        if (!cg.checked) return out.append(msg('err', 'Veuillez accepter les mentions légales.'));
        e.target.disabled = true;
        try { const r = await A.signUp(email.value.trim(), pw.value, { role: role.value, nom: nom.value.trim(), prenom: prenom.value.trim(), rpps: rpps.value.trim() }); if (r && r.access_token) { await after(); } else show(h('div', null, msg('ok', 'Compte créé. Un e-mail de confirmation vient d\'être envoyé. Ouvrez le lien qu\'il contient, puis connectez-vous.'), h('button', { onclick: function () { mode = 'connexion'; render(); } }, 'Aller à la connexion'))); }
        catch (er) { out.append(msg('err', er.message)); e.target.disabled = false; }
      } }, 'Créer mon compte'), h('button', { onclick: function () { mode = 'connexion'; render(); } }, 'J\'ai déjà un compte'))));
  }
  function nouveauMotDePasse(tok) {
    const pw = h('input', { type: 'password', autocomplete: 'new-password' }), out = h('div');
    show(h('div', null, h('p', { class: 'sub' }, 'Choisissez un nouveau mot de passe.'), field('Nouveau mot de passe (8 caractères minimum)', pw), out,
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async function () { try { if (pw.value.length < 8) throw new Error('8 caractères minimum.'); await A.setPassword(tok, pw.value); history.replaceState(null, '', location.pathname); show(h('div', null, msg('ok', 'Mot de passe modifié.'), h('button', { onclick: function () { render(); } }, 'Se connecter'))); } catch (er) { out.append(msg('err', er.message)); } } }, 'Enregistrer'))));
  }
  function render() {
    if (hash.get('type') === 'recovery' && hash.get('access_token')) return nouveauMotDePasse(hash.get('access_token'));
    if (A.hasSession()) return after().catch(function () { A.signOut(); connexion(); });
    return mode === 'inscription' ? inscription() : connexion();
  }
  render();
})();
