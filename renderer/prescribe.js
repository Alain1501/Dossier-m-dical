/* Médicaments, traitements habituels et ordonnances. Les calculs décisifs sont refaits côté serveur (src/rx.js). */
(function () {
  'use strict';

  const A = window.DMApp;
  const P = window.DMPoso;
  const R = window.DMRules;
  if (!A || !P || !R) return;
  const h = A.h, run = A.run, notify = A.notify, state = A.state, api = A.api, L = A.L, S = A.S;

  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, ms);
    };
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hhmm(d) { return L.pad(d.getHours()) + ':' + L.pad(d.getMinutes()); }

  /* ================== Recherche de médicament ================== */
  function dbMissingBox(onDone) {
    return h('div', { class: 'drop-empty' },
      h('div', null, h('b', null, 'La base des médicaments n\'est pas installée.')),
      h('div', { class: 'hint' }, 'Médicaments commercialisés en France.'),
      h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn primary small', onClick: function () {
          run(async function () { notify('Téléchargement en cours...'); const st = await api.drugsDownload(); notify('Base installée : ' + st.count + ' médicaments.'); onDone(); });
        } }, 'Télécharger la base officielle'),
        h('button', { type: 'button', class: 'btn small', onClick: function () {
          run(async function () { const st = await api.drugsImportDialog(); if (st) { notify('Base installée : ' + st.count + ' médicaments.'); onDone(); } });
        } }, 'Importer des fichiers...')));
  }

  /* opts : onPick(résumé), onFree(texte) facultatif, placeholder */
  function drugPicker(opts) {
    const wrap = h('div', { class: 'picker' });
    const input = h('input', { type: 'text', class: 'picker-input', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false',
      placeholder: opts.placeholder || 'Nom du médicament ou DCI (ex. amoxicilline, doliprane)...', 'aria-label': opts.label || 'Rechercher un médicament' });
    const drop = h('div', { class: 'drop', hidden: true, role: 'listbox' });
    let results = [], sel = 0, seq = 0, loaded = null;

    function close() { drop.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    function open() { drop.hidden = false; input.setAttribute('aria-expanded', 'true'); }
    function pick(r) { close(); input.value = ''; opts.onPick(r); }
    function pickFree() {
      const t = input.value.trim();
      if (!t || !opts.onFree) return;
      close(); input.value = ''; opts.onFree(t);
    }

    function render(q) {
      drop.textContent = '';
      if (loaded === false) {
        drop.append(dbMissingBox(function () { loaded = null; search(); }));
      } else if (!results.length) {
        drop.append(h('div', { class: 'drop-empty' }, 'Aucun médicament commercialisé ne correspond à « ' + q + ' ».'));
      }
      results.forEach(function (r, i) {
        const tags = [];
        if (r.generic === 'princeps') tags.push(h('span', { class: 'chip blue' }, 'Princeps'));
        else if (r.generic) tags.push(h('span', { class: 'chip grey' }, 'Générique'));
        if (r.supply) tags.push(h('span', { class: 'chip amber' }, 'Tension ou rupture'));
        if (r.mitm) tags.push(h('span', { class: 'chip grey', title: 'Médicament d\'intérêt thérapeutique majeur' }, 'MITM'));
        if (r.info) tags.push(h('span', { class: 'chip blue', title: 'Information importante de l\'ANSM en cours' }, 'Info ANSM'));
        drop.append(h('button', { type: 'button', class: 'rx-opt' + (i === sel ? ' sel' : ''), role: 'option', 'data-cis': r.cis,
          onMousedown: function (e) { e.preventDefault(); pick(r); } },
          h('span', { class: 'o-name' }, r.name, tags),
          h('span', { class: 'o-sub' }, r.substances + (r.routes && r.routes.length ? ' · ' + r.routes.join(', ') : ''))));
      });
      if (opts.onFree && q) {
        drop.append(h('button', { type: 'button', class: 'rx-opt', 'data-free': '1', onMousedown: function (e) { e.preventDefault(); pickFree(); } },
          h('span', { class: 'o-name' }, 'Utiliser « ' + q + ' » en texte libre'),
          h('span', { class: 'o-sub' }, 'Pour un médicament absent de la base ou une préparation')));
      }
      const cur = drop.querySelector('.sel');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
      open();
    }

    const search = debounce(async function () {
      const q = input.value.trim();
      if (q.length < 2) { close(); return; }
      const my = ++seq;
      try {
        if (loaded === null) loaded = !!(await api.drugsStatus()).loaded;
        const r = loaded ? await api.drugsSearch(q, { limit: 25 }) : [];
        if (my !== seq) return;
        results = r; sel = 0; render(q);
      } catch (e) { notify(e.message, true); }
    }, 90);

    input.addEventListener('input', search);
    input.addEventListener('focus', function () { if (input.value.trim().length >= 2) search(); });
    input.addEventListener('blur', function () { setTimeout(close, 150); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); render(input.value.trim()); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(input.value.trim()); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (!drop.hidden && results[sel]) pick(results[sel]); else pickFree();
      } else if (e.key === 'Escape') { close(); }
    });
    wrap.append(input, drop);
    wrap.focusInput = function () { input.focus(); };
    return wrap;
  }

  /* ================== Posologie : saisie rapide, cases et phrase ================== */
  const QCYCLE = [0, 1, 2, 3, 0.5];
  const UNIT_CHOICES = ['comprimé', 'gélule', 'sachet', 'ml', 'goutte', 'mg', 'g', 'µg', 'UI', 'ampoule', 'dose', 'bouffée', 'application',
    'suppositoire', 'ovule', 'pastille', 'pulvérisation', 'mesure', 'capsule', 'patch', 'injection', 'unité', 'cuillère à café', 'cuillère à soupe'];
  const CONDITIONS = ['si douleur', 'si fièvre > 38 °C', 'si fièvre > 38,5 °C', 'si nausées', 'si toux', 'si besoin'];
  /* Liste complète proposée dans le champ Condition (liste déroulante à la frappe) */
  const CONDITIONS_ALL = ['si douleur', 'si douleur intense', 'si douleur abdominale', 'si douleur thoracique', 'si céphalée', 'si migraine', 'si fièvre', 'si fièvre > 38 °C', 'si fièvre > 38,5 °C', 'si température > 38 °C', 'si température > 38,5 °C',
    'si nausées', 'si vomissements', 'si diarrhée', 'si constipation', 'si toux', 'si toux sèche', 'si toux grasse', 'si dyspnée', 'si crise d\'asthme', 'si gêne respiratoire', 'si nez bouché', 'si prurit', 'si allergie', 'si insomnie', 'si anxiété', 'si agitation', 'si vertiges', 'si brûlures d\'estomac', 'si reflux',
    'si saignement', 'si palpitations', 'si tension > 16/10', 'si glycémie > 2 g/L', 'si hypoglycémie', 'si crampes', 'si spasmes', 'si douleurs articulaires', 'si douleurs dentaires', 'si règles douloureuses',
    'si besoin', 'en cas de crise', 'en cas d\'inefficacité', 'en cas d\'aggravation', 'en cas de persistance des symptômes', 'à renouveler si besoin'];
  const DURATIONS = [['3 j', 3], ['5 j', 5], ['7 j', 7], ['10 j', 10], ['14 j', 14], ['1 mois', 30], ['3 mois', 90]];

  function defaultUnit(line) { return P.defaultUnitForForm(line.form || ''); }
  function parseLine(line) { return P.parse(line.posoInput || '', { defaultUnit: defaultUnit(line) }); }

  /* Construit les contrôles de posologie d'une ligne ; onChange est appelé après chaque modification. */
  function posologyControls(line, onChange) {
    const wrap = h('div', { class: 'rx-pos-wrap' });
    const input = h('input', { type: 'text', class: 'poso-input', autocomplete: 'off', spellcheck: 'false',
      placeholder: 'Code rapide : 1MDSGC 3J si douleur   ·   2M1S 7J   ·   500mg 3/j', 'aria-label': 'Posologie' });
    input.value = line.posoInput || '';
    const slotsEl = h('div', { class: 'slots' });
    const unitSel = h('select', { 'aria-label': 'Unité', class: 'unit-sel' }, UNIT_CHOICES.map(function (u) { return h('option', { value: u }, u); }));
    const sentence = h('div', { class: 'rx-sentence', 'aria-live': 'polite' });
    const durEl = h('div', { class: 'slots dur' });
    const slotBtns = {};
    let syncSkip = null;

    function schedule() { const r = parseLine(line); return r.ok && !r.empty ? clone(r.schedule) : null; }

    function write(sch) {
      line.posoInput = sch ? P.canonical(sch, defaultUnit(line)) : '';
      input.value = line.posoInput;
      sync();
      onChange();
    }

    const slotQs = {};
    function readQty(txt) {
      const t = String(txt || '').trim().replace(',', '.');
      if (t === '1/2') return 0.5;
      if (t === '1/4') return 0.25;
      const n = Number(t);
      return isFinite(n) && n > 0 && n <= 99 ? n : 0;
    }
    P.SLOTS.forEach(function (s) {
      function ensure() {
        let sch = schedule();
        if (!sch || sch.mode !== 'slots') sch = { mode: 'slots', slots: {}, unit: sch ? sch.unit : defaultUnit(line), prn: sch ? sch.prn : false, durationDays: sch ? sch.durationDays : null };
        return sch;
      }
      const q = h('input', { type: 'text', class: 'slot-q', inputmode: 'decimal', autocomplete: 'off', 'data-slot-q': s.k, 'aria-label': 'Quantité ' + s.name, placeholder: '0' });
      q.addEventListener('input', function () {
        const sch = ensure(); const v = readQty(q.value);
        if (v) sch.slots[s.k] = v; else delete sch.slots[s.k];
        line.posoInput = Object.keys(sch.slots).length ? P.canonical(sch, defaultUnit(line)) : '';
        input.value = line.posoInput; syncSkip = q; sync(); onChange();
      });
      const b = h('button', { type: 'button', class: 'slot', title: s.name + ' : cliquez pour 1, 2, 3, ½ puis rien', 'data-slot': s.k, onClick: function () {
        const sch = ensure();
        const cur = sch.slots[s.k] || 0;
        const i = QCYCLE.indexOf(cur);
        const next = QCYCLE[(i + 1) % QCYCLE.length];
        if (next) sch.slots[s.k] = next; else delete sch.slots[s.k];
        write(Object.keys(sch.slots).length ? sch : null);
      } }, h('b', null, s.k), h('small', null, s.name));
      slotBtns[s.k] = b; slotQs[s.k] = q;
      slotsEl.append(h('div', { class: 'slot-cell' }, b, q));
    });
    const sb = h('button', { type: 'button', class: 'slot', 'data-sb': '1', title: 'Si besoin', onClick: function () {
      const sch = schedule();
      if (!sch) return;
      sch.prn = !sch.prn;
      write(sch);
    } }, h('b', null, 'SB'), h('small', null, 'si besoin'));
    slotsEl.append(sb);

    DURATIONS.forEach(function (d) {
      durEl.append(h('button', { type: 'button', class: 'slot', 'data-dur': d[1], onClick: function () {
        const sch = schedule();
        if (!sch) { notify('Indiquez d\'abord la posologie (ex. 1 MDS).', true); return; }
        sch.durationDays = sch.durationDays === d[1] ? null : d[1];
        write(sch);
      } }, h('b', null, d[0])));
    });

    /* Durée libre : nombre + unité (jours, semaines, mois, années) */
    const DUR_UNITS = [['J  jours', 1], ['S  semaines', 7], ['M  mois', 30], ['A  années', 365]];
    const durNum = h('input', { type: 'text', class: 'dur-num', autocomplete: 'off', 'aria-label': 'Durée (ex. 7, 7J, 2S, 3M)', placeholder: '7J  2S  3M' });
    const durUnit = h('select', { class: 'dur-unit', 'aria-label': 'Durée, unité' }, DUR_UNITS.map(function (u) { return h('option', { value: String(u[1]) }, u[0]); }));
    function readDur() {
      const m = /^\s*(\d+)\s*([a-zA-Zéè]*)\s*$/.exec(durNum.value);
      if (!m) return null;
      const n = Number(m[1]); const w = m[2].toLowerCase();
      let f = Number(durUnit.value);
      if (w) f = /^j/.test(w) ? 1 : /^s/.test(w) ? 7 : /^m/.test(w) ? 30 : /^a/.test(w) ? 365 : f;
      return n > 0 ? { n: n, f: f } : null;
    }
    function applyDur() {
      const d = readDur();
      const sch = schedule();
      if (!sch) { if (d) notify('Indiquez d\'abord la posologie (ex. 1 MDS).', true); return; }
      sch.durationDays = d ? d.n * d.f : null;
      if (d) durUnit.value = String(d.f);
      line.posoInput = P.canonical(sch, defaultUnit(line)); input.value = line.posoInput; sync(); onChange();
    }
    durNum.addEventListener('input', applyDur);
    durUnit.addEventListener('change', applyDur);
    const durCustom = h('div', { class: 'dur-custom' }, h('span', { class: 'lbl' }, 'Durée'), durNum, durUnit);

    const condIn = h('input', { type: 'text', class: 'cond-input', autocomplete: 'off', 'aria-label': 'Condition de prise', placeholder: 'Condition libre, ex. si fièvre > 38,5 °C' });
    condIn.value = line.condition || '';
    const dlId = 'dl-cond-' + (line.id || Math.random().toString(36).slice(2));
    condIn.setAttribute('list', dlId);
    const condDl = h('datalist', { id: dlId }, CONDITIONS_ALL.map(function (c) { return h('option', { value: c }); }));
    const condChips = h('div', { class: 'slots cond-chips' }, CONDITIONS.map(function (c) {
      return h('button', { type: 'button', class: 'slot cond', 'data-cond': c, onClick: function () { line.condition = line.condition === c ? '' : c; condIn.value = line.condition; syncCond(); sync(); onChange(); } }, h('b', null, c));
    }));
    function syncCond() { condChips.querySelectorAll('.slot').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cond') === line.condition); }); }
    condIn.addEventListener('input', function () { line.condition = condIn.value; syncCond(); sync(); onChange(); });
    syncCond();

    unitSel.addEventListener('change', function () {
      const sch = schedule();
      if (!sch) { unitSel.value = defaultUnit(line); return; }
      sch.unit = unitSel.value;
      write(sch);
    });

    function sync() {
      const r = parseLine(line);
      const sch = r.ok && !r.empty ? r.schedule : null;
      Object.keys(slotBtns).forEach(function (k) {
        const q = sch && sch.mode === 'slots' ? sch.slots[k] : 0;
        slotBtns[k].classList.toggle('on', !!q);
        slotBtns[k].querySelector('b').textContent = q ? k + ' ' + P.fmtQty(q) : k;
        if (slotQs[k] && slotQs[k] !== syncSkip && document.activeElement !== slotQs[k]) slotQs[k].value = q ? P.fmtQty(q) : '';
      });
      sb.classList.toggle('on', !!(sch && sch.prn));
      durEl.querySelectorAll('.slot').forEach(function (b) { b.classList.toggle('on', !!sch && sch.durationDays === Number(b.getAttribute('data-dur'))); });
      syncSkip = null;
      unitSel.value = sch ? sch.unit : defaultUnit(line);
      const dd = sch && sch.durationDays ? sch.durationDays : 0;
      if (dd) {
        const u = dd % 365 === 0 ? 365 : dd % 30 === 0 ? 30 : dd % 7 === 0 ? 7 : 1;
        if (document.activeElement !== durNum) { durNum.value = String(dd / u); }
        if (document.activeElement !== durUnit && document.activeElement !== durNum) durUnit.value = String(u);
      } else if (document.activeElement !== durNum) durNum.value = '';
      input.classList.toggle('bad', !r.ok && !r.empty);
      sentence.classList.toggle('err', !r.ok && !r.empty);
      if (r.empty) sentence.textContent = '';
      else if (!r.ok) sentence.textContent = r.errors.join(' ');
      else sentence.textContent = P.format(sch) + (line.condition ? ' ' + line.condition : '') + (r.notes && r.notes.length ? ' (' + r.notes.join(' ; ') + ')' : '');
    }

    /* Saisie rapide en une ligne : « 1MDSGC 3J si douleur » → rythme + durée dans la posologie, « si ... » dans la condition */
    input.addEventListener('input', function () {
      const m = /\s+((?:si|en cas|à renouveler)\b.*)$/i.exec(input.value);
      if (m) {
        line.condition = m[1].trim(); condIn.value = line.condition; syncCond();
        input.value = input.value.slice(0, m.index);
      }
      line.posoInput = input.value; sync(); onChange();
    });
    wrap.append(
      h('div', { class: 'rx-pos' }, input, h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Unité'), unitSel)),
      slotsEl, durEl, durCustom, h('div', { class: 'cond-row' }, h('span', { class: 'lbl' }, 'Condition'), condIn, condDl), condChips, sentence);
    sync();
    wrap.focusInput = function () { input.focus(); };
    return wrap;
  }

  /* ================== Traitements habituels ================== */
  function mapRoute(routes) {
    const r = String((routes && routes[0]) || '').toLowerCase();
    if (/orale|sublingual|buccal/.test(r)) return 'Orale';
    if (/cutan|transdermique|topique/.test(r)) return 'Cutanée';
    if (/inhal|respiratoire|nasale/.test(r)) return 'Inhalée';
    if (/sous-cutan|intramusculaire|intraveineuse|injectable/.test(r)) return 'Injectable';
    if (/ophtalm|oculaire/.test(r)) return 'Oculaire';
    if (/rectal/.test(r)) return 'Rectale';
    return r ? 'Autre' : 'Orale';
  }

  function substanceNames(d) {
    const out = [];
    (d.s || []).forEach(function (s) { out.push(s.n); (s.alt || []).forEach(function (a) { out.push(a); }); });
    return out.filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  }

  function treatmentSentence(t) {
    if (!t.posoInput) return '';
    const r = P.parse(t.posoInput, { defaultUnit: P.defaultUnitForForm(t.form || '') });
    if (r.empty) return '';
    return r.ok ? P.format(r.schedule) : 'Posologie non comprise : ' + r.errors.join(' ');
  }

  function tabTreatments() {
    const p = state.patient;
    const wrap = h('div', null);
    const picker = drugPicker({
      placeholder: 'Ajouter un traitement : tapez le nom ou la DCI...',
      onPick: function (r) {
        run(async function () {
          const d = await api.drugsGet(r.cis);
          const t = {
            id: L.genId(), kind: 'Prescrit', route: mapRoute(d.routes), cis: d.cis, drug: d.name, form: d.form,
            dosage: (d.s || []).map(function (s) { return s.d; }).filter(Boolean).join(' + '), substances: substanceNames(d), start: L.todayISO(),
          };
          p.treatments.push(t);
          A.markDirty();
          state.openTreatment = t.id;
          A.renderContent();
          A.renderCtx();
          A.renderTabs();
        });
      },
      onFree: function (text) {
        const t = { id: L.genId(), kind: 'Prescrit', route: 'Orale', drug: text, start: L.todayISO() };
        p.treatments.push(t);
        A.markDirty();
        state.openTreatment = t.id;
        A.renderContent();
        A.renderCtx();
        A.renderTabs();
      },
    });
    wrap.append(
      h('p', { class: 'hint' }, 'Traitement habituel : alertes de prescription et reprise en ordonnance. Posologie en code (1 MDS, 2 M 1 S, 1 T8).'),
      picker,
      A.listEditor(p.treatments, S.treatmentCols, {
        title: function (t) {
          const sen = treatmentSentence(t) || A.scheduleText(t);
          return [t.drug, t.dosage, sen ? '· ' + sen : '', t.stopped ? '[arrêté]' : ''].filter(Boolean).join(' ');
        },
        extra: function (t) {
          const s = treatmentSentence(t);
          return h('p', { class: 'computed' }, s);
        },
        addLabel: 'Ajouter un traitement', empty: 'Aucun traitement habituel.',
        newItem: function () { return { id: L.genId(), kind: 'Prescrit', route: 'Orale' }; },
        initialOpen: function () {
          const id = state.openTreatment;
          state.openTreatment = null;
          const i = p.treatments.findIndex(function (t) { return t.id === id; });
          return i >= 0 ? i : undefined;
        },
        onChange: function () { A.renderCtx(); A.renderTabs(); },
      }));
    if (state.focusPicker) { state.focusPicker = false; setTimeout(function () { picker.focusInput(); }, 0); }
    return wrap;
  }

  /* ================== Fiche d'information d'un médicament (base officielle) ================== */
  async function showDrugInfo(cis) {
    const d = await api.drugsGet(cis);
    if (!d) { A.notify('Médicament introuvable dans la base.', true); return; }
    const ext = function (url, text) {
      return h('a', { href: '#', class: 'link', onClick: function (e) { e.preventDefault(); run(function () { return api.openExternal(url); }); } }, text);
    };
    const body = h('div', { class: 'drug-info' });
    const row = function (k, v) { if (v) body.append(h('div', { class: 'di-row' }, h('span', { class: 'di-k' }, k), h('span', { class: 'di-v' }, v))); };
    row('Composition', (d.s || []).map(function (x) { return x.n + (x.d ? ' ' + x.d : ''); }).join(' ; '));
    row('Forme et voie', [d.form, (d.routes || []).join(', ')].filter(Boolean).join(' · '));
    row('Titulaire', d.holder);
    row('Classe ATC', d.atc);
    row('Générique', d.gen ? d.gen.type + ' (' + d.gen.label + ')' : '');
    row('Prescription et délivrance', (d.cpd || []).join(' ; '));
    if (d.mitm) row('Statut', 'Médicament d\'intérêt thérapeutique majeur');
    if (d.monitored) row('Surveillance', 'Surveillance renforcée');
    (d.rup || []).forEach(function (r) { row('Disponibilité', r.st + (r.since ? ' depuis le ' + r.since : '') + (r.until ? ', retour prévu ' + r.until : '')); });
    const sect = function (title, items, render) {
      if (!items || !items.length) return;
      body.append(h('h4', null, title));
      items.forEach(function (x) { body.append(render(x)); });
    };
    sect('Informations importantes (ANSM)', d.info, function (x) {
      return h('p', null, x.url ? ext(x.url, x.text) : x.text, h('span', { class: 'muted' }, ' · jusqu\'au ' + fmtDateS(x.to)));
    });
    sect('Service médical rendu (HAS)', d.smr, function (x) {
      return h('p', null, h('b', null, x.value + ' '), '(' + fmtDateS(x.date) + ') ' + x.text + ' ', x.url ? ext(x.url, 'Avis de la HAS') : null);
    });
    sect('Amélioration du service médical rendu (HAS)', d.asmr, function (x) {
      return h('p', null, h('b', null, 'ASMR ' + x.value + ' '), '(' + fmtDateS(x.date) + ') ' + x.text + ' ', x.url ? ext(x.url, 'Avis de la HAS') : null);
    });
    body.append(h('p', { class: 'source-note' }, 'Source : BDPM. Ne remplace pas le RCP.'));
    A.openModal(d.name, body, [{ label: 'Fermer', primary: true }], { wide: true });
  }
  function fmtDateS(iso) { return iso ? A.fmtDate(String(iso).slice(0, 10)) : ''; }

  /* ================== Ordonnances ================== */
  const ED = { work: null, preview: null, refs: {}, savedAt: null, busy: false };

  function aldList() { return (state.patient.admin.ald || []).filter(function (a) { return a.label; }); }

  function workFromRx(rx) {
    return {
      id: rx.id, date: rx.date, note: rx.note || '', validity: rx.validity || '', consultationId: rx.consultationId || '',
      lines: rx.lines.map(function (l) {
        if (l.kind === 'free') {
          return { id: l.id, kind: 'free', label: l.label, posoText: l.posoText, instructions: l.instructions || '', condition: l.condition || '', boxes: l.boxes || null, duration: l.duration || '', ald: !!l.ald, note: l.note || '', overrides: clone(l.overrides || {}) };
        }
        return { id: l.id, kind: 'drug', cis: l.drug.cis, cip13: l.drug.pres && l.drug.pres.cip13, name: l.drug.name, form: l.drug.form,
          posoInput: l.posoInput || '', boxes: l.boxesAuto ? null : l.boxes, instructions: l.instructions || '', condition: l.condition || '', ald: !!l.ald, note: l.note || '', overrides: clone(l.overrides || {}) };
      }),
    };
  }

  function buildInput() {
    const w = ED.work;
    return {
      id: w.id || undefined, date: w.date, note: w.note, validity: w.validity, consultationId: w.consultationId || '',
      lines: w.lines.map(function (l) {
        if (l.kind === 'free') return { id: l.id, kind: 'free', label: l.label, posoText: l.posoText, instructions: l.instructions, condition: l.condition, boxes: l.boxes, duration: l.duration, ald: l.ald, note: l.note, overrides: l.overrides };
        return { id: l.id, kind: 'drug', cis: l.cis, cip13: l.cip13, posoInput: l.posoInput, boxes: l.boxes, instructions: l.instructions, condition: l.condition, ald: l.ald, note: l.note, overrides: l.overrides };
      }),
    };
  }

  function upsertRx(rx) {
    const p = state.patient;
    const i = p.prescriptions.findIndex(function (r) { return r.id === rx.id; });
    if (i >= 0) p.prescriptions[i] = rx; else p.prescriptions.push(rx);
    A.renderTabs();
  }

  async function ensureSaved() {
    if (state.isNew || !state.patient.id || state.dirty) return A.savePatient();
    return true;
  }

  async function persist() {
    if (!ED.work || !ED.work.lines.length) return null;
    const p = state.patient;
    const rx = await api.rxSave(p.id, buildInput());
    ED.work.id = rx.id;
    state.rxOpen = rx.id;
    ED.savedAt = new Date();
    upsertRx(rx);
    updateSummary();
    return rx;
  }
  const persistLater = debounce(function () { run(persist); }, 1200);

  const previewLater = debounce(function () {
    if (!ED.work) return;
    const my = ++ED.seq;
    run(async function () {
      const r = await api.rxPreview(state.patient.id, buildInput());
      if (my !== ED.seq || !ED.work) return;
      ED.preview = r;
      applyPreview();
    });
  }, 120);
  ED.seq = 0;

  function changed() { previewLater(); persistLater(); try { drawLivePreview(); } catch (e) {} }

  function lineById(id) { return ED.work.lines.find(function (l) { return l.id === id; }); }

  function alertNode(a, line) {
    const el = h('div', { class: 'alert ' + a.severity + (a.override ? ' done' : ''), 'data-rule': a.ruleId },
      h('div', { class: 'a-title' }, a.title), h('div', { class: 'a-detail' }, a.detail));
    if (a.override) {
      el.append(h('div', { class: 'a-just' }, h('span', null, 'Acquittée' + (a.override.reason && a.override.reason !== 'Alerte acquittée' ? ' : ' + a.override.reason : '')),
        h('button', { type: 'button', class: 'link', onClick: function () { delete line.overrides[a.key]; changed(); } }, 'Annuler')));
    } else if (a.severity === 'danger' || a.severity === 'warning') {
      const why = h('input', { type: 'text', placeholder: 'Justification (facultative)', 'aria-label': 'Justification' });
      const go = function () { line.overrides[a.key] = { reason: why.value.trim() || 'Alerte acquittée' }; changed(); };
      why.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      el.append(h('div', { class: 'a-just' }, why, h('button', { type: 'button', class: 'btn small', 'data-act': 'ack', onClick: go }, 'Acquitter')));
    }
    return el;
  }

  /* Prescription sans rapport apparent avec le motif de la consultation (client seulement, non bloquant). */
  function nrmTxt(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function offMotif(w, c) {
    try {
      const cid = ED.work && ED.work.consultationId;
      const cons = cid && (state.patient.consultations || []).find(function (x) { return x.id === cid; });
      if (!cons || !cons.reason || !window.DMCare) return null;
      const ev = window.DMCare.evaluate(state.patient, { motif: cons.reason, today: L.todayISO() });
      if (!ev.situations || !ev.situations.length || !ev.prescriptions.length) return null;
      const subs = c && c.drug ? (c.drug.s || []).map(function (x) { return nrmTxt(x.n); }) : [nrmTxt(w.label)];
      const pool = nrmTxt(ev.prescriptions.map(function (x) { return [x.label, x.sub, x.text].join(' '); }).join(' ') + ' ' + (state.patient.treatments || []).filter(function (t) { return !t.stopped; }).map(function (t) { return t.drug; }).join(' ') + ' ' + cons.reason);
      const hit = subs.some(function (n) { const k = n.split(/[\s,]+/)[0]; return k && k.length > 3 && pool.indexOf(k) >= 0; });
      return hit ? null : cons.reason;
    } catch (e) { return null; }
  }

  /* Posologie et durée habituelles proposées d'après le médicament et le patient. */
  function showUsual(w, ref, u) {
    const box = ref.usual;
    box.textContent = '';
    if (!u || (!u.poso && !(u.why && u.why.length))) { box.hidden = true; return; }
    if (u.poso && w.fresh && !w.posoInput && !w.autoDone) {
      w.autoDone = true;
      w.posoInput = u.poso;
      notify('Posologie habituelle appliquée : ' + u.text + '. Modifiable.');
      renderEditorLines(); changed();
      return;
    }
    const same = u.poso && String(w.posoInput || '').replace(/\s+/g, '').toLowerCase() === u.poso.replace(/\s+/g, '').toLowerCase();
    box.hidden = false;
    box.append(h('div', { class: 'ru-title' }, u.poso ? (same ? 'Posologie habituelle (appliquée)' : 'Posologie habituelle proposée') : 'Posologie'));
    if (u.poso) {
      box.append(h('div', { class: 'ru-text' }, u.text + '.'));
      if (!same) box.append(h('button', { type: 'button', class: 'btn small', 'data-act': 'apply-usual', onClick: function () { w.posoInput = u.poso; renderEditorLines(); changed(); } }, 'Appliquer cette posologie'));
    }
    (u.why || []).forEach(function (t) { box.append(h('div', { class: 'ru-why' }, t)); });
    box.append(h('div', { class: 'ru-src hint' }, 'Posologie usuelle (hors fiche, à valider).'));
  }

  function eur(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }

  async function addRecommended(e) {
    let hit = null;
    if (e.sub) { try { hit = await api.drugsResolve(e.sub, e.strength || '', e.form || ''); } catch (_) { hit = null; } }
    if (hit) ED.work.lines.push({ id: L.genId(), kind: 'drug', cis: hit.cis, cip13: '', name: hit.name, form: hit.form, posoInput: '', boxes: null, ald: false, note: '', instructions: '', overrides: {} });
    else ED.work.lines.push({ id: L.genId(), kind: 'free', label: e.label, posoText: e.text || '', instructions: '', boxes: null, duration: '', ald: false, note: '', overrides: {} });
    renderEditorLines(); changed();
  }

  function drawExtras(pv) {
    const rv = ED.refs.review, ct = ED.refs.cost;
    if (!rv || !ct) return;
    rv.textContent = ''; ct.textContent = '';
    const r = pv.review;
    if (r) {
      const flagged = (r.items || []).filter(function (i) { return i.title; });
      if (!r.evaluated && r.message && ED.work.lines.length) rv.append(h('p', { class: 'hint' }, r.message));
      if (r.evaluated && ED.work.lines.length) {
        if (!flagged.length) rv.append(h('p', { class: 'ok-text' }, 'Cohérence avec le motif (' + r.situations.map(function (s) { return s.label; }).join(', ') + ') : aucune ligne hors recommandation.'));
        flagged.forEach(function (i) {
          const box = h('div', { class: 'rx-rv ' + (i.level === 'danger' ? 'danger' : 'warning'), 'data-rv': i.status },
            h('b', null, i.name + ' : ' + i.title), h('div', { class: 'a-detail' }, i.detail));
          if (i.propose && i.propose.length) {
            const row = h('div', { class: 'row-actions' });
            i.propose.forEach(function (e) {
              row.append(h('button', { type: 'button', class: 'btn small', 'data-act': 'add-reco', onClick: function () { run(function () { return addRecommended(e); }); } }, 'Ajouter ' + e.label));
            });
            row.append(h('button', { type: 'button', class: 'btn small danger-outline', 'data-act': 'drop-line', onClick: function () {
              const k = ED.work.lines.findIndex(function (w) { return w.id === i.lineId; });
              if (k >= 0) { ED.work.lines.splice(k, 1); renderEditorLines(); changed(); }
            } }, 'Retirer cette ligne'));
            box.append(row);
          }
          if (r.fiche && r.fiche.length && i.status === 'unrelated') {
            box.append(h('div', { class: 'hint' }, 'Ce que disent les fiches : ' + r.fiche.map(function (f) { return f.title + (f.detail ? ' (' + f.detail.slice(0, 160) + ')' : ''); }).join(' ; ')));
          }
          const lk = (r.situations.find(function (s) { return s.lib; }) || {}).lib;
          if (lk && A.actions.libraryPage) box.append(h('button', { type: 'button', class: 'link', onClick: function () { run(function () { return (A.actions.libraryPopup || A.actions.libraryPage)(lk); }); } }, 'Ouvrir la fiche'));
          rv.append(box);
        });
      }
    }
    const c = pv.cost;
    if (c && ED.work.lines.length) {
      const rows = pv.rx.lines.map(function (l) {
        const x = c.lines[l.id];
        if (!x || !x.known) return h('tr', null, h('td', null, (l.drug && l.drug.name) || l.label || 'Ligne libre'), h('td', { colspan: '4', class: 'hint' }, x ? x.reason : ''));
        const alt = x.alt;
        return h('tr', { 'data-cost-line': l.id }, h('td', null, l.drug.name, h('div', { class: 'hint' }, x.boxes + ' boîte' + (x.boxes > 1 ? 's' : '') + ' × ' + eur(x.unit) + (x.reimbursable ? ' · remboursé ' + Math.round(x.rate * 100) + ' %' : ' · non remboursable'))),
          h('td', null, eur(x.total)), h('td', null, eur(x.insurer)), h('td', null, h('b', null, eur(x.patient))),
          h('td', null, alt ? h('button', { type: 'button', class: 'btn small', 'data-act': 'use-generic', title: alt.name, onClick: function () {
            const w = lineById(l.id); if (w) { w.cis = alt.cis; w.cip13 = alt.cip13; w.name = alt.name; renderEditorLines(); changed(); }
          } }, 'Générique : économie ' + eur(alt.saving)) : ''));
      });
      ct.append(h('h4', null, 'Coût estimé de l\'ordonnance'),
        h('p', { class: 'hint' }, 'Couverture : ' + c.coverage.label),
        h('table', { class: 'rx-cost-table' }, h('thead', null, h('tr', null, ['Médicament', 'Prix public', 'Assurance maladie', 'Reste à charge', ''].map(function (t) { return h('th', null, t); }))),
          h('tbody', null, rows),
          h('tfoot', null, h('tr', null, h('td', null, h('b', null, 'Total')), h('td', null, h('b', null, eur(c.total))), h('td', null, eur(c.insurer)), h('td', null, h('b', { 'data-cost-patient': '1' }, eur(c.patient))), h('td', null)))),
        c.mutuelle > 0 && c.coverage.kind !== 'none' && c.coverage.kind !== 'ame' && c.coverage.kind !== 'c2s' ? h('p', { class: 'hint' }, 'Si la complémentaire prend en charge le ticket modérateur (' + eur(c.mutuelle) + '), il reste environ ' + eur(c.afterMutuelle) + ' à payer.') : null,
        c.tips.map(function (t) { return h('p', { class: 'rx-rv warning' }, t); }),
        h('p', { class: 'hint' }, c.note));
    }
  }

  function applyPreview() {
    const pv = ED.preview;
    if (!pv) return;
    drawExtras(pv);
    const byId = {};
    pv.rx.lines.forEach(function (l) { byId[l.id] = l; });
    ED.work.lines.forEach(function (w) {
      const ref = ED.refs[w.id];
      const c = byId[w.id];
      if (!ref || !c) return;
      const lineAlerts = pv.alerts.filter(function (a) { return a.lineId === w.id; });
      ref.card.classList.toggle('has-danger', lineAlerts.some(function (a) { return a.severity === 'danger' && !a.override; }));
      ref.alerts.textContent = '';
      lineAlerts.forEach(function (a) { ref.alerts.append(alertNode(a, w)); });
      const om = offMotif(w, c);
      if (om && !w.offAck) {
        ref.alerts.append(h('div', { class: 'alert warning', 'data-rule': 'hors-motif' }, h('div', { class: 'a-title' }, 'Sans rapport apparent avec le motif'),
          h('div', { class: 'a-detail' }, 'Ce médicament ne correspond ni aux propositions pour « ' + om + ' » ni aux traitements du dossier. À confirmer.'),
          h('div', { class: 'a-just' }, h('button', { type: 'button', class: 'btn small', 'data-act': 'ack', onClick: function () { w.offAck = true; applyPreview(); } }, 'Acquitter'))));
      }
      if (w.kind === 'drug' && ref.usual) showUsual(w, ref, pv.usual && pv.usual[w.id]);
      if (w.kind === 'drug' && ref.plan) {
        const pl = c.plan;
        let txt = '';
        if (pl && pl.total != null) {
          txt = 'Total : ' + P.qtyText(pl.total, pl.unit);
          if (pl.pack) txt += ' · conditionnement ' + P.qtyText(pl.pack.total, pl.pack.unit) + ' → ' + (c.boxes || '?') + ' boîte(s)';
        } else if (pl && pl.daily != null) txt = P.qtyText(pl.daily, pl.unit) + ' par jour. Indiquez une durée pour calculer les boîtes.';
        if (pl && pl.notes && pl.notes.length) txt = pl.notes.join(' ; ') + (txt ? ' · ' + txt : '');
        ref.plan.textContent = txt;
        if (c.drug) {
          ref.dci.textContent = (c.drug.s || []).map(function (s) { return s.n + (s.d ? ' ' + s.d : ''); }).join(' + ') + (c.drug.form ? ' · ' + c.drug.form : '');
          const pres = c.drug.presList || [];
          if (ref.pres && ref.pres.options.length !== pres.length) {
            ref.pres.textContent = '';
            pres.forEach(function (x) { ref.pres.append(h('option', { value: x.cip13 }, x.label)); });
          }
          if (ref.pres && c.drug.pres) ref.pres.value = c.drug.pres.cip13;
          if (!w.form) w.form = c.drug.form;
          ref.chips.textContent = '';
          if (c.drug.gen) ref.chips.append(h('span', { class: 'chip ' + (c.drug.gen.type === 'princeps' ? 'blue' : 'grey') }, c.drug.gen.type === 'princeps' ? 'Princeps' : 'Générique'));
        }
        ref.boxes.setAttribute('placeholder', c.boxesAuto && c.boxes ? 'auto : ' + c.boxes : 'auto');
      }
    });
    updateSummary();
  }

  /* Zone de droite : l'ordonnance telle qu'elle sera imprimée, ligne après ligne, mise à jour à chaque saisie */
  function drawLivePreview() {
    const box = ED.refs && ED.refs.liveBox;
    if (!box || !ED.work) return;
    const byId = {};
    if (ED.preview && ED.preview.rx) ED.preview.rx.lines.forEach(function (l) { byId[l.id] = l; });
    const lines = ED.work.lines.map(function (w) {
      const c = byId[w.id];
      let poso = '', dci = '', qtyText = '';
      if (w.kind === 'free') poso = w.posoText || '';
      else {
        try { poso = c && c.schedule ? P.format(c.schedule) : (w.posoInput || ''); } catch (e) { poso = w.posoInput || ''; }
        if (c && c.drug) {
          dci = (c.drug.s || []).map(function (x) { return x.n + (x.d ? ' ' + x.d : ''); }).join(' + ');
          if (c.boxes) qtyText = c.boxes + ' boîte' + (c.boxes > 1 ? 's' : '') + (c.drug.pres && c.drug.pres.label ? ' (' + c.drug.pres.label + ')' : '');
        }
      }
      return { id: w.id, kind: 'free', label: (c && c.drug && c.drug.name) || w.name || w.label || '', dci: dci, posoText: poso, duration: w.kind === 'free' ? (w.duration || '') : '', condition: w.condition || '', qtyText: qtyText, boxes: w.boxes, instructions: w.instructions || '', ald: !!w.ald };
    }).filter(function (l) { return l.label; });
    box.textContent = '';
    box.append(h('div', { class: 'rx-preview-ttl' }, 'Ordonnance en cours'));
    if (!lines.length) { box.append(h('p', { class: 'empty' }, 'Les médicaments ajoutés à gauche apparaissent ici, ligne après ligne.')); return; }
    const sheet = printSheet({ id: 'live', date: ED.work.date, validity: ED.work.validity, number: '', lines: lines });
    sheet.classList.add('show-preview', 'live');
    box.append(sheet);
  }

  function updateSummary() {
    const s = ED.refs.summary;
    if (!s || !ED.work) return;
    const pv = ED.preview;
    const blocking = pv ? pv.blocking : 0;
    const errors = pv ? pv.errors : [];
    const warnings = pv ? pv.alerts.filter(function (a) { return a.severity === 'warning'; }).length : 0;
    const msgs = [];
    if (errors.length) msgs.push(errors[0] + (errors.length > 1 ? ' (+' + (errors.length - 1) + ')' : ''));
    if (blocking) msgs.push(blocking + ' alerte(s) grave(s) à justifier');
    if (warnings) msgs.push(warnings + ' avertissement(s)');
    s.status.textContent = msgs.length ? msgs.join(' · ') : (ED.work.lines.length ? 'Prête à valider' : 'Ajoutez un médicament');
    s.status.className = 'rx-status ' + (errors.length || blocking ? 'warn-text' : 'ok-text');
    s.validate.disabled = !!(errors.length || blocking || ED.busy);
    s.saved.textContent = ED.savedAt ? 'Brouillon enregistré à ' + hhmm(ED.savedAt) : (ED.work.id ? '' : 'Non enregistré');
  }

  function lineCard(w, idx) {
    const refs = {};
    const card = h('div', { class: 'rx-line' + ((ED.open && ED.open[w.id]) ? ' open' : ''), 'data-line': w.id });
    const dci = h('div', { class: 'rx-dci' });
    const chips = h('span', { class: 'chips' });
    const alerts = h('div', { class: 'rx-alerts' });
    const move = function (d) {
      const i = ED.work.lines.indexOf(w), j = i + d;
      if (j < 0 || j >= ED.work.lines.length) return;
      ED.work.lines.splice(i, 1); ED.work.lines.splice(j, 0, w);
      renderEditorLines(); changed();
    };
    const head = h('div', { class: 'rx-line-head' },
      h('div', { class: 'ttl' }, h('div', { class: 'rx-name' }, w.kind === 'free' ? 'Ligne libre' : w.name, ' ', chips), dci),
      w.kind === 'free' ? null : h('button', { type: 'button', class: 'link', 'data-info': '1', title: 'Informations officielles sur ce médicament', onClick: function () { run(function () { return showDrugInfo(w.cis); }); } }, 'Infos'),
      w.kind === 'free' ? null : h('button', { type: 'button', class: 'link rx-toggle', 'data-act': 'rx-toggle', title: 'Détails de la posologie, durée, boîtes', onClick: function (e) {
        ED.open = ED.open || {}; ED.open[w.id] = !ED.open[w.id]; card.classList.toggle('open', !!ED.open[w.id]); e.currentTarget.textContent = ED.open[w.id] ? 'Réduire' : 'Détails';
      } }, (ED.open && ED.open[w.id]) ? 'Réduire' : 'Détails'),
      h('button', { type: 'button', class: 'link', title: 'Monter', 'aria-label': 'Monter', onClick: function () { move(-1); } }, '↑'),
      h('button', { type: 'button', class: 'link', title: 'Descendre', 'aria-label': 'Descendre', onClick: function () { move(1); } }, '↓'),
      h('button', { type: 'button', class: 'link danger', 'aria-label': 'Retirer cette ligne', 'data-remove': '1', onClick: function () {
        ED.work.lines = ED.work.lines.filter(function (x) { return x !== w; });
        delete ED.refs[w.id];
        renderEditorLines(); changed();
      } }, 'Retirer'));
    card.append(head);

    if (w.kind === 'free') {
      const lbl = h('input', { type: 'text', placeholder: 'Médicament, préparation ou produit', 'aria-label': 'Nom du médicament' });
      lbl.value = w.label || '';
      lbl.addEventListener('input', function () { w.label = lbl.value; changed(); });
      const pos = h('input', { type: 'text', placeholder: 'Posologie en toutes lettres (ex. 1 application le soir pendant 10 jours)', 'aria-label': 'Posologie' });
      pos.value = w.posoText || '';
      pos.addEventListener('input', function () { w.posoText = pos.value; changed(); });
      const qty = h('input', { type: 'text', placeholder: 'Quantité ou durée (ex. 1 tube, 3 mois)', 'aria-label': 'Quantité' });
      qty.value = w.duration || '';
      qty.addEventListener('input', function () { w.duration = qty.value; changed(); });
      card.append(h('div', { class: 'grid' },
        h('label', { class: 'fld wide' }, h('span', { class: 'lbl' }, 'Nom'), lbl),
        h('label', { class: 'fld wide' }, h('span', { class: 'lbl' }, 'Posologie'), pos),
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Quantité ou durée'), qty)));
      refs.focus = function () { lbl.focus(); };
    } else {
      const poso = posologyControls(w, changed);
      const pres = h('select', { 'aria-label': 'Présentation' });
      const boxes = h('input', { type: 'number', min: 1, max: 99, step: 1, placeholder: 'auto', 'aria-label': 'Nombre de boîtes' });
      boxes.value = w.boxes || '';
      boxes.addEventListener('input', function () { w.boxes = boxes.value ? Number(boxes.value) : null; changed(); });
      pres.addEventListener('change', function () { w.cip13 = pres.value; changed(); });
      const plan = h('div', { class: 'source-note' });
      const usual = h('div', { class: 'rx-usual', hidden: true });
      card.append(poso, usual,
        h('details', { class: 'rx-more' }, h('summary', null, 'Présentation et boîtes'),
          h('div', { class: 'rx-meta' },
            h('label', { class: 'fld' }, h('span', null, 'Présentation'), pres),
            h('label', { class: 'fld' }, h('span', null, 'Boîtes'), boxes)),
          plan));
      Object.assign(refs, { plan: plan, pres: pres, boxes: boxes, usual: usual });
      refs.focus = poso.focusInput;
    }

    const instr = h('input', { type: 'text', placeholder: 'Instruction (facultatif) : ex. à prendre pendant les repas', 'aria-label': 'Instruction' });
    instr.value = w.instructions || '';
    instr.addEventListener('input', function () { w.instructions = instr.value; changed(); });
    const foot = h('div', { class: 'rx-meta' });
    if (aldList().length) {
      const cb = h('input', { type: 'checkbox' });
      cb.checked = !!w.ald;
      cb.addEventListener('change', function () { w.ald = cb.checked; changed(); });
      foot.append(h('label', { class: 'chk small' }, cb, h('span', null, 'En rapport avec l\'ALD')));
    }
    card.append(foot, alerts);
    Object.assign(refs, { card: card, dci: dci, chips: chips, alerts: alerts });
    ED.refs[w.id] = refs;
    return card;
  }

  function renderEditorLines() {
    const box = ED.refs.linesBox;
    box.textContent = '';
    ED.work.lines.forEach(function (w, i) { box.append(lineCard(w, i)); });
    if (!ED.work.lines.length) box.append(h('p', { class: 'empty' }, 'Aucune ligne. Rechercher un médicament.'));
    applyPreview();
  }

  function addDrug(r) {
    run(async function () {
      const known = (ED.common || []).find(function (x) { return x.cis === r.cis; });
      const w = { id: L.genId(), kind: 'drug', cis: r.cis, cip13: (known && known.cip13) || '', name: r.name, form: r.form, posoInput: (known && known.posoInput) || '', boxes: null, ald: false, note: '', instructions: '', overrides: {} };
      if (!known) w.fresh = true;
      ED.work.lines.push(w);
      if (known) notify('Posologie habituelle reprise : ' + known.posoInput);
      renderEditorLines();
      changed();
      const ref = ED.refs[w.id];
      if (ref && ref.focus) setTimeout(ref.focus, 0);
    });
  }

  function addFree(text) {
    const w = { id: L.genId(), kind: 'free', label: text || '', posoText: '', instructions: '', boxes: null, duration: '', ald: false, note: '', overrides: {} };
    ED.work.lines.push(w);
    renderEditorLines();
    changed();
    const ref = ED.refs[w.id];
    if (ref && ref.focus) setTimeout(ref.focus, 0);
  }

  function importHabitual() {
    const p = state.patient;
    const act = R.activeTreatments(p).filter(function (t) { return t.drug; });
    if (!act.length) { notify('Aucun traitement habituel en cours à reprendre.', true); return; }
    const checks = act.map(function (t) {
      const cb = h('input', { type: 'checkbox' });
      cb.checked = true;
      return { t: t, cb: cb };
    });
    const body = h('div', null, h('p', { class: 'hint' }, 'Cochez les traitements à reprendre dans cette ordonnance.'),
      checks.map(function (c) {
        return h('label', { class: 'chk small' }, c.cb, h('span', null, h('b', null, c.t.drug), ' ', [c.t.dosage, c.t.posoInput || A.scheduleText(c.t)].filter(Boolean).join(' · ')));
      }));
    A.openModal('Reprendre le traitement habituel', body, [
      { label: 'Annuler', onClick: function (close) { close(); } },
      { label: 'Ajouter à l\'ordonnance', primary: true, onClick: function (close) {
        checks.filter(function (c) { return c.cb.checked; }).forEach(function (c) {
          const t = c.t;
          if (t.cis) {
            ED.work.lines.push({ id: L.genId(), kind: 'drug', cis: t.cis, cip13: '', name: t.drug, form: t.form, posoInput: t.posoInput || '', boxes: null, ald: false, note: '', instructions: '', overrides: {} });
          } else {
            ED.work.lines.push({ id: L.genId(), kind: 'free', label: [t.drug, t.dosage].filter(Boolean).join(' '), posoText: treatmentSentence(t) || A.scheduleText(t), instructions: '', boxes: null, duration: '', ald: false, note: '', overrides: {} });
          }
        });
        close();
        renderEditorLines();
        changed();
      } },
    ]);
  }

  async function validateCurrent() {
    if (!window.confirm('Valider l\'ordonnance ? Elle ne sera plus modifiable (duplication ou annulation possibles).')) return;
    ED.busy = true; updateSummary();
    try {
      await ensureSaved();
      const saved = await persist();
      if (!saved) throw new Error('L\'ordonnance est vide.');
      const rx = await api.rxValidate(state.patient.id, saved.id, {});
      upsertRx(rx);
      if (rx.addedTreatments && rx.addedTreatments.length) {
        rx.addedTreatments.forEach(function (t) { state.patient.treatments.push(t); });
        A.renderTabs();
        setTimeout(function () { notify(rx.addedTreatments.map(function (t) { return t.drug; }).join(', ') + ' : ajouté au traitement habituel (durée longue). Réévaluation prévue le ' + A.fmtDate(rx.addedTreatments[0].reviewAt) + '.'); }, 50);
      }
      const stay = !!ED.embedFor;
      ED.work = null; ED.preview = null; ED.refs = {};
      ED.embedView = stay ? rx.id : null; if (!stay) ED.embedFor = null;
      state.rxOpen = stay ? null : rx.id;
      notify('Ordonnance ' + rx.number + ' validée.');
      A.renderContent();
    } finally { ED.busy = false; }
  }

  function editor() {
    const p = state.patient;
    const wrap = h('div', { class: 'rx-editor' + (ED.embedFor ? ' rx-embed' : '') });
    const left = h('div', { class: 'rx-left' });
    ED.refs = {};
    ED.refs.liveBox = h('aside', { class: 'rx-preview', 'aria-label': 'Ordonnance en cours' });
    ED.preview = null;
    const date = h('input', { type: 'date', 'aria-label': 'Date de l\'ordonnance' });
    date.value = ED.work.date;
    date.addEventListener('change', function () { ED.work.date = date.value || L.todayISO(); changed(); });
    const validity = h('input', { type: 'text', placeholder: 'ex. à renouveler 2 fois, valable 3 mois', 'aria-label': 'Mentions' });
    validity.value = ED.work.validity;
    validity.addEventListener('input', function () { ED.work.validity = validity.value; changed(); });
    const picker = drugPicker({ onPick: addDrug, onFree: addFree });
    const commonBox = h('div', { class: 'rx-common', hidden: true });
    function drawCommon() {
      commonBox.textContent = '';
      const items = (ED.common || []).slice(0, 8);
      commonBox.hidden = !items.length;
      if (!items.length) return;
      commonBox.append(h('span', { class: 'hint' }, 'Vos prescriptions courantes :'));
      items.forEach(function (x) {
        commonBox.append(h('button', { type: 'button', class: 'chip-btn rx-chip', 'data-key': x.key, title: 'Ajouter avec la posologie habituelle', onClick: function () {
          if (x.kind === 'free') { addFree(x.label); const w = ED.work.lines[ED.work.lines.length - 1]; w.posoText = x.posoText || ''; w.duration = x.duration || ''; renderEditorLines(); changed(); return; }
          addDrug({ cis: x.cis, name: x.name, form: x.form });
        } }, (x.name || x.label) + (x.posoInput ? ' · ' + x.posoInput : '')));
      });
    }
    (function loadCommon() {
      const cons = (p.consultations || []).find(function (c) { return c.id === ED.work.consultationId; });
      api.rxCommon(cons ? cons.reason : '').then(function (res) { ED.common = res.items || []; drawCommon(); }).catch(function () {});
    })();
    ED.refs.linesBox = h('div', { class: 'rx-lines' });
    ED.refs.review = h('div', { class: 'rx-review', 'data-review': '1' });
    ED.refs.cost = h('div', { class: 'rx-cost', 'data-cost': '1' });
    const status = h('span', { class: 'rx-status' }), saved = h('span', { class: 'source-note' });
    const validate = h('button', { type: 'button', class: 'btn primary', onClick: function () { run(validateCurrent); } }, 'Valider l\'ordonnance');
    ED.refs.summary = { status: status, saved: saved, validate: validate };
    const back = h('button', { type: 'button', class: 'btn', onClick: function () {
      run(async function () { const cid = ED.work.consultationId; if (ED.work.lines.length) await persist(); ED.work = null; ED.embedFor = null; ED.embedView = null; state.rxOpen = null; if (cid) A.returnToConsult(cid); else A.renderContent(); });
    } }, ED.embedFor ? 'Fermer (le brouillon est gardé)' : ED.work.consultationId ? 'Retour à la consultation' : 'Retour aux ordonnances');
    const del = h('button', { type: 'button', class: 'btn danger-outline', onClick: function () {
      if (!window.confirm('Supprimer ce brouillon d\'ordonnance ?')) return;
      run(async function () {
        if (ED.work.id) {
          await api.rxDelete(p.id, ED.work.id);
          p.prescriptions = p.prescriptions.filter(function (r) { return r.id !== ED.work.id; });
        }
        ED.work = null; ED.embedFor = null; ED.embedView = null; state.rxOpen = null; A.renderContent(); A.renderTabs();
      });
    } }, 'Supprimer le brouillon');
    left.append(
      h('div', { class: 'row-actions' }, back, h('span', { class: 'spacer' }), del),
      ED.embedFor ? '' : h('h3', null, 'Nouvelle ordonnance'),
      h('div', { class: 'grid' },
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Date'), date),
        h('label', { class: 'fld wide' }, h('span', { class: 'lbl' }, 'Mentions (renouvellement, validité)'), validity),
        (!ED.embedFor && (p.consultations || []).length) ? h('label', { class: 'fld wide' }, h('span', { class: 'lbl' }, 'Consultation liée (pour contrôler la cohérence avec le motif)'),
          (function () {
            const sel = h('select', { 'data-consult': '1' }, h('option', { value: '' }, 'Aucune'),
              (p.consultations || []).slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).slice(0, 15).map(function (c) {
                return h('option', { value: c.id }, A.fmtDate(c.date) + (c.reason ? ' · ' + c.reason.slice(0, 60) : ''));
              }));
            sel.value = ED.work.consultationId || '';
            sel.addEventListener('change', function () { ED.work.consultationId = sel.value; changed(); });
            return sel;
          })()) : null),
      h('h3', null, 'Médicaments'),
      picker,
      commonBox,
      ED.refs.linesBox,
      ED.refs.review,
      ED.refs.cost,
      window.DMAI ? window.DMAI.reviewBlock(function () {
        return ED.work.lines.map(function (l) { return [l.name || l.label, l.posoInput || l.posoText, l.duration].filter(Boolean).join(' ').trim(); }).filter(Boolean);
      }) : null,
      h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn small', onClick: function () { addFree(''); } }, '+ Ligne libre'),
        h('button', { type: 'button', class: 'btn small', onClick: importHabitual }, 'Reprendre le traitement habituel')),
      h('div', { class: 'rx-summary' }, status, h('span', { class: 'spacer' }), saved, validate));
    wrap.append(h('div', { class: 'rx-split' }, left, ED.refs.liveBox));
    renderEditorLines();
    updateSummary();
    previewLater();
    setTimeout(function () { if (ED.work && !ED.work.lines.length) picker.focusInput(); }, 0);
    return wrap;
  }

  /* ---------- Ordonnance validée : lecture, impression, renouvellement ---------- */
  function lineLines(l) {
    if (l.kind === 'free') {
      return { name: l.label, dci: l.dci || '', poso: [l.posoText, l.duration ? '(' + l.duration + ')' : '', l.condition].filter(Boolean).join(' '), qty: l.qtyText || (l.boxes ? l.boxes + ' boîte' + (l.boxes > 1 ? 's' : '') : ''), instr: l.instructions };
    }
    const dci = (l.drug.s || []).map(function (s) { return s.n + (s.d ? ' ' + s.d : ''); }).join(' + ');
    const qty = l.boxes ? l.boxes + ' boîte' + (l.boxes > 1 ? 's' : '') + (l.drug.pres && l.drug.pres.label ? ' (' + l.drug.pres.label + ')' : '') : '';
    return { name: l.drug.name, dci: dci, poso: P.format(l.schedule) + (l.condition ? ' ' + l.condition : ''), qty: qty, instr: l.instructions };
  }

  function printSheet(rx) {
    const p = state.patient;
    const pr = rx.practitioner || (state.settings && state.settings.practitioner) || {};
    const age = L.computeAge(p.identity.birthDate);
    const sheet = h('div', { class: 'print-sheet', 'data-sheet': rx.id });
    const nm = pr.name ? (/^(dr|docteur|pr)\b/i.test(pr.name.trim()) ? pr.name.trim() : 'Dr ' + pr.name.trim()) : 'Praticien (à renseigner dans les réglages)';
    sheet.append(h('div', { class: 'ps-head' },
      h('div', { class: 'ps-doc' }, h('h1', null, nm), h('div', { class: 'ps-role' }, 'Médecin'),
        pr.rpps ? h('div', null, 'N° RPPS : ' + pr.rpps) : null, pr.address ? h('div', null, pr.address) : null, pr.phone ? h('div', null, 'Tél. : ' + pr.phone) : null),
      h('div', { class: 'ps-meta' }, h('div', null, 'Le ' + A.fmtDate(rx.date)), h('div', { class: 'ps-num' }, rx.number ? 'N° ' + rx.number : 'Brouillon'))));
    const sex = p.identity.sex ? p.identity.sex : '';
    sheet.append(h('div', { class: 'ps-pt' }, h('div', { class: 'ps-pt-lbl' }, 'Patient'), h('div', { class: 'ps-pt-name' }, L.displayName(p.identity)),
      h('div', { class: 'ps-pt-sub' }, [sex, p.identity.birthDate ? 'né(e) le ' + A.fmtDate(p.identity.birthDate) : '', age ? '(' + L.ageLabel(age) + ')' : ''].filter(Boolean).join(' · '))));
    sheet.append(h('div', { class: 'ps-title' }, 'Ordonnance'));
    const hasAld = rx.lines.some(function (l) { return l.ald; });
    let n = 0;
    function addGroup(title, lines) {
      if (title && lines.length) sheet.append(h('div', { class: 'ps-zone' }, title));
      lines.forEach(function (l) {
        const x = lineLines(l); n++;
        sheet.append(h('div', { class: 'ps-line' },
          h('div', { class: 'ps-n' }, String(n) + '.'),
          h('div', { class: 'ps-body' }, h('div', { class: 'n' }, x.name), x.dci ? h('div', { class: 'd' }, x.dci) : null,
            h('div', { class: 'ps-poso' }, x.poso), x.qty ? h('div', { class: 'd' }, 'Quantité : ' + x.qty) : null, x.instr ? h('div', { class: 'd' }, x.instr) : null)));
      });
    }
    if (hasAld) {
      addGroup('En rapport avec l\'affection de longue durée', rx.lines.filter(function (l) { return l.ald; }));
      addGroup('Sans rapport avec l\'affection de longue durée', rx.lines.filter(function (l) { return !l.ald; }));
    } else addGroup('', rx.lines);
    if (rx.validity) sheet.append(h('div', { class: 'ps-valid' }, rx.validity));
    sheet.append(h('div', { class: 'ps-sign' }, h('div', { class: 'ps-sign-lbl' }, 'Signature et cachet du prescripteur'), h('div', { class: 'ps-sign-box' })));
    return sheet;
  }

  function printRx(rx) {
    document.body.classList.add('printing-rx');
    try { window.print(); } finally { document.body.classList.remove('printing-rx'); }
    run(function () { return api.rxMarkPrinted(state.patient.id, rx.id); });
  }

  function viewer(rx) {
    const p = state.patient;
    const wrap = h('div', { class: 'rx-viewer' });
    const cancelled = rx.status === 'cancelled';
    wrap.append(h('div', { class: 'row-actions no-print' },
      h('button', { type: 'button', class: 'btn', onClick: function () { state.rxOpen = null; A.renderContent(); } }, 'Retour aux ordonnances'),
      h('span', { class: 'spacer' }),
      h('button', { type: 'button', class: 'btn primary', onClick: function () { printRx(rx); } }, 'Imprimer'),
      h('button', { type: 'button', class: 'btn', onClick: function () {
        run(async function () {
          const d = await api.rxDuplicate(p.id, rx.id);
          upsertRx(d);
          ED.work = workFromRx(d); state.rxOpen = d.id;
          notify('Nouveau brouillon créé à partir de l\'ordonnance ' + rx.number + '.');
          A.renderContent();
        });
      } }, 'Renouveler (dupliquer)'),
      cancelled ? null : h('button', { type: 'button', class: 'btn danger-outline', onClick: function () {
        run(async function () {
          const reason = await A.askText('Annuler l\'ordonnance ' + rx.number, 'L\'ordonnance reste au dossier, marquée annulée. Motif requis.', 'Motif', { danger: true, okLabel: 'Annuler l\'ordonnance' });
          if (reason === null) return;
          const c = await api.rxCancel(p.id, rx.id, reason);
          upsertRx(c);
          A.renderContent();
        });
      } }, 'Annuler l\'ordonnance')));
    if (cancelled) wrap.append(h('div', { class: 'alert danger no-print' }, h('div', { class: 'a-title' }, 'Ordonnance annulée le ' + A.fmtDate((rx.cancelledAt || '').slice(0, 10))), h('div', { class: 'a-detail' }, rx.cancelReason)));
    const forced = (rx.alertsAtValidation || []).filter(function (a) { return a.override; });
    if (forced.length) {
      wrap.append(h('div', { class: 'alert warning no-print' }, h('div', { class: 'a-title' }, 'Alertes maintenues à la validation'),
        forced.map(function (a) { return h('div', { class: 'a-detail' }, a.title + ' : ' + a.override); })));
    }
    const sheet = printSheet(rx);
    sheet.classList.add('show-preview');
    wrap.append(sheet);
    return wrap;
  }

  /* ---------- Liste ---------- */
  function statusChip(rx) {
    if (rx.status === 'validated') return h('span', { class: 'chip green' }, 'Validée');
    if (rx.status === 'cancelled') return h('span', { class: 'chip red' }, 'Annulée');
    return h('span', { class: 'chip amber' }, 'Brouillon');
  }

  function openRx(rx) {
    if (rx.status === 'draft') ED.work = workFromRx(rx); else ED.work = null;
    state.rxOpen = rx.id;
    A.renderContent();
  }

  async function newRx() {
    if (state.isNew || !state.patient.id || state.dirty) {
      const ok = await A.savePatient();
      if (!ok) return;
    }
    ED.work = { id: null, date: L.todayISO(), note: '', validity: '', consultationId: '', lines: [] };
    ED.savedAt = null;
    state.rxOpen = 'new';
    A.goTab('prescriptions');
    A.renderContent();
  }
  A.actions.newRx = newRx;
  /* Ordonnance dans l'écran de la consultation : on ne change plus d'écran */
  async function embedStart(consultId, rxId, forceNew) {
    if (state.isNew || !state.patient.id || state.dirty) {
      const ok = await A.savePatient();
      if (!ok) return;
    }
    const p = state.patient;
    if (ED.work && ED.work.lines.length && ED.embedFor === consultId) await persist();
    ED.embedView = null;
    const mine = (p.prescriptions || []).filter(function (r) { return r.consultationId === consultId && r.status !== 'cancelled'; });
    let target = rxId ? mine.find(function (r) { return r.id === rxId; }) : (forceNew ? null : mine.find(function (r) { return r.status === 'draft'; }));
    if (target && target.status !== 'draft') { ED.work = null; ED.embedView = target.id; }
    else ED.work = target ? workFromRx(target) : { id: null, date: L.todayISO(), note: '', validity: '', consultationId: consultId, lines: [] };
    ED.savedAt = null; ED.embedFor = consultId;
    A.renderContent();
  }
  function embedViewer(rx) {
    const p = state.patient;
    const left = h('div', { class: 'rx-left' },
      h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn', onClick: function () { ED.embedView = null; ED.embedFor = null; A.renderContent(); } }, 'Fermer'),
        h('span', { class: 'spacer' }),
        h('button', { type: 'button', class: 'btn primary', onClick: function () { printRx(rx); } }, 'Imprimer'),
        h('button', { type: 'button', class: 'btn', onClick: function () {
          run(async function () {
            const d = await api.rxDuplicate(p.id, rx.id);
            upsertRx(d); ED.work = workFromRx(d); ED.embedView = null;
            notify('Nouveau brouillon créé à partir de l\'ordonnance ' + rx.number + '.');
            A.renderContent();
          });
        } }, 'Renouveler (dupliquer)'),
        h('button', { type: 'button', class: 'btn danger-outline', onClick: function () {
          run(async function () {
            const reason = await A.askText('Annuler l\'ordonnance ' + rx.number, 'L\'ordonnance reste au dossier, marquée annulée. Motif requis.', 'Motif', { danger: true, okLabel: 'Annuler l\'ordonnance' });
            if (reason === null) return;
            const c = await api.rxCancel(p.id, rx.id, reason);
            upsertRx(c); ED.embedView = null; A.renderContent();
          });
        } }, 'Annuler l\'ordonnance')),
      h('p', { class: 'hint' }, 'Ordonnance ' + (rx.number || '') + ' validée. Elle n\'est plus modifiable : dupliquez-la pour la renouveler, ou créez une nouvelle ordonnance.'));
    const right = h('aside', { class: 'rx-preview', 'aria-label': 'Ordonnance' }, h('div', { class: 'rx-preview-ttl' }, 'Ordonnance ' + (rx.number || '')));
    const sheet = printSheet(rx); sheet.classList.add('show-preview'); right.append(sheet);
    return h('div', { class: 'rx-editor rx-embed' }, h('div', { class: 'rx-split' }, left, right));
  }
  function embedTabs(consultId) {
    const p = state.patient;
    const mine = (p.prescriptions || []).filter(function (r) { return r.consultationId === consultId && r.status !== 'cancelled'; });
    const bar = h('div', { class: 'rx-tabs' });
    let n = 0, activeSeen = false;
    mine.forEach(function (r) {
      n++;
      const active = (ED.work && ED.work.id === r.id) || ED.embedView === r.id;
      if (active) activeSeen = true;
      bar.append(h('button', { type: 'button', class: 'rx-tab' + (active ? ' on' : ''), 'data-rx-tab': r.id, onClick: function () { run(function () { return embedStart(consultId, r.id); }); } },
        'Ordonnance ' + n + (r.status === 'draft' ? ' (brouillon)' : ' · ' + (r.number || ''))));
    });
    if (!activeSeen && ED.work) { n++; bar.append(h('span', { class: 'rx-tab on' }, 'Ordonnance ' + n + ' (nouvelle)')); }
    bar.append(h('button', { type: 'button', class: 'btn small', 'data-act': 'rx-new-another', onClick: function () { run(function () { return embedStart(consultId, null, true); }); } }, '+ Nouvelle ordonnance'));
    return bar;
  }
  A.rxEmbed = {
    start: embedStart,
    active: function (consultId) { return ED.embedFor === consultId && !!(ED.work || ED.embedView); },
    node: function (consultId) {
      if (ED.embedFor !== consultId) return null;
      let body = null;
      if (ED.work) body = editor();
      else if (ED.embedView) {
        const rx = (state.patient.prescriptions || []).find(function (r) { return r.id === ED.embedView; });
        body = rx ? embedViewer(rx) : null;
      }
      if (!body) return null;
      return h('div', { class: 'rx-embed-wrap' }, embedTabs(consultId), body);
    },
  };

  /* Ordonnance préparée depuis la conduite à tenir : lignes à vérifier par le médecin */
  A.actions.newRxWith = async function (lines, exams, consultId) {
    if (consultId) await embedStart(consultId); else await newRx();
    if (!ED.work) return;
    ED.work.consultationId = consultId || '';
    (lines || []).forEach(function (l) {
      if (l.kind === 'drug') ED.work.lines.push({ id: L.genId(), kind: 'drug', cis: l.cis, cip13: '', name: l.name, form: l.form, posoInput: l.posoInput || '', boxes: null, ald: false, note: '', instructions: l.instructions || '', condition: l.condition || '', overrides: {} });
      else ED.work.lines.push({ id: L.genId(), kind: 'free', label: l.label, posoText: l.posoText || '', instructions: '', boxes: null, duration: '', ald: false, note: '', overrides: {} });
    });
    A.renderContent();
  };

  function tabPrescriptions() {
    const p = state.patient;
    if (state.isNew || !p.id || state.dirty) {
      const box = h('div', null, h('p', { class: 'hint' }, 'Le dossier doit être enregistré avant de prescrire : les alertes s\'appuient sur les données enregistrées (allergies, traitements).'),
        h('button', { type: 'button', class: 'btn primary', onClick: function () { run(async function () { await A.savePatient(); }); } }, 'Enregistrer le dossier'));
      return box;
    }
    if (state.rxOpen === 'new' && ED.work) return editor();
    if (state.rxOpen) {
      const rx = p.prescriptions.find(function (r) { return r.id === state.rxOpen; });
      if (rx) {
        if (rx.status === 'draft') {
          if (!ED.work || ED.work.id !== rx.id) ED.work = workFromRx(rx);
          return editor();
        }
        return viewer(rx);
      }
      state.rxOpen = null;
    }
    const wrap = h('div', null);
    wrap.append(h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn primary', onClick: function () { run(newRx); } }, '+ Nouvelle ordonnance')));
    wrap.append(rxCards(p));
    return wrap;
  }

  /* Ordonnances enregistrées : une carte par ordonnance, une ligne par médicament */
  function rxCards(p) {
    const box = h('div', { class: 'rx-cards' });
    const list = (p.prescriptions || []).slice().sort(function (a, b) { return (b.date + (b.createdAt || '')).localeCompare(a.date + (a.createdAt || '')); });
    if (!list.length) { box.append(h('p', { class: 'empty' }, 'Aucune ordonnance pour ce patient.')); return box; }
    list.forEach(function (rx) {
      const lines = h('ul', { class: 'rxc-lines' });
      (rx.lines || []).forEach(function (l) {
        const name = l.kind === 'free' ? (l.label || '') : (l.drug && l.drug.name) || '';
        const dci = l.kind === 'free' ? '' : ((l.drug && l.drug.s) || []).map(function (x) { return x.n; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' + ');
        const poso = l.kind === 'free' ? (l.posoText || '') : (l.sentence || l.posoInput || '');
        lines.append(h('li', null, h('b', null, name), dci && dci.toLowerCase() !== name.toLowerCase() ? h('span', { class: 'sub' }, ' (' + dci + ')') : null, poso ? ' : ' + poso : ''));
      });
      const cons = (p.consultations || []).find(function (c) { return c.id === rx.consultationId; });
      const del = h('button', { type: 'button', class: 'btn small danger-outline', onClick: function (e) {
        e.stopPropagation();
        run(async function () {
          if (!window.confirm('Supprimer définitivement cette ordonnance (' + (rx.number || 'brouillon') + ') ?')) return;
          if (rx.status === 'draft') await api.rxDelete(p.id, rx.id); else await api.rxPurge(p.id, rx.id);
          p.prescriptions = p.prescriptions.filter(function (r) { return r.id !== rx.id; });
          if (ED.work && ED.work.id === rx.id) ED.work = null;
          if (state.rxOpen === rx.id) state.rxOpen = null;
          notify('Ordonnance supprimée.'); A.renderTabs(); A.renderContent();
        });
      } }, 'Supprimer');
      box.append(h('section', { class: 'rx-card ' + rx.status, 'data-rx': rx.id },
        h('div', { class: 'rxc-head' }, h('b', null, A.fmtDate(rx.date)), statusChip(rx), h('span', { class: 'sub' }, rx.number || ''), cons ? h('span', { class: 'sub' }, '· ' + (cons.reason || 'Consultation')) : null, h('span', { class: 'spacer' }),
          h('button', { type: 'button', class: 'btn small', onClick: function () { openRx(rx); } }, rx.status === 'draft' ? 'Reprendre' : 'Ouvrir'),
          rx.status === 'validated' ? h('button', { type: 'button', class: 'btn small', onClick: function () { printRx(rx); } }, 'Imprimer') : null,
          h('button', { type: 'button', class: 'btn small', onClick: function () { run(async function () { const d = await api.rxDuplicate(p.id, rx.id); upsertRx(d); ED.work = workFromRx(d); state.rxOpen = d.id; notify('Brouillon créé à partir de l\'ordonnance.'); A.renderContent(); }); } }, 'Renouveler'),
          del),
        lines));
    });
    return box;
  }

  /* Liste dense de toutes les lignes prescrites : libellé, DCI, posologie, état, période, classe ATC, alertes. */
  const rxView = { text: '', state: '' };
  function lineState(rx, line) {
    if (rx.status === 'draft') return { t: 'Brouillon', c: 'amber' };
    if (rx.status === 'cancelled') return { t: 'Annulée', c: 'red' };
    const days = line.schedule && line.schedule.durationDays;
    if (!days) return { t: 'Validée', c: 'green' };
    const start = new Date(rx.date + 'T00:00:00'), end = new Date(start.getTime() + days * 86400000);
    return end >= new Date(L.todayISO() + 'T00:00:00') ? { t: 'En cours', c: 'green' } : { t: 'Terminée', c: 'grey' };
  }
  function dayCount(rx) {
    const a = new Date(rx.date + 'T00:00:00'), b = new Date(L.todayISO() + 'T00:00:00');
    const n = Math.round((b - a) / 86400000);
    return n >= 0 ? 'J' + (n + 1) : '';
  }
  function rxTable(p) {
    const box = h('div', { class: 'rx-dense' });
    const rows = [];
    p.prescriptions.forEach(function (rx) {
      rx.lines.forEach(function (l) { rows.push({ rx: rx, l: l, st: lineState(rx, l) }); });
    });
    rows.sort(function (a, b) { return (b.rx.date + (b.rx.createdAt || '')).localeCompare(a.rx.date + (a.rx.createdAt || '')); });
    if (!rows.length) { box.append(h('p', { class: 'empty' }, 'Aucune ordonnance pour ce patient.')); return box; }
    const txt = h('input', { type: 'search', placeholder: 'Filtrer (nom, DCI)...', value: rxView.text, 'aria-label': 'Filtrer les prescriptions' });
    const sel = h('select', { 'aria-label': 'État' }, [['', 'Tous les états'], ['En cours', 'En cours'], ['Terminée', 'Terminées'], ['Brouillon', 'Brouillons'], ['Annulée', 'Annulées']].map(function (o) { return h('option', { value: o[0], selected: rxView.state === o[0] }, o[1]); }));
    const body = h('tbody', null), foot = h('div', { class: 'rx-foot' });
    function paint() {
      body.textContent = '';
      const q = L.normalizeText(rxView.text);
      let n = 0;
      rows.forEach(function (r) {
        const l = r.l;
        const name = l.kind === 'free' ? (l.label || '') : (l.drug && l.drug.name) || '';
        const dci = l.kind === 'free' ? '' : ((l.drug && l.drug.s) || []).map(function (x) { return x.n; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' + ');
        if (q && L.normalizeText(name + ' ' + dci).indexOf(q) < 0) return;
        if (rxView.state && r.st.t !== rxView.state) return;
        n++;
        const poso = l.kind === 'free' ? (l.posoText || '') : (l.sentence || l.posoInput || '');
        const ovr = Object.keys(l.overrides || {});
        const warn = ovr.length ? ovr.map(function (k) { return l.overrides[k].reason; }).join(' ; ') : '';
        body.append(h('tr', { class: 'rx-row' + (warn ? ' alert' : ''), 'data-rx': r.rx.id, tabindex: '0', onClick: function () { openRx(r.rx); }, onKeydown: function (e) { if (e.key === 'Enter') openRx(r.rx); } },
          h('td', { class: 'rx-lib' }, h('div', { class: 'rx-name' }, name, poso ? h('span', { class: 'rx-poso' }, ' ' + poso) : null), dci && dci.toLowerCase() !== name.toLowerCase() ? h('div', { class: 'rx-dci' }, dci) : null),
          h('td', { class: 'rx-alert' }, warn ? h('span', { class: 'rx-warn', title: 'Alerte justifiée : ' + warn, 'aria-label': 'Alerte justifiée' }, '▲') : null),
          h('td', null, h('span', { class: 'chip ' + r.st.c }, r.st.t)),
          h('td', { class: 'rx-per' }, A.fmtDate(r.rx.date), r.st.t === 'En cours' ? h('div', { class: 'sub' }, dayCount(r.rx)) : null),
          h('td', { class: 'rx-atc' }, (l.drug && l.drug.atc) || ''),
          h('td', { class: 'rx-num' }, r.rx.number || 'Brouillon')));
      });
      foot.textContent = n + ' prescription' + (n > 1 ? 's' : '');
    }
    txt.addEventListener('input', function () { rxView.text = txt.value; paint(); });
    sel.addEventListener('change', function () { rxView.state = sel.value; paint(); });
    box.append(h('div', { class: 'bio-filters' }, txt, sel),
      h('div', { class: 'bio-matrix-scroll' }, h('table', { class: 'tbl rx-tbl' },
        h('thead', null, h('tr', null, ['Libellé', '', 'État', 'Période', 'Classe ATC', 'Ordonnance'].map(function (t) { return h('th', null, t); }))), body)), foot);
    paint();
    return box;
  }

  A.registerTab('treatments', tabTreatments);
  A.registerTab('prescriptions', tabPrescriptions);
})();
