/*
 * Fiches de la bibliothèque transformées en conduites à tenir : urologie, andrologie, pneumologie (toux).
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesUro) return C;
  C._fichesUro = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const dfg = function (c) { return c.egfr ? c.egfr.value : null; };

  /* ================== HBP ================== */
  C.fiche({
    id: 'hbp', label: 'Troubles urinaires de l\'homme, prostate', lib: R + 'hypertrophie-benigne-prostate',
    match: [/hbp/, /hypertrophie (benigne )?(de la )?prostate/, /adenome (de la )?prostate/, /dysurie/, /pollakiurie/, /nycturie/, /jet faible/, /prostate/, /troubles? mictionnels?/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.male && (c.takes('anticholinergique') || c.takes('antipsychotique') || c.takes('antidepresseur-autre')); }, title: 'Médicament favorisant les troubles urinaires', text: 'Anticholinergiques, neuroleptiques et certains antidépresseurs favorisent la rétention : réévaluer.', key: 'iatro' },
      { sev: 'info', when: function (c) { return c.male && (c.takes('diuretique-anse') || c.takes('thiazidique')); }, title: 'Diurétique et nycturie', text: 'Décaler la prise de diurétique le matin.', key: 'diur' },
      { sev: 'danger', when: function (c) { return c.male && mt(c, /retention|impossible d.?uriner|globe vesical|hematurie/); }, title: 'Rétention ou hématurie', text: 'Rétention aiguë d\'urines : sondage urgent. Hématurie : bilan urologique.', key: 'retention' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Score IPSS et toucher rectal', key: 'ipss', text: 'Symptômes du bas appareil urinaire (IPSS), toucher rectal obligatoire, libido, dysfonction érectile et de l\'éjaculation. Agenda mictionnel sur 3 jours si nycturie ; rechercher des apnées du sommeil.' },
      { phase: 'examens', title: 'Bilan', key: 'bilan', text: 'Bandelette urinaire, créatininémie, PSA après information. Échographie si complication.', exam: ['Bandelette urinaire', 'Créatininémie', 'PSA (après information du patient)'] },
      { phase: 'conseils', title: 'Mesures hygiéno-diététiques', key: 'hyg', text: 'Réduire les boissons après 18 heures, alcool et café, traiter la constipation, arrêter les médicaments favorisants, drainage urétral en fin de miction.' },
      { phase: 'traitement', title: 'Selon la gêne', key: 'ttt', text: 'IPSS ≤ 7-8 : abstention surveillance. Symptômes gênants : alpha-bloquant. Prostate > 40 mL : ajouter un inhibiteur de la 5-alpha-réductase (dutastéride). Première réévaluation à 6 mois.' },
    ],
    rx: [
      { when: function (c) { return c.male && c.years >= 40 && !c.takes('alphabloquant') && mt(c, /hbp|hypertrophie|adenome|dysurie|pollakiurie|nycturie|jet faible|mictionnel/) && !mt(c, /retention|hematurie/); },
        label: 'Alfuzosine LP 10 mg', sub: 'alfuzosine', strength: '10 mg', posoInput: '1 cp le soir après le dîner', text: '1 comprimé le soir après le dîner, au long cours',
        note: function (c) { return 'Si symptômes gênants (IPSS > 8) après toucher rectal. Hypotension orthostatique possible' + (c.senior ? ' (sujet âgé : débuter prudemment, risque de chute)' : '') + (c.takes('ipde5') ? '. Association avec un IPDE5 : risque d\'hypotension' : '') + '. Contre-indiqué en cas d\'hypotension orthostatique ou d\'insuffisance hépatique ou rénale sévère.'; } },
    ],
  });

  /* ================== DYSFONCTION ÉRECTILE ================== */
  C.fiche({
    id: 'dysfonction-erectile', label: 'Dysfonction érectile', lib: R + 'dysfonction-erectile',
    match: [/dysfonction erectile/, /impuissance/, /trouble de l.?erection/, /panne/, /erection/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.male && c.takes('nitre'); }, title: 'IPDE5 contre-indiqués avec les dérivés nitrés', text: 'Association formellement contre-indiquée (hypotension sévère) : ne pas prescrire de tadalafil ou sildénafil.', key: 'nitre' },
      { sev: 'info', when: function (c) { return c.male && (c.has('dt1') || c.has('dt2')); }, title: 'Diabète et dysfonction érectile', text: 'Dysfonction érectile du diabétique : marqueur de maladie endothéliale, rechercher les autres complications et le risque coronarien.', key: 'dt' },
      { sev: 'info', when: function (c) { return c.male && (c.takes('bbloquant') || c.takes('thiazidique') || c.takes('isrs') || c.takes('antipsychotique') || c.takes('antiepileptique')); }, title: 'Traitement pouvant favoriser la dysfonction érectile', text: 'Bêtabloquant, thiazidique, antidépresseur, antipsychotique, antiépileptique : étudier la chronologie et adapter si possible.', key: 'iatro' },
      { sev: 'warning', when: function (c) { return c.male && c.takes('ipde5') && c.takes('alphabloquant'); }, title: 'IPDE5 et alpha-bloquant', text: 'Risque d\'hypotension orthostatique : doses minimales et prises espacées.', key: 'alpha' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Contexte et facteurs', key: 'q', text: 'Début brutal ou progressif, érections nocturnes, libido, stress, couple. Facteurs : tabac, alcool, médicaments, diabète, hypertension, dyslipidémie, dépression. Examen clinique et pression artérielle.' },
      { phase: 'examens', title: 'Bilan', key: 'bilan', text: 'Glycémie, bilan lipidique ; testostérone matinale si baisse de la libido ou signes d\'hypogonadisme. Risque cardiovasculaire à évaluer avant le traitement (effort sexuel).', exam: ['Glycémie à jeun', 'Bilan lipidique'] },
      { phase: 'traitement', title: 'Inhibiteur de la phosphodiestérase 5', key: 'ttt', text: function (c) { return c.takes('nitre') ? 'Contre-indiqué (dérivé nitré).' : 'Tadalafil 10 mg à la demande (maximum 1 par jour), 20 mg au maximum, ou 5 mg par jour en continu. Contre-indiqué avec nitrés et dans les 6 mois après un infarctus ou un AVC' + (dfg(c) != null && dfg(c) < 30 ? '. DFG < 30 : dose maximale 10 mg' : '') + '.'; } },
    ],
    rx: [
      { when: function (c) { return c.male && c.adult && !c.takes('nitre') && !c.takes('ipde5') && mt(c, /dysfonction erectile|impuissance|erection|panne/) && !(c.sbp && c.sbp < 90); },
        label: 'Tadalafil 10 mg', sub: 'tadalafil', strength: '10 mg', posoInput: '1 cp à la demande, 1 par jour au maximum', text: '1 comprimé à la demande, 30 minutes avant le rapport, maximum 1 par jour (20 mg au maximum, ou 5 mg par jour en continu)',
        note: function (c) { return 'Contre-indiqué avec les dérivés nitrés' + (c.has('coronaropathie') ? '. Coronaropathie : état stable exigé, avis cardiologique si doute' : '') + (c.takes('alphabloquant') ? '. Alpha-bloquant associé : risque d\'hypotension, dose minimale' : '') + (c.senior ? '. Sujet âgé : 5 mg possible pour débuter' : '') + '.'; } },
    ],
  });

  /* ================== INFECTION URINAIRE DE L'HOMME ================== */
  C.fiche({
    id: 'infection-urinaire-homme', label: 'Infection urinaire de l\'homme, prostatite', lib: R + 'infection-urinaire-homme',
    match: [/prostatite/, /(^| )cystite/, /infection urinaire/, /brulures? mictionnelles?/, /pyelonephrite/],
    when: function (c) { return c.male; },
    alerts: [
      { sev: 'info', when: function (c) { return c.male; }, title: 'Bandelette urinaire non utilisée chez l\'homme', text: 'ECBU systématique ; échographie des voies urinaires au premier épisode.', key: 'ecbu' },
      { sev: 'warning', when: function (c) { return c.male && c.years >= 60 && dfg(c) != null && dfg(c) < 30; }, title: 'Adapter les antibiotiques à la fonction rénale', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : adapter fosfomycine, quinolones, cotrimoxazole et nitrofurantoïne (contre-indiquée si DFG < 45).'; }, key: 'dfg' },
    ],
    steps: [
      { phase: 'examens', title: 'ECBU et créatinine', key: 'ecbu', text: 'ECBU toujours. Créatininémie en cas de maladie rénale, déshydratation ou traitement à risque (IEC, diurétique, AINS). Échographie des voies urinaires au premier épisode.', exam: ['ECBU', 'Créatininémie', 'Échographie des voies urinaires'] },
      { phase: 'traitement', title: 'Selon la gravité', key: 'ttt', text: 'Cystite (non fébrile) : traitement guidé par l\'ECBU, 7 jours au total. Infection fébrile (prostatite) : ceftriaxone 1 g IM par jour ou fluoroquinolone, puis relais selon l\'antibiogramme, 14 jours au total. Réévaluation à 48-72 heures.' },
    ],
    rx: [
      { when: function (c) { return c.male && c.adult && !mt(c, /fievre|frissons|prostatite|pyelo/) && (dfg(c) == null || dfg(c) >= 30) && !c.takes('antibiotique'); },
        label: 'Fosfomycine-trométamol 3 g', sub: 'fosfomycine', strength: '3 g', posoInput: '1 sachet à J1, J3 et J5', text: '1 sachet à J1, J3 et J5, à jeun',
        note: 'Cystite de l\'homme en probabiliste, en attendant l\'ECBU. Poursuivre si le germe est sensible (7 jours au total, sauf fosfomycine en 3 doses). Alternative : pivmécillinam 400 mg 2 fois par jour.' },
      { when: function (c) { return c.male && c.adult && mt(c, /fievre|frissons|prostatite|pyelo/) && c.allergic(/ceftriaxone|cephalosporine|cefotaxime/).length === 0; },
        label: 'Ceftriaxone 1 g IM', sub: 'ceftriaxone', strength: '1 g', posoInput: '1 injection IM par jour', text: '1 g en intramusculaire par jour, relais selon l\'antibiogramme (14 jours au total)',
        note: function (c) { return 'Infection urinaire fébrile de l\'homme (prostatite). Réévaluation à 48-72 heures.' + (c.takes('avk') ? ' Sous AVK : surveiller l\'INR.' : ''); } },
      { when: function (c) { return c.male && c.adult && mt(c, /fievre|frissons|prostatite|pyelo/) && c.allergic(/ceftriaxone|cephalosporine|cefotaxime/).length > 0; },
        label: 'Ciprofloxacine 500 mg', sub: 'ciprofloxacine', strength: '500 mg', posoInput: '1 cp x 2/j pendant 14 jours', text: '1 comprimé 2 fois par jour, durée 14 jours au total',
        note: 'Allergie aux céphalosporines : fluoroquinolone (risque de tendinopathie, surtout chez le sujet âgé ou sous corticoïde ; éviter si fluoroquinolone dans les 6 mois).' },
    ],
  });

  /* ================== TOUX CHRONIQUE ================== */
  C.fiche({
    id: 'toux-chronique', label: 'Toux chronique de l\'adulte', lib: R + 'toux-chronique',
    match: [/toux chronique/, /toux (depuis|persistante)/, /toux (de )?plus de 3 semaines/, /toux seche prolongee/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('iec'); }, title: 'IEC et toux', text: 'Les IEC provoquent une toux sèche : test d\'éviction et relais par un sartan.', key: 'iec' },
      { sev: 'danger', when: function (c) { return c.adult && mt(c, /hemoptysie|crachats? de sang|amaigrissement|dyspnee/) || c.adult && c.smoker && c.years >= 50; }, title: 'Signe d\'alerte devant une toux chronique', text: 'Hémoptysie, amaigrissement, dyspnée, fumeur de plus de 50 ans : radiographie thoracique et avis pneumologique sans attendre.', key: 'alerte' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Médicament et coqueluche', key: 'q', text: 'Médicament imputable (IEC), suspicion de coqueluche (PCR), signes de gravité.' },
      { phase: 'examens', title: 'Radiographie thoracique', key: 'rx', text: 'Normale sans orientation : traitement séquentiel d\'épreuve.', exam: ['Radiographie thoracique'] },
      { phase: 'traitement', title: 'Traitement d\'épreuve séquentiel', key: 'seq', text: 'Rhinorrhée postérieure (corticoïde nasal 3 mois), puis EFR (asthme à toux), puis reflux (IPP), puis avis ORL, pneumologue ou gastro-entérologue, puis antitussif ou avis psychiatrique. Pas de corticoïdes oraux. Ancien fumeur : avis ORL et pneumologue.' },
    ],
  });

  return C;
});
