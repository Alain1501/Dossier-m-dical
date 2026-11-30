/*
 * Moteur de posologie.
 *
 * Lit les raccourcis de prescription et les transforme en une structure précise.
 *
 *   Moments de la journée (majuscules)   M matin, D midi, G goûter, S soir, C coucher, N nuit
 *   Quantité                             1   2   1/2   0,5   500mg   2 UI   10 µg
 *   Rythme                               1 MDS   2M 1S   1 T8 (toutes les 8 h)   1 3/j (3 fois par jour)
 *   Durée                                7j   2sem   1mois
 *   Divers                               SB (si besoin)
 *
 * Aucune interprétation silencieuse : tout ce qui n'est pas compris est signalé.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMPoso = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SLOTS = [
    { k: 'M', name: 'matin', phrase: 'le matin' },
    { k: 'D', name: 'midi', phrase: 'à midi' },
    { k: 'G', name: 'goûter', phrase: 'au goûter' },
    { k: 'S', name: 'soir', phrase: 'le soir' },
    { k: 'C', name: 'coucher', phrase: 'au coucher' },
    { k: 'N', name: 'nuit', phrase: 'la nuit' },
  ];
  const SLOT_ORDER = 'MDGSCN';
  const SLOT_WORDS = { matin: 'M', midi: 'D', gouter: 'G', soir: 'S', coucher: 'C', couche: 'C', nuit: 'N' };

  /* Unités. « mg » est exprimé en milligrammes pour les conversions. */
  const UNITS = {
    'comprimé': { sing: 'comprimé', plur: 'comprimés', kind: 'count' },
    'gélule': { sing: 'gélule', plur: 'gélules', kind: 'count' },
    'sachet': { sing: 'sachet', plur: 'sachets', kind: 'count' },
    'ampoule': { sing: 'ampoule', plur: 'ampoules', kind: 'count' },
    'goutte': { sing: 'goutte', plur: 'gouttes', kind: 'count' },
    'dose': { sing: 'dose', plur: 'doses', kind: 'count' },
    'bouffée': { sing: 'bouffée', plur: 'bouffées', kind: 'count' },
    'application': { sing: 'application', plur: 'applications', kind: 'count' },
    'suppositoire': { sing: 'suppositoire', plur: 'suppositoires', kind: 'count' },
    'patch': { sing: 'patch', plur: 'patchs', kind: 'count' },
    'injection': { sing: 'injection', plur: 'injections', kind: 'count' },
    'unité': { sing: 'unité', plur: 'unités', kind: 'count' },
    'ovule': { sing: 'ovule', plur: 'ovules', kind: 'count' },
    'pastille': { sing: 'pastille', plur: 'pastilles', kind: 'count' },
    'pulvérisation': { sing: 'pulvérisation', plur: 'pulvérisations', kind: 'count' },
    'mesure': { sing: 'mesure', plur: 'mesures', kind: 'count' },
    'capsule': { sing: 'capsule', plur: 'capsules', kind: 'count' },
    'cuillère à café': { sing: 'cuillère à café', plur: 'cuillères à café', kind: 'count' },
    'cuillère à soupe': { sing: 'cuillère à soupe', plur: 'cuillères à soupe', kind: 'count' },
    'mg': { sing: 'mg', plur: 'mg', kind: 'mass', mg: 1 },
    'g': { sing: 'g', plur: 'g', kind: 'mass', mg: 1000 },
    'µg': { sing: 'µg', plur: 'µg', kind: 'mass', mg: 0.001 },
    'UI': { sing: 'UI', plur: 'UI', kind: 'ui' },
    'ml': { sing: 'ml', plur: 'ml', kind: 'volume' },
  };
  const UNIT_ALIASES = {
    cp: 'comprimé', cpr: 'comprimé', compr: 'comprimé', comprime: 'comprimé', comprimes: 'comprimé',
    gel: 'gélule', gelule: 'gélule', gelules: 'gélule',
    sachet: 'sachet', sachets: 'sachet',
    amp: 'ampoule', ampoule: 'ampoule', ampoules: 'ampoule',
    gtt: 'goutte', gtte: 'goutte', gttes: 'goutte', goutte: 'goutte', gouttes: 'goutte',
    dose: 'dose', doses: 'dose',
    bouffee: 'bouffée', bouffees: 'bouffée', puff: 'bouffée', puffs: 'bouffée',
    application: 'application', applications: 'application', appl: 'application',
    supp: 'suppositoire', suppo: 'suppositoire', suppositoire: 'suppositoire', suppositoires: 'suppositoire',
    patch: 'patch', patchs: 'patch', patches: 'patch',
    inj: 'injection', injection: 'injection', injections: 'injection',
    unite: 'unité', unites: 'unité',
    ovule: 'ovule', ovules: 'ovule', pastille: 'pastille', pastilles: 'pastille', pulve: 'pulvérisation', pulverisation: 'pulvérisation', pulverisations: 'pulvérisation',
    mesure: 'mesure', mesures: 'mesure', capsule: 'capsule', capsules: 'capsule',
    cac: 'cuillère à café', cas: 'cuillère à soupe',
  };

  const IGNORABLE = new Set(['x', 'pdt', 'pendant', 'durant', 'de', 'du', 'pour', 'le', 'la', 'les', 'au', 'a', 'toutes',
    'tous', 'toute', 'chaque', 'par', 'soit', 'en', 'et', 'si', 'ou', 'cure']);

  function stripAccents(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function matchUnit(word) {
    if (word === 'mg') return 'mg';
    if (word === 'g') return 'g';
    if (word === 'ml' || word === 'mL') return 'ml';
    const low = stripAccents(word).toLowerCase();
    if (low === 'µg' || low === 'μg' || low === 'ug' || low === 'mcg') return 'µg';
    if (low === 'ui') return 'UI';
    return UNIT_ALIASES[low] || null;
  }

  function durationFactor(word) {
    const low = stripAccents(word).toLowerCase();
    if (/^(j|jr|jrs|jour|jours)$/.test(low)) return 1;
    if (/^(sem|sems|semaine|semaines)$/.test(low)) return 7;
    if (low === 'mois') return 30;
    if (/^(an|ans|annee|annees)$/.test(low)) return 365;
    return 0;
  }
  function isDayWord(word) { return /^(j|jr|jour|jours)$/.test(stripAccents(word).toLowerCase()); }

  /* ---------- Formatage ---------- */
  function fmtQty(n) {
    if (n == null || !isFinite(n)) return '';
    const r = Math.round(n * 100) / 100;
    const frac = r - Math.floor(r);
    const whole = Math.floor(r);
    if (Math.abs(frac - 0.5) < 1e-9) return whole ? String(whole).replace('.', ',') + ',5' : '1/2';
    if (Math.abs(frac - 0.25) < 1e-9 && !whole) return '1/4';
    if (Math.abs(frac - 0.75) < 1e-9 && !whole) return '3/4';
    return String(r).replace('.', ',');
  }

  function unitLabel(unitKey, qty) {
    const u = UNITS[unitKey];
    if (!u) return unitKey || '';
    if (u.kind !== 'count') return u.sing;
    return qty != null && qty >= 2 ? u.plur : u.sing;
  }

  function qtyText(qty, unitKey) { return fmtQty(qty) + ' ' + unitLabel(unitKey, qty); }

  function joinFr(list) {
    if (list.length <= 1) return list.join('');
    return list.slice(0, -1).join(', ') + ' et ' + list[list.length - 1];
  }

  function durationText(days) {
    if (!days) return '';
    if (days >= 365 && days % 365 === 0) return days / 365 + (days > 365 ? ' ans' : ' an');
    if (days >= 30 && days % 30 === 0) return days / 30 + ' mois';
    if (days >= 14 && days < 30 && days % 7 === 0) return days / 7 + ' semaines';
    return days + (days > 1 ? ' jours' : ' jour');
  }

  function slotGroups(slots) {
    const groups = [];
    SLOT_ORDER.split('').forEach(function (k) {
      const q = slots[k];
      if (!q) return;
      let g = groups.find(function (x) { return x.qty === q; });
      if (!g) { g = { qty: q, keys: [] }; groups.push(g); }
      g.keys.push(k);
    });
    return groups;
  }

  function dailyQty(s) {
    if (!s) return null;
    if (s.mode === 'slots') return Object.keys(s.slots || {}).reduce(function (a, k) { return a + (s.slots[k] || 0); }, 0);
    if (s.mode === 'interval') return s.intervalH > 0 ? (s.qty * 24) / s.intervalH : null;
    if (s.mode === 'perday') return s.qty * s.perDay;
    return null;
  }

  /* Phrase en français, sans la durée. */
  function sentence(s) {
    if (!s) return '';
    const u = s.unit;
    let out = '';
    if (s.mode === 'slots') {
      const groups = slotGroups(s.slots || {});
      const parts = groups.map(function (g) {
        const phrases = g.keys.map(function (k) { return SLOTS.find(function (x) { return x.k === k; }).phrase; });
        return qtyText(g.qty, u) + ' ' + joinFr(phrases);
      });
      out = joinFr(parts);
    } else if (s.mode === 'interval') {
      out = qtyText(s.qty, u) + ' toutes les ' + fmtQty(s.intervalH) + ' heures';
    } else if (s.mode === 'perday') {
      out = qtyText(s.qty, u) + ' ' + (s.perDay === 1 ? 'une fois' : fmtQty(s.perDay) + ' fois') + ' par jour';
    } else if (s.mode === 'prn') {
      out = qtyText(s.qty, u);
    }
    if (s.prn) out += ' si besoin';
    return out;
  }

  function format(s) {
    if (!s) return '';
    let out = sentence(s);
    if (s.durationDays) out += ' pendant ' + durationText(s.durationDays);
    return out;
  }

  /* Raccourci canonique (ce que la saisie par cases réécrit dans la zone de texte). */
  function canonical(s, defaultUnit) {
    if (!s) return '';
    const showUnit = s.unit && s.unit !== defaultUnit;
    const u = showUnit ? s.unit : '';
    const parts = [];
    if (s.mode === 'slots') {
      const groups = slotGroups(s.slots || {});
      if (groups.length === 1) parts.push(fmtQty(groups[0].qty) + u + ' ' + groups[0].keys.join(''));
      else groups.forEach(function (g) { parts.push(fmtQty(g.qty) + u + (showUnit ? ' ' : '') + g.keys.join('')); });
    } else if (s.mode === 'interval') {
      parts.push(fmtQty(s.qty) + u + ' T' + fmtQty(s.intervalH));
    } else if (s.mode === 'perday') {
      parts.push(fmtQty(s.qty) + u + ' ' + fmtQty(s.perDay) + '/j');
    } else if (s.mode === 'prn') {
      parts.push(fmtQty(s.qty) + u);
    }
    if (s.prn) parts.push('SB');
    if (s.durationDays) parts.push(s.durationDays + 'j');
    return parts.join(' ').trim();
  }

  /* ---------- Lecture ---------- */
  function tokenize(input) {
    const s = String(input == null ? '' : input).replace(/½/g, ' 1/2 ').replace(/¼/g, ' 1/4 ').replace(/¾/g, ' 3/4 ');
    const re = /(\d+\/\d+)|(\d+(?:[.,]\d+)?)|([A-Za-zµμÀ-ÖØ-öø-ÿŒœ]+)|(\/)|([.,;:+\-()×*'’])|(\S)/g;
    const tokens = [];
    let m;
    while ((m = re.exec(s)) !== null) {
      if (m[1]) { const p = m[1].split('/'); tokens.push({ t: 'num', v: Number(p[0]) / Number(p[1]), frac: true }); }
      else if (m[2]) tokens.push({ t: 'num', v: parseFloat(m[2].replace(',', '.')) });
      else if (m[3]) tokens.push({ t: 'word', w: m[3] });
      else if (m[4]) tokens.push({ t: 'slash' });
      else if (m[5]) continue;
      else tokens.push({ t: 'bad', w: m[6] });
    }
    return tokens;
  }

  function parse(input, opts) {
    opts = opts || {};
    const tokens = tokenize(input);
    const errors = [];
    const notes = [];
    const els = [];
    let prn = false;
    let duration = null;
    let standaloneUnit = null;

    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk.t === 'bad') { errors.push('Caractère non compris « ' + tk.w + ' »'); continue; }
      if (tk.t === 'slash') { errors.push('Le signe « / » est mal placé (exemple attendu : 3/j)'); continue; }

      if (tk.t === 'num') {
        const nx = tokens[i + 1];
        const nx2 = tokens[i + 2];
        if (!tk.frac && nx && nx.t === 'word') {
          const f = durationFactor(nx.w);
          if (f) {
            if (duration != null) errors.push('La durée est indiquée deux fois');
            duration = Math.round(tk.v * f);
            i += 1;
            continue;
          }
          if (/^(h|heure|heures)$/i.test(nx.w)) { els.push({ type: 'interval', h: tk.v }); i += 1; continue; }
          if (/^fois$/i.test(nx.w)) {
            let j = i + 1;
            if (tokens[j + 1] && tokens[j + 1].t === 'word' && /^par$/i.test(tokens[j + 1].w)) j++;
            if (tokens[j + 1] && tokens[j + 1].t === 'slash') j++;
            if (tokens[j + 1] && tokens[j + 1].t === 'word' && isDayWord(tokens[j + 1].w)) j++;
            els.push({ type: 'perday', n: tk.v });
            i = j;
            continue;
          }
        }
        if (!tk.frac && nx && nx.t === 'slash' && nx2 && nx2.t === 'word' && isDayWord(nx2.w)) {
          els.push({ type: 'perday', n: tk.v });
          i += 2;
          continue;
        }
        let unit = null;
        if (nx && nx.t === 'word') {
          const u = matchUnit(nx.w);
          if (u) { unit = u; i += 1; }
        }
        els.push({ type: 'q', v: tk.v, unit: unit, used: false });
        continue;
      }

      // mot
      const w = tk.w;
      const low = stripAccents(w).toLowerCase();
      if (IGNORABLE.has(low)) continue;
      if (/^t$/i.test(w)) {
        const nx = tokens[i + 1];
        if (nx && nx.t === 'num') { els.push({ type: 'interval', h: nx.v }); i += 1; }
        else errors.push('« T » doit être suivi du nombre d\'heures (exemple : T8)');
        continue;
      }
      if (low === 'besoin' || low === 'sb' || low === 'prn') { prn = true; continue; }
      if (isDayWord(w)) { els.push({ type: 'perday', n: 1 }); continue; }
      if (SLOT_WORDS[low]) { els.push({ type: 'slots', slots: [SLOT_WORDS[low]] }); continue; }
      if (w === 'g') { els.push({ type: 'slots', slots: ['G'] }); continue; }
      const u = matchUnit(w);
      if (u) { standaloneUnit = u; continue; }
      if (/^[MDGSCNmdgscn]+$/.test(w)) {
        const letters = w.toUpperCase().split('');
        if (new Set(letters).size !== letters.length) { errors.push('Moment répété dans « ' + w + ' »'); continue; }
        els.push({ type: 'slots', slots: SLOT_ORDER.split('').filter(function (k) { return letters.indexOf(k) >= 0; }) });
        continue;
      }
      errors.push('Je ne comprends pas « ' + w + ' »');
    }

    // Rattachement des quantités aux rythmes
    let lastQty = null;
    let lastUnit = null;
    els.forEach(function (e, i) {
      if (e.type !== 'slots' && e.type !== 'interval' && e.type !== 'perday') return;
      const prev = els[i - 1];
      const next = els[i + 1];
      let q = null;
      if (prev && prev.type === 'q' && !prev.used) q = prev;
      else if (next && next.type === 'q' && !next.used) q = next;
      if (q) { q.used = true; e.qty = q.v; e.unit = q.unit; lastQty = q.v; lastUnit = q.unit; }
      else if (lastQty != null) { e.qty = lastQty; e.unit = lastUnit; }
      else { e.qty = 1; e.defaulted = true; }
    });

    const slotEls = els.filter(function (e) { return e.type === 'slots'; });
    const intEls = els.filter(function (e) { return e.type === 'interval'; });
    const perEls = els.filter(function (e) { return e.type === 'perday'; });
    const leftovers = els.filter(function (e) { return e.type === 'q' && !e.used; });
    const hasSchedule = slotEls.length + intEls.length + perEls.length > 0;

    const units = [];
    els.forEach(function (e) { if (e.unit && units.indexOf(e.unit) < 0) units.push(e.unit); });
    if (standaloneUnit && units.indexOf(standaloneUnit) < 0) units.push(standaloneUnit);
    if (units.length > 1) errors.push('Plusieurs unités différentes dans la même ligne (' + units.join(', ') + ')');
    const unit = units[0] || opts.defaultUnit || 'comprimé';

    let schedule = null;
    const kinds = (slotEls.length ? 1 : 0) + (intEls.length ? 1 : 0) + (perEls.length ? 1 : 0);
    if (kinds > 1) errors.push('Rythmes incompatibles dans la même ligne (moments de la journée, T, et fois par jour)');
    if (intEls.length > 1 || perEls.length > 1) errors.push('Un seul rythme est possible par ligne');

    if (!errors.length) {
      if (slotEls.length) {
        const slots = {};
        slotEls.forEach(function (e) {
          if (!(e.qty > 0)) { errors.push('La quantité doit être supérieure à zéro'); return; }
          e.slots.forEach(function (k) { slots[k] = (slots[k] || 0) + e.qty; });
        });
        schedule = { mode: 'slots', slots: slots, unit: unit, prn: prn, durationDays: duration };
      } else if (intEls.length) {
        const e = intEls[0];
        if (!(e.h > 0) || e.h > 72) errors.push('L\'intervalle doit être compris entre 1 et 72 heures');
        else if (!(e.qty > 0)) errors.push('La quantité doit être supérieure à zéro');
        else schedule = { mode: 'interval', qty: e.qty, intervalH: e.h, unit: unit, prn: prn, durationDays: duration };
      } else if (perEls.length) {
        const e = perEls[0];
        if (!(e.n > 0) || e.n > 24) errors.push('Le nombre de prises par jour doit être compris entre 1 et 24');
        else if (!(e.qty > 0)) errors.push('La quantité doit être supérieure à zéro');
        else schedule = { mode: 'perday', qty: e.qty, perDay: e.n, unit: unit, prn: prn, durationDays: duration };
      } else if (prn) {
        const q = leftovers.length === 1 ? leftovers[0] : null;
        if (leftovers.length > 1) errors.push('Plusieurs quantités sans horaire');
        else {
          if (q) { q.used = true; if (q.unit && !opts.defaultUnit) { /* unité déjà prise en compte */ } }
          schedule = { mode: 'prn', qty: q ? q.v : 1, unit: unit, prn: true, durationDays: duration };
          leftovers.length = 0;
        }
      }
    }

    const empty = !String(input == null ? '' : input).trim();
    if (!errors.length && !schedule) {
      if (empty) errors.push('Posologie à saisir');
      else if (leftovers.length) errors.push('Précisez quand prendre : M, D, G, S, C, N, T8 ou 3/j (exemple : 1 MDS)');
      else if (duration != null) errors.push('La durée seule ne suffit pas : précisez le rythme (exemple : 1 MDS 7j)');
      else errors.push('Posologie non comprise');
    }
    if (!errors.length && leftovers.some(function (q) { return !q.used; })) {
      errors.push('Quantité « ' + fmtQty(leftovers.filter(function (q) { return !q.used; })[0].v) + ' » non rattachée à un moment ou un rythme');
    }
    if (!errors.length && (slotEls.concat(intEls, perEls)).some(function (e) { return e.defaulted; })) {
      notes.push('Quantité non précisée : 1 retenu');
    }

    return { ok: errors.length === 0 && !!schedule, empty: empty, errors: errors, notes: notes, schedule: errors.length ? null : schedule };
  }

  /* ---------- Unités et doses ---------- */
  function parseNumber(str) {
    const t = String(str).replace(/\s+/g, '').replace(',', '.');
    const n = parseFloat(t);
    return isFinite(n) ? n : null;
  }

  /* « 500 mg » par « un comprimé » */
  function parseStrength(sub) {
    if (!sub || !sub.d) return null;
    const m = /^\s*((?:\d[\d\s]*)(?:[.,]\d+)?)\s*(milligrammes?|microgrammes?|grammes?|mg|g|µg|μg|mcg|ug|ui|u\.i\.|ml)\b/i.exec(String(sub.d));
    if (!m) return null;
    const v = parseNumber(m[1]);
    if (v == null) return null;
    const low = stripAccents(m[2]).toLowerCase();
    let unit = null;
    if (/^milligramme/.test(low) || low === 'mg') unit = 'mg';
    else if (/^microgramme/.test(low) || low === 'µg' || low === 'μg' || low === 'mcg' || low === 'ug') unit = 'µg';
    else if (/^gramme/.test(low) || low === 'g') unit = 'g';
    else if (low === 'ui' || low === 'u.i.') unit = 'UI';
    else if (low === 'ml') unit = 'ml';
    return unit ? { value: v, unit: unit } : null;
  }

  function parseRef(ref) {
    const r = stripAccents(ref || '').toLowerCase().trim();
    if (!r) return null;
    const m = /^(un|une|\d+(?:[.,]\d+)?)\s*(ml|comprime|gelule|sachet|ampoule|suppositoire|dose|goutte|patch|dispositif|capsule|bouffee|application|g)\b/.exec(r);
    if (!m) return null;
    const qty = m[1] === 'un' || m[1] === 'une' ? 1 : parseNumber(m[1]);
    let unit = matchUnit(m[2]);
    if (m[2] === 'ml') unit = 'ml';
    if (m[2] === 'g') unit = 'g';
    if (m[2] === 'capsule') unit = 'gélule';
    if (m[2] === 'dispositif') unit = 'unité';
    return unit ? { qty: qty, unit: unit } : null;
  }

  /* Transforme une dose en unités de prise (500 mg, comprimé à 250 mg  ->  2 comprimés). */
  function convertDose(qty, unitKey, sub) {
    const du = UNITS[unitKey];
    const st = parseStrength(sub);
    const ref = parseRef(sub && sub.r);
    if (!du || !st || !ref) return null;
    const su = UNITS[st.unit];
    let ratio = null;
    if (du.kind === 'mass' && su.kind === 'mass') ratio = (qty * du.mg) / (st.value * su.mg);
    else if (du.kind === 'ui' && su.kind === 'ui') ratio = qty / st.value;
    else return null;
    const out = Math.round(ratio * ref.qty * 1000) / 1000;
    const isCount = UNITS[ref.unit] && UNITS[ref.unit].kind === 'count';
    const exact = !isCount || Math.abs(out * 2 - Math.round(out * 2)) < 1e-6;
    return { qty: out, unit: ref.unit, exact: exact };
  }

  /* Taille d'un conditionnement d'après son libellé. */
  function packSize(label) {
    const s = stripAccents(label || '').toLowerCase();
    if (!s) return null;
    const unitWords = '(comprime|gelule|sachet|ampoule|suppositoire|dose|bouffee|patch|dispositif|capsule|ml|g)(?:s)?';
    function mapUnit(w) {
      if (w === 'ml') return 'ml';
      if (w === 'g') return 'g';
      if (w === 'dispositif') return 'unité';
      if (w === 'capsule') return 'gélule';
      return matchUnit(w);
    }
    let m = new RegExp('(\\d+)\\s*(?:plaquettes?|blisters?|barquettes?|flacons?|tubes?|etuis?|boites?|piluliers?)(?:\\(s\\))?[^0-9]{0,90}?\\bde\\s+(\\d+(?:[.,]\\d+)?)\\s*' + unitWords + '\\b').exec(s);
    if (m) {
      const unit = mapUnit(m[3]);
      if (unit) return { total: Math.round(Number(m[1]) * parseNumber(m[2]) * 1000) / 1000, unit: unit };
    }
    m = new RegExp('\\bde\\s+(\\d+(?:[.,]\\d+)?)\\s*' + unitWords + '\\b').exec(s);
    if (m) {
      const unit = mapUnit(m[2]);
      if (unit) return { total: parseNumber(m[1]), unit: unit };
    }
    m = new RegExp('^(\\d+)\\s*' + unitWords + '\\b').exec(s);
    if (m) {
      const unit = mapUnit(m[2]);
      if (unit) return { total: Number(m[1]), unit: unit };
    }
    return null;
  }

  /* Combien faut-il délivrer ? */
  function planDispense(schedule, sub, packLabel) {
    const out = { notes: [], warnings: [], daily: null, total: null, unit: null, pack: null, boxes: null };
    if (!schedule) return out;
    const daily = dailyQty(schedule);
    if (daily == null) return out;
    let unit = schedule.unit;
    let perDay = daily;
    const u = UNITS[unit];
    if (u && (u.kind === 'mass' || u.kind === 'ui')) {
      const c = convertDose(daily, unit, sub);
      if (c) {
        out.notes.push(fmtQty(daily) + ' ' + unit + ' par jour = ' + qtyText(c.qty, c.unit) + ' par jour');
        if (!c.exact) out.warnings.push('La dose ne correspond pas à un nombre entier ou une moitié de ' + unitLabel(c.unit, 1) + ' pour le dosage de cette présentation');
        perDay = c.qty;
        unit = c.unit;
      } else {
        out.warnings.push('Conversion de la dose en unités de prise impossible : vérifiez le dosage');
        out.daily = daily;
        out.unit = unit;
        return out;
      }
    }
    out.daily = perDay;
    out.unit = unit;
    if (!schedule.durationDays) return out;
    out.total = Math.round(perDay * schedule.durationDays * 1000) / 1000;
    const pack = packSize(packLabel);
    if (pack && pack.unit === unit) {
      out.pack = pack;
      out.boxes = Math.max(1, Math.ceil(out.total / pack.total - 1e-9));
    }
    return out;
  }

  /* Unité d'usage par défaut selon la forme pharmaceutique. */
  function defaultUnitForForm(form) {
    const f = stripAccents(form || '').toLowerCase();
    if (/comprime/.test(f)) return 'comprimé';
    if (/gelule|capsule/.test(f)) return 'gélule';
    if (/sachet/.test(f)) return 'sachet';
    if (/suppositoire|ovule/.test(f)) return 'suppositoire';
    if (/collyre|goutte|gouttes/.test(f)) return 'goutte';
    if (/inhal|aerosol|spray|pressurise/.test(f)) return 'bouffée';
    if (/patch|transdermique/.test(f)) return 'patch';
    if (/creme|pommade|gel\b|lotion|emulsion|mousse|vernis/.test(f)) return 'application';
    if (/injectable|perfusion/.test(f)) return 'ampoule';
    if (/buvable|sirop|suspension|solution/.test(f)) return 'ml';
    if (/lyophilisat|orodispersible|pastille|lyoc/.test(f)) return 'comprimé';
    return 'unité';
  }

  return {
    SLOTS: SLOTS, SLOT_ORDER: SLOT_ORDER, UNITS: UNITS,
    parse: parse, format: format, sentence: sentence, canonical: canonical, dailyQty: dailyQty,
    fmtQty: fmtQty, unitLabel: unitLabel, qtyText: qtyText, durationText: durationText,
    parseStrength: parseStrength, parseRef: parseRef, convertDose: convertDose, packSize: packSize,
    planDispense: planDispense, defaultUnitForForm: defaultUnitForForm, matchUnit: matchUnit,
  };
});
