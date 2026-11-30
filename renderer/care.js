/* Conduite à tenir : propose les étapes de la consultation et les alertes selon le motif, les antécédents, les traitements et la biologie. */
(function () {
  'use strict';
  const A = window.DMApp;
  const C = window.DMCare;
  if (!A || !C) return;
  const h = A.h, state = A.state, L = A.L;

  const SEV_LABEL = { danger: 'Alerte', warning: 'Attention', info: 'À noter' };
  const TARGET = { interrogatoire: 'plan', examen: 'plan', conseils: 'plan', orientation: 'plan', examens: 'prescriptionNotes', traitement: 'prescriptionNotes', suivi: 'followUpNotes' };
  const TARGET_HEAD = { plan: 'À faire en consultation', prescriptionNotes: 'Examens et traitements', followUpNotes: 'Suivi' };

  const CALLED = {};

  let knownCache = null;
  /* Motifs que le logiciel sait traiter : seuls ceux qui, saisis tels quels, déclenchent bien leur conduite sont proposés à l'IA. */
  function knownMotifs() {
    if (knownCache) return knownCache;
    const base = { identity: { birthDate: '1980-01-01', sex: 'Masculin' }, antecedents: [], treatments: [], allergies: { items: [] }, biology: [], measures: [], documents: [], admin: { ald: [] }, consultations: [], prescriptions: [], orders: [] };
    const out = [];
    try {
      C._registry.SITUATIONS.forEach(function (s) {
        if (!s.label) return;
        const r = C.evaluate(base, { motif: s.label, today: L.todayISO() });
        if (r.situations.some(function (x) { return x.id === s.id; })) out.push(s.label);
      });
    } catch (e) { /* sans liste, l'IA reste muette */ }
    knownCache = out;
    return out;
  }
  if (window.DMAI) window.DMAI.knownMotifs = function () { return knownMotifs(); };
  function evaluate(motif) {
    try { return C.evaluate(state.patient, { motif: motif || '', today: L.todayISO() }); }
    catch (e) { return { alerts: [], due: [], steps: [], infos: [], situations: [], unknownDrugs: [], error: String(e.message || e) }; }
  }

  function libLink(it) {
    if (!it.lib || !A.actions.libraryPage) return null;
    return h('button', { type: 'button', class: 'link', title: 'Ouvrir la fiche source', onClick: function () { A.run(function () { return (A.actions.libraryPopup || A.actions.libraryPage)(it.lib); }); } }, it.libLabel || 'Fiche source');
  }

  function alertNode(it) {
    return h('div', { class: 'care-alert ' + it.severity, 'data-sev': it.severity },
      h('b', null, SEV_LABEL[it.severity] + ' : ' + it.title),
      it.detail ? h('div', { class: 'care-detail' }, it.detail) : null,
      h('div', { class: 'care-meta' }, it.because ? 'Parce que : ' + it.because + ' ' : '', libLink(it)));
  }

  /* Texte ajouté aux champs de la consultation */
  function lineOf(it) { return it.title + (it.detail && it.phase !== 'examens' ? ' : ' + it.detail : ''); }

  function applyTo(c, picked) {
    const by = { plan: [], prescriptionNotes: [], followUpNotes: [] };
    picked.forEach(function (it) { by[TARGET[it.phase] || 'plan'].push(it); });
    let added = 0;
    Object.keys(by).forEach(function (field) {
      const cur = String(c[field] || '');
      const lines = by[field].map(lineOf).filter(function (t) { return cur.indexOf(t) < 0; });
      if (!lines.length) return;
      added += lines.length;
      c[field] = (cur ? cur.replace(/\s+$/, '') + '\n' : '') + (cur.indexOf(TARGET_HEAD[field]) < 0 && field !== 'followUpNotes' ? TARGET_HEAD[field] + '\n' : '') + lines.map(function (t) { return '- ' + t; }).join('\n');
    });
    return added;
  }

  function examsOf(items) {
    const out = [];
    items.forEach(function (it) { (it.exam || []).forEach(function (e) { if (e && out.indexOf(e) < 0) out.push(e); }); });
    return out;
  }

  /* Le score calculé est consigné dans l'examen clinique (une ligne par score, mise à jour sans doublon) */
  function writeScore(c, sc, res) {
    if (!c) return;
    c.exam = c.exam || { mode: 'libre', text: '', systems: {}, summary: '' };
    const ex = c.exam, key = (ex.mode === 'appareils') ? 'summary' : 'text';
    const tag = 'Score ' + String(sc.label).split(' (')[0];
    const line = tag + ', total ' + String(res.total).replace('.', ',') + (res.text ? ', ' + String(res.text).replace(/[:;]/g, ',').replace(/\s*—\s*/g, ', ') : '') + '.';
    const lines = String(ex[key] || '').split('\n');
    const i = lines.findIndex(function (l) { return l.indexOf(tag + ', total') === 0; });
    if (i >= 0) { if (lines[i] === line) return; lines[i] = line; } else { while (lines.length && !lines[lines.length - 1].trim()) lines.pop(); lines.push(line); }
    ex[key] = lines.join('\n').replace(/^\n/, '');
    const ta = document.querySelector('textarea[aria-label="Examen clinique"]');
    if (ta && key === 'text') ta.value = ex.text;
    A.markDirty();
  }

  /* Panneau de la consultation */
  function carePanel(c) {
    const box = h('div', { class: 'care', 'data-care': '1' });
    let last = null, timer = null, selected = {}, rxSel = {}, buildSeq = 0, scoreVals = {}, autoDone = {};

    /* Transforme les propositions cochées en lignes d'ordonnance (médicament de la base si trouvé, sinon ligne libre). */
    async function toRxLines(items) {
      const out = [];
      for (let i = 0; i < items.length; i++) {
        const x = items[i];
        if (x.cis) { out.push({ kind: 'drug', cis: x.cis, name: x.name, form: x.form, posoInput: x.posoInput || '', instructions: x.posoPartial || !x.posoInput ? (x.text || '') : '' }); continue; }
        if (x.kind === 'free' && x.label && !x.sub) { out.push({ kind: 'free', label: x.label, posoText: x.posoText || x.text || '' }); continue; }
        let hit = null;
        if (x.sub) { try { hit = await A.api.drugsResolve(x.sub, x.strength || '', x.form || ''); } catch (e) { hit = null; } }
        if (hit) out.push({ kind: 'drug', cis: hit.cis, name: hit.name, form: hit.form, posoInput: x.posoInput || '', instructions: x.posoPartial || !x.posoInput ? (x.text || '') : '' });
        else out.push({ kind: 'free', label: x.label, posoText: x.text || '' });
      }
      return out;
    }

    function urgenceNode(u) {
      const now = u.level === 'now';
      const kids = [h('div', { class: 'urg-title' }, (now ? '🚨 APPELER LE 15 : ' : '⚠ Appeler le 15 si : ') + u.title), h('p', { class: 'urg-why' }, u.why)];
      if (u.criteria && u.criteria.length) kids.push(h('ul', { class: 'urg-crit' }, u.criteria.map(function (x) { return h('li', null, x); })));
      if (u.actions && u.actions.length) {
        kids.push(h('div', { class: 'urg-sub' }, 'En attendant les secours'));
        kids.push(h('ul', { class: 'urg-act' }, u.actions.map(function (x) { return h('li', null, x); })));
      }
      kids.push(h('div', { class: 'urg-src' }, 'Source : ' + (u.source === 'fiche' ? 'fiche de la bibliothèque' : u.source) + (u.lib ? ' · ' + (u.libLabel || u.lib) : '')));
      const btn = h('button', { type: 'button', class: 'urg-btn', 'data-urg': u.id, onClick: function () {
        const d = new Date(), hh = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        const line = '[' + hh + '] Appel du 15 (SAMU) : ' + u.title;
        if (String(c.plan || '').indexOf(line) < 0) c.plan = (c.plan ? c.plan + '\n' : '') + line;
        CALLED[(c.id || '') + '|' + u.id] = hh;
        A.markDirty(); A.renderContent();
      } }, CALLED[(c.id || '') + '|' + u.id] ? 'Appel noté à ' + CALLED[(c.id || '') + '|' + u.id] : 'J\'ai appelé le 15');
      if (CALLED[(c.id || '') + '|' + u.id]) btn.disabled = true;
      kids.push(btn);
      return h('div', { class: 'urg ' + (now ? 'urg-now' : 'urg-if'), role: 'alert' }, kids);
    }

    function build() {
      const seq = ++buildSeq;
      const motif = [c.reason, c.diagnosis].filter(Boolean).join(' ');
      last = c.reason || '';
      const r = evaluate(motif);
      box.textContent = '';
      box.append(h('h3', null, 'Conduite à tenir proposée'));
      if (r.urgences && r.urgences.length) box.append(h('div', { class: 'urg-box' }, r.urgences.map(urgenceNode)));
      if (r.error) { box.append(h('p', { class: 'warn-text' }, 'Analyse impossible : ' + r.error)); return; }
      if (!c.reason) {
        box.append(h('p', { class: 'hint' }, 'Saisir le motif ou choisir un motif fréquent (mots ou raccourcis : ang, lbg, dth, iu, mig, hta...).'));
        box.append(h('div', { class: 'motif-chips', role: 'group', 'aria-label': 'Motifs fréquents' }, ['Rhume', 'Angine', 'Toux', 'Fièvre', 'Lombalgie', 'Cystite', 'Diarrhée', 'Céphalées', 'Vertiges', 'Fatigue', 'Anxiété', 'Eczéma', 'Suivi hypertension', 'Suivi diabète', 'Renouvellement', 'Certificat médical', 'Bilan de santé'].map(function (m) {
          return h('button', { type: 'button', class: 'chip-btn motif-chip', onClick: function () {
            const ta = Array.from(document.querySelectorAll('textarea')).find(function (t) { return /Motif/.test(t.parentElement.textContent); });
            if (!ta) return;
            ta.value = m; ta.dispatchEvent(new window.Event('input', { bubbles: true })); ta.dispatchEvent(new window.Event('change', { bubbles: true })); ta.focus();
          } }, m);
        })));
      }
      else if (!r.situations.length) box.append(h('p', { class: 'hint' }, 'Aucune conduite pour ce motif. Essayer un mot-clé plus simple.'));
      else box.append(h('p', { class: 'hint' }, 'Reconnu : ' + r.situations.map(function (s) { return s.label; }).join(' · ') + '. Issu des fiches, à valider.'));
      if (c.reason && A.api.llmInterpret) {
        const ibox = h('div', { class: 'rx-common' });
        box.append(ibox);
        const mySeq = buildSeq;
        A.api.llmStatus().then(function (st) {
          if (!st || !st.engine || !st.modelPresent) return null;
          ibox.append(h('span', { class: 'hint' }, 'IA locale : analyse du motif...'));
          return A.api.llmInterpret(c.reason, knownMotifs());
        }).then(function (res) {
          if (mySeq !== buildSeq || !box.isConnected || !res) return;
          ibox.textContent = '';
          const rec = r.situations.map(function (x) { return x.label; });
          const extra = (res.matches || []).filter(function (m) { return rec.indexOf(m) < 0; });
          if (!extra.length) return;
          ibox.append(h('span', { class: 'hint' }, r.situations.length ? 'L\'IA locale évoque aussi (à valider) :' : 'Vouliez-vous dire (proposition de l\'IA locale, à valider) :'));
          extra.forEach(function (m) {
            ibox.append(h('button', { type: 'button', class: 'chip-btn', 'data-llm-motif': m, onClick: function () { c.reason = m; A.markDirty(); A.renderContent(); } }, m));
          });
        }).catch(function () { ibox.textContent = ''; });
      }

      if (!c.reason && A.api.rxCommon) {
        const mbox = h('div', { class: 'rx-common' });
        box.append(mbox);
        A.api.rxCommon('').then(function (res) {
          if (seq !== buildSeq || !box.isConnected || !(res.motifs || []).length) return;
          mbox.append(h('span', { class: 'hint' }, 'Vos motifs fréquents :'));
          res.motifs.slice(0, 8).forEach(function (m) {
            mbox.append(h('button', { type: 'button', class: 'chip-btn', 'data-motif': m.text, onClick: function () { c.reason = m.text; A.markDirty(); A.renderContent(); } }, m.text));
          });
        }).catch(function () {});
      }

      if (r.alerts.length) box.append(h('div', { class: 'care-alerts' }, r.alerts.map(alertNode)));

      const real = r.steps.filter(function (s) { return !s.skipped; });
      const skipped = r.steps.filter(function (s) { return s.skipped; });
      real.forEach(function (s) { if (selected[s.id] === undefined) selected[s.id] = true; });
      const pickSteps = function () { return real.filter(function (s) { return selected[s.id]; }); };

      if (real.length) {
        let phase = '';
        const list = h('div', { class: 'care-steps' });
        real.forEach(function (s) {
          if (s.phase !== phase) { phase = s.phase; list.append(h('h4', null, C.PHASE_LABEL[phase] || phase)); }
          const cb = h('input', { type: 'checkbox', 'data-step': s.id });
          cb.checked = !!selected[s.id];
          cb.addEventListener('change', function () { selected[s.id] = cb.checked; });
          list.append(h('label', { class: 'care-step' }, cb, h('span', null, h('b', null, s.title), s.detail ? h('span', { class: 'care-detail' }, ' ' + s.detail) : null, ' ', libLink(s))));
        });
        box.append(list);
        if (skipped.length) box.append(h('div', { class: 'care-skip' }, skipped.map(function (s) { return h('p', { class: 'hint' }, 'Déjà à jour : ' + s.title + ' ' + (s.detail || '')); })));
      }

      // Scores cliniques préremplis à partir du dossier
      if ((r.scores || []).length && C.scoreResult) {
        const sbox = h('div', { class: 'care-scores' }, h('h4', null, 'Scores cliniques (préremplis d\'après le dossier)'));
        r.scores.forEach(function (sc) {
          const vals = scoreVals[sc.id] || (scoreVals[sc.id] = {});
          sc.items.forEach(function (it) { if (vals[it.id] === undefined && it.value !== null) vals[it.id] = it.value; });
          const out = h('div', { class: 'score-out' });
          const refresh = function (user) {
            const res = C.scoreResult(sc.id, vals, sc.info);
            out.textContent = '';
            out.className = 'score-out ' + (res.answered === res.count ? res.sev : 'pending');
            out.append(h('b', null, 'Total ' + String(res.total).replace('.', ',')), ' ', res.answered === res.count ? res.text : '(' + res.answered + '/' + res.count + ' réponses)');
            if (user === true && res.answered === res.count) writeScore(c, sc, res);
          };
          const det = h('details', { class: 'score', 'data-score': sc.id }, h('summary', null, sc.label), sc.note ? h('p', { class: 'hint' }, sc.note) : null);
          sc.items.forEach(function (it) {
            const sel = h('select', { 'data-score-item': it.id });
            sel.append(h('option', { value: '' }, '?'));
            it.choices.forEach(function (ch) { const o = h('option', { value: String(ch[0]) }, ch[1]); sel.append(o); });
            if (vals[it.id] !== undefined && vals[it.id] !== null) sel.value = String(vals[it.id]);
            sel.addEventListener('change', function () { if (sel.value === '') delete vals[it.id]; else vals[it.id] = Number(sel.value); refresh(true); });
            det.append(h('label', { class: 'score-item' }, h('span', null, it.label, it.fromRecord ? h('em', { class: 'from-record' }, ' (dossier)') : null), sel));
          });
          det.append(out, sc.lib ? h('p', { class: 'hint' }, 'Fiche : ', libLink({ lib: sc.lib, libLabel: sc.libLabel || sc.label })) : null);
          refresh();
          if (sc.items.some(function (it) { return it.value === null; }) === false || /centor|curb|wells|cha2ds2/.test(sc.id)) det.open = true;
          sbox.append(det);
        });
        box.append(sbox);
      }

      // Prescriptions proposées (avec dose) et prescriptions habituelles du médecin
      const rxBox = h('div', { class: 'care-rx' });
      const sugg = r.prescriptions.map(function (x, i) { return Object.assign({ _id: 's' + i }, x); });
      const AUTO = (A.state.settings && A.state.settings.automation) || {};
      sugg.forEach(function (x) { if (rxSel[x._id] === undefined) rxSel[x._id] = x.scope !== 'dossier' || !!AUTO.preselectDossier; });
      const common = [];
      const chronicMonths = Math.min(12, Math.max(1, Number(AUTO.chronicMonths) || 3));
      const habitual = (state.patient.treatments || []).filter(function (t) { return t.drug && !t.stopped && !t.suspended && (!t.kind || t.kind === 'Prescrit'); })
        .filter(function (t) { const n = L.normalizeText(t.drug).split(' ')[0]; return !sugg.some(function (x) { return L.normalizeText(x.label || '').indexOf(n) >= 0; }); });
      habitual.forEach(function (t) { if (rxSel['h' + t.id] === undefined) rxSel['h' + t.id] = !!AUTO.renewHabituels; });
      function habItem(t) {
        let poso = t.posoInput || '';
        if (poso && !/pendant|\d\s*(j|jours?|sem|semaines?|mois)\b/i.test(poso) && window.DMPoso && window.DMPoso.parse(poso + ' pendant ' + chronicMonths + ' mois', { defaultUnit: 'comprimé' }).ok) poso += ' pendant ' + chronicMonths + ' mois';
        if (t.cis) return { cis: t.cis, name: t.drug, form: t.form, posoInput: poso, text: 'Renouvellement du traitement habituel' };
        return { kind: 'free', label: [t.drug, t.dosage].filter(Boolean).join(' '), text: ((A.scheduleText && A.scheduleText(t)) || poso || '') + ' (renouvellement, ' + chronicMonths + ' mois)' };
      }
      function selectedItems() {
        return sugg.filter(function (x) { return rxSel[x._id] && x.kind !== 'info'; }).concat(common.filter(function (x) { return rxSel['c' + x.key]; }))
          .concat(habitual.filter(function (t) { return rxSel['h' + t.id]; }).map(habItem));
      }
      function drawRx() {
        rxBox.textContent = '';
        if (!sugg.length && !common.length && !habitual.length) return;
        rxBox.append(h('h4', null, 'Prescriptions'));
        let grp = '';
        sugg.forEach(function (x) {
          const g = x.scope === 'dossier' ? 'Selon votre dossier (biologie, antécédents)' : 'Selon le motif et le patient';
          if (g !== grp) { grp = g; rxBox.append(h('h4', { class: 'sub' }, g)); }
          if (x.kind === 'info') { rxBox.append(h('div', { class: 'care-alert info' }, h('b', null, x.label), ' ', h('span', { class: 'care-detail' }, x.text || ''), x.note ? h('div', { class: 'care-meta' }, x.note) : null, ...(x.coverage || []).map(function (t) { return h('div', { class: 'care-meta cov' }, '€ ' + t); }))); return; }
          const cb = h('input', { type: 'checkbox', 'data-rx': x._id }); cb.checked = !!rxSel[x._id];
          cb.addEventListener('change', function () { rxSel[x._id] = cb.checked; });
          rxBox.append(h('label', { class: 'care-step rx' }, cb, h('span', null, h('b', null, x.label), ' ', h('span', { class: 'care-detail' }, x.text || ''), x.note ? h('div', { class: 'care-meta' }, x.note) : null, ...(x.coverage || []).map(function (t) { return h('div', { class: 'care-meta cov' }, '€ ' + t); }))));
        });
        if (common.length) {
          rxBox.append(h('h4', { class: 'sub' }, 'Vos prescriptions habituelles' + (c.reason ? ' pour ce motif' : '')));
          common.forEach(function (x) {
            const cb = h('input', { type: 'checkbox', 'data-common': x.key }); cb.checked = !!rxSel['c' + x.key];
            cb.addEventListener('change', function () { rxSel['c' + x.key] = cb.checked; });
            rxBox.append(h('label', { class: 'care-step rx' }, cb, h('span', null, h('b', null, x.name || x.label), ' ', h('span', { class: 'care-detail' }, (x.posoInput || x.posoText || '') + (x.count > 1 ? ' · prescrit ' + x.count + ' fois' : '')))));
          });
        }
        if (habitual.length) {
          rxBox.append(h('h4', { class: 'sub' }, 'Renouveler vos traitements habituels (' + chronicMonths + ' mois)'));
          habitual.forEach(function (t) {
            const cb = h('input', { type: 'checkbox', 'data-habitual': t.id }); cb.checked = !!rxSel['h' + t.id];
            cb.addEventListener('change', function () { rxSel['h' + t.id] = cb.checked; });
            rxBox.append(h('label', { class: 'care-step rx' }, cb, h('span', null, h('b', null, t.drug), ' ', h('span', { class: 'care-detail' }, [t.dosage, t.posoInput || (A.scheduleText && A.scheduleText(t))].filter(Boolean).join(' · ')))));
          });
        }
      }
      drawRx();
      box.append(rxBox);
      if (r.orders && r.orders.avoid && r.orders.avoid.length) {
        const av = h('div', { class: 'care-avoid' }, h('h4', { class: 'sub' }, 'À éviter'));
        r.orders.avoid.forEach(function (x) { av.append(h('p', { class: 'avoid-line' }, x.text + (x.source && x.source !== 'fiche' ? ' (' + x.source + ')' : ''))); });
        box.append(av);
      }
      if (window.DMAI && c.reason) {
        const trunc = function (t) { return String(t || '').replace(/\s+/g, ' ').slice(0, 180); };
        const items = [].concat(
          (r.alerts || []).map(function (x) { return 'Alerte : ' + trunc((x.title || x.label || '') + ' ' + (x.text || '')); }),
          (r.steps || []).map(function (x) { return 'Étape : ' + trunc((x.title || '') + ' ' + (x.text || '')); }).slice(0, 25),
          sugg.filter(function (x) { return x.kind !== 'info'; }).map(function (x) { return 'Prescription : ' + trunc(x.label + ' ' + (x.text || '')); }));
        box.append(window.DMAI.superviseBlock(function () { return motif; }, function () { return items; }));
      }
      if (c.reason && A.api.rxCommon) {
        A.api.rxCommon(c.reason).then(function (res) {
          if (seq !== buildSeq || !box.isConnected) return;
          (res.items || []).filter(function (x) { return x.related > 0; }).slice(0, 6).forEach(function (x) { common.push(x); if (AUTO.preselectHabituelles && rxSel['c' + x.key] === undefined) rxSel['c' + x.key] = true; });
          if (common.length) drawRx();
        }).catch(function () {});
      }

      const row = h('div', { class: 'row-actions' },
        (real.length || sugg.some(function (x) { return x.kind !== 'info' && rxSel[x._id]; }) || r.situations.length) && A.actions.newRxWith ? h('button', { type: 'button', class: 'btn primary big', 'data-act': 'all', title: 'Applique les étapes, prépare les examens, soins et lettres en brouillon, puis ouvre l\'ordonnance pré-remplie à valider', onClick: function () {
          A.run(async function () {
            const steps = pickSteps();
            const n1 = real.length ? applyTo(c, steps) : 0;
            let n2 = 0;
            if (window.DMOrders && A.actions.prepareOrders) {
              const d = window.DMOrders.deriveOrders(steps, { extra: r.orders, motif: [c.reason, c.diagnosis].concat(r.situations.map(function (x) { return x.label; })).join(' ') });
              if (window.DMOrders.countAll(d)) n2 = await A.actions.prepareOrders(d, c.id, { stay: true });
            }
            const items = selectedItems();
            const lines = await toRxLines(items);
            A.markDirty();
            await A.actions.newRxWith(lines, examsOf(steps), c.id);
            A.notify('Tout est préparé : ' + lines.length + ' ligne' + (lines.length > 1 ? 's' : '') + ' d\'ordonnance à valider' + (n2 ? ', ' + n2 + ' document' + (n2 > 1 ? 's' : '') + ' en brouillon (onglet Documents à prescrire)' : '') + (n1 ? ', ' + n1 + ' ligne' + (n1 > 1 ? 's' : '') + ' ajoutée' + (n1 > 1 ? 's' : '') + ' à la consultation' : '') + '.');
          });
        } }, 'Tout préparer en un clic') : null,
        (c.reason && A.openCertificate && ((A.certificateOptions(c.reason) || []).length || /certificat|arret|reprise|eviction|dispense/.test(L.normalizeText(c.reason)))) ? h('button', { type: 'button', class: 'btn', 'data-act': 'certif', title: 'Arrêt de travail ou certificat rédigé d\'après le dossier', onClick: function () { A.openCertificate(c, c.reason); } }, (A.certificateOptions(c.reason) || []).length ? 'Arrêt de travail (durée indicative)' : 'Certificat') : null,
        r.steps.some(function (x) { return !x.skipped && (x.phase === 'conseils' || x.phase === 'conseil' || x.phase === 'suivi'); }) ? h('button', { type: 'button', class: 'btn', 'data-act': 'advice', title: 'Conseils, suivi et signes d\'alerte à remettre au patient', onClick: function () { openAdvice(c, r); } }, 'Fiche conseils patient') : null,
        real.length ? h('button', { type: 'button', class: 'btn', 'data-act': 'apply', onClick: function () {
          const n = applyTo(c, pickSteps());
          A.markDirty(); A.notify(n ? n + ' ligne' + (n > 1 ? 's' : '') + ' ajoutée' + (n > 1 ? 's' : '') + ' à la consultation.' : 'Déjà appliqué.');
          A.renderContent();
        } }, 'Appliquer à la consultation') : null,
        (sugg.some(function (x) { return x.kind !== 'info'; }) || r.situations.length) && A.actions.newRxWith ? h('button', { type: 'button', class: 'btn', 'data-act': 'rx', onClick: function () {
          const items = selectedItems();
          A.run(async function () {
            const lines = await toRxLines(items);
            return A.actions.newRxWith(lines, examsOf(pickSteps()), c.id);
          });
        } }, 'Préparer l\'ordonnance de médicaments') : null,
        (function () {
          const d = window.DMOrders ? window.DMOrders.deriveOrders(pickSteps(), { extra: r.orders, motif: [c.reason, c.diagnosis].concat(r.situations.map(function (x) { return x.label; })).join(' ') }) : null;
          const n = d ? window.DMOrders.countAll(d) : 0;
          if (!n || !A.actions.prepareOrders) return null;
          const parts = window.DMOrders.TYPES.filter(function (t) { return d[t.id].length; }).map(function (t) { return d[t.id].length + ' ' + t.label.toLowerCase(); });
          return h('button', { type: 'button', class: 'btn', 'data-act': 'orders', title: parts.join(', '), onClick: function () {
            A.run(function () { return A.actions.prepareOrders(window.DMOrders.deriveOrders(pickSteps(), { extra: r.orders, motif: [c.reason, c.diagnosis].concat(r.situations.map(function (x) { return x.label; })).join(' ') }), c.id); });
          } }, 'Préparer examens, soins et lettres (' + parts.join(', ') + ')');
        })());
      box.append(row);
      if (AUTO.autoPilot && c.reason && autoDone[c.reason] === undefined) {
        const go = row.querySelector('[data-act=all]');
        if (go && (sugg.some(function (x) { return x.kind !== 'info'; }) || r.situations.length)) {
          autoDone[c.reason] = true;
          setTimeout(function () { if (box.isConnected) go.click(); }, 400);
        }
      }

      const ex = examsOf(real);
      if (ex.length) box.append(h('p', { class: 'hint' }, 'Examens à demander : ' + ex.join(', ') + '.'));

      if (r.due.length) {
        box.append(h('h4', null, 'Points du dossier à régler lors de cette consultation'));
        box.append(h('ul', { class: 'care-due' }, r.due.map(function (d) {
          return h('li', null, h('b', null, d.title), d.detail ? ' ' + d.detail : '', ' ', libLink(d));
        })));
      }
    }
    function schedule() {
      if (!box.isConnected) { document.removeEventListener('change', schedule); return; }
      if ((c.reason || '') === last) return;
      clearTimeout(timer);
      timer = setTimeout(function () { if (box.isConnected && !box.contains(document.activeElement)) build(); }, 450);
    }
    document.addEventListener('change', schedule);
    build();
    box._rebuild = build;
    return box;
  }

  /* Alertes pour l'onglet Résumé */
  function addAntecedent(sg) {
    const p = state.patient;
    p.antecedents.push({ id: L.genId(), category: sg.category || 'Médical', label: sg.label, status: sg.status || 'Actif', start: sg.start || '', source: sg.source || 'Autre', relative: '', treatment: '', followup: '' });
    A.markDirty(); A.notify('Antécédent ajouté : ' + sg.label + '.');
    A.renderContent();
  }
  function resumeBlock() {
    const r = evaluate('');
    const items = r.alerts.concat(r.due);
    const sug = r.infos.filter(function (i) { return i.suggest; });
    const box = h('div', { class: 'care', 'data-care': 'resume' });
    box.append(h('h3', null, 'Alertes et suivi à prévoir'));
    if (r.error) { box.append(h('p', { class: 'warn-text' }, 'Analyse impossible : ' + r.error)); return box; }
    (r.urgences || []).filter(function (u) { return u.level === 'now'; }).forEach(function (u) {
      box.append(h('div', { class: 'urg urg-now', role: 'alert' }, h('div', { class: 'urg-title' }, '🚨 ' + u.title), h('p', { class: 'urg-why' }, u.why),
        h('ul', { class: 'urg-act' }, (u.actions || []).map(function (x) { return h('li', null, x); }))));
    });
    const suivi = ((r.orders && r.orders.bio) || []).concat((r.orders && r.orders.imagerie) || []).filter(function (x) { return x.situation === 'dossier'; });
    if (suivi.length) {
      box.append(h('div', { class: 'care-alert info suivi-dossier' }, h('b', null, 'Bilans de suivi à prévoir (' + suivi.length + ')'),
        h('ul', { class: 'care-detail' }, suivi.map(function (x) { return h('li', null, h('b', null, x.label), ' ', x.note || ''); })),
        h('div', { class: 'care-meta' }, 'Tirés des traitements et maladies chroniques du dossier. Hors fiche, à valider.')));
    }
    if (!items.length) { box.append(h('p', { class: 'ok-text' }, 'Aucune alerte ni suivi en retard d\'après les données du dossier.')); }
    else box.append(h('div', { class: 'care-alerts' }, items.map(function (it, i) {
      return h('div', { class: 'care-alert ' + it.severity, style: 'animation-delay:' + Math.min(i, 10) * 30 + 'ms' },
        h('b', null, it.title), it.detail ? h('div', { class: 'care-detail' }, it.detail) : null,
        h('div', { class: 'care-meta' }, it.because ? 'Parce que : ' + it.because + ' ' : '', libLink(it)));
    })));
    if (sug.length) {
      box.append(h('h4', null, 'Antécédents à compléter'));
      sug.forEach(function (it) {
        box.append(h('div', { class: 'care-alert info' }, h('b', null, it.title), it.detail ? h('div', { class: 'care-detail' }, it.detail) : null,
          h('div', { class: 'care-meta' }, h('button', { type: 'button', class: 'btn small', 'data-act': 'add-atcd', onClick: function () { addAntecedent(it.suggest); } }, 'Ajouter aux antécédents'))));
      });
    }
    if (r.unknownDrugs.length) box.append(h('p', { class: 'hint' }, 'Traitements non reconnus (choisir dans la liste) : ' + r.unknownDrugs.join(', ') + '.'));
    if (window.DMAI) {
      const trunc2 = function (t) { return String(t || '').replace(/\s+/g, ' ').slice(0, 180); };
      const its = items.map(function (x) { return 'Alerte ou suivi : ' + trunc2(x.title + ' ' + (x.detail || '')); });
      box.append(window.DMAI.superviseBlock(function () { return 'Revue globale du dossier'; }, function () { return its; }), window.DMAI.synthBlock());
    }
    return box;
  }

  A.carePanel = carePanel;
  /* Fiche de conseils remise au patient : conseils et suivi tirés des fiches, signes d'alerte, délai de réévaluation. */
  function delayOf(text) {
    const m = String(text || '').match(/\b(?:à|dans|après)\s+(\d+)\s*(heures?|jours?|semaines?|mois)\b/i);
    if (!m) return null;
    const n = Number(m[1]), u = m[2].toLowerCase();
    const days = /heure/.test(u) ? Math.max(1, Math.round(n / 24)) : /jour/.test(u) ? n : /semaine/.test(u) ? n * 7 : n * 30;
    return { n: n, unit: u, days: days };
  }
  function openAdvice(c, r) {
    const real = (r.steps || []).filter(function (x) { return !x.skipped; });
    const conseils = real.filter(function (x) { return x.phase === 'conseils' || x.phase === 'conseil'; });
    const suivi = real.filter(function (x) { return x.phase === 'suivi'; });
    const alertes = (r.urgences || []).filter(function (u) { return u.criteria && u.criteria.length; });
    let delay = null;
    suivi.forEach(function (x) { const d = delayOf(x.title) || delayOf(x.detail); if (d && (!delay || d.days < delay.days)) delay = d; });
    const lines = [];
    const add = function (sec, txt, on) { lines.push({ sec: sec, txt: txt, on: on !== false }); };
    conseils.forEach(function (x) { add('Conseils', x.title + (x.detail ? ' : ' + x.detail : '')); });
    suivi.forEach(function (x) { add('Suivi', x.title + (x.detail ? ' : ' + x.detail : '')); });
    alertes.forEach(function (u) { u.criteria.forEach(function (k) { add('Consultez rapidement ou appelez le 15 si', k); }); });
    if (!lines.length) { A.notify('Aucun conseil ni suivi dans les fiches pour ce motif.'); return; }
    const when = delay ? new Date(Date.now() + delay.days * 86400000).toISOString().slice(0, 10) : '';
    const body = h('div', { class: 'advice-edit' });
    body.append(h('p', { class: 'hint' }, 'Décochez ce qui ne convient pas à ce patient. Contenu issu des fiches, à valider avant de remettre.'));
    const rdv = h('input', { type: 'date', value: when, 'aria-label': 'Date du prochain rendez-vous' });
    body.append(h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Prochain rendez-vous' + (delay ? ' (réévaluation à ' + delay.n + ' ' + delay.unit + ' d\'après la fiche)' : '')), rdv));
    const boxes = lines.map(function (ln) {
      const cb = h('input', { type: 'checkbox' }); cb.checked = ln.on;
      return { ln: ln, cb: cb };
    });
    let sec = '';
    boxes.forEach(function (b) {
      if (b.ln.sec !== sec) { sec = b.ln.sec; body.append(h('h4', null, sec)); }
      body.append(h('label', { class: 'chk small' }, b.cb, h('span', null, b.ln.txt)));
    });
    A.openModal('Fiche de conseils pour le patient', body, [
      { label: 'Fermer', onClick: function (close) { close(); } },
      { label: 'Imprimer', primary: true, onClick: function (close) {
        const p = state.patient;
        const sheet = h('div', { class: 'advice-sheet print-sheet' }, h('h1', null, 'Conseils après votre consultation'),
          h('p', null, L.displayName(p.identity) + ' · ' + A.fmtDate(c.date || L.todayISO()) + (c.reason ? ' · ' + c.reason : '')));
        let cur = '';
        boxes.filter(function (b) { return b.cb.checked; }).forEach(function (b) {
          if (b.ln.sec !== cur) { cur = b.ln.sec; sheet.append(h('h2', null, cur)); }
          sheet.append(h('p', { class: 'advice-line' }, '• ' + b.ln.txt));
        });
        if (rdv.value) sheet.append(h('h2', null, 'Prochain rendez-vous'), h('p', null, 'À prévoir le ' + A.fmtDate(rdv.value) + '.'));
        const pr = (state.settings && state.settings.practitioner) || {};
        sheet.append(h('p', { class: 'advice-sign' }, [pr.name, pr.phone].filter(Boolean).join(' · ')));
        document.body.append(sheet);
        document.body.classList.add('printing-advice');
        try { window.print(); } finally { document.body.classList.remove('printing-advice'); sheet.remove(); }
        close();
      } },
    ]);
  }

  /* Date de réévaluation proposée d'après les fiches (étapes de suivi du motif) */
  A.suggestNextVisit = function (c) {
    if (!c || !c.reason) return null;
    const r = evaluate(c.reason);
    if (r.error) return null;
    let best = null;
    (r.steps || []).filter(function (x) { return !x.skipped && x.phase === 'suivi'; }).forEach(function (x) { const d = delayOf(x.title) || delayOf(x.detail); if (d && (!best || d.days < best.days)) best = d; });
    if (!best) return null;
    return { date: new Date(Date.now() + best.days * 86400000).toISOString().slice(0, 10), label: 'à ' + best.n + ' ' + best.unit };
  };
  A.careResume = resumeBlock;
  /* Pour l'accueil du dossier : ce qu'il y a à faire, en chiffres, et le renouvellement en un clic */
  A.careSummary = function () {
    const r = evaluate('');
    if (r.error) return { alerts: 0, danger: 0, due: 0, suivi: 0 };
    const suivi = ((r.orders && r.orders.bio) || []).concat((r.orders && r.orders.imagerie) || []).filter(function (x) { return x.situation === 'dossier'; });
    return { alerts: r.alerts.length, danger: r.alerts.filter(function (a) { return a.severity === 'danger'; }).length, due: r.due.length, suivi: suivi.length, urgence: (r.urgences || []).some(function (u) { return u.level === 'now'; }) };
  };
  A.habitualTreatments = function () {
    return (state.patient.treatments || []).filter(function (t) { return t.drug && !t.stopped && !t.suspended && (!t.kind || t.kind === 'Prescrit'); });
  };
  A.renewHabitual = async function () {
    const AUTO = (state.settings && state.settings.automation) || {};
    const months = Math.min(12, Math.max(1, Number(AUTO.chronicMonths) || 3));
    const lines = A.habitualTreatments().map(function (t) {
      let poso = t.posoInput || '';
      if (poso && !/pendant|\d\s*(j|jours?|sem|semaines?|mois)\b/i.test(poso) && window.DMPoso && window.DMPoso.parse(poso + ' pendant ' + months + ' mois', { defaultUnit: 'comprimé' }).ok) poso += ' pendant ' + months + ' mois';
      if (t.cis) return { kind: 'drug', cis: t.cis, name: t.drug, form: t.form, posoInput: poso, instructions: '' };
      return { kind: 'free', label: [t.drug, t.dosage].filter(Boolean).join(' '), posoText: ((A.scheduleText && A.scheduleText(t)) || poso || '') + ' (renouvellement, ' + months + ' mois)' };
    });
    if (!lines.length) { A.notify('Aucun traitement habituel à renouveler.'); return; }
    await A.actions.newRxWith(lines, [], '');
    A.notify('Ordonnance de renouvellement préparée : ' + lines.length + ' ligne' + (lines.length > 1 ? 's' : '') + ' à valider.');
  };
})();
