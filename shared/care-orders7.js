/* Ordonnances rédigées, lot 7 : appareil locomoteur de l'enfant et de l'adulte, nouveau-né. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const paraKid = { when: function (c) { return c.child; }, label: 'Paracétamol', kind: 'free', text: '15 mg/kg par prise, 4 à 6 fois par jour, 60 mg/kg/j au maximum (poids à peser)', note: 'Antalgie en cas de douleur.', src: H };

  /* Maladie de Sever */
  rx('sever', [
    { label: 'Talonnettes en mousse ou en gel, à glisser dans les deux chaussures', kind: 'free', text: 'Port quotidien pendant l\'activité, 1 paire', note: 'Décharge de la traction du tendon d\'Achille. Repos relatif, glaçage et étirements quotidiens des mollets.', src: F },
    paraKid,
  ]);
  ord('sever', function (c) {
    const r = { kine: [], imagerie: [] };
    r.kine.push(o('Kinésithérapie : étirements du triceps sural et auto-rééducation guidée', F, { sessions: 6, note: 'Maladie de Sever de l\'enfant en croissance.' }));
    if (re(/atypique|traumat|fievre|nocturne|unilat|persist/)(c)) r.imagerie.push(o('Radiographies du pied, face et profil', F, { note: 'Pour éliminer un diagnostic différentiel.' }));
    return r;
  });

  /* Osgood-Schlatter */
  rx('osgood', [paraKid]);
  ord('osgood', function (c) {
    const r = { kine: [], imagerie: [], lettre: [] };
    r.kine.push(o('Kinésithérapie : étirements du quadriceps et des ischio-jambiers, renforcement progressif', F, { sessions: 6, note: 'Osgood-Schlatter de l\'adolescent sportif. Réduire les activités à risque et diversifier les sports.' }));
    if (re(/atypique|intense|echec|severe|nocturne|gonflement/)(c)) {
      r.imagerie.push(o('Radiographies des genoux, face et profil', F, { note: 'Pour éliminer un diagnostic différentiel, en particulier une tumeur si le tableau est atypique ou sévère.' }));
      r.lettre.push(o('Orthopédie pédiatrique', F, { urgency: 'rapide', note: 'Douleurs atypiques ou intenses, ou échec du traitement.' }));
    }
    return r;
  });

  /* Épine calcanéenne */
  rx('enthesopathie-calcanneenne', [
    { label: 'Talonnettes ou semelles amortissantes', kind: 'free', text: 'Port quotidien dans les deux chaussures, 1 paire', note: 'Éviter la station debout prolongée.', src: F },
  ]);
  ord('enthesopathie-calcanneenne', function (c) {
    const r = { kine: [], imagerie: [], bio: [] };
    r.kine.push(o('Kinésithérapie : étirements de l\'aponévrose plantaire et du triceps sural', F, { sessions: 10, note: 'Épine calcanéenne.' }));
    r.imagerie.push(o('Radiographies du talon de profil', F, { note: 'Bilan ciblé de première intention.' }));
    if (re(/poussee|recidiv|repete/)(c)) r.bio.push(o('Uricémie et glycémie à jeun', F, { note: 'Poussées récurrentes.' }));
    return r;
  });

  /* Genu varum, genu valgum */
  ord('genu', function (c) {
    const r = { bio: [], lettre: [] };
    if (re(/varum|rachitisme/)(c) && (re(/persist|plus de 30 mois|apres 2 ans|rachitisme/)(c) || (c.months != null && c.months > 30))) r.bio.push(o('Calcémie, 25-OH vitamine D et PTH', F, { note: 'Genu varum persistant après 30 mois : recherche d\'un rachitisme.' }));
    if (re(/unilat|douleur|severe|20 ?°|persist|puberte/)(c) || (c.months != null && c.months > 30)) r.lettre.push(o('Orthopédie pédiatrique', F, { note: 'Atteinte unilatérale, douloureuse ou sévère (angle supérieur à 20°), genu varum persistant après 30 mois, genu valgum persistant au début de la puberté.' }));
    return r;
  });

  /* Méralgie paresthésique */
  rx('meralgie', [
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', note: 'Antalgie de palier 1. Corriger les facteurs favorisants : ceinture serrée, surpoids.', src: F },
  ]);
  ord('meralgie', function (c) {
    const r = { imagerie: [], lettre: [] };
    if (re(/atypique|resistan|severe|bilateral|echec/)(c)) {
      r.imagerie.push(o('Échographie de la crête iliaque ou IRM lombo-pelvienne', F, { note: 'Forme atypique, résistante ou sévère.' }));
      r.lettre.push(o('Rhumatologie ou consultation de la douleur', F, { note: 'Doute diagnostique ou inefficacité du traitement.' }));
    }
    return r;
  });

  /* Névrome de Morton */
  rx('nevrome-morton', [
    { label: 'Semelles orthopédiques sur mesure, avec appui rétro-capital', kind: 'free', text: '1 paire, à faire réaliser par un podo-orthésiste ou un pédicure-podologue', note: 'Traitement de première intention. Semelles souples ou ondes de choc en alternative. Détail du modèle hors fiche, à valider.', src: F },
  ]);
  ord('nevrome-morton', function (c) {
    const r = { imagerie: [], lettre: [] };
    r.imagerie.push(o('Radiographies de l\'avant-pied, face et profil', F, { note: 'À visée différentielle. Échographie ou IRM plantaire en cas de doute diagnostique.' }));
    if (re(/resistan|echec|invalidant/)(c)) r.lettre.push(o('Rhumatologie ou orthopédie', F, { note: 'Douleurs résistantes, infiltration échoguidée ou chirurgie.' }));
    return r;
  });

  /* Plagiocéphalie */
  ord('plagiocephalie', function (c) {
    const r = { kine: [], imagerie: [], lettre: [] };
    if (c.infant) r.kine.push(o('Kinésithérapie pédiatrique : mobilisation cervicale et stimulation de la rotation de la tête', F, { sessions: 10, note: 'Plagiocéphalie positionnelle. Associer inversion quotidienne du sens du couchage et temps d\'éveil sur le ventre.' }));
    if (re(/craniosynostose|aggrav|severe|asymetrie grave/)(c)) {
      r.imagerie.push(o('Radiographies du crâne', F, { note: 'Seulement si suspicion de craniosynostose ou aggravation.' }));
      r.lettre.push(o('Chirurgie orthopédique pédiatrique ou prise en charge pluridisciplinaire', F, { note: 'Déformation importante sans amélioration, orthèse crânienne possible avant 8 mois.' }));
    }
    return r;
  });

  /* Vitamine K du nouveau-né */
  rx('vitamine-k', [
    { when: function (c) { return c.neonate || (c.months != null && c.months < 2); }, label: 'Vitamine K1 2 mg/0,2 mL, ampoule buvable nourrisson', kind: 'free', text: '1 ampoule par voie orale à 4 heures de vie, à 4 jours et à 4 semaines',
      note: 'Prévention de la maladie hémorragique du nouveau-né. Prévenir de rechercher les facteurs de risque (médicament maternel perturbant la vitamine K).', src: F },
  ]);

  return C;
});
