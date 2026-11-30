/*
 * Fiches de la bibliothèque transformées en conduites à tenir : dermatologie, ORL, ophtalmologie, pédiatrie.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDerm) return C;
  C._fichesDerm = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };

  /* ================== ACNÉ ================== */
  C.fiche({
    id: 'acne', label: 'Acné', lib: R + 'acne',
    match: [/\bacne\b/, /boutons? (sur le visage|d.?acne)/, /comedons?/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.female && c.childbearing && !c.pregnant && mt(c, /acne/); }, title: 'Rétinoïdes tératogènes', text: 'Tous les rétinoïdes, même en gel ou crème, sont tératogènes : contraception efficace et test de grossesse avant tout rétinoïde (isotrétinoïne orale : dermatologue).', key: 'tera' },
      { sev: 'danger', when: function (c) { return c.pregnant && mt(c, /acne/); }, title: 'Grossesse et acné', text: 'Rétinoïdes et cyclines contre-indiqués. Peroxyde de benzoyle et acide azélaïque seuls envisageables.', key: 'grossesse' },
      { sev: 'info', when: function (c) { return c.takes('corticoide') || c.takes('antiepileptique') || c.takes('lithium'); }, title: 'Médicament aggravant l\'acné', text: 'Corticoïde, antiépileptique, lithium, androgènes ou progestatifs peuvent aggraver l\'acné : adapter si possible.', key: 'iatro' },
    ],
    steps: [
      { phase: 'conseils', title: 'Hygiène de la peau', key: 'hyg', text: 'Toilette douce matin et soir avec gel ou pain dermatologique sans savon, crème hydratante adaptée, photoprotection. Ni produits alcoolisés ni manipulation des lésions. Arrêt du tabac.' },
      { phase: 'traitement', title: 'Selon la forme', key: 'ttt', text: 'Rétentionnelle : adapalène 0,1 % crème 1 fois par jour 3 mois. Inflammatoire : peroxyde de benzoyle 5 % 1 fois par jour 4 à 6 semaines puis entretien 2-3 fois par semaine. Étendue : ajouter doxycycline 100 mg par jour, 3 mois au maximum. Sévère : avis dermatologique. Poursuivre un traitement d\'entretien même en rémission.' },
    ],
    rx: [
      { when: function (c) { return !c.pregnant && mt(c, /acne|comedons?/); },
        label: 'Peroxyde de benzoyle 5 % gel', kind: 'free', text: '1 application par jour le soir sur peau sèche pendant 4 à 6 semaines, puis 2 à 3 fois par semaine en entretien',
        note: 'Acné inflammatoire. Irritant, éviter les yeux et la bouche, décolore les tissus. Acné rétentionnelle : adapalène 0,1 % crème (tératogène : contraception chez la femme en âge de procréer).' },
      { when: function (c) { return c.adult && !c.pregnant && !c.takes('antibiotique') && !(c.female && c.childbearing && !c.takes('contraceptif')) && mt(c, /acne etendue|acne inflammatoire etendue|acne severe/); },
        label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '1 cp par jour pendant 3 mois', text: '1 comprimé par jour au milieu d\'un repas, 3 mois au maximum',
        note: 'Acné étendue, associée au traitement local. Photosensibilisation : photoprotection. Pas pendant la grossesse.' },
    ],
  });

  /* ================== DERMATITE ATOPIQUE ================== */
  C.fiche({
    id: 'dermatite-atopique', label: 'Eczéma, dermatite atopique', lib: R + 'dermatite-atopique',
    match: [/eczema/, /dermatite atopique/, /\bda\b/, /xerose/, /peau seche/],
    alerts: [
      { sev: 'warning', when: function (c) { return mt(c, /eczema|dermatite/) && /fievre|pus|croute jaune|vesicules? groupees?|douloureux/.test(c.motifText || ''); }, title: 'Surinfection possible', text: 'Croûtes jaunes, vésicules groupées douloureuses ou fièvre : surinfection bactérienne ou herpétique (éviter les dermocorticoïdes).', key: 'infection' },
    ],
    steps: [
      { phase: 'traitement', title: 'Traitement de fond', key: 'fond', text: 'Émollients 1 à 2 fois par jour, en couche épaisse après le bain, pendant et hors poussées (1 kg par mois chez l\'adulte, 150 à 200 g par semaine chez le nourrisson). Éviter savons et détergents.' },
      { phase: 'traitement', title: 'Poussée', key: 'poussee', text: 'Dermocorticoïde d\'activité adaptée à la zone et à l\'âge, 1 application par jour jusqu\'à disparition de l\'inflammation, puis arrêt. Forme sévère : observance, avis dermatologique, école de l\'atopie.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /eczema|dermatite atopique|xerose|peau seche/); },
        label: 'Émollient (glycérol/vaseline/paraffine 15 %/8 %/2 % crème)', kind: 'free', text: '1 à 2 applications par jour en couche épaisse après le bain, au long cours', note: 'Seul émollient remboursé en France. Intolérance (prurit, brûlure) : changer de produit.' },
      { when: function (c) { return mt(c, /eczema|dermatite atopique/) && !/fievre|pus|croute jaune|vesicules? groupees?/.test(c.motifText || ''); },
        label: function (c) { return c.child && c.years < 2 ? 'Dermocorticoïde de classe modérée (hydrocortisone)' : 'Dermocorticoïde d\'activité adaptée'; }, kind: 'free', text: '1 application par jour sur les lésions jusqu\'à disparition, puis arrêt',
        note: 'Visage et plis : classe faible à modérée. Corps de l\'adulte : classe forte. Ne pas appliquer sur lésions surinfectées.' },
    ],
  });

  /* ================== PSORIASIS ================== */
  C.fiche({
    id: 'psoriasis', label: 'Psoriasis', lib: R + 'psoriasis',
    match: [/psoriasis/, /plaques? erythemato.?squameuses?/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('bbloquant') || c.takes('iec') || c.takes('lithium') || c.takes('antipaludeen'); }, title: 'Médicament inducteur de psoriasis', text: 'Bêtabloquant, IEC et lithium peuvent induire ou aggraver un psoriasis : substituer si possible.', key: 'iatro' },
      { sev: 'info', when: function (c) { return c.smoker || c.has('ethylisme') || (c.bmi && c.bmi >= 30); }, title: 'Facteurs aggravants', text: 'Sevrage tabagique, réduction de l\'alcool, correction du surpoids : contrôler aussi le risque cardiovasculaire.', key: 'fact' },
    ],
    steps: [
      { phase: 'traitement', title: 'Traitement local', key: 'local', text: 'Dermocorticoïdes et analogues de la vitamine D3 (combinés si nécessaire), socle des psoriasis de moins de 10 % de la surface. Cuir chevelu : lotion salicylée avec dermocorticoïde 1-2 semaines puis espacer. Émollients et bains.' },
      { phase: 'orientation', title: 'Avis dermatologique', key: 'derm', text: 'Forme étendue, érythrodermique, atteinte articulaire (rhumatologue) ou échec du traitement local.' },
    ],
  });

  /* ================== URTICAIRE ================== */
  C.fiche({
    id: 'urticaire', label: 'Urticaire', lib: R + 'urticaire',
    match: [/urticaire/, /plaques? prurigineuses?/, /oedeme de quincke/, /angio.?oedeme/],
    alerts: [
      { sev: 'danger', when: function (c) { return /dysphonie|difficulte a avaler|gonflement (de la )?(langue|gorge|levres)|quincke|dyspnee|malaise/.test(c.motifText || ''); }, title: 'Signes de gravité de l\'urticaire', text: 'Dysphonie, troubles de la déglutition, œdème de la face ou du larynx, dyspnée : urgence (adrénaline, SAMU).', key: 'grave' },
      { sev: 'warning', when: function (c) { return c.takes('iec') && mt(c, /oedeme|quincke|angio/); }, title: 'Angio-œdème sous IEC', text: 'Les IEC peuvent provoquer un angio-œdème : arrêt et avis.', key: 'iec' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Cause médicamenteuse ou alimentaire', key: 'q', text: 'Éviction de tout médicament suspect. Pas de bilan allergologique sauf urticaire chronique résistante.' },
      { phase: 'traitement', title: 'Antihistaminique anti-H1 seul', key: 'ttt', text: 'Seconde génération pendant 2 semaines (aiguë) ou 8 semaines (chronique). Pas de corticoïdes (rebond). Échec à 2 semaines : augmenter jusqu\'à 4 fois la dose, puis avis dermatologique.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('antihistaminique') && mt(c, /urticaire|plaques? prurigineuses?/) && !(c.egfr && c.egfr.value < 30); },
        label: 'Cétirizine 10 mg', sub: 'cetirizine', strength: '10 mg', posoInput: '1 cp par jour pendant 2 semaines', text: '1 comprimé par jour, de préférence le soir pendant 2 semaines',
        note: function (c) { return 'Pas de corticoïde. Échec à 2 semaines : doubler voire quadrupler la dose' + (c.pregnant ? '. Grossesse : cétirizine, lévocétirizine ou desloratadine en dose simple' : '') + '.'; } },
    ],
  });

  /* ================== ROSACÉE ================== */
  C.fiche({
    id: 'rosacee', label: 'Rosacée', lib: R + 'rosacee',
    match: [/rosacee/, /couperose/, /bouffees vasomotrices/, /erythrose/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('corticoide') && mt(c, /rosacee|couperose|visage/); }, title: 'Dermocorticoïde et rosacée', text: 'Les dermocorticoïdes sont formellement contre-indiqués dans la rosacée.', key: 'dc' },
    ],
    steps: [
      { phase: 'conseils', title: 'Facteurs déclenchants', key: 'hyg', text: 'Alcool, café, soleil, chaud et froid, épices, stress. Toilette à l\'eau tiède, émollient fluide, photoprotection. Jamais de dermocorticoïdes.' },
      { phase: 'traitement', title: 'Traitement suspensif', key: 'ttt', text: 'Métronidazole 0,75 % gel 2 fois par jour 3 mois ou acide azélaïque 15 % gel. Flush invalidants : propranolol 30 à 120 mg par jour. Forme papulo-pustuleuse sévère ou atteinte oculaire : avis dermatologique.' },
    ],
    rx: [
      { when: function (c) { return c.adult && mt(c, /rosacee|couperose/); },
        label: 'Métronidazole 0,75 % gel', kind: 'free', text: '1 application matin et soir sur le visage pendant 3 mois', note: 'Traitement suspensif, rechute à l\'arrêt. Ne jamais utiliser de dermocorticoïde.' },
    ],
  });

  /* ================== CONJONCTIVITE ================== */
  C.fiche({
    id: 'conjonctivite', label: 'Conjonctivite, œil rouge', lib: R + 'conjonctivite',
    match: [/conjonctivite/, /oeil rouge/, /oeil qui coule/, /yeux? (rouge|qui piquent|collé)/],
    alerts: [
      { sev: 'danger', when: function (c) { return /douleur (oculaire|de l.?oeil)|baisse (de la )?vue|photophobie|trouble visuel|halos/.test(c.motifText || ''); }, title: 'Œil rouge avec signe de gravité', text: 'Douleur, baisse de vision ou photophobie : ophtalmologue en urgence (kératite, uvéite, glaucome aigu).', key: 'grave' },
      { sev: 'warning', when: function (c) { return c.has('glaucome') && mt(c, /oeil rouge|conjonctivite/); }, title: 'Glaucome connu', text: 'Œil rouge douloureux : glaucome aigu possible.', key: 'glaucome' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Type de conjonctivite', key: 'type', text: 'Bactérienne : sécrétions purulentes. Virale : bilatérale, larmoiement, contagieuse. Allergique : saisonnière, prurit. Port de lentilles : retrait et avis.' },
      { phase: 'traitement', title: 'Traitement', key: 'ttt', text: 'Virale : lavage au sérum physiologique, lavage des mains. Bactérienne : azithromycine collyre (Azyter) 1 goutte matin et soir 3 jours. Allergique : antihistaminique, éviction. Prélèvement si œil unique, immunodépression ou persistance après 8 jours.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /conjonctivite/) && /purulent|pus|collé|colle|jaune|bacterien/.test(c.motifText || ''); },
        label: 'Azithromycine collyre 1,5 % (Azyter)', kind: 'free', text: '1 goutte matin et soir pendant 3 jours', note: 'Conjonctivite bactérienne. Prélèvement si œil unique, immunodépression ou persistance après 8 jours.' },
      { when: function (c) { return mt(c, /conjonctivite|oeil rouge/) && !/purulent|pus|collé|colle|jaune|bacterien/.test(c.motifText || ''); },
        label: 'Sérum physiologique (lavage oculaire)', kind: 'free', text: 'Lavage des yeux plusieurs fois par jour, mains lavées avant chaque soin', note: 'Pas d\'antibiotique ni de corticoïde en l\'absence de signe bactérien. Conjonctivite virale : contagieuse.' },
    ],
  });

  /* ================== OTITE EXTERNE ================== */
  C.fiche({
    id: 'otite-externe', label: 'Otite externe', lib: R + 'otite-externe',
    match: [/otite externe/, /oreille de nageur/, /otalgie.*(baignade|coton)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('dt1') || c.has('dt2') || c.has('immunodepression'); }, title: 'Otite externe maligne possible', text: 'Diabète ou immunodépression, otalgie sévère : éliminer une otite externe maligne (avis ORL en urgence).', key: 'maligne' },
    ],
    steps: [
      { phase: 'examens', title: 'Otoscopie', key: 'oto', text: 'Examen du tympan, recherche d\'une perforation et de signes de gravité (altération générale, otalgie sévère, paralysie faciale).' },
      { phase: 'traitement', title: 'Gouttes antibiotiques', key: 'ttt', text: 'Ofloxacine auriculaire matin et soir 7 jours (ofloxacine seule en cas de perforation, tympan non vu ou grossesse). Pas d\'antibiotique par voie générale. Antalgique palier 1, retrait des débris du conduit. Réévaluer à 48-72 heures.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /otite externe|oreille de nageur/); },
        label: 'Ofloxacine gouttes auriculaires', kind: 'free', text: '4 gouttes matin et soir pendant 7 jours, tête penchée 5 minutes', note: 'Seul traitement possible en cas de perforation tympanique, tympan non vu ou grossesse. Pas de gouttes corticoïdes ou alcoolisées si perforation.' },
    ],
  });

  /* ================== LARYNGITE ================== */
  C.fiche({
    id: 'laryngite', label: 'Laryngite, toux aboyante, dysphonie', lib: R + 'laryngite-aigue',
    match: [/laryngite/, /toux aboyante/, /dysphonie/, /voix (eteinte|rauque)/, /stridor/],
    alerts: [
      { sev: 'danger', when: function (c) { return /stridor|detresse|difficulte a respirer|bave|epiglottite/.test(c.motifText || ''); }, title: 'Détresse respiratoire ou épiglottite', text: 'Stridor inspiratoire, détresse, hypersalivation : SAMU, ne pas examiner la gorge.', key: 'samu' },
      { sev: 'warning', when: function (c) { return c.adult && c.smoker && /dysphonie|voix/.test(c.motifText || ''); }, title: 'Dysphonie chez un fumeur', text: 'Dysphonie persistante au-delà de 2 semaines : nasofibroscopie (avis ORL).', key: 'orl' },
    ],
    steps: [
      { phase: 'traitement', title: 'Selon la forme', key: 'ttt', text: 'Repos vocal, arrêt du tabac, humidification de l\'air, paracétamol. Enfant sous-glottique (toux aboyante, stridor) : prednisolone 1 mg/kg/j 1 à 3 jours. Pas d\'antibiotique. Récidives : rechercher un reflux.' },
    ],
    rx: [
      { when: function (c) { return c.child && kg(c) && mt(c, /laryngite|toux aboyante|stridor/) && !/detresse|bave|epiglottite/.test(c.motifText || ''); },
        label: 'Prednisolone (laryngite sous-glottique)', kind: 'free', text: function (c) { const w = kg(c); return Math.round(w) + ' mg par jour (1 mg/kg) en une prise, pendant 1 à 3 jours'; },
        note: function (c) { return 'Poids ' + String(kg(c)).replace('.', ',') + ' kg. Laryngite sous-glottique du petit enfant. Pas d\'antibiotique. Avant 6 mois ou récidives : avis pneumopédiatrique.'; } },
    ],
  });

  /* ================== BRONCHIOLITE ================== */
  C.fiche({
    id: 'bronchiolite', label: 'Bronchiolite du nourrisson', lib: R + 'bronchiolite',
    match: [/bronchiolite/, /nourrisson.*(siffl|toux|detresse)/, /vrs\b/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.child && c.years < 1 && /refus (de )?(boire|biberon|tetee)|pauses?|apnee|cyanose|tirage|detresse|bleu/.test(c.motifText || ''); }, title: 'Critères d\'hospitalisation de la bronchiolite', text: 'Refus de boire, pauses respiratoires, cyanose, tirage ou détresse : hospitalisation.', key: 'hospit' },
      { sev: 'warning', when: function (c) { return c.child && c.years < 0.25; }, title: 'Nourrisson de moins de 3 mois', text: 'Risque de forme grave : surveillance rapprochée, seuil bas d\'hospitalisation.', key: 'jeune' },
    ],
    steps: [
      { phase: 'traitement', title: 'Prise en charge', key: 'ttt', text: 'Désobstruction rhino-pharyngée au sérum physiologique, fractionnement des repas, couchage à plat sur le dos, éviction du tabagisme passif. Pas de kinésithérapie respiratoire de routine, ni de bronchodilatateur ni de corticoïde ni d\'antibiotique. Réévaluation sous 24 à 48 heures.' },
      { phase: 'prevention', title: 'Prévention', key: 'prev', text: 'Immunisation anti-VRS (nirsévimab ou clesrovimab) pendant la campagne, hygiène des mains, éviction de la collectivité en période épidémique.' },
    ],
  });

  return C;
});
