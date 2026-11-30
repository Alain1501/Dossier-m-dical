/*
 * Exploitation des documents du dossier (comptes rendus de spécialistes, imageries, examens, lettres de sortie) :
 * les conclusions enregistrées déclenchent des conduites à tenir. Règles hors fiche (recommandations usuelles), à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._docs) return C;
  C._docs = true;
  const norm = C.norm;
  const NEG = /(pas|absence|aucun|aucune|sans|ni|exclu|elimine|negatif|negative|non|ecarte|indemne)\s+(?:\w+\s+){0,4}$/;

  /* [id, regex sur texte normalisé, sévérité, titre, conduite, examens, ancienneté maximale en mois, condition(ctx)] */
  const FINDINGS = [
    ['nodule-pulm', /nodule[s]? (pulmonaire|parenchymateux|du lobe|du poumon)|nodule pulmonaire|micronodule/, 'warning', 'Nodule pulmonaire décrit', 'Selon la taille et le terrain (tabac, antécédent de cancer) : surveillance scanographique à 3 à 12 mois pour les nodules de 6 à 8 mm, avis pneumologique et TEP-scanner au-delà de 8 mm ou si aspect spiculé. Arrêt du tabac.', ['Scanner thoracique de contrôle'], 24],
    ['thyroide', /ti[- ]?rads? ?[45]|nodule thyroidien (suspect|hypoechogene)/, 'warning', 'Nodule thyroïdien suspect', 'TI-RADS 4 ou 5 : cytoponction à l\'aiguille fine selon la taille, TSH et avis endocrinologique.', ['TSH', 'Cytoponction thyroïdienne'], 24],
    ['thyroide3', /ti[- ]?rads? ?3\b/, 'info', 'Nodule thyroïdien TI-RADS 3', 'Cytoponction si ≥ 20 mm, sinon surveillance échographique. TSH.', ['TSH', 'Échographie thyroïdienne'], 24],
    ['surrenale', /(incidentalome|nodule|masse|adenome) (surrenal|de la surrenale)|incidentalome surrenalien/, 'warning', 'Masse surrénalienne découverte', 'Densité spontanée au scanner (≤ 10 UH bénin), bilan hormonal (cortisol après 1 mg de dexaméthasone, métanéphrines urinaires ou plasmatiques, aldostérone-rénine si hypertension), avis endocrinologique.', ['Cortisol 8 h après dexaméthasone 1 mg', 'Métanéphrines urinaires', 'Kaliémie'], 36],
    ['bosniak', /bosniak ?(iif|iii|iv|3|4|2f)\b|kyste renal complexe/, 'warning', 'Kyste rénal complexe (Bosniak ≥ IIF)', 'Surveillance par imagerie à 6 à 12 mois (IIF) ou avis urologique (III et IV).', ['Scanner ou IRM rénale de contrôle'], 24],
    ['aaa', /anevrisme (de l )?aorte abdominale|anevrisme aortique|dilatation anevrismale/, 'warning', 'Anévrisme aortique', 'Surveillance échographique selon le diamètre (annuelle à 40-44 mm, tous les 6 mois à 45-54 mm), chirurgie ou endoprothèse discutée dès 55 mm chez l\'homme (50 mm chez la femme). Contrôle de la tension, statine, arrêt du tabac.', ['Échographie ou angioscanner aortique'], 36],
    ['carotide', /stenose carotid(ienne|e)|stenose de la carotide/, 'warning', 'Sténose carotidienne', 'Antiagrégant, statine, contrôle tensionnel et arrêt du tabac. Avis vasculaire si sténose serrée (≥ 70 %) ou symptomatique.', ['Écho-Doppler des troncs supra-aortiques'], 36],
    ['tassement', /tassement vertebral|fracture[s]? vertebrale|fracture-tassement/, 'warning', 'Tassement vertébral : fracture ostéoporotique à rechercher', 'Une fracture vertébrale sans traumatisme majeur fait porter le diagnostic d\'ostéoporose fracturaire : bilan phosphocalcique et vitamine D, ostéodensitométrie, traitement anti-ostéoporotique.', ['Calcémie', 'Vitamine D', 'Ostéodensitométrie'], 60],
    ['odm', /t[- ]?score[^0-9\-]{0,12}(-|moins ?)\s?(2[ .,][5-9]|[3-9])/, 'warning', 'Ostéodensitométrie : ostéoporose (T-score ≤ -2,5)', 'Bilan secondaire (calcémie, phosphorémie, vitamine D, créatinine, TSH, électrophorèse), puis traitement anti-ostéoporotique selon le risque fracturaire. Calcium et vitamine D, activité physique.', ['Calcémie', 'Vitamine D', 'Créatinine', 'TSH'], 60],
    ['birads', /(acr|bi[- ]?rads) ?(4|5)\b|classification acr ?(4|5)/, 'danger', 'Mammographie suspecte (ACR 4 ou 5)', 'Biopsie mammaire guidée à programmer, avis en centre spécialisé. Délai court.', ['Microbiopsie mammaire'], 12],
    ['birads3', /(acr|bi[- ]?rads) ?3\b/, 'info', 'Mammographie ACR 3', 'Probablement bénin : contrôle à 6 mois puis 12 et 24 mois.', ['Mammographie de contrôle'], 12],
    ['polype', /(adenome|polype)[s]? (colique|du colon|du rectum|rectal|sigmoidien)|polypectomie|adenomes? (tubuleux|tubulo.villeux|villeux|festonne)/, 'info', 'Polypes ou adénomes coliques', 'Surveillance coloscopique à 3, 5 ou 10 ans selon le nombre, la taille et l\'histologie (3 ans si ≥ 3 adénomes, ≥ 10 mm ou dysplasie de haut grade). Le dépistage organisé par test immunologique ne s\'applique pas.', ['Coloscopie de surveillance'], 120],
    ['fevg', /fevg ?(de |a |=|:|estimee a |mesuree a )?\s?(1[0-9]|2[0-9]|3[0-9]|40)\b\s?%?|fraction d ejection (ventriculaire gauche )?(de |a |=|:|estimee a )?\s?(1[0-9]|2[0-9]|3[0-9]|40)\b\s?%?|dysfonction (systolique|ventriculaire gauche)|cardiomyopathie dilatee/, 'warning', 'Altération de la FEVG (≤ 40 %)', 'Insuffisance cardiaque à FEVG réduite : quadrithérapie IEC/sartan ou sacubitril-valsartan, bêtabloquant, antialdostérone et iSGLT2, à titrer, avec ionogramme et créatinine. Avis cardiologique.', ['Ionogramme sanguin', 'Créatinine', 'NT-proBNP'], 36],
    ['ao', /stenose aortique (serree|severe|importante)|retrecissement aortique (serre|severe)/, 'warning', 'Sténose aortique serrée', 'Avis cardiologique pour discuter le remplacement valvulaire. Éviter l\'effort intense, prudence avec les vasodilatateurs.', ['Échocardiographie de contrôle'], 36],
    ['fa-ecg', /fibrillation (auriculaire|atriale)|\bacfa\b|flutter/, 'warning', 'Trouble du rythme atrial décrit', 'Calculer le CHA2DS2-VASc et débuter une anticoagulation si indiquée, contrôle de la fréquence cardiaque, TSH, ionogramme et créatinine, échocardiographie.', ['TSH', 'Ionogramme sanguin', 'Créatinine', 'Échocardiographie'], 24],
    ['bav', /(bloc auriculo.ventriculaire|\bbav\b) ?(2|3|ii|iii|complet|de haut degre)/, 'danger', 'Bloc auriculo-ventriculaire de haut degré', 'Avis cardiologique urgent (pacemaker), arrêt des ralentisseurs (bêtabloquant, vérapamil, diltiazem, digoxine).', [], 24],
    ['qtlong', /(qtc?|qt corrige) (allonge|long|prolonge)|allongement du qt/, 'warning', 'QT long', 'Rechercher et arrêter les médicaments allongeant le QT, corriger la kaliémie et la magnésémie, ECG de contrôle.', ['Ionogramme sanguin', 'Magnésémie', 'Électrocardiogramme'], 12],
    ['efr', /(syndrome|trouble) ventilatoire obstructif|rapport de tiffeneau (diminue|bas)|vems\/cvf ?< ?0[.,]7/, 'info', 'Trouble ventilatoire obstructif', 'Confirmer après bronchodilatateur : BPCO si non réversible (tabagisme), asthme si réversible. Sevrage tabagique, vaccinations, traitement bronchodilatateur.', ['Spirométrie avec test de réversibilité'], 36],
    ['barrett', /endobrachyoesophage|oesophage de barrett|metaplasie intestinale/, 'info', 'Endobrachyœsophage ou métaplasie intestinale', 'Surveillance endoscopique avec biopsies selon la longueur et l\'histologie ; IPP au long cours si endobrachyœsophage.', ['Fibroscopie œso-gastro-duodénale de contrôle'], 60],
    ['hpylori', /helicobacter pylori (positif|present|detecte)|h\.? ?pylori (positif|present)|presence d helicobacter/, 'warning', 'Helicobacter pylori présent', 'Éradication recommandée (quadrithérapie bismuthée ou selon sensibilité), puis contrôle d\'éradication à 4 semaines au moins après la fin des antibiotiques et 2 semaines après l\'arrêt des IPP.', ['Test respiratoire à l\'urée ou recherche d\'antigène fécal'], 24],
    ['dysplasie', /(dysplasie|neoplasie intra.?epitheliale|carcinome in situ|cin ?[23]|hsil)\b/, 'warning', 'Dysplasie ou lésion précancéreuse décrite', 'Avis spécialisé et traitement ou surveillance rapprochée selon le siège et le grade.', [], 24],
    ['mgus', /pic monoclonal|immunoglobuline monoclonale|gammapathie monoclonale|\bmgus\b/, 'warning', 'Immunoglobuline monoclonale décrite', 'Bilan : NFS, créatinine, calcémie corrigée (IgG, IgA) ou LDH (IgM). Adresser à l\'hématologue si moins de 60 ans, signes d\'appel, anomalie du bilan ou taux élevé (IgG > 15 g/L, IgA ou IgM > 10 g/L) ; sinon surveillance à 6 mois puis annuelle.', ['NFS', 'Créatinine', 'Calcémie', 'Électrophorèse des protéines sériques'], 60],
    ['cancer-doc', /(adenocarcinome|carcinome|neoplasie|tumeur maligne|lymphome|melanome|metastase)s?\b/, 'warning', 'Lésion maligne décrite dans un document', 'Vérifier la prise en charge oncologique (réunion de concertation pluridisciplinaire, parcours coordonné), mettre à jour les antécédents, ALD 30 et soutien du patient.', [], 60],
    ['lesion-susp', /(lesion|masse|formation|opacite) (suspecte|d allure (maligne|tumorale|secondaire))|suspect de malignite/, 'danger', 'Lésion suspecte à explorer', 'Compléter rapidement le bilan (imagerie, biopsie) et obtenir un avis spécialisé.', [], 12],
    ['ep-doc', /embolie pulmonaire|thrombose veineuse (profonde|proximale)|phlebite/, 'warning', 'Événement thrombo-embolique décrit', 'Vérifier l\'anticoagulation en cours et sa durée prévue (3 mois si facteur provoquant transitoire, prolongée sinon), recherche d\'un facteur déclenchant, dépistage ciblé du cancer.', ['NFS', 'Créatinine'], 12],
    ['lithiase', /lithiase (renale|urinaire)|calcul (renal|urinaire|du rein|de l ureter)/, 'info', 'Lithiase urinaire', 'Hydratation (diurèse > 2 L/j), alimentation équilibrée en sel et protéines ; bilan métabolique en cas de récidive (calcémie, uricémie, créatinine, ECBU).', ['Calcémie', 'Acide urique', 'ECBU'], 36],
    ['steatose', /steatose hepatique|foie gras|steatohepatite/, 'info', 'Stéatose hépatique', 'Rechercher une cause métabolique ou alcoolique, calculer le FIB-4 et recourir à l\'élastométrie si intermédiaire ou élevé ; perte de poids de 7 à 10 %, activité physique.', ['ASAT', 'ALAT', 'Glycémie à jeun', 'Bilan lipidique'], 36],
    ['cirrhose-doc', /cirrhose|hypertension portale|varices oesophagiennes/, 'warning', 'Cirrhose ou hypertension portale décrite', 'Dépistage échographique du carcinome hépatocellulaire tous les 6 mois, endoscopie pour les varices, vaccinations (hépatites A et B), éviter AINS et alcool. ALD 6.', ['Échographie hépatique', 'Alpha-fœtoprotéine'], 24],
    ['hemorragie', /hemorragie (meningee|cerebrale|digestive)|accident vasculaire (cerebral|ischemique)|\bavc\b|infarctus cerebral/, 'info', 'Accident vasculaire décrit', 'Prévention secondaire : antiagrégant ou anticoagulant selon l\'étiologie, statine, contrôle tensionnel strict (< 130/80), arrêt du tabac, mise à jour des antécédents. ALD 1 et 3 selon le cas.', [], 60],
  ];

  C.addRule({
    id: 'documents-conclusions', lib: null,
    run: function (ctx, K) {
      const docs = (ctx.patient && ctx.patient.documents) || [];
      docs.forEach(function (d) {
        if (!d || d.kind === 'Bilan biologique') return;
        const raw = [d.title, d.conclusion, d.summary].filter(Boolean).join(' . ');
        if (!raw) return;
        const t = norm(raw);
        const age = d.date ? ctx.monthsSince(d.date) : 0;
        FINDINGS.forEach(function (f) {
          if (age > f[7]) return;
          const re = new RegExp(f[1].source, 'g');
          let m, ok = false;
          while ((m = re.exec(t))) { if (!NEG.test(t.slice(Math.max(0, m.index - 60), m.index))) { ok = true; break; } if (!m[0].length) re.lastIndex++; }
          if (!ok) return;
          K.alert(f[2], f[3], f[4] + ' Hors fiche, à valider.', { key: 'doc-' + f[0], because: [d.kind, d.title].filter(Boolean).join(' · ') + (d.date ? ' du ' + C.frDate(d.date) : ''), exam: f[5] });
        });
      });
      // Lettre de sortie récente : réconciliation du traitement
      docs.forEach(function (d) {
        if (!d || !d.date || !/hospitalisation|lettre de liaison/.test(norm((d.title || '') + ' ' + (d.kind === 'Compte rendu' ? d.title : '')))) return;
        const mo = ctx.monthsSince(d.date);
        if (mo <= 2) K.due('Sortie d\'hospitalisation récente : réconcilier le traitement', 'Comparer le traitement de sortie aux traitements du dossier (arrêts, nouveautés, changements de dose), reprendre le suivi des examens demandés et programmer les rendez-vous de spécialistes.', { key: 'crh-recent', severity: 'info', because: (d.title || 'Compte rendu d\'hospitalisation') + ' du ' + C.frDate(d.date) });
      });
    },
  });
  return C;
});
