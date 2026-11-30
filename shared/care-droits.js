/*
 * Droits, couverture maladie, aspects légaux et sociaux.
 * - annote chaque prescription proposée (zone ALD de l'ordonnance bizone, produit non remboursé, gratuité...)
 * - propose les démarches administratives, sociales et légales déduites du dossier et du motif
 * Tout est une suggestion à valider par le médecin ; les règles administratives évoluent : vérifier sur ameli.fr.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._droits) return C;
  C._droits = true;
  const norm = C.norm;
  const ARRET = (typeof module === 'object' && module.exports) ? require('./arret-travail') : ((typeof self !== 'undefined' && self.DMArret) || []);
  const OPE = /chirurg|arthroscop|ectomie|coelioscopie|laparotomie|pontage|greffe|drainage|revascularisation|ligature|plastie|prothese|osteotomie|liberation|conisation|abrasion|exerese|suture/;
  /* Durées indicatives de l'Assurance Maladie correspondant au motif saisi */
  function arretFor(motif) {
    const m = norm(motif);
    if (!m) return [];
    const op = /chirurg|operat|opere|post.?op|ectomie|prothese|arthroscop/.test(m);
    const out = [];
    ARRET.forEach(function (row) {
      const parts = row[0].split(':');
      const toks = norm(parts[0]).split(' ').filter(function (t) { return t.length >= 5 && ['chirurgie', 'commune', 'aigue', 'specifique', 'isolee', 'moyenne', 'simple'].indexOf(t) < 0; });
      if (!toks.length || !toks.every(function (t) { return m.indexOf(t) >= 0; })) return;
      const q = norm(parts.slice(1).join(' '));
      if (OPE.test(q) && !op && !OPE.test(m)) return;
      out.push(row[0] + ' : ' + row[1]);
    });
    return out.slice(0, 6);
  }
  C.arretFor = arretFor;
  const adm = function (ctx) { return (ctx.patient && ctx.patient.admin) || {}; };
  const aldLabels = function (ctx) { return ((adm(ctx).ald) || []).filter(function (a) { return a.label; }).map(function (a) { return norm(a.label); }); };
  const has = function (ctx, list) { return list.some(function (t) { return ctx.has(t); }); };
  const inSit = function (info, ids) { return ids.some(function (i) { return info.situations.indexOf(i) >= 0; }); };

  /* ---------- Zone de l'ordonnance bizone selon l'ALD ---------- */
  const SIT_ALD = {
    'insuffisance-cardiaque': /cardiaque|ald ?5\b/, 'fibrillation-atriale': /rythme|fibrillation|cardiaque|ald ?5\b/, coronaropathie: /coronar|infarctus|cardiopathie isch|ald ?13\b/,
    avc: /vasculaire cerebral|avc|ald ?1\b/, aomi: /arteriopath|ischem|ald ?3\b/, 'diabete-consult': /diab|ald ?8\b/, irc: /nephro|renale|rein|ald ?19\b/, bpco: /respiratoire|bpco|ald ?14\b/,
    psy: /psychiatri|depress|ald ?23\b/, tag: /psychiatri|ald ?23\b/, 'hta-consult': /hypertension|hta|ald ?12\b/, dyslipidemie: /coronar|vasculaire|arteriopath|diab|ald ?(1|3|5|8|13)\b/,
    tvp: /embol|thrombo|phlebite/, obesite: /diab|ald ?8\b/, prep: /vih|ald ?7\b/, crohn: /crohn|rectocolite|ald ?24\b/, epilepsie: /epilep|ald ?9\b/,
  };

  /* ---------- Produits à statut particulier ---------- */
  const SPECIAL = [
    { re: /tadalafil|sildenafil|vardenafil|avanafil/, text: 'Non remboursé dans la dysfonction érectile : à la charge du patient, y compris sous C2S et AME.', pay: true },
    { re: /serenoa|permixon|sereprosta|gattilier|melatonine|probiotique|ginkgo|gingembre/, text: 'Produit non remboursé (phytothérapie ou complément alimentaire) : à la charge du patient.', pay: true },
    { re: /levonorgestrel 1,5|contraception d.urgence/, text: 'Contraception d\'urgence : délivrée gratuitement en pharmacie sans ordonnance, de façon anonyme pour une mineure.' },
    { re: /pilule|contraceptif|etonogestrel|implant contraceptif|sterilet|diu\b|levonorgestrel 52/, text: function (ctx) { return ctx.years != null && ctx.years < 26 ? 'Contraception prise en charge à 100 % avant 26 ans, sans avance de frais, et confidentielle pour une mineure.' : null; } },
    { re: /nicotin|patch nicotinique|gomme|substitut/, text: 'Substituts nicotiniques remboursables sur ordonnance : mentionner la prescription pour le remboursement.' },
    { re: /emtricitabine|tenofovir/, text: 'PrEP : prise en charge à 100 % par l\'assurance maladie.' },
    { re: /emollient|glycerol.*vaseline/, text: 'Émollient glycérol/vaseline/paraffine remboursable ; les autres émollients sont à la charge du patient.' },
  ];

  C.addRxNote(function (ctx, rx, sit) {
    const ad = adm(ctx);
    const notes = [];
    const key = norm((rx.label || '') + ' ' + (rx.sub || ''));
    let pay = false;
    SPECIAL.forEach(function (sp) {
      if (!sp.re.test(key)) return;
      const t = typeof sp.text === 'function' ? sp.text(ctx) : sp.text;
      if (t) notes.push(t);
      if (sp.pay) pay = true;
    });
    if (pay && ad.aide === 'AME') notes.push('Patient sous AME : non pris en charge. Chercher une alternative remboursée ou informer du coût.');
    else if (pay && ad.aide === 'C2S') notes.push('Patient sous C2S : ce produit reste à sa charge.');
    // Zone ALD
    const labels = aldLabels(ctx);
    if (labels.length) {
      const re = SIT_ALD[rx.situation];
      const inAld = re && labels.some(function (l) { return re.test(l); });
      rx.zone = inAld ? 'ALD' : 'hors ALD';
      notes.push(inAld ? 'Ordonnance bizone : à inscrire dans la zone du haut (ALD, 100 %).' : 'Ordonnance bizone : zone du bas (hors ALD), sauf si ce traitement soigne l\'affection exonérante.');
    }
    if (notes.length) rx.coverage = notes;
  });

  /* ---------- Couverture, droits, démarches ---------- */
  C.addDroits({
    id: 'droits',
    run: function (ctx, K, info) {
      const ad = adm(ctx);
      const sit = function () { return inSit(info, Array.prototype.slice.call(arguments)); };
      const mot = info.motif || '';

      // 1. Couverture maladie
      if (ad.regime === 'Étranger' && ad.aide !== 'AME') K.due('Droits à l\'assurance maladie à vérifier', 'Régime noté « Étranger » sans AME : vérifier l\'ouverture de droits (PUMa après 3 mois de résidence stable, AME, soins urgents et vitaux, SUV). Orienter vers l\'assistante sociale ou la PASS.', { because: 'régime d\'assurance maladie', key: 'droits-etranger', severity: 'warning' });
      else if (!ad.regime && !ad.aide && ctx.adult) K.info('Couverture maladie non renseignée', 'Renseigner le régime et la complémentaire : la prescription tient compte des remboursements.', { because: 'dossier administratif', key: 'droits-vide' });
      if (ad.aide === 'AME') K.info('Patient sous AME', 'Soins pris en charge à 100 % dans le panier de soins de l\'AME. Les produits non remboursables restent à sa charge, et certaines prestations sont soumises à agrément préalable (hors urgence). Prescrire des génériques.', { because: 'dispositif noté dans le dossier', key: 'droits-ame' });
      if (!ad.aide && ctx.adult && !ad.mutuelleName && ad.regime && ad.regime !== 'Étranger') K.info('Pas de complémentaire santé notée', 'Vérifier l\'éligibilité à la C2S (ressources) et privilégier les génériques et produits remboursés.', { because: 'mutuelle non renseignée', key: 'droits-mutuelle', severity: 'info' });
      if (ctx.adult && !adm(ctx).treatingDoctor && ctx.patient.identity && !ctx.patient.identity.treatingDoctor) K.info('Médecin traitant non déclaré', 'Sans médecin traitant déclaré, le remboursement des consultations est réduit. Proposer la déclaration (formulaire ou compte ameli).', { because: 'parcours de soins', key: 'droits-mt', severity: 'info' });

      // 2. Grossesse
      if (ctx.pregnant) K.due('Déclaration de grossesse et assurance maternité', 'Déclaration avant la fin du 3e mois (14 SA) à l\'assurance maladie et à la CAF. Prise en charge à 100 % à partir du 1er jour du 6e mois de grossesse (soins liés à la grossesse avant), congé maternité, entretien prénatal précoce, examens obligatoires.', { because: 'grossesse notée', key: 'droits-grossesse', severity: 'info' });

      // 3. Arrêt de travail
      const actif = ctx.adult && !ctx.senior && !/retrait|sans emploi|chomage|etudiant|invalid/.test(norm(ad.profession || ''));
      const arr = actif ? arretFor(mot) : [];
      if (arr.length) K.info('Arrêt de travail : durées indicatives de l\'Assurance Maladie', arr.join(' ; ') + '. Sans précision, poste sédentaire ; adapter à l\'intensité physique du poste (léger, modéré, lourd) et à l\'état du patient, tracer la durée prescrite.', { because: 'motif saisi et référentiel de durées', key: 'droits-at', severity: 'info' });
      else if (actif && inSit(info, ['grippe', 'diarrhee', 'zona', 'pneumonie', 'herpes', 'erysipele', 'diverticulite', 'migraine', 'otite', 'hyperemese', 'panaris', 'gale', 'syphilis', 'chlamydia'])) K.info('Arrêt de travail à évaluer', 'Selon le poste de travail et la contagiosité, durée à justifier et à tracer. Éviction à prévoir pour une maladie contagieuse en collectivité.', { because: 'motif et activité professionnelle', key: 'droits-at', severity: 'info' });
      if (/accident du travail|accident de travail|blesse au travail|au travail/.test(mot)) K.due('Accident du travail : déclaration et certificat médical initial', 'Certificat médical initial (volets 1 et 2 de la feuille d\'accident du travail), description précise des lésions, prise en charge à 100 % sans avance de frais, l\'employeur déclare dans les 48 heures.', { because: 'motif évoquant un accident du travail', key: 'droits-atmp', severity: 'warning' });
      if (sit('sciatique') && /manutention|porter|charge|chauffeur|batiment/.test(norm(ad.profession || '') + ' ' + mot)) K.info('Maladie professionnelle possible (tableau 98)', 'Sciatique par hernie discale après manutention de charges lourdes : déclaration de maladie professionnelle possible, certificat médical initial.', { because: 'profession et sciatique', key: 'droits-t98' });

      // 3 bis. Maladies à signalement obligatoire (liste Santé publique France)
      const MDO = [
        [/botulisme/, 'Botulisme'], [/brucellose/, 'Brucellose'], [/charbon|anthrax/, 'Charbon'], [/chikungunya/, 'Chikungunya'], [/cholera/, 'Choléra'], [/dengue/, 'Dengue'],
        [/diphterie/, 'Diphtérie'], [/encephalite a tiques|tbe\b/, 'Encéphalite à tiques'], [/ebola|fievre hemorragique/, 'Fièvre hémorragique'], [/fievre jaune/, 'Fièvre jaune'],
        [/typhoide|paratyphoide/, 'Fièvre typhoïde'], [/hepatite a\b/, 'Hépatite A aiguë'], [/hepatite b aigue|hepatite b/, 'Hépatite B aiguë symptomatique'], [/\bvih\b|infection par le vih|\bsida\b|seropositivite/, 'Infection par le VIH'],
        [/meningocoque|purpura fulminans|meningite/, 'Infection invasive à méningocoque'], [/legionellose|legionelle/, 'Légionellose'], [/leptospirose/, 'Leptospirose'], [/listeriose/, 'Listériose'],
        [/mesotheliome/, 'Mésothéliome'], [/mpox|variole/, 'Mpox, variole'], [/peste/, 'Peste'], [/poliomyelite|polio\b/, 'Poliomyélite'], [/\brage\b/, 'Rage'], [/rougeole/, 'Rougeole'],
        [/rubeole/, 'Rubéole'], [/saturnisme/, 'Saturnisme'], [/tetanos/, 'Tétanos'], [/toxi.?infection alimentaire|tiac\b/, 'Toxi-infection alimentaire collective'], [/tuberculose|\btb\b/, 'Tuberculose'],
        [/tularemie/, 'Tularémie'], [/west nile/, 'Virus West Nile'], [/\bzika\b/, 'Zika'], [/creutzfeldt/, 'Maladie de Creutzfeldt-Jakob'],
      ];
      const mdo = MDO.filter(function (x) { return x[0].test(mot); });
      if (mdo.length) K.alert('warning', 'Maladie à signalement obligatoire : ' + mdo.map(function (x) { return x[1]; }).join(', '), 'Signalement à l\'ARS (point focal régional) sans délai pour les urgences sanitaires (méningocoque, rougeole, toxi-infection collective, légionellose...), puis notification anonyme (formulaire Santé publique France ou en ligne). Vérifier la présence d\'une exposition à risque pour l\'entourage (prophylaxie, éviction, vaccination).' + (/paludisme/.test(mot) ? '' : ''), { because: 'liste des maladies à signalement obligatoire', key: 'legal-mdo', severity: 'warning' });
      if (/paludisme/.test(mot)) K.info('Paludisme : signalement selon le lieu', 'Le signalement obligatoire concerne le paludisme autochtone ou d\'importation dans les départements d\'outre-mer, pas l\'importation en métropole.', { because: 'liste des maladies à signalement obligatoire', key: 'legal-mdo-palu' });

      // 4. Certificats et violences
      if (/violence|coups|agression|maltraitance|viol\b|agresse|frappe/.test(mot)) K.alert('warning', 'Violences : certificat, signalement, protection', 'Certificat médical descriptif sans interprétation, ITT à évaluer, information sur le dépôt de plainte. Mineur en danger : information préoccupante (CRIP) ou signalement au procureur. Majeur : signalement possible sans accord uniquement si danger immédiat et emprise (article 226-14 du code pénal). Numéro 3919 pour les violences conjugales.', { because: 'motif évoquant des violences', key: 'legal-violence' });
      if (/certificat/.test(mot)) K.info('Certificat médical', 'Rédiger après examen, constater sans interpréter, remettre en main propre au patient, dater et signer.', { because: 'motif', key: 'legal-cert' });

      // 5. Conduite automobile
      const drive = [];
      if (ctx.has('epilepsie')) drive.push('épilepsie');
      if (ctx.has('avc')) drive.push('antécédent d\'AVC');
      if (ctx.takes('insuline') || ctx.takes('sulfamide') || ctx.takes('glinide')) drive.push('traitement exposant aux hypoglycémies');
      if (ctx.has('saos')) drive.push('apnées du sommeil');
      if (ctx.has('demence')) drive.push('troubles cognitifs');
      if (ctx.has('glaucome')) drive.push('glaucome');
      if (drive.length && ctx.adult) K.info('Aptitude à la conduite à évaluer', 'Affection pouvant altérer la conduite (' + drive.join(', ') + ') : informer le patient, avis de la commission médicale du permis de conduire si besoin (arrêté sur l\'aptitude médicale), le médecin ne peut pas signaler directement à la préfecture.', { because: drive.join(', '), key: 'legal-conduite', severity: 'info' });
      const sed = ['benzodiazepine', 'opioide', 'antiepileptique', 'antipsychotique', 'antidepresseur-autre', 'isrs', 'antihistaminique'].filter(function (c) { return ctx.takes(c); });
      if (sed.length && info.prescriptions.length) K.info('Pictogramme de conduite et information du patient', 'Traitement susceptible d\'altérer la vigilance (' + sed.map(function (c) { return ctx.drugName(c); }).join(', ') + ') : informer le patient du niveau de risque pour la conduite et l\'inscrire sur l\'ordonnance.', { because: 'traitement en cours', key: 'legal-pictogramme', severity: 'info' });

      // 6. Enfant : projet d'accueil individualisé
      if (ctx.child && has(ctx, ['asthme', 'allergie-atopie', 'dt1', 'epilepsie'])) K.info('Projet d\'accueil individualisé (PAI)', 'Maladie chronique de l\'enfant scolarisé : PAI avec le médecin scolaire (trousse d\'urgence, protocole en cas de crise, traitements à l\'école).', { because: 'maladie chronique de l\'enfant', key: 'social-pai', severity: 'info' });

      // 7. Handicap, dépendance, protection
      if (has(ctx, ['demence', 'avc', 'ic', 'bpco', 'cancer']) && ctx.senior) K.info('Directives anticipées et personne de confiance', 'Maladie chronique grave chez une personne âgée : proposer de désigner une personne de confiance et de rédiger des directives anticipées, à noter dans le dossier.', { because: 'maladie chronique grave', key: 'legal-da', severity: 'info' });
      if (ctx.has('demence') || (ctx.senior && ctx.has('chutes'))) K.info('Aides à l\'autonomie et protection juridique', 'APA (allocation personnalisée d\'autonomie, dès 60 ans), aide à domicile, CLIC, évaluation de la perte d\'autonomie (GIR). Protection juridique (sauvegarde, curatelle, habilitation familiale) si altération des facultés : certificat médical circonstancié sous pli fermé par un médecin inscrit sur la liste du procureur.', { because: ctx.has('demence') ? 'démence notée' : 'chutes chez un sujet âgé', key: 'social-apa', severity: 'info' });
      if (!ctx.senior && ctx.adult && has(ctx, ['avc', 'ic', 'epilepsie', 'demence', 'cancer', 'depression', 'psoriasis']) && /handicap|travail|invalid|incapacite|mdph/.test(mot + ' ' + norm(ad.socialSituation || ''))) K.info('MDPH : droits liés au handicap', 'Certificat médical MDPH : RQTH, AAH, carte mobilité inclusion, prestation de compensation. Invalidité (catégorie 1 à 3) auprès du médecin-conseil si capacité de travail réduite d\'au moins deux tiers.', { because: 'retentissement évoqué', key: 'social-mdph', severity: 'info' });

      // 8. Étranger malade
      const grave = ['vih', 'cancer', 'dt1', 'dt2', 'irc', 'cirrhose', 'epilepsie', 'ic', 'demence'].filter(function (t) { return ctx.has(t); });
      if ((ad.aide === 'AME' || ad.regime === 'Étranger') && grave.length) K.info('Titre de séjour pour soins (étranger malade)', 'Pathologie grave (' + grave.map(function (t) { return ctx.condLabel(t); }).join(', ') + ') : si l\'absence de prise en charge a des conséquences d\'une exceptionnelle gravité et que le traitement n\'est pas accessible dans le pays d\'origine, rapport médical à l\'OFII (procédure de l\'étranger malade, ne pas remettre le rapport au patient).', { because: 'couverture et pathologie', key: 'legal-etranger-malade', severity: 'info' });

      // 9. Précarité sociale
      if (/sans domicile|sdf|hebergement|rue\b|precarit|isole|sans ressources|expulsion/.test(norm(ad.socialSituation || '') + ' ' + mot)) K.due('Accompagnement social à proposer', 'Situation sociale précaire : assistante sociale (PASS), domiciliation, droits (RSA, C2S, AME), hébergement (115), aide alimentaire.', { because: 'situation sociale notée', key: 'social-precarite', severity: 'info' });

      // 10. Mineure et contraception
      if (ctx.female && ctx.child && ctx.years >= 12 && inSit(info, ['contraception', 'contraception-urgence'])) K.info('Mineure : contraception confidentielle', 'Consultation, contraception et analyses gratuites et confidentielles pour une mineure, sans accord parental. Informer sur les infections sexuellement transmissibles et le consentement.', { because: 'âge et motif', key: 'legal-mineure', severity: 'info' });
    },
  });

  return C;
});
