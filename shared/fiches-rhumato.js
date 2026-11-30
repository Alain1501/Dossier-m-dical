/*
 * Fiches de la bibliothèque transformées en conduites à tenir : rhumatologie, neurologie, douleur.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesRhumato) return C;
  C._fichesRhumato = true;
  const R = 'recommandations/';

  /* Raisons de ne pas prescrire un AINS oral chez ce patient */
  function ainsCI(c) {
    const r = C.ainsReasons ? C.ainsReasons(c) : [];
    if (c.allergic(/ains|ibuprofene|aspirine|ketoprofene|diclofenac|naproxene/).length) r.push('allergie aux AINS');
    return r;
  }
  function ainsText(c, name) { const l = ainsCI(c); return l.length ? 'AINS oral déconseillé chez ce patient (' + l.join(', ') + ') : AINS topique ou paracétamol.' : name + ' en cure courte, à la dose minimale efficace.'; }

  /* ================== LOMBALGIE ================== */
  C.fiche({
    id: 'lombalgie', label: 'Lombalgie, mal de dos', lib: R + 'lombalgie-commune',
    match: [/lombalgie/, /mal de dos/, /lumbago/, /douleur lombaire/, /tour de reins/, /dorsalgie/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('cancer') || c.takes('corticoide') || c.has('osteoporose') || c.has('immunodepression'); }, title: 'Terrain à risque de lombalgie secondaire', text: 'Cancer, corticothérapie, ostéoporose ou immunodépression : imagerie et bilan sans attendre 6 semaines.', key: 'terrain' },
      { sev: 'info', when: function (c) { return ainsCI(c).length > 0; }, title: 'AINS déconseillés', text: function (c) { return 'AINS oraux à éviter : ' + ainsCI(c).join(', ') + '.'; }, key: 'ains' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Drapeaux rouges', key: 'red', text: 'Âges extrêmes, traumatisme, fièvre, altération de l\'état général, antécédent de cancer, déficit moteur, syndrome de la queue de cheval (rétention urinaire, incontinence anale, anesthésie en selle) : urgence.' },
      { phase: 'examens', title: 'Pas d\'imagerie avant 6 semaines', key: 'img', text: 'Sauf drapeau rouge, ménopause ou corticothérapie. Au-delà : imagerie selon le contexte.' },
      { phase: 'traitement', title: 'Le mouvement est le traitement', key: 'mvt', text: 'Maintien d\'une activité normale, chaleur locale, kinésithérapie, réévaluation sous 2 à 4 semaines. Arrêt de travail court (5 jours puis réévaluation). Ne pas prescrire de myorelaxants, corticoïdes, néfopam ni antidépresseurs.' },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.pregnant && ainsCI(c).length === 0 && !c.takes('ains'); },
        label: 'Ibuprofène 400 mg (cure courte)', sub: 'ibuprofene', strength: '400 mg', posoInput: '1 cp x 3/j pendant 3 à 5 jours', text: '1 comprimé jusqu\'à 3 fois par jour au cours des repas, 3 à 5 jours',
        note: 'Efficacité faible mais cure courte possible. Le paracétamol n\'est pas supérieur au placebo dans la lombalgie aiguë.' },
      { when: function (c) { return !c.child && ainsCI(c).length > 0; },
        label: 'Kétoprofène gel 2,5 %', kind: 'free', text: 'Application locale 2 fois par jour sur la zone douloureuse',
        note: function (c) { return 'AINS oral déconseillé (' + ainsCI(c).join(', ') + '). Chaleur locale et activité physique.'; } },
    ],
  });

  /* ================== SCIATIQUE ================== */
  C.fiche({
    id: 'sciatique', label: 'Sciatique, lombosciatique, cruralgie', lib: R + 'sciatique',
    match: [/sciatique/, /lombosciatique/, /cruralgie/, /radiculalgie/, /nevralgie cervico.?brachiale/],
    alerts: [
      { sev: 'danger', when: function (c) { return /deficit|paralysie|retention|queue de cheval|hyperalg|incontinence|anesthesie en selle/.test(c.motifText || ''); }, title: 'Signe de gravité de la sciatique', text: 'Déficit moteur, hyperalgie, syndrome de la queue de cheval : urgence médico-chirurgicale.', key: 'urg' },
      { sev: 'info', when: function (c) { return ainsCI(c).length > 0; }, title: 'AINS déconseillés', text: function (c) { return ainsCI(c).join(', ') + '.'; }, key: 'ains' },
    ],
    steps: [
      { phase: 'urgence', title: 'Rechercher les signes de gravité', key: 'grav', text: 'Déficit moteur, hyperalgie, syndrome de la queue de cheval, rétention urinaire, incontinence anale : urgence.' },
      { phase: 'examens', title: 'Pas de bilan initial en cas de tableau typique', key: 'bilan', text: 'Aucun bilan les 6 à 8 premières semaines. Sinon IRM lombaire.' },
      { phase: 'traitement', title: 'Traitement médical', key: 'ttt', text: function (c) { return 'Chaleur, antalgiques palier 1, ' + ainsText(c, 'AINS') + ' Poursuite des activités. Inutiles : repos au lit, gabapentinoïdes, benzodiazépines, opioïdes au long cours. Échec à 6-8 semaines : infiltration puis avis orthopédique.'; } },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.pregnant && ainsCI(c).length === 0 && !c.takes('ains'); },
        label: 'Naproxène 550 mg (cure courte)', sub: 'naproxene', strength: '550 mg', posoInput: '1 cp x 2/j pendant 5 jours', text: '1 comprimé 2 fois par jour au cours des repas pendant 5 à 7 jours',
        note: 'Protection gastrique (IPP) si âge > 65 ans ou antécédent digestif.' },
    ],
  });

  /* ================== ARTHROSE ================== */
  C.fiche({
    id: 'arthrose', label: 'Arthrose, gonarthrose, coxarthrose', lib: R + 'gonarthrose',
    match: [/arthrose/, /gonarthrose/, /coxarthrose/, /douleur(s)? du genou/, /genou douloureux/, /douleur de hanche/],
    alerts: [
      { sev: 'info', when: function (c) { return ainsCI(c).length > 0; }, title: 'AINS oraux déconseillés', text: function (c) { return 'À éviter : ' + ainsCI(c).join(', ') + '. Préférer les AINS topiques.'; }, key: 'ains' },
      { sev: 'warning', when: function (c) { return c.takes('opioide'); }, title: 'Opioïde dans l\'arthrose', text: 'Pas de bénéfice démontré, surmortalité avec le tramadol : réévaluer.', key: 'opioide' },
    ],
    steps: [
      { phase: 'examens', title: 'Radiographies', key: 'rx', text: 'Genoux de face en charge, profil, défilé fémoro-patellaire, schuss ; bassin de face en charge pour la hanche.', exam: ['Radiographies des genoux de face en charge, profil, défilé fémoro-patellaire'] },
      { phase: 'traitement', title: 'Mesures générales', key: 'gen', text: function (c) { return 'Activité physique des membres inférieurs, renforcement du quadriceps, chaussures souples' + (c.bmi && c.bmi >= 25 ? ', correction du surpoids (IMC ' + c.bmi.toFixed(1).replace('.', ',') + ')' : '') + '. Aucun chondroprotecteur ne ralentit la perte de cartilage.'; } },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.pregnant && /arthrose|gonarthrose|coxarthrose|genou|hanche/.test(c.motifText || ''); },
        label: 'Kétoprofène gel 2,5 %', kind: 'free', text: 'Application locale 2 fois par jour', note: 'AINS topique en première intention : efficacité comparable à l\'oral avec un meilleur profil de tolérance.' },
      { when: function (c) { return !c.child && !c.pregnant && ainsCI(c).length === 0 && !c.takes('ains') && /arthrose|gonarthrose|coxarthrose|genou|hanche/.test(c.motifText || ''); },
        label: 'Naproxène 550 mg (poussée)', sub: 'naproxene', strength: '550 mg', posoInput: '1 cp x 2/j pendant 5 à 7 jours', text: '1 comprimé 2 fois par jour au cours des repas, durée la plus courte',
        note: 'Poussée douloureuse seulement. Le paracétamol n\'est pas à prescrire en traitement de fond.' },
    ],
  });

  /* ================== OSTÉOPOROSE ================== */
  C.fiche({
    id: 'osteoporose', label: 'Ostéoporose, fracture de fragilité', lib: R + 'osteoporose',
    match: [/osteoporose/, /osteodensitometrie/, /fracture de fragilite/, /tassement vertebral/, /fracture du col/, /dmo\b/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('corticoide') && c.years >= 50 || c.takes('corticoide') && c.has('osteoporose'); }, title: 'Corticothérapie et fragilité osseuse', text: 'Évaluer le risque fracturaire (ostéodensitométrie, FRAX), vitamine D et calcium.', key: 'cortico' },
      { sev: 'warning', when: function (c) { return c.female && c.menopause && c.takes('ipp') && c.years >= 60; }, title: 'IPP au long cours', text: 'Les inhibiteurs de la pompe à protons augmentent le risque fracturaire : réévaluer l\'indication.', key: 'ipp' },
    ],
    steps: [
      { phase: 'examens', title: 'Ostéodensitométrie', key: 'dxa', text: 'Femme ménopausée après 60 ans (ou avant si facteur de risque) ou après une fracture. Bilan : NFS, CRP, créatinine, bilan hépatique, calcémie, phosphate, électrophorèse des protéines.', exam: ['Ostéodensitométrie (DXA)', 'NFS', 'CRP', 'Créatininémie', 'Calcémie', 'Phosphate', 'Électrophorèse des protéines sériques'] },
      { phase: 'examens', title: 'Vitamine D', key: 'vitd', bio: { code: 'vitd', months: 12, label: 'Vitamine D' }, text: 'Cible ≥ 75 nmol/L (≥ 30 ng/mL). Apport de 800 UI/j et calcium de 1 à 1,2 g/j (alimentation d\'abord).' },
      { phase: 'traitement', title: 'Bisphosphonate selon le T-score', key: 'bp', text: function (c) { return 'Fracture sévère : T-score ≤ -1 ; autre fracture : ≤ -2 ; sans fracture : ≤ -3. Bilan bucco-dentaire avant. Acide alendronique 70 mg par semaine ou risédronate 35 mg par semaine, à jeun 30 minutes avant le repas, debout' + (c.egfr && c.egfr.value < 35 ? '. DFG ' + Math.round(c.egfr.value) + ' (< 35) : contre-indiqué, avis spécialisé' : '') + '.'; } },
      { phase: 'prevention', title: 'Prévention des chutes et mode de vie', key: 'prev', text: 'Arrêt du tabac, activité physique, évaluation du risque de chute, alcool limité.' },
    ],
    rx: [
      { when: function (c) { return c.adult && (c.senior || c.menopause) && !c.takes('vitd') && /osteoporose|fracture|densitometrie|tassement/.test(c.motifText || ''); },
        label: 'Vitamine D3 800 à 1000 UI/j (cholécalciférol)', kind: 'free', text: '1 dose par jour, ou 100 000 UI tous les 2 à 3 mois', note: 'Prévention pour toutes. Calcium cible 1 à 1,2 g/j (alimentation d\'abord).' },
      { when: function (c) { return c.adult && (!c.egfr || c.egfr.value >= 35) && !c.takes('bisphosphonate') && !c.pregnant && /osteoporose.*(fracture|t.?score)|fracture de fragilite|tassement vertebral|fracture du col/.test(c.motifText || ''); },
        label: 'Acide alendronique 70 mg (hebdomadaire)', sub: 'acide alendronique', strength: '70 mg', posoInput: '1 cp par semaine', text: '1 comprimé une fois par semaine, à jeun avec un grand verre d\'eau, 30 minutes avant le repas, rester debout',
        note: 'Après bilan bucco-dentaire, calcémie et vitamine D normalisées. Indiqué selon le T-score ; contre-indiqué si DFG < 35 ou pathologie œsophagienne.' },
    ],
  });

  /* ================== MIGRAINE ================== */
  C.fiche({
    id: 'migraine', label: 'Migraine, céphalées', lib: R + 'migraine',
    match: [/migraine/, /cephalee/, /mal de tete/, /crise migraineuse/],
    alerts: [
      { sev: 'danger', when: function (c) { return /brutal|coup de tonnerre|pire de ma vie|raideur de nuque|deficit|fievre/.test(c.motifText || ''); }, title: 'Céphalée avec signe d\'alerte', text: 'Début brutal, fièvre, raideur de nuque ou déficit neurologique : imagerie et avis urgent.', key: 'alerte' },
      { sev: 'warning', when: function (c) { return c.has('migraine') && c.takes('contraceptif'); }, title: 'Migraine et contraception œstroprogestative', text: 'Migraine avec aura : œstrogènes contre-indiqués (risque d\'AVC). Associée au tabac : contre-indication formelle.', key: 'estro' },
      { sev: 'warning', when: function (c) { return c.has('migraine') && c.smoker; }, title: 'Tabac et migraine', text: 'L\'association migraine et tabac multiplie le risque d\'AVC : arrêt du tabac obligatoire.', key: 'tabac' },
      { sev: 'warning', when: function (c) { return c.has('migraine') && (c.has('coronaropathie') || c.has('avc') || c.has('aomi')); }, title: 'Triptans contre-indiqués', text: 'Maladie coronaire, AVC ou artériopathie : pas de triptan.', key: 'triptan' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Agenda migraineux et abus d\'antalgiques', key: 'q', text: 'Fréquence, durée, aura, retentissement. Plus de 10 jours par mois de prise d\'antalgiques : céphalée par abus médicamenteux.' },
      { phase: 'traitement', title: 'Traitement de la crise', key: 'crise', text: function (c) { return 'Soulagement attendu en 2 heures. Crise légère : AINS' + (ainsCI(c).length ? ' (déconseillés ici : ' + ainsCI(c).join(', ') + ')' : '') + ', triptan si persistance à 1 heure. Crise modérée à sévère : triptan et AINS. Aura : AINS d\'emblée, triptan au début de la céphalée. Antiémétique si nausées.'; } },
      { phase: 'orientation', title: 'Avis neurologique', key: 'neuro', text: 'Aura atypique ou sévère, migraine sévère ou résistante.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('ains') && ainsCI(c).length === 0 && /migraine|crise migraineuse/.test(c.motifText || ''); },
        label: 'Ibuprofène 400 mg (crise migraineuse)', sub: 'ibuprofene', strength: '400 mg', posoInput: '1 cp dès le début de la crise', text: '1 comprimé dès le début de la crise, renouvelable une fois après 6 heures',
        note: 'Première intention de la crise légère. Triptan si persistance à 1 heure.' },
      { when: function (c) { return c.adult && !c.has('coronaropathie') && !c.has('avc') && !c.has('aomi') && !(c.sbp && c.sbp >= 160) && !c.pregnant && /migraine|crise migraineuse/.test(c.motifText || ''); },
        label: 'Sumatriptan 50 mg (triptan)', sub: 'sumatriptan', strength: '50 mg', posoInput: '1 cp au début de la céphalée', text: '1 comprimé au début de la céphalée, renouvelable après 2 heures, 2 prises par 24 heures au maximum',
        note: 'Crise modérée à sévère ou échec de l\'AINS. En cas d\'aura, attendre le début de la céphalée. Pas plus de 2 jours par semaine.' },
    ],
  });

  /* ================== DOULEUR NEUROPATHIQUE ================== */
  C.fiche({
    id: 'douleur-neuropathique', label: 'Douleur neuropathique', lib: R + 'douleur-neuropathique',
    match: [/douleur neuropathique/, /neuropathie/, /nevralgie/, /brulures? des pieds/, /douleurs? post.?zosteriennes?/, /dn4/],
    alerts: [
      { sev: 'info', when: function (c) { return c.has('dt1') || c.has('dt2'); }, title: 'Neuropathie diabétique possible', text: 'Contrôler l\'équilibre glycémique, examiner les pieds ; essai de 12 semaines à dose maximale tolérée.', key: 'dt' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Caractérisation', key: 'dn4', text: 'Questionnaire DN4, cotation de la douleur sur 10, topographie, étiologie (diabète, zona, alcool, carence en B12, médicament).' },
      { phase: 'examens', title: 'Bilan étiologique', key: 'bilan', bio: { code: 'b12', months: 12, label: 'Vitamine B12' }, text: 'Glycémie, HbA1c, vitamine B12, créatinine, TSH.', exam: ['Glycémie à jeun', 'HbA1c', 'Vitamine B12', 'Créatininémie', 'TSH'] },
      { phase: 'traitement', title: 'Traitement de première intention', key: 'ttt', text: 'Duloxétine, gabapentine ou tricyclique. Essai de chaque molécule au moins 6 semaines à dose maximale tolérée, cible : réduction d\'au moins 30 % de la douleur. Atteinte localisée : emplâtre de lidocaïne 700 mg. Informer sur la conduite automobile.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('antidepresseur-autre') && !c.takes('isrs') && !c.takes('anticonvulsivant-inducteur') && (!c.egfr || c.egfr.value >= 30) && !c.has('cirrhose') && /neuropath|nevralgie|post.?zoster|dn4/.test(c.motifText || ''); },
        label: function (c) { return c.senior ? 'Gabapentine 100 mg (démarrage progressif)' : 'Gabapentine 300 mg (démarrage progressif)'; }, kind: 'free',
        text: function (c) { return c.senior || (c.egfr && c.egfr.value < 60) ? '100 mg le soir, augmentation tous les 3 à 7 jours selon la tolérance (dose réduite chez le sujet âgé ou insuffisant rénal)' : '300 mg le soir J1, 300 mg x 2 J2, 300 mg x 3 J3, puis adaptation jusqu\'à 1800 à 3600 mg/j'; },
        note: function (c) { return 'Première intention. Somnolence, vertiges' + (c.egfr && c.egfr.value < 60 ? ', adapter à la fonction rénale (DFG ' + Math.round(c.egfr.value) + ')' : '') + '. Alternatives : duloxétine 30 puis 60 mg ou amitriptyline 10 à 25 mg le soir (déconseillée chez le sujet âgé ou cardiaque).'; } },
    ],
  });

  /* ================== VERTIGES (VPPB) ================== */
  C.fiche({
    id: 'vppb', label: 'Vertiges, vertige positionnel', lib: R + 'vertiges-positionnels-vppb',
    match: [/vertige/, /vppb/, /tournis/, /etourdissement/],
    alerts: [
      { sev: 'danger', when: function (c) { return /deficit|paralysie|diplopie|dysarthrie|aphasie|trouble de la parole|cephalee brutale|ataxie/.test(c.motifText || '') || c.has('fa') && c.has('avc'); }, title: 'Vertige avec signe d\'alerte', text: 'Signe neurologique associé, céphalée brutale ou terrain vasculaire : éliminer un AVC du tronc ou du cervelet (SAMU).', key: 'avc' },
      { sev: 'info', when: function (c) { return c.senior && (c.takes('benzodiazepine') || (c.takes('iec') || c.takes('ara2') || c.takes('bbloquant') || c.takes('icalcique')) || c.takes('alphabloquant')); }, title: 'Médicaments vertigineux', text: 'Benzodiazépine, alpha-bloquant ou antihypertenseur : rechercher une hypotension orthostatique.', key: 'med' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Vertige positionnel ou autre', key: 'q', text: 'Déclenché par le changement de position, quelques secondes, sans signe neurologique. Vérifier l\'absence de signe d\'alerte. Examen ORL systématique au premier épisode.' },
      { phase: 'traitement', title: 'Manœuvres libératoires', key: 'man', text: 'Pas de médicament efficace. Manœuvre d\'Epley ou de Semont pour le canal postérieur (kinésithérapeute ou ORL), surtout si vertiges invalidants ou risque de chute. Réévaluation systématique à 1 mois.' },
    ],
  });

  return C;
});
