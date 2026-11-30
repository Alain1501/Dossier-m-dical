/*
 * Revue des traitements : médicaments potentiellement inappropriés (type STOPP) et traitements manquants (type START).
 * Règles hors fiche (critères usuels de pharmacologie gériatrique), à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._deprescription) return C;
  C._deprescription = true;
  const H = ' Hors fiche, à valider.';

  C.addRule({
    id: 'revue-traitements', lib: null,
    run: function (c, K) {
      if (!c.adult) return;
      const al = function (sev, title, text, key, because) { K.alert(sev, title, text + H, { key: key, because: because || 'traitements et antécédents du dossier' }); };
      const egfr = c.egfr && c.egfr.months < 12 ? c.egfr.value : null;

      // STOPP
      if ((c.senior || c.has('demence')) && c.takes('anticholinergique')) al('warning', 'Médicament anticholinergique chez le sujet âgé', 'Confusion, rétention urinaire, constipation, chutes, aggravation cognitive : chercher une alternative (oxybutynine, hydroxyzine, antidépresseurs tricycliques, antihistaminiques de première génération).', 'stopp-acl');
      if (c.takes('ains') && (egfr != null && egfr < 60 || c.has('irc'))) al('danger', 'AINS et insuffisance rénale', 'AINS déconseillés si DFG < 60 mL/min : insuffisance rénale aiguë, rétention hydrosodée, hyperkaliémie.' + (egfr != null ? ' DFG ' + Math.round(egfr) + ' mL/min.' : ''), 'stopp-ains-irc');
      if (c.takes('ains') && (c.has('ic') || (c.has('hta') && c.senior))) al('warning', 'AINS et insuffisance cardiaque ou hypertension', 'Décompensation cardiaque, élévation de la pression artérielle et risque cardiovasculaire : éviter, préférer le paracétamol.', 'stopp-ains-ic');
      if (c.years >= 75 && c.takes('ains')) al('info', 'AINS après 75 ans', 'Risque digestif, rénal et cardiovasculaire accru : durée la plus courte, protection gastrique, ne pas associer à un anticoagulant ou un antiagrégant.', 'stopp-ains-75');
      if (c.takes('antipsychotique') && c.has('demence')) al('danger', 'Antipsychotique et démence', 'Surmortalité et AVC : réserver aux symptômes sévères avec danger, durée courte (3 mois), réévaluation et déprescription régulières.', 'stopp-ap-dem');
      if (c.senior && c.takes('opioide') && c.takes('benzodiazepine')) al('danger', 'Opioïde et benzodiazépine chez le sujet âgé', 'Dépression respiratoire, chutes, confusion : revoir la nécessité de l\'un des deux.', 'stopp-opi-bzd');
      if (c.has('chutes') && (c.takes('benzodiazepine') || c.takes('antipsychotique') || c.takes('alphabloquant') || c.takes('opioide'))) al('warning', 'Chutes et médicament favorisant les chutes', 'Psychotropes, opioïdes, alphabloquants : revue du traitement, tension couchée et debout.', 'stopp-chutes');
      if (c.takes('ipp') && c.treatments && c.treatments.length >= 5 && c.senior) K.info('Inhibiteur de la pompe à protons au long cours', 'Vérifier l\'indication persistante (œsophagite, ulcère, gastroprotection sous AINS ou anticoagulant) ; sinon déprescription par diminution ou prise à la demande. Risques : carence en B12 et magnésium, fractures, infections digestives.' + H, { key: 'stopp-ipp', because: 'inhibiteur de la pompe à protons et polymédication' });
      if (c.takes('metformine') && egfr != null && egfr < 30) al('danger', 'Metformine et insuffisance rénale sévère', 'Contre-indiquée si DFG < 30 mL/min ; réduire la dose entre 30 et 45 mL/min. DFG ' + Math.round(egfr) + ' mL/min.', 'stopp-metf');
      if (c.takes('sulfamide') && c.senior) al('warning', 'Sulfamide hypoglycémiant chez le sujet âgé', 'Risque d\'hypoglycémies sévères (glibenclamide surtout) : viser une HbA1c moins stricte et préférer un traitement sans hypoglycémie.', 'stopp-sulf');

      // START
      if ((c.has('coronaropathie') || c.has('avc') || c.has('aomi')) && !c.takes('statine')) al('warning', 'Statine absente en prévention secondaire', 'Maladie cardiovasculaire établie sans statine : objectif LDL < 0,55 g/L (< 55 mg/dL), intolérance à documenter.', 'start-statine');
      if ((c.has('coronaropathie') || c.has('aomi')) && !c.takes('antiagregant') && !c.takes('avk') && !c.takes('aod')) al('warning', 'Antiagrégant absent', 'Maladie coronaire ou artérielle périphérique sans antiagrégant ni anticoagulant : aspirine ou clopidogrel sauf contre-indication.', 'start-aas');
      if (c.has('ic') && !c.takes('iec') && !c.takes('ara2') && !c.takes('arni')) al('warning', 'Insuffisance cardiaque sans bloqueur du système rénine-angiotensine', 'IEC, sartan ou sacubitril-valsartan sauf contre-indication, avec ionogramme et créatinine.', 'start-iec-ic');
      if (c.has('ic') && !c.takes('bbloquant')) al('info', 'Insuffisance cardiaque sans bêtabloquant', 'Bêtabloquant (bisoprolol, carvédilol, nébivolol) à introduire sauf contre-indication, si FEVG altérée.', 'start-bb-ic');
      if ((c.has('dt2') || c.has('dt1')) && c.has('hta') && !c.takes('iec') && !c.takes('ara2')) al('info', 'Diabète et hypertension sans IEC ni sartan', 'Bloqueur du système rénine-angiotensine recommandé en première intention, surtout avec albuminurie.', 'start-iec-dt');
      if (c.has('osteoporose') && !c.takes('bisphosphonate') && !c.takes('vitd')) al('info', 'Ostéoporose sans traitement ni vitamine D', 'Vitamine D et calcium alimentaire, traitement anti-ostéoporotique selon le risque fracturaire.', 'start-osteo');
      if (c.takes('corticoide') && c.senior && !c.takes('vitd') && !c.takes('bisphosphonate')) al('info', 'Corticothérapie prolongée sans protection osseuse', 'Vitamine D et calcium ; ostéodensitométrie et bisphosphonate si ≥ 7,5 mg/j d\'équivalent prednisone pendant plus de 3 mois.', 'start-cortico-os');
    },
  });
  return C;
});
