/* Assistant IA local : relecture d'ordonnance, analyse de notes, brouillon de courrier. Tout est proposé, rien n'est appliqué sans validation. */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A || !A.api) return;
  const h = A.h, state = A.state, api = A.api;
  let statusCache = null, statusAt = 0;

  async function status() {
    if (statusCache && Date.now() - statusAt < 15000) return statusCache;
    try { statusCache = await api.llmStatus(); } catch (e) { statusCache = { engine: false, modelPresent: false }; }
    statusAt = Date.now();
    return statusCache;
  }
  async function ready() { const s = await status(); return !!(s && s.engine && s.modelPresent); }

  /* Résumé du dossier transmis au modèle (reste sur l'ordinateur). */
  function summary() {
    const p = state.patient || {};
    const id = p.identity || {};
    const lines = [];
    let ctx = null;
    try { ctx = window.DMCare.evaluate(p, { motif: '', today: A.L.todayISO() }).context; } catch (e) { ctx = null; }
    lines.push('Patient : ' + (id.sex || 'sexe non précisé') + (id.birthDate ? ', né(e) le ' + id.birthDate : '') + (ctx && ctx.weight && ctx.weight.value ? ', poids ' + ctx.weight.value + ' kg' : '') + (ctx && ctx.egfr && ctx.egfr.value ? ', DFG ' + Math.round(ctx.egfr.value) + ' mL/min' : ''));
    const atcd = (p.antecedents || []).filter(function (a) { return a.label; }).map(function (a) { return a.label; });
    lines.push('Antécédents : ' + (atcd.join(', ') || 'aucun renseigné'));
    const tr = (p.treatments || []).filter(function (t) { return !t.stopped && t.drug; }).map(function (t) { return [t.drug, t.dosage].filter(Boolean).join(' '); });
    lines.push('Traitements en cours : ' + (tr.join(', ') || 'aucun'));
    const al = ((p.allergies || {}).items || []).filter(function (a) { return a.substance; }).map(function (a) { return a.substance; });
    lines.push('Allergies : ' + (al.join(', ') || 'aucune connue'));
    return lines.join('\n');
  }

  function note(box, text, cls) { box.textContent = ''; box.append(h('p', { class: cls || 'hint' }, text)); }

  /* ---------- Exécution automatique : chaque bloc surveille ses données et relance l'IA quand elles changent ---------- */
  const TICK = window.__DM_TEST__ ? 40 : 1200;
  const cache = new Map();
  const ind = { running: 0, error: '' };
  let indEl = null, notReady = false;
  function paintIndicator() {
    if (!indEl) return;
    indEl.className = 'ai-ind' + (notReady || ind.error ? ' bad' : ind.running ? ' busy' : '');
    indEl.textContent = notReady ? 'IA locale : non installée (cliquer)' : ind.error ? 'IA locale : indisponible' : ind.running ? 'IA locale : analyse en cours...' : 'IA locale : active';
    indEl.title = ind.error || 'Analyse automatique de chaque étape. Cliquer pour tester.';
  }
  async function ensureIndicator() {
    if (indEl) return;
    indEl = h('div', { class: 'ai-ind', role: 'status', onClick: async function () {
      if (!(await ready())) { const b = document.querySelector('.topbar .btn:last-of-type'); const r = Array.from(document.querySelectorAll('.topbar .btn')).find(function (x) { return /Réglages/.test(x.textContent); }); if (r) r.click(); return; }
      ind.running++; paintIndicator();
      api.llmTest().then(function (r) { ind.error = r.ok ? '' : (r.error || 'Échec du test'); }, function (e) { ind.error = String(e && e.message || e); }).then(function () { ind.running--; paintIndicator(); });
    } });
    document.body.append(indEl); paintIndicator();
    ready().then(function (ok) { notReady = !ok; paintIndicator(); });
  }
  /* Appel avec cache et suivi d'état. */
  async function call(key, fn) {
    if (cache.has(key)) return cache.get(key);
    ind.running++; paintIndicator();
    try {
      const r = await fn();
      if (r && r.error) { ind.error = r.error; } else { ind.error = ''; cache.set(key, r); if (cache.size > 120) cache.delete(cache.keys().next().value); }
      return r;
    } finally { ind.running--; paintIndicator(); }
  }
  /* Relance run() quand la clé change et reste stable un cycle ; s'arrête quand l'élément quitte la page. */
  function watch(el, getKey, run) {
    let last = null, pending = null, seen = false, idle = 0;
    const timer = setInterval(function () {
      if (el.isConnected) seen = true;
      else if (seen || ++idle > 20) return clearInterval(timer);
      if (!el.isConnected) return;
      let k = '';
      try { k = getKey(); } catch (e) { return; }
      if (k === last) { pending = null; return; }
      if (pending !== k) { pending = k; return; }
      last = k; pending = null;
      ensureIndicator();
      ready().then(function (ok) { notReady = !ok; paintIndicator(); if (ok) return run(k); }).catch(function () {});
    }, TICK);
  }

  /* Relecture d'ordonnance : automatique à chaque modification des lignes. */
  function reviewBlock(getLines) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'review' });
    watch(out, function () { return JSON.stringify(getLines()); }, async function (k) {
      const lines = getLines();
      if (!lines.length) { out.textContent = ''; return; }
      const r = await call('rev|' + summary() + k, function () { return api.llmReview(summary(), lines); });
      if (!out.isConnected || r.error) return;
      out.textContent = '';
      if (!(r.remarques || []).length) return;
      out.append(h('h4', { class: 'sub' }, 'Remarques de l\'IA locale, à vérifier'));
      r.remarques.forEach(function (x) { out.append(h('div', { class: 'care-alert warning' }, h('b', null, lines[x.ligne] + ' (' + x.type + ') : '), x.message)); });
    });
    return out;
  }

  /* Brouillon de courrier : proposé automatiquement, inséré seulement sur validation. */
  function draftBlock(kind, getQuestion, apply) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'draft' });
    watch(out, function () { return kind + '|' + getQuestion(); }, async function (k) {
      const r = await call('dr|' + summary() + k, function () { return api.llmDraft(kind, summary(), getQuestion()); });
      if (!out.isConnected || r.error || !r.corps) return;
      out.textContent = '';
      out.append(h('h4', { class: 'sub' }, 'Brouillon proposé par l\'IA locale'), h('pre', { class: 'ai-draft' }, r.corps),
        h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn small', 'data-act': 'ai-insert', onClick: function () { apply(r.objet, r.corps); out.textContent = ''; } }, 'Insérer dans la lettre')));
    });
    return out;
  }

  /* Texte libre de la consultation : motifs, antécédents et signes de gravité repérés automatiquement. */
  function extractBlock(getText, onMotif, onAtcd) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'extract' });
    watch(out, function () { return (getText() || '').trim(); }, async function (t) {
      if (t.length < 15) { out.textContent = ''; return; }
      const known = window.DMAI.knownMotifs ? window.DMAI.knownMotifs() : [];
      const conds = Object.keys(window.DMCare._registry.CONDITIONS).map(function (k) { return window.DMCare._registry.CONDITIONS[k].label; });
      const r = await call('ex|' + t, function () { return api.llmExtract(t, known, conds); });
      if (!out.isConnected || r.error) return;
      out.textContent = '';
      if ((r.gravite || []).length) out.append(h('div', { class: 'care-alert danger' }, h('b', null, 'Signes de gravité cités : '), r.gravite.join(' ; ')));
      if ((r.symptomes || []).length) out.append(h('p', { class: 'hint' }, 'Symptômes repérés : ' + r.symptomes.join(', ')));
      (r.motifs || []).forEach(function (m) { out.append(h('button', { type: 'button', class: 'chip-btn', 'data-ai-motif': m, onClick: function () { onMotif(m); } }, 'Motif : ' + m)); });
      (r.antecedents || []).forEach(function (a) { out.append(h('button', { type: 'button', class: 'chip-btn', 'data-ai-atcd': a, onClick: function () { onAtcd(a); } }, 'Antécédent à ajouter : ' + a)); });
    });
    return out;
  }

  /* Avis d'ensemble sur la conduite proposée. */
  function superviseBlock(getMotif, getItems) {
    const out = h('div', { class: 'ai-out ai-supervise', 'data-ai': 'supervise' });
    watch(out, function () { return getMotif() + '|' + getItems().join('|'); }, async function () {
      const items = getItems(), motif = getMotif();
      if (!items.length) { out.textContent = ''; return; }
      const r = await call('sup|' + summary() + motif + items.join('|'), function () { return api.llmSupervise(summary(), motif, items); });
      if (!out.isConnected || r.error) return;
      out.textContent = '';
      const any = (r.remarques || []).length + (r.oublis || []).length + (r.questions || []).length;
      if (!any) return;
      out.append(h('h4', { class: 'sub' }, 'Avis de l\'IA locale (second regard, à valider)'));
      (r.remarques || []).forEach(function (x) { out.append(h('div', { class: 'care-alert warning' }, h('b', null, items[x.element].slice(0, 70) + ' : '), x.message)); });
      (r.oublis || []).forEach(function (x) { out.append(h('div', { class: 'care-alert info' }, h('b', null, 'À ne pas oublier : '), x)); });
      (r.questions || []).forEach(function (x) { out.append(h('div', { class: 'care-alert info' }, h('b', null, 'À demander : '), x)); });
    });
    return out;
  }

  /* Interprétation automatique d'un bilan. */
  function bioBlock(getRows) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'bio' });
    watch(out, function () { return JSON.stringify(getRows()); }, async function (k) {
      const rows = getRows();
      if (!rows.length) { out.textContent = ''; return; }
      const r = await call('bio|' + summary() + k, function () { return api.llmBioComment(summary(), rows); });
      if (!out.isConnected || r.error) return;
      out.textContent = '';
      if (r.synthese || (r.commentaires || []).length) out.append(h('h4', { class: 'sub' }, 'Interprétation de l\'IA locale, à vérifier'));
      if (r.synthese) out.append(h('p', null, r.synthese));
      (r.commentaires || []).forEach(function (x) { out.append(h('div', { class: 'care-alert info' }, h('b', null, rows[x.ligne].split(' ').slice(0, 3).join(' ') + ' : '), x.message)); });
    });
    return out;
  }

  /* Synthèse du dossier, rédigée automatiquement à l'ouverture du résumé. */
  function synthBlock() {
    const out = h('div', { class: 'ai-out', 'data-ai': 'synth' });
    watch(out, function () { return summary(); }, async function (k) {
      const r = await call('sy|' + k, function () { return api.llmDraft('synthèse médicale du dossier (commencer par la liste des antécédents)', k, 'Synthèse pour un confrère'); });
      if (!out.isConnected || r.error || !r.corps) return;
      out.textContent = '';
      out.append(h('h4', { class: 'sub' }, 'Synthèse rédigée par l\'IA locale, à relire'), h('pre', { class: 'ai-draft' }, r.corps));
    });
    return out;
  }


  /* Lecture de bilan par l'IA : lignes non reconnues par les règles, examinées automatiquement ; ajout sur validation. */
  function bioReadBlock(getLines, getCodes, onAdd) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'bioread' });
    watch(out, function () { return JSON.stringify(getLines()); }, async function (k) {
      const lines = getLines();
      if (!lines.length) { out.textContent = ''; return; }
      out.textContent = '';
      out.append(h('p', { class: 'hint' }, 'L\'IA locale lit les lignes non reconnues...'));
      const r = await call('br|' + k, function () { return api.llmBioRead(lines, getCodes()); });
      if (!out.isConnected) return;
      out.textContent = '';
      if (r.error || !(r.items || []).length) return;
      out.append(h('h4', { class: 'sub' }, 'Résultats lus par l\'IA locale (à vérifier avec le document)'));
      const list = h('ul', { class: 'ai-suggest' });
      r.items.forEach(function (x) {
        list.append(h('li', null, x.label + ' : ' + x.value + (x.unit ? ' ' + x.unit : '') + ' (ligne : ' + x.line + ') ',
          h('button', { type: 'button', class: 'btn small', 'data-ai-bio': x.code, onClick: function () { onAdd(x); } }, 'Ajouter')));
      });
      out.append(list, h('button', { type: 'button', class: 'btn small', 'data-act': 'ai-bio-all', onClick: function () { r.items.forEach(onAdd); } }, 'Tout ajouter'));
    });
    return out;
  }

  /* Compte rendu : conclusion et antécédents proposés automatiquement. */
  function docBlock(getText, getKnown, onConclusion, onAtcd) {
    const out = h('div', { class: 'ai-out', 'data-ai': 'doc' });
    watch(out, function () { return (getText() || '').slice(0, 200) + (getText() || '').length; }, async function () {
      const t = getText() || '';
      const conds = Object.keys(window.DMCare._registry.CONDITIONS).map(function (k) { return window.DMCare._registry.CONDITIONS[k].label; });
      const r = await call('dc|' + t.length + t.slice(0, 300), function () { return api.llmDocRead(t, conds); });
      if (!out.isConnected || r.error) return;
      out.textContent = '';
      if (r.conclusion) out.append(h('div', { class: 'care-alert info' }, h('b', null, 'Conclusion proposée par l\'IA locale : '), r.conclusion,
        h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn small', 'data-act': 'ai-concl', onClick: function () { onConclusion(r.conclusion); } }, 'Utiliser comme conclusion'))));
      (r.antecedents || []).filter(function (a) { return getKnown().indexOf(a) < 0; }).forEach(function (a) { out.append(h('button', { type: 'button', class: 'chip-btn', 'data-ai-atcd': a, onClick: function () { onAtcd(a); } }, 'Antécédent évoqué : ' + a)); });
    });
    return out;
  }

  window.DMAI = { bioReadBlock: bioReadBlock, docBlock: docBlock, status: status, ready: ready, summary: summary, reviewBlock: reviewBlock, draftBlock: draftBlock, draftButton: draftBlock, extractBlock: extractBlock, superviseBlock: superviseBlock, bioBlock: bioBlock, synthBlock: synthBlock, ensureIndicator: ensureIndicator, knownMotifs: null };
  setTimeout(function () { ensureIndicator().catch(function () {}); }, 1500);
})();
