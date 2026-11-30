/*
 * Scores cliniques interactifs, préremplis à partir du dossier quand c'est possible (âge, sexe, antécédents, biologie, constantes).
 * Formules publiées ; interprétation indicative, hors fiche, à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.addScore || C._scoreDefs) return C;
  C._scoreDefs = true;
  const YN = [[0, 'non'], [1, 'oui']];
  const F4 = [[0, 'jamais'], [1, 'plusieurs jours'], [2, 'plus de la moitié des jours'], [3, 'presque tous les jours']];
  const yn = function (id, label, pre, pts) { return { id: id, label: label, choices: pts ? [[0, 'non'], [pts, 'oui']] : YN, pre: pre }; };
  const b = function (v) { return v === undefined ? undefined : (v ? 1 : 0); };

  /* Résultat d'un score à partir des valeurs saisies : { total, text, sev } */
  const RES = {};
  C.scoreResult = function (id, values, info) {
    const d = C.scoreDef(id);
    const total = d.items.reduce(function (s, it) { const v = Number(values[it.id]); return s + (isNaN(v) ? 0 : v); }, 0);
    const answered = d.items.filter(function (it) { return values[it.id] !== undefined && values[it.id] !== null && values[it.id] !== ''; }).length;
    const r = d.interpret(total, info || {}, values) || {};
    return { total: total, answered: answered, count: d.items.length, text: r.text || '', sev: r.sev || 'info' };
  };

  function def(o) {
    C.addScore({
      id: o.id, items: o.items, interpret: o.interpret,
      build: function (ctx, m) {
        if (!o.match(ctx, m)) return null;
        return {
          id: o.id, label: o.label, lib: o.lib || null, libLabel: o.libLabel || null, note: o.note || '',
          info: { years: ctx.years, sex: ctx.sex },
          items: o.items.map(function (it) {
            const pre = it.pre ? it.pre(ctx) : undefined;
            return { id: it.id, label: it.label, choices: it.choices, value: pre === undefined || pre === null ? null : pre, fromRecord: pre !== undefined && pre !== null };
          }),
        };
      },
    });
  }
  const R = 'recommandations/';
  const mt = function (re) { return function (c, m) { return re.test(m || ''); }; };

  def({ id: 'centor', label: 'Score de McIsaac (Centor modifié) : angine', lib: R + 'angine', libLabel: 'Angine', match: mt(/angine|mal de gorge|pharyngite|odynophagie|amygdal/),
    items: [yn('fievre', 'Température > 38 °C'), yn('toux', 'Absence de toux'), yn('adeno', 'Adénopathies cervicales antérieures douloureuses'), yn('exsudat', 'Atteinte amygdalienne (érythème ou exsudat)'),
      { id: 'age', label: 'Âge', choices: [[1, '3 à 14 ans'], [0, '15 à 44 ans'], [-1, '45 ans ou plus']], pre: function (c) { return c.years == null ? undefined : (c.years >= 45 ? -1 : c.years >= 15 ? 0 : c.years >= 3 ? 1 : undefined); } }],
    interpret: function (t) { return t <= 1 ? { text: 'Risque faible d\'angine à streptocoque A : pas de test, pas d\'antibiotique.', sev: 'info' } : { text: 'Test rapide d\'orientation diagnostique (TROD) : antibiotique seulement s\'il est positif.', sev: 'warning' }; } });

  def({ id: 'curb65', label: 'CURB-65 : gravité d\'une pneumonie', lib: R + 'pneumonie', libLabel: 'Pneumonie', match: mt(/pneumonie|pneumopathie/),
    items: [yn('conf', 'Confusion récente'),
      yn('uree', 'Urée > 7 mmol/L (0,42 g/L)', function (c) { const u = c.bio('uree'); return u && u.value != null && u.months <= 1 ? (u.value > 0.42 ? 1 : 0) : undefined; }),
      yn('fr', 'Fréquence respiratoire ≥ 30/min'),
      yn('ta', 'Pression systolique < 90 ou diastolique ≤ 60 mmHg', function (c) { return c.sbp && c.sbp.date === c.today ? b(c.sbp.value < 90 || (c.dbp && c.dbp.value <= 60)) : undefined; }),
      yn('age', 'Âge ≥ 65 ans', function (c) { return c.years == null ? undefined : b(c.years >= 65); })],
    interpret: function (t) { return t <= 1 ? { text: 'Faible risque : traitement ambulatoire possible si le terrain le permet.', sev: 'info' } : t === 2 ? { text: 'Risque intermédiaire : hospitalisation à discuter.', sev: 'warning' } : { text: 'Pneumonie sévère : hospitalisation' + (t >= 4 ? ', soins intensifs à discuter' : '') + '.', sev: 'danger' }; } });

  def({ id: 'wells-tvp', label: 'Score de Wells : thrombose veineuse profonde', lib: R + 'thrombose-veineuse-profonde', libLabel: 'Thrombose veineuse profonde', match: mt(/thrombose|phlebite|mollet|jambe.*(gonfl|douloureu|oedeme)|oedeme.*(jambe|mollet)/),
    items: [yn('cancer', 'Cancer actif', function (c) { return b(c.has('cancer')); }), yn('paralysie', 'Paralysie ou immobilisation plâtrée récente'), yn('alit', 'Alitement > 3 jours ou chirurgie majeure < 12 semaines'), yn('palp', 'Douleur localisée sur le trajet veineux'),
      yn('jambe', 'Œdème de toute la jambe'), yn('mollet', 'Mollet > 3 cm plus gros que l\'autre'), yn('godet', 'Œdème prenant le godet (jambe symptomatique)'), yn('colla', 'Circulation collatérale superficielle'),
      yn('atcd', 'Antécédent de thrombose veineuse', function (c) { return b(c.hadPast('thrombose') || c.has('thrombose')); }), { id: 'alt', label: 'Diagnostic alternatif au moins aussi probable', choices: [[0, 'non'], [-2, 'oui']] }],
    interpret: function (t) { return t >= 3 ? { text: 'Probabilité forte : écho-Doppler veineux en urgence sans attendre les D-dimères.', sev: 'danger' } : t >= 1 ? { text: 'Probabilité intermédiaire : D-dimères puis écho-Doppler si positifs.', sev: 'warning' } : { text: 'Probabilité faible : D-dimères, thrombose exclue si négatifs.', sev: 'info' }; } });

  def({ id: 'wells-ep', label: 'Score de Wells : embolie pulmonaire', lib: R + 'embolie-pulmonaire', libLabel: 'Embolie pulmonaire', match: mt(/embolie pulmonaire|dyspnee|douleur thoracique|hemoptysie|essouffl/),
    items: [{ id: 'tvp', label: 'Signes cliniques de thrombose veineuse profonde', choices: [[0, 'non'], [3, 'oui']] }, { id: 'ep', label: 'Embolie pulmonaire : diagnostic le plus probable', choices: [[0, 'non'], [3, 'oui']] },
      { id: 'fc', label: 'Fréquence cardiaque > 100/min', choices: [[0, 'non'], [1.5, 'oui']] }, { id: 'immo', label: 'Immobilisation ≥ 3 jours ou chirurgie < 4 semaines', choices: [[0, 'non'], [1.5, 'oui']] },
      { id: 'atcd', label: 'Antécédent de thrombose veineuse ou d\'embolie', choices: [[0, 'non'], [1.5, 'oui']], pre: function (c) { return (c.hadPast('thrombose') || c.has('thrombose')) ? 1.5 : 0; } },
      { id: 'hemo', label: 'Hémoptysie', choices: [[0, 'non'], [1, 'oui']] }, { id: 'cancer', label: 'Cancer actif', choices: [[0, 'non'], [1, 'oui']], pre: function (c) { return c.has('cancer') ? 1 : 0; } }],
    interpret: function (t) { return t > 6 ? { text: 'Probabilité forte : angioscanner thoracique en urgence.', sev: 'danger' } : t >= 2 ? { text: 'Probabilité intermédiaire : D-dimères (seuil ajusté à l\'âge après 50 ans) puis angioscanner si positifs.', sev: 'warning' } : { text: 'Probabilité faible : règle PERC ou D-dimères.', sev: 'info' }; } });

  def({ id: 'phq9', label: 'PHQ-9 : dépression', lib: R + 'depression', libLabel: 'Dépression', match: mt(/depress|humeur|tristesse|idees noires|moral|anhedonie|triste|suicid/),
    items: ['Peu d\'intérêt ou de plaisir à faire les choses', 'Sentiment de tristesse, de déprime ou de désespoir', 'Troubles du sommeil (endormissement, réveils, ou sommeil excessif)', 'Fatigue ou manque d\'énergie', 'Perte d\'appétit ou excès alimentaire', 'Mauvaise opinion de soi, sentiment d\'échec ou de culpabilité', 'Difficulté à se concentrer', 'Lenteur ou agitation inhabituelles', 'Pensées de mort ou idées de se faire du mal'].map(function (l, i) { return { id: 'q' + (i + 1), label: l + ' (2 dernières semaines)', choices: F4 }; }),
    interpret: function (t, i, v) { const s = t < 5 ? 'minimal' : t < 10 ? 'léger' : t < 15 ? 'modéré' : t < 20 ? 'modérément sévère' : 'sévère'; return { text: 'Épisode dépressif ' + s + '.' + (Number(v.q9) > 0 ? ' Pensées de mort ou d\'autolyse : évaluer le risque suicidaire immédiatement (plan, moyens, antécédents) et sécuriser.' : '') + (t >= 10 ? ' Traitement à discuter (psychothérapie, antidépresseur).' : ''), sev: (Number(v.q9) > 0 || t >= 15) ? 'danger' : t >= 10 ? 'warning' : 'info' }; } });

  def({ id: 'gad7', label: 'GAD-7 : anxiété généralisée', lib: R + 'anxiete-generalisee', libLabel: 'Anxiété', match: mt(/anxi|angoisse|stress|inquiet|panique|nerveux/),
    items: ['Sentiment de nervosité, d\'anxiété ou de tension', 'Incapacité d\'arrêter ou de contrôler ses inquiétudes', 'Inquiétudes excessives à propos de tout et de rien', 'Difficulté à se détendre', 'Agitation, difficulté à tenir en place', 'Irritabilité ou énervement facile', 'Peur que quelque chose de terrible arrive'].map(function (l, i) { return { id: 'q' + (i + 1), label: l + ' (2 dernières semaines)', choices: F4 }; }),
    interpret: function (t) { return t < 5 ? { text: 'Anxiété minimale.', sev: 'info' } : t < 10 ? { text: 'Anxiété légère : conseils, hygiène de vie, psychothérapie.', sev: 'info' } : t < 15 ? { text: 'Anxiété modérée : prise en charge spécialisée ou psychothérapie à discuter.', sev: 'warning' } : { text: 'Anxiété sévère : traitement et avis spécialisé.', sev: 'warning' }; } });

  def({ id: 'auditc', label: 'AUDIT-C : consommation d\'alcool', lib: R + 'alcool', libLabel: 'Alcool', match: mt(/alcool|ethyl|boit |boisson|sevrage alcool/),
    items: [{ id: 'freq', label: 'Fréquence de consommation', choices: [[0, 'jamais'], [1, '1 fois par mois ou moins'], [2, '2 à 4 fois par mois'], [3, '2 à 3 fois par semaine'], [4, '4 fois ou plus par semaine']] },
      { id: 'qte', label: 'Nombre de verres un jour de consommation', choices: [[0, '1 ou 2'], [1, '3 ou 4'], [2, '5 ou 6'], [3, '7 à 9'], [4, '10 ou plus']] },
      { id: 'six', label: 'Six verres ou plus en une occasion', choices: [[0, 'jamais'], [1, 'moins d\'une fois par mois'], [2, 'une fois par mois'], [3, 'une fois par semaine'], [4, 'tous les jours ou presque']] }],
    interpret: function (t, i) { const s = i.sex === 'F' ? 3 : 4; return t >= s ? { text: 'Consommation à risque (seuil ' + s + ' ' + (i.sex === 'F' ? 'chez la femme' : 'chez l\'homme') + ') : intervention brève, évaluation approfondie (AUDIT complet), projet de réduction ou d\'abstinence.', sev: 'warning' } : { text: 'Consommation sous le seuil de repérage.', sev: 'info' }; } });

  def({ id: 'hsi', label: 'Fagerström simplifié (HSI) : dépendance au tabac', lib: R + 'arret-tabac', libLabel: 'Arrêt du tabac', match: mt(/tabac|fumer|cigarette|sevrage tabag|nicotine/),
    items: [{ id: 'delai', label: 'Délai avant la première cigarette après le réveil', choices: [[0, 'plus de 60 minutes'], [1, '31 à 60 minutes'], [2, '6 à 30 minutes'], [3, '5 minutes ou moins']] },
      { id: 'nb', label: 'Cigarettes par jour', choices: [[0, '10 ou moins'], [1, '11 à 20'], [2, '21 à 30'], [3, '31 ou plus']] }],
    interpret: function (t) { return t <= 1 ? { text: 'Dépendance faible ou absente.', sev: 'info' } : t <= 3 ? { text: 'Dépendance modérée : substituts nicotiniques, patch 14 mg si moins de 20 cigarettes par jour.', sev: 'info' } : { text: 'Dépendance forte : patch 21 mg associé à des formes orales, accompagnement spécialisé.', sev: 'warning' }; } });

  def({ id: 'stopbang', label: 'STOP-Bang : apnées du sommeil', lib: R + 'syndrome-apnees-sommeil', libLabel: 'Apnées du sommeil', match: mt(/apnee|ronfl|somnolence|fatigue|sommeil|nuque/),
    items: [yn('s', 'Ronflements importants'), yn('t', 'Fatigue ou somnolence diurne'), yn('o', 'Apnées observées par l\'entourage'), yn('p', 'Hypertension artérielle', function (c) { return b(c.has('hta')); }),
      yn('b', 'IMC > 35 kg/m²', function (c) { return c.bmi == null ? undefined : b(c.bmi > 35); }), yn('a', 'Âge > 50 ans', function (c) { return c.years == null ? undefined : b(c.years > 50); }), yn('n', 'Tour de cou > 40 cm'), yn('g', 'Sexe masculin', function (c) { return c.sex ? b(c.male) : undefined; })],
    interpret: function (t) { return t <= 2 ? { text: 'Risque faible d\'apnées obstructives.', sev: 'info' } : t <= 4 ? { text: 'Risque intermédiaire : polygraphie ventilatoire à discuter.', sev: 'info' } : { text: 'Risque élevé : polygraphie ou polysomnographie, avis spécialisé du sommeil.', sev: 'warning' }; } });

  def({ id: 'cha2ds2', label: 'CHA2DS2-VASc : fibrillation atriale', lib: R + 'fibrillation-atriale', libLabel: 'Fibrillation atriale', match: function (c, m) { return c.has('fa') || /fibrillation|acfa|palpitation|flutter/.test(m || ''); },
    items: [yn('ic', 'Insuffisance cardiaque', function (c) { return b(c.has('ic')); }), yn('hta', 'Hypertension', function (c) { return b(c.has('hta')); }), { id: 'age', label: 'Âge', choices: [[0, 'moins de 65 ans'], [1, '65 à 74 ans'], [2, '75 ans ou plus']], pre: function (c) { return c.years == null ? undefined : (c.years >= 75 ? 2 : c.years >= 65 ? 1 : 0); } },
      yn('dt', 'Diabète', function (c) { return b(c.has('dt1') || c.has('dt2')); }), { id: 'avc', label: 'AVC, AIT ou embolie systémique', choices: [[0, 'non'], [2, 'oui']], pre: function (c) { return c.has('avc') ? 2 : 0; } },
      yn('vasc', 'Maladie vasculaire (infarctus, artériopathie)', function (c) { return b(c.has('coronaropathie') || c.has('aomi')); }), yn('sexe', 'Sexe féminin', function (c) { return c.sex ? b(c.female) : undefined; })],
    interpret: function (t, i) { const th = i.sex === 'F' ? 3 : 2; return t >= th ? { text: 'Anticoagulation orale recommandée (seuil ' + th + ' chez ' + (i.sex === 'F' ? 'la femme' : 'l\'homme') + ').', sev: 'warning' } : t === th - 1 ? { text: 'Anticoagulation à envisager.', sev: 'info' } : { text: 'Pas d\'anticoagulation systématique.', sev: 'info' }; } });
  def({ id: 'hasbled', label: 'HAS-BLED : risque hémorragique sous anticoagulant', lib: R + 'fibrillation-atriale', libLabel: 'Fibrillation atriale', match: function (c, m) { return c.has('fa') || /fibrillation|acfa|anticoagul|avk|apixaban|rivaroxaban|saignement|hemorrag/.test(m || ''); },
    items: [yn('hta', 'Hypertension non contrôlée (PAS > 160)', function (c) { return c.sbp == null ? undefined : (c.sbp > 160 ? 1 : 0); }),
      yn('renal', 'Atteinte rénale (créatinine > 200 µmol/L ou dialyse)', function (c) { const e = c.egfr; return e == null ? undefined : (e < 15 ? 1 : 0); }),
      yn('hepat', 'Atteinte hépatique (cirrhose ou bilirubine > 2 N)', function (c) { return c.has('cirrhose') ? 1 : undefined; }),
      yn('avc', 'Antécédent d\'AVC', function (c) { return b(c.has('avc')); }),
      yn('sang', 'Antécédent de saignement ou prédisposition (anémie)'),
      yn('inr', 'INR labile (si AVK)'),
      yn('age', 'Âge > 65 ans', function (c) { return c.years == null ? undefined : (c.years > 65 ? 1 : 0); }),
      yn('ains', 'Antiplaquettaire ou AINS', function (c) { return b(c.takes('ains') || c.takes('aspirine') || c.takes('clopidogrel')); }),
      yn('alcool', 'Alcool (≥ 8 verres par semaine)', function (c) { return b(c.has('ethylisme')); })],
    interpret: function (t) { return t >= 3 ? { text: 'Risque hémorragique élevé : corriger les facteurs modifiables (tension, AINS, alcool, INR labile), surveillance rapprochée. Ce n\'est pas en soi une contre-indication à l\'anticoagulation. Hors fiche, à valider.', sev: 'warning' } : { text: 'Risque hémorragique faible à modéré. Hors fiche, à valider.', sev: 'info' }; } });

  const EP = [[0, 'aucune chance de somnoler'], [1, 'faible chance'], [2, 'chance moyenne'], [3, 'forte chance']];
  def({ id: 'epworth', label: 'Échelle d\'Epworth : somnolence diurne', lib: R + 'syndrome-apnees-sommeil', libLabel: 'Apnées du sommeil', match: mt(/somnolence|apnee|ronfl|fatigue|sommeil|endort/),
    items: ['Assis en lisant', 'Devant la télévision', 'Assis inactif dans un lieu public', 'Passager d\'une voiture pendant une heure', 'Allongé l\'après-midi', 'Assis en parlant à quelqu\'un', 'Assis après un déjeuner sans alcool', 'Dans une voiture arrêtée quelques minutes dans la circulation'].map(function (l, i) { return { id: 'q' + (i + 1), label: l, choices: EP }; }),
    interpret: function (t) { return t > 10 ? { text: 'Somnolence diurne excessive (> 10) : chercher apnées du sommeil, dette de sommeil, médicaments, et prévenir sur la conduite. Hors fiche, à valider.', sev: 'warning' } : { text: 'Pas de somnolence diurne excessive (≤ 10). Hors fiche, à valider.', sev: 'info' }; } });
  def({ id: 'perc', label: 'Règle PERC : exclusion d\'embolie pulmonaire (probabilité clinique faible)', lib: R + 'embolie-pulmonaire', libLabel: 'Embolie pulmonaire', match: mt(/embolie pulmonaire|dyspnee|douleur thoracique|hemoptysie|essouffl/),
    items: [yn('age', 'Âge ≥ 50 ans', function (c) { return c.years == null ? undefined : (c.years >= 50 ? 1 : 0); }), yn('fc', 'Fréquence cardiaque ≥ 100/min'), yn('sat', 'Saturation en O2 < 95 % en air ambiant'),
      yn('jambe', 'Gonflement unilatéral d\'une jambe'), yn('hemo', 'Hémoptysie'), yn('chir', 'Chirurgie ou traumatisme récent (< 4 semaines)'),
      yn('atcd', 'Antécédent de thrombose veineuse ou d\'embolie', function (c) { return b(c.hadPast('thrombose') || c.has('thrombose')); }), yn('horm', 'Œstrogènes (contraception, traitement hormonal)')],
    interpret: function (t) { return t === 0 ? { text: 'PERC négatif (0/8) : si la probabilité clinique est faible, l\'embolie pulmonaire est exclue sans D-dimères. Hors fiche, à valider.', sev: 'info' } : { text: 'PERC positif : la règle ne permet pas d\'exclure l\'embolie, poursuivre par le score de Wells et les D-dimères. Hors fiche, à valider.', sev: 'warning' }; } });

  def({ id: 'gds4', label: 'GDS-4 : dépistage de la dépression du sujet âgé', lib: R + 'depression', libLabel: 'Dépression', match: function (c, m) { return (c.years != null && c.years >= 65) && /moral|humeur|triste|depress|isolement|perte d'interet|anhedonie/.test(m || ''); },
    items: [{ id: 'q1', label: 'Êtes-vous satisfait(e) de votre vie ?', choices: [[0, 'oui'], [1, 'non']] }, { id: 'q2', label: 'Vous ennuyez-vous souvent ?', choices: [[0, 'non'], [1, 'oui']] },
      { id: 'q3', label: 'Vous sentez-vous souvent désemparé(e) ?', choices: [[0, 'non'], [1, 'oui']] }, { id: 'q4', label: 'Préférez-vous rester chez vous plutôt que de sortir ?', choices: [[0, 'non'], [1, 'oui']] }],
    interpret: function (t) { return t >= 1 ? { text: 'Dépistage positif (≥ 1) : poursuivre par la GDS-15 ou un entretien structuré, rechercher des idées suicidaires. Hors fiche, à valider.', sev: 'warning' } : { text: 'Dépistage négatif. Hors fiche, à valider.', sev: 'info' }; } });

  def({ id: 'mnasf', label: 'MNA-SF : dépistage de la dénutrition du sujet âgé', lib: R + 'denutrition', libLabel: 'Dénutrition', match: function (c, m) { return (c.years != null && c.years >= 65) && /denutrition|amaigr|perte de poids|appetit|poids|asthenie|chute/.test(m || ''); },
    items: [{ id: 'a', label: 'Perte d\'appétit (3 derniers mois)', choices: [[0, 'sévère'], [1, 'modérée'], [2, 'pas de perte']] }, { id: 'b', label: 'Perte de poids (3 derniers mois)', choices: [[0, '> 3 kg'], [1, 'ne sait pas'], [2, '1 à 3 kg'], [3, 'aucune']] },
      { id: 'c', label: 'Mobilité', choices: [[0, 'lit ou fauteuil'], [1, 'autonome à l\'intérieur'], [2, 'sort du domicile']] }, { id: 'd', label: 'Maladie aiguë ou stress psychologique (3 derniers mois)', choices: [[0, 'oui'], [2, 'non']] },
      { id: 'e', label: 'Problèmes neuropsychologiques', choices: [[0, 'démence ou dépression sévère'], [1, 'démence légère'], [2, 'aucun']] },
      { id: 'f', label: 'IMC (kg/m²)', choices: [[0, '< 19'], [1, '19 à < 21'], [2, '21 à < 23'], [3, '≥ 23']], pre: function (c) { return c.bmi == null ? undefined : (c.bmi < 19 ? 0 : c.bmi < 21 ? 1 : c.bmi < 23 ? 2 : 3); } }],
    interpret: function (t) { return t <= 7 ? { text: 'Dénutrition probable (0 à 7) : confirmer par les critères HAS (perte de poids, IMC, albuminémie), prise en charge nutritionnelle. Hors fiche, à valider.', sev: 'danger' } : t <= 11 ? { text: 'Risque de dénutrition (8 à 11) : surveillance et conseils nutritionnels. Hors fiche, à valider.', sev: 'warning' } : { text: 'État nutritionnel normal (12 à 14). Hors fiche, à valider.', sev: 'info' }; } });

  const IP = [[0, 'jamais'], [1, 'moins d\'une fois sur cinq'], [2, 'moins d\'une fois sur deux'], [3, 'environ une fois sur deux'], [4, 'plus d\'une fois sur deux'], [5, 'presque toujours']];
  def({ id: 'ipss', label: 'IPSS : symptômes urinaires de l\'homme', lib: R + 'hypertrophie-benigne-prostate', libLabel: 'Hypertrophie bénigne de la prostate', match: function (c, m) { return c.male && /prostat|urin|miction|dysurie|pollakiurie|nycturie|jet/.test(m || ''); },
    items: ['Sensation de vidange incomplète', 'Besoin d\'uriner de nouveau en moins de 2 heures', 'Jet urinaire interrompu (intermittent)', 'Difficulté à retarder la miction (urgence)', 'Jet faible', 'Besoin de pousser pour uriner'].map(function (l, i) { return { id: 'q' + (i + 1), label: l, choices: IP }; })
      .concat([{ id: 'q7', label: 'Réveils nocturnes pour uriner', choices: [[0, 'aucun'], [1, '1 fois'], [2, '2 fois'], [3, '3 fois'], [4, '4 fois'], [5, '5 fois ou plus']] }]),
    interpret: function (t) { return t >= 20 ? { text: 'Symptômes sévères (20 à 35) : avis urologique, bilan et traitement. Hors fiche, à valider.', sev: 'warning' } : t >= 8 ? { text: 'Symptômes modérés (8 à 19) : traitement à discuter (alpha-bloquant). Hors fiche, à valider.', sev: 'info' } : { text: 'Symptômes légers (0 à 7) : surveillance. Hors fiche, à valider.', sev: 'info' }; } });
  return C;
});
