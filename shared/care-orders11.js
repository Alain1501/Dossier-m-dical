/* Ordonnances rédigées, lot 11 : pédiatrie, infectiologie, psychiatrie, rhumatologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const kg = function (c) { return c.weight && c.weight.value ? Number(c.weight.value) : null; };
  const r1 = function (x) { return Math.round(x * 10) / 10; };

  /* Fièvre du nourrisson */
  ord('fievre-nourrisson', function (c) {
    if (!(c.neonate || (c.months != null && c.months < 3))) return {};
    return { lettre: [o('Urgences pédiatriques', F, { urgency: 'urgent', note: 'Fièvre (température rectale de 38 °C ou plus) chez un nourrisson de moins de 3 mois : bilan aux urgences, hospitalisation systématique avant 29 jours de vie.' })] };
  });

  /* Allergie aux protéines de lait de vache */
  rx('aplv', [
    { when: function (c) { return c.infant; }, label: 'Préparation pour nourrissons sans protéines de lait de vache (hydrolysat poussé de caséine ou de lactosérum, ou à base de protéines de riz)', kind: 'free',
      text: 'Lait infantile de l\'âge, en exclusivité à la place du lait de vache, jusqu\'aux 2 ans de l\'enfant', note: 'Éviction des protéines de lait de vache. Attention aux allergies croisées : lait de chèvre et de brebis, viande de bœuf, dérivés du soja. Choix de la spécialité par le prescripteur.', src: F },
  ]);
  ord('aplv', function () {
    return { lettre: [o('Allergologie ou pédiatrie : bilan de l\'APLV et réintroduction progressive vers 2 ans', F, { note: 'Réintroduction en milieu hospitalier pour les allergies graves. Suivi régulier des courbes de croissance.' })] };
  });

  /* Antalgie de l'enfant */
  rx('antalgie-enfant', [
    { when: function (c) { return c.child; }, label: 'Paracétamol', kind: 'free', text: c => '15 mg/kg toutes les 6 heures' + (kg(c) ? ', soit ' + r1(kg(c) * 15) + ' mg par prise' : ' (poids à peser)') + ', maximum 80 mg/kg/j sans dépasser 4 g/j', note: 'Toujours maintenu. Préciser sur l\'ordonnance si l\'administration est systématique ou selon l\'évaluation de la douleur.', src: F },
    { when: function (c) { return c.child && (c.months == null || c.months >= 3) && !re(/varicelle|angine/)(c); }, label: 'Ibuprofène', kind: 'free', text: c => '10 mg/kg toutes les 8 heures' + (kg(c) ? ', soit ' + r1(Math.min(kg(c) * 10, 400)) + ' mg par prise' : ' (poids à peser)') + ', maximum 30 mg/kg/j et 400 mg par prise, 3 jours si fièvre ou 5 jours si douleur', note: 'À associer au paracétamol si besoin, sur une période courte : 3 jours si fièvre, 5 jours si douleur. Jamais dans la varicelle ni l\'angine.', src: F },
  ]);
  ord('antalgie-enfant', function () { return { avoid: [{ text: 'Pas de suppositoire d\'antalgique (halte aux suppositoires). Jamais deux antalgiques de palier 2 associés. Codéine contre-indiquée après amygdalectomie et adénoïdectomie, et ne pas l\'utiliser pour les céphalées.', source: F }] }; });

  /* HTA maligne */
  ord('hta-maligne', function () {
    return { lettre: [o('Urgences, via le SAMU', F, { urgency: 'urgent', note: 'Hypertension de grade 3 (PAS 180 mmHg ou plus, ou PAD 110 mmHg ou plus) avec suspicion de souffrance viscérale : appel du 15.' })] };
  });

  /* VIH */
  ord('vih-suivi-bilan', function (c) {
    const r = { bio: [], lettre: [] };
    r.bio.push(o('Sérologie VIH (VIH 1 et 2, antigène p24) et RT-PCR VIH', F, { note: 'Dépistage large, à répéter à 1 mois en cas de prise de risque récente. Gratuit sans ordonnance au laboratoire.' }));
    r.bio.push(o('Sérologies des hépatites B et C', F, { note: 'À coupler au dépistage du VIH.' }));
    if (c.has('vih')) r.lettre.push(o('Infectiologie : suivi du traitement antirétroviral', F, { note: 'Suivi systématique par l\'infectiologue, le généraliste assure observance, comorbidités et vaccinations.' }));
    return r;
  });
  ord('vih', function (c) { return {}; });

  /* Covid, rougeole */
  ord('covid', function () { return { avoid: [{ text: 'Le Paxlovid ne semble plus efficace dans une population vaccinée. Pas de sérologie avant un rappel vaccinal.', source: F }] }; });
  ord('rougeole', function (c) {
    const r = { bio: [], lettre: [] };
    if (re(/eruption|fievre|koplik|suspicion|contage|contact/)(c)) {
      r.bio.push(o('RT-PCR rougeole sur prélèvement salivaire ou sanguin', F, { urgency: 'urgent', note: 'Systématique pour le diagnostic de certitude et le signalement obligatoire. À défaut, sérologie rougeole IgM.' }));
      if (c.pregnant || c.has('immunodepression') || re(/gravite|complication|dyspnee|encephal/)(c)) r.lettre.push(o('Urgences : hospitalisation', F, { urgency: 'urgent', note: 'Femme enceinte non immune, immunodéprimé, signe de gravité ou complication.' }));
    }
    return r;
  });

  /* Psychiatrie */
  const psy = function (nom, motifNote) { return function () { return { lettre: [o('Psychiatrie ou psychothérapie spécialisée', H, { note: motifNote })] }; }; };
  ord('toc', psy('toc', 'Trouble obsessionnel compulsif : thérapie cognitivo-comportementale avec exposition et prévention de la réponse en première intention, ISRS en association selon la gravité.'));
  ord('panique', psy('panique', 'Trouble panique : thérapie cognitivo-comportementale, ISRS en traitement de fond. Les benzodiazépines sont à éviter au long cours.'));
  ord('trouble-oppositionnel', psy('top', 'Trouble oppositionnel avec provocation : guidance parentale et thérapie cognitivo-comportementale, avis de pédopsychiatrie.'));
  rx('panique', [
    { when: function (c) { return c.adult && !c.takes('isrs'); }, label: 'Sertraline 25 mg', sub: 'sertraline', strength: '25 mg', posoInput: '1 x 1/j pendant 1 semaine puis 2 x 1/j', text: '25 mg par jour la première semaine, puis 50 mg par jour, à poursuivre au moins 6 mois',
      note: 'Traitement de fond du trouble panique, effet attendu en 2 à 4 semaines. Titration lente pour éviter l\'aggravation initiale. Hors fiche (page non détaillée), à valider.', src: H },
  ]);
  rx('toc', [
    { when: function (c) { return c.adult && !c.takes('isrs'); }, label: 'Sertraline 50 mg', sub: 'sertraline', strength: '50 mg', posoInput: '1 x 1/j', text: '50 mg par jour, augmentation progressive selon la réponse, traitement de plusieurs mois', note: 'TOC : doses habituellement plus élevées que pour la dépression, avis psychiatrique. Hors fiche (page non détaillée), à valider.', src: H },
  ]);

  ord('behcet', function () { return { lettre: [o('Médecine interne ou rhumatologie : maladie de Behçet', H, { note: 'Aphtes buccaux ou génitaux récidivants avec atteinte oculaire, vasculaire ou neurologique : prise en charge spécialisée.' })] }; });
  ord('polyneuropathie-narcolepsie', function () { return { lettre: [o('Centre du sommeil : polysomnographie et tests itératifs d\'endormissement', H, { note: 'Somnolence diurne excessive, cataplexie : avis spécialisé.' })] }; });
  ord('arthrites-juveniles', function () { return { lettre: [o('Rhumatologie pédiatrique', H, { urgency: 'rapide', note: 'Arthrite de plus de 6 semaines chez l\'enfant : avis spécialisé, dépistage de l\'uvéite par ophtalmologie.' })] }; });
  ord('urgences-ophtalmo', function () { return { lettre: [o('Urgences ophtalmologiques', H, { urgency: 'urgent', note: 'Perte brutale de vision, œil rouge douloureux avec baisse d\'acuité, flashs ou rideau : urgence.' })] }; });

  return C;
});
