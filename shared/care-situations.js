/*
 * Conduites à tenir par motif de consultation.
 * Chaque situation reprend les étapes de la fiche correspondante de la bibliothèque, adaptées au patient
 * (âge, sexe, grossesse, allergies, traitements, fonction rénale, bilans déjà faits).
 * Les doses sont celles des fiches ; les doses par kilo sont calculées avec le dernier poids noté.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'));
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C) return null;

  const R = 'recommandations/';

  /* ---------- Outils communs ---------- */
  function allergyList(ctx, re) { return ctx.allergic(re); }
  function allergyText(list) {
    return list.map(function (a) { return a.raw + (a.reaction ? ' (' + a.reaction + (a.severity ? ', ' + a.severity.toLowerCase() : '') + ')' : '') + (a.type && a.type !== 'Allergie' ? ' [' + a.type.toLowerCase() + ']' : ''); }).join(' ; ');
  }
  const RE_PEN = /penicill|amoxicill|ampicill|augmentin|clavulan|oxacill|flucloxacill/;
  const RE_BL = /beta.?lactamine|cephalospor|cefa|cefp|cefu|ceft|cefi|cefo|carbapenem/;
  function abAllergy(ctx) {
    const pen = allergyList(ctx, RE_PEN), bl = allergyList(ctx, RE_BL);
    return { pen: pen, bl: bl, penOrBl: pen.concat(bl), blAll: bl.length > 0 };
  }

  /* Poids : dernier poids noté et ancienneté */
  function weight(ctx) {
    const w = ctx.weight;
    if (!w) return null;
    return { kg: w.value, date: w.date, months: ctx.monthsSince(w.date) };
  }
  /* Dose par kilo : renvoie un texte « 50 mg/kg/j = 900 mg/j en 2 prises (450 mg par prise), poids 18 kg du … » */
  function perKg(ctx, mgPerKgDay, maxMgDay, doses, unit) {
    const w = weight(ctx);
    const u = unit || 'mg';
    if (!w) return mgPerKgDay + ' ' + u + '/kg/j en ' + doses + ' prise' + (doses > 1 ? 's' : '') + (maxMgDay ? ' (max ' + maxMgDay + ' ' + u + '/j)' : '') + ' (poids non noté dans le dossier : à peser)';
    let day = Math.round(w.kg * mgPerKgDay);
    let capped = false;
    if (maxMgDay && day > maxMgDay) { day = maxMgDay; capped = true; }
    const each = Math.round(day / doses);
    return mgPerKgDay + ' ' + u + '/kg/j = ' + day + ' ' + u + '/j en ' + doses + ' prise' + (doses > 1 ? 's' : '') + ' (' + each + ' ' + u + ' par prise)' + (capped ? ', plafonné' : '') +
      ', poids ' + String(w.kg).replace('.', ',') + ' kg du ' + C.frDate(w.date) + (w.months >= 3 ? ' (ancien, à repeser)' : '');
  }
  function perKgSimple(ctx, mgPerKgDay, maxMgDay, doses) {
    const w = weight(ctx);
    if (!w) return null;
    let day = Math.round(w.kg * mgPerKgDay);
    if (maxMgDay && day > maxMgDay) day = maxMgDay;
    return { day: day, each: Math.round(day / doses) };
  }

  /* Examen déjà fait récemment ? Renvoie un texte ou ''. */
  function recentBio(ctx, code, months, label) {
    const r = ctx.bio(code);
    if (r && r.months != null && r.months < months) return label + ' déjà fait : ' + ctx.describeBio(code);
    return '';
  }
  /* Ajoute une étape d'examen en tenant compte du bilan récent */
  function bioStep(ctx, K, spec) {
    const done = recentBio(ctx, spec.code, spec.months, spec.label);
    if (done) K.step('examens', spec.label + ' : inutile à refaire', done + '.', { key: 'skip-' + spec.code, skipped: true });
    else K.step('examens', spec.label, spec.detail || '', { exam: [spec.exam || spec.label], key: 'bio-' + spec.code });
  }

  function ainsCaution(ctx, K, phaseDetail) {
    const why = C.ainsReasons ? C.ainsReasons(ctx) : [];
    if (why.length) K.alert('warning', 'AINS déconseillés chez ce patient', why.join(' ; ') + '. Utiliser le paracétamol ; AINS seulement en cure très courte si indispensable.', { key: 'ains-ctx', dedupe: 'ains-ctx', because: 'dossier du patient' });
    return why;
  }

  function dfgLow(ctx, thr) { return ctx.egfr && ctx.egfr.value < thr && ctx.egfr.months < 12; }
  function pregnancyNote(ctx, K) {
    if (ctx.pregnant) K.alert('warning', 'Grossesse en cours', 'Vérifier la compatibilité de chaque prescription avec la grossesse' + (ctx.patient.gyneco && ctx.patient.gyneco.pregnancyTerm ? ' (terme noté : ' + ctx.patient.gyneco.pregnancyTerm + ' SA)' : '') + '.', { key: 'pregnant', dedupe: 'pregnant', because: 'dossier gynécologique' });
    else if (ctx.childbearing) K.step('interrogatoire', 'Possibilité de grossesse', 'Date des dernières règles, contraception ; test de grossesse si doute avant toute prescription.', { key: 'grossesse-possible', dedupe: 'gross-poss' });
  }

  /* ================== ANGINE ================== */
  C.addSituation({
    id: 'angine', label: 'Mal de gorge, angine', lib: R + 'angine',
    match: [/angine/, /mal (a|de|dans) (la )?gorge/, /odynophagie/, /\bgorge\b/, /amygdal/],
    run: function (ctx, K) {
      const y = ctx.years;
      const al = abAllergy(ctx);
      K.step('interrogatoire', 'Début brutal, fièvre, toux, otalgie réflexe', 'Une angine à streptocoque débute brutalement, sans toux ni rhinite. Chez l’enfant : douleurs abdominales, vomissements. Rechercher un contage, des angines répétées, un voyage, des rapports à risque.', { key: 'q' });
      K.step('examen', 'Température, oropharynx, adénopathies cervicales', 'L’aspect de l’oropharynx n’est pas prédictif de l’angine à streptocoque. Chercher des signes de gravité (trismus, asymétrie, dyspnée) : phlegmon, abcès. Angine pseudomembraneuse, vésiculeuse ou ulcéreuse : évoquer mononucléose, diphtérie (urgence), herpangine, angine de Vincent.', { key: 'exam' });
      if (y != null && y < 3) {
        K.step('examens', 'Pas de test avant 3 ans', 'Avant 3 ans, l’angine est toujours virale : ni test ni antibiotique. Traitement symptomatique.', { key: 'tdr-non' });
        K.step('traitement', 'Paracétamol', 'Antalgique et antipyrétique. Pas d’antibiotique.', { key: 'sympt' });
        return;
      }
      if (y != null && y >= 15) {
        K.step('examens', 'Score de Mac Isaac puis test de diagnostic rapide', 'Un point par critère : température > 38 °C, absence de toux, adénopathies cervicales antérieures douloureuses, amygdales augmentées de volume ou exsudat ; âge ≥ 45 ans : moins un point. TDR du streptocoque si score ≥ 2 (valeur prédictive négative 95 %). Le TDR peut être fait en pharmacie : mentionner « si TROD angine positif, sous 7 jours calendaires » sur l’ordonnance.', { key: 'tdr', exam: ['Test de diagnostic rapide du streptocoque (si Mac Isaac ≥ 2)'] });
      } else {
        K.step('examens', 'Test de diagnostic rapide du streptocoque, systématique', 'Systématique devant toute angine érythémateuse ou érythémato-pultacée de 3 à 14 ans. Sensibilité 85 % chez l’enfant.', { key: 'tdr' });
      }
      // Traitement si TDR positif
      let primary, alt = [];
      if (y != null && y < 15) {
        const d = perKg(ctx, 50, 2000, 2);
        primary = { label: 'Amoxicilline', poso: d + ', pendant 6 jours' };
        const c3 = perKg(ctx, 8, 400, 2), mac = perKg(ctx, 30, 500, 2);
        alt = ['Allergie vraie à la pénicilline : céfpodoxime ' + c3 + ' pendant 5 jours.', 'Contre-indication aux bêtalactamines : clarithromycine ' + mac + ' pendant 5 jours.'];
      } else {
        primary = { label: 'Amoxicilline 1 g', poso: '1 g matin et soir pendant 6 jours', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 2/j pendant 6 jours' };
        alt = ['Allergie vraie à la pénicilline : céfuroxime-axétil 250 mg x 2/j pendant 4 jours ou céfpodoxime 100 mg x 2/j pendant 5 jours.', 'Contre-indication aux bêtalactamines : clarithromycine 250 mg x 2/j pendant 5 jours.'];
      }
      if (al.pen.length || al.bl.length) {
        K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Ne pas prescrire d’amoxicilline. ' + alt.join(' ') + ' Vérifier s’il s’agit d’une allergie vraie (intolérance ou effet indésirable : à distinguer).', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        K.step('traitement', 'Si TDR positif : alternative à l’amoxicilline', alt.join(' '), { key: 'ab-alt' });
      } else {
        K.step('traitement', 'Si TDR positif : ' + primary.label, primary.poso + '. ' + alt.join(' '), { key: 'ab', rx: primary });
      }
      K.step('traitement', 'Antalgique et antipyrétique', 'Paracétamol. Ibuprofène possible si insuffisant, angine bactérienne non sévère et non compliquée. Pas de corticoïdes.', { key: 'antalg' });
      const why = ainsCaution(ctx, K);
      if (ctx.hadPast('immunodepression')) K.step('orientation', 'Terrain immunodéprimé', 'Réévaluer plus tôt et chercher agranulocytose ou hémopathie si l’angine est traînante : NFS.', { key: 'immuno' });
      K.step('conseils', 'Éviction scolaire de 48 heures', 'Angine streptococcique : éviction scolaire pendant les 48 premières heures suivant le début de l’antibiotique.', { key: 'eviction' });
      K.step('suivi', 'Réévaluation à 3 jours si fièvre ou dysphagie persistantes', 'Évoquer une infection intercurrente (mononucléose, abcès). Si TDR négatif et rapports à risque : proposer une sérologie VIH. Angine traînante ou rebelle : NFS.', { key: 'suivi' });
    },
  });

  /* ================== OTITE ================== */
  C.addSituation({
    id: 'otite', label: 'Otalgie, otite', lib: R + 'otite-moyenne-aigue',
    match: [/otite/, /(^| )otalgie/, /mal (a|aux|dans) (l )?oreille/, /douleur (de |a |dans )?l?.?oreille/, /oreille (qui )?(coule|bouchee)/, /otorrhee/],
    run: function (ctx, K) {
      const m = ctx.months, y = ctx.years;
      const al = abAllergy(ctx);
      K.step('interrogatoire', 'Début, fièvre, rhinopharyngite, traitements récents', 'Date et heure de début, antécédents d’otites, antibiotiques récents, dernière prise d’antalgique. Nourrisson : irritabilité, pleurs, insomnie, vomissements. Otalgie inconstante chez l’adulte.', { key: 'q' });
      K.step('examen', 'Tolérance générale puis otoscopie bilatérale', 'Tympan congestif avec épanchement rétro-tympanique (opacité, disparition des reliefs et du triangle lumineux, bombement) : otite moyenne aiguë purulente. Tympan seulement érythémateux : réévaluer à J3. Chercher une conjonctivite purulente (Haemophilus) et une atteinte mastoïdienne. Avis ORL si tympans mal vus avant 2 ans.', { key: 'oto' });
      if (m != null && m < 3) {
        K.alert('danger', 'Nourrisson de moins de 3 mois', 'Avis hospitalier urgent.', { key: 'moins3', because: 'âge ' + C.agoText(m) });
        K.step('orientation', 'Adresser en urgence', 'Avis hospitalier urgent avant 3 mois.', { key: 'urgence' });
        return;
      }
      K.step('examens', 'Aucun examen en cas d’otite purulente non compliquée', 'Scanner du rocher seulement si suspicion de mastoïdite (guérison lente, otites récidivantes, altération de l’état général, douleur à la pression de la mastoïde).', { key: 'noexam' });
      if (m != null && m < 24) {
        const d = perKg(ctx, 80, 3000, 2);
        if (al.pen.length || al.bl.length) {
          K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Allergie documentée aux pénicillines : céfpodoxime 8 mg/kg/j en 2 prises (max 400 mg/j). Allergie aux bêtalactamines : triméthoprime-sulfaméthoxazole 6/30 mg/kg/j en 2 prises (max 160/800 mg/j).', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        } else {
          K.step('traitement', 'Antibiotique d’emblée pendant 10 jours : amoxicilline', d + '. Si otite avec conjonctivite : amoxicilline-acide clavulanique 80 mg/kg/j en 2 prises. Allergie documentée aux pénicillines : céfpodoxime 8 mg/kg/j (max 400 mg/j). Allergie aux bêtalactamines : triméthoprime-sulfaméthoxazole.', { key: 'ab', rx: { label: 'Amoxicilline', poso: d + ', pendant 10 jours' } });
        }
      } else if (y != null && y < 18) {
        const d = perKg(ctx, 80, 3000, 2);
        K.step('traitement', 'Traitement symptomatique d’abord', 'Après 2 ans, la majorité des otites guérissent spontanément. Antibiotique d’emblée seulement si symptômes mal tolérés, otorrhée, ou aggravation après 48 à 72 heures de surveillance.', { key: 'sympt' });
        if (al.pen.length || al.bl.length) K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Si antibiotique : allergie aux pénicillines → céfpodoxime 8 mg/kg/j en 2 prises (max 400 mg/j) ; allergie aux bêtalactamines → triméthoprime-sulfaméthoxazole.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        else K.step('traitement', 'Si antibiotique : amoxicilline pendant 5 jours', d + ' pendant 5 jours (10 jours si otorrhée ou otite récidivante plus de 4 jours après l’arrêt des antibiotiques). Avec conjonctivite : amoxicilline-acide clavulanique.', { key: 'ab', rx: { label: 'Amoxicilline', poso: d + ', pendant 5 jours' } });
      } else {
        K.step('traitement', 'Traitement symptomatique d’abord', 'À partir de 2 ans, adulte compris : paracétamol et désobstruction rhinopharyngée. Antibiotique d’emblée si symptômes mal tolérés, otorrhée ou aggravation après 48 heures.', { key: 'sympt' });
        if (al.pen.length || al.bl.length) {
          K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Allergie documentée aux pénicillines : céfuroxime 250 mg x 2/j ou céfpodoxime 200 mg x 2/j pendant 5 jours. Allergie aux bêtalactamines : triméthoprime-sulfaméthoxazole 160/800 x 2/j ou pristinamycine 1 g x 2/j.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        } else {
          K.step('traitement', 'Si antibiotique : amoxicilline 1 g x 3/j pendant 5 jours', 'Avis ORL en cas d’échec à 72 heures chez l’adulte.', { key: 'ab', rx: { label: 'Amoxicilline 1 g', poso: '1 g trois fois par jour pendant 5 jours', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 3/j pendant 5 jours' } });
        }
      }
      K.step('traitement', 'Paracétamol et désobstruction rhinopharyngée', 'AINS seulement si insuffisant. Pas de gouttes auriculaires antibiotiques, ni de corticoïdes.', { key: 'antalg' });
      if (y != null && y >= 12) ainsCaution(ctx, K);
      K.step('suivi', 'Nouvelle consultation à 48-72 heures en l’absence d’amélioration', m != null && m < 48 ? 'Prévention : allaitement, éviction du tabagisme passif, vaccination antipneumococcique. À partir de 8 otites par an avant 4 ans : adresser au pédiatre (déficit immunitaire).' : 'Récidives fréquentes : chercher une cause ORL ; au moins une otite par an après 4 ans : bilan de déficit immunitaire.', { key: 'suivi' });
    },
  });

  /* ================== SINUSITE ================== */
  C.addSituation({
    id: 'sinusite', label: 'Sinusite', lib: R + 'sinusite',
    match: [/sinusite(?! chronique)/, /\bsinus\b/, /nez (bouche|qui coule)/, /rhinorrhee purulente/, /douleur.*(joue|front|sinus)/],
    run: function (ctx, K) {
      const al = abAllergy(ctx);
      K.step('interrogatoire', 'Durée, douleur unilatérale, rhinorrhée purulente, fièvre', 'Sinusite maxillaire : au moins 2 critères parmi douleur infra-orbitaire persistante ou croissante après 48 heures de traitement symptomatique, caractère unilatéral, pulsatile, majorée tête penchée en avant, rhinorrhée purulente unilatérale. Fièvre persistante > 3 jours ou symptômes > 10 jours : arguments supplémentaires.', { key: 'q' });
      K.step('examen', 'Rechercher des signes de complication', 'Syndrome méningé, exophtalmie, œdème palpébral, déficit oculomoteur, douleurs insomniantes : scanner facial urgent (sinusite frontale, sphénoïdale ou ethmoïdale). Chez le jeune enfant, œdème palpébral fébrile brutal : ethmoïdite, urgence, hospitalisation.', { key: 'exam' });
      K.step('examen', 'Examen dentaire si sinusite unilatérale fétide', 'Sinusite maxillaire unilatérale sans rhinite, surtout fétide : avis odontologique.', { key: 'dent' });
      K.step('examens', 'Ni imagerie ni prélèvement en première intention', 'Prélèvement bactériologique seulement si sinusite compliquée, immunodépression ou antibiothérapie récente.', { key: 'noexam' });
      K.step('traitement', 'Paracétamol et désobstruction rhinopharyngée', 'Les AINS n’ont pas d’efficacité démontrée. Si hyperalgique : corticoïdes oraux 7 jours au maximum' + (ctx.anyCond(['dt1', 'dt2']) ? ' (diabète : surveiller la glycémie sous corticoïdes)' : '') + '.', { key: 'sympt' });
      K.step('traitement', 'Antibiotique seulement dans les situations suivantes', 'Sinusite frontale, ethmoïdale ou sphénoïdale ; sinusite maxillaire purulente certaine, échec du traitement symptomatique > 3 jours, infection dentaire homolatérale. Pas d’antibiotique si le diagnostic est incertain.', { key: 'ab-indic' });
      if (ctx.years != null && ctx.years < 18) {
        const d = perKg(ctx, 80, 3000, 2);
        if (al.pen.length || al.bl.length) K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Enfant allergique : céfpodoxime 8 mg/kg/j (max 400 mg/j) en 2 prises pendant 10 jours ; allergie aux bêtalactamines : sulfaméthoxazole-triméthoprime 30 mg/kg/j en 2 prises (max 800/160 mg/j).', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        else K.step('traitement', 'Si antibiotique : amoxicilline pendant 10 jours', d + '. En cas d’échec ou d’origine dentaire : amoxicilline-acide clavulanique 80 mg/kg/j.', { key: 'ab', rx: { label: 'Amoxicilline', poso: d + ', pendant 10 jours' } });
      } else if (al.pen.length || al.bl.length) {
        K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Pas d’amoxicilline. Alternative : céfpodoxime 200 mg x 2/j ou céfuroxime-axétil 250 mg x 2/j pendant 5 jours (allergie aux pénicillines uniquement) ; allergie aux bêtalactamines : avis spécialisé sur le choix.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
      } else {
        K.step('traitement', 'Si antibiotique : amoxicilline 1 g x 3/j pendant 7 jours', 'En cas d’échec ou d’origine dentaire : amoxicilline-acide clavulanique 1 g x 3/j pendant 7 jours.', { key: 'ab', rx: { label: 'Amoxicilline 1 g', poso: '1 g trois fois par jour pendant 7 jours', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 3/j pendant 7 jours' } });
      }
      K.step('suivi', 'Réévaluer si pas d’amélioration', 'Persistance > 48-72 h sous antibiotique ou aggravation : avis ORL (ponction-drainage maxillaire si douleur rebelle).', { key: 'suivi' });
    },
  });

  /* ================== CYSTITE / INFECTION URINAIRE ================== */
  C.addSituation({
    id: 'infection-urinaire', label: 'Brûlures urinaires, infection urinaire', lib: R + 'infection-urinaire-cystite-pyelonephrite',
    match: [/(^| )cystite/, /brulure.*(mict|urin)/, /pollakiurie/, /dysurie/, /infection urinaire/, /(envie|besoin).*(urin|pipi)/, /mictions? (douloureuses?|frequentes?|impérieuses?)/, /urines? (troubles?|malodorantes?|rouges?|sang)/, /\bsfu\b/, /pyelonephrite/],
    run: function (ctx, K) {
      if (ctx.child && ctx.years < 15) {
        K.alert('warning', 'Infection urinaire de l’enfant', 'Prise en charge différente : voir la fiche « Infections urinaires de l’enfant » (BU, ECBU, antibiothérapie selon l’âge et la fièvre).', { key: 'enfant', lib: R + 'infection-urinaire-enfant', libLabel: 'Infection urinaire de l’enfant' });
        K.step('examens', 'Bandelette urinaire puis ECBU si positive', 'Fièvre sans foyer, brûlures, douleurs abdominales ou énurésie nouvelle : bandelette urinaire. Antibiothérapie selon l’âge et la fiche.', { key: 'bu-enfant', exam: ['Bandelette urinaire', 'ECBU si bandelette positive'] });
        return;
      }
      if (ctx.male) return maleUTI(ctx, K);
      const al = abAllergy(ctx);
      pregnancyNote(ctx, K);
      K.step('interrogatoire', 'Signes fonctionnels urinaires, fièvre, douleur lombaire', 'Brûlures, pollakiurie, impériosité, dysurie, urines troubles ou hématuriques. Fièvre, frissons, douleur lombaire unilatérale, vomissements : pyélonéphrite. Récidives (≥ 4 sur 12 mois), antibiotique récent, fluoroquinolone dans les 6 mois, pertes vaginales.', { key: 'q' });
      const risk = [];
      if (ctx.years >= 75) risk.push('âge ≥ 75 ans');
      if (ctx.egfr && ctx.egfr.value < 30 && ctx.egfr.months < 12) risk.push('DFG < 30');
      if (ctx.hadPast('immunodepression')) risk.push('immunodépression');
      if (ctx.has('irc') && !risk.some(function (x) { return /DFG/.test(x); })) risk.push('maladie rénale chronique');
      if (ctx.pregnant) risk.push('grossesse');
      const dm = ctx.has('dt1') || ctx.has('dt2');
      if (ctx.pregnant) {
        K.step('examens', 'ECBU avant tout traitement', 'Grossesse : cystite = ECBU, antibiothérapie probabiliste, puis ECBU de contrôle et ECBU mensuel. Pyélonéphrite : urgences.', { key: 'ecbu-gross', exam: ['ECBU'] });
        K.step('orientation', 'Voir la fiche pour l’antibiotique en grossesse', 'Le choix de l’antibiotique pendant la grossesse dépend du terme : consulter la fiche (section grossesse).', { key: 'gross-fiche' });
        return;
      }
      K.step('examens', 'Bandelette urinaire (leucocytes, nitrites)', 'Une BU normale élimine une infection urinaire de la femme (valeur prédictive négative > 95 %). Si BU négative : mycose, urétrite, sécheresse cutanéo-muqueuse. Pas d’ECBU pour une cystite simple.', { key: 'bu' });
      if (!risk.length) {
        K.step('traitement', 'Cystite simple : fosfomycine-trométamol 3 g, dose unique', 'À distance des repas. Alternative : pivmécillinam 400 mg x 2/j pendant 3 jours. ECBU seulement sans amélioration à 72 heures, récidive dans les 2 semaines ou double contre-indication.' + (dm ? ' Le diabète n’est pas un facteur de risque de complication (HAS 2021).' : ''), { key: 'ab-simple', rx: { label: 'Fosfomycine trométamol 3 g', poso: '1 sachet de 3 g en dose unique, à distance des repas', sub: 'fosfomycine', strength: '3 g', posoInput: '1 sachet pendant 1 jour' } });
      } else {
        K.alert('warning', 'Cystite à risque de complication : ' + risk.join(', '), 'ECBU avant traitement ; si possible antibiothérapie différée adaptée à l’antibiogramme. Antibiothérapie probabiliste seulement si symptômes marqués.', { key: 'risque', because: risk.join(', '), dedupe: 'iu-risque' });
        K.step('examens', 'ECBU', 'Facteur de risque de complication : ECBU systématique. Contrôle seulement sans amélioration à 72 heures ou récidive précoce.', { key: 'ecbu', exam: ['ECBU'] });
        const nitroOk = !(ctx.egfr && ctx.egfr.value < 45 && ctx.egfr.months < 12);
        const raasHyperK = (ctx.takes('iec') || ctx.takes('ara2') || ctx.takes('antialdo'));
        K.step('traitement', 'Si symptômes marqués : traitement probabiliste', 'Fosfomycine-trométamol 3 g à J1, J3 et J5 ; ou triméthoprime-sulfaméthoxazole 5 jours' + (raasHyperK ? ' (attention : IEC, sartan ou antialdostérone en cours, risque d’hyperkaliémie : contrôler la kaliémie)' : '') + (nitroOk ? ' ; ou nitrofurantoïne 100 mg x 3/j pendant le repas pendant 7 jours.' : '. Nitrofurantoïne exclue : clairance < 45 mL/min (DFG ' + Math.round(ctx.egfr.value) + ').') + ' Traitement adapté à l’antibiogramme : amoxicilline 1 g x 3/j 7 jours ou pivmécillinam 400 mg x 2/j 7 jours.', { key: 'ab-risque' });
      }
      if (al.pen.length) K.alert('warning', 'Allergie aux pénicillines notée : ' + allergyText(al.pen), 'Éviter amoxicilline et pivmécillinam (pénicilline) ; fosfomycine, nitrofurantoïne ou cotrimoxazole restent possibles selon le terrain.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
      if (ctx.takes('metformine') || ctx.takes('iec') || ctx.takes('ara2') || ctx.takes('ains')) K.step('conseils', 'Fièvre ou déshydratation : suspendre temporairement certains médicaments', 'Metformine, IEC, sartans, diurétiques, AINS : à suspendre en cas de vomissements, diarrhée ou fièvre (risque d’insuffisance rénale aiguë).', { key: 'sickday' });
      K.step('conseils', 'Prévention des récidives', 'Boire ≥ 1,5 L/j, ne pas retenir les mictions, régulariser le transit, arrêt des spermicides ; canneberge (36 mg/j de proanthocyanidines) ; ménopause : œstrogènes locaux après avis spécialisé.', { key: 'prevention' });
      K.step('suivi', 'Réévaluation à 72 heures', 'Sans amélioration : ECBU. Pyélonéphrite : ECBU en urgence et antibiothérapie (ciprofloxacine 500 mg x 2/j ou lévofloxacine 500 mg/j, sauf fluoroquinolone dans les 6 mois), critères d’hospitalisation à vérifier.', { key: 'suivi' });
    },
  });

  function maleUTI(ctx, K) {
    K.step('interrogatoire', 'Signes urinaires, fièvre, douleurs, uropathie', 'Brûlures, pollakiurie, impériosité, dysurie, nycturie, douleurs sus-pubiennes. Des urines troubles ou malodorantes isolées ne sont pas un signe d’infection urinaire chez l’homme. Fièvre avec symptômes de cystite : prostatite ; douleur lombaire fébrile : pyélonéphrite. Après 75 ans, fièvre et signes cliniques souvent absents.', { key: 'q' });
    K.step('examens', 'ECBU avant tout antibiotique ; pas de bandelette urinaire', 'La bandelette n’est pas utilisée chez l’homme. ECBU sur milieu de jet (décalottage). Préciser le contexte sur la demande.', { key: 'ecbu', exam: ['ECBU'] });
    const rf = ctx.takes('iec') || ctx.takes('diuretique-anse') || ctx.takes('thiazidique') || ctx.takes('ains') || ctx.has('irc');
    if (rf) bioStep(ctx, K, { code: 'creat', months: 1, label: 'Créatinine et DFG', detail: 'Maladie rénale, déshydratation ou traitement à risque (IEC, diurétique, AINS).', exam: 'Créatinine et DFG' });
    K.step('examens', 'Échographie des voies urinaires avec résidu post-mictionnel au premier épisode', 'Rechercher une uropathie (hypertrophie bénigne de la prostate surtout). Scanner abdomino-pelvien systématique en cas de pyélonéphrite.', { key: 'echo', exam: ['Échographie des voies urinaires avec résidu post-mictionnel'] });
    K.step('traitement', 'Cystite (non fébrile) : attendre l’ECBU si bien toléré, sinon probabiliste', 'Fosfomycine-trométamol 3 g à J1, J3, J5 ; ou nitrofurantoïne 50 mg x 3/j ; ou pivmécillinam 200 mg, 2 comprimés x 2/j. Total de 7 jours après antibiogramme (amoxicilline 1 g x 3/j, triméthoprime 300 mg/j).' + (ctx.egfr && ctx.egfr.value < 45 && ctx.egfr.months < 12 ? ' Nitrofurantoïne à éviter : DFG ' + Math.round(ctx.egfr.value) + '.' : ''), { key: 'cystite' });
    K.step('traitement', 'Prostatite (fébrile avec symptômes de cystite) ou pyélonéphrite', 'Probabiliste : ceftriaxone 1 g/j ou ciprofloxacine 500 mg x 2/j (ou lévofloxacine 500 mg/j, sauf fluoroquinolone dans les 6 mois). Relais : cotrimoxazole 160/800 mg x 2/j, 14 jours au total pour une prostatite.', { key: 'prostatite' });
    const al = abAllergy(ctx);
    if (al.pen.length) K.alert('warning', 'Allergie aux pénicillines notée : ' + allergyText(al.pen), 'Éviter amoxicilline et pivmécillinam.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
    K.step('orientation', 'Avis urologique', 'Systématique si pyélonéphrite, rétention aiguë d’urines, hématurie macroscopique, IPSS > 7, prostate dure, résidu post-mictionnel > 100 mL, infections récidivantes, âge < 40 ans, anomalie à l’imagerie.', { key: 'uro' });
    K.step('suivi', 'Réévaluation à 48-72 heures si fièvre', 'ECBU non recontrôlé sauf échec. Échec d’un traitement bien conduit : chercher une prostatite ou une autre atteinte urologique.', { key: 'suivi' });
  }

  /* ================== PNEUMONIE, TOUX FÉBRILE ================== */
  C.addSituation({
    id: 'pneumonie', label: 'Toux fébrile, pneumonie', lib: R + 'pneumonie-aigue-communautaire',
    match: [/pneumonie/, /pneumopathie/, /toux.*(fievre|crachat|expector)/, /(fievre|crachat|expector).*toux/, /bronchite/, /crachats?/, /\btoux\b/],
    run: function (ctx, K) {
      if (ctx.child && ctx.months != null && ctx.months < 24) K.alert('info', 'Nourrisson : penser à la bronchiolite', 'Voir la fiche bronchiolite aiguë du nourrisson avant d’évoquer une pneumonie.', { key: 'bronchiolite', lib: R + 'bronchiolite', libLabel: 'Bronchiolite' });
      const al = abAllergy(ctx);
      const comorb = ctx.anyCond(['ic', 'irc', 'bpco', 'cirrhose', 'immunodepression', 'cancer', 'asplenie']) || ctx.has('ethylisme');
      K.step('interrogatoire', 'Fièvre, toux, expectoration, dyspnée, douleur thoracique', 'Contage, voyage, antibiotique dans le mois ou hospitalisation dans les 3 mois, alcool, tabac, animaux (oiseaux, élevages). Sujet âgé : fausses routes, confusion.' + (comorb ? ' Terrain à risque noté : ' + ['ic', 'irc', 'bpco', 'cirrhose', 'immunodepression', 'cancer', 'asplenie'].filter(ctx.has).map(function (t) { return ctx.conds[t].label; }).join(', ') + '.' : ''), { key: 'q' });
      K.step('examen', 'Constantes complètes : PA, fréquence cardiaque, température, fréquence respiratoire, SpO₂', 'Une auscultation normale n’élimine pas la pneumonie. Signes de gravité : polypnée > 30/min, difficulté à parler, cyanose, marbrures, confusion. CRB65 : confusion, FR ≥ 30/min, PAS < 90 ou PAD ≤ 60 mmHg, âge ≥ 65 ans.', { key: 'exam' });
      if (ctx.senior) K.alert('warning', 'Âge ≥ 65 ans : un point CRB65 d’emblée', 'Hospitalisation à discuter dès que le score est ≥ 1 ou en cas de signe de gravité.', { key: 'crb65', because: 'âge ' + ctx.years + ' ans', dedupe: 'crb' });
      K.step('examens', 'Radiographie thoracique de face, systématique sous 3 jours', 'Diagnostics différentiels : décompensation cardiaque, embolie pulmonaire, exacerbation de BPCO ou d’asthme, grippe.', { key: 'rx', exam: ['Radiographie thoracique de face'] });
      if (dfgLow(ctx, 60) || ctx.has('irc')) bioStep(ctx, K, { code: 'creat', months: 3, label: 'Créatinine et DFG', exam: 'Créatinine et DFG' });
      if (ctx.child) {
        const d = perKg(ctx, 90, 3000, 2);
        if (al.pen.length || al.bl.length) K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Pas d’amoxicilline. Avis spécialisé sur l’alternative (macrolide si bactérie atypique : clarithromycine).', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        else K.step('traitement', 'Enfant : amoxicilline pendant 5 jours', 'Amoxicilline 80-100 mg/kg/j en 2 prises (max 3 g/j) : ' + d + '. Bactérie atypique ou échec à 48-72 heures : clarithromycine 1 dose-poids x 2/j (max 1 g/j) pendant 5 jours.', { key: 'ab', rx: { label: 'Amoxicilline', poso: d + ', pendant 5 jours' } });
      } else if (comorb || ctx.takes('antibiotique')) {
        if (al.pen.length || al.bl.length) K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Allergie documentée : ceftriaxone SC/IM 1 g/j ou céfotaxime IM 1 g x 3/j pendant ~5 jours ; si co-infection grippale, pristinamycine 1 g x 3/j pendant ~5 jours.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        else K.step('traitement', 'Comorbidité : amoxicilline-acide clavulanique 1 g x 3/j pendant ~5 jours', 'Terrain à risque (comorbidité sévère, alcool, antibiotique dans le mois, co-infection grippale). Échec à 72 heures : avis spécialisé, discuter l’hospitalisation.', { key: 'ab', rx: { label: 'Amoxicilline-acide clavulanique 1 g', poso: '1 g trois fois par jour pendant 5 jours', sub: 'amoxicilline acide clavulanique', strength: '1 g', posoInput: '1 x 3/j pendant 5 jours' } });
      } else {
        if (al.pen.length || al.bl.length) K.alert('danger', 'Allergie notée : ' + allergyText(al.penOrBl), 'Allergie vraie : pristinamycine 1 g x 3/j pendant ~3 jours.', { key: 'allergie', dedupe: 'allergie-ab', because: 'allergies du dossier' });
        else K.step('traitement', 'Adulte sans comorbidité : amoxicilline 1 g x 3/j pendant ~3 jours', 'Durée définie à la consultation de contrôle à 72 heures : 3 jours si amélioration, sinon 5 jours ou 7 jours au maximum. Bactérie atypique : clarithromycine 500 mg x 2/j pendant 7 jours. Échec à 72 heures : changer de classe (macrolide ou amoxicilline).', { key: 'ab', rx: { label: 'Amoxicilline 1 g', poso: '1 g trois fois par jour pendant 3 jours (à réévaluer à 72 heures)', sub: 'amoxicilline', strength: '1 g', posoInput: '1 x 3/j pendant 3 jours' } });
      }
      K.step('conseils', 'Arrêt du tabac, vaccinations', 'Vérifier grippe, Covid-19, pneumocoque et VRS (selon l’âge et les facteurs de risque).', { key: 'prevention' });
      K.step('suivi', 'Consultation de contrôle à 72 heures', 'Arrêt possible de l’antibiotique à J3 chez l’adulte si apyrexie (≤ 37,8 °C), PAS ≥ 90 mmHg, FC ≤ 100/min, FR ≤ 24/min et SpO₂ ≥ 90 %.', { key: 'suivi' });
    },
  });

  /* ================== LOMBALGIE ================== */
  C.addSituation({
    id: 'lombalgie', label: 'Lombalgie', lib: R + 'lombalgie-commune',
    match: [/lombalgie/, /lumbago/, /mal (au|de) dos/, /douleur lombaire/, /tour de reins/, /dos bloque/, /douleurs? (du )?dos/],
    run: function (ctx, K) {
      const flags = [];
      if (ctx.years != null && (ctx.years < 20 || ctx.years > 55)) flags.push('âge ' + ctx.years + ' ans');
      if (ctx.hadPast('cancer')) flags.push('antécédent de cancer');
      if (ctx.takes('corticoide')) flags.push('corticothérapie');
      if (ctx.has('immunodepression') || ctx.has('vih')) flags.push('immunodépression');
      if (ctx.has('osteoporose') || (ctx.menopause && ctx.years > 60)) flags.push('ostéoporose ou ménopause : fracture vertébrale possible');
      if (ctx.takes('avk') || ctx.takes('aod')) flags.push('anticoagulant : hématome');
      if (ctx.hadPast('ethylisme')) flags.push('mésusage de l’alcool');
      if (flags.length) K.alert('warning', 'Drapeau rouge possible dans le dossier : ' + flags.join(' ; '), 'Un bilan d’imagerie peut se justifier d’emblée, sans attendre 6 semaines.', { key: 'flags', because: 'dossier du patient' });
      K.step('interrogatoire', 'Signes d’alerte (drapeaux rouges)', 'Traumatisme, douleur constante progressive ou inflammatoire, douleur dorsale, fièvre, amaigrissement ou altération de l’état général, antécédent tumoral, corticothérapie prolongée, symptômes neurologiques (sphincters, déficit moteur, paresthésies du périnée), déformation rachidienne.', { key: 'rouges' });
      K.step('interrogatoire', 'Drapeaux jaunes, bleus et noirs', 'Catastrophisme, peur du mouvement, anxiété ou dépression ; charge physique et stress au travail ; contexte médico-légal ou social.', { key: 'jaunes' });
      K.step('examen', 'Examen du rachis et examen neurologique', 'Mobilité, contracture, Lasègue, réflexes, force (marche sur les talons et les pointes), sensibilité, sphincters.', { key: 'exam' });
      K.step('examens', 'Pas d’imagerie ni de biologie dans les 6 premières semaines', 'Sauf drapeau rouge, ménopause ou corticothérapie.', { key: 'noexam' });
      const why = C.ainsReasons ? C.ainsReasons(ctx) : [];
      K.step('traitement', 'Éducation, maintien de l’activité, chaleur locale', '« Le bon traitement, c’est le mouvement ». Pronostic favorable à expliquer.', { key: 'mouvement' });
      if (why.length) {
        K.alert('warning', 'AINS déconseillés chez ce patient', why.join(' ; ') + '. Le paracétamol ne fait pas mieux que le placebo dans la lombalgie aiguë : privilégier le mouvement et la chaleur, antalgique simple si besoin.', { key: 'ains-ctx', dedupe: 'ains-ctx', because: 'dossier du patient' });
        K.step('traitement', 'Antalgie sans AINS', 'Paracétamol si besoin. Pas d’opioïdes, de myorelaxants, de corticoïdes ni de néfopam.', { key: 'antalg' });
      } else {
        K.step('traitement', 'Antalgie courte', 'AINS d’efficacité faible, en cure courte. Paracétamol sans supériorité sur le placebo. Pas d’opioïdes, de myorelaxants, de corticoïdes, de néfopam ni d’antidépresseurs.', { key: 'antalg' });
      }
      K.step('traitement', 'Arrêt de travail seulement si douleurs intenses', 'Courte durée, 5 jours puis réévaluation.', { key: 'arret' });
      K.step('suivi', 'Réévaluer à 2-4 semaines', 'Kinésithérapie et exercice dès que possible. Après 4 semaines d’arrêt : rechercher les facteurs de chronicisation et évaluer avec le médecin du travail.', { key: 'suivi' });
    },
  });

  /* ================== SCIATIQUE ================== */
  C.addSituation({
    id: 'sciatique', label: 'Sciatique, radiculalgie', lib: R + 'sciatique',
    match: [/sciatique/, /cruralgie/, /radiculalgie/, /douleur.*(fesse|cuisse|jambe).*(dos|lombaire)/, /lombosciatique/, /nevralgie cervico/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Territoire, installation, signes de gravité', 'Fesse, face postéro-latérale de cuisse et jambe (L5 : dos du pied et 1er orteil ; S1 : talon, bord latéral et plante). Douleur mécanique, toux. Rechercher : déficit moteur, hyperalgie, troubles sphinctériens, anesthésie en selle, rétention, incontinence anale.', { key: 'q' });
      K.step('examen', 'Examen neurologique complet', 'Lasègue (< 60°), réflexes, force (marche sur les talons L5, sur les pointes S1), sensibilité, signes méningés et pyramidaux, température. Paresthésies mal limitées : penser à une atteinte du système nerveux central.', { key: 'exam' });
      K.alert('info', 'Urgence si déficit moteur, hyperalgie, syndrome de la queue de cheval, rétention urinaire ou incontinence anale', 'IRM lombaire en urgence et avis spécialisé.', { key: 'urgence', dedupe: 'sciatique-urg' });
      K.step('examens', 'Aucun bilan dans les 6 à 8 premières semaines si tableau typique', 'IRM lombaire si drapeau rouge (déficit neurologique, suspicion de queue de cheval, cancer, infection) ou échec du traitement.', { key: 'noexam' });
      const why = C.ainsReasons ? C.ainsReasons(ctx) : [];
      if (why.length) K.alert('warning', 'AINS déconseillés chez ce patient', why.join(' ; ') + '.', { key: 'ains-ctx', dedupe: 'ains-ctx', because: 'dossier du patient' });
      K.step('traitement', 'Information, antalgie, activités maintenues avec repos relatif', why.length ? 'Antalgique de palier 1 (paracétamol) ; AINS déconseillés ici.' : 'Antalgie : AINS ou palier 1 ; thérapies manuelles envisageables.', { key: 'traitement' });
      K.step('suivi', 'En cas d’échec : infiltration de corticoïdes puis avis orthopédique', 'Forme chronique : kinésithérapie et médecine du travail.' + (ctx.anyCond(['dt1', 'dt2']) ? ' Diabète : surveiller la glycémie après une infiltration.' : ''), { key: 'suivi' });
    },
  });

  /* ================== CÉPHALÉES, MIGRAINE ================== */
  C.addSituation({
    id: 'migraine', label: 'Céphalées, migraine', lib: R + 'migraine',
    match: [/migraine/, /cephalee/, /mal de tete/, /mal a la tete/],
    run: function (ctx, K) {
      const flags = [];
      if (ctx.years != null && ctx.years >= 50) flags.push('première céphalée après 50 ans');
      if (ctx.takes('avk') || ctx.takes('aod')) flags.push('anticoagulant : hémorragie intracrânienne possible');
      if (ctx.hadPast('immunodepression') || ctx.has('vih')) flags.push('immunodépression');
      if (ctx.hadPast('cancer')) flags.push('antécédent de cancer');
      if (ctx.pregnant) flags.push('grossesse : pré-éclampsie, thrombose veineuse cérébrale');
      if (ctx.sbp && ctx.sbp.value >= 180) flags.push('PA ' + ctx.sbp.value + ' mmHg');
      if (flags.length) K.alert('warning', 'Terrain à risque pour une céphalée secondaire', flags.join(' ; '), { key: 'terrain', because: 'dossier du patient' });
      K.step('interrogatoire', 'Signes d’alerte', 'Début brutal « en coup de tonnerre », fièvre avec raideur de nuque, déficit neurologique, crise d’épilepsie, traumatisme, aggravation progressive, céphalée nouvelle après 50 ans, aggravée par la toux ou la position : examens et avis urgents.', { key: 'alerte' });
      K.step('interrogatoire', 'Caractères de la céphalée', 'Critères de migraine sans aura : au moins 5 crises de 4 à 72 heures, avec 2 caractères parmi unilatérale, pulsatile, modérée à sévère, aggravée par l’effort ; et nausées/vomissements ou photophonophobie. Aura : visuelle (> 90 %), sensitive, aphasique ou motrice. Prise d’antalgiques > 10 jours/mois depuis plus de 3 mois : céphalée par abus médicamenteux.', { key: 'q' });
      K.step('examen', 'PA, examen neurologique, fond d’œil si possible', 'Examen normal entre les crises dans la migraine. Penser aux troubles de la vision binoculaire (orthoptie), sinusite, névralgie d’Arnold.', { key: 'exam' });
      if (ctx.female && ctx.takes('contraceptif') && (ctx.smoker)) K.alert('danger', 'Migraine + contraception hormonale + tabac', 'Association contre-indiquée : arrêt du tabac et revoir la contraception.', { key: 'pilule-tabac', because: 'contraception hormonale et fumeuse', dedupe: 'migraine-pilule' });
      else if (ctx.female && ctx.takes('contraceptif')) K.step('traitement', 'Migraine et contraception œstroprogestative', 'En cas d’aura : contre-indication aux estrogènes. La migraine impacte le choix de la contraception.', { key: 'pilule' });
      const triptanCI = [];
      if (ctx.has('coronaropathie')) triptanCI.push('maladie coronaire');
      if (ctx.has('avc')) triptanCI.push('AVC ou AIT');
      if (ctx.has('aomi')) triptanCI.push('artériopathie');
      if (ctx.sbp && ctx.sbp.value >= 160) triptanCI.push('HTA non contrôlée');
      const ainsWhy = C.ainsReasons ? C.ainsReasons(ctx) : [];
      K.step('traitement', 'Crise : traiter sous 2 heures', 'Crise légère : AINS, triptan si persistance à 1 heure. Crise modérée à sévère : triptan et AINS si persistance à 1 heure. Aura : AINS d’emblée, triptan au début de la céphalée. Jamais d’opiacés ; si nausées ou vomissements : métoclopramide.', { key: 'crise' });
      if (triptanCI.length) K.alert('danger', 'Triptans contre-indiqués : ' + triptanCI.join(', '), 'Maladie vasculaire ou HTA non contrôlée : pas de triptan.', { key: 'triptan-ci', because: 'dossier du patient', dedupe: 'triptan-ci' });
      if (ainsWhy.length) K.alert('warning', 'AINS déconseillés chez ce patient', ainsWhy.join(' ; ') + '. Privilégier d’autres options pour la crise.', { key: 'ains-ctx', dedupe: 'ains-ctx', because: 'dossier du patient' });
      K.step('conseils', 'Agenda migraineux', 'À suivre à chaque consultation. Réévaluer le traitement de crise après 3 crises.', { key: 'agenda' });
      K.step('suivi', 'Traitement de fond si crises ≥ 8 jours par mois depuis 3 mois', 'Migraine épisodique (< 15 jours/mois) : propranolol ou métoprolol ≥ 3 mois ; si échec ou contre-indication : amitriptyline, candésartan ou avis spécialisé. Suivi neurologique si aura atypique ou sévère, inefficacité du traitement de crise ou migraine sévère.' + (ctx.has('asthme') ? ' Asthme : bêtabloquants à éviter.' : ''), { key: 'fond' });
    },
  });

  /* ================== DOULEUR THORACIQUE ================== */
  C.addSituation({
    id: 'douleur-thoracique', label: 'Douleur thoracique', lib: R + 'syndrome-coronarien-aigu',
    match: [/douleur thoracique/, /douleur (dans|a) la poitrine/, /oppression/, /\bangor\b/, /precordialgie/, /serrement/, /douleur.*(thorax|poitrine)/],
    run: function (ctx, K) {
      const rf = [];
      if (ctx.smoker) rf.push('tabac');
      if (ctx.has('hta')) rf.push('HTA');
      if (ctx.has('dyslipidemie')) rf.push('dyslipidémie');
      if (ctx.has('dt1') || ctx.has('dt2')) rf.push('diabète');
      if (ctx.has('coronaropathie')) rf.push('maladie coronaire connue');
      if (ctx.has('avc')) rf.push('AVC');
      if (ctx.has('aomi')) rf.push('artériopathie');
      if (ctx.has('irc')) rf.push('maladie rénale chronique');
      if (ctx.family['coronaropathie-precoce']) rf.push('hérédité cardiovasculaire');
      if (ctx.bmi && ctx.bmi >= 30) rf.push('obésité');
      if (rf.length >= 1) K.alert(rf.length >= 2 || ctx.has('coronaropathie') ? 'danger' : 'warning', 'Terrain cardiovasculaire : ' + rf.join(', '), 'Douleur thoracique chez un patient à risque : syndrome coronarien aigu à suspecter d’emblée.', { key: 'terrain', because: 'dossier du patient' });
      K.step('interrogatoire', 'Caractères de la douleur, heure de début', 'Rétrosternale en barre, constrictive, irradiant au bras ou à la mâchoire, > 15 minutes ou récidivante, avec sueurs, nausées, dyspnée. Présentation atypique chez la femme, le sujet âgé, le diabétique, l’insuffisant rénal. Prise d’inhibiteur de la PDE5 dans les 24 heures (48 h pour le tadalafil).', { key: 'q' });
      K.step('examen', 'Constantes, PA aux deux bras, SpO₂, auscultation, pouls', 'Signes d’insuffisance cardiaque, souffle, frottement péricardique, abolition du murmure vésiculaire (pneumothorax), mollet douloureux (embolie).', { key: 'exam' });
      K.step('examens', 'ECG 12 dérivations dans les 10 minutes', 'Si disponible. Sus-décalage ST ≥ 1 mm (≥ 2 mm en V2-V3 chez l’homme) ou bloc de branche gauche avec angor persistant = équivalent. Refaire des tracés en attendant le SAMU.', { key: 'ecg', exam: ['ECG'] });
      K.step('orientation', 'Suspicion de syndrome coronarien aigu : appel du SAMU (15)', '« Prescrire le 15 ». Ne pas adresser par ses propres moyens. Dans l’attente : repos, monitorage, ECG répétés.', { key: 'samu' });
      K.step('orientation', 'Embolie pulmonaire à évaluer si dyspnée, malaise ou douleur thoracique inexpliquée', 'Score de Genève ou de Wells ; règle PERC pour infirmer une probabilité faible (sauf âge ≥ 50 ans, grossesse, post-partum). Suspicion non infirmée : urgences.', { key: 'ep', lib: R + 'embolie-pulmonaire', libLabel: 'Embolie pulmonaire' });
      if (ctx.has('thrombose') || ctx.takes('contraceptif')) K.alert('warning', 'Facteur de risque thromboembolique noté', (ctx.condLabel('thrombose') || 'contraception hormonale') + ' : embolie pulmonaire à évoquer.', { key: 'ep-terrain', dedupe: 'ep-terrain', because: 'dossier du patient' });
      K.step('suivi', 'Si SCA écarté : chercher une autre cause', 'Péricardite, pneumothorax, dissection aortique, cause pariétale, digestive (reflux) ou anxieuse ; épreuve d’effort ou avis cardiologique selon le risque.', { key: 'diff' });
    },
  });

  /* ================== PALPITATIONS ================== */
  C.addSituation({
    id: 'palpitations', label: 'Palpitations, rythme irrégulier', lib: R + 'fibrillation-atriale',
    match: [/palpitation/, /coeur.*(bat|irregulier|rapide|s emballe)/, /tachycardie/, /fibrillation/, /acfa/, /pouls irregulier/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Mode de début et de fin, durée, symptômes associés', 'Dyspnée, douleur thoracique, malaise, syncope : appeler le SAMU si mal toléré. Caféine, alcool, tabac, drogues, décongestionnants, hormones thyroïdiennes.', { key: 'q' });
      K.step('examen', 'Pouls (régularité), PA, SpO₂, auscultation cardiaque', 'Signes d’insuffisance cardiaque. FA mal tolérée : SAMU.', { key: 'exam' });
      K.step('examens', 'ECG 12 dérivations', 'Diagnostic de fibrillation atriale : intervalles R-R irréguliers, absence d’onde P.', { key: 'ecg', exam: ['ECG'] });
      bioStep(ctx, K, { code: 'tsh', months: 6, label: 'TSH', exam: 'TSH' });
      bioStep(ctx, K, { code: 'k', months: 3, label: 'Ionogramme sanguin', exam: 'Ionogramme sanguin' });
      bioStep(ctx, K, { code: 'hb', months: 3, label: 'NFS', exam: 'NFS' });
      if (ctx.has('fa') && !ctx.takes('avk') && !ctx.takes('aod')) K.alert('danger', 'Fibrillation atriale notée sans anticoagulant', 'Risque d’AVC multiplié par 5 : évaluer le score CHA₂DS₂-VA (âge ≥ 65 ans, HTA, diabète, insuffisance cardiaque, antécédent d’AVC, maladie vasculaire) et l’anticoagulation.', { key: 'fa-sans-ac', because: ctx.condLabel('fa') });
      K.step('orientation', 'Découverte d’une FA : avis cardiologique rapide et anticoagulation', 'La prise en charge est cardiologique : type de FA, comorbidités, score CHA₂DS₂-VA, risque hémorragique, contrôle de la fréquence (bêtabloquant, diltiazem ou vérapamil, digoxine) ou du rythme.', { key: 'fa' });
    },
  });

  /* ================== DYSPNÉE ================== */
  C.addSituation({
    id: 'dyspnee', label: 'Essoufflement, dyspnée', lib: R + 'insuffisance-cardiaque-aigue',
    match: [/dyspnee/, /essouffl/, /souffle court/, /gene respiratoire/, /manque d air/, /oedeme/],
    run: function (ctx, K) {
      K.step('examen', 'Constantes : fréquence respiratoire, SpO₂, PA, fréquence cardiaque, température', 'Détresse respiratoire, hypotension, troubles de conscience : appel du SAMU. Glycémie capillaire si troubles neurologiques.', { key: 'constantes' });
      K.step('interrogatoire', 'Début, orthopnée, œdèmes, toux, douleur thoracique, fièvre', 'Facteur déclenchant d’insuffisance cardiaque (CHAMPIT : coronarien, hypertension, arythmie, souffle, infection, ischémie, phlébite) ; embolie pulmonaire ; asthme ; BPCO ; pneumonie ; anémie.', { key: 'q' });
      K.step('examen', 'Auscultation cardio-pulmonaire, signes d’insuffisance cardiaque droite et gauche, mollets', 'Crépitants, galop, turgescence jugulaire, œdèmes, hépatalgie, mollet douloureux.', { key: 'exam' });
      K.step('examens', 'ECG', 'Si disponible, et pendant l’attente du SAMU en cas de suspicion d’insuffisance cardiaque aiguë.', { key: 'ecg', exam: ['ECG'] });
      if (ctx.has('ic')) K.alert('warning', 'Insuffisance cardiaque connue', 'Aggravation rapide de la dyspnée ou prise de poids : insuffisance cardiaque aiguë à évoquer, évaluer la nécessité d’appeler le SAMU. Revoir le traitement et les AINS.', { key: 'ic', because: ctx.condLabel('ic') });
      if (ctx.has('bpco') || ctx.has('asthme')) K.step('traitement', 'Exacerbation de BPCO ou d’asthme', ctx.has('asthme') ? 'Asthme : mesurer le débit expiratoire de pointe 3 fois ; bronchodilatateur de courte durée d’action, prednisone 40-50 mg/j pendant 5 à 7 jours si crise modérée à sévère.' : 'BPCO : bronchodilatateurs de courte durée d’action, évaluation des paramètres vitaux et surveillance.', { key: 'exacerbation', lib: ctx.has('asthme') ? R + 'asthme' : R + 'bronchopneumopathie-chronique-obstructive', libLabel: ctx.has('asthme') ? 'Asthme' : 'BPCO' });
      if (ctx.has('thrombose') || ctx.takes('contraceptif') || ctx.has('cancer')) K.alert('warning', 'Embolie pulmonaire à évoquer', 'Terrain thromboembolique noté : score de Wells ou de Genève ; adresser aux urgences si non infirmée.', { key: 'ep', because: 'dossier du patient', lib: R + 'embolie-pulmonaire', libLabel: 'Embolie pulmonaire' });
      const bnp = ctx.bio('bnp');
      if (!bnp || bnp.months >= 1) K.step('examens', '(NT-pro)BNP si suspicion d’insuffisance cardiaque', 'Dernier dosage : ' + ctx.describeBio('bnp') + '.', { key: 'bnp', exam: ['(NT-pro)BNP'] });
      bioStep(ctx, K, { code: 'hb', months: 3, label: 'NFS', exam: 'NFS' });
      K.step('orientation', 'Insuffisance cardiaque aiguë ou embolie suspectée : SAMU', 'Installer en position adaptée, monitorer les constantes en attendant.', { key: 'samu' });
    },
  });

  /* ================== HTA ================== */
  C.addSituation({
    id: 'hta-consult', label: 'Tension, hypertension', lib: R + 'hypertension-arterielle',
    match: [/\bhta\b/, /hypertension/, /tension/, /pression arterielle/],
    run: function (ctx, K) {
      K.step('examen', 'Mesure standardisée de la pression artérielle', 'Assis, au repos depuis 5 minutes, bras nu, brassard adapté, 3 mesures espacées d’une minute (moyenne des 2 dernières), aux deux bras la première fois. Hypotension orthostatique à rechercher si antihypertenseurs, diabète ou plus de 65 ans.', { key: 'mesure' });
      K.step('examens', 'Confirmer par automesure ou MAPA', 'Seuil : 140/90 au cabinet, 135/85 en automesure, 130/80 en MAPA. Cible 120-129 / 70-79 mmHg avant 80 ans, à atteindre sous 3 mois.', { key: 'amt' });
      const specs = [['creat', 'Créatinine et DFG'], ['k', 'Ionogramme sanguin'], ['ldl', 'Bilan lipidique'], ['glyc', 'Glycémie à jeun'], ['hb', 'NFS'], ['tsh', 'TSH'], ['ca', 'Calcémie'], ['acr', 'Rapport albuminurie/créatininurie']];
      const todo = [], done = [];
      specs.forEach(function (s) {
        const r = s[0] === 'creat' ? (ctx.egfr ? { months: ctx.egfr.months } : null) : ctx.bio(s[0]);
        if (r && r.months != null && r.months < 12) done.push(s[1]); else todo.push(s[1]);
      });
      if (todo.length) K.step('examens', 'Bilan initial et complications : ' + todo.join(', '), (done.length ? 'Déjà faits depuis moins de 12 mois : ' + done.join(', ') + '. ' : '') + 'ECG 12 dérivations et bandelette urinaire. Fond d’œil selon le contexte.', { key: 'bilan', exam: todo.concat(['ECG']) });
      else K.step('examens', 'Bilan biologique à jour', 'Tous les examens du bilan sont datés de moins de 12 mois (' + done.join(', ') + '). ECG si non fait dans l’année.', { key: 'bilan-ok', skipped: true });
      const med = [];
      if (ctx.takes('ains')) med.push('AINS');
      if (ctx.takes('corticoide')) med.push('corticoïde');
      if (ctx.takes('contraceptif')) med.push('contraception œstroprogestative');
      if (ctx.takes('lithium') || ctx.takes('isrs')) med.push('antidépresseur (venlafaxine surtout)');
      if (med.length) K.alert('warning', 'Traitement pouvant élever la pression artérielle : ' + med.join(', '), 'Interrogatoire à compléter : décongestionnants nasaux, réglisse, alcool, drogues. Réévaluer ces traitements.', { key: 'iatro', because: 'traitements du dossier' });
      if (ctx.years != null && ctx.years < 40) K.step('orientation', 'Hypertension avant 40 ans', 'Éliminer d’abord un syndrome d’apnées du sommeil ; avis hypertensiologue pour rechercher une cause secondaire.', { key: 'secondaire' });
      K.step('traitement', 'Mesures hygiéno-diététiques pour tous, médicament selon le risque', 'Restriction sodée < 5 g/j, activité physique, alcool, poids. Traitement si ≥ 140/90 (ou 130/80 avec risque cardiovasculaire élevé). Bithérapie de référence : IEC + diurétique thiazidique ou inhibiteur calcique, ou sartan + thiazidique ou inhibiteur calcique, de préférence en un seul comprimé.', { key: 'traitement' });
      if (ctx.takes('iec') || ctx.takes('ara2')) K.step('suivi', 'Après chaque changement de dose d’IEC ou de sartan', 'PA, ionogramme, urée et créatinine à 1-2 semaines, puis tous les mois ; si créatinine augmentée de plus de 50 % : diviser la dose par 2 et contrôler à 1-2 semaines.', { key: 'suivi-raas' });
      K.step('suivi', 'Contrôle sous 3 mois', 'Objectif tensionnel atteint sous 3 mois ; observance (principale cause de non-contrôle).', { key: 'suivi' });
    },
  });

  /* ================== DIABÈTE ================== */
  C.addSituation({
    id: 'diabete-consult', label: 'Suivi du diabète', lib: R + 'diabete-type-2',
    match: [/diabete/, /glycemie/, /hba1c/, /sucre/, /hypoglycemie/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Hypoglycémies, symptômes, observance, mode de vie', 'Polyuro-polydipsie, angor, claudication, troubles visuels ou sensitifs. Objectif zéro hypoglycémie. Activité physique ≥ 150 minutes par semaine, alimentation, tabac, alcool.', { key: 'q' });
      K.step('examen', 'Poids, PA couché et debout, pieds', 'Examen des pieds et de la sensibilité (monofilament, diapason), pouls, état cutané. Hypotension orthostatique (dysautonomie).', { key: 'exam' });
      const hb = ctx.bio('hba1c');
      const tg = (function () { return ctx.egfr && ctx.egfr.value <= 29 ? 8 : ctx.years >= 75 ? 8 : 7; })();
      K.step('examens', 'HbA1c' + (hb && hb.months < 3 ? ' : déjà faite il y a moins de 3 mois' : ''), 'Cible habituelle ' + tg + ' % pour ce patient (à personnaliser) ; 6,5 % si désir de grossesse. Dernière : ' + ctx.describeBio('hba1c') + '.', { key: 'hba1c', exam: hb && hb.months < 3 ? [] : ['HbA1c'], skipped: !!(hb && hb.months < 3) });
      K.step('traitement', 'Revue des traitements', ctx.takes('sulfamide') || ctx.takes('glinide') || ctx.takes('insuline') ? 'Traitement à risque d’hypoglycémie (' + [ctx.drugName('sulfamide'), ctx.drugName('glinide'), ctx.drugName('insuline')].filter(Boolean).join(', ') + ') : autosurveillance glycémique, capteur si insuline. Réévaluer 3-6 mois après chaque modification.' : 'Réévaluer efficacité et tolérance 3-6 mois après chaque modification. Préférer un iSGLT2 ou un AR GLP-1 en cas de risque cardiovasculaire élevé, de maladie rénale ou d’insuffisance cardiaque.', { key: 'traitement' });
      K.step('conseils', 'Vaccinations et prévention', 'Grippe et Covid-19 chaque année, pneumocoque, zona. Arrêt du tabac. Dépistage de l’anxiété et de la dépression (PHQ-4), des apnées du sommeil, de la dysfonction érectile. ALD n°8 et service Sophia.', { key: 'prevention' });
      K.step('suivi', 'Prochain suivi dans 3 à 6 mois', 'Voir les points du dossier ci-dessous pour le bilan annuel (créatinine, albuminurie, lipides, ALAT, fond d’œil).', { key: 'suivi' });
    },
  });

  /* ================== DÉPRESSION, ANXIÉTÉ, SOMMEIL ================== */
  C.addSituation({
    id: 'psy', label: 'Moral, anxiété, sommeil', lib: R + 'depression',
    match: [/depress/, /moral/, /tristesse/, /idees noires/, /anxie/, /angoisse/, /stress/, /insomnie/, /sommeil/, /burn.?out/, /epuisement/, /pleure/, /nerveux/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Dépistage : PHQ-9 (ou PHQ-4) et GAD-7', 'Épisode dépressif caractérisé : plusieurs symptômes depuis plus de 2 semaines (humeur dépressive, perte de plaisir, troubles du sommeil, fatigue, dévalorisation…). Trouble anxieux généralisé : inquiétudes sur au moins 2 thèmes depuis plus de 6 mois.', { key: 'echelles' });
      K.step('interrogatoire', 'Risque suicidaire', 'Évaluer systématiquement : idées suicidaires, scénario, moyens, antécédents de tentative. Appeler le 3114 (ou le 15) en cas de risque imminent.', { key: 'suicide' });
      K.step('interrogatoire', 'Comorbidités, toxiques, retentissement', 'Alcool, cannabis, autres substances, anxiété associée, entourage (avec l’accord du patient), arrêt de travail éventuel. Rechercher un trouble bipolaire ou une psychose avant tout antidépresseur.', { key: 'toxiques' });
      if (ctx.female && (ctx.pregnant || ctx.childbearing)) pregnancyNote(ctx, K);
      const todo = [];
      [['hb', 'NFS'], ['k', 'ionogramme sanguin'], ['ca', 'calcémie'], ['alat', 'bilan hépatique'], ['glyc', 'glycémie'], ['tsh', 'TSH']].forEach(function (s) {
        const r = ctx.bio(s[0]);
        if (!r || r.months >= 6) todo.push(s[1]);
      });
      if (todo.length) K.step('examens', 'Bilan d’une dépression : ' + todo.join(', '), 'Bilan recommandé : NFS, ionogramme, calcémie, bilan hépatique, glycémie, TSH ; toxiques urinaires et apnées du sommeil selon le contexte. Examens déjà faits depuis moins de 6 mois non redemandés.', { key: 'bilan', exam: todo });
      else K.step('examens', 'Bilan biologique de dépression déjà fait', 'NFS, ionogramme, calcémie, bilan hépatique, glycémie et TSH datent de moins de 6 mois.', { key: 'bilan-ok', skipped: true });
      K.step('traitement', 'Psychothérapie de soutien ou TCC, activité physique, rythme de vie', 'Remboursement : « Mon soutien psy » (jusqu’à 12 séances par an, sur adressage). Lignes d’écoute à donner.', { key: 'psychotherapie' });
      const interact = [];
      if (ctx.takes('avk') || ctx.takes('aod') || ctx.takes('antiagregant') || ctx.takes('ains')) interact.push('ISRS et anticoagulant/antiagrégant/AINS : risque hémorragique, protection gastrique à discuter');
      if (ctx.takes('opioide')) interact.push('tramadol ou opioïde : risque de syndrome sérotoninergique avec ISRS');
      if (ctx.takes('thiazidique') || ctx.years >= 75) interact.push('ISRS : risque d’hyponatrémie (diurétiques, sujet âgé), ionogramme à 2-4 semaines');
      if (ctx.takes('benzodiazepine')) interact.push('benzodiazépine en cours : pas d’initiation prolongée, plan d’arrêt');
      K.step('traitement', 'Antidépresseur : ISRS ou IRSNA en première intention si dépression modérée, systématique si sévère', 'Pleine dose au moins 8 semaines, poursuivi 6 à 12 mois après amélioration. Anxiété : TCC puis ISRS/IRSNA. Éviter les benzodiazépines au long cours.' + (interact.length ? ' À vérifier ici : ' + interact.join(' ; ') + '.' : ''), { key: 'antidepresseur' });
      if (interact.length) K.alert('warning', 'Interactions à vérifier avec un antidépresseur', interact.join(' ; ') + '.', { key: 'interactions', because: 'traitements du dossier' });
      K.step('orientation', 'Avis psychiatrique si', 'Doute diagnostique, comorbidité psychiatrique, suspicion de trouble bipolaire ou de psychose, dépression sévère ou résistante, risque suicidaire, adolescent ou jeune adulte, grossesse, benzodiazépines au long cours.', { key: 'psychiatre' });
      K.step('suivi', 'Réévaluer à 2-4 semaines', 'Efficacité, tolérance, observance, risque suicidaire (surtout en début de traitement).', { key: 'suivi' });
    },
  });

  /* ================== GASTRO-ENTÉRITE, DIARRHÉE ================== */
  C.addSituation({
    id: 'diarrhee', label: 'Diarrhée, vomissements', lib: R + 'diarrhee-aigue-nourrisson',
    match: [/diarrhee(?! chronique)/, /gastro/, /vomissement/, /selles liquides/, /nausee/],
    run: function (ctx, K) {
      const w = weight(ctx);
      if (ctx.child) {
        K.step('interrogatoire', 'Fréquence des selles et des vomissements, apports, diurèse, fièvre, contage, voyage', 'Danger : déshydratation, surtout avant 6 mois et en collectivité. Sang dans les selles, vomissements bilieux, douleurs abdominales intenses, fièvre élevée : chercher une autre cause (invagination, infection bactérienne).', { key: 'q' });
        K.step('examen', 'État d’hydratation', 'Perte de poids (peser), pli cutané, temps de recoloration cutanée, fontanelle, yeux, muqueuses, diurèse. Chercher un foyer infectieux extra-digestif (otite, pneumonie, infection urinaire).' + (w ? ' Dernier poids noté : ' + String(w.kg).replace('.', ',') + ' kg le ' + C.frDate(w.date) + '.' : ''), { key: 'exam' });
        K.step('traitement', 'Soluté de réhydratation orale en petites quantités', 'Proposer fréquemment, à la cuillère ou à la seringue ; poursuivre l’alimentation et l’allaitement. Pas d’antidiarrhéique systématique.', { key: 'sro' });
        K.step('conseils', 'Consignes pour consulter aux urgences', 'Refus de boire, vomissements incoercibles, somnolence, selles sanglantes, diurèse absente, fièvre persistante.', { key: 'consignes' });
        if (ctx.months != null && ctx.months < 6) K.alert('warning', 'Nourrisson de moins de 6 mois', 'Risque élevé de déshydratation : surveillance rapprochée, seuil bas d’hospitalisation.', { key: 'moins6', because: 'âge ' + C.agoText(ctx.months) });
        return;
      }
      K.step('interrogatoire', 'Début, nombre de selles, sang, fièvre, douleurs, contage, voyage, antibiotiques récents', 'Antibiotique récent ou hospitalisation : penser à Clostridioides difficile. Immunodépression, diarrhée sanglante, fièvre élevée, voyage tropical : bilan et avis.', { key: 'q' });
      K.step('examen', 'Hydratation, constantes, abdomen', 'Pli cutané, PA couché/debout, fréquence cardiaque, défense abdominale.', { key: 'exam' });
      K.step('traitement', 'Réhydratation orale', 'Boissons en quantité suffisante (soluté de réhydratation orale si perte importante).', { key: 'sro' });
      const sick = [];
      if (ctx.takes('iec')) sick.push(ctx.drugName('iec'));
      if (ctx.takes('ara2')) sick.push(ctx.drugName('ara2'));
      if (ctx.takes('thiazidique')) sick.push(ctx.drugName('thiazidique'));
      if (ctx.takes('diuretique-anse')) sick.push(ctx.drugName('diuretique-anse'));
      if (ctx.takes('antialdo')) sick.push(ctx.drugName('antialdo'));
      if (ctx.takes('metformine')) sick.push(ctx.drugName('metformine'));
      if (ctx.takes('ains')) sick.push(ctx.drugName('ains'));
      if (ctx.takes('lithium')) sick.push(ctx.drugName('lithium'));
      if (ctx.takes('digoxine')) sick.push(ctx.drugName('digoxine'));
      if (ctx.takes('isglt2')) sick.push(ctx.drugName('isglt2'));
      if (sick.length) K.alert('warning', 'Suspendre temporairement les médicaments à élimination rénale pendant la diarrhée ou les vomissements', 'À suspendre tant que la déshydratation persiste (risque d’insuffisance rénale aiguë) : ' + sick.join(', ') + '. Les reprendre dès que l’alimentation et l’hydratation sont rétablies.', { key: 'sickday', because: 'traitements du dossier', lib: R + 'insuffisance-renale-chronique', libLabel: 'Maladie rénale chronique' });
      if (ctx.takes('insuline') || ctx.takes('sulfamide')) K.step('conseils', 'Diabétique sous insuline ou sulfamide : surveiller la glycémie', 'Risque d’hypoglycémie (apports réduits) : adapter le traitement.', { key: 'diabete' });
      if (sick.length || ctx.senior || ctx.has('irc')) bioStep(ctx, K, { code: 'creat', months: 1, label: 'Créatinine et ionogramme', detail: 'Déshydratation sur terrain à risque.', exam: 'Créatinine et ionogramme sanguin' });
      K.step('suivi', 'Consulter si sang dans les selles, fièvre > 3 jours, signes de déshydratation, durée > 7 jours', 'Coproculture et recherche de Clostridioides difficile selon le contexte.', { key: 'suivi' });
    },
  });

  /* ================== FIÈVRE DU NOURRISSON ================== */
  C.addSituation({
    id: 'fievre-nourrisson', label: 'Fièvre du nourrisson', lib: R + 'fievre-nourrisson',
    match: [/fievre/, /temperature/, /febrile/],
    when: function (ctx) { return ctx.months != null && ctx.months < 3; },
    run: function (ctx, K) {
      K.alert('danger', 'Fièvre chez un nourrisson de moins de 3 mois', 'Température rectale ≥ 38 °C : bilan aux urgences pédiatriques. Hospitalisation systématique avant 29 jours de vie.', { key: 'urgence', because: 'âge ' + C.agoText(ctx.months) });
      K.step('examen', 'Examen clinique rigoureux avant l’adressage', 'Signes de gravité, foyer infectieux. Courrier d’adressage aux urgences pédiatriques.', { key: 'exam' });
      K.step('orientation', 'Adresser aux urgences pédiatriques', 'Le bilan d’une fièvre avant 3 mois est réalisé aux urgences pédiatriques.', { key: 'adresser' });
    },
  });

  /* ================== ENTORSE DE CHEVILLE ================== */
  C.addSituation({
    id: 'entorse', label: 'Entorse de la cheville', lib: R + 'entorse-cheville',
    match: [/entorse/, /cheville/, /pied.*(tordu|torsion)/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Mécanisme, délai, appui possible', 'Mécanisme en varus, craquement, gonflement, ecchymose retardée, impossibilité de marcher.', { key: 'q' });
      K.step('examen', 'Critères d’Ottawa', 'Âge < 5 ans, douleur à la palpation des 6 derniers centimètres d’une malléole, de la base du 5e métatarsien ou de l’os naviculaire, impossibilité de faire 4 pas en plein appui. Un critère présent : radiographies de la cheville (face en rotation interne de 20° et profil) si les critères bernois sont confirmés.', { key: 'ottawa', exam: [] });
      if (ctx.has('osteoporose') || ctx.takes('corticoide')) K.alert('info', 'Fragilité osseuse', (ctx.has('osteoporose') ? 'Ostéoporose notée' : 'Corticothérapie') + ' : seuil bas pour la radiographie.', { key: 'fragilite', because: 'dossier du patient' });
      K.step('traitement', 'Selon le grade', 'Grade I : repos, glaçage, compression, surélévation, antalgie, attelle souple 2 semaines au maximum, rééducation précoce. Grade II (instabilité, ecchymose) : idem + attelle semi-rigide 2 à 6 semaines. Grade III (laxité importante) : idem + immobilisation 10 jours puis rééducation intensive.', { key: 'grade' });
      const why = ainsCaution(ctx, K);
      K.step('traitement', 'Antalgie', why.length ? 'Paracétamol (AINS déconseillés chez ce patient).' : 'Paracétamol ; AINS en cure courte si besoin.', { key: 'antalg' });
      if (ctx.takes('avk') || ctx.takes('aod')) K.step('conseils', 'Anticoagulant : hématome et prévention thromboembolique si immobilisation', 'Surveiller l’hématome ; mobilisation précoce.', { key: 'ac' });
      K.step('suivi', 'Consultation de contrôle entre le 5e et le 7e jour', 'Kinésithérapie d’emblée en cas de symptômes sans critère d’Ottawa.', { key: 'suivi' });
    },
  });

  /* ================== ASTHME ================== */
  C.addSituation({
    id: 'asthme', label: 'Asthme, sifflements', lib: R + 'asthme',
    match: [/asthme/, /sifflement/, /crise d asthme/, /wheezing/],
    run: function (ctx, K) {
      K.step('examen', 'Débit expiratoire de pointe, 3 mesures de suite (adulte)', 'Fréquence respiratoire, SpO₂, parole, tirage ; signes de gravité : appel du SAMU.', { key: 'dep' });
      K.step('traitement', 'Crise : bronchodilatateur de courte durée d’action ou formotérol + corticoïde inhalé', ctx.child ? 'Enfant : salbutamol 1 bouffée pour 2 kg (de 4 à 15 bouffées) toutes les 20 minutes pendant 1 heure en chambre d’inhalation ; avis médical urgent si persistance. Prednisone 1-2 mg/kg (max 40 mg/j) pendant 3 à 5 jours' + (weight(ctx) ? ' : ' + perKg(ctx, 1.5, 40, 1) : '') + '.' : 'Adulte : bronchodilatateur de courte durée d’action. Si crise modérée à sévère : prednisone 40-50 mg/j pendant 5 à 7 jours' + (ctx.anyCond(['dt1', 'dt2']) ? ' (diabète : surveiller la glycémie sous corticoïdes)' : '') + '.', { key: 'crise' });
      if (ctx.takes('bbloquant')) K.alert('warning', 'Bêtabloquant en cours chez un patient asthmatique', 'Les bêtabloquants peuvent aggraver l’asthme : vérifier la cardiosélectivité ou chercher une alternative.', { key: 'bb', because: 'traitement : ' + ctx.drugName('bbloquant') });
      if (ctx.takes('ains')) K.alert('info', 'AINS et asthme', 'Les AINS peuvent déclencher une crise chez certains asthmatiques.', { key: 'ains-asthme', because: 'traitement : ' + ctx.drugName('ains') });
      K.step('suivi', 'Contrôle de l’asthme : questionnaire ACT, plan d’action écrit, technique d’inhalation', 'EFR 1 à 3 fois par an. Traitement de fond : corticoïde inhalé à faible dose pour tous. Éviction du tabac, enquête allergénique.', { key: 'fond' });
    },
  });

  /* ================== CONTRACEPTION ================== */
  C.addSituation({
    id: 'contraception', label: 'Contraception', lib: R + 'contraception',
    match: [/contracept/, /pilule/, /sterilet/, /\bdiu\b/, /implant/, /oubli de pilule/],
    run: function (ctx, K) {
      const ci = [];
      if (ctx.smoker && ctx.years >= 35) ci.push('tabagisme après 35 ans');
      if (ctx.has('hta')) ci.push('hypertension artérielle');
      if (ctx.has('thrombose')) ci.push('antécédent thromboembolique');
      if (ctx.has('avc') || ctx.has('coronaropathie')) ci.push('maladie vasculaire');
      if (ctx.has('migraine')) ci.push('migraine (contre-indication si aura)');
      if (ctx.bmi && ctx.bmi >= 30) ci.push('IMC ' + ctx.bmi);
      if (ctx.family.thrombose) ci.push('antécédent familial de thrombose');
      if (ctx.has('dt1') || ctx.has('dt2')) ci.push('diabète');
      if (ctx.has('cancer-sein')) ci.push('cancer du sein');
      if (ci.length) K.alert('warning', 'Contraception œstroprogestative à discuter : ' + ci.join(' ; '), 'Facteurs de risque vasculaire ou contre-indications possibles : privilégier un DIU ou une contraception progestative selon la situation.', { key: 'oestroprogestatif', because: 'dossier du patient', dedupe: 'cop-ci' });
      K.step('interrogatoire', 'Antécédents, facteurs de risque, désir de grossesse, souhaits', 'Antécédents personnels et familiaux de thrombose, migraine avec aura, tabac, HTA, diabète, cancer hormonodépendant ; traitements pouvant interagir (antiépileptiques inducteurs, millepertuis).', { key: 'q' });
      K.step('examen', 'Poids, taille, IMC, pression artérielle', ctx.bmi ? 'Dernier IMC noté : ' + ctx.bmi + '.' : '', { key: 'exam' });
      K.step('traitement', 'Choix : contraceptions très efficaces en première intention', 'Œstroprogestatif (si pas de contre-indication), dispositif intra-utérin, implant. Démarrage le 1er jour des règles, ou à tout moment après vérification de l’absence de grossesse (préservatif 7 jours). Informer sur la contraception d’urgence, l’oubli de pilule et la surveillance de l’humeur. Pas d’interaction entre DIU et AINS.', { key: 'choix' });
      K.step('conseils', 'Préservatif pour les IST', 'Seul le préservatif protège des IST (gratuit en pharmacie avant 26 ans). Dépistage selon le contexte.', { key: 'ist' });
      if (ctx.years != null && ctx.years < 26) K.step('conseils', 'Consultation et contraception gratuites avant 26 ans', 'Première consultation de contraception avant 26 ans prise en charge à 100 %.', { key: 'gratuit' });
    },
  });

  /* ================== DYSPEPSIE, REFLUX ================== */
  C.addSituation({
    id: 'dyspepsie', label: 'Douleur d’estomac, reflux', lib: R + 'dyspepsie',
    match: [/dyspepsie/, /epigastr/, /brulure.*(estomac|epigastr)/, /reflux/, /\brgo\b/, /pyrosis/, /aigreur/, /mal a l estomac/, /digestion/],
    run: function (ctx, K) {
      const alarm = [];
      if (ctx.years >= 50) alarm.push('âge ≥ 50 ans');
      const hb = ctx.bio('hb');
      if (hb && hb.value != null && hb.months < 12 && hb.value < (ctx.female ? 12 : 13)) alarm.push('anémie');
      if (ctx.family.ccr || ctx.hadPast('cancer')) alarm.push('antécédent de cancer');
      if (ctx.takes('ains') || ctx.takes('antiagregant') || ctx.takes('avk') || ctx.takes('aod') || ctx.takes('corticoide')) alarm.push('médicament gastro-toxique ou hémorragique en cours (' + [ctx.drugName('ains'), ctx.drugName('antiagregant'), ctx.drugName('avk'), ctx.drugName('aod'), ctx.drugName('corticoide')].filter(Boolean).join(', ') + ')');
      K.step('interrogatoire', 'Signes d’alarme', 'Perte de poids, anémie, dysphagie, hémorragie digestive (méléna, hématémèse), vomissements répétés. Pyrosis et régurgitations prédominants : reflux. Rechercher un diabète et un trouble des conduites alimentaires.', { key: 'alarme' });
      if (alarm.length) K.alert('warning', 'Critère d’endoscopie dans le dossier : ' + alarm.join(' ; '), 'Fibroscopie gastrique : signes d’alarme, âge > 50 ans, échec du traitement, antécédent personnel ou familial de cancer digestif. Médicaments gastro-toxiques : revoir l’indication, protection gastrique.', { key: 'fibro', because: 'dossier du patient' });
      K.step('examens', 'Si pas de fibroscopie : Helicobacter pylori et maladie cœliaque', 'Sérologie ou test respiratoire pour H. pylori ; sérologie cœliaque.', { key: 'hp', exam: ['Recherche d’Helicobacter pylori', 'Sérologie cœliaque'] });
      if (!ctx.has('dt1') && !ctx.has('dt2')) bioStep(ctx, K, { code: 'glyc', months: 12, label: 'Glycémie à jeun', exam: 'Glycémie à jeun' });
      if (ctx.takes('ipp')) K.step('traitement', 'Déjà sous inhibiteur de la pompe à protons', 'IPP en cours (' + ctx.drugName('ipp') + ') : revoir l’indication et la durée, réévaluer avant de doubler la dose.', { key: 'ipp-deja' });
      else K.step('traitement', 'Inhibiteur de la pompe à protons à dose simple ou double pendant 4 à 8 semaines', 'Éviter les repas gras. Essayer l’éviction séquentielle de certains aliments suspects.', { key: 'ipp' });
      K.step('suivi', 'Réévaluer à 4-8 semaines', 'Échec : fibroscopie.', { key: 'suivi' });
    },
  });

  /* ================== FATIGUE ================== */
  C.addSituation({
    id: 'fatigue', label: 'Fatigue, asthénie', lib: R + 'anemie',
    match: [/fatigue/, /asthenie/, /epuise/, /fatigu/, /coup de barre/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Début, retentissement, sommeil, humeur, alcool, médicaments, régime', 'Dépression et anxiété (PHQ-4), apnées du sommeil (ronflements, somnolence), troubles du sommeil, surcharge professionnelle, grossesse. Signes d’alerte : amaigrissement, fièvre, sueurs nocturnes, saignement.', { key: 'q' });
      K.step('examen', 'Examen complet et constantes', 'Pâleur, adénopathies, thyroïde, cœur, poumons, abdomen, poids.', { key: 'exam' });
      const specs = [['hb', 'NFS', 'NFS'], ['ferr', 'Ferritine', 'Ferritine'], ['tsh', 'TSH', 'TSH'], ['glyc', 'Glycémie à jeun', 'Glycémie à jeun'], ['k', 'Ionogramme, calcémie', 'Ionogramme sanguin et calcémie'], ['alat', 'Bilan hépatique', 'ALAT, ASAT, GGT'], ['crp', 'CRP', 'CRP']];
      const todo = [], done = [];
      specs.forEach(function (s) { const r = ctx.bio(s[0]); if (r && r.months != null && r.months < 3) done.push(s[1]); else todo.push(s[2]); });
      if (ctx.egfr && ctx.egfr.months < 3) done.push('créatinine'); else todo.push('Créatinine et DFG');
      if (todo.length) K.step('examens', 'Bilan d’orientation : ' + todo.join(', '), (done.length ? 'Déjà faits depuis moins de 3 mois : ' + done.join(', ') + '. ' : '') + 'Orientation selon les résultats : anémie, hypothyroïdie, diabète, insuffisance rénale ou hépatique.', { key: 'bilan', exam: todo });
      else K.step('examens', 'Bilan d’orientation déjà fait', done.join(', ') + ' datent de moins de 3 mois.', { key: 'bilan-ok', skipped: true });
      const bz = ctx.takes('benzodiazepine') || ctx.takes('bbloquant') || ctx.takes('antiepileptique') || ctx.takes('anticholinergique');
      if (bz) K.step('traitement', 'Médicaments pouvant fatiguer', [ctx.drugName('benzodiazepine'), ctx.drugName('bbloquant'), ctx.drugName('antiepileptique'), ctx.drugName('anticholinergique')].filter(Boolean).join(', ') + ' : réévaluer.', { key: 'medic' });
      K.step('suivi', 'Reconsulter avec les résultats', 'Fatigue inexpliquée persistante après bilan normal : dépression, apnées du sommeil, hygiène de vie.', { key: 'suivi' });
    },
  });

  /* ================== VERTIGES, MALAISE ================== */
  C.addSituation({
    id: 'vertiges', label: 'Vertiges, malaise', lib: R + 'vertiges-positionnels-vppb',
    match: [/vertige/, /etourdissement/, /malaise/, /tete qui tourne/, /instabilite/],
    run: function (ctx, K) {
      K.step('interrogatoire', 'Signes d’alerte avant tout : ne pas manquer l’AVC', 'Déficit neurologique, troubles de la parole ou de la vue, céphalée inhabituelle, diplopie, dysarthrie, ataxie, début brutal chez un patient à risque vasculaire, surdité brutale, vertige prolongé de plus d’un mois.', { key: 'alerte' });
      const rf = [];
      if (ctx.has('hta')) rf.push('HTA'); if (ctx.has('dt2') || ctx.has('dt1')) rf.push('diabète'); if (ctx.has('fa')) rf.push('fibrillation atriale'); if (ctx.has('avc')) rf.push('AVC'); if (ctx.smoker) rf.push('tabac'); if (ctx.has('dyslipidemie')) rf.push('dyslipidémie');
      if (rf.length >= 2 || ctx.has('fa') || ctx.has('avc')) K.alert('warning', 'Terrain vasculaire : ' + rf.join(', '), 'Vertige avec signes centraux ou début brutal : appeler le SAMU, ne pas conclure à un vertige bénin.', { key: 'terrain-avc', because: 'dossier du patient' });
      K.step('interrogatoire', 'Type de vertige', 'Rotatoire, déclenché par un changement de position de la tête (VPPB), accès avec acouphènes et surdité (Ménière), malaise avec chute de tension à l’orthostatisme, syncope, palpitations.', { key: 'type' });
      K.step('examen', 'PA couché puis debout à 1 et 3 minutes', 'Recherche d’une hypotension orthostatique, surtout sous antihypertenseurs, diurétiques, alpha-bloquants, psychotropes ou en cas de diabète.', { key: 'orthostatisme' });
      const hypo = [];
      ['iec', 'ara2', 'thiazidique', 'diuretique-anse', 'bbloquant', 'icalcique', 'alphabloquant', 'nitre', 'benzodiazepine', 'isrs', 'antipsychotique', 'ipde5'].forEach(function (c) { if (ctx.takes(c)) hypo.push(ctx.drugName(c)); });
      if (hypo.length) K.alert('info', 'Médicaments pouvant provoquer des vertiges ou une hypotension', hypo.join(', ') + '.', { key: 'medic', because: 'traitements du dossier' });
      K.step('examen', 'Examen neurologique et manœuvre de Dix-Hallpike', 'Nystagmus, signes cérébelleux, déficit. Vertige positionnel déclenché par la manœuvre : VPPB.', { key: 'dixhallpike' });
      bioStep(ctx, K, { code: 'glyc', months: 3, label: 'Glycémie (capillaire en consultation)', exam: 'Glycémie à jeun' });
      bioStep(ctx, K, { code: 'k', months: 3, label: 'Ionogramme sanguin', exam: 'Ionogramme sanguin' });
      K.step('examens', 'ECG', 'Malaise ou syncope : ECG systématique.', { key: 'ecg', exam: ['ECG'] });
      K.step('traitement', 'VPPB : attentisme, précautions, manœuvres de repositionnement', 'Le plus souvent résolutif dans la semaine ou le mois. Manœuvres par kinésithérapeute ou ORL si invalidant ou risque de chute.', { key: 'vppb' });
      K.step('suivi', 'Réévaluation à 1 mois', 'Bilan ORL au premier épisode de vertige positionnel, aux signes atypiques ou à la fragilité.', { key: 'suivi' });
    },
  });

  return C;
});
