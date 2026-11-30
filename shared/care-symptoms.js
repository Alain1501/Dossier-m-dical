/*
 * Motif de consultation : raccourcis de saisie, symptômes croisés avec les antécédents et les traitements,
 * propositions de prescription avec dose.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-dict'); require('./care-rules'); require('./care-situations'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._symptoms) return C;
  C._symptoms = true;
  const R = 'recommandations/';

  /* ---------- Raccourcis ---------- */
  C.addAbbrev({
    ang: 'angine', gorge: 'mal de gorge', orl: 'mal de gorge', oma: 'otite', oto: 'otite', sin: 'sinusite', sinu: 'sinusite',
    cys: 'cystite brulures urinaires', cyst: 'cystite brulures urinaires', iu: 'infection urinaire', itu: 'infection urinaire', sfu: 'brulures urinaires',
    pna: 'pneumonie', pneumo: 'pneumonie', bronch: 'toux febrile', tx: 'toux', toux: 'toux',
    lbg: 'lombalgie', lomb: 'lombalgie', lumb: 'lombalgie', dos: 'mal de dos', sci: 'sciatique', scia: 'sciatique', rad: 'radiculalgie',
    mig: 'migraine', cephal: 'cephalee', cef: 'cephalee', mdt: 'mal de tete',
    dth: 'douleur thoracique', dtho: 'douleur thoracique', sca: 'douleur thoracique', angor: 'angor douleur thoracique',
    palp: 'palpitations', acfa: 'palpitations fibrillation', fa: 'palpitations fibrillation',
    dysp: 'dyspnee', essouf: 'essoufflement', oap: 'dyspnee',
    ta: 'tension', hta: 'hypertension tension', dt2: 'diabete', dt1: 'diabete', dia: 'diabete', glyc: 'diabete glycemie',
    anx: 'anxiete', dep: 'depression moral', stress: 'anxiete stress', ins: 'insomnie sommeil', insom: 'insomnie sommeil', bo: 'burn out epuisement',
    gea: 'gastro diarrhee vomissements', ge: 'gastro diarrhee vomissements', diar: 'diarrhee', vom: 'vomissements', nau: 'nausees',
    fievre: 'fievre', fvre: 'fievre', fatig: 'fatigue', asth: 'asthenie fatigue', asthenie: 'fatigue',
    vert: 'vertiges', vertige: 'vertiges', mal: 'malaise',
    ent: 'entorse cheville', entorse: 'entorse cheville', che: 'entorse cheville',
    asthm: 'asthme', bpco: 'dyspnee bpco', ctc: 'contraception', pilule: 'contraception', diu: 'contraception',
    rgo: 'reflux', epig: 'reflux epigastrique', dyspe: 'dyspepsie reflux', brul: 'reflux',
    cert: 'certificat', renouv: 'renouvellement',
  });

  /* ---------- Symptômes croisés ---------- */
  function T(ctx, cls) { return ctx.takes(cls) ? ctx.drugName(cls) : ''; }
  function listT(ctx, cls) { return cls.map(function (c) { return T(ctx, c); }).filter(Boolean).join(', '); }
  function sym(id, re, fn, o) { C.addSymptom(Object.assign({ id: id, re: re, run: fn }, o || {})); }

  sym('toux-iec', /\btoux\b/, function (ctx, K) {
    if (ctx.takes('iec')) K.alert('warning', 'Toux sous IEC : effet indésirable possible', 'Toux sèche chronique chez 5 à 35 % des patients sous IEC (' + T(ctx, 'iec') + '). Si la toux est sèche, sans autre cause : remplacer par un sartan.', { because: 'traitement : ' + T(ctx, 'iec'), key: 'toux-iec', lib: R + 'hypertension-arterielle', libLabel: 'Hypertension artérielle' });
    if (ctx.takes('amiodarone') || ctx.takes('methotrexate') || /nitrofurantoine/.test(C.norm(ctx.treatments.map(function (t) { return t.drug; }).join(' ')))) K.alert('warning', 'Toux : pneumopathie médicamenteuse possible', 'Amiodarone, méthotrexate ou nitrofurantoïne peuvent provoquer une pneumopathie interstitielle : radiographie ou scanner, avis spécialisé.', { because: 'traitement en cours', key: 'toux-pneumopathie' });
    if (ctx.smoker && ctx.years >= 50) K.alert('info', 'Toux chronique chez un fumeur de plus de 50 ans', 'Toux de plus de 3 semaines : radiographie thoracique, discuter un scanner thoracique ; rechercher hémoptysie, amaigrissement.', { because: 'tabagisme actuel, ' + ctx.years + ' ans', key: 'toux-fumeur' });
    if (ctx.has('ic')) K.alert('info', 'Toux et insuffisance cardiaque', 'Toux nocturne ou à l\'effort : décompensation cardiaque à évoquer (œdèmes, orthopnée, prise de poids).', { because: 'insuffisance cardiaque notée', key: 'toux-ic' });
  });
  sym('hemoptysie', /hemoptysie|crachats? de sang|crache du sang/, function (ctx, K) {
    K.alert('danger', 'Hémoptysie', 'Radiographie thoracique et scanner. Hospitalisation si abondante. Rechercher cancer (tabac), embolie pulmonaire, tuberculose' + (ctx.takes('avk') || ctx.takes('aod') ? ' ; anticoagulant en cours (' + (T(ctx, 'avk') || T(ctx, 'aod')) + ')' : '') + '.', { because: 'symptôme saisi', key: 'hemoptysie' });
  });
  sym('oedeme', /oedeme|gonflement|chevilles? gonflee|jambes? (gonflee|lourde)|jambe gonflee/, function (ctx, K) {
    const dr = listT(ctx, ['icalcique', 'ains', 'corticoide', 'gabapentinoide', 'glitazone']);
    if (dr) K.alert('info', 'Œdèmes : médicament en cause possible', dr + ' peuvent provoquer des œdèmes (amlodipine surtout). Évaluer avant d\'ajouter un diurétique.', { because: 'traitements en cours', key: 'oedeme-medic' });
    if (ctx.has('ic') || ctx.has('irc') || ctx.has('cirrhose')) K.alert('warning', 'Œdèmes sur terrain à risque', [ctx.has('ic') ? 'insuffisance cardiaque' : '', ctx.has('irc') ? 'maladie rénale chronique' : '', ctx.has('cirrhose') ? 'hépatopathie' : ''].filter(Boolean).join(', ') + ' : rechercher décompensation (poids, dyspnée), kaliémie et créatinine, NT-proBNP.', { because: 'antécédents', key: 'oedeme-terrain' });
    if (ctx.hadPast('thrombose') || ctx.takes('contraceptif') || ctx.has('cancer')) K.alert('warning', 'Œdème d\'un membre : thrombose veineuse à évoquer', 'Œdème unilatéral ou douleur du mollet avec antécédent thromboembolique, cancer ou contraception œstroprogestative : score de Wells, D-dimères, échographie doppler.', { because: 'terrain thromboembolique', key: 'oedeme-tvp', lib: R + 'thrombose-veineuse-profonde', libLabel: 'Thrombose veineuse profonde' });
  });
  sym('mollet', /mollet|phlebite|thrombose|jambe (rouge|chaude|douloureuse)/, function (ctx, K) {
    const fr = [];
    if (ctx.hadPast('thrombose')) fr.push('antécédent thromboembolique'); if (ctx.has('cancer')) fr.push('cancer'); if (ctx.takes('contraceptif')) fr.push('contraception œstroprogestative'); if (ctx.takes('thm')) fr.push('traitement hormonal'); if (ctx.family.thrombose) fr.push('antécédent familial'); if (ctx.bmi && ctx.bmi >= 30) fr.push('obésité');
    K.alert(fr.length ? 'warning' : 'info', 'Suspicion de thrombose veineuse' + (fr.length ? ' : facteurs de risque présents' : ''), (fr.length ? fr.join(', ') + '. ' : '') + 'Score de Wells, D-dimères si probabilité faible, échographie doppler si probabilité élevée ou D-dimères positifs.', { because: fr.length ? fr.join(', ') : 'symptôme saisi', key: 'tvp', lib: R + 'thrombose-veineuse-profonde', libLabel: 'Thrombose veineuse profonde' });
  });
  sym('chute', /chute|tombe|malaise|syncope|perte de connaissance|vertige/, function (ctx, K) {
    const dr = listT(ctx, ['iec', 'ara2', 'thiazidique', 'diuretique-anse', 'bbloquant', 'alphabloquant', 'nitre', 'benzodiazepine', 'isrs', 'antipsychotique', 'opioide', 'anticholinergique', 'insuline', 'sulfamide']);
    if (dr) K.alert(ctx.senior ? 'warning' : 'info', 'Chute ou malaise : médicaments à risque', dr + '. Rechercher une hypotension orthostatique (PA couché puis debout), une hypoglycémie, une hyponatrémie.', { because: 'traitements en cours', key: 'chute-medic' });
    if (ctx.takes('avk') || ctx.takes('aod')) K.alert('warning', 'Chute sous anticoagulant', 'Rechercher un hématome (traumatisme crânien : scanner cérébral même sans symptôme).', { because: 'traitement : ' + (T(ctx, 'avk') || T(ctx, 'aod')), key: 'chute-ac' });
    if (ctx.has('fa') || ctx.has('ic') || ctx.has('coronaropathie')) K.alert('warning', 'Malaise sur cardiopathie', 'Rechercher une cause rythmique ou cardiaque : ECG, avis cardiologique.', { because: 'antécédent cardiaque', key: 'chute-coeur' });
  });
  sym('myalgie', /crampe|myalgie|douleur musculaire|courbature|faiblesse musculaire/, function (ctx, K) {
    const dr = listT(ctx, ['statine', 'fibrate']);
    if (dr) K.alert('warning', 'Douleurs musculaires sous hypolipémiant', dr + ' : doser les CPK, la créatinine, la TSH, la vitamine D. Si CPK > 4 fois la normale ou douleurs invalidantes : suspendre.', { because: 'traitement : ' + dr, key: 'myalgie-statine', exam: ['CPK', 'Créatinine', 'TSH'], lib: R + 'statines', libLabel: 'Statines' });
    if (ctx.takes('colchicine') || ctx.takes('fluoroquinolone') || ctx.takes('corticoide')) K.alert('info', 'Douleurs musculaires ou tendineuses sous traitement', 'Colchicine, fluoroquinolone ou corticoïde en cours : effets musculaires et tendineux possibles.', { because: 'traitement en cours', key: 'myalgie-autres' });
  });
  sym('tendon', /tendin|tendon|achille/, function (ctx, K) {
    if (ctx.takes('fluoroquinolone') || /floxacine/.test(C.norm(ctx.treatments.map(function (t) { return t.drug; }).join(' ')))) K.alert('danger', 'Douleur tendineuse sous fluoroquinolone', 'Arrêter la fluoroquinolone : risque de rupture tendineuse, surtout après 60 ans ou avec corticoïde.', { because: 'traitement en cours', key: 'tendon-fq' });
  });
  sym('saignement', /saign|hematurie|hemorragie|epistaxis|melena|rectorragie|hematemese|ecchymose|bleu|hematome|gencives/, function (ctx, K) {
    const ac = listT(ctx, ['avk', 'aod', 'antiagregant']);
    if (ac) K.alert('danger', 'Saignement sous traitement antithrombotique', ac + ' : NFS, créatinine, INR si AVK ; gravité clinique (instabilité, hémorragie digestive, intracrânienne) : appeler le 15. Rechercher interactions et surdosage.', { because: 'traitement : ' + ac, key: 'saign-ac', exam: ['NFS', 'INR (AVK)', 'Créatinine'] });
    const ph = listT(ctx, ['ains', 'isrs', 'corticoide']);
    if (ph) K.alert('warning', 'Saignement : médicament favorisant', ph + ' augmente le risque de saignement digestif.', { because: 'traitement : ' + ph, key: 'saign-medic' });
    if (/hematurie/.test(C.norm(ctx.today)) === false && ctx.smoker && ctx.years >= 50) K.alert('info', 'Saignement urinaire chez un fumeur de plus de 50 ans', 'Hématurie : cystoscopie et imagerie même sous anticoagulant (ne pas attribuer au traitement).', { because: 'tabagisme actuel', key: 'hematurie-fumeur', show: 'hematurie' });
  });
  sym('diarrhee-medic', /diarrhee|selles molles|selles liquides/, function (ctx, K) {
    const dr = listT(ctx, ['metformine', 'ipp', 'colchicine']);
    if (dr) K.alert('info', 'Diarrhée : médicament en cause possible', dr + ' peut provoquer une diarrhée. Rechercher aussi Clostridioides difficile (antibiotique récent) et la maladie cœliaque.', { because: 'traitements en cours', key: 'diar-medic' });
    if (ctx.takes('antibiotique')) K.alert('warning', 'Diarrhée sous antibiotique', 'Penser à Clostridioides difficile : recherche de toxine si diarrhée persistante ou fébrile.', { because: 'traitement : ' + T(ctx, 'antibiotique'), key: 'diar-atb' });
  });
  sym('constipation', /constipation|selles dures|transit/, function (ctx, K) {
    const dr = listT(ctx, ['opioide', 'anticholinergique', 'icalcique', 'antidepresseur-autre', 'antipsychotique']);
    if (dr) K.alert('info', 'Constipation : médicament en cause possible', dr + '. Évaluer avant d\'ajouter un laxatif.', { because: 'traitements en cours', key: 'const-medic' });
    if (ctx.years >= 50 && !ctx.lastScreening(/colorect|coloscopie|hemoccult|immunologique/)) K.alert('info', 'Trouble du transit après 50 ans', 'Changement récent du transit, rectorragie ou amaigrissement : coloscopie. Dépistage colorectal non retrouvé dans le dossier.', { because: 'âge ' + ctx.years + ' ans', key: 'const-ccr' });
  });
  sym('palpitations-medic', /palpitation|tachycardie|coeur (qui )?bat/, function (ctx, K) {
    const dr = listT(ctx, ['levothyroxine', 'beta2']);
    if (dr) K.alert('info', 'Palpitations : médicament en cause possible', dr + '. Vérifier la TSH (surdosage en lévothyroxine) et la technique d\'inhalation.', { because: 'traitement : ' + dr, key: 'palp-medic', exam: ['TSH'] });
    if (ctx.has('hyperthyroidie')) K.alert('warning', 'Palpitations et hyperthyroïdie', 'TSH et T4 libre, ECG.', { because: 'hyperthyroïdie notée', key: 'palp-thyro' });
  });
  sym('confusion', /confusion|somnolence|desoriente|agitation|trouble de la memoire|memoire/, function (ctx, K) {
    const dr = listT(ctx, ['benzodiazepine', 'opioide', 'anticholinergique', 'antipsychotique', 'antiepileptique', 'corticoide']);
    if (dr) K.alert(ctx.senior ? 'warning' : 'info', 'Confusion ou troubles cognitifs : médicaments en cause possibles', dr + '. Rechercher aussi infection urinaire ou pulmonaire, déshydratation, hyponatrémie, hypoglycémie, fécalome, rétention d\'urine.', { because: 'traitements en cours', key: 'confusion-medic', exam: ['Ionogramme', 'Glycémie capillaire', 'Bandelette urinaire'] });
    if (ctx.takes('thiazidique') || ctx.takes('isrs')) K.alert('info', 'Hyponatrémie à rechercher', 'Diurétique thiazidique ou ISRS : ionogramme sanguin.', { because: 'traitement : ' + (T(ctx, 'thiazidique') || T(ctx, 'isrs')), key: 'confusion-na' });
  });
  sym('hypoglycemie', /hypoglyc|malaise.*(glyc|jeun)|sueurs froides/, function (ctx, K) {
    const dr = listT(ctx, ['insuline', 'sulfamide', 'glinide']);
    if (dr) K.alert('danger', 'Hypoglycémie possible : traitement à risque', dr + ' : glycémie capillaire immédiate, resucrage, rechercher la cause (repas sauté, effort, insuffisance rénale), adapter le traitement.', { because: 'traitement : ' + dr, key: 'hypo' });
  });
  sym('soif-polyurie', /polyurie|polydipsie|soif|urine beaucoup|amaigriss|perte de poids/, function (ctx, K) {
    if (ctx.has('dt1') || ctx.has('dt2')) K.alert('warning', 'Syndrome polyuro-polydipsique chez un diabétique', 'Glycémie capillaire et cétonurie. Si iSGLT2 : risque d\'acidocétose même à glycémie peu élevée.' + (ctx.takes('isglt2') ? ' iSGLT2 en cours (' + T(ctx, 'isglt2') + ').' : ''), { because: 'diabète noté', key: 'poly-diabete' });
    else K.alert('info', 'Polyuro-polydipsie ou amaigrissement', 'Glycémie à jeun, HbA1c, TSH, NFS, CRP, calcémie, créatinine.', { because: 'symptôme saisi', key: 'poly-bilan', exam: ['Glycémie à jeun', 'TSH', 'NFS', 'CRP', 'Calcémie', 'Créatinine'] });
    if (ctx.takes('lithium')) K.alert('warning', 'Polyurie sous lithium', 'Diabète insipide néphrogénique possible : lithémie, créatinine, calcémie.', { because: 'traitement : ' + T(ctx, 'lithium'), key: 'poly-lithium' });
    if (/amaigriss|perte de poids/.test(C.norm('')) === false && (ctx.hadPast('cancer') || ctx.smoker)) K.alert('info', 'Amaigrissement sur terrain à risque', ctx.hadPast('cancer') ? 'Antécédent de cancer : récidive à évoquer.' : 'Fumeur : cancer broncho-pulmonaire à évoquer.', { because: 'dossier du patient', key: 'amaigr-terrain', show: 'amaigrissement' });
  });
  sym('brulures-isglt2', /brulure|mictions?|prurit|demangeaison|vulve|balanite|mycose|pertes/, function (ctx, K) {
    if (ctx.takes('isglt2')) K.alert('info', 'iSGLT2 en cours', 'Infections génitales (mycoses) et urinaires plus fréquentes sous iSGLT2 (' + T(ctx, 'isglt2') + ').', { because: 'traitement : ' + T(ctx, 'isglt2'), key: 'brul-isglt2' });
  });
  sym('gynecomastie', /gynecomastie|seins? (gonfle|douloureux)/, function (ctx, K) {
    if (ctx.takes('antialdo')) K.alert('info', 'Gynécomastie sous spironolactone', 'Effet fréquent de la spironolactone : l\'éplérénone en est dépourvue.', { because: 'traitement : ' + T(ctx, 'antialdo'), key: 'gyneco-spiro' });
  });
  sym('poids', /prise de poids|grossi|prend du poids/, function (ctx, K) {
    const dr = listT(ctx, ['corticoide', 'antipsychotique', 'insuline', 'sulfamide', 'antidepresseur-autre', 'isrs', 'antiepileptique']);
    if (dr) K.alert('info', 'Prise de poids : médicament en cause possible', dr + '.', { because: 'traitements en cours', key: 'poids-medic' });
    if (ctx.has('ic') || ctx.has('irc')) K.alert('warning', 'Prise de poids rapide et cardiopathie ou maladie rénale', 'Plus de 2 kg en quelques jours : rétention hydrosodée, décompensation à évoquer.', { because: 'antécédents', key: 'poids-ic' });
    if (ctx.has('hypothyroidie')) K.alert('info', 'Prise de poids et hypothyroïdie', 'Vérifier la TSH.', { because: 'hypothyroïdie notée', key: 'poids-thyro', exam: ['TSH'] });
  });
  sym('sommeil-medic', /insomnie|sommeil|reveils?/, function (ctx, K) {
    const dr = listT(ctx, ['corticoide', 'isrs', 'bbloquant', 'theophylline']);
    if (dr) K.alert('info', 'Insomnie : médicament en cause possible', dr + ' peuvent perturber le sommeil (prise le matin, bêtabloquant lipophile).', { because: 'traitements en cours', key: 'insomnie-medic' });
    if (ctx.takes('benzodiazepine')) K.alert('warning', 'Insomnie sous benzodiazépine', 'Tolérance et dépendance possibles : durée de traitement à vérifier (' + T(ctx, 'benzodiazepine') + '), décroissance progressive.', { because: 'traitement : ' + T(ctx, 'benzodiazepine'), key: 'insomnie-bzd', lib: R + 'benzodiazepines', libLabel: 'Benzodiazépines' });
    if (ctx.has('saos') || (ctx.bmi && ctx.bmi >= 30)) K.alert('info', 'Insomnie ou somnolence et terrain d\'apnées du sommeil', 'Obésité ou apnées notées : rechercher ronflements, pauses respiratoires, somnolence diurne (échelle d\'Epworth).', { because: 'terrain', key: 'insomnie-saos' });
  });
  sym('eruption', /eruption|rash|urticaire|demangeaison|prurit|bouton|rougeur|exantheme|allergie/, function (ctx, K) {
    const dr = listT(ctx, ['allopurinol', 'antiepileptique', 'antibiotique', 'ains']);
    if (dr) K.alert('warning', 'Éruption cutanée : médicament en cause possible', dr + '. Éruption fébrile, atteinte muqueuse, décollement cutané, œdème du visage : arrêt du médicament et avis urgent (DRESS, syndrome de Stevens-Johnson).', { because: 'traitements en cours', key: 'eruption-medic' });
    if ((ctx.patient.allergies && ctx.patient.allergies.items || []).length) K.alert('info', 'Allergies déjà notées', ctx.patient.allergies.items.map(function (a) { return a.substance; }).filter(Boolean).join(', ') + ' : vérifier l\'exposition.', { because: 'dossier du patient', key: 'eruption-allergies' });
  });
  sym('vue', /vision|vue|oeil|yeux|cecite|diplopie/, function (ctx, K) {
    if (ctx.has('dt1') || ctx.has('dt2')) K.alert('warning', 'Troubles visuels chez un diabétique', 'Rétinopathie, œdème maculaire, hémorragie du vitré : fond d\'œil ou avis ophtalmologique rapide.' + (ctx.lastScreening(/retinopathie|fond d.oeil/) ? '' : ' Pas de dépistage de rétinopathie noté.'), { because: 'diabète noté', key: 'vue-diabete' });
    if (ctx.takes('corticoide')) K.alert('info', 'Troubles visuels sous corticoïde', 'Cataracte, glaucome cortico-induit : tension oculaire.', { because: 'traitement : ' + T(ctx, 'corticoide'), key: 'vue-cortico' });
    if (ctx.has('glaucome')) K.alert('warning', 'Troubles visuels et glaucome', 'Avis ophtalmologique rapide.', { because: 'glaucome noté', key: 'vue-glaucome' });
    if (ctx.has('avc') || ctx.has('fa') || ctx.has('hta')) K.alert('info', 'Perte de vision brutale', 'Occlusion artérielle ou veineuse rétinienne, AVC : urgence ophtalmologique ou neurovasculaire (15).', { because: 'terrain vasculaire', key: 'vue-avc' });
  });
  sym('bouche-seche', /bouche seche|secheresse/, function (ctx, K) {
    const dr = listT(ctx, ['anticholinergique', 'antidepresseur-autre', 'isrs', 'thiazidique', 'diuretique-anse', 'antipsychotique']);
    if (dr) K.alert('info', 'Sécheresse : médicament en cause possible', dr + '.', { because: 'traitements en cours', key: 'bouche-medic' });
  });
  sym('dos-fracture', /lombalgie|mal de dos|dorsalgie|douleur (du )?dos|lumbago/, function (ctx, K) {
    if (ctx.takes('corticoide') || ctx.has('osteoporose') || ctx.hadPast('cancer')) K.alert('warning', 'Douleur de dos sur terrain à risque', [ctx.takes('corticoide') ? 'corticothérapie' : '', ctx.has('osteoporose') ? 'ostéoporose' : '', ctx.hadPast('cancer') ? 'antécédent de cancer' : ''].filter(Boolean).join(', ') + ' : fracture vertébrale ou métastase à évoquer, imagerie sans attendre 6 semaines.', { because: 'dossier du patient', key: 'dos-terrain', dedupe: 'dos-terrain' });
  });
  sym('cephalee-terrain', /cephalee|mal de tete|migraine/, function (ctx, K) {
    if (ctx.takes('nitre') || ctx.takes('ipde5')) K.alert('info', 'Céphalées et dérivés nitrés ou inhibiteur de la PDE5', 'Céphalée fréquente avec ces médicaments.', { because: 'traitement : ' + (T(ctx, 'nitre') || T(ctx, 'ipde5')), key: 'ceph-nitre' });
    if (ctx.takes('contraceptif') && ctx.has('migraine')) K.alert('warning', 'Migraine et contraception œstroprogestative', 'En cas d\'aura : risque d\'AVC, contre-indication aux œstrogènes.', { because: 'contraceptif et migraine notés', key: 'ceph-pilule', dedupe: 'migraine-pilule' });
  });
  sym('douleur-abdo', /epigastr|estomac|douleur (abdominale|du ventre)|ventre|reflux|brulure/, function (ctx, K) {
    const dr = listT(ctx, ['ains', 'corticoide']);
    if (dr && (ctx.takes('avk') || ctx.takes('aod') || ctx.takes('antiagregant') || ctx.takes('isrs'))) K.alert('danger', 'Douleur digestive sous AINS et antithrombotique', dr + ' avec ' + listT(ctx, ['avk', 'aod', 'antiagregant', 'isrs']) + ' : ulcère ou hémorragie digestive à évoquer, NFS, fibroscopie, protection par IPP.', { because: 'traitements en cours', key: 'abdo-ains-ac' });
    else if (dr) K.alert('warning', 'Douleur digestive sous ' + dr, 'Ulcère gastro-duodénal à évoquer : arrêt de l\'AINS, IPP, recherche d\'Helicobacter pylori.', { because: 'traitement : ' + dr, key: 'abdo-ains' });
  });
  sym('dyspnee-medic', /dyspnee|essouffl|souffle court/, function (ctx, K) {
    if (ctx.takes('bbloquant') && (ctx.has('asthme') || ctx.has('bpco'))) K.alert('warning', 'Dyspnée sous bêtabloquant et asthme ou BPCO', 'Bronchospasme induit à évoquer.', { because: 'traitement : ' + T(ctx, 'bbloquant'), key: 'dysp-bb' });
    if (ctx.takes('amiodarone') || ctx.takes('methotrexate')) K.alert('warning', 'Dyspnée sous amiodarone ou méthotrexate', 'Pneumopathie interstitielle médicamenteuse : scanner thoracique.', { because: 'traitement en cours', key: 'dysp-amio' });
    if (ctx.hadPast('anemie') || (ctx.bio('hb') && ctx.bio('hb').value < 10)) K.alert('info', 'Dyspnée et anémie', 'Hémoglobine basse : rechercher la cause.', { because: 'hémoglobine basse', key: 'dysp-hb' });
  });

  /* ---------- Propositions de prescription ---------- */
  function para(ctx) {
    const out = [];
    if (ctx.child) {
      const w = ctx.weight;
      if (!w) { out.push({ label: 'Paracétamol', text: '15 mg/kg par prise, 4 à 6 fois par jour, 60 mg/kg/j au maximum (poids à peser)', note: 'Poids non noté dans le dossier.' }); return out; }
      const dose = Math.round(w.value * 15 / 10) * 10;
      out.push({ label: 'Paracétamol sirop ou suspension', text: dose + ' mg par prise toutes les 6 heures si fièvre ou douleur, ' + Math.round(w.value * 60) + ' mg/jour au maximum, pendant 3 jours puis réévaluation (15 mg/kg/prise, poids ' + String(w.value).replace('.', ',') + ' kg du ' + C.frDate(w.date) + ')', free: true, kind: 'free' });
      return out;
    }
    const low = ctx.weight && ctx.weight.value < 50, liver = ctx.has('cirrhose') || ctx.has('ethylisme');
    if (low) out.push({ label: 'Paracétamol 500 mg', text: '1 comprimé jusqu\'à 3 fois par jour (poids ' + String(ctx.weight.value).replace('.', ',') + ' kg, maximum 3 g/jour)', sub: 'paracetamol', strength: '500 mg', posoInput: '1 x 3/j pendant 5 jours', note: 'Poids inférieur à 50 kg.' });
    else if (liver) out.push({ label: 'Paracétamol 500 mg', text: '1 comprimé jusqu\'à 4 fois par jour (maximum 2 g/jour)', sub: 'paracetamol', strength: '500 mg', posoInput: '1 x 4/j pendant 5 jours', note: 'Terrain hépatique ou alcool : 2 g/jour au maximum.' });
    else out.push({ label: 'Paracétamol 1 g', text: '1 comprimé jusqu\'à 3 fois par jour si douleur ou fièvre, 4 g/jour au maximum', sub: 'paracetamol', strength: '1 g', posoInput: '1 x 3/j pendant 5 jours' });
    return out;
  }
  function ibu(ctx) {
    if (ctx.child && ctx.years < 12) {
      if (!ctx.weight) return [];
      const dose = Math.round(ctx.weight.value * 10 / 10) * 10;
      return [{ label: 'Ibuprofène sirop ou suspension', text: dose + ' mg par prise, 3 fois par jour pendant 3 jours au maximum, repas (10 mg/kg/prise, poids ' + String(ctx.weight.value).replace('.', ',') + ' kg)', free: true, kind: 'free', note: 'Seulement si le paracétamol est insuffisant.' }];
    }
    const why = C.ainsReasons ? C.ainsReasons(ctx) : [];
    if (why.length) return [];
    return [{ label: 'Ibuprofène 400 mg', text: '1 comprimé 3 fois par jour pendant les repas, 5 jours au maximum', sub: 'ibuprofene', strength: '400 mg', posoInput: '1 x 3/j pendant 5 jours', note: 'Seulement si le paracétamol est insuffisant.' }];
  }
  function ippRx(ctx) {
    if (ctx.takes('ipp')) return [];
    return [{ label: 'Ésoméprazole 20 mg', text: '1 comprimé par jour avant le petit-déjeuner pendant 4 semaines (dose double si symptômes sévères : 40 mg)', sub: 'esomeprazole', strength: '20 mg', posoInput: '1 x 1/j pendant 28 jours' }];
  }
  ['angine', 'otite', 'sinusite', 'pneumonie', 'entorse', 'fievre-nourrisson'].forEach(function (id) {
    C.addSuggestion(id, function (ctx) { return para(ctx).concat(id === 'angine' || id === 'entorse' ? ibu(ctx) : []); });
  });
  C.paraRx = para; C.ibuRx = ibu;
  C.addSuggestion('lombalgie', function (ctx) { return ibu(ctx); });
  C.addSuggestion('sciatique', function (ctx) { return ibu(ctx).concat(para(ctx)); });
  C.addSuggestion('migraine', function (ctx) {
    const out = ibu(ctx).map(function (x) { return Object.assign({}, x, { text: '1 comprimé dès le début de la crise (400 mg), à renouveler une fois si besoin après 2 heures' , posoInput: '1 x 1/j pendant 1 jours', note: 'Traitement de crise, limité à 2 jours par semaine.' }); });
    const ci = ctx.has('coronaropathie') || ctx.has('avc') || ctx.has('aomi') || (ctx.sbp && ctx.sbp.value >= 160);
    if (!ci && !ctx.child) out.push({ label: 'Sumatriptan 50 mg', text: '1 comprimé au début de la céphalée (100 mg si besoin), maximum 300 mg par jour, à renouveler 2 heures plus tard seulement si la crise a répondu', sub: 'sumatriptan', strength: '50 mg', posoInput: '1 x 1/j pendant 1 jours', note: 'Triptan : pas en cas de maladie vasculaire ni d\'HTA non contrôlée.' });
    return out;
  });
  C.addSuggestion('dyspepsie', ippRx);
  C.addSuggestion('asthme', function (ctx) {
    if (ctx.child) return [];
    return [
      { label: 'Salbutamol 100 µg, solution pour inhalation', text: '2 bouffées en cas de gêne, à répéter si besoin (chambre d\'inhalation conseillée)', sub: 'salbutamol', strength: '100 µg', posoInput: '2 bouffées pendant 30 jours' },
      { label: 'Prednisone 20 mg (crise modérée à sévère)', text: '2 comprimés le matin (40 mg) pendant 5 jours', sub: 'prednisone', strength: '20 mg', posoInput: '2 x 1/j pendant 5 jours', note: 'Seulement en cas de crise modérée à sévère.' },
    ];
  });

  return C;
});
