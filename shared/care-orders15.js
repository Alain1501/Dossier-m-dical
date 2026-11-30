/* Ordonnances rédigées, lot 15 : lettres d'adressage par situation (hépato-gastro-entérologie, endocrinologie, hématologie, gynécologie, etc.) et antibiothérapie de l'enfant. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F;
  const kg = function (c) { return c.weight && c.weight.value ? Number(c.weight.value) : null; };

  /* id : [spécialité, urgence, note, déclencheur éventuel] */
  const LETTRES = {
    'hepatite-b': ['Hépatologie', 'normal', 'Adresser avec le bilan initial de l\'hépatite B pour décider d\'un traitement.'],
    'hepatite-c': ['Hépatologie', 'normal', 'Charge virale positive : adresser à l\'hépatologue pour le traitement antiviral.', /positi|charge virale|arn/],
    'nash': ['Gastro-entérologie', 'normal', 'Résultats en faveur d\'une fibrose hépatique.', /fibrose|fib.?4|elastometrie|fibroscan/],
    'csp': ['Hépato-gastro-entérologie d\'un centre de compétence', 'normal', 'Bilan initial pour affirmer le diagnostic de cholangite sclérosante primitive.'],
    'hepatite-auto-immune': ['Gastro-entérologie d\'un centre de compétence de l\'hépatite auto-immune', 'normal', 'Adresser avec le bilan et les anticorps. La ponction-biopsie hépatique est discutée par le spécialiste.'],
    'hnf': ['Centre expert des tumeurs bénignes du foie', 'normal', 'Diagnostic d\'hyperplasie nodulaire focale incertain ou symptômes hépatiques.', /incertain|douleur|symptome|volumineux/],
    'hemangiome-hepatique': ['Gastro-entérologie', 'normal', 'Avis spécialisé au diagnostic pour ne pas méconnaître une autre lésion.'],
    'acromegalie': ['Centre de compétence ou de référence des maladies rares de l\'hypophyse', 'rapide', 'Suspicion d\'acromégalie ou IGF-1 élevée.'],
    'cushing': ['Endocrinologie d\'un centre de compétence', 'rapide', 'Tout bilan anormal ou doute diagnostique de syndrome de Cushing.'],
    'hyperaldosteronisme': ['Endocrinologie ou hypertensiologie', 'normal', 'Suspicion d\'hyperaldostéronisme primaire : bilan étiologique.'],
    'hyperparathyroidie': ['Endocrinologie', 'normal', 'Hyperparathyroïdie primaire ou bilan atypique.'],
    'insuffisance-surrenale': ['Endocrinologie', 'rapide', 'Suivi spécialisé de l\'insuffisance surrénale avec le bilan complémentaire.'],
    'polyglobulie': ['Hématologie', 'normal', 'Poursuite du bilan diagnostique de la polyglobulie.'],
    'thrombocytose': ['Hématologie', 'normal', 'Thrombocytose sans cause réactionnelle ni étiologie évidente : recherche des mutations JAK2, CALR, MPL et BCR-ABL.'],
    'lymphopenie': ['Hématologie', 'normal', 'Lymphopénie persistante après le bilan initial.'],
    'llc': ['Hématologie', 'normal', 'Hyperlymphocytose supérieure à 4 G/L.'],
    'lymphome': ['Hématologie ou oncologie hospitalière, en semi-urgence', 'rapide', 'Suspicion de lymphome non hodgkinien : diagnostic anatomopathologique.'],
    'leucemie-aigue': ['Hématologie hospitalière, hospitalisation immédiate', 'urgent', 'Suspicion de leucémie aiguë : appel immédiat de l\'hématologue.'],
    'chondrocalcinose': ['Rhumatologie', 'normal', 'Chondrocalcinose avant 50 ans, polyarthrite ou épaule douloureuse chronique avec calcifications.'],
    'amenorrhee': ['Endocrinologie et gynécologie', 'normal', 'Toute aménorrhée, spanioménorrhée ou oligoménorrhée. Caryotype si syndrome de Turner ou insuffisance ovarienne prématurée suspectés.'],
    'infertilite': ['Assistance médicale à la procréation', 'normal', 'Après 6 mois de rapports non protégés chez la femme de plus de 35 ans ou avec facteur de risque, 12 mois avant 35 ans.'],
    'ioP': ['Centre de référence des maladies gynécologiques rares', 'normal', 'Ménopause précoce : avis endocrinologique systématique. Traitement hormonal substitutif jusqu\'à l\'âge de la ménopause naturelle.'],
    'hirsutisme': ['Endocrinologie', 'normal', 'Signe d\'hyperandrogénie ou de virilisation, hirsutisme sévère ou échec de la contraception associée à la spironolactone.', /virilisation|severe|sevère|echec|hyperandrogen/],
    'ilmi': ['Orthopédie pédiatrique', 'normal', 'Inégalité de plus de 1 cm pendant la croissance, ou de plus de 2 cm en fin de croissance.'],
    'raynaud': ['Médecine interne', 'normal', 'Doute diagnostique ou bilan biologique anormal.', /doute|anormal|capillaroscopie|auto.?anticorps|ulcere/],
    'pericardite': ['Cardiologie : consultation à 1 mois avec CRP, ECG et échocardiographie', 'normal', 'Contrôle à J7 avec CRP. Arrêt de l\'activité physique jusqu\'à normalisation des bilans.'],
    'canal-lombaire-etroit': ['Neurologie', 'normal', 'Canal lombaire étroit confirmé sur les données clinico-radiologiques.'],
    'gynecomastie': ['Endocrinologie', 'normal', 'Doute diagnostique ou étiologie spécialisée. Urologie si échographie testiculaire anormale.'],
    'andropause': ['Endocrinologie', 'normal', 'Testostérone basse persistante avec bilan complémentaire (LH, hématocrite, PSA, prolactine).', /basse|persistante|anormal/],
    'hematurie': ['Urologie', 'rapide', 'Hématurie sans infection urinaire. Néphrologie pour biopsie rénale si hématurie glomérulaire.'],
    'alopecie': ['Dermatologie', 'normal', 'Doute diagnostique, échec du traitement ou lésions du cuir chevelu inflammatoires.', /doute|echec|inflammatoire|cicatriciel|plaque/],
    'vitiligo': ['Dermatologie', 'normal', 'Suspicion de vitiligo : examen à la lampe de Wood. Semi-urgence si évolution rapide.'],
    'prurit': ['Dermatologie : photothérapie UVB', 'normal', 'Prurit chronique résistant au traitement.', /resistan|chronique|echec/],
    'ecoulement-mamelonnaire': ['Gynécologie', 'rapide', 'Écoulement unilatéral du sein : adresser avec les résultats de la mammographie et de l\'échographie.'],
    'paget': ['Rhumatologie ou orthopédie', 'normal', 'Bilan en faveur de la maladie de Paget : décision de traitement spécialisée.'],
    'fracture-vertebrale': ['Rhumatologie', 'normal', 'Douleurs sévères ou résistantes, ou signe de malignité (IRM du rachis en semi-urgence).', /malignite|resistan|severe|cancer|amaigrissement/],
    'amylose': ['Hématologie, médecine interne ou néphrologie', 'rapide', 'Suspicion d\'amylose AL : diagnostic par biopsie et myélogramme.'],
    'hf': ['Cardiologie ou centre de référence de l\'hypercholestérolémie familiale', 'normal', 'Signes cliniques (xanthomes, arc cornéen) avec LDL proche de 4 g/L : centre de référence sans délai.']
  };
  Object.keys(LETTRES).forEach(function (id) {
    const L = LETTRES[id];
    ord(id, function (c) {
      if (L[3] && !L[3].test(c.motifText || '')) return {};
      return { lettre: [o(L[0], F, { urgency: L[1], note: L[2] })] };
    });
  });

  /* Infection urinaire de l'enfant */
  rx('infection-urinaire-enfant', [
    { when: function (c) { return c.child && (c.months == null || c.months >= 3) && !c.has('g6pd') && !re(/hospitalis|uropathie|immunodepress|lithiase|septi/)(c); },
      label: 'Cotrimoxazole, suspension buvable', kind: 'free',
      text: c => '30 mg/kg/j de sulfaméthoxazole en 2 prises pendant 5 jours' + (kg(c) ? ', soit ' + (Math.round(kg(c) * 30 / 2 * 10) / 10) + ' mg par prise (maximum 1,6 g/j)' : ' (poids à peser, maximum 1,6 g/j)'),
      note: 'Cystite de l\'enfant, première intention de la fiche, ECBU avant le traitement. Hospitalisation si moins de 3 mois, uropathie, immunodépression, lithiase, altération de l\'état général ou suspicion de sepsis.', src: F },
  ]);
  ord('infection-urinaire-enfant', function (c) {
    const r = { lettre: [], bio: [] };
    r.bio.push(o('ECBU, avant toute antibiothérapie', F, { note: 'Prélèvement par poche ou sondage selon l\'âge.' }));
    if (c.neonate || (c.months != null && c.months < 3) || re(/uropathie|immunodepress|lithiase|septi|alteration de l etat general|hospitalis/)(c)) r.lettre.push(o('Urgences pédiatriques : hospitalisation', F, { urgency: 'urgent', note: 'Moins de 3 mois, uropathie, immunodépression, lithiase, altération de l\'état général ou suspicion de sepsis.' }));
    return r;
  });

  return C;
});
