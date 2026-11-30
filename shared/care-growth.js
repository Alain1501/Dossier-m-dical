/*
 * Croissance de l'enfant : alertes d'après les courbes de l'OMS (z-scores) sur la dernière mesure.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(require('./care'), require('./growth'), require('./lib')); }
  else factory(root.DMCare, root.DMGrowth, root.DMLib);
})(typeof self !== 'undefined' ? self : this, function (C, G, LIB) {
  'use strict';
  if (!C || !G || C._growth) return C;
  C._growth = true;
  const fmt = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };

  /* Évaluation de la mesure la plus récente qui contient poids, taille ou périmètre crânien */
  C.growthOf = function (patient, today) {
    const id = patient.identity || {};
    if (!id.birthDate || !id.sex) return null;
    const ms = LIB.sortByDateDesc(patient.measures || [], 'date');
    for (let i = 0; i < ms.length; i++) {
      const m = ms[i];
      if (!(m.weight || m.height || m.headCirc)) continue;
      const age = LIB.computeAge(id.birthDate, m.date || today);
      const mo = age.totalDays / 30.4375;
      if (mo > 228) return null;
      return { date: m.date, months: mo, items: G.assess(/^f/i.test(id.sex) ? 'F' : 'M', mo, m) };
    }
    return null;
  };

  C.addRule({
    id: 'croissance', lib: null,
    run: function (ctx, K) {
      if (ctx.adult) return;
      const g = C.growthOf(ctx.patient, ctx.today);
      if (!g) return;
      const by = {};
      g.items.forEach(function (r) { by[r.ind] = r; });
      const show = function (r) { return r.label + ' ' + fmt(r.value) + ' ' + r.unit + ' : ' + fmt(r.z) + ' écart-type, percentile ' + fmt(r.pct); };
      const src = 'courbes OMS, mesure du ' + C.frDate(g.date);
      const wfa = by.wfa, lfa = by.lfa, bmi = by.bmi, hca = by.hca;
      if (bmi) {
        const sev = g.months < 60 ? (bmi.z > 3 ? 'obésité' : bmi.z > 2 ? 'surpoids' : bmi.z > 1 ? 'risque de surpoids' : null) : (bmi.z > 2 ? 'obésité' : bmi.z > 1 ? 'surpoids' : null);
        if (sev) K.alert(sev === 'risque de surpoids' ? 'info' : 'warning', 'Corpulence : ' + sev, show(bmi) + '. Rechercher les facteurs favorisants, conseils d\'activité physique et d\'alimentation, courbe de corpulence à tracer dans le carnet de santé (rebond d\'adiposité précoce avant 6 ans).', { key: 'croiss-imc', because: src });
        if (bmi.z < -2) K.alert('warning', 'Maigreur : IMC bas pour l\'âge', show(bmi) + '. Évaluer l\'alimentation, rechercher une pathologie chronique (digestive, endocrinienne, infectieuse) et un trouble du comportement alimentaire chez l\'adolescent.', { key: 'croiss-maigreur', because: src, exam: ['NFS', 'CRP', 'Ionogramme sanguin', 'TSH'] });
      }
      if (wfa && wfa.z < -2 && !(bmi && bmi.z < -2)) K.alert('warning', 'Poids bas pour l\'âge', show(wfa) + '. Vérifier la cassure de la courbe, l\'alimentation et le contexte.', { key: 'croiss-poids', because: src });
      if (lfa && lfa.z < -2) K.alert('warning', 'Petite taille pour l\'âge', show(lfa) + '. Comparer à la taille cible parentale et à la vitesse de croissance, avis spécialisé si cassure ou vitesse insuffisante.', { key: 'croiss-taille', because: src, exam: ['Âge osseux', 'TSH', 'NFS'] });
      if (lfa && lfa.z > 2) K.alert('info', 'Grande taille pour l\'âge', show(lfa) + '. Comparer à la taille cible parentale ; avis spécialisé si vitesse de croissance rapide ou puberté précoce.', { key: 'croiss-grand', because: src });
      if (hca && hca.z > 2) K.alert('warning', 'Macrocéphalie', show(hca) + '. Comparer au périmètre parental, rechercher des signes d\'hypertension intracrânienne ; imagerie selon l\'évolution.', { key: 'croiss-macro', because: src });
      if (hca && hca.z < -2) K.alert('warning', 'Microcéphalie', show(hca) + '. Évaluer le développement et orienter vers un avis spécialisé.', { key: 'croiss-micro', because: src });
    },
  });
  return C;
});
