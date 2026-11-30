/*
 * Fiches de la bibliothèque transformées en conduites à tenir : urologie, gynécologie, urgences, nutrition, voyage.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesDivers5) return C;
  C._fichesDivers5 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  function simple(o) { C.fiche({ id: o.id, label: o.label, lib: R + o.slug, match: o.match, when: o.when, alerts: o.alerts || [], steps: o.steps || [], rx: o.rx || [] }); }
  const urg = function (title, text) { return [{ sev: 'danger', title: title, text: text, key: 'urg' }]; };
  const antLabels = function (c) { return ((c.patient && c.patient.antecedents) || []).map(function (a) { return C.norm(a.label || ''); }).join(' | '); };

  simple({ id: 'rau', label: 'Rétention aiguë d\'urines', slug: 'retention-aigue-urines-rau', match: [/retention aigue d.?urines?/, /\brau\b/, /impossible d.?uriner/, /globe vesical/],
    alerts: urg('Rétention aiguë d\'urines : urgence urologique', 'Drainage vésical (sondage ou cathéter sus-pubien) et surveillance de la diurèse. Rechercher fièvre et hématurie. À l\'évacuation : ECBU, créatinine, échographie des voies urinaires. Toute hématurie doit être explorée.').concat([
      { sev: 'warning', when: function (c) { return c.takes('anticholinergique') || c.takes('antidepresseur-autre') || c.takes('opioide'); }, title: 'Médicament favorisant la rétention', text: 'Anticholinergique, antidépresseur tricyclique ou opioïde : à rechercher.', key: 'iatro' }]),
    steps: [step('examens', 'Bilan à l\'évacuation', 'ECBU, créatinine, échographie des voies urinaires.', ['ECBU', 'Créatininémie', 'Échographie des voies urinaires'])] });

  simple({ id: 'incontinence-femme', label: 'Incontinence urinaire de la femme', slug: 'incontinence-urinaire-femme', match: [/incontinence urinaire/, /fuites? d.?urines?/, /fuites? urinaires?/, /impériosité/, /impeiosite/], when: function (c) { return c.female; },
    alerts: [{ sev: 'info', when: function (c) { return c.takes('diuretique-anse') || c.takes('thiazidique'); }, title: 'Diurétique et fuites', text: 'Adapter l\'horaire ou le traitement.', key: 'diur' },
      { sev: 'warning', when: function (c) { return c.senior && c.takes('anticholinergique'); }, title: 'Anticholinergique chez le sujet âgé', text: 'Risque cognitif et de rétention : échographie vésicale pour le résidu post-mictionnel avant tout anticholinergique.', key: 'anticho' }],
    steps: [step('examens', 'Bilan', 'Interrogatoire, catalogue mictionnel sur 3 jours, bandelette urinaire voire ECBU, échographie vésicale sus-pubienne si résidu post-mictionnel suspecté, femme âgée ou anticholinergique envisagé.', ['Bandelette urinaire']),
      step('traitement', 'Première intention', 'Mesures hygiéno-diététiques (boissons, surpoids, activité physique) et rééducation périnéale. Anticholinergique ou chirurgie en cas d\'échec. Avis urologique si uropathie suspectée ou échec.')] });

  simple({ id: 'prolapsus', label: 'Prolapsus génital', slug: 'prolapsus-genital-femme', match: [/prolapsus/, /descente d.?organes?/, /cystocele/, /boule vaginale/], when: function (c) { return c.female; },
    steps: [step('traitement', 'Rééducation et pessaire', 'Correction du surpoids, de la constipation, de la toux chronique. Rééducation abdomino-périnéale (sage-femme, kinésithérapeute) et pessaire. Chirurgie seulement en cas d\'échec.')] });

  simple({ id: 'torsion-ovaire', label: 'Torsion d\'annexe', slug: 'torsion-ovaire', match: [/torsion (d.?)?(ovaire|annexe)/, /douleur pelvienne aigue unilaterale/], when: function (c) { return c.female; },
    alerts: urg('Suspicion de torsion d\'annexe : urgence chirurgicale', 'Douleur pelvienne aiguë unilatérale brutale avec nausées : échographie pelvienne en urgence (éliminer GEU, infection génitale haute, appendicite), cœlioscopie si suspicion étayée.') });

  simple({ id: 'priapisme', label: 'Priapisme', slug: 'priapisme', match: [/priapisme/, /erection (prolongee|douloureuse|persistante)/], when: function (c) { return c.male; },
    alerts: urg('Priapisme : urgence urologique', 'Érection de plus de 4 heures : prise en charge urologique urgente (risque de dysfonction érectile séquellaire). Rechercher injections intracaverneuses, antipsychotiques, drogues, drépanocytose.') });

  simple({ id: 'guillain-barre', label: 'Syndrome de Guillain-Barré', slug: 'syndrome-guillain-barre', match: [/guillain.?barre/, /paralysie ascendante/, /faiblesse (des )?jambes? (qui )?(monte|rapide)/],
    alerts: urg('Suspicion de syndrome de Guillain-Barré : urgence neurologique', 'Paresthésies distales, déficit moteur extensif rapide après une infection : hospitalisation en urgence (risque respiratoire et de fausses routes), ponction lombaire, ENMG, immunoglobulines IV ou échanges plasmatiques.') });

  simple({ id: 'pile-bouton', label: 'Ingestion de pile bouton', slug: 'ingestion-pile-bouton', match: [/pile bouton/, /pile plate/, /avale une pile/], when: function (c) { return c.child; },
    alerts: urg('Ingestion de pile bouton : urgence immédiate', 'Lésions muqueuses graves en 2 heures : appeler le SAMU ou adresser immédiatement à l\'hôpital, radiographie thoracique de face, endoscopie haute selon le résultat. Ne pas faire vomir, ne pas attendre.') });

  simple({ id: 'endocardite', label: 'Endocardite infectieuse', slug: 'endocardite', match: [/endocardite/, /fievre.*souffle/, /soins dentaires?.*(valve|prothese)/, /antibioprophylaxie dentaire/, /soins dentaires?/, /detartrage/, /extraction dentaire/, /avulsion dentaire/],
    alerts: [{ sev: 'warning', when: function (c) { return /endocardite|prothese valvulaire|remplacement valvulaire|cardiopathie congenitale cyanogene/.test(antLabels(c)); }, title: 'Patient à haut risque d\'endocardite', text: 'Antibioprophylaxie avant soins dentaires à risque : amoxicilline 2 g par voie orale 30 à 60 minutes avant le geste (50 mg/kg chez l\'enfant). Allergie à la pénicilline : azithromycine 500 mg. Hygiène bucco-dentaire rigoureuse.', key: 'prophylaxie' },
      { sev: 'danger', when: function (c) { return mt(c, /fievre/) && /endocardite|valv/.test(antLabels(c)); }, title: 'Fièvre chez un patient valvulaire', text: 'Hémocultures avant toute antibiothérapie et avis cardiologique : évoquer une endocardite.', key: 'fievre' }],
    rx: [{ when: function (c) { return /endocardite|prothese valvulaire|remplacement valvulaire|cardiopathie congenitale cyanogene/.test(antLabels(c)) && mt(c, /soins dentaires?|detartrage|extraction dentaire|avulsion|dentiste/) && !c.allergic(/penicill|amoxi|beta.?lactam/).length; },
      label: 'Amoxicilline 2 g (prophylaxie de l\'endocardite)', sub: 'amoxicilline', strength: '2 g', text: function (c) { return kg(c) && kg(c) < 40 ? '50 mg/kg en une prise, 30 à 60 minutes avant le geste dentaire' : '2 g en une prise, 30 à 60 minutes avant le geste dentaire'; }, note: 'Dose unique, sans suite. Allergie à la pénicilline : azithromycine 500 mg.' }] });

  simple({ id: 'denutrition', label: 'Dénutrition', slug: 'denutrition', match: [/denutrition/, /perte de poids/, /amaigrissement/, /perte d.?appetit/, /anorexie/],
    alerts: [{ sev: 'warning', when: function (c) { return c.bmi != null && c.bmi < (c.years >= 70 ? 22 : 18.5); }, title: 'IMC bas : dénutrition probable', text: 'IMC < 18,5 kg/m² (< 22 après 70 ans). Un IMC élevé n\'exclut pas une dénutrition.', key: 'imc' },
      { sev: 'warning', when: function (c) { return c.years >= 50 && mt(c, /amaigrissement|perte de poids/); }, title: 'Amaigrissement involontaire après 50 ans', text: 'Rechercher un cancer, une cause endocrinienne (TSH, glycémie) ou digestive : NFS, CRP, bilan hépatique, créatinine, albuminémie, selon l\'orientation.', key: 'cancer' }],
    steps: [step('examens', 'Dépistage', 'Questionnaire MNA (annuel après 70 ans), poids hebdomadaire, albuminémie.', ['Albuminémie', 'NFS', 'CRP']),
      step('traitement', 'Prise en charge', 'Bilan étiologique, enrichissement de l\'alimentation, soins bucco-dentaires, compléments nutritionnels oraux si besoin.')] });

  simple({ id: 'clostridium', label: 'Infection à Clostridioides difficile', slug: 'infections-clostridium-difficile', match: [/clostridium/, /clostridioides/, /diarrhee (apres|sous) antibiotiques?/, /colite pseudomembraneuse/],
    alerts: [{ sev: 'warning', title: 'Diarrhée post-antibiotique', text: 'Au moins 3 selles non moulées par 24 heures après antibiotiques ou hospitalisation : coproculture avec recherche de C. difficile mentionnée sur l\'ordonnance, NFS, CRP, bilan rénal. Tableau brutal : colite pseudomembraneuse, traitement urgent. Fidaxomicine 200 mg 2 fois par jour pendant 10 jours sur prescription hospitalière.', key: 'cdiff' }],
    steps: [step('examens', 'Bilan', 'NFS, CRP, créatinine, bilan hépatique, coproculture avec recherche de C. difficile.', ['NFS', 'CRP', 'Créatininémie', 'Coproculture avec recherche de C. difficile'])] });

  simple({ id: 'intolerance-lactose', label: 'Intolérance au lactose', slug: 'intolerance-lactose', match: [/intolerance au lactose/, /lactose/],
    steps: [step('conseils', 'Test d\'éviction', 'Éviction du lactose pendant 2 semaines : amélioration franche = diagnostic. Apports de 12 à 18 g par jour de lactose généralement tolérés. Maintenir des produits laitiers pour le calcium.')] });

  simple({ id: 'voyage', label: 'Consultation avant voyage', slug: 'voyage', match: [/voyage/, /depart (en|pour)/, /sejour (a l.?etranger|en zone)/, /zone tropicale/],
    alerts: [{ sev: 'info', title: 'Consultation dédiée plusieurs mois avant le départ', text: 'Vaccinations (fièvre jaune obligatoire en Guyane dès 1 an, centre homologué, au moins 10 jours avant le départ), prévention du paludisme selon la zone, répulsifs et moustiquaire, double des ordonnances en DCI, information du ministère des Affaires étrangères.', key: 'conseils' },
      { sev: 'warning', when: function (c) { return c.pregnant || c.has('immunodepression') || c.has('asplenie'); }, title: 'Terrain particulier', text: 'Grossesse, immunodépression ou asplénie : vaccins vivants (fièvre jaune) à discuter avec le centre de vaccination, prévention du paludisme renforcée.', key: 'terrain' }],
    steps: [step('prevention', 'Vaccins', 'Mise à jour dTP, hépatite A, typhoïde, fièvre jaune, méningocoque, rage selon destination et durée.')] });

  simple({ id: 'fievre-jaune', label: 'Vaccination contre la fièvre jaune', slug: 'fievre-jaune', match: [/fievre jaune/],
    alerts: [{ sev: 'info', title: 'Vaccin fièvre jaune', text: 'Obligatoire pour tout séjour en Guyane dès 1 an (possible dès 9 mois). Dose unique, en centre de vaccination homologué, au moins 10 jours avant le départ, avec protection contre les piqûres de moustiques.', key: 'fj' },
      { sev: 'warning', when: function (c) { return c.pregnant || c.has('immunodepression') || c.years >= 60 || c.months < 9; }, title: 'Précautions', text: 'Vaccin vivant atténué : grossesse, immunodépression, âge inférieur à 9 mois ou supérieur à 60 ans, allergie à l\'œuf : avis du centre de vaccination.', key: 'ci' }] });

  return C;
});
