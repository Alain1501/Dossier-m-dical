/*
 * Calendrier vaccinal 2026 : doses attendues selon l'âge comparées aux vaccins notés dans le dossier.
 * Source : fiche « Vaccination » de la bibliothèque (calendrier vaccinal 2026) ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._vaccins) return C;
  C._vaccins = true;
  const R = 'recommandations/';
  const norm = C.norm;

  /* groupes de vaccins : expression sur le nom normalisé */
  const G = {
    hexa: { label: 'DTCaP-Hib-HB (hexavalent)', re: /hexyon|infanrix hexa|vaxelis|hexavalent|dtcap.*hib|dtp.*hib|hib.*hepatite|pentavac|infanrix quinta/ },
    pneumo: { label: 'pneumocoque', re: /prevenar|pneumo|vaxneuvance|capvaxive/ },
    rota: { label: 'rotavirus', re: /rota/ },
    menb: { label: 'méningocoque B', re: /bexsero|trumenba|mening\w* b\b|men b\b/ },
    menacwy: { label: 'méningocoque ACWY', re: /nimenrix|menquadfi|menveo|acwy|mening\w* c\b|neisvac/ },
    ror: { label: 'rougeole-oreillons-rubéole', re: /\bror\b|priorix|mmrvax|rougeole/ },
    dtcap: { label: 'DTCaPolio', re: /infanrixtetra|infanrix tetra|tetravac|dtcap|dtp|boostrix|repevax|revaxis|tetanos|diphter|polio/ },
    hpv: { label: 'papillomavirus (HPV)', re: /gardasil|hpv|papilloma/ },
  };
  /* [âge en mois, groupe, doses cumulées attendues, texte] */
  const PLAN = [
    [3, 'hexa', 1, 'DTCaP-Hib-HB (2 mois)'], [3, 'pneumo', 1, 'pneumocoque (2 mois)'], [4, 'rota', 1, 'rotavirus (2 mois, à terminer avant 24 semaines)'],
    [4, 'menb', 1, 'méningocoque B (3 mois)'],
    [5, 'hexa', 2, 'DTCaP-Hib-HB (4 mois)'], [5, 'pneumo', 2, 'pneumocoque (4 mois)'], [6, 'menb', 2, 'méningocoque B (5 mois)'],
    [12, 'hexa', 3, 'DTCaP-Hib-HB (11 mois)'], [12, 'pneumo', 3, 'pneumocoque (11 mois)'],
    [13, 'menacwy', 1, 'méningocoque ACWY (12 mois)'], [13, 'menb', 3, 'méningocoque B (12 mois)'], [13, 'ror', 1, 'ROR (12 mois)'],
    [19, 'ror', 2, 'ROR (16-18 mois)'],
    [75, 'dtcap', 1, 'DTCaPolio (6 ans)'],
  ];

  C.addRule({
    id: 'calendrier-vaccinal', lib: R + 'vaccination', libLabel: 'Vaccination',
    run: function (ctx, K) {
      if (ctx.adult || ctx.months == null) {
        if (ctx.pregnant) K.due('Grossesse : vaccinations recommandées', 'Coqueluche à chaque grossesse entre 20 et 36 semaines d\'aménorrhée (dTcaPolio), grippe saisonnière, Covid-19, anti-VRS de 32 à 36 SA selon disponibilité. Vaccins vivants (ROR, varicelle) contre-indiqués.', { key: 'vacc-gro', severity: 'info', because: 'grossesse', lib: R + 'vaccination', libLabel: 'Vaccination' });
        return;
      }
      const have = {};
      Object.keys(G).forEach(function (g) { have[g] = ctx.vaccines.filter(function (v) { return v.date && G[g].re.test(norm(v.vaccine)); }).length; });
      const mo = ctx.months;
      const late = [];
      PLAN.forEach(function (p) { if (mo >= p[0] && have[p[1]] < p[2] && !(p[1] === 'rota' && mo > 7)) late.push(p[3] + (have[p[1]] ? ' (' + have[p[1]] + ' dose' + (have[p[1]] > 1 ? 's' : '') + ' notée' + (have[p[1]] > 1 ? 's' : '') + ')' : '')); });
      if (mo >= 132 && have.dtcap < 2) late.push('dTcaPolio (11-13 ans)');
      if (mo >= 132 && mo < 24 * 12 + 12 && have.hpv < (mo >= 15 * 12 ? 3 : 2)) late.push('papillomavirus (11-14 ans, 2 doses à 6 mois ; 3 doses si débuté à 15 ans ou plus' + (mo >= 26 * 12 ? '' : ', rattrapage jusqu\'à 26 ans') + ')');
      if (mo >= 132 && have.menacwy < 1 && mo < 25 * 12) late.push('méningocoque ACWY (11-14 ans, rattrapage jusqu\'à 24 ans)');
      if (late.length) {
        const none = !ctx.vaccines.length;
        K.due('Calendrier vaccinal : ' + (none ? 'aucun vaccin noté dans le dossier' : late.length + ' vaccin' + (late.length > 1 ? 's' : '') + ' attendu' + (late.length > 1 ? 's' : '') + ' non noté' + (late.length > 1 ? 's' : '')), (none ? 'Vérifier le carnet de santé et saisir les vaccins déjà faits. ' : '') + 'Attendus pour l\'âge : ' + late.join(' ; ') + '. Reprendre le programme au stade où il a été interrompu sans recommencer. Calendrier vaccinal 2026 (vaccins obligatoires pour les enfants nés depuis 2018, méningocoques ACWY et B pour les nés depuis 2023).', { key: 'vacc-ped', severity: none || mo < 24 ? 'warning' : 'info', because: 'âge ' + (mo < 24 ? mo + ' mois' : Math.floor(mo / 12) + ' ans') + ' et vaccins du dossier', lib: R + 'vaccination', libLabel: 'Vaccination' });
      }
      if (mo >= 12 * 15 && mo < 12 * 25 && have.menb < 1) K.due('Méningocoque B proposé de 15 à 24 ans', 'Vaccination proposée aux adolescents et jeunes adultes souhaitant se faire vacciner (HAS 2024).', { key: 'vacc-menb-ado', severity: 'info', because: 'âge de 15 à 24 ans', lib: R + 'vaccination', libLabel: 'Vaccination' });
    },
  });

  /* Rattrapages de l'adulte jeune */
  C.addRule({
    id: 'vaccins-adulte-jeune', lib: R + 'vaccination', libLabel: 'Vaccination',
    run: function (ctx, K) {
      if (!ctx.adult || ctx.years > 45 || ctx.pregnant) return;
      const birth = (ctx.patient.identity || {}).birthDate || '';
      const ror = ctx.vaccines.filter(function (v) { return v.date && G.ror.re.test(norm(v.vaccine)); }).length;
      if (ctx.years <= 45 && birth >= '1980' && ror < 2 && ctx.vaccines.length) K.due('ROR : deux doses pour les personnes nées depuis 1980', 'Rattrapage avec 2 doses espacées d\'au moins un mois sans sérologie jusqu\'à 45 ans (contre-indiqué en cas de grossesse ou d\'immunodépression).', { key: 'vacc-ror', severity: 'info', because: 'né après 1980 et ' + ror + ' dose(s) notée(s)', lib: R + 'vaccination', libLabel: 'Vaccination' });
      const hpv = ctx.vaccines.filter(function (v) { return v.date && G.hpv.re.test(norm(v.vaccine)); }).length;
      if (ctx.years <= 26 && !hpv) K.due('Papillomavirus : rattrapage jusqu\'à 26 ans', 'Vaccination HPV recommandée jusqu\'à 26 ans révolus (3 doses à partir de 15 ans), aucune dose notée.', { key: 'vacc-hpv-ad', severity: 'info', because: 'âge ≤ 26 ans et aucune dose notée', lib: R + 'vaccination', libLabel: 'Vaccination' });
      if (ctx.years <= 24 && !ctx.vaccines.filter(function (v) { return G.menacwy.re.test(norm(v.vaccine)); }).length) K.due('Méningocoque ACWY : rattrapage jusqu\'à 24 ans', 'Une dose, aucune notée dans le dossier.', { key: 'vacc-acwy-ad', severity: 'info', because: 'âge ≤ 24 ans', lib: R + 'vaccination', libLabel: 'Vaccination' });
    },
  });
  return C;
});
