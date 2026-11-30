/*
 * Fiches de la bibliothèque transformées en conduites à tenir : suspicion de cancer, bilan initial et orientation.
 * Aucune prescription : la prise en charge relève du centre de lutte contre le cancer.
 * Seuils issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesCancers) return C;
  C._fichesCancers = true;
  const R = 'recommandations/';

  function cancer(id, label, slug, match, urgence, bilan, exam, opts) {
    const o = opts || {};
    C.fiche({
      id: id, label: label, lib: R + slug, match: match, when: o.when,
      alerts: [{ sev: o.sev || 'warning', title: label + ' : ' + urgence, text: o.text || 'Bilan initial puis orientation vers le centre de lutte contre le cancer. Après confirmation : ALD n°30, RCP, annonce, mise à jour des antécédents.', key: 'orient' }].concat(o.alerts || []),
      steps: [{ phase: 'examens', title: 'Bilan initial', key: 'bilan', text: bilan, exam: exam }],
      rx: [],
    });
  }

  cancer('cancer-endometre', 'Suspicion de cancer de l\'endomètre', 'cancer-endometre', [/cancer (de l.?)?endometre/, /metrorragies? (apres la menopause|post.?menopausiques?)/, /saignements? post.?menopausiques?/],
    'bilan au plus vite', 'Échographie pelvienne sus-pubienne et endovaginale au plus vite. Pas de dépistage du cancer de l\'endomètre.', ['Échographie pelvienne'],
    { when: function (c) { return c.female; }, sev: 'danger', text: 'Tout saignement après la ménopause impose une échographie pelvienne et un avis gynécologique.' });
  cancer('cancer-estomac', 'Suspicion de cancer de l\'estomac', 'cancer-estomac', [/cancer (de l.?)?estomac/, /cancer gastrique/],
    'semi-urgence', 'Endoscopie œso-gastro-duodénale, bilan biologique général et hépatique, scanner thoraco-abdomino-pelvien injecté selon la clinique. Dépistage des apparentés du premier degré (test respiratoire avant 45 ans, fibroscopie au-delà).', ['Endoscopie œso-gastro-duodénale', 'Bilan hépatique', 'NFS']);
  cancer('cancer-ovaire', 'Suspicion de cancer de l\'ovaire', 'cancer-ovaire', [/cancer (de l.?)?ovaire/, /masse ovarienne/, /kyste ovarien suspect/],
    'avis spécialisé', 'Échographie pelvienne, CA 125 selon contexte, avis gynécologique. Antécédents familiaux (BRCA) : consultation d\'oncogénétique.', ['Échographie pelvienne'], { when: function (c) { return c.female; } });
  cancer('cancer-pancreas', 'Suspicion de cancer du pancréas', 'cancer-pancreas', [/cancer (du )?pancreas/, /ictere indolore/],
    'semi-urgence', 'Scanner abdomino-pelvien injecté en semi-urgence et bilan biologique général et hépatique. Signes : douleurs pancréatiques, amaigrissement > 10 %, ictère ou cholestase récente.', ['Scanner abdomino-pelvien injecté', 'Bilan hépatique']);
  cancer('cancer-rein', 'Suspicion de cancer du rein', 'cancer-rein', [/cancer (du )?rein/, /masse (lombaire|renale)/],
    'semi-urgence', 'NFS, créatinine et DFG, scanner abdominal injecté. Avis urologique en centre de lutte contre le cancer. Scanner thoracique au moindre doute.', ['NFS', 'Créatininémie', 'Scanner abdominal injecté']);
  cancer('cancer-testicule', 'Suspicion de cancer du testicule', 'cancer-testicule', [/cancer (du )?testicule/, /masse testiculaire/, /boule (au|du) testicule/],
    'avis urologique rapide', 'Échographie testiculaire. Si anormale : AFP, β-hCG, LDH, scanner thoraco-abdomino-pelvien et avis urologique rapide. Rechercher une gynécomastie.', ['Échographie testiculaire', 'AFP', 'β-hCG', 'LDH'], { when: function (c) { return c.male; }, sev: 'danger' });
  cancer('cancer-thyroide', 'Suspicion de cancer de la thyroïde', 'cancer-thyroide', [/cancer (de la )?thyroide/, /bethesda/],
    'semi-urgence', 'NFS, TSH, échographie cervicale. Nodules Bethesda IV, V et VI ou nodule compliqué : centre de lutte contre le cancer en semi-urgence.', ['NFS', 'TSH', 'Échographie cervicale']);
  cancer('cancer-vessie', 'Suspicion de cancer de la vessie', 'cancer-vessie', [/cancer (de la )?vessie/, /hematurie macroscopique/],
    'semi-urgence', 'NFS, créatinine, cytologie urinaire (hors urines du matin), échographie des voies urinaires, puis cystoscopie diagnostique chez l\'urologue. Rechercher une exposition professionnelle et le tabac.', ['NFS', 'Créatininémie', 'Cytologie urinaire', 'Échographie des voies urinaires']);
  cancer('lymphome', 'Suspicion de lymphome', 'lymphomes-non-hodgkiniens', [/lymphome/, /adenopathies? (persistantes?|multiples|suspectes?)/, /ganglions? (persistants?|durs)/],
    'semi-urgence', 'NFS, CRP, LDH, ionogramme, bilan rénal, frottis sanguin, radiographie pulmonaire, scanner cervico-thoraco-abdomino-pelvien. Biopsie ganglionnaire diagnostique et prise en charge en hématologie ou oncologie.', ['NFS', 'CRP', 'LDH', 'Ionogramme sanguin', 'Créatininémie', 'Scanner cervico-thoraco-abdomino-pelvien']);
  cancer('leucemie-aigue', 'Suspicion de leucémie aiguë', 'leucemie-aigue-adulte', [/leucemie aigue/, /blastes/, /pancytopenie/],
    'urgence', 'NFS en urgence avec frottis. Cytopénies, blastes ou pancytopénie : hospitalisation en hématologie sans délai.', ['NFS', 'Frottis sanguin'], { sev: 'danger', text: 'Urgence diagnostique et thérapeutique : adresser en hématologie sans délai.' });
  cancer('llc', 'Leucémie lymphoïde chronique', 'leucemie-lymphoide-chronique', [/leucemie lymphoide chronique/, /\bllc\b/, /hyperlymphocytose/],
    'bilan diagnostique', 'NFS, frottis sanguin, immunophénotypage des lymphocytes sanguins. Avis hématologique.', ['NFS', 'Frottis sanguin', 'Immunophénotypage lymphocytaire']);
  cancer('chc', 'Nodule hépatique, carcinome hépatocellulaire', 'carcinome-hepatocellulaire', [/carcinome hepatocellulaire/, /\bchc\b/, /nodule (du )?foie/, /nodule hepatique/],
    'avis hépatologique en semi-urgence', 'Bilan hépatique, sérologies des hépatites, consommation d\'alcool (AUDIT-C), IRM hépatique ou scanner multiphasique, RCP dans le mois. Cirrhose : échographie-doppler tous les 6 mois avec alpha-fœtoprotéine.', ['Bilan hépatique', 'Sérologie VHB', 'Sérologie VHC', 'IRM hépatique', 'Alpha-fœtoprotéine']);

  /* Cirrhose : dépistage du carcinome hépatocellulaire */
  C.addRule({
    id: 'chc-depistage', lib: R + 'carcinome-hepatocellulaire',
    run: function (ctx, K) {
      if (!ctx.has('cirrhose')) return;
      K.due('Cirrhose : échographie hépatique tous les 6 mois', 'Dépistage du carcinome hépatocellulaire par échographie-doppler abdominale tous les 6 mois, probablement associée à l\'alpha-fœtoprotéine, si un traitement est envisageable.', { key: 'chc-depist', severity: 'info', because: 'cirrhose notée', lib: R + 'carcinome-hepatocellulaire', libLabel: 'Carcinome hépatocellulaire' });
    },
  });
  return C;
});
