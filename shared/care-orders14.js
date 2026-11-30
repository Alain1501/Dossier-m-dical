/* Ordonnances rédigées, lot 14 : urgences médico-chirurgicales et parasitoses. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const kg = function (c) { return c.weight && c.weight.value ? Number(c.weight.value) : null; };
  const mg = function (c, perKg, unit) { return kg(c) ? ', soit ' + (Math.round(kg(c) * perKg * 10) / 10) + ' ' + (unit || 'mg') : ' (poids à peser)'; };
  const urg = function (label, note) { return function () { return { lettre: [o(label, F, { urgency: 'urgent', note: note })] }; }; };

  ord('appendicite', urg('Urgences chirurgicales', 'Appendicite aiguë suspectée : urgence chirurgicale, bilan en urgence (bandelette urinaire, biologie, échographie abdominale).'));
  ord('pancreatite-aigue', urg('Urgences : hospitalisation pour surveillance', 'Pancréatite aiguë : évolution imprévisible, complications dans 20 % des cas, hospitalisation initiale.'));
  ord('geu', function () {
    return { lettre: [o('Urgences gynécologiques', F, { urgency: 'urgent', note: 'Toute suspicion de grossesse extra-utérine. Signe de gravité (instabilité, douleurs intenses) : urgence vitale, appel du 15.' })],
      bio: [o('βHCG quantitatifs', F, { urgency: 'urgent', note: 'Bilan en urgence aux urgences gynécologiques.' })] };
  });
  ord('ira', function () {
    return { lettre: [o('Urgences : insuffisance rénale aiguë', F, { urgency: 'urgent', note: 'Arrêter les IEC, sartans et néphrotoxiques. Rechercher un globe vésical. Avis urologique en urgence si obstacle.' })],
      avoid: [{ text: 'Arrêter IEC, sartans et médicaments néphrotoxiques en cas d\'insuffisance rénale aiguë.', source: F }] };
  });
  ord('fesf', urg('Urgences orthopédiques : radiographies du bassin et de la hanche, avis chirurgical', 'Suspicion de fracture du col du fémur : transport sanitaire, voire appel du SAMU. Chirurgie sous 24 à 48 heures chez le plus de 65 ans.'));

  rx('tenia', [
    { label: 'Praziquantel 600 mg', kind: 'free', text: c => '10 mg/kg en une prise unique' + mg(c, 10), note: 'Taeniose. Hors AMM, possible pendant la grossesse. Contrôle des examens parasitologiques à 3 mois. Si autre parasitose digestive associée : albendazole 400 mg par jour pendant 3 jours.', src: F },
  ]);
  rx('anguillulose', [
    { label: 'Ivermectine 3 mg', kind: 'free', text: c => '200 µg/kg par jour pendant 1 à 2 jours' + mg(c, 0.2), note: 'Anguillulose. Contrôle de l\'examen parasitologique des selles à 2 à 4 semaines. Frottis sanguin avant si origine d\'Afrique centrale ou de l\'Ouest (risque de filarémie avec encéphalopathie). Anguillulose maligne : urgence vitale hospitalière.', src: F },
  ]);
  rx('bilharziose', [
    { label: 'Praziquantel 600 mg', kind: 'free', text: c => '40 à 60 mg/kg en une prise unique selon l\'espèce' + (kg(c) ? ', soit ' + (Math.round(kg(c) * 40 * 10) / 10) + ' à ' + (Math.round(kg(c) * 60 * 10) / 10) + ' mg' : ' (poids à peser)'), note: 'Schistosomiase. Dose selon l\'espèce. Suivi régulier pendant 12 mois avec contrôle de la négativation de l\'examen parasitologique.', src: F },
  ]);
  rx('clostridium', [
    { when: function (c) { return c.adult && !re(/severe|grave|fulminant|choc|hypotension|hyperleucocytose/)(c); }, label: 'Fidaxomicine 200 mg', kind: 'free', text: '1 comprimé deux fois par jour pendant 10 jours',
      note: 'Infection à Clostridioides difficile non sévère, première intention, prescription hospitalière. Arrêter l\'antibiotique inducteur. Deuxième intention : vancomycine orale 125 mg quatre fois par jour pendant 10 jours (14 jours minimum si intestin irritable).', src: F },
  ]);
  ord('clostridium', function (c) { return re(/severe|grave|fulminant|choc|hypotension|hyperleucocytose/)(c) ? { lettre: [o('Urgences : hospitalisation', F, { urgency: 'urgent', note: 'Infection à Clostridioides difficile sévère ou fulminante.' })] } : {}; });

  return C;
});
