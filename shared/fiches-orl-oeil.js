/*
 * Fiches de la bibliothèque transformées en conduites à tenir : ophtalmologie et ORL.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesOrlOeil) return C;
  C._fichesOrlOeil = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const dfg = function (c) { return c.egfr ? c.egfr.value : null; };
  const kg = function (c) { return c.weight ? c.weight.value : null; };

  /* ================== GLAUCOME ================== */
  C.fiche({
    id: 'glaucome', label: 'Glaucome, pression intraoculaire', lib: R + 'glaucome',
    match: [/glaucome/, /pression intraoculaire/, /hypertonie oculaire/, /collyre hypotonisant/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('glaucome') && c.takes('corticoide'); }, title: 'Corticoïde et glaucome', text: 'Les corticoïdes élèvent la pression intraoculaire : éviter ou surveiller de près (avis ophtalmologique).', key: 'cortico' },
      { sev: 'danger', when: function (c) { return /douleur (oculaire|de l.?oeil)|oeil rouge douloureux|halos|baisse brutale/.test(c.motifText || '') && (c.has('glaucome') || c.senior); }, title: 'Glaucome aigu possible', text: 'Œil rouge douloureux avec baisse de vision, halos, nausées : urgence ophtalmologique, ne pas prescrire de collyre mydriatique.', key: 'aigu' },
      { sev: 'info', when: function (c) { return c.has('glaucome') && (c.has('asthme') || c.has('bpco')); }, title: 'Collyre bêtabloquant et terrain respiratoire', text: 'Les collyres bêtabloquants peuvent déclencher un bronchospasme : préférer une prostaglandine, avis ophtalmologique.', key: 'bb' },
    ],
    steps: [
      { phase: 'prevention', title: 'Dépistage', key: 'depist', text: function (c) { const f = []; if (c.years >= 40) f.push('âge ≥ 40 ans'); if (c.takes('corticoide')) f.push('corticothérapie'); return 'Examen ophtalmologique régulier dès 40 ans ou plus tôt si myopie forte, origine subsaharienne, antécédent familial, hypertonie oculaire ou corticothérapie' + (f.length ? ' (présent : ' + f.join(', ') + ')' : '') + '. Bilan spécialisé (champ visuel, OCT).'; } },
      { phase: 'traitement', title: 'Traitement à vie', key: 'ttt', text: 'Collyre hypotonisant : prostaglandine le soir en première intention, ou bêtabloquant 1 à 2 fois par jour. Observance, collyres sans conservateur en polythérapie. Pas d\'ALD sauf traitement lourd et coûteux (ALD 31). Glaucome avancé : MDPH, orthoptie.' },
    ],
  });

  /* ================== CATARACTE ET DMLA ================== */
  C.fiche({
    id: 'cataracte-dmla', label: 'Baisse de vision, cataracte, DMLA', lib: R + 'degenerescence-maculaire-age-dmla',
    match: [/cataracte/, /dmla/, /degenerescence maculaire/, /baisse (de l.?acuite|de la vue|visuelle)/, /metamorphopsie/, /vue qui baisse/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /baisse brutale|perte de vision|voile noir|flashs|metamorphopsie recente/); }, title: 'Baisse visuelle brutale', text: 'Perte de vision brutale, voile noir, flashs : urgence ophtalmologique (décollement de rétine, occlusion vasculaire, AVC).', key: 'brutale' },
      { sev: 'info', when: function (c) { return c.has('dt1') || c.has('dt2'); }, title: 'Diabète et rétinopathie', text: 'Fond d\'œil ou rétinographie annuel(le) pour le diabétique.', key: 'dt' },
    ],
    steps: [
      { phase: 'orientation', title: 'Ophtalmologue', key: 'oph', text: 'Cataracte : seul traitement chirurgical si retentissement sur la qualité de vie. DMLA exsudative : injections intravitréennes d\'anti-VEGF en semi-urgence en cas d\'aggravation rapide. Dépistage de la DMLA après 50 ans par grille d\'Amsler et examen tous les 1 à 2 ans.' },
      { phase: 'conseils', title: 'Hygiène de vie, droits', key: 'droits', text: 'Arrêt du tabac, régime méditerranéen. DMLA : ALD 31 possible, MDPH, basse vision, ergothérapeute. Conduite automobile possible si acuité binoculaire ≥ 5/10 et champ visuel central intact.' },
    ],
  });

  /* ================== PAUPIÈRE ================== */
  C.fiche({
    id: 'paupiere', label: 'Orgelet, chalazion', lib: R + 'orgelet',
    match: [/orgelet/, /chalazion/, /paupiere gonflee/, /bouton sur la paupiere/, /grain d.?orge/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /paupiere rouge et chaude|fievre|douleur oculaire|exophtalmie|oeil proeminent/); }, title: 'Cellulite orbitaire possible', text: 'Paupière rouge, chaude, fièvre, douleur à la mobilisation de l\'œil : urgence ophtalmologique ou pédiatrique.', key: 'orbite' },
    ],
    steps: [
      { phase: 'traitement', title: 'Soins locaux', key: 'soins', text: 'Compresses d\'eau chaude 3 à 4 fois par jour pendant 10 minutes, massage doux de la base vers le bord libre, sérum physiologique. Pas de lentilles pendant le traitement. Avis ophtalmologique si persistance après 7 à 14 jours.' },
      { phase: 'examens', title: 'Récidives', key: 'rec', when: function (c) { return !c.has('dt1') && !c.has('dt2'); }, text: 'Orgelets récidivants : rechercher un diabète.', exam: ['Glycémie à jeun'] },
    ],
    rx: [
      { when: function (c) { return mt(c, /orgelet/) && /echec|persiste|8 jours|toujours|resistant/.test(c.motifText || '') && !c.pregnant && !(c.child && c.years < 8); },
        label: 'Acide fusidique 1 % gel ophtalmique (Fucithalmic)', kind: 'free', text: '1 goutte 2 fois par jour pendant 8 jours', note: 'Après échec des soins locaux. Pas de lentilles. Orgelet récidivant : glycémie.' },
    ],
  });

  /* ================== CÉRUMEN ================== */
  C.fiche({
    id: 'cerumen', label: 'Bouchon de cérumen', lib: R + 'bouchon-cerumen',
    match: [/cerumen/, /bouchon d.?oreille/, /oreille bouchee/, /coton.?tige/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('dt1') || c.has('dt2') || c.has('immunodepression'); }, title: 'Irrigation du conduit déconseillée', text: 'Diabète ou immunodépression : préférer l\'extraction instrumentale (risque d\'otite externe maligne).', key: 'irrig' },
    ],
    steps: [
      { phase: 'traitement', title: 'Selon le profil', key: 'ttt', text: 'Aucun traitement si le tympan est visible et sans symptôme. Sinon : céruménolytique (xylène, Cérulyse 5 %) 1 bain d\'oreille 3 fois par jour pendant 3 à 5 jours, ou sérum physiologique ; irrigation à l\'eau tiède ou extraction instrumentale. Contre-indiqué avant 3 ans et en cas de perforation. Pas de coton-tige. Échec : avis ORL.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /cerumen|bouchon/) && !(c.child && c.years < 3); },
        label: 'Xylène 5 % (Cérulyse) bain d\'oreille', kind: 'free', text: '1 bain d\'oreille 3 fois par jour pendant 3 à 5 jours, sans coton', note: 'Contre-indiqué avant 3 ans et en cas de perforation tympanique (alternative : sérum physiologique).' },
    ],
  });

  /* ================== ÉPISTAXIS ================== */
  C.fiche({
    id: 'epistaxis', label: 'Épistaxis', lib: R + 'epistaxis',
    match: [/epistaxis/, /saignement de nez/, /saigne du nez/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('avk') || c.takes('aod') || c.has('cirrhose'); }, title: 'Épistaxis sous anticoagulant ou trouble de l\'hémostase', text: 'Risque de saignement majeur et de récidive : seuil bas d\'orientation aux urgences, INR si AVK, NFS.', key: 'anticoag' },
      { sev: 'info', when: function (c) { return c.takes('antiagregant'); }, title: 'Antiagrégant plaquettaire', text: 'Ne pas arrêter sans avis cardiologique si stent ou événement récent.', key: 'aap' },
    ],
    steps: [
      { phase: 'urgence', title: 'Signes de gravité', key: 'grave', text: 'SAMU si saignement postérieur ou majeur, retentissement hémodynamique ou respiratoire, trouble de la coagulation, tumeur, traumatisme facial récent ou chirurgie naso-sinusienne dans le mois.' },
      { phase: 'traitement', title: 'Gestes', key: 'geste', text: 'Mouchage puis compression bidigitale ferme du tiers inférieur des ailes du nez pendant 10 à 15 minutes, tête penchée vers l\'avant. Si échec : méchage nasal antérieur ou orientation. Prévention : humidificateur, spray nasal salin, vaseline.' },
      { phase: 'examens', title: 'Bilan si besoin', key: 'bilan', text: 'Hémostase (Willebrand) en cas de récidives chez l\'enfant ou antécédents familiaux ; NFS et INR sous anticoagulant ; mesure de la pression artérielle.', exam: ['NFS', 'INR si AVK', 'TP, TCA'] },
    ],
  });

  /* ================== PARALYSIE FACIALE ================== */
  C.fiche({
    id: 'paralysie-faciale', label: 'Paralysie faciale périphérique', lib: R + 'paralysie-faciale-idiopathique',
    match: [/paralysie faciale/, /bouche de travers/, /visage paralyse/, /a frigore/, /asymetrie faciale/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /paralysie faciale|bouche de travers|asymetrie/); }, title: 'Éliminer un AVC et une cause zostérienne', text: 'Atteinte du front épargnée, déficit associé ou début brutal avec facteurs de risque : AVC (SAMU). Vésicules du pavillon ou douleurs vives : zona du ganglion géniculé, hospitalisation. Prise en charge en urgence dans les 72 premières heures.', key: 'urgence' },
      { sev: 'warning', when: function (c) { return c.has('dt1') || c.has('dt2'); }, title: 'Corticoïdes chez le diabétique', text: 'Surveiller la glycémie pendant la corticothérapie.', key: 'dt' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan systématique', key: 'bilan', text: 'NFS, glycémie, sérologie VIH, audiométrie, IRM avec injection ; sérologie de Lyme si piqûre de tique sans érythème migrant ; sérologies VZV et HSV si forme hyperalgique ; électromyogramme si paralysie grave.', exam: ['NFS', 'Glycémie à jeun', 'Sérologie VIH', 'Audiométrie', 'IRM cérébrale avec injection'] },
      { phase: 'traitement', title: 'Corticoïdes et antiviral dans les 72 heures', key: 'ttt', text: 'Prednisone 1 mg/kg/j (120 mg au maximum) 7 à 10 jours, valaciclovir 1 g 3 fois par jour pendant 7 jours. Soins oculaires : larmes artificielles, occlusion nocturne, pommade vitamine A ; avis ophtalmologique urgent si douleur ou baisse de vision. Kinésithérapie.' },
    ],
    rx: [
      { when: function (c) { return c.adult && kg(c) && !c.pregnant && mt(c, /paralysie faciale|bouche de travers|a frigore/); },
        label: 'Prednisone (paralysie faciale périphérique)', kind: 'free', text: function (c) { const d = Math.min(120, Math.round(kg(c))); return d + ' mg par jour (1 mg/kg, 120 mg au maximum) le matin pendant 7 à 10 jours'; },
        note: function (c) { return 'Poids ' + String(kg(c)).replace('.', ',') + ' kg. À débuter dans les 72 premières heures. Paralysie sévère (grades V et VI) : 2 mg/kg pendant 10 jours.'; } },
      { when: function (c) { return c.adult && !c.pregnant && mt(c, /paralysie faciale|bouche de travers|a frigore/) && (dfg(c) == null || dfg(c) >= 50); },
        label: 'Valaciclovir 500 mg', sub: 'valaciclovir', strength: '500 mg', posoInput: '2 cp x 3/j pendant 7 jours', text: '1 g (2 comprimés) 3 fois par jour pendant 7 jours, associé à la corticothérapie',
        note: 'À débuter dans les 72 premières heures. Adapter la dose si DFG < 50 mL/min.' },
    ],
  });

  /* ================== MÉNIÈRE ================== */
  C.fiche({
    id: 'meniere', label: 'Maladie de Ménière, acouphènes', lib: R + 'maladie-meniere',
    match: [/meniere/, /acouphene/, /surdite brusque/, /hypoacousie/, /vertiges? (avec|et) (surdite|acouphenes)/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /surdite brusque|baisse brutale de l.?audition/); }, title: 'Surdité brusque', text: 'Urgence ORL dans les 24 à 48 heures : audiométrie, corticothérapie sur avis spécialisé.', key: 'brusque' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan avant avis ORL', key: 'bilan', text: 'Audiométrie, NFS, CRP, glycémie, TSH, sérologie syphilis, IRM cérébrale (surtout si atteinte unilatérale).', exam: ['Audiométrie', 'NFS', 'CRP', 'Glycémie à jeun', 'TSH', 'Sérologie syphilis', 'IRM cérébrale'] },
      { phase: 'conseils', title: 'Hygiène de vie', key: 'hyg', text: 'Gestion du stress, sommeil régulier, régime hyposodé (< 2,3 g/j), peu de café et d\'alcool, dépistage des apnées du sommeil, réhabilitation vestibulaire. Traitements suppresseurs en dernier recours (spécialiste).' },
    ],
  });

  return C;
});
