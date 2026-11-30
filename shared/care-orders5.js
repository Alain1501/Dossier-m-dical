/* Ordonnances rédigées, lot 5 : urgences, allergologie, dermatologie, main, gynécologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  ord('allergie-penicilline', function () {
    return { lettre: [o('Allergologie : évaluation de l\'allergie aux bêtalactamines, test de réintroduction si faible risque', F, { note: 'Étiquette d\'allergie à la pénicilline non infirmée à l\'interrogatoire. Seuls 5 à 10 % des cas déclarés sont réellement allergiques.' })] };
  });

  rx('meningite', [
    { when: function (c) { return re(/purpura/)(c); }, label: 'Ceftriaxone 1 g, injection intramusculaire immédiate', kind: 'free', text: c => (c.child ? '50 mg/kg (maximum 1 g)' : '1 g') + ' en intramusculaire, avant le transfert',
      note: 'Purpura fulminans : appel immédiat du SAMU et antibiothérapie sans attendre. Transport immédiat si le délai d\'intervention du SAMU dépasse 20 minutes.', src: F },
  ]);
  ord('meningite', function () {
    return { lettre: [o('Urgences, via le SAMU', F, { urgency: 'urgent', note: 'Suspicion de méningite : urgence vitale. Signalement obligatoire et antibioprophylaxie des sujets contacts en cas de méningocoque.' })] };
  });

  ord('pneumothorax', function () {
    return { lettre: [o('Urgences : radiographie thoracique debout de face en inspiration', F, { urgency: 'urgent', note: 'Bilan et prise en charge initiale aux urgences. Appel du SAMU en cas de signe de gravité ou d\'éloignement.' })],
      avoid: [{ text: 'Voyage en avion contre-indiqué 7 à 14 jours après la guérison radiologique. Plongée sous-marine contre-indiquée définitivement.', source: F }] };
  });

  ord('morsure', function (c) {
    const r = { lettre: [], avoid: [{ text: 'Toute morsure est évaluée par un médecin. Tout animal mordeur est déclaré en mairie et mis sous surveillance vétérinaire 15 jours.', source: F }] };
    if (re(/suture|chirurg|grave|delabr|visage|animal suspect|tetanos|immunoglobuline|rage/)(c)) r.lettre.push(o('Urgences', F, { urgency: 'rapide', note: 'Geste chirurgical ou suture envisagé, plaie grave, animal suspect, immunothérapie antitétanique ou prophylaxie antirabique nécessaire.' }));
    return r;
  });

  ord('melanome', function (c) {
    const r = { lettre: [], avoid: [{ text: 'Aucun bilan complémentaire en première intention, aucun marqueur tumoral. Éviter la téléexpertise pour une lésion suspecte.', source: F }] };
    if (re(/suspect|abcde|asymetr|changement|evolu|saign|nouveau naevus|naevus|melanome/)(c)) r.lettre.push(o('Dermatologie, en semi-urgence : exérèse avec marges pour anatomopathologie', F, { urgency: 'rapide', note: 'Lésion remplissant au moins 2 critères ABCDE ou différente des autres. Bilan d\'extension décidé en réunion de concertation.' }));
    return r;
  });

  ord('dupuytren', function () {
    return { lettre: [o('Chirurgie de la main, rhumatologie ou médecine physique', F, { note: 'Prise en charge spécialisée précoce pour une meilleure récupération fonctionnelle.' })],
      bio: [o('Glycémie à jeun', F, { note: 'Recherche d\'un diabète associé.' })] };
  });

  ord('prolapsus', function (c) {
    return { kine: [o('Rééducation périnéale et abdomino-pelvienne, par kinésithérapeute ou sage-femme', F, { sessions: 10, note: 'Première intention du prolapsus génital symptomatique de stade inférieur à 3.' })],
      lettre: [o('Gynécologie : pose et suivi d\'un pessaire', F, { note: 'Pessaire proposé en première intention à toute patiente avec prolapsus symptomatique. Chirurgie seulement après échec de la rééducation et du pessaire.' })] };
  });

  ord('torsion-ovaire', function () {
    return { imagerie: [o('Échographie pelvienne sus-pubienne en urgence', F, { urgency: 'urgent', note: 'Recherche d\'un ovaire augmenté de volume ou asymétrique.' })],
      bio: [o('βHCG, NFS, CRP', F, { urgency: 'urgent', note: 'À visée différentielle.' })],
      lettre: [o('Urgences gynécologiques : cœlioscopie diagnostique et thérapeutique', F, { urgency: 'urgent', note: 'Torsion d\'annexe suspectée : urgence chirurgicale.' })] };
  });

  return C;
});
