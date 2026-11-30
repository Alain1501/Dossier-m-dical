/* Ordonnances rédigées, lot 9 : ophtalmologie, ORL, tropical, digestif, dermatologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  rx('verrues', [
    { label: 'Acide salicylique en solution ou pommade kératolytique', kind: 'free', text: 'Application locale quotidienne après décapage doux, jusqu\'à disparition de la verrue', note: 'Spécialités avec AMM non remboursées en pharmacie : Coricide le diable, Duofilm, Verrufilm. Détail du schéma hors fiche, à valider.', src: F },
  ]);

  rx('chikungunya', [
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si fièvre ou douleur', text: '1 g jusqu\'à 3 fois par jour, palier 2 en cas d\'échec', note: 'Antalgie et antipyrexie. Hydratation et protection contre les piqûres de moustiques pour limiter la diffusion.', src: F },
  ]);
  ord('chikungunya', function (c) {
    const r = { bio: [], avoid: [{ text: 'Pas d\'AINS, d\'aspirine ni de corticoïde pendant la phase aiguë, au cours des 14 premiers jours. AINS possibles seulement après la phase aiguë.', source: F }] };
    r.bio.push(o('RT-PCR chikungunya jusqu\'à J5, RT-PCR et sérologie à J6-J7, sérologie IgM et IgG au-delà de J7', F, { urgency: 'rapide', note: 'À coupler à la recherche de dengue et de Zika. Signalement obligatoire à l\'ARS.' }));
    r.bio.push(o('NFS, CRP', F, { note: 'Bilan de la phase aiguë.' }));
    return r;
  });

  ord('cataracte', function (c) {
    const r = { lettre: [o('Ophtalmologie : bilan et décision de chirurgie de la cataracte', F, { note: 'Prise en charge exclusivement par l\'ophtalmologue, seul traitement chirurgical en ambulatoire.' })], bio: [] };
    if (c.has('dt2') || c.has('dt1') || c.has('prediabete') || c.has('obesite')) r.bio.push(o('Glycémie à jeun', F, { note: 'Cataracte avec facteur de risque de diabète.' }));
    if (c.years != null && c.years < 50) r.bio.push(o('Ferritine, albuminémie et calcémie', F, { note: 'Cataracte du sujet jeune : recherche d\'une cause métabolique.' }));
    return r;
  });

  ord('cataracte-dmla', function (c) {
    const r = { lettre: [] };
    r.lettre.push(o('Ophtalmologie : bilan de la maculopathie liée à l\'âge', F, { urgency: re(/baisse|metamorphopsie|aggrav|brutal|drusen/)(c) ? 'urgent' : 'normal', note: 'Baisse d\'acuité visuelle chez un patient aux drusens connus : urgence ophtalmologique sous 48 heures. Injections intravitréennes d\'anti-VEGF en cas de forme exsudative.' }));
    return r;
  });

  ord('presbyacousie', function (c) {
    const r = { lettre: [], imagerie: [], kine: [] };
    r.lettre.push(o('Oto-rhino-laryngologie : audiométrie et examen otologique, appareillage', F, { note: 'Bilan de la surdité spécialisé. Seul l\'ORL (ou le généraliste formé) prescrit les audioprothèses. Suivi au moins annuel.' }));
    if (re(/vertige|acouphene unilateral|acouphenes unilateraux|asymetri/)(c)) r.imagerie.push(o('IRM du crâne avec étude des angles ponto-cérébelleux', F, { note: 'Vertiges ou acouphènes unilatéraux.' }));
    if (re(/appareill|prothese|rehabilitation/)(c)) r.kine.push(o('Orthophonie : rééducation auditive', F, { sessions: 20, note: 'Presbyacousie appareillée.' }));
    return r;
  });

  rx('coloscopie', [
    { label: 'Préparation colique au polyéthylène glycol (PEG)', kind: 'free', text: 'Régime sans résidus à débuter la veille, prise fractionnée du produit : 2 litres (Moviprep, Ximepeg) ou 4 litres (Colopeg, Fortrans, Klean-Prep)',
      note: 'Préparation iso-osmotique de 4 litres préférée en cas d\'insuffisance rénale ou chez le sujet âgé. Éviter les produits à base de phosphate de sodium. Produit choisi par le gastro-entérologue.', src: F },
  ]);
  ord('coloscopie', function (c) {
    return { lettre: [o('Gastro-entérologie : coloscopie', F, { note: 'La coloscopie est décidée par le gastro-entérologue. Coloscanner proposé si l\'anesthésie est impossible.' })] };
  });

  return C;
});
