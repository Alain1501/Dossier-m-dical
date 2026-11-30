/* Ordonnances rédigées, lot 21 : traitements médicamenteux complémentaires, pédiatrie, dermatologie, urgences. Doses par poids calculées si le poids est connu. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = function (id, fn) { C.addOrders(id, fn, true); }, o = function (label, src, extra) { const x = U.o(label, src, extra); if (extra && extra.urgency === 'urgent' && /urgence|samu|hospitalis/i.test(label)) x.redflag = true; return x; }, re = U.re, F = U.F, H = U.H;
  const kg = function (c) { return c.weight && c.weight.value ? c.weight.value : null; };
  const ped = function (c) { return c.child; };
  const mg = function (c, perKg, max, round) { const w = kg(c); if (!w) return null; const v = Math.min(max || 1e9, perKg * w); return Math.round(v / (round || 5)) * (round || 5); };
  const noAins = function (c) { return c.has('irc') || c.has('ic') || c.has('ulcere') || c.has('cirrhose') || c.takes('ains') || c.takes('avk') || c.takes('aod') || c.pregnant || c.allergic(/ains|ibuprofene|aspirine|ketoprofene|diclofenac/).length > 0 || (c.egfr && c.egfr.value < 60); };
  const doseKid = function (c, perKg, unit) { const d = mg(c, perKg); return d ? d + ' ' + unit : ''; };

  /* ---------- Antalgie de l'enfant ---------- */
  ord('antalgie-enfant', function () { return { avoid: [{ text: 'Pas de codéine ni de tramadol chez l\'enfant de moins de 12 ans, ni d\'aspirine avant 16 ans. Pas d\'association systématique de paracétamol et d\'ibuprofène.', source: H }] }; });

  /* ---------- Pédiatrie ---------- */
  ord('enuresie', function () { return { bio: [o('Bandelette urinaire', H)], imagerie: [o('Échographie rénale et vésicale', H, { note: 'Symptômes diurnes associés.' })], lettre: [o('Urologie pédiatrique : bilan urologique', F, { note: 'Fuites diurnes, urgenturie, pollakiurie, mictions rares, douleurs, jet faible, poussée abdominale.' }), o('Bilan psychologique', F, { note: 'Retentissement émotionnel marqué.' })] }; });
  ord('h2-enuresie', function () { return { bio: [o('Bandelette urinaire', H)], lettre: [o('Urologie pédiatrique', H, { note: 'Symptômes diurnes associés.' })] }; });
  ord('phimosis', function () { return { lettre: [o('Chirurgie pédiatrique ou urologie', F, { note: 'Échec de deux cycles de dermocorticoïdes, balanites répétées.' })] }; });
  ord('h2-phimosis', function () { return { lettre: [o('Chirurgie pédiatrique ou urologie', H, { note: 'Échec du traitement médical ou paraphimosis.' })] }; });
  ord('cryptorchidie', function () { return { imagerie: [o('Échographie scrotale et inguinale', H)], lettre: [o('Chirurgie pédiatrique', H, { note: 'Testicule non descendu après 6 mois d\'âge corrigé.' })] }; });
  ord('scoliose', function () { return { imagerie: [o('Radiographie du rachis entier de face et de profil en charge', H)], lettre: [o('Orthopédie pédiatrique', H)], kine: [o('Kinésithérapie', H)] }; });
  ord('kawasaki', function () { return { lettre: [urg('Fièvre de plus de 5 jours avec signes inflammatoires : suspicion de maladie de Kawasaki, hospitalisation.')], bio: [o('NFS, CRP', H)] }; });
  function urg(note) { return o('Urgences pédiatriques', H, { urgency: 'urgent', note: note }); }
  ord('traumatisme-cranien-enfant', function () { return { lettre: [o('Urgences : appel du 15 et scanner cérébral', F, { urgency: 'urgent', note: 'Signe de gravité ou impression de gravité.' })], avoid: [{ text: 'Remettre aux parents les consignes de surveillance à domicile pendant 24 heures.', source: F }] }; });
  ord('aplv', function () { return { bio: [o('IgE spécifiques du lait de vache', H, { note: 'Selon avis allergologique.' })], lettre: [o('Allergologie ou gastro-pédiatrie : test de réintroduction', F, { note: 'Éviction jusqu\'à 2 ans puis réintroduction progressive, en milieu hospitalier pour les allergies graves.' })], avoid: [{ text: 'Poursuivre l\'éviction des protéines de lait de vache jusqu\'aux 2 ans de l\'enfant. Surveiller la courbe de croissance.', source: F }] }; });
  rx('aplv', [
    { when: function (c) { return c.infant; }, label: 'Préparation pour nourrissons à base d\'hydrolysat extensif de protéines de lait de vache', kind: 'free', text: 'En remplacement du lait infantile standard, à volonté', note: 'Allergie aux protéines de lait de vache : formule hypoallergénique, ni lait de chèvre, de brebis ou de soja avant 6 mois (allergies croisées).', src: F },
  ]);
  ord('vitamine-k', function () { return { avoid: [{ text: 'Vitamine K1 : 1 ampoule de 2 mg/0,2 mL par voie orale à 4 heures de vie, à 4 jours et à 4 semaines.', source: F }] }; });
  rx('vitamine-k', [
    { when: function (c) { return c.neonate; }, label: 'Phytoménadione (vitamine K1) 2 mg/0,2 mL', sub: 'phytoménadione', strength: '2 mg', posoInput: '1 dose à 4 heures, 4 jours et 4 semaines', text: '1 ampoule buvable à 4 heures de vie, à 4 jours et à 4 semaines', note: 'Prévention de la maladie hémorragique du nouveau-né.', src: F },
  ]);
  ord('cordon', function () { return { avoid: [{ text: 'Soins quotidiens à l\'eau tiède et au savon doux, séchage soigneux, cordon hors de la couche. Antisepsie locale en cas d\'omphalite.', source: F }] }; });
  ord('examens-nourrisson', function () { return { lettre: [o('Examens obligatoires du nourrisson', F, { note: '20 examens médicaux de la naissance à 16 ans, calendrier vaccinal à jour.' })] }; });
  ord('h2-coliques', function () { return { avoid: [{ text: 'Pas de médicament en l\'absence de reflux ou d\'allergie démontrés ; vérifier la courbe de croissance et éliminer une cause organique.', source: H }], lettre: [o('Pédiatre', H, { note: 'Cassure de la courbe de poids, vomissements importants, sang dans les selles.' })] }; });
  ord('h3-refus-alim', function () { return { lettre: [o('Pédiatre ou pédopsychiatre', H)], bio: [o('NFS, ferritine, TSH, sérologie cœliaque', H, { note: 'En cas de retentissement sur la croissance.' })] }; });
  ord('h2-neurodev', function () { return { lettre: [o('Plateforme de coordination et d\'orientation (troubles du neurodéveloppement)', H), o('Orthophoniste, psychomotricien, ergothérapeute', H)], bio: [o('Audiogramme, bilan ophtalmologique', H)] }; });
  ord('h3-scolaire', function () { return { lettre: [o('Bilan orthophonique et psychologique', H), o('Plateforme de coordination et d\'orientation', H)] }; });
  ord('bilan-orthoptique', function () { return { lettre: [o('Orthoptiste : bilan orthoptique', F)] }; });
  ord('megalerythme', function () { return { bio: [o('Sérologie parvovirus B19 (IgG et IgM)', H, { note: 'Contact avec une femme enceinte non immunisée ou hémolyse chronique.' })], avoid: [{ text: 'Pas d\'éviction scolaire. Informer les femmes enceintes en contact.', source: F }] }; });
  ord('maladie-griffes-chat', function () { return { bio: [o('Sérologie Bartonella henselae', F, { note: 'Une sérologie négative n\'élimine pas le diagnostic.' })], lettre: [o('Chirurgie générale : exérèse, biopsie ou cytoponction avec PCR', F, { note: 'En cas de doute diagnostique.' })] }; });
  rx('maladie-griffes-chat', [
    { when: function (c) { return c.adult && re(/severe|volumineu|immunodepress|fievre/)(c); }, label: 'Azithromycine 500 mg puis 250 mg', sub: 'azithromycine', strength: '250 mg', posoInput: '2 cp le premier jour puis 1 cp par jour pendant 4 jours', text: '500 mg en une prise le premier jour, puis 250 mg en une prise de J2 à J5',
      note: 'Seulement en cas d\'adénopathies sévères ou d\'immunosuppression, le traitement n\'étant pas systématique.', src: F },
  ]);
  ord('arthrites-juveniles', function () { return { bio: [o('NFS, CRP', H), o('Anticorps antinucléaires', H)], lettre: [o('Rhumatologie pédiatrique : centre de référence', F, { urgency: 'urgent' })], imagerie: [o('Échographie articulaire', H)] }; });
  ord('wilson', function () { return { bio: [o('Céruloplasmine, cuivre sérique, cuprurie des 24 heures', H), o('ASAT, ALAT', H)], lettre: [o('Hépatologie ou neurologie : centre de référence', H)] }; });
  ord('kienbock', function () { return { imagerie: [o('Radiographie et IRM du poignet', H)], lettre: [o('Chirurgie de la main', H)] }; });
  ord('notalgie', function () { return { imagerie: [o('Radiographie ou IRM du rachis dorsal', F, { note: 'Si recherche d\'une anomalie rachidienne.' })], avoid: [{ text: 'Le bilan n\'est pas systématique dans les formes typiques.', source: F }] }; });
  rx('molluscum', [
    { when: function (c) { return c.child; }, label: 'Abstention thérapeutique et mesures d\'hygiène', kind: 'free', text: 'Ne pas gratter, ne pas partager serviettes et éponges, couvrir les lésions pour la piscine', note: 'Régression spontanée en 8 mois en moyenne. Avis dermatologique pour curetage ou cryothérapie si visage, lésions nombreuses ou persistantes.', src: F },
  ]);
  ord('molluscum', function () { return { lettre: [o('Dermatologie : curetage ou cryothérapie', F, { note: 'Atteinte du visage, lésions nombreuses ou persistantes.' })] }; });

  /* ---------- Dermatologie ---------- */
  ord('prurit', function () { return { bio: [o('NFS', F), o('GGT, PAL', F), o('Créatininémie', F), o('TSH', F), o('Ferritine', F), o('Électrophorèse des protéines sériques', F), o('Sérologies VIH, VHB, VHC', F)], imagerie: [o('Radiographie thoracique', F)], avoid: [{ text: 'Pas d\'antihistaminique sédatif au long cours chez le sujet âgé. Émollient quotidien.', source: H }] }; });
  rx('prurit', [
    { when: function (c) { return c.adult; }, label: 'Émollient (crème hydratante sans parfum)', kind: 'free', text: 'Application une à deux fois par jour sur tout le corps, après la toilette tiède', note: 'Prurit sans lésion : peau sèche à traiter en premier, toilette courte et tiède.', src: H },
  ]);
  ord('alopecie', function () { return { bio: [o('Ferritine', H), o('TSH', H), o('NFS', H)], lettre: [o('Dermatologie', H, { note: 'Alopécie en plaques, cicatricielle ou rapidement évolutive.' })] }; });
  ord('h-ongle', function () { return { bio: [o('Prélèvement mycologique de l\'ongle', H, { note: 'Avant tout traitement antifongique oral.' })], lettre: [o('Dermatologie', H)] }; });
  ord('h3-ongles', function () { return { bio: [o('Prélèvement mycologique de l\'ongle', H)], lettre: [o('Dermatologie', H)] }; });
  ord('h-aphtes', function () { return { bio: [o('NFS, ferritine, vitamine B12, folates', H, { note: 'Aphtes récidivants.' })], lettre: [o('Stomatologie ou médecine interne', H, { note: 'Aphtose récidivante sévère.' })] }; });
  rx('h-aphtes', [
    { when: function (c) { return c.adult; }, label: 'Bain de bouche antiseptique sans alcool', kind: 'free', text: 'Un bain de bouche après les repas, 2 à 3 fois par jour pendant 5 jours', note: 'Soulagement des aphtes. Éviter les aliments acides ou épicés.', src: H },
  ]);
  ord('h2-naevus', function () { return { lettre: [o('Dermatologie : dermoscopie', H, { note: 'Naevus qui change, asymétrique, saigne ou démange (règle ABCDE).' })] }; });
  ord('h2-lichen', function () { return { lettre: [o('Dermatologie ou gynécologie : biopsie', H, { note: 'Lichen scléreux génital : surveillance et biopsie en cas de doute.' })] }; });
  rx('h2-lichen', [
    { when: function (c) { return c.adult; }, label: 'Clobétasol 0,05 % pommade (dermocorticoïde très fort)', sub: 'clobétasol', strength: '0,05 %', posoInput: '1 x 1/j le soir pendant 12 semaines', text: 'Application en couche mince le soir pendant 4 semaines, puis un jour sur deux 4 semaines, puis deux fois par semaine 4 semaines',
      note: 'Lichen scléreux vulvaire ou génital, traitement d\'attaque puis d\'entretien. Surveillance de la dermatose à long terme.', src: H },
  ]);
  ord('h3-eruption', function () { return { bio: [o('NFS, CRP, bilan hépatique, créatininémie', H, { note: 'Éruption fébrile ou médicamenteuse.' })], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Éruption purpurique, atteinte muqueuse, décollement cutané, fièvre élevée.' })] }; });
  ord('vitiligo', function () { return { bio: [o('TSH, anticorps anti-TPO, glycémie', H)], lettre: [o('Dermatologie : photothérapie', H)] }; });
  rx('vitiligo', [
    { when: function (c) { return c.adult || c.child; }, label: 'Tacrolimus 0,1 % pommade', sub: 'tacrolimus', strength: '0,1 %', posoInput: '1 x 2/j pendant 6 mois', text: 'Application deux fois par jour sur les plaques, photoprotection', note: 'Vitiligo localisé, visage ou plis. Alternative au dermocorticoïde. À réévaluer à 6 mois.', src: H },
  ]);
  ord('h3-main', function () { return { imagerie: [o('Radiographie de la main', H)], lettre: [o('Chirurgie de la main', H, { note: 'Plaie profonde, déficit tendineux ou nerveux, fracture instable.' })] }; });
  ord('h3-fracture', function () { return { imagerie: [o('Radiographies de la zone douloureuse face et profil', H)], lettre: [o('Orthopédie', H)] }; });
  ord('h3-hoquet', function () { return { avoid: [{ text: 'Hoquet persistant au-delà de 48 heures : rechercher une cause (reflux, médicaments, atteinte centrale).', source: H }] }; });
  ord('h3-bruxisme', function () { return { lettre: [o('Chirurgien-dentiste : gouttière occlusale', H)] }; });
  ord('h3-bouche-seche', function () { return { avoid: [{ text: 'Revoir les médicaments anticholinergiques. Salives artificielles, hydratation.', source: H }], bio: [o('Glycémie à jeun, anticorps anti-SSA et SSB', H, { note: 'Suspicion de syndrome de Sjögren.' })] }; });
  ord('h2-bradycardie', function () { return { imagerie: [o('Électrocardiogramme', H), o('Holter-ECG', H)], bio: [o('TSH, ionogramme sanguin', H)], avoid: [{ text: 'Revoir les bradycardisants (bêtabloquants, vérapamil, diltiazem, digoxine, amiodarone).', source: H }] }; });
  ord('h2-deuil', function () { return { lettre: [o('Psychologue ou psychiatre', H, { note: 'Deuil compliqué ou idées suicidaires.' })], avoid: [{ text: 'Pas de benzodiazépine ni d\'antidépresseur systématiques dans un deuil non compliqué.', source: H }] }; });
  ord('h2-sexualite-h', function () { return { bio: [o('Testostérone totale, glycémie à jeun, bilan lipidique', H)], lettre: [o('Sexologue', H)] }; });
  ord('h3-suivi', function () { return { avoid: [{ text: 'Prévoir une consultation de suivi et noter les résultats attendus.', source: H }] }; });
  ord('h3-renouvellement', function () { return { avoid: [{ text: 'Vérifier l\'observance, la tolérance, les interactions et la date du dernier bilan avant de renouveler.', source: H }] }; });
  ord('h3-resultats', function () { return { avoid: [{ text: 'Consigner la date de remise du résultat et la conduite décidée.', source: H }] }; });

  /* ---------- Médicaments complémentaires de l'adulte ---------- */
  rx('covid', [
    { when: function (c) { return c.adult && (c.senior || c.has('immunodepression') || c.has('dt1') || c.has('dt2') || c.has('irc') || c.has('ic') || c.has('bpco') || c.has('obesite') || c.has('cancer')) && !c.has('cirrhose'); },
      label: 'Nirmatrelvir 300 mg + ritonavir 100 mg', sub: 'nirmatrelvir', strength: '300 mg/100 mg', posoInput: '1 x 2/j pendant 5 jours', text: '2 comprimés de nirmatrelvir et 1 comprimé de ritonavir matin et soir pendant 5 jours, à débuter dans les 5 jours suivant le début des symptômes',
      note: 'Adulte à risque de forme grave. Interactions médicamenteuses nombreuses avec le ritonavir (anticoagulants, statines, antiarythmiques) à vérifier. Dose réduite à 150 mg/100 mg si DFG entre 30 et 60, contre-indiqué si DFG < 30.', src: H },
  ]);
  rx('mononucleose', [
    { when: function (c) { return c.adult; }, label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur ou fièvre', text: '1 g jusqu\'à 3 fois par jour si douleur ou fièvre', note: 'Traitement symptomatique. Pas d\'amoxicilline, pas de corticoïde systématique.', src: H },
  ]);
  rx('pericardite', [
    { when: function (c) { return c.adult && !c.takes('colchicine'); }, label: 'Colchicine 0,5 mg', sub: 'colchicine', strength: '0,5 mg', posoInput: '1 x 2/j pendant 3 mois', text: '1 comprimé matin et soir pendant 3 mois (1 comprimé par jour si poids < 70 kg)', note: 'Péricardite aiguë idiopathique, associée à un AINS. Contre-indiquée en cas d\'insuffisance rénale sévère ou d\'association aux macrolides.', src: H },
    { when: function (c) { return c.adult && !noAins(c); }, label: 'Ibuprofène 600 mg', sub: 'ibuprofène', strength: '600 mg', posoInput: '1 x 3/j pendant 14 jours', text: '1 comprimé trois fois par jour pendant les repas, 1 à 2 semaines puis dégression', note: 'Anti-inflammatoire de première ligne dans la péricardite aiguë, avec protection gastrique si besoin.', src: H },
  ]);
  rx('spondylarthrite', [
    { when: function (c) { return c.adult && !noAins(c); }, label: 'Naproxène 500 mg', sub: 'naproxène', strength: '500 mg', posoInput: '1 x 2/j pendant 14 jours', text: '1 comprimé matin et soir pendant les repas, à la dose efficace la plus faible possible', note: 'AINS en première intention à pleine dose pendant 2 à 4 semaines, à poursuivre en continu si efficace. Avis rhumatologique pour la suite du traitement.', src: H },
  ]);
  rx('fibromyalgie', [
    { when: function (c) { return c.adult && !c.takes('antidepresseur-autre') && !c.takes('isrs'); }, label: 'Amitriptyline 10 mg', sub: 'amitriptyline', strength: '10 mg', posoInput: '1 x 1/j le soir', text: '1 comprimé le soir, à augmenter si besoin jusqu\'à 25 à 50 mg', note: 'Usage hors AMM, faible dose. Effets anticholinergiques, prudence après 65 ans et en cas de glaucome, d\'adénome prostatique ou de cardiopathie.', src: H },
  ]);
  rx('meniere', [
    { when: function (c) { return c.adult; }, label: 'Bétahistine 24 mg', sub: 'bétahistine', strength: '24 mg', posoInput: '1 x 2/j pendant 3 mois', text: '1 comprimé matin et soir pendant les repas', note: 'Maladie de Ménière : traitement de fond. Régime pauvre en sel. Avis ORL.', src: H },
  ]);
  rx('prolapsus', [
    { when: function (c) { return c.female && c.menopause; }, label: 'Estriol 0,5 mg ovule', sub: 'estriol', strength: '0,5 mg', posoInput: '1 ovule par jour pendant 3 semaines puis 2 par semaine', text: '1 ovule par jour le soir pendant 3 semaines puis 2 ovules par semaine', note: 'Œstrogènes locaux en préparation d\'un pessaire ou en cas d\'atrophie vaginale.', src: H },
  ]);
  rx('incontinence-femme', [
    { when: function (c) { return c.female && c.menopause; }, label: 'Estriol 0,5 mg ovule', sub: 'estriol', strength: '0,5 mg', posoInput: '1 ovule par jour pendant 3 semaines puis 2 par semaine', text: '1 ovule par jour le soir pendant 3 semaines puis 2 ovules par semaine', note: 'Œstrogènes locaux en cas d\'atrophie vaginale associée à l\'incontinence urinaire.', src: H },
  ]);
  rx('hirsutisme', [
    { when: function (c) { return c.female && c.childbearing && !c.has('thrombose') && !c.smoker && !c.has('migraine'); }, label: 'Éthinylestradiol 30 µg / lévonorgestrel 150 µg', sub: 'lévonorgestrel', strength: '30 µg/150 µg', posoInput: '1 x 1/j 21 jours sur 28', text: '1 comprimé par jour pendant 21 jours, arrêt 7 jours', note: 'Contraception œstroprogestative de 2e génération pour améliorer le cycle et l\'hirsutisme. Vérifier les contre-indications thromboemboliques et cardiovasculaires.', src: H },
  ]);
  rx('sopk', [
    { when: function (c) { return c.female && c.childbearing && !c.has('thrombose') && !c.smoker && !c.has('migraine'); }, label: 'Éthinylestradiol 30 µg / lévonorgestrel 150 µg', sub: 'lévonorgestrel', strength: '30 µg/150 µg', posoInput: '1 x 1/j 21 jours sur 28', text: '1 comprimé par jour pendant 21 jours, arrêt 7 jours', note: 'Régulation du cycle et de l\'hyperandrogénie en l\'absence de désir de grossesse. Vérifier les contre-indications.', src: H },
    { when: function (c) { return c.female && c.adult && !c.takes('metformine') && (c.has('prediabete') || c.has('dt2') || (c.bmi && c.bmi >= 30)) && !(c.egfr && c.egfr.value < 45); }, label: 'Metformine 500 mg', sub: 'metformine', strength: '500 mg', posoInput: '1 x 2/j pendant les repas', text: '1 comprimé matin et soir pendant les repas, à augmenter progressivement', note: 'Insulinorésistance ou prédiabète associés au syndrome des ovaires polykystiques. Usage hors AMM selon les situations.', src: H },
  ]);
  rx('rau', [
    { when: function (c) { return c.female && c.childbearing && !c.has('thrombose') && !c.has('cancer-sein'); }, label: 'Nomégestrol 5 mg', sub: 'nomégestrol', strength: '5 mg', posoInput: '1 x 1/j du 15e au 25e jour du cycle', text: '1 comprimé par jour du 15e au 25e jour du cycle pendant 3 mois', note: 'Saignements utérins anormaux sans cause organique, après échographie. Contre-indiqué en cas de méningiome.', src: H },
  ]);
  rx('amenorrhee', [
    { when: function (c) { return c.female && c.childbearing; }, label: 'Test de grossesse (βHCG) avant toute prescription hormonale', kind: 'free', text: 'À effectuer en premier', note: 'Une prescription hormonale est possible après élimination de la grossesse et selon l\'étiologie.', src: H },
  ]);
  rx('canal-lombaire-etroit', [
    { when: function (c) { return c.adult; }, label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', note: 'Antalgique de première intention. Rééducation et infiltration épidurale selon l\'avis spécialisé.', src: H },
  ]);
  rx('chondrocalcinose', [
    { when: function (c) { return c.adult && !c.takes('colchicine') && !(c.egfr && c.egfr.value < 30); }, label: 'Colchicine 0,5 mg', sub: 'colchicine', strength: '0,5 mg', posoInput: '1 x 3/j pendant 5 jours', text: '1 comprimé trois fois par jour pendant 5 jours pour l\'accès aigu, puis 1 comprimé par jour en prévention', note: 'Accès aigu de chondrocalcinose articulaire. Dose réduite en cas d\'insuffisance rénale. Éviter l\'association aux macrolides et aux inhibiteurs de CYP3A4.', src: H },
  ]);
  ord('meningite', function () { return { lettre: [o('SAMU 15 : transfert en réanimation', H, { urgency: 'urgent', note: 'Suspicion de méningite ou de purpura fulminans.' })], avoid: [{ text: 'Ne pas retarder l\'antibiotique pour réaliser une ponction lombaire ou un scanner.', source: H }] }; });
  ord('pneumothorax', function () { return { imagerie: [o('Radiographie thoracique de face en inspiration', H)], lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Dyspnée, douleur thoracique brutale, décollement important.' })] }; });
  ord('cholecystite', function () { return { lettre: [o('Urgences chirurgicales digestives', H, { urgency: 'urgent' })] }; });
  rx('cholecystite', [
    { when: function (c) { return c.adult; }, label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur, en attendant l\'avis chirurgical', note: 'Colique hépatique simple : antispasmodique et antalgique, échographie. Cholécystite aiguë : urgences.', src: H },
  ]);
  ord('allergie-penicilline', function () { return { lettre: [o('Allergologie : tests cutanés et test de provocation', H, { note: 'Confirmer ou lever l\'étiquette d\'allergie à la pénicilline.' })], avoid: [{ text: 'Éviter les bêtalactamines en cas d\'allergie documentée jusqu\'à l\'avis allergologique.', source: H }] }; });

  /* ---------- Soins de santé, droits, prévention ---------- */
  ord('arret-travail', function () { return { avoid: [{ text: 'Durée de l\'arrêt adaptée à la pathologie ; reprise à temps partiel thérapeutique à envisager.', source: H }] }; });
  ord('certificat-sport', function () { return { imagerie: [o('Électrocardiogramme de repos', H, { note: 'Selon l\'âge, le sport et le questionnaire de santé.' })] }; });
  ord('apports-calcium', function () { return { avoid: [{ text: 'Privilégier les apports alimentaires (produits laitiers) avant toute supplémentation en calcium.', source: H }] }; });
  ord('hsh', function () { return { bio: [o('Sérologies VIH, syphilis, hépatites A, B et C', H), o('PCR Chlamydia et gonocoque sur trois sites (urine, anal, pharyngé)', H)], lettre: [o('CeGIDD : PrEP et vaccinations (hépatite A et B, HPV, mpox)', H)] }; });
  ord('saturnisme', function () { return { bio: [o('Plombémie', H)], lettre: [o('Centre antipoison ou PMI', H)] }; });
  ord('hantavirus', function () { return { bio: [o('NFS, créatininémie, sérologie hantavirus', H)], lettre: [o('Infectiologie', H)] }; });
  ord('epreuve-effort', function () { return { imagerie: [o('Épreuve d\'effort ou scintigraphie myocardique', H)], lettre: [o('Cardiologie', H)] }; });
  ord('ecg', function () { return { imagerie: [o('Électrocardiogramme de repos 12 dérivations', H)] }; });
  ord('eps', function () { return { bio: [o('Examen parasitologique des selles', H, { note: 'Trois prélèvements à quelques jours d\'intervalle, après un voyage en zone tropicale.' })] }; });

  return C;
});
