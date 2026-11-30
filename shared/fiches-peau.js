/*
 * Fiches de la bibliothèque transformées en conduites à tenir : infections cutanées, mycoses, parasitoses, borréliose.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesPeau) return C;
  C._fichesPeau = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;
  const penAllergy = function (c) { return c.allergic(/penicill|amoxicill|clavulan|beta.?lactamine/).length > 0; };
  const perKgText = function (c, mg, max, doses) {
    const w = c.weight && c.weight.value;
    if (!w) return mg + ' mg/kg/j en ' + doses + ' prises (poids non noté dans le dossier : à peser)';
    let day = Math.round(w * mg); const capped = max && day > max; if (capped) day = max;
    return mg + ' mg/kg/j = ' + day + ' mg/j en ' + doses + ' prises (' + Math.round(day / doses) + ' mg par prise)' + (capped ? ', plafonné' : '') + ', poids ' + fmt(w) + ' kg du ' + C.frDate(c.weight.date);
  };

  /* ================== ÉRYSIPÈLE ================== */
  C.fiche({
    id: 'erysipele', label: 'Érysipèle, jambe rouge chaude et douloureuse', lib: R + 'erysipele',
    match: [/erysipele/, /dermohypodermite/, /cellulite infectieuse/, /jambe (rouge|chaude|inflammatoire)/, /placard (rouge|inflammatoire)/],
    alerts: [
      { sev: 'danger', when: function () { return true; }, title: 'Fasciite nécrosante à éliminer', text: 'Douleur disproportionnée, bulles hémorragiques, nécrose, état de choc : appeler le 15.', key: 'nec', dedupe: 'fasciite' },
      { sev: 'warning', when: function (c) { return c.takes('ains') || c.takes('corticoide'); }, title: 'AINS ou corticoïde au long cours', text: 'Critère d\'hospitalisation de l\'érysipèle.', key: 'ains' },
      { sev: 'warning', when: function (c) { return c.has('dt1') || c.has('dt2') || c.has('ic') || c.has('irc') || c.has('immunodepression') || c.has('ethylisme') || c.senior; }, title: 'Terrain fragile : hospitalisation à discuter', text: 'Diabète, insuffisance cardiaque ou rénale, immunodépression, alcool, personne âgée polypathologique : la prise en charge ambulatoire n\'est possible que si le tableau est typique, sans signe de gravité.', key: 'terrain' },
      { sev: 'warning', when: function (c) { return c.takes('avk'); }, title: 'AVK', text: 'Contrôler l\'INR sous antibiotique.', key: 'avk' },
    ],
    steps: [
      { phase: 'examen', title: 'Porte d\'entrée, signes locaux et généraux', key: 'ex', text: 'Intertrigo, ulcère, plaie, dermatose. Tracer les limites de l\'érythème au feutre. Rechercher thrombose veineuse si doute.' },
      { phase: 'examens', title: 'Bilan seulement selon les comorbidités', key: 'bio', text: 'Pas de bilan systématique ; glycémie, créatinine, NFS, CRP si diabète, insuffisance rénale, signes généraux.', exam: ['NFS', 'CRP', 'Créatinine', 'Glycémie'] },
      { phase: 'suivi', title: 'Réévaluation à 48-72 heures', key: 'suivi', text: 'Absence d\'amélioration à 24-48 heures : hospitalisation. Traiter la porte d\'entrée ; contention veineuse en cas d\'insuffisance veineuse ou de lymphœdème pour prévenir les récidives.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !penAllergy(c); },
        label: 'Amoxicilline 1 g', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 3/j pendant 7 jours',
        text: function (c) { return perKgText(c, 50, 6000, 3) + ', pendant 7 jours'; },
        note: function (c) { const d = dfg(c); return 'Érysipèle non compliqué, tableau typique (HAS/SPILF 2024). Réévaluer à 48-72 heures.' + (d != null && d < 30 ? ' DFG ' + Math.round(d) + ' : adapter la posologie.' : ''); } },
      { when: function (c) { return c.adult && penAllergy(c); },
        label: 'Clindamycine 600 mg', sub: 'clindamycine', strength: '600', posoInput: '1 x 3/j pendant 7 jours',
        text: function (c) { return '600 mg 3 fois par jour' + (c.weight && c.weight.value > 100 ? ' (4 fois par jour au-delà de 100 kg)' : '') + ' pendant 7 jours'; },
        note: 'Allergie à la pénicilline documentée. Alternative : pristinamycine 1 g × 3/j pendant 7 jours. Risque de colite à C. difficile.' },
    ],
  });

  /* ================== IMPÉTIGO / FURONCLE ================== */
  C.fiche({
    id: 'impetigo', label: 'Impétigo, furoncle, abcès, folliculite', lib: R + 'infection-cutanee-bacterienne',
    match: [/impetigo/, /furoncle/, /abces cutane/, /folliculite/, /croutes? jaune/, /anthrax/, /sycosis/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('immunodepression') || c.has('dt1') || c.has('dt2'); }, title: 'Terrain à risque', text: 'Immunodépression ou diabète : antibiothérapie générale plus large.', key: 'terrain' },
    ],
    steps: [
      { phase: 'conseils', title: 'Soins locaux quotidiens', key: 'soins', text: 'Lavage à l\'eau et au savon 1 à 2 fois par jour, pansement ou éviction de la collectivité 3 jours. Furoncle : ne pas manipuler, incision évacuatrice si collecté.' },
      { phase: 'traitement', title: 'Impétigo peu étendu', key: 'peu', text: 'Moins de 6 lésions (5 chez l\'enfant), moins de 2 % de la surface cutanée, sans extension rapide : mupirocine 2 à 3 fois par jour pendant 5 à 7 jours.' },
      { phase: 'traitement', title: 'Impétigo grave, ecthyma, immunodépression', key: 'grave', text: 'Prélèvement bactériologique. Adulte : pristinamycine 1 g × 3/j ou céfalexine 2-4 g/j pendant 7 jours. Enfant : amoxicilline-acide clavulanique 80 mg/kg/j ou céfalexine 50 mg/kg/j (max 4 g) pendant 7 jours.' },
      { phase: 'traitement', title: 'Furoncle compliqué', key: 'furoncle', text: 'Âge < 1 an, comorbidité, taille > 5 cm, fièvre : clindamycine 600 mg × 3/j (4/j si poids > 100 kg).' },
    ],
    rx: [
      { when: function (c) { return /impetigo|croute/.test(c.motifText || ''); },
        label: 'Mupirocine 2 % pommade', kind: 'free', text: '1 application 2 à 3 fois par jour pendant 5 à 7 jours, après lavage', note: 'Impétigo peu étendu uniquement.' },
      { when: function (c) { return c.adult && /impetigo|ecthyma|furoncle|abces/.test(c.motifText || ''); },
        label: 'Pristinamycine 500 mg', sub: 'pristinamycine', strength: '500 mg', posoInput: '2 x 3/j pendant 7 jours', text: '2 comprimés (1 g) 3 fois par jour pendant 7 jours', note: 'Impétigo grave de l\'adulte ou infection staphylococcique compliquée. Couvre le SARM.' },
    ],
  });

  /* ================== MYCOSES ================== */
  C.fiche({
    id: 'mycoses', label: 'Mycose, candidose, intertrigo, pityriasis versicolor', lib: R + 'mycoses-dermatophytes-candidoses',
    match: [/mycose/, /candidose/, /muguet/, /intertrigo/, /herpes circine/, /pityriasis versicolor/, /teigne/, /onychomycose/, /pied d.?athlete/, /dermatophyt/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('avk'); }, title: 'AVK et azolés', text: 'Fluconazole : augmentation de l\'INR.', key: 'avk' },
      { sev: 'warning', when: function (c) { return c.takes('statine'); }, title: 'Statine et azolé par voie orale', text: 'Fluconazole : risque musculaire avec simvastatine ou atorvastatine.', key: 'statine' },
      { sev: 'info', when: function (c) { return c.takes('corticoide') || c.has('dt1') || c.has('dt2'); }, title: 'Facteur favorisant des candidoses', text: 'Diabète ou corticothérapie (y compris inhalée) : contrôler.', key: 'fav' },
    ],
    steps: [
      { phase: 'examens', title: 'Prélèvement mycologique si doute', key: 'myco', text: 'Teigne ou onychomycose, atypie clinique, lésions chroniques ou récidivantes, échec d\'un traitement adapté. À distance de tout traitement (cutané 15 jours, ongle topique 2 mois).', exam: ['Prélèvement mycologique'] },
      { phase: 'traitement', title: 'Traitement local de première intention', key: 'ttt', text: 'Candidose buccale : miconazole 2 % gel 2,5 mL × 4/j 7 à 14 jours. Candidose vaginale : fluconazole 150 mg dose unique ou éconazole ovule LP 1 à 3 jours. Intertrigo : éconazole 1 % ou ciclopirox 1 % crème × 2/j 14 à 28 jours. Herpès circiné : éconazole 1 % × 2/j 14 à 21 jours. Pityriasis versicolor : kétoconazole 2 % gel ou terbinafine 1 % crème. Traitement général seulement pour teigne, onyxis avec atteinte matricielle, candidoses buccale et vaginale récidivantes.' },
    ],
    rx: [
      { when: function (c) { return /candidose vaginale|mycose vaginale|pertes? blanches?/.test(c.motifText || '') && c.female && !c.pregnant && !c.takes('avk') && !c.takes('statine'); },
        label: 'Fluconazole 150 mg', sub: 'fluconazole', strength: '150 mg', posoInput: '1 MDS', text: '1 gélule en dose unique', note: 'Candidose vaginale aiguë. Éconazole ovule 1 à 3 jours en alternative (grossesse).' },
      { when: function (c) { return /candidose vaginale|mycose vaginale|pertes? blanches?/.test(c.motifText || '') && c.female && c.pregnant; },
        label: 'Éconazole ovule LP', kind: 'free', text: '1 ovule le soir (1 à 3 jours selon la spécialité)', note: 'Grossesse : voie locale uniquement.' },
      { when: function (c) { return /intertrigo|herpes circine|dermatophyt|pied d/.test(c.motifText || ''); },
        label: 'Éconazole 1 % crème', kind: 'free', text: '1 application matin et soir pendant 14 à 28 jours (intertrigo) ; 14 à 21 jours (herpès circiné)', note: 'Mesures associées : séchage soigneux des plis, éviction de l\'humidité.' },
      { when: function (c) { return /muguet|candidose (buccale|orale)/.test(c.motifText || ''); },
        label: 'Miconazole 2 % gel buccal', kind: 'free', text: '2,5 mL 4 fois par jour pendant 7 à 14 jours, après les repas', note: 'Interaction avec les AVK (potentialisation) et la simvastatine : éviter si possible.' },
    ],
  });

  /* ================== POUX ================== */
  C.fiche({
    id: 'poux', label: 'Poux, pédiculose', lib: R + 'pediculoses',
    match: [/pou[xs]\b/, /pediculose/, /lentes/, /phtiriase/, /morpions/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('asthme'); }, title: 'Asthme', text: 'Sprays antipoux contre-indiqués.', key: 'asthme' },
      { sev: 'info', when: function (c) { return c.pregnant || (c.years != null && c.years < 12); }, title: 'Huiles essentielles contre-indiquées', text: 'Enfant et femme enceinte : pas d\'huiles essentielles. Diméticone possible pendant la grossesse.', key: 'he' },
    ],
    steps: [
      { phase: 'traitement', title: 'Diméticone à J1 et J7, peigne fin', key: 'ttt', text: 'Diméticone lotion (produit inflammable), respecter les délais, rincer au shampooing doux, élentage au peigne fin 30 minutes sur cheveux humides. Répéter à J7 (ou J10). Contrôle à J12. Examiner et traiter simultanément tout l\'entourage atteint.' },
      { phase: 'conseils', title: 'Linge et école', key: 'linge', text: 'Lavage à 60 °C ou isolement 10 jours. Prévenir l\'école ; éviction non obligatoire sous réserve de traitement et d\'absence d\'impétigo. Poux de cils ou pubiens : IST (signalement chez l\'enfant), perméthrine crème 5 % ou diméticone, renouveler à J7-10.' },
    ],
    rx: [
      { when: function () { return true; }, label: 'Diméticone 4 % lotion', kind: 'free', text: '1 application sur cheveux secs, selon la durée du produit, puis shampooing doux, élentage ; renouveler à J7', note: 'Possible pendant la grossesse. Ne jamais utiliser de shampooings antipoux.' },
    ],
  });

  /* ================== LYME ================== */
  C.fiche({
    id: 'lyme', label: 'Piqûre de tique, érythème migrant, Lyme', lib: R + 'maladie-lyme',
    match: [/(^| )tiques?( |$)/, /lyme/, /erytheme migrant/, /borreliose/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.allergic(/doxycyclin|cyclin/).length > 0 || c.pregnant || (c.years != null && c.years < 8); }, title: 'Doxycycline déconseillée', text: 'Grossesse, enfant < 8 ans ou allergie aux cyclines : amoxicilline (voir la fiche).', key: 'dox' },
    ],
    steps: [
      { phase: 'examen', title: 'Extraction de la tique et surveillance 30 jours', key: 'ext', text: 'Extraire le plus vite possible au tire-tique ou à la pince fine, désinfecter, noter la date. Risque d\'infection faible (1 à 4 %). Aucune sérologie ni antibiotique systématique après une simple piqûre.' },
      { phase: 'traitement', title: 'Érythème migrant : antibiothérapie', key: 'em', text: 'Diagnostic clinique, survenue dans les 30 jours. Doxycycline 200 mg/j pendant 10 jours. Auto-surveillance de la disparition dans le mois.' },
      { phase: 'examens', title: 'Formes disséminées : non urgentes', key: 'dis', text: 'Sérologie (ELISA puis Western blot) seulement avec notion de piqûre et signes évocateurs, avec avis spécialisé.' },
    ],
    rx: [
      { when: function (c) { return /erytheme migrant|lyme|borreliose/.test(c.motifText || '') && c.adult && !c.pregnant && !c.allergic(/doxycyclin|cyclin/).length; },
        label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '2 x 1/j pendant 10 jours', text: '200 mg par jour (1 comprimé matin et soir) pendant 10 jours, au repas, avec un grand verre d\'eau', note: 'Érythème migrant. Photosensibilisation.' },
    ],
  });

  /* ================== PANARIS ================== */
  C.fiche({
    id: 'panaris', label: 'Panaris, doigt infecté', lib: R + 'panaris',
    match: [/panaris/, /doigt (rouge|gonfle|infecte)/, /tour.?niole/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('dt1') || c.has('dt2') || c.has('immunodepression') || c.has('cardiopathie-valv'); }, title: 'Terrain à risque : antibiothérapie indiquée', text: 'Immunodépression, diabète, valvulopathie ou évolution défavorable.', key: 'terrain' },
      { sev: 'danger', when: function (c) { return c.takes('ains'); }, title: 'AINS dans un panaris', text: 'À ne pas utiliser.', key: 'ains' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Porte d\'entrée, tétanos, profession', key: 'q', text: 'Vérifier la vaccination antitétanique. Arrêt de travail systématique en industrie agro-alimentaire ou restauration.' },
      { phase: 'traitement', title: 'Stade inflammatoire : bains antiseptiques', key: 'bain', text: 'Chlorhexidine, povidone iodée ou hexamidine 2 à 3 fois par jour, ou bains d\'eau chaude 10 à 15 minutes 3 à 4 fois par jour. Pas d\'AINS ni d\'antibiotique local. Paracétamol.' },
      { phase: 'orientation', title: 'Stade collecté : incision', key: 'inc', text: 'Panaris collecté non grave : incision, drainage et désinfection. Réévaluation à 48 heures.' },
    ],
    rx: [
      { when: function (c) { return c.adult && (c.has('dt1') || c.has('dt2') || c.has('immunodepression') || c.has('cardiopathie-valv')) && !penAllergy(c); },
        label: 'Amoxicilline-acide clavulanique 1 g', sub: 'amoxicilline acide clavulanique', strength: '1 g', posoInput: '1 x 3/j pendant 7 jours', text: '1 g 3 fois par jour pendant 7 jours', note: 'Panaris sur terrain à risque. Alternatives : pristinamycine 1 g × 2-3/j ou cloxacilline 50 mg/kg/j.' },
      { when: function (c) { return c.adult && (c.has('dt1') || c.has('dt2') || c.has('immunodepression') || c.has('cardiopathie-valv')) && penAllergy(c); },
        label: 'Pristinamycine 500 mg', sub: 'pristinamycine', strength: '500 mg', posoInput: '2 x 2/j pendant 7 jours', text: '2 comprimés (1 g) 2 à 3 fois par jour pendant 7 jours', note: 'Allergie à la pénicilline. Couvre le SARM.' },
    ],
  });

  return C;
});
