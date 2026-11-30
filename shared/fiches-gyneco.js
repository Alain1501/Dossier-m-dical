/*
 * Fiches de la bibliothèque transformées en conduites à tenir : gynécologie, contraception, grossesse.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesGyneco) return C;
  C._fichesGyneco = true;
  const R = 'recommandations/';

  function estroCI(c) {
    const r = [];
    if (c.has('hta')) r.push('hypertension');
    if (c.has('coronaropathie') || c.has('avc') || c.has('thrombose')) r.push('antécédent cardiovasculaire ou thrombo-embolique');
    if (c.has('migraine')) r.push('migraine (vérifier l\'aura)');
    if (c.has('cancer-sein')) r.push('cancer du sein');
    if (c.has('dyslipidemie')) r.push('dyslipidémie');
    if (c.has('dt1')) r.push('diabète de type 1');
    if (c.family['coronaropathie-precoce']) r.push('antécédent familial d\'infarctus ou AVC précoce');
    if (c.family['thrombose']) r.push('antécédent familial de thrombose');
    return r;
  }

  /* ================== MÉNOPAUSE ================== */
  C.fiche({
    id: 'menopause', label: 'Ménopause, bouffées de chaleur', lib: R + 'menopause',
    match: [/menopause/, /bouffees? de chaleur/, /sofocation/, /sécheresse vaginale/, /secheresse vaginale/, /thm\b/, /climaterique/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('cancer-sein') || c.has('coronaropathie') || c.has('avc') || c.has('demence') || c.has('thrombose'); }, title: 'Traitement hormonal de la ménopause contre-indiqué', text: 'Antécédent de cancer du sein, d\'infarctus, d\'AVC, de thrombose ou de démence : privilégier les traitements non hormonaux.', key: 'ci' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Retentissement des symptômes', key: 'q', text: 'Bouffées de chaleur, sueurs nocturnes, troubles du sommeil et de l\'humeur, sécheresse vaginale, douleurs articulaires. Rechercher les contre-indications au traitement hormonal.' },
      { phase: 'examens', title: 'Pas de bilan hormonal systématique', key: 'bilan', text: 'Le diagnostic est clinique après 45 ans. Mammographie à jour selon le dépistage, évaluation du risque cardiovasculaire et ostéoporotique.', exam: ['Mammographie de dépistage si à jour inutile à refaire'] },
      { phase: 'traitement', title: 'Traitement hormonal si symptômes gênants et sans contre-indication', key: 'thm', text: function (c) { return c.has('cancer-sein') || c.has('coronaropathie') || c.has('avc') || c.has('demence') || c.has('thrombose') ? 'Contre-indiqué chez cette patiente : traitement non hormonal (IRS ou IRSNA, gabapentine) ou avis spécialisé.' : 'Estradiol par voie transcutanée (patch 25-37,5 µg/j ou gel 0,5 mg/j) associé à la progestérone micronisée orale 200 mg au coucher si l\'utérus est conservé. À la dose minimale efficace, réévaluation annuelle.'; } },
      { phase: 'suivi', title: 'Réévaluation annuelle', key: 'suivi', text: 'Réévaluer l\'indication, tolérance, tension artérielle, dépistage du cancer du sein.' },
    ],
    rx: [
      { when: function (c) { return c.female && (c.menopause || c.years >= 45) && !c.has('cancer-sein') && !c.has('coronaropathie') && !c.has('avc') && !c.has('demence') && !c.has('thrombose') && !c.takes('thm') && /menopause|bouffee|chaleur|climater/.test(c.motifText || ''); },
        label: 'Estradiol gel 0,5 mg/j (transcutané)', kind: 'free', text: '1 dose par jour sur la peau',
        note: 'Traitement hormonal de la ménopause, voie transcutanée. Si utérus conservé : ajouter progestérone micronisée 200 mg au coucher. Dose minimale efficace.' },
      { when: function (c) { return c.female && (c.menopause || c.years >= 45) && (c.has('cancer-sein') || c.has('coronaropathie') || c.has('avc') || c.has('thrombose')) && /menopause|bouffee|chaleur|climater/.test(c.motifText || ''); },
        label: 'Alternative non hormonale (IRS ou IRSNA)', kind: 'free', text: 'Venlafaxine ou paroxétine selon le terrain (attention à la paroxétine sous tamoxifène)',
        note: 'Traitement hormonal contre-indiqué : alternative non hormonale ; gabapentine possible.' },
    ],
  });

  /* ================== CONTRACEPTION ================== */
  C.fiche({
    id: 'contraception', label: 'Contraception', lib: R + 'contraception',
    match: [/contraception$/, /contraception\b(?!.*urgence)/, /pilule/, /sterilet/, /diu\b/, /implant contraceptif/, /anneau vaginal/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.female && c.childbearing && c.takes('contraceptif') && estroCI(c).length > 0; }, title: 'Contraception œstroprogestative à réévaluer', text: function (c) { return 'Contre-indication possible aux œstrogènes : ' + estroCI(c).join(', ') + '.'; }, key: 'ci' },
      { sev: 'warning', when: function (c) { return c.female && c.takes('contraceptif') && c.smoker && c.years >= 35; }, title: 'Tabac et âge ≥ 35 ans sous œstroprogestatif', text: 'Cumul de facteurs de risque : préférer un progestatif seul, un stérilet ou un implant.', key: 'tabac' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Recherche des contre-indications aux œstrogènes', key: 'ci', text: function (c) { const l = estroCI(c); return 'Antécédents familiaux d\'accident cardiovasculaire ou thrombo-embolique précoce, hypertension, dyslipidémie non contrôlée, diabète de type 1 > 20 ans, migraine avec aura, thrombophilie, cancer du sein.' + (l.length ? ' Dans le dossier : ' + l.join(', ') + '.' : ''); } },
      { phase: 'conseils', title: 'Contraception d\'urgence et oubli de pilule', key: 'urg', text: 'Informer sur la contraception d\'urgence, sur la conduite en cas d\'oubli de pilule et sur la surveillance des troubles de l\'humeur. Le préservatif seul protège des infections sexuellement transmissibles.' },
      { phase: 'traitement', title: 'Choix de la méthode', key: 'choix', text: function (c) { return estroCI(c).length ? 'Contre-indication aux œstrogènes : pilule progestative, stérilet hormonal (lévonorgestrel) ou au cuivre, implant (18-40 ans).' : 'Très efficaces de première intention : œstroprogestatif, stérilet, implant. Avec plus d\'un facteur parmi âge ≥ 35 ans, surpoids, tabac > 15 cig/j, diabète de type 2, migraine sans aura : éviter les œstrogènes.'; } },
      { phase: 'suivi', title: 'Consultation annuelle', key: 'suivi', text: 'Gratuite avant 26 ans. Démarrage le 1er jour des règles, ou à tout moment après exclusion d\'une grossesse avec préservatif 7 jours.' },
    ],
    rx: [
      { when: function (c) { return c.female && c.childbearing && !c.pregnant && !c.takes('contraceptif') && /contraception|pilule|sterilet/.test(c.motifText || '') && estroCI(c).length > 0; },
        label: 'Lévonorgestrel 1,5 mg en continu (pilule progestative) ou stérilet', kind: 'free', text: 'Pilule progestative à prise quotidienne continue, ou stérilet au cuivre ou au lévonorgestrel',
        note: function (c) { return 'Œstrogènes déconseillés : ' + estroCI(c).join(', ') + '. Progestatif seul, stérilet ou implant.'; } },
    ],
  });

  /* ================== CONTRACEPTION D'URGENCE ================== */
  C.fiche({
    id: 'contraception-urgence', label: 'Contraception d\'urgence, rapport non protégé', lib: R + 'contraception-urgence',
    match: [/contraception d.?urgence/, /pilule du lendemain/, /rapport non protege/, /oubli de pilule/, /preservatif (qui a )?craque/, /j.?ai oublie ma pilule/],
    alerts: [
      { sev: 'info', when: function (c) { return c.female && c.childbearing && c.takes('contraceptif') && /oubli|pilule/.test(c.motifText || ''); }, title: 'Oubli de pilule', text: 'Rechercher le délai de l\'oubli et la période du cycle : contraception d\'urgence si rapport non protégé dans les 7 jours qui suivent.', key: 'oubli' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Délai depuis le rapport', key: 'delai', text: 'Dernières règles, méthode contraceptive en cours, heure du rapport, grossesse possible.' },
      { phase: 'traitement', title: 'Choix selon le délai', key: 'choix', text: 'Lévonorgestrel 1,5 mg en prise unique jusqu\'à 3 jours (72 h). Ulipristal 30 mg jusqu\'à 5 jours. Stérilet au cuivre jusqu\'à 5 jours, le plus efficace.' },
      { phase: 'conseils', title: 'Suite', key: 'suite', text: 'Test de grossesse 3 semaines plus tard si les règles sont en retard, préservatif jusqu\'à la prochaine contraception, dépistage des infections sexuellement transmissibles si besoin. Pas de poursuite possible sans contraception régulière.' },
    ],
    rx: [
      { when: function (c) { return c.female && c.childbearing && !c.pregnant && /contraception d.?urgence|pilule du lendemain|rapport non protege|preservatif/.test(c.motifText || ''); },
        label: 'Lévonorgestrel 1,5 mg (contraception d\'urgence)', sub: 'levonorgestrel', strength: '1,5 mg', posoInput: '1 comprimé en prise unique', text: '1 comprimé en prise unique, le plus tôt possible, dans les 72 h',
        note: 'Au-delà de 72 h et jusqu\'à 5 jours : ulipristal 30 mg ou stérilet au cuivre. Gratuit en pharmacie sans ordonnance.' },
    ],
  });

  /* ================== MÉNORRAGIES ================== */
  C.fiche({
    id: 'menorragies', label: 'Règles abondantes, ménorragies', lib: R + 'menorragies',
    match: [/menorragie/, /regles abondantes/, /regles hemorragiques/, /saignements? abondants?/, /metrorragie/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('avk') || c.takes('aod'); }, title: 'Anticoagulant', text: 'Saignements gynécologiques sous anticoagulant : évaluer la balance bénéfice-risque.', key: 'ac' },
      { sev: 'info', when: function (c) { return c.has('thrombose') || c.has('coronaropathie') || c.has('avc'); }, title: 'Acide tranexamique déconseillé', text: 'Antécédent thrombo-embolique ou cardiovasculaire : éviter l\'acide tranexamique.', key: 'tranex' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Retentissement et cause', key: 'q', text: 'Durée et abondance, caillots, fatigue. Chez la femme ménopausée, tout saignement impose un avis gynécologique.' },
      { phase: 'examens', title: 'Bilan', key: 'bilan', bio: { code: 'ferritine', months: 6, label: 'Ferritine' }, text: 'NFS, ferritine, βhCG, échographie pelvienne ; hémostase si contexte familial ou précoce.', exam: ['NFS', 'Ferritine', 'βhCG', 'Échographie pelvienne'] },
      { phase: 'traitement', title: 'Traitement symptomatique', key: 'ttt', text: 'Stérilet au lévonorgestrel 52 mg en première intention. À défaut ou en attente : acide tranexamique pendant les règles, AINS, contraception œstroprogestative ou progestative. Supplémenter le fer en cas de carence (voir fiche anémie).' },
    ],
    rx: [
      { when: function (c) { return c.female && c.childbearing && !c.pregnant && !c.has('thrombose') && !c.has('coronaropathie') && !c.has('avc') && !c.takes('avk') && !c.takes('aod') && /menorragie|regles abondantes|saignements? abondants?|hemorragiques/.test(c.motifText || ''); },
        label: 'Acide tranexamique 500 mg', sub: 'acide tranexamique', strength: '500 mg', posoInput: '2 cp x 3/j pendant les règles', text: '4 à 8 comprimés par jour en 2-3 prises pendant les règles, au maximum 4 jours',
        note: 'Antifibrinolytique non hormonal. Contre-indiqué en cas d\'antécédent de thrombose. Stérilet au lévonorgestrel 52 mg si traitement au long cours.' },
    ],
  });

  /* ================== SYNDROME PRÉMENSTRUEL ================== */
  C.fiche({
    id: 'spm', label: 'Syndrome prémenstruel', lib: R + 'syndrome-premenstruel',
    match: [/syndrome premenstruel/, /spm\b/, /tension mammaire/, /irritabilite cyclique/, /dysphorie premenstruelle/],
    alerts: [],
    steps: [
      { phase: 'interrogatoire', title: 'Calendrier symptomatique sur 2 cycles', key: 'cal', text: 'Symptômes en phase lutéale disparaissant après les règles ; rechercher dépression, anxiété ou trouble dysphorique.' },
      { phase: 'traitement', title: 'Mesures générales puis traitement', key: 'ttt', text: 'Activité physique, calcium 1 g/j, gattilier. Forme sévère : sertraline 50 mg de J15 à J28 ou en continu, ou contraception œstroprogestative en continu.' },
    ],
    rx: [
      { when: function (c) { return c.female && c.childbearing && !c.pregnant && /premenstruel|spm|dysphorie/.test(c.motifText || '') && !c.takes('isrs'); },
        label: 'Sertraline 50 mg (forme sévère, phase lutéale)', sub: 'sertraline', strength: '50 mg', posoInput: '1 cp/j de J15 à J28', text: '1 comprimé par jour du 15e jour du cycle aux règles',
        note: 'Réservé aux formes sévères après échec des mesures générales (calcium 1 g/j, activité physique).' },
    ],
  });

  /* ================== VOMISSEMENTS DE GROSSESSE ================== */
  C.fiche({
    id: 'hyperemese', label: 'Nausées et vomissements de grossesse', lib: R + 'vomissements-grossesse-hyperemese-gravidique',
    match: [/vomissements? de grossesse/, /hyperemese/, /nausees? (de la )?grossesse/, /vomissements? gravidiques?/, /nausees? gravidiques?/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.pregnant && (c.bio('k') != null && c.bio('k') < 3 || c.bio('na') != null && c.bio('na') < 120); }, title: 'Hyperémèse avec trouble ionique', text: 'Kaliémie < 3 mmol/L ou natrémie < 120 mmol/L : hospitalisation.', key: 'ionique' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Gravité', key: 'grav', text: 'Perte de poids > 5 %, déshydratation, cétonurie, impossibilité de s\'alimenter. Hospitalisation si critères de gravité, troubles ioniques (K < 3, Na < 120), créatinine > 100 µmol/L ou échec du traitement ambulatoire.' },
      { phase: 'examens', title: 'Bilan en cas de vomissements sévères', key: 'bilan', text: 'Ionogramme, créatinine, bandelette urinaire (cétonurie), échographie (grossesse gémellaire ou môle).', exam: ['Ionogramme sanguin', 'Créatininémie', 'Bandelette urinaire'] },
      { phase: 'traitement', title: 'Traitement progressif', key: 'ttt', text: 'Fractionner les repas, gingembre. Doxylamine/pyridoxine 10/10 mg (2 gélules au coucher, jusqu\'à 4/j), dimenhydrinate 50 mg, métoclopramide en deuxième intention.' },
    ],
    rx: [
      { when: function (c) { return c.pregnant && /vomissements?|nausees?|hyperemese/.test(c.motifText || ''); },
        label: 'Doxylamine/pyridoxine 10 mg/10 mg', kind: 'free', text: '2 gélules au coucher, à adapter jusqu\'à 4 par jour selon les symptômes',
        note: 'Première intention. Deuxième intention : dimenhydrinate 50 mg puis métoclopramide. Vérifier ionogramme et poids.' },
    ],
  });

  /* ================== GROSSESSE ================== */
  C.fiche({
    id: 'grossesse', label: 'Suivi de grossesse', lib: R + 'grossesse',
    match: [/grossesse/, /enceinte/, /suivi de grossesse/, /test de grossesse/, /retard de regles/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.pregnant && c.smoker; }, title: 'Tabac pendant la grossesse', text: 'Aide à l\'arrêt à chaque consultation : substituts nicotiniques possibles.', key: 'tabac' },
      { sev: 'warning', when: function (c) { return c.pregnant && (c.takes('iec') || c.takes('ara2') || c.takes('arni') || c.takes('statine') || c.takes('avk') || c.takes('methotrexate') || c.takes('antiepileptique') || c.takes('isglt2')); }, title: 'Médicament à risque pendant la grossesse', text: 'Vérifier chaque médicament sur le CRAT et réévaluer (IEC, ARA2, statine, AVK, méthotrexate, antiépileptique, iSGLT2).', key: 'crat' },
      { sev: 'info', when: function (c) { return c.pregnant && c.has('hypothyroidie'); }, title: 'Hypothyroïdie et grossesse', text: 'Augmenter la lévothyroxine dès le début de la grossesse et contrôler la TSH.', key: 'thyro' },
    ],
    steps: [
      { phase: 'examens', title: 'Éléments de chaque consultation', key: 'consult', text: 'Pression artérielle, poids, bandelette urinaire, toxiques (alcool, tabac), signes de grossesse. ECBU si antécédent, sérologies selon le statut.', exam: ['Bandelette urinaire'] },
      { phase: 'prevention', title: 'Vaccinations de la grossesse', key: 'vacc', text: 'Covid-19 et grippe en saison, coqueluche entre 20 et 36 SA à chaque grossesse, Abrysvo à 32-36 SA de septembre à janvier. Calcium 1 g/j et activité physique 30 min à 1 h, 5 jours par semaine.' },
      { phase: 'examens', title: 'Dépistage du diabète gestationnel', key: 'dg', text: function (c) { const f = []; if (c.years >= 35) f.push('âge ≥ 35 ans'); if (c.bmi && c.bmi >= 25) f.push('surpoids'); if (c.family['diabete']) f.push('antécédent familial de diabète'); return 'Glycémie à jeun au premier trimestre puis HGPO 75 g entre 24 et 28 SA si facteur de risque' + (f.length ? ' (présent : ' + f.join(', ') + ')' : '') + '.'; } },
    ],
  });

  /* ================== DIABÈTE GESTATIONNEL ================== */
  C.fiche({
    id: 'diabete-gestationnel', label: 'Diabète gestationnel', lib: R + 'diabete-gestationnel',
    match: [/diabete gestationnel/, /hgpo/, /hyperglycemie provoquee/],
    alerts: [
      { sev: 'info', when: function (c) { return c.pregnant && c.has('dt2'); }, title: 'Diabète préexistant et grossesse', text: 'Arrêter les médicaments non autorisés pendant la grossesse (iSGLT2, IEC, ARA2, statine) ; passer à l\'insuline si besoin.', key: 'dt2' },
    ],
    steps: [
      { phase: 'examens', title: 'Diagnostic biologique', key: 'dg', text: 'Glycémie à jeun ≥ 0,92 g/L, ou HGPO 75 g : H0 ≥ 0,92, H1 > 1,80, H2 ≥ 1,53 g/L.', exam: ['Glycémie à jeun', 'HGPO 75 g (24-28 SA)'] },
      { phase: 'traitement', title: 'Hygiène de vie et surveillance', key: 'rhd', text: 'Marche ou natation 30 min x 3/semaine, 3 repas et 2-3 collations, 25-35 kcal/kg/j. Autosurveillance : insuline si glycémie à jeun ≥ 0,95 g/L ou ≥ 1,20 g/L à 2 h pendant 7-10 jours.' },
      { phase: 'suivi', title: 'Après l\'accouchement', key: 'post', text: 'Glycémie à la consultation post-natale puis tous les 1 à 3 ans à vie. Terme à 39 SA.' },
    ],
  });

  /* ================== PRÉ-ÉCLAMPSIE ================== */
  C.fiche({
    id: 'pre-eclampsie', label: 'Pré-éclampsie, hypertension de la grossesse', lib: R + 'pre-eclampsie',
    match: [/pre.?eclampsie/, /hypertension (gravidique|de la grossesse)/, /hta (et )?grossesse/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.pregnant && c.sbp != null && c.sbp >= 140; }, title: 'Pression artérielle élevée pendant la grossesse', text: 'Au-delà de 20 SA : bandelette urinaire. PA ≥ 140/90 avec protéinurie ≥ 0,3 g/24 h : pré-éclampsie, urgence. Signes de gravité : appeler le SAMU.', key: 'pe' },
      { sev: 'info', when: function (c) { return c.pregnant && c.hadPast('pre-eclampsie'); }, title: 'Antécédent de pré-éclampsie', text: 'Aspirine faible dose 100-160 mg/j au coucher de 12 à 36 SA (idéalement avant 16 SA).', key: 'asp' },
    ],
    steps: [
      { phase: 'urgence', title: 'Signes de gravité', key: 'grav', text: 'Céphalées, troubles visuels, douleur épigastrique, réflexes vifs, oligurie, convulsions : SAMU.' },
      { phase: 'prevention', title: 'Prévention', key: 'prev', text: 'PA et bandelette urinaire à chaque consultation. Antécédent de pré-éclampsie : aspirine 100-160 mg/j de 12 à 36 SA. Rechercher un syndrome des antiphospholipides si pré-éclampsie précoce ou sévère.' },
    ],
    rx: [
      { when: function (c) { return c.pregnant && (c.hadPast('pre-eclampsie') || /pre.?eclampsie/.test(c.motifText || '')) && !c.takes('antiagregant'); },
        label: 'Aspirine 100 mg (prévention de la pré-éclampsie)', sub: 'acide acetylsalicylique', strength: '100 mg', posoInput: '1 sachet le soir', text: '1 prise de 100 à 160 mg au coucher, de 12 à 36 SA',
        note: 'Antécédent de pré-éclampsie : idéalement avant 16 SA, au plus tard avant 20 SA.' },
    ],
  });

  /* ================== SOPK ================== */
  C.fiche({
    id: 'sopk', label: 'Syndrome des ovaires polykystiques', lib: R + 'syndrome-ovaires-polykystiques-sopk',
    match: [/sopk/, /ovaires polykystiques/, /hirsutisme/, /cycles irreguliers/, /spanioménorrhée/, /spaniomenorrhee/],
    alerts: [
      { sev: 'info', when: function (c) { return c.female && c.has('sopk') && c.bmi && c.bmi >= 25; }, title: 'SOPK et surpoids', text: 'Correction du surpoids, suivi glycémique tous les 1-3 ans, tension annuelle.', key: 'metab' },
    ],
    steps: [
      { phase: 'examens', title: 'Critères de Rotterdam', key: 'rot', text: 'Oligo-anovulation, hyperandrogénie clinique ou biologique, ovaires polykystiques à l\'échographie.', exam: ['Échographie pelvienne endovaginale', 'Testostérone totale et libre', 'HGPO 75 g'] },
      { phase: 'traitement', title: 'Selon le profil', key: 'ttt', text: function (c) { return 'Hirsutisme ou cycles irréguliers : contraception œstroprogestative' + (estroCI(c).length ? ' (contre-indication possible : ' + estroCI(c).join(', ') + ')' : '') + '. Cycles > 90 jours : œstroprogestatif ou progestatif. Hirsutisme ou alopécie : spironolactone. Surpoids et cycles irréguliers : considérer la metformine. Infertilité : prise en charge spécialisée (létrozole).'; } },
    ],
  });

  /* ================== ENDOMÉTRIOSE ================== */
  C.fiche({
    id: 'endometriose', label: 'Endométriose, règles douloureuses', lib: R + 'endometriose',
    match: [/endometriose/, /dysmenorrhee/, /regles douloureuses/, /dyspareunie/, /douleurs? pelviennes? chroniques?/],
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Bilan initial', key: 'bilan', text: 'Examen gynécologique et échographie endo-pelvienne. IRM lombo-pelvienne et avis gynécologique si symptômes profonds, désir de grossesse, échec ou masse ovarienne.', exam: ['Échographie endo-pelvienne'] },
      { phase: 'traitement', title: 'Première intention', key: 'ttt', text: function (c) { return 'Traitement hormonal en continu (œstroprogestatif' + (estroCI(c).length ? ', déconseillé ici : ' + estroCI(c).join(', ') : '') + ' ou stérilet au lévonorgestrel) et antalgie : paracétamol puis ibuprofène ou naproxène en péri-menstruel uniquement. Éviter les AINS au long cours.'; } },
    ],
    rx: [
      { when: function (c) { return c.female && c.childbearing && !c.pregnant && /dysmenorrhee|regles douloureuses|endometriose/.test(c.motifText || '') && !c.takes('ains') && (!c.egfr || c.egfr.value >= 60); },
        label: 'Ibuprofène 400 mg (péri-menstruel)', sub: 'ibuprofene', strength: '400 mg', posoInput: '1 cp x 3/j pendant 3 jours', text: '1 comprimé jusqu\'à 3 fois par jour pendant les règles, au cours d\'un repas',
        note: 'Péri-menstruel uniquement, éviter les AINS au long cours.' },
    ],
  });

  return C;
});
