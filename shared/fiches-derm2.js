/*
 * Fiches de la bibliothèque transformées en conduites à tenir : dermatologie (suite), allergie aux antibiotiques.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDerm2) return C;
  C._fichesDerm2 = true;
  const R = 'recommandations/';
  const kg = function (c) { return c.weight ? c.weight.value : null; };

  /* ================== TEIGNE ================== */
  C.fiche({
    id: 'teigne', label: 'Teigne du cuir chevelu', lib: R + 'teigne',
    match: [/teigne/, /plaques? d.?alopecie (du cuir chevelu )?(squameuses?|croute)/, /tondante/],
    alerts: [{ sev: 'info', when: function (c) { return c.child; }, title: 'Éviction et entourage', text: 'Examiner l\'entourage. Prélèvement mycologique toujours avant traitement.', key: 'entourage' }],
    steps: [
      { phase: 'examens', title: 'Prélèvement mycologique', key: 'myco', text: 'Prélèvement mycologique du cuir chevelu pour identifier le dermatophyte. Réévaluation à 4 semaines avec les résultats de la culture.', exam: ['Prélèvement mycologique'] },
    ],
    rx: [
      { when: function (c) { return kg(c) && kg(c) >= 10 && !c.pregnant; },
        label: 'Terbinafine (teigne)', sub: 'terbinafine', strength: '250 mg',
        text: function (c) { const w = kg(c); const d = w > 40 ? '250 mg (1 comprimé)' : w >= 21 ? '125 mg (1/2 comprimé de 250 mg)' : '62,5 mg (1/4 de comprimé de 250 mg)'; return d + ' une fois par jour pendant 28 jours, après le prélèvement mycologique'; },
        note: 'Traitement probabiliste de la fiche, associé à éconazole ou ciclopirox 1 % crème 2 fois par jour pendant 28 jours. Interactions : voir fiche info terbinafine.' },
    ],
  });

  /* ================== ALOPÉCIE ================== */
  C.fiche({
    id: 'alopecie', label: 'Alopécie, chute de cheveux', lib: R + 'alopecie',
    match: [/alopecie/, /chute de cheveux/, /perte de cheveux/, /pelade/, /calvitie/],
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Bilan ciblé', key: 'bilan', text: 'Effluvium télogène persistant à 3-6 mois : TSH et ferritine. Chercher post-partum, chirurgie, fièvre, médicament dans les 2 mois précédents.', exam: ['TSH', 'Ferritinémie'] },
      { phase: 'orientation', title: 'Avis dermatologique', key: 'avis', text: 'En cas de doute diagnostique ou d\'absence de réponse. Pelade : dermocorticoïdes ou minoxidil 5 %.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.pregnant && !c.breastfeeding && /alopecie androgenetique|calvitie|chute de cheveux.*(homme|androgen)|androgen/.test(c.motifText || ''); },
        label: function (c) { return c.female ? 'Minoxidil 2 % solution' : 'Minoxidil 5 % solution'; }, sub: 'minoxidil', strength: function (c) { return c.female ? '2 %' : '5 %'; },
        text: '1 mL 2 fois par jour sur le cuir chevelu sec, au long cours', note: 'Alopécie androgénétique (5 % chez l\'homme, 2 % chez la femme). Contre-indiqué pendant la grossesse. Effet à 3 à 6 mois, arrêt = perte du bénéfice.' },
    ],
  });

  /* ================== DERMITE SÉBORRHÉIQUE ================== */
  C.fiche({
    id: 'dermite-seborrheique', label: 'Dermite séborrhéique', lib: R + 'dermatite-seborrheique',
    match: [/dermite seborrheique/, /dermatite seborrheique/, /pellicules/, /squames grasses/],
    alerts: [{ sev: 'info', when: function (c) { return c.has('vih') || c.has('parkinson'); }, title: 'Terrain favorisant', text: 'Infection par le VIH et maladie de Parkinson favorisent les formes étendues.', key: 'terrain' }],
    steps: [{ phase: 'conseils', title: 'Hygiène', key: 'hyg', text: 'Éviction des facteurs déclenchants, toilette quotidienne au savon doux. Traitement d\'attaque 2 à 4 semaines puis entretien 2 à 4 fois par mois au long cours.' }],
    rx: [
      { when: function (c) { return c.adult || c.child; },
        label: 'Kétoconazole 2 % gel moussant', sub: 'ketoconazole', strength: '2 %',
        text: '2 applications par semaine pendant 2 à 4 semaines, puis 2 à 4 fois par mois en entretien', note: 'Alternative : ciclopirox olamine 2 % crème 2 fois par jour.' },
    ],
  });

  /* ================== VITILIGO ================== */
  C.fiche({
    id: 'vitiligo', label: 'Vitiligo', lib: R + 'vitiligo',
    match: [/vitiligo/, /taches? blanches?/, /depigmentation/],
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Dysthyroïdie', key: 'bilan', text: 'TSH et anticorps anti-TPO. Diagnostic et suivi dermatologique tous les 3 à 6 mois tant que le vitiligo est actif.', exam: ['TSH', 'Anticorps anti-TPO'] },
      { phase: 'conseils', title: 'Photoprotection', key: 'photo', text: 'Photoprotection des zones dépigmentées, évaluation psychologique. Première intention : dermocorticoïdes, tacrolimus, photothérapie UVB (dermatologue).' },
    ],
    rx: [],
  });

  /* ================== MOLLUSCUM ================== */
  C.fiche({
    id: 'molluscum', label: 'Molluscum contagiosum', lib: R + 'molluscum-contagiosum',
    match: [/molluscum/, /papules? perlees?/],
    alerts: [{ sev: 'info', when: function (c) { return c.adult; }, title: 'Atteinte pelvienne', text: 'Atteinte génitale : IST mineure, différencier des condylomes, proposer un dépistage des IST.', key: 'ist' }],
    steps: [{ phase: 'conseils', title: 'Abstention et hygiène', key: 'abst', text: 'Régression spontanée en 8 mois. Mesures d\'hygiène, abstention thérapeutique. Avis dermatologique si visage, lésions nombreuses ou persistantes (curetage ou cryothérapie).' }],
    rx: [],
  });

  /* ================== PRURIT ================== */
  C.fiche({
    id: 'prurit', label: 'Prurit', lib: R + 'prurit',
    match: [/prurit/, /demangeaisons?/, /ca me gratte/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.adult && c.years < 40; }, title: 'Prurit sans lésion chez le jeune adulte', text: 'Un prurit chronique sans lésion cutanée chez un jeune adulte doit faire évoquer un lymphome : radiographie de thorax et biologie.', key: 'lymphome' },
      { sev: 'info', title: 'Éliminer une gale', text: 'Toute démangeaison impose d\'éliminer une gale (prurit nocturne, sillons, entourage).', key: 'gale' },
    ],
    steps: [{ phase: 'examens', title: 'Prurit nu sans cause', key: 'bilan', text: 'NFS, ferritinémie, créatinine, bilan hépatique, glycémie, TSH, radiographie de thorax, voire échographie abdominale.', exam: ['NFS', 'Ferritinémie', 'Créatininémie', 'Bilan hépatique', 'Glycémie', 'TSH', 'Radiographie de thorax'] }],
    rx: [],
  });

  /* ================== ALLERGIE À LA PÉNICILLINE ================== */
  C.fiche({
    id: 'allergie-penicilline', label: 'Étiquette d\'allergie aux antibiotiques', lib: R + 'allergie-penicilline-antibiotiques',
    match: [/allergie (a la )?penicilline/, /allergie aux antibiotiques/, /allergie amoxicilline/],
    alerts: [{ sev: 'info', title: 'Étiquette souvent infirmée', text: 'Seulement 5 à 10 % des allergies déclarées aux antibiotiques sont réelles. Étiquette infirmable à l\'interrogatoire si réutilisation sans réaction, antécédent familial seul ou symptômes non allergiques (troubles digestifs, palpitations, céphalées, mycose). Dans les autres cas ou en cas de doute : allergologue pour test de réintroduction.', key: 'etiquette' }],
    steps: [{ phase: 'orientation', title: 'Allergologue', key: 'allergo', text: 'Adresser à l\'allergologue pour test de réintroduction (risque faible) ou diagnostic formel avec contre-indication à vie. Mettre à jour la rubrique allergies du dossier.' }],
    rx: [],
  });

  return C;
});
