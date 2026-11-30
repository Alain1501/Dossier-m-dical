/* Arrêt de travail et certificats : texte rédigé automatiquement, durée d'arrêt tirée de la fiche de l'Assurance Maladie.
 * Le médecin relit, modifie, puis imprime. Rien n'est enregistré dans le dossier sans la trace qu'il choisit de garder. */
(function () {
  'use strict';
  const A = window.DMApp, C = window.DMCare;
  if (!A || !C) return;
  const h = A.h, state = A.state, L = A.L;

  const KINDS = [
    { id: 'arret', label: 'Arrêt de travail' },
    { id: 'reprise', label: 'Certificat de reprise ou de non contagiosité' },
    { id: 'sport', label: 'Dispense de sport' },
    { id: 'simple', label: 'Certificat médical simple' },
  ];
  const plusDays = function (iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  /* « Amygdalectomie : 7j, léger/modéré 10j, lourd 14j » → [{ label, days }] */
  function options(motif) {
    const out = [];
    (C.arretFor ? C.arretFor(motif) : []).forEach(function (line) {
      const i = line.indexOf(' : ');
      const label = i >= 0 ? line.slice(0, i) : line, rest = i >= 0 ? line.slice(i + 3) : '';
      const first = rest.match(/(\d+)\s*(j|jours?|sem|semaines?|mois)\b/i);
      if (!first) return;
      const n = Number(first[1]), u = first[2].toLowerCase();
      if (!(n > 0)) return;
      out.push({ label: label + ' (' + rest + ')', days: /^j/.test(u) ? n : /^sem/.test(u) ? n * 7 : n * 30 });
    });
    return out;
  }
  function civ(p) { return p.identity.sex === 'Féminin' ? 'Madame' : p.identity.sex === 'Masculin' ? 'Monsieur' : ''; }
  function pronoun(p) { return p.identity.sex === 'Féminin' ? 'elle' : 'il'; }
  function frDate(iso) { return A.fmtDate(iso); }

  /* Rédaction : phrases simples, sans deux-points, sans point-virgule, sans tiret long. */
  function draft(kind, v, p) {
    const pr = (state.settings && state.settings.practitioner) || {};
    const who = [civ(p), L.displayName(p.identity)].filter(Boolean).join(' ') + (p.identity.birthDate ? ', né' + (p.identity.sex === 'Féminin' ? 'e' : '') + ' le ' + frDate(p.identity.birthDate) : '');
    const head = 'Je soussigné' + (pr.name ? ', ' + pr.name : '') + ', certifie avoir examiné ce jour ' + who + '.';
    if (kind === 'arret') {
      const end = v.days > 0 ? plusDays(v.start, v.days - 1) : '';
      return head + '\n\nSon état de santé nécessite un arrêt de travail de ' + v.days + ' jour' + (v.days > 1 ? 's' : '') + ' à compter du ' + frDate(v.start) + (end ? ', soit jusqu\'au ' + frDate(end) + ' inclus' : '') + ', sauf complication.\n\n' +
        'Il s\'agit d\'un arrêt ' + (v.prolong ? 'de prolongation' : 'initial') + '. Les sorties sont ' + (v.sorties ? 'autorisées' : 'non autorisées') + (v.sorties && v.horaires ? ' ' + v.horaires : '') + '.' +
        (v.comment ? '\n\n' + v.comment : '');
    }
    if (kind === 'reprise') {
      return head + '\n\nÀ la date de ce jour, ' + pronoun(p) + ' ne présente plus de signe de contagiosité. La reprise de l\'activité, du travail ou de la collectivité est possible à compter du ' + frDate(v.start) + '.' + (v.comment ? '\n\n' + v.comment : '');
    }
    if (kind === 'sport') {
      const end = v.days > 0 ? plusDays(v.start, v.days - 1) : '';
      return head + '\n\nSon état de santé justifie une dispense d\'éducation physique et sportive de ' + v.days + ' jour' + (v.days > 1 ? 's' : '') + ' à compter du ' + frDate(v.start) + (end ? ', soit jusqu\'au ' + frDate(end) + ' inclus' : '') + '.' + (v.comment ? '\n\n' + v.comment : '');
    }
    return head + '\n\n' + (v.comment || 'À compléter par le médecin.') + '\n\nCertificat établi à la demande de l\'intéressé et remis en main propre pour faire valoir ce que de droit.';
  }

  function open(c, motif, kind0) {
    const p = state.patient;
    const opts = options(motif || '');
    const v = { start: L.todayISO(), days: opts.length ? opts[0].days : 3, prolong: false, sorties: true, horaires: '', comment: '' };
    let kind = kind0 || (opts.length ? 'arret' : 'simple');
    const body = h('div', { class: 'cert-edit' });
    const ta = h('textarea', { rows: 10, 'aria-label': 'Texte du certificat' });
    let touched = false;
    const regen = function () { if (!touched) ta.value = draft(kind, v, p); };
    ta.addEventListener('input', function () { touched = true; });
    const sel = h('select', { 'aria-label': 'Type de document' }, KINDS.map(function (k) { return h('option', { value: k.id, selected: k.id === kind ? true : null }, k.label); }));
    const start = h('input', { type: 'date', value: v.start, 'aria-label': 'Date de début' });
    const days = h('input', { type: 'number', min: '1', max: '365', value: String(v.days), 'aria-label': 'Nombre de jours' });
    const pre = opts.length ? h('select', { 'aria-label': 'Durée indicative de la fiche' }, opts.map(function (o) { return h('option', { value: String(o.days) }, o.label); })) : null;
    const prolong = h('input', { type: 'checkbox', 'aria-label': 'Prolongation' });
    const sorties = h('input', { type: 'checkbox', checked: true, 'aria-label': 'Sorties autorisées' });
    const comment = h('textarea', { rows: 2, 'aria-label': 'Précision éventuelle' });
    const redo = function () { v.start = start.value || L.todayISO(); v.days = Math.max(1, Number(days.value) || 1); v.prolong = prolong.checked; v.sorties = sorties.checked; v.comment = comment.value.trim(); touched = false; regen(); };
    sel.addEventListener('change', function () { kind = sel.value; redo(); });
    [start, days, prolong, sorties, comment].forEach(function (e) { e.addEventListener('input', redo); });
    if (pre) pre.addEventListener('change', function () { days.value = pre.value; redo(); });
    body.append(h('p', { class: 'hint' }, 'Texte rédigé d\'après le dossier, à relire. Le diagnostic n\'est pas inscrit sur un arrêt de travail (secret médical).'),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Document'), sel),
      pre ? h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Durée indicative de l\'Assurance Maladie pour ce motif'), pre) : null,
      h('div', { class: 'cert-row' }, h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'À compter du'), start), h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Nombre de jours'), days)),
      h('label', { class: 'chk small' }, prolong, h('span', null, 'Prolongation d\'un arrêt en cours')),
      h('label', { class: 'chk small' }, sorties, h('span', null, 'Sorties autorisées')),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Précision ou constat (facultatif)'), comment),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Texte'), ta));
    redo();
    A.openModal('Arrêt de travail et certificats', body, [
      { label: 'Fermer', onClick: function (close) { close(); } },
      { label: 'Imprimer et garder une trace', primary: true, onClick: function (close) {
        const pr = (state.settings && state.settings.practitioner) || {};
        const label = KINDS.find(function (k) { return k.id === kind; }).label;
        const sheet = h('div', { class: 'advice-sheet print-sheet' }, h('h1', null, label),
          h('p', null, [pr.name, pr.rpps ? 'RPPS ' + pr.rpps : '', pr.address].filter(Boolean).join(' · ')),
          h('p', { class: 'cert-date' }, 'Le ' + frDate(L.todayISO())),
          ta.value.split('\n').map(function (ln) { return ln.trim() ? h('p', { class: 'advice-line' }, ln) : null; }),
          h('p', { class: 'advice-sign' }, 'Signature et cachet'));
        document.body.append(sheet);
        document.body.classList.add('printing-advice');
        try { window.print(); } finally { document.body.classList.remove('printing-advice'); sheet.remove(); }
        if (c) {
          const trace = label + (kind === 'arret' || kind === 'sport' ? ' de ' + v.days + ' jour' + (v.days > 1 ? 's' : '') + ' à compter du ' + frDate(v.start) : '') + ', délivré le ' + frDate(L.todayISO()) + '.';
          c.plan = (c.plan ? c.plan.replace(/\s+$/, '') + '\n' : '') + trace;
          A.markDirty(); A.renderContent();
        }
        A.notify(label + ' imprimé, trace ajoutée à la conduite à tenir.');
        close();
      } },
    ]);
  }
  A.openCertificate = open;
  A.certificateOptions = options;
})();
