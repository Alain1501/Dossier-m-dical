/*
 * Formulations courantes du patient ou du médecin pressé, rapprochées des termes médicaux reconnus par les fiches.
 * Les termes sont AJOUTÉS au motif saisi (le texte d'origine reste), pour déclencher les fiches adaptées.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.addColloquial || C._colloq) return C;
  C._colloq = true;
  C.addColloquial([
    [/mal a la tete|mal de crane|tete qui (tape|cogne|martele)|tete lourde/, 'cephalee'],
    [/\bvomis|vomit|vomissements?|rend tout|envie de vomir|nausees?/, 'vomissements nausees'],
    [/mal (en|a) (uriner|urinant)|mal en pipi|mal quand (je|il|elle) urine|brule en urinant|brule quand|pipi (brule|douloureux)/, 'brulures mictionnelles dysurie'],
    [/\bsaigne|saignement|du sang/, 'saignement'],
    [/une boule|boule (dans|sur|sous)|grosseur|bosse|masse palpable|nodule/, 'masse nodule grosseur'],
    [/(pris|prends|prend|grossi|grossir) .*(poids|kilos?)|prise de poids|(pris|grossi) .*kilos?/, 'prise de poids surpoids'],
    [/(perdu|perds|perd|maigri|maigrir) .*(poids|kilos?)|perte de poids|(perdu|maigri) .*kilos?/, 'amaigrissement perte de poids'],
    [/mal (a|dans) la poitrine|poitrine (serree|douloureuse)|oppression thoracique|serrement|douleur dans la poitrine/, 'douleur thoracique'],
    [/fourmis|fourmillements?|picotements?|engourdi/, 'paresthesies fourmillements engourdissement'],
    [/plus de regles|regles absentes|regles ont disparu|pas de regles|retard de regles|regles en retard/, 'amenorrhee retard de regles'],
    [/pertes? (vaginales?|blanches?|jaunes?|verdatres?|malodorantes?)|des pertes/, 'pertes vaginales leucorrhees'],
    [/douleurs? (aux|pendant les|des) regles|regles douloureuses|crampes de regles/, 'dysmenorrhee regles douloureuses'],
    [/mal aux seins|seins douloureux|douleur(s)? (au|du|dans le) sein/, 'mastodynie douleur mammaire'],
    [/(mon|ma|son) (enfant|fils|fille|bebe|ado|adolescent|adolescente) .*tousse/, 'toux enfant'],
    [/(mon|ma|son) (enfant|fils|fille|bebe|ado|adolescent|adolescente) .*vomi/, 'vomissements enfant'],
    [/(mon|ma|son) (ado|adolescent|adolescente|fils|fille) .*(triste|deprime|ne va pas bien|mal dans sa peau|isole)/, 'tristesse humeur depression adolescent'],
    [/(plus d |pas d |perte d |manque d |peu d )appetit|mange (plus|pas|moins)|ne mange plus|n a plus faim/, 'perte d appetit denutrition'],
    [/n arrive plus a (travailler|me concentrer|dormir|me lever)|epuise|epuisement|surmene|surmenage|craque|plus la force|burn.?out/, 'burn-out epuisement fatigue'],
    [/fume trop|fume beaucoup|veux arreter de fumer|arret du tabac|dependance a la cigarette/, 'tabac arret du tabac'],
    [/boit trop|bois trop|trop d alcool|consommation d alcool|alcoolisation/, 'alcool alcoolisme'],
    [/faire un bilan|bilan complet|bilan general|check.?up|controle general/, 'bilan de sante bilan annuel prevention'],
    [/(viens|venu|venue) .*(resultats?)|(pour|mes) resultats/, 'resultats d examen'],
    [/(viens|venu|venue) .*certificat|(besoin|demande) d un certificat|certificat pour/, 'certificat'],
    [/(viens|venu|venue) .*(renouveler|renouvellement)|renouveler (mon|son|le|l) traitement|plus de medicaments|ordonnance expiree/, 'renouvellement ordonnance'],
    [/(viens|venu|venue) .*(vaccin|piqure)|mon vaccin|mes vaccins|rappel de vaccin/, 'vaccination rappel'],
    [/arret maladie|arret de travail|(viens|venu|venue) .*arret/, 'arret de travail'],
    [/conseils? (de )?voyage|part en voyage|vais voyager|partir (en|a l etranger)|voyage a l etranger|depart en/, 'voyage vaccination paludisme'],
    [/(viens|venu|venue) .*suivi|consultation de suivi|visite de suivi|controle de suivi/, 'suivi'],
    [/\bmal partout|mal de partout|douleurs partout|courbatures/, 'douleurs diffuses myalgies'],
    [/\bje tousse|tousse depuis|il tousse|elle tousse|toux depuis/, 'toux'],
    [/mal a respirer|du mal a respirer|souffle court|manque d air|respire mal|respiration difficile|essoufle/, 'dyspnee essoufflement'],
    [/(mon|ma|son) (fils|fille|enfant|bebe|garcon) .*(fievre|chaud)/, 'fievre enfant'],
    [/boutons?|plaques? rouges?|rougeurs?|eruption/, 'eruption cutanee'],
    [/arrive pas a dormir|dors pas|dort pas|mal dormi|reveils? nocturnes?|endors pas/, 'insomnie sommeil'],
    [/me sens triste|moral bas|envie de pleurer|deprime|plus envie de rien|plus de gout a rien|pleure tout le temps/, 'tristesse humeur depression'],
    [/mal aux yeux|yeux qui piquent|yeux qui brulent|oeil douloureux|yeux douloureux/, 'oeil douleur oculaire conjonctivite'],
    [/mal au cou|nuque (raide|douloureuse|bloquee)|cou bloque/, 'cervicalgie torticolis'],
    [/mal aux (pieds|orteils)|douleur (du|au) pied|pied douloureux/, 'douleur du pied talalgie'],
    [/mal aux (mains|doigts|poignets?)|douleur (de la|de) main|main douloureuse/, 'douleur de la main poignet'],
    [/mal aux (jambes|mollets|cuisses)|jambe douloureuse|douleur (de la|a la) jambe/, 'douleur de jambe jambes lourdes'],
    [/\b(j ai |je suis |il est |elle est )?(chute|tombe|tombee|tombe par terre)\b/, 'chute'],
    [/^(j ai |une |des )*allergies?$|reaction allergique|reaction cutanee/, 'allergie urticaire'],
    [/pieds gonfles|chevilles gonflees|jambes gonflees|jambes qui gonflent|gonflement des pieds/, 'oedeme des membres inferieurs'],
    [/urines? (foncees?|brunes?|sombres?|coca)|pipi fonce/, 'urines foncees ictere hematurie'],
    [/selles? (noires?|goudron)|caca noir/, 'melena rectorragie hemorragie digestive'],
    [/aerophagie|flatulences?|gaz|ballonn?ements?|ventre gonfle/, 'ballonnements troubles digestifs'],
    [/ongles? (cassants?|mous|fragiles)/, 'ongles'],
    [/\bsueurs?\b|transpire (beaucoup|trop)|transpiration excessive/, 'hyperhidrose sueurs'],
    [/frilosite|toujours froid|froid tout le temps/, 'frilosite hypothyroidie fatigue'],
    [/bruxisme|grince des dents|grincement des dents|serre les dents/, 'bruxisme douleur de la machoire'],
    [/\btics?\b|mouvements involontaires|clignements/, 'tics trouble neurologique'],
    [/begaie|begaiement/, 'begaiement retard de langage'],
    [/enuresie|pipi au lit|fait pipi la nuit|enuresie nocturne/, 'enuresie'],
    [/encoprese|fait caca dans (sa|la) culotte|selles dans la culotte/, 'encoprese constipation enfant'],
    [/coliques?|pleure (beaucoup|tout le temps|le soir)|bebe qui pleure/, 'coliques pleurs du nourrisson'],
    [/allergie (au )?lait|aplv|intolerance (au )?(lait|lactose)/, 'allergie aux proteines de lait de vache intolerance lactose'],
    [/psa (eleve|augmente|haut)|antigene prostatique/, 'psa prostate'],
    [/crp (elevee|augmentee|haute)|syndrome inflammatoire/, 'syndrome inflammatoire crp'],
    [/calcium (eleve|haut)|hypercalcemie/, 'hypercalcemie'],
    [/leucocytes (eleves?|hauts?)|hyperleucocytose|globules blancs (eleves?|hauts?)/, 'hyperleucocytose'],
    [/plaquettes (basses?|diminuees)|thrombopenie|thrombocytopenie/, 'thrombopenie'],
  ]);
  return C;
});
