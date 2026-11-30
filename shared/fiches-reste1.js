/*
 * Fiches de la bibliothèque transformées en conduites à tenir : os et orthopédie, pédiatrie de suivi,
 * hépato-gastro-entérologie, endocrinologie rare, hématologie rare, neurologie rare.
 * Textes repris des résumés des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesReste1) return C;
  C._fichesReste1 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text, when: when, key: title.slice(0, 18) }; };
  function F(id, label, slug, match, o) {
    const x = o || {};
    C.fiche({ id: id, label: label, lib: R + slug, match: match, when: x.when, alerts: x.alerts || [], steps: x.steps || [], rx: x.rx || [] });
  }

  /* ---------- Os, orthopédie ---------- */
  F('fesf', 'Fracture de l\'extrémité supérieure du fémur', 'fracture-extremite-superieure-femur', [/fracture (du col|de l.?extremite superieure) (du )?femur/, /fracture de hanche/, /fesf/],
    { alerts: [alert('danger', 'Fracture du fémur proximal : urgence', 'Douleur de hanche avec impotence, raccourcissement et rotation externe après traumatisme : radiographies (hanche, bassin, genou) en urgence, chirurgie semi-urgente puis rééducation précoce.')],
      steps: [step('suivi', 'Suivi après la fracture', 'Rééducation à la marche, douleurs, cicatrice, thromboprophylaxie pendant 4 semaines (fondaparinux), autonomie, ostéoporose à traiter (zolédronate IV ou autre).')] });
  F('fracture-vertebrale', 'Fracture vertébrale non traumatique', 'fracture-vertebrale-non-traumatique', [/fracture vertebrale/, /tassement vertebral/, /perte de taille/],
    { alerts: [alert('warning', 'Signes de malignité à rechercher', 'Immunodépression, cancer connu, douleurs inflammatoires, fièvre, amaigrissement, sueurs nocturnes, syndrome inflammatoire, déficit neurologique : IRM du rachis complet en semi-urgence et prise en charge spécialisée.', function (c) { return c.has('cancer') || c.has('immunodepression') || mt(c, /fievre|amaigrissement|sueurs|deficit/); })],
      steps: [step('examens', 'Radiographies et bilan', 'Radiographies du rachis dorso-lombaire de face et de profil. Fracture confirmée : bilan biologique systématique (calcémie, vitamine D, créatinine, NFS, CRP, électrophorèse des protéines), ostéodensitométrie et traitement de l\'ostéoporose.', ['Radiographie du rachis dorso-lombaire', 'Calcémie', '25-OH vitamine D', 'Créatininémie', 'NFS', 'CRP', 'Électrophorèse des protéines'])] });
  F('arthrose-main', 'Arthrose des mains, rhizarthrose', 'arthrose-main', [/arthrose (des )?(mains?|doigts)/, /rhizarthrose/, /nodosites?/],
    { steps: [step('traitement', 'Prise en charge', 'Antalgie des poussées (paracétamol, AINS topique), orthèse de repos sur mesure, rééducation voire ergothérapie. Radiographies des mains dispensables si tableau typique. Avis rhumatologique si doute, signes inflammatoires, impotence marquée ou échec.')] });
  F('sever', 'Maladie de Sever (apophysite du calcanéum)', 'apophysite-calcaneum-maladie-sever', [/sever/, /apophysite (du )?calcaneum/, /talalgie (de l.?)?(enfant|adolescent)/], { when: function (c) { return c.child; },
    steps: [step('traitement', 'Prise en charge', 'Diagnostic clinique (douleur reproduite en pressant le talon, 8 à 15 ans). Repos relatif, antalgie, glaçage, talonnettes, semelles et étirements quotidiens.')] });
  F('osgood', 'Maladie d\'Osgood-Schlatter', 'maladie-osgood-schlatter', [/osgood/, /douleur (de la )?tubercule? tibiale?/, /genou.*(adolescent|sportif)/], { when: function (c) { return c.child; },
    steps: [step('traitement', 'Prise en charge', 'Diagnostic clinique chez l\'adolescent sportif de 10 à 15 ans. Réduction des activités à risque, diversification du sport, étirements, kinésithérapie, antalgie. Radiographies du genou pour éliminer un diagnostic différentiel.')] });
  F('enthesopathie-calcanneenne', 'Épine calcanéenne, talalgie plantaire', 'enthesopathie-calcanenne', [/epine calcaneenne/, /talalgie/, /fasciite plantaire/, /douleur plantaire au lever/],
    { steps: [step('traitement', 'Prise en charge', 'Talonnettes, contention, kinésithérapie, éviter la station debout prolongée. Rechercher des causes neurologiques, métaboliques et auto-immunes.')] });
  F('genu', 'Genu varum et valgum', 'genu-varum-valgum', [/genu (varum|valgum)/, /jambes arquees/, /genoux cagneux/], { when: function (c) { return c.child; },
    alerts: [alert('info', 'Variations physiologiques', 'Genu varum physiologique avant 2 ans et demi, genu valgum physiologique maximal à 4 ans. Avis orthopédique d\'emblée si atteinte unilatérale, douleurs, atteinte sévère (angle fémoro-tibial > 20°) ou genu varum après 30 mois.')] });
  F('ilmi', 'Inégalité de longueur des membres inférieurs', 'inegalite-longueur-membres-inferieurs', [/inegalite de longueur/, /jambe plus courte/, /boiterie.*longueur/],
    { steps: [step('orientation', 'Bilan et avis', 'Physiologique jusqu\'à 1,5 cm. Radiographies EOS. Avis du chirurgien orthopédique pédiatrique si inégalité supérieure à 1 cm pendant la croissance ou 2 cm chez l\'adolescent en fin de croissance.', ['Radiographie EOS'])] });
  F('kienbock', 'Maladie de Kienböck', 'maladie-kienbock', [/kienbock/, /osteonecrose du semi.?lunaire/], { steps: [step('orientation', 'Avis orthopédique', 'Douleur du poignet avec suspicion d\'ostéonécrose du semi-lunaire : radiographies du poignet, IRM et avis orthopédique.', ['Radiographie du poignet', 'IRM du poignet'])] });
  F('paget', 'Maladie de Paget osseuse', 'maladie-paget-osseuse', [/paget/, /phosphatases alcalines elevees/],
    { steps: [step('examens', 'Bilan', 'Augmentation isolée des phosphatases alcalines sans anomalie hépatique, douleurs ou déformations osseuses : radiographies ciblées, scintigraphie osseuse, calcémie, vitamine D. Avis rhumatologique.', ['Phosphatases alcalines', 'Calcémie', '25-OH vitamine D', 'Scintigraphie osseuse'])] });
  F('meralgie', 'Méralgie paresthésique', 'meralgie-paresthesique', [/meralgie/, /paresthesies? (de la )?cuisse/, /nerf cutane lateral/],
    { alerts: [alert('info', 'Facteurs favorisants', 'Obésité, diabète, ceinture serrée, grossesse, chirurgie rachidienne ou pelvienne.', function (c) { return c.has('obesite') || c.has('dt2') || c.pregnant; })],
      steps: [step('conseils', 'Prise en charge', 'Diagnostic clinique : symptômes sensitifs du bord antéro-latéral de la cuisse. Supprimer la compression (ceinture), perte de poids. Forme atypique ou résistante : échographie, IRM lombo-pelvienne, ENMG.')] });
  F('nevrome-morton', 'Névrome de Morton', 'nevrome-morton', [/morton/, /douleur (de l.?)?avant.?pied/, /metatarsalgie/],
    { steps: [step('traitement', 'Prise en charge', 'Semelles orthopédiques sur mesure ou semelles souples, voire ondes de choc. Avis rhumatologique ou orthopédique si douleurs résistantes.')] });
  F('notalgie', 'Notalgie paresthésique', 'notalgie-paresthesique', [/notalgie/, /prurit (dorsal|interscapulaire)/],
    { steps: [step('traitement', 'Prise en charge', 'Formes typiques sans bilan. Première intention : capsaïcine locale ou traitement des douleurs neuropathiques (gabapentine). Imagerie du rachis si doute.')] });
  F('nevralgie-pudendale', 'Névralgie pudendale', 'nevralgie-pudendale', [/nevralgie pudendale/, /douleurs? perineales? (en position )?assise/],
    { steps: [step('examens', 'Bilan', 'Examen pelvien et périnéal complet (touchers vaginaux et rectal). IRM pelvienne et lombo-sacrée pour éliminer un diagnostic différentiel. Prise en charge spécialisée (centre de la douleur).', ['IRM pelvienne'])] });

  /* ---------- Pédiatrie de suivi ---------- */
  F('plagiocephalie', 'Plagiocéphalie positionnelle', 'plagiocephalie', [/plagiocephalie/, /tete plate/, /crane asymetrique/], { when: function (c) { return c.infant; },
    steps: [step('conseils', 'Prévention et kinésithérapie', 'Pas de retard neurodéveloppemental. Inverser chaque jour le sens tête-pieds, coucher sur le dos du côté opposé à la préférence, augmenter le temps d\'éveil sur le ventre. Kinésithérapie, avis spécialisé si déformation importante ou absence d\'amélioration.')] });
  F('cordon', 'Soins du cordon ombilical', 'soins-cordon-ombilical', [/cordon ombilical/, /omphalite/], { when: function (c) { return c.neonate; },
    alerts: [alert('warning', 'Omphalite', 'Écoulement séreux ou inflammation péri-ombilicale : antisepsie locale et avis pédiatrique dans la journée.', function (c) { return mt(c, /ecoulement|rouge|inflam|omphalite/); })],
    steps: [step('conseils', 'Soins quotidiens', 'Savon doux liquide, eau tiède et compresses non tissées, séchage méticuleux. Le cordon reste en dehors de la couche, sans compresse.')] });
  F('vitamine-k', 'Vitamine K du nouveau-né', 'vitamine-k', [/vitamine k/, /nouveau.?ne.*vitamine/], { when: function (c) { return c.infant; },
    steps: [step('prevention', 'Supplémentation systématique', 'Vitamine K1 2 mg/0,2 mL, 1 ampoule par voie orale à 4 heures, 4 jours et 4 semaines de vie.')] });
  F('puberte-precoce', 'Puberté précoce', 'puberte-precoce', [/puberte precoce/, /seins? (avant|a) \d+ ans/, /thelarche/], { when: function (c) { return c.child; },
    alerts: [alert('warning', 'Puberté précoce', 'Seins avant 8 ans chez la fille, augmentation du volume testiculaire avant 9 ans chez le garçon : âge osseux, échographie pelvienne (fille), avis endocrinologique. Troubles visuels ou syndrome polyuro-polydipsique : IRM cérébrale semi-urgente.')],
    steps: [step('suivi', 'Suivi', 'Tracer les courbes de croissance à chaque consultation.', ['Âge osseux', 'Échographie pelvienne'])] });
  F('examens-nourrisson', 'Suivi du nourrisson', 'examens-suivi-nourrisson', [/suivi (du )?nourrisson/, /examen obligatoire/, /visite des (8|9|24) (jours|mois)/, /certificat (de |du )?(8|24) (jours|mois)/], { when: function (c) { return c.infant; },
    alerts: [alert('info', 'Examens obligatoires du nourrisson', 'Certificats obligatoires à 8 jours, 8 mois et 24 mois. Seul l\'examen des 8 jours et les consultations jusqu\'à 12 jours de vie sont pris en charge par l\'assurance maternité, tous les autres sont en maladie. Évaluer le développement psychomoteur et staturo-pondéral à chaque consultation.')] });
  F('bilan-orthoptique', 'Dépistage visuel de l\'enfant', 'bilan-orthoptique', [/orthoptiste/, /strabisme/, /amblyopie/, /fatigue visuelle/], { when: function (c) { return c.child; },
    alerts: [alert('info', 'Dépistage orthoptique', 'Accès direct à l\'orthoptiste pour le dépistage de l\'amblyopie entre 9 et 15 mois puis entre 30 mois et 5 ans. Bilan orthoptique systématique devant une fatigue inexpliquée, des céphalées, un retard scolaire ou des troubles de l\'attention.')] });
  F('megalerythme', 'Mégalérythème épidémique', 'megalerythme-epidemique-parvovirus', [/megalerythme/, /cinquieme maladie/, /parvovirus/, /joues? (rouges?|souffletees?)/],
    { alerts: [alert('warning', 'Personnes à risque', 'Femme enceinte non immunisée, enfant avec hémolyse chronique ou immunodéprimé : éviter le contact, sérologie parvovirus B19 et avis spécialisé.', function (c) { return c.pregnant || c.has('drepanocytose') || c.has('immunodepression'); })],
      steps: [step('traitement', 'Symptomatique', 'Bénin chez l\'enfant : paracétamol, éviter le contact avec les personnes à risque.')] });
  F('maladie-griffes-chat', 'Maladie des griffes du chat', 'maladie-griffes-chat', [/griffes? du chat/, /bartonella/, /adenopathie.*(chat|griffure)/],
    { steps: [step('examens', 'Diagnostic', 'Griffure ou morsure de chat puis adénopathie régionale 2 à 3 semaines plus tard. Sérologie Bartonella henselae (peu sensible) ou cytoponction. Précautions en cas de valvulopathie.', ['Sérologie Bartonella henselae'])] });
  F('trouble-oppositionnel', 'Trouble oppositionnel avec provocation', 'trouble-oppositionnel-provocation-top', [/trouble oppositionnel/, /oppositionnel/], { when: function (c) { return c.child; },
    steps: [step('orientation', 'Évaluation', 'Évaluer le retentissement familial et scolaire, rechercher comorbidités (TDAH, anxiété, troubles du langage) et orienter vers la prise en charge pédopsychiatrique et les guidances parentales.')] });

  /* ---------- Hépato-gastro-entérologie ---------- */
  F('hepatite-auto-immune', 'Hépatite auto-immune', 'hepatite-autoimmune', [/hepatite auto.?immune/, /cytolyse chronique/],
    { alerts: [alert('info', 'Cytolyse chronique non virale', 'Penser à l\'hépatite auto-immune : bilan hépatique et du cuivre, TP, sérologies des hépatites, électrophorèse des protéines, IgG, anticorps antinucléaires, anti-muscle lisse, anti-LKM1. Avis hépatologique.', function (c) { const a = c.bio('alat'); return a && a.value > 40; })],
      steps: [step('examens', 'Bilan', 'Bilan hépatique, cuivre, TP, sérologies des hépatites, électrophorèse des protéines et IgG, auto-anticorps.', ['Bilan hépatique', 'TP', 'Sérologie VHB', 'Sérologie VHC', 'IgG', 'Anticorps antinucléaires'])] });
  F('cbp', 'Cholangite biliaire primitive', 'cholangite-biliaire-primitive', [/cholangite biliaire/, /cirrhose biliaire/, /anticorps anti.?mitochondries/, /cholestase chronique/],
    { steps: [step('orientation', 'Spécialiste', 'Cholestase chronique avec anticorps anti-mitochondries, échographie normale : hépatologue (acide ursodésoxycholique). Rechercher sclérodermie, Gougerot, maladie cœliaque, hypothyroïdie, ostéoporose.', ['Phosphatases alcalines', 'GGT', 'Anticorps anti-mitochondries'])] });
  F('csp', 'Cholangite sclérosante primitive', 'cholangite-sclerosante-primitive', [/cholangite sclerosante/],
    { steps: [step('examens', 'Bilan initial', 'NFS, bilan hépatique, TP, facteur V, sérologie VIH, échographie abdominale, cholangio-IRM. Associée aux MICI : rechercher une rectocolite. Prise en charge par l\'hépatologue.', ['NFS', 'Bilan hépatique', 'TP', 'Cholangio-IRM'])] });
  F('hemangiome-hepatique', 'Hémangiome hépatique', 'hemangiome-hepatique', [/hemangiome hepatique/, /angiome du foie/],
    { steps: [step('examens', 'Bilan', 'Tumeur toujours bénigne. Bilan hépatique, sérologies des hépatites, échographie abdominale. Avis du gastro-entérologue pour ne pas méconnaître une autre lésion.', ['Bilan hépatique', 'Échographie abdominale'])] });
  F('hnf', 'Hyperplasie nodulaire focale', 'hyperplasie-nodulaire-focale', [/hyperplasie nodulaire focale/, /\bhnf\b/, /tumeur benigne du foie/],
    { steps: [step('examens', 'Bilan', 'Bilan hépatique et lipidique, TP, albumine, ferritine, sérologies des hépatites, glycémie, échographie abdominale. IRM hépatique injectée pour le diagnostic de certitude chez l\'hépatologue.', ['Bilan hépatique', 'TP', 'Albuminémie', 'Ferritinémie', 'Échographie abdominale'])] });
  F('pancreatite-chronique', 'Pancréatite chronique', 'pancreatite-chronique', [/pancreatite chronique/, /steatorrhee/],
    { alerts: [alert('warning', 'Usage nocif d\'alcool', 'Rechercher une pancréatite chronique devant douleurs épigastriques transfixiantes, stéatorrhée, malabsorption ou amaigrissement avec alcool ou pancréatites aiguës.', function (c) { return c.has('ethylisme'); })],
      steps: [step('examens', 'Bilan', 'Bilan hépatique et de malabsorption, scanner abdominal, avis gastro-entérologique, recherche d\'une maladie cœliaque si idiopathique. Sevrage alcoolique et tabagique.', ['Bilan hépatique', 'Scanner abdominal'])] });
  F('hernie-ombilicale', 'Hernie ombilicale et épigastrique', 'hernie-ombilicale-adulte', [/hernie ombilicale/, /hernie epigastrique/, /hernie de la ligne blanche/],
    { steps: [step('orientation', 'Chirurgie', 'Diagnostic clinique, échographie seulement si présentation atypique. Chirurgie si symptômes ou hernie apparente, réparation par filet au-dessus de 1 cm.')] });
  F('hernie-parietale', 'Hernie pariétale', 'hernie-parietale', [/hernie/, /hernie inguinale/, /tuméfaction inguinale/],
    { alerts: [alert('danger', 'Hernie étranglée', 'Hernie douloureuse, irréductible, avec vomissements : urgence chirurgicale.', function (c) { return mt(c, /etrangl|irreductible|vomissement|douloureuse/); })],
      steps: [step('orientation', 'Chirurgie proposée', 'Diagnostic clinique sans examen complémentaire. Toute hernie peut s\'étrangler : proposer la chirurgie. Palpation systématique des orifices herniaires chez le nourrisson (vomissements, pleurs inexpliqués).')] });
  F('incontinence-fecale', 'Incontinence fécale', 'incontinence-fecale', [/incontinence fecale/, /incontinence anale/, /fuites? de selles/],
    { steps: [step('traitement', 'Première intention', 'Agenda du transit, adaptations diététiques une par une, régularisation du transit, rééducation. Avis du proctologue si doute, anomalie à l\'examen ou résistance.')] });

  /* ---------- Endocrinologie, néphrologie rares ---------- */
  F('acromegalie', 'Acromégalie', 'acromegalie', [/acromegalie/, /changement de pointure/, /bague.*serre/],
    { alerts: [alert('info', 'Signes évocateurs', 'Changement de taille de bague ou de pointure, prognathisme, nez épaissi, macroglossie, canal carpien, apnées du sommeil, hypertension.', function (c) { return c.has('saos') && c.has('hta'); })],
      steps: [step('examens', 'IGF-1', 'Dosage de l\'IGF-1 en ville. Si élevée : centre de compétence HYPO (chirurgie d\'exérèse de référence).', ['IGF-1'])] });
  F('cushing', 'Syndrome de Cushing', 'syndrome-cushing', [/cushing/, /hypercortisolisme/, /vergetures pourpres/],
    { alerts: [alert('info', 'Syndrome de Cushing à évoquer', 'Répartition facio-tronculaire des graisses avec amyotrophie, fragilité cutanée, ecchymoses, vergetures pourpres, hypertension avant 40 ans ou résistante. Corticothérapie à éliminer en premier.', function (c) { return c.takes('corticoide'); })],
      steps: [step('examens', 'Dépistage', 'Cortisol libre urinaire des 24 heures, cortisol après freinage minute et cortisol salivaire nocturne selon le cas, puis avis endocrinologique.', ['Cortisol libre urinaire des 24 heures', 'Test de freinage minute'])] });
  F('hyperaldosteronisme', 'Hyperaldostéronisme primaire', 'hyperaldosteronisme-primaire', [/hyperaldosteronisme/, /rapport aldosterone/, /hypokaliemie.*hypertension/],
    { alerts: [alert('warning', 'Hypertension avec hypokaliémie', 'Hyperaldostéronisme primaire à rechercher : rénine, aldostérone et rapport aldostérone/rénine.', function (c) { const k = c.bio('k'); return c.has('hta') && k && k.value < 3.5; })],
      steps: [step('examens', 'Dosage', 'Le bilan d\'une hypertension comprend rénine, aldostérone et rapport aldostérone/rénine (> 70 en pmol/L sur mU/L).', ['Rénine', 'Aldostérone'])] });
  F('polykystose', 'Polykystose rénale', 'polykystose-renale', [/polykystose/, /kystes renaux/],
    { steps: [step('examens', 'Bilan', 'Créatininémie, DFG, échographie abdominale. Néphroprotection : contrôle tensionnel, arrêt du tabac, restriction sodée. Prise en charge spécialisée et dépistage familial.', ['Créatininémie', 'Échographie abdominale'])] });
  F('ioP', 'Insuffisance ovarienne prématurée', 'insuffisance-ovarienne-prematuree', [/insuffisance ovarienne/, /menopause precoce/],
    { when: function (c) { return c.female; },
      alerts: [alert('warning', 'Ménopause avant 40 ans', 'Troubles des cycles persistants au moins 4 mois avant 40 ans avec FSH > 25 UI/L : rechercher l\'étiologie, adresser au centre de référence CRESCENDO, traitement hormonal jusqu\'à l\'âge de la ménopause naturelle.', function (c) { return c.years < 40; })],
      steps: [step('examens', 'Bilan', 'FSH, œstradiol, AMH, β-hCG, caryotype, prémutation X fragile, anticorps anti-surrénaliens et TSH selon l\'étiologie.', ['FSH', 'Œstradiol', 'AMH', 'β-hCG'])] });
  F('fausses-couches-repetees', 'Fausses couches répétées', 'fausses-couches-repetees', [/fausses? couches? (repetees?|a repetition)/, /avortements? a repetition/],
    { when: function (c) { return c.female; },
      steps: [step('examens', 'Bilan', 'À partir de 2 fausses couches avant 24 SA : TSH, anticorps anti-TPO, sérologie cœliaque, anticoagulant lupique, anticardiolipine, échographie pelvienne 3D. Aspirine en cas de SAPL, progestérone vaginale.', ['TSH', 'Anticorps anti-TPO', 'Anticoagulant circulant lupique', 'Anticorps anticardiolipine', 'Échographie pelvienne'])] });

  /* ---------- Hématologie, immunologie, médecine interne ---------- */
  F('amylose', 'Amylose', 'amylose-al', [/amylose/],
    { steps: [step('examens', 'Bilan', 'Fatigue, signes cardio-rénaux, hépato-splénomégalie, digestifs : électrophorèse et immunofixation des protéines sériques et urinaires, chaînes légères libres, NT-proBNP, ECG, échocardiographie, échographie abdominale. Adresser au spécialiste.', ['Immunofixation sérique et urinaire', 'Chaînes légères libres', 'NT-proBNP', 'ECG', 'Échocardiographie'])] });
  F('anomalies-tp-tca', 'Anomalies du TP et du TCA', 'anomalies-tp-tca', [/tp bas/, /tca allonge/, /anomalie (du )?(tp|tca)/, /trouble de la coagulation/],
    { alerts: [alert('warning', 'TP ≤ 70 % ou TCA allongé', 'À explorer en interprétant TP et TCA ensemble, en commençant par le TP. Rechercher un traitement anticoagulant et un syndrome hémorragique.', function (c) { const t = c.bio('tp'); return t && t.value <= 70; })],
      steps: [step('examens', 'Bilan', 'NFS-plaquettes, TP, TCA. Syndrome hémorragique franc : facteurs VIII, IX, XI, facteur Willebrand. TP bas : facteurs II, V, VII, X et fibrinogène.', ['NFS', 'TP', 'TCA', 'Fibrinogène'])] });
  F('deficit-g6pd', 'Déficit en G6PD', 'deficit-g6pd', [/g6pd/, /favisme/, /deficit en g6pd/],
    { alerts: [alert('warning', 'Substances à risque d\'hémolyse', 'Éviction à vie des substances à risque (fèves, quinine, henné, certains médicaments : liste ANSM). Carte de déficit en G6PD.', function (c) { return c.has('g6pd'); })],
      steps: [step('conseils', 'Prise en charge', 'Accident hémolytique : ictère, hématurie, fièvre, pâleur, malaise, quelques heures à 3 jours après la prise d\'une substance à risque. Vérifier chaque prescription sur la liste ANSM.')] });
  F('hypogamma', 'Hypogammaglobulinémie', 'hypogammaglobulinemie', [/hypogammaglobulinemie/, /deficit immunitaire (commun )?variable/, /infections? a repetition/],
    { steps: [step('examens', 'Bilan', 'Électrophorèse des protéines sériques, dosage pondéral des immunoglobulines, NFS, sérologie VIH. Infections à répétition : avis d\'immunologie clinique.', ['Électrophorèse des protéines', 'Dosage des immunoglobulines', 'NFS', 'Sérologie VIH'])] });
  F('splenomegalie', 'Splénomégalie', 'splenomegalie', [/splenomegalie/, /grosse rate/, /rate palpable/],
    { steps: [step('examens', 'Bilan', 'Une rate palpable est pathologique. Échographie abdominale, NFS, CRP, fibrinogène, frottis, réticulocytes, bilan hépatique, bilirubine, haptoglobine, LDH, test de Coombs, TP, électrophorèse. Traitement de la cause.', ['Échographie abdominale', 'NFS', 'CRP', 'Frottis sanguin', 'Réticulocytes', 'Bilan hépatique', 'LDH', 'Haptoglobine', 'Test de Coombs direct'])] });
  F('fmf', 'Fièvre méditerranéenne familiale', 'fievre-mediterraneenne-familiale', [/fievre mediterraneenne/, /\bfmf\b/, /fievres? recurrentes?/], { steps: [step('orientation', 'Avis spécialisé', 'Accès fébriles récurrents avec douleurs abdominales ou thoraciques chez un patient d\'origine méditerranéenne : CRP en crise, avis d\'un centre de référence des maladies auto-inflammatoires (colchicine).')] });
  F('takayasu', 'Artérite de Takayasu', 'arterite-takayasu', [/takayasu/], { steps: [step('orientation', 'Avis spécialisé', 'Artérite des gros vaisseaux de la femme jeune : abolition de pouls, souffles, asymétrie tensionnelle, CRP. Avis d\'interniste ou de médecine vasculaire.', ['CRP'])] });
  F('behcet', 'Maladie de Behçet', 'maladie-behcet', [/behcet/, /aphtes? (genitaux|buccaux recidivants)/], { steps: [step('orientation', 'Avis spécialisé', 'Aphtose buccale récidivante avec aphtes génitaux, uvéite ou lésions cutanées : avis d\'interniste (centre de référence CeRéMAIA), examen ophtalmologique.')] });
  F('still', 'Maladie de Still', 'maladie-still', [/maladie de still/, /still de l.?adulte/], { steps: [step('orientation', 'Avis spécialisé', 'Fièvre, éruption, arthralgies : hyperferritinémie, hyperleucocytose à polynucléaires neutrophiles. Avis d\'interniste ou de rhumatologue.', ['NFS', 'CRP', 'Ferritinémie'])] });
  F('arthrites-juveniles', 'Arthrites juvéniles idiopathiques', 'arthrites-juv#u00e9niles-idiopathiques', [/arthrite juvenile/, /arthrite (de l.?)?enfant/, /\baji\b/], { when: function (c) { return c.child; },
    alerts: [alert('warning', 'Arthrite chez l\'enfant', 'Arthrite de plus de 6 semaines chez l\'enfant : avis rhumatologique pédiatrique et dépistage ophtalmologique de l\'uvéite à la lampe à fente.')] });
  F('wilson', 'Maladie de Wilson', 'maladie-wilson', [/wilson/, /surcharge en cuivre/], { steps: [step('examens', 'Bilan', 'Avant 35 ans : atteinte hépatique, neurologique ou psychiatrique. Cuprémie, cuprurie des 24 heures, céruloplasmine, bilan hépatique, échographie hépatique, IRM cérébrale, examen à la lampe à fente.', ['Cuprémie', 'Cuprurie des 24 heures', 'Céruloplasmine', 'Bilan hépatique'])] });
  F('verneuil', 'Maladie de Verneuil (hidradénite suppurée)', 'maladie-verneuil', [/verneuil/, /hidradenite/, /abces (des )?plis/], { steps: [step('orientation', 'Prise en charge', 'Nodules et abcès récidivants des plis (aisselles, aines, fesses), cicatrices : arrêt du tabac, perte de poids, hygiène. Formes sévères : avis dermatologique. Éliminer fissure anale, furonculose et actinomycose.')] });
  F('keratolyse', 'Kératolyse ponctuée', 'keratolyse-ponctuee', [/keratolyse/, /pieds? (qui )?sentent? mauvais/, /balle de golf/], { steps: [step('conseils', 'Diagnostic clinique', 'Odeur nauséabonde des pieds, micro-cratères des points d\'appui, favorisée par la macération. Hygiène et séchage des pieds, chaussures aérées. Prélèvement seulement en cas d\'échec.')] });
  F('trichobacteriose', 'Trichobactériose axillaire', 'trichobacteriose-axillaire', [/trichobacteriose/, /poils? (axillaires?)? engaines?/], { steps: [step('conseils', 'Diagnostic clinique', 'Engainement des poils axillaires par une substance blanc-jaunâtre, sans prurit, fluorescence à la lampe de Wood. Rasage des poils et hygiène locale. Prélèvements en cas de doute ou de résistance.')] });
  F('polyneuropathie-narcolepsie', 'Narcolepsie et parasomnies', 'narcolepsie', [/narcolepsie/, /somnolence diurne/, /cataplexie/, /parasomnie/, /somnambulisme/, /terreurs nocturnes/],
    { alerts: [alert('info', 'Somnolence diurne excessive', 'Rechercher une dette de sommeil, des apnées du sommeil, un médicament sédatif ou une dépression avant d\'évoquer une narcolepsie. Recommandations de durée de sommeil : adulte 7 à 9 heures, adolescent 8 à 10 heures, enfant de 6 à 12 ans 9 à 12 heures.')],
      steps: [step('orientation', 'Centre du sommeil', 'Somnolence invalidante, cataplexie, hallucinations hypnagogiques : enregistrement polysomnographique et test itératif de latence d\'endormissement dans un centre du sommeil.')] });
  F('urgences-ophtalmo', 'Urgences ophtalmologiques', 'urgences-ophtalmologiques', [/perte (brutale )?de (la )?vision/, /baisse (brutale )?de l.?acuite/, /oeil rouge douloureux/, /flashs? lumineux/, /corps flottants/, /douleur oculaire/],
    { alerts: [alert('danger', 'Urgence ophtalmologique', 'Baisse brutale de la vision, œil rouge douloureux avec baisse d\'acuité, éclairs lumineux ou voile noir, diplopie brutale, traumatisme oculaire ou brûlure chimique : avis ophtalmologique urgent (SAMU en cas de perte de vision brutale). Brûlure chimique : lavage abondant immédiat.')] });

  return C;
});
