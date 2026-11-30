(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMBioDict = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /*
   * Dictionnaire des examens de biologie courants en médecine générale.
   * code : identifiant stable. unit : unité de référence pour les règles. conv : facteurs pour passer d'une autre unité à l'unité de référence.
   * names : intitulés possibles dans les comptes rendus (sans accents, en minuscules, comparés au début de la ligne).
   * kind 'q' : résultat qualitatif (positif, négatif...).
   */
  function A(code, label, group, unit, names, extra) { return Object.assign({ code: code, label: label, group: group, unit: unit, names: names, kind: 'n' }, extra || {}); }
  function Q(code, label, group, names) { return { code: code, label: label, group: group, unit: '', names: names, kind: 'q' }; }

  const LIST = [
    // Numération formule sanguine
    A('hb', 'Hémoglobine', 'NFS', 'g/dL', ['hemoglobine', 'hb'], { conv: { 'g/l': 0.1, 'mmol/l': 1.611 } }),
    A('ht', 'Hématocrite', 'NFS', '%', ['hematocrite', 'ht']),
    A('hematies', 'Hématies', 'NFS', 'T/L', ['hematies', 'globules rouges', 'erythrocytes'], { conv: { '10^12/l': 1, '10e12/l': 1, 'millions/mm3': 1, 'm/mm3': 1, 'tera/l': 1 } }),
    A('vgm', 'VGM', 'NFS', 'fL', ['vgm', 'v.g.m.', 'volume globulaire moyen']),
    A('tcmh', 'TCMH', 'NFS', 'pg', ['tcmh', 't.c.m.h.', 'teneur corpusculaire moyenne']),
    A('ccmh', 'CCMH', 'NFS', 'g/dL', ['ccmh', 'c.c.m.h.', 'concentration corpusculaire moyenne'], { conv: { 'g/l': 0.1 } }),
    A('idr', 'IDR', 'NFS', '%', ['idr', 'indice de distribution']),
    A('gb', 'Leucocytes', 'NFS', 'G/L', ['leucocytes', 'leucocyte', 'globules blancs'], { conv: { '10^9/l': 1, '10e9/l': 1, '/mm3': 0.001, 'giga/l': 1, '/µl': 0.001, '/ul': 0.001 } }),
    A('pnn', 'Polynucléaires neutrophiles', 'NFS', 'G/L', ['polynucleaires neutrophiles', 'neutrophiles', 'pnn'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    A('pne', 'Polynucléaires éosinophiles', 'NFS', 'G/L', ['polynucleaires eosinophiles', 'eosinophiles', 'pne'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    A('pnb', 'Polynucléaires basophiles', 'NFS', 'G/L', ['polynucleaires basophiles', 'basophiles', 'pnb'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    A('lymph', 'Lymphocytes', 'NFS', 'G/L', ['lymphocytes'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    A('mono', 'Monocytes', 'NFS', 'G/L', ['monocytes'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    A('plq', 'Plaquettes', 'NFS', 'G/L', ['plaquettes', 'thrombocytes'], { conv: { '10^9/l': 1, '10e9/l': 1, '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001, 'giga/l': 1 } }),
    A('reti', 'Réticulocytes', 'NFS', 'G/L', ['reticulocytes'], { conv: { '/mm3': 0.001, '/µl': 0.001, '/ul': 0.001 } }),
    // Glycémie, rein, ionogramme
    A('glyc', 'Glycémie à jeun', 'Glycémie', 'g/L', ['glycemie a jeun', 'glycemie', 'glucose'], { conv: { 'mmol/l': 0.18016, 'mg/dl': 0.01 } }),
    A('hba1c', 'HbA1c', 'Glycémie', '%', ['hemoglobine glyquee', 'hemoglobine glycosylee', 'hba1c', 'hb a1c', 'a1c'], { conv: { 'mmol/mol': 'hba1c' } }),
    A('uree', 'Urée', 'Rein', 'g/L', ['uree sanguine', 'uree'], { conv: { 'mmol/l': 0.06006 } }),
    A('creat', 'Créatinine', 'Rein', 'µmol/L', ['creatinine'], { conv: { 'mg/l': 8.84, 'mg/dl': 88.4, 'umol/l': 1, 'µmol/l': 1 } }),
    A('dfg', 'DFG estimé', 'Rein', 'mL/min/1,73 m²', ['dfge (formule ckd epi)', 'dfge formule ckd epi', 'estimation du dfg', 'estimation dfg', 'debit de filtration glomerulaire', 'dfg', 'clairance de la creatinine', 'clairance', 'egfr', 'ckd-epi', 'ckd epi', 'mdrd'], { conv: { 'ml/min': 1, 'ml/mn': 1 } }),
    A('na', 'Sodium', 'Ionogramme', 'mmol/L', ['sodium', 'natremie', 'na+']),
    A('k', 'Potassium', 'Ionogramme', 'mmol/L', ['potassium', 'kaliemie', 'k+']),
    A('cl', 'Chlorures', 'Ionogramme', 'mmol/L', ['chlorures', 'chlore', 'cl-']),
    A('bicar', 'Bicarbonates', 'Ionogramme', 'mmol/L', ['bicarbonates', 'reserve alcaline', 'co2 total']),
    A('ca', 'Calcium', 'Ionogramme', 'mmol/L', ['calcium total', 'calcemie', 'calcium'], { conv: { 'mg/l': 0.02495, 'mg/dl': 0.2495 } }),
    A('caic', 'Calcium corrigé', 'Ionogramme', 'mmol/L', ['calcium corrige', 'calcemie corrigee']),
    A('phos', 'Phosphore', 'Ionogramme', 'mmol/L', ['phosphore', 'phosphatemie', 'phosphates'], { conv: { 'mg/l': 0.03229 } }),
    A('mg', 'Magnésium', 'Ionogramme', 'mmol/L', ['magnesium', 'magnesemie', 'mg'], { conv: { 'mg/l': 0.04114 } }),
    A('urate', 'Acide urique', 'Rein', 'µmol/L', ['acide urique', 'uricemie'], { conv: { 'mg/l': 5.948, 'mg/dl': 59.48 } }),
    A('prot', 'Protéines totales', 'Biochimie', 'g/L', ['proteines totales', 'proteinemie', 'proteines']),
    A('alb', 'Albumine', 'Biochimie', 'g/L', ['albumine', 'albuminemie'], { conv: { 'g/dl': 10 } }),
    // Lipides
    A('chol', 'Cholestérol total', 'Lipides', 'g/L', ['cholesterol total', 'cholesterol'], { conv: { 'mmol/l': 0.3867, 'mg/dl': 0.01 } }),
    A('hdl', 'HDL cholestérol', 'Lipides', 'g/L', ['cholesterol hdl', 'hdl cholesterol', 'hdl-cholesterol', 'hdl'], { conv: { 'mmol/l': 0.3867, 'mg/dl': 0.01 } }),
    A('ldl', 'LDL cholestérol', 'Lipides', 'g/L', ['cholesterol ldl', 'ldl cholesterol', 'ldl-cholesterol', 'ldl calcule', 'ldl'], { conv: { 'mmol/l': 0.3867, 'mg/dl': 0.01 } }),
    A('nonhdl', 'Cholestérol non-HDL', 'Lipides', 'g/L', ['cholesterol non hdl', 'non hdl', 'non-hdl'], { conv: { 'mmol/l': 0.3867, 'mg/dl': 0.01 } }),
    A('tg', 'Triglycérides', 'Lipides', 'g/L', ['triglycerides', 'triglyceridemie'], { conv: { 'mmol/l': 0.8857, 'mg/dl': 0.01 } }),
    // Foie
    A('asat', 'ASAT', 'Foie', 'UI/L', ['asat', 'a.s.a.t', 'got', 'transaminases asat', 'aspartate'], { conv: { 'u/l': 1 } }),
    A('alat', 'ALAT', 'Foie', 'UI/L', ['alat', 'a.l.a.t', 'gpt', 'transaminases alat', 'alanine'], { conv: { 'u/l': 1 } }),
    A('ggt', 'Gamma-GT', 'Foie', 'UI/L', ['gamma gt', 'gamma-gt', 'gamma glutamyl', 'ggt'], { conv: { 'u/l': 1 } }),
    A('pal', 'Phosphatases alcalines', 'Foie', 'UI/L', ['phosphatases alcalines', 'phosphatase alcaline', 'pal'], { conv: { 'u/l': 1 } }),
    A('bilit', 'Bilirubine totale', 'Foie', 'µmol/L', ['bilirubine totale', 'bilirubine'], { conv: { 'mg/l': 1.71, 'mg/dl': 17.1 } }),
    A('bilic', 'Bilirubine conjuguée', 'Foie', 'µmol/L', ['bilirubine conjuguee', 'bilirubine directe'], { conv: { 'mg/l': 1.71 } }),
    A('ldh', 'LDH', 'Biochimie', 'UI/L', ['ldh', 'lactate deshydrogenase'], { conv: { 'u/l': 1 } }),
    A('cpk', 'CPK', 'Biochimie', 'UI/L', ['cpk', 'creatine kinase', 'ck', 'creatine phosphokinase'], { conv: { 'u/l': 1 } }),
    A('lipase', 'Lipase', 'Biochimie', 'UI/L', ['lipase'], { conv: { 'u/l': 1 } }),
    A('amyl', 'Amylase', 'Biochimie', 'UI/L', ['amylase'], { conv: { 'u/l': 1 } }),
    // Inflammation, fer, vitamines
    A('crp', 'CRP', 'Inflammation', 'mg/L', ['proteine c reactive', 'proteine c-reactive', 'crp us', 'crp'], { conv: { 'mg/dl': 10 } }),
    A('vs', 'VS', 'Inflammation', 'mm', ['vitesse de sedimentation', 'vs 1ere heure', 'v.s.', 'vs']),
    A('fib', 'Fibrinogène', 'Hémostase', 'g/L', ['fibrinogene']),
    A('ferr', 'Ferritine', 'Fer', 'µg/L', ['ferritine'], { conv: { 'ng/ml': 1, 'pmol/l': 0.445, 'µg/l': 1, 'ug/l': 1 } }),
    A('fer', 'Fer sérique', 'Fer', 'µmol/L', ['fer serique', 'sideremie', 'fer'], { conv: { 'µg/dl': 0.179, 'ug/dl': 0.179, 'mg/l': 17.9 } }),
    A('cst', 'Coefficient de saturation de la transferrine', 'Fer', '%', ['coefficient de saturation', 'saturation de la transferrine', 'cst']),
    A('transf', 'Transferrine', 'Fer', 'g/L', ['transferrine']),
    A('b12', 'Vitamine B12', 'Vitamines', 'pmol/L', ['vitamine b12', 'vitamine b 12', 'cobalamine', 'b12'], { conv: { 'pg/ml': 0.738, 'ng/l': 0.738 } }),
    A('b9', 'Folates (B9)', 'Vitamines', 'nmol/L', ['vitamine b9', 'folates serique', 'folates', 'acide folique'], { conv: { 'ng/ml': 2.266, 'µg/l': 2.266, 'ug/l': 2.266 } }),
    A('vitd', 'Vitamine D (25-OH)', 'Vitamines', 'ng/mL', ['vit d 25 oh', 'vit d 25-oh', 'vit d', 'vitamine d', '25 oh vitamine d', '25-oh vitamine d', '25 hydroxy vitamine d', '25-hydroxy vitamine d', 'vitamine d 25 oh', 'vitamine d 25-oh', 'vitamine d (25 oh)', 'vitamine d (25-oh)', 'vitamine d3', 'vitamine d 25', 'vitamine d', '25 oh d', '25(oh)d'], { conv: { 'nmol/l': 0.4006, 'ug/l': 1, 'µg/l': 1 } }),
    // Endocrinologie
    A('tsh', 'TSH', 'Thyroïde', 'mUI/L', ['tsh ultrasensible', 'tsh us', 'thyreostimuline', 'tsh'], { conv: { 'µui/ml': 1, 'uui/ml': 1, 'miu/l': 1, 'mui/l': 1 } }),
    A('t4l', 'T4 libre', 'Thyroïde', 'pmol/L', ['t4 libre', 'thyroxine libre', 'ft4', 't4l'], { conv: { 'ng/dl': 12.87, 'ng/l': 1.287 } }),
    A('t3l', 'T3 libre', 'Thyroïde', 'pmol/L', ['t3 libre', 'triiodothyronine libre', 'ft3', 't3l'], { conv: { 'pg/ml': 1.536, 'ng/l': 1.536 } }),
    A('psa', 'PSA total', 'Prostate', 'µg/L', ['psa total', 'antigene prostatique specifique', 'psa'], { conv: { 'ng/ml': 1 } }),
    A('testo', 'Testostérone', 'Hormones', 'nmol/L', ['testosterone totale', 'testosterone'], { conv: { 'ng/ml': 3.467, 'ng/dl': 0.03467, 'µg/l': 3.467 } }),
    A('e2', 'Estradiol', 'Hormones', 'pmol/L', ['estradiol', 'oestradiol'], { conv: { 'pg/ml': 3.671, 'ng/l': 3.671 } }),
    A('fsh', 'FSH', 'Hormones', 'UI/L', ['fsh'], { conv: { 'mui/ml': 1, 'miu/ml': 1, 'u/l': 1 } }),
    A('lh', 'LH', 'Hormones', 'UI/L', ['lh'], { conv: { 'mui/ml': 1, 'miu/ml': 1, 'u/l': 1 } }),
    A('prl', 'Prolactine', 'Hormones', 'µg/L', ['prolactine'], { conv: { 'ng/ml': 1, 'mui/l': 0.0472 } }),
    A('cort', 'Cortisol', 'Hormones', 'nmol/L', ['cortisol'], { conv: { 'µg/dl': 27.59, 'ug/dl': 27.59, 'ng/ml': 2.759 } }),
    A('pth', 'PTH', 'Hormones', 'pg/mL', ['pth', 'parathormone'], { conv: { 'ng/l': 1, 'pmol/l': 9.43 } }),
    A('bhcg', 'β-hCG', 'Hormones', 'UI/L', ['beta hcg', 'bhcg', 'hcg plasmatique', 'hcg'], { conv: { 'mui/ml': 1, 'miu/ml': 1 } }),
    // Hémostase, cardiaque
    A('tp', 'TP', 'Hémostase', '%', ['taux de prothrombine', 'tp']),
    A('inr', 'INR', 'Hémostase', '', ['inr']),
    A('tca', 'TCA', 'Hémostase', 's', ['temps de cephaline', 'tca']),
    A('dd', 'D-dimères', 'Hémostase', 'µg/L', ['d-dimeres', 'd dimeres', 'ddimeres'], { conv: { 'ng/ml': 1, 'mg/l': 1000 } }),
    A('bnp', 'NT-proBNP', 'Cardiaque', 'ng/L', ['nt-probnp', 'nt probnp', 'ntprobnp', 'bnp'], { conv: { 'pg/ml': 1, 'pmol/l': 8.457 } }),
    A('tropo', 'Troponine', 'Cardiaque', 'ng/L', ['troponine us', 'troponine ultrasensible', 'troponine i', 'troponine t', 'troponine'], { conv: { 'ng/ml': 1000, 'µg/l': 1000, 'pg/ml': 1 } }),
    A('homoc', 'Homocystéine', 'Biochimie', 'µmol/L', ['homocysteine']),
    A('ins', 'Insuline', 'Glycémie', 'mUI/L', ['insulinemie', 'insuline'], { conv: { 'pmol/l': 0.1667, 'µui/ml': 1 } }),
    // Urines
    A('acr', 'Albuminurie sur échantillon (rapport albumine/créatinine)', 'Urines', 'mg/mmol', ['rapport albumine/creatinine', 'rapport albumine creatinine', 'albuminurie sur echantillon', 'rapport albuminurie/creatininurie', 'microalbuminurie', 'albuminurie'], { conv: { 'mg/g': 0.113 } }),
    A('upcr', 'Rapport protéinurie/créatininurie', 'Urines', 'mg/mmol', ['rapport proteinurie/creatininurie', 'rapport proteines/creatinine', 'proteinurie/creatininurie']),
    // Sérologies et infections (résultats qualitatifs)
    Q('vih', 'Sérologie VIH', 'Sérologies', ['serologie vih', 'vih 1 + 2', 'vih 1 et 2', 'vih 1/2', 'vih', 'hiv', 'anticorps anti-vih']),
    Q('aghbs', 'Ag HBs', 'Sérologies', ['antigene hbs', 'ag hbs', 'aghbs']),
    Q('achbs', 'Ac anti-HBs', 'Sérologies', ['anticorps anti-hbs', 'ac anti-hbs', 'ac anti hbs', 'anti-hbs']),
    Q('achbc', 'Ac anti-HBc', 'Sérologies', ['anticorps anti-hbc', 'ac anti-hbc', 'ac anti hbc', 'anti-hbc']),
    Q('vhc', 'Sérologie VHC', 'Sérologies', ['serologie vhc', 'anticorps anti-vhc', 'ac anti-vhc', 'ac anti vhc', 'anti-vhc', 'vhc', 'hepatite c']),
    Q('syph', 'Sérologie syphilis', 'Sérologies', ['syphilis', 'tpha', 'vdrl', 'treponema']),
    Q('chlam', 'PCR Chlamydia', 'Infections', ['chlamydia trachomatis', 'chlamydia']),
    Q('gono', 'PCR gonocoque', 'Infections', ['neisseria gonorrhoeae', 'gonocoque']),
    Q('toxoigg', 'Toxoplasmose IgG', 'Sérologies', ['toxoplasmose igg']),
    Q('rub', 'Rubéole IgG', 'Sérologies', ['rubeole igg', 'rubeole']),
    Q('hbpcr', 'Test urinaire', 'Urines', ['bandelette urinaire']),
  ];

  /* Extension du dictionnaire (hémostase, hormones, marqueurs, auto-immunité, sérologies, urines, médicaments...). */
  try {
    const EXT = (typeof module === 'object' && module.exports) ? require('./bio-dict-ext') : (typeof window !== 'undefined' ? window.DMBioDictExt : null);
    if (EXT) EXT.build(A, Q).forEach(function (e) { if (!LIST.some(function (x) { return x.code === e.code; })) LIST.push(e); });
  } catch (_) { /* extension absente */ }

  const norm = function (s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
  };
  /* Même normalisation sans toucher aux espaces : la longueur est conservée, on peut donc repérer la suite du texte d'origine. */
  const norm1 = function (s) {
    return String(s).replace(/[\u0300-\u036f]/g, function () { return ''; }).replace(/[’']/g, ' ').replace(/./gu, function (c) {
      return c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().charAt(0) || c;
    });
  };

  const index = [];
  LIST.forEach(function (a) {
    a.names.forEach(function (n) { index.push({ key: norm(n), a: a }); });
  });
  // Les noms les plus longs d'abord pour que « calcium corrige » passe avant « calcium ».
  index.sort(function (x, y) { return y.key.length - x.key.length; });

  const byCode = {};
  LIST.forEach(function (a) { byCode[a.code] = a; });

  /* Cherche l'examen au début d'une ligne. Renvoie { analyte, rest } où rest est la suite non normalisée. */
  function matchStart(line) {
    const n = norm1(line);
    for (let i = 0; i < index.length; i++) {
      const k = index[i].key;
      if (n.indexOf(k) === 0) {
        const next = n.charAt(k.length);
        if (next === '' || /[\s:.,(\[\/*+<>=0-9-]/.test(next) === true || next === ' ') {
          // Les abréviations courtes ne doivent pas être le début d'un mot plus long.
          if (/[a-z]/.test(next)) continue;
          return { analyte: index[i].a, length: k.length };
        }
      }
    }
    return null;
  }

  /* Conversion vers l'unité de référence. */
  function toRef(code, value, unit) {
    const a = byCode[code];
    if (!a || a.kind !== 'n' || value == null || !isFinite(value)) return { value: value, unit: unit || (a ? a.unit : ''), converted: false };
    const u = norm(unit || '').replace(/\s+/g, '').replace('µ', 'µ');
    const ref = norm(a.unit).replace(/\s+/g, '');
    if (!u || u === ref) return { value: value, unit: a.unit, converted: false };
    const conv = a.conv || {};
    const f = conv[u];
    if (f === 'hba1c') return { value: Math.round(((value / 10.929) + 2.15) * 10) / 10, unit: a.unit, converted: true };
    if (typeof f === 'number') return { value: Math.round(value * f * 1000) / 1000, unit: a.unit, converted: true };
    return { value: value, unit: unit, converted: false, unknownUnit: true };
  }

  return { LIST: LIST, byCode: byCode, norm: norm, norm1: norm1, matchStart: matchStart, toRef: toRef };
});
