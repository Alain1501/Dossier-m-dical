/* Description du dossier patient : blocs, champs, listes et valeurs par défaut. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMSchema = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function F(key, label, type, extra) {
    return Object.assign({ key: key, label: label, type: type || 'text' }, extra || {});
  }

  const SEX = ['Féminin', 'Masculin', 'Indéterminé'];

  /* ---------- Bloc 1. Identité ---------- */
  const identity = [
    F('birthName', 'Nom de naissance', 'text', { required: true }),
    F('usageName', "Nom d'usage"),
    F('firstNames', 'Prénom(s)', 'text', { required: true }),
    F('sex', "Sexe à l'état civil", 'select', { required: true, options: SEX }),
    F('birthDate', 'Date de naissance', 'date', { required: true }),
    F('birthPlace', 'Lieu de naissance (commune, pays)'),
    F('ins', 'Matricule INS'),
    F('showGyneco', 'Bloc gynécologie', 'select', { options: ['Automatique', 'Toujours afficher', 'Masquer'] }),
  ];

  /* ---------- Bloc 2. Coordonnées et contacts ---------- */
  const contacts = [
    F('address', 'Adresse complète', 'textarea', { wide: true, rows: 2 }),
    F('phoneMobile', 'Téléphone mobile', 'tel'),
    F('phoneLandline', 'Téléphone fixe', 'tel'),
    F('email', 'Email', 'email'),
    F('language', 'Langue parlée'),
    F('interpreter', 'Interprète nécessaire', 'checkbox'),
    F('trustName', 'Personne de confiance : nom'),
    F('trustRelation', 'Personne de confiance : lien'),
    F('trustPhone', 'Personne de confiance : téléphone', 'tel'),
    F('emergencyName', 'Personne à prévenir : nom'),
    F('emergencyRelation', 'Personne à prévenir : lien'),
    F('emergencyPhone', 'Personne à prévenir : téléphone', 'tel'),
    F('legalRepName', 'Représentant légal : nom'),
    F('legalRepRole', 'Représentant légal : qualité', 'select', { options: ['Parent', 'Tuteur', 'Curateur', 'Autre'] }),
    F('legalRepPhone', 'Représentant légal : téléphone', 'tel'),
    F('treatingDoctor', 'Médecin traitant déclaré'),
  ];

  const correspondentCols = [
    F('role', 'Rôle', 'select', { options: ['Spécialiste', 'Pharmacie', 'Infirmier(ère)', 'Kinésithérapeute', 'Autre'] }),
    F('name', 'Nom'),
    F('phone', 'Téléphone', 'tel'),
    F('notes', 'Notes', 'text', { wide: true }),
  ];

  /* ---------- Bloc 3. Situation administrative ---------- */
  const admin = [
    F('nir', 'Numéro de sécurité sociale'),
    F('regime', "Régime d'assurance maladie", 'select', { options: ['Régime général', 'MSA', 'Indépendants', 'Régime spécial', 'Étranger', 'Aucune couverture', 'Autre'] }),
    F('caisse', 'Caisse'),
    F('mutuelleName', 'Mutuelle ou complémentaire : nom'),
    F('mutuelleNumber', 'Mutuelle : numéro'),
    F('mutuelleValidity', 'Mutuelle : validité jusqu\'au', 'date'),
    F('aide', 'Dispositif particulier', 'select', { options: ['Aucun', 'C2S', 'AME', 'Sans droits ouverts', 'Autre'] }),
    F('familyStatus', 'Situation familiale', 'select', { options: ['Célibataire', 'En couple', 'Marié(e) ou pacsé(e)', 'Séparé(e) ou divorcé(e)', 'Veuf(ve)', 'Autre'] }),
    F('profession', 'Profession'),
    F('legalProtection', 'Mesure de protection juridique', 'select', { options: ['Aucune', 'Sauvegarde de justice', 'Curatelle', 'Tutelle', 'Habilitation familiale', 'Autre'] }),
    F('socialSituation', 'Situation sociale', 'textarea', { wide: true, rows: 2 }),
  ];

  const aldCols = [
    F('label', 'Affection longue durée'),
    F('start', 'Date de début', 'date'),
    F('notes', 'Notes', 'text', { wide: true }),
  ];

  /* ---------- Bloc 4. Antécédents ---------- */
  const antecedentCategories = ['Médical', 'Chirurgical', 'Familial', 'Obstétrical', 'Psychiatrique', 'Autre'];
  const antecedentCols = [
    F('category', 'Catégorie', 'select', { options: antecedentCategories }),
    F('label', 'Intitulé'),
    F('relative', 'Parenté (si familial)'),
    F('start', 'Début (année ou date)', 'text', { placeholder: 'AAAA ou jj/mm/aaaa' }),
    F('status', 'Statut', 'select', { options: ['Actif', 'Résolu', 'En rémission'] }),
    F('treatment', 'Traitement associé'),
    F('followup', 'Suivi correspondant', 'textarea', { wide: true, rows: 2 }),
    F('lastFollowup', 'Dernier suivi réalisé', 'date'),
    F('nextFollowup', 'Prochain suivi dû', 'date'),
    F('source', "Source de l'information", 'select', { options: ['Patient', 'Courrier', 'Examen', 'Autre'] }),
  ];

  /* ---------- Bloc 5. Allergies ---------- */
  const allergyCols = [
    F('substance', 'Substance (médicament, aliment...)'),
    F('type', 'Type', 'select', { options: ['Allergie', 'Intolérance', 'Effet indésirable'] }),
    F('reaction', 'Réaction observée'),
    F('severity', 'Gravité', 'select', { options: ['Légère', 'Modérée', 'Grave'] }),
    F('date', 'Date', 'date'),
    F('source', 'Source de confirmation'),
  ];

  /* ---------- Bloc 6. Traitement habituel ---------- */
  const treatmentCols = [
    F('drug', 'Médicament (nom ou DCI)'),
    F('dosage', 'Dosage'),
    F('posoInput', 'Posologie (ex. 1 MDS)'),
    F('form', 'Forme'),
    F('route', 'Voie', 'select', { options: ['Orale', 'Cutanée', 'Inhalée', 'Injectable', 'Oculaire', 'Rectale', 'Autre'] }),
    F('kind', 'Nature', 'select', { options: ['Prescrit', 'Automédication', 'Complément'] }),
    F('indication', 'Indication'),
    F('start', 'Date de début', 'date'),
    F('duration', 'Durée prévue'),
    F('end', 'Date de fin', 'date'),
    F('prescriber', 'Prescripteur'),
    F('adherence', 'Observance', 'select', { options: ['Bonne', 'Partielle', 'Mauvaise', 'Non évaluée'] }),
    F('suspended', 'Traitement suspendu temporairement', 'checkbox'),
    F('stopped', 'Traitement arrêté', 'checkbox'),
    F('stopReason', "Motif de l'arrêt"),
  ];

  /* ---------- Bloc 7. Mode de vie ---------- */
  const lifestyle = [
    F('tobaccoStatus', 'Tabac', 'select', { options: ['Jamais fumeur', 'Fumeur actuel', 'Ancien fumeur'] }),
    F('tobaccoPackYears', 'Paquets-années', 'number', { min: 0, step: '0.5' }),
    F('tobaccoStopDate', "Date d'arrêt du tabac", 'date'),
    F('alcoholWeekly', 'Alcool : verres par semaine', 'number', { min: 0 }),
    F('alcoholScreening', "Repérage de l'alcool (résultat)"),
    F('substances', 'Cannabis et autres substances'),
    F('activity', 'Activité physique'),
    F('diet', 'Alimentation'),
    F('sleep', 'Sommeil'),
    F('driving', 'Conduite automobile'),
    F('recentTravel', 'Voyages récents', 'text', { wide: true }),
    F('occupationExposures', 'Profession et expositions', 'textarea', { wide: true, rows: 2 }),
    F('housing', 'Habitat', 'textarea', { wide: true, rows: 2 }),
    F('socialLife', 'Vie sociale', 'textarea', { wide: true, rows: 2 }),
    F('familySupport', 'Soutien familial', 'textarea', { wide: true, rows: 2 }),
  ];

  /* ---------- Bloc 8. Gynécologie et obstétrique ---------- */
  const gyneco = [
    F('lmp', 'Date des dernières règles', 'date'),
    F('cycle', 'Cycle'),
    F('contraception', 'Contraception : type'),
    F('contraceptionStart', 'Contraception : date de début', 'date'),
    F('menopause', 'Ménopause', 'checkbox'),
    F('menopauseDate', 'Ménopause : âge ou date'),
    F('gravidity', 'Gestité', 'number', { min: 0 }),
    F('parity', 'Parité', 'number', { min: 0 }),
    F('pregnancy', 'Grossesse en cours', 'checkbox'),
    F('pregnancyTerm', 'Terme (SA)'),
    F('pregnancyFollowup', 'Suivi de grossesse', 'text', { wide: true }),
    F('breastfeeding', 'Allaitement', 'checkbox'),
    F('lastSmear', 'Dernier frottis', 'date'),
    F('lastMammography', 'Dernière mammographie', 'date'),
    F('obstetricHistory', 'Antécédents obstétricaux', 'textarea', { wide: true, rows: 3 }),
  ];

  /* ---------- Bloc 9. Vaccinations et dépistages ---------- */
  const vaccineCols = [
    F('vaccine', 'Vaccin', 'text', { list: 'vaccines' }),
    F('date', 'Date', 'date'),
    F('dose', 'Dose (numéro)'),
    F('lot', 'Numéro de lot'),
    F('source', 'Source', 'select', { options: ['Carnet', 'Dossier', 'Déclaration'] }),
    F('notes', 'Notes', 'text', { wide: true }),
  ];
  const vaccineSuggestions = [
    'DTCaP (diphtérie, tétanos, coqueluche, polio)', 'Hépatite B', 'ROR (rougeole, oreillons, rubéole)',
    'Méningocoque C', 'Méningocoque ACWY', 'Méningocoque B', 'Pneumocoque', 'HPV (papillomavirus)',
    'Grippe', 'Covid-19', 'Zona', 'VRS', 'Hépatite A', 'Varicelle', 'Rotavirus', 'BCG', 'Fièvre jaune',
    'Typhoïde', 'Rage', 'Encéphalite à tiques', 'Haemophilus influenzae b',
  ];
  const screeningCols = [
    F('type', 'Dépistage', 'text', { list: 'screenings' }),
    F('date', 'Date', 'date'),
    F('result', 'Résultat'),
    F('notes', 'Notes', 'text', { wide: true }),
  ];
  const screeningSuggestions = [
    'Cancer colorectal', 'Cancer du sein', 'Cancer du col de l\'utérus', 'VIH', 'Hépatite B', 'Hépatite C',
    'Syphilis', 'Chlamydia et gonocoque', 'Diabète', 'Bilan lipidique', 'Rétinopathie diabétique', 'Audition',
    'Vision', 'Autre',
  ];

  /* ---------- Bloc 10. Constantes et mesures ---------- */
  const measureCols = [
    F('date', 'Date', 'date'),
    F('weight', 'Poids (kg)', 'number', { min: 0, step: '0.1' }),
    F('height', 'Taille (cm)', 'number', { min: 0, step: '0.1' }),
    F('systolic', 'TA systolique couché', 'number', { min: 0 }),
    F('diastolic', 'TA diastolique couché', 'number', { min: 0 }),
    F('systolicStanding', 'TA systolique debout', 'number', { min: 0 }),
    F('diastolicStanding', 'TA diastolique debout', 'number', { min: 0 }),
    F('hr', 'Fréquence cardiaque', 'number', { min: 0 }),
    F('rr', 'Fréquence respiratoire', 'number', { min: 0 }),
    F('spo2', 'Saturation (%)', 'number', { min: 0, step: '0.1' }),
    F('temp', 'Température (°C)', 'number', { min: 0, step: '0.1' }),
    F('glycemia', 'Glycémie capillaire', 'number', { min: 0, step: '0.1' }),
    F('waist', 'Périmètre abdominal (cm)', 'number', { min: 0, step: '0.1' }),
    F('headCirc', 'Périmètre crânien (cm)', 'number', { min: 0, step: '0.1' }),
    F('pain', 'Douleur (0 à 10)', 'number', { min: 0, step: '1' }),
    F('creatinine', 'Créatinine (µmol/L), pour le calcul du DFG', 'number', { min: 0, step: '0.1' }),
  ];

  /* ---------- Pédiatrie (patients mineurs) ---------- */
  const pedGuardianCols = [
    F('name', 'Nom'),
    F('relation', 'Lien', 'select', { options: ['Mère', 'Père', 'Tuteur', 'Autre'] }),
    F('authority', 'Autorité', 'select', { options: ['Autorité parentale', 'Tutelle', 'Autre'] }),
    F('phone', 'Téléphone', 'tel'),
    F('email', 'Email', 'email'),
    F('address', 'Adresse', 'text', { wide: true }),
    F('notes', 'Notes', 'text', { wide: true }),
  ];
  const pedNeonatal = [
    F('term', 'Terme (SA)', 'number', { min: 0 }),
    F('birthWeight', 'Poids de naissance (g)', 'number', { min: 0 }),
    F('birthLength', 'Taille de naissance (cm)', 'number', { min: 0, step: '0.1' }),
    F('birthHeadCirc', 'Périmètre crânien de naissance (cm)', 'number', { min: 0, step: '0.1' }),
    F('apgar1', 'Apgar à 1 min', 'number', { min: 0 }),
    F('apgar5', 'Apgar à 5 min', 'number', { min: 0 }),
    F('delivery', 'Accouchement', 'select', { options: ['Voie basse', 'Césarienne', 'Autre'] }),
    F('screening', 'Dépistages néonatals', 'textarea', { wide: true, rows: 2 }),
    F('notes', 'Notes', 'textarea', { wide: true, rows: 2 }),
  ];
  const pedFeeding = [
    F('breastfeeding', 'Allaitement (durée)'),
    F('diversification', 'Diversification'),
    F('appetite', 'Appétit'),
    F('notes', 'Notes', 'textarea', { wide: true, rows: 2 }),
  ];
  const pedDevelopment = [
    F('motor', 'Développement psychomoteur', 'textarea', { wide: true, rows: 2 }),
    F('language', 'Langage', 'textarea', { wide: true, rows: 2 }),
    F('school', 'Scolarité', 'textarea', { wide: true, rows: 2 }),
    F('behavior', 'Comportement', 'textarea', { wide: true, rows: 2 }),
    F('notes', 'Notes', 'textarea', { wide: true, rows: 2 }),
  ];
  const pedExamCols = [
    F('label', 'Examen de santé'),
    F('due', 'Date prévue', 'date'),
    F('done', 'Date de réalisation', 'date'),
    F('notes', 'Résultat, remarques', 'text', { wide: true }),
  ];
  const pedConsent = [
    F('guardianConsentDate', 'Consentement des représentants : date', 'date'),
    F('guardianConsentNotes', 'Consentement des représentants : précisions'),
    F('adolescentAssent', "Avis de l'adolescent recueilli", 'checkbox'),
    F('adolescentAssentNotes', "Avis de l'adolescent : précisions"),
  ];

  /* ---------- Bloc 11. Consultation ---------- */
  const consultMeta = [
    F('date', 'Date', 'date', { required: true }),
    F('time', 'Heure', 'time'),
    F('place', 'Lieu', 'select', { options: ['Cabinet', 'Domicile', 'Téléconsultation', 'Autre'] }),
    F('type', 'Type', 'select', { options: ['Consultation', 'Suivi', 'Urgence', 'Visite', 'Certificat', 'Autre'] }),
  ];
  const consultText = [
    F('reason', 'Motif de consultation', 'textarea', { wide: true, rows: 2 }),
    F('history', 'Histoire de la maladie', 'textarea', { wide: true, rows: 4 }),
  ];
  const consultAfter = [
    F('hypotheses', 'Hypothèses diagnostiques', 'textarea', { wide: true, rows: 3 }),
    F('diagnosis', 'Diagnostic retenu', 'text', { wide: true }),
    F('plan', 'Conduite à tenir', 'textarea', { wide: true, rows: 3 }),
    F('prescriptionNotes', 'Prescriptions et examens demandés (texte libre)', 'textarea', { wide: true, rows: 3 }),
    F('nextVisit', 'Prochain rendez-vous', 'date'),
    F('followUpNotes', 'Éléments de suivi', 'text', { wide: true }),
    F('privateNotes', 'Notes privées du médecin', 'textarea', { wide: true, rows: 2 }),
  ];

  /* Examen clinique de base, appareil par appareil. Les phrases « normal » sont modifiables dans les réglages. */
  const examSystems = [
    { key: 'general', label: 'Général', normal: 'État général conservé, bien orienté, bonne coloration cutanéo-muqueuse, bien hydraté.' },
    { key: 'cardio', label: 'Cardiovasculaire', normal: 'Bruits du cœur réguliers, sans souffle. Pouls périphériques perçus. Pas d\'œdème des membres inférieurs.' },
    { key: 'pulmonaire', label: 'Pulmonaire', normal: 'Murmure vésiculaire bilatéral et symétrique, sans bruit surajouté.' },
    { key: 'abdominal', label: 'Abdominal', normal: 'Abdomen souple, dépressible, indolore, sans organomégalie palpable. Transit conservé.' },
    { key: 'neuro', label: 'Neurologique', normal: 'Bien orienté. Motricité et sensibilité conservées. Réflexes ostéo-tendineux présents et symétriques.' },
    { key: 'orl', label: 'ORL et bouche', normal: 'Tympans et conduits auditifs normaux. Oropharynx sans anomalie. Narines libres.' },
    { key: 'peau', label: 'Peau et ganglions', normal: 'Pas de lésion cutanée. Pas d\'adénopathie périphérique palpable.' },
    { key: 'osteo', label: 'Ostéo-articulaire', normal: 'Mobilité articulaire conservée, indolore, sans déformation.' },
    { key: 'urogenital', label: 'Urogénital', normal: 'Pas d\'anomalie à l\'examen urogénital.' },
    { key: 'pediatrique', label: 'Pédiatrique', normal: 'Tonus normal, développement psychomoteur adapté à l\'âge.', pediatricOnly: true },
    { key: 'psychique', label: 'Psychique', normal: 'Humeur euthymique, comportement adapté, contact facile.' },
  ];

  const defaultExamTemplates = [
    {
      name: 'Examen normal adulte',
      text: 'État général conservé, apyrétique. Cardiovasculaire : bruits du cœur réguliers, sans souffle, pas d\'œdème. Pulmonaire : murmure vésiculaire symétrique, sans bruit surajouté. Abdomen souple, indolore, sans organomégalie. Neurologique sommaire normal. Peau et muqueuses sans anomalie.',
    },
    {
      name: 'Examen normal enfant',
      text: 'Bon état général, éveillé, bonne coloration. Auscultation cardiaque et pulmonaire normales. Abdomen souple, indolore. Examen ORL normal. Tonus et développement adaptés à l\'âge. Peau sans lésion.',
    },
    {
      name: 'Examen ORL normal',
      text: 'Tympans et conduits auditifs normaux. Oropharynx sans anomalie, amygdales non inflammatoires. Narines libres. Pas d\'adénopathie cervicale.',
    },
  ];

  /* ---------- Bloc 12. Documents, consentements ---------- */
  const documentKinds = ['Bilan biologique', 'Imagerie', 'Compte rendu', 'Courrier', 'Certificat', 'Ordonnance', 'Consentement', 'Autre'];
  const documentFields = [
    F('kind', 'Type', 'select', { options: documentKinds }),
    F('title', 'Titre'),
    F('date', 'Date du document', 'date'),
    F('conclusion', 'Conclusion ou remarques', 'text', { wide: true }),
  ];
  const consentCols = [
    F('type', 'Consentement', 'select', { options: ['Partage de données', 'Téléconsultation', 'Soins', 'Autre'] }),
    F('date', 'Date', 'date'),
    F('state', 'Statut', 'select', { options: ['Donné', 'Refusé', 'Retiré'] }),
    F('notes', 'Précisions', 'text', { wide: true }),
  ];

  /* ---------- Onglets ---------- */
  const tabs = [
    { id: 'resume', label: 'Résumé', group: 'Vue d\'ensemble' },
    { id: 'timeline', label: 'Chronologie', group: 'Vue d\'ensemble' },
    { id: 'consultations', label: 'Consultations', group: 'Soins' },
    { id: 'prescriptions', label: 'Ordonnances', group: 'Soins' },
    { id: 'orders', label: 'Examens et soins', group: 'Soins' },
    { id: 'treatments', label: 'Traitements', group: 'Soins' },
    { id: 'biology', label: 'Biologie', group: 'Soins' },
    { id: 'measures', label: 'Constantes', group: 'Soins' },
    { id: 'documents', label: 'Documents', group: 'Soins' },
    { id: 'antecedents', label: 'Antécédents', group: 'Dossier médical' },
    { id: 'allergies', label: 'Allergies', group: 'Dossier médical' },
    { id: 'vaccines', label: 'Vaccins et dépistages', group: 'Dossier médical' },
    { id: 'lifestyle', label: 'Mode de vie', group: 'Dossier médical' },
    { id: 'gyneco', label: 'Gynécologie', group: 'Dossier médical' },
    { id: 'pediatric', label: 'Pédiatrie', group: 'Dossier médical' },
    { id: 'identity', label: 'Identité', group: 'Patient' },
    { id: 'contacts', label: 'Contacts', group: 'Patient' },
    { id: 'admin', label: 'Administratif', group: 'Patient' },
    { id: 'history', label: 'Historique', group: 'Patient' },
  ];

  function newPatient() {
    return {
      id: null,
      fileNumber: null,
      archived: false,
      identity: { birthName: '', usageName: '', firstNames: '', sex: '', birthDate: '', birthPlace: '', ins: '', photo: '', showGyneco: 'Automatique' },
      contacts: { correspondents: [] },
      admin: { ald: [] },
      antecedents: [],
      allergies: { noneKnown: false, items: [] },
      treatments: [],
      lifestyle: {},
      gyneco: {},
      vaccines: [],
      screenings: [],
      measures: [],
      pediatric: {
        guardians: [], custodyAlternating: false, neonatal: {}, feeding: {}, development: {},
        exams: [], consent: {}, adolescentConfidential: '',
      },
      consultations: [],
      documents: [],
      prescriptions: [],
      orders: [],
      biology: [],
      consents: [],
    };
  }

  return {
    SEX: SEX, identity: identity, contacts: contacts, correspondentCols: correspondentCols,
    admin: admin, aldCols: aldCols, antecedentCategories: antecedentCategories, antecedentCols: antecedentCols,
    allergyCols: allergyCols, treatmentCols: treatmentCols, lifestyle: lifestyle, gyneco: gyneco,
    vaccineCols: vaccineCols, vaccineSuggestions: vaccineSuggestions, screeningCols: screeningCols,
    screeningSuggestions: screeningSuggestions, measureCols: measureCols,
    pedGuardianCols: pedGuardianCols, pedNeonatal: pedNeonatal, pedFeeding: pedFeeding,
    pedDevelopment: pedDevelopment, pedExamCols: pedExamCols, pedConsent: pedConsent,
    consultMeta: consultMeta, consultText: consultText, consultAfter: consultAfter,
    examSystems: examSystems, defaultExamTemplates: defaultExamTemplates,
    documentKinds: documentKinds, documentFields: documentFields, consentCols: consentCols,
    tabs: tabs, newPatient: newPatient,
  };
});
