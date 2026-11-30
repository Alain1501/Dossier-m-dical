/*
 * Motifs fréquents sans fiche dans la bibliothèque RecoMédicales : signes de gravité et bilan de base, sans posologie.
 * Contenu HORS FICHE (pratique clinique courante) : à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesHors) return C;
  C._fichesHors = true;
  const H = ' Hors fiche, à valider.';
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text + H, exam: exam }; };
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text + H, when: when, key: title.slice(0, 18) }; };
  function F(id, label, match, o) {
    const x = o || {};
    C.fiche({ id: id, label: label + ' (hors fiche)', lib: null, noTitle: true, match: match, when: x.when, alerts: x.alerts || [], steps: x.steps || [], rx: [] });
  }

  F('h-fievre-adulte', 'Fièvre de l\'adulte', [/^fievre$/, /fievre (depuis|inexpliquee|persistante|isolee)/, /syndrome febrile/, /\bfievre\b.*jours/],
    { when: function (c) { return c.adult; },
      alerts: [alert('danger', 'Signes de gravité devant une fièvre', 'Purpura, raideur de nuque, confusion, hypotension, polypnée, marbrures, immunodépression, asplénie, retour des tropiques, prothèse valvulaire : urgence, appeler le 15.'),
        alert('warning', 'Fièvre au retour de voyage', 'Fièvre après séjour en zone d\'endémie : paludisme à éliminer en urgence (goutte épaisse, frottis, test antigénique) même si la prophylaxie a été prise.', function (c) { return /voyage|retour|tropiq|afrique|asie|amerique du sud/.test(c.motifText || ''); })],
      steps: [step('interrogatoire', 'Orientation', 'Durée, voyage, contage, traitements récents (antibiotiques, médicaments fébrigènes), signes d\'appel urinaires, pulmonaires, ORL, cutanés, digestifs, articulaires. Fièvre > 3 semaines : bilan de fièvre prolongée en milieu spécialisé.'),
        step('examens', 'Bilan selon les signes d\'appel', 'Sans signe d\'appel : NFS, CRP, ECBU, radiographie thoracique, hémocultures si frissons ou terrain fragile.', ['NFS', 'CRP', 'ECBU', 'Radiographie thoracique'])] });
  F('h-syncope', 'Malaise, syncope, perte de connaissance', [/syncope/, /malaise/, /perte de connaissance/, /lipothymie/, /evanouissement/],
    { alerts: [alert('danger', 'Syncope à risque', 'Syncope à l\'effort ou en position couchée, douleur thoracique, dyspnée, palpitations, antécédent familial de mort subite, cardiopathie, ECG anormal, anémie ou hémorragie : adresser aux urgences.', function (c) { return c.has('ic') || c.has('coronaropathie') || c.has('fa') || c.has('cardiopathie-valv') || c.years >= 70; })],
      steps: [step('examens', 'Évaluation de base', 'Tension couchée et debout (hypotension orthostatique), ECG systématique, glycémie capillaire, examen cardiologique et neurologique, revue des traitements (antihypertenseurs, diurétiques, psychotropes). Syncope vasovagale typique : pas d\'autre bilan.', ['Électrocardiogramme', 'Glycémie', 'NFS', 'Ionogramme sanguin']),
        step('conseil', 'Conduite', 'Pas de conduite automobile en cas de syncope non expliquée ou à risque jusqu\'à l\'évaluation. Échocardiographie et Holter selon l\'ECG et le terrain.')] });
  F('h-plaie', 'Plaie', [/^plaie/, /plaie (de|du|au|a la|profonde|superficielle|par)/, /coupure/, /lacération/, /laceration/],
    { alerts: [alert('warning', 'Tétanos', 'Vérifier la vaccination antitétanique : rappel si dernière injection ancienne, immunoglobulines si plaie à risque et vaccination incomplète.', function (c) { return true; })],
      steps: [step('examen', 'Évaluation', 'Profondeur, atteinte tendineuse, nerveuse ou vasculaire, corps étranger, souillures, délai. Lavage abondant au sérum physiologique, antiseptique, fermeture selon délai et localisation (suture avant 6 à 8 heures, 12 à 24 heures au visage).'),
        step('suivi', 'Surveillance', 'Signes d\'infection (rougeur extensive, chaleur, pus, fièvre) : consulter. Retrait des fils à J5 (visage) à J14 (articulations).')] });
  F('h-brulure', 'Brûlure', [/brulure/, /ebouillant/, /coup de soleil/, /erytheme solaire/],
    { alerts: [alert('danger', 'Brûlure grave', 'Surface > 10 % chez l\'adulte (5 % chez l\'enfant), visage, mains, périnée, articulations, circulaire, électrique ou chimique, profonde (blanche ou insensible) : adresser aux urgences ou à un centre de brûlés.')],
      steps: [step('conseil', 'Premiers soins', 'Refroidir à l\'eau tempérée 15 à 20 minutes dès que possible, ne pas appliquer de corps gras, pansement non adhérent, antalgiques, vérifier la vaccination antitétanique. Surveiller l\'infection.')] });
  F('h-douleur-abdo', 'Douleur abdominale', [/douleur abdominale/, /mal au ventre/, /douleurs? du ventre/, /douleur (epigastrique|de la fosse iliaque|de l hypochondre)/],
    { alerts: [alert('danger', 'Abdomen aigu à éliminer', 'Défense, contracture, fièvre élevée, vomissements incoercibles, arrêt des matières et des gaz, sang dans les selles ou vomissements, douleur d\'installation brutale, sujet âgé, immunodéprimé, grossesse possible : urgence chirurgicale ou obstétricale.'),
        alert('warning', 'Grossesse extra-utérine', 'Femme en âge de procréer : test de grossesse devant toute douleur pelvienne ou abdominale basse.', function (c) { return c.childbearing; })],
      steps: [step('examens', 'Bilan de première intention', 'Siège, mode de début, irradiation, signes digestifs et urinaires, traitements (AINS, anticoagulants). Selon la clinique : NFS, CRP, lipase, bilan hépatique, créatinine, bandelette urinaire, β-hCG, imagerie (échographie, scanner).', ['NFS', 'CRP', 'Lipase', 'Bilan hépatique', 'Créatinine', 'Bandelette urinaire'])] });
  F('h-convulsion', 'Convulsion, crise comitiale', [/convulsion/, /crise comitiale/, /crise d epilepsie/, /crise tonico/],
    { alerts: [alert('danger', 'Crise inaugurale ou prolongée', 'Première crise, crise de plus de 5 minutes, crises répétées, déficit persistant, fièvre, traumatisme crânien, grossesse : urgence hospitalière.', function (c) { return !c.has('epilepsie'); })],
      steps: [step('interrogatoire', 'Orientation', 'Circonstances, facteurs déclenchants (manque de sommeil, alcool, sevrage, médicaments, hypoglycémie), témoin, déficit post-critique, observance du traitement antiépileptique. Pas de conduite automobile avant avis spécialisé.', ['Glycémie', 'Ionogramme sanguin', 'Calcémie'])] });
  F('h-chute', 'Chute', [/^chute/, /chutes? (a repetition|recente|de la personne agee)/, /tombe souvent/, /trouble de la marche/],
    { when: function (c) { return c.adult; },
      steps: [step('examens', 'Évaluation de la chute', 'Circonstances (malaise, trébuchement), traumatisme, hypotension orthostatique, vision, pieds, environnement, test de marche (Timed Up and Go), revue des traitements (psychotropes, antihypertenseurs, hypoglycémiants). Fracture à rechercher. Vitamine D, activité physique, aménagement du domicile.', ['Vitamine D', 'NFS', 'Ionogramme sanguin', 'Glycémie'])],
      alerts: [alert('warning', 'Anticoagulant et chute', 'Chute avec traumatisme crânien sous anticoagulant ou antiagrégant : scanner cérébral même sans signe neurologique.', function (c) { return c.takes('avk') || c.takes('aod') || c.takes('antiagregant'); })] });
  F('h-torticolis', 'Torticolis, cervicalgie', [/torticolis/, /cervicalgie/, /douleur cervicale/, /douleur de la nuque/, /nevralgie cervico/],
    { alerts: [alert('danger', 'Signes de gravité', 'Fièvre, raideur méningée, déficit neurologique, traumatisme, cancer connu, douleur inflammatoire nocturne, amaigrissement : bilan urgent.')],
      steps: [step('conseil', 'Prise en charge', 'Cervicalgie commune sans signe de gravité : pas d\'imagerie, antalgiques, mobilisation précoce, reprise d\'activité. Névralgie cervico-brachiale persistante au-delà de 6 semaines : IRM.')] });
  F('h-epaule', 'Épaule douloureuse', [/epaule/, /tendinopathie de la coiffe/, /coiffe des rotateurs/, /capsulite/],
    { alerts: [alert('warning', 'Douleur d\'épaule à ne pas manquer', 'Douleur projetée d\'origine cardiaque, pulmonaire ou diaphragmatique, infection (fièvre), traumatisme avec impotence : adresser selon le contexte.')],
      steps: [step('examen', 'Examen', 'Mobilité active et passive (capsulite si raideur passive), manœuvres de la coiffe, signe du conflit. Radiographie de face et profil si traumatisme ou douleur persistante ; échographie ou IRM si rupture suspectée ou échec du traitement.', ['Radiographie de l\'épaule'])] });
  F('h-tendinite', 'Tendinite', [/tendinite/, /tendinopathie/, /epicondylite/, /tennis elbow/],
    { steps: [step('conseil', 'Prise en charge', 'Repos relatif et adaptation du geste, antalgiques, rééducation (travail excentrique). Infiltration de corticoïde à éviter près du tendon d\'Achille et des tendons porteurs. Échographie si doute sur une rupture. Rechercher fluoroquinolone et corticoïde récents.')] });
  F('h-genou', 'Genou douloureux ou gonflé', [/genou (gonfle|douloureux|chaud|bloque)/, /hydarthrose/, /epanchement du genou/, /douleur du genou/],
    { alerts: [alert('danger', 'Arthrite septique à éliminer', 'Genou chaud, rouge, fébrile, impotence : ponction articulaire en urgence avant tout traitement.', function (c) { return /chaud|rouge|fievre|febrile/.test(c.motifText || ''); })],
      steps: [step('examens', 'Bilan', 'Traumatisme (ligaments, ménisque), signe du choc rotulien, mobilité. Radiographie ; ponction avec examen cytologique et cristaux si épanchement inexpliqué ; goutte, chondrocalcinose et arthrose à envisager.', ['Radiographie du genou'])] });
  F('h-rhume', 'Rhinopharyngite, rhume', [/rhume/, /rhinopharyngite/, /nez qui coule/, /nez bouche/, /rhinite virale/],
    { steps: [step('conseil', 'Prise en charge', 'Affection virale bénigne spontanément résolutive en 7 à 10 jours : lavage du nez au sérum physiologique, hydratation, paracétamol si besoin. Pas d\'antibiotique. Éviter les vasoconstricteurs (décongestionnants) surtout en cas d\'hypertension, de cardiopathie ou de grossesse. Consulter si fièvre persistante au-delà de 3 jours, douleur d\'oreille ou de face intense, dyspnée.')] });
  F('h-oedeme-mi', 'Œdème des membres inférieurs', [/oedeme des jambes/, /oedemes? des membres inferieurs/, /\bomi\b/, /jambes gonflees/, /chevilles gonflees/],
    { alerts: [alert('danger', 'Œdème unilatéral', 'Œdème unilatéral douloureux : thrombose veineuse profonde à éliminer (score de Wells, D-dimères, écho-Doppler).', function (c) { return /unilateral|une jambe|jambe (droite|gauche)|mollet/.test(c.motifText || ''); })],
      steps: [step('examens', 'Orientation', 'Bilatéral : insuffisance cardiaque, rénale, hépatique, hypoalbuminémie, insuffisance veineuse, médicaments (inhibiteurs calciques, AINS, corticoïdes, glitazones), hypothyroïdie. NT-proBNP, créatinine, albumine, protéinurie, bandelette urinaire, TSH.', ['NT-proBNP', 'Créatinine', 'Albumine', 'Bandelette urinaire', 'TSH'])] });
  F('h-prostatite', 'Prostatite', [/prostatite/, /douleur perineale/],
    { when: function (c) { return c.male; },
      alerts: [alert('warning', 'Prostatite aiguë', 'Fièvre, brûlures mictionnelles, douleur pelvienne : ECBU, antibiothérapie adaptée à bonne diffusion prostatique (fluoroquinolone ou cotrimoxazole selon l\'antibiogramme), durée de 2 à 3 semaines ; pas de massage prostatique ; rétention d\'urine ou sepsis : urgence.')],
      steps: [step('examens', 'Bilan', 'ECBU avant antibiotique, créatinine, CRP, hémocultures si fièvre ; PSA inutile en phase aiguë ; échographie si rétention ou suspicion d\'abcès.', ['ECBU', 'CRP', 'Créatinine'])] });
  F('h-oeil-rouge', 'Œil rouge', [/oeil rouge/, /yeux? rouges?/, /rougeur oculaire/],
    { alerts: [alert('danger', 'Œil rouge à risque', 'Douleur intense, baisse de vision, photophobie, pupille déformée, halos, traumatisme, port de lentilles, vésicules (zona ophtalmique) : avis ophtalmologique urgent (glaucome aigu, kératite, uvéite).')],
      steps: [step('examen', 'Orientation', 'Œil rouge indolore avec sécrétions et bonne vision : conjonctivite (lavage, hygiène). Pas de corticoïde local sans examen à la lampe à fente.')] });
  F('h-ongle', 'Ongle incarné', [/ongle incarne/, /onyxis/, /panaris/],
    { steps: [step('traitement', 'Prise en charge', 'Soins locaux, bains antiseptiques, coupe droite ; stade avec bourgeon ou abcès : avis podologue ou chirurgical (matricectomie). Diabétique ou artéritique : avis rapide. Panaris : drainage chirurgical si collecté, antibiotiques si diffusion.')] });
  F('h-crampes', 'Crampes', [/crampes?/, /impatiences/, /spasmes musculaires/],
    { steps: [step('examens', 'Orientation', 'Causes : médicaments (diurétiques, statines, bêta-2-mimétiques), troubles ioniques (kaliémie, calcémie, magnésémie), hypothyroïdie, insuffisance rénale, grossesse, cirrhose, alcool. Ionogramme, calcémie, magnésémie, TSH, créatinine, CPK.', ['Ionogramme sanguin', 'Calcémie', 'Magnésémie', 'TSH', 'Créatinine', 'CPK'])] });
  F('h-aphtes', 'Aphtes', [/aphtes?/, /aphtose/, /ulceration buccale/],
    { alerts: [alert('warning', 'Ulcération persistante', 'Ulcération buccale de plus de 3 semaines, indurée ou chez un fumeur : biopsie, avis ORL ou stomatologique (carcinome).')],
      steps: [step('conseil', 'Prise en charge', 'Aphtes isolés : bains de bouche, antalgiques locaux. Aphtose récidivante : carences (fer, B12, folates), maladie cœliaque, MICI, Behçet à rechercher.', ['NFS', 'Ferritine', 'Vitamine B12'])] });
  F('h-masse', 'Masse sous-cutanée, lipome, kyste, ganglion', [/lipome/, /^kyste$/, /^ganglion$/, /kyste (sebace|cutane|epidermoide)/, /ganglion (du poignet|synovial)/, /boule (sous la peau|dans le cou|dans l aine)/, /tuefaction/, /masse (du cou|cutanee)/],
    { alerts: [alert('warning', 'Masse suspecte', 'Masse dure, fixée, de croissance rapide, > 5 cm, profonde ou douloureuse, adénopathie de plus de 1 cm persistante, avec altération de l\'état général : échographie puis avis spécialisé (sarcome, lymphome, cancer).')],
      steps: [step('examens', 'Bilan', 'Examen (taille, consistance, mobilité, signes inflammatoires, aires ganglionnaires), échographie en cas de doute. Lipome et kyste bénins : abstention ou exérèse à la demande.', ['Échographie des parties molles'])] });
  F('h-hyperhidrose', 'Hyperhidrose, sueurs', [/hyperhidrose/, /sueurs? (nocturnes?|abondantes)/, /transpire (beaucoup|trop)/],
    { alerts: [alert('warning', 'Sueurs nocturnes', 'Sueurs nocturnes avec fièvre, amaigrissement ou adénopathies : lymphome, tuberculose, endocardite, VIH à éliminer.', function (c) { return /nocturne/.test(c.motifText || ''); })],
      steps: [step('examens', 'Orientation', 'Hyperhidrose focale primitive (mains, aisselles) : mesures locales (antitranspirants à base de sels d\'aluminium). Hyperhidrose secondaire : hyperthyroïdie, diabète, ménopause, infection, médicaments (antidépresseurs).', ['TSH', 'Glycémie', 'NFS', 'CRP'])] });
  F('h-trou-memoire', 'Troubles de la mémoire', [/trou de memoire/, /troubles? de la memoire/, /oublis/, /perte de memoire/, /plainte mnesique/],
    { steps: [step('examens', 'Évaluation', 'Test de repérage (MMSE ou MoCA, test de l\'horloge), évaluation de l\'autonomie, de l\'humeur (dépression) et des traitements anticholinergiques et psychotropes. Bilan : NFS, ionogramme, calcémie, glycémie, TSH, vitamine B12, folates, créatinine, bilan hépatique ; imagerie cérébrale (IRM). Consultation mémoire si déficit confirmé. Si dossier à envisager : ALD 15.', ['NFS', 'Ionogramme sanguin', 'Calcémie', 'Glycémie', 'TSH', 'Vitamine B12', 'Créatinine', 'IRM cérébrale'])] });
  F('h-dentaire', 'Douleur dentaire', [/douleur dentaire/, /mal aux dents/, /rage de dents/, /abces dentaire/, /dent cassee/],
    { alerts: [alert('danger', 'Cellulite faciale', 'Tuméfaction de la face ou du cou, trismus, dysphagie, fièvre : urgence (cellulite cervico-faciale).')],
      steps: [step('orientation', 'Orientation', 'Consultation dentaire rapide. Antalgiques palier 1, antibiotique (amoxicilline) seulement si abcès avec signes de diffusion, fièvre, terrain à risque ; pas d\'AINS en cas de cellulite. Prophylaxie de l\'endocardite si valve prothétique ou antécédent d\'endocardite.')] });
  F('h-cannabis', 'Consommation de cannabis', [/cannabis/, /\bcbd\b/, /\bthc\b/, /joints?\b/, /drogue/],
    { steps: [step('interrogatoire', 'Repérage', 'Fréquence, quantité, usage solitaire, retentissement (scolaire, professionnel, psychique), questionnaire CAST. Rechercher troubles anxieux, dépression, symptômes psychotiques, conduite de véhicule, tabac associé, grossesse. Entretien motivationnel ; consultation d\'addictologie (CJC pour les jeunes) si usage problématique.')] });
  F('h-jambes-lourdes', 'Jambes lourdes, varices', [/jambes lourdes/, /\bvarices?\b/, /insuffisance veineuse/, /lourdeur des jambes/],
    { alerts: [alert('warning', 'Complication veineuse', 'Cordon rouge douloureux : thrombose veineuse superficielle, écho-Doppler (extension près de la jonction). Ulcère de jambe ou dermite ocre : contention et avis vasculaire.')],
      steps: [step('conseil', 'Prise en charge', 'Contention veineuse (classe 2 selon l\'indication), marche, surélévation des jambes le soir, contrôle du poids. Écho-Doppler veineux avant tout geste (sclérothérapie, chirurgie). Les veinotoniques n\'ont pas d\'efficacité démontrée suffisante.')] });
  return C;
});
