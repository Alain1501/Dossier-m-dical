/*
 * Fiches de la bibliothèque transformées en conduites à tenir : infections sexuellement transmissibles, virus, parasitoses.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesInfectio) return C;
  C._fichesInfectio = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;
  const tetra = function (c) { return c.allergic(/doxycyclin|cycline/).length > 0; };
  const istBilan = ['Sérologie VIH', 'Sérologie syphilis', 'Sérologie VHC', 'Ag HBs, anticorps anti-HBs, anti-HBc', 'PCR gonocoque et Chlamydia'];

  /* ================== CHLAMYDIA ================== */
  C.fiche({
    id: 'chlamydia', label: 'Chlamydia, dépistage IST, cervicite', lib: R + 'chlamydia-trachomatis',
    match: [/chlamydia/, /depistage (des )?ist/, /\bist\b/, /cervicite/, /ecoulement vaginal/, /exposition sexuelle/, /rapport (non protege|a risque)/],
    alerts: [
      { sev: 'warning', when: function (c) { return tetra(c); }, title: 'Allergie aux cyclines', text: 'Doxycycline contre-indiquée : azithromycine 1 g en dose unique.', key: 'cycline' },
      { sev: 'info', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: '1er trimestre : doxycycline de référence ; 2e et 3e trimestres et allaitement : azithromycine 1 g dose unique. Contrôle PCR à 4 semaines.', key: 'gross' },
      { sev: 'info', when: function (c) { return c.years != null && c.years < 26; }, title: 'Moins de 26 ans', text: 'Dépistage de Chlamydia gratuit.', key: 'gratuit' },
    ],
    steps: [
      { phase: 'examens', title: 'PCR Chlamydia, gonocoque et M. genitalium', key: 'pcr', text: 'Auto-prélèvement vaginal ou premier jet d\'urine chez l\'homme ; autres sites selon les pratiques (pharynx, anus).', exam: ['PCR Chlamydia trachomatis et gonocoque'] },
      { phase: 'examens', title: 'Dépistage des autres IST', key: 'ist', text: 'Syphilis, VIH, hépatite B (statut vaccinal), hépatite C, gonocoque, trichomonase.', exam: istBilan },
      { phase: 'traitement', title: 'Doxycycline 7 jours, partenaire, préservatif', key: 'ttt', text: 'Dépistage du partenaire (traitement systématique si rapport contaminant < 14 jours) et des partenaires des 6 derniers mois, préservatif pendant le traitement (7 jours après azithromycine). Consultation de contrôle à J7.' },
      { phase: 'suivi', title: 'PCR de contrôle à 3-6 mois', key: 'suivi', text: 'Réinfection fréquente. PCR à 4 semaines si grossesse, azithromycine pour infection rectale ou LGV, symptômes persistants. Dépistage répété tous les ans (nouveau partenaire, rapports non protégés), tous les 3 mois chez les HSH. Vaccination hépatite B si exposition.' },
    ],
    rx: [
      { when: function (c) { const term = c.patient.gyneco && Number(c.patient.gyneco.pregnancyTerm); return c.adult && !tetra(c) && (!c.pregnant || (term && term <= 13)); },
        label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '1 x 2/j pendant 7 jours', text: '1 comprimé matin et soir pendant 7 jours, au repas, avec un grand verre d\'eau, sans s\'allonger dans l\'heure',
        note: 'Seulement si le dépistage est positif ou le contexte évocateur. Photosensibilisation (éviter le soleil).' },
      { when: function (c) { return c.adult && (tetra(c) || c.pregnant); },
        label: 'Azithromycine 500 mg', sub: 'azithromycine', strength: '500 mg', posoInput: '2 comprimés en 1 prise', text: '1 g en dose unique (2 comprimés de 500 mg)', note: 'Contre-indication aux cyclines, grossesse (2e et 3e trimestres) ou allaitement.' },
    ],
  });

  /* ================== URÉTRITE / ORCHI-ÉPIDIDYMITE ================== */
  C.fiche({
    id: 'uretrite', label: 'Urétrite, écoulement urétral, douleur testiculaire', lib: R + 'infection-genitale-uretrite-orchiepididymite',
    match: [/uretrite/, /ecoulement uretral/, /chaude.?pisse/, /(^| )orchi/, /epididymite/, /douleur testiculaire/, /testicule (douloureux|gonfle)/, /gonocoque/],
    when: function (c) { return c.male || !c.sex; },
    alerts: [
      { sev: 'danger', when: function (c) { return c.years != null && c.years < 25; }, title: 'Torsion du testicule à éliminer', text: 'Douleur testiculaire brutale chez le sujet jeune : urgence chirurgicale tant que la torsion n\'est pas exclue.', key: 'torsion', dedupe: 'torsion' },
      { sev: 'warning', when: function (c) { return c.allergic(/ceftriaxon|cephalospor|beta.?lactamine|penicill/).length > 0; }, title: 'Allergie aux bêtalactamines', text: 'Ceftriaxone à discuter (avis infectiologique) avant injection.', key: 'allergie' },
      { sev: 'warning', when: function (c) { return c.takes('avk') || c.takes('aod'); }, title: 'Anticoagulant', text: 'Injection intramusculaire de ceftriaxone : prudence (hématome).', key: 'im' },
    ],
    steps: [
      { phase: 'examens', title: 'Prélèvements', key: 'prel', text: 'PCR urinaire (premier jet) Chlamydia, gonocoque et M. genitalium, prélèvement de l\'écoulement, ECBU sur milieu de jet. Culture avec antibiogramme pour toute PCR gonocoque positive.', exam: ['PCR Chlamydia, gonocoque et M. genitalium (premier jet)', 'ECBU'] },
      { phase: 'examens', title: 'Dépistage des autres IST', key: 'ist', text: 'VIH, syphilis, VHC, statut hépatite B.', exam: istBilan },
      { phase: 'traitement', title: 'Selon le germe', key: 'ttt', text: 'Gonocoque : ceftriaxone 1 g IM dose unique, préservatif 7 jours au moins, traitement des partenaires des 14 jours précédents. Chlamydia : doxycycline 100 mg × 2/j 7 jours. M. genitalium : test de résistance aux macrolides, azithromycine 1 g J1 puis 500 mg/j 2 jours, ou moxifloxacine 400 mg 7 jours si résistance. Traitement probabiliste en cas de symptômes nets : ceftriaxone 1 g IM + azithromycine 1 g.' },
      { phase: 'orientation', title: 'Orchi-épididymite', key: 'orchi', text: 'IST probable : ceftriaxone 1 g IM dose unique + doxycycline. Bactérie digestive à partir de 35 ans : fluoroquinolone ou selon l\'ECBU. Toujours évoquer une torsion.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.allergic(/ceftriaxon|cephalospor|beta.?lactamine|penicill/).length && !c.takes('avk') && !c.takes('aod'); },
        label: 'Ceftriaxone 1 g IM', kind: 'free', text: '1 g en injection intramusculaire, dose unique', note: 'Traitement du gonocoque ou probabiliste d\'un écoulement urétral net. Culture avec antibiogramme systématique.' },
      { when: function (c) { return c.adult && !tetra(c); }, label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '1 x 2/j pendant 7 jours', text: '1 comprimé matin et soir pendant 7 jours', note: 'Chlamydia ou urétrite non gonococcique.' },
    ],
  });

  /* ================== SYPHILIS ================== */
  C.fiche({
    id: 'syphilis', label: 'Syphilis, chancre, ulcération génitale', lib: R + 'syphilis',
    match: [/syphilis/, /chancre/, /ulcerations? (genitale|anale|buccale)/, /tpha|vdrl/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.allergic(/penicill|beta.?lactamine/).length > 0; }, title: 'Allergie aux bêtalactamines', text: 'Benzathine pénicilline contre-indiquée : doxycycline 200 mg/j pendant 14 jours.', key: 'allergie' },
      { sev: 'warning', when: function (c) { return c.takes('avk') || c.takes('aod'); }, title: 'Anticoagulant', text: 'Injection intramusculaire déconseillée : doxycycline 14 jours, voire ceftriaxone IV 1 g/j pendant 10 jours.', key: 'ac' },
      { sev: 'warning', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Hospitalisation à envisager (réaction de Jarisch-Herxheimer), benzathine pénicilline immédiate, paracétamol ± prednisone 20-60 mg/j la veille et 2 jours après.', key: 'gross' },
    ],
    steps: [
      { phase: 'examens', title: 'Sérologie syphilitique (test tréponémique unique)', key: 'sero', text: 'Remplace TPHA-VDRL. Titrage du test non tréponémique pour le suivi.', exam: ['Sérologie syphilis (test tréponémique)'] },
      { phase: 'examens', title: 'Dépistage des autres IST', key: 'ist', text: 'VIH, VHB, VHC, gonocoque et Chlamydia.', exam: istBilan },
      { phase: 'traitement', title: 'Selon le stade', key: 'ttt', text: 'Syphilis précoce (moins d\'un an, date certaine) : benzathine pénicilline G 2,4 MUI IM en dose unique. Tardive (tous les autres cas) : 2,4 MUI IM par semaine pendant 3 semaines. Paracétamol systématique (réaction de Jarisch-Herxheimer), surveillance 30 minutes, dilution dans la lidocaïne 1 % sans adrénaline. Protéger tous les rapports 1 semaine (jusqu\'à cicatrisation du chancre).' },
      { phase: 'orientation', title: 'Hospitalisation urgente si atteinte neurologique, ophtalmologique, auditive ou cardiaque', key: 'neuro', text: 'Avis infectiologique en cas de cas problématique ou d\'échec.' },
      { phase: 'suivi', title: 'Partenaires et suivi du titre', key: 'suivi', text: 'Partenaires des 3 derniers mois si chancre, sinon des 2 dernières années. Décroissance du test non tréponémique tous les 3 à 6 mois.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.allergic(/penicill|beta.?lactamine/).length && !c.takes('avk') && !c.takes('aod'); },
        label: 'Benzathine pénicilline G 2,4 MUI IM', kind: 'free', text: '2,4 MUI en injection intramusculaire (une dose si syphilis précoce ; une injection par semaine pendant 3 semaines si tardive)', note: 'Associer du paracétamol. Surveillance 30 minutes avec matériel d\'urgence.' },
      { when: function (c) { return c.adult && (c.allergic(/penicill|beta.?lactamine/).length > 0 || c.takes('avk') || c.takes('aod')) && !tetra(c) && !c.pregnant; },
        label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '1 x 2/j pendant 14 jours', text: '200 mg par jour pendant 14 jours', note: 'Alternative à la pénicilline (allergie vraie aux bêtalactamines ou anticoagulant).' },
    ],
  });

  /* ================== HERPÈS ================== */
  C.fiche({
    id: 'herpes', label: 'Herpès (labial, génital), bouton de fièvre', lib: R + 'infections-herpes-virus',
    match: [/herpes/, /bouton de fievre/, /gingivostomatite/, /vesicules? (genitale|labiale)/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('corticoide'); }, title: 'Corticoïde et herpès', text: 'Les corticoïdes sont toujours contre-indiqués en cas d\'herpès.', key: 'cortico' },
      { sev: 'warning', when: function (c) { return c.has('immunodepression') || c.has('vih'); }, title: 'Immunodéprimé', text: 'Herpès grave : valaciclovir 1 g × 2/j pendant 10 jours (primo-infection) ou au moins 5 jours (récurrence).', key: 'immuno' },
      { sev: 'warning', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Traitement immédiat de toute poussée génitale ; traitement suppressif par valaciclovir 500 mg × 2/j de 36 SA à l\'accouchement.', key: 'gross' },
      { sev: 'warning', when: function (c) { const d = dfg(c); return d != null && d < 30; }, title: 'DFG bas', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : adapter la posologie du valaciclovir ou de l\'aciclovir.'; }, key: 'rein' },
    ],
    steps: [
      { phase: 'conseils', title: 'Hygiène', key: 'hyg', text: 'Ne pas toucher les lésions, éviter les contacts buccaux, lavage des mains. Éviter le contact avec les enfants atopiques, les nouveau-nés et les immunodéprimés.' },
      { phase: 'traitement', title: 'Herpès labial récurrent', key: 'labial', text: 'Abstention, ou aciclovir 5 % crème 5 fois par jour pendant 5 à 10 jours si débuté dans les 12 heures (efficacité modeste). Prophylaxie si au moins 6 récidives par an non induites par le soleil : aciclovir 400 mg × 2/j pendant 6 à 12 mois.' },
      { phase: 'traitement', title: 'Gingivostomatite (primo-infection)', key: 'gsh', text: 'Réhydratation, antalgie, aciclovir 200 mg × 5/j ou valaciclovir 500 mg × 2/j pendant 7 jours. Avis spécialisé avant 2 ans ; hospitalisation si déshydratation ou impossibilité de boire.' },
      { phase: 'traitement', title: 'Herpès génital', key: 'gen', text: 'Primo-infection : valaciclovir 500 mg × 2/j pendant 5 jours. Récurrence, dès les prodromes : valaciclovir 2000 mg × 2/j pendant 1 jour. Proposer la sérologie VIH et rechercher d\'autres IST.' },
    ],
    rx: [
      { when: function (c) { return c.adult && (/genital|primo/.test(c.motifText || '')); },
        label: 'Valaciclovir 500 mg', sub: 'valaciclovir', strength: '500 mg', posoInput: '1 x 2/j pendant 5 jours', text: '1 comprimé matin et soir pendant 5 jours (primo-infection génitale)', note: function (c) { return 'Traitement antiviral urgent. Récurrence génitale : 2000 mg × 2/j pendant 1 jour dès les prodromes.' + (c.pregnant ? ' Grossesse : posologie standard en primo-infection, 500 mg × 2/j pendant 3 jours en récurrence.' : ''); } },
      { when: function (c) { return c.adult && !/genital|primo/.test(c.motifText || ''); },
        label: 'Aciclovir 5 % crème', kind: 'free', text: '1 application 5 fois par jour pendant 5 à 10 jours, dès les premiers signes (dans les 12 heures)', note: 'Efficacité modeste ; l\'abstention est une option. Pas de corticoïde.' },
    ],
  });

  /* ================== ZONA ================== */
  C.fiche({
    id: 'zona', label: 'Zona', lib: R + 'zona',
    match: [/zona/, /zoster/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.has('immunodepression') || c.has('vih'); }, title: 'Zona chez l\'immunodéprimé : hospitalisation', text: 'Antiviral urgent, hospitalisation.', key: 'immuno', dedupe: 'zona-immuno' },
      { sev: 'warning', when: function (c) { const d = dfg(c); return d != null && d < 50; }, title: 'DFG bas', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : réduire la posologie du valaciclovir (neurotoxicité).'; }, key: 'rein' },
      { sev: 'warning', when: function (c) { return c.years != null && c.years < 50; }, title: 'Zona avant 50 ans', text: 'Proposer un bilan avec PCR VIH.', key: 'vih' },
    ],
    steps: [
      { phase: 'examen', title: 'Dermatome, œil, nerf facial', key: 'ex', text: 'Zona ophtalmique (aile du nez, œdème palpébral, baisse d\'acuité, hyperhémie conjonctivale) : avis ophtalmologique en urgence. Paralysie faciale : hospitalisation pour aciclovir IV et corticoïde.' },
      { phase: 'traitement', title: 'Antiviral dans les 72 heures', key: 'av', text: 'Valaciclovir 1 g × 3/j pendant 7 jours avec hydratation si : zona ophtalmique, 50 ans et plus, facteurs prédictifs de séquelles (douleurs pré-éruptives, douleurs intenses, lésions graves), immunodépression. Alternatives : aciclovir 800 mg × 5/j, famciclovir 500 mg × 3/j.' },
      { phase: 'traitement', title: 'Soins locaux et antalgie', key: 'loc', text: 'Antalgie palier 1 ± 2 ou 3, glace, douche tiède et savon dermatologique, chlorhexidine aqueuse 0,2 % deux fois par jour sur les lésions. Aucun autre topique. Surinfection : cloxacilline per os.' },
      { phase: 'conseils', title: 'Contacts et vaccination', key: 'vac', text: 'Éviter les femmes enceintes non immunisées et les immunodéprimés. Vaccin Shingrix (2 doses à 2 mois) à partir de 65 ans, ou dès 18 ans en cas d\'immunodépression, une fois le zona guéri.' },
    ],
    rx: [
      { when: function (c) { const d = dfg(c); return c.adult && (c.years >= 50 || c.has('immunodepression') || /ophtalm|oeil|paralysie/.test(c.motifText || '')) && !(d != null && d < 30); },
        label: 'Valaciclovir 500 mg', sub: 'valaciclovir', strength: '500 mg', posoInput: '2 x 3/j pendant 7 jours', text: '2 comprimés (1 g) 3 fois par jour pendant 7 jours, début immédiat', note: function (c) { const d = dfg(c); return 'Indication : ' + (c.years >= 50 ? 'âge ≥ 50 ans' : 'terrain ou localisation à risque') + '. Bonne hydratation.' + (d != null && d < 50 ? ' DFG ' + Math.round(d) + ' : posologie à réduire.' : ''); } },
    ],
  });

  /* ================== PrEP ================== */
  C.fiche({
    id: 'prep', label: 'PrEP, prophylaxie pré-exposition au VIH', lib: R + 'prophylaxie-preexposition-prep',
    match: [/\bprep\b/, /prophylaxie pre.?exposition/, /truvada/, /emtricitabine/],
    alerts: [
      { sev: 'danger', when: function (c) { const d = dfg(c); return d != null && d < 50; }, title: 'DFG < 50 : PrEP orale contre-indiquée', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + '. Cabotégravir injectable en 2e intention ; PrEP discontinue préférée dès un DFG de 60.'; }, key: 'rein' },
      { sev: 'warning', when: function (c) { const d = dfg(c); return d != null && d >= 50 && d < 60; }, title: 'DFG limite', text: 'Préférer le schéma discontinu dès un DFG de 60 (hors femme et hépatite B active).', key: 'rein2' },
      { sev: 'danger', when: function (c) { return c.has('vih'); }, title: 'VIH connu : PrEP non indiquée', text: 'Traitement antirétroviral.', key: 'vih' },
      { sev: 'info', when: function (c) { return c.female; }, title: 'Femme : schéma continu uniquement', text: 'Délai de 7 jours avant le 1er rapport à protéger. PrEP possible pendant la grossesse et l\'allaitement.', key: 'femme' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan pré-thérapeutique', key: 'bilan', text: 'Sérologie VIH de moins de 15 jours, créatininémie et clairance CKD-EPI. Autres : hépatites A, B (Ag HBs, anti-HBs, anti-HBc) et C, syphilis, PCR gonocoque et Chlamydia (pharynx, anus, vagin ou urine), ALAT, phosphatémie. Rattrapage vaccinal VHA et VHB.', exam: ['Sérologie VIH', 'Créatinine et DFG', 'Ag HBs, anticorps anti-HBs, anti-HBc', 'Sérologie VHC', 'Sérologie syphilis', 'PCR gonocoque et Chlamydia', 'ALAT', 'Phosphatémie'] },
      { phase: 'traitement', title: 'Emtricitabine/ténofovir 200/245 mg', key: 'ttt', text: 'Initiation : 2 comprimés en une prise 2 à 24 h avant le rapport à risque (7 jours avant chez la femme), puis 1 comprimé par jour à heure fixe pendant le repas. Schéma discontinu possible seulement chez l\'homme (sexe anal), sans hépatite B. Première prescription limitée à 1 mois.' },
      { phase: 'suivi', title: 'Suivi tous les 2 à 6 mois', key: 'suivi', text: 'M1 : sérologie VIH et créatinine. Puis trimestriel : VIH, syphilis, IST, ALAT, phosphate. Créatinine : DFG ≥ 90 annuel, 70-90 ou ≥ 55 ans à 6 mois, < 70 à 3 mois. Annuel : VHC, protéinurie/créatininurie. Préservatif encouragé (aucune protection contre les autres IST).' },
    ],
    rx: [
      { when: function (c) { const d = dfg(c); return c.adult && !c.has('vih') && !(d != null && d < 60) && !c.takes('vih'); },
        label: 'Emtricitabine/ténofovir disoproxil 200/245 mg', sub: 'emtricitabine ténofovir', strength: '200', posoInput: '1 x 1/j pendant 1 mois', text: '1 comprimé par jour à heure fixe pendant le repas (2 comprimés pour la première prise), prescription initiale limitée à 1 mois', note: 'Sérologie VIH de moins de 15 jours obligatoire avant la première prescription. Renouvellement tous les 3 à 6 mois.' },
    ],
  });

  /* ================== GRIPPE ================== */
  C.fiche({
    id: 'grippe', label: 'Grippe, syndrome grippal', lib: R + 'grippe',
    match: [/grippe/, /syndrome grippal/, /influenza/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('ains') || c.takes('corticoide'); }, title: 'AINS ou corticoïde pendant la grippe', text: 'Contre-indiqués : AINS, aspirine et corticoïdes.', key: 'ains' },
      { sev: 'warning', when: function (c) { return c.years >= 65 || c.pregnant || c.has('dt1') || c.has('dt2') || c.has('bpco') || c.has('asthme') || c.has('ic') || c.has('coronaropathie') || c.has('irc') || c.has('cirrhose') || c.has('immunodepression') || (c.bmi && c.bmi >= 40); }, title: 'Sujet à risque de grippe grave', text: 'Oseltamivir à débuter dans les 48 heures du début des symptômes (non remboursé hors pandémie, efficacité limitée). Vaccin annuel dès la mi-octobre.', key: 'risque' },
    ],
    steps: [
      { phase: 'examen', title: 'Signes de gravité', key: 'gravite', text: 'Fièvre élevée, dyspnée, tachycardie, cyanose, convulsions, signes méningés, hypotonie : hospitalisation. Fièvre qui reprend : éliminer une pneumonie post-grippale.' },
      { phase: 'traitement', title: 'Traitement symptomatique et isolement', key: 'ttt', text: 'Paracétamol, hydratation, repos. Antitussifs et fluidifiants inefficaces. Isolement jusqu\'à J6.' },
      { phase: 'conseils', title: 'Vaccin annuel pour les sujets à risque', key: 'vac', text: '65 ans et plus, grossesse, diabète, obésité de grade 3, maladies respiratoires, cardiovasculaires, hépatiques, neuromusculaires, rénales graves, déficits immunitaires, entourage de nourrisson de moins de 6 mois, professionnels de santé.' },
    ],
  });

  /* ================== GALE ================== */
  C.fiche({
    id: 'gale', label: 'Gale, démangeaisons nocturnes', lib: R + 'gale',
    match: [/(^| )gale( |$)/, /sarcopte/, /prurit (nocturne|diffus)?.*(famille|entourage)/, /demangeaisons? (nocturne|interdigital)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.pregnant || c.breastfeeding; }, title: 'Grossesse ou allaitement', text: 'Privilégier la perméthrine (1er trimestre : perméthrine ou benzoate de benzyle 24 h ; ivermectine en 2e intention).', key: 'gross' },
      { sev: 'warning', when: function (c) { return c.weight && c.weight.value < 15; }, title: 'Poids < 15 kg', text: 'Ivermectine contre-indiquée : perméthrine.', key: 'poids' },
      { sev: 'warning', when: function (c) { return c.takes('avk'); }, title: 'AVK et ivermectine', text: 'Contrôler l\'INR après ivermectine.', key: 'avk' },
    ],
    steps: [
      { phase: 'conseils', title: 'Traitement de tout le foyer en même temps', key: 'foyer', text: 'Perméthrine crème ou ivermectine pour toute la famille et l\'entourage ; renouveler à J8. Linge et literie : lavage à 60 °C ou isolement 3 jours en sac fermé. Ongles courts. Gants jetables (les solutions hydro-alcooliques sont inefficaces).' },
      { phase: 'conseils', title: 'Éviction de 3 jours après le traitement', key: 'evic', text: 'Prévenir l\'établissement ; maladie professionnelle possible (tableau 76). Prurit possible jusqu\'à 1 mois ; bilan d\'IST avec accord du patient, partenaires des 2 derniers mois.' },
    ],
    rx: [
      { when: function (c) { return c.weight && c.weight.value >= 15 && !c.pregnant && !c.breastfeeding && !c.takes('avk'); },
        label: 'Ivermectine 3 mg', sub: 'ivermectine', strength: '3 mg', posoInput: '1 MDS',
        text: function (c) { const mg = c.weight.value * 0.2; return '200 µg/kg en une prise, soit ' + fmt(mg) + ' mg (' + fmt(mg / 3) + ' comprimés de 3 mg, à arrondir), à jeun, à renouveler à J8'; },
        note: function (c) { return 'Poids ' + fmt(c.weight.value) + ' kg du ' + C.frDate(c.weight.date) + '. Contre-indiqué en dessous de 15 kg, pendant la grossesse et l\'allaitement.'; } },
      { when: function (c) { return c.adult || (c.years != null && c.years >= 2); },
        label: 'Perméthrine 5 % crème', kind: 'free', text: '1 application sur tout le corps le soir (sous le menton jusqu\'aux pieds, y compris plis et ongles), laisser 8 à 12 heures, à renouveler à J8',
        note: 'Traitement de première intention, adulte ou enfant, grossesse comprise. Traiter tout le foyer.' },
    ],
  });

  return C;
});
