/* Ordonnances rédigées, lot 16 : gynécologie et situations diverses. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, ord = U.ord, o = U.o, F = U.F, H = U.H;

  ord('incontinence-femme', function () {
    return {
      kine: [o('Rééducation périnéale', F, { note: 'Incontinence urinaire féminine : rééducation périnéo-sphinctérienne en première intention.' })],
      bio: [o('ECBU', F, { note: 'Éliminer une infection urinaire.' })],
      lettre: [o('Urologue ou gynécologue', H, { note: 'Si échec de la rééducation ou symptômes mixtes ou prolapsus associé.' })]
    };
  });
  ord('ivg', function () {
    return {
      bio: [o('Groupe sanguin ABO Rhésus', F, { note: 'Systématique avant l\'IVG.' }), o('βHCG quantitatifs', H, { note: 'Selon l\'échographie de datation.' })],
      imagerie: [o('Échographie pelvienne de datation', F, { note: 'Datation de la grossesse avant le choix de la méthode.' })],
      lettre: [o('Centre d\'IVG ou médecin conventionné', F, { note: 'Au-delà de 9 SA ou en cas d\'échec de la méthode médicamenteuse.' })]
    };
  });
  ord('fausse-couche', function () {
    return {
      bio: [o('βHCG quantitatifs', F, { note: 'Selon l\'évolution clinique.' }), o('Groupe sanguin ABO Rhésus', F, { note: 'Prévention de l\'allo-immunisation Rhésus D selon le terme.' })],
      imagerie: [o('Échographie pelvienne endovaginale', F, { note: 'Confirmer le diagnostic et la vacuité utérine.' })],
      lettre: [o('Gynécologue obstétricien', F, { note: 'Prise en charge médicale ou chirurgicale selon le choix de la patiente.' })]
    };
  });
  ord('h-syncope', function () {
    return {
      bio: [o('Glycémie capillaire', H, { note: 'Éliminer une hypoglycémie.' })],
      lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Syncope avec cardiopathie connue, ECG anormal, syncope à l\'effort ou traumatisme.' })],
      imagerie: [o('Électrocardiogramme', H, { note: 'Systématique devant toute syncope.' })]
    };
  });
  ord('h-convulsion', function () {
    return {
      bio: [o('Glycémie capillaire', H, { urgency: 'urgent', note: 'Éliminer une hypoglycémie.' })],
      lettre: [o('Urgences : première crise convulsive', H, { urgency: 'urgent', note: 'Première crise ou crise prolongée : appel du 15.' })]
    };
  });
  return C;
});
