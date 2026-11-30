/*
 * Suivi du dossier, suite : valeurs critiques de biologie, ALD et situation administrative,
 * ordonnances à renouveler, traitements à réévaluer, antécédents à compléter.
 * Les suggestions d'antécédents portent un champ « suggest » : l'écran propose un bouton d'ajout, jamais d'ajout automatique.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-dict'); require('./care-rules'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._rules2) return C;
  C._rules2 = true;
  const R = 'recommandations/';
  const norm = C.norm;
  const fmtN = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };

  /* ---------- Valeurs critiques et résultats non commentés ---------- */
  const COVERED = ['k', 'na', 'ca', 'hb', 'ferr', 'glyc', 'hba1c', 'tsh', 'asat', 'alat', 'ggt', 'psa', 'tg', 'vitd', 'urate', 'inr', 'ldl', 'creat', 'dfg', 'acr'];
  C.addRule({
    id: 'bio-critique', lib: null,
    run: function (ctx, K) {
      const src = function (r) { return r.label + ' du ' + C.frDate(r.date); };
      const old = function (r) { return r.months > 3 ? ' (de ' + C.agoText(r.months) + ')' : ''; };
      function crit(code, test, sev, title, detail, o) {
        const r = ctx.bio(code);
        if (!r || r.value == null || r.months > 12) return;
        if (test(r.value)) K.alert(r.months > 3 && sev === 'danger' ? 'warning' : sev, title(r.value) + old(r), detail, Object.assign({ because: src(r), key: 'crit-' + code }, o || {}));
      }
      crit('plq', function (v) { return v < 50; }, 'danger', function (v) { return 'Thrombopénie sévère : ' + fmtN(v) + ' G/L'; }, 'Sous 50 G/L : avis hématologique urgent, rechercher médicaments et pathologie sous-jacente, contrôler sur tube citraté.');
      crit('plq', function (v) { return v >= 50 && v < 100; }, 'warning', function (v) { return 'Thrombopénie : ' + fmtN(v) + ' G/L'; }, 'Contrôler la NFS sur tube citraté (fausse thrombopénie), rechercher une cause médicamenteuse, hépatique ou hématologique.');
      crit('plq', function (v) { return v > 450; }, 'info', function (v) { return 'Thrombocytose : ' + fmtN(v) + ' G/L'; }, 'Rechercher une carence martiale, un syndrome inflammatoire ; persistance : avis hématologique.');
      crit('pnn', function (v) { return v < 0.5; }, 'danger', function (v) { return 'Agranulocytose : polynucléaires neutrophiles ' + fmtN(v) + ' G/L'; }, 'Moins de 0,5 G/L : urgence, rechercher médicaments en cause (antithyroïdiens, clozapine, métamizole...), fièvre à traiter en milieu hospitalier.');
      crit('pnn', function (v) { return v >= 0.5 && v < 1.5; }, 'warning', function (v) { return 'Neutropénie : ' + fmtN(v) + ' G/L'; }, 'Contrôler à 1 semaine, rechercher cause médicamenteuse ou virale, neutropénie ethnique possible.');
      crit('gb', function (v) { return v > 20; }, 'warning', function (v) { return 'Hyperleucocytose majeure : ' + fmtN(v) + ' G/L'; }, 'Frottis sanguin, avis hématologique si pas de cause infectieuse évidente.');
      crit('hb', function (v) { return v < 7; }, 'danger', function (v) { return 'Anémie profonde : hémoglobine ' + fmtN(v) + ' g/dL'; }, 'Sous 7 g/dL : évaluer la tolérance, adresser aux urgences en cas de signe de mauvaise tolérance, recherche d\'un saignement.', { dedupe: 'anemie-profonde' });
      crit('glyc', function (v) { return v < 0.6; }, 'danger', function (v) { return 'Hypoglycémie : ' + fmtN(v) + ' g/L'; }, 'Rechercher le traitement en cause (insuline, sulfamide, glinide), adapter immédiatement.');
      crit('glyc', function (v) { return v > 3; }, 'danger', function (v) { return 'Hyperglycémie majeure : ' + fmtN(v) + ' g/L'; }, 'Rechercher cétose (bandelette), déshydratation, symptômes : urgence si cétose ou altération de l\'état général.');
      crit('crp', function (v) { return v > 100; }, 'warning', function (v) { return 'Syndrome inflammatoire important : CRP ' + fmtN(v) + ' mg/L'; }, 'Rechercher un foyer infectieux, une maladie inflammatoire, un cancer ; évaluer la gravité clinique.');
      crit('bili', function (v) { return v > 50; }, 'warning', function (v) { return 'Bilirubine élevée : ' + fmtN(v) + ' µmol/L'; }, 'Rechercher cholestase (échographie hépatobiliaire), hémolyse, atteinte hépatique.');
      crit('tsh', function (v) { return v >= 10; }, 'warning', function (v) { return 'TSH très élevée : ' + fmtN(v) + ' mUI/L'; }, 'À partir de 10 mUI/L : confirmer avec la T4 libre et traiter si hypothyroïdie avérée.', { dedupe: 'tsh10' });
      crit('inr', function (v) { return v >= 5; }, 'danger', function (v) { return 'INR très élevé : ' + fmtN(v); }, 'INR ≥ 5 : risque hémorragique majeur, vitamine K selon les saignements, contact avec le service d\'urgence ou le centre de référence.', { dedupe: 'inr5' });
      crit('troponine', function (v) { return v > 0; }, 'info', function () { return 'Troponine dosée'; }, 'Vérifier le résultat par rapport au seuil du laboratoire.', { key: 'crit-trop' });
      // Dégradation de la créatinine entre deux bilans
      const reps = (ctx.patient.biology || []).filter(function (r) { return (r.results || []).some(function (x) { return x.code === 'creat' && x.value != null; }); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      if (reps.length >= 2) {
        const get = function (rep) { return rep.results.find(function (x) { return x.code === 'creat'; }).value; };
        const a = get(reps[0]), b = get(reps[1]);
        const m = C.monthsBetween(reps[0].date, ctx.today);
        if (b > 0 && a / b >= 1.5 && m != null && m <= 12) K.alert('danger', 'Créatinine en hausse de ' + Math.round((a / b - 1) * 100) + ' % entre deux bilans', 'Passage de ' + fmtN(b) + ' à ' + fmtN(a) + ' µmol/L (' + C.frDate(reps[1].date) + ' puis ' + C.frDate(reps[0].date) + ') : insuffisance rénale aiguë possible. Contrôle rapide, rechercher déshydratation, obstacle, médicaments néphrotoxiques (AINS, IEC, sartan, diurétiques).', { because: 'créatinine, deux derniers bilans', key: 'creat-hausse', lib: R + 'insuffisance-renale-aigue', libLabel: 'Insuffisance rénale aiguë', exam: ['Créatinine et ionogramme sanguin'] });
      }
      // Autres résultats hors normes sans règle dédiée
      const others = [];
      Object.keys(ctx.bioAll).forEach(function (code) {
        if (COVERED.indexOf(code) >= 0) return;
        const r = ctx.bioAll[code];
        if ((r.flag === 'high' || r.flag === 'low') && C.monthsBetween(r.date, ctx.today) <= 3) others.push(r.label + ' ' + (r.flag === 'high' ? 'élevé' : 'bas') + ' (' + (r.qual || fmtN(r.value)) + ')');
      });
      if (others.length) K.info('Résultats hors normes à commenter : ' + others.join(', '), 'Valeurs hors des bornes du laboratoire sur le dernier bilan (moins de 3 mois) sans conduite préparée ici : à interpréter selon le contexte.', { key: 'bio-autres' });
    },
  });

  /* ---------- ALD : déclaration, renouvellement ---------- */
  const ALD = [
    { tag: 'dt1', ald: 8, label: 'Diabète', re: /diab/ },
    { tag: 'dt2', ald: 8, label: 'Diabète', re: /diab/ },
    { tag: 'coronaropathie', ald: 13, label: 'Maladie coronaire', re: /coronar|infarctus|angor|cardiopathie isch/ },
    { tag: 'ic', ald: 5, label: 'Insuffisance cardiaque grave', re: /insuffisance cardiaque|cardiaque|ald ?5/ },
    { tag: 'fa', ald: 5, label: 'Trouble du rythme grave', re: /rythme|fibrillation|cardiaque|ald ?5/, note: 'Seulement si le trouble du rythme est grave (fibrillation atriale permanente ou persistante nécessitant un traitement au long cours).' },
    { tag: 'cardiopathie-valv', ald: 5, label: 'Valvulopathie grave', re: /valv|cardiaque|ald ?5/ },
    { tag: 'aomi', ald: 3, label: 'Artériopathie chronique avec manifestations ischémiques', re: /arteriopath|ischem/ },
    { tag: 'avc', ald: 1, label: 'Accident vasculaire cérébral invalidant', re: /vasculaire cerebral|avc|ald ?1\b/, note: 'Si séquelles invalidantes.' },
    { tag: 'hta', ald: 12, label: 'Hypertension artérielle sévère', re: /hypertension|\bhta\b/, note: 'Réservée à l\'HTA sévère : à discuter seulement si résistante ou compliquée et non couverte par une autre ALD.', needs: function (ctx) { return ctx.treatments.length >= 3 && ['iec', 'ara2', 'icalcique', 'thiazidique', 'bbloquant', 'antialdo'].filter(function (c) { return ctx.takes(c); }).length >= 3; } },
    { tag: 'irc', ald: 19, label: 'Néphropathie chronique grave', re: /nephropath|renale|rein|dialyse/, needs: function (ctx) { return ctx.egfr && ctx.egfr.value < 30; } },
    { tag: 'bpco', ald: 14, label: 'Insuffisance respiratoire chronique grave', re: /respiratoire|bpco/, note: 'Seulement en cas d\'insuffisance respiratoire chronique grave (VEMS < 50 %, oxygénothérapie, ventilation).', needs: function (ctx) { return ctx.takes('oxygene') || ctx.has('bpco-severe'); } },
    { tag: 'vih', ald: 7, label: 'Déficit immunitaire (VIH)', re: /vih|immunitaire|sida/ },
    { tag: 'epilepsie', ald: 9, label: 'Épilepsie grave', re: /epilep|neurolog/, note: 'Épilepsie grave seulement.' },
    { tag: 'cirrhose', ald: 6, label: 'Maladie chronique active du foie / cirrhose', re: /foie|cirrhose|hepat/ },
    { tag: 'demence', ald: 15, label: 'Maladie d\'Alzheimer et autres démences', re: /alzheimer|demence/ },
    { tag: 'cancer', ald: 30, label: 'Tumeur maligne', re: /tumeur|cancer|maligne/ },
    { tag: 'depression', ald: 23, label: 'Affection psychiatrique de longue durée', re: /psychiatri|depress|ald ?23/, note: 'Seulement pour une affection d\'évolution prolongée (plus d\'un an) et d\'une gravité particulière.', needs: function (ctx) { return ctx.hadPast('depression') && ctx.takes('antidepresseur-autre') || ctx.takes('antipsychotique'); } },
  ];
  C.ALD_TABLE = ALD;
  function aldMonths(a, ctx) {
    if (!a.start) return null;
    const iso = /^\d{4}$/.test(a.start) ? a.start + '-01-01' : a.start;
    return C.monthsBetween(iso, ctx.today);
  }
  C.addRule({
    id: 'ald', lib: null,
    run: function (ctx, K) {
      const declared = ((ctx.patient.admin && ctx.patient.admin.ald) || []).filter(function (a) { return a.label; });
      const done = {};
      ALD.forEach(function (x) {
        if (!ctx.has(x.tag) || done[x.ald]) return;
        if (x.needs && !x.needs(ctx)) return;
        const hit = declared.find(function (a) { return x.re.test(norm(a.label)); });
        if (hit) {
          done[x.ald] = true;
          const m = aldMonths(hit, ctx);
          if (m != null && m >= 54) K.due('ALD « ' + hit.label + ' » : protocole de soins à renouveler', 'Protocole de soins ancien (' + C.agoText(m) + '). Les protocoles sont en général accordés pour 5 ans : vérifier la date de fin sur le protocole et préparer le renouvellement (formulaire de protocole de soins, volet 1 au médecin-conseil), au moins 2 à 3 mois avant l\'échéance.', { because: 'ALD notée au ' + (hit.start ? C.frDate(/^\d{4}$/.test(hit.start) ? hit.start + '-01-01' : hit.start) : 'début non renseigné'), key: 'ald-renouv-' + x.ald, severity: m >= 60 ? 'warning' : 'info' });
          return;
        }
        done[x.ald] = true;
        K.due('ALD n°' + x.ald + ' possible : ' + x.label, 'Affection notée (' + ctx.condLabel(x.tag) + ') sans ALD déclarée. ' + (x.note ? x.note + ' ' : '') + 'Si les critères sont remplis : protocole de soins (volet 1 au médecin-conseil, volets 2 et 3 au patient), prise en charge à 100 % des soins liés, ordonnance bizone avec les médicaments de l\'ALD dans la zone du haut. Vérifier d\'abord les critères de la liste des ALD.', { because: ctx.condLabel(x.tag), key: 'ald-' + x.ald, severity: x.needs || x.note ? 'info' : 'warning', ald: x.ald });
      });
      // Administratif
      const ad = ctx.patient.admin || {};
      if (ad.mutuelleValidity && ad.mutuelleValidity < ctx.today) K.due('Mutuelle expirée depuis le ' + C.frDate(ad.mutuelleValidity), 'Vérifier la couverture complémentaire du patient (C2S, nouvelle mutuelle).', { key: 'mutuelle', severity: 'info', because: 'date de validité notée' });
      if (ad.aide === 'C2S' && !ad.mutuelleValidity) K.due('C2S : date de validité non renseignée', 'La C2S est accordée pour un an : noter l\'échéance pour anticiper le renouvellement.', { key: 'c2s', severity: 'info', because: 'dispositif noté' });
    },
  });

  /* ---------- Ordonnances à renouveler, traitements à réévaluer ---------- */
  function subsOf(t) {
    const base = (t.substances && t.substances.length ? t.substances : [t.drug]).map(norm).filter(Boolean);
    return base;
  }
  function lastCover(ctx, t) {
    const keys = subsOf(t);
    let best = null;
    (ctx.patient.prescriptions || []).forEach(function (rx) {
      if (rx.status !== 'validated') return;
      (rx.lines || []).forEach(function (l) {
        const names = (l.drug ? (l.drug.s || []).map(function (s) { return norm(s.n); }).concat([norm(l.drug.name)]) : [norm(l.label)]);
        if (!names.some(function (n) { return keys.some(function (k) { return k && n && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0); }); })) return;
        let days = l.schedule && l.schedule.durationDays;
        if (!days && l.plan && l.plan.daily && l.boxes && l.plan.pack) days = Math.round((l.boxes * l.plan.pack.total) / l.plan.daily);
        const end = days ? addDays(rx.date, days) : null;
        if (!best || rx.date > best.date) best = { date: rx.date, end: end, rx: rx.number };
      });
    });
    return best;
  }
  function addDays(iso, n) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }

  C.addRule({
    id: 'renouvellement', lib: null,
    run: function (ctx, K) {
      ctx.treatments.forEach(function (t, i) {
        const name = t.drug || (t.substances || []).join(', ');
        const cover = lastCover(ctx, t);
        const chronic = !t.end;
        if (cover && cover.end && chronic) {
          const left = daysBetween(ctx.today, cover.end);
          if (left < 0) K.due('Ordonnance à renouveler : ' + name, 'Dernière ordonnance ' + (cover.rx || '') + ' du ' + C.frDate(cover.date) + ', couverture terminée depuis ' + (-left) + ' jour' + (left < -1 ? 's' : '') + '. Vérifier la poursuite du traitement (observance, tolérance) et renouveler.', { because: 'traitement habituel et dernière ordonnance', key: 'renouv-' + i, severity: left < -30 ? 'warning' : 'info', exam: [] });
          else if (left <= 14) K.due('Ordonnance à renouveler sous ' + left + ' jour' + (left > 1 ? 's' : '') + ' : ' + name, 'Fin de couverture prévue le ' + C.frDate(cover.end) + ' (ordonnance du ' + C.frDate(cover.date) + ').', { because: 'traitement habituel et dernière ordonnance', key: 'renouv-' + i, severity: 'info' });
        } else if (!cover && t.start && chronic) {
          const m = C.monthsBetween(/^\d{4}$/.test(t.start) ? t.start + '-01-01' : t.start, ctx.today);
          if (m != null && m >= 12 && !t.reviewedAt) K.info('Traitement ancien sans ordonnance enregistrée : ' + name, 'Prescrit depuis ' + C.agoText(m) + ', aucune ordonnance dans ce logiciel. À réévaluer à la prochaine occasion (indication, tolérance, observance).', { key: 'revoir-' + i });
        }
        if (t.reviewAt && t.reviewAt <= ctx.today) K.due('Traitement à réévaluer : ' + name, 'Réévaluation prévue le ' + C.frDate(t.reviewAt) + (t.indication ? ' (indication : ' + t.indication + ')' : '') + '.', { because: 'rappel noté sur le traitement', key: 'reeval-' + i, severity: 'warning' });
      });
      // Médicaments à durée limitée
      const dur = function (cls, weeks, title, detail, sev) {
        if (!ctx.takes(cls)) return;
        ctx.drugs[cls].forEach(function (t, i) {
          if (!t.start || t.reviewedAt) return;
          const iso = /^\d{4}$/.test(t.start) ? t.start + '-01-01' : t.start;
          const days = daysBetween(iso, ctx.today);
          if (days >= weeks * 7) K.due(title + ' : ' + t.drug, detail + ' Début : ' + C.frDate(iso) + ' (' + C.agoText(Math.floor(days / 30)) + ').', { because: 'traitement depuis ' + C.agoText(Math.floor(days / 30)), key: 'duree-' + cls + '-' + i, severity: sev || 'info' });
        });
      };
      dur('benzodiazepine', 12, 'Benzodiazépine au-delà de 12 semaines', 'Durée maximale réglementaire : 4 semaines pour un hypnotique, 12 semaines pour un anxiolytique. Proposer une décroissance progressive.', 'warning');
      dur('ipp', 8, 'IPP à réévaluer', 'Au-delà de 4 à 8 semaines, réévaluer l\'indication (reflux, protection digestive sous AINS ou antiagrégant) et tenter un arrêt progressif si possible.');
      dur('opioide', 4, 'Opioïde au-delà de 4 semaines', 'Réévaluer l\'indication et le risque de mésusage.', 'warning');
      dur('corticoide', 3, 'Corticoïde au long cours', 'Surveillance : glycémie, tension, ostéoporose, infections ; décroissance à discuter.');
    },
  });

  /* ---------- Antécédents à compléter ---------- */
  const IMPLIED = [
    { classes: ['metformine', 'sulfamide', 'glinide', 'isglt2', 'glp1', 'idpp4'], none: ['dt1', 'dt2'], category: 'Médical', label: 'Diabète de type 2', why: 'antidiabétique en cours' },
    { classes: ['insuline'], none: ['dt1', 'dt2'], category: 'Médical', label: 'Diabète (type à préciser)', why: 'insuline en cours' },
    { classes: ['statine', 'ezetimibe', 'fibrate'], none: ['dyslipidemie', 'coronaropathie', 'avc', 'aomi'], category: 'Médical', label: 'Dyslipidémie', why: 'hypolipémiant en cours' },
    { classes: ['levothyroxine'], none: ['hypothyroidie'], category: 'Médical', label: 'Hypothyroïdie', why: 'lévothyroxine en cours' },
    { classes: ['antithyroidien'], none: ['hyperthyroidie'], category: 'Médical', label: 'Hyperthyroïdie', why: 'antithyroïdien en cours' },
    { classes: ['allopurinol'], none: ['goutte'], category: 'Médical', label: 'Goutte ou hyperuricémie', why: 'allopurinol en cours' },
    { classes: ['bisphosphonate'], none: ['osteoporose'], category: 'Médical', label: 'Ostéoporose', why: 'bisphosphonate en cours' },
    { classes: ['tamoxifene'], none: ['cancer-sein', 'cancer'], category: 'Médical', label: 'Cancer du sein', why: 'tamoxifène en cours' },
    { classes: ['digoxine'], none: ['fa', 'ic'], category: 'Médical', label: 'Cardiopathie ou arythmie (à préciser)', why: 'digoxine en cours' },
    { classes: ['antiepileptique'], none: ['epilepsie'], category: 'Médical', label: 'Épilepsie (à confirmer : un antiépileptique peut aussi traiter une douleur ou un trouble psychiatrique)', why: 'antiépileptique en cours' },
    { classes: ['lithium'], none: ['depression'], category: 'Psychiatrique', label: 'Trouble de l\'humeur', why: 'lithium en cours' },
  ];
  C.addRule({
    id: 'antecedents-manquants', lib: null,
    run: function (ctx, K) {
      const manque = function (none) { return none.every(function (t) { return !ctx.has(t) && !ctx.hadPast(t); }); };
      IMPLIED.forEach(function (x, i) {
        const cls = x.classes.filter(function (c) { return ctx.takes(c); });
        if (!cls.length || !manque(x.none)) return;
        const drug = ctx.drugName(cls[0]);
        K.info('Antécédent à ajouter ? ' + x.label, 'Le traitement « ' + drug + ' » suggère cet antécédent, absent du dossier. Ajoutez-le pour que les alertes et le suivi correspondants s\'activent.', { because: x.why, key: 'atcd-' + i, suggest: { type: 'antecedent', category: x.category, label: x.label.replace(/ \(.*$/, ''), status: 'Actif', start: '' } });
      });
      const hta = ['iec', 'ara2', 'icalcique', 'thiazidique', 'bbloquant', 'alphabloquant'].filter(function (c) { return ctx.takes(c); });
      if (hta.length >= 2 && manque(['hta', 'ic', 'coronaropathie', 'fa'])) K.info('Antécédent à ajouter ? Hypertension artérielle', 'Plusieurs antihypertenseurs en cours (' + hta.map(function (c) { return ctx.drugName(c); }).join(', ') + ') sans HTA ni autre indication notée.', { because: 'traitements en cours', key: 'atcd-hta', suggest: { type: 'antecedent', category: 'Médical', label: 'Hypertension artérielle', status: 'Actif', start: '' } });
      if ((ctx.takes('avk') || ctx.takes('aod')) && manque(['fa', 'thrombose', 'cardiopathie-valv'])) K.info('Indication de l\'anticoagulant non notée', 'Anticoagulant en cours (' + (ctx.drugName('avk') || ctx.drugName('aod')) + ') sans fibrillation atriale, maladie thromboembolique ni valvulopathie notée : préciser l\'indication et la durée prévue.', { because: 'traitement en cours', key: 'atcd-ac' });
      // Biologie
      if (manque(['dt1', 'dt2', 'prediabete'])) {
        const reps = (ctx.patient.biology || []).filter(function (r) { return (r.results || []).some(function (x) { return (x.code === 'hba1c' && x.value >= 6.5) || (x.code === 'glyc' && x.value >= 1.26); }); });
        if (reps.length >= 2) K.info('Antécédent à ajouter ? Diabète', 'Deux bilans distincts montrent une glycémie ≥ 1,26 g/L ou une HbA1c ≥ 6,5 % (' + reps.slice(0, 2).map(function (r) { return C.frDate(r.date); }).join(' et ') + ') : critère diagnostique du diabète.', { because: 'biologie', key: 'atcd-bio-dt', suggest: { type: 'antecedent', category: 'Médical', label: 'Diabète de type 2', status: 'Actif', start: String(new Date(ctx.today).getFullYear()) } });
      }
      if (manque(['irc'])) {
        const reps = (ctx.patient.biology || []).filter(function (r) { return (r.results || []).some(function (x) { return x.code === 'dfg' && x.value < 60; }); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        if (reps.length >= 2 && C.monthsBetween(reps[reps.length - 1].date, reps[0].date) >= 3) K.info('Antécédent à ajouter ? Maladie rénale chronique', 'DFG < 60 sur au moins 3 mois (' + C.frDate(reps[reps.length - 1].date) + ' puis ' + C.frDate(reps[0].date) + ') : critère de maladie rénale chronique.', { because: 'DFG de deux bilans', key: 'atcd-bio-irc', suggest: { type: 'antecedent', category: 'Médical', label: 'Maladie rénale chronique', status: 'Actif', start: String(new Date(ctx.today).getFullYear()) } });
      }
      if (manque(['hypothyroidie']) && !ctx.takes('levothyroxine')) {
        const reps = (ctx.patient.biology || []).filter(function (r) { return (r.results || []).some(function (x) { return x.code === 'tsh' && x.value >= 10; }); });
        if (reps.length >= 2) K.info('Hypothyroïdie probable', 'TSH ≥ 10 mUI/L sur deux bilans : confirmer avec la T4 libre et envisager le traitement.', { because: 'TSH de deux bilans', key: 'atcd-bio-tsh' });
      }
    },
  });

  return C;
});
