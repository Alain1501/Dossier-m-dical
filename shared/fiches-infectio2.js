/*
 * Fiches de la bibliothèque transformées en conduites à tenir : infectiologie, santé publique, CeGIDD, CLAT.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesInfectio2) return C;
  C._fichesInfectio2 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const dfg = function (c) { return c.egfr ? c.egfr.value : null; };
  const kg = function (c) { return c.weight ? c.weight.value : null; };
  const reg = C._registry;
  if (!reg.CONDITIONS['hepatite-b']) C.defineCondition('hepatite-b', 'hépatite B', /hepatite b|vhb\b|ag ?hbs/);
  if (!reg.CONDITIONS['hepatite-c']) C.defineCondition('hepatite-c', 'hépatite C', /hepatite c|vhc\b/);
  if (!reg.CONDITIONS['tuberculose']) C.defineCondition('tuberculose', 'tuberculose', /tuberculose|\btb\b|bk positif/);

  /* ================== VIH ================== */
  C.fiche({
    id: 'vih', label: 'VIH, dépistage et suivi', lib: R + 'vih-sida',
    match: [/\bvih\b/, /\bsida\b/, /seropositiv/, /depistage (des )?ist/, /exposition (au )?vih/, /\btpe\b/, /antiretroviral/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('vih') && dfg(c) != null && dfg(c) < 60; }, title: 'VIH et fonction rénale', text: 'DFG abaissé sous antirétroviral : revoir le traitement (ténofovir) avec l\'infectiologue.', key: 'rein' },
      { sev: 'warning', when: function (c) { return c.has('vih') && (c.takes('antiepileptique') || c.takes('corticoide') || c.takes('statine') || c.takes('contraceptif')); }, title: 'Interactions avec les antirétroviraux', text: 'Contrôler chaque prescription sur HIV Drug Interactions (inducteurs enzymatiques, corticoïdes inhalés ou injectés avec les boostés, statines, contraception).', key: 'ddi' },
      { sev: 'info', when: function (c) { return c.has('vih') && c.years >= 40 && !c.takes('statine'); }, title: 'Statine à discuter dès 40 ans', text: 'Le VIH est un facteur de risque cardiovasculaire : statine dès 40 ans (recommandation ESC 2025).', key: 'statine' },
    ],
    steps: [
      { phase: 'examens', title: 'Dépistage', key: 'depist', text: 'Dépistage gratuit en laboratoire sans ordonnance ou en CeGIDD, à répéter chez les personnes à risque. Test combiné couplé aux hépatites B et C et aux autres IST. Répéter à 1 mois en cas de prise de risque récente. RT-PCR VIH en plus de la sérologie si fièvre ou fatigue inexpliquées, exanthème fébrile, zona de l\'adulte jeune.', exam: ['Sérologie VIH (test combiné)', 'Sérologie hépatite B (AgHBs, anti-HBs, anti-HBc)', 'Sérologie hépatite C', 'Sérologie syphilis'] },
      { phase: 'prevention', title: 'Exposition récente ou PrEP', key: 'prep', text: 'Exposition à risque datant de moins de 72 heures : traitement post-exposition aux urgences ou en CeGIDD. Toute personne exposée est éligible à la PrEP gratuite, prescriptible par tout médecin.' },
      { phase: 'suivi', title: 'Suivi du patient vivant avec le VIH', key: 'suivi', when: function (c) { return c.has('vih'); }, text: 'Suivi tous les 3 à 6 mois avec bilan annuel de synthèse. Objectif : charge virale indétectable (< 50 copies/mL, CD4 > 500). Observance, interactions, vaccinations (hépatites A et B, pneumocoque, grippe, Covid-19, HPV, méningocoques, zona, mpox), dépistage des IST, SCORE2 annuel, dépression, addictions, ostéodensitométrie (homme > 60 ans ou IMC < 20). ALD n° 7.' },
    ],
    rx: [],
  });
  C.fiche({
    id: 'vih-suivi-bilan', label: 'VIH : bilan annuel', lib: R + 'vih-sida',
    match: [/suivi vih/, /bilan annuel vih/],
    steps: [{ phase: 'examens', title: 'Bilan annuel', key: 'b', text: 'Charge virale, CD4, créatininémie et protéinurie, bilan hépatique, glycémie, bilan lipidique, sérologies VHB et VHC, syphilis.', exam: ['Charge virale VIH', 'Lymphocytes CD4', 'Créatininémie', 'Bilan hépatique', 'Glycémie à jeun', 'Bilan lipidique'] }],
  });

  /* ================== HÉPATITE B ================== */
  C.fiche({
    id: 'hepatite-b', label: 'Hépatite B', lib: R + 'hepatite-b',
    match: [/hepatite b/, /\bvhb\b/, /ag ?hbs/, /vaccin hepatite b/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('hepatite-b') && (c.takes('immunodepresseur') || c.takes('corticoide') || c.takes('methotrexate')) ; }, title: 'Hépatite B et immunosuppression', text: 'Risque de réactivation de l\'hépatite B : avis hépatologique avant ou pendant un immunosuppresseur ou une chimiothérapie.', key: 'reactiv' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan sérologique et dépistage combiné', key: 'sero', text: 'AgHBs, anti-HBs, anti-HBc, en même temps que VHC et VIH. Si AgHBs positif : ALAT, ADN du VHB, AgHBe, fibrose non invasive, sérologie delta. L\'hépatite B aiguë est à signalement obligatoire.', exam: ['AgHBs', 'Anticorps anti-HBs', 'Anticorps anti-HBc', 'Sérologie hépatite C', 'Sérologie VIH', 'ALAT'] },
      { phase: 'orientation', title: 'Hépatologue', key: 'hepato', text: 'La prise en charge de l\'hépatite B chronique est spécialisée (AgHBs positif avec ADN > 2000 UI/mL ou cytolyse). ALD n° 6. Maladie professionnelle possible (tableau 45) après exposition en soins.' },
      { phase: 'prevention', title: 'Vaccination et entourage', key: 'vacc', text: 'Vacciner toute personne séronégative à risque et tout l\'entourage d\'une personne avec hépatite B active. Rattrapage jusqu\'à 15 ans révolus. Préservatif obligatoire. Arrêt de l\'alcool et du tabac.' },
    ],
  });

  /* ================== HÉPATITE C ================== */
  function vhcPrereq(c) {
    const r = [];
    if (c.has('vih')) r.push('co-infection VIH');
    if (c.has('hepatite-b')) r.push('co-infection VHB');
    if (dfg(c) != null && dfg(c) < 30) r.push('insuffisance rénale sévère (DFG ' + Math.round(dfg(c)) + ')');
    if ((c.patient.antecedents || []).some(function (a) { return /cirrhose|fibrose f ?[34]|fibrose severe|carcinome hepatocellulaire|hepatocarcinome/.test(C.norm(a.label || '')); })) r.push('cirrhose ou fibrose sévère');
    return r;
  }
  C.fiche({
    id: 'hepatite-c', label: 'Hépatite C', lib: R + 'hepatite-c',
    match: [/hepatite c/, /\bvhc\b/, /arn vhc/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.has('hepatite-c') && c.takes('amiodarone'); }, title: 'Sofosbuvir et amiodarone', text: 'Association à risque de bradycardie sévère : ne pas utiliser Epclusa avec l\'amiodarone, avis spécialisé.', key: 'amio' },
      { sev: 'warning', when: function (c) { return c.has('hepatite-c') && c.takes('anticonvulsivant-inducteur'); }, title: 'Inducteur enzymatique et antiviraux', text: 'Carbamazépine, phénytoïne, phénobarbital et rifampicine réduisent l\'efficacité des antiviraux : contre-indiqués.', key: 'ind' },
      { sev: 'info', when: function (c) { return c.has('hepatite-c') && (c.takes('ipp') || c.takes('statine') || c.takes('avk')); }, title: 'Interactions à vérifier avant les antiviraux', text: 'IPP (Epclusa), statines (Maviret), AVK (INR) : contrôler sur HEP Drug Interactions.', key: 'ddi' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan pré-thérapeutique', key: 'bilan', text: 'ARN du VHC, génotype non nécessaire, sérologies VHB et VIH, NFS, ALAT, créatininémie, fibrose hépatique par test non invasif (élastographie, FibroTest). Dépistage de l\'entourage et des partenaires.', exam: ['ARN du virus de l\'hépatite C', 'Sérologie VIH', 'AgHBs, anti-HBs, anti-HBc', 'NFS', 'ALAT', 'Créatininémie', 'Élastographie hépatique'] },
      { phase: 'traitement', title: 'Traitement antiviral possible en médecine générale', key: 'aad', text: function (c) { const p = vhcPrereq(c); return p.length ? 'Traitement simplifié non adapté (' + p.join(', ') + ') : adresser au spécialiste.' : 'Conditions à vérifier : pas de traitement anti-VHC antérieur, pas de co-infection, pas d\'insuffisance rénale sévère, fibrose < F3. Epclusa 400/100 mg 1 comprimé par jour 12 semaines ou Maviret 100/40 mg 3 comprimés en une prise pendant un repas 8 semaines. Charge virale 12 à 24 semaines après la fin du traitement.'; } },
      { phase: 'conseils', title: 'Hépatoprotection et ALD', key: 'hep', text: 'Aucune consommation d\'alcool, correction du surpoids, vaccins hépatites A et B, grippe, pneumocoque. ALD n° 6. Pas de partage de rasoirs ou de brosse à dents.' },
    ],
    rx: [
      { when: function (c) { return c.adult && c.has('hepatite-c') && vhcPrereq(c).length === 0 && !c.takes('amiodarone') && !c.takes('anticonvulsivant-inducteur') && !c.takes('ipp') && !c.pregnant && mt(c, /hepatite c|vhc/); },
        label: 'Sofosbuvir/velpatasvir 400/100 mg (Epclusa)', kind: 'free', text: '1 comprimé par jour pendant 12 semaines, avec ou sans repas',
        note: 'Hépatite C chronique sans fibrose sévère ni comorbidité : prescriptible par tout médecin (maximum de chances de traitement). Alternative : glécaprévir/pibrentasvir (Maviret) 3 comprimés en une prise pendant un repas, 8 semaines. Vérifier la fibrose avant et les interactions (HEP Drug Interactions).' },
    ],
  });

  /* ================== HÉPATITE A ================== */
  C.fiche({
    id: 'hepatite-a', label: 'Hépatite A, prévention', lib: R + 'hepatite-a',
    match: [/hepatite a\b/, /vaccin hepatite a/],
    steps: [
      { phase: 'prevention', title: 'Vaccination et hygiène', key: 'vacc', text: 'Vacciner : hommes ayant des relations sexuelles avec des hommes, hépatopathie chronique, alcool, enfant ou adulte séjournant en zone endémique, entourage d\'un cas dans les 14 jours. Voyage : 1 injection 15 jours avant le départ, rappel à 6 mois. Mesures d\'hygiène (lavage des mains, aliments cuits).' },
      { phase: 'orientation', title: 'Hépatite A aiguë', key: 'aigue', text: 'Traitement symptomatique. Maladie à signalement obligatoire.' },
    ],
  });

  /* ================== TUBERCULOSE ================== */
  C.fiche({
    id: 'tuberculose', label: 'Tuberculose, cas contact, BCG', lib: R + 'tuberculose',
    match: [/tuberculose/, /\bbcg\b/, /\bidr\b/, /mantoux/, /(^| )igra( |$)/, /quantiferon/, /\btb\b/, /cas contact (de )?tuberculose/],
    alerts: [
      { sev: 'danger', when: function (c) { return /hemoptysie|crachats? de sang|toux depuis|amaigrissement|sueurs nocturnes/.test(c.motifText || '') && (c.has('vih') || c.has('tuberculose') || c.has('immunodepression') || c.has('dt1') || c.has('dt2') || c.has('irc')); }, title: 'Tuberculose possible sur terrain à risque', text: 'Radiographie thoracique et recherche de BK dans 3 expectorations, isolement respiratoire en attendant, signalement obligatoire.', key: 'suspicion' },
      { sev: 'info', when: function (c) { return c.has('tuberculose'); }, title: 'Traitement antituberculeux : surveillance', text: 'Consultations à J15, J30, 2, 4, 6 mois, bilan hépatique et NFS, examen ophtalmologique si éthambutol.', key: 'suivi' },
    ],
    steps: [
      { phase: 'urgence', title: 'Suspicion de tuberculose maladie', key: 'maladie', text: 'Toux prolongée, hémoptysie, amaigrissement, sueurs nocturnes : radiographie thoracique, BK direct et culture sur 3 prélèvements, PCR. Isolement respiratoire. Maladie à signalement obligatoire, déclaration à l\'ARS. Appeler le CLAT départemental pour l\'enquête autour du cas.', exam: ['Radiographie thoracique', 'BK direct et culture sur 3 expectorations'] },
      { phase: 'examens', title: 'Infection tuberculeuse latente', key: 'itl', text: 'Test IGRA (sang) ou intradermoréaction à 5 UI (perturbée par un vaccin rougeole récent, une immunodépression). Réservé au patient sans signe de tuberculose maladie.', exam: ['Test IGRA'] },
      { phase: 'prevention', title: 'BCG', key: 'bcg', text: 'BCG selon les indications (enfants à risque : résidents de Guyane et Mayotte, parents nés dans un pays à forte endémie, séjour prolongé, conditions de précarité).' },
    ],
  });

  /* ================== COVID-19 ================== */
  C.fiche({
    id: 'covid', label: 'Covid-19, vaccination', lib: R + 'covid-19',
    match: [/covid/, /sars.?cov/, /coronavirus/],
    steps: [
      { phase: 'prevention', title: 'Vaccination', key: 'vacc', text: 'Rappel annuel à l\'automne pour les plus de 65 ans et les personnes à risque. Second rappel au printemps pour les plus de 80 ans, immunodéprimés, résidents d\'EHPAD, personnes à très haut risque. Femmes enceintes quel que soit le terme.' },
    ],
    alerts: [
      { sev: 'info', when: function (c) { return (c.senior && c.years >= 65 || c.has('immunodepression') || c.has('ic') || c.has('bpco') || c.has('dt2') || c.has('irc') || c.has('obesite')) && mt(c, /covid/); }, title: 'Terrain à risque de forme grave', text: 'Âge ≥ 65 ans ou comorbidité : traitement antiviral précoce à discuter dans les 5 jours (vérifier les interactions du nirmatrelvir/ritonavir).', key: 'risque' },
    ],
  });

  /* ================== VARICELLE ================== */
  C.fiche({
    id: 'varicelle', label: 'Varicelle', lib: R + 'varicelle',
    match: [/varicelle/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.pregnant || c.has('immunodepression') || c.has('vih') || (c.child && c.years < 1) || (c.takes('corticoide')); }, title: 'Varicelle à risque de forme grave', text: 'Grossesse, immunodépression, nouveau-né ou corticothérapie : hospitalisation en urgence, aciclovir intraveineux.', key: 'grave' },
      { sev: 'warning', when: function (c) { return c.takes('ains') && c.child; }, title: 'AINS et varicelle', text: 'Les AINS favorisent les surinfections sévères : paracétamol seul.', key: 'ains' },
    ],
    steps: [
      { phase: 'conseils', title: 'Prise en charge de la varicelle de l\'enfant', key: 'ttt', text: 'Paracétamol, ongles courts, bains antiseptiques, pas d\'AINS ni de corticoïde. Éviction de la collectivité non obligatoire. Éviter les contacts avec femmes enceintes non immunes et immunodéprimés. Rechercher pneumopathie, surinfection cutanée, signes neurologiques.' },
      { phase: 'prevention', title: 'Vaccination', key: 'vacc', text: 'Sans antécédent de varicelle : adolescent de 12 à 18 ans, femme en âge de procréer (projet de grossesse), soignants et professionnels de la petite enfance, entourage d\'immunodéprimé. Vaccination post-exposition dans les 3 jours chez le sujet de plus de 12 ans immunocompétent. Contre-indiquée pendant la grossesse (éviter toute grossesse le mois suivant).' },
    ],
    rx: [
      { when: function (c) { return !c.takes('paracetamol') && !c.pregnant && mt(c, /varicelle/) && (c.child ? kg(c) : true); },
        label: function (c) { return c.child ? 'Paracétamol (varicelle)' : 'Paracétamol 1 g'; }, kind: 'free',
        text: function (c) { return c.child && kg(c) ? Math.round(kg(c) * 15) + ' mg par prise (15 mg/kg), 4 à 6 heures d\'intervalle, 60 mg/kg/j au maximum, tant que la fièvre ou la gêne persiste (3 jours puis réévaluation)' : '1 g par prise, 3 fois par jour au maximum, 3 jours puis réévaluation'; },
        note: 'Pas d\'AINS ni de corticoïde dans la varicelle.' },
    ],
  });

  /* ================== COQUELUCHE ================== */
  C.fiche({
    id: 'coqueluche', label: 'Coqueluche, toux de plus de 7 jours', lib: R + 'coqueluche',
    match: [/coqueluche/, /toux (quinteuse|de plus de 7 jours|prolongee)/, /quintes de toux/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.pregnant || (c.child && c.years < 1); }, title: 'Coqueluche à risque de forme grave', text: 'Nourrisson non vacciné, femme enceinte ou personne fragile : avis urgent, antibioprophylaxie des contacts.', key: 'risque' },
    ],
    steps: [
      { phase: 'examens', title: 'PCR coqueluche', key: 'pcr', text: 'PCR naso-pharyngée dans les 3 premières semaines de toux. Au-delà de 3 semaines : sérologie non utile en pratique.', exam: ['PCR coqueluche naso-pharyngée'] },
      { phase: 'traitement', title: 'Antibiotique et éviction', key: 'ttt', text: 'Éviction de la collectivité 5 jours. Clarithromycine 500 mg 2 fois par jour pendant 7 jours. Antibioprophylaxie des contacts proches à risque.' },
      { phase: 'prevention', title: 'Vaccination', key: 'vacc', text: 'Chaque grossesse entre 20 et 36 SA. Cocooning de l\'entourage si la mère n\'a pas été vaccinée. Rappel à 25 ans, rattrapage jusqu\'à 39 ans, ajout à chaque rappel dTPolio chez les personnes à risque (plus de 80 ans, maladie respiratoire, immunodépression, obésité).' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.pregnant && !c.takes('antibiotique') && mt(c, /coqueluche/) && !c.takes('avk') && !c.takes('statine') && !c.takes('colchicine') && !c.takes('amiodarone'); },
        label: 'Clarithromycine 500 mg', sub: 'clarithromycine', strength: '500 mg', posoInput: '1 cp x 2/j pendant 7 jours', text: '1 comprimé 2 fois par jour pendant 7 jours',
        note: 'Coqueluche confirmée ou fortement suspectée (toux > 7 jours). Éviction 5 jours.' },
      { when: function (c) { return c.adult && (c.takes('avk') || c.takes('statine') || c.takes('colchicine') || c.takes('amiodarone')) && mt(c, /coqueluche/); },
        label: 'Azithromycine 500 mg', kind: 'free', text: '500 mg le premier jour puis 250 mg par jour pendant 4 jours (alternative si interactions avec la clarithromycine)',
        note: 'Clarithromycine interagit avec AVK, statine, colchicine, amiodarone.' },
    ],
  });

  /* ================== ROUGEOLE ================== */
  C.fiche({
    id: 'rougeole', label: 'Rougeole, vaccination ROR', lib: R + 'rougeole',
    match: [/rougeole/, /\bror\b/, /oreillons/, /rubeole/, /eruption morbilliforme/, /koplik/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /rougeole|koplik|morbilliforme/); }, title: 'Rougeole suspectée : RT-PCR urgente et signalement', text: 'RT-PCR rougeole en urgence, éviction jusqu\'à 5 jours après le début de l\'éruption, vaccination des contacts sous 72 heures. Hospitaliser les femmes enceintes non immunes et les immunodéprimés.', key: 'signal' },
      { sev: 'warning', when: function (c) { return c.pregnant && mt(c, /ror|vaccin/); }, title: 'ROR contre-indiqué pendant la grossesse', text: 'Vaccin vivant : à éviter pendant la grossesse et dans le mois qui précède.', key: 'grossesse' },
    ],
    steps: [
      { phase: 'prevention', title: 'Vaccination ROR', key: 'vacc', text: 'Deux doses de ROR (à partir de 12 mois, espacées d\'au moins 1 mois) pour toute personne née depuis 1980, sans contrôle sérologique préalable. Obligatoire pour les professionnels de santé et de la petite enfance. Contre-indications : grossesse, immunodépression (dont corticoïdes à forte dose), fièvre élevée.' },
    ],
  });

  /* ================== MONONUCLÉOSE ================== */
  C.fiche({
    id: 'mononucleose', label: 'Mononucléose infectieuse', lib: R + 'mononucleose-infectieuse',
    match: [/mononucleose/, /\bmni\b/, /epstein/, /\bebv\b/],
    alerts: [
      { sev: 'info', when: function (c) { return mt(c, /mononucleose|mni/); }, title: 'Pas d\'amoxicilline', text: 'Une éruption sous amoxicilline est évocatrice de mononucléose.', key: 'amox' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan', key: 'bilan', text: 'NFS, CRP, MNI test ; sérologie EBV seulement si forte suspicion avec MNI test négatif ; sérologie CMV et toxoplasmose ciblées. Sérologie VIH si risque.', exam: ['NFS', 'CRP', 'MNI test'] },
      { phase: 'traitement', title: 'Symptomatique', key: 'ttt', text: 'Repos, paracétamol si fièvre, pas d\'éviction ni de prophylaxie des contacts. Prévenir que la fatigue est de durée variable (plusieurs mois dans 10 % des cas). Pas de sport de contact tant que la rate est palpable.' },
    ],
  });

  /* ================== PALUDISME ================== */
  C.fiche({
    id: 'paludisme', label: 'Paludisme, fièvre au retour de voyage', lib: R + 'paludisme',
    match: [/paludisme/, /malaria/, /fievre (au )?retour/, /retour (de|d.?) (afrique|voyage|zone tropicale|zone impaludee)/, /fievre.*(afrique|tropiques|voyage)/],
    alerts: [
      { sev: 'danger', when: function (c) { return true; }, title: 'Fièvre au retour d\'une zone impaludée : urgence', text: 'Toute fièvre dans les 3 mois suivant le retour d\'une zone d\'endémie est un paludisme jusqu\'à preuve du contraire. Frottis et goutte épaisse en urgence, hospitalisation en maladies infectieuses (grossesse, enfant, comorbidité, signes de gravité). Pas de traitement présomptif en ville.', key: 'urgence' },
    ],
    steps: [
      { phase: 'examens', title: 'Diagnostic en urgence', key: 'dg', text: 'Frottis sanguin, goutte épaisse et test de diagnostic rapide, NFS, plaquettes, créatininémie, bilan hépatique, glycémie. Si doute, répéter à 12-24 heures.', exam: ['Frottis sanguin et goutte épaisse', 'NFS-plaquettes', 'Créatininémie', 'Bilan hépatique', 'Glycémie'] },
      { phase: 'traitement', title: 'Antipaludique par le service spécialisé', key: 'ttt', text: 'Première intention : combinaison à base d\'artémisinine (arténimol-pipéraquine ou artéméther-luméfantrine). Prise en charge ambulatoire exceptionnelle (aucun critère de gravité, entourage, parasitémie < 2 %, contrôles J3, J7, J28).' },
      { phase: 'prevention', title: 'Chimioprophylaxie avant un voyage', key: 'prev', text: 'Protection contre les piqûres, chimioprophylaxie selon la zone et le terrain, consultation de médecine des voyages. Aucun traitement ne protège à 100 %.' },
    ],
  });

  /* ================== OXYUROSE ================== */
  C.fiche({
    id: 'oxyurose', label: 'Oxyurose, prurit anal de l\'enfant', lib: R + 'oxyurose',
    match: [/oxyure/, /prurit anal/, /vers? blancs?/, /ver dans les selles/],
    steps: [
      { phase: 'examens', title: 'Diagnostic', key: 'dg', text: 'Ver blanc visible ou scotch-test anal le matin. Traitement systématique de tout l\'entourage (foyer, collectivité).', exam: ['Scotch-test anal'] },
      { phase: 'traitement', title: 'Antiparasitaire et hygiène', key: 'ttt', text: 'Flubendazole en dose unique, renouvelée à J15 ou J21, pour toute la famille. Lavage des mains, ongles courts, linge de nuit à 60 °C. Premier trimestre de grossesse : pyrantel 10 à 12 mg/kg.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /oxyure|vers? blancs?|prurit anal/) && !(c.child && c.years < 1) && !c.pregnant; },
        label: 'Flubendazole 100 mg', sub: 'flubendazole', strength: '100 mg', posoInput: '1 cp en dose unique, à répéter à J15', text: '1 comprimé (ou 1 cuillère-mesure) en une prise, à renouveler à J15 ou J21, pour tout l\'entourage',
        note: 'Hygiène des mains, ongles courts, linge à 60 °C. Dès 12 mois. Premier trimestre de grossesse : pyrantel.' },
      { when: function (c) { return c.pregnant && mt(c, /oxyure|vers? blancs?|prurit anal/); },
        label: function (c) { return 'Pyrantel (10 à 12 mg/kg)'; }, kind: 'free', text: function (c) { return kg(c) ? Math.round(kg(c) * 11) + ' mg en prise unique, à renouveler à J21' : '10 à 12 mg/kg en prise unique, à renouveler à J21'; }, note: 'Premier trimestre de grossesse (CRAT).' },
    ],
  });

  /* ================== TÉNIA ================== */
  C.fiche({
    id: 'tenia', label: 'Ténia', lib: R + 'tenia',
    match: [/tenia/, /ver solitaire/, /taenia/, /taeniose/, /tagliatelles?/],
    steps: [
      { phase: 'examens', title: 'Examens parasitologiques', key: 'bilan', text: 'Examen parasitologique des selles sur 3 jours, scotch-test anal, examen des anneaux.', exam: ['Examen parasitologique des selles', 'Scotch-test anal'] },
      { phase: 'traitement', title: 'Praziquantel', key: 'ttt', text: 'Toujours traiter : praziquantel 10 mg/kg en une prise (possible pendant la grossesse). Contrôle parasitologique à 3 mois. Éviter la viande de bœuf ou de porc crue ou peu cuite.' },
    ],
    rx: [
      { when: function (c) { return mt(c, /tenia|ver solitaire|taenia|tagliatelles?/) && kg(c); },
        label: 'Praziquantel 600 mg (Biltricide)', kind: 'free', text: function (c) { return Math.round(kg(c) * 10) + ' mg en une prise (10 mg/kg), soit ' + (Math.round(kg(c) * 10 / 600 * 2) / 2).toString().replace('.', ',') + ' comprimé(s) à 600 mg'; },
        note: 'Hors AMM (avis CMIT). Plusieurs cures parfois nécessaires, contrôle des selles à 3 mois.' },
    ],
  });

  /* ================== MPOX ================== */
  C.fiche({
    id: 'mpox', label: 'Mpox (variole B)', lib: R + 'variole-b-mpox',
    match: [/mpox/, /variole du singe/, /variole b/, /monkeypox/],
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /mpox|variole/); }, title: 'Suspicion de mpox', text: 'Éruption vésiculeuse récente et contact à risque : mesures barrières, RT-PCR sur lésion, avis infectiologique urgent, signalement avec cerfa spécifique à l\'ARS.', key: 'suspicion' },
    ],
    steps: [
      { phase: 'prevention', title: 'Vaccination pré-exposition', key: 'vacc', text: 'Hommes ayant des relations sexuelles avec des hommes à partenaires multiples, personnes trans multipartenaires, personnes en situation de prostitution, partenaires et cohabitants, voyageurs à risque. Vaccin MVA-BN : 2 doses (3 si immunodéprimé non vacciné), 1 dose si vacciné contre la variole avant 1980. Accès libre en centre de vaccination.' },
    ],
  });

  /* ================== CONDYLOMES ================== */
  C.fiche({
    id: 'condylomes', label: 'Condylomes ano-génitaux, HPV', lib: R + 'condylomes-ano-genitaux',
    match: [/condylome/, /verrues? genitales?/, /crete de coq/, /hpv/, /papillomavirus/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.pregnant && mt(c, /condylome/); }, title: 'Grossesse et condylomes', text: 'Podophyllotoxine et imiquimod à éviter : traitement ablatif à discuter avec le gynécologue.', key: 'grossesse' },
      { sev: 'info', when: function (c) { return c.has('immunodepression') || c.has('vih'); }, title: 'Immunodépression et HPV oncogènes', text: 'Examen proctologique régulier et dépistage des lésions précancéreuses.', key: 'idep' },
    ],
    steps: [
      { phase: 'examens', title: 'Dépistage des IST et examen', key: 'bilan', text: 'Examen proctologique et gynécologique, PCR chlamydia et gonocoque, sérologies VIH, VHB, VHC, syphilis. Dépistage des partenaires. Frottis du col chez la femme.', exam: ['Sérologie VIH', 'Sérologie syphilis', 'PCR chlamydia et gonocoque'] },
      { phase: 'traitement', title: 'Traitement local ou ablatif', key: 'ttt', text: 'Podophyllotoxine 0,5 % 2 fois par jour 3 jours, répétée chaque semaine jusqu\'à 5 semaines ; ou imiquimod 5 % 1 jour sur 2, jusqu\'à 16 semaines ; ou cryothérapie ; chirurgie si volumineux. Récidives fréquentes (30 à 60 %).' },
      { phase: 'prevention', title: 'Vaccination HPV', key: 'vacc', text: 'Primo-vaccination à 11-14 ans, rattrapage jusqu\'à 26 ans pour tous.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.pregnant && mt(c, /condylome|verrues? genitales?|crete de coq/); },
        label: 'Podophyllotoxine 0,5 % solution (Condyline)', kind: 'free', text: '2 applications par jour pendant 3 jours, à répéter chaque semaine pendant 5 semaines au maximum',
        note: 'Application par le patient sur les lésions visibles. Alternative : imiquimod 5 % crème 1 jour sur 2 (6 à 10 heures), 16 semaines au maximum. Contre-indiqué pendant la grossesse.' },
    ],
  });

  /* ================== INFECTIONS GÉNITALES HAUTES ================== */
  C.fiche({
    id: 'igh', label: 'Infection génitale haute, salpingite', lib: R + 'infections-genitales-hautes',
    match: [/salpingite/, /endometrite/, /infection genitale haute/, /\bigh\b/, /douleurs? pelviennes? (et )?(fievre|leucorrhees)/, /abces tubo/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.pregnant; }, title: 'Grossesse : éliminer une grossesse extra-utérine', text: 'Douleur pelvienne et grossesse : βhCG et échographie en urgence.', key: 'geu' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan', key: 'bilan', text: 'βhCG, échographie pelvienne, prélèvement endocervical avec PCR gonocoque, chlamydia, mycoplasmes, NFS, CRP, bandelette urinaire, sérologies VIH, syphilis et hépatites.', exam: ['βhCG', 'Échographie pelvienne', 'PCR chlamydia et gonocoque (endocol)', 'NFS', 'CRP'] },
      { phase: 'orientation', title: 'Critères d\'hospitalisation', key: 'hospit', text: 'Forme compliquée (abcès tubo-ovarien, pelvipéritonite), doute diagnostique, hyperalgie, prise orale impossible, échec à 3-5 jours, détresse psychosociale.' },
      { phase: 'traitement', title: 'Traitement ambulatoire de 10 jours', key: 'ttt', text: 'Ceftriaxone 1 g IM en dose unique, doxycycline 100 mg 2 fois par jour, métronidazole 500 mg 2 fois par jour, pendant 10 jours. Réévaluation à 3-5 jours. Retrait du stérilet non systématique. Préservatif, dépistage des partenaires des 6 derniers mois.' },
    ],
    rx: [
      { when: function (c) { return c.female && c.adult && !c.pregnant && mt(c, /salpingite|endometrite|infection genitale haute|\bigh\b/) && c.allergic(/ceftriaxone|cephalosporine|betalactamine|penicilline/).length === 0; },
        label: 'Ceftriaxone 1 g IM (dose unique)', sub: 'ceftriaxone', strength: '1 g', posoInput: '1 injection IM unique', text: '1 g en intramusculaire, dose unique', note: 'Associée à doxycycline et métronidazole pendant 10 jours. Réévaluation à 3-5 jours.' },
      { when: function (c) { return c.female && c.adult && !c.pregnant && mt(c, /salpingite|endometrite|infection genitale haute|\bigh\b/); },
        label: 'Doxycycline 100 mg', sub: 'doxycycline', strength: '100 mg', posoInput: '1 cp x 2/j pendant 10 jours', text: '1 comprimé 2 fois par jour pendant 10 jours', note: 'Photosensibilisation. Associée au métronidazole 500 mg 2 fois par jour (10 jours).' },
    ],
  });

  return C;
});
