/* Ordonnances séparées : biologie, imagerie et explorations, kinésithérapie, soins infirmiers, lettre au spécialiste. */
(function () {
  'use strict';
  const A = window.DMApp;
  const O = window.DMOrders;
  if (!A || !O) return;
  const h = A.h, run = A.run, notify = A.notify, state = A.state, api = A.api, L = A.L;

  const ED = { work: null };
  state.orderType = state.orderType || 'bio';
  state.orderOpen = state.orderOpen || null;

  function orders() { return state.patient.orders || (state.patient.orders = []); }
  function upsert(o) {
    const list = orders();
    const i = list.findIndex(function (x) { return x.id === o.id; });
    if (i >= 0) list[i] = o; else list.push(o);
    A.renderTabs();
  }
  function ensureSaved() {
    if (state.isNew || !state.patient.id || state.dirty) return A.savePatient();
    return Promise.resolve(true);
  }

  function patientLine() {
    const p = state.patient, id = p.identity;
    const civ = id.sex === 'Féminin' ? 'Madame ' : id.sex === 'Masculin' ? 'Monsieur ' : '';
    const age = L.computeAge(id.birthDate);
    return civ + L.displayName(id) + (id.birthDate ? ', né' + (id.sex === 'Féminin' ? 'e' : '') + ' le ' + A.fmtDate(id.birthDate) + (age ? ' (' + L.ageLabel(age) + ')' : '') : '');
  }

  function summaryFor() {
    const p = state.patient;
    const atcd = (p.antecedents || []).filter(function (a) { return a.label; }).map(function (a) { return '- ' + a.label + (a.date ? ' (' + a.date + ')' : ''); }).join('\n');
    const tr = p.treatments.filter(function (t) { return !t.stopped && t.drug; }).map(function (t) { return '- ' + [t.drug, t.dosage].filter(Boolean).join(' '); }).join('\n');
    const al = (p.allergies.items || []).filter(function (a) { return a.substance; }).map(function (a) { return a.substance; }).join(', ') || (p.allergies.noneKnown ? 'Aucune allergie connue' : '');
    return { sex: state.patient.identity.sex === 'Féminin' ? 'F' : state.patient.identity.sex === 'Masculin' ? 'M' : '', patientLabel: patientLine(), antecedents: atcd, treatments: tr, allergies: al };
  }

  function consultOf(id) { return (state.patient.consultations || []).find(function (c) { return c.id === id; }); }
  function clinicalFor(consultId) {
    const c = consultOf(consultId);
    if (!c) return '';
    return [c.reason ? 'Motif de consultation : ' + c.reason : '', c.diagnosis ? 'Diagnostic évoqué : ' + c.diagnosis : ''].filter(Boolean).join('\n').replace(/:/g, ' :');
  }

  /* Texte clinique complet d'une lettre au confrère : motif, histoire, constantes, examen, hypothèses, conduite, biologie anormale récente.
     Une ligne par résultat, sans unités. Phrases sans deux-points ni point-virgule. */
  function letterClinical(consultId) {
    const p = state.patient, c = consultOf(consultId);
    const parts = [];
    const sec = function (title, body) { if (body && String(body).trim()) parts.push(title + '\n' + String(body).trim()); };
    if (c) {
      sec('Motif de consultation', c.reason);
      sec('Histoire de la maladie', c.history);
      const ms = (p.measures || []).slice().filter(function (m) { return m.date && (!c.date || Math.abs(new Date(m.date) - new Date(c.date)) <= 30 * 86400000); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
      const cs = ms && A.measureLines ? A.measureLines(ms, p.identity) : [];
      const ex = c.exam || {};
      const exTxt = ex.mode === 'appareils' ? ex.summary : ex.text;
      sec('Examen clinique', [cs.length ? 'Constantes, ' + cs.join(', ') + '.' : '', exTxt].filter(Boolean).join('\n'));
      sec('Hypothèses diagnostiques', c.hypotheses);
      sec('Diagnostic retenu', c.diagnosis);
      sec('Conduite déjà tenue', c.plan);
    }
    const since = new Date(Date.now() - 183 * 86400000).toISOString().slice(0, 10);
    const lines = [];
    (p.biology || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (rep) {
      if (rep.date < since) return;
      (rep.results || []).forEach(function (r) {
        if (r.value == null && !r.qual) return;
        if (r.flag !== 'high' && r.flag !== 'low' && r.flag !== 'abnormal') return;
        if (lines.some(function (l) { return l.label === r.label; })) return;
        lines.push({ label: r.label, txt: '- ' + r.label + ' ' + (r.qual || String(r.value).replace('.', ',')) + (r.flag === 'high' ? ' (élevé)' : r.flag === 'low' ? ' (bas)' : '') + ', ' + A.fmtDate(rep.date) });
      });
    });
    if (lines.length) sec('Biologie récente anormale', lines.slice(0, 15).map(function (l) { return l.txt; }).join('\n'));
    return parts.join('\n\n');
  }
  A.letterClinical = letterClinical;
  function urgencyOf(it) {
    const u = String(it.urgency || '').toLowerCase();
    if (u === 'urgent' || u === 'urgente') return 'urgent';
    if (/rapide|prioritaire|semaine|soon/.test(u)) return 'rapide';
    return 'normal';
  }
  function questionOf(it) {
    const why = String(it.why || '').trim(), note = String(it.note || '').trim().replace(/[:;]/g, ',').replace(/[.\s]+$/, '');
    const spec = String(it.label || '').replace(/^(avis|consultation|adresser)\s+/i, '').trim();
    if (why && !/^(avis|adresser|orientation)/i.test(why)) return 'avis en ' + spec.toLowerCase() + ' devant ' + why.replace(/[:;]/g, ',').replace(/[.\s]+$/, '').toLowerCase();
    if (note) return 'avis en ' + spec.toLowerCase() + ' (' + note.charAt(0).toLowerCase() + note.slice(1) + ')';
    return 'avis en ' + spec.toLowerCase();
  }

  /* ---------- Création depuis la conduite à tenir ---------- */
  async function prepare(derived, consultId) {
    const ok = await ensureSaved();
    if (!ok) return 0;
    let made = 0;
    for (let ti = 0; ti < O.TYPES.length; ti++) {
      const t = O.TYPES[ti];
      const items = derived[t.id] || [];
      if (!items.length) continue;
      if (t.id === 'lettre') {
        for (let k = 0; k < items.length; k++) {
          const it = items[k];
          const dup = orders().find(function (o) { return o.type === 'lettre' && o.status === 'draft' && o.consultationId === (consultId || '') && o.specialty === it.label; });
          if (dup) continue;
          const sum = summaryFor();
          const base = { type: 'lettre', consultationId: consultId || '', specialty: it.label, urgency: urgencyOf(it), question: questionOf(it), clinical: letterClinical(consultId), items: [] };
          base.body = O.letterBody(Object.assign({}, sum, { question: base.question, clinical: base.clinical, urgency: base.urgency }));
          upsert(await api.orderSave(state.patient.id, base));
          made++;
        }
        continue;
      }
      const draft = orders().find(function (o) { return o.type === t.id && o.status === 'draft' && o.consultationId === (consultId || ''); });
      const rows = items.map(function (x) { return { label: x.label, note: t.id === 'kine' || t.id === 'ide' ? (x.note || '').slice(0, 300) : '', sessions: x.sessions || null, frequency: x.frequency || '', duration: x.duration || '' }; });
      if (draft) {
        const have = draft.items.map(function (x) { return x.label; });
        const extra = rows.filter(function (r) { return have.indexOf(r.label) < 0; });
        if (!extra.length) continue;
        upsert(await api.orderSave(state.patient.id, Object.assign({}, draft, { items: draft.items.concat(extra) })));
      } else {
        upsert(await api.orderSave(state.patient.id, { type: t.id, consultationId: consultId || '', items: rows, clinical: clinicalFor(consultId) }));
      }
      made++;
    }
    return made;
  }
  A.actions.prepareOrders = async function (derived, consultId, opts) {
    const n = await prepare(derived, consultId);
    if (opts && opts.stay) return n;
    if (n) { state.orderOpen = null; A.goTab('orders'); A.renderContent(); notify(n + ' document' + (n > 1 ? 's' : '') + ' préparé' + (n > 1 ? 's' : '') + ' en brouillon, à vérifier.'); }
    else notify('Rien de nouveau à préparer.');
    return n;
  };

  function estimateNode(o) {
    const K = window.DMRxCost;
    if (!K || o.type === 'lettre' || !o.items || !o.items.length) return null;
    const e = K.estimateOrder(o, state.patient.admin || {});
    if (!e) return null;
    const eur = function (n) { return String(Math.round(n)).replace('.', ',') + ' €'; };
    return h('div', { class: 'ord-cost', 'data-ord-cost': '1' },
      h('b', null, 'Coût approximatif : ' + eur(e.low) + ' à ' + eur(e.high)), e.unit ? h('span', { class: 'hint' }, ' (' + e.unit + ')') : null,
      h('div', null, 'Couverture : ' + e.coverage.label + '. ' + e.text), h('div', { class: 'hint' }, e.note));
  }

  /* ---------- Impression ---------- */
  function sheetOf(o) {
    const p = state.patient;
    const pr = o.practitioner || (state.settings && state.settings.practitioner) || {};
    const t = O.typeOf(o.type);
    const sheet = h('div', { class: 'print-sheet', 'data-sheet': o.id });
    sheet.append(h('div', { class: 'ps-head' },
      h('div', null, h('h1', null, pr.name || 'Praticien (à renseigner dans les réglages)'), pr.rpps ? h('div', null, 'RPPS ' + pr.rpps) : null, pr.address ? h('div', null, pr.address) : null, pr.phone ? h('div', null, pr.phone) : null),
      h('div', null, h('div', null, 'Le ' + A.fmtDate(o.date)), h('div', null, o.number || 'Brouillon'))));
    sheet.append(h('div', { class: 'ps-pt' }, h('b', null, L.displayName(p.identity)), h('div', null, patientLine().replace(L.displayName(p.identity), '').replace(/^[ ,]+/, ''))));
    if (o.type === 'lettre') {
      if (o.recipient || o.specialty) sheet.append(h('div', { class: 'ps-line' }, h('div', { class: 'n' }, 'À l\'attention de ' + (o.recipient || 'Docteur')), o.specialty ? h('div', { class: 'd' }, o.specialty) : null));
      String(o.body || '').split('\n').forEach(function (l) { sheet.append(h('div', { class: 'ps-line', style: 'margin:2px 0' }, l || ' ')); });
      sheet.append(h('div', { class: 'ps-sign' }, pr.name || 'Signature et cachet'));
      return sheet;
    }
    sheet.append(h('div', { class: 'ps-zone' }, t.title));
    if (o.urgency && o.urgency !== 'normal') sheet.append(h('div', { class: 'ps-line' }, h('b', null, o.urgency === 'urgent' ? 'URGENT' : 'À réaliser rapidement')));
    if ((o.type === 'bio' || o.type === 'ide') && o.site) sheet.append(h('div', { class: 'ps-line' }, o.site === 'domicile' ? 'Prélèvement par infirmier(ère) à domicile.' : 'Prélèvement par infirmier(ère) au laboratoire.'));
    if (o.type === 'bio' && o.fasting) sheet.append(h('div', { class: 'ps-line' }, 'À jeun.'));
    if (o.ald) sheet.append(h('div', { class: 'ps-line' }, 'En rapport avec l\'affection de longue durée.'));
    o.items.forEach(function (it) {
      const extra = [it.sessions ? it.sessions + ' séance' + (it.sessions > 1 ? 's' : '') : '', it.frequency, it.duration].filter(Boolean).join(', ');
      sheet.append(h('div', { class: 'ps-line' }, h('div', { class: 'n' }, it.label), extra ? h('div', null, extra) : null, it.note ? h('div', { class: 'd' }, it.note) : null));
    });
    if (o.clinical) sheet.append(h('div', { class: 'ps-line' }, h('div', { class: 'd' }, 'Renseignements cliniques'), h('div', null, o.clinical)));
    sheet.append(h('div', { class: 'ps-sign' }, 'Signature et cachet'));
    return sheet;
  }
  function printOrder(o) {
    document.body.classList.add('printing-rx');
    try { window.print(); } finally { document.body.classList.remove('printing-rx'); }
    run(function () { return api.orderMarkPrinted(state.patient.id, o.id); });
  }

  /* ---------- Éditeur ---------- */
  function statusChip(o) {
    if (o.status === 'issued') return h('span', { class: 'pill green' }, 'Validé');
    if (o.status === 'cancelled') return h('span', { class: 'pill red' }, 'Annulé');
    return h('span', { class: 'pill amber' }, 'Brouillon');
  }
  function field(label, node) { return h('label', { class: 'field' }, h('span', null, label), node); }

  function editor() {
    const w = ED.work, t = O.typeOf(w.type);
    const box = h('div', { class: 'ord-editor', 'data-ord': w.type });
    box.append(h('div', { class: 'row-actions no-print' }, h('button', { type: 'button', class: 'btn', onClick: function () { const cid = ED.work && ED.work.consultationId; state.orderOpen = null; ED.work = null; if (cid) A.returnToConsult(cid); else A.renderContent(); } }, 'Retour'), h('b', null, t.title + ' (brouillon)')));
    box.append(h('p', { class: 'hint' }, patientLine()));
    const costSlot = h('div', { class: 'ord-cost-slot' });
    const drawCost = function () { costSlot.textContent = ''; const n = estimateNode(w); if (n) costSlot.append(n); };
    if (w.type !== 'lettre') {
      const list = h('div', { class: 'ord-items' });
      function draw() {
        list.textContent = '';
        w.items.forEach(function (it, i) {
          const row = h('div', { class: 'ord-row' },
            h('input', { type: 'text', class: 'ord-label', value: it.label, placeholder: t.addLabel, onInput: function (e) { it.label = e.target.value; } }),
            w.type === 'kine' ? h('input', { type: 'number', min: '0', max: '200', class: 'ord-n', value: it.sessions == null ? '' : it.sessions, placeholder: 'Séances', onInput: function (e) { it.sessions = e.target.value; } }) : null,
            w.type === 'ide' ? h('input', { type: 'text', class: 'ord-n', value: it.frequency || '', placeholder: 'Fréquence', onInput: function (e) { it.frequency = e.target.value; } }) : null,
            w.type === 'ide' ? h('input', { type: 'text', class: 'ord-n', value: it.duration || '', placeholder: 'Durée', onInput: function (e) { it.duration = e.target.value; } }) : null,
            (w.type === 'kine' || w.type === 'ide') ? h('input', { type: 'text', class: 'ord-note', value: it.note || '', placeholder: 'Précisions', onInput: function (e) { it.note = e.target.value; } }) : null,
            h('button', { type: 'button', class: 'btn small', title: 'Retirer', onClick: function () { w.items.splice(i, 1); draw(); } }, '×'));
          list.append(row);
        });
        if (!w.items.length) list.append(h('p', { class: 'hint' }, 'Aucune ligne. Ajoutez-en une.'));
      }
      draw(); drawCost();
      box.append(list, h('button', { type: 'button', class: 'btn small', 'data-act': 'add-line', onClick: function () { w.items.push({ id: '', label: '', note: '', sessions: null, frequency: '', duration: '' }); draw(); } }, '+ Ajouter une ligne'));
      box.append(field('Renseignements cliniques', h('textarea', { rows: 3, onInput: function (e) { w.clinical = e.target.value; } }, w.clinical || '')));
      if (w.type === 'bio') box.append(h('div', { class: 'field' }, h('span', null, 'Prélèvement'), h('div', { class: 'chips' }, [['', 'Non précisé'], ['labo', 'IDE au laboratoire'], ['domicile', 'IDE à domicile']].map(function (u) {
        return h('label', { class: 'check' }, h('input', { type: 'radio', name: 'bio-site', checked: (w.site || '') === u[0], onChange: function () { w.site = u[0]; } }), ' ' + u[1]);
      }))));
      if (w.type === 'bio') box.append(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!w.fasting, onChange: function (e) { w.fasting = e.target.checked; } }), ' À jeun'));
      if (w.type !== 'lettre') box.append(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!w.ald, onChange: function (e) { w.ald = e.target.checked; } }), ' En rapport avec une ALD'));
      if (w.type === 'imagerie' || w.type === 'bio') box.append(field('Degré d\'urgence', h('select', { onChange: function (e) { w.urgency = e.target.value; } }, [['normal', 'Habituel'], ['rapide', 'Rapide'], ['urgent', 'Urgent']].map(function (u) { return h('option', { value: u[0], selected: w.urgency === u[0] }, u[1]); }))));
    } else {
      box.append(field('Spécialité', h('input', { type: 'text', value: w.specialty || '', onInput: function (e) { w.specialty = e.target.value; } })));
      box.append(field('Destinataire (facultatif)', h('input', { type: 'text', value: w.recipient || '', onInput: function (e) { w.recipient = e.target.value; } })));
      box.append(field('Question posée', h('input', { type: 'text', value: w.question || '', onInput: function (e) { w.question = e.target.value; } })));
      box.append(field('Degré d\'urgence', h('select', { onChange: function (e) { w.urgency = e.target.value; } }, [['normal', 'Habituel'], ['rapide', 'Rapide'], ['urgent', 'Urgent']].map(function (u) { return h('option', { value: u[0], selected: w.urgency === u[0] }, u[1]); }))));
      box.append(field('Renseignements cliniques', h('textarea', { rows: 3, onInput: function (e) { w.clinical = e.target.value; } }, w.clinical || '')));
      const ta = h('textarea', { rows: 16, class: 'ord-body', onInput: function (e) { w.body = e.target.value; } }, w.body || '');
      box.append(h('button', { type: 'button', class: 'btn small', 'data-act': 'regen', onClick: function () {
        w.body = O.letterBody(Object.assign({}, summaryFor(), { question: w.question, clinical: w.clinical, urgency: w.urgency }));
        ta.value = w.body;
      } }, 'Régénérer le texte depuis le dossier'), window.DMAI ? window.DMAI.draftButton('lettre à un spécialiste (' + (w.specialty || '') + ')',
        function () { return [w.question, w.clinical].filter(Boolean).join(' ; ') || 'Demande d\'avis'; },
        function (obj, corps) { w.body = corps; ta.value = corps; }) : null, field('Texte de la lettre', ta));
    }
    box.append(costSlot);
    function snapshot() { return Object.assign({}, w, { items: w.items.map(function (x) { return Object.assign({}, x); }) }); }
    box.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn', 'data-act': 'save', onClick: function () { run(async function () { const o = await api.orderSave(state.patient.id, snapshot()); upsert(o); ED.work = clone(o); w.id = o.id; notify('Brouillon enregistré.'); A.renderContent(); }); } }, 'Enregistrer le brouillon'),
      h('button', { type: 'button', class: 'btn primary', 'data-act': 'issue', onClick: function () {
        run(async function () {
          const saved = await api.orderSave(state.patient.id, snapshot());
          const o = await api.orderIssue(state.patient.id, saved.id);
          upsert(o); state.orderOpen = o.id; ED.work = null; notify('Document validé : ' + o.number + '.'); A.renderContent();
        });
      } }, 'Valider'),
      w.id ? h('button', { type: 'button', class: 'btn danger-outline', onClick: function () { run(async function () { await api.orderDelete(state.patient.id, w.id); const i = orders().findIndex(function (x) { return x.id === w.id; }); if (i >= 0) orders().splice(i, 1); state.orderOpen = null; ED.work = null; A.renderTabs(); A.renderContent(); }); } }, 'Supprimer le brouillon') : null));
    return box;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function viewer(o) {
    const wrap = h('div', { class: 'ord-viewer' });
    wrap.append(h('div', { class: 'row-actions no-print' },
      h('button', { type: 'button', class: 'btn', onClick: function () { const cid = ED.work && ED.work.consultationId; state.orderOpen = null; if (cid) A.returnToConsult(cid); else A.renderContent(); } }, ED.work && ED.work.consultationId ? 'Retour à la consultation' : 'Retour'),
      h('span', { class: 'spacer' }),
      h('button', { type: 'button', class: 'btn primary', 'data-act': 'print', onClick: function () { printOrder(o); } }, 'Imprimer'),
      h('button', { type: 'button', class: 'btn', onClick: function () {
        run(async function () { const d = await api.orderSave(state.patient.id, Object.assign({}, o, { id: '', date: L.todayISO() })); upsert(d); ED.work = clone(d); state.orderOpen = d.id; A.renderContent(); });
      } }, 'Dupliquer en brouillon'),
      o.status === 'issued' ? h('button', { type: 'button', class: 'btn danger-outline', onClick: function () {
        run(async function () {
          const reason = await A.askText('Annuler ' + o.number, 'Le document reste au dossier, marqué annulé. Motif requis.', 'Motif', { danger: true, okLabel: 'Annuler le document' });
          if (reason === null) return;
          upsert(await api.orderCancel(state.patient.id, o.id, reason)); A.renderContent();
        });
      } }, 'Annuler') : null));
    if (o.status === 'cancelled') wrap.append(h('div', { class: 'alert danger no-print' }, h('div', { class: 'a-title' }, 'Annulé le ' + A.fmtDate((o.cancelledAt || '').slice(0, 10))), h('div', { class: 'a-detail' }, o.cancelReason)));
    const en = estimateNode(o);
    if (en) wrap.append(en);
    const sh = sheetOf(o);
    sh.classList.add('show-preview');
    wrap.append(sh);
    return wrap;
  }

  /* ---------- Onglet ---------- */
  async function newOrder(type, consultId) {
    const ok = await ensureSaved();
    if (!ok) return;
    const w = { id: '', type: type, date: L.todayISO(), items: [], clinical: '', question: '', specialty: '', recipient: '', urgency: 'normal', body: '', consultationId: consultId || '' };
    if (type === 'lettre') w.body = O.letterBody(Object.assign({}, summaryFor(), { urgency: 'normal' }));
    else w.items.push({ id: '', label: '', note: '', sessions: null, frequency: '', duration: '' });
    ED.work = w; state.orderOpen = 'new'; state.orderType = type;
    A.goTab('orders'); A.renderContent();
  }
  A.actions.newOrder = newOrder;

  function tabOrders() {
    const p = state.patient;
    if (state.isNew || !p.id || state.dirty) {
      return h('div', null, h('p', { class: 'hint' }, 'Le dossier doit être enregistré avant de préparer des documents.'),
        h('button', { type: 'button', class: 'btn primary', onClick: function () { run(async function () { await A.savePatient(); }); } }, 'Enregistrer le dossier'));
    }
    if (state.orderOpen === 'new' && ED.work) return editor();
    if (state.orderOpen) {
      const o = orders().find(function (x) { return x.id === state.orderOpen; });
      if (o) {
        if (o.status === 'draft') { if (!ED.work || ED.work.id !== o.id) ED.work = clone(o); return editor(); }
        return viewer(o);
      }
      state.orderOpen = null;
    }
    const wrap = h('div', { class: 'ord-tab' });
    wrap.append(h('p', { class: 'hint' }, 'Les médicaments restent dans l\'onglet Ordonnances. Ici : biologie, imagerie, kinésithérapie, soins infirmiers, lettres aux spécialistes.'));
    wrap.append(h('div', { class: 'ord-new row-actions' }, O.TYPES.map(function (t) {
      return h('button', { type: 'button', class: 'btn small', 'data-new': t.id, onClick: function () { run(function () { return newOrder(t.id); }); } }, '+ ' + t.label);
    })));
    O.TYPES.forEach(function (t) {
      const list = orders().filter(function (o) { return o.type === t.id; }).sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''); });
      const sec = h('div', { class: 'ord-sec', 'data-type': t.id }, h('h4', null, t.label + ' (' + list.length + ')'));
      if (!list.length) sec.append(h('p', { class: 'hint' }, 'Aucun document.'));
      list.forEach(function (o) {
        const what = o.type === 'lettre' ? (o.specialty || 'Lettre') + (o.question ? ' · ' + o.question : '') : o.items.map(function (x) { return x.label; }).join(', ');
        sec.append(h('div', { class: 'ord-card', 'data-ord-id': o.id, onClick: function () { state.orderOpen = o.id; ED.work = o.status === 'draft' ? clone(o) : null; A.renderContent(); } },
          h('div', null, h('b', null, A.fmtDate(o.date)), ' ', statusChip(o), o.number ? h('span', { class: 'sub' }, ' ' + o.number) : null), h('div', { class: 'sub' }, what.slice(0, 220))));
      });
      wrap.append(sec);
    });
    return wrap;
  }
  A.registerTab('orders', tabOrders);
})();
