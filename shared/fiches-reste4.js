/*
 * Dernières fiches cliniques reliées : cataracte, chalazion, coloscopie, ECG, électrophorèse des protéines, HTAP,
 * parasomnies, presbyacousie, saturnisme, durée de sommeil, amylose AA, arrêt de travail.
 * Textes repris des résumés des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesReste4) return C;
  C._fichesReste4 = true;
  const R = 'recommandations/';
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text, exam: exam }; };
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text, when: when, key: title.slice(0, 18) }; };
  function F(id, label, slug, match, o) {
    const x = o || {};
    C.fiche({ id: id, label: label, lib: R + slug, match: match, when: x.when, alerts: x.alerts || [], steps: x.steps || [], rx: x.rx || [] });
  }

  F('cataracte', 'Cataracte', 'cataracte', [/cataracte/, /opacification du cristallin/],
    { alerts: [alert('info', 'Facteurs favorisants', 'Corticothérapie prolongée, diabète, tabac, exposition solaire, myopie forte, uvéite : à rechercher. Prise en charge exclusivement ophtalmologique, seul traitement la chirurgie ambulatoire.', function (c) { return c.takes('corticoide') || c.has('dt2') || c.has('dt1') || c.smoker; })],
      steps: [step('orientation', 'Avis ophtalmologique', 'Baisse d\'acuité visuelle de loin, très progressive et bilatérale, photophobie : adresser à l\'ophtalmologue pour l\'indication opératoire. Rechercher les traitements (corticoïdes), le diabète et les antécédents oculaires.')] });
  F('chalazion', 'Chalazion', 'chalazion', [/chalazion/],
    { steps: [step('traitement', 'Soins de paupières', 'Compresses d\'eau chaude puis massages doux de la base vers le bord libre pour drainer les sécrétions. Éviter les lentilles de contact pendant le traitement. Avis ophtalmologique si persistance après 7 à 14 jours, forme atypique ou retentissement visuel.')],
      rx: [{ when: function (c) { return !c.infant && !c.neonate; }, label: 'Collyre dexaméthasone et framycétine (forme sévère)', kind: 'free', text: '1 goutte 3 à 6 fois par jour pendant 7 jours (Frakidex ou équivalent)', note: 'Les corticoïdes locaux ne sont disponibles qu\'associés à un antibiotique en France. Vérifier la monographie. Réservé aux formes sévères.' }] });
  F('coloscopie', 'Coloscopie', 'coloscopie', [/coloscopie/, /preparation colique/, /colonoscopie/],
    { steps: [step('orientation', 'Indications', 'Anémie ferriprive inexpliquée, rectorragies après 50 ans, diarrhée chronique inexpliquée, changement récent du transit après 50 ans, suspicion de MICI, haut risque de cancer colorectal, diverticulite après 2 crises. Décision par le gastro-entérologue ; coloscanner si l\'anesthésie est impossible.'),
        step('traitement', 'Préparation colique', 'Régime sans résidus dès la veille (sans fruits, légumes, laitages, céréales complètes), puis préparation par PEG selon le protocole. Application MaColo. Anticoagulants et antiagrégants : conduite à définir avec le gastro-entérologue avant l\'examen.')] });
  F('ecg', 'Électrocardiogramme', 'electrocardiogramme', [/electrocardiogramme/, /\becg\b/],
    { steps: [step('examens', 'Indications de l\'ECG', 'ECG annuel dans le diabète de type 2, au diagnostic puis tous les 3 à 5 ans dans l\'hypertension, avant un traitement allongeant le QT. Un ECG de routine peut être envoyé en téléexpertise.', ['Électrocardiogramme']),
        step('suivi', 'Cotation', 'ECG 12 dérivations : code CCAM DEQP003 (14,77 €), cumulable avec la consultation. À vérifier sur ameli.fr.')] });
  F('eps', 'Électrophorèse des protéines sériques', 'electrophorese-proteines-seriques', [/electrophorese des proteines/, /\beps\b/, /pic monoclonal/, /gammapathie/, /immunoglobuline monoclonale/],
    { alerts: [alert('info', 'Un EPS normal n\'exclut pas un myélome', 'L\'absence de pic étroit n\'écarte pas un myélome à chaînes légères (10 %) ou non sécrétant.')],
      steps: [step('examens', 'Bilan d\'un pic monoclonal', 'NFS, créatininémie, calcémie corrigée (IgG et IgA) ou LDH (IgM), dosage du pic. Imagerie seulement si point d\'appel. Chaînes légères libres : spécialiste.', ['NFS', 'Créatinine', 'Calcémie', 'Électrophorèse des protéines sériques']),
        step('orientation', 'Adresser à l\'hématologue', 'Moins de 60 ans, suspicion d\'hémopathie (altération de l\'état général, douleurs osseuses, adénopathies), anémie, hypercalcémie, insuffisance rénale, lésions osseuses, ou Ig monoclonale IgG > 15 g/L, IgA ou IgM > 10 g/L. Sinon surveillance à 6 mois puis annuelle.')] });
  C.addRule({
    id: 'htap-depistage', lib: R + 'hypertension-arterielle-pulmonaire', libLabel: 'HTAP',
    run: function (c, K) {
      if (c.has('sclerodermie')) K.due('Sclérodermie : dépistage annuel de l\'HTAP', 'Échocardiographie, NT-proBNP et EFR avec DLCO chaque année (dépistage systématique dans la sclérodermie). Toute dyspnée d\'effort inexpliquée : avis cardiologique.', { key: 'htap-sclero', severity: 'info', because: 'sclérodermie au dossier', exam: ['Échocardiographie', 'NT-proBNP', 'Épreuves fonctionnelles respiratoires'], lib: R + 'hypertension-arterielle-pulmonaire', libLabel: 'HTAP' });
    },
  });
  F('htap', 'Hypertension artérielle pulmonaire', 'hypertension-arterielle-pulmonaire', [/htap/, /hypertension (arterielle )?pulmonaire/, /dyspnee d effort inexpliquee/],
    { alerts: [alert('warning', 'Suspicion d\'HTAP', 'Dyspnée d\'effort inexpliquée, syncope ou signes d\'insuffisance cardiaque droite : adresser au cardiologue avec la biologie et la radiographie thoracique. Dépistage annuel en cas de sclérodermie, cardiopathie congénitale, insuffisance respiratoire chronique ou antécédent familial. Suivi en centre de référence.')] });
  F('parasomnies', 'Parasomnies', 'parasomnies', [/parasomnie/, /somnambul/, /terreurs? nocturnes?/, /cauchemars?/],
    { steps: [step('interrogatoire', 'Orientation', 'Préciser le moment de survenue (début de nuit : sommeil lent profond ; fin de nuit : sommeil paradoxal), la durée, les facteurs favorisants (manque de sommeil, fièvre, apnées, médicaments, alcool) et la sécurité de la chambre. Chez l\'adulte, avis spécialisé du sommeil si violent, tardif ou atypique. Fiche détaillée : Psychiaclic.')] });
  C.addRule({
    id: 'presbyacousie-depistage', lib: R + 'presbyacousie', libLabel: 'Presbyacousie',
    run: function (c, K) {
      if (!c.adult || c.years < 60) return;
      K.due('Dépistage de la surdité à partir de 60 ans', 'Auto-test (application Höra) ou échelle HHIE-S ; la surdité est un facteur de risque modifiable majeur de démence. Si positive : bilan ORL avec audiométrie, audioprothèses bilatérales et suivi annuel.', { key: 'presbyacousie', severity: 'info', because: 'âge de 60 ans ou plus', lib: R + 'presbyacousie', libLabel: 'Presbyacousie' });
    },
  });
  F('presbyacousie', 'Presbyacousie', 'presbyacousie', [/presbyacousie/, /hypoacousie/, /baisse de l audition/, /surdite/, /malentendant/],
    { alerts: [alert('warning', 'IRM à discuter', 'Surdité asymétrique, acouphènes unilatéraux ou vertiges : IRM du crâne et des angles ponto-cérébelleux après avis ORL.', function (c) { return /unilateral|asymetri|vertige|un seul cote/.test(c.motifText || ''); })],
      steps: [step('interrogatoire', 'Interrogatoire et examen', 'Traitements ototoxiques (aminosides, cytotoxiques, quinine, chloroquine, AINS ou aspirine à fortes doses), exposition au bruit, antécédents otologiques ; otoscopie bilatérale.'),
        step('traitement', 'Prise en charge', 'Information du patient, audioprothèses bilatérales voire implant cochléaire, rééducation orthophonique, suivi au moins annuel.')] });
  F('saturnisme', 'Saturnisme', 'saturnisme', [/saturnisme/, /plombemie/, /intoxication au plomb/, /peinture au plomb/],
    { alerts: [alert('danger', 'Signalement obligatoire', 'Enfant avec plombémie ≥ 50 µg/L : signalement obligatoire (fiche du laboratoire, Cerfa 12378*03) au médecin inspecteur de santé publique de l\'ARS, sous pli confidentiel.', function (c) { return c.child || c.infant; })],
      steps: [step('interrogatoire', 'Facteurs de risque', 'Logement construit avant 1949 (peintures écaillées, travaux), site industriel proche, arrivée récente en France, activité professionnelle des parents, pica, eau de canalisations en plomb, cosmétiques traditionnels (khôl). Si un facteur est présent : plombémie.', ['Plombémie'])] });
  C.addRule({
    id: 'saturnisme-depistage', lib: R + 'saturnisme', libLabel: 'Saturnisme',
    run: function (c, K) {
      const mo = c.months;
      if (c.child || c.infant) {
        if (mo != null && ((mo >= 8 && mo <= 10) || (mo >= 23 && mo <= 25))) K.due('Examen obligatoire : rechercher les facteurs d\'exposition au plomb', 'Questionnaire de repérage (habitat d\'avant 1949, peintures écaillées, travaux, site industriel, pica, arrivée récente en France) ; plombémie si un facteur est présent.', { key: 'saturnisme-exam', severity: 'info', because: 'examen du 9e ou du 24e mois', exam: [], lib: R + 'saturnisme', libLabel: 'Saturnisme' });
      } else if (c.pregnant) K.due('Grossesse : repérer l\'exposition au plomb', 'Au 4e mois, questionnaire sur les facteurs de risque d\'exposition au plomb (habitat ancien, activité, alimentation) ; plombémie si facteur présent.', { key: 'saturnisme-gro', severity: 'info', because: 'grossesse', lib: R + 'saturnisme', libLabel: 'Saturnisme' });
    },
  });
  F('sommeil-duree', 'Durée de sommeil recommandée', 'duree-sommeil-recommandee', [/duree de sommeil/, /manque de sommeil/, /dette de sommeil/, /dort peu/, /dort trop/],
    { steps: [step('conseil', 'Durées recommandées', 'Adulte 7 à 9 heures. Adolescent 8 à 10 heures. Enfant de 6 à 12 ans 9 à 12 heures (NSF : 3 à 5 ans 8-14 h, 1 à 2 ans 9-16 h, 4 à 11 mois 10-18 h). Un temps de sommeil insuffisant augmente la mortalité, les maladies cardiovasculaires, l\'obésité, le diabète, les cancers et la dépression.')] });
  F('amylose-aa', 'Amylose AA', 'amylose-aa', [/amylose/],
    { alerts: [alert('info', 'Amylose AA', 'Complication d\'une inflammation chronique : adresser en centre de référence des maladies auto-inflammatoires et amyloses (FAI2R). Fiche détaillée : FAI2R.')] });
  F('arret-travail', 'Durée indicative d\'arrêt de travail', 'duree-indicative-arret-travail', [/arret de travail/, /arret maladie/, /duree d arret/],
    { steps: [step('suivi', 'Durée indicative', 'Se reporter aux durées indicatives de l\'Assurance Maladie affichées avec le motif (poste sédentaire sauf mention) ; adapter au poste de travail, à l\'état clinique et aux comorbidités. Durée à justifier dans le dossier.')] });

  F('tensiometre-valide', 'Tensiomètre électronique validé', 'tensiometres-electroniques-valides', [/tensiometre/, /brassard/, /appareil de tension/],
    { steps: [step('conseil', 'Choix de l\'appareil', 'Utiliser un tensiomètre électronique validé (la certification CE ne garantit pas la précision), adapté au patient (adulte, grossesse, enfant) et à la corpulence (brassard). Mesure : assis depuis 5 minutes, dos soutenu, sans parler, bras à hauteur du cœur. Liste des modèles validés dans la fiche.')] });
  F('photoprotection', 'Photoprotection, crèmes solaires', 'cremes-solaires-evaluees', [/creme solaire/, /protection solaire/, /photoprotection/, /ecran solaire/],
    { steps: [step('conseil', 'Conseils de photoprotection', 'Aucune exposition aux UV avant 3 ans ; éviter le soleil de 12 à 16 heures (10 à 14 heures en Outre-mer) ; vêtements longs et amples, chapeau à bords larges, lunettes anti-UV ; crème d\'indice 50 ou 50+ sur les zones découvertes, renouvelée toutes les 2 heures et après chaque baignade.')] });
  F('procedures-penales', 'Procédures pénales du médecin', 'procedures-penales', [/requisition/, /saisie (du|de) dossier/, /garde a vue/, /convocation (a une )?audition/, /temoignage en justice/, /procedure penale/],
    { alerts: [alert('warning', 'Secret médical et procédure pénale', 'Réquisition, saisie du dossier, audition : le secret médical reste la règle ; se reporter au guide du Conseil national de l\'Ordre des médecins (réquisitions judiciaires, saisies, convocations, témoignage) et contacter le conseil départemental de l\'Ordre avant toute transmission.')] });
  F('monographies', 'Monographies de médicaments', 'monographies-medicaments', [/monographie/, /notice du medicament/, /resume des caracteristiques/],
    { steps: [step('conseil', 'Source', 'La monographie officielle (résumé des caractéristiques du produit) du médicament se consulte dans la base publique des médicaments ; les propositions de prescription de l\'application doivent toujours être vérifiées sur la monographie de la spécialité choisie.')] });
  return C;
});
