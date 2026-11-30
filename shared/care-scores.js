/*
 * Scores calculés automatiquement à partir du dossier (hors fiches : formules publiées, à valider par le médecin).
 * CHA2DS2-VASc et HAS-BLED (fibrillation atriale), FIB-4 (fibrose hépatique), calcium corrigé.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._scores) return C;
  C._scores = true;
  const fmt = function (v, n) { return String(Math.round(v * (n || 10)) / (n || 10)).replace('.', ','); };

  C.cha2ds2vasc = function (c) {
    const items = [];
    if (c.has('ic')) items.push(['insuffisance cardiaque', 1]);
    if (c.has('hta')) items.push(['hypertension', 1]);
    if (c.years >= 75) items.push(['âge ≥ 75 ans', 2]); else if (c.years >= 65) items.push(['âge 65-74 ans', 1]);
    if (c.has('dt1') || c.has('dt2')) items.push(['diabète', 1]);
    if (c.has('avc')) items.push(['AVC, AIT ou embolie', 2]);
    if (c.has('coronaropathie') || c.has('aomi')) items.push(['maladie vasculaire', 1]);
    if (c.female) items.push(['sexe féminin', 1]);
    return { score: items.reduce(function (s, i) { return s + i[1]; }, 0), items: items };
  };
  C.hasbled = function (c) {
    const items = [];
    if (c.sbp && c.sbp.value > 160) items.push(['pression systolique > 160', 1]);
    const cr = c.bio('creat');
    if ((cr && cr.value != null && cr.value > 200) || (c.egfr && c.egfr.value < 15)) items.push(['atteinte rénale sévère', 1]);
    const asat = c.bio('asat'), alat = c.bio('alat');
    if (c.has('cirrhose') || (asat && asat.value > 120) || (alat && alat.value > 120)) items.push(['atteinte hépatique', 1]);
    if (c.has('avc')) items.push(['antécédent d\'AVC', 1]);
    if (c.years > 65) items.push(['âge > 65 ans', 1]);
    if (c.takes('antiagregant') || c.takes('ains')) items.push(['antiagrégant ou AINS', 1]);
    if (c.has('ethylisme')) items.push(['alcool', 1]);
    return { score: items.length, items: items };
  };

  C.addRule({
    id: 'scores-fa', lib: 'recommandations/fibrillation-atriale', libLabel: 'Fibrillation atriale',
    run: function (c, K) {
      if (!c.adult || !c.has('fa')) return;
      const s = C.cha2ds2vasc(c);
      const anti = c.takes('avk') || c.takes('aod');
      const seuil = c.female ? 3 : 2;
      const reco = s.score >= seuil ? 'anticoagulation recommandée' : (s.score === seuil - 1 ? 'anticoagulation à envisager' : 'pas d\'anticoagulation systématique');
      const txt = 'Score calculé d\'après le dossier : ' + s.items.map(function (i) { return i[0] + ' (' + i[1] + ')'; }).join(', ') + '. Seuil ' + seuil + ' ' + (c.female ? 'chez la femme' : 'chez l\'homme') + ' : ' + reco + '. Hors fiche, à valider.';
      if (s.score >= seuil - 1 && !anti) K.alert(s.score >= seuil ? 'warning' : 'info', 'CHA2DS2-VASc = ' + s.score + ' sans anticoagulant', txt, { key: 'cha2ds2', because: 'fibrillation atriale au dossier' });
      else K.info('CHA2DS2-VASc = ' + s.score, txt, { key: 'cha2ds2', because: 'fibrillation atriale au dossier' });
      if (anti || s.score >= seuil) {
        const h = C.hasbled(c);
        K.info('HAS-BLED ≥ ' + h.score + (h.score >= 3 ? ' (risque hémorragique élevé)' : ''), 'Éléments retrouvés : ' + (h.items.length ? h.items.map(function (i) { return i[0]; }).join(', ') : 'aucun') + '. Saignement antérieur et INR labile non connus du dossier : à compléter. Un score ≥ 3 impose de corriger les facteurs modifiables (tension, AINS, alcool), pas de contre-indiquer l\'anticoagulation. Hors fiche, à valider.', { key: 'hasbled', because: 'fibrillation atriale et anticoagulation' });
      }
    },
  });

  C.addRule({
    id: 'fib4', lib: 'recommandations/steatose-hepatique-et-nash', libLabel: 'Stéatose hépatique',
    run: function (c, K) {
      if (!c.adult) return;
      const a = c.bio('asat'), l = c.bio('alat'), p = c.bio('plq');
      if (!a || !l || !p || a.value == null || l.value == null || !p.value || l.value <= 0) return;
      if (Math.max(a.months, l.months, p.months) > 12) return;
      const fib = c.years * a.value / (p.value * Math.sqrt(l.value));
      const bas = c.years >= 65 ? 2 : 1.3;
      const risque = c.has('obesite') || c.has('dt2') || c.has('ethylisme') || c.has('hepatite-b') || c.has('hepatite-c');
      if (fib >= 2.67 || (fib >= bas && risque)) K.alert(fib >= 2.67 ? 'warning' : 'info', 'FIB-4 = ' + fmt(fib, 100), 'FIB-4 = âge × ASAT / (plaquettes × √ALAT) = ' + fmt(fib, 100) + (fib >= 2.67 ? ' : probabilité élevée de fibrose avancée, élastométrie (Fibroscan) ou avis hépatologique.' : ' : zone intermédiaire, élastométrie à discuter (facteur de risque métabolique, alcool ou hépatite).') + ' Seuils : 1,3 (2 après 65 ans) et 2,67. Hors fiche, à valider.', { key: 'fib4', because: 'ASAT, ALAT et plaquettes du dossier', exam: ['Élastométrie hépatique'] });
    },
  });

  C.addRule({
    id: 'calcium-corrige', lib: null,
    run: function (c, K) {
      const ca = c.bio('ca'), al = c.bio('alb');
      if (!ca || !al || ca.value == null || al.value == null || ca.months > 3 || al.months > 3 || al.value >= 40 || al.value < 10) return;
      const cc = ca.value + 0.02 * (40 - al.value);
      if (false) {}
      else if (cc < 2.2 && ca.value >= 2.2) K.alert('info', 'Calcium corrigé de l\'albuminémie : ' + fmt(cc, 100) + ' mmol/L', 'Calcium corrigé abaissé malgré un calcium total normal. Hors fiche, à valider.', { key: 'ca-corr', because: 'calcium et albumine du dossier' });
    },
  });
  return C;
});
