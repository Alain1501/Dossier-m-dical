/* Interface du dossier patient. Aucune donnée n'est envoyée hors de l'ordinateur. */
(function () {
  'use strict';

  const L = window.DMLib;
  const S = window.DMSchema;
  const api = window.api;
  const root = document.getElementById('root');

  const state = {
    settings: null,
    list: [],
    search: '',
    showArchived: false,
    patient: null,
    isNew: false,
    dirty: false,
    tab: 'resume',
    consultId: null,
    rxOpen: null,
    tlFilter: 'all',
    view: null,
    idleTimer: null,
  };
  const ui = {};
  const registry = {};
  const actions = {};
  const IS_MAC = /Mac|iPhone|iPad/.test((typeof navigator !== 'undefined' && navigator.platform) || '');
  const MOD = IS_MAC ? '\u2318' : 'Ctrl+';

  /* ---------- Thème clair, sombre ou automatique ---------- */
  const THEME_LABEL = { auto: 'Thème : auto', light: 'Thème : clair', dark: 'Thème : sombre' };
  function getTheme() {
    try { const t = window.localStorage.getItem('dm-theme'); return t === 'light' || t === 'dark' ? t : 'auto'; } catch (e) { return 'auto'; }
  }
  let currentTheme = getTheme();
  function applyTheme(mode) {
    currentTheme = mode;
    const r = document.documentElement;
    if (mode === 'light' || mode === 'dark') r.setAttribute('data-theme', mode); else r.removeAttribute('data-theme');
    if (ui.themeBtn) ui.themeBtn.textContent = THEME_LABEL[mode];
  }
  function setTheme(mode) {
    try { window.localStorage.setItem('dm-theme', mode); } catch (e) { /* stockage indisponible : le thème reste pour cette session */ }
    applyTheme(mode);
  }
  function cycleTheme() {
    const order = ['auto', 'light', 'dark'];
    setTheme(order[(order.indexOf(currentTheme) + 1) % order.length]);
  }
  applyTheme(getTheme());
  const defaultOnDirty = function () { state.dirty = true; updateSaveButton(); };
  let onDirty = defaultOnDirty;
  let idleBound = false;

  function markDirty() { onDirty(); }
  function clone(o) { return L.clone(o); }
  function D(key, label, type, extra) { return Object.assign({ key: key, label: label, type: type || 'text' }, extra || {}); }

  const ACTION_LABELS = {
    'creation-coffre': 'Création du coffre',
    'ouverture': 'Ouverture de session',
    'verrouillage': 'Verrouillage',
    'changement-mot-de-passe': 'Changement du mot de passe',
    'reglages': 'Modification des réglages',
    'consultation-dossier': 'Dossier consulté',
    'creation-dossier': 'Dossier créé',
    'modification-dossier': 'Dossier modifié',
    'suppression-dossier': 'Dossier supprimé',
    'ajout-document': 'Document ajouté',
    'ouverture-document': 'Document ouvert',
    'suppression-document': 'Document supprimé',
    'export-sauvegarde': 'Sauvegarde exportée',
    'import-base-medicaments': 'Base des médicaments mise à jour',
    'creation-ordonnance': 'Ordonnance créée (brouillon)',
    'validation-ordonnance': 'Ordonnance validée',
    'annulation-ordonnance': 'Ordonnance annulée',
    'suppression-brouillon-ordonnance': 'Brouillon d\'ordonnance supprimé',
    'impression-ordonnance': 'Ordonnance imprimée',
  };

  /* ---------- Outils DOM ---------- */
  function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (let i = 2; i < arguments.length; i++) appendChild(el, arguments[i]);
    return el;
  }
  function appendChild(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { appendChild(el, x); }); return; }
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function svgEl(name, attrs) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    for (let i = 2; i < arguments.length; i++) appendChild(e, arguments[i]);
    return e;
  }
  function fmtDate(s) { return s ? L.formatDateFR(s) : ''; }
  function empty(v) { return v == null || v === ''; }

  function notify(msg, isError) {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const t = h('div', { class: 'toast' + (isError ? ' error' : ''), role: 'status' }, msg);
    document.body.append(t);
    setTimeout(function () { t.remove(); }, isError ? 7000 : Math.max(3500, String(msg).length * 60));
  }

  async function run(fn) {
    try { return await fn(); } catch (e) { notify(e && e.message ? e.message : String(e), true); return undefined; }
  }

  function openModal(title, body, actions, opts) {
    const o = opts || {};
    const overlay = h('div', { class: 'overlay' });
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      if (o.onClose) o.onClose();
    }
    const box = h('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'modal-head' }, h('h2', null, title), h('button', { type: 'button', class: 'link', 'aria-label': 'Fermer', onClick: close }, 'Fermer')),
      h('div', { class: 'modal-body' }, body),
      actions && actions.length ? h('div', { class: 'modal-foot' }, actions.map(function (a) {
        return h('button', {
          type: 'button',
          class: 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''),
          onClick: function () { a.onClick(close); },
        }, a.label);
      })) : null);
    overlay.append(box);
    document.body.append(overlay);
    document.addEventListener('keydown', onKey);
    return { close: close, box: box };
  }

  function askText(title, message, label, opts) {
    const o = opts || {};
    return new Promise(function (resolve) {
      const input = h('input', { type: o.password ? 'password' : 'text', autocomplete: 'off' });
      let done = false;
      const body = h('div', null, h('p', null, message), h('label', { class: 'fld' }, h('span', { class: 'lbl' }, label), input));
      openModal(title, body, [
        { label: 'Annuler', onClick: function (close) { done = true; close(); resolve(null); } },
        { label: o.okLabel || 'Valider', primary: !o.danger, danger: !!o.danger, onClick: function (close) { done = true; close(); resolve(input.value); } },
      ], { onClose: function () { if (!done) resolve(null); } });
      setTimeout(function () { input.focus(); }, 0);
    });
  }

  /* ---------- Champs et listes ---------- */
  function field(def, ctx) {
    const cur = ctx.get();
    function commit(v) { ctx.set(v); if (!ctx.silent) markDirty(); if (ctx.after) ctx.after(v, def); }
    const labelText = def.label + (def.required ? ' *' : '');
    let el;
    if (def.type === 'checkbox') {
      el = h('input', { type: 'checkbox' });
      el.checked = !!cur;
      el.addEventListener('change', function () { commit(el.checked); });
      return h('label', { class: 'fld chk' }, el, h('span', null, labelText));
    }
    if (def.type === 'textarea') {
      el = h('textarea', { rows: def.rows || 3 });
      if (def.placeholder) el.setAttribute('placeholder', def.placeholder);
    } else if (def.type === 'select') {
      el = h('select', null, h('option', { value: '' }, 'Non renseigné'),
        (def.options || []).map(function (o) { return h('option', { value: o }, o); }));
    } else {
      el = h('input', { type: def.type || 'text' });
      if (def.step) el.setAttribute('step', def.step);
      if (def.min != null) el.setAttribute('min', def.min);
      if (def.placeholder) el.setAttribute('placeholder', def.placeholder);
      if (def.list) el.setAttribute('list', def.list);
    }
    el.value = cur == null ? '' : cur;
    el.addEventListener('change', function () {
      let v = el.value;
      if (def.type === 'number') v = v === '' ? '' : Number(v);
      commit(v);
    });
    return h('label', { class: 'fld' + (def.wide ? ' wide' : '') }, h('span', { class: 'lbl' }, labelText), el);
  }

  function grid(defs, getObj, after, getObjForWrite, silent) {
    const g = h('div', { class: 'grid' });
    defs.forEach(function (def) {
      g.append(field(def, {
        get: function () { const o = getObj(); return o ? o[def.key] : undefined; },
        set: function (v) { (getObjForWrite || getObj)()[def.key] = v; },
        after: after,
        silent: !!silent,
      }));
    });
    return g;
  }

  function readOnly(label, value) {
    return h('div', { class: 'fld ro' }, h('span', { class: 'lbl' }, label), h('div', { class: 'ro-val' }, value || 'Non calculable'));
  }

  /* Liste d'éléments modifiables : chaque élément est une fiche repliable. */
  function listEditor(arr, cols, opts) {
    const wrap = h('div', { class: 'list-editor' });
    function render(openIndex) {
      wrap.textContent = '';
      if (!arr.length) wrap.append(h('p', { class: 'empty' }, opts.empty || 'Aucun élément.'));
      arr.forEach(function (item, i) {
        const titleEl = h('span', { class: 'li-title' }, opts.title(item, i) || 'Nouvel élément');
        const chipEl = h('span', { class: 'li-chip' });
        const refreshChip = function () {
          if (!opts.badge) return;
          const b = opts.badge(item) || null;
          chipEl.textContent = b ? b.text : ''; chipEl.className = 'li-chip' + (b ? ' ' + b.cls : '');
          const d = chipEl.closest && chipEl.closest('details'); if (d) d.classList.toggle('li-alert', !!(b && b.alert));
        };
        const extraEl = h('div', { class: 'li-extra' });
        const refreshExtra = function () {
          if (opts.extra) { extraEl.textContent = ''; extraEl.append(opts.extra(item)); }
        };
        const details = h('details', { class: 'li', open: i === openIndex ? true : null });
        const summary = h('summary', null, titleEl, chipEl,
          h('button', {
            type: 'button', class: 'link danger',
            onClick: function (e) {
              e.preventDefault();
              if (window.confirm(opts.removeConfirm || 'Supprimer cet élément ?')) {
                arr.splice(i, 1);
                markDirty();
                render();
                if (opts.onChange) opts.onChange();
              }
            },
          }, 'Supprimer'));
        const body = grid(cols, function () { return item; }, function () {
          titleEl.textContent = opts.title(item, i) || 'Nouvel élément';
          refreshChip();
          refreshExtra();
          if (opts.onChange) opts.onChange();
        });
        refreshExtra();
        details.append(summary, body, extraEl);
        refreshChip();
        wrap.append(details);
      });
      wrap.append(h('button', {
        type: 'button', class: 'btn small',
        onClick: function () {
          arr.push(opts.newItem ? opts.newItem() : {});
          markDirty();
          render(arr.length - 1);
          if (opts.onChange) opts.onChange();
        },
      }, '+ ' + opts.addLabel));
    }
    render(opts.initialOpen ? opts.initialOpen() : undefined);
    return wrap;
  }

  function table(headers, rows, cls) {
    const t = h('table', { class: 'tbl ' + (cls || '') });
    t.append(h('thead', null, h('tr', null, headers.map(function (x) { return h('th', null, x); }))));
    const tb = h('tbody');
    rows.forEach(function (r) {
      const cells = Array.isArray(r) ? r : r.cells;
      tb.append(h('tr', { class: Array.isArray(r) ? null : r.cls }, cells.map(function (c) { return h('td', null, c); })));
    });
    t.append(tb);
    return t;
  }

  /* ---------- Normalisation ---------- */
  function deepDefaults(target, defaults) {
    Object.keys(defaults).forEach(function (k) {
      const d = defaults[k];
      if (target[k] === undefined) target[k] = clone(d);
      else if (d && typeof d === 'object' && !Array.isArray(d) && target[k] && typeof target[k] === 'object') deepDefaults(target[k], d);
    });
    return target;
  }
  function normalizePatient(p) { return deepDefaults(p, S.newPatient()); }

  function isEmptyMeasure(m) {
    return S.measureCols.every(function (c) { return c.key === 'date' || empty(m[c.key]); });
  }
  function cleanupPatient(p) {
    p.measures = p.measures.filter(function (m) { return !isEmptyMeasure(m); });
  }


  /* ---------- Icônes d'antécédents (traits simples, couleur du texte) ---------- */
  const IC = {
    resp: '<path d="M12 4v7M12 11c-1.5 0-3 .8-3.5 2.5L7 19c-.3 1 .4 1.5 1.3 1.3 2-.5 3.2-2.2 3.7-4.8M12 11c1.5 0 3 .8 3.5 2.5L17 19c.3 1-.4 1.5-1.3 1.3-2-.5-3.2-2.2-3.7-4.8M12 4c-3 0-5 3-6 8M12 4c3 0 5 3 6 8"/>',
    cardio: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
    uro: '<path d="M8 4c-2.5 1-3.5 4-3 7 .4 2.600 2.200 4 4.500 4 1.500 0 2-.9 2-2s-1-1.500-1-3 1-2 1-3.500C11.500 4.600 10 3.500 8 4zM16 20c2.500-1 3.500-4 3-7-.4-2.600-2.200-4-4.500-4"/>',
    neuro: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 3 3 3 0 001.500 2.600A3 3 0 007 17a3 3 0 005 1.500V6.500A3 3 0 009 4zM15 4a3 3 0 013 3 3 3 0 012 3 3 3 0 01-1.500 2.600A3 3 0 0117 17a3 3 0 01-5 1.500V6.500A3 3 0 0115 4z"/>',
    cogn: '<circle cx="12" cy="9" r="5"/><path d="M12 14v2M9 20h6M10.500 7.500a1.500 1.500 0 113 .5c0 1-1.500 1.200-1.500 2.200"/>',
    psy: '<path d="M8 20v-3c-2-1-3.500-3-3.500-5.500a7.500 7.500 0 0115 0c0 2-1 3.500-2.500 4.500V20z"/><path d="M10 11c0-1.100.9-2 2-2s2 .9 2 2-1 1.500-2 2"/>',
    ger: '<circle cx="14" cy="5" r="1.600"/><path d="M14 7.500v5l-2 7M14 12.500l3 7M12 9.500l-4 2M7 21V10a2.500 2.500 0 015 0"/>',
    endo: '<path d="M10 3h4M11 3v5l-5 9a2.500 2.500 0 002.200 3.500h7.600A2.500 2.500 0 0018 17l-5-9V3M8 15h8"/>',
    dig: '<path d="M9 3v4c0 3-4 3-4 7 0 3 2 6 5.500 6 4 0 6.500-2.500 6.500-6 0-2.500-2-3-4-3-2.500 0-3-2-3-4V3"/>',
    onco: '<path d="M12 3c3 0 4.500 2 4.500 4 0 3-3 4-4.500 6-1.500-2-4.500-3-4.500-6 0-2 1.500-4 4.500-4zM9 13l-3 8M15 13l3 8"/>',
    inf: '<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
    os: '<path d="M7 7.500a2.500 2.500 0 11-3-3 2.500 2.500 0 013 1.500l9 9a2.500 2.500 0 013 1.500 2.500 2.500 0 11-3-3z"/>',
    peau: '<path d="M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
    orl: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    gyn: '<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>',
    hemato: '<path d="M12 3s6 6.500 6 11a6 6 0 01-12 0c0-4.500 6-11 6-11z"/>',
    chir: '<path d="M20 4L9 15M9 15l-4 5 6-1M9 15l-1-4"/>',
    fam: '<circle cx="8" cy="8" r="2.500"/><circle cx="16.500" cy="9" r="2"/><path d="M3.500 19c0-3 2-5 4.500-5s4.500 2 4.500 5M14 19c0-2.500 1.500-4 3-4s3 1.500 3 4"/>',
    autre: '<circle cx="12" cy="12" r="3"/>',
  };
  const IC_LABEL = { resp: 'Respiratoire', cardio: 'Cardiovasculaire', uro: 'Urinaire et rénal', neuro: 'Neurologique', cogn: 'Troubles cognitifs', psy: 'Psychiatrique', ger: 'Gériatrie', endo: 'Endocrinien et métabolique', dig: 'Digestif', onco: 'Cancer', inf: 'Infectieux', os: 'Os et articulations', peau: 'Peau', orl: 'ORL et ophtalmologie', gyn: 'Gynécologie et obstétrique', hemato: 'Sang', chir: 'Chirurgical', fam: 'Familial', autre: 'Autre' };
  const IC_RULES = [
    ['cogn', /alzheimer|demence|cognitif|memoire|mmse|confusion chronique/],
    ['ger', /chute|fragilite|sarcopenie|perte d.autonomie|grabataire|geriatr|polypathologie/],
    ['resp', /asthme|bpco|apnee|pneumo|emphyseme|bronch|fibrose pulm|embolie pulm|dyspnee|pleur|oxygeno|sarcoidose/],
    ['cardio', /hypertension|\bhta\b|cholesterol|dyslipid|infarctus|coronar|fibrillation|insuffisance cardiaque|arteriopath|varice|thrombose|phlebit|valv|cardiopath|angor|stent|pontage|arythmie|cardiaque|anevrisme|tachycardie|palpitation/],
    ['neuro', /\bavc\b|accident vasculaire|epilep|parkinson|migraine|sclerose en plaques|neuropath|cephal|neurolog|sciatique|paralysie|myasthenie|tremblement|vertige/],
    ['psy', /depress|anxie|bipolaire|schizo|psychose|psychiat|addict|alcool|tabagisme|toxicoman|suicid|anorexie|boulimie|\btoc\b|stress post|insomnie|trouble de la personnalite|burn.?out/],
    ['uro', /urinaire|\brein\b|renal|prostat|lithiase|cystite|nephro|dialyse|incontinence|vessie|pyelonephrite|\bmrc\b|hematurie/],
    ['endo', /diabete|thyroid|obesite|goutte|surpoids|hypothyro|hyperthyro|hyperuric|metabolique|surrenal|hypophys|osteoporose/],
    ['dig', /reflux|crohn|rectocolite|cirrhose|hepat|ulcere|colon|gastr|pancreat|hernie hiatale|coeliaque|intestin|diverticul|hemorroide|colopathie|steatose|oesophag|\bmici\b/],
    ['onco', /cancer|tumeur|lymphome|leucemie|carcinome|melanome|neoplas|metastase|chimiotherapie|radiotherapie/],
    ['inf', /\bvih\b|sida|syphilis|covid|tuberculose|paludisme|infection|herpes|zona|hepatite [abc]|chlamydia|gonocoq/],
    ['os', /arthrose|arthrite|osteo|lombalgie|fracture|polyarthrite|rhumat|scoliose|tendin|hernie discale|fibromyalgie|spondyl|prothese de|lupus/],
    ['peau', /eczema|psoriasis|dermat|acne|urticaire|vitiligo|rosacee|prurit/],
    ['orl', /glaucome|cataracte|otite|surdite|sinusite|retinopath|myopie|dmla|conjonctiv|rhinite|amygdal|vision|audition|oeil|oreille|\borl\b/],
    ['gyn', /endometriose|grossesse|fibrome|ovaire|menopause|cesarienne|accouchement|fausse couche|gyneco|contracepti|sterilet|hysterectomie|\bivg\b|preeclampsie|diabete gestationnel/],
    ['hemato', /anemie|thrombopenie|drepano|hemophilie|thalassemie|neutropenie|hemato|coagulation|carence en fer/],
  ];
  function atcdKind(label, category) {
    const t = String(label || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    for (let i = 0; i < IC_RULES.length; i++) if (IC_RULES[i][1].test(t)) return IC_RULES[i][0];
    if (category === 'Psychiatrique') return 'psy';
    if (category === 'Chirurgical') return 'chir';
    if (category === 'Familial') return 'fam';
    if (category === 'Obstétrical') return 'gyn';
    return 'autre';
  }
  function atcdIcon(label, category) {
    const k = atcdKind(label, category);
    const t = document.createElement('template');
    t.innerHTML = '<span class="aic aic-' + k + '" title="' + IC_LABEL[k] + '" aria-label="' + IC_LABEL[k] + '"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg></span>';
    return t.content.firstChild;
  }

  /* ---------- Écran de verrouillage ---------- */
  function resetSession() {
    state.patient = null; state.isNew = false; state.dirty = false; state.tab = 'resume';
    state.consultId = null; state.list = []; state.search = ''; state.settings = null; state.showArchived = false;
    state.rxOpen = null; state.orderOpen = null; state.tlFilter = 'all';
    onDirty = defaultOnDirty;
    document.querySelectorAll('.overlay, .toast').forEach(function (n) { n.remove(); });
  }

  function renderLock(exists, message) {
    stopIdle();
    root.textContent = '';
    const err = h('p', { class: 'form-error', role: 'alert' }, message || '');
    const pw = h('input', { type: 'password', autocomplete: exists ? 'current-password' : 'new-password', required: true });
    const pw2 = h('input', { type: 'password', autocomplete: 'new-password' });
    const ack = h('input', { type: 'checkbox' });
    const rem = h('input', { type: 'checkbox' }); rem.checked = true;
    const btn = h('button', { type: 'submit', class: 'btn primary big' }, exists ? 'Ouvrir' : 'Créer le coffre');
    const form = h('form', { class: 'lock-card' },
      h('h1', null, 'Dossier Médical'),
      h('p', { class: 'sub' }, exists ? 'Saisissez votre mot de passe pour ouvrir les dossiers.' : 'Créer le mot de passe du coffre.'),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Mot de passe'), pw),
      exists ? null : h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Confirmer le mot de passe (10 caractères minimum)'), pw2),
      exists ? null : h('label', { class: 'fld chk warn' }, ack,
        h('span', null, 'Ce mot de passe n\'est pas récupérable. Sans lui, les données sont perdues.')),
      h('label', { class: 'fld chk' }, rem, h('span', null, 'Rester connecté sur cet ordinateur (le mot de passe n\'est plus demandé)')),
      err, btn);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      if (!exists) {
        if (pw.value.length < 10) { err.textContent = 'Le mot de passe doit contenir au moins 10 caractères.'; return; }
        if (pw.value !== pw2.value) { err.textContent = 'Les deux mots de passe sont différents.'; return; }
        if (!ack.checked) { err.textContent = "Cochez la case pour confirmer que vous avez compris l'avertissement."; return; }
      }
      btn.disabled = true;
      btn.textContent = 'Un instant...';
      (async function () {
        try {
          if (!exists) await api.vaultCreate(pw.value);
          const r = exists ? await api.vaultUnlock(pw.value) : { recovered: false };
          try { if (api.rememberSet) await api.rememberSet(pw.value, rem.checked); } catch (_) { /* ignoré */ }
          pw.value = ''; pw2.value = '';
          await loadApp(r && r.recovered);
        } catch (ex) {
          err.textContent = ex.message || String(ex);
          btn.disabled = false;
          btn.textContent = exists ? 'Ouvrir' : 'Créer le coffre';
        }
      })();
    });
    root.append(h('div', { class: 'lock-screen' }, form));
    setTimeout(function () { pw.focus(); }, 0);
  }

  async function lockApp(auto) {
    const p = state.patient;
    if (state.dirty && p && L.validatePatient(p).length === 0) {
      try { cleanupPatient(p); await api.patientsSave(p); } catch (_) { /* ignore */ }
    }
    try { await api.vaultLock(); } catch (_) { /* ignore */ }
    if (!auto) { try { if (api.rememberSet) await api.rememberSet(null, false); } catch (_) { /* ignoré */ } }
    resetSession();
    renderLock(true, auto ? 'Verrouillé automatiquement après une période d\'inactivité. Les modifications valides ont été enregistrées.' : '');
  }


  /* ---------- Enregistrement automatique et état de la sauvegarde ---------- */
  let autoTimer = null, lastSavedAt = null, savingNow = false;
  function updateStatus() {
    if (!ui.saveState) return;
    const parts = [];
    if (state.patient) {
      if (state.dirty) parts.push('Modifications non enregistrées');
      else if (lastSavedAt) parts.push('Dossier enregistré à ' + lastSavedAt);
    }
    ui.saveState.textContent = parts.join(' · ');
    ui.saveState.classList.toggle('dirty', !!(state.patient && state.dirty));
    if (ui.backupState && api.autoBackupStatus) {
      api.autoBackupStatus().then(function (st) {
        ui.backupState.textContent = '';
        ui.backupState.hidden = false;
        if (!st.supported) { ui.backupState.hidden = true; return; }
        if (!st.configured) ui.backupState.append(h('button', { type: 'button', class: 'btn small', onClick: function () { run(async function () { await api.autoBackupChoose(); updateStatus(); notify('Sauvegarde automatique activée.'); }); } }, 'Sauvegarde auto : activer'));
        else if (!st.granted) ui.backupState.append(h('button', { type: 'button', class: 'btn small warn', onClick: function () { run(async function () { await api.autoBackupResume(); updateStatus(); }); } }, 'Sauvegarde auto : réactiver'));
        else ui.backupState.append(h('span', { class: 'ok-text', title: 'Fichier : ' + st.name }, 'Sauvegarde auto' + (st.last ? ' à ' + new Date(st.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ' active')));
      }).catch(function () {});
    }
  }
  async function autoSaveQuiet() {
    const p = state.patient;
    if (!p || !state.dirty || savingNow || !p.id || state.isNew) return;
    cleanupPatient(p);
    if (L.validatePatient(p).length) return;
    savingNow = true;
    const stamp = JSON.stringify(p);
    try {
      const saved = await api.patientsSave(p);
      p.updatedAt = saved.updatedAt;
      if (JSON.stringify(p) === stamp.replace(/"updatedAt":"[^"]*"/, '"updatedAt":' + JSON.stringify(saved.updatedAt))) state.dirty = false;
      lastSavedAt = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      if (!state.dirty && ui.saveBtn) ui.saveBtn.classList.remove('dirty');
      renderHead();
    } catch (_) { /* ignoré, réessai au prochain passage */ }
    savingNow = false;
    updateStatus();
  }
  function startAutoSave() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(function () { autoSaveQuiet(); updateStatus(); }, 15000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) autoSaveQuiet(); });
  }
  async function prefillPractitioner() {
    try {
      const prof = window.DMGate && window.DMGate.me && window.DMGate.me();
      const pr = (state.settings && state.settings.practitioner) || {};
      if (prof && !pr.name && prof.nom) {
        const next = Object.assign({}, pr, { name: ((prof.role === 'medecin' || prof.role === 'admin') ? 'Dr ' : '') + [prof.prenom, prof.nom].filter(Boolean).join(' '), rpps: pr.rpps || (prof.rpps || '') });
        state.settings = await api.settingsSave({ practitioner: next });
      }
    } catch (_) { /* ignoré */ }
  }
  async function checkAutoBackup() {
    if (!api.autoBackupCheck) return;
    const r = await api.autoBackupCheck();
    if (!r || !r.newer) return;
    const when = new Date(r.when).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    if (!window.confirm('Le fichier de sauvegarde automatique est plus récent (' + when + ') que les données de cet ordinateur. Le charger maintenant ? Les dossiers de cet ordinateur seront remplacés par ceux du fichier.')) { await api.autoBackupIgnore(); return; }
    let pw = api.rememberedPassword ? await api.rememberedPassword() : null;
    if (!pw) pw = await askText('Mot de passe de la sauvegarde', 'Mot de passe du coffre au moment de la sauvegarde.', 'Mot de passe', { password: true, okLabel: 'Charger' });
    if (pw === null) return;
    await api.autoBackupLoad(pw);
    resetSession();
    const st = await api.vaultStatus();
    if (st.unlocked) await loadApp(false); else renderLock(true, 'Sauvegarde chargée. Saisissez votre mot de passe.');
  }

  /* ---------- Verrouillage automatique ---------- */
  function stopIdle() { if (state.idleTimer) clearTimeout(state.idleTimer); state.idleTimer = null; }
  function resetIdle() {
    if (!state.settings) return;
    stopIdle();
    if (api.isRemembered && api.isRemembered()) return;
    const ms = Math.max(1, Number(state.settings.autoLockMinutes) || 10) * 60000;
    state.idleTimer = setTimeout(function () { lockApp(true); }, ms);
  }
  function startIdle() {
    if (!idleBound) {
      ['mousemove', 'keydown', 'mousedown', 'touchstart', 'wheel'].forEach(function (ev) { document.addEventListener(ev, resetIdle, true); });
      idleBound = true;
    }
    resetIdle();
  }

  /* ---------- Application ---------- */
  async function loadApp(recovered) {
    state.settings = await api.settingsGet();
    state.list = await api.patientsList({ includeArchived: state.showArchived });
    buildShell();
    startIdle();
    startAutoSave();
    prefillPractitioner();
    run(checkAutoBackup);
    if (recovered) notify("Fichier principal endommagé. Copie de secours restaurée, à contrôler.", true);
  }

  async function refreshList() {
    state.list = await api.patientsList({ includeArchived: state.showArchived });
    renderList();
  }

  function fillDatalists() {
    const v = document.getElementById('vaccines');
    const s = document.getElementById('screenings');
    v.textContent = ''; s.textContent = '';
    S.vaccineSuggestions.forEach(function (x) { v.append(h('option', { value: x })); });
    S.screeningSuggestions.forEach(function (x) { s.append(h('option', { value: x })); });
  }

  function buildShell() {
    fillDatalists();
    root.textContent = '';
    ui.banner = h('div', { class: 'banner', hidden: true });
    ui.listEl = h('div', { class: 'patient-list' });
    ui.mainEl = h('main', { class: 'main' });
    const search = h('input', { type: 'search', placeholder: 'Nom, numéro, antécédent...', 'aria-label': 'Rechercher un patient' });
    search.addEventListener('input', function () { state.search = search.value; renderList(); });
    const arch = h('input', { type: 'checkbox' });
    arch.addEventListener('change', function () { state.showArchived = arch.checked; run(refreshList); });
    ui.listCount = h('span', { class: 'list-count' });
    const seg = h('div', { class: 'list-seg', role: 'group', 'aria-label': 'Filtrer la liste' });
    [['all', 'Tous'], ['allergies', 'Allergies'], ['ald', 'ALD']].forEach(function (f) {
      seg.append(h('button', { type: 'button', 'data-flt': f[0], class: 'seg-chip' + ((state.listFilter || 'all') === f[0] ? ' on' : ''), onClick: function () {
        state.listFilter = f[0];
        Array.prototype.forEach.call(seg.children, function (b) { b.classList.toggle('on', b.getAttribute('data-flt') === f[0]); });
        renderList();
      } }, f[1]));
    });
    const side = h('aside', { class: 'sidebar' },
      h('button', { type: 'button', class: 'btn primary block', onClick: newPatientAction }, '+ Nouveau patient'),
      search,
      seg,
      h('div', { class: 'list-bar' }, ui.listCount, h('label', { class: 'chk small' }, arch, h('span', null, 'Archivés'))),
      ui.listEl);
    ui.themeBtn = h('button', { type: 'button', class: 'btn ghost', onClick: cycleTheme, title: 'Changer l\'apparence' }, THEME_LABEL[currentTheme]);
    const top = h('header', { class: 'topbar' },
      ui.sideBtn = h('button', { type: 'button', class: 'btn ghost side-toggle', 'aria-label': 'Afficher ou masquer la liste des patients', title: 'Liste des patients', onClick: function () { setSide(!sideOff()); } }, '☰'),
      h('div', { class: 'brand' }, 'Dossier Médical'),
      h('nav', { class: 'modes', 'aria-label': 'Espace de travail' },
        ui.dossiersBtn = h('button', { type: 'button', class: 'mode', 'data-mode': 'dossiers', onClick: function () { leaveLibrary(); if (sideOff()) setSide(false); renderList(); renderPatientView(); } }, 'Dossiers'),
        ui.followBtn = h('button', { type: 'button', class: 'mode', 'data-mode': 'followup', onClick: function () { run(function () { return actions.openFollowup && actions.openFollowup(); }); } }, 'Suivi', ui.followBadge = h('span', { class: 'badge', hidden: true })),
        ui.libBtn = h('button', { type: 'button', class: 'mode', 'data-mode': 'library', onClick: function () { run(function () { return actions.openLibrary && actions.openLibrary(); }); } }, 'Bibliothèque')),
      h('div', { class: 'spacer' }),
      ui.saveState = h('span', { class: 'save-state', 'aria-live': 'polite' }),
      ui.backupState = h('span', { class: 'backup-state', hidden: true }),
      h('button', { type: 'button', class: 'btn cmd-btn', onClick: openPalette, 'aria-label': 'Recherche rapide' },
        h('span', null, 'Patient, onglet ou action...'), h('kbd', null, MOD + 'K')),
      h('div', { class: 'spacer' }),
      ui.themeBtn,
      h('button', { type: 'button', class: 'btn', onClick: function () { run(openSettings); } }, 'Réglages'),
      h('button', { type: 'button', class: 'btn', onClick: function () { lockApp(false); } }, 'Verrouiller'));
    ui.layoutEl = h('div', { class: 'layout' }, side, ui.mainEl);
    root.append(top, ui.banner, ui.layoutEl);
    renderBanner();
    renderList();
    renderPatientView();
  }

  function renderBanner() {
    if (!ui.banner) return;
    const last = state.settings && state.settings.lastBackupAt;
    let msg = '';
    if (!last) msg = "Aucune sauvegarde enregistrée.";
    else if ((Date.now() - new Date(last).getTime()) > 30 * 86400000) msg = 'La dernière sauvegarde date de plus de 30 jours (' + fmtDate(last.slice(0, 10)) + ').';
    ui.banner.textContent = '';
    ui.banner.hidden = !msg;
    if (msg && api.autoBackupStatus) { api.autoBackupStatus().then(function (st) { if (st.configured) ui.banner.hidden = true; }).catch(function () {}); }
    if (msg) ui.banner.append(h('span', null, msg), h('button', { type: 'button', class: 'btn small', onClick: function () { run(doBackup); } }, 'Sauvegarder maintenant'));
  }

  async function doBackup() {
    const r = await api.backupExportDialog();
    if (r && r.ok) {
      notify('Sauvegarde chiffrée enregistrée.');
      state.settings = await api.settingsGet();
      renderBanner();
    }
  }

  function avatar(src, cls) {
    const i = ((src.firstNames || '').trim().charAt(0) + (src.birthName || src.usageName || '').trim().charAt(0)).toUpperCase() || '?';
    const color = src.sex === 'Féminin' ? ' pink' : src.sex === 'Masculin' ? '' : ' grey';
    if (src.photo) return h('span', { class: 'avatar has-photo' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, h('img', { src: src.photo, alt: '' }));
    return h('span', { class: 'avatar' + color + (cls ? ' ' + cls : ''), 'data-i': i, 'aria-hidden': 'true' });
  }

  function renderList() {
    if (!ui.listEl) return;
    const q = L.normalizeText(state.search);
    const flt = state.listFilter || 'all';
    ui.listEl.textContent = '';
    ui.listEl.classList.toggle('static', !!ui.listShown);
    const items = state.list.filter(function (s) {
      if (flt === 'allergies' && !(s.allergies || []).length) return false;
      if (flt === 'ald' && !s.ald) return false;
      if (!q) return true;
      const hay = L.normalizeText([s.displayName, s.birthName, s.firstNames, s.fileNumber, fmtDate(s.birthDate), (s.atcd || []).join(' ')].join(' '));
      return hay.indexOf(q) >= 0;
    });
    if (ui.listCount) ui.listCount.textContent = items.length + ' dossier' + (items.length > 1 ? 's' : '');
    if (!items.length) {
      ui.listEl.append(h('p', { class: 'empty' }, state.list.length ? 'Aucun résultat.' : 'Aucun dossier. Créez le premier avec « Nouveau patient ».'));
      return;
    }
    ui.listShown = true;
    items.forEach(function (s, i) {
      const active = state.patient && state.patient.id === s.id;
      const atcd = s.atcd || [];
      const shown = atcd.slice(0, 3);
      ui.listEl.append(h('button', {
        type: 'button', class: 'pt-item' + (active ? ' active' : ''), 'data-id': s.id, style: '--i:' + Math.min(i, 14),
        title: atcd.length ? 'Antécédents : ' + atcd.join(', ') : 'Aucun antécédent actif noté',
        onClick: function () { run(function () { return openPatient(s.id); }); },
      },
        avatar(s, ''),
        h('span', { class: 'pt-name' }, s.displayName),
        h('span', { class: 'pt-meta' }, [s.ageLabel, s.sex ? s.sex.charAt(0) : '', s.fileNumber].filter(Boolean).join(' · ')),
        h('span', { class: 'pt-flags' },
          (s.allergies || []).length ? h('span', { class: 'pt-flag red', title: 'Allergies : ' + s.allergies.join(', ') }, 'Allergie' + (s.allergies.length > 1 ? 's' : '')) : null,
          s.ald ? h('span', { class: 'pt-flag violet' }, 'ALD') : null,
          s.minor ? h('span', { class: 'pt-flag blue' }, 'Mineur') : null,
          s.archived ? h('span', { class: 'pt-flag grey' }, 'Archivé') : null),
        h('span', { class: 'pt-atcd' },
          shown.length ? shown.map(function (a) { return h('span', { class: 'pt-tag' }, atcdIcon(a), ' ', a); }) : h('span', { class: 'pt-none' }, 'Aucun antécédent noté'),
          atcd.length > 3 ? h('span', { class: 'pt-tag more' }, '+' + (atcd.length - 3)) : null),
        s.lastConsultation ? h('span', { class: 'pt-last' }, 'Dernière consultation ' + fmtDate(s.lastConsultation)) : null));
    });
  }

  function confirmDiscard() {
    if (!state.dirty) return true;
    return window.confirm('Des modifications ne sont pas enregistrées. Les abandonner ?');
  }

  async function openPatient(id) {
    if (state.patient && state.patient.id === id) { if (state.view) { leaveLibrary(); renderPatientView(); } return; }
    if (!confirmDiscard()) return;
    const p = normalizePatient(await api.patientsGet(id));
    state.patient = p; state.isNew = false; state.dirty = false; state.tab = 'resume'; state.consultId = null;
    renderList();
    renderPatientView();
  }

  function newPatientAction() {
    if (!confirmDiscard()) return;
    state.patient = S.newPatient(); state.isNew = true; state.dirty = false; state.tab = 'identity'; state.consultId = null;
    renderList();
    renderPatientView();
  }

  /* ---------- Vue patient ---------- */
  function patientAge() {
    return state.patient ? L.computeAge(state.patient.identity.birthDate) : null;
  }
  function isMinorNow() { const a = patientAge(); return !!a && a.years < 18; }
  function isEnhancedNow() { const a = patientAge(); return !!a && a.years < 16; }

  function showGyneco(p, age) {
    const m = p.identity.showGyneco;
    if (m === 'Masquer') return false;
    if (m === 'Toujours afficher') return true;
    return (p.identity.sex === 'Féminin' || p.identity.sex === 'Indéterminé') && (!age || age.years >= 10);
  }

  function visibleTabs() {
    const p = state.patient;
    const age = patientAge();
    return S.tabs.filter(function (t) {
      if (t.id === 'pediatric') return !!age && age.years < 18;
      if (t.id === 'gyneco') return showGyneco(p, age);
      if (t.id === 'history') return !state.isNew;
      return true;
    });
  }

  function leaveLibrary() {
    if (state.view === 'library' && actions.closeLibrary) actions.closeLibrary();
    if (state.view === 'followup' && actions.closeFollowup) actions.closeFollowup();
    if (ui.followBtn) ui.followBtn.classList.remove('on');
    if (ui.dossiersBtn) ui.dossiersBtn.classList.add('on');
    if (ui.libBtn) ui.libBtn.classList.remove('on');
  }

  /* Liste des patients repliable : masquée par défaut quand un dossier est ouvert, pour aérer l'écran */
  function sideOff() {
    try { const v = localStorage.getItem('dm.sideOff'); return v === null ? true : v === '1'; } catch (e) { return true; }
  }
  function setSide(off) {
    try { localStorage.setItem('dm.sideOff', off ? '1' : '0'); } catch (e) { /* sans stockage */ }
    applySide();
  }
  function applySide() {
    if (!ui.layoutEl) return;
    const off = !!state.patient && sideOff();
    ui.layoutEl.classList.toggle('side-off', off);
    if (ui.sideBtn) ui.sideBtn.setAttribute('aria-pressed', String(!off));
  }

  function renderPatientView() {
    leaveLibrary();
    ui.mainEl.textContent = '';
    ui.saveBtn = null;
    const p = state.patient;
    applySide();
    if (!p) {
      ui.mainEl.append(h('div', { class: 'placeholder' },
        h('h2', null, 'Aucun dossier ouvert'),
        h('p', null, 'Choisissez un patient dans la liste, utilisez la recherche rapide (' + MOD + 'K) ou créez un nouveau dossier.'),
        h('div', { class: 'ph-actions' },
          h('button', { type: 'button', class: 'btn primary', onClick: newPatientAction }, 'Nouveau patient'),
          h('button', { type: 'button', class: 'btn', onClick: openPalette }, 'Recherche rapide'))));
      return;
    }
    ui.headEl = h('div', { class: 'pt-head' });
    ui.tabsEl = h('nav', { class: 'tabs', role: 'tablist', 'aria-label': 'Sections du dossier' });
    ui.contentEl = h('div', { class: 'tab-content' });
    ui.ctxEl = h('aside', { class: 'ctx', 'aria-label': 'Repères du patient' });
    ui.mainEl.append(ui.headEl, h('div', { class: 'pt-body' }, ui.tabsEl, ui.contentEl, ui.ctxEl));
    renderHead();
    renderTabs();
    renderContent();
    if (!state.voletBound) {
      state.voletBound = true;
      document.addEventListener('click', function (e) { if (state.volet && ui.headEl && !ui.headEl.contains(e.target)) closeVolet(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.volet) closeVolet(); });
    }
  }

  function activeAllergies(p) { return (p.allergies.items || []).filter(function (a) { return a.substance; }); }

  function allergyChip(p) {
    const items = activeAllergies(p);
    if (items.length) return h('span', { class: 'chip red' }, 'Allergies : ' + items.map(function (a) { return a.substance; }).join(', '));
    if (p.allergies.noneKnown) return h('span', { class: 'chip green' }, 'Aucune allergie connue');
    return h('span', { class: 'chip amber' }, 'Allergies non renseignées');
  }

  function goTab(id) {
    state.tab = id; state.consultId = null;
    if (ui.tabsEl) { renderTabs(); renderContent(); }
  }

  function newConsultation() {
    const p = state.patient;
    if (!p) return;
    const now = new Date();
    const c = { id: L.genId(), date: L.todayISO(), time: L.pad(now.getHours()) + ':' + L.pad(now.getMinutes()), place: 'Cabinet', type: 'Consultation',
      exam: { mode: 'libre', text: '', systems: {}, summary: '' } };
    p.consultations.push(c);
    markDirty();
    state.tab = 'consultations';
    state.consultId = c.id;
    renderTabs();
    renderContent();
  }

  function popMenu(label, items) {
    const menu = h('div', { class: 'pop-menu', hidden: true });
    items.forEach(function (it) {
      menu.append(h('button', { type: 'button', class: 'btn' + (it.danger ? ' danger-text' : ''), onClick: function () { menu.hidden = true; it.onClick(); } }, it.label));
    });
    const btn = h('button', { type: 'button', class: 'btn', 'aria-haspopup': 'true' }, label);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      if (!menu.hidden) setTimeout(function () { document.addEventListener('click', function () { menu.hidden = true; }, { once: true }); }, 0);
    });
    return h('div', { class: 'menu-wrap' }, btn, menu);
  }

  /* Dernière créatinine (biologie) et clairance de Cockcroft-Gault, pour le bandeau. */
  function renalInfo(p, weight) {
    let creat = null;
    (p.biology || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (rep) {
      (rep.results || []).forEach(function (r) { if (r.code === 'creat' && r.value != null) creat = { value: r.value, date: rep.date }; });
    });
    if (!creat) return null;
    const age = patientAge();
    let cg = null;
    if (age && age.years >= 18 && weight) {
      const k = p.identity.sex === 'Féminin' ? 1.04 : 1.23;
      cg = Math.round(((140 - age.years) * weight * k) / creat.value);
    }
    return { creat: Math.round(creat.value), date: creat.date, cg: cg };
  }

  /* Info-bulle au survol (et au focus clavier) : détail d'un antécédent. */
  let popEl = null;
  function hidePop() { if (popEl) { popEl.remove(); popEl = null; } }
  function atcdPopNode(a, p) {
    const rows = [['Catégorie', a.category], ['Début', a.start], ['Statut', a.status], ['Parenté', a.relative], ['Traitement associé', a.treatment],
      ['Suivi correspondant', a.followup], ['Dernier suivi', a.lastFollowup ? fmtDate(a.lastFollowup) : ''],
      ['Prochain suivi', a.nextFollowup ? fmtDate(a.nextFollowup) + (L.isOverdue(a.nextFollowup) && a.status !== 'Résolu' ? ' (dépassé)' : '') : ''], ['Source', a.source]].filter(function (r) { return r[1]; });
    const trt = a.treatment ? (p.treatments || []).filter(function (t) { const n = L.normalizeText(t.drug || ''); return n.length > 3 && L.normalizeText(a.treatment).indexOf(n.split(' ')[0]) >= 0 && !t.stopped; }) : [];
    return h('div', { class: 'pop-body' }, h('b', null, a.label || 'Antécédent'),
      rows.length ? h('dl', null, rows.map(function (r) { return [h('dt', null, r[0]), h('dd', null, r[1])]; })) : h('p', { class: 'sub' }, 'Aucun détail renseigné.'),
      trt.length ? h('p', { class: 'sub' }, 'Traitement en cours : ' + trt.map(function (t) { return t.drug; }).join(', ')) : null);
  }
  function attachPop(el, build) {
    el.tabIndex = 0; el.classList.add('has-pop');
    const show = function () {
      hidePop();
      popEl = h('div', { class: 'popover', role: 'tooltip' }, build());
      document.body.append(popEl);
      const r = el.getBoundingClientRect(), pw = popEl.offsetWidth, ph = popEl.offsetHeight;
      let x = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8), y = r.bottom + 6;
      if (y + ph > window.innerHeight - 8) y = Math.max(8, r.top - ph - 6);
      popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
    };
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', hidePop); el.addEventListener('blur', hidePop);
  }

  function atcdGroups(p) {
    const cats = {};
    (p.antecedents || []).forEach(function (a) { if (a.label) (cats[a.category || 'Autre'] = cats[a.category || 'Autre'] || []).push(a); });
    return cats;
  }

  /* Volet qui s'ouvre sous le bandeau : allergies, antécédents, traitements, ALD. */
  function voletContent(kind) {
    const p = state.patient;
    const box = h('div', { class: 'volet-body' });
    if (kind === 'allergies') {
      const alls = activeAllergies(p);
      box.append(h('h3', null, 'Allergies'));
      if (!alls.length) box.append(h('p', { class: p.allergies.noneKnown ? 'ok-text' : 'warn-text' }, p.allergies.noneKnown ? 'Aucune allergie connue.' : 'Statut allergique non renseigné.'));
      else box.append(h('ul', null, alls.map(function (a) { return h('li', null, h('b', null, a.substance), [a.type, a.reaction, a.severity].filter(Boolean).length ? ' : ' + [a.type, a.reaction, a.severity].filter(Boolean).join(', ') : ''); })));
      box.append(h('button', { type: 'button', class: 'link', onClick: function () { closeVolet(); goTab('allergies'); } }, 'Modifier les allergies'));
    } else if (kind === 'atcd') {
      const cats = atcdGroups(p);
      box.append(h('h3', null, 'Antécédents'));
      const order = S.antecedentCategories.filter(function (c) { return cats[c]; });
      if (!order.length) box.append(h('p', { class: 'empty' }, 'Aucun antécédent renseigné.'));
      order.forEach(function (c) {
        box.append(h('h4', null, 'Antécédents ' + (c === 'Médical' ? 'médicaux' : c === 'Chirurgical' ? 'chirurgicaux' : c === 'Familial' ? 'familiaux' : c === 'Obstétrical' ? 'obstétricaux' : c === 'Psychiatrique' ? 'psychiatriques' : 'autres')),
          h('ul', null, cats[c].map(function (a) {
            const meta = [a.start, a.status && a.status !== 'Actif' ? a.status : '', a.relative].filter(Boolean).join(', ');
            const bl = h('b', null, atcdIcon(a.label, a.category), ' ', a.label); attachPop(bl, function () { return atcdPopNode(a, p); });
            return h('li', null, bl, meta ? ' (' + meta + ')' : '',
              a.treatment ? h('div', { class: 'sub' }, 'Traitement : ' + a.treatment) : null,
              a.followup ? h('div', { class: 'sub' }, 'Suivi : ' + a.followup + (a.nextFollowup ? ' · prochain le ' + fmtDate(a.nextFollowup) : '')) : null);
          })));
      });
      box.append(h('button', { type: 'button', class: 'link', onClick: function () { closeVolet(); goTab('antecedents'); } }, 'Modifier les antécédents'));
    } else if (kind === 'trt') {
      const tr = p.treatments.filter(function (t) { return !t.stopped && !t.suspended && t.drug; });
      box.append(h('h3', null, 'Traitements personnels'));
      if (!tr.length) box.append(h('p', { class: 'empty' }, 'Aucun traitement renseigné.'));
      else box.append(table(['Médicament', 'Posologie', 'Indication', 'Depuis'], tr.map(function (t) { return [[t.drug, t.dosage].filter(Boolean).join(' '), scheduleText(t), t.indication, fmtDate(t.start)]; })));
      box.append(h('button', { type: 'button', class: 'link', onClick: function () { closeVolet(); goTab('treatments'); } }, 'Gérer les traitements'));
    } else if (kind === 'ald') {
      const al = (p.admin.ald || []).filter(function (a) { return a.label; });
      box.append(h('h3', null, 'Affections longues durées'),
        h('ul', null, al.map(function (a) { return h('li', null, h('b', null, a.label), a.start ? ' depuis le ' + fmtDate(a.start) : '', a.notes ? h('div', { class: 'sub' }, a.notes) : null); })));
    }
    return box;
  }

  function closeVolet() {
    if (ui.volet) { ui.volet.remove(); ui.volet = null; }
    state.volet = null;
    if (ui.headEl) ui.headEl.querySelectorAll('.pill.on').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); });
  }

  function toggleVolet(kind, btn) {
    if (state.volet === kind) { closeVolet(); return; }
    closeVolet();
    state.volet = kind;
    ui.volet = h('div', { class: 'volet', role: 'dialog', 'aria-label': 'Détail' }, voletContent(kind));
    ui.headEl.append(ui.volet);
    btn.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
  }

  /* Les volets s'ouvrent au survol de la souris et se ferment quand on la quitte (un clic les fixe) */
  let voletTimer = null, voletPinned = false;
  function voletLeave() { clearTimeout(voletTimer); if (voletPinned) return; voletTimer = setTimeout(function () { closeVolet(); }, 300); }
  function voletEnter(kind, btn) {
    clearTimeout(voletTimer);
    if (state.volet === kind) return;
    voletPinned = false; closeVolet(); toggleVolet(kind, btn);
    if (ui.volet) { ui.volet.addEventListener('mouseenter', function () { clearTimeout(voletTimer); }); ui.volet.addEventListener('mouseleave', voletLeave); }
  }
  function pill(label, count, kind, tone, extra) {
    const b = h('button', { type: 'button', class: 'pill' + (tone ? ' ' + tone : ''), 'aria-expanded': 'false', 'data-volet': kind,
      onClick: function (e) { e.stopPropagation(); if (state.volet === kind && !voletPinned) { voletPinned = true; return; } voletPinned = false; toggleVolet(kind, b); },
      onMouseenter: function () { voletEnter(kind, b); }, onMouseleave: voletLeave },
      h('span', { class: 'pill-l' }, label), h('span', { class: 'pill-n' }, count));
    if (extra) b.title = extra;
    return b;
  }

  function renderHead() {
    const p = state.patient;
    if (!ui.headEl) return;
    const age = patientAge();
    const name = L.displayName(p.identity) || 'Nouveau patient';
    const keep = state.volet;
    ui.headEl.textContent = '';
    ui.volet = null;
    ui.headEl.classList.toggle('has-allergy', activeAllergies(p).length > 0);
    ui.saveBtn = h('button', { type: 'button', class: 'btn primary', onClick: function () { run(savePatient); } }, 'Enregistrer');
    const aldCount = (p.admin.ald || []).filter(function (a) { return a.label; }).length;
    const rxBtn = h('button', { type: 'button', class: 'btn', onClick: function () { if (actions.newRx) run(actions.newRx); } }, 'Prescrire');
    const consBtn = h('button', { type: 'button', class: 'btn primary', onClick: newConsultation }, '+ Consultation');
    const m = lastMeasure(p);
    const bmi = m ? L.bmi(m.weight, m.height) : null;
    const ren = renalInfo(p, m && m.weight);
    const alls = activeAllergies(p);
    const trCount = p.treatments.filter(function (t) { return !t.stopped && t.drug; }).length;
    const atcdCount = (p.antecedents || []).filter(function (a) { return a.label; }).length;
    const vit = [];
    if (m && !empty(m.height)) vit.push(m.height + ' cm');
    if (m && !empty(m.weight)) vit.push(m.weight + ' kg');
    if (bmi != null) vit.push('IMC ' + bmi);
    const vitBox = h('div', { class: 'pt-vitals', title: m && m.date ? 'Constantes du ' + fmtDate(m.date) : '' },
      vit.length ? h('div', null, vit.join(' · ')) : h('div', { class: 'sub' }, 'Pas de constantes'),
      ren ? h('div', { class: ren.cg != null && ren.cg < 60 ? 'warn-text' : '' }, 'Créatinine ' + ren.creat + ' µmol/L' + (ren.cg != null ? ' · Cl. Cockcroft ' + ren.cg + ' mL/min' : '')) : null);
    ui.headEl.append(
      avatar(p.identity, 'lg'),
      h('div', { class: 'pt-title' },
        h('h1', null, name),
        h('div', { class: 'pt-sub' }, [
          age ? L.ageLabel(age) : '',
          p.identity.sex || '',
          p.identity.birthDate ? 'né(e) le ' + fmtDate(p.identity.birthDate) : '',
          p.fileNumber || (state.isNew ? 'dossier non enregistré' : ''),
        ].filter(Boolean).join(' · ')),
        h('div', { class: 'chips' },
          isMinorNow() ? h('span', { class: 'chip blue' }, 'Mineur') : null,
          p.archived ? h('span', { class: 'chip grey' }, 'Archivé') : null)),
      vitBox,
      h('div', { class: 'pt-pills' },
        pill('Allergies', alls.length ? String(alls.length) : p.allergies.noneKnown ? '0' : '?', 'allergies', alls.length ? 'red' : p.allergies.noneKnown ? 'green' : 'amber'),
        pill('ATCD', String(atcdCount), 'atcd', ''),
        pill('Trts perso.', String(trCount), 'trt', ''),
        aldCount ? pill('ALD', String(aldCount), 'ald', 'blue') : null),
      h('div', { class: 'pt-actions' },
        state.isNew ? null : consBtn,
        ui.saveBtn,
        popMenu('Plus', [
          { label: 'Imprimer le résumé', onClick: function () { state.tab = 'resume'; renderTabs(); renderContent(); window.print(); } },
          state.isNew ? null : { label: p.archived ? 'Désarchiver' : 'Archiver', onClick: function () { run(toggleArchive); } },
          state.isNew ? null : { label: 'Supprimer', danger: true, onClick: function () { run(deleteCurrent); } },
        ].filter(Boolean))));
    updateSaveButton();
    renderCtx();
    state.volet = null;
    if (keep) { const b = ui.headEl.querySelector('[data-volet="' + keep + '"]'); if (b) toggleVolet(keep, b); }
  }

  function updateSaveButton() {
    if (!ui.saveBtn) return;
    ui.saveBtn.textContent = state.dirty ? 'Enregistrer •' : 'Enregistrer';
    updateStatus();
    ui.saveBtn.classList.toggle('dirty', !!state.dirty);
  }

  /* Repères toujours visibles : ce qu'il faut avoir en tête avant de prescrire. */
  function renderCtx() {
    if (!ui.ctxEl) return;
    const p = state.patient;
    ui.ctxEl.textContent = '';
    const alls = activeAllergies(p);
    ui.ctxEl.append(h('div', { class: 'ctx-card ' + (alls.length ? 'danger' : p.allergies.noneKnown ? '' : 'warn') },
      h('h4', null, 'Allergies', h('button', { type: 'button', class: 'link', onClick: function () { goTab('allergies'); } }, 'Modifier')),
      alls.length
        ? h('ul', null, alls.map(function (a) { return h('li', null, h('b', null, a.substance), [a.reaction, a.severity].filter(Boolean).length ? ' · ' + [a.reaction, a.severity].filter(Boolean).join(', ') : ''); }))
        : h('div', { class: p.allergies.noneKnown ? 'ok-text' : 'warn-text' }, p.allergies.noneKnown ? 'Aucune allergie connue' : 'Non renseignées : à vérifier avant de prescrire')));

    const tr = p.treatments.filter(function (t) { return !t.stopped && t.drug; });
    ui.ctxEl.append(h('div', { class: 'ctx-card' },
      h('h4', null, 'Traitement en cours', h('button', { type: 'button', class: 'link', onClick: function () { goTab('treatments'); } }, 'Gérer')),
      tr.length
        ? h('ul', null, tr.slice(0, 8).map(function (t) {
          const sch = t.posoInput || scheduleText(t);
          return h('li', null, h('b', null, t.drug), sch ? h('div', { class: 'sub' }, [t.dosage, sch].filter(Boolean).join(' · ')) : null);
        }))
        : h('div', { class: 'ctx-empty' }, 'Aucun traitement renseigné')));

    const m = lastMeasure(p);
    const ml = m ? measureLines(m, p.identity) : [];
    ui.ctxEl.append(h('div', { class: 'ctx-card' },
      h('h4', null, 'Constantes' + (m && m.date ? ' · ' + fmtDate(m.date) : ''), h('button', { type: 'button', class: 'link', onClick: function () { goTab('measures'); } }, 'Voir')),
      ml.length ? h('ul', null, ml.slice(0, 6).map(function (x) { return h('li', null, x); })) : h('div', { class: 'ctx-empty' }, 'Aucune constante')));

    const due = p.antecedents.filter(function (a) { return a.status !== 'Résolu' && a.nextFollowup && L.isOverdue(a.nextFollowup); });
    if (due.length) {
      ui.ctxEl.append(h('div', { class: 'ctx-card warn' },
        h('h4', null, 'Suivis en retard', h('button', { type: 'button', class: 'link', onClick: function () { goTab('resume'); } }, 'Voir')),
        h('ul', null, due.slice(0, 5).map(function (a) { return h('li', null, h('b', null, a.label || a.category), h('div', { class: 'sub' }, (a.followup || 'Suivi') + ' · dû le ' + fmtDate(a.nextFollowup))); }))));
    }
  }

  function renderTabs() {
    const tabs = visibleTabs();
    if (!tabs.some(function (t) { return t.id === state.tab; })) state.tab = 'resume';
    ui.tabsEl.textContent = '';
    const p = state.patient;
    const counts = {
      consultations: p.consultations.length, prescriptions: (p.prescriptions || []).filter(function (r) { return r.status !== 'cancelled'; }).length,
      treatments: p.treatments.filter(function (t) { return !t.stopped && t.drug; }).length, documents: p.documents.length,
      allergies: activeAllergies(p).length, antecedents: p.antecedents.length,
    };
    const SECONDARY = ['timeline', 'allergies', 'measures', 'vaccines', 'lifestyle', 'gyneco', 'pediatric', 'identity', 'contacts', 'admin', 'history'];
    const secOn = SECONDARY.indexOf(state.tab) >= 0;
    const open = !!state.moreTabs || secOn;
    ui.tabsEl.classList.toggle('more', open);
    function addTab(t, sec) {
      ui.tabsEl.append(h('button', {
        type: 'button', role: 'tab', 'data-tab': t.id, class: 'tab' + (sec ? ' sec' : '') + (t.id === state.tab ? ' on' : ''),
        onClick: function () { state.tab = t.id; state.consultId = null; renderTabs(); renderContent(); },
      }, h('span', null, t.label), counts[t.id] ? h('span', { class: 'count' }, String(counts[t.id])) : null));
    }
    tabs.filter(function (t) { return SECONDARY.indexOf(t.id) < 0; }).forEach(function (t) { addTab(t, false); });
    ui.tabsEl.append(h('button', { type: 'button', class: 'tab-more', 'aria-expanded': String(open), onClick: function () { state.moreTabs = !open; renderTabs(); } },
      open ? 'Moins de rubriques' : 'Plus de rubriques'));
    tabs.filter(function (t) { return SECONDARY.indexOf(t.id) >= 0; }).forEach(function (t) { addTab(t, true); });
  }

  function renderContent() {
    ui.contentEl.textContent = '';
    ui.contentEl.style.animation = 'none'; void ui.contentEl.offsetWidth; ui.contentEl.style.animation = '';
    let node;
    try {
      const builders = Object.assign({
        resume: tabResume, identity: tabIdentity, contacts: tabContacts, admin: tabAdmin,
        antecedents: tabAntecedents, allergies: tabAllergies, treatments: tabTreatments,
        lifestyle: tabLifestyle, gyneco: tabGyneco, pediatric: tabPediatric, vaccines: tabVaccines,
        measures: tabMeasures, consultations: tabConsultations, documents: tabDocuments, history: tabHistory,
        timeline: tabTimeline,
      }, registry);
      node = builders[state.tab]();
    } catch (e) {
      console.error(e);
      node = h('p', { class: 'form-error' }, "Erreur d'affichage : " + e.message);
    }
    ui.contentEl.append(node);
  }

  function refreshHeaderAndTabs() { renderHead(); renderTabs(); }

  /* ---------- Enregistrement ---------- */
  async function savePatient() {
    const p = state.patient;
    cleanupPatient(p);
    const errs = L.validatePatient(p);
    if (errs.length) {
      notify(errs.join(' '), true);
      if (state.tab !== 'identity') { state.tab = 'identity'; renderTabs(); renderContent(); }
      return false;
    }
    const saved = await api.patientsSave(p);
    // On met à jour l'objet de travail en place : les champs affichés y restent liés.
    p.id = saved.id; p.fileNumber = saved.fileNumber; p.createdAt = saved.createdAt; p.updatedAt = saved.updatedAt;
    p.documents.splice.apply(p.documents, [0, p.documents.length].concat(saved.documents));
    state.isNew = false;
    state.dirty = false;
    lastSavedAt = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    await refreshList();
    renderHead();
    renderTabs();
    renderContent();
    notify('Dossier enregistré.');
    return true;
  }

  async function toggleArchive() {
    const p = state.patient;
    p.archived = !p.archived;
    if (p.archived) p.archivedAt = new Date().toISOString(); else delete p.archivedAt;
    markDirty();
    const ok = await savePatient();
    if (!ok) { p.archived = !p.archived; }
    renderHead();
  }

  async function deleteCurrent() {
    const p = state.patient;
    if (state.isNew || !p.id) return;
    const typed = await askText(
      'Supprimer définitivement ce dossier',
      'Suppression définitive du dossier et de ses documents. Vérifier la durée légale de conservation. Taper SUPPRIMER pour confirmer.',
      'Confirmation', { danger: true, okLabel: 'Supprimer' });
    if (typed === null) return;
    if (typed !== 'SUPPRIMER') { notify('Suppression annulée : le texte saisi est incorrect.', true); return; }
    await api.patientsDelete(p.id);
    state.patient = null; state.dirty = false; state.isNew = false;
    await refreshList();
    renderPatientView();
    notify('Dossier supprimé.');
  }

  /* ---------- Onglet Résumé ---------- */
  function lastMeasure(p) {
    const ms = L.sortByDateDesc(p.measures, 'date');
    return ms[0] || null;
  }

  function measureLines(m, identity) {
    const out = [];
    function add(label, v, suffix) { if (!empty(v)) out.push(label + ' ' + v + (suffix || '')); }
    add('Poids', m.weight, ' kg'); add('Taille', m.height, ' cm');
    const bmi = L.bmi(m.weight, m.height);
    if (bmi != null) out.push('IMC ' + bmi);
    if (!empty(m.systolic) && !empty(m.diastolic)) out.push('TA couché ' + m.systolic + '/' + m.diastolic);
    if (!empty(m.systolicStanding) && !empty(m.diastolicStanding)) out.push('TA debout ' + m.systolicStanding + '/' + m.diastolicStanding);
    add('FC', m.hr); add('FR', m.rr); add('SpO2', m.spo2, ' %'); add('T°', m.temp, ' °C');
    add('Glycémie capillaire', m.glycemia); add('Périmètre abdominal', m.waist, ' cm');
    add('Périmètre crânien', m.headCirc, ' cm'); add('Douleur', m.pain, '/10');
    const egfr = L.computeEgfr(m, identity);
    if (egfr) out.push('DFG ' + egfr.value + ' (' + egfr.method + ')');
    return out;
  }

  function scheduleText(t) {
    if (t.posoInput && window.DMPoso) {
      const r = window.DMPoso.parse(t.posoInput, { defaultUnit: window.DMPoso.defaultUnitForForm(t.form || '') });
      if (r.ok && !r.empty) return window.DMPoso.format(r.schedule);
      return t.posoInput;
    }
    if ([t.morning, t.noon, t.evening, t.bedtime].every(empty)) return '';
    return [t.morning, t.noon, t.evening, t.bedtime].map(function (x) { return empty(x) ? '0' : x; }).join('-');
  }

  /* Accueil du dossier : l'essentiel en un coup d'œil et les deux gestes les plus fréquents. */
  function homeHero(p) {
    const sum = window.DMApp && window.DMApp.careSummary ? window.DMApp.careSummary() : { alerts: 0, danger: 0, due: 0, suivi: 0 };
    const last = L.sortByDateDesc((p.consultations || []).slice(), 'date')[0];
    const name = L.displayName ? L.displayName(p.identity) : [p.identity.firstNames, p.identity.birthName].filter(Boolean).join(' ');
    const tile = function (n, label, tone, onClick) {
      return h('button', { type: 'button', class: 'home-tile ' + (n ? tone : 'zero'), onClick: onClick || null, disabled: onClick ? null : true }, h('span', { class: 'home-n' }, String(n)), h('span', { class: 'home-l' }, label));
    };
    const scrollCare = function () { const el = document.querySelector('[data-care="resume"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const hab = window.DMApp && window.DMApp.habitualTreatments ? window.DMApp.habitualTreatments() : [];
    return h('section', { class: 'home-hero', 'aria-label': 'Accueil du dossier' },
      h('div', { class: 'home-head' },
        h('div', null, h('h2', null, name || 'Dossier patient'), h('p', { class: 'hint' }, last ? 'Dernière consultation : ' + fmtDate(last.date) + (last.reason ? ' · ' + last.reason : '') : 'Aucune consultation enregistrée.')),
        h('div', { class: 'home-actions' },
          h('button', { type: 'button', class: 'btn primary big', 'data-act': 'home-consult', onClick: newConsultation }, 'Démarrer la consultation'),
          hab.length && window.DMApp.renewHabitual ? h('button', { type: 'button', class: 'btn', 'data-act': 'home-renew', title: 'Prépare l\'ordonnance des traitements habituels', onClick: function () { run(function () { return window.DMApp.renewHabitual(); }); } }, 'Renouveler le traitement habituel (' + hab.length + ')') : null)),
      h('div', { class: 'home-tiles' },
        tile(sum.danger, 'alerte' + (sum.danger > 1 ? 's' : '') + ' importante' + (sum.danger > 1 ? 's' : ''), 'danger', scrollCare),
        tile(sum.due, 'suivi' + (sum.due > 1 ? 's' : '') + ' ou rappel' + (sum.due > 1 ? 's' : '') + ' à régler', 'warn', scrollCare),
        tile(sum.suivi, 'bilan' + (sum.suivi > 1 ? 's' : '') + ' de suivi à prescrire', 'info', scrollCare),
        tile(activeAllergies(p).length, 'allergie' + (activeAllergies(p).length > 1 ? 's' : '') + ' notée' + (activeAllergies(p).length > 1 ? 's' : ''), 'danger', function () { goTab('allergies'); })));
  }

  function tabResume() {
    const p = state.patient;
    const wrap = h('div', { class: 'resume' });
    wrap.append(homeHero(p));
    if (window.DMApp && window.DMApp.careResume) wrap.append(window.DMApp.careResume());

    wrap.append(h('h3', null, 'Antécédents et suivi'));
    const ants = p.antecedents.slice().sort(function (a, b) {
      const ra = a.status === 'Actif' || !a.status ? 0 : 1;
      const rb = b.status === 'Actif' || !b.status ? 0 : 1;
      if (ra !== rb) return ra - rb;
      const ca = S.antecedentCategories.indexOf(a.category), cb = S.antecedentCategories.indexOf(b.category);
      if (ca !== cb) return ca - cb;
      return String(a.label || '').localeCompare(String(b.label || ''), 'fr');
    });
    if (!ants.length) wrap.append(h('p', { class: 'empty' }, 'Aucun antécédent renseigné.'));
    else {
      wrap.append(table(
        ['Catégorie', 'Intitulé', 'Début', 'Statut', 'Traitement associé', 'Suivi correspondant', 'Dernier suivi', 'Prochain dû'],
        ants.map(function (a) {
          const late = a.status !== 'Résolu' && L.isOverdue(a.nextFollowup);
          return {
            cls: late ? 'late' : '',
            cells: [a.category, (function () { const sp = h('span', null, atcdIcon(a.label, a.category), ' ', a.label + (a.relative ? ' (' + a.relative + ')' : '')); attachPop(sp, function () { return atcdPopNode(a, p); }); return sp; })(), a.start, a.status, a.treatment, a.followup,
              fmtDate(a.lastFollowup), h('span', { class: late ? 'late-text' : '' }, fmtDate(a.nextFollowup) + (late ? ' (dépassé)' : ''))],
          };
        }), 'wide-tbl'));
    }

    const cards = h('div', { class: 'syn-cards' });
    function card(title, tone, tabId, body) {
      cards.append(h('section', { class: 'syn-card' + (tone ? ' ' + tone : '') },
        h('h4', null, title, tabId ? h('button', { type: 'button', class: 'link', onClick: function () { goTab(tabId); } }, 'Ouvrir') : null), body));
    }
    const alls = (p.allergies.items || []).filter(function (a) { return a.substance; });
    card('Allergies', alls.length ? 'danger' : p.allergies.noneKnown ? '' : 'warn', 'allergies',
      alls.length ? h('ul', null, alls.map(function (a) { return h('li', null, h('b', null, a.substance), [a.type, a.reaction, a.severity].filter(Boolean).length ? ' : ' + [a.type, a.reaction, a.severity].filter(Boolean).join(', ') : ''); }))
        : h('p', { class: p.allergies.noneKnown ? 'ok-text' : 'warn-text' }, p.allergies.noneKnown ? 'Aucune allergie connue (confirmé).' : "Allergies non renseignées."));

    const tr = p.treatments.filter(function (t) { return !t.stopped && t.drug; });
    card('Traitements personnels', '', 'treatments', tr.length
      ? h('ul', null, tr.map(function (t) { return h('li', null, h('b', null, [t.drug, t.dosage].filter(Boolean).join(' ')), scheduleText(t) ? ' : ' + scheduleText(t) : '', t.indication ? h('div', { class: 'sub' }, t.indication) : null); }))
      : h('p', { class: 'empty' }, 'Aucun traitement renseigné.'));

    const m = lastMeasure(p);
    const lines = m ? measureLines(m, p.identity) : [];
    card('Dernières constantes' + (m && m.date ? ' (' + fmtDate(m.date) + ')' : ''), '', 'measures',
      lines.length ? h('ul', null, lines.map(function (x) { return h('li', null, x); })) : h('p', { class: 'empty' }, 'Aucune constante enregistrée.'));

    // Derniers résultats de biologie : ce qui sort des normales dans le bilan le plus récent
    const reps = (p.biology || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (reps.length) {
      const last = reps[0];
      const abn = (last.results || []).filter(function (r) { return r.flag === 'high' || r.flag === 'low' || r.flag === 'abnormal'; });
      card('Biologie du ' + fmtDate(last.date), abn.length ? 'warn' : '', 'biology',
        abn.length ? h('ul', null, abn.slice(0, 10).map(function (r) {
          return h('li', null, h('b', null, r.label), ' ' + (r.qual || String(r.value).replace('.', ',')) + (r.unit ? ' ' + r.unit : '') + (r.flag === 'high' ? ' ↑' : r.flag === 'low' ? ' ↓' : ''));
        })) : h('p', { class: 'ok-text' }, 'Aucune valeur hors normes (' + (last.results || []).length + ' résultats).'));
    } else card('Biologie', '', 'biology', h('p', { class: 'empty' }, 'Aucun bilan enregistré.'));

    const cs = L.sortByDateDesc(p.consultations, 'date').slice(0, 3);
    card('Dernières consultations', '', 'consultations', cs.length
      ? h('ul', null, cs.map(function (c) { return h('li', null, h('b', null, fmtDate(c.date)), ' ' + [c.reason, c.diagnosis].filter(Boolean).join(' · '), c.plan ? h('div', { class: 'sub' }, c.plan) : null); }))
      : h('p', { class: 'empty' }, 'Aucune consultation enregistrée.'));
    wrap.append(cards);

    if (isMinorNow()) {
      wrap.append(h('h3', null, 'Représentants légaux'));
      const gs = (p.pediatric.guardians || []).filter(function (g) { return g.name; });
      wrap.append(gs.length ? table(['Nom', 'Lien', 'Autorité', 'Téléphone'], gs.map(function (g) { return [g.name, g.relation, g.authority, g.phone]; }))
        : h('p', { class: 'warn-text' }, 'Aucun représentant légal renseigné (onglet Pédiatrie).'));
    }
    return wrap;
  }

  /* ---------- Onglet Identité ---------- */
  function resizePhoto(file, cb) {
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const max = 240;
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * r));
        c.height = Math.max(1, Math.round(img.height * r));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { notify('Image illisible.', true); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* Photo prise avec la caméra de l'ordinateur (rien n'est envoyé hors de l'appareil). */
  function captureWebcam(cb) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { notify("Caméra non disponible : utilisez « Ajouter une photo ».", true); return; }
    const video = h('video', { autoplay: true, playsinline: true, muted: true, class: 'cam' });
    const msg = h('p', { class: 'hint' }, 'Autorisez la caméra si l\'ordinateur le demande.');
    let stream = null;
    const modal = openModal('Prendre une photo', h('div', null, video, msg), [
      { label: 'Prendre la photo', primary: true, onClick: function (close) {
        if (!video.videoWidth) { msg.textContent = 'La caméra n\'est pas prête.'; return; }
        const size = 240, r = Math.min(1, size / Math.max(video.videoWidth, video.videoHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(video.videoWidth * r); c.height = Math.round(video.videoHeight * r);
        c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82)); close();
      } },
    ], { onClose: function () { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } });
    navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 } }, audio: false }).then(function (st) {
      stream = st; video.srcObject = st;
    }).catch(function () { msg.textContent = 'Caméra indisponible. Utiliser « Ajouter une photo ».'; msg.className = 'form-error'; });
  }

  function tabIdentity() {
    const p = state.patient;
    const wrap = h('div', { class: 'identity' });
    const photoBox = h('div', { class: 'photo-box' });
    function renderPhoto() {
      photoBox.textContent = '';
      photoBox.append(p.identity.photo ? h('img', { src: p.identity.photo, alt: "Photo d'identité", class: 'photo' }) : h('div', { class: 'photo ph' }, 'Pas de photo'));
      const file = h('input', { type: 'file', accept: 'image/*', class: 'hidden' });
      file.addEventListener('change', function () {
        if (file.files && file.files[0]) resizePhoto(file.files[0], function (data) { p.identity.photo = data; markDirty(); renderPhoto(); refreshHeaderAndTabs(); });
      });
      photoBox.append(file,
        h('button', { type: 'button', class: 'btn small', onClick: function () { file.click(); } }, p.identity.photo ? 'Changer la photo' : 'Ajouter une photo'),
        h('button', { type: 'button', class: 'btn small', onClick: function () { captureWebcam(function (data) { p.identity.photo = data; markDirty(); renderPhoto(); refreshHeaderAndTabs(); }); } }, 'Prendre une photo'),
        p.identity.photo ? h('button', { type: 'button', class: 'link danger', onClick: function () { p.identity.photo = ''; markDirty(); renderPhoto(); refreshHeaderAndTabs(); } }, 'Retirer') : '');
    }
    renderPhoto();
    const ro = h('div', { class: 'grid' });
    function renderRo() {
      ro.textContent = '';
      const a = patientAge();
      ro.append(readOnly('Âge (calculé)', a ? L.ageLabel(a) : ''), readOnly('Numéro de dossier', p.fileNumber || 'Attribué à l\'enregistrement'));
    }
    renderRo();
    const g = grid(S.identity, function () { return p.identity; }, function (v, def) {
      if (def.key === 'birthDate' || def.key === 'sex' || def.key === 'showGyneco' || def.key === 'birthName' || def.key === 'firstNames' || def.key === 'usageName') {
        refreshHeaderAndTabs();
        renderRo();
      }
    });
    wrap.append(h('div', { class: 'two-col' }, photoBox, h('div', null, g, ro)));
    return wrap;
  }

  /* ---------- Onglet Contacts ---------- */
  function tabContacts() {
    const p = state.patient;
    return h('div', null,
      h('h3', null, 'Coordonnées et personnes à contacter'),
      grid(S.contacts, function () { return p.contacts; }),
      h('h3', null, 'Correspondants (spécialistes, pharmacie, infirmier...)'),
      listEditor(p.contacts.correspondents, S.correspondentCols, {
        title: function (c) { return [c.role, c.name].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un correspondant', empty: 'Aucun correspondant.',
      }));
  }

  /* ---------- Onglet Administratif ---------- */
  function tabAdmin() {
    const p = state.patient;
    const hint = h('p', { class: 'hint' });
    function checkNir() {
      const v = p.admin.nir;
      hint.textContent = '';
      hint.className = 'hint';
      if (!empty(v)) {
        if (L.nirValid(v)) { hint.textContent = 'Clé de contrôle du numéro valide.'; hint.classList.add('ok-text'); }
        else { hint.textContent = 'Clé de contrôle incorrecte.'; hint.classList.add('warn-text'); }
      }
    }
    checkNir();
    return h('div', null,
      h('h3', null, 'Situation administrative et couverture'),
      grid(S.admin, function () { return p.admin; }, function (v, def) { if (def.key === 'nir') checkNir(); }),
      hint,
      h('h3', null, 'Affections longues durées (ALD)'),
      listEditor(p.admin.ald, S.aldCols, {
        title: function (a) { return a.label + (a.start ? ' (depuis ' + fmtDate(a.start) + ')' : ''); },
        addLabel: 'Ajouter une ALD', empty: 'Aucune ALD.', onChange: renderHead,
      }));
  }

  /* ---------- Onglet Antécédents ---------- */
  function tabAntecedents() {
    const p = state.patient;
    return h('div', null,
      h('p', { class: 'hint' }, 'Antécédents, suivi associé et prochaine échéance.'),
      listEditor(p.antecedents, S.antecedentCols, {
        title: function (a) { return [a.category, a.label, a.status ? '(' + a.status + ')' : ''].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un antécédent', empty: 'Aucun antécédent renseigné.',
        newItem: function () { return { id: L.genId(), category: 'Médical', status: 'Actif' }; },
      }));
  }

  /* ---------- Onglet Allergies ---------- */
  function tabAllergies() {
    const p = state.patient;
    const warn = h('p', { class: 'warn-text' });
    function check() {
      const any = (p.allergies.items || []).some(function (a) { return a.substance; });
      warn.textContent = any && p.allergies.noneKnown ? 'Incohérence : « Aucune allergie connue » coché avec des allergies saisies.' : '';
    }
    check();
    return h('div', null,
      field(D('noneKnown', 'Aucune allergie connue (à confirmer explicitement avec le patient)', 'checkbox'), {
        get: function () { return p.allergies.noneKnown; },
        set: function (v) { p.allergies.noneKnown = v; },
        after: function () { check(); renderHead(); },
      }),
      warn,
      listEditor(p.allergies.items, S.allergyCols, {
        title: function (a) { return [a.substance, a.type, a.severity].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter une allergie ou intolérance', empty: 'Aucune allergie saisie.',
        onChange: function () { check(); renderHead(); },
      }));
  }

  /* ---------- Onglet Traitements ---------- */
  function tabTreatments() {
    const p = state.patient;
    return h('div', null,
      h('p', { class: 'hint' }, 'Alertes de prescription : onglet Ordonnances.'),
      listEditor(p.treatments, S.treatmentCols, {
        title: function (t) {
          const sch = scheduleText(t);
          return [t.drug, t.dosage, sch ? '(' + sch + ')' : '', t.suspended ? '[suspendu]' : ''].filter(Boolean).join(' ');
        },
        badge: function (t) {
          const today = L.todayISO();
          if (t.stopped) return { text: 'Arrêté', cls: 'off' };
          if (t.suspended) return { text: 'Suspendu', cls: 'warn' };
          const al = activeAllergies(p).find(function (a) { const n = L.normalizeText(a.substance || ''); return n.length > 3 && L.normalizeText(t.drug || '').indexOf(n) >= 0; });
          if (al) return { text: 'Allergie notée', cls: 'danger', alert: true };
          if (t.end && t.end < today) return { text: 'Terminé', cls: 'off' };
          if (t.start && t.start > today) return { text: 'À venir', cls: 'info' };
          return { text: 'En cours', cls: 'ok' };
        },
        addLabel: 'Ajouter un traitement', empty: 'Aucun traitement habituel.',
        newItem: function () { return { id: L.genId(), kind: 'Prescrit', route: 'Orale' }; },
      }));
  }

  function tabLifestyle() { return h('div', null, h('h3', null, 'Mode de vie et facteurs de risque'), grid(S.lifestyle, function () { return state.patient.lifestyle; })); }
  function tabGyneco() { return h('div', null, h('h3', null, 'Gynécologie et obstétrique'), grid(S.gyneco, function () { return state.patient.gyneco; })); }

  /* ---------- Onglet Pédiatrie ---------- */
  function tabPediatric() {
    const p = state.patient;
    const ped = p.pediatric;
    const wrap = h('div', null);
    wrap.append(h('h3', null, 'Représentants légaux'),
      field(D('custodyAlternating', 'Garde alternée', 'checkbox'), { get: function () { return ped.custodyAlternating; }, set: function (v) { ped.custodyAlternating = v; } }),
      listEditor(ped.guardians, S.pedGuardianCols, {
        title: function (g) { return [g.relation, g.name].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un représentant légal', empty: 'Aucun représentant légal renseigné.',
      }));
    if (isEnhancedNow()) {
      wrap.append(h('h3', null, 'Période néonatale'), grid(S.pedNeonatal, function () { return ped.neonatal; }),
        h('h3', null, 'Alimentation'), grid(S.pedFeeding, function () { return ped.feeding; }),
        h('h3', null, 'Développement et scolarité'), grid(S.pedDevelopment, function () { return ped.development; }));
    }
    wrap.append(h('h3', null, 'Examens de santé de l\'enfant'),
      h('p', { class: 'hint' }, 'Saisie libre.'),
      listEditor(ped.exams, S.pedExamCols, {
        title: function (e) { return [e.label, e.done ? 'fait le ' + fmtDate(e.done) : (e.due ? 'prévu le ' + fmtDate(e.due) : '')].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un examen', empty: 'Aucun examen renseigné.',
      }),
      h('h3', null, 'Consentement'), grid(S.pedConsent, function () { return ped.consent; }));

    const conf = h('details', { class: 'conf' },
      h('summary', null, 'Confidentialité de l\'adolescent (champ réservé)'),
      h('p', { class: 'warn-text' }, 'Ne figure jamais dans les courriers remis aux représentants légaux.'));
    conf.append(field(D('adolescentConfidential', 'Informations confidentielles', 'textarea', { wide: true, rows: 3 }), {
      get: function () { return ped.adolescentConfidential; }, set: function (v) { ped.adolescentConfidential = v; },
    }));
    wrap.append(conf, h('p', { class: 'hint' }, 'Les courbes de croissance se trouvent dans l\'onglet Constantes.'));
    return wrap;
  }

  /* ---------- Onglet Vaccins et dépistages ---------- */
  function tabVaccines() {
    const p = state.patient;
    return h('div', null,
      h('h3', null, 'Vaccinations réalisées'),
      h('p', { class: 'hint' }, 'Statut vaccinal : onglet Prévention.'),
      listEditor(p.vaccines, S.vaccineCols, {
        title: function (v) { return [v.vaccine, v.dose ? 'dose ' + v.dose : '', fmtDate(v.date)].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter une vaccination', empty: 'Aucune vaccination enregistrée.',
        newItem: function () { return { id: L.genId(), source: 'Carnet' }; },
      }),
      h('h3', null, 'Dépistages'),
      listEditor(p.screenings, S.screeningCols, {
        title: function (v) { return [v.type, fmtDate(v.date), v.result].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un dépistage', empty: 'Aucun dépistage enregistré.',
      }));
  }

  /* ---------- Onglet Constantes ---------- */
  function lineChart(points, opts) {
    const W = 520, H = 230, ml = 46, mr = 14, mt = 26, mb = 38;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img', 'aria-label': opts.title });
    const xs = points.map(function (q) { return q.x; }), ys = points.map(function (q) { return q.y; });
    let x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (x1 === x0) { x1 += 1; x0 -= 1; }
    const pad = (y1 - y0) * 0.12 || 1;
    y0 -= pad; y1 += pad;
    const sx = function (x) { return ml + ((x - x0) / (x1 - x0)) * (W - ml - mr); };
    const sy = function (y) { return H - mb - ((y - y0) / (y1 - y0)) * (H - mt - mb); };
    svg.append(svgEl('text', { x: ml, y: 16, class: 'chart-title' }, opts.title));
    for (let i = 0; i <= 4; i++) {
      const yv = y0 + ((y1 - y0) * i) / 4;
      svg.append(svgEl('line', { x1: ml, x2: W - mr, y1: sy(yv), y2: sy(yv), class: 'grid-line' }),
        svgEl('text', { x: ml - 6, y: sy(yv) + 4, class: 'axis', 'text-anchor': 'end' }, String(Math.round(yv * 10) / 10)));
    }
    for (let j = 0; j <= 4; j++) {
      const xv = x0 + ((x1 - x0) * j) / 4;
      svg.append(svgEl('text', { x: sx(xv), y: H - mb + 16, class: 'axis', 'text-anchor': 'middle' }, String(Math.round(xv * 10) / 10)));
    }
    svg.append(svgEl('text', { x: (ml + W - mr) / 2, y: H - 4, class: 'axis', 'text-anchor': 'middle' }, 'Âge (ans)'));
    svg.append(svgEl('polyline', { points: points.map(function (q) { return sx(q.x) + ',' + sy(q.y); }).join(' '), class: 'line' }));
    points.forEach(function (q) {
      svg.append(svgEl('circle', { cx: sx(q.x), cy: sy(q.y), r: 3.5, class: 'dot' }, svgEl('title', {}, q.label)));
    });
    return svg;
  }

  function growthSeries(p, key) {
    return p.measures.filter(function (m) { return !empty(m[key]) && m.date; }).map(function (m) {
      const a = L.computeAge(p.identity.birthDate, m.date);
      return a ? { x: a.totalDays / 365.25, y: Number(m[key]), label: fmtDate(m.date) + ' : ' + m[key] } : null;
    }).filter(Boolean).sort(function (a, b) { return a.x - b.x; });
  }

  function tabMeasures() {
    const p = state.patient;
    const wrap = h('div', null);
    const charts = h('div', { class: 'charts' });
    function renderCharts() {
      charts.textContent = '';
      [['weight', 'Poids (kg)'], ['height', 'Taille (cm)'], ['headCirc', 'Périmètre crânien (cm)']].forEach(function (pair) {
        const pts = growthSeries(p, pair[0]);
        if (pair[0] === 'headCirc' && !pts.length) return;
        charts.append(pts.length >= 2 ? lineChart(pts, { title: pair[1] })
          : h('div', { class: 'chart-empty' }, pair[1] + ' : au moins deux mesures sont nécessaires pour tracer la courbe.'));
      });
      if (isMinorNow() && window.DMCare && window.DMCare.growthOf) {
        const g = window.DMCare.growthOf(p, L.todayISO());
        if (g && g.items.length) {
          const f1 = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };
          const tb = h('table', { class: 'tbl growth' }, h('thead', null, h('tr', null, ['Mesure du ' + fmtDate(g.date), 'Valeur', 'Médiane', 'Écart-type', 'Percentile'].map(function (x) { return h('th', null, x); }))));
          const body = h('tbody', null);
          g.items.forEach(function (r) {
            const out = Math.abs(r.z) > 2;
            body.append(h('tr', out ? { class: 'warn' } : null, [r.name, f1(r.value) + ' ' + r.unit, f1(r.median) + ' ' + r.unit, (r.z > 0 ? '+' : '') + f1(r.z), f1(r.pct) + ' %'].map(function (x) { return h('td', null, x); })));
          });
          tb.append(body);
          charts.append(tb, h('p', { class: 'hint' }, 'Courbes de l\'OMS (standards jusqu\'à 5 ans, références de 5 à 19 ans). Les courbes du carnet de santé français diffèrent légèrement. Un écart-type au-delà de 2 est signalé.'));
        } else charts.append(h('p', { class: 'hint' }, 'Percentiles : date de naissance, sexe et au moins une mesure requis.'));
      }
    }
    renderCharts();
    wrap.append(
      h('p', { class: 'hint' }, 'Constantes de consultation. DFG calculé à partir de la créatinine.'),
      listEditor(p.measures, S.measureCols, {
        title: function (m) {
          const bmi = L.bmi(m.weight, m.height);
          return [fmtDate(m.date), !empty(m.weight) ? m.weight + ' kg' : '', !empty(m.height) ? m.height + ' cm' : '', bmi != null ? 'IMC ' + bmi : ''].filter(Boolean).join(' · ');
        },
        extra: function (m) {
          const lines = measureLines(m, p.identity);
          return h('p', { class: 'computed' }, lines.length ? lines.join(' · ') : 'Aucune valeur.');
        },
        addLabel: 'Ajouter des constantes', empty: 'Aucune constante enregistrée.',
        newItem: function () { return { id: L.genId(), date: L.todayISO() }; },
        onChange: renderCharts,
      }),
      h('h3', null, 'Courbes'), charts);
    return wrap;
  }

  /* ---------- Onglet Consultations ---------- */
  function examDefs() {
    const normals = (state.settings && state.settings.examNormals) || {};
    return S.examSystems.filter(function (d) { return !d.pediatricOnly || isMinorNow(); })
      .map(function (d) { return Object.assign({}, d, { normal: normals[d.key] || d.normal }); });
  }

  function consultMeasure(c, create) {
    const p = state.patient;
    let m = p.measures.find(function (x) { return x.consultationId === c.id; });
    if (!m && create) {
      m = { id: L.genId(), consultationId: c.id, date: c.date };
      p.measures.push(m);
    }
    return m;
  }

  function examBlock(c) {
    c.exam = c.exam || { mode: 'libre', text: '', systems: {}, summary: '' };
    const ex = c.exam;
    ex.systems = ex.systems || {};
    const box = h('div', { class: 'exam' });
    function render() {
      box.textContent = '';
      const seg = h('div', { class: 'seg' }, [['libre', 'Texte libre'], ['appareils', 'Appareil par appareil']].map(function (m) {
        return h('button', { type: 'button', class: 'seg-btn' + (ex.mode === m[0] ? ' on' : ''), 'data-mode': m[0],
          onClick: function () { ex.mode = m[0]; markDirty(); render(); } }, m[1]);
      }));
      box.append(seg);
      if (ex.mode !== 'appareils') {
        const ta = h('textarea', { rows: 7, 'aria-label': 'Examen clinique' });
        ta.value = ex.text || '';
        ta.addEventListener('change', function () { ex.text = ta.value; markDirty(); });
        const tpls = (state.settings.examTemplates || []);
        const sel = h('select', { 'aria-label': 'Modèle' }, h('option', { value: '' }, 'Choisir un modèle'),
          tpls.map(function (t, i) { return h('option', { value: String(i) }, t.name); }));
        const ins = h('button', { type: 'button', class: 'btn small', onClick: function () {
          if (sel.value === '') return;
          const t = tpls[Number(sel.value)];
          ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + '\n' : '') + t.text;
          ex.text = ta.value; markDirty();
        } }, 'Insérer le modèle');
        box.append(h('div', { class: 'tpl-row' }, sel, ins), ta);
        if (window.DMAI) {
          box.append(window.DMAI.extractBlock(function () { return [c.reason, ta.value].filter(Boolean).join('\n'); },
            function (m) { c.reason = m; markDirty(); renderContent(); },
            function (a) {
              if (!(state.patient.antecedents || []).some(function (x) { return x.label === a; })) { state.patient.antecedents = (state.patient.antecedents || []).concat([{ category: 'Médical', label: a, status: 'Actif' }]); markDirty(); }
              notify('Antécédent ajouté : ' + a + '.');
            }));
        }
      } else {
        const sumEl = h('textarea', { rows: 7, 'aria-label': 'Résumé de l\'examen' });
        sumEl.value = ex.summary || '';
        sumEl.addEventListener('change', function () { ex.summary = sumEl.value; ex.summaryEdited = true; markDirty(); });
        function regen(force) {
          if (force) ex.summaryEdited = false;
          if (!ex.summaryEdited) { ex.summary = L.buildExamSummary(examDefs(), ex.systems); sumEl.value = ex.summary; }
        }
        const rows = h('div', { class: 'sys-list' });
        examDefs().forEach(function (d) {
          const st = ex.systems[d.key] || (ex.systems[d.key] = { state: '', detail: '' });
          const row = h('div', { class: 'sys-row' });
          const buttons = [['normal', 'Normal'], ['abnormal', 'Anormal']].map(function (o) {
            return h('button', { type: 'button', class: 'seg-btn small ' + o[0] + (st.state === o[0] ? ' on' : ''), 'data-sys': d.key, 'data-state': o[0],
              onClick: function () {
                st.state = st.state === o[0] ? '' : o[0];
                markDirty(); regen(false); render();
              } }, o[1]);
          });
          const detail = h('input', { type: 'text', placeholder: 'Précisions', 'aria-label': d.label + ' précisions' });
          detail.value = st.detail || '';
          detail.addEventListener('change', function () { st.detail = detail.value; markDirty(); regen(false); });
          row.append(h('span', { class: 'sys-label' }, d.label), h('span', { class: 'sys-btns' }, buttons), detail);
          rows.append(row);
        });
        box.append(rows, h('div', { class: 'tpl-row' },
          h('button', { type: 'button', class: 'btn small', onClick: function () {
            examDefs().forEach(function (d) { const s = ex.systems[d.key]; if (s && !s.state) s.state = 'normal'; });
            markDirty(); regen(false); render();
          } }, 'Tout mettre en normal'),
          h('button', { type: 'button', class: 'btn small', onClick: function () { regen(true); markDirty(); } }, 'Régénérer le résumé'),
          h('button', { type: 'button', class: 'btn small', onClick: function () {
            ex.text = (ex.text ? ex.text.replace(/\s+$/, '') + '\n' : '') + (ex.summary || '');
            markDirty(); notify('Résumé copié dans le texte libre.');
          } }, 'Copier dans le texte libre')),
          h('label', { class: 'fld wide' }, h('span', { class: 'lbl' }, 'Résumé de l\'examen (modifiable)'), sumEl));
      }
    }
    render();
    return box;
  }

  function deleteConsultation(c) {
    const p = state.patient;
    if (!window.confirm('Supprimer cette consultation du ' + fmtDate(c.date) + ' et ses constantes ? Les ordonnances liées sont conservées (onglet Ordonnances).')) return false;
    p.consultations = p.consultations.filter(function (x) { return x.id !== c.id; });
    p.measures = p.measures.filter(function (m) { return m.consultationId !== c.id; });
    state.consultId = null; state.aideFor = null; markDirty(); renderContent();
    return true;
  }

  function consultTitle(c) {
    return [fmtDate(c.date), c.time || '', c.type || '', c.reason ? '· ' + c.reason : ''].filter(Boolean).join(' ');
  }

  function tabConsultations() {
    const p = state.patient;
    if (state.consultId) {
      const c = p.consultations.find(function (x) { return x.id === state.consultId; });
      if (c) return consultEditor(c);
      state.consultId = null;
    }
    if (window.DMApp && window.DMApp.visitsView) return window.DMApp.visitsView();
    const wrap = h('div', null);
    wrap.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn primary', onClick: newConsultation }, '+ Nouvelle consultation')));
    const cs = L.sortByDateDesc(p.consultations, 'date');
    if (!cs.length) wrap.append(h('p', { class: 'empty' }, 'Aucune consultation enregistrée.'));
    else wrap.append(h('div', { class: 'consult-list' }, cs.map(function (c) {
      return h('button', { type: 'button', class: 'consult-item', 'data-id': c.id, onClick: function () { state.consultId = c.id; renderContent(); } },
        h('span', { class: 'ci-date' }, fmtDate(c.date) + (c.time ? ' ' + c.time : '')),
        h('span', { class: 'ci-main' }, c.reason || 'Sans motif'),
        h('span', { class: 'ci-diag' }, c.diagnosis || ''));
    })));
    return wrap;
  }

  /* Tout ce qui sort de la consultation (ordonnance, examens, soins, lettres) se crée et se retrouve ici */
  function consultOutputs(c) {
    const p = state.patient;
    const box = h('section', { class: 'consult-outputs' }, h('h3', null, 'Ordonnance et documents de cette consultation'));
    const rxs = (p.prescriptions || []).filter(function (r) { return r.consultationId === c.id && r.status !== 'cancelled'; });
    const ords = (p.orders || []).filter(function (o) { return o.consultationId === c.id && o.status !== 'cancelled'; });
    const list = h('ul', { class: 'vs-list' });
    rxs.forEach(function (r) {
      list.append(h('li', null, 'Ordonnance ' + (r.number || 'brouillon') + ', ' + (r.lines || []).length + ' ligne(s) ',
        h('button', { type: 'button', class: 'link', onClick: function () { if (r.status === 'draft' && window.DMApp.rxEmbed) { run(function () { return window.DMApp.rxEmbed.start(c.id); }); return; } state.rxOpen = r.id; goTab('prescriptions'); renderContent(); } }, r.status === 'draft' ? 'Reprendre' : 'Ouvrir')));
    });
    ords.forEach(function (o) {
      list.append(h('li', null, (o.type === 'lettre' ? 'Lettre au spécialiste' : 'Examens ou soins') + (o.status === 'draft' ? ' (brouillon) ' : ' '),
        h('button', { type: 'button', class: 'link', onClick: function () { state.orderOpen = o.id; goTab('orders'); renderContent(); } }, 'Ouvrir')));
    });
    if (!rxs.length && !ords.length) list.append(h('li', { class: 'sub' }, 'Rien de prescrit pour le moment.'));
    const act = window.DMApp.actions;
    const mk = function (label, fn, primary) { return h('button', { type: 'button', class: 'btn' + (primary ? ' primary' : ''), onClick: function () { run(fn); } }, label); };
    box.append(list, h('div', { class: 'row-actions' },
      mk('+ Ordonnance', function () { return window.DMApp.rxEmbed ? window.DMApp.rxEmbed.start(c.id) : act.newRxWith([], [], c.id); }, true),
      mk('+ Biologie', function () { return act.newOrder('bio', c.id); }),
      mk('+ Imagerie', function () { return act.newOrder('imagerie', c.id); }),
      mk('+ Soins', function () { return act.newOrder('ide', c.id); }),
      mk('+ Lettre', function () { return act.newOrder('lettre', c.id); })));
    return box;
  }

  function consultEditor(c) {
    const p = state.patient;
    const wrap = h('div', { class: 'consult' });
    if (state.aideFor === c.id && window.DMApp && window.DMApp.carePanel) {
      wrap.append(h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn primary', 'data-act': 'close-aide', onClick: function () { state.aideFor = null; renderContent(); } }, 'Retour à la consultation')),
        h('h3', null, 'Aide à la prescription et au suivi'), h('p', { class: 'hint' }, consultTitle(c)), window.DMApp.carePanel(c));
      return wrap;
    }
    wrap.append(h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn', onClick: function () { state.consultId = null; renderContent(); } }, 'Retour aux consultations'),
      h('span', { class: 'spacer' }),
      h('button', { type: 'button', class: 'btn danger-outline', onClick: function () { deleteConsultation(c); } }, 'Supprimer la consultation')));
    wrap.append(h('h3', null, consultTitle(c)));
    wrap.append(grid(S.consultMeta, function () { return c; }, function (v, def) {
      if (def.key === 'date') { const m = consultMeasure(c, false); if (m) m.date = c.date; }
    }));
    wrap.append(grid(S.consultText, function () { return c; }));
    if (window.DMApp && window.DMApp.carePanel) {
      wrap.append(h('div', { class: 'row-actions aide-link' },
        h('button', { type: 'button', class: 'btn', 'data-act': 'open-aide', onClick: function () { state.aideFor = c.id; renderContent(); } }, 'Aide à la prescription, conduite à tenir et suivi'),
        h('span', { class: 'hint' }, 'Propositions, préparation en un clic : dans un écran à part.')));
    }

    wrap.append(consultOutputs(c));

    const mDetails = h('details', { class: 'li', open: consultMeasure(c, false) ? true : null });
    const extra = h('p', { class: 'computed' });
    function refreshExtra() {
      const m = consultMeasure(c, false);
      const lines = m ? measureLines(m, p.identity) : [];
      extra.textContent = lines.length ? lines.join(' · ') : '';
    }
    mDetails.append(h('summary', null, h('span', { class: 'li-title' }, 'Constantes de cette consultation')),
      grid(S.measureCols.filter(function (d) { return d.key !== 'date'; }),
        function () { return consultMeasure(c, false); }, refreshExtra, function () { return consultMeasure(c, true); }),
      extra);
    refreshExtra();
    wrap.append(mDetails);

    wrap.append(h('h3', null, 'Examen clinique'), examBlock(c));
    wrap.append(h('h3', null, 'Synthèse et conduite à tenir'), grid(S.consultAfter, function () { return c; }));
    wrap.append(h('div', { class: 'row-actions closing-bar' }, h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn primary big', 'data-act': 'close-consult', onClick: function () { window.DMApp.openClosing(c); } }, 'Terminer la consultation')));
    { const emb = window.DMApp.rxEmbed && window.DMApp.rxEmbed.node(c.id);
      if (emb) { wrap.classList.add('consult-left'); return h('div', { class: 'consult-split' }, wrap, h('div', { class: 'consult-right' }, emb)); } }
    return wrap;
  }

  /* ---------- Onglet Chronologie ---------- */
  const TL_KINDS = [
    { id: 'all', label: 'Tout' }, { id: 'consult', label: 'Consultations' }, { id: 'rx', label: 'Ordonnances' },
    { id: 'doc', label: 'Documents' }, { id: 'vac', label: 'Vaccins et dépistages' }, { id: 'mes', label: 'Constantes' },
  ];

  function timelineEvents(p) {
    const ev = [];
    p.consultations.forEach(function (c) {
      ev.push({ kind: 'consult', date: c.date || '', time: c.time || '', title: 'Consultation' + (c.reason ? ' · ' + c.reason : ''), sub: c.diagnosis || c.plan || '',
        go: function () { state.tab = 'consultations'; state.consultId = c.id; renderTabs(); renderContent(); } });
    });
    (p.prescriptions || []).forEach(function (r) {
      const names = r.lines.map(function (l) { return l.kind === 'free' ? l.label : (l.drug && l.drug.name) || ''; }).filter(Boolean);
      ev.push({ kind: 'rx', date: r.date || '', time: '', cls: 'rx',
        title: 'Ordonnance ' + (r.number || 'brouillon') + (r.status === 'cancelled' ? ' (annulée)' : ''),
        sub: names.join(' · '), go: function () { state.rxOpen = r.id; goTab('prescriptions'); } });
    });
    p.documents.forEach(function (d) {
      ev.push({ kind: 'doc', date: d.date || '', time: '', cls: 'doc', title: [d.kind, d.title].filter(Boolean).join(' · '), sub: d.conclusion || '', go: function () { goTab('documents'); } });
    });
    p.vaccines.forEach(function (v) {
      if (v.date) ev.push({ kind: 'vac', date: v.date, time: '', cls: 'vac', title: 'Vaccin · ' + (v.vaccine || ''), sub: v.dose ? 'Dose ' + v.dose : '', go: function () { goTab('vaccines'); } });
    });
    (p.screenings || []).forEach(function (v) {
      if (v.date) ev.push({ kind: 'vac', date: v.date, time: '', cls: 'vac', title: 'Dépistage · ' + (v.type || ''), sub: v.result || '', go: function () { goTab('vaccines'); } });
    });
    p.measures.forEach(function (m) {
      if (!m.date || m.consultationId) return;
      ev.push({ kind: 'mes', date: m.date, time: '', cls: 'mes', title: 'Constantes', sub: measureLines(m, p.identity).slice(0, 5).join(' · '), go: function () { goTab('measures'); } });
    });
    return ev.sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
  }

  function tabTimeline() {
    const p = state.patient;
    const wrap = h('div', null);
    const filters = h('div', { class: 'filters' });
    const list = h('div', { class: 'timeline' });
    const events = timelineEvents(p);
    function render() {
      filters.textContent = '';
      TL_KINDS.forEach(function (k) {
        filters.append(h('button', { type: 'button', class: 'chip-btn' + (state.tlFilter === k.id ? ' on' : ''), 'data-kind': k.id, onClick: function () { state.tlFilter = k.id; render(); } }, k.label));
      });
      list.textContent = '';
      const shown = events.filter(function (e) { return state.tlFilter === 'all' || e.kind === state.tlFilter; });
      if (!shown.length) list.append(h('p', { class: 'empty' }, 'Rien à afficher pour le moment.'));
      shown.forEach(function (e) {
        list.append(h('button', { type: 'button', class: 'tl-item ' + (e.cls || ''), onClick: e.go },
          h('span', { class: 'tl-date' }, fmtDate(e.date) + (e.time ? ' ' + e.time : '')),
          h('span', null, h('div', { class: 'tl-title' }, e.title), e.sub ? h('div', { class: 'tl-sub' }, e.sub) : null)));
      });
    }
    render();
    wrap.append(h('p', { class: 'hint' }, 'Tout ce qui s\'est passé pour ce patient, du plus récent au plus ancien.'), filters, list);
    return wrap;
  }

  /* ---------- Recherche rapide ---------- */
  function paletteItems() {
    const items = [];
    const p = state.patient;
    if (p && !state.isNew) {
      items.push({ g: 'Actions', label: 'Nouvelle ordonnance', kw: 'prescrire prescription', run: function () { if (actions.newRx) return actions.newRx(); } });
      items.push({ g: 'Actions', label: 'Nouvelle consultation', kw: 'consulter', run: newConsultation });
    }
    items.push({ g: 'Actions', label: 'Nouveau patient', kw: 'creer dossier', k: MOD + 'N', run: newPatientAction });
    if (p) items.push({ g: 'Actions', label: 'Enregistrer le dossier', k: MOD + 'S', run: savePatient });
    items.push({ g: 'Actions', label: 'Changer l\'apparence (clair, sombre, auto)', kw: 'theme sombre clair', run: cycleTheme });
    items.push({ g: 'Actions', label: 'Ouvrir la bibliothèque médicale', kw: 'recommandations scores fiches livre', run: function () { return actions.openLibrary && actions.openLibrary(); } });
    items.push({ g: 'Actions', label: 'Réglages', kw: 'parametres base medicaments', run: openSettings });
    items.push({ g: 'Actions', label: 'Sauvegarde chiffrée', kw: 'backup export', run: doBackup });
    items.push({ g: 'Actions', label: 'Verrouiller', kw: 'fermer', run: function () { return lockApp(false); } });
    if (p) {
      visibleTabs().forEach(function (t) { items.push({ g: 'Aller à', label: t.label, kw: t.group, run: function () { goTab(t.id); } }); });
    }
    state.list.forEach(function (s) {
      items.push({ g: 'Patients', label: s.displayName, kw: [s.birthName, s.firstNames, s.fileNumber, fmtDate(s.birthDate)].join(' '), sub: [s.ageLabel, s.fileNumber].filter(Boolean).join(' · '),
        run: function () { return openPatient(s.id); } });
    });
    return items;
  }

  function openPalette() {
    if (!state.settings || document.querySelector('.palette')) return;
    const all = paletteItems();
    const overlay = h('div', { class: 'overlay top' });
    const input = h('input', { type: 'text', placeholder: 'Patient, onglet ou action...', autocomplete: 'off', 'aria-label': 'Recherche rapide' });
    const list = h('div', { class: 'palette-list', role: 'listbox' });
    let shown = [];
    let sel = 0;
    function close() { overlay.remove(); }
    function choose(it) { close(); run(async function () { await it.run(); }); }
    function render() {
      const toks = L.normalizeText(input.value).split(/\s+/).filter(Boolean);
      shown = all.filter(function (it) {
        const hay = L.normalizeText(it.label + ' ' + (it.kw || '') + ' ' + (it.sub || ''));
        return toks.every(function (t) { return hay.indexOf(t) >= 0; });
      });
      if (!toks.length) shown = shown.filter(function (it) { return it.g !== 'Patients' || true; }).slice(0, 40);
      else shown = shown.slice(0, 40);
      if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
      list.textContent = '';
      if (!shown.length) list.append(h('div', { class: 'drop-empty' }, 'Aucun résultat.'));
      let last = null;
      shown.forEach(function (it, i) {
        if (it.g !== last) { list.append(h('div', { class: 'pal-group' }, it.g)); last = it.g; }
        const b = h('button', { type: 'button', class: 'pal-item' + (i === sel ? ' sel' : ''), role: 'option', onClick: function () { choose(it); } },
          h('span', null, it.label, it.sub ? h('span', { class: 'k' }, '  ' + it.sub) : null), it.k ? h('span', { class: 'k' }, it.k) : null);
        list.append(b);
      });
      const cur = list.querySelector('.sel');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
    input.addEventListener('input', function () { sel = 0; render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (shown[sel]) choose(shown[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    overlay.append(h('div', { class: 'palette' }, input, list));
    document.body.append(overlay);
    render();
    input.focus();
  }

  /* ---------- Onglet Documents ---------- */
  function fmtSize(n) {
    if (!n) return '';
    if (n < 1024) return n + ' o';
    if (n < 1048576) return Math.round(n / 1024) + ' Ko';
    return (Math.round(n / 104857.6) / 10) + ' Mo';
  }

  async function addDocs(meta) {
    if (state.isNew || !state.patient.id) {
      const ok = await savePatient();
      if (!ok) return;
    }
    const added = await api.docsPickAndAdd(state.patient.id, meta);
    if (added && added.length) {
      added.forEach(function (d) { state.patient.documents.push(d); });
      notify(added.length + ' document(s) ajouté(s).');
    }
    renderContent();
  }

  function tabDocuments() {
    const p = state.patient;
    const wrap = h('div', null);
    if (window.DMApp && window.DMApp.docReadBlock && !state.isNew && p.id) wrap.append(window.DMApp.docReadBlock());
    const meta = { kind: 'Bilan biologique', title: '', date: L.todayISO(), conclusion: '', consultationId: '' };
    const consultOpts = L.sortByDateDesc(p.consultations, 'date');
    const consSel = h('select', { 'aria-label': 'Consultation liée' }, h('option', { value: '' }, 'Aucune consultation liée'),
      consultOpts.map(function (c) { return h('option', { value: c.id }, fmtDate(c.date) + ' ' + (c.reason || '')); }));
    consSel.addEventListener('change', function () { meta.consultationId = consSel.value; });
    // Le formulaire d'ajout n'est pas une modification du dossier : saisie « silencieuse ».
    const addForm = h('div', { class: 'add-doc' },
      h('h3', null, 'Ajouter un document sans le lire'),
      grid(S.documentFields, function () { return meta; }, null, null, true),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Consultation liée'), consSel),
      h('button', { type: 'button', class: 'btn primary', onClick: function () { run(function () { return addDocs(Object.assign({}, meta)); }); } }, 'Choisir les fichiers et ajouter'),
      h('p', { class: 'hint' }, 'Fichiers chiffrés. Lecture automatique : « Lire un compte rendu » ou onglet Biologie.'));
    wrap.append(addForm);

    wrap.append(h('h3', null, 'Documents du dossier'));
    const docs = L.sortByDateDesc(p.documents, 'date');
    if (!docs.length) wrap.append(h('p', { class: 'empty' }, 'Aucun document.'));
    docs.forEach(function (d) {
      const card = h('details', { class: 'li doc' });
      card.append(h('summary', null,
        h('span', { class: 'li-title' }, [d.kind, d.title, fmtDate(d.date)].filter(Boolean).join(' · ')),
        h('button', { type: 'button', class: 'link', onClick: function (e) { e.preventDefault(); run(function () { return api.docsOpen(p.id, d.id); }); } }, 'Ouvrir'),
        h('button', { type: 'button', class: 'link danger', onClick: function (e) {
          e.preventDefault();
          if (!window.confirm('Supprimer définitivement ce document ?')) return;
          run(async function () {
            await api.docsRemove(p.id, d.id);
            p.documents = p.documents.filter(function (x) { return x.id !== d.id; });
            renderContent();
          });
        } }, 'Supprimer')),
        grid(S.documentFields, function () { return d; }),
        h('p', { class: 'hint' }, 'Fichier : ' + (d.fileName || '') + ' ' + fmtSize(d.size)));
      wrap.append(card);
    });

    wrap.append(h('h3', null, 'Consentements'),
      listEditor(p.consents, S.consentCols, {
        title: function (c) { return [c.type, c.state, fmtDate(c.date)].filter(Boolean).join(' · '); },
        addLabel: 'Ajouter un consentement', empty: 'Aucun consentement enregistré.',
        newItem: function () { return { id: L.genId(), date: L.todayISO(), state: 'Donné' }; },
      }));
    return wrap;
  }

  /* ---------- Onglet Historique ---------- */
  function tabHistory() {
    const p = state.patient;
    const wrap = h('div', null, h('h3', null, 'Journal des accès et modifications de ce dossier'));
    const holder = h('div', null, h('p', { class: 'empty' }, 'Chargement...'));
    wrap.append(holder);
    run(async function () {
      const rows = await api.auditList({ patientId: p.id, limit: 300 });
      holder.textContent = '';
      holder.append(rows.length ? table(['Date et heure', 'Événement', 'Détail'], rows.map(function (r) {
        return [new Date(r.ts).toLocaleString('fr-FR'), ACTION_LABELS[r.action] || r.action, r.detail];
      })) : h('p', { class: 'empty' }, 'Aucun événement.'));
    });
    return wrap;
  }

  /* ---------- Réglages ---------- */
  async function openSettings() {
    const s = clone(await api.settingsGet());
    s.examNormals = s.examNormals || {};
    s.automation = Object.assign({ autoPilot: false, preselectDossier: false, preselectHabituelles: false, renewHabituels: false, chronicMonths: 3 }, s.automation || {});
    const prev = onDirty;
    onDirty = function () {};
    const body = h('div', { class: 'settings' });

    const themeSel = h('select', { 'aria-label': 'Apparence' },
      h('option', { value: 'auto' }, 'Automatique (suit le Mac ou Windows)'), h('option', { value: 'light' }, 'Clair'), h('option', { value: 'dark' }, 'Sombre'));
    themeSel.value = currentTheme;
    themeSel.addEventListener('change', function () { setTheme(themeSel.value); });


    /* Réservé au logiciel installé : mise à jour, IA locale, base des médicaments */
    function desktopBlocks() {
      if (api.isWeb) return [];
      const drugBox = h('div', { class: 'db-status' }, 'Chargement...');
      function renderDrugStatus(st) {
        drugBox.textContent = '';
        drugBox.classList.toggle('missing', !st.loaded);
        if (st.loaded) {
          drugBox.append(h('div', null, h('b', null, st.count + ' médicaments'), ' dont ' + st.marketed + ' commercialisés. ' + (st.bundled ? 'Copie fournie avec l\'application' : 'Importée') + ' le ' + new Date(st.importedAt).toLocaleDateString('fr-FR') + '.'));
        } else drugBox.append(h('div', null, h('b', null, 'Aucune base de médicaments installée.')));
        drugBox.append(h('div', { class: 'source-note' }, 'Source : BDPM (ANSM, HAS, UNCAM), mise à jour mensuelle.'));
      }
      run(async function () { renderDrugStatus(await api.drugsStatus()); });
      const llmBox = h('div', { class: 'llm-status' }, 'Chargement...');
      async function renderLlm() {
        const st = await api.llmStatus();
        llmBox.textContent = '';
        llmBox.append(h('div', null, h('b', null, st.modelPresent ? 'Modèle local installé.' : 'Aucun modèle local installé.'), ' Exécutée sur cet ordinateur, aucune donnée envoyée. Propose, le médecin valide.'));
        const sel = h('select', { 'aria-label': 'Modèle', 'data-llm-choice': '1' }, (st.choices || []).map(function (c) { return h('option', { value: c.id }, c.label + (c.present ? ' (installé)' : '')); }));
        sel.value = st.choice;
        sel.addEventListener('change', function () { run(async function () { await api.llmChoose(sel.value); await renderLlm(); }); });
        llmBox.append(h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Modèle'), sel));
        if (!st.modelPresent) {
          const bar = h('progress', { max: '100', value: '0', hidden: true, style: 'width:100%' });
          const msg = h('div', { class: 'hint' });
          const btn = h('button', { type: 'button', class: 'btn small', onClick: function () {
            btn.disabled = true; bar.hidden = false; msg.textContent = 'Téléchargement en cours...';
            const timer = setInterval(function () { api.llmProgress().then(function (p) { if (p && p.running) { bar.value = Math.round((p.progress || 0) * 100); msg.textContent = 'Téléchargement : ' + bar.value + ' %'; } }).catch(function () {}); }, 1000);
            api.llmDownload().then(function () { clearInterval(timer); return renderLlm(); }, function (e) { clearInterval(timer); btn.disabled = false; bar.hidden = true; msg.textContent = 'Échec : ' + (e && e.message ? e.message : 'téléchargement impossible') + '. Réessayer.'; });
          } }, 'Télécharger ce modèle (une seule fois)');
          llmBox.append(btn, bar, msg);
        }
        if (st.modelPresent && st.engine) {
          const res = h('div', { class: 'hint' });
          llmBox.append(h('button', { type: 'button', class: 'btn small', 'data-act': 'llm-test', onClick: function () {
            res.textContent = 'Test en cours (le premier chargement peut durer une minute)...';
            api.llmTest().then(function (r) { res.textContent = r.ok ? 'IA locale opérationnelle.' : 'Échec : ' + (r.error || 'inconnu'); }, function (e) { res.textContent = 'Échec : ' + (e && e.message); });
          } }, 'Tester l\'IA locale'), res);
        }
        if (!st.engine) llmBox.append(h('div', { class: 'warn-text' }, 'Le moteur d\'IA est absent de cette installation.'));
      }
      run(renderLlm);
      return [h('h3', null, 'Mise à jour'),
        h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn small', 'data-act': 'update-zip', onClick: function () { run(async function () { const r = await api.updatePickAndInstall(); if (r && r.ok === false) notify(r.error, true); }); } }, 'Mettre à jour depuis un zip')),
        h('h3', null, 'IA locale (facultative)'), llmBox,
        h('h3', null, 'Base des médicaments'), drugBox,
        h('div', { class: 'row-actions' },
          h('button', { type: 'button', class: 'btn', onClick: function () { run(async function () { const st = await api.drugsDownload(); renderDrugStatus(st); notify('Base des médicaments mise à jour : ' + st.count + ' médicaments.'); }); } }, 'Télécharger la base officielle'),
          h('button', { type: 'button', class: 'btn', onClick: function () { run(async function () { const st = await api.drugsImportDialog(); if (st) { renderDrugStatus(st); notify('Base des médicaments importée : ' + st.count + ' médicaments.'); } }); } }, 'Importer des fichiers...'))];
    }
    const rememberBox = h('div', { class: 'db-status' });
    function drawRemember() {
      rememberBox.textContent = '';
      const on = !!(api.isRemembered && api.isRemembered());
      rememberBox.append(h('div', null, on ? 'Ce mot de passe est mémorisé sur cet ordinateur : le dossier s\'ouvre seul.' : 'Le mot de passe est demandé à chaque ouverture.'),
        on ? h('button', { type: 'button', class: 'btn small', onClick: function () { run(async function () { await api.rememberSet(null, false); drawRemember(); notify('Mot de passe oublié sur cet ordinateur.'); }); } }, 'Oublier le mot de passe sur cet ordinateur')
          : h('div', { class: 'hint' }, 'Cochez « Rester connecté sur cet ordinateur » à la prochaine ouverture pour le mémoriser.'));
    }
    drawRemember();
    const autoBox = h('div', { class: 'db-status' });
    async function drawAuto() {
      autoBox.textContent = '';
      const st = api.autoBackupStatus ? await api.autoBackupStatus() : { supported: false };
      if (!st.supported) { autoBox.append(h('div', { class: 'warn-text' }, 'Ce navigateur ne permet pas la sauvegarde automatique dans un fichier. Utilisez Microsoft Edge ou Google Chrome, ou le bouton « Enregistrer une sauvegarde ».')); return; }
      autoBox.append(h('div', null, st.configured ? 'Fichier de sauvegarde automatique : ' + st.name + (st.last ? ' · dernière écriture à ' + new Date(st.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '') : 'Aucun fichier choisi : les sauvegardes sont à faire à la main.'),
        h('div', { class: 'row-actions' }, h('button', { type: 'button', class: 'btn small', onClick: function () { run(async function () { await api.autoBackupChoose(); await drawAuto(); updateStatus(); notify('Sauvegarde automatique activée.'); }); } }, st.configured ? 'Changer le fichier' : 'Choisir le fichier de sauvegarde'),
          st.configured && !st.granted ? h('button', { type: 'button', class: 'btn small', onClick: function () { run(async function () { await api.autoBackupResume(); await drawAuto(); updateStatus(); }); } }, 'Réactiver') : null));
    }
    run(drawAuto);

    body.append(h('h3', null, 'Apparence'),
      h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Thème'), themeSel),
      h('h3', null, 'Praticien (en-tête des ordonnances et courriers)'),
      grid([D('name', 'Nom et prénom'), D('rpps', 'Numéro RPPS'), D('phone', 'Téléphone', 'tel'), D('address', 'Adresse du cabinet', 'text', { wide: true })], function () { return s.practitioner; }),
      h('h3', null, 'Ouverture et verrouillage'),
      rememberBox,
      grid([D('autoLockMinutes', "Verrouiller après (minutes d'inactivité)", 'number', { min: 1, step: '1' })], function () { return s; }),
      h('h3', null, 'Sauvegarde automatique'),
      h('p', { class: 'hint' }, 'Choisissez une fois un fichier (par exemple dans un dossier partagé du cabinet). Il est mis à jour tout seul après chaque modification, et proposé au chargement s\'il est plus récent.'),
      autoBox,
      h('h3', null, 'Automatisation'),
      h('p', { class: 'hint' }, 'Ce que l\'application prépare seule. Rien n\'est imprimé ni validé sans vous.'),
      h('div', { class: 'grid opts' }, [
        D('autoPilot', 'Pilote automatique : préparer seul l\'ordonnance et les examens dès que le motif est reconnu', 'checkbox', { wide: true }),
        D('preselectDossier', 'Cocher d\'avance les propositions tirées du dossier (biologie, antécédents)', 'checkbox', { wide: true }),
        D('preselectHabituelles', 'Cocher d\'avance mes prescriptions habituelles pour ce motif', 'checkbox', { wide: true }),
        D('renewHabituels', 'Renouveler d\'office les traitements habituels du patient', 'checkbox', { wide: true }),
      ].map(function (d) { return grid([d], function () { return s.automation; }); })),
      grid([D('chronicMonths', 'Durée par défaut d\'un traitement chronique renouvelé (mois)', 'number', { min: 1, max: 12, step: '1' })], function () { return s.automation; }),
      h('details', { class: 'li' }, h('summary', null, h('span', { class: 'li-title' }, "Modèles d'examen clinique (texte libre)")),
        listEditor(s.examTemplates, [D('name', 'Nom du modèle'), D('text', 'Texte', 'textarea', { wide: true, rows: 4 })], {
          title: function (t) { return t.name; }, addLabel: 'Ajouter un modèle', empty: 'Aucun modèle.',
        })),
      h('details', { class: 'li' }, h('summary', null, h('span', { class: 'li-title' }, "Phrases d'examen normal (appareil par appareil)")),
        h('p', { class: 'hint' }, 'Laissez vide pour garder la phrase par défaut, affichée en grisé.'),
        grid(S.examSystems.map(function (d) { return D(d.key, d.label, 'textarea', { wide: true, rows: 2, placeholder: d.normal }); }), function () { return s.examNormals; })));

    desktopBlocks().forEach(function (n) { body.append(n); });

    // Sécurité
    const cur = h('input', { type: 'password', autocomplete: 'current-password' });
    const n1 = h('input', { type: 'password', autocomplete: 'new-password' });
    const n2 = h('input', { type: 'password', autocomplete: 'new-password' });
    body.append(h('h3', null, 'Changer le mot de passe'),
      h('div', { class: 'grid' },
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Mot de passe actuel'), cur),
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Nouveau mot de passe (10 caractères minimum)'), n1),
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Confirmer le nouveau mot de passe'), n2)),
      h('button', { type: 'button', class: 'btn', onClick: function () {
        run(async function () {
          if (n1.value !== n2.value) throw new Error('Les deux nouveaux mots de passe sont différents.');
          await api.vaultChangePassword(cur.value, n1.value);
          cur.value = ''; n1.value = ''; n2.value = '';
          notify('Mot de passe modifié. Les anciennes sauvegardes gardent l\'ancien.');
        });
      } }, 'Changer le mot de passe'));

    // Sauvegarde
    const last = s.lastBackupAt ? new Date(s.lastBackupAt).toLocaleString('fr-FR') : 'jamais';
    body.append(h('h3', null, 'Sauvegarde'),
      h('p', null, 'Dernière sauvegarde : ' + last + '. Fichier chiffré.'),
      h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn', onClick: function () { run(doBackup); } }, 'Enregistrer une sauvegarde'),
        h('button', { type: 'button', class: 'btn danger-outline', onClick: function () { run(restoreBackup); } }, 'Restaurer une sauvegarde'),
        h('button', { type: 'button', class: 'btn', onClick: function () { run(openGlobalAudit); } }, "Journal d'accès complet")));


    openModal('Réglages', body, [
      { label: 'Annuler', onClick: function (close) { close(); } },
      { label: 'Enregistrer les réglages', primary: true, onClick: function (close) {
        run(async function () {
          state.settings = await api.settingsSave({ autoLockMinutes: s.autoLockMinutes, practitioner: s.practitioner, examTemplates: s.examTemplates, examNormals: s.examNormals, automation: s.automation });
          resetIdle();
          close();
          notify('Réglages enregistrés.');
          if (state.patient) renderContent();
        });
      } },
    ], { wide: true, onClose: function () { onDirty = prev; } });
  }

  async function restoreBackup() {
    if (!window.confirm("La restauration remplace tous les dossiers actuels. L'ancien coffre est conservé à part. Continuer ?")) return;
    if (state.dirty && !window.confirm('Des modifications non enregistrées seront perdues. Continuer ?')) return;
    const file = await api.backupPickFile();
    if (!file) return;
    const pw = await askText('Mot de passe de la sauvegarde', 'Mot de passe du coffre au moment de la sauvegarde.', 'Mot de passe', { password: true, okLabel: 'Restaurer' });
    if (pw === null) return;
    await api.backupImport(file, pw);
    resetSession();
    renderLock(true, 'Sauvegarde restaurée. Se connecter avec son mot de passe.');
  }

  async function openGlobalAudit() {
    const rows = await api.auditList({ limit: 500 });
    openModal("Journal d'accès", rows.length ? table(['Date et heure', 'Événement', 'Dossier', 'Détail'], rows.map(function (r) {
      return [new Date(r.ts).toLocaleString('fr-FR'), ACTION_LABELS[r.action] || r.action, r.ref || '', r.detail];
    })) : h('p', { class: 'empty' }, 'Aucun événement.'), [], { wide: true });
  }

  /* ---------- Démarrage ---------- */
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 's') {
      e.preventDefault();
      if (state.patient) run(savePatient);
    } else if (k === 'k') {
      e.preventDefault();
      openPalette();
    } else if (k === 'n' && state.settings && !document.querySelector('.overlay')) {
      e.preventDefault();
      newPatientAction();
    }
  });
  window.addEventListener('beforeunload', function (e) {
    if (state.dirty) { e.preventDefault(); e.returnValue = false; }
  });
  if (api && api.onLockRequest) api.onLockRequest(function () { if (state.settings) lockApp(false); });

  async function init() {
    try {
      const st = await api.vaultStatus();
      if (st.unlocked) await loadApp(false);
      else renderLock(st.exists);
    } catch (e) {
      root.textContent = '';
      root.append(h('p', { class: 'form-error' }, "Impossible de démarrer l'application : " + e.message));
    }
  }

  /* Kit partagé avec les modules (ordonnances, traitements). */
  window.DMApp = {
    h: h, run: run, notify: notify, openModal: openModal, askText: askText, field: field, grid: grid, table: table,
    fmtDate: fmtDate, empty: empty, state: state, ui: ui, api: api, L: L, S: S, D: D, clone: clone,
    markDirty: function () { markDirty(); }, renderContent: function () { renderContent(); }, renderHead: function () { renderHead(); },
    renderTabs: function () { renderTabs(); }, renderCtx: function () { renderCtx(); }, goTab: goTab, savePatient: savePatient,
    scheduleText: scheduleText, measureLines: measureLines, listEditor: listEditor, registerTab: function (id, fn) { registry[id] = fn; },
    newConsultation: function () { return newConsultation(); },
    deleteConsultation: deleteConsultation, atcdIcon: atcdIcon, returnToConsult: function (cid) { state.consultId = cid; state.rxOpen = null; state.orderOpen = null; goTab('consultations'); renderContent(); }, actions: actions, avatar: avatar, openPatient: function (id) { return openPatient(id); }, leaveView: function () { leaveLibrary(); }, confirmDiscard: function () { return confirmDiscard(); },
  };
  if (window.__DM_TEST__) window.__dm = { state: state, ui: ui };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
