/*
 * Prévention : consultations « Mon bilan prévention » (18-25, 45-50, 60-65, 70-75 ans) et dépistages uniques des infections
 * (VIH, hépatites B et C), chlamydia chez les jeunes. Source : fiche Bilan de prévention ; hors fiche pour le dépistage combiné (HAS), à valider.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._prevention) return C;
  C._prevention = true;
  const R = 'recommandations/';
  const norm = C.norm;

  const ITEMS = {
    '18-25': 'Antécédents, mode de vie, alimentation et activité physique, tabac, cannabis, alcool, IST et contraception (prélèvement vaginal pour PCR des IST de 15 à 25 ans si active), bien-être mental (questionnaire ADRS), troubles des conduites alimentaires (SCOFF), vaccins (HPV jusqu\'à 26 ans, méningocoques), suivi dentaire, poids, taille, IMC, tension.',
    '45-50': 'Antécédents familiaux, mode de vie, tabac et alcool, poids, tension, bilan lipidique et glycémie, anxiété et dépression (PHQ-4), apnées du sommeil, BPCO (spirométrie si tabagisme ≥ 20 paquets-années), dépistage colorectal dès 50 ans, sein et col chez la femme, migraine, ménorragies, ménopause, dTcaPolio à 45 ans.',
    '60-65': 'Vue (Monoyer, DMLA : grille d\'Amsler), audition, mémoire et autonomie, chutes, tension, ACFA et maladie rénale chronique, tabac, BPCO, apnées, dépistage colorectal, sein et col chez la femme, ostéoporose (ostéodensitométrie en cas de facteur de risque, à 60 ans chez la femme selon le GRIO), humeur (GDS-15), vaccins dTcaPolio, grippe, Covid, pneumocoque et zona à 65 ans, anévrisme de l\'aorte abdominale chez l\'homme fumeur.',
    '70-75': 'Dénutrition, vue, audition, mémoire, autonomie, chutes, ACFA et maladie rénale chronique, dépistage colorectal et du sein, humeur (GDS-15), ostéoporose, vaccins (grippe, Covid, VRS, rattrapage dTcaPolio, pneumocoque, zona), tabac et anévrisme de l\'aorte abdominale.',
  };

  C.addRule({
    id: 'bilan-prevention-age', lib: R + 'bilan-prevention', libLabel: 'Bilan de prévention',
    run: function (ctx, K) {
      if (!ctx.adult) return;
      const y = ctx.years;
      const tranche = y >= 18 && y <= 25 ? '18-25' : y >= 45 && y <= 50 ? '45-50' : y >= 60 && y <= 65 ? '60-65' : y >= 70 && y <= 75 ? '70-75' : null;
      if (!tranche) return;
      const done = ctx.patient.consultations && ctx.patient.consultations.some(function (c) { return /bilan.{0,3}prevention|prevention/.test(norm((c.type || '') + ' ' + (c.reason || '') + ' ' + (c.motif || ''))) && c.date && ctx.monthsSince(c.date) <= (y - Number(tranche.split('-')[0])) * 12 + 12; });
      if (done) return;
      K.due('Bilan de prévention de la tranche ' + tranche.replace('-', ' à ') + ' ans', 'Consultation prise en charge à 100 % une fois par tranche d\'âge (cotation RDV, 30 €, à vérifier sur ameli.fr) : ' + ITEMS[tranche] + ' Conclure par un plan personnalisé de prévention.', { key: 'bilan-prev-' + tranche, severity: 'info', because: 'âge de ' + y + ' ans', lib: R + 'bilan-prevention', libLabel: 'Bilan de prévention' });
    },
  });

  C.addRule({
    id: 'depistage-infections', lib: R + 'vih-sida', libLabel: 'Dépistage VIH',
    run: function (ctx, K) {
      if (!ctx.adult || ctx.years > 70) return;
      const ever = function (code) { return !!(ctx.bioAll && ctx.bioAll[code]); };
      const scr = function (re) { return !!ctx.lastScreening(re); };
      const manque = [];
      if (!ctx.has('vih') && !ever('vih') && !scr(/vih|hiv/)) manque.push('VIH');
      if (!ctx.has('hepatite-b') && !ever('aghbs') && !ever('achbc') && !scr(/hepatite b|vhb|hbs/)) manque.push('hépatite B (Ag HBs, anticorps anti-HBs et anti-HBc)');
      if (!ctx.has('hepatite-c') && !ever('vhc') && !scr(/hepatite c|vhc|hcv/)) manque.push('hépatite C');
      if (manque.length) K.due('Dépistage unique des infections virales : ' + manque.map(function (m) { return m.split(' (')[0]; }).join(', '), 'Au moins une fois chez tout adulte : ' + manque.join(', ') + ' (sérologies, remboursées à 100 % sans ordonnance en laboratoire pour le VIH). Aucun résultat noté dans le dossier. Répéter selon l\'exposition (rapports non protégés, partenaires multiples, usage de drogues, origine d\'une zone d\'endémie). Hors fiche (recommandation HAS), à valider.', { key: 'depist-vih-vhb-vhc', severity: 'info', because: 'aucun résultat noté', exam: ['Sérologie VIH', 'Ag HBs', 'Anticorps anti-HBs', 'Anticorps anti-HBc', 'Sérologie VHC'], lib: R + 'vih-sida', libLabel: 'Dépistage VIH' });
      if (ctx.female && ctx.years <= 25) {
        const c = ctx.bioAll && ctx.bioAll.chlam;
        if (!c || ctx.monthsSince(c.date) > 12) K.due('Dépistage de Chlamydia chez la femme de moins de 25 ans', 'Prélèvement vaginal pour PCR Chlamydia et gonocoque annuel si rapports sexuels (fiche Bilan de prévention, de 15 à 25 ans), à coupler au VIH et à la syphilis selon l\'exposition.', { key: 'depist-chlam', severity: 'info', because: 'âge ≤ 25 ans', exam: ['PCR Chlamydia et gonocoque'], lib: R + 'bilan-prevention', libLabel: 'Bilan de prévention' });
      }
    },
  });
  return C;
});
