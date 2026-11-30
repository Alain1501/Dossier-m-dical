/* Ordonnances rédigées, lot 6 : urgences, infectiologie, urologie, voyage, dermatologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const penAllergy = function (c) { return (c.allergies || []).some(function (a) { return /penicill|amoxi|beta.?lactam/.test(a.n || ''); }); };

  ord('priapisme', function () {
    return { lettre: [o('Urgences urologiques', F, { urgency: 'urgent', note: 'Érection de plus de 4 heures sans stimulation : urgence thérapeutique. Bilan aux urgences (NFS, TP, TCA, gaz du sang caverneux).' })] };
  });

  ord('guillain-barre', function () {
    return { lettre: [o('Urgences neurologiques : hospitalisation, ponction lombaire et électroneuromyogramme', F, { urgency: 'urgent', note: 'Suspicion de syndrome de Guillain-Barré : risque de défaillance respiratoire. Échanges plasmatiques ou immunoglobulines à débuter sans délai.' })] };
  });

  ord('pile-bouton', function () {
    return { lettre: [o('Urgences : radiographie thoracique de face, endoscopie digestive haute selon le résultat', F, { urgency: 'urgent', note: 'Prise en charge hospitalière immédiate, lésions muqueuses possibles en 2 heures. Enfant laissé à jeun, ne pas faire vomir.' })] };
  });

  rx('endocardite', [
    { when: function (c) { return (c.has('cardiopathie-valv') || re(/prothese valvulaire|antecedent d.endocardite/)(c)) && re(/dentaire|extraction|dentiste|detartrage|chirurgie buccale/)(c) && !penAllergy(c); },
      label: 'Amoxicilline 500 mg, antibioprophylaxie dentaire', sub: 'amoxicilline', strength: '500 mg', posoInput: '4 comprimés en 1 prise', text: c => c.child ? '50 mg/kg en prise unique, 30 à 60 minutes avant le geste' : '2 g en prise unique, 30 à 60 minutes avant le geste',
      note: 'Soins dentaires à risque chez un patient à haut risque d\'endocardite (extraction, chirurgie, perforation de la muqueuse orale).', src: F },
    { when: function (c) { return (c.has('cardiopathie-valv') || re(/prothese valvulaire|antecedent d.endocardite/)(c)) && re(/dentaire|extraction|dentiste|detartrage|chirurgie buccale/)(c) && penAllergy(c); },
      label: 'Azithromycine 500 mg, antibioprophylaxie dentaire', sub: 'azithromycine', strength: '500 mg', posoInput: '1 en prise unique', text: '500 mg en prise unique, 30 à 60 minutes avant le geste',
      note: 'Allergie à la pénicilline. Patient à haut risque d\'endocardite.', src: F },
  ]);
  ord('endocardite', function (c) {
    const r = { bio: [], lettre: [] };
    if (re(/fievre|souffle|suspicion|purpura|embolie|ischemi/)(c)) {
      r.bio.push(o('Hémocultures, avant toute antibiothérapie', F, { urgency: 'urgent', note: 'Suspicion d\'endocardite infectieuse.' }));
      r.lettre.push(o('Urgences cardiologiques', F, { urgency: 'urgent', note: 'Toute suspicion d\'endocardite est une urgence médicale.' }));
    }
    return r;
  });

  rx('ejaculation-precoce', [
    { when: function (c) { return c.male && c.adult && !c.takes('nitre'); }, label: 'Dapoxétine 30 mg', sub: 'dapoxétine', strength: '30 mg', posoInput: '1 à la demande', text: '1 comprimé 1 à 3 heures avant le rapport, sans dépasser un comprimé par 24 heures',
      note: 'Éjaculation prématurée primaire, en association aux conseils psychosexologiques. Non remboursé. Posologie de la prise à la demande hors fiche, à valider.', src: F },
  ]);
  ord('ejaculation-precoce', function (c) {
    const r = { bio: [], lettre: [] };
    if (re(/hyperthyroid|palpitation|amaigrissement|tremblement/)(c)) r.bio.push(o('TSH', F, { note: 'Suspicion d\'hyperthyroïdie.' }));
    r.lettre.push(o('Sexologue, andrologue ou urologue', F, { note: 'En cas de réponse insuffisante au traitement. Sexothérapie cognitivo-comportementale en première ligne.' }));
    return r;
  });

  rx('lucite', [
    { when: function (c) { return re(/prurit|demangeaison|eruption/)(c); }, label: 'Antihistaminique H1 non sédatif', kind: 'free', text: '1 comprimé par jour pendant la poussée', note: 'Pour le prurit. Guérison sans séquelle en moins de 3 semaines. Molécule à choisir selon le patient (hors fiche, à valider).', src: F },
    { label: 'Crème solaire SPF 50+ à fort indice UVA', kind: 'free', text: 'Application avant l\'exposition, renouvelée toutes les 2 heures', note: 'Prévention : vêtements couvrants, exposition progressive, éviter les heures les plus chaudes.', src: F },
  ]);
  ord('lucite', function (c) {
    const r = { lettre: [] };
    if (re(/severe|atypique|qualite de vie|lupus/)(c)) r.lettre.push(o('Dermatologie', F, { note: 'Forme sévère, atypique ou altérant la qualité de vie.' }));
    return r;
  });

  rx('voyage', [
    { label: 'Répulsif cutané anti-moustiques', kind: 'free', text: 'Application sur les parties découvertes, à renouveler selon la durée de protection indiquée', note: 'Associé à la prévention des piqûres. Choisir selon l\'âge et la grossesse (hors fiche, à valider).', src: F },
  ]);
  ord('voyage', function () {
    return { avoid: [{ text: 'Rédiger les ordonnances de voyage en DCI et en double. Transporter les médicaments en bagage cabine dans leur emballage d\'origine. Vaccins du voyage non injectables en pharmacie.', source: F }] };
  });

  return C;
});
