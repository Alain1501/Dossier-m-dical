/* Fin de consultation : vérifications, compte rendu rédigé d'après la consultation, prochain rendez-vous, enregistrement. */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A) return;
  const h = A.h, state = A.state, L = A.L;

  function lineOf(l) {
    if (l.kind === 'free') return [l.label, l.posoText, l.duration].filter(Boolean).join(' ');
    const name = (l.drug && l.drug.name) || l.name || '';
    return [name, l.posoInput || l.posoText, l.instructions].filter(Boolean).join(' ');
  }
  function gather(c) {
    const p = state.patient;
    const rxs = (p.prescriptions || []).filter(function (r) { return r.consultationId === c.id && r.status !== 'cancelled'; });
    const ords = (p.orders || []).filter(function (o) { return o.consultationId === c.id && o.status !== 'cancelled'; });
    return { rxs: rxs, ords: ords };
  }
  function report(c, next) {
    const p = state.patient, g = gather(c);
    const parts = [];
    const sec = function (t, b) { if (b && String(b).trim()) parts.push(t + '\n' + String(b).trim()); };
    sec('Motif de consultation', c.reason);
    sec('Histoire de la maladie', c.history);
    const ms = (p.measures || []).find(function (m) { return m.consultationId === c.id; });
    const cs = ms && A.measureLines ? A.measureLines(ms, p.identity) : [];
    const ex = c.exam || {};
    sec('Examen clinique', [cs.length ? 'Constantes, ' + cs.join(', ') + '.' : '', ex.mode === 'appareils' ? ex.summary : ex.text].filter(Boolean).join('\n'));
    sec('Hypothèses diagnostiques', c.hypotheses);
    sec('Diagnostic retenu', c.diagnosis);
    sec('Conduite à tenir', c.plan);
    const rx = [];
    g.rxs.forEach(function (r) { (r.lines || []).forEach(function (l) { const t = lineOf(l); if (t) rx.push('- ' + t); }); });
    sec('Prescriptions de médicaments', rx.join('\n'));
    const od = [];
    g.ords.forEach(function (o) { const t = (A.L && o.type) ? (o.type === 'lettre' ? 'Lettre au spécialiste, ' + (o.specialty || '') : (o.items || []).map(function (x) { return x.label; }).join(', ')) : ''; if (t) od.push('- ' + t); });
    sec('Examens, soins et lettres', od.join('\n'));
    sec('Suivi', [next ? 'Prochain rendez-vous le ' + A.fmtDate(next) + '.' : '', c.followUpNotes].filter(Boolean).join('\n'));
    return parts.join('\n\n');
  }
  function checks(c, next) {
    const p = state.patient, g = gather(c), out = [];
    const ok = function (t) { out.push({ ok: true, t: t }); }, ko = function (t) { out.push({ ok: false, t: t }); };
    (c.reason ? ok : ko)(c.reason ? 'Motif renseigné' : 'Motif non renseigné');
    (c.diagnosis || c.hypotheses ? ok : ko)(c.diagnosis || c.hypotheses ? 'Diagnostic ou hypothèse renseigné' : 'Aucun diagnostic ni hypothèse');
    const draftRx = g.rxs.filter(function (r) { return r.status === 'draft'; }).length;
    if (draftRx) ko(draftRx + ' ordonnance' + (draftRx > 1 ? 's' : '') + ' de médicaments en brouillon, à valider');
    else if (g.rxs.length) ok('Ordonnance de médicaments validée');
    const draftOrd = g.ords.filter(function (o) { return o.status === 'draft'; }).length;
    if (draftOrd) ko(draftOrd + ' document' + (draftOrd > 1 ? 's' : '') + ' (examens, soins, lettres) en brouillon, à valider');
    else if (g.ords.length) ok('Examens, soins et lettres validés');
    (next ? ok : ko)(next ? 'Prochain rendez-vous prévu le ' + A.fmtDate(next) : 'Aucun prochain rendez-vous');
    const alls = (p.allergies && p.allergies.items || []).filter(function (a) { return a.substance; });
    if (!alls.length && !(p.allergies && p.allergies.noneKnown)) ko('Statut allergique non renseigné');
    return out;
  }

  function open(c) {
    const sug = A.suggestNextVisit ? A.suggestNextVisit(c) : null;
    let next = c.nextVisit || (sug && sug.date) || '';
    const body = h('div', { class: 'closing' });
    const list = h('ul', { class: 'closing-checks' });
    const ta = h('textarea', { rows: 14, 'aria-label': 'Compte rendu de la consultation' });
    const date = h('input', { type: 'date', value: next, 'aria-label': 'Prochain rendez-vous' });
    let touched = false;
    ta.addEventListener('input', function () { touched = true; });
    function refresh() {
      next = date.value || '';
      list.textContent = '';
      checks(c, next).forEach(function (k) { list.append(h('li', { class: k.ok ? 'ok' : 'ko' }, (k.ok ? '✓ ' : '⚠ ') + k.t)); });
      if (!touched) ta.value = report(c, next);
    }
    date.addEventListener('input', refresh);
    body.append(h('p', { class: 'hint' }, 'Vérifiez avant de refermer. Le compte rendu est rédigé d\'après la consultation, à relire.'),
      list,
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Prochain rendez-vous' + (sug && !c.nextVisit ? ' (proposé d\'après la fiche, ' + sug.label + ')' : '')), date),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Compte rendu'), ta));
    refresh();
    A.openModal('Fin de consultation', body, [
      { label: 'Fermer', onClick: function (close) { close(); } },
      { label: 'Imprimer le compte rendu', onClick: function () {
        const pr = (state.settings && state.settings.practitioner) || {};
        const sheet = h('div', { class: 'advice-sheet print-sheet' }, h('h1', null, 'Compte rendu de consultation'),
          h('p', null, L.displayName(state.patient.identity) + ' · ' + A.fmtDate(c.date || L.todayISO())),
          ta.value.split('\n').map(function (ln) { return ln.trim() ? h('p', { class: 'advice-line' }, ln) : null; }),
          h('p', { class: 'advice-sign' }, [pr.name, pr.rpps ? 'RPPS ' + pr.rpps : ''].filter(Boolean).join(' · ')));
        document.body.append(sheet); document.body.classList.add('printing-advice');
        try { window.print(); } finally { document.body.classList.remove('printing-advice'); sheet.remove(); }
      } },
      { label: 'Clôturer et enregistrer', primary: true, onClick: function (close) {
        if (next) c.nextVisit = next;
        if (!c.prescriptionNotes) {
          const g = gather(c), t = [];
          g.rxs.forEach(function (r) { (r.lines || []).forEach(function (l) { const x = lineOf(l); if (x) t.push(x); }); });
          g.ords.forEach(function (o) { t.push(o.type === 'lettre' ? 'Lettre au spécialiste ' + (o.specialty || '') : (o.items || []).map(function (x) { return x.label; }).join(', ')); });
          if (t.length) c.prescriptionNotes = t.join('\n');
        }
        A.markDirty();
        close();
        A.run(async function () { await A.savePatient(); A.notify('Consultation clôturée et enregistrée.'); });
      } },
    ]);
  }
  A.openClosing = open;
  A.closingReport = report;
})();
