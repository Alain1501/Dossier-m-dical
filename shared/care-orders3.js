/* Ordonnances rédigées, lot 3 : psychiatrie, ophtalmologie, pédiatrie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  /* ---------- Trouble bipolaire ---------- */
  ord('bipolaire', function (c) {
    const r = { bio: [], lettre: [], avoid: [{ text: 'Pas d\'antidépresseur dans le trouble bipolaire, sauf prescription spécialisée. Sans effet démontré : paroxétine, bupropion, agomélatine.', source: F }] };
    r.lettre.push(o('Psychiatrie', F, { urgency: re(/mani|mixte|hypoman/)(c) ? 'urgent' : 'rapide', note: 'Avis psychiatrique impératif pour le diagnostic et le traitement. Un épisode maniaque ou mixte est une urgence psychiatrique.' }));
    if (c.takes('lithium')) r.bio.push(o('Lithémie, créatininémie avec DFG, TSH et calcémie', F, { note: 'Surveillance du lithium tous les 6 mois, tous les 3 mois la première année ou en cas de fragilité, d\'interaction ou de doute sur l\'observance. Lithémie cible 0,6 à 0,8 mEq/L.' }));
    return r;
  });

  /* ---------- TDAH ---------- */
  ord('tdah', function () {
    return { lettre: [o('Pédiatrie, psychiatrie ou neurologie (consultation spécialisée du TDAH)', F, { note: 'Toute suspicion de TDAH est adressée au spécialiste. Prescription initiale du méthylphénidate réservée au spécialiste, renouvellement tous les 28 jours par le généraliste sur ordonnance sécurisée.' })],
      avoid: [{ text: 'Pas de bilan biologique systématique en cas de suspicion de TDAH. Le bilan neuropsychologique n\'est pas nécessaire au diagnostic.', source: F }] };
  });

  /* ---------- Schizophrénie ---------- */
  ord('schizophrenie', function () {
    return { lettre: [o('Psychiatrie', F, { urgency: 'rapide', note: 'Tout premier épisode psychotique ou suspicion de schizophrénie : avis psychiatrique. Le suivi somatique reste assuré par le médecin généraliste (hors fiche, à valider).' })] };
  });

  /* ---------- Glaucome ---------- */
  ord('glaucome', function () {
    return { lettre: [o('Ophtalmologie : bilan du glaucome (tonus oculaire, gonioscopie, champ visuel, OCT)', F, { note: 'Suspicion de glaucome ou dépistage dès 40 ans, plus tôt en cas de facteur de risque (myopie forte, origine subsaharienne, antécédent familial). Collyre hypotonisant à la seule initiative de l\'ophtalmologue.' })] };
  });

  /* ---------- Érythème fessier ---------- */
  rx('erytheme-fessier', [
    { when: function (c) { return c.infant || c.child; }, label: 'Émollient en couche fine, nettoyant sans savon', kind: 'free', text: 'À chaque change, couches changées régulièrement, siège laissé à l\'air le plus possible', note: 'Aucun autre produit local. Contrôle à 2 semaines si pas d\'amélioration.', src: F },
    { when: function (c) { return (c.infant || c.child) && re(/impetig|surinfect|bacteri/)(c); }, label: 'Mupirocine 2 % crème', kind: 'free', text: '2 applications par jour pendant 5 jours', note: 'Érythème fessier surinfecté (impétigo).', src: F },
  ]);
  ord('erytheme-fessier', function () {
    return { avoid: [{ text: 'Dermocorticoïde contre-indiqué sur le siège du nourrisson, sauf lichen. Si l\'érythème est sévère, la fiche admet un dermocorticoïde faible à modéré, le plus bref possible (une semaine au maximum).', source: F }] };
  });

  /* ---------- Traumatisme crânien de l'enfant ---------- */
  ord('traumatisme-cranien-enfant', function (c) {
    const r = { lettre: [], avoid: [{ text: 'Pas de radiographie du crâne, sauf suspicion de maltraitance.', source: F }] };
    if (re(/gravite|vomissement|perte de connaissance|somnolen|fontanelle|convuls|glasgow|malais|deficit/)(c))
      r.lettre.push(o('Urgences pédiatriques, scanner cérébral', F, { urgency: 'urgent', note: 'Signe de gravité ou impression de gravité. Appel du 15 si signe de gravité majeur.' }));
    return r;
  });

  return C;
});
