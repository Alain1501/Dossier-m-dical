/*
 * Conduite à tenir : croise le dossier du patient (âge, sexe, antécédents, traitements, allergies, biologie récente,
 * constantes, mode de vie, vaccins et dépistages) avec les recommandations pour proposer
 *   - des alertes précises,
 *   - les points de suivi en retard,
 *   - les étapes à suivre pour le motif de consultation saisi.
 *
 * Le moteur ne contient aucune recommandation : elles sont dans care-rules.js (suivi, alertes) et care-situations.js (motifs).
 * Chaque proposition indique pourquoi elle est faite (« because ») et la fiche de la bibliothèque qui la fonde.
 * Ce sont des propositions : la décision reste celle du médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lib'));
  else root.DMCare = factory(root.DMLib);
})(typeof self !== 'undefined' ? self : this, function (LIB) {
  'use strict';

  /* ---------- Outils ---------- */
  function norm(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’']/g, ' ').replace(/[^a-z0-9+\/.<>=-]+/g, ' ').trim();
  }
  function monthsBetween(fromISO, toISO) {
    const a = LIB.parseISO(fromISO), b = LIB.parseISO(toISO);
    if (!a || !b) return null;
    let m = (b.y - a.y) * 12 + (b.m - a.m);
    if (b.d < a.d) m -= 1;
    return m;
  }
  function agoText(months) {
    if (months == null) return '';
    if (months < 1) return "moins d'un mois";
    if (months < 24) return months + ' mois';
    return Math.floor(months / 12) + ' ans';
  }
  function frDate(iso) { return iso ? LIB.formatDateFR(iso) : ''; }

  /* ---------- Dictionnaires (antécédents, classes de médicaments) ---------- */
  const CONDITIONS = {};
  const FAMILY = {};
  const DRUGS = {};
  const RULES = [];        // suivi et alertes du dossier
  const oralAins = function (x) { return /^(ibuprofène|naproxène|diclofénac|kétoprofène 100)/i.test(x.label || '') && !/gel|crème/i.test(x.label); };   // un seul AINS oral à la fois
  const DROITS = [];       // modules droits / couverture / légal
  const DOSSIER_ORDERS = [];   // ordonnances tirées du dossier (suivi des traitements, des maladies chroniques), quel que soit le motif
  const RX_NOTES = [];     // annotateurs de prescriptions (couverture, zone ALD)
  const SITUATIONS = [];   // motifs de consultation
  const SCORES = [];       // scores avec préremplissage
  const SUGGEST = [];      // propositions de prescription par motif
  const ORDERS = [];       // ordonnances rédigées par situation (biologie, imagerie, kiné, IDE, lettre, à éviter)
  const SYMPTOMS = [];     // symptômes croisés avec les antécédents et traitements
  const URGENCES = [];     // urgences vitales : appel du 15, à ne pas gérer au cabinet
  const ABBREV = {};       // raccourcis de saisie du motif

  function defineCondition(tag, label, re, opts) { CONDITIONS[tag] = { tag: tag, label: label, re: re, not: opts && opts.not }; }
  function defineFamily(tag, label, re) { FAMILY[tag] = { tag: tag, label: label, re: re }; }
  function defineDrug(cls, label, re) { DRUGS[cls] = { cls: cls, label: label, re: re }; }

  /* ---------- Contexte patient ---------- */
  function buildContext(p, opts) {
    const o = opts || {};
    const today = o.today || LIB.todayISO();
    const id = p.identity || {};
    const age = id.birthDate ? LIB.computeAge(id.birthDate, today) : null;
    const sex = id.sex === 'Féminin' ? 'F' : id.sex === 'Masculin' ? 'M' : '';
    const ctx = {
      today: today, patient: p, age: age,
      years: age ? age.years : null, months: age ? age.totalMonths : null, days: age ? age.totalDays : null,
      sex: sex, female: sex === 'F', male: sex === 'M',
      child: !!age && age.years < 18, infant: !!age && age.totalMonths < 24, neonate: !!age && age.totalMonths < 3,
      adult: !!age && age.years >= 18, senior: !!age && age.years >= 65, elder: !!age && age.years >= 75,
      conds: {}, past: {}, family: {}, drugs: {}, unknownDrugs: [], allergies: [], reasonsByTag: {},
    };
    const gy = p.gyneco || {};
    ctx.pregnant = !!gy.pregnancy;
    ctx.breastfeeding = !!gy.breastfeeding;
    ctx.menopause = !!gy.menopause;
    ctx.childbearing = ctx.female && ctx.years != null && ctx.years >= 12 && ctx.years <= 50 && !ctx.menopause;

    // Antécédents, ALD, indications des traitements
    function scan(text, source, active) {
      const n = norm(text);
      if (!n) return;
      Object.keys(CONDITIONS).forEach(function (tag) {
        const c = CONDITIONS[tag];
        if (c.re.test(n) && !(c.not && c.not.test(n))) {
          const rec = { tag: tag, label: c.label, source: source, text: text };
          if (active) { if (!ctx.conds[tag]) ctx.conds[tag] = rec; } else if (!ctx.past[tag]) ctx.past[tag] = rec;
        }
      });
    }
    (p.antecedents || []).forEach(function (a) {
      const txt = [a.label, a.treatment].filter(Boolean).join(' ');
      if (!txt) return;
      if (a.category === 'Familial') {
        const n = norm(a.label + ' ' + (a.relative || ''));
        Object.keys(FAMILY).forEach(function (tag) { if (FAMILY[tag].re.test(n) && !ctx.family[tag]) ctx.family[tag] = { tag: tag, label: FAMILY[tag].label, source: 'antécédent familial : ' + a.label, relative: a.relative || '' }; });
        return;
      }
      scan(txt, 'antécédent : ' + a.label + (a.start ? ' (' + a.start + ')' : ''), a.status !== 'Résolu');
    });
    ((p.admin && p.admin.ald) || []).forEach(function (a) { scan(a.label, 'ALD : ' + a.label, true); });

    // Traitements en cours
    const treatments = (p.treatments || []).filter(function (t) {
      if (t.stopped) return false;
      if (t.end && t.end < today) return false;
      return !!(t.drug || (t.substances && t.substances.length));
    });
    ctx.treatments = treatments;
    treatments.forEach(function (t) {
      const text = norm([t.drug].concat(t.substances || []).join(' '));
      let found = false;
      Object.keys(DRUGS).forEach(function (cls) {
        if (DRUGS[cls].re.test(text)) { found = true; (ctx.drugs[cls] = ctx.drugs[cls] || []).push(t); }
      });
      if (!found) ctx.unknownDrugs.push(t);
      if (t.indication) scan(t.indication, 'indication de ' + t.drug, true);
      // un traitement spécifique laisse supposer la maladie traitée
    });

    // Allergies
    ((p.allergies && p.allergies.items) || []).forEach(function (a) {
      if (a.substance) ctx.allergies.push({ n: norm(a.substance), raw: a.substance, type: a.type, reaction: a.reaction, severity: a.severity });
    });

    // Biologie : dernier résultat de chaque analyse
    const bioMap = {};
    (p.biology || []).forEach(function (rep) {
      (rep.results || []).forEach(function (r) {
        const cur = bioMap[r.code];
        if (!cur || cur.date < rep.date) bioMap[r.code] = Object.assign({ date: rep.date }, r);
      });
    });
    ctx.bioAll = bioMap;

    // Constantes
    const meas = LIB.sortByDateDesc(p.measures || [], 'date');
    function lastMeasure(key) {
      for (let i = 0; i < meas.length; i++) if (meas[i][key] !== '' && meas[i][key] != null && !isNaN(Number(meas[i][key]))) return { value: Number(meas[i][key]), date: meas[i].date };
      return null;
    }
    ctx.lastMeasure = lastMeasure;
    ctx.weight = lastMeasure('weight');
    ctx.height = lastMeasure('height');
    ctx.sbp = lastMeasure('systolic');
    ctx.dbp = lastMeasure('diastolic');
    ctx.bmi = ctx.weight && ctx.height ? LIB.bmi(ctx.weight.value, ctx.height.value) : null;

    // DFG : le plus récent entre le DFG du laboratoire et le calcul à partir d'une créatinine
    let egfr = bioMap.dfg && bioMap.dfg.value != null ? { value: bioMap.dfg.value, date: bioMap.dfg.date, method: 'laboratoire' } : null;
    if (id.birthDate && id.sex && ctx.adult) {
      let cr = bioMap.creat && bioMap.creat.value != null ? { value: bioMap.creat.value, date: bioMap.creat.date } : null;
      meas.forEach(function (m) { if (m.creatinine !== '' && m.creatinine != null && (!cr || m.date > cr.date)) cr = { value: Number(m.creatinine), date: m.date }; });
      if (cr && (!egfr || cr.date > egfr.date)) {
        const v = LIB.egfrCkdEpi2021(cr.value, LIB.computeAge(id.birthDate, cr.date).years, id.sex);
        if (v != null) egfr = { value: v, date: cr.date, method: 'CKD-EPI 2021' };
      }
    }
    ctx.egfr = egfr;
    if (egfr) egfr.months = monthsBetween(egfr.date, today);

    // Vaccins et dépistages
    ctx.vaccines = p.vaccines || [];
    ctx.screenings = p.screenings || [];
    ctx.lifestyle = p.lifestyle || {};
    ctx.smoker = ctx.lifestyle.tobaccoStatus === 'Fumeur actuel';
    ctx.exSmoker = ctx.lifestyle.tobaccoStatus === 'Ancien fumeur';
    ctx.consultations = p.consultations || [];
    return ctx;
  }

  // Méthodes d'interrogation du contexte
  function methods(ctx) {
    ctx.has = function (tag) { return !!ctx.conds[tag]; };
    ctx.hadPast = function (tag) { return !!ctx.past[tag] || !!ctx.conds[tag]; };
    ctx.anyCond = function (tags) { return tags.some(function (t) { return !!ctx.conds[t]; }); };
    ctx.condLabel = function (tag) { const c = ctx.conds[tag] || ctx.past[tag]; return c ? c.source : ''; };
    ctx.takes = function (cls) { return !!ctx.drugs[cls]; };
    ctx.drugName = function (cls) { return (ctx.drugs[cls] || []).map(function (t) { return t.drug; }).join(', '); };
    ctx.bio = function (code) {
      const r = ctx.bioAll[code];
      if (!r) return null;
      return Object.assign({ months: monthsBetween(r.date, ctx.today) }, r);
    };
    /* Analyse absente ou plus ancienne que « months » mois ? */
    ctx.bioDue = function (code, months) {
      const r = ctx.bio(code);
      return !r || r.months == null || r.months >= months;
    };
    ctx.allergic = function (re) { return ctx.allergies.filter(function (a) { return re.test(a.n); }); };
    ctx.lastVaccine = function (re) {
      return ctx.vaccines.filter(function (v) { return v.date && re.test(norm(v.vaccine)); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0] || null;
    };
    ctx.lastScreening = function (re) {
      return ctx.screenings.filter(function (v) { return v.date && re.test(norm(v.type)); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0] || null;
    };
    ctx.monthsSince = function (iso) { return monthsBetween(iso, ctx.today); };
    ctx.describeBio = function (code) {
      const r = ctx.bio(code);
      if (!r) return 'aucun résultat dans le dossier';
      return (r.qual || String(r.value).replace('.', ',')) + (r.unit ? ' ' + r.unit : '') + ', ' + frDate(r.date) + ' (il y a ' + agoText(r.months) + ')';
    };
    return ctx;
  }

  /* ---------- Constructeur de propositions ---------- */
  const SEV = { danger: 0, warning: 1, info: 2 };
  const PHASES = ['interrogatoire', 'examen', 'examens', 'traitement', 'conseils', 'suivi', 'orientation'];
  const PHASE_LABEL = {
    interrogatoire: 'Interrogatoire', examen: 'Examen clinique', examens: 'Examens complémentaires',
    traitement: 'Traitement', conseils: 'Conseils', suivi: 'Suivi', orientation: 'Orientation',
  };

  function newBuilder(ctx, ruleId, defaults) {
    const items = [];
    let seq = 0;
    function add(kind, o) {
      const it = Object.assign({ kind: kind, rule: ruleId, severity: 'info' }, defaults || {}, o);
      it.id = (ruleId || 'x') + ':' + kind + ':' + (o.key || ++seq);
      items.push(it);
      return it;
    }
    const K = {
      items: items,
      alert: function (severity, title, detail, o) { return add('alert', Object.assign({ severity: severity, title: title, detail: detail || '' }, o)); },
      due: function (title, detail, o) { return add('due', Object.assign({ severity: 'warning', title: title, detail: detail || '' }, o)); },
      step: function (phase, title, detail, o) { return add('step', Object.assign({ phase: phase, title: title, detail: detail || '' }, o)); },
      info: function (title, detail, o) { return add('info', Object.assign({ severity: 'info', title: title, detail: detail || '' }, o)); },
    };
    return K;
  }

  function safe(fn, ctx, K, label) {
    try { fn(ctx, K); } catch (e) { K.items.push({ kind: 'info', severity: 'info', id: 'error:' + label, title: 'Règle « ' + label + ' » non évaluée', detail: String(e && e.message || e), rule: label }); }
  }

  /* ---------- Reconnaissance du motif ---------- */
  /* Raccourcis : chaque mot connu est remplacé par sa forme complète pour la reconnaissance du motif. */
  const COLLOQ = [];       // formulations du patient → termes médicaux ajoutés au motif
  function expandMotif(text) {
    let n = norm(text);
    if (!n) return '';
    const extra = [];
    COLLOQ.forEach(function (c) { if (c[0].test(n)) extra.push(c[1]); });
    if (extra.length) n = n + ' ' + extra.join(' ');
    const ws = n.split(' ');
    return ws.map(function (w, i) {
      if (w === 'mal' && i + 1 < ws.length && /^(au|a|aux|de|du|des|d|la|le|les|en|partout)$/.test(ws[i + 1])) return w; // « mal au dos » n'est pas « malaise »
      return Object.prototype.hasOwnProperty.call(ABBREV, w) ? norm(ABBREV[w]) : w;
    }).join(' ');
  }

  function matchSituations(motifText, ctx) {
    const n = expandMotif(motifText);
    if (!n) return [];
    const hits = [];
    SITUATIONS.forEach(function (s) {
      let score = 0;
      (s.match || []).forEach(function (re) { const m = re.exec(n); if (m) score = Math.max(score, m[0].length + 2); });
      /* Le libellé proposé dans la liste des motifs doit toujours retrouver sa propre fiche. */
      if (s.label) { const nl = s._nl || (s._nl = expandMotif(s.label)); if (nl && n === nl) score = Math.max(score, nl.length + 2); }
      if (!score) return;
      if (s.when && !s.when(ctx)) return;
      hits.push({ s: s, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits.slice(0, 3).map(function (h) { return h.s; });
  }

  /*
   * evaluate(patient, { motif, today }) → {
   *   alerts: [...], due: [...], steps: [{phase, ...}], situations: [{id,label}], summary }
   * Sans motif : seulement les alertes et les points de suivi du dossier.
   */
  /* Cohérence avec le sexe du patient : on retire ce qui ne s'applique pas (β-hCG chez un homme, PSA chez une femme) et on accorde les textes */
  const FEM_ONLY = /hcg|grossesse|enceinte|gyn[ée]colog|obst[ée]tri|mammograph|mammaire|frottis|col de l.ut[ée]rus|ovari|endom[eè]tr|contracepti|sage-femme|\bivg\b|m[eé]nopaus|r[eè]gles|dysm[eé]norrh|colposcop|œstradiol|oestradiol|FSH, LH/i;
  const MALE_ONLY = /\bPSA\b|prostat|testicul|scrotal|andrologi|[ée]rectile|spermogramme/i;
  function sexFix(str, sex) {
    if (!str || (sex !== 'M' && sex !== 'F')) return str;
    const cap = function (m, a) { return m.charAt(0) === m.charAt(0).toUpperCase() ? a.charAt(0).toUpperCase() + a.slice(1) : a; };
    if (sex === 'M') {
      str = String(str).replace(/,\s*β-?hCG/gi, '').replace(/β-?hCG,\s*/gi, '').replace(/,?\s*grossesse possible/gi, '').replace(/\s+ou obstétricale/gi, '');
      return String(str).replace(/\bla patiente\b/gi, function (m) { return cap(m, 'le patient'); }).replace(/\bune patiente\b/gi, function (m) { return cap(m, 'un patient'); })
        .replace(/\bcette patiente\b/gi, function (m) { return cap(m, 'ce patient'); }).replace(/\bpatientes\b/gi, function (m) { return cap(m, 'patients'); }).replace(/\bpatiente\b/gi, function (m) { return cap(m, 'patient'); });
    }
    return String(str).replace(/\ble patient\b/gi, function (m) { return cap(m, 'la patiente'); }).replace(/\bun patient\b/gi, function (m) { return cap(m, 'une patiente'); })
      .replace(/\bce patient\b/gi, function (m) { return cap(m, 'cette patiente'); });
  }
  function sexWalk(v, sex) {
    if (typeof v === 'string') return sexFix(v, sex);
    if (Array.isArray(v)) return v.map(function (x) { return sexWalk(x, sex); });
    if (v && typeof v === 'object') {
      const o = {};
      Object.keys(v).forEach(function (k) { o[k] = (k === 'id' || k === 'lib' || k === 'code' || k === 'situation' || k === 'source' || k === 'controle') ? v[k] : sexWalk(v[k], sex); });
      return o;
    }
    return v;
  }
  function sexAllowed(txt, sex) {
    if (sex === 'M') return !FEM_ONLY.test(txt);
    if (sex === 'F') return !MALE_ONLY.test(txt);
    return true;
  }
  function sexApply(res, sex) {
    if (sex !== 'M' && sex !== 'F') return res;
    const keep = function (x) { return sexAllowed([x.label, x.note, x.question, x.text].filter(Boolean).join(' '), sex); };
    Object.keys(res.orders).forEach(function (k) { if (Array.isArray(res.orders[k])) res.orders[k] = res.orders[k].filter(keep); });
    res.prescriptions = res.prescriptions.filter(keep);
    const keepAny = function (x) { return sexAllowed(typeof x === 'string' ? x : [x.label, x.title, x.text, x.id].filter(Boolean).join(' '), sex); };
    res.situations = res.situations.filter(keepAny);
    res.steps = res.steps.filter(keepAny); res.infos = res.infos.filter(keepAny);
    if (Array.isArray(res.due)) res.due = res.due.filter(keepAny);
    res.alerts = res.alerts.filter(keepAny);
    res.orders = sexWalk(res.orders, sex); res.prescriptions = sexWalk(res.prescriptions, sex);
    res.steps = sexWalk(res.steps, sex); res.infos = sexWalk(res.infos, sex); res.alerts = sexWalk(res.alerts, sex);
    return res;
  }

  function evaluate(patient, opts) {
    const o = opts || {};
    const ctx = methods(buildContext(patient, o));
    ctx.motifText = expandMotif(o.motif || '');
    const all = [];
    RULES.forEach(function (r) {
      const K = newBuilder(ctx, r.id, { lib: r.lib, libLabel: r.libLabel });
      safe(r.run, ctx, K, r.id);
      K.items.forEach(function (it) { all.push(it); });
    });
    const situations = matchSituations(o.motif || '', ctx);
    situations.forEach(function (s) {
      const K = newBuilder(ctx, s.id, { lib: s.lib, libLabel: s.libLabel, situation: s.id });
      safe(s.run, ctx, K, s.id);
      K.items.forEach(function (it) { all.push(it); });
    });
    // Symptômes croisés avec les antécédents et les traitements
    const mtxt = expandMotif(o.motif || '');
    if (mtxt) SYMPTOMS.forEach(function (sy) {
      if (!sy.re.test(mtxt)) return;
      const K = newBuilder(ctx, 'symptome:' + sy.id, { lib: sy.lib, libLabel: sy.libLabel });
      safe(function (c, kk) { sy.run(c, kk); }, ctx, K, 'symptome-' + sy.id);
      K.items.forEach(function (it) { it.symptom = true; all.push(it); });
    });
    // Urgences vitales : appel du 15 (motif, antécédents, constantes). Toujours évaluées, placées en tête.
    const urgences = [];
    URGENCES.forEach(function (u) {
      try {
        const r = u.run(ctx);
        (Array.isArray(r) ? r : r ? [r] : []).forEach(function (x) { urgences.push(Object.assign({ id: u.id, level: 'now', source: 'hors fiche' }, x)); });
      } catch (e) { /* une règle défaillante n'empêche pas les autres */ }
    });
    urgences.sort(function (a, b) { return (a.level === 'now' ? 0 : 1) - (b.level === 'now' ? 0 : 1); });
    // Propositions de prescription
    const prescriptions = [];
    situations.forEach(function (s) {
      SUGGEST.filter(function (g) { return g.id === s.id; }).forEach(function (g) {
        try { (g.fn(ctx) || []).forEach(function (x) { if (x.sub && prescriptions.some(function (y) { return y.sub === x.sub && y.strength === x.strength; })) return; if (oralAins(x) && prescriptions.some(oralAins)) return; prescriptions.push(Object.assign({ situation: s.id }, x)); }); } catch (e) { if (typeof globalThis !== 'undefined' && globalThis.DM_STRICT) throw e; }
      });
    });
    // Propositions tirées du dossier (biologie, antécédents, traitements), quel que soit le motif
    SUGGEST.filter(function (g) { return g.id === '*'; }).forEach(function (g) {
      try { (g.fn(ctx) || []).forEach(function (x) { if (oralAins(x) && prescriptions.some(oralAins)) return; if (!prescriptions.some(function (y) { return y.label === x.label || (x.sub && y.sub === x.sub); })) prescriptions.push(Object.assign({ scope: 'dossier' }, x)); }); } catch (e) { /* ignoré */ }
    });
    // Droits, couverture maladie, aspects légaux et sociaux (modules enregistrés avec addDroits)
    const sitIds = situations.map(function (s) { return s.id; });
    DROITS.forEach(function (d) {
      const K = newBuilder(ctx, d.id, {});
      safe(function (c, kk) { d.run(c, kk, { situations: sitIds, prescriptions: prescriptions, motif: ctx.motifText }); }, ctx, K, d.id);
      K.items.forEach(function (it) { all.push(it); });
    });
    // Doublons (même identifiant fonctionnel) : on garde le plus grave
    const seen = {};
    const out = [];
    all.forEach(function (it) {
      if (it.dedupe) {
        const prev = seen[it.dedupe];
        if (prev) { if (SEV[it.severity] < SEV[prev.severity]) out[out.indexOf(prev)] = it, seen[it.dedupe] = it; return; }
        seen[it.dedupe] = it;
      }
      out.push(it);
    });
    const bySev = function (a, b) { return SEV[a.severity] - SEV[b.severity]; };
    const alerts = out.filter(function (i) { return i.kind === 'alert'; }).sort(bySev);
    const due = out.filter(function (i) { return i.kind === 'due'; }).sort(bySev);
    const steps = out.filter(function (i) { return i.kind === 'step'; });
    steps.sort(function (a, b) { return PHASES.indexOf(a.phase) - PHASES.indexOf(b.phase); });
    const infos = out.filter(function (i) { return i.kind === 'info'; });
    steps.forEach(function (st) {
      if (st.rx && !st.skipped && !prescriptions.some(function (x) { return x.label === st.rx.label; })) prescriptions.push(Object.assign({ situation: st.situation, text: st.rx.poso }, st.rx));
    });
    // Ordonnances rédigées (biologie, imagerie, kiné, soins infirmiers, lettre) et pratiques à éviter, par situation
    const orders = { bio: [], imagerie: [], kine: [], ide: [], lettre: [], avoid: [] };
    const addOrders = function (s, r) {
      Object.keys(orders).forEach(function (t) { (r[t] || []).forEach(function (x) { if (orders[t].some(function (y) { return (y.label || y.text) === (x.label || x.text); })) return; orders[t].push(Object.assign({ situation: s.id }, x)); }); });
    };
    situations.forEach(function (s) {
      ORDERS.filter(function (g) { return g.id === s.id && !g.fill; }).forEach(function (g) {
        try { addOrders(s, g.fn(ctx) || {}); } catch (e) { if (typeof globalThis !== 'undefined' && globalThis.DM_STRICT) throw e; }
      });
    });
    /* Ordonnances de base : elles complètent seulement les rubriques que les ordonnances détaillées n'ont pas remplies. */
    situations.forEach(function (s) {
      if (ORDERS.some(function (g) { return g.id === s.id && !g.fill; })) return;   // ordonnance détaillée existante : ses conditions font foi
      ORDERS.filter(function (g) { return g.id === s.id && g.fill; }).forEach(function (g) {
        try {
          const r = g.fn(ctx) || {}; const only = {};
          /* Les orientations urgentes de base ne s'affichent que si le motif évoque un signe de gravité de la note. */
          const cues = function (x) { return norm(x.note || '').split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 5 && !/^(avec|dans|sans|pour|selon|toute|devant|signe|signes|gravite|urgence|suspicion|aigue|aigu)$/.test(w); }); };
          const keepFlag = function (x) { if (!x.redflag) return true; return cues(x).some(function (w) { return ctx.motifText.indexOf(w.slice(0, 6)) >= 0; }); };
          Object.keys(orders).forEach(function (t) { if (!orders[t].length) only[t] = (r[t] || []).filter(keepFlag); });
          addOrders(s, only);
        } catch (e) { if (typeof globalThis !== 'undefined' && globalThis.DM_STRICT) throw e; }
      });
    });
    /* Suivi tiré du dossier (bilans de surveillance dus selon les traitements et les maladies chroniques) */
    DOSSIER_ORDERS.forEach(function (g) {
      try { addOrders({ id: 'dossier', label: 'Suivi du dossier', lib: null }, g.fn(ctx) || {}); } catch (e) { if (typeof globalThis !== 'undefined' && globalThis.DM_STRICT) throw e; }
    });
    /* Contrôle biologique qui accompagne une prescription tirée du dossier (rx.controle = [{ label, delai }]) */
    prescriptions.forEach(function (rx) {
      (rx.controle || []).forEach(function (cx) {
        if (orders.bio.some(function (y) { return y.label === cx.label; })) return;
        orders.bio.push({ label: cx.label, source: 'hors fiche, à valider', note: 'Contrôle après ' + rx.label + (cx.delai ? ', ' + cx.delai : ''), frequency: cx.delai || '', situation: rx.situation || 'dossier' });
      });
    });
    prescriptions.forEach(function (rx) { RX_NOTES.forEach(function (fn) { try { fn(ctx, rx, sitIds); } catch (e) { /* ignoré */ } }); });
    return sexApply({
      today: ctx.today,
      urgences: urgences,
      prescriptions: prescriptions,
      orders: orders,
      alerts: alerts, due: due, steps: steps, infos: infos,
      situations: situations.map(function (s) { return { id: s.id, label: s.label, lib: s.lib }; }),
      unknownDrugs: ctx.unknownDrugs.map(function (t) { return t.drug; }),
      scores: (SCORES.length ? SCORES.map(function (d) { try { return d.build(ctx, o.motif ? ctx.motifText : ''); } catch (e) { return null; } }).filter(Boolean) : []),
      context: { years: ctx.years, sex: ctx.sex, egfr: ctx.egfr },
    }, ctx.sex);
  }

  return {
    norm: norm, monthsBetween: monthsBetween, agoText: agoText, frDate: frDate,
    defineCondition: defineCondition, defineFamily: defineFamily, defineDrug: defineDrug,
    addRule: function (r) { RULES.push(r); },
    addDroits: function (d) { DROITS.push(d); },
    addRxNote: function (fn) { RX_NOTES.push(fn); },
    addDossierOrders: function (fn) { DOSSIER_ORDERS.push({ fn: fn }); },
    addSituation: function (s) {
      const i = s.id ? SITUATIONS.findIndex(function (x) { return x.id === s.id; }) : -1;
      if (i >= 0) SITUATIONS[i] = s; else SITUATIONS.push(s);   // une fiche détaillée remplace la version simple du même id
    },
    addOrders: function (situationId, fn, fill) { ORDERS.push({ id: situationId, fn: fn, fill: !!fill }); },
    addSuggestion: function (situationId, fn) { SUGGEST.push({ id: situationId, fn: fn }); },
    addScore: function (d) { const i = SCORES.findIndex(function (x) { return x.id === d.id; }); if (i >= 0) SCORES[i] = d; else SCORES.push(d); },
    scoreDef: function (id) { return SCORES.find(function (x) { return x.id === id; }) || null; },
    addSymptom: function (s) { SYMPTOMS.push(s); },
    addUrgence: function (u) { URGENCES.push(u); },
    addColloquial: function (list) { list.forEach(function (x) { COLLOQ.push([x[0], norm(x[1])]); }); },
    addAbbrev: function (map) { Object.keys(map).forEach(function (k) { ABBREV[k] = map[k]; }); },
    expandMotif: expandMotif,
    buildContext: function (p, o) { return methods(buildContext(p, o)); },
    evaluate: evaluate, matchSituations: matchSituations,
    PHASES: PHASES, PHASE_LABEL: PHASE_LABEL,
    _registry: { ABBREV: ABBREV, SYMPTOMS: SYMPTOMS, SUGGEST: SUGGEST, CONDITIONS: CONDITIONS, DRUGS: DRUGS, RULES: RULES, SITUATIONS: SITUATIONS, FAMILY: FAMILY },
  };
});
