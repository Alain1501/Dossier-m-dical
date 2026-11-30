/*
 * Fiches de la bibliothèque transformées en conduites à tenir : santé migrants et voyage (parasitoses),
 * corticothérapie, prévention, violences, droits et organisation des soins.
 * Textes repris des résumés des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesReste2) return C;
  C._fichesReste2 = true;
  const R = 'recommandations/';
  const norm = C.norm;
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text, when: when, key: title.slice(0, 18) }; };
  function F(id, label, slug, match, o) {
    const x = o || {};
    C.fiche({ id: id, label: label, lib: R + slug, match: match, when: x.when, alerts: x.alerts || [], steps: x.steps || [], rx: x.rx || [] });
  }
  if (!C._registry.CONDITIONS['g6pd']) C.defineCondition('g6pd', 'déficit en G6PD', /g6pd|favisme/);

  /* ---------- Origine géographique à risque (lieu de naissance) ---------- */
  const TROPIQUES = /(afrique|senegal|mali|mauritanie|guinee|cote d ivoire|burkina|niger|nigeria|ghana|togo|benin|cameroun|tchad|centrafri|congo|rdc|gabon|angola|soudan|erythree|ethiopie|somalie|kenya|tanzanie|ouganda|rwanda|burundi|madagascar|comores|mozambique|zambie|zimbabwe|malawi|egypte|cameroon|sierra leone|liberia|gambie|djibouti|yemen|inde|pakistan|bangladesh|sri lanka|nepal|vietnam|cambodge|laos|thailande|birmanie|myanmar|philippines|indonesie|malaisie|bresil|colombie|perou|venezuela|equateur|bolivie|haiti|guyane|antilles|guadeloupe|martinique|reunion|mayotte|cuba|dominicaine)/;
  const SCHISTO = /(afrique|senegal|mali|mauritanie|guinee|cote d ivoire|burkina|niger|nigeria|ghana|togo|benin|cameroun|tchad|centrafri|congo|rdc|gabon|angola|soudan|erythree|ethiopie|somalie|kenya|tanzanie|ouganda|rwanda|burundi|madagascar|comores|mozambique|zambie|zimbabwe|malawi|egypte|cameroon|sierra leone|liberia|gambie|yemen|bresil|venezuela|mayotte)/;
  const origine = function (c, re) { const p = norm((c.patient && c.patient.identity && c.patient.identity.birthPlace) || ''); return !!p && re.test(p) && !/(afrique du sud|algerie|maroc|tunisie)/.test(p); };

  C.addRule({
    id: 'migrants-parasitoses', lib: R + 'strongyloidose-anguillulose', libLabel: 'Anguillulose',
    run: function (ctx, K) {
      if (!ctx.adult && !ctx.child) return;
      const known = function (re) { return ctx.has('immunodepression') || false; };
      if (origine(ctx, TROPIQUES)) {
        K.due('Anguillulose : dépistage chez une personne originaire d\'une zone tropicale', 'Sérologie de l\'anguillulose (strongyloïdose) et examen parasitologique des selles, d\'autant plus avant toute corticothérapie ou immunosuppresseur. Positive : ivermectine 200 µg/kg 1 à 2 jours, contrôle des selles à 2-4 semaines. Origine d\'Afrique centrale ou de l\'Ouest : frottis sanguin avant ivermectine (risque de filarémie).', { key: 'anguillulose', severity: 'info', because: 'lieu de naissance : ' + ((ctx.patient.identity || {}).birthPlace || ''), exam: ['Sérologie anguillulose', 'Parasitologie des selles'], lib: R + 'strongyloidose-anguillulose', libLabel: 'Anguillulose' });
      }
      if (origine(ctx, SCHISTO)) {
        K.due('Bilharziose : sérologie chez une personne originaire d\'une zone d\'endémie', 'Sérologie de la schistosomiase chez toute personne migrante originaire d\'une zone d\'endémie. Traitement : praziquantel 40-60 mg/kg (selon l\'espèce) en dose unique, suivi 12 mois.', { key: 'bilharziose', severity: 'info', because: 'lieu de naissance : ' + ((ctx.patient.identity || {}).birthPlace || ''), exam: ['Sérologie bilharziose'], lib: R + 'schistosomiase-bilharziose', libLabel: 'Bilharziose' });
      }
    },
  });

  F('anguillulose', 'Anguillulose (strongyloïdose)', 'strongyloidose-anguillulose', [/anguillulose/, /strongyloid/, /larva currens/],
    { alerts: [alert('danger', 'Anguillulose maligne', 'Immunodépression, corticothérapie ou HTLV-1 : forme maligne urgente et hospitalière (mortalité de 60 à 80 %), ivermectine au moins 14 jours.', function (c) { return c.takes('corticoide') || c.has('immunodepression'); })],
      steps: [step('traitement', 'Traitement', 'Ivermectine 200 µg/kg par jour pendant 1 à 2 jours, contrôle parasitologique des selles à 2-4 semaines. Dépistage avant tout traitement immunosuppresseur (corticoïdes forte dose, chimiothérapie).', ['Sérologie anguillulose', 'Parasitologie des selles'])],
      rx: [{ when: function (c) { return c.adult && kg(c) && mt(c, /anguillulose|strongyloid/) && !c.pregnant; },
        label: 'Ivermectine (anguillulose)', sub: 'ivermectine', strength: '3 mg',
        text: function (c) { const mg = Math.round(kg(c) * 0.2); return '200 µg/kg soit ' + mg + ' mg par jour pendant 1 à 2 jours, à distance d\'un repas'; },
        note: 'Origine d\'Afrique centrale ou de l\'Ouest : frottis sanguin avant (risque de filarémie avec encéphalopathie). Avis infectiologique si immunodépression.' }] });
  F('bilharziose', 'Schistosomiase (bilharziose)', 'schistosomiase-bilharziose', [/bilharziose/, /schistosom/, /bain en eau douce/],
    { steps: [step('examens', 'Bilan', 'NFS, bilan hépatique et rénal, sérologie bilharziose et examen parasitologique des urines ou des selles. Souvent asymptomatique. Fièvre intense, hématurie, selles striées de sang après bain d\'eau douce en zone d\'endémie.', ['NFS', 'Bilan hépatique', 'Sérologie bilharziose', 'Parasitologie des urines'])],
      rx: [{ when: function (c) { return c.adult && kg(c) && mt(c, /bilharziose|schistosom/) && !c.pregnant; },
        label: 'Praziquantel (bilharziose)', sub: 'praziquantel', strength: '600 mg',
        text: function (c) { return '40 à 60 mg/kg selon l\'espèce soit ' + Math.round(kg(c) * 40) + ' à ' + Math.round(kg(c) * 60) + ' mg en dose unique, après prélèvement parasitologique'; },
        note: 'Contrôle de la négativation de l\'examen parasitaire à 12 mois.' }] });

  /* ---------- Corticothérapie ---------- */
  C.addRule({
    id: 'corticotherapie', lib: R + 'corticoides', libLabel: 'Corticothérapie',
    run: function (ctx, K) {
      if (!ctx.takes('corticoide') || !ctx.adult) return;
      const dxa = ctx.patient.biology && false;
      K.due('Corticothérapie : mesures associées', 'Si traitement prolongé (plus de 3-4 semaines) : glycémie, ionogramme, tension, poids ; ostéodensitométrie si ≥ 7,5 mg/j d\'équivalent prednisone pendant ≥ 3 mois ; supplémentation en calcium et vitamine D ; frottis cervico-utérin à jour ; décroissance progressive ; cortisol matinal à 5 mg avant l\'arrêt ; éducation (fièvre, toux, situations de stress sous 10 mg/j).', { key: 'cortico', severity: 'info', because: 'corticoïde au traitement', lib: R + 'corticoides', libLabel: 'Corticoïdes', exam: ['Glycémie', 'Ionogramme sanguin'] });
      if (origine(ctx, TROPIQUES)) K.alert('warning', 'Corticoïde chez une personne originaire d\'une zone tropicale', 'Dépister l\'anguillulose (sérologie et parasitologie des selles) avant ou pendant le traitement, risque de forme maligne.', { key: 'cortico-anguil', because: 'lieu de naissance et corticoïde', lib: R + 'strongyloidose-anguillulose', libLabel: 'Anguillulose' });
    },
  });
  F('corticoides', 'Corticothérapie', 'corticoides', [/corticotherapie/, /corticoide (au long cours|prolonge)/, /decroissance des corticoides/, /sevrage (des )?corticoides/],
    { steps: [step('examens', 'Avant un traitement prolongé', 'NFS, ionogramme, glycémie, ostéodensitométrie souvent indiquée, anguillulose selon l\'origine, frottis cervico-vaginal à jour.', ['NFS', 'Ionogramme sanguin', 'Glycémie', 'Ostéodensitométrie']), step('suivi', 'Décroissance', 'Paliers de 1 à 4 semaines selon l\'étape. Dosage du cortisol matinal à 5 mg de prednisone avant d\'arrêter. Dose physiologique : 5 mg de prednisone.')] });
  F('corticoides-inhales', 'Corticoïdes inhalés', 'corticoides-inhales', [/corticoides? inhales?/, /\bcsi\b/],
    { alerts: [alert('info', 'Effets indésirables', 'Candidose oropharyngée et dysphonie : se rincer la bouche après chaque prise. Traitement prolongé à forte dose : pneumonies, ostéoporose, cataracte, glaucome.')] });
  F('dermocorticoides', 'Dermocorticoïdes', 'dermocorticoides', [/dermocorticoide/, /corticoide (local|topique|cutane)/],
    { steps: [step('traitement', 'Bon usage', 'Crème d\'activité modérée ou forte le plus souvent, une application par jour jusqu\'à cicatrisation puis arrêt brutal, associée aux émollients. Lutter contre la corticophobie.')] });

  /* ---------- Prévention, hygiène, nutrition ---------- */
  F('apports-calcium', 'Apports calciques', 'apports-calcium', [/apports? calcique/, /calcium alimentaire/],
    { alerts: [alert('info', 'Besoins en calcium', 'Adulte 1 g/j, 1,2 g/j après la ménopause ou chez l\'homme après 70 ans. Aliments les plus riches : lait et fromages à pâte cuite.')] });
  F('automesure', 'Automesure tensionnelle', 'automesure-tensionnelle', [/automesure/, /\bamt\b/, /tensiometre/],
    { alerts: [alert('info', 'Seuils en automesure', 'Pression élevée de 120-134 / 70-84 mmHg, hypertension à partir de 135/85 mmHg. Mesures répétées standardisées, tensiomètre électronique validé.')] });
  F('prevention-carie', 'Prévention de la carie', 'prevention-carie-fluor', [/(^| )caries?( |$)/, /fluor/, /brossage des dents/],
    { steps: [step('prevention', 'Mesures', 'Brossage 2 fois par jour pendant 2 minutes, supervisé jusqu\'à 8 ans, pas de grignotage ni de boissons sucrées, dentifrice fluoré adapté à l\'âge.')] });
  F('hygiene-aliments', 'Hygiène alimentaire', 'hygiene-conservation-aliments', [/hygiene alimentaire/, /toxi.?infection/, /conservation des aliments/],
    { alerts: [alert('warning', 'Personnes à risque', 'Enfants de moins de 5 ans, femmes enceintes, sujets fragiles ou immunodéprimés : jamais de cru (tartare, carpaccio, lait cru hors pâte pressée), viandes et steaks hachés cuits à cœur, réfrigérateur à 4 °C maximum.', function (c) { return c.pregnant || c.has('immunodepression') || c.years < 5; })] });
  F('enfant-ecrans', 'Écrans chez l\'enfant', 'enfant-ecrans', [/ecrans?/, /temps d.?ecran/], { when: function (c) { return c.child; },
    alerts: [alert('info', 'Recommandations', 'Pas d\'écran avant 6 ans, très occasionnel de 3 à 6 ans et accompagné, bridage du téléphone à l\'adolescence.')] });
  F('regime-fodmaps', 'Régime pauvre en FODMAPs', 'regime-fodmaps', [/fodmap/, /intestin irritable/, /ballonnements?/], { steps: [step('conseils', 'Test d\'éviction', 'Régime pauvre en FODMAPs pendant 4 semaines, réintroduction progressive pour identifier les aliments en cause. Intestin irritable, ballonnements, diarrhée chronique.')] });
  F('regime-mediterraneen', 'Régime méditerranéen', 'regime-mediterraneen', [/regime mediterraneen/, /alimentation mediterraneenne/], { steps: [step('conseils', 'Recommandation', 'Produits naturels, poissons, légumes, céréales complètes, huiles d\'olive et de colza, viande rouge et transformée limitée à 350-500 g par semaine. Prévention cardiovasculaire et dyslipidémie.')] });
  F('regime-sans-residus', 'Régime sans résidus', 'regime-sans-residus', [/regime sans residus?/, /preparation (a la )?coloscopie/], { steps: [step('conseils', 'Avant coloscopie', 'Régime sans résidus 1 à 3 jours avant l\'examen (1 jour selon ESGE 2019) : sans fibres végétales, fruits, légumes, pain complet, charcuterie.')] });
  F('regime-vegetarien', 'Régime végétarien ou végétalien', 'regime-vegetarien-vegetalien', [/vegetarien/, /vegetalien/, /vegan/],
    { alerts: [alert('warning', 'Carences à supplémenter', 'Vitamine D, oméga 3 (EPA, DHA), vitamine B12 et zinc à surveiller et supplémenter. Déconseillé en l\'absence de suivi chez l\'enfant, la femme enceinte ou allaitante, l\'athlète et la personne âgée.', function (c) { return c.child || c.pregnant || c.breastfeeding || c.senior; })] });
  F('medicaments-prise-repas', 'Médicaments à prendre pendant le repas', 'medicaments-prise-repas', [/pendant le repas/, /a distance des repas/], { alerts: [alert('info', 'Prise pendant le repas', 'AINS, aspirine, clindamycine, métronidazole (sans alcool) à prendre pendant le repas.')] });
  F('medicaments-ecrasables', 'Médicaments écrasables', 'medicaments-ecrasables', [/ecraser (les |des )?comprimes?/, /ouvrir (les |des )?gelules?/, /troubles? de la deglutition.*(comprime|medicament)/],
    { alerts: [alert('warning', 'Écraser un comprimé : vérifier', 'Certains comprimés et gélules ne doivent jamais être écrasés ou ouverts (formes à libération prolongée, gastro-résistantes). Vérifier la liste nationale SFPC et OMEDIT Normandie avant de prescrire.')] });
  F('allergies-croisees', 'Éviction des acariens et allergènes', 'allergies-croisees', [/acariens?/, /allergie aux acariens/, /eviction allergenique/], { steps: [step('conseils', 'Mesures d\'éviction', 'Chambre à 18 °C, déshumidificateur, aérer 30 minutes par jour, éviter tapis et moquettes, literie lavée à 60 °C et housses anti-acariens.')] });
  F('antibio-sc', 'Antibiothérapie sous-cutanée', 'antibiotherapies-sous-cutanees', [/antibiotherapie sous.?cutanee/, /antibiotique (en )?sous.?cutane/], { alerts: [alert('info', 'Voie sous-cutanée hors AMM', 'Mêmes posologies et dilutions que la voie IV, perfusion de gravité de 30 à 60 minutes (PERFADOM). Préciser sur l\'ordonnance « modalité hors AMM, validée après information et accord du patient ». Antibiotiques adaptés : ceftriaxone, céfazoline, ertapénem, méropénem, pipéracilline-tazobactam, témocilline, téicoplanine. Voie orale toujours privilégiée. Pas en cas de sepsis.')] });
  F('perfadom', 'Perfusions à domicile (PERFADOM)', 'perfusions-domicile-perfadom', [/perfadom/, /perfusion a domicile/], { alerts: [alert('info', 'Prescription PERFADOM', 'Perfusions à domicile réalisées par infirmier (hors HAD), remboursées par le dispositif. Guide des bonnes pratiques Resomedit pour 38 médicaments courants (ceftriaxone, acide zolédronique, etc.).')] });
  F('epreuve-effort', 'Épreuve d\'effort', 'epreuve-effort', [/epreuve d.?effort/, /test d.?effort/], { steps: [step('examens', 'Probabilité pré-test', 'Douleur thoracique rétrosternale déclenchée par l\'effort, de moins de 20 minutes, soulagée par le repos ou la trinitrine : angor typique (3 critères). La probabilité pré-test est calculée selon l\'âge, le sexe et l\'angor.', ['Épreuve d\'effort'])] });
  F('amiante', 'Exposition à l\'amiante', 'exposition-amiante', [/amiante/, /asbestose/, /plaques pleurales/],
    { alerts: [alert('warning', 'Suivi après exposition à l\'amiante', 'Exposition intermédiaire à forte pendant au moins 1 an : scanner thoracique basse dose après 20-30 ans de latence puis tous les 5 à 10 ans, relevé d\'exposition, médecine du travail et CRPPE. Anomalie au scanner : avis pneumologique. Déclaration en maladie professionnelle (tableaux 30 et 30 bis).')] });

  /* ---------- Violences, santé sexuelle, droits ---------- */
  F('violences-femmes', 'Violences faites aux femmes', 'violences-femmes', [/violences? (conjugales?|faites aux femmes|intrafamiliales?)/, /femme battue/, /coups (du|de son) (conjoint|mari)/],
    { when: function (c) { return c.female; },
      alerts: [alert('danger', 'Violences : danger immédiat', 'Danger imminent : appeler le 15 (114 par SMS). Conseiller le 3919 (24 h/24, tchat) et convenir d\'un message codé avec un proche de confiance. Établir un certificat médical initial après examen clinique de la patiente, pour faire valoir ses droits et obtenir une mesure de protection. Rappeler la loi.')] });
  F('hsh', 'Santé sexuelle des hommes ayant des rapports avec des hommes', 'hsh', [/\bhsh\b/, /rapports? avec des hommes/, /sante sexuelle/], { when: function (c) { return c.male; },
    alerts: [alert('info', 'Prévention et dépistage', 'PrEP à proposer en cas de rapports non protégés avec des partenaires de statut inconnu. Dépistage du VIH et de Chlamydia tous les 3 mois si multipartenaire. Vaccinations : hépatite A (après sérologie), hépatite B, Mpox, papillomavirus jusqu\'à 26 ans. Doxycycline post-exposition envisageable si au moins 2 IST dans les 12 derniers mois sous PrEP (HAS 2025).')] });
  F('hantavirus', 'Hantavirus', 'hantavirus', [/hantavirus/], { alerts: [alert('info', 'Signalement', 'Cas groupés d\'hantavirus (alerte DGS-Urgent 2026) : en cas de suspicion après exposition à des rongeurs ou voyage concerné, contacter le COREB et l\'ARS.')] });
  F('maladie-professionnelle', 'Maladie professionnelle', 'maladie-professionnelle', [/maladie professionnelle/, /origine professionnelle/, /tableau \d+ des maladies/],
    { steps: [step('administratif', 'Déclaration', 'Se poser la question de l\'origine professionnelle devant toute pathologie. Consulter les tableaux des maladies professionnelles (demande hors tableau possible). Rédiger le certificat médical initial sur AmeliPro et le remettre au patient.')] });
  F('signalement-obligatoire', 'Maladies à déclaration obligatoire', 'maladies-signalement-obligatoire', [/declaration obligatoire/, /signalement obligatoire/, /\bmdo\b/], { alerts: [alert('info', 'Déclaration à l\'ARS', 'Maladies à déclaration obligatoire (botulisme, brucellose, charbon, chikungunya, etc.) : signalement sans délai à l\'ARS puis notification.')] });
  F('affection-longue-duree', 'Affections de longue durée', 'affection-longue-duree', [/\bald\b/, /affection de longue duree/, /protocole de soins/], { alerts: [alert('info', 'Procédure ALD', 'Protocole de soins établi par le médecin traitant (volet 1 au médecin-conseil, volets 2 et 3 au patient). Prise en charge à 100 % pour les soins liés à l\'affection, durée habituelle de 5 ans à renouveler.')] });
  F('aides-sociales', 'Aides sociales', 'aides-sociales', [/aides? sociales?/, /carte d.?invalidite/, /\bmdph\b/, /frais de transport/], { alerts: [alert('info', 'Aides possibles', 'ALD, carte d\'invalidité, aide sociale adulte, frais de transport, aide au logement. Orienter vers l\'assistant social et la MDPH selon la situation.')] });
  F('apa', 'Allocation personnalisée d\'autonomie', 'allocation-personnalisee-autonomie', [/\bapa\b/, /allocation personnalisee d.?autonomie/, /\bgir\b/, /perte d.?autonomie/], { alerts: [alert('info', 'APA', 'Accessible dès 60 ans pour un niveau de dépendance GIR 1 à 4 (maintien à domicile ou en établissement). GIR 5 et 6 : aide-ménagère ou caisse de retraite. Carte mobilité inclusion couplable.')] });
  F('acces-dossier', 'Accès au dossier médical', 'acces-dossier-medical', [/acces au dossier/, /dossier medical.*(demande|communication)/], { alerts: [alert('info', 'Qui peut accéder au dossier', 'Le patient majeur, son tuteur, son médecin si le patient l\'a choisi comme intermédiaire, toute personne mandatée. Sujet décédé : ayants droit dans les conditions prévues par la loi.')] });
  F('certificat-sport', 'Certificat de non contre-indication au sport', 'certificat-sport', [/certificat (de )?sport/, /non contre.?indication/, /aptitude (au )?sport/],
    { alerts: [alert('info', 'Certificat sportif', 'Majeur : certificat valable 3 ans sauf exceptions (certaines disciplines). Mineur : questionnaire de santé QS-Sport, certificat seulement si au moins une réponse positive. Préciser l\'accès aux compétitions. Informer sur les 10 règles d\'or du sport.')] });
  F('certificats', 'Certificats médicaux', 'certificats-medicaux-majeurs', [/certificat medical/, /certificat d.?arret/, /attestation medicale/],
    { alerts: [alert('info', 'Certificat médical', 'Rédiger seulement ce qui a été constaté, daté et signé, remis au patient. Référence : Ordre des médecins, certificats médicaux pour majeurs (2025).')] });
  F('permis', 'Aptitude à la conduite', 'pathologies-permis-conduire', [/permis de conduire/, /aptitude (a la )?conduite/], { alerts: [alert('warning', 'Conduite automobile', 'Certaines pathologies (épilepsie, diabète traité par insuline, troubles visuels, pathologies neurologiques évolutives, surdité) imposent un avis de la commission médicale du permis de conduire.')] });
  F('psy-rembourse', 'Remboursement des séances de psychologue', 'remboursement-psychologue-monsoutienpsy', [/psychologue/, /mon soutien psy/, /monpsy/, /psychotherapie rembourse/], { alerts: [alert('info', 'Mon soutien psy', 'Séances de psychothérapie remboursables dès 3 ans, jusqu\'à 12 séances par an, sans courrier ni prescription. Étudiants : cumul possible avec Santé psy étudiant.')] });
  F('soins-etranger', 'Remboursement des soins à l\'étranger', 'remboursement-soins-etranger', [/soins (a|en) l.?etranger/, /remboursement.*etranger/], { steps: [step('administratif', 'Démarche', 'Compte Ameli de l\'assuré, rubrique « Mes démarches », « Demander un remboursement de soins à l\'étranger », avec détail des prestations, factures et preuves de paiement.')] });
  F('maternites', 'Maternités de France', 'maternites-france', [/maternite/, /choix de la maternite/], { when: function (c) { return c.female; }, alerts: [alert('info', 'Choix de la maternité', 'Guide des 435 maternités par niveau et activité (Drees, données 2024).', function (c) { return c.pregnant; })] });

  /* ---------- Psychiatrie : fiches vides dans la bibliothèque ---------- */
  F('toc', 'Trouble obsessionnel compulsif', 'trouble-obsessionnel-compulsif-toc', [/\btoc\b/, /trouble obsessionnel/, /obsessions?/, /compulsions?/], { alerts: [alert('info', 'Orientation', 'Évaluation psychiatrique, thérapie cognitivo-comportementale et inhibiteur de recapture de la sérotonine en première intention. La fiche de la bibliothèque renvoie à Psychiaclic.')] });
  F('panique', 'Trouble panique', 'trouble-panique', [/trouble panique/, /attaques? de panique/, /crises? d.?angoisse/], { alerts: [alert('info', 'Orientation', 'Éliminer une cause somatique (cardiaque, thyroïdienne, médicamenteuse, toxique). Thérapie cognitivo-comportementale et ISRS. La fiche de la bibliothèque renvoie à Psychiaclic.')] });
  F('chikungunya', 'Chikungunya', 'chikungunya', [/chikungunya/, /dengue/, /arbovirose/], { alerts: [alert('info', 'Arbovirose', 'Fièvre et arthralgies après séjour en zone d\'endémie : NFS, CRP, sérologie ou PCR chikungunya, dengue, Zika ; paracétamol, pas d\'AINS ni d\'aspirine avant exclusion de la dengue. Maladie à déclaration obligatoire.')] });
  F('verrues', 'Verrues', 'verrues', [/verrues?/, /verrue plantaire/], { steps: [step('conseils', 'Prise en charge', 'Lésions virales bénignes, régression spontanée fréquente. Traitement kératolytique ou cryothérapie en cas de gêne.')] });
  F('jai-oublie-pilule', 'Oubli de pilule', 'jai-oublie-ma-pilule', [/oubli de pilule/, /pilule oubliee/, /j.?ai oublie ma pilule/], { when: function (c) { return c.female; },
    alerts: [alert('warning', 'Oubli de pilule', 'Évaluer le délai et le moment du cycle ; si rapport non protégé dans les jours précédents ou oubli prolongé, contraception d\'urgence (lévonorgestrel 1,5 mg ou ulipristal) et test de grossesse à 3 semaines. Outil : QuestionSexualité « Que faire en cas d\'oubli de pilule ? ».')] });

  return C;
});
