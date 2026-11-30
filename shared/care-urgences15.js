/*
 * Urgences vitales : situations qui ne se gèrent PAS au cabinet et demandent l'appel du 15 (SAMU).
 * Chaque situation donne : pourquoi, quoi faire en attendant les secours, quoi dire au régulateur.
 * Les points issus de la bibliothèque RecoMédicales portent un lien vers la fiche ; les autres sont marqués
 * « hors fiche, à valider » (conduite usuelle des urgences préhospitalières).
 * level 'now' : appeler le 15 immédiatement. level 'if' : appeler le 15 si l'un des critères listés est présent.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.addUrgence || C._urg15) return C;
  C._urg15 = true;
  const R = 'recommandations/';
  const HF = 'hors fiche, à valider';

  /* Retire les formulations négatives (« sans fièvre », « pas de douleur ») avant de chercher les mots d'alarme. */
  function positive(txt) {
    return String(txt || '').replace(/\b(sans|pas de|pas d|absence de|aucune?|ni|plus de|nie)\s+[a-z']+(\s+[a-z']+)?/g, ' ');
  }

  const CALL = 'Appeler le 15 (SAMU) immédiatement, ne pas faire partir le patient seul aux urgences. Rester auprès de lui, noter l\'heure.';

  /* Situations déclenchées par le motif. re : expressions sur le motif normalisé (sans accents, minuscules). */
  const LIST = [
    { id: 'acr', label: 'Arrêt cardiaque, inconscience, coma', re: [/arret cardi/, /arret respiratoire/, /ne respire (plus|pas)/, /\binconscient/, /perte de connaissance prolongee/, /\bcoma\b/, /mort subite/, /ne repond plus/, /ne reagit plus/, /\bmalaise grave\b/],
      title: 'Inconscience ou arrêt cardiaque : appeler le 15 et commencer la réanimation',
      why: 'Urgence vitale absolue. Aucune prise en charge possible au cabinet sans équipe de réanimation.',
      actions: ['Appeler le 15 (ou faire appeler) et demander le défibrillateur.', 'Si pas de respiration normale : massage cardiaque externe (100 à 120 par minute) et défibrillateur dès qu\'il est là.', 'Si il respire et ne répond pas : position latérale de sécurité, surveiller la respiration.', 'Glycémie capillaire dès que possible.'] },
    { id: 'detresse-resp', label: 'Détresse respiratoire aiguë', re: [/detresse respiratoire/, /\betouff/, /ne (peut|arrive) plus (a )?(parler|respirer)/, /\btirage\b/, /\bcyanose\b/, /asthme (aigu )?grave/, /crise d asthme (severe|grave)/, /oedeme aigu (du poumon|pulmonaire)/, /\boap\b/, /noyade/, /corps etranger (des )?voies aerienne/, /fausse route (avec )?(asphyxie|etouff)/, /orthopnee (majeure|severe)/, /dyspnee (de repos )?(intense|severe|brutale)/, /impossible de respirer/],
      title: 'Détresse respiratoire : appeler le 15',
      why: 'Risque d\'arrêt respiratoire. Prise en charge médicalisée nécessaire.',
      actions: ['Appeler le 15.', 'Position assise ou demi-assise, rassurer, desserrer les vêtements.', 'Oxygène au masque haute concentration si disponible, saturation en continu.', 'Asthme : bronchodilatateur en nébulisation ou chambre d\'inhalation en attendant les secours.', 'Corps étranger : manœuvres de désobstruction (claques dans le dos, Heimlich) si obstruction complète.'] },
    { id: 'anaphylaxie', label: 'Anaphylaxie, choc allergique', re: [/anaphyla/, /choc allergique/, /oedeme de (la )?glotte/, /oedeme de quincke (avec|et) (dyspnee|difficulte|malaise)/, /gonflement (de la )?(langue|gorge|levres) (avec|et)/, /piqure (de )?(guepe|abeille|frelon).*(malaise|dyspnee|gonfl)/, /allergie (grave|severe)/, /urticaire.*(dyspnee|malaise|hypotension)/],
      title: 'Anaphylaxie : adrénaline immédiate puis appel du 15',
      why: 'Choc ou atteinte respiratoire possible en quelques minutes. L\'adrénaline intramusculaire est le seul traitement efficace.',
      actions: ['Adrénaline intramusculaire face antéro-latérale de la cuisse : adulte 0,3 à 0,5 mg, enfant 0,01 mg/kg (stylo auto-injecteur 0,15 mg si moins de 30 kg, 0,3 mg au-delà). Répéter à 5 à 15 minutes si besoin (dose usuelle, hors fiche, à valider).', 'Appeler le 15.', 'Allonger, jambes surélevées (assis si dyspnée), oxygène si disponible.', 'Supprimer l\'allergène si possible. Surveillance au moins 6 heures à l\'hôpital, même si amélioration.'] },
    { id: 'avc', label: 'Suspicion d\'AVC', re: [/\bavc\b/, /accident vasculaire cerebral/, /deficit neurologique/, /hemiplegie/, /hemiparesie/, /paralysie (d un cote|brutale|du bras|de la jambe|faciale brutale)/, /(bouche|visage) de travers/, /trouble (brutal )?de la (parole|vision)/, /aphasie/, /dysarthrie/, /perte de (la )?vision brutale/, /faiblesse (brutale )?(d un|du) (bras|membre|cote)/, /engourdissement brutal/, /\bait\b/, /ischemie cerebrale/, /paralysie faciale/, /vertige (brutal )?(avec|et) (deficit|trouble de la parole|diplopie)/],
      title: 'Suspicion d\'AVC : appeler le 15 et noter l\'heure de début',
      why: 'La fenêtre de reperfusion (thrombolyse, thrombectomie) se compte en heures. Fiche : « Appeler le 15 en urgence vitale devant tout déficit indolore du visage, du bras ou de la parole et noter l\'heure. »',
      actions: ['Appeler le 15 et préciser l\'heure de début (ou l\'heure à laquelle le patient allait bien pour la dernière fois).', 'Constantes, glycémie capillaire, ECG si disponible, sans retarder l\'appel.', 'Ne rien donner par la bouche. Ne pas abaisser la pression artérielle. Pas d\'aspirine avant l\'imagerie.', 'Noter les traitements anticoagulants et les contre-indications connues à la thrombolyse.'],
      lib: R + 'accident-vasculaire-cerebral', libLabel: 'Fiche AVC', source: 'fiche' },
    { id: 'cephalee-brutale', label: 'Céphalée en coup de tonnerre', re: [/cephalee (en )?coup de tonnerre/, /cephalee (brutale|explosive|foudroyante|maximale d emblee)/, /pire (mal de tete|cephalee) de (ma|sa) vie/, /mal de tete (brutal|explosif|atroce)/, /hemorragie meningee/, /\bhsa\b/],
      title: 'Céphalée brutale et intense : suspicion d\'hémorragie méningée, appeler le 15',
      why: 'Hémorragie sous-arachnoïdienne à éliminer en urgence par scanner cérébral, risque de récidive hémorragique précoce.',
      actions: ['Appeler le 15.', 'Repos strict, position demi-assise, pas d\'anticoagulant ni d\'antiagrégant.', 'Constantes, score de Glasgow, signes neurologiques focaux, raideur de nuque.'] },
    { id: 'sca', label: 'Syndrome coronarien aigu', re: [/infarctus/, /\bsca\b/, /syndrome coronarien/, /douleur thoracique (constrictive|en etau|en barre|serrement|typique|irradiant)/, /oppression thoracique/, /constriction thoracique/, /\bangor\b.*(repos|instable|prolonge)/, /douleur (retrosternale|dans la poitrine) (intense|prolongee)?/, /serrement dans la poitrine/, /douleur (du bras|de la machoire) (gauche )?(avec|et) (sueurs|essoufflement|oppression)/],
      title: 'Suspicion de syndrome coronarien aigu : appeler le 15 sans attendre',
      why: 'Chaque minute compte (rythme, reperfusion). Le patient ne doit pas se rendre seul aux urgences.',
      actions: ['Appeler le 15 sans retarder l\'appel pour l\'examen.', 'Repos strict, position demi-assise, voie veineuse si possible.', 'ECG 12 dérivations si disponible, transmis au SAMU, à répéter en attendant (hors fiche, à valider).', 'Aspirine 150 à 300 mg per os sauf allergie ou saignement actif, selon la régulation. Pas d\'anti-inflammatoire (hors fiche, à valider).', 'Défibrillateur à proximité, surveiller le rythme.'],
      lib: R + 'syndrome-coronarien-aigu', libLabel: 'Fiche syndrome coronarien aigu', source: 'fiche' },
    { id: 'dissection', label: 'Douleur déchirante, dissection ou rupture d\'anévrysme', re: [/douleur (dechirante|transfixiante dorsale|intercapsulo)/, /dissection (aortique|de l aorte)/, /rupture d anevrysme/, /anevrysme (de l aorte )?(rompu|fissure)/, /douleur (abdominale|lombaire) brutale.*(malaise|hypotension|syncope|pulsatile)/],
      title: 'Douleur déchirante ou suspicion de rupture aortique : appeler le 15',
      why: 'Mortalité très élevée sans prise en charge chirurgicale immédiate.',
      actions: ['Appeler le 15.', 'Allonger, constantes aux deux bras, ne pas abaisser brutalement la tension.', 'Pas d\'anticoagulant ni d\'antiagrégant.'], lib: R + 'anevrysme-aorte-abdominale', libLabel: 'Fiche anévrysme de l\'aorte abdominale', source: 'fiche' },
    { id: 'ep', label: 'Embolie pulmonaire grave', re: [/embolie pulmonaire (grave|massive|avec (malaise|syncope|hypotension))/, /dyspnee brutale (avec|et) (douleur thoracique|malaise|syncope)/, /hemoptysie (abondante|massive|de grande abondance)/, /syncope (avec|et) dyspnee/, /douleur thoracique (avec|et) (dyspnee brutale|mollet)/],
      title: 'Dyspnée brutale avec malaise : suspicion d\'embolie pulmonaire grave, appeler le 15',
      why: 'Risque de choc obstructif. Prise en charge hospitalière en urgence.',
      actions: ['Appeler le 15.', 'Position demi-assise, oxygène si disponible, constantes en continu.', 'Signes de thrombose veineuse, antécédents, anticoagulant en cours : le dire au régulateur.'], lib: R + 'embolie-pulmonaire', libLabel: 'Fiche embolie pulmonaire', source: 'fiche' },
    { id: 'pneumothorax', label: 'Pneumothorax suffocant', re: [/pneumothorax (suffocant|sous tension)/, /douleur laterothoracique brutale (avec|et) dyspnee/, /douleur thoracique brutale (avec|et) dyspnee (intense|severe)/],
      title: 'Pneumothorax mal toléré : appeler le 15', why: 'Risque de décompensation respiratoire et hémodynamique.', actions: ['Appeler le 15.', 'Position demi-assise, oxygène si disponible.', 'Exsufflation à l\'aiguille uniquement si pneumothorax suffocant et geste maîtrisé (hors fiche, à valider).'], lib: R + 'pneumothorax', libLabel: 'Fiche pneumothorax', source: 'fiche' },
    { id: 'meningite', label: 'Purpura fébrile, méningite, sepsis grave', re: [/purpura/, /meningite/, /meningocoque/, /raideur (de la )?nuque.*(fievre|cephalee)/, /(fievre|cephalee).*raideur (de la )?nuque/, /\bsepsis\b/, /choc septique/, /marbrures/, /(fievre|febrile).*(confusion|somnolence|trouble de conscience)/, /(confusion|trouble de conscience).*(fievre|febrile)/, /fievre.*(purpura|taches (rouges|violacees))/],
      title: 'Purpura fébrile, méningite ou sepsis grave : appeler le 15, antibiotique immédiat',
      why: 'Fiche : appel du SAMU immédiat dès la suspicion de méningite. Purpura fulminans : ceftriaxone immédiate IV ou, à défaut, IM (DGS 2018).',
      actions: ['Appeler le 15.', 'Purpura fulminans (purpura extensif et fièvre) : ceftriaxone 1 g IV ou IM chez l\'adulte, 50 mg/kg (maximum 1 g) chez l\'enfant, sans attendre le transfert.', 'Allonger, constantes, oxygène si disponible, voie veineuse, remplissage selon la tension.', 'Noter l\'heure du début des signes et l\'extension du purpura (marquer les bords au stylo).'],
      lib: R + 'meningite', libLabel: 'Fiche méningite', source: 'fiche' },
    { id: 'convulsion', label: 'Convulsion, état de mal épileptique', re: [/convulsion/, /crise (convulsive|comitiale|d epilepsie|tonico)/, /etat de mal/, /crise epileptique/, /eclampsie/],
      title: 'Convulsion : appeler le 15 si en cours, prolongée, première crise, grossesse ou nourrisson',
      why: 'Une crise de plus de 5 minutes ou qui se répète sans reprise de conscience est un état de mal épileptique. Une première crise, une crise chez la femme enceinte ou le nourrisson nécessite une évaluation hospitalière.',
      actions: ['Appeler le 15 si la crise dure plus de 5 minutes, se répète, ou chez la femme enceinte, le nourrisson, ou en cas de première crise.', 'Protéger de la chute, ne rien mettre dans la bouche, position latérale de sécurité après la crise.', 'Glycémie capillaire. Benzodiazépine selon la régulation : clonazépam IV 1 mg ou diazépam rectal chez l\'enfant (doses usuelles, hors fiche, à valider).', 'Noter la durée et la description de la crise.'] },
    { id: 'hypoglycemie', label: 'Hypoglycémie sévère', re: [/hypoglycemie (severe|avec (coma|inconscience|confusion|trouble de conscience))/, /coma hypoglycemique/, /malaise hypoglycemique/],
      title: 'Hypoglycémie avec trouble de conscience : resucrer puis appeler le 15',
      why: 'Fiche : 15 à 20 g de glucose toutes les 15 minutes si conscient, glucagon en cas de trouble de conscience.',
      actions: ['Glycémie capillaire immédiate.', 'Conscient : 15 à 20 g de glucose par voie orale, à répéter toutes les 15 minutes jusqu\'à glycémie supérieure à 0,7 g/L.', 'Trouble de conscience : glucagon (nasal 3 mg, ou 1 mg IM ou SC), pas de resucrage par la bouche. Appeler le 15.', 'Rechercher la cause (insuline, sulfamide, repas sauté, alcool).'], lib: R + 'hypoglycemie-diabetique', libLabel: 'Fiche hypoglycémie', source: 'fiche' },
    { id: 'trouble-conscience', label: 'Trouble de conscience, confusion brutale', re: [/trouble (aigu )?de (la )?conscience/, /confusion (brutale|aigue|soudaine)/, /somnolence (anormale|inhabituelle|profonde)/, /obnubil/, /desorientation (brutale|aigue)/, /delirium/],
      title: 'Trouble de conscience ou confusion brutale : appeler le 15',
      why: 'Cause grave à éliminer en urgence (AVC, hypoglycémie, infection du système nerveux, intoxication, hypoxie, trouble métabolique).',
      actions: ['Glycémie capillaire, constantes, saturation, température, score de Glasgow.', 'Appeler le 15 si la cause n\'est pas immédiatement corrigée.', 'Position latérale de sécurité si la conscience baisse. Ne rien donner par la bouche.'] },
    { id: 'intoxication', label: 'Intoxication, ingestion, surdosage', re: [/intoxication/, /surdosage/, /\boverdose/, /ingestion (de )?(produit|medicament|caustique|pile|plusieurs|massive)/, /monoxyde de carbone/, /\bco\b (intox|dans)/, /avale (des|un|une|plusieurs)/, /ingestion pile/, /produit menager avale/],
      title: 'Intoxication ou ingestion : appeler le 15 ou le centre antipoison',
      why: 'La gravité dépend du produit, de la dose et du délai. Ne pas attendre les symptômes.',
      actions: ['Appeler le 15 (le centre antipoison peut être contacté par le régulateur).', 'Préciser le produit, la quantité, l\'heure, le poids du patient, apporter les boîtes.', 'Ne pas faire vomir, ne rien donner à boire sauf avis médical.', 'Pile bouton ingérée ou caustique : urgence immédiate, endoscopie.', 'Monoxyde de carbone : soustraire de l\'exposition, oxygène à haut débit.'], lib: R + 'ingestion-pile-bouton', libLabel: 'Fiche ingestion de pile bouton', source: 'fiche' },
    { id: 'suicide', label: 'Tentative de suicide, risque suicidaire imminent', re: [/tentative de suicide/, /\bts\b/, /pendaison/, /defenestration/, /phlebotomie/, /scarification (grave|profonde)/, /passage a l acte (suicid)?/, /scenario suicidaire/, /projet suicidaire/, /idees? suicidaires? (avec )?(scenario|plan|moyens|imminent|ce soir)/],
      title: 'Tentative de suicide ou risque suicidaire imminent : ne pas laisser seul, appeler le 15',
      why: 'Urgence psychiatrique et somatique. Le patient ne doit pas rester seul ni repartir seul.',
      actions: ['Ne pas laisser le patient seul. Sécuriser l\'environnement, éloigner les moyens.', 'Appeler le 15 (ou le 3114, numéro national de prévention du suicide, pour un avis).', 'Rechercher une ingestion médicamenteuse, une plaie, une intoxication associée.', 'Prévenir un proche si le patient l\'accepte. Hospitalisation sous contrainte à envisager selon l\'état.'], source: HF },
    { id: 'hemorragie', label: 'Hémorragie abondante', re: [/hemorragie (abondante|massive|incoercible|digestive|du post partum|de la delivrance|cataclysmique)/, /hematemese/, /vomit (du )?sang/, /melena/, /rectorragie (abondante|massive)/, /saignement (abondant|massif|incoercible)/, /saigne (beaucoup|abondamment)/, /metrorragie (abondante|enceinte|grossesse)/, /epistaxis (abondant|incoercible|massive)/, /hemoptysie/],
      title: 'Hémorragie abondante : appeler le 15',
      why: 'Risque de choc hémorragique. Un traitement anticoagulant ou antiagrégant aggrave le risque.',
      actions: ['Appeler le 15.', 'Compression directe d\'une plaie saignante, garrot si hémorragie d\'un membre non contrôlée.', 'Allonger, jambes surélevées, oxygène, voie veineuse, constantes.', 'Noter les anticoagulants et antiagrégants du patient.'] },
    { id: 'grossesse-urgence', label: 'Urgence de la grossesse ou de l\'accouchement', re: [/accouchement (imminent|en cours)/, /envie de pousser/, /perte des eaux/, /rupture (de la poche|des membranes)/, /douleur abdominale (aigue )?(enceinte|grossesse|retard de regles)/, /grossesse extra uterine/, /\bgeu\b/, /pre eclampsie (severe|grave)/, /maux de tete.*(enceinte|grossesse).*(vision|oedeme|tension)/, /enceinte.*(saignement|hemorragie|convulsion)/, /grossesse.*(metrorragie|saignement abondant)/],
      title: 'Urgence de grossesse ou accouchement : appeler le 15',
      why: 'Risque vital pour la mère et l\'enfant (grossesse extra-utérine rompue, hématome rétroplacentaire, éclampsie, accouchement hors maternité).',
      actions: ['Appeler le 15.', 'Allonger sur le côté gauche, constantes, voie veineuse.', 'Accouchement imminent : préparer le matériel, ne pas retenir l\'enfant, clamper et couper le cordon après la naissance, réchauffer le nouveau-né.', 'Douleur pelvienne avec test de grossesse positif ou retard de règles : suspecter une grossesse extra-utérine.'], lib: R + 'grossesse-extra-uterine', libLabel: 'Fiche grossesse extra-utérine', source: 'fiche' },
    { id: 'trauma-grave', label: 'Traumatisme grave', re: [/polytrauma/, /accident de (la )?voie publique/, /\bavp\b/, /chute de (grande )?hauteur/, /plaie (par arme|thoracique|abdominale|penetrante)/, /arme (a feu|blanche)/, /amputation/, /ecrasement/, /traumatisme cranien (avec )?(perte de connaissance|vomissements repetes|somnolence|confusion|convulsion)/, /traumatisme (du )?rachis (avec )?(deficit|paralysie)/, /fracture ouverte/, /brulure (etendue|grave|profonde|visage|voies aeriennes)/, /electrisation/, /electrocution/, /pendaison/],
      title: 'Traumatisme grave : appeler le 15',
      why: 'Prise en charge médicalisée et transport vers un centre adapté.',
      actions: ['Appeler le 15.', 'Ne pas mobiliser en cas de suspicion de lésion du rachis. Contrôler les hémorragies.', 'Brûlure : refroidir à l\'eau tiède 15 à 20 minutes, retirer bijoux, ne pas retirer les vêtements collés.', 'Plaie pénétrante : ne pas retirer l\'objet, pansement stérile.'], source: HF },
    { id: 'abdo-chir', label: 'Urgence abdominale ou urologique chirurgicale', re: [/ventre de bois/, /peritonite/, /occlusion (intestinale|aigue)/, /douleur abdominale (aigue )?(intense|brutale|atroce|avec defense|avec contracture)/, /torsion (du )?testicul/, /douleur testiculaire brutale/, /bourse (douloureuse|aigue) brutale/, /priapisme/, /hernie etranglee/, /torsion (d )?ovaire/, /colique nephretique (hyperalgique|febrile|sur rein unique)/],
      title: 'Urgence chirurgicale suspectée : adresser immédiatement, appeler le 15 si instable',
      why: 'Délai d\'intervention critique (torsion testiculaire ou ovarienne : quelques heures, péritonite, occlusion, hernie étranglée, priapisme de plus de 4 heures).',
      actions: ['Appeler le 15 ou organiser un transfert immédiat aux urgences chirurgicales (appel du 15 si fièvre, hypotension, tachycardie ou douleur incontrôlée).', 'Laisser à jeun, antalgie intraveineuse, voie veineuse.', 'Torsion testiculaire : ne pas attendre l\'échographie si le tableau est typique.'], lib: R + 'torsion-ovaire', libLabel: 'Fiche torsion d\'ovaire', source: HF },
    { id: 'oeil', label: 'Urgence ophtalmologique', re: [/perte de vision (brutale|soudaine)/, /baisse (brutale|soudaine) (de (la )?vision|d acuite)/, /voile noir/, /oeil rouge (et )?douloureux (avec )?(baisse|vision)/, /brulure chimique (de l )?oeil/, /projection (de produit|chimique) (dans l )?oeil/, /corps etranger intraoculaire/, /plaie (de l )?oeil/, /decollement de (la )?retine/, /glaucome aigu/],
      title: 'Urgence ophtalmologique : avis spécialisé immédiat',
      why: 'Perte de vision irréversible possible en quelques heures. Brûlure chimique : lavage immédiat et prolongé.',
      actions: ['Brûlure ou projection chimique : lavage abondant au sérum physiologique ou à l\'eau, 15 minutes au moins, avant tout transfert.', 'Contacter l\'ophtalmologue de garde ou appeler le 15.', 'Ne pas appliquer de collyre corticoïde avant avis spécialisé.'], lib: R + 'urgences-ophtalmologiques', libLabel: 'Fiche urgences ophtalmologiques', source: 'fiche' },
    { id: 'chaleur', label: 'Coup de chaleur, hypothermie, envenimation', re: [/coup de chaleur/, /hyperthermie (maligne|majeure)/, /hypothermie/, /morsure de (vipere|serpent)/, /envenimation/, /piqure de scorpion/, /noyade/, /gelure/],
      title: 'Coup de chaleur, hypothermie ou envenimation : appeler le 15',
      why: 'Défaillance multi-viscérale possible. Température supérieure à 40 °C avec troubles neurologiques : urgence vitale.',
      actions: ['Appeler le 15.', 'Coup de chaleur : refroidir rapidement (eau, glace, ventilation), boissons si conscient.', 'Hypothermie : réchauffer progressivement, manipuler doucement.', 'Morsure de vipère : immobiliser, ne pas poser de garrot, ne pas inciser.'], source: HF },
    { id: 'ic-aigue', label: 'Insuffisance cardiaque aiguë mal tolérée', re: [/insuffisance cardiaque aigue/, /oedeme aigu du poumon/, /orthopnee/, /dyspnee d aggravation rapide.*(oedeme|prise de poids)/, /decompensation cardiaque/],
      title: 'Insuffisance cardiaque aiguë : appeler le 15 si mal tolérée',
      why: 'Fiche : appeler le SAMU en cas de suspicion d\'insuffisance cardiaque aiguë mal tolérée ou d\'aggravation rapide.',
      actions: ['Appeler le 15 si dyspnée de repos, saturation basse, hypotension, douleur thoracique ou aggravation rapide.', 'Position assise, oxygène si saturation inférieure à 90 %, furosémide IV selon la régulation (hors fiche, à valider).'], level: 'if', lib: R + 'insuffisance-cardiaque-aigue', libLabel: 'Fiche insuffisance cardiaque aiguë', source: 'fiche' },
    { id: 'rau', label: 'Rétention aiguë d\'urine', re: [/retention aigue d urine/, /\brau\b/, /impossible d uriner/, /ne peut plus uriner/],
      title: 'Rétention aiguë d\'urine : sondage ou drainage en urgence', why: 'Douleur et risque d\'insuffisance rénale obstructive. Pas d\'appel du 15 sauf instabilité ou fièvre.', actions: ['Sondage vésical ou cathéter sus-pubien selon le contexte, ou adresser aux urgences.', 'Rechercher les médicaments favorisants (anticholinergiques, opioïdes, décongestionnants).'], level: 'if', lib: R + 'retention-aigue-urines-rau', libLabel: 'Fiche rétention aiguë d\'urine', source: 'fiche' },
    // Situations conditionnelles : appel du 15 si l'un des critères est présent
    { id: 'douleur-thoracique', label: 'Douleur thoracique', re: [/douleur thoracique/, /douleur (dans la )?poitrine/, /douleur precordiale/, /douleur retrosternale/, /\bdt\b/],
      title: 'Douleur thoracique : éliminer un syndrome coronarien aigu avant toute autre cause',
      why: 'Une douleur thoracique sans cause évidente est un syndrome coronarien aigu jusqu\'à preuve du contraire. Appeler le 15 si l\'un des critères suivants est présent.',
      criteria: ['douleur constrictive, en étau, rétrosternale ou irradiant au bras, à la mâchoire ou au dos', 'durée de plus de 15 minutes, récidivante ou au repos', 'sueurs, nausées, malaise, dyspnée, pâleur', 'âge de 40 ans ou plus, ou facteurs de risque cardiovasculaire, ou antécédent coronarien', 'ECG anormal (sus-décalage ST, sous-décalage, bloc de branche gauche récent) ou ECG non disponible', 'douleur brutale avec dyspnée (embolie pulmonaire, pneumothorax) ou déchirante (dissection)'],
      actions: ['ECG 12 dérivations dans les 10 minutes si disponible (hors fiche, à valider).', 'En cas de doute, appeler le 15 : ne pas renvoyer le patient au domicile.', 'Cause pariétale ou bénigne retenue seulement si douleur reproductible à la palpation, mouvement ou respiration, ECG normal, patient jeune sans facteur de risque.'],
      level: 'if', lib: R + 'syndrome-coronarien-aigu', libLabel: 'Fiche syndrome coronarien aigu', source: 'fiche',
      escalate: function (ctx) { return (ctx.years != null && ctx.years >= 40) || ctx.has('hta') || ctx.has('dt2') || ctx.has('dt1') || ctx.has('dyslipidemie') || ctx.has('coronaropathie') || ctx.has('avc') || ctx.has('aomi') || ctx.has('irc') || ctx.has('fa'); },
      escalateWhy: 'Âge de 40 ans ou plus, ou facteur de risque cardiovasculaire, ou antécédent cardiovasculaire dans le dossier.' },
    { id: 'syncope', label: 'Syncope ou malaise avec perte de connaissance', re: [/syncope/, /perte de connaissance/, /\bmalaise\b/, /lipothymie/, /evanoui/],
      title: 'Syncope : rechercher une cause cardiaque ou hémorragique grave',
      why: 'Appeler le 15 si l\'un des critères suivants est présent.',
      criteria: ['syncope à l\'effort, en position allongée ou sans prodrome', 'douleur thoracique, dyspnée ou palpitations associées', 'cardiopathie connue, ECG anormal, antécédent familial de mort subite', 'hypotension, fréquence cardiaque inférieure à 40 ou supérieure à 120, anémie ou saignement', 'déficit neurologique, traumatisme crânien, âge de 75 ans ou plus avec anticoagulant'],
      actions: ['ECG, constantes couché et debout, glycémie capillaire.'], level: 'if', source: HF },
    { id: 'dyspnee', label: 'Dyspnée', re: [/dyspnee/, /essoufflement/, /\bessouffle\b/, /gene respiratoire/, /sifflement/],
      title: 'Dyspnée : apprécier la gravité avant tout',
      why: 'Appeler le 15 si l\'un des critères suivants est présent.',
      criteria: ['dyspnée de repos, difficulté à parler en phrases entières, tirage, cyanose', 'saturation inférieure à 92 % (inférieure à 90 % : urgence immédiate)', 'fréquence respiratoire supérieure ou égale à 30 par minute ou fréquence cardiaque supérieure à 120', 'douleur thoracique, hémoptysie, mollet douloureux, chirurgie ou immobilisation récente', 'crise d\'asthme ne cédant pas aux bronchodilatateurs, BPCO avec confusion'],
      actions: ['Mesurer la saturation et la fréquence respiratoire avant de poursuivre.'], level: 'if', source: HF },
    { id: 'fievre-nourrisson', label: 'Fièvre du nourrisson', re: [/fievre/, /febrile/, /\bfievre\b/],
      when: function (ctx) { return ctx.infant; },
      title: 'Fièvre chez le nourrisson : seuils d\'urgence', why: 'Fiche fièvre du nourrisson. Moins de 3 mois, tout état fébrile (38 °C ou plus) est une urgence hospitalière.',
      criteria: ['âge inférieur à 3 mois avec température de 38 °C ou plus', 'teint gris, marbrures, geignement, refus de boire, hypotonie, somnolence', 'purpura, fontanelle bombée, raideur de nuque, convulsion', 'détresse respiratoire, déshydratation, pleurs inconsolables', 'température de 40 °C ou plus ou inférieure à 36 °C'],
      actions: ['Évaluer l\'état général (teint, tonus, réactivité, hydratation), mesurer la température rectale.', 'Moins de 3 mois : adresser aux urgences pédiatriques sans délai, appel du 15 si état altéré.'],
      level: 'if', escalate: function (ctx) { return !!ctx.neonate; }, escalateWhy: 'Âge de moins de 3 mois : urgence hospitalière.', lib: R + 'fievre-nourrisson', libLabel: 'Fiche fièvre du nourrisson', source: 'fiche' },
    { id: 'traumatisme-cranien', label: 'Traumatisme crânien', re: [/traumatisme cranien/, /\btc\b/, /choc a la tete/, /chute (sur|avec) (la )?tete/, /coup a la tete/],
      title: 'Traumatisme crânien : rechercher les critères de gravité',
      why: 'Appeler le 15 ou adresser aux urgences pour scanner si l\'un des critères suivants est présent.',
      criteria: ['perte de connaissance, amnésie, somnolence, confusion, convulsion', 'vomissements répétés, céphalées intenses, déficit neurologique', 'anticoagulant, antiagrégant, trouble de l\'hémostase, âge de 65 ans ou plus', 'signe de fracture de la base du crâne, plaie profonde, enfant de moins de 2 ans', 'mécanisme violent (chute de plus d\'un mètre, accident de la route)'],
      actions: ['Évaluer le score de Glasgow, la pupille, les signes neurologiques.', 'Surveillance par un adulte 24 heures si sortie autorisée, consignes écrites.'],
      level: 'if', lib: R + 'traumatisme-cranien-enfant', libLabel: 'Fiche traumatisme crânien de l\'enfant', source: HF,
      escalate: function (ctx) { return ctx.takes('avk') || ctx.takes('aod') || ctx.takes('antiagregant') || (ctx.years != null && ctx.years >= 65); },
      escalateWhy: 'Anticoagulant, antiagrégant ou âge de 65 ans ou plus : scanner cérébral aux urgences.' },
    { id: 'idees-noires', label: 'Idées suicidaires', re: [/idees? suicidaires?/, /idees? noires/, /envie de mourir/, /ne veut plus vivre/, /veut en finir/],
      title: 'Idées suicidaires : évaluer le risque, le danger est imminent si plan, moyens ou passage à l\'acte récent',
      why: 'Appeler le 15 (ou le 3114 pour un avis) si l\'un des critères suivants est présent.',
      criteria: ['scénario précis, date, moyens à disposition', 'tentative de suicide antérieure ou récente', 'désespoir majeur, agitation, insomnie sévère, intoxication alcoolique ou toxique', 'isolement, événement de vie récent, refus de soins', 'idées délirantes ou hallucinations impératives'],
      actions: ['Évaluer la dangerosité (urgence, intensité, accessibilité des moyens).', 'Ne pas laisser le patient seul tant que l\'évaluation n\'est pas terminée.', 'Numéro national de prévention du suicide : 3114 (24 heures sur 24).'],
      level: 'if', escalate: function (ctx) { return ctx.has('depression') || ctx.has('bipolaire') || ctx.has('schizophrenie') || ctx.has('ethylisme'); }, escalateWhy: 'Trouble psychiatrique ou addictologique connu dans le dossier.', source: HF },
  ];

  C.addUrgence({
    id: 'urgences-motif',
    run: function (ctx) {
      const txt = positive(ctx.motifText || '');
      const out = [];
      if (!txt.trim()) return out;
      LIST.forEach(function (u) {
        if (u.when && !u.when(ctx)) return;
        if (!u.re.some(function (re) { return re.test(txt); })) return;
        let level = u.level || 'now';
        let why = u.why;
        if (level === 'if' && u.escalate && u.escalate(ctx)) { level = 'now'; why = u.why + ' ' + (u.escalateWhy || ''); }
        out.push({ id: u.id, label: u.label, level: level, title: u.title, why: why, criteria: u.criteria || [], actions: u.actions || [], lib: u.lib, libLabel: u.libLabel, source: u.source || 'hors fiche, à valider', trigger: 'motif' });
      });
      return out;
    },
  });

  /* Constantes critiques mesurées aujourd'hui ou hier : appel du 15 quel que soit le motif. */
  C.addUrgence({
    id: 'urgences-constantes',
    run: function (ctx) {
      const ms = (ctx.patient.measures || []).filter(function (m) { return m && m.date && C.monthsBetween && true; })
        .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      const m = ms[0];
      if (!m) return [];
      const d0 = new Date(ctx.today + 'T00:00:00').getTime(), d1 = new Date(m.date + 'T00:00:00').getTime();
      if (isNaN(d1) || d0 - d1 > 2 * 86400000) return [];
      const bad = [];
      const n = function (v) { return v === '' || v == null ? null : Number(v); };
      const spo2 = n(m.spo2), sys = n(m.systolic), hr = n(m.hr), rr = n(m.rr), t = n(m.temp);
      const age = ctx.years;
      if (spo2 != null && spo2 > 0 && spo2 < 90) bad.push('saturation à ' + spo2 + ' % (inférieure à 90 %)');
      if (sys != null && sys > 0 && sys < 90) bad.push('pression systolique à ' + sys + ' mmHg (inférieure à 90)');
      if (sys != null && sys >= 220) bad.push('pression systolique à ' + sys + ' mmHg (très élevée, rechercher une souffrance d\'organe)');
      if (hr != null && hr > 0 && (hr >= 140 || hr < 40)) bad.push('fréquence cardiaque à ' + hr + ' par minute');
      if (rr != null && rr >= 30) bad.push('fréquence respiratoire à ' + rr + ' par minute (30 ou plus)');
      if (t != null && t >= 40) bad.push('température à ' + t + ' °C (40 ou plus)');
      if (t != null && t > 0 && t < 35) bad.push('température à ' + t + ' °C (inférieure à 35)');
      if (!bad.length) return [];
      return [{ id: 'constantes-critiques', label: 'Constantes critiques', level: 'now', title: 'Constantes critiques : appeler le 15', why: 'Constantes du ' + m.date.split('-').reverse().join('/') + ' : ' + bad.join(', ') + '. Ne pas gérer au cabinet avant avis médical urgent.',
        criteria: [], actions: ['Appeler le 15.', 'Refaire la mesure (capteur, brassard adapté) sans retarder l\'appel.', 'Allonger le patient, oxygène si disponible, voie veineuse selon l\'état.', 'Transmettre au régulateur : âge ' + (age != null ? age + ' ans' : 'inconnu') + ', antécédents, traitements, anticoagulants.'], source: HF, trigger: 'constantes' }];
    },
  });

  C.URGENCES15 = LIST;
  return C;
});
