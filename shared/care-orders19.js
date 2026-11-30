/* Ordonnances rédigées, lot 19 : infections courantes, ORL, pneumologie, digestif, rhumatologie, IST. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = function (id, fn) { C.addOrders(id, fn, true); }, o = function (label, src, extra) { const x = U.o(label, src, extra); if (extra && extra.urgency === 'urgent' && /urgence|samu|hospitalis/i.test(label)) x.redflag = true; return x; }, re = U.re, F = U.F, H = U.H;
  const ist = function () { return [o('Sérologie du VIH', H), o('Sérologie de la syphilis', H), o('Antigène HBs, anticorps anti-HBs et anti-HBc', H), o('Sérologie du VHC', H)]; };

  /* ---------- ORL et pneumologie ---------- */
  ord('angine', function () {
    return { bio: [o('Test de diagnostic rapide du streptocoque A, au cabinet', H, { note: 'Avant toute antibiothérapie chez l\'enfant de plus de 3 ans et l\'adulte.' })],
      lettre: [o('ORL ou urgences', H, { urgency: 'urgent', note: 'Trismus, voussure du voile, dysphagie majeure, détresse respiratoire ou suspicion de phlegmon.' })],
      avoid: [{ text: 'Pas d\'antibiotique si le test de diagnostic rapide est négatif. Pas de corticoïde ni d\'AINS en cure courte systématique.', source: H }] };
  });
  ord('otite', function () {
    return { lettre: [o('ORL', H, { note: 'Otites récidivantes, otite séromuqueuse persistante au-delà de 3 mois ou complication (mastoïdite).' })],
      avoid: [{ text: 'Pas d\'antibiotique systématique en cas d\'otite congestive ou séro-muqueuse. Pas de gouttes auriculaires en cas de perforation du tympan sans avis.', source: H }] };
  });
  ord('sinusite', function (c) {
    return { imagerie: [], lettre: [o('ORL ou urgences', H, { urgency: 'urgent', note: 'Œdème palpébral, trouble visuel, céphalée intense ou signe neurologique : suspicion de complication.' })],
      avoid: [{ text: 'Pas d\'imagerie (radiographie des sinus, scanner) en première intention d\'une rhinosinusite aiguë.', source: H }] };
  });
  ord('sinusite-chronique', function () {
    return { imagerie: [o('Scanner des sinus sans injection', H, { note: 'Symptômes persistants au-delà de 12 semaines malgré le traitement médical.' })], lettre: [o('ORL : nasofibroscopie', H)] };
  });
  ord('pneumonie', function (c) {
    return { bio: [o('NFS, CRP', H), o('Urée, créatinine, ionogramme sanguin', H, { note: 'Si critère de sévérité ou terrain fragile.' }), o('Antigénurie de Legionella pneumophila', H, { note: 'Pneumonie grave ou contexte épidémique.' })],
      imagerie: [o('Radiographie thoracique de face et profil', H, { note: 'Confirmation du diagnostic. Contrôle à 6 à 8 semaines chez le fumeur de plus de 50 ans.' })],
      lettre: [o('Urgences ou hospitalisation', H, { urgency: 'urgent', note: 'Score CRB-65 ≥ 1, saturation < 94 %, terrain fragile, échec du traitement à 48-72 heures.' })] };
  });
  ord('pneumonie-inhalation', function () { return { imagerie: [o('Radiographie thoracique de face et profil', H)], bio: [o('NFS, CRP', H)], lettre: [o('Orthophoniste : bilan de déglutition', H)] }; });
  ord('toux-chronique', function (c) {
    return { imagerie: [o('Radiographie thoracique de face et profil', H, { note: 'Toux persistante au-delà de 8 semaines.' })], bio: [o('NFS avec éosinophiles', H)],
      lettre: [o('Pneumologie : épreuves fonctionnelles respiratoires', H), o('ORL ou gastro-entérologie', H, { note: 'Si orientation vers une toux rhino-sinusienne ou un reflux.' })],
      avoid: [{ text: 'Pas d\'IEC chez un patient qui tousse. Arrêt du tabac.', source: H }] };
  });
  ord('asthme', function (c) {
    return { imagerie: [o('Radiographie thoracique de face', F, { note: 'Systématique au diagnostic chez l\'enfant (selon la SP2A).' })],
      bio: [o('NFS avec éosinophiles', F, { note: 'Asthme difficilement contrôlé. Rechercher une anguillulose si ≥ 300/µL.' })],
      lettre: [o('Pneumologie ou allergologie : épreuves fonctionnelles respiratoires et bilan allergologique', F, { note: 'Diagnostic, asthme non contrôlé.' })],
      kine: [], avoid: [] };
  });
  ord('bpco', function (c) {
    const r = { bio: [o('NFS (hématocrite, éosinophiles)', F), o('Glycémie à jeun', F), o('Bilan lipidique', F), o('NT-proBNP', F, { note: 'Selon le contexte.' })], imagerie: [o('Radiographie thoracique de face et profil', F, { note: 'Répétée lors des exacerbations.' })], lettre: [o('Pneumologie : épreuves fonctionnelles respiratoires', F), o('Cardiologie', F)], kine: [o('Réhabilitation respiratoire', H, { note: 'BPCO symptomatique, kinésithérapie respiratoire en cas d\'encombrement.' })], avoid: [] };
    if (c.smoker) r.avoid.push({ text: 'Sevrage tabagique : première mesure thérapeutique de la BPCO.', source: H });
    return r;
  });
  ord('rhinite-allergique', function () {
    return { bio: [o('IgE spécifiques d\'un panel d\'aéroallergènes', H, { note: 'Alternative aux tests cutanés.' })], lettre: [o('Allergologie : tests cutanés et discussion d\'une immunothérapie allergénique', H, { note: 'Rhinite persistante malgré le traitement.' })] };
  });
  ord('laryngite', function () { return { lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Stridor de repos, tirage, cyanose, signes de lutte respiratoire.' })] }; });
  ord('bronchiolite', function () { return { kine: [o('Kinésithérapie respiratoire', H, { note: 'Désencombrement des voies aériennes, selon la prescription de la HAS (non systématique).' })], lettre: [o('Urgences pédiatriques', H, { urgency: 'urgent', note: 'Âge < 6 semaines, prématurité, cardiopathie, difficultés alimentaires, tirage, saturation < 92 %.' })], avoid: [{ text: 'Pas de bronchodilatateur, de corticoïde ni d\'antibiotique systématique.', source: H }] }; });
  ord('coqueluche', function () { return { bio: [o('PCR de Bordetella pertussis sur écouvillon nasopharyngé', H, { note: 'Dans les 3 semaines suivant le début de la toux.' })], avoid: [{ text: 'Éviction scolaire et antibioprophylaxie des contacts à discuter selon le calendrier.', source: H }] }; });
  ord('grippe', function () { return { lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Détresse respiratoire, terrain à risque avec signes de gravité.' })], avoid: [{ text: 'Pas d\'antibiotique en l\'absence de surinfection bactérienne documentée.', source: H }] }; });
  ord('covid', function () { return { bio: [o('Test antigénique ou RT-PCR du SARS-CoV-2', H)], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Dyspnée, saturation < 94 %.' })] }; });
  ord('tuberculose', function () { return { bio: [o('Recherche de bacilles acido-alcoolo-résistants et culture sur crachats', H), o('Test IGRA', H), o('Sérologie du VIH', H), o('Bilan hépatique et créatininémie', H)], imagerie: [o('Radiographie thoracique de face et profil', H)], lettre: [o('Pneumologie ou maladies infectieuses', H, { note: 'Déclaration obligatoire et enquête autour du cas.' })] }; });
  ord('htap', function () { return { bio: [o('NT-proBNP', H)], imagerie: [o('Échocardiographie transthoracique', H)], lettre: [o('Cardiologie ou pneumologie : centre de référence', H)] }; });

  /* ---------- Digestif ---------- */
  ord('dyspepsie', function (c) {
    const r = { bio: [o('NFS, ferritine', H, { note: 'Recherche d\'une anémie.' })], imagerie: [], lettre: [], avoid: [] };
    if (c.years >= 60 || re(/amaigr|perte de poids|dysphagie|vomissement|anemie|melena|hematemese/)(c)) {
      r.lettre.push(o('Gastro-entérologie : fibroscopie œsogastroduodénale', H, { note: 'Après 60 ans ou signe d\'alarme (amaigrissement, dysphagie, anémie, vomissements, mélæna).' }));
      r.imagerie.push(o('Scanner abdominal', F, { urgency: 'urgent', note: 'Après 60 ans, douleurs abdominales avec perte de poids.' }));
    }
    r.bio.push(o('Test respiratoire à l\'urée marquée ou antigène fécal d\'Helicobacter pylori', H, { note: 'Arrêt des IPP 2 semaines avant, des antibiotiques 4 semaines avant.' }));
    return r;
  });
  ord('rgo', function (c) { return { lettre: [o('Gastro-entérologie : fibroscopie œsogastroduodénale', H, { note: 'Signe d\'alarme (dysphagie, amaigrissement, anémie, hémorragie), âge > 50 ans au premier épisode, échec du traitement.' })], avoid: [{ text: 'Pas de traitement par IPP au long cours sans réévaluation de l\'indication.', source: H }] }; });
  ord('helicobacter', function () {
    return { bio: [o('Test respiratoire à l\'urée marquée ou antigène fécal', H, { note: 'Contrôle de l\'éradication au moins 4 semaines après la fin des antibiotiques et 2 semaines après l\'arrêt des IPP. La sérologie ne sert pas au contrôle.' })], lettre: [o('Gastro-entérologie : fibroscopie avec biopsies et antibiogramme', H, { note: 'Ulcère, échec d\'éradication ou signes d\'alarme.' })] };
  });
  ord('constipation', function (c) {
    return { bio: [o('NFS, CRP', F), o('Glycémie à jeun', F), o('TSH', F), o('Créatininémie, ionogramme sanguin, calcémie', F), o('Ferritine', F), o('IgA totales et IgA anti-transglutaminase', F, { note: 'Éliminer une maladie cœliaque (adulte et enfant).' })],
      lettre: [o('Gastro-entérologie : coloscopie', H, { note: 'Constipation récente après 50 ans, rectorragies, amaigrissement ou anémie.' })], avoid: [{ text: 'Pas de laxatif irritant au long cours.', source: H }] };
  });
  ord('diarrhee', function (c) {
    return { bio: [o('Coproculture et recherche de toxines', H, { note: 'Diarrhée sévère, fébrile, glairo-sanglante ou après voyage ou antibiotique.' }), o('Ionogramme sanguin, créatininémie', H, { note: 'Déshydratation, sujet fragile.' })],
      lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Déshydratation sévère, nourrisson de moins de 6 mois, terrain fragile, intolérance alimentaire complète.' })],
      avoid: [{ text: 'Pas d\'antibiotique ni de ralentisseur du transit systématique. Pas d\'antidiarrhéique chez l\'enfant de moins de 3 ans.', source: H }] };
  });
  ord('diarrhee-chronique', function () {
    return { bio: [o('NFS, CRP', H), o('TSH, glycémie à jeun', H), o('IgA totales et IgA anti-transglutaminase', H), o('Calprotectine fécale', H), o('Examen parasitologique des selles', H), o('Élastase fécale', H, { note: 'Suspicion d\'insuffisance pancréatique.' })], lettre: [o('Gastro-entérologie : coloscopie avec biopsies étagées', H)] };
  });
  ord('sii', function (c) {
    return { bio: [o('NFS, CRP', F), o('IgA totales et IgA anti-transglutaminase', F), o('TSH', F, { note: 'Si diarrhées.' }), o('Examen parasitologique des selles', F, { note: 'Début brutal.' }), o('Calprotectine fécale', F, { note: 'Avant 45 ans en cas de diarrhées, pour éliminer une MICI (non remboursée).' })],
      imagerie: c.female && c.years >= 50 ? [o('Échographie pelvienne sus-pubienne et endovaginale', F, { note: 'Femme de plus de 50 ans.' })] : [], lettre: [], avoid: [{ text: 'Respecter le rythme du dépistage du cancer colorectal selon le niveau de risque.', source: F }] };
  });
  ord('hemorroides', function (c) { return { lettre: [o('Proctologie', H, { note: 'Échec du traitement médical, thrombose hémorroïdaire douloureuse, prolapsus important.' }), o('Gastro-entérologie : coloscopie', H, { note: 'Rectorragies après 45-50 ans, anémie ou changement du transit.' })], avoid: [{ text: 'Pas de corticoïde local au long cours.', source: H }] }; });
  ord('fissure-anale', function () { return { lettre: [o('Proctologie', H, { note: 'Fissure chronique après 6 à 8 semaines de traitement.' })] }; });
  ord('diverticulite', function (c) {
    return { bio: [o('NFS, CRP', F), o('Créatininémie', F)], imagerie: [o('Scanner abdomino-pelvien avec injection', F)], lettre: [o('Gastro-entérologie : coloscopie à 6-8 semaines', H, { note: 'Après un premier épisode compliqué ou chez le sujet de plus de 50 ans non exploré.' }), o('Urgences ou chirurgie digestive', H, { urgency: 'urgent', note: 'Péritonite, abcès, sepsis.' })] };
  });
  ord('crohn', function () {
    return { bio: [o('NFS, CRP', F), o('ASAT, ALAT, GGT, PAL', F), o('Albuminémie', F), o('Ionogramme sanguin, créatininémie', F), o('Examen parasitologique des selles et coproculture', F), o('Calprotectine fécale', F, { note: 'Sur prescription spécialisée.' })], imagerie: [o('Échographie doppler abdominale', F)], lettre: [o('Gastro-entérologie : iléo-coloscopie complète avec biopsies', F)] };
  });
  ord('clostridium', function () { return { bio: [o('Recherche de toxines de Clostridioides difficile dans les selles', H), o('NFS, CRP, créatininémie', H)], avoid: [{ text: 'Arrêter si possible l\'antibiotique en cause. Pas d\'antipéristaltique.', source: H }] }; });
  ord('coeliaque', function () { return { bio: [o('IgA totales et IgA anti-transglutaminase', H, { note: 'Sans arrêt préalable du gluten.' }), o('NFS, ferritine, folates, vitamine B12, 25-OH vitamine D', H)], lettre: [o('Gastro-entérologie : biopsies duodénales', H, { note: 'Confirmation diagnostique chez l\'adulte.' })], avoid: [{ text: 'Ne pas débuter un régime sans gluten avant la confirmation du diagnostic.', source: H }] }; });
  ord('nash', function () { return { bio: [o('ASAT, ALAT, GGT, PAL, plaquettes (score FIB-4)', H), o('Glycémie à jeun ou HbA1c', H), o('Bilan lipidique', H), o('Sérologies VHB et VHC', H)], imagerie: [o('Échographie hépatique', H), o('Élastométrie hépatique (Fibroscan)', H, { note: 'Si FIB-4 intermédiaire ou élevé.' })], lettre: [o('Hépatologie', H, { note: 'Fibrose avancée suspectée.' })] }; });
  ord('ictere', function () { return { bio: [o('Bilirubine totale et conjuguée, ASAT, ALAT, GGT, PAL', H), o('NFS, réticulocytes, haptoglobine, LDH', H), o('TP/INR', H)], imagerie: [o('Échographie hépatobiliaire', H, { urgency: 'urgent' })], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Ictère fébrile, douloureux ou avec altération de l\'état général.' })] }; });
  ord('cholecystite', function () { return { bio: [o('NFS, CRP, ASAT, ALAT, GGT, PAL, bilirubine, lipase', H)], imagerie: [o('Échographie hépatobiliaire', H, { urgency: 'urgent' })], lettre: [o('Urgences chirurgicales digestives', H, { urgency: 'urgent' })] }; });
  ord('dysphagie', function () { return { lettre: [o('Gastro-entérologie : fibroscopie œsogastroduodénale', H, { urgency: 'urgent', note: 'Dysphagie : toujours explorer.' }), o('ORL', H, { note: 'Dysphagie haute.' })], bio: [o('NFS, ferritine, albuminémie', H)] }; });

  /* ---------- Hypertension ---------- */
  ord('hta-consult', function (c) {
    return { bio: [o('NFS', F), o('Glycémie à jeun', F), o('Bilan lipidique (LDL, HDL, cholestérol total, triglycérides)', F), o('Calcémie', F), o('TSH', F), o('Ionogramme sanguin, créatininémie avec DFG', F), o('Rapport albuminurie/créatininurie', F), o('Rapport rénine/aldostérone', F, { note: 'Prélevé le matin, assis, sans restriction sodée.' })],
      imagerie: [o('Électrocardiogramme de repos', F)], lettre: [o('Cardiologie', H, { note: 'Hypertension résistante, atteinte d\'organe cible ou risque cardiovasculaire sous-estimé.' }), o('Ophtalmologie : fond d\'œil', H, { note: 'Hypertension sévère ou diabétique.' })],
      ide: [], avoid: [{ text: 'Confirmer par automesure tensionnelle ou mesure ambulatoire avant tout traitement.', source: F }] };
  });
  ord('hta-maligne', function () { return { bio: [o('Ionogramme sanguin, créatininémie, NFS, LDH, haptoglobine', H), o('Bandelette urinaire, protéinurie', H)], imagerie: [o('Électrocardiogramme', H)], lettre: [o('Urgences', H, { urgency: 'urgent' })] }; });
  ord('automesure', function () { return { avoid: [{ text: 'Utiliser un tensiomètre validé, 3 mesures matin et soir pendant 3 jours (règle des trois).', source: H }] }; });

  /* ---------- Thrombose ---------- */
  ord('tvp', function (c) {
    return { bio: [o('D-dimères', H, { note: 'Si probabilité clinique non forte.' }), o('NFS, créatininémie avec DFG, bilan hépatique, TP/TCA', H, { note: 'Bilan préthérapeutique avant anticoagulant.' }), o('Bilan de thrombophilie : antithrombine, protéines C et S, facteur V Leiden, mutation G20210A du facteur II', F, { note: 'Selon l\'indication, 3 à 6 mois après la thrombose.' })],
      imagerie: [o('Échographie-doppler veineux des membres inférieurs', H, { urgency: 'urgent' })], lettre: [o('Médecine vasculaire', H), o('Urgences', H, { urgency: 'urgent', note: 'Suspicion d\'embolie pulmonaire (dyspnée, douleur thoracique, tachycardie).' })],
      avoid: [{ text: 'Pas de recherche systématique de cancer en cas de facteur de risque majeur transitoire.', source: F }] };
  });

  /* ---------- Rhumatologie, rachis ---------- */
  ord('lombalgie', function (c) {
    const r = { imagerie: [], kine: [], lettre: [], avoid: [{ text: 'Pas d\'imagerie systématique d\'une lombalgie commune : aucun parallélisme entre les radiographies et les symptômes.', source: F }] };
    if (c.years < 20 || c.years > 55 || re(/fievre|cancer|traumatisme|corticoid|deficit|anesthesie en selle|sphincter|amaigr|nocturne|osteopor/)(c)) r.imagerie.push(o('Radiographie du rachis lombaire, face et profil', F, { note: 'Drapeau rouge, âge < 20 ou > 55 ans, perte de taille, antécédent de fracture vertébrale, corticothérapie prolongée, femme ménopausée avec rachialgies.' }));
    r.kine.push(o('Kinésithérapie : exercices actifs et reprise progressive de l\'activité', H, { note: 'Lombalgie qui dure au-delà de 4 semaines ou récidivante.' }));
    r.lettre.push(o('Urgences', H, { urgency: 'urgent', note: 'Syndrome de la queue de cheval : anesthésie en selle, rétention urinaire, déficit moteur progressif.' }));
    return r;
  });
  ord('sciatique', function (c) {
    return { imagerie: [o('IRM lombaire', H, { note: 'Sciatique persistante au-delà de 6 à 8 semaines malgré le traitement, ou hyperalgique, ou déficit moteur, avant geste interventionnel.' })], kine: [o('Kinésithérapie', H, { note: 'Après la phase aiguë.' })], lettre: [o('Neurochirurgie ou rhumatologie : infiltration ou chirurgie', H, { note: 'Sciatique hyperalgique, paralysante ou rebelle.' }), o('Urgences', H, { urgency: 'urgent', note: 'Déficit moteur sévère ou syndrome de la queue de cheval.' })] };
  });
  ord('entorse', function (c) {
    return { imagerie: [o('Radiographie de la cheville ou du pied selon les critères d\'Ottawa', H, { note: 'Douleur malléolaire avec impossibilité de faire quatre pas ou douleur osseuse à la palpation.' })], kine: [o('Kinésithérapie : rééducation proprioceptive', H, { note: 'Entorse moyenne ou grave.' })], avoid: [{ text: 'Pas d\'immobilisation prolongée d\'une entorse bénigne. Pas de radiographie systématique.', source: H }] };
  });
  ord('arthrose', function () { return { imagerie: [o('Radiographie de l\'articulation douloureuse', H, { note: 'Seulement si le diagnostic est incertain ou en préopératoire.' })], kine: [o('Kinésithérapie et activité physique adaptée', H)], avoid: [{ text: 'Pas d\'infiltration répétée de corticoïdes ni de chondroprotecteurs sans bénéfice démontré.', source: H }] }; });
  ord('coxarthrose', function () { return { imagerie: [o('Radiographie du bassin de face et de la hanche de profil', H)], kine: [o('Kinésithérapie', H)], lettre: [o('Chirurgie orthopédique', H, { note: 'Douleur invalidante malgré le traitement médical.' })] }; });
  ord('arthrose-main', function () { return { imagerie: [o('Radiographie des mains', H)], kine: [o('Ergothérapie : orthèse', H)] }; });
  ord('bursite', function () { return { imagerie: [o('Radiographie de l\'articulation', H, { note: 'Si doute avec une arthrite ou une fracture.' })], bio: [o('NFS, CRP', H, { note: 'Si fièvre ou bursite septique suspectée.' })], avoid: [{ text: 'Ponction à visée diagnostique si doute avec une bursite septique.', source: H }] }; });
  ord('goutte', function () { return { bio: [o('Uricémie', H, { note: 'À distance de la crise. Cible < 360 µmol/L.' }), o('Créatininémie avec DFG', H), o('NFS, ASAT, ALAT', H)], imagerie: [o('Échographie articulaire', H)], avoid: [{ text: 'Pas d\'AINS si insuffisance rénale ; ne pas débuter un hypo-uricémiant pendant la crise.', source: H }] }; });
  ord('canal-carpien', function () { return { imagerie: [], avoid: [{ text: 'Éviter la chirurgie sans ENMG en cas de doute.', source: H }] }; });
  ord('epicondylite', function () { return { kine: [o('Kinésithérapie : étirements et renforcement excentrique', H)], avoid: [{ text: 'Pas d\'infiltration de corticoïdes répétée.', source: H }] }; });
  ord('h-epaule', function () { return { imagerie: [o('Radiographie de l\'épaule face et profil de Lamy', H), o('Échographie de l\'épaule', H, { note: 'Suspicion de rupture de coiffe.' })], kine: [o('Kinésithérapie', H)] }; });
  ord('h-genou', function () { return { imagerie: [o('Radiographie du genou, face, profil, schuss', H)], kine: [o('Kinésithérapie', H)], lettre: [o('Orthopédie', H, { note: 'Blocage mécanique, instabilité.' })] }; });
  ord('h3-genou', function () { return { imagerie: [o('Radiographie du genou', H)], kine: [o('Kinésithérapie', H)] }; });
  ord('h-torticolis', function () { return { kine: [o('Kinésithérapie', H, { note: 'Si persistance au-delà d\'une semaine.' })], avoid: [{ text: 'Pas de collier cervical rigide au long cours.', source: H }] }; });
  ord('h-tendinite', function () { return { kine: [o('Kinésithérapie', H)] }; });

  /* ---------- Neurologie ---------- */
  ord('migraine', function () {
    return { imagerie: [], lettre: [o('Neurologie', H, { note: 'Migraine invalidante avec échec des traitements de crise, aura atypique ou céphalée évoluant.' }), o('Urgences', H, { urgency: 'urgent', note: 'Céphalée en coup de tonnerre, déficit neurologique, fièvre avec raideur de nuque.' })], ide: [],
      avoid: [{ text: 'Pas d\'imagerie cérébrale systématique en cas de migraine typique avec examen neurologique normal.', source: H }, { text: 'Pas d\'opioïdes ni de triptan en cas de migraine avec aura prolongée ou hémiplégique sans avis. Attention à l\'abus d\'antalgiques.', source: H }],
      bio: [o('Bilan orthoptique', F, { note: 'Diplopie, vision floue, cervicalgie, fatigue visuelle.' })] };
  });
  ord('cephalee-abus', function () { return { avoid: [{ text: 'Sevrage des antalgiques en cause (plus de 10 à 15 jours par mois), avec relais éducatif.', source: H }], lettre: [o('Neurologie ou centre de la céphalée', H)] }; });
  ord('paralysie-faciale', function () { return { lettre: [o('ORL ou neurologie', H, { urgency: 'urgent', note: 'Paralysie faciale périphérique : traitement à débuter rapidement.' })], avoid: [{ text: 'Protéger l\'œil : larmes artificielles et occlusion nocturne.', source: H }] }; });

  /* ---------- IST et infectiologie ---------- */
  ord('chlamydia', function () {
    return { bio: [o('PCR Chlamydia trachomatis et gonocoque (prélèvement adapté au site)', F, { note: 'Premier jet d\'urine chez l\'homme, auto-prélèvement vaginal chez la femme, rectal ou pharyngé selon les pratiques.' })].concat(ist()), lettre: [o('Dépistage et traitement des partenaires', H)], avoid: [{ text: 'Contrôle par PCR à 3 mois et abstinence ou préservatif pendant 7 jours après le traitement.', source: H }] };
  });
  ord('uretrite', function () {
    return { bio: [o('PCR urinaire (premier jet) Chlamydia, gonocoque et Mycoplasma genitalium', F), o('Prélèvement de l\'écoulement urétral avec antibiogramme', F, { note: 'Si PCR gonocoque positive.' }), o('ECBU sur urine de milieu de jet', F)].concat(ist()), lettre: [o('Traitement des partenaires', H)] };
  });
  ord('syphilis', function () {
    return { bio: [o('Test tréponémique de dépistage (TPHA ou EIA)', F), o('Test non tréponémique (VDRL ou RPR)', F, { note: 'Pour confirmer un test positif et suivre le titre.' }), o('Sérologie du VIH', H), o('PCR Chlamydia et gonocoque', H), o('Antigène HBs, anticorps anti-HBs, sérologie du VHC', H)], lettre: [o('Dépistage et traitement des partenaires', H)] };
  });
  ord('herpes', function () { return { bio: [o('Prélèvement de lésion avec PCR HSV', F), o('Sérologie HSV', F, { note: 'Herpès génital, au moins une fois pour la certitude.' })], lettre: [o('Gynécologie-obstétrique', F, { note: 'Herpès génital pendant la grossesse.' })] }; });
  ord('zona', function () { return { lettre: [o('Ophtalmologie en urgence', H, { urgency: 'urgent', note: 'Zona ophtalmique (atteinte de la pointe du nez ou de l\'œil).' })], avoid: [{ text: 'Pas de corticoïde systématique. Évaluer la douleur à 4 semaines pour les douleurs post-zostériennes.', source: H }] }; });
  ord('prep', function () {
    return { bio: [o('Sérologie du VIH (test combiné)', H, { note: 'Avant la prescription et tous les 3 mois.' }), o('Créatininémie avec DFG', H, { note: 'Avant, à 1 mois puis tous les 6 à 12 mois.' }), o('Antigène HBs, anticorps anti-HBs, anti-HBc', H), o('Sérologie du VHC', H), o('Sérologie de la syphilis', H, { frequency: 'tous les 3 mois' }), o('PCR Chlamydia et gonocoque (trois sites)', H, { frequency: 'tous les 3 mois' }), o('ASAT, ALAT', H), o('Sérologie du VHA', H)], lettre: [o('CeGIDD ou consultation de santé sexuelle', H)] };
  });
  ord('gale', function () { return { avoid: [{ text: 'Traiter l\'entourage et les contacts proches en même temps ; laver le linge à 60 °C ou l\'isoler 72 heures.', source: H }] }; });
  ord('erysipele', function () { return { bio: [o('NFS, CRP', H, { note: 'Seulement si signes de gravité ou terrain fragile.' })], imagerie: [o('Échographie-doppler veineux', H, { note: 'Doute avec une thrombose veineuse profonde.' })], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Signes généraux sévères, extension rapide, bulles hémorragiques ou nécrose.' })], avoid: [{ text: 'Pas d\'AINS ni de corticoïde. Compression veineuse après la phase aiguë.', source: H }] }; });
  ord('lyme', function () { return { bio: [o('Sérologie de Lyme (IgG et IgM) par méthode ELISA, confirmée par Western blot', H, { note: 'Pas de sérologie en cas d\'érythème migrant typique. Les sérologies ne se contrôlent pas.' })], lettre: [o('Infectiologie', H, { note: 'Manifestation neurologique, articulaire ou cardiaque.' })], avoid: [{ text: 'Pas de sérologie de contrôle ni de traitement prolongé.', source: H }] }; });
  ord('paludisme', function () { return { bio: [o('Goutte épaisse et frottis sanguin avec test antigénique rapide', H, { urgency: 'urgent' }), o('NFS avec plaquettes, créatininémie, bilan hépatique, glycémie, parasitémie', H)], lettre: [o('Urgences : infectiologie', H, { urgency: 'urgent', note: 'Fièvre au retour de zone d\'endémie, urgence diagnostique.' })] }; });
  ord('voyage', function () { return { bio: [o('Sérologies selon l\'exposition (hépatite A, fièvre jaune)', H)], lettre: [o('Centre de vaccinations internationales', H)] }; });
  ord('varicelle', function () { return { avoid: [{ text: 'Pas d\'AINS ni d\'aspirine. Éviter le contact avec les femmes enceintes non immunisées et les immunodéprimés.', source: H }] }; });
  ord('oxyurose', function () { return { avoid: [{ text: 'Traitement de toute la famille. Répéter la prise à 2 semaines. Règles d\'hygiène.', source: H }] }; });
  ord('tenia', function () { return { bio: [o('Examen parasitologique des selles', H)] }; });
  ord('mononucleose', function () { return { bio: [o('NFS, ASAT, ALAT, CRP', H), o('Sérologie EBV : VCA IgG, VCA IgM, EBNA', H)], avoid: [{ text: 'Pas d\'amoxicilline (éruption), pas de corticoïde systématique. Éviction des sports de contact pendant 4 semaines.', source: H }] }; });
  ord('rougeole', function () { return { bio: [o('Recherche de rougeole par PCR salivaire ou sérologie IgM', H)], lettre: [o('Déclaration obligatoire à l\'ARS', H, { urgency: 'urgent' })] }; });
  ord('hepatite-a', function () { return { bio: [o('IgM anti-VHA', H), o('ASAT, ALAT, bilirubine, TP/INR', H)], lettre: [o('Déclaration obligatoire à l\'ARS', H)] }; });
  ord('hepatite-c', function () { return { bio: [o('Sérologie du VHC', H), o('ARN du VHC (charge virale)', H), o('ASAT, ALAT, GGT, plaquettes, TP', H), o('Sérologie du VIH, antigène HBs', H)], imagerie: [o('Élastométrie hépatique (Fibroscan)', H)], lettre: [o('Hépatologie ou maladies infectieuses', H, { note: 'Traitement antiviral direct.' })] }; });
  ord('vih', function () { return { bio: [o('Sérologie du VIH (test combiné)', H), o('Charge virale VIH et lymphocytes CD4', H, { note: 'En cas de positivité confirmée.' })].concat(ist()), lettre: [o('Maladies infectieuses : consultation d\'annonce et initiation du traitement', H, { urgency: 'urgent' })] }; });
  ord('vih-suivi-bilan', function () { return { bio: [o('Charge virale VIH', H, { frequency: 'tous les 3 à 6 mois' }), o('Lymphocytes CD4', H), o('NFS, créatininémie, bilan hépatique, bilan lipidique, glycémie à jeun', H, { frequency: 'tous les 6 à 12 mois' }), o('Sérologies syphilis, VHA, VHB, VHC', H)], lettre: [o('Maladies infectieuses', H)] }; });
  ord('endocardite', function () { return { bio: [o('Hémocultures (trois paires avant antibiotique)', H, { urgency: 'urgent' }), o('NFS, CRP, créatininémie', H)], imagerie: [o('Échocardiographie transthoracique et transœsophagienne', H)], lettre: [o('Urgences : cardiologie et maladies infectieuses', H, { urgency: 'urgent' })] }; });
  ord('fievre-jaune', function () { return { lettre: [o('Centre de vaccination antiamarile agréé', H)] }; });
  ord('h-fievre-adulte', function () { return { bio: [o('NFS, CRP', H), o('ECBU', H), o('Hémocultures', H, { note: 'Fièvre avec frissons ou signes de gravité.' })], imagerie: [o('Radiographie thoracique', H)], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Altération de la conscience, hypotension, purpura, signes méningés, retour de zone d\'endémie palustre.' })] }; });
  ord('fievre-nourrisson', function () { return { bio: [o('Bandelette urinaire et ECBU', H), o('NFS, CRP, procalcitonine', H)], lettre: [o('Urgences pédiatriques', H, { urgency: 'urgent', note: 'Fièvre chez un nourrisson de moins de 3 mois, mauvaise tolérance, purpura, geignement.' })], avoid: [{ text: 'Pas d\'alternance systématique d\'antipyrétiques ; un seul médicament à la fois.', source: H }] }; });
  ord('h2-fievre-enfant', function () { return { bio: [o('Bandelette urinaire', H)], lettre: [o('Urgences pédiatriques', H, { urgency: 'urgent', note: 'Nourrisson de moins de 3 mois, purpura, signes méningés, mauvaise tolérance.' })] }; });

  return C;
});
