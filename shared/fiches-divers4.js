/*
 * Fiches de la bibliothèque transformées en conduites à tenir : locomoteur, andrologie, neurologie, hématologie.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDivers4) return C;
  C._fichesDivers4 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const fmt = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  function simple(o) { C.fiche({ id: o.id, label: o.label, lib: R + o.slug, match: o.match, when: o.when, alerts: o.alerts || [], steps: o.steps || [], rx: o.rx || [] }); }

  /* ---------- Diagnostic à partir du laboratoire (suite) ---------- */
  C.addRule({
    id: 'bio-diag3', lib: null,
    run: function (ctx, K) {
      const recent = function (code, months) { const r = ctx.bio(code); return r && r.months != null && r.months <= (months || 12) ? r : null; };
      const src = function (r) { return r.label + ' du ' + C.frDate(r.date); };
      const ca = recent('ca', 6);
      if (ca && ca.value != null) {
        const alb = recent('alb', 6);
        const corr = alb && alb.value != null ? ca.value + 0.025 * (40 - alb.value) : ca.value;
        if (corr < 2.2) K.alert(corr < 1.8 ? 'danger' : 'warning', 'Hypocalcémie : calcémie ' + (alb ? 'corrigée ' : '') + fmt(corr) + ' mmol/L',
          (corr < 1.8 ? 'Moins de 1,8 mmol/L : urgence, ECG et prise en charge hospitalière. ' : 'ECG au cabinet. ') + 'Bilan : PTH, phosphorémie, fonction rénale, 25-OH vitamine D, calciurie des 24 heures. Supplémentation en calcium (± magnésium) et avis endocrinologique ou néphrologique.',
          { because: src(ca), key: 'diag-hypoca', lib: R + 'hypocalcemie', libLabel: 'Hypocalcémie' });
      }
      const plq = recent('plq', 6);
      if (plq && plq.value != null && plq.value > 450) {
        K.alert('warning', 'Thrombocytose : ' + fmt(plq.value) + ' G/L', 'Le plus souvent réactionnelle (infection, inflammation, carence en fer, chirurgie, cancer, splénectomie). Bilan : NFS, CRP, frottis sanguin, ferritine. Syndrome myéloprolifératif (thrombocytémie essentielle) à évoquer si persistante : avis hématologique.',
          { because: src(plq), key: 'diag-plq', lib: R + 'thrombocytose', libLabel: 'Thrombocytose' });
      }
      const ly = recent('lymph', 6);
      if (ly && ly.value != null && ly.value < 1.5) {
        K.alert('info', 'Lymphopénie : ' + fmt(ly.value) + ' G/L', ly.value >= 1.2 ? 'Lymphopénie modérée de découverte fortuite : recontrôler la NFS si l\'examen est normal.' : 'Bilan : NFS, CRP, créatinine, électrophorèse des protéines sériques, calcémie, LDH, sérologie VIH. Avis hématologique.',
          { because: src(ly), key: 'diag-lymph', lib: R + 'lymphopenie', libLabel: 'Lymphopénie' });
      }
    },
  });

  /* ---------- Locomoteur ---------- */
  simple({ id: 'coxarthrose', label: 'Coxarthrose', slug: 'coxarthrose', match: [/coxarthrose/, /douleur (de l.?)?(aine|hanche)/, /arthrose (de la )?hanche/],
    steps: [step('examens', 'Radiographies', 'Radiographies des hanches de face et faux profil de Lequesne.', ['Radiographie des hanches']),
      step('traitement', 'Prise en charge', 'Antalgie, anti-inflammatoires selon le terrain, kinésithérapie, ménagement articulaire, perte de poids, infiltration possible. Prothèse totale de hanche si douleur ou impotence non contrôlées (indice de Lequesne 10 à 12).')],
    alerts: [{ sev: 'info', when: function (c) { return c.egfr && c.egfr.value < 60 || c.has('ic') || c.has('coronaropathie'); }, title: 'AINS à éviter', text: 'Insuffisance rénale, insuffisance cardiaque ou coronaropathie : privilégier paracétamol, kinésithérapie et infiltration.', key: 'ains' }] });

  simple({ id: 'dupuytren', label: 'Maladie de Dupuytren', slug: 'maladie-dupuytren', match: [/dupuytren/, /flessum (des )?doigts/, /cordon palmaire/],
    steps: [step('orientation', 'Avis spécialisé précoce', 'Prise en charge spécialisée (rhumatologue, chirurgien de la main) et précoce : infiltration de corticoïdes, aponévrotomie à l\'aiguille ou aponévrectomie (récidives fréquentes). Signe de la table positif : appui impossible de la main à plat.')] });

  simple({ id: 'canal-lombaire-etroit', label: 'Canal lombaire étroit', slug: 'canal-lombaire-etroit', match: [/canal lombaire (etroit|retreci)/, /claudication neurologique/, /douleurs? des jambes a la marche/],
    alerts: [{ sev: 'danger', when: function (c) { return mt(c, /anesthesie en selle|retention|incontinence|queue de cheval|deficit moteur/); }, title: 'Syndrome de la queue de cheval', text: 'Anesthésie en selle, troubles sphinctériens ou déficit : urgence chirurgicale.', key: 'qc' }],
    steps: [step('examens', 'IRM lombaire', 'IRM lombaire. Prise en charge spécialisée : rééducation, antalgie, chirurgie si douleurs résistantes ou déficit invalidant.', ['IRM lombaire'])] });

  simple({ id: 'chondrocalcinose', label: 'Rhumatisme à pyrophosphate de calcium', slug: 'rhumatisme-pyrophosphate-chondrocalcinose', match: [/pyrophosphate/, /chondrocalcinose/, /pseudo.?goutte/],
    alerts: [{ sev: 'warning', title: 'Arthrite septique à éliminer', text: 'Le tableau est difficile à distinguer d\'une arthrite septique : ponction articulaire si doute ou fièvre. Traitement comme la goutte (AINS, colchicine, corticoïdes selon le terrain).', key: 'septique' }],
    steps: [step('examens', 'Bilan', 'NFS, CRP, uricémie, radiographie. Ponction articulaire pour le diagnostic de certitude.', ['NFS', 'CRP', 'Uricémie'])] });

  simple({ id: 'osteoporose-masculine', label: 'Ostéoporose de l\'homme', slug: 'osteoporose-masculine', match: [/osteoporose (chez l.?homme|masculine)/, /osteoporose/],
    when: function (c) { return c.male; },
    alerts: [{ sev: 'info', title: 'Indication de l\'ostéodensitométrie chez l\'homme', text: 'Fracture de fragilité, corticothérapie ≥ 7,5 mg/j d\'équivalent prednisone pendant ≥ 3 mois, endocrinopathie ou ostéopathie fragilisante.', key: 'dxa' }],
    steps: [step('examens', 'Bilan', 'Testostérone, NFS, CRP, créatinine, bilan hépatique, vitamine D, calcémie, phosphatémie, électrophorèse des protéines sériques.', ['Testostéronémie', 'NFS', 'CRP', 'Créatininémie', '25-OH vitamine D', 'Calcémie', 'Électrophorèse des protéines']),
      step('traitement', 'Biphosphonate', 'Bilan bucco-dentaire avant. Risédronate 35 mg par semaine ou zolédronate 5 mg IV. Calcium et vitamine D 800 à 1000 UI par jour.')] });

  /* ---------- Andrologie, endocrinologie ---------- */
  simple({ id: 'gynecomastie', label: 'Gynécomastie', slug: 'gynecomastie', match: [/gynecomastie/, /seins? (qui )?(grossissent|douloureux).*(homme|garcon)/], when: function (c) { return c.male; },
    alerts: [{ sev: 'warning', when: function (c) { return c.takes('antialdo') || c.takes('antipsychotique'); }, title: 'Médicament en cause possible', text: 'Spironolactone, anti-androgène ou antipsychotique : à rechercher.', key: 'iatro' }],
    steps: [step('examens', 'Bilan', 'Hors période physiologique (nourrisson, adolescent) : échographie testiculaire, puis testostérone, LH, FSH, œstradiol, hCG, prolactine, TSH, bilan hépatique et rénal.', ['Échographie testiculaire', 'Testostéronémie', 'LH', 'FSH', 'Œstradiol', 'Prolactine', 'TSH'])] });

  simple({ id: 'andropause', label: 'Déficit en testostérone', slug: 'andropause-deficit-testosterone', match: [/andropause/, /deficit en testosterone/, /hypogonadisme/, /baisse de la libido/], when: function (c) { return c.male; },
    steps: [step('examens', 'Bilan initial', 'TSH et testostéronémie libre ou biodisponible à jeun entre 8 et 11 heures, à contrôler à 1 mois. Si basse : LH, hématocrite, PSA.', ['TSH', 'Testostéronémie', 'LH', 'Hématocrite', 'PSA']),
      step('orientation', 'Spécialiste', 'La prescription initiale de testostérone est spécialisée (endocrinologue, urologue). Correction du surpoids et activité physique.')] });

  simple({ id: 'hirsutisme', label: 'Hirsutisme', slug: 'hirsutisme', match: [/hirsutisme/, /exces de poils/, /pilosite excessive/], when: function (c) { return c.female; },
    alerts: [{ sev: 'info', title: 'SOPK dans 75 % des cas', text: 'Rechercher acné, séborrhée, spanioménorrhée, hypertension. Score de Ferriman-Gallwey.', key: 'sopk' }],
    steps: [step('examens', 'Bilan', 'Testostéronémie entre 8 et 11 heures si score élevé, hCG si aménorrhée.', ['Testostéronémie', 'β-hCG'])] });

  /* ---------- Neurologie, sommeil ---------- */
  simple({ id: 'tremblement-essentiel', label: 'Tremblement essentiel', slug: 'tremblement-essentiel', match: [/tremblement/, /mains? qui tremblent/],
    alerts: [{ sev: 'info', when: function (c) { return c.has('asthme') || c.has('bpco') || c.hadPast('bradycardie'); }, title: 'Propranolol contre-indiqué', text: 'Asthme, BPCO ou bradycardie : pas de bêtabloquant.', key: 'bb' }],
    steps: [step('orientation', 'Clinique et avis', 'Diagnostic clinique, éliminer Parkinson et dystonie. Avis neurologique si doute, atteinte sévère ou anomalie neurologique. Ergothérapie. Éliminer hyperthyroïdie et médicament inducteur.')],
    rx: [{ when: function (c) { return c.adult && mt(c, /tremblement essentiel/) && !(c.has('asthme') || c.has('bpco')) && !c.takes('bbloquant') && !(c.sbp && c.sbp < 100); },
      label: 'Propranolol (tremblement essentiel)', sub: 'propranolol', strength: '40 mg', text: '40 mg 2 fois par jour, à augmenter progressivement selon la tolérance',
      note: 'Efficacité limitée. Contre-indiqué en cas d\'asthme, bradycardie, bloc auriculo-ventriculaire. Alternative : primidone.' }] });

  /* ---------- Hématologie ---------- */
  simple({ id: 'thrombocytose', label: 'Thrombocytose', slug: 'thrombocytose', match: [/thrombocytose/, /plaquettes elevees/, /thrombocytemie/],
    steps: [step('examens', 'Bilan', 'NFS, CRP, frottis sanguin, ferritine, recherche d\'une cause : chirurgie, infection, cancer, inflammation, carence en fer, splénectomie. Avis hématologique si persistante sans cause.', ['NFS', 'CRP', 'Frottis sanguin', 'Ferritinémie'])] });
  simple({ id: 'lymphopenie', label: 'Lymphopénie', slug: 'lymphopenie', match: [/lymphopenie/],
    steps: [step('examens', 'Bilan', 'NFS à recontrôler si modérée, sinon CRP, créatinine, électrophorèse des protéines sériques, calcémie, LDH, sérologie VIH. Avis hématologique.', ['NFS', 'CRP', 'Créatininémie', 'Électrophorèse des protéines', 'LDH'])] });
  simple({ id: 'hypocalcemie', label: 'Hypocalcémie', slug: 'hypocalcemie', match: [/hypocalcemie/, /crampes? .*tetanie/, /tetanie/],
    alerts: [{ sev: 'warning', title: 'ECG et calcémie corrigée', text: 'Doser l\'albuminémie pour la calcémie corrigée. ECG au cabinet. Moins de 1,8 mmol/L ou symptômes : urgence.', key: 'ecg' }],
    steps: [step('examens', 'Bilan', 'PTH, phosphorémie, fonction rénale, 25-OH vitamine D, calciurie des 24 heures, ECG.', ['PTH', 'Phosphorémie', 'Créatininémie', '25-OH vitamine D', 'Calciurie des 24 heures', 'ECG'])] });

  return C;
});
