/*
 * Fiches de la bibliothèque transformées en conduites à tenir : plaies, sénologie, dermatologie, pneumologie, divers.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDivers6) return C;
  C._fichesDivers6 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  function simple(o) { C.fiche({ id: o.id, label: o.label, lib: R + o.slug, match: o.match, when: o.when, alerts: o.alerts || [], steps: o.steps || [], rx: o.rx || [] }); }

  simple({ id: 'ulcere-veineux', label: 'Ulcère de jambe', slug: 'ulcere-veineux', match: [/ulcere (veineux|de jambe)/, /plaie de jambe/, /plaie (qui )?ne cicatrise pas/],
    alerts: [{ sev: 'warning', when: function (c) { const r = c.bio('crp'); return (r && r.value > 50) || mt(c, /fievre|surinfect/); }, title: 'Surinfection possible', text: 'Fièvre, douleur croissante, écoulement purulent : évaluer une surinfection avant compression.', key: 'infect' },
      { sev: 'warning', when: function (c) { return c.has('aomi'); }, title: 'Artériopathie : compression à discuter', text: 'AOMI avec IPS < 0,6 : compression contre-indiquée, avis vasculaire.', key: 'aomi' },
      { sev: 'info', when: function (c) { return c.has('dt1') || c.has('dt2'); }, title: 'Diabète et plaie de jambe', text: 'Équilibrer le diabète, rechercher une neuropathie et une artériopathie associées.', key: 'diab' }],
    steps: [step('examens', 'Bilan', 'NFS, glycémie, bilan lipidique, créatinine, albumine, écho-doppler veineux, index de pression systolique au gros orteil. Photos pour le suivi.', ['NFS', 'Glycémie', 'Bilan lipidique', 'Créatininémie', 'Écho-doppler veineux']),
      step('traitement', 'Compression et pansement', 'Compression veineuse 30 à 40 mmHg 24 heures sur 24 après élimination d\'une artériopathie, pansement adapté, suivi toutes les 2 à 4 semaines, antalgie, vaccination antitétanique à jour. Échec à 6 mois : biopsie cutanée et centre de cicatrisation.')] });

  simple({ id: 'hta-maligne', label: 'Hypertension sévère avec atteinte d\'organe', slug: 'hypertension-arterielle-maligne', match: [/hypertension (arterielle )?maligne/, /hta maligne/, /hta (severe|grade 3)/, /urgence hypertensive/],
    alerts: [{ sev: 'danger', when: function (c) { return (c.sbp && c.sbp >= 180) || mt(c, /maligne|encephalopathie|retinopathie|souffrance visc/); }, title: 'Pression artérielle ≥ 180/110', text: 'Grade 3 avec suspicion d\'atteinte d\'organe (rétinopathie, microangiopathie, encéphalopathie, CIVD) : appel du 15 et hospitalisation.', key: 'grade3' }],
    steps: [step('examens', 'Évaluation', 'Interrogatoire, examen neurologique complet, fond d\'œil, créatinine, bandelette urinaire, NFS, ECG.', ['Créatininémie', 'Bandelette urinaire', 'NFS', 'ECG'])] });

  simple({ id: 'sueurs-nocturnes', label: 'Sueurs nocturnes', slug: 'sueurs-nocturnes', match: [/sueurs? nocturnes?/, /transpire la nuit/],
    alerts: [{ sev: 'warning', when: function (c) { return c.has('vih') || c.has('tuberculose') || c.has('cancer') || mt(c, /amaigrissement|fievre|adenopathie|toux/); }, title: 'Signe de malignité ou d\'infection', text: 'Cancer, lymphome, tuberculose et VIH sont à rechercher : bilan sans attendre.', key: 'malin' }],
    steps: [step('examens', 'Bilan', 'NFS, CRP, bilan rénal et hépatique, sérologie VIH, TSH, LDH, radiographie thoracique selon le contexte. Bilan immédiat ou différé de 2 à 4 semaines selon l\'appréciation clinique. Mesures générales : chambre à 19 °C, vêtements légers.', ['NFS', 'CRP', 'Bilan hépatique', 'Créatininémie', 'Sérologie VIH', 'TSH', 'LDH'])] });

  simple({ id: 'ecoulement-mamelonnaire', label: 'Écoulement mamelonnaire', slug: 'ecoulement-mamelonnaire', match: [/ecoulement mamelonnaire/, /ecoulement (du|par le) mamelon/], 
    alerts: [{ sev: 'info', title: 'Le plus souvent bénin', text: 'Écoulement unilatéral : mammographie et échographie mammaire puis gynécologue. Écoulement bilatéral lacté : prolactine, TSH, médicaments (antipsychotiques, métoclopramide).', key: 'bilan' }],
    steps: [step('examens', 'Bilan', 'Écoulement unilatéral : mammographie et échographie mammaire. Bilatéral : prolactine, TSH, β-hCG.', ['Mammographie', 'Échographie mammaire', 'Prolactine', 'TSH'])] });

  simple({ id: 'mastodynie', label: 'Douleurs mammaires', slug: 'syndrome-douloureux-mammaire', match: [/mastodynie/, /douleurs? (du |des )?seins?/, /douleurs? mammaires?/], when: function (c) { return c.female; },
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /boule|nodule|ecoulement|retraction|rougeur|unilateral/); }, title: 'Anomalie associée', text: 'Mammographie et échographie mammaire en cas d\'anomalie clinique.', key: 'anomalie' }],
    steps: [step('conseils', 'Réassurance', 'Aucun bilan si douleurs isolées sans anomalie. Réassurance (pas d\'augmentation du risque de cancer), brassière ample, diclofénac gel en période douloureuse. Douleurs intenses ou atypiques : avis spécialisé.')] });

  simple({ id: 'kyste-pilonidal', label: 'Kyste pilonidal', slug: 'kyste-pilonidal', match: [/kyste pilonidal/, /sinus pilonidal/, /abces (du )?sillon (inter.?)?fessier/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /abces|fievre|infecte|douleur intense/); }, title: 'Abcès pilonidal', text: 'Chirurgie en urgence : incision et drainage.', key: 'abces' }],
    steps: [step('conseils', 'Abstention si asymptomatique', 'Abstention thérapeutique si asymptomatique. Forme chronique invalidante : chirurgie programmée. Correction du surpoids, réduction de la sédentarité, arrêt du tabac.')] });

  simple({ id: 'bursite', label: 'Bursite, hygroma', slug: 'bursite', match: [/bursite/, /hygroma/, /bourse sereuse/],
    alerts: [{ sev: 'danger', when: function (c) { return mt(c, /fievre|plaie|chaud|rouge/) || c.has('immunodepression'); }, title: 'Bursite septique à éliminer', text: 'Fièvre, inflammation locale, plaie ou immunodépression : ponction systématique en urgence au coude et au genou (un tiers de bursites septiques), prise en charge urgente.', key: 'septique' }],
    steps: [step('traitement', 'Bursite microtraumatique', 'Glaçage, antalgie, repos articulaire. Maladie inflammatoire sous-jacente (polyarthrite, goutte) : traitement étiologique.')] });

  simple({ id: 'ejaculation-precoce', label: 'Éjaculation prématurée', slug: 'ejaculation-prematuree', match: [/ejaculation (prematuree|precoce)/], when: function (c) { return c.male; },
    steps: [step('interrogatoire', 'Critères', 'Diagnostic d\'interrogatoire : perte de contrôle, retentissement personnel et sur le couple, délai éjaculatoire inférieur à 2 minutes. Rechercher une dysfonction érectile associée et les traitements déjà essayés.')] });

  simple({ id: 'pneumonie-inhalation', label: 'Pneumonie d\'inhalation', slug: 'pneumonie-inhalation', match: [/pneumonie d.?inhalation/, /fausse route.*(toux|fievre)/, /pneumopathie d.?inhalation/],
    alerts: [{ sev: 'warning', title: 'Scanner thoracique en urgence', text: 'Critères d\'hospitalisation : ceux de la pneumonie (hémodynamique, CRB65) et risque de pyocyanique. Réévaluation à 72 heures, hospitalisation si critères de guérison non obtenus.', key: 'urg' }],
    rx: [{ when: function (c) { return c.adult && mt(c, /pneumonie d.?inhalation|pneumopathie d.?inhalation/) && !c.allergic(/penicill|amoxi|beta.?lactam/).length; },
      label: 'Amoxicilline/acide clavulanique 1 g (pneumonie d\'inhalation)', sub: 'amoxicilline', strength: '1 g', text: '1 g 3 fois par jour pendant 5 jours si stable à J5, avec réévaluation systématique à 72 heures', note: 'Ambulatoire seulement en l\'absence de critère d\'hospitalisation.' }] });

  simple({ id: 'erythrasma', label: 'Érythrasma', slug: 'erythrasma', match: [/erythrasma/, /plaques? (brunes?|roses?) (des )?plis/],
    steps: [step('examens', 'Lampe de Wood', 'Fluorescence rouge corail à la lampe de Wood. Distinguer d\'un intertrigo mycosique.')],
    rx: [{ when: function (c) { return mt(c, /erythrasma/) && !c.allergic(/imidazol|clotrimazole/).length; }, label: 'Clotrimazole 1 % crème (érythrasma)', sub: 'clotrimazole', strength: '1 %', text: '1 application 2 fois par jour pendant 14 jours, avec lavage et séchage minutieux des plis', note: 'Selon la fiche.' }] });

  simple({ id: 'lucite', label: 'Lucite estivale', slug: 'lucite', match: [/lucite/, /allergie au soleil/, /eruption (apres|au) soleil/, /photodermatose/],
    steps: [step('conseils', 'Photoprotection', 'Crème solaire SPF 50+ à fort indice UVA, vêtements couvrants, exposition progressive, éviter les heures les plus irradiantes. Guérison en 3 semaines, antihistaminiques pour le prurit. Avis dermatologique si forme sévère ou atypique.')],
    alerts: [{ sev: 'info', when: function (c) { return c.takes('antibiotique') || c.takes('amiodarone') || c.takes('ains'); }, title: 'Médicament photosensibilisant', text: 'Rechercher une phototoxicité médicamenteuse (cyclines, fluoroquinolones, amiodarone, AINS).', key: 'photo' }] });

  return C;
});
