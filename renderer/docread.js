/* Lecture des comptes rendus par OCR : type, date, conclusion, antécédents suggérés à valider. */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A) return;
  const h = A.h, api = A.api, state = A.state, L = A.L, S = A.S;

  let pending = [];   // comptes rendus lus, en attente de validation
  let pendingPid = null;
  let busy = false;

  async function pickAndRead() {
    const p = state.patient;
    if (state.isNew || !p.id || state.dirty) { const ok = await A.savePatient(); if (!ok) return; }
    busy = true; A.renderContent();
    let res = [];
    try { res = await api.docsPickAndRead(p.id, { date: L.todayISO() }); } finally { busy = false; }
    if (res.length) { const fresh = await api.patientsGet(p.id); state.patient.documents = fresh.documents; }
    res.filter(function (x) { return x.error; }).forEach(function (x) { A.notify(x.fileName + ' : ' + x.error, true); });
    pending = pending.concat(res.filter(function (x) { return !x.error; }).map(function (x) {
      return Object.assign(x, { edit: { kind: x.kind || 'Compte rendu', title: x.title || x.fileName, date: x.date || L.todayISO(), conclusion: x.conclusion || '' },
        picked: x.suggestions.map(function () { return true; }),
        pickedRx: (x.treatments || []).map(function () { return false; }) });
    }));
    pendingPid = p.id;
    A.renderContent();
  }

  async function validate(item) {
    const p = state.patient;
    const doc = p.documents.find(function (d) { return d.id === item.docId; });
    if (doc) Object.assign(doc, item.edit);
    let n = 0;
    item.suggestions.forEach(function (sg, i) {
      if (!item.picked[i]) return;
      p.antecedents.push({ id: L.genId(), category: sg.category, label: sg.label, status: 'Actif', start: '', source: 'Courrier', relative: '', treatment: '', followup: '' });
      n++;
    });
    let nr = 0;
    (item.treatments || []).forEach(function (t, i) {
      if (!item.pickedRx[i]) return;
      p.treatments = p.treatments || [];
      p.treatments.push({ id: L.genId(), drug: t.drug, dosage: t.dosage, posoInput: t.posoInput || '', kind: 'Prescrit', indication: '', start: item.edit.date || '', adherence: 'Non évaluée', stopped: false, prescriber: '', source: 'Courrier' });
      nr++;
    });
    pending = pending.filter(function (x) { return x !== item; });
    A.markDirty();
    await A.savePatient();
    A.notify('Document classé' + (n ? ', ' + n + ' antécédent' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') : '') + (nr ? ', ' + nr + ' traitement' + (nr > 1 ? 's' : '') + ' ajouté' + (nr > 1 ? 's' : '') : '') + '.');
    A.renderContent();
  }

  function card(item) {
    const kinds = S.documentKinds;
    const field = function (label, el, wide) { return h('label', { class: 'fld' + (wide ? ' wide' : '') }, h('span', { class: 'lbl' }, label), el); };
    const kind = h('select', null, kinds.map(function (k) { return h('option', { value: k }, k); }));
    kind.value = item.edit.kind; kind.addEventListener('change', function () { item.edit.kind = kind.value; });
    const title = h('input', { type: 'text' }); title.value = item.edit.title; title.addEventListener('input', function () { item.edit.title = title.value; });
    const date = h('input', { type: 'date' }); date.value = item.edit.date; date.addEventListener('change', function () { item.edit.date = date.value; });
    const concl = h('textarea', { rows: 3 }); concl.value = item.edit.conclusion; concl.addEventListener('input', function () { item.edit.conclusion = concl.value; });
    const box = h('div', { class: 'docread-card', 'data-doc': item.docId },
      h('div', { class: 'drc-head' }, h('b', null, item.fileName), h('span', { class: 'chip' }, item.method === 'ocr' ? 'lu par OCR' : 'texte du PDF')),
      item.warnings.map(function (w) { return h('p', { class: 'warn-text' }, w); }),
      h('div', { class: 'grid' }, field('Type', kind), field('Titre', title), field('Date du document', date), field('Conclusion', concl, true)));
    if (item.stay) {
      const fr = function (iso) { return iso ? iso.split('-').reverse().join('/') : '?'; };
      box.append(h('p', { class: 'hint' }, 'Séjour repéré : entrée ' + fr(item.stay.from) + ', sortie ' + fr(item.stay.to) + '.'));
    }
    if (item.hasBio) {
      box.append(h('div', { class: 'care-alert info' }, h('b', null, item.bioCount + ' résultats de biologie reconnus dans ce document'),
        h('div', { class: 'care-meta' }, h('button', { type: 'button', class: 'btn small', onClick: function () {
          A.run(async function () { const d = await api.bioRead(state.patient.id, item.docId); A.bio.edit(d); });
        } }, 'Les lire comme un bilan biologique'))));
    }
    if (item.suggestions.length) {
      box.append(h('h4', null, 'Antécédents repérés dans le document (à valider)'));
      item.suggestions.forEach(function (sg, i) {
        const cb = h('input', { type: 'checkbox', 'data-sugg': String(i) }); cb.checked = !!item.picked[i];
        cb.addEventListener('change', function () { item.picked[i] = cb.checked; });
        box.append(h('label', { class: 'care-step' }, cb, h('span', null, h('b', null, sg.label), ' ', h('span', { class: 'hint' }, '(' + sg.category + ')'), h('div', { class: 'care-meta' }, '« ' + sg.evidence + ' »'))));
      });
    } else box.append(h('p', { class: 'hint' }, 'Aucun nouvel antécédent repéré.'));
    if ((item.treatments || []).length) {
      box.append(h('h4', null, 'Traitements cités dans le document (à vérifier)'));
      item.treatments.forEach(function (t, i) {
        const cb = h('input', { type: 'checkbox', 'data-rx': String(i) }); cb.checked = !!item.pickedRx[i];
        cb.addEventListener('change', function () { item.pickedRx[i] = cb.checked; });
        box.append(h('label', { class: 'care-step' }, cb, h('span', null, h('b', null, t.drug + ' ' + t.dosage), t.posoInput ? ' ' + t.posoInput : '', h('div', { class: 'care-meta' }, 'Ajouté aux traitements habituels si coché'))));
      });
    }
    if (window.DMAI && window.DMAI.docBlock) box.append(window.DMAI.docBlock(function () { return item.text || ''; },
      function () { return item.suggestions.map(function (x) { return x.label; }); },
      function (c) { item.edit.conclusion = c; concl.value = c; },
      function (a) { item.suggestions.push({ category: 'Médical', label: a, evidence: 'proposé par l\'IA locale, à vérifier' }); item.picked.push(true); A.renderContent(); }));
    box.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn primary', 'data-act': 'doc-validate', onClick: function () { A.run(function () { return validate(item); }); } }, 'Valider et classer'),
      h('button', { type: 'button', class: 'btn', onClick: function () { pending = pending.filter(function (x) { return x !== item; }); A.renderContent(); } }, 'Plus tard')));
    return box;
  }

  A.docReadBlock = function () {
    if (pendingPid && pendingPid !== state.patient.id) { pending = []; pendingPid = null; }
    const wrap = h('div', { class: 'docread' });
    wrap.append(h('h3', null, 'Lire un compte rendu'),
      h('p', { class: 'hint' }, 'Imagerie, courrier de spécialiste, compte rendu d\'hospitalisation, bilan. Type, date, conclusion et antécédents proposés. Rien n\'est ajouté sans validation.'),
      h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn primary', 'data-act': 'doc-read', disabled: busy ? true : null, onClick: function () { A.run(pickAndRead); } },
        busy ? 'Lecture en cours...' : 'Choisir et lire des documents')));
    if (busy) wrap.append(h('p', { class: 'hint', role: 'status' }, 'Lecture en cours...'));
    pending.forEach(function (it) { wrap.append(card(it)); });
    return wrap;
  };
})();
