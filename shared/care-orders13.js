/* Ordonnances rédigées, lot 13 : orientation devant une suspicion de cancer (bilan initial et adressage). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const sus = function (c) { return re(/suspicion|masse|nodule|anomalie|hematurie|saignement|amaigrissement|symptome|orient|bilan|psa|ictere/)(c); };

  ord('cancer-prostate-orient', function (c) {
    const r = { bio: [], lettre: [] };
    if (c.male && c.years != null && c.years >= 45) r.bio.push(o('Dosage du PSA total', F, { note: 'Détection précoce après information éclairée, patient asymptomatique d\'espérance de vie de plus de 15 ans. Redoser à 2 semaines minimum si le premier dosage est entre 3 et 10 ng/mL.' }));
    if (re(/psa|anomalie|toucher rectal|nodule|suspicion/)(c)) r.lettre.push(o('Urologie', F, { urgency: 'rapide', note: 'Toucher rectal anormal ou PSA supérieur à 2 ng/mL (seuil de 4 pour l\'AFU).' }));
    return r;
  });

  ord('cancer-poumon-orient', function (c) {
    return sus(c) ? { imagerie: [o('Scanner thoracique avec injection', F, { urgency: 'rapide', note: 'Systématique devant une suspicion de cancer du poumon.' })],
      lettre: [o('Pneumologie, en semi-urgence', F, { urgency: 'rapide', note: 'Confirmation du diagnostic et poursuite du bilan. Le scanner n\'élimine pas le diagnostic en cas de forte suspicion.' })] } : {};
  });

  ord('cancer-estomac', function (c) {
    return sus(c) ? { lettre: [o('Gastro-entérologie : endoscopie œso-gastro-duodénale avec biopsies', F, { urgency: 'rapide', note: 'Suspicion de cancer gastrique, adresser en semi-urgence à un centre de lutte contre le cancer. Dépistage des apparentés au premier degré.' })],
      bio: [o('Bilan biologique général et hépatique', F, { note: 'Bilan initial de la suspicion de cancer de l\'estomac.' })] } : {};
  });

  ord('cancer-pancreas', function (c) {
    return sus(c) ? { imagerie: [o('Scanner abdomino-pelvien avec injection', F, { urgency: 'rapide', note: 'En semi-urgence devant une suspicion de cancer du pancréas.' })],
      bio: [o('Bilan biologique général et hépatique', F, { note: 'Bilan initial.' })] } : {};
  });

  ord('cancer-rein', function (c) {
    return sus(c) ? { imagerie: [o('Scanner abdominal avec injection', F, { urgency: 'rapide', note: 'Bilan initial d\'une suspicion de cancer du rein. Scanner thoracique si images typiques ou suspicion de métastases.' })],
      lettre: [o('Urologie d\'un centre de lutte contre le cancer', F, { urgency: 'rapide', note: 'Adresser en semi-urgence avec le bilan.' })] } : {};
  });

  ord('cancer-testicule', function (c) {
    return sus(c) ? { imagerie: [o('Échographie des testicules', F, { urgency: 'rapide', note: 'Bilan initial d\'une masse testiculaire.' })],
      lettre: [o('Urologie d\'un centre de lutte contre le cancer', F, { urgency: 'rapide', note: 'Adresser avec les résultats du bilan. Marqueurs tumoraux (AFP, β-hCG, LDH) en cas d\'échographie anormale.' })] } : {};
  });

  ord('cancer-vessie', function (c) {
    return sus(c) ? { imagerie: [o('Échographie des voies urinaires par voie sus-pubienne, ou uroscanner', F, { note: 'Hématurie ou suspicion de cancer de la vessie.' })],
      lettre: [o('Urologie d\'un centre de lutte contre le cancer : cystoscopie diagnostique', F, { urgency: 'rapide', note: 'À adresser en semi-urgence pour cystoscopie et résection transurétrale à visée anatomopathologique.' })] } : {};
  });

  ord('cancer-ovaire', function (c) {
    return sus(c) ? { imagerie: [o('IRM pelvienne', F, { urgency: 'rapide', note: 'Masse ovarienne suspecte.' })],
      lettre: [o('Gynécologie d\'un centre de lutte contre le cancer', F, { urgency: 'rapide', note: 'Avis spécialisé concomitant.' })] } : {};
  });

  ord('cancer-endometre', function (c) {
    return sus(c) ? { imagerie: [o('Échographie pelvienne par voie sus-pubienne et endovaginale, avec mesure de l\'épaisseur de l\'endomètre', F, { urgency: 'rapide', note: 'Métrorragies suspectes, en semi-urgence.' })],
      lettre: [o('Gynécologie hospitalière', F, { urgency: 'rapide', note: 'À adresser en semi-urgence en cas de suspicion de cancer de l\'endomètre.' })] } : {};
  });

  return C;
});
