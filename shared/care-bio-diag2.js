/*
 * Diagnostic à partir du laboratoire, partie 2 : paramètres peu couverts (urée, bicarbonates, phosphore, PAL, bilirubine,
 * LDH, lipase, VS, fibrinogène, folates, testostérone, prolactine, PTH, troponine, β-hCG, HDL, protéinurie, TCA, homocystéine).
 * Seuils usuels, hors fiche, à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._bioDiag2) return C;
  C._bioDiag2 = true;
  const fmt = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };
  const H = ' Hors fiche, à valider.';

  C.addRule({
    id: 'bio-diag2', lib: null,
    run: function (ctx, K) {
      if (ctx.child && ctx.months != null && ctx.months < 216) return; // seuils adultes
      const r = function (code, months) { const x = ctx.bio(code); return x && x.value != null && x.months != null && x.months <= (months || 6) ? x : null; };
      const al = function (sev, code, title, text, o) { const x = r(code, (o && o.months) || 6); return x; };
      const A = function (sev, x, title, text, extra) {
        K.alert(sev, title, text + H, Object.assign({ key: 'bd2-' + x.code, because: x.label + ' du ' + C.frDate(x.date) }, extra || {}));
      };
      let x;
      if ((x = r('uree')) && x.value > 0.55) {
        const cr = r('creat');
        A(x.value > 1 ? 'warning' : 'info', x, 'Urée élevée : ' + fmt(x.value) + ' g/L', 'Avec créatinine normale : déshydratation, régime très protéiné, corticoïdes, saignement digestif haut ; avec créatinine élevée : insuffisance rénale (aiguë si récente).' + (cr ? '' : ' Doser la créatinine.'), { exam: cr ? [] : ['Créatinine'] });
      }
      if ((x = r('bicar')) && (x.value < 22 || x.value > 30)) A('info', x, (x.value < 22 ? 'Bicarbonates bas (acidose métabolique) : ' : 'Bicarbonates élevés (alcalose) : ') + fmt(x.value) + ' mmol/L', x.value < 22 ? 'Calculer le trou anionique (Na − Cl − HCO3, normal 8 à 16) : insuffisance rénale, diabète décompensé, diarrhée, acide lactique, intoxication (metformine, salicylés). Gaz du sang si < 18.' : 'Vomissements, diurétiques, hypokaliémie, hyperaldostéronisme ; compensation d\'une insuffisance respiratoire chronique.', { exam: x.value < 22 ? ['Gaz du sang', 'Chlorémie'] : [] });
      if ((x = r('phos')) && x.value < 0.8) A('info', x, 'Hypophosphatémie : ' + fmt(x.value) + ' mmol/L', 'Carence en vitamine D, hyperparathyroïdie, malnutrition, alcool, syndrome de renutrition, diurétiques : doser calcium, PTH, vitamine D.', { exam: ['PTH', 'Vitamine D'] });
      if ((x = r('phos')) && x.value > 1.6 && ctx.egfr && ctx.egfr.value < 45) A('info', x, 'Hyperphosphatémie : ' + fmt(x.value) + ' mmol/L', 'Insuffisance rénale : régime pauvre en phosphore et avis néphrologique (chélateurs, PTH).');
      if ((x = r('pal')) && x.value > 200) {
        const g = r('ggt');
        A('warning', x, 'Phosphatases alcalines élevées : ' + fmt(x.value) + ' UI/L', (g && g.value > 60 ? 'GGT élevée associée : cholestase (lithiase, cholangite, médicaments, cirrhose biliaire) : échographie hépatique, bilirubine, AMA.' : 'GGT normale : origine osseuse probable (fracture, Paget, métastases, ostéomalacie), vitamine D, calcium, phosphore.') + ' Si doute : imagerie.', { exam: g ? [] : ['GGT'] });
      }
      if ((x = r('bilit')) && x.value > 25) {
        const bc = r('bilic');
        A(x.value > 50 ? 'warning' : 'info', x, 'Hyperbilirubinémie : ' + fmt(x.value) + ' µmol/L', (bc && bc.value / x.value > 0.2 ? 'Conjuguée : cholestase ou atteinte hépatocellulaire, échographie hépatique en urgence relative.' : 'Non conjuguée prédominante : hémolyse (réticulocytes, haptoglobine, LDH) ou maladie de Gilbert (bilan hépatique par ailleurs normal, aggravation à jeun).'), { exam: ['Échographie hépatique', 'Bilan hépatique'] });
      }
      if ((x = r('ldh')) && x.value > 450) A('info', x, 'LDH élevées : ' + fmt(x.value) + ' UI/L', 'Hémolyse, lymphome, atteinte hépatique ou musculaire, infarctus tissulaire, tumeur : orientation selon NFS, frottis, bilan hépatique et CPK.', { exam: ['NFS', 'Frottis sanguin', 'CPK'] });
      if ((x = r('lipase', 1)) && x.value > 180) A('danger', x, 'Lipase > 3 fois la normale : ' + fmt(x.value) + ' UI/L', 'Pancréatite aiguë si douleur épigastrique : urgence hospitalière (cause biliaire, alcool, hypertriglycéridémie, hypercalcémie, médicaments).');
      if ((x = r('vs')) && x.value >= 50) A(x.value >= 100 ? 'warning' : 'info', x, 'VS élevée : ' + fmt(x.value) + ' mm', 'Après 50 ans avec céphalées, claudication de la mâchoire ou douleurs des ceintures : maladie de Horton et pseudo-polyarthrite rhumatoïde à éliminer. Sinon rechercher infection, cancer, myélome (électrophorèse), maladie auto-immune. VS ≥ 100 : bilan rapide.', { exam: ['CRP', 'Électrophorèse des protéines sériques', 'NFS'] });
      if ((x = r('fib')) && x.value < 1.5) A('warning', x, 'Fibrinogène bas : ' + fmt(x.value) + ' g/L', 'Coagulation intravasculaire disséminée, hépatopathie sévère, fibrinolyse ou déficit : TP, TCA, plaquettes et avis hématologique, surtout en cas de saignement.', { exam: ['TP', 'TCA', 'Plaquettes'] });
      if ((x = r('b9', 12)) && x.value < 7) A('info', x, 'Carence en folates : ' + fmt(x.value) + ' nmol/L', 'Alimentation, alcool, malabsorption (cœliaque), méthotrexate, anticonvulsivants, grossesse : supplémentation en acide folique 5 mg/jour 4 mois et recherche de la cause ; doser la B12 avant supplémentation.', { exam: ['Vitamine B12'] });
      if (ctx.male && (x = r('testo', 12)) && x.value < 8) A('info', x, 'Testostérone basse : ' + fmt(x.value) + ' nmol/L', 'À confirmer sur un second dosage à jeun le matin avant 10 heures, avec LH, FSH, prolactine, SHBG et ferritine ; causes fréquentes : obésité, diabète, opioïdes, corticoïdes, apnées du sommeil.', { exam: ['Testostérone', 'LH', 'FSH', 'Prolactine'] });
      if ((x = r('prl', 12)) && x.value > (ctx.male ? 20 : 25)) A(x.value > 100 ? 'warning' : 'info', x, 'Hyperprolactinémie : ' + fmt(x.value) + ' µg/L', 'Éliminer grossesse, hypothyroïdie, insuffisance rénale, stress du prélèvement et médicaments (antipsychotiques, métoclopramide, dompéridone, ISRS, œstrogènes) : un taux > 100 µg/L évoque un prolactinome (IRM hypophysaire, avis endocrinologique).', { exam: ['TSH', 'β-hCG', 'IRM hypophysaire'] });
      if ((x = r('pth', 12)) && x.value > 65) {
        const c = r('ca', 12), v = r('vitd', 12);
        A('info', x, 'PTH élevée : ' + fmt(x.value) + ' pg/mL', c && c.value > 2.55 ? 'Calcémie élevée : hyperparathyroïdie primaire probable (créatinine, calciurie, ostéodensitométrie, avis endocrinologique).' : (v && v.value < 20 ? 'Carence en vitamine D : hyperparathyroïdie secondaire, corriger la vitamine D puis recontrôler.' : 'Calcémie normale ou basse : hyperparathyroïdie secondaire (carence en vitamine D, insuffisance rénale, malabsorption).'), { exam: c ? [] : ['Calcémie', 'Vitamine D', 'Créatinine'] });
      }
      if ((x = r('tropo', 1)) && x.value > 14) A('danger', x, 'Troponine élevée : ' + fmt(x.value) + ' ng/L', 'Douleur thoracique ou dyspnée : syndrome coronarien aigu à éliminer en urgence (ECG, appel du 15). Autres causes : insuffisance rénale, embolie pulmonaire, myocardite, insuffisance cardiaque.');
      if ((x = r('bhcg', 3)) && x.value > 5 && ctx.female) A('info', x, 'β-hCG positive : ' + fmt(x.value) + ' UI/L', 'Grossesse : échographie de datation, groupe sanguin, revoir les traitements tératogènes (voir le motif de consultation). Douleur ou saignement : éliminer une grossesse extra-utérine.', { exam: ['Échographie pelvienne'] });
      if ((x = r('hdl', 12)) && x.value < 0.4) A('info', x, 'HDL-cholestérol bas : ' + fmt(x.value) + ' g/L', 'Marqueur de syndrome métabolique : tabac, sédentarité, obésité, hypertriglycéridémie, diabète. Hygiène de vie, évaluation du risque cardiovasculaire global.');
      if ((x = r('upcr', 12)) && x.value > 15) A(x.value > 50 ? 'warning' : 'info', x, 'Protéinurie : ' + fmt(x.value) + ' mg/mmol', 'À confirmer sur deux échantillons : maladie rénale chronique, diabète, hypertension, glomérulopathie. Au-delà de 50 mg/mmol ou associée à une hématurie : avis néphrologique ; IEC ou sartan si hypertension ou diabète.', { exam: ['Créatinine', 'Bandelette urinaire'] });
      if ((x = r('tca', 6)) && x.value > 45 && !ctx.takes('avk') && !ctx.takes('aod')) A('info', x, 'TCA allongé : ' + fmt(x.value) + ' s', 'Sans héparine : déficit en facteurs de la voie intrinsèque (hémophilie, maladie de Willebrand) ou anticoagulant circulant lupique (thrombose ou fausses couches) : mélange, dosage des facteurs VIII, IX, XI, XII, avis hématologique avant tout geste invasif.', { exam: ['TP', 'Facteurs VIII IX XI XII'] });
      if ((x = r('homoc', 12)) && x.value > 15) A('info', x, 'Homocystéine élevée : ' + fmt(x.value) + ' µmol/L', 'Carence en B12 ou folates, insuffisance rénale, hypothyroïdie, médicaments (méthotrexate, metformine) : doser B12 et folates et corriger.', { exam: ['Vitamine B12', 'Folates'] });
    },
  });
  return C;
});
