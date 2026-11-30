/*
 * Affections et ALD supplémentaires (liste des 30 ALD). Les critères de gravité sont rappelés dans la note.
 * À valider par le médecin ; le droit à l'ALD relève du médecin-conseil.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-rules2'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.defineCondition || C._ald2) return C;
  C._ald2 = true;
  const reg = C._registry;
  const defs = [
    ['parkinson', 'maladie de Parkinson', /parkinson/, 16, 'Maladie de Parkinson', /parkinson/],
    ['pr', 'polyarthrite rhumatoïde', /polyarthrite|\bpr\b rhumatoide/, 22, 'Polyarthrite rhumatoïde évolutive', /polyarthrite|ald ?22/],
    ['spondylarthrite', 'spondylarthrite', /spondylarthrite|spa ankylosante/, 27, 'Spondylarthrite grave', /spondylarthrite|ald ?27/],
    ['crohn', 'maladie de Crohn', /crohn/, 24, 'Maladie de Crohn et rectocolite hémorragique', /crohn|rectocolite|ald ?24/],
    ['rch', 'rectocolite hémorragique', /rectocolite|\brch\b/, 24, 'Maladie de Crohn et rectocolite hémorragique', /crohn|rectocolite|ald ?24/],
    ['sep', 'sclérose en plaques', /sclerose en plaques|\bsep\b/, 25, 'Sclérose en plaques', /sclerose|ald ?25/],
    ['lupus', 'lupus', /lupus/, 21, 'Lupus érythémateux systémique', /lupus|ald ?21/],
    ['drepanocytose', 'drépanocytose', /drepanocytose/, 10, 'Hémoglobinopathie', /drepano|hemoglobinopathie|ald ?10/],
    ['thalassemie', 'thalassémie', /thalassemie/, 10, 'Hémoglobinopathie', /thalass|hemoglobinopathie|ald ?10/],
    ['mucoviscidose', 'mucoviscidose', /mucoviscidose/, 18, 'Mucoviscidose', /mucoviscidose|ald ?18/],
    ['hemophilie', 'hémophilie', /hemophilie/, 2, 'Hémophilies et affections constitutionnelles de l\'hémostase', /hemophilie|hemostase|ald ?2\b/],
    ['schizophrenie', 'schizophrénie', /schizophreni/, 23, 'Affection psychiatrique de longue durée', /psychiatri|schizo|ald ?23/],
    ['bipolaire', 'trouble bipolaire', /bipolaire|psychose maniaco/, 23, 'Affection psychiatrique de longue durée', /psychiatri|bipolaire|ald ?23/],
    ['scoliose-grave', 'scoliose structurale', /scoliose (structurale|evolutive)|scoliose.*cobb/, 26, 'Scoliose structurale évolutive', /scoliose|ald ?26/],
    ['myasthenie', 'myasthénie', /myasthenie/, 9, 'Forme grave d\'une affection neurologique', /myasthenie|neurolog|ald ?9/],
    ['sclerodermie', 'sclérodermie systémique', /sclerodermie/, 21, 'Sclérodermie systémique', /sclerodermie|ald ?21/],
    ['paget', 'maladie de Paget', /maladie de paget/, 31, 'Affection hors liste', /paget|hors liste|ald ?31/],
    ['tuberculose-act', 'tuberculose active', /tuberculose (active|pulmonaire|maladie)/, 29, 'Tuberculose active', /tuberculose|ald ?29/],
    ['rhumatisme-ps', 'rhumatisme psoriasique', /rhumatisme psoriasique/, 27, 'Rhumatisme psoriasique grave', /psoriasique|ald ?27/],
    ['hypertension-pulm', 'hypertension pulmonaire', /hypertension (arterielle )?pulmonaire/, 5, 'Insuffisance cardiaque grave', /pulmonaire|cardiaque|ald ?5/],
  ];
  defs.forEach(function (d) {
    if (!reg.CONDITIONS[d[0]]) C.defineCondition(d[0], d[1], d[2]);
    if (!C.ALD_TABLE.some(function (x) { return x.tag === d[0]; })) C.ALD_TABLE.push({ tag: d[0], ald: d[3], label: d[4], re: d[5] });
  });
  [
    ['cesarienne', 'césarienne', /cesarienne/], ['bradycardie', 'bradycardie', /bradycardie|bloc auriculo/], ['pre-eclampsie', 'pré-éclampsie', /pre.?eclampsie|hellp/],
    ['sopk', 'SOPK', /sopk|ovaires polykystiques/], ['retinopathie', 'rétinopathie', /retinopathie/], ['gastrectomie', 'gastrectomie ou chirurgie bariatrique', /gastrectomie|bypass|sleeve|chirurgie bariatrique/],
    ['anemie', 'anémie', /anemie/],
  ].forEach(function (d) { if (!reg.CONDITIONS[d[0]]) C.defineCondition(d[0], d[1], d[2]); });
  // Notes de gravité
  const notes = { 'scoliose-grave': 'Scoliose structurale évolutive (angle de Cobb > 25° ou 30° selon l\'âge) jusqu\'à maturation rachidienne.', 'paget': 'Affection hors liste (ALD 31) seulement si forme grave ou évolutive.', 'hypertension-pulm': 'Insuffisance cardiaque grave : critères de l\'ALD 5.' };
  C.ALD_TABLE.forEach(function (x) { if (notes[x.tag] && !x.note) x.note = notes[x.tag]; });
  return C;
});
