/* Ordonnances rédigées, lot 2 : neurologie, dermatologie, pédiatrie, infectiologie. Source : fiche ou « hors fiche, à valider ». */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;
  const para = function (poso) { return { label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: poso || '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', src: H }; };
  void para;

  /* ---------- AVC : prévention secondaire ---------- */
  const acuteAvc = re(/deficit|brutal|aphasie|paralysie|hemiplegie|en cours|aigu|fast/);
  rx('avc', [
    { when: function (c) { return c.has('avc') && !acuteAvc(c) && !c.has('fa') && !c.takes('avk') && !c.takes('aod') && !c.takes('antiagregant'); },
      label: 'Aspirine 75 mg', sub: 'acide acétylsalicylique', strength: '75 mg', posoInput: '1 x 1/j', text: '1 comprimé par jour au long cours',
      note: 'Après AVC ischémique non cardio-embolique (75 à 150 mg par jour). Clopidogrel 75 mg par jour en cas d\'allergie. Bithérapie les 90 premiers jours sur avis spécialisé.', src: F },
    { when: function (c) { return c.has('avc') && !acuteAvc(c) && !c.takes('statine'); },
      label: 'Atorvastatine 40 mg', sub: 'atorvastatine', strength: '40 mg', posoInput: '1 x 1/j le soir', text: '1 comprimé par jour',
      note: 'Statine systématique après AVC, cible de LDL inférieure à 0,55 g/L avec réduction d\'au moins 50 %. Dose de départ hors fiche, à valider. Ajouter l\'ézétimibe si la cible n\'est pas atteinte.', src: F },
  ]);
  ord('avc', function (c) {
    const r = { bio: [], kine: [], lettre: [], imagerie: [], avoid: [] };
    if (acuteAvc(c)) { r.avoid.push({ text: 'Déficit neurologique brutal : urgence absolue, appel du 15, aucun examen au cabinet.', source: F }); return r; }
    r.bio.push(o('Bilan lipidique avec LDL-cholestérol', F, { note: 'Cible de LDL inférieure à 0,55 g/L après AVC.' }));
    r.kine.push(o('Kinésithérapie : rééducation motrice après AVC (déficit moteur, équilibre, marche)', F, { sessions: 30, note: 'À débuter le plus tôt possible et à poursuivre au long cours selon l\'évolution.' }));
    r.lettre.push(o('Cardiologie et neurologie vasculaire', F, { note: 'Bilan spécialisé post-AVC. Holter-ECG implantable si AVC ischémique sans étiologie retrouvée.' }));
    if (c.has('hta')) r.imagerie.push(o('Mesure ambulatoire de la pression artérielle sur 24 heures', F, { note: 'Cible inférieure à 130/80 mmHg après AVC.' }));
    return r;
  });

  /* ---------- Psoriasis ---------- */
  rx('psoriasis', [
    { label: 'Calcipotriol + bétaméthasone, gel ou pommade', kind: 'free', text: '1 application par jour sur les plaques, 4 semaines puis réévaluation',
      note: 'Plaques peu étendues (moins de 10 % de la surface corporelle). Cuir chevelu et corps : gel. Mousse possible pendant la grossesse. Durée hors fiche, à valider.', src: F },
    { label: 'Émollient (crème ou baume hydratant)', kind: 'free', text: '1 application par jour sur tout le corps après la toilette', note: 'Mesures associées : arrêt du tabac et de l\'alcool, correction du surpoids.', src: F },
  ]);
  ord('psoriasis', function (c) {
    const r = { bio: [], lettre: [] };
    r.bio.push(o('Bilan lipidique et glycémie à jeun', F, { note: 'Risque cardiovasculaire associé au psoriasis.' }));
    if (re(/doute|resistan|etendu|10 ?%|pasi|dlqi|severe|erythrodermi|pustule|articulaire/)(c)) {
      r.lettre.push(o('Dermatologie', F, { note: 'Doute diagnostique, psoriasis résistant, atteinte supérieure à 10 % de la surface corporelle, PASI ou DLQI supérieur à 10, ou retentissement marqué.' }));
      r.bio.push(o('Sérologies VIH et syphilis', F, { note: 'Doute diagnostique ou résistance au traitement.' }));
    }
    return r;
  });

  /* ---------- Bronchiolite ---------- */
  rx('bronchiolite', [
    { when: function (c) { return c.infant; }, label: 'Sérum physiologique, unidoses', kind: 'free', text: 'Désobstruction rhinopharyngée avant chaque repas et 6 fois par jour, nourrisson allongé sur le côté ou sur le dos',
      note: 'Sérum physiologique uniquement. Fractionner les repas sans modifier le régime. Éviction du tabagisme passif.', src: F },
  ]);
  ord('bronchiolite', function (c) {
    const r = { kine: [], avoid: [{ text: 'Ni bronchodilatateur (salbutamol), ni corticoïde, ni antibiotique, ni anti-reflux, ni antitussif, ni fluidifiant dans la bronchiolite.', source: F }] };
    if (re(/comorbidit|parents? inquiet|mauvaise comprehension|prematur|cardiopathie/)(c)) r.kine.push(o('Kinésithérapie respiratoire du nourrisson : désobstruction rhinopharyngée, toux provoquée, évaluation clinique quotidienne', F, { sessions: 5, note: 'Pas systématique : à discuter en cas de comorbidité ou de surveillance ambulatoire à assurer.' }));
    return r;
  });

  /* ---------- Mpox ---------- */
  ord('mpox', function () {
    return { bio: [o('RT-PCR Mpox (Orthopoxvirus) sur prélèvement de lésion muqueuse ou cutanée', F, { urgency: 'urgent', note: 'En urgence si lésion évocatrice. Signalement obligatoire une fois le cas confirmé.' }),
      o('Bilan des IST (VIH, syphilis, chlamydia, gonocoque, hépatites B et C)', F, { note: 'En cas de transmission sexuelle. Détail du panel hors fiche, à valider.' })],
      lettre: [o('Infectiologie, avis urgent', F, { urgency: 'urgent', note: 'Suspicion de variole B (Mpox). Isolement strict en attendant.' })] };
  });

  return C;
});
