/*
 * Fiches de la bibliothèque transformées en conduites à tenir : gynécologie, vasculaire, digestif, ORL, urgences, divers.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDivers3) return C;
  C._fichesDivers3 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };

  function simple(o) {
    C.fiche({ id: o.id, label: o.label, lib: R + o.slug, match: o.match, when: o.when, alerts: o.alerts || [], steps: o.steps || [], rx: o.rx || [] });
  }
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };

  /* ---------- Gynécologie ---------- */
  simple({ id: 'ivg', label: 'Interruption volontaire de grossesse', slug: 'interruption-volontaire-grossesse',
    match: [/\bivg\b/, /interruption volontaire/, /avortement/, /ne veut pas poursuivre la grossesse/],
    when: function (c) { return c.female; },
    alerts: [{ sev: 'info', title: 'Délai de recours', text: 'IVG autorisée jusqu\'à 16 SA, en ville jusqu\'à 9 SA (médicamenteuse). Rendez-vous dans les 5 jours suivant l\'appel. Pas de délai de réflexion obligatoire. Mineure : accompagnement par un adulte référent de son choix, gratuité et confidentialité.', key: 'delai' }],
    steps: [
      step('examens', 'Bilan avant IVG', 'Calcul du terme, examen gynécologique, groupe sanguin ABO-Rhésus, échographie pelvienne.', ['Groupe sanguin', 'Échographie pelvienne', 'β-hCG']),
      step('traitement', 'IVG médicamenteuse', 'Jusqu\'à 7 SA : mifépristone 600 mg (ou 200 mg) par voie orale, puis à 24-48 h misoprostol 400 µg. De 7 à 9 SA : mifépristone 200 mg puis misoprostol 800 µg par voie transmuqueuse. Visite de contrôle à 2 semaines. Au-delà : IVG instrumentale.'),
      step('conseils', 'Contraception', 'Aborder la contraception future, prescrite en avance si possible. Comprendre l\'échec de la contraception actuelle, éducation à la contraception d\'urgence.'),
    ] });

  simple({ id: 'infections-genitales', label: 'Urétrite, cervicite, vaginite', slug: 'uretrite-vaginite',
    match: [/uretrite/, /cervicite/, /vaginite/, /vaginose/, /leucorrhees?/, /ecoulement (uretral|urethral|vaginal)/, /pertes vaginales/],
    alerts: [{ sev: 'info', title: 'IST à rechercher', text: 'Dépistage des autres IST, du partenaire et évaluation de la santé sexuelle.', key: 'ist' }],
    steps: [step('examens', 'Prélèvements avant antibiotique', 'PCR gonocoque et Chlamydia, prélèvement vaginal avant toute antibiothérapie.', ['PCR gonocoque et Chlamydia', 'Prélèvement vaginal'])],
    rx: [
      { when: function (c) { return c.female && c.adult && mt(c, /vaginose|vaginite|leucorrhees?|pertes vaginales/) && !mt(c, /uretrite|cervicite/) && !c.allergic(/metronidazole|imidazol/).length; },
        label: 'Métronidazole 500 mg (vaginose, vaginite)', sub: 'metronidazole', strength: '500 mg', text: '1 comprimé 2 fois par jour pendant 7 jours, après prélèvement vaginal',
        note: function (c) { return 'Pas d\'alcool pendant le traitement' + (c.pregnant ? '. Grossesse : avis obstétrical' : '') + '. Traiter le partenaire en cas de Trichomonas.'; } },
      { when: function (c) { return c.female && c.adult && mt(c, /uretrite|cervicite/) && !c.allergic(/cephalosporine|ceftriaxone|penicill|beta.?lactam/).length; },
        label: 'Ceftriaxone 1 g IM (urétrite, cervicite)', sub: 'ceftriaxone', strength: '1 g', text: '1 g en injection intramusculaire, dose unique', note: 'Associer doxycycline 100 mg 2 fois par jour pendant 7 jours, consultation à J7 (J3 si échec).' },
      { when: function (c) { return c.female && c.adult && mt(c, /uretrite|cervicite/) && !c.pregnant && !c.allergic(/cycline/).length; },
        label: 'Doxycycline 100 mg (urétrite, cervicite)', sub: 'doxycycline', strength: '100 mg', text: '1 comprimé 2 fois par jour pendant 7 jours', note: 'Photosensibilisation, prise au milieu d\'un repas, à distance des pansements gastriques.' },
    ] });

  simple({ id: 'bartholinite', label: 'Bartholinite', slug: 'bartholinite', match: [/bartholin/], when: function (c) { return c.female; },
    alerts: [{ sev: 'warning', title: 'Abcès de la glande de Bartholin', text: 'Urgence chirurgicale : drainage. Antibiothérapie non indiquée dans la plupart des cas. Rechercher un risque d\'IST. Récidive fréquente, exérèse à discuter.', key: 'drain' }] });

  /* ---------- Vasculaire, cardio ---------- */
  simple({ id: 'tvs', label: 'Thrombose veineuse superficielle', slug: 'thrombose-veineuse-superficielle',
    match: [/thrombose veineuse superficielle/, /\btvs\b/, /phlebite superficielle/, /cordon (veineux )?(rouge|douloureux)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.female && (c.takes('contraceptif') || c.takes('thm')); }, title: 'Œstrogènes à arrêter', text: 'Une TVS contre-indique les œstrogènes (contraception, THM) : arrêt définitif.', key: 'estro' },
      { sev: 'warning', title: 'Écho-doppler veineux', text: 'Toujours un écho-doppler veineux pour éliminer une TVP associée et mesurer la longueur et la distance à la jonction.', key: 'doppler' },
    ],
    steps: [step('traitement', 'Selon taille et localisation', 'Moins de 5 cm : contention seule. Plus de 5 cm à plus de 3 cm de la jonction saphéno-fémorale : fondaparinux 2,5 mg par jour pendant 45 jours. À moins de 3 cm de la jonction : anticoagulation curative au moins 3 mois.', ['Écho-doppler veineux'])] });

  simple({ id: 'hypotension-orthostatique', label: 'Hypotension orthostatique', slug: 'hypotension-orthostatique',
    match: [/hypotension orthostatique/, /malaise (au|en) (lever|se levant)/, /vertiges? (au|en) (lever|se levant)/],
    alerts: [{ sev: 'warning', when: function (c) { return (c.takes('iec') || c.takes('ara2') || c.takes('bbloquant') || c.takes('icalcique')) || c.takes('alphabloquant') || c.takes('diuretique-anse') || c.takes('thiazidique') || c.takes('antipsychotique'); }, title: 'Traitement à risque', text: 'Antihypertenseur, alpha-bloquant, diurétique ou psychotrope : substituer ou adapter le traitement.', key: 'iatro' }],
    steps: [step('examens', 'Mesure couché-debout', 'Baisse d\'au moins 20 mmHg de systolique ou 10 de diastolique à 1 et 3 minutes après le lever (après 5 minutes de repos).'), step('conseils', 'Prise en charge', 'Éducation, substitution du traitement à risque, contention veineuse, mesures hygiéno-diététiques.')] });

  simple({ id: 'raynaud', label: 'Phénomène de Raynaud', slug: 'phenomene-raynaud', match: [/raynaud/, /doigts blancs/, /doigts qui blanchissent/],
    alerts: [{ sev: 'warning', when: function (c) { return c.years >= 40 || mt(c, /pouce|ulcere|pulpe/); }, title: 'Signe d\'alerte', text: 'Début tardif (après 40 ans), atteinte des pouces, ulcérations : maladie de système à rechercher, avis de l\'interniste.', key: 'alerte' }],
    steps: [step('examens', 'Bilan systématique', 'Anticorps antinucléaires et capillaroscopie. Mesures d\'hygiène (protection du froid, arrêt du tabac), nifédipine LP si crises invalidantes.', ['Anticorps antinucléaires', 'Capillaroscopie'])] });

  simple({ id: 'pericardite', label: 'Péricardite aiguë', slug: 'pericardite-aigue', match: [/pericardite/, /douleur thoracique.*(decubitus|inspiration)/],
    alerts: [{ sev: 'danger', title: 'Douleur thoracique : bilan en urgence', text: 'Éliminer syndrome coronarien aigu, myocardite et embolie pulmonaire. Traitement : aspirine 1 g 3 fois par jour 1 à 2 semaines et colchicine 3 à 6 mois, repos d\'un mois. Contrôle à J7 avec CRP, cardiologue à 1 mois.', key: 'urg' }],
    steps: [step('examens', 'Bilan', 'ECG, troponine, CRP, radiographie thoracique, échocardiographie.', ['ECG', 'Troponine', 'CRP', 'Échocardiographie'])] });

  /* ---------- Urgences ---------- */
  simple({ id: 'meningite', label: 'Méningite', slug: 'meningite', match: [/meningite/, /raideur de (la )?nuque/, /purpura/],
    alerts: [{ sev: 'danger', title: 'Urgence vitale', text: 'Purpura fulminans : appel immédiat du SAMU et ceftriaxone 1 g IM (50 mg/kg chez l\'enfant, maximum 1 g). Transport immédiat si délai du SAMU supérieur à 20 minutes. Méningocoque : antibioprophylaxie des contacts, signalement obligatoire.', key: 'urg' }] });

  simple({ id: 'pneumothorax', label: 'Pneumothorax', slug: 'pneumothorax', match: [/pneumothorax/, /douleur (laterothoracique|pleurale) brutale/],
    alerts: [{ sev: 'danger', title: 'Suspicion de pneumothorax', text: 'Douleur latéro-thoracique brutale avec dyspnée : radiographie thoracique debout aux urgences. Signes de gravité (hypotension, détresse respiratoire) : SAMU.', key: 'urg' }] });

  simple({ id: 'morsure', label: 'Morsure', slug: 'morsure', match: [/morsure/, /mordu/],
    alerts: [{ sev: 'warning', title: 'Tétanos et rage', text: 'Vérifier la vaccination antitétanique et le risque de rage (animal inconnu, étranger). Lavage abondant à l\'eau et au savon, antisepsie.', key: 'tetanos' }],
    steps: [step('examens', 'Évaluation de la plaie', 'Profondeur, délabrement, localisation (main, face, articulation, tendon), terrain. Urgences si suture, plaie grave, immunothérapie antitétanique ou antivenin nécessaire.')],
    rx: [
      { when: function (c) { return mt(c, /morsure|mordu/) && !c.allergic(/penicill|amoxi|beta.?lactam/).length && (c.has('immunodepression') || c.has('asplenie') || c.has('dt1') || c.has('dt2') || c.has('ethylisme') || mt(c, /main|face|articul|profond|delabr|tendon|erysipele|suture/)); },
        label: 'Amoxicilline/acide clavulanique (morsure)', sub: 'amoxicilline', strength: '1 g',
        text: function (c) { return kg(c) && kg(c) < 40 ? '80 mg/kg/j d\'amoxicilline en 2 à 3 prises pendant 7 jours' : '1 g d\'amoxicilline avec acide clavulanique 3 fois par jour pendant 7 jours'; },
        note: 'Indiquée selon la fiche en cas de comorbidité, plaie profonde, main, face, articulation ou suture.' },
    ] });

  /* ---------- Digestif, ORL ---------- */
  simple({ id: 'sinusite-chronique', label: 'Rhinosinusite chronique', slug: 'sinusite-chronique', match: [/sinusite chronique/, /rhinosinusite chronique/, /nez bouche (depuis|chronique)/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /unilateral|sanglant|epistaxis|douleur severe/); }, title: 'Signe d\'alarme', text: 'Symptômes unilatéraux ou sévères : avis ORL urgent et scanner des sinus sans injection.', key: 'alarme' }],
    steps: [step('traitement', 'Traitement médical', 'Irrigations nasales au sérum salé et corticoïde local quotidien (fluticasone, mométasone). Pas d\'antibiotique d\'emblée. Rechercher un asthme (associé dans 25 % des cas).')],
    rx: [{ when: function (c) { return c.adult && mt(c, /sinusite chronique|rhinosinusite chronique|nez bouche/); }, label: 'Corticoïde nasal (mométasone ou fluticasone)', sub: 'mometasone', strength: '50 µg/pulvérisation', text: '2 pulvérisations par narine 1 fois par jour, au long cours, avec lavages nasaux au sérum salé', note: 'Réévaluer à 8 à 12 semaines, avis ORL en cas d\'échec.' }] });

  simple({ id: 'diarrhee-chronique', label: 'Diarrhée chronique', slug: 'diarrhee-chronique', match: [/diarrhee chronique/, /selles molles (depuis|chroniques)/],
    alerts: [{ sev: 'warning', when: function (c) { return c.years >= 50 || mt(c, /sang|rectorragie|melena|amaigrissement|alteration/); }, title: 'Signe d\'alarme de la diarrhée chronique', text: 'Après 50 ans, altération de l\'état général, rectorragies, méléna ou modification récente du transit : coloscopie et avis gastro-entérologique.', key: 'alarme' }],
    steps: [step('examens', 'Bilan de première intention', 'NFS, CRP, ferritine, TSH, glycémie, sérologie cœliaque (IgA anti-transglutaminase), coproculture et parasitologie des selles selon le contexte.', ['NFS', 'CRP', 'Ferritinémie', 'TSH', 'IgA anti-transglutaminase'])] });

  simple({ id: 'ictere', label: 'Ictère', slug: 'ictere', match: [/ictere/, /jaunisse/, /yeux jaunes/],
    alerts: [],
    steps: [step('examens', 'Bilan de l\'ictère', 'NFS, bilirubine totale et conjuguée, ASAT, ALAT, GGT, PAL. Ictère à bilirubine conjuguée : échographie abdominale en premier. Non conjuguée isolée : syndrome de Gilbert, bénin.', ['NFS', 'Bilirubine totale et conjuguée', 'ASAT', 'ALAT', 'GGT', 'PAL'])] });

  simple({ id: 'dysphagie', label: 'Dysphagie', slug: 'dysphagie', match: [/dysphagie/, /difficulte a avaler/, /fausses? routes?/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /fausse route|dyspnee|amaigrissement|melena/); }, title: 'Signe de gravité', text: 'Fausses routes, dyspnée, amaigrissement ou méléna : prise en charge rapide, risque de pneumopathie et de dénutrition.', key: 'grave' }],
    steps: [step('examens', 'Endoscopie', 'Hors cause banale (angine, herpès), endoscopie œso-gastro-duodénale avec biopsies systématique.', ['Endoscopie œso-gastro-duodénale'])] });

  simple({ id: 'dysphonie', label: 'Dysphonie', slug: 'dysphonie', match: [/dysphonie/, /voix (enrouee|rauque|cassee)/, /enrouement/],
    alerts: [{ sev: 'warning', when: function (c) { return c.smoker || mt(c, /un mois|1 mois|depuis (plus de )?(4|quatre) semaines|dysphagie|dyspnee|stridor|chirurgie/); }, title: 'Avis ORL pour laryngoscopie', text: 'Persistance à 1 mois (ou avant si tabagisme, signe de gravité, profession vocale) : laryngoscopie. Aucun traitement à l\'aveugle.', key: 'orl' }],
    steps: [] });

  /* ---------- Métabolisme ---------- */
  simple({ id: 'hyperuricemie', label: 'Hyperuricémie asymptomatique', slug: 'hyperuricemie', match: [/hyperuricemie/, /acide urique (eleve|haut)/, /uricemie elevee/],
    alerts: [{ sev: 'info', title: 'Pas de traitement hypouricémiant systématique', text: 'Marqueur de risque cardiovasculaire : prise en charge diététique (arrêt de l\'alcool, bières, sodas, tabac, régime méditerranéen), substitution des médicaments hyperuricémiants, bilan cardiovasculaire.', key: 'asympto' }],
    steps: [step('examens', 'Bilan associé', 'NFS, bilan hépatique, lipidique, phosphocalcique, créatinine.', ['NFS', 'Bilan hépatique', 'Bilan lipidique', 'Créatininémie'])] });

  simple({ id: 'melanome', label: 'Mélanome, prévention solaire', slug: 'melanome', match: [/melanome/, /grain de beaute (qui change|suspect)/, /naevus (suspect|atypique)/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /change|suspect|asymetri|saign|evolution|atypique/); }, title: 'Lésion pigmentée suspecte', text: 'Règle ABCDE : avis dermatologique rapide pour exérèse et anatomopathologie.', key: 'abcde' }],
    steps: [step('conseils', 'Prévention', 'Pas d\'exposition aux UV avant 3 ans, pas de soleil de 12 à 16 heures, vêtements couvrants, crème SPF 50 renouvelée toutes les 2 heures. Sujet à risque : auto-examen tous les 3 mois et dermatologue chaque année.')] });

  return C;
});
