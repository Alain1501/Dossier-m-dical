/*
 * Ordonnances rédigées, lot 10 : situations courantes « hors fiche » de l'application (pas de fiche RecoMédicales).
 * Tout ce qui suit est du savoir usuel de pratique, donc marqué « hors fiche, à valider » par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, H = U.H;
  const both = function (ids, fn) { ids.forEach(function (i) { ord(i, fn); }); };
  const kg = function (c) { return c.weight && c.weight.value ? Number(c.weight.value) : null; };
  const penAllergy = function (c) { return (c.allergies || []).some(function (a) { return /penicill|amoxi|beta.?lactam/.test(a.n || ''); }); };
  const para = { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si fièvre ou douleur', text: '1 g jusqu\'à 3 fois par jour si fièvre ou douleur', src: H };

  rx('h-rhume', [
    { label: 'Sérum physiologique, lavage du nez', kind: 'free', text: 'Lavage de chaque narine plusieurs fois par jour, surtout avant les repas et le coucher chez le nourrisson', src: H },
    { when: function (c) { return c.adult; }, label: para.label, sub: para.sub, strength: para.strength, posoInput: para.posoInput, text: para.text, src: H },
  ]);
  ord('h-rhume', function () { return { avoid: [{ text: 'Pas d\'antibiotique dans le rhume. Pas de vasoconstricteur nasal chez l\'enfant, pas d\'antitussif chez le nourrisson.', source: H }] }; });

  rx('h-jambes-lourdes', [
    { when: function (c) { return c.adult; }, label: 'Bas de contention veineuse (classe 2)', kind: 'free', text: 'À enfiler le matin avant le lever, port dans la journée, 1 paire renouvelable tous les 6 mois', note: 'Contre-indiqué en cas d\'artériopathie sévère. Prescription remboursée.', src: H },
  ]);
  ord('h-jambes-lourdes', function (c) {
    const r = { imagerie: [], lettre: [], avoid: [{ text: 'Les veinotoniques n\'ont plus de place démontrée dans l\'insuffisance veineuse chronique.', source: H }] };
    r.imagerie.push(o('Écho-doppler veineux des membres inférieurs', H, { note: 'Bilan d\'une insuffisance veineuse chronique, urgent si suspicion de thrombose veineuse profonde.' }));
    if (re(/ulcere|dermite ocre|hypodermite|varicose|recidiv/)(c)) r.lettre.push(o('Médecine vasculaire ou chirurgie vasculaire', H, { note: 'Insuffisance veineuse compliquée.' }));
    return r;
  });

  ord('h-cannabis', function () { return { lettre: [o('Addictologie (CJC ou CSAPA)', H, { note: 'Consommation problématique de cannabis. Repérage par le questionnaire CAST.' })] }; });
  ord('h3-substances', function () { return { lettre: [o('Addictologie (CSAPA)', H, { urgency: 'rapide', note: 'Consommation de cocaïne, d\'opiacés ou conduite addictive : prise en charge spécialisée, réduction des risques.' })] }; });

  ord('h2-coliques', function () { return { avoid: [{ text: 'Aucun médicament n\'a prouvé son efficacité sur les coliques du nourrisson. Éliminer d\'abord une allergie aux protéines du lait de vache en cas de signes associés.', source: H }] }; });
  rx('h2-dents', [Object.assign({ when: function (c) { return c.infant || c.child; }, label: 'Paracétamol', kind: 'free', text: '15 mg/kg par prise, 4 à 6 fois par jour, 60 mg/kg/j au maximum', note: 'En cas de douleur ou de fièvre légère.' }, { src: H })]);
  ord('h2-dents', function () { return { avoid: [{ text: 'Pas de gel dentaire anesthésique à la lidocaïne ni de collier d\'ambre chez le nourrisson.', source: H }] }; });

  rx('h2-scarlatine', [
    { when: function (c) { return c.adult && !penAllergy(c); }, label: 'Amoxicilline 1 g', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 2/j pendant 6 jours', text: '1 g deux fois par jour pendant 6 jours', note: 'Scarlatine : infection à streptocoque du groupe A confirmée si possible par test rapide.', src: H },
    { when: function (c) { return c.child && !penAllergy(c); }, label: 'Amoxicilline, suspension buvable', kind: 'free', text: '50 mg/kg par jour en 2 prises pendant 6 jours', note: 'Scarlatine de l\'enfant. Éviction scolaire jusqu\'à 2 jours après le début de l\'antibiotique.', src: H },
  ]);
  ord('h2-scarlatine', function () { return { bio: [o('Test rapide d\'orientation diagnostique du streptocoque A (gorge)', H, { note: 'Au cabinet, avant l\'antibiotique.' })] }; });

  rx('h2-piqure', [
    { label: 'Antihistaminique H1 non sédatif', kind: 'free', text: '1 comprimé par jour pendant 3 à 5 jours', note: 'Réaction locale importante ou prurit. Froid local. Molécule et dose selon l\'âge.', src: H },
    { when: function (c) { return re(/anaphyl|malaise|oedeme de quincke|reaction generale|gonflement du visage|dyspnee|urticaire generalise/)(c); },
      label: c => 'Adrénaline auto-injectable ' + ((kg(c) || 70) < 30 ? '0,15 mg' : '0,3 mg'), kind: 'free', text: '1 stylo à garder en permanence sur soi, 2 stylos, injection en cuisse au moindre signe général puis appel du 15', note: 'Réaction systémique à une piqûre d\'hyménoptère. Éducation à l\'usage du stylo, consultation d\'allergologie.', src: H },
  ]);
  ord('h2-piqure', function (c) { return re(/anaphyl|malaise|oedeme de quincke|reaction generale|dyspnee|urticaire generalise/)(c) ? { lettre: [o('Allergologie : bilan de l\'allergie au venin et désensibilisation', H, { note: 'Réaction systémique après piqûre.' })] } : {}; });

  rx('h2-allergie-alim', [
    { when: function (c) { return re(/anaphyl|choc|dyspnee|oedeme de quincke|reaction grave|asthme/)(c); },
      label: c => 'Adrénaline auto-injectable ' + ((kg(c) || 70) < 30 ? '0,15 mg' : '0,3 mg'), kind: 'free', text: '2 stylos à garder en permanence sur soi, injection en cuisse en cas de réaction grave puis appel du 15', note: 'Allergie alimentaire avec réaction sévère. Plan d\'action écrit, projet d\'accueil individualisé à l\'école.', src: H },
  ]);
  ord('h2-allergie-alim', function () { return { lettre: [o('Allergologie : bilan de l\'allergie alimentaire (tests cutanés, IgE spécifiques, test de provocation)', H, { note: 'Éviction ciblée, jamais d\'éviction large sans diagnostic.' })] }; });

  ord('h2-naevus', function (c) { return re(/suspect|change|evolu|saign|asymetr|abcde/)(c) ? { lettre: [o('Dermatologie : examen dermoscopique, exérèse si suspicion', H, { urgency: 'rapide', note: 'Naevus qui change, saigne ou répond aux critères ABCDE.' })] } : {}; });
  ord('h2-carcinome-cutane', function () { return { lettre: [o('Dermatologie : confirmation, biopsie ou exérèse chirurgicale', H, { urgency: 'rapide', note: 'Carcinome cutané ou kératose actinique : photoprotection et surveillance cutanée annuelle.' })] }; });
  ord('h2-lichen', function (c) { return re(/genital|buccal|muqueu|scleroux|atypique|etendu/)(c) ? { lettre: [o('Dermatologie', H, { note: 'Lichen muqueux, génital ou atypique.' })] } : {}; });

  rx('h2-cors', [
    { label: 'Crème kératolytique à l\'urée (10 à 30 %)', kind: 'free', text: '1 application par jour sur la zone de cor ou de callosité', note: 'Associée à un chaussage adapté. Pas de coupe de cor soi-même. Dose hors fiche, à valider.', src: H },
  ]);
  ord('h2-cors', function (c) { return { lettre: [o('Pédicure-podologue : soins de pédicurie et orthèses plantaires', H, { note: c.has('dt1') || c.has('dt2') ? 'Patient diabétique : soins podologiques pris en charge selon le grade de risque de lésion du pied.' : 'Cors ou durillons récidivants.' })] }; });

  rx('h2-escarre', [
    { label: 'Support de prévention de l\'escarre (matelas ou surmatelas, coussin de siège adapté)', kind: 'free', text: 'Location d\'un matelas à pression alternée ou en mousse à mémoire de forme selon le risque', note: 'Changements de position réguliers, soins de la peau, apports protéino-énergétiques.', src: H },
  ]);
  ord('h2-escarre', function () {
    return { ide: [o('Soins infirmiers à domicile : pansement de l\'escarre selon le stade, évaluation de la cicatrisation, mise en place des changements de position', H, { frequency: 'tous les jours ou tous les 2 jours selon le pansement', duration: '1 mois, à renouveler selon l\'évolution' })],
      bio: [o('Albuminémie et NFS', H, { note: 'Recherche d\'une dénutrition et d\'une infection.' })] };
  });

  ord('h2-frottis', function (c) {
    const r = { bio: [] };
    if (c.female && c.years != null) {
      if (c.years >= 25 && c.years < 30) r.bio.push(o('Frottis cervico-utérin, cytologie', H, { note: 'De 25 à 29 ans : cytologie, contrôle à 1 an puis tous les 3 ans après deux frottis normaux.' }));
      if (c.years >= 30 && c.years <= 65) r.bio.push(o('Test HPV à haut risque sur prélèvement cervico-utérin', H, { note: 'De 30 à 65 ans : test HPV tous les 5 ans si négatif. Cytologie en cas de test positif.' }));
    }
    return r;
  });

  both(['h2-phimosis'], function (c) { return { avoid: [{ text: 'Jamais de rétraction forcée du prépuce. Phimosis physiologique de l\'enfant : ne pas traiter avant 7 à 8 ans.', source: H }] }; });

  ord('h2-retention', function () {
    return { bio: [o('Créatininémie avec DFG, ECBU', H, { urgency: 'urgent', note: 'Rétention aiguë d\'urine.' })],
      imagerie: [o('Échographie vésico-rénale', H, { urgency: 'rapide', note: 'Résidu post-mictionnel, retentissement sur le haut appareil.' })],
      lettre: [o('Urgences urologiques : sondage vésical', H, { urgency: 'urgent', note: 'Rétention aiguë d\'urine douloureuse : sondage et recherche de la cause (prostate, médicament anticholinergique, constipation).' })] };
  });

  ord('h3-halitose', function () { return { lettre: [o('Chirurgien-dentiste : bilan bucco-dentaire et parodontal', H, { note: 'Première cause de mauvaise haleine : origine bucco-dentaire.' })] }; });
  ord('h3-vision', function (c) { return { lettre: [o('Ophtalmologie', H, { urgency: re(/brutal|soudain|eclair|rideau|douleur|oeil rouge/)(c) ? 'urgent' : 'rapide', note: 'Baisse de vision : brutale ou douloureuse, urgence ophtalmologique.' })] }; });
  ord('h3-suicide', function () {
    return { lettre: [o('Urgences psychiatriques ou psychiatrie de secteur', H, { urgency: 'urgent', note: 'Crise suicidaire : évaluation du risque, du plan et de l\'accès aux moyens. Numéro national 3114.' })],
      avoid: [{ text: 'Ne pas laisser la personne seule. Limiter les quantités de médicaments délivrées. Retirer l\'accès aux moyens.', source: H }] };
  });

  rx('h3-croup', [
    { when: function (c) { return c.child; }, label: 'Dexaméthasone par voie orale, dose unique', kind: 'free', text: c => kg(c) ? '0,15 à 0,6 mg/kg, soit ' + Math.round(kg(c) * 0.15 * 10) / 10 + ' à ' + Math.round(kg(c) * 0.6 * 10) / 10 + ' mg, en une prise' : '0,15 à 0,6 mg/kg en une prise (poids à peser)', note: 'Laryngite sous-glottique modérée. Stridor de repos ou détresse : urgences, aérosol d\'adrénaline en milieu hospitalier. Dose hors fiche, à valider.', src: H },
  ]);
  ord('h3-croup', function (c) { return re(/repos|detresse|tirage|cyanose|bave/)(c) ? { lettre: [o('Urgences pédiatriques', H, { urgency: 'urgent', note: 'Stridor de repos, tirage ou détresse respiratoire.' })] } : {}; });

  ord('h3-refus-alim', function () { return { lettre: [o('Pédiatrie', H, { note: 'Refus alimentaire persistant ou stagnation staturo-pondérale : courbes de croissance, recherche d\'une cause organique ou relationnelle.' })], avoid: [{ text: 'Ne pas forcer l\'enfant à manger.', source: H }] }; });

  rx('h3-altitude', [
    { when: function (c) { return c.adult && !c.pregnant && !c.takes('sulfamide'); }, label: 'Acétazolamide 125 mg', kind: 'free', text: '1 comprimé deux fois par jour, à débuter la veille de la montée et poursuivre 2 jours après l\'altitude maximale', note: 'Prévention du mal des montagnes en cas de montée rapide. Contre-indiqué en cas d\'allergie aux sulfamides. Dose hors fiche, à valider.', src: H },
  ]);

  rx('h3-engelures', [
    { label: 'Émollient et protection contre le froid', kind: 'free', text: 'Application régulière de crème grasse, gants chauds, éviter les chaleurs brusques', note: 'Si lésions ulcérées ou doigts blancs douloureux récidivants, avis spécialisé (syndrome de Raynaud).', src: H },
  ]);

  return C;
});
