/* Prescription pilotée par la biologie du dossier, quel que soit le motif de consultation.
 * Chaque proposition porte sa dose, sa durée et le contrôle biologique qui l'accompagne.
 * Seuils et posologies usuelles : connaissances de référence, hors fiche, à valider par le médecin. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.dossierRx || C._orders22) return C;
  C._orders22 = true;
  const H = 'hors fiche, à valider';
  const lab = function (c, code, months) { const r = c.bio(code); return r && r.value != null && r.months != null && r.months <= (months || 6) ? r : null; };
  const num = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };
  const when = function (r) { return ' (résultat du ' + C.frDate(r.date) + ')'; };
  const LT4 = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200];
  const lt4 = function (x) { return LT4.reduce(function (b, v) { return Math.abs(v - x) < Math.abs(b - x) ? v : b; }, LT4[0]); };

  C.dossierRx(function (c) {
    const out = [];
    if (c.child || c.infant) return out;

    /* Hypothyroïdie biologique : TSH élevée, sans traitement thyroïdien */
    const tsh = lab(c, 'tsh', 6);
    if (tsh && tsh.value >= 10 && !(c.years != null && c.years >= 65 && tsh.value < 20) && !c.takes('levothyroxine') && !c.takes('antithyroidien') && !c.has('hyperthyroidie')) {
      const fragile = (c.years != null && c.years >= 65) || c.has('coronaropathie') || c.has('fa') || c.has('ic') || c.has('cardiopathie-valv');
      const w = c.weight && c.weight.value;
      const dose = fragile || !w ? 25 : Math.min(150, lt4(1.6 * w));
      out.push({ label: 'Lévothyroxine ' + dose + ' µg', text: '1 comprimé le matin à jeun, 30 minutes avant le petit-déjeuner' + (fragile ? ' (début à 25 µg, augmentation de 25 µg toutes les 6 semaines selon la TSH)' : '') + ', pendant 3 mois avec TSH à 6 à 8 semaines',
        controle: [{ label: 'TSH', delai: 'à 6 à 8 semaines' }, { label: 'T4 libre', delai: 'à 6 à 8 semaines' }], sub: 'levothyroxine', strength: dose + ' µg', posoInput: '1 M pendant 3 mois', source: H,
        note: 'TSH ' + num(tsh.value) + when(tsh) + (fragile ? ', terrain fragile (âge ou cardiopathie).' : ', dose pleine de 1,6 µg/kg arrondie.') + ' Confirmer par une seconde TSH avec T4 libre si elle n\'a pas été contrôlée.' });
    }

    /* Carence en vitamine D */
    const vd = lab(c, 'vitd', 12);
    if (vd && vd.value < 20 && !c.takes('vitd')) {
      out.push({ label: 'Colécalciférol (vitamine D3) 100 000 UI', text: '1 ampoule buvable tous les 15 jours, 4 ampoules en tout, puis 1 ampoule tous les 2 à 3 mois', controle: [{ label: '25-OH vitamine D', delai: 'à 3 mois' }, { label: 'Calcémie', delai: 'à 3 mois' }], sub: 'colecalciferol', strength: '100 000 UI', posoInput: '1 ampoule x 1/j pendant 1 jours', posoPartial: true, src: H, source: H,
        note: '25-OH vitamine D à ' + num(vd.value) + ' ng/mL' + when(vd) + '. Contrôle à 3 mois, apports calciques alimentaires à vérifier.' });
    }

    /* Carence en vitamine B12 */
    const b12 = lab(c, 'b12', 12);
    if (b12 && b12.value < 150) {
      out.push({ label: 'Cyanocobalamine (vitamine B12) 1 000 µg injectable', kind: 'free', controle: [{ label: 'NFS', delai: 'à 1 mois' }, { label: 'Vitamine B12', delai: 'à 3 mois' }], text: '1 injection intramusculaire par jour pendant 1 semaine, puis 1 par semaine pendant 4 semaines, puis 1 par mois pendant 3 mois', source: H,
        note: 'Vitamine B12 à ' + num(b12.value) + ' pmol/L' + when(b12) + '. Chercher la cause (biermérienne, metformine, IPP, régime), contrôle de la NFS et de la B12 à 3 mois.' });
    }

    /* Carence en folates */
    const b9 = lab(c, 'b9', 12);
    if (b9 && b9.value < 7 && !c.pregnant) {
      out.push({ label: 'Acide folique 5 mg', text: '1 comprimé par jour pendant 4 mois, après avoir éliminé une carence en B12', controle: [{ label: 'Folates sériques', delai: 'à 4 mois' }, { label: 'NFS', delai: 'à 4 mois' }], sub: 'acide folique', strength: '5 mg', posoInput: '1 x 1/j pendant 4 mois', source: H,
        note: 'Folates à ' + num(b9.value) + ' nmol/L' + when(b9) + '. Ne jamais traiter par folates seuls une carence en B12 non corrigée.' });
    }

    /* Diabète non traité : HbA1c élevée sans antidiabétique */
    const a1c = lab(c, 'hba1c', 6);
    const antidiab = ['metformine', 'sulfamide', 'glinide', 'isglt2', 'glp1', 'idpp4', 'insuline'].some(function (k) { return c.takes(k); });
    if (a1c && a1c.value >= 6.5 && !antidiab && !c.has('dt1') && !c.pregnant) {
      const dfg = c.egfr && c.egfr.value;
      if (dfg == null || dfg >= 45) {
        out.push({ label: 'Metformine 500 mg', text: '1 comprimé au dîner pendant 1 semaine, puis 1 comprimé matin et soir au cours des repas, jusqu\'à 2 000 mg par jour selon la tolérance, pendant 3 mois avec HbA1c de contrôle', controle: [{ label: 'HbA1c', delai: 'à 3 mois' }, { label: 'Créatinine avec DFG CKD-EPI', delai: 'à 3 mois' }, { label: 'Glycémie à jeun', delai: 'à 3 mois' }], sub: 'metformine', strength: '500 mg', posoInput: '1 S pendant 3 mois', source: H,
          note: 'HbA1c à ' + num(a1c.value) + ' %' + when(a1c) + (dfg != null ? ', DFG ' + Math.round(dfg) + ' mL/min' : ', DFG à vérifier avant de débuter') + '. Diagnostic à confirmer par une seconde mesure si le patient n\'est pas symptomatique. Mesures hygiéno-diététiques associées.', posoPartial: true });
      }
    }

    /* Hypokaliémie sous diurétique : supplémentation brève avec contrôle */
    const k = lab(c, 'k', 1);
    if (k && k.value < 3.5 && k.value >= 3 && (c.takes('thiazidique') || c.takes('diuretique-anse')) && (!c.egfr || c.egfr.value >= 30)) {
      out.push({ label: 'Chlorure de potassium 600 mg', text: '2 gélules matin et soir pendant 7 jours, puis contrôle de la kaliémie', controle: [{ label: 'Ionogramme sanguin', delai: 'à J7' }, { label: 'Créatinine avec DFG CKD-EPI', delai: 'à J7' }], sub: 'chlorure de potassium', strength: '600 mg', posoInput: '2M 2S pendant 7 jours', source: H,
        note: 'Kaliémie ' + num(k.value) + ' mmol/L' + when(k) + ' sous diurétique. Revoir le traitement, contrôle ionogramme à J7. En dessous de 3 mmol/L : avis urgent.' });
    }

    /* Ferritine basse : traité par la règle existante (ferRx) */

    /* Hyperuricémie symptomatique : goutte avérée sans traitement de fond */
    const ua = lab(c, 'urate', 12);
    if (ua && ua.value > 360 && c.has('goutte') && !c.takes('allopurinol') && (!c.egfr || c.egfr.value >= 30)) {
      out.push({ label: 'Allopurinol 100 mg', text: '1 comprimé par jour, augmentation de 100 mg toutes les 2 à 4 semaines jusqu\'à une uricémie inférieure à 360 µmol/L, pendant 3 mois, avec colchicine 0,5 mg 1 à 2 fois par jour pendant les 6 premiers mois en prophylaxie des crises', controle: [{ label: 'Uricémie', delai: 'à 1 mois' }, { label: 'Créatinine avec DFG CKD-EPI', delai: 'à 1 mois' }, { label: 'ASAT, ALAT', delai: 'à 1 mois' }], sub: 'allopurinol', strength: '100 mg', posoInput: '1 M pendant 3 mois', source: H, posoPartial: true,
        note: 'Uricémie ' + num(ua.value) + ' µmol/L' + when(ua) + ', goutte au dossier. Début à distance d\'une crise, jamais pendant la crise. Contrôle de l\'uricémie et de la créatinine à 1 mois.' });
    }
    return out;
  });
  return C;
});
