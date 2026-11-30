/*
 * Ordonnances rédigées par situation : médicaments, biologie, imagerie, kinésithérapie, soins infirmiers, lettre,
 * et pratiques à éviter, écrites comme un médecin les rédige et non recopiées des fiches.
 * Chaque entrée porte sa source : 'fiche' ou 'hors fiche, à valider'.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'));
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.addOrders) return C;
  const F = 'fiche', H = 'hors fiche, à valider';
  const mt = function (c) { return c.motifText || ''; };
  const re = function (r) { return function (c) { return r.test(mt(c)); }; };

  function rx(id, list) {
    C.addSuggestion(id, function (c) {
      const out = [];
      list.forEach(function (r) {
        if (r.when && !r.when(c)) return;
        const v = function (k) { return typeof r[k] === 'function' ? r[k](c) : r[k]; };
        const x = { label: v('label'), text: v('text') || '', note: (v('note') || '') + (r.src ? ' [' + r.src + ']' : ''), };
        ['sub', 'strength', 'posoInput', 'kind'].forEach(function (k) { const val = v(k); if (val) x[k] = val; });
        out.push(x);
      });
      return out;
    });
  }
  function ord(id, fn) { C.addOrders(id, fn); }
  const o = function (label, src, extra) { return Object.assign({ label: label, source: src || F }, extra || {}); };

  /* ---------- Panaris ---------- */
  rx('panaris', [
    { label: 'Chlorhexidine aqueuse 0,05 %, bains de doigt', kind: 'free', text: 'Bain antiseptique du doigt 2 à 3 fois par jour, jusqu\'à guérison', note: 'Stade inflammatoire. Ni AINS ni antibiotique local.', src: F },
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', note: 'Antalgie de première intention.', src: F },
    { when: function (c) { return c.adult && (c.has('immunodepression') || c.has('dt1') || c.has('dt2') || c.has('cardiopathie-valv') || re(/evolution defavorable|lymphangite|fievre|collecte/)(c)); },
      label: 'Pristinamycine 500 mg', sub: 'pristinamycine', strength: '500 mg', posoInput: '2 x 2/j pendant 7 jours', text: '1 g, 2 à 3 fois par jour pendant 7 jours',
      note: 'Indiquée si immunodépression, diabète, valvulopathie, complication ou évolution défavorable. Couvre le SARM. Alternatives de la fiche : cloxacilline ou amoxicilline-acide clavulanique 1 g x 3/j.', src: F },
  ]);
  ord('panaris', function (c) {
    const r = { ide: [], imagerie: [], avoid: [] };
    if (re(/collecte|incis|drain|phlyctene|pus/)(c)) r.ide.push(o('Soins infirmiers à domicile : pansement du doigt après incision ou excision', F, { frequency: 'tous les jours la première semaine, puis tous les 2 jours', duration: 'jusqu\'à cicatrisation (2 à 3 semaines)', note: 'Panaris collecté.' }));
    if (re(/corps etranger|osteite/)(c)) r.imagerie.push(o('Radiographie du doigt atteint, face et profil', F, { note: 'Recherche d\'une ostéite ou d\'un corps étranger.' }));
    r.avoid.push({ text: 'Pas d\'AINS ni d\'antibiotique cutané dans un panaris.', source: F });
    return r;
  });

  /* ---------- Syndrome du canal carpien ---------- */
  rx('canal-carpien', [
    { label: 'Orthèse de poignet nocturne en position neutre', kind: 'free', text: 'À porter la nuit pendant 3 mois au maximum', note: 'Première intention. Seul traitement envisagé pendant la grossesse.', src: F },
  ]);
  ord('canal-carpien', function (c) {
    const r = { bio: [], imagerie: [], lettre: [] };
    if (re(/deficit moteur|amyotrophie|deficit du pouce|severe|grave|hypoesthesie marquee/)(c)) {
      r.imagerie.push(o('Électroneuromyogramme (ENMG) des membres supérieurs', F, { note: 'Signe de gravité ou chirurgie envisagée.' }));
      r.lettre.push(o('Chirurgie de la main', F, { note: 'Syndrome du canal carpien avec signe de gravité ou échec du traitement médical.' }));
    }
    if (re(/doute diagnostique|atypique/)(c)) r.imagerie.push(o('Échographie du nerf médian au canal carpien, ou ENMG', F, { note: 'Doute diagnostique.' }));
    return r;
  });

  /* ---------- Épicondylite ---------- */
  rx('epicondylite', [
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', src: F },
    { label: 'Diclofénac 1 % gel', kind: 'free', text: '1 application 2 à 3 fois par jour sur la zone douloureuse', note: 'Efficacité modeste à court terme. Pas d\'AINS oral nécessaire.', src: F },
  ]);
  ord('epicondylite', function (c) {
    const r = { kine: [], imagerie: [] };
    r.kine.push(o('Kinésithérapie : rééducation du coude et du poignet (étirements, renforcement excentrique des extenseurs)', F, { sessions: 10, note: 'Efficacité très limitée selon la fiche. Associer repos et évitement des gestes responsables.' }));
    if (re(/atypique|resistant|persist|chronique/)(c)) {
      r.imagerie.push(o('Radiographie du coude, face et profil', F, { note: 'Forme atypique ou résistante.' }));
      r.imagerie.push(o('Échographie du coude', F, { note: 'Forme atypique ou résistante.' }));
    }
    return r;
  });

  /* ---------- Arrêt du tabac ---------- */
  rx('tabac', [
    { when: function (c) { return c.adult && c.smoker && !c.pregnant && !c.breastfeeding && re(/echec|rechute|dependance forte|forte dependance|champix|varenicline/)(c); },
      label: 'Varénicline', sub: 'varénicline', strength: '1 mg', posoInput: '1 x 2/j pendant 12 semaines',
      text: '0,5 mg par jour 3 jours, puis 0,5 mg 2 fois par jour 4 jours, puis 1 mg 2 fois par jour, 12 semaines renouvelables 1 fois',
      note: 'Après échec des substituts et en cas de forte dépendance. Contre-indiquée pendant la grossesse et l\'allaitement. Débuter 1 à 2 semaines avant l\'arrêt. Arrêt immédiat si symptômes neuropsychiatriques.', src: F },
  ]);
  ord('tabac', function () { return { avoid: [{ text: 'Acupuncture, hypnose et activité physique seules : efficacité non démontrée, inoffensifs si le patient y tient.', source: F }] }; });

  /* ---------- Grippe ---------- */
  rx('grippe', [
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si fièvre ou douleur', text: '1 g jusqu\'à 3 fois par jour si fièvre ou douleur', note: 'Pas d\'antitussif ni de fluidifiant bronchique : inefficaces.', src: F },
    { when: function (c) { return c.senior || c.pregnant || c.has('dt1') || c.has('dt2') || c.has('ic') || c.has('bpco') || c.has('asthme') || c.has('immunodepression') || (c.bmi != null && c.bmi >= 40); },
      label: 'Oseltamivir 75 mg', sub: 'oseltamivir', strength: '75 mg', posoInput: '1 x 2/j pendant 5 jours', text: '1 gélule 2 fois par jour pendant 5 jours',
      note: 'Patient à risque de grippe grave, à débuter dans les 48 heures après le début des symptômes (même pendant la grossesse). Non remboursé hors pandémie. Durée de 5 jours hors fiche, à valider.', src: F },
  ]);
  ord('grippe', function () { return { avoid: [{ text: 'Antitussifs et fluidifiants bronchiques inefficaces dans la grippe.', source: F }] }; });

  /* ---------- Énurésie nocturne ---------- */
  rx('enuresie', [
    { when: function (c) { return c.child && c.years >= 6 && re(/polyurie nocturne|desmopressine|echec/)(c); },
      label: 'Desmopressine 120 µg lyophilisat oral', kind: 'free', text: '1 lyophilisat 30 à 60 minutes avant le coucher pendant 3 mois (maximum 360 µg), demi-dose 14 jours avant l\'arrêt',
      note: 'Indiquée en cas de polyurie nocturne. Succès variable, rechutes fréquentes à l\'arrêt. Ionogramme trimestriel.', src: F },
  ]);
  ord('enuresie', function (c) {
    const r = { lettre: [], avoid: [{ text: 'Pas d\'antidépresseur tricyclique. Hypnose, psychothérapie, acupuncture, homéopathie et chiropraxie : efficacité non démontrée.', source: F }] };
    if (re(/diurne|echec|infections? urinaires? recidivante|neurolog/)(c)) r.lettre.push(o('Urologie pédiatrique', F, { note: 'Échec des mesures hygiéno-diététiques, symptômes urinaires diurnes, symptômes sévères ou neurologiques, ou infections urinaires récidivantes.' }));
    return r;
  });

  /* ---------- Bartholinite ---------- */
  ord('bartholinite', function () {
    return { lettre: [o('Urgences gynécologiques', F, { urgency: 'urgent', note: 'Bartholinite aiguë : drainage chirurgical.' })],
      avoid: [{ text: 'Antibiothérapie non indiquée dans la plupart des cas : le traitement est chirurgical.', source: F }] };
  });

  /* ---------- Hypoglycémie du diabétique ---------- */
  rx('hypoglycemie', [
    { when: function (c) { return c.takes('insuline') && re(/niveau 2|niveau 3|grave|inconscien|repet|recidiv|< ?0,54/)(c); },
      label: 'Glucagon nasal 3 mg unidose', kind: 'free', text: '1 pulvérisation nasale en cas d\'hypoglycémie avec trouble de conscience, 2 unidoses à garder à portée de l\'entourage',
      note: 'Sous insuline avec hypoglycémie de niveau 2 ou 3 (< 0,54 g/L) : glucagon avec éducation de l\'entourage. Appeler le SAMU en l\'absence d\'effet sous 10 à 15 minutes. Nombre d\'unidoses hors fiche, à valider.', src: F },
  ]);
  ord('hypoglycemie', function (c) {
    const r = { lettre: [] };
    if (re(/repet|recidiv|niveau 2|niveau 3|< ?0,54/)(c)) r.lettre.push(o('Endocrinologie-diabétologie', F, { note: 'Hypoglycémies répétées : confirmation sur glycémie veineuse et bilan spécialisé, urgent si niveau 2 ou 3.' }));
    return r;
  });

  /* ---------- Hémochromatose ---------- */
  ord('hemochromatose', function (c) {
    const r = { bio: [], imagerie: [], lettre: [] };
    r.bio.push(o('Ferritinémie et coefficient de saturation de la transferrine, le matin', F, { note: 'À contrôler si anormal.' }));
    if (re(/hyperferritin|ferritine elevee|saturation elevee/)(c)) {
      r.bio.push(o('NFS, CRP, ASAT, ALAT, PAL, GGT, bilirubine, CPK, réticulocytes, haptoglobine, glycémie à jeun, bilan lipidique', F, { note: 'Bilan d\'une hyperferritinémie, à jeun.' }));
      r.lettre.push(o('Hépato-gastro-entérologie', F, { note: 'Hyperferritinémie avec coefficient de saturation supérieur à 45 % (50 % chez l\'homme) : confirmation diagnostique et recherche du variant C282Y.' }));
    }
    return r;
  });

  /* ---------- Dysphonie ---------- */
  ord('dysphonie', function (c) {
    const r = { lettre: [], kine: [], avoid: [{ text: 'Sans laryngoscopie ni évaluation spécialisée : ni corticoïdes ni traitement anti-reflux. Aucun examen complémentaire avant la laryngoscopie, sauf signe d\'appel.', source: F }] };
    if (re(/persist|trainante|plus de (4|quatre) semaines|1 mois|un mois|fumeur|tabac|dysphagie|dyspnee|stridor|chirurgie cervicale|irradiation|chanteu|enseignant|professionnel/)(c))
      r.lettre.push(o('Oto-rhino-laryngologie, laryngoscopie', F, { urgency: 'rapide', note: 'Dysphonie persistant au-delà de 4 semaines, ou plus tôt en cas de profession vocale, tabagisme, chirurgie ou irradiation cervicale, dysphagie, dyspnée ou stridor.' }));
    if (re(/orthophon|professionnel|qualite de vie|chanteu|enseignant/)(c))
      r.kine.push(o('Orthophonie : rééducation vocale', F, { sessions: 10, note: 'Après diagnostic posé par la laryngoscopie, si retentissement professionnel ou sur la qualité de vie.' }));
    return r;
  });

  /* ---------- Bursite ---------- */
  rx('bursite', [
    { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', note: 'Bursite non septique : glaçage, élévation, repos de l\'articulation, réévaluation à 48 heures.', src: F },
  ]);
  ord('bursite', function (c) {
    const r = { imagerie: [], kine: [], lettre: [], bio: [], avoid: [{ text: 'Infiltration de corticoïdes intra-bursale inutile dans les bursites par chocs répétés.', source: F }] };
    if (re(/septique|traumat|fracture|chute|choc|corps etranger|atypique/)(c)) r.imagerie.push(o('Radiographies de l\'articulation, face et profil', F, { note: 'Contexte septique ou traumatique : fracture, calcification, déformation osseuse, corps étranger.' }));
    if (re(/genou|coude/)(c)) r.imagerie.push(o('Échographie de la bourse, avec ponction bactériologique si besoin', F, { note: 'Atteinte du genou ou du coude.' }));
    if (re(/septique|fievre|sepsis/)(c)) {
      r.bio.push(o('NFS, CRP', F, { note: 'Suspicion de bursite septique.' }));
      r.lettre.push(o('Avis spécialisé en urgence (rhumatologie ou orthopédie)', F, { urgency: 'urgent', note: 'Suspicion de bursite septique : prélèvements cytobactériologiques et antibiothérapie anti-staphylococcique.' }));
    }
    if (re(/epaule|sous.?acromial|sous.?deltoid/)(c)) r.kine.push(o('Kinésithérapie : rééducation de l\'épaule (mobilisation, renforcement de la coiffe)', F, { sessions: 10, note: 'Bursite de l\'épaule.' }));
    return r;
  });

  /* ---------- Mastodynie ---------- */
  rx('mastodynie', [
    { when: function (c) { return c.female; }, label: 'Diclofénac 1 % gel', kind: 'free', text: '1 application sur le sein douloureux 2 à 3 fois par jour pendant la période douloureuse',
      note: 'Utilisation hors AMM selon la fiche. Associer réassurance, brassière ample et soutien psychologique si besoin.', src: F },
  ]);
  ord('mastodynie', function (c) {
    const r = { imagerie: [], bio: [], avoid: [] };
    if (re(/masse|nodule|anomalie|focale|ecoulement|asymetr|retraction/)(c) || (c.years != null && c.years >= 50 && re(/depistage/)(c))) {
      r.imagerie.push(o('Mammographie bilatérale', F, { note: 'Anomalie à l\'examen clinique ou douleur focale.' }));
      r.imagerie.push(o('Échographie mammaire bilatérale', F, { note: 'Anomalie à l\'examen clinique ou douleur focale.' }));
    }
    if (re(/galactorrhee|cycles? (anormal|irregulier)|hirsutisme|hypothyroid/)(c)) r.bio.push(o('Bilan hormonal : TSH, prolactine', F, { note: 'Signes d\'endocrinopathie. Détail du bilan à préciser selon la clinique (hors fiche, à valider).' }));
    if (!r.imagerie.length) r.avoid.push({ text: 'Mastodynie isolée sans anomalie à l\'examen : aucun bilan d\'imagerie, ni modification du dépistage habituel.', source: F });
    return r;
  });

  /* ---------- Molluscum contagiosum ---------- */
  ord('molluscum', function (c) {
    const r = { lettre: [] };
    if (re(/visage|nombreux|persist|extension|etendu/)(c)) r.lettre.push(o('Dermatologie : curetage ou cryothérapie à l\'azote liquide', F, { note: 'Atteinte du visage, lésions nombreuses ou persistantes. Anesthésie locale possible par crème de lidocaïne.' }));
    return r;
  });

  C.ou = { rx: rx, ord: ord, o: o, re: re, F: F, H: H };
  return C;
});
