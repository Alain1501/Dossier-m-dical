/* Ordonnances rédigées, lot 8 : dermatologie courante, chirurgie digestive, hématologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  /* Hernie pariétale */
  ord('hernie-parietale', function (c) {
    const r = { lettre: [] };
    if (re(/etrangl|engoue|irreductible|occlusion|vomissement|douleur intense/)(c)) r.lettre.push(o('Urgences chirurgicales', F, { urgency: 'urgent', note: 'Hernie étranglée ou engouée : urgence chirurgicale, adresser immédiatement.' }));
    else r.lettre.push(o('Chirurgie digestive', F, { urgency: c.child ? 'rapide' : 'normal', note: 'Toute hernie peut s\'étrangler : proposer une chirurgie prophylactique. Chez l\'enfant, traitement chirurgical systématique en semi-urgence. Aucun examen complémentaire nécessaire au diagnostic.' }));
    return r;
  });

  /* Déficit en G6PD */
  rx('deficit-g6pd', [
    { when: function (c) { return re(/hemolyse|ictere|hematurie/)(c); }, label: 'Acide folique 5 mg', kind: 'free', text: '1 à 2 comprimés par jour (5 à 10 mg), 1 à 2 semaines par mois', note: 'Supplémentation proposée par la fiche en cas de déficit symptomatique. Posologie exacte à valider.', src: F },
  ]);
  ord('deficit-g6pd', function (c) {
    const r = { bio: [], lettre: [], avoid: [{ text: 'Éviction à vie des substances à risque (fèves, quinine, henné, médicaments de la liste ANSM). Porter la carte de déficit.', source: F }] };
    if (re(/hemolyse|ictere|hematurie|pâleur|palleur|fievre/)(c)) {
      r.bio.push(o('NFS, réticulocytes, bilirubine totale et indirecte, créatininémie, urémie, groupe sanguin et RAI', F, { urgency: 'urgent', note: 'Hémolyse aiguë chez un patient connu pour un déficit en G6PD : bilan en urgence.' }));
      r.lettre.push(o('Urgences, avis hématologique', F, { urgency: 'urgent', note: 'Hémolyse aiguë pouvant engager le pronostic vital.' }));
    } else if (!c.has('g6pd')) {
      r.bio.push(o('Dosage de l\'activité enzymatique G6PD', F, { note: 'À doser à distance d\'un épisode d\'hémolyse, avec NFS et réticulocytes.' }));
    }
    return r;
  });

  /* Maladie de Verneuil */
  rx('verneuil', [
    { when: function (c) { return c.adult && re(/poussee|prodrome|abces|inflammatoire/)(c); }, label: 'Amoxicilline/acide clavulanique 1 g, traitement d\'urgence à avoir sur soi', kind: 'free',
      text: 'Dès les premiers prodromes : 2 à 3 g en 1 prise pour 60 kg (4 g pour 120 kg), puis 1 g trois fois par jour pendant 5 jours', note: 'Forme intermittente. Alternatives : clindamycine ou cotrimoxazole. Spécialité associée avec l\'acide clavulanique à préciser sur l\'ordonnance.', src: F },
  ]);
  ord('verneuil', function () {
    return { lettre: [o('Dermatologie, prise en charge médico-chirurgicale', F, { note: 'Maladie de Verneuil (hidradénite suppurée). Forme continue : bi-antibiothérapie rifampicine et clindamycine 10 semaines, exérèses limitées en cas de lésion suppurative persistante.' })],
      avoid: [{ text: 'Arrêt du tabac à encourager : 70 à 90 % des patients sont fumeurs.', source: F }] };
  });

  /* Kératolyse ponctuée */
  rx('keratolyse', [
    { label: 'Érythromycine 4 % gel', kind: 'free', text: '2 applications par jour sur la plante des pieds pendant 14 à 28 jours', note: 'Associer peroxyde de benzoyle 5 % ou antiseptique 2 fois par jour. Alternatives : clindamycine 1 %, mupirocine 2 % ou acide fusidique 2 %. Chaussettes en coton lavées à 60 degrés, antitranspirant.', src: F },
  ]);

  /* Trichobactériose axillaire */
  rx('trichobacteriose', [
    { label: 'Peroxyde de benzoyle 5 %, lavant moussant', kind: 'free', text: '1 à 2 applications par jour', note: 'Antiseptique moussant. Lavage et séchage minutieux, antitranspirant à base d\'aluminium.', src: F },
    { when: function (c) { return re(/resistan|persist|echec|recidiv/)(c); }, label: 'Clindamycine 1 % gel', kind: 'free', text: '1 application par jour pendant 7 à 14 jours', note: 'Crème antibiotique si besoin. Alternative : érythromycine 4 %, 1 à 2 applications par jour.', src: F },
  ]);

  return C;
});
