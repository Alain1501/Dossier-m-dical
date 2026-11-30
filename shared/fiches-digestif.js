/*
 * Fiches de la bibliothèque transformées en conduites à tenir : gastro-entérologie, proctologie, hépatologie.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDigestif) return C;
  C._fichesDigestif = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;
  const alarm = function (c) {
    const out = [];
    if (c.years >= 50) out.push('âge ≥ 50 ans');
    const hb = lab(c, 'hb', 12), fe = lab(c, 'ferr', 12);
    if ((hb && hb.value < (c.female ? 12 : 13)) || (fe && fe.value < 45)) out.push('anémie ou carence en fer au bilan');
    if (c.takes('ains') || c.takes('antiagregant') || c.takes('avk') || c.takes('aod')) out.push('traitement exposant au saignement digestif');
    if (c.family.ccr) out.push('antécédent familial de cancer colorectal');
    return out;
  };

  /* ================== RGO ================== */
  C.fiche({
    id: 'rgo', label: 'Reflux gastro-œsophagien, brûlures d\'estomac', lib: R + 'reflux-gastro-oesophagien',
    match: [/reflux/, /\brgo\b/, /pyrosis/, /brulures? (d.?estomac|epigastr|retrosternal)/, /regurgitation/, /oesophagite/],
    when: function (c) { return !c.child || c.years >= 12; },
    alerts: [
      { sev: 'warning', when: function (c) { return alarm(c).length > 0; }, title: 'Critère d\'orientation vers une fibroscopie', text: function (c) { return alarm(c).join(', ') + '. Fibroscopie si symptômes atypiques isolés, signe d\'alarme (amaigrissement, dysphagie, hémorragie digestive, vomissements répétés), âge ≥ 50 ans, résistance aux IPP ou rechute précoce.'; }, key: 'alarme' },
      { sev: 'info', when: function (c) { return c.takes('ipp'); }, title: 'IPP déjà en cours', text: function (c) { return c.drugName('ipp') + '. Réévaluer l\'indication et la durée (la plupart des cures durent moins de 1 mois ; arrêt brutal : rebond).'; }, key: 'ipp' },
      { sev: 'info', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Mesures hygiéno-diététiques et oméprazole (voire ranitidine).', key: 'gross' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Signes typiques et signes d\'alarme', key: 'q', text: 'Pyrosis, régurgitations. Alarme : amaigrissement, anémie, dysphagie, hémorragie digestive, vomissements répétés. Évoquer des apnées du sommeil devant un reflux nocturne.' },
      { phase: 'conseils', title: 'Mesures hygiéno-diététiques', key: 'mhd', text: 'Tête du lit surélevée de 10 à 15 cm, éviter vêtements serrés et position allongée après les repas, dîner léger 3 heures avant le coucher, limiter graisses et alcool, correction du surpoids, arrêt du tabac, lutte contre la constipation. Aucune liste d\'aliments à éviter ne peut être recommandée.' },
      { phase: 'traitement', title: 'Antiacides puis IPP', key: 'ttt', text: 'Alginate de sodium + bicarbonate, 1 sachet 3 à 4 fois par jour après les repas et au coucher (attention au sodium). IPP à demi-dose en cure courte (rabéprazole 10 mg, ésoméprazole, lansoprazole, pantoprazole) ou oméprazole 20 mg 15 minutes avant le repas pendant 4 semaines (40 mg possible) ; d\'emblée si œsophagite (guérison en 8 semaines). Anti-H2 en cure de 6 à 12 semaines, pas en entretien.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('ipp') && !(c.takes('antiagregant') && /clopidogrel|plavix/.test(C.norm(c.drugName('antiagregant')))); },
        label: 'Oméprazole 20 mg', sub: 'omeprazole', strength: '20 mg', posoInput: '1 x 1/j pendant 4 semaines',
        text: '1 gélule par jour, 15 minutes avant le repas, pendant 4 semaines',
        note: function (c) { const al = alarm(c); return (al.length ? 'Fibroscopie à discuter avant traitement prolongé (' + al.join(', ') + '). ' : '') + 'Cure courte ; augmentation possible à 40 mg. Avec un anticoagulant ou un AINS, l\'IPP protège la muqueuse.'; } },
      { when: function (c) { return c.adult && c.takes('antiagregant') && /clopidogrel|plavix/.test(C.norm(c.drugName('antiagregant'))) && !c.takes('ipp'); },
        label: 'Pantoprazole 20 mg (plutôt qu\'oméprazole sous clopidogrel)', sub: 'pantoprazole', strength: '20 mg', posoInput: '1 x 1/j pendant 4 semaines',
        text: '1 comprimé par jour avant le repas pendant 4 semaines', note: 'L\'oméprazole diminue l\'activation du clopidogrel : préférer le pantoprazole.' },
      { when: function (c) { return c.adult && !c.takes('ipp') && !c.has('hta') && !c.has('ic') && !c.has('irc'); },
        label: 'Alginate de sodium + bicarbonate', kind: 'free', text: '1 sachet 3 à 4 fois par jour après les repas et au coucher',
        note: 'Soulage les symptômes sans cicatrisation. Apports en sodium à surveiller.' },
    ],
  });

  /* ================== CONSTIPATION ================== */
  C.fiche({
    id: 'constipation', label: 'Constipation', lib: R + 'constipation',
    match: [/constipation/, /constipe/, /selles dures/, /transit lent/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('opioide') || c.takes('anticholinergique'); }, title: 'Traitement constipant', text: function (c) { return ['opioide', 'anticholinergique'].filter(function (x) { return c.takes(x); }).map(function (x) { return c.drugName(x); }).join(', ') + '. Adapter les traitements aggravants.'; }, key: 'drug' },
      { sev: 'warning', when: function (c) { return c.years >= 50; }, title: 'Après 50 ans', text: 'Coloscopie si apparition ou modification récente des symptômes, amaigrissement, rectorragies ou anémie.', key: 'colo' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Critères de Rome IV et signes d\'alarme', key: 'q', text: 'Au moins 2 symptômes depuis 6 mois : moins de 3 selles par semaine, selles dures, efforts, évacuation incomplète, blocage ano-rectal, manœuvres digitales. Alarme : altération de l\'état général, rectorragies après 50 ans.' },
      { phase: 'examens', title: 'Bilan de la constipation chronique', key: 'bio', text: 'NFS, CRP, glycémie à jeun, sérologie cœliaque ± TSH, calcémie.', exam: ['NFS', 'CRP', 'Glycémie à jeun', 'IgA totales et IgA anti-transglutaminase', 'TSH'] },
      { phase: 'conseils', title: 'Mesures hygiéno-diététiques', key: 'mhd', text: 'Fibres 25 g/j en augmentant sur 2 semaines, hydratation, eaux riches en magnésium, ne pas se retenir, marchepied, calendrier des selles.' },
      { phase: 'traitement', title: 'Laxatifs de première intention', key: 'lax', text: 'Macrogol (autorisé pendant la grossesse) ou laxatif de lest (ispaghul, autorisé pendant la grossesse). Suppositoire ou lavement si constipation terminale (dyschésie).' },
    ],
    rx: [
      { when: function (c) { return !c.child || c.years >= 12; },
        label: 'Macrogol 4000 (sachet)', kind: 'free', text: '1 à 2 sachets par jour dans un verre d\'eau, à adapter à la consistance des selles', note: 'Première intention, autorisé pendant la grossesse.' },
      { when: function (c) { return !c.child || c.years >= 12; },
        label: 'Ispaghul (psyllium)', kind: 'free', text: '1 sachet 1 à 2 fois par jour avec un grand verre d\'eau, titration progressive', note: 'Laxatif de lest, première intention, autorisé pendant la grossesse. Pas en cas de sténose ou de mégacôlon.' },
    ],
  });

  /* ================== HELICOBACTER PYLORI ================== */
  C.fiche({
    id: 'helicobacter', label: 'Helicobacter pylori, ulcère gastrique', lib: R + 'helicobacter-pylori',
    match: [/helicobacter/, /\bhp\b/, /pylori/, /ulcere (gastrique|duodenal)/, /gastrite/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('ains') && (c.has('ulcere') || c.takes('avk') || c.takes('aod') || c.takes('antiagregant')); }, title: 'AINS et risque ulcéreux', text: 'Arrêt de l\'AINS ; protection par IPP si un traitement exposant est indispensable.', key: 'ains' },
      { sev: 'warning', when: function (c) { return c.takes('statine') || c.takes('avk') || c.takes('colchicine'); }, title: 'Clarithromycine : interactions', text: 'La trithérapie contient de la clarithromycine : statine (suspendre pendant le traitement), AVK (contrôler l\'INR), colchicine (contre-indiquée). Préférer le schéma bismuthé.', key: 'clari' },
      { sev: 'warning', when: function (c) { return c.pregnant || c.breastfeeding; }, title: 'Grossesse ou allaitement', text: 'Différer le traitement de l\'éradication.', key: 'gross' },
    ],
    steps: [
      { phase: 'examens', title: 'Fibroscopie avec biopsies et test de sensibilité à la clarithromycine', key: 'eogd', text: 'Ulcère, dyspepsie, IPP ≥ 3 ans ou AINS prolongés, antécédent familial de cancer gastrique, anémie ferriprive ou carence en B12 non expliquée, PTI, lymphome du MALT, chirurgie bariatrique. Test respiratoire à l\'urée marquée chez le moins de 45 ans asymptomatique avec antécédent familial (EOGD si positif). Arrêter l\'IPP 2 semaines et l\'antibiotique 4 semaines avant un test.', exam: ['Fibroscopie œso-gastro-duodénale avec biopsies', 'PCR Helicobacter pylori et résistance à la clarithromycine'] },
      { phase: 'traitement', title: 'Antibiothérapie guidée par la sensibilité à la clarithromycine', key: 'ttt', text: 'Souche sensible : trithérapie 14 jours (amoxicilline, clarithromycine 500 mg matin et soir, rabéprazole 20 mg ou ésoméprazole 40 mg matin et soir). Résistance : quadrithérapie bismuthée 10 jours (Pylera 3 gélules 4 fois par jour + oméprazole 20 mg matin et soir). Contre-indication au bismuth et souche sensible à la lévofloxacine : amoxicilline + lévofloxacine 500 mg × 2/j + IPP 14 jours.' },
      { phase: 'suivi', title: 'Contrôle d\'éradication', key: 'ctl', text: 'Tout traitement antibiotique doit être suivi d\'un contrôle d\'éradication (test respiratoire ou antigène fécal, 4 semaines après la fin de l\'antibiotique, 2 semaines après l\'arrêt de l\'IPP).' },
    ],
    rx: [
      { when: function (c) { const pen = c.allergic(/penicill|amoxicill/); return c.adult && !pen.length && !c.pregnant && !c.breastfeeding && !c.takes('statine') && !c.takes('avk') && !c.takes('colchicine') && !c.takes('aod'); },
        label: 'Trithérapie 14 jours (si souche sensible à la clarithromycine)', kind: 'free',
        text: function (c) { const w = c.weight && c.weight.value; const amox = w ? Math.min(Math.round(w * 50), 6000) : null; return 'Amoxicilline ' + (amox ? '50 mg/kg/j = ' + amox + ' mg/j (poids ' + fmt(w) + ' kg) en 3 à 4 prises' : '50 mg/kg/j en 3 à 4 prises (poids non noté)') + ' + clarithromycine 500 mg matin et soir + rabéprazole 20 mg (ou ésoméprazole 40 mg) matin et soir, pendant les repas, 14 jours'; },
        note: 'Seulement si la sensibilité à la clarithromycine est prouvée par PCR. Contrôle d\'éradication obligatoire. Vérifier les interactions de la clarithromycine.' },
      { when: function (c) { return c.adult && !c.pregnant && !c.breastfeeding; },
        label: 'Quadrithérapie bismuthée 10 jours (résistance à la clarithromycine ou allergie à la pénicilline)', kind: 'free',
        text: 'Pylera : 3 gélules après les repas du matin, du midi, du soir et au coucher avec un grand verre d\'eau + oméprazole 20 mg matin et soir, 10 jours',
        note: 'Arrêt du bismuth et avis en cas de signes neurologiques. Seul IPP ayant l\'AMM avec le bismuth : oméprazole.' },
    ],
  });

  /* ================== MALADIE CŒLIAQUE ================== */
  C.fiche({
    id: 'coeliaque', label: 'Maladie cœliaque, intolérance au gluten', lib: R + 'maladie-coeliaque',
    match: [/coeliaque/, /gluten/, /transglutaminase/],
    alerts: [
      { sev: 'info', when: function (c) { return c.has('dt1') || c.has('hypothyroidie') || c.has('hyperthyroidie'); }, title: 'Maladie auto-immune associée', text: 'Diabète de type 1 ou dysthyroïdie auto-immune : dépistage de la maladie cœliaque justifié devant des symptômes ou une carence.', key: 'ai' },
      { sev: 'info', when: function (c) { const f = lab(c, 'ferr', 12); return f && f.value < 45; }, title: 'Carence en fer', text: 'Une carence martiale chronique ou inexpliquée justifie la sérologie cœliaque.', key: 'fer' },
    ],
    steps: [
      { phase: 'examens', title: 'IgA anti-transglutaminase et IgA totales', key: 'ac', text: 'À réaliser avant tout régime sans gluten. Le diagnostic est toujours spécialisé (endoscopie haute avec biopsies chez l\'adulte).', exam: ['IgA anti-transglutaminase', 'IgA totales'] },
      { phase: 'traitement', title: 'Régime sans gluten à vie', key: 'rsg', text: 'Blé, épeautre, froment, orge, seigle (avoine parfois). Amélioration dès 2 semaines, disparition des symptômes en 4 à 12 mois. Avis diététique, remboursement partiel.' },
      { phase: 'suivi', title: 'Sérologie à 6 et 12 mois, entourage', key: 'suivi', text: 'Dépister l\'entourage au 1er degré (prévalence 5-10 %). Vaccin pneumocoque si asplénie fonctionnelle, autre maladie auto-immune, maladie résistante ou plus de 65 ans. Bilan spécialisé si symptômes persistants à 1 an.' },
    ],
  });

  /* ================== SII ================== */
  C.fiche({
    id: 'sii', label: 'Intestin irritable, ballonnements, douleurs abdominales chroniques', lib: R + 'syndrome-intestin-irritable',
    match: [/intestin irritable/, /\bsii\b/, /colopathie/, /colique fonctionnelle/, /ballonnement/, /douleurs? abdominales? chroniques?/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.years >= 50; }, title: 'Signes d\'alarme à éliminer', text: 'Âge ≥ 50 ans, altération de l\'état général, rectorragies, anémie, symptômes nocturnes, modification récente : explorations avant de conclure à un SII.', key: 'alarme' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan d\'une suspicion de SII', key: 'bio', text: 'NFS, CRP, sérologie cœliaque et TSH en cas de diarrhées, examen parasitologique des selles si début brutal, échographie pelvienne après 50 ans.', exam: ['NFS', 'CRP', 'IgA anti-transglutaminase', 'TSH'] },
      { phase: 'traitement', title: 'Première intention', key: 'p1', text: 'Information, activité physique, mesures diététiques, ispaghul 3-4 g/j avec titration jusqu\'à 20-30 g/j. Réévaluation à 2-3 mois.' },
      { phase: 'traitement', title: 'Selon le symptôme dominant', key: 'p2', text: 'Diarrhées : lopéramide. Constipation : macrogol. Douleurs : paracétamol, pinavérium (antispasmodique), huile essentielle de menthe poivrée. Régime pauvre en FODMAPs 4 à 6 semaines avec diététicien, probiotiques 12 semaines.' },
      { phase: 'traitement', title: 'Deuxième intention', key: 'p3', text: 'Psychothérapie (TCC, hypnose) ; amitriptyline 10 mg le soir jusqu\'à 30-50 mg/j au moins 6 mois si efficace ; avis spécialisé si résistance.' },
    ],
    rx: [
      { when: function (c) { return c.adult; }, label: 'Ispaghul (psyllium)', kind: 'free', text: '3 à 4 g par jour avec un grand verre d\'eau, titration progressive jusqu\'à 20-30 g/j', note: 'Première intention du syndrome de l\'intestin irritable, constipation ou diarrhée.' },
      { when: function (c) { return c.adult; }, label: 'Pinavérium 100 mg', sub: 'pinaverium', strength: '100 mg', posoInput: '1 x 3/j pendant 7 jours', text: '1 comprimé 3 fois par jour pendant les repas, en période de douleurs', note: 'Antispasmodique de choix de la fiche. Prise à la demande, arrêter si inefficace.' },
    ],
  });

  /* ================== HÉMORROÏDES ================== */
  C.fiche({
    id: 'hemorroides', label: 'Hémorroïdes, crise hémorroïdaire', lib: R + 'hemorroides',
    match: [/hemorroide/, /crise hemorroidaire/, /thrombose hemorroidaire/, /rectorragie/, /douleurs? anale/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.years >= 50 || c.family.ccr || c.hadPast('cancer'); }, title: 'Coloscopie requise', text: 'Après 50 ans ou en cas d\'antécédent de cancer colorectal : coloscopie devant des rectorragies avant de les attribuer aux hémorroïdes.', key: 'colo' },
      { sev: 'warning', when: function (c) { return c.takes('avk') || c.takes('aod') || c.takes('antiagregant'); }, title: 'Rectorragies sous antithrombotique', text: 'Ne pas attribuer d\'emblée les rectorragies aux hémorroïdes.', key: 'saign' },
    ],
    steps: [
      { phase: 'examen', title: 'Anuscopie, diagnostics différentiels', key: 'ex', text: 'Éliminer fissure anale, tumeur, condylomes. Avis proctologique si hémorroïdes chroniques, échec du traitement ou anomalie à l\'examen.' },
      { phase: 'conseils', title: 'Lutte contre la constipation', key: 'const', text: 'Boire 1,5 L/j, fibres 20-30 g/j, ispaghul, ne pas se retenir, limiter le temps aux toilettes (3 minutes), marchepied, éviter la station assise prolongée.' },
      { phase: 'traitement', title: 'Traitement de la crise', key: 'ttt', text: 'Paracétamol, AINS 5 à 10 jours (corticoïdes si forme très œdémateuse), bains de siège, glaçage, topiques 7 jours (2 semaines au plus), veinotoniques (diosmine, rutoside possibles pendant la grossesse).' },
    ],
    rx: [
      { when: function (c) { return c.adult; }, label: 'Crème ou suppositoire anti-hémorroïdaire (corticoïde ± anesthésique local)', kind: 'free', text: '1 application matin et soir et après chaque selle pendant 7 jours (2 semaines au maximum)', note: 'Topiques non remboursés (Ultraproct, Proctolog, Titanoréïne lidocaïne). Utilisables pendant la grossesse selon le CRAT.' },
    ],
  });

  /* ================== FISSURE ANALE ================== */
  C.fiche({
    id: 'fissure-anale', label: 'Fissure anale', lib: R + 'fissure-anale',
    match: [/fissure anale/, /fissure/, /douleur (a la |lors de la )?defecation/],
    steps: [
      { phase: 'examen', title: 'Inspection de la marge anale', key: 'ex', text: 'Fissures latérales ou multiples : avis proctologique pour éliminer Crohn ou infection sexuelle ano-rectale.' },
      { phase: 'traitement', title: 'Première intention (50 % de guérison à 6 semaines)', key: 'ttt', text: 'Bains de siège, toilette douce, ispaghul (macrogol ou lactulose chez l\'enfant), antalgie, lidocaïne locale avant et après la selle chez le plus de 12 ans. Trinitrine topique (céphalées) sinon. Fissure chronique : proctologue (inhibiteur calcique topique, toxine botulique, sphinctérotomie).' },
    ],
    rx: [
      { when: function (c) { return c.years >= 12; }, label: 'Lidocaïne locale (crème ou pommade)', kind: 'free', text: '1 application avant et après la selle', note: 'Anesthésique local de première intention (Anesderm, Emla 5 %, Titanoréïne lidocaïne).' },
      { when: function (c) { return c.adult; }, label: 'Ispaghul (psyllium)', kind: 'free', text: '1 sachet 1 à 2 fois par jour avec un grand verre d\'eau', note: 'Éviter les selles dures.' },
    ],
  });

  /* ================== DIVERTICULITE ================== */
  C.fiche({
    id: 'diverticulite', label: 'Diverticulite, douleur de la fosse iliaque gauche', lib: R + 'diverticulite-sigmoidienne',
    match: [/diverticul/, /sigmoidite/, /fosse iliaque gauche/, /\bfig\b/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('ains') || c.takes('corticoide'); }, title: 'AINS ou corticoïde : à éviter dans la diverticulite', text: function (c) { return ['ains', 'corticoide'].filter(function (x) { return c.takes(x); }).map(function (x) { return c.drugName(x); }).join(', ') + ' : AINS, corticoïdes et aspirine augmentent le risque de complication.'; }, key: 'ains' },
      { sev: 'warning', when: function (c) { return c.pregnant || c.has('immunodepression') || c.has('irc') || c.has('asplenie'); }, title: 'Terrain fragile : hospitalisation à discuter', text: 'Grossesse, immunodépression, insuffisance rénale : la prise en charge ambulatoire n\'est pas recommandée sans critères de gravité exclus.', key: 'fragile' },
    ],
    steps: [
      { phase: 'examens', title: 'Scanner abdomino-pelvien à la première poussée', key: 'scan', text: 'Diagnostic et recherche de complications (abcès, perforation). Bilan biologique : NFS, CRP, créatinine.', exam: ['Scanner abdomino-pelvien', 'NFS', 'CRP', 'Créatinine'] },
      { phase: 'traitement', title: 'Poussée non compliquée : traitement symptomatique', key: 'ttt', text: 'Antalgie simple, pas de changement de régime, surveillance. Pas d\'antibiotique les 48 premières heures ; au-delà, ou en cas d\'échec à 48 heures sans critère d\'hospitalisation : amoxicilline-acide clavulanique 1 g × 3/j pendant 7 jours.' },
      { phase: 'suivi', title: 'Coloscopie et chirurgie à distance', key: 'suivi', text: 'Coloscopie si au moins 2 crises (sans coloscopie dans les 3 ans). Sigmoïdectomie élective (> 2 mois après) si immunodépression, insuffisance rénale, fistule, abcès, sténose ou qualité de vie altérée. Arrêt du tabac, activité physique.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.allergic(/penicill|amoxicill|clavulan/).length && !c.pregnant; },
        label: 'Amoxicilline-acide clavulanique 1 g', sub: 'amoxicilline acide clavulanique', strength: '1 g', posoInput: '1 x 3/j pendant 7 jours', text: '1 g 3 fois par jour pendant 7 jours, seulement si échec à 48 heures ou complication, sans critère d\'hospitalisation', note: function (c) { const d = dfg(c); return 'Pas d\'antibiotique les 48 premières heures d\'une poussée non compliquée. ' + (d != null && d < 30 ? 'DFG ' + Math.round(d) + ' : adapter la posologie. ' : ''); } },
      { when: function (c) { return c.adult && c.allergic(/penicill|amoxicill|clavulan/).length > 0; },
        label: 'Ciprofloxacine + métronidazole (allergie à la pénicilline)', kind: 'free', text: 'Ciprofloxacine 500 mg × 2/j + métronidazole 500 mg × 3/j pendant 7 jours', note: 'Fluoroquinolone : tendinopathie, QT, âge élevé, corticoïdes ; avis pour allergie vraie.' },
    ],
  });

  /* ================== STÉATOSE / NASH ================== */
  C.fiche({
    id: 'nash', label: 'Stéatose hépatique, NASH, transaminases élevées', lib: R + 'steatose-hepatique-et-nash',
    match: [/steatose/, /\bnash\b/, /\bnafld\b/, /foie gras/, /transaminases?/, /cytolyse/, /fib.?4/, /(^| )(asat|alat)( |$)/],
    alerts: [
      { sev: 'info', when: function (c) { const al = c.family; return c.bmi >= 30 || c.has('dt2') || c.has('obesite'); }, title: 'Dépistage annuel de la fibrose justifié', text: 'Obésité, diabète de type 2, cytolyse inexpliquée ou stéatose échographique : FIB-4 annuel.', key: 'depist' },
    ],
    steps: [
      { phase: 'examens', title: function (c) { const a = lab(c, 'asat', 12), l = lab(c, 'alat', 12), p = lab(c, 'plq', 12); if (a && l && p && c.years) { const f = c.years * a.value / (p.value * Math.sqrt(l.value)); const seuil = c.years >= 65 ? 2 : 1.3; return 'FIB-4 = ' + fmt(f) + (f >= seuil ? ' : au-dessus du seuil de ' + fmt(seuil) + ', compléter par Fibromètre, Fibrotest ou ELF' : ' : sous le seuil de ' + fmt(seuil) + ', hépatopathie avancée peu probable'); } return 'Calculer le FIB-4 (âge, ASAT, ALAT, plaquettes)'; }, key: 'fib4', text: 'Seuil 1,3 (2 à partir de 65 ans). FIB-4 sous le seuil : valeur prédictive négative de 90 %. Bilan : NFS, bilan hépatique, TP, glycémie, bilan lipidique, échographie hépatique, sérologies virales B et C, ferritine et coefficient de saturation.', exam: ['ASAT, ALAT', 'GGT', 'NFS', 'TP', 'Ferritine', 'Sérologie VHB', 'Sérologie VHC'] },
      { phase: 'traitement', title: 'Perte de poids de 10 % et correction des facteurs métaboliques', key: 'ttt', text: 'Perdre 10 % du poids fait disparaître la stéatohépatite dans 90 % des cas. Aucune consommation d\'alcool, arrêt du tabac, activité physique quotidienne, régime méditerranéen, évaluation du risque cardiovasculaire, dépistage des apnées du sommeil. Les analogues du GLP-1 améliorent la NASH.' },
      { phase: 'suivi', title: 'Surveillance non invasive de la fibrose', key: 'suivi', text: 'F0-F2 : tous les 3 ans (2 ans si plus de 50 ans, diabète, hypertension, syndrome métabolique ou cytolyse). F3-F4 : annuelle. Cirrhose : semestrielle. Suivi par le gastro-entérologue.' },
    ],
  });

  /* ================== MALADIE DE CROHN ================== */
  C.fiche({
    id: 'crohn', label: 'Maladie de Crohn, MICI, diarrhée glairo-sanglante', lib: R + 'maladie-crohn',
    match: [/crohn/, /\bmici\b/, /rectocolite/, /colite (ulcereuse|inflammatoire)/, /diarrhee (glairo|sanglante)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('ains'); }, title: 'AINS et maladie inflammatoire de l\'intestin', text: 'Les AINS peuvent déclencher une poussée.', key: 'ains' },
      { sev: 'warning', when: function (c) { return c.smoker; }, title: 'Tabagisme', text: 'Sevrage tabagique : le tabac aggrave la maladie de Crohn.', key: 'tab' },
      { sev: 'info', when: function (c) { return c.has('immunodepression'); }, title: 'Immunodépression', text: 'Vaccins vivants contre-indiqués ; vaccinations avant biothérapie si possible.', key: 'vacc' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan d\'une suspicion de maladie de Crohn', key: 'bilan', text: 'NFS, CRP, ferritine, coproculture et examen parasitologique des selles, calprotectine fécale, échographie doppler abdominale ; avis spécialisé pour iléo-coloscopie avec biopsies. Chez l\'enfant : anémie inexpliquée, retard de croissance.', exam: ['NFS', 'CRP', 'Ferritine', 'Calprotectine fécale', 'Coproculture', 'Examen parasitologique des selles'] },
      { phase: 'traitement', title: 'Prise en charge spécialisée continue', key: 'ttt', text: 'Traitement de fond (biothérapie anti-TNFα ou autre) par le gastro-entérologue. Sevrage tabagique, vaccinations (hépatites A et B, HPV, méningocoques, pneumocoque, ROR, zona, grippe et Covid annuels), diététicien, bilan carentiel annuel (ferritine, folates, B12, vitamine D, zinc), soutien psychologique, ALD n° 24.' },
      { phase: 'suivi', title: 'Dépistage du cancer colorectal', key: 'ccr', text: 'Coloscopies débutées 6 à 8 ans après le début des symptômes, rythme selon le spécialiste.' },
    ],
  });

  return C;
});
