/* Suivi de tous les patients : bilans à faire, traitements à renouveler ou réévaluer, ALD, alertes du dossier. */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A) return;
  const h = A.h, api = A.api, state = A.state;

  let data = null, filter = 'all', query = '';

  async function load() {
    data = await api.followups();
    const urgent = data.filter(function (x) { return x.worst === 'danger'; }).length;
    const n = data.reduce(function (a, x) { return a + x.dues; }, 0);
    if (A.ui.followBadge) {
      const total = urgent || n;
      A.ui.followBadge.hidden = !total;
      A.ui.followBadge.textContent = String(total);
      A.ui.followBadge.className = 'badge' + (urgent ? ' danger' : '');
    }
    return data;
  }

  function matches(x) {
    if (filter === 'danger' && x.worst !== 'danger') return false;
    if (filter === 'due' && !x.dues) return false;
    if (query && A.L.normalizeText(x.name).indexOf(A.L.normalizeText(query)) < 0) return false;
    return true;
  }

  /* Message de rappel prêt à copier : phrases simples, sans deux-points ni point-virgule. */
  function recallMessage(x) {
    const pr = (state.settings && state.settings.practitioner) || {};
    const what = x.items.slice(0, 6).map(function (i) {
      const t = String(i.title || '').replace(/^Bilan de suivi à prévoir\s*:\s*/i, '').replace(/[:;]/g, ',').replace(/[.\s]+$/, '');
      return '- ' + t;
    }).join('\n');
    const txt = 'Bonjour ' + [x.civ, x.name].filter(Boolean).join(' ') + ',\n\nAprès relecture de votre dossier, il est temps de prévoir les points suivants.\n' + what + '\n\nPouvez-vous prendre rendez-vous afin que nous en parlions ?\n\nBien cordialement,\n' + [pr.name, pr.phone].filter(Boolean).join(' ');
    const ta = h('textarea', { rows: 12, 'aria-label': 'Message de rappel' });
    ta.value = txt;
    A.openModal('Message de rappel', h('div', null, h('p', { class: 'hint' }, 'À relire puis à envoyer par le moyen habituel du cabinet.'), ta), [
      { label: 'Fermer', onClick: function (close) { close(); } },
      { label: 'Copier', primary: true, onClick: function (close) {
        ta.select();
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value); else document.execCommand('copy'); } catch (e) { /* copie manuelle possible */ }
        A.notify('Message copié.');
        close();
      } },
    ]);
  }

  function render(box) {
    box.textContent = '';
    const head = h('div', { class: 'fu-head' }, h('h2', null, 'Suivi des patients'),
      h('p', { class: 'hint' }, 'Bilans en retard ou de suivi, ordonnances à renouveler, traitements à réévaluer, ALD à déclarer, rendez-vous non honorés, alertes. Utilisez « Rappel fait » pour masquer un patient 30 jours.'));
    const chips = h('div', { class: 'filters' }, [['all', 'Tous'], ['danger', 'Urgents'], ['due', 'À faire']].map(function (f) {
      return h('button', { type: 'button', class: 'chip-btn' + (filter === f[0] ? ' on' : ''), 'data-filter': f[0], onClick: function () { filter = f[0]; render(box); } }, f[1]);
    }));
    const search = h('input', { type: 'search', placeholder: 'Filtrer par nom', 'aria-label': 'Filtrer par nom', value: query });
    search.addEventListener('input', function () { query = search.value; list.textContent = ''; fill(); });
    const list = h('div', { class: 'fu-list' });
    function fill() {
      const shown = data.filter(matches);
      if (!shown.length) list.append(h('p', { class: 'empty' }, data.length ? 'Aucun patient pour ce filtre.' : 'Rien à signaler : aucun suivi en retard.'));
      shown.forEach(function (x, i) {
        const card = h('details', { class: 'fu-card ' + x.worst, 'data-id': x.id, style: 'animation-delay:' + Math.min(i, 12) * 25 + 'ms' });
        card.append(h('summary', null,
          h('span', { class: 'fu-dot' }), h('b', null, x.name), h('span', { class: 'hint' }, x.age),
          h('span', { class: 'spacer' }), h('span', { class: 'chip' + (x.worst === 'danger' ? ' red' : '') }, x.items.length + (x.items.length > 1 ? ' points' : ' point')),
          h('button', { type: 'button', class: 'btn small primary', onClick: function (e) { e.preventDefault(); e.stopPropagation(); A.run(async function () { A.leaveView(); await A.openPatient(x.id); A.renderTabs(); }); } }, 'Ouvrir')));
        card.append(h('div', { class: 'fu-actions' },
          h('button', { type: 'button', class: 'btn small', 'data-act': 'recall-msg', onClick: function () { recallMessage(x); } }, 'Message de rappel'),
          h('button', { type: 'button', class: 'btn small', 'data-act': 'recall-done', title: 'Masquer ce patient pendant 30 jours', onClick: function () {
            A.run(async function () { await api.followupSnooze(x.id, x.items.map(function (i) { return i.key; }), 30); await load(); render(box); A.notify('Rappel noté, patient masqué 30 jours.'); });
          } }, 'Rappel fait (30 jours)')));
        card.append(h('ul', { class: 'fu-items' }, x.items.slice(0, 12).map(function (it) {
          return h('li', { class: it.severity }, h('b', null, it.title), it.detail ? h('div', { class: 'care-detail' }, it.detail) : null, it.exam && it.exam.length ? h('div', { class: 'care-meta' }, 'Examens : ' + it.exam.join(', ')) : null);
        })));
        list.append(card);
      });
    }
    fill();
    box.append(head, h('div', { class: 'fu-bar' }, chips, search), list);
  }

  async function openFollowup() {
    if (!A.confirmDiscard()) return;
    if (state.view && A.actions.closeLibrary && state.view === 'library') A.actions.closeLibrary();
    state.view = 'followup';
    A.ui.dossiersBtn && A.ui.dossiersBtn.classList.remove('on');
    A.ui.libBtn && A.ui.libBtn.classList.remove('on');
    A.ui.followBtn && A.ui.followBtn.classList.add('on');
    A.ui.mainEl.textContent = '';
    const box = h('div', { class: 'followup' }, h('p', { class: 'empty' }, 'Analyse des dossiers...'));
    A.ui.mainEl.append(box);
    await load();
    if (state.view !== 'followup') return;
    render(box);
  }
  function closeFollowup() {
    if (state.view === 'followup') state.view = null;
    A.ui.followBtn && A.ui.followBtn.classList.remove('on');
  }

  A.actions.openFollowup = openFollowup;
  A.actions.closeFollowup = closeFollowup;
  A.refreshFollowBadge = function () { return load().catch(function () {}); };
  setTimeout(function () { if (A.ui.followBadge) A.refreshFollowBadge(); }, 600);
})();
