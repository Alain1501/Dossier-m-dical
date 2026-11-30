/* Consultations : chaque consultation forme une section complète (compte rendu, ordonnance, examens et lettres, bilans, constantes, suivi),
   la plus récente dépliée, les anciennes repliées, chacune avec sa couleur. */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A) return;
  const h = A.h, state = A.state, L = A.L;

  const SEC = { cr: 205, rx: 262, ex: 32, bio: 150, suivi: 340 };

  function rxLine(l) {
    if (l.kind === 'free') return [l.label, l.posoText, l.duration].filter(Boolean).join(' ');
    return [(l.drug && l.drug.name) || l.name || '', l.posoInput || l.posoText, l.instructions].filter(Boolean).join(' ');
  }
  function ordLabel(o) {
    if (o.type === 'lettre') return 'Lettre au spécialiste' + (o.specialty ? ', ' + o.specialty : '');
    const types = { bio: 'Biologie', imagerie: 'Imagerie', kine: 'Kinésithérapie', ide: 'Soins infirmiers' };
    return (types[o.type] || o.type) + ' : ' + (o.items || []).map(function (x) { return x.label; }).filter(Boolean).join(', ');
  }
  function section(kind, title, hue, nodes, action) {
    const box = h('section', { class: 'vs vs-' + kind, style: '--sh:' + hue },
      h('div', { class: 'vs-head' }, h('span', { class: 'vs-title' }, title), action || null));
    nodes.forEach(function (n) { if (n) box.append(n); });
    return box;
  }
  function field(label, val) {
    if (!val || !String(val).trim()) return null;
    return h('div', { class: 'vs-field' }, h('span', { class: 'vs-k' }, label), h('span', { class: 'vs-v' }, String(val)));
  }
  function examText(c) {
    const ex = c.exam || {};
    return ex.mode === 'appareils' ? ex.summary : ex.text;
  }

  function content(c, p) {
    const rxs = (p.prescriptions || []).filter(function (r) { return r.consultationId === c.id && r.status !== 'cancelled'; });
    const ords = (p.orders || []).filter(function (o) { return o.consultationId === c.id && o.status !== 'cancelled'; });
    const docs = (p.documents || []).filter(function (d) { return d.consultationId === c.id; });
    const ms = (p.measures || []).find(function (m) { return m.consultationId === c.id; });
    const cs = ms && A.measureLines ? A.measureLines(ms, p.identity) : [];
    const body = h('div', { class: 'vs-body' });

    body.append(section('cr', 'Compte rendu', SEC.cr, [
      field('Motif', c.reason), field('Histoire', c.history), field('Constantes', cs.join(', ')), field('Examen', examText(c)),
      field('Hypothèses', c.hypotheses), field('Diagnostic', c.diagnosis), field('Conduite à tenir', c.plan),
      (!c.reason && !c.history && !c.diagnosis && !c.plan && !examText(c)) ? h('p', { class: 'vs-empty' }, 'Compte rendu vide.') : null,
    ], h('span', { class: 'vs-actions' },
      h('button', { type: 'button', class: 'btn small', 'data-act': 'open-consult', onClick: function () { state.consultId = c.id; A.renderContent(); } }, 'Modifier'), ' ',
      h('button', { type: 'button', class: 'btn small danger-outline', 'data-act': 'delete-consult', onClick: function () { A.deleteConsultation(c); } }, 'Supprimer'))));

    if (rxs.length) {
      body.append(section('rx', 'Ordonnance', SEC.rx, rxs.map(function (r) {
        return h('div', { class: 'vs-block' },
          h('div', { class: 'vs-sub' }, (r.number || 'Brouillon') + ' · ' + A.fmtDate(r.date), h('button', { type: 'button', class: 'link', onClick: function () { state.rxOpen = r.id; A.goTab('prescriptions'); } }, 'Ouvrir')),
          h('ul', { class: 'vs-list' }, (r.lines || []).filter(function (l) { return rxLine(l).trim(); }).map(function (l) { return h('li', null, rxLine(l)); })));
      })));
    }
    if (ords.length) {
      body.append(section('ex', 'Examens, soins et lettres', SEC.ex, [h('ul', { class: 'vs-list' }, ords.map(function (o) {
        return h('li', null, ordLabel(o), o.status === 'draft' ? h('span', { class: 'vs-tag' }, 'brouillon') : null, ' ',
          h('button', { type: 'button', class: 'link', onClick: function () { state.orderOpen = o.id; A.goTab('orders'); } }, 'Ouvrir'));
      }))]));
    }
    if (docs.length) {
      body.append(section('bio', 'Bilans et documents', SEC.bio, [h('ul', { class: 'vs-list' }, docs.map(function (d) {
        return h('li', null, [d.kind, d.title, d.date ? A.fmtDate(d.date) : ''].filter(Boolean).join(' · '), d.conclusion ? h('div', { class: 'sub' }, d.conclusion) : null);
      }))], h('button', { type: 'button', class: 'link', onClick: function () { A.goTab('documents'); } }, 'Tous les documents')));
    }
    if (c.nextVisit || c.prescriptionNotes) {
      body.append(section('suivi', 'Suivi', SEC.suivi, [field('Prochain rendez-vous', c.nextVisit ? A.fmtDate(c.nextVisit) : ''), field('Prescrit', c.prescriptionNotes)]));
    }
    return body;
  }

  function counts(c, p) {
    const n = (p.prescriptions || []).filter(function (r) { return r.consultationId === c.id && r.status !== 'cancelled'; }).reduce(function (s, r) { return s + (r.lines || []).length; }, 0);
    const o = (p.orders || []).filter(function (x) { return x.consultationId === c.id && x.status !== 'cancelled'; }).length;
    const d = (p.documents || []).filter(function (x) { return x.consultationId === c.id; }).length;
    return [n ? n + (n > 1 ? ' médicaments' : ' médicament') : '', o ? o + (o > 1 ? ' examens ou lettres' : ' examen ou lettre') : '', d ? d + (d > 1 ? ' bilans' : ' bilan') : ''].filter(Boolean);
  }

  function orphans(p) {
    const ids = {};
    (p.consultations || []).forEach(function (c) { ids[c.id] = true; });
    const rxs = (p.prescriptions || []).filter(function (r) { return !ids[r.consultationId] && r.status !== 'cancelled'; });
    const ords = (p.orders || []).filter(function (o) { return !ids[o.consultationId] && o.status !== 'cancelled'; });
    return { rxs: rxs, ords: ords };
  }

  A.visitsView = function () {
    const p = state.patient;
    state.visitOpen = state.visitOpen || {};
    const wrap = h('div', { class: 'visits' });
    const asc = L.sortByDateDesc(p.consultations, 'date').slice().reverse();
    const hueOf = {};
    asc.forEach(function (c, i) { hueOf[c.id] = (i * 47 + 200) % 360; });
    const desc = asc.slice().reverse();
    const list = h('div', { class: 'consult-list visit-list' });

    const bar = h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn primary', onClick: A.newConsultation || function () {} }, '+ Nouvelle consultation'), h('span', { class: 'spacer' }),
      desc.length > 1 ? h('button', { type: 'button', class: 'btn small', 'data-act': 'expand-all', onClick: function () { desc.forEach(function (c) { state.visitOpen[c.id] = true; }); render(); } }, 'Tout déplier') : null,
      desc.length > 1 ? h('button', { type: 'button', class: 'btn small', 'data-act': 'collapse-all', onClick: function () { desc.forEach(function (c, i) { state.visitOpen[c.id] = i === 0; }); render(); } }, 'Tout replier') : null);
    wrap.append(bar, list);

    function render() {
      list.textContent = '';
      if (!desc.length) list.append(h('p', { class: 'empty' }, 'Aucune consultation enregistrée.'));
      desc.forEach(function (c, i) {
        if (state.visitOpen[c.id] === undefined) state.visitOpen[c.id] = i === 0;
        const open = !!state.visitOpen[c.id];
        const chips = counts(c, p);
        const head = h('button', { type: 'button', class: 'visit-head consult-item', 'data-id': c.id, 'aria-expanded': String(open),
          onClick: function () { state.visitOpen[c.id] = !state.visitOpen[c.id]; render(); } },
          h('span', { class: 'ci-date' }, A.fmtDate(c.date) + (c.time ? ' ' + c.time : '')),
          h('span', { class: 'ci-main' }, c.reason || 'Sans motif'),
          h('span', { class: 'ci-diag' }, c.diagnosis || ''),
          h('span', { class: 'visit-chips' }, chips.map(function (t) { return h('span', { class: 'vchip' }, t); })),
          h('span', { class: 'visit-caret', 'aria-hidden': 'true' }, open ? '▾' : '▸'));
        list.append(h('article', { class: 'visit' + (open ? ' open' : '') + (i === 0 ? ' latest' : ''), style: '--vh:' + hueOf[c.id] }, head, open ? content(c, p) : null));
      });
      const o = orphans(p);
      if (o.rxs.length || o.ords.length) {
        list.append(h('article', { class: 'visit open orphan', style: '--vh:215' },
          h('div', { class: 'visit-head' }, h('span', { class: 'ci-main' }, 'Hors consultation')),
          h('div', { class: 'vs-body' },
            o.rxs.length ? section('rx', 'Ordonnances', SEC.rx, o.rxs.map(function (r) { return h('div', { class: 'vs-block' }, h('div', { class: 'vs-sub' }, (r.number || 'Brouillon') + ' · ' + A.fmtDate(r.date), h('button', { type: 'button', class: 'link', onClick: function () { state.rxOpen = r.id; A.goTab('prescriptions'); } }, 'Ouvrir')), h('ul', { class: 'vs-list' }, (r.lines || []).filter(function (l) { return rxLine(l).trim(); }).map(function (l) { return h('li', null, rxLine(l)); }))); })) : null,
            o.ords.length ? section('ex', 'Examens, soins et lettres', SEC.ex, [h('ul', { class: 'vs-list' }, o.ords.map(function (x) { return h('li', null, ordLabel(x)); }))]) : null)));
      }
    }
    render();
    return wrap;
  };
})();
