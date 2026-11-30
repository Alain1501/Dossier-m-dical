/* Onglet Biologie : lecture des comptes rendus (PDF, photos), vérification par le médecin, derniers résultats et courbes. */
(function () {
  'use strict';

  const A = window.DMApp;
  const D = window.DMBioDict;
  if (!A || !D) return;
  const h = A.h, run = A.run, notify = A.notify, state = A.state, api = A.api, L = A.L;

  const NS = 'http://www.w3.org/2000/svg';
  function sv(name, attrs, text) {
    const e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  let draft = null;       // brouillon en cours de vérification
  let busy = '';          // message de lecture en cours
  let draftPid = null;
  let curveCode = null;   // analyse dont on affiche la courbe

  function monthsAgo(iso) {
    if (!iso) return null;
    const a = new Date(iso + 'T00:00:00'), b = new Date();
    return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) - (b.getDate() < a.getDate() ? 1 : 0);
  }
  function ago(iso) {
    const m = monthsAgo(iso);
    if (m == null) return '';
    if (m < 1) return "il y a moins d'un mois";
    if (m < 24) return 'il y a ' + m + ' mois';
    return 'il y a ' + Math.floor(m / 12) + ' ans';
  }
  const FLAG = { high: '↑', low: '↓', abnormal: 'anormal', normal: '', '': '' };

  function fmtVal(r) {
    if (r.qual) return r.qual;
    if (r.value == null) return '';
    return String(Math.round(r.value * 1000) / 1000).replace('.', ',');
  }

  /* Dernier résultat de chaque analyse, avec l'historique. */
  function series(p) {
    const by = {};
    (p.biology || []).forEach(function (rep) {
      (rep.results || []).forEach(function (r) {
        (by[r.code + '|' + (r.code === 'autre' ? r.label : '')] = by[r.code + '|' + (r.code === 'autre' ? r.label : '')] || []).push(Object.assign({ date: rep.date, reportId: rep.id }, r));
      });
    });
    return Object.keys(by).map(function (k) {
      const pts = by[k].sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      return { key: k, code: pts[0].code, label: pts[0].label, group: pts[0].group, points: pts, last: pts[pts.length - 1] };
    });
  }

  function chart(s) {
    const pts = s.points.filter(function (q) { return q.value != null; });
    if (pts.length < 2) return h('p', { class: 'hint' }, 'Au moins deux résultats sont nécessaires pour tracer la courbe.');
    const W = 520, H = 230, ml = 46, mr = 14, mt = 26, mb = 38;
    const t = pts.map(function (q) { return new Date(q.date + 'T00:00:00').getTime(); });
    const ys = pts.map(function (q) { return q.value; });
    let x0 = Math.min.apply(null, t), x1 = Math.max.apply(null, t);
    let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const last = pts[pts.length - 1];
    if (last.refLow != null) y0 = Math.min(y0, last.refLow);
    if (last.refHigh != null) y1 = Math.max(y1, last.refHigh);
    if (x1 === x0) x1 += 86400000;
    const pad = (y1 - y0) * 0.12 || 1;
    y0 -= pad; y1 += pad;
    const sx = function (x) { return ml + ((x - x0) / (x1 - x0)) * (W - ml - mr); };
    const sy = function (y) { return H - mb - ((y - y0) / (y1 - y0)) * (H - mt - mb); };
    const svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img', 'aria-label': 'Évolution : ' + s.label });
    svg.append(sv('text', { x: ml, y: 16, class: 'chart-title' }, s.label));
    if (last.refLow != null && last.refHigh != null) {
      svg.append(sv('rect', { x: ml, y: sy(last.refHigh), width: W - ml - mr, height: Math.max(0, sy(last.refLow) - sy(last.refHigh)), class: 'ref-band' }));
    }
    for (let i = 0; i <= 4; i++) {
      const yv = y0 + ((y1 - y0) * i) / 4;
      svg.append(sv('line', { x1: ml, x2: W - mr, y1: sy(yv), y2: sy(yv), class: 'grid-line' }),
        sv('text', { x: ml - 6, y: sy(yv) + 4, class: 'axis', 'text-anchor': 'end' }, String(Math.round(yv * 100) / 100)));
    }
    [x0, (x0 + x1) / 2, x1].forEach(function (xv) {
      const d = new Date(xv);
      svg.append(sv('text', { x: sx(xv), y: H - mb + 16, class: 'axis', 'text-anchor': 'middle' }, A.fmtDate(d.toISOString().slice(0, 10))));
    });
    svg.append(sv('polyline', { points: pts.map(function (q, i) { return sx(t[i]) + ',' + sy(q.value); }).join(' '), class: 'line' }));
    pts.forEach(function (q, i) {
      svg.append(sv('circle', { cx: sx(t[i]), cy: sy(q.value), r: 3.5, class: 'dot' }, null));
      svg.lastChild.append(sv('title', {}, A.fmtDate(q.date) + ' : ' + fmtVal(q)));
    });
    return svg;
  }

  /* ---------- Vérification d'un brouillon ---------- */
  const analyteOptions = D.LIST.map(function (a) { return a.code; });

  function qualList() {
    if (document.getElementById('bio-qual-list')) return;
    const dl = document.createElement('datalist');
    dl.id = 'bio-qual-list';
    ['Positif', 'Négatif', 'Douteux', 'Non réactif', 'Réactif', 'Non détecté', 'Détecté', 'Indétectable', 'Positif 1/80', 'Positif 1/320', '< 5', '> 100'].forEach(function (v) { const o = document.createElement('option'); o.value = v; dl.append(o); });
    document.body.append(dl);
  }

  function rowEditor(r, onRemove) {
    qualList();
    const tr = h('tr', { class: 'bio-row' + (r.approx || r.unknown || r.unitWarning || r.suspect || r.corrected ? ' check' : '') + (r.flag === 'high' || r.flag === 'low' || r.flag === 'abnormal' ? ' abn' : '') });
    const val = h('input', { type: 'text', class: 'bio-val', placeholder: 'chiffre, positif, négatif, 1/320', list: 'bio-qual-list', value: r.qual ? r.qual : (r.value == null ? '' : String(r.value).replace('.', ',')), 'aria-label': 'Valeur : ' + r.label });
    val.addEventListener('input', function () {
      const t = val.value.trim();
      if (t && !/^\d+([.,]\d+)?$/.test(t)) { r.qual = t; r.value = null; }
      else { r.qual = ''; const n = parseFloat(t.replace(',', '.')); r.value = isFinite(n) ? n : null; }
      r.approx = false; r.suspect = ''; r.corrected = '';
    });
    const unit = h('input', { type: 'text', class: 'bio-unit', value: r.unit || '', 'aria-label': 'Unité : ' + r.label });
    unit.addEventListener('input', function () { r.unit = unit.value; });
    const lo = h('input', { type: 'text', inputmode: 'decimal', class: 'bio-ref', value: r.refLow == null ? '' : String(r.refLow).replace('.', ','), 'aria-label': 'Borne basse' });
    const hi = h('input', { type: 'text', inputmode: 'decimal', class: 'bio-ref', value: r.refHigh == null ? '' : String(r.refHigh).replace('.', ','), 'aria-label': 'Borne haute' });
    function num(v) { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; }
    lo.addEventListener('input', function () { r.refLow = num(lo.value); r.refSource = 'document'; });
    hi.addEventListener('input', function () { r.refHigh = num(hi.value); r.refSource = 'document'; });
    tr.append(
      h('td', { class: 'bio-name' }, r.label, r.unknown ? h('span', { class: 'badge warn' }, 'analyse hors liste') : null, r.approx ? h('span', { class: 'badge warn' }, 'à vérifier') : null, r.unitWarning ? h('span', { class: 'badge warn' }, 'unité non reconnue') : null, r.converted ? h('span', { class: 'badge' }, 'converti') : null, r.corrected ? h('span', { class: 'badge warn', title: r.corrected }, 'corrigé, à vérifier') : null, r.suspect ? h('span', { class: 'badge warn', title: r.suspect }, 'improbable') : null,
        r.corrected || r.suspect ? h('div', { class: 'bio-src' }, r.corrected || r.suspect) : null,
        r.raw ? h('div', { class: 'bio-src', title: 'Ligne lue dans le document' }, r.raw.trim()) : null),
      h('td', null, val), h('td', null, unit), h('td', null, lo, ' à ', hi, r.refSource === 'usuelle' ? h('div', { class: 'bio-src', title: 'Valeur usuelle de l\'adulte, absente du document : à valider' }, 'usuelle, hors document') : null),
      h('td', null, h('button', { type: 'button', class: 'link danger', 'aria-label': 'Retirer ' + r.label, onClick: onRemove }, 'Retirer')));
    return tr;
  }

  function draftPanel() {
    const d = draft;
    const wrap = h('div', { class: 'bio-draft' });
    wrap.append(h('h3', null, 'Vérification du bilan' + (d.fileName ? ' : ' + d.fileName : '')));
    if (d.method === 'ocr') wrap.append(h('p', { class: 'form-error' }, 'Document numérisé (OCR) : vérifier chaque valeur.'));
    (d.warnings || []).forEach(function (w) { wrap.append(h('p', { class: /ATTENTION|nom du patient/i.test(w) ? 'form-error' : 'hint' }, w)); });
    const date = h('input', { type: 'date', value: d.date || '', 'aria-label': 'Date du prélèvement' });
    date.addEventListener('input', function () { d.date = date.value; });
    const lab = h('input', { type: 'text', value: d.lab || '', 'aria-label': 'Laboratoire' });
    lab.addEventListener('input', function () { d.lab = lab.value; });
    wrap.append(h('div', { class: 'grid' },
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Date du prélèvement'), date),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Laboratoire'), lab)));
    const tbody = h('tbody', null);
    function paint() {
      tbody.textContent = '';
      d.results.forEach(function (r, i) {
        tbody.append(rowEditor(r, function () { d.results.splice(i, 1); paint(); }));
      });
    }
    paint();
    wrap.append(h('table', { class: 'tbl bio-tbl' },
      h('thead', null, h('tr', null, ['Analyse', 'Valeur', 'Unité', 'Référence', ''].map(function (t) { return h('th', null, t); }))), tbody));
    const sel = h('select', { 'aria-label': 'Ajouter une analyse' }, h('option', { value: '' }, 'Ajouter une analyse manquante...'),
      D.LIST.map(function (a) { return h('option', { value: a.code }, a.label); }));
    sel.addEventListener('change', function () {
      const a = D.byCode[sel.value];
      if (!a) return;
      d.results.push({ code: a.code, label: a.label, group: a.group, value: null, unit: a.unit || '', qual: '', refLow: null, refHigh: null, flag: '' });
      sel.value = ''; paint();
    });
    wrap.append(h('div', { class: 'row-actions' }, sel,
      h('button', { type: 'button', class: 'btn', onClick: function () {
        const name = window.prompt ? window.prompt('Nom de l\'analyse à ajouter') : '';
        if (!name || !name.trim()) return;
        d.results.push({ code: 'x:' + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: name.trim().slice(0, 120), group: 'Autres', unknown: true, value: null, unit: '', qual: '', refLow: null, refHigh: null, flag: '' });
        paint();
      } }, 'Ajouter une analyse hors liste')));
    if ((d.unparsed || []).length) {
      const box = h('div', { class: 'bio-unparsed' }, h('h4', null, 'Lignes du document non reconnues (' + d.unparsed.length + ')'),
        h('p', { class: 'hint' }, 'Ces lignes contiennent un chiffre mais n\'ont pas été rattachées à une analyse.'),
        h('ul', null, d.unparsed.map(function (t) { return h('li', null, t); })));
      if (window.DMAI) box.append(window.DMAI.bioReadBlock(function () { return d.unparsed || []; },
        function () { return d.results.map(function (r) { return r.code; }); },
        function (x) {
          if (d.results.some(function (r) { return r.code === x.code; })) return;
          d.results.push({ code: x.code, label: x.label, group: x.group || 'Autres', value: x.value, unit: x.unit || '', qual: '', refLow: null, refHigh: null, flag: '', raw: x.line });
          paint();
        }));
      wrap.append(box);
    }
    if (window.DMAI) wrap.append(window.DMAI.bioBlock(function () {
      return d.results.filter(function (r) { return r.value != null && isFinite(r.value); }).map(function (r) { return r.label + ' ' + r.value + (r.unit ? ' ' + r.unit : '') + (r.flag ? ' (' + r.flag + ')' : '') + (r.refText ? ' [réf ' + r.refText + ']' : ''); });
    }));
    wrap.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn primary', onClick: function () {
        run(async function () {
          const empty = d.results.filter(function (r) { return !r.qual && (r.value == null || !isFinite(r.value)); });
          if (empty.length) throw new Error('Valeur manquante pour : ' + empty.map(function (r) { return r.label; }).join(', ') + '. Saisissez la valeur ou retirez la ligne.');
          const saved = await api.bioSave(state.patient.id, { id: d.id, docId: d.docId, date: d.date, lab: d.lab, method: d.method || 'manuel', results: d.results });
          state.patient.biology = state.patient.biology || [];
          const i = state.patient.biology.findIndex(function (x) { return x.id === saved.id; });
          if (i >= 0) state.patient.biology[i] = saved; else state.patient.biology.push(saved);
          notify('Bilan enregistré (' + saved.results.length + ' résultats).');
          draft = (state.bioQueue && state.bioQueue.shift()) || null; A.renderContent();
        });
      } }, 'Valider et enregistrer le bilan'),
      h('button', { type: 'button', class: 'btn', onClick: function () { draft = (state.bioQueue && state.bioQueue.shift()) || null; A.renderContent(); } }, 'Annuler')));
    return wrap;
  }

  /* ---------- Onglet ---------- */
  async function readDoc(docId) {
    busy = 'Lecture en cours...';
    A.renderContent();
    try {
      draft = await api.bioRead(state.patient.id, docId);
    } finally { busy = ''; }
    A.renderContent();
  }

  async function importFiles() {
    if (state.isNew || !state.patient.id) {
      const ok = await A.savePatient();
      if (!ok) return;
    }
    busy = 'Lecture en cours...';
    A.renderContent();
    let drafts = [];
    try { drafts = await api.bioPickAndRead(state.patient.id); } finally { busy = ''; }
    // Les documents ont été ajoutés au dossier côté serveur : on rafraîchit la liste locale.
    if (drafts.length) {
      const fresh = await api.patientsGet(state.patient.id);
      state.patient.documents = fresh.documents;
    }
    const errs = drafts.filter(function (x) { return x.error; });
    errs.forEach(function (x) { notify(x.fileName + ' : ' + x.error, true); });
    const ok = drafts.filter(function (x) { return !x.error; });
    if (ok.length) {
      draft = ok[0];
      state.bioQueue = ok.slice(1);
      if (ok.length > 1) notify(ok.length + ' documents lus. Vérifiez-les un par un.');
    }
    A.renderContent();
  }


  /* ---------- Tableau chronologique : analyses en lignes, dates en colonnes ---------- */
  const view = { group: '', text: '', since: 0, collapsed: {} };

  function matrix(p, ser) {
    const box = h('div', { class: 'bio-matrix' });
    function sinceISO() {
      if (!view.since) return '';
      const d = new Date(); d.setMonth(d.getMonth() - view.since);
      return d.toISOString().slice(0, 10);
    }
    function paint() {
      box.textContent = '';
      const groups = {};
      ser.forEach(function (s) { (groups[s.group || 'Autres'] = groups[s.group || 'Autres'] || []).push(s); });
      const names = Object.keys(groups);
      const gsel = h('select', { 'aria-label': "Groupe d'analyses" }, h('option', { value: '' }, 'Tous les groupes'), names.map(function (g) { return h('option', { value: g, selected: view.group === g }, g); }));
      gsel.addEventListener('change', function () { view.group = gsel.value; paint(); });
      const txt = h('input', { type: 'search', placeholder: 'Rechercher une analyse', value: view.text, 'aria-label': 'Rechercher une analyse' });
      txt.addEventListener('input', function () { view.text = txt.value; paintTable(); });
      const per = h('div', { class: 'bio-periods' }, [['Tout', 0], ['Dernier mois', 1], ['3 derniers mois', 3], ['6 derniers mois', 6], ['Dernière année', 12]].map(function (q) {
        return h('button', { type: 'button', class: 'btn small' + (view.since === q[1] ? ' on' : ''), onClick: function () { view.since = q[1]; paint(); } }, q[0]);
      }));
      box.append(h('div', { class: 'bio-filters' }, gsel, txt, per));
      const host = h('div', { class: 'bio-matrix-scroll' });
      const curve = h('div', { class: 'bio-curve' });
      box.append(host, curve);

      function paintCurve() {
        curve.textContent = '';
        const s = ser.find(function (x) { return x.key === curveCode; });
        if (!s) return;
        curve.append(h('div', { class: 'bio-curve-head' }, h('h4', null, s.label + (s.last.unit ? ' (' + s.last.unit + ')' : '')),
          h('button', { type: 'button', class: 'link', onClick: function () { curveCode = null; paintCurve(); paintTable(); } }, 'Fermer la courbe')), chart(s));
      }

      function paintTable() {
        host.textContent = '';
        const since = sinceISO();
        const reps = (p.biology || []).filter(function (r) { return !since || r.date >= since; }).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
        if (!reps.length) { host.append(h('p', { class: 'empty' }, 'Aucun bilan sur cette période.')); return; }
        const q = A.L.normalizeText(view.text || '');
        const head = h('tr', null, h('th', { class: 'c-name' }, 'Analyse'), h('th', { class: 'c-unit' }, 'Unité'), h('th', { class: 'c-ref' }, 'Normales'),
          reps.map(function (r, i) { return h('th', { class: 'c-date' + (i === reps.length - 1 ? ' last' : ''), title: r.lab || '' }, A.fmtDate(r.date), r.method === 'ocr' ? h('span', { class: 'bio-ocr', title: 'Lu par reconnaissance de caractères' }, 'OCR') : null); }));
        const tb = h('tbody', null);
        names.forEach(function (g) {
          if (view.group && view.group !== g) return;
          const rows = groups[g].filter(function (s) { return !q || A.L.normalizeText(s.label).indexOf(q) >= 0; });
          if (!rows.length) return;
          const closed = !!view.collapsed[g];
          tb.append(h('tr', { class: 'grp' }, h('td', { colspan: 3 + reps.length },
            h('button', { type: 'button', class: 'grp-btn', 'aria-expanded': String(!closed), onClick: function () { view.collapsed[g] = !closed; paintTable(); } },
              (closed ? '＋ ' : '－ ') + g + ' (' + rows.length + ' analyse' + (rows.length > 1 ? 's' : '') + ')'))));
          if (closed) return;
          rows.forEach(function (s) {
            const l = s.last;
            const ref = l.refLow != null && l.refHigh != null ? String(l.refLow).replace('.', ',') + ' - ' + String(l.refHigh).replace('.', ',') : l.refHigh != null ? '< ' + String(l.refHigh).replace('.', ',') : l.refLow != null ? '> ' + String(l.refLow).replace('.', ',') : '';
            const tr = h('tr', { class: 'bio-r' + (curveCode === s.key ? ' sel' : ''), 'data-code': s.code });
            const canChart = s.points.filter(function (x) { return x.value != null; }).length > 1;
            tr.append(h('td', { class: 'c-name' }, s.label, canChart ? h('button', { type: 'button', class: 'curve-btn', title: 'Voir la courbe', 'aria-label': 'Courbe : ' + s.label, onClick: function () { curveCode = curveCode === s.key ? null : s.key; paintCurve(); paintTable(); } }, '📈') : null),
              h('td', { class: 'c-unit' }, l.unit || ''), h('td', { class: 'c-ref', title: l.refSource === 'usuelle' ? 'Valeur usuelle de l\'adulte, absente du document : à valider' : '' }, ref, l.refSource === 'usuelle' ? h('sup', null, ' u') : null));
            reps.forEach(function (rep, i) {
              const pt = s.points.find(function (x) { return x.reportId === rep.id; });
              if (!pt) { tr.append(h('td', { class: 'c-val empty' + (i === reps.length - 1 ? ' last' : '') })); return; }
              const abn = pt.flag === 'high' || pt.flag === 'low' || pt.flag === 'abnormal';
              tr.append(h('td', { class: 'c-val' + (abn ? ' abn' : '') + (pt.flag === 'high' ? ' hi' : pt.flag === 'low' ? ' lo' : '') + (i === reps.length - 1 ? ' last' : ''), title: pt.raw || '' },
                fmtVal(pt), FLAG[pt.flag] && pt.flag !== 'abnormal' ? h('span', { class: 'arrow', 'aria-label': pt.flag === 'high' ? 'au-dessus de la normale' : 'au-dessous de la normale' }, FLAG[pt.flag]) : null));
            });
            tb.append(tr);
          });
        });
        host.append(h('table', { class: 'tbl bio-grid' }, h('thead', null, head), tb));
        const sc = host; if (sc.scrollWidth > sc.clientWidth) sc.scrollLeft = sc.scrollWidth;
      }
      if (!curveCode && view.autoPid !== p.id) {
        view.autoPid = p.id;
        const cand = ser.filter(function (x) { return x.points.filter(function (q) { return q.value != null; }).length > 1; });
        const abn = cand.filter(function (x) { const f = x.last && x.last.flag; return f === 'high' || f === 'low' || f === 'abnormal'; });
        const pick = (abn[0] || null);
        if (pick) curveCode = pick.key;
      }
      paintTable(); paintCurve();
    }
    paint();
    return box;
  }

  function tabBiology() {
    const p = state.patient;
    const wrap = h('div', { class: 'bio' });
    if (!draft) draftPid = null;
    if (draft && draftPid && draftPid !== p.id) { draft = null; state.bioQueue = []; }
    if (busy) { wrap.append(h('p', { class: 'hint', role: 'status' }, busy)); return wrap; }
    if (draft) { draftPid = p.id; return draftPanel(); }

    wrap.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn primary', onClick: function () { run(importFiles); } }, 'Importer des bilans (PDF ou photos)'),
      h('button', { type: 'button', class: 'btn', onClick: function () {
        draft = { date: L.todayISO(), lab: '', method: 'manuel', results: [], warnings: [] }; A.renderContent();
      } }, 'Saisir un bilan à la main')));
    wrap.append(h('p', { class: 'hint' }, 'PDF et photos lus sur cet ordinateur. Rien n\'est enregistré avant validation.'));

    // Documents « Bilan biologique » déjà dans le dossier mais pas encore lus
    const readIds = {};
    (p.biology || []).forEach(function (r) { if (r.docId) readIds[r.docId] = true; });
    const pending = (p.documents || []).filter(function (d) { return d.kind === 'Bilan biologique' && !readIds[d.id] && /\.(pdf|png|jpe?g|tiff?)$/i.test(d.fileName || ''); });
    if (pending.length) {
      wrap.append(h('h3', null, 'Documents à lire'));
      pending.forEach(function (d) {
        wrap.append(h('div', { class: 'li-line' },
          h('span', null, [d.title || d.fileName, A.fmtDate(d.date)].filter(Boolean).join(' · ')),
          h('button', { type: 'button', class: 'btn small', onClick: function () { run(function () { return readDoc(d.id); }); } }, 'Lire ce bilan')));
      });
    }

    const ser = series(p);
    if (!ser.length) {
      wrap.append(h('p', { class: 'empty' }, 'Aucun résultat de biologie enregistré.'));
    } else {
      wrap.append(matrix(p, ser));

      wrap.append(h('h3', null, 'Bilans enregistrés'));
      (p.biology || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (rep) {
        wrap.append(h('div', { class: 'li-line' },
          h('span', null, [A.fmtDate(rep.date), rep.lab, rep.results.length + ' résultats', rep.method === 'ocr' ? 'lu par OCR' : ''].filter(Boolean).join(' · ')),
          h('button', { type: 'button', class: 'link', onClick: function () { draft = JSON.parse(JSON.stringify(Object.assign({ warnings: [] }, rep))); A.renderContent(); } }, 'Modifier'),
          h('button', { type: 'button', class: 'link danger', onClick: function () {
            if (!window.confirm('Supprimer ce bilan du dossier ? Le document d\'origine est conservé.')) return;
            run(async function () {
              await api.bioDelete(p.id, rep.id);
              p.biology = p.biology.filter(function (x) { return x.id !== rep.id; });
              A.renderContent();
            });
          } }, 'Supprimer')));
      });
    }
    return wrap;
  }

  A.registerTab('biology', tabBiology);
  A.bio = { series: series, ago: ago, fmtVal: fmtVal, edit: function (d) { draft = d; draftPid = state.patient.id; A.goTab('biology'); } };
})();
