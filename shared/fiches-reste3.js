/*
 * Fiches restantes : cibles biologiques, écoprescription, directives anticipées, certificats de mineurs.
 * Textes repris des résumés des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesReste3) return C;
  C._fichesReste3 = true;
  const R = 'recommandations/';
  const fmtN = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };
  if (!C._registry.CONDITIONS['jambes-sans-repos']) C.defineCondition('jambes-sans-repos', 'jambes sans repos', /jambes sans repos|sjsr|impatiences/);
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text, when: when, key: title.slice(0, 18) }; };

  /* ---------- Cibles biologiques selon le contexte ---------- */
  C.addRule({
    id: 'cibles-bio', lib: R + 'cibles-biologiques', libLabel: 'Cibles biologiques',
    run: function (ctx, K) {
      const fer = ctx.bio('ferr');
      if (fer && fer.value != null && fer.months <= 12) {
        if (ctx.has('ic') && fer.value < 100) K.alert('info', 'Ferritine sous la cible de l\'insuffisance cardiaque : ' + fmtN(fer.value), 'Cible ≥ 100 ng/mL (ESC 2021) : carence martiale à traiter, fer intraveineux à discuter avec le cardiologue.', { key: 'cible-ferr-ic', because: 'ferritine et insuffisance cardiaque', lib: R + 'cibles-biologiques', libLabel: 'Cibles biologiques' });
        if (ctx.pregnant && fer.value < 80) K.alert('info', 'Ferritine sous la cible de la grossesse : ' + fmtN(fer.value), 'Cible ≥ 80 ng/mL pendant la grossesse (HAS).', { key: 'cible-ferr-gro', because: 'ferritine et grossesse', lib: R + 'cibles-biologiques', libLabel: 'Cibles biologiques' });
        if (ctx.has('jambes-sans-repos') && fer.value < 75) K.alert('info', 'Ferritine sous la cible des jambes sans repos : ' + fmtN(fer.value), 'Cible ≥ 75 ng/mL (SFRMS 2019) : supplémentation en fer.', { key: 'cible-ferr-sjsr', because: 'ferritine et jambes sans repos', lib: R + 'cibles-biologiques', libLabel: 'Cibles biologiques' });
      }
      const h = ctx.bio('hba1c');
      if (h && h.value != null && h.months <= 12 && (ctx.has('dt2') || ctx.has('dt1'))) {
        let cible = 7, why = 'diabète sans comorbidité sévère';
        const dfg = ctx.egfr && ctx.egfr.value;
        if (ctx.pregnant) { cible = 6.5; why = 'grossesse'; }
        else if (ctx.senior && ctx.years >= 75 && (ctx.has('demence') || ctx.has('ic'))) { cible = 9; why = '75 ans ou plus avec santé très altérée'; }
        else if (dfg != null && dfg <= 29) { cible = 8; why = 'insuffisance rénale sévère'; }
        else
        if (h.value > cible + 1) K.alert('info', 'HbA1c au-dessus de la cible : ' + fmtN(h.value) + ' %', 'Cible ≤ ' + fmtN(cible) + ' % (' + why + ', HAS et SFD 2025). Revoir observance, mesures hygiéno-diététiques et intensification du traitement.', { key: 'cible-hba1c', because: 'HbA1c du ' + C.frDate(h.date), lib: R + 'cibles-biologiques', libLabel: 'Cibles biologiques' });
      }
    },
  });
  C.fiche({ id: 'cibles-biologiques', label: 'Cibles biologiques', lib: R + 'cibles-biologiques',
    match: [/cible (biologique|d hba1c|de ferritine)/, /objectif (de )?(ferritine|hba1c|uricemie)/],
    alerts: [alert('info', 'Cibles usuelles', 'Ferritine ≥ 50 ng/mL chez la femme jeune, ≥ 80 en grossesse, ≥ 100 en insuffisance cardiaque, ≥ 75 dans les jambes sans repos. Uricémie < 50 mg/L dans la goutte. HbA1c ≈ 7 % (6,5 % si désir de grossesse, 8 % si comorbidités sévères ou 75 ans fragile). Vitamine D ≥ 50 nmol/L, ≥ 75 après 65 ans ou à la ménopause. Calcium 1 à 1,2 g/j à la ménopause.')],
    steps: [], rx: [] });

  /* ---------- Écoprescription ---------- */
  C.addRule({
    id: 'ecoprescription', lib: R + 'ecoprescription', libLabel: 'Écoprescription',
    run: function (ctx, K) {
      if (!ctx.takes('bronchodilatateur') || ctx.child) return;
      K.info('Écoprescription : inhalateurs', 'Les aérosols doseurs pressurisés émettent 10 à 20 fois plus de gaz à effet de serre que les inhalateurs à poudre (réduction de 95 %). Si le patient sait inspirer assez fort, privilégier un inhalateur à poudre ou un brumisateur (ex. Ventoline vers Ventilastin).', { key: 'eco-inhal', because: 'bronchodilatateur au traitement', lib: R + 'ecoprescription', libLabel: 'Écoprescription' });
    },
  });
  C.fiche({ id: 'ecoprescription', label: 'Écoprescription', lib: R + 'ecoprescription',
    match: [/ecoprescription/, /prescription ecologique/, /empreinte carbone (du )?medicament/],
    steps: [{ phase: 'traitement', title: 'Principes', key: 'eco', text: 'Déprescrire, préférer les comprimés (gain de 4 à 12), la substance à plus faible dose journalière, les formes LP, les dosages forts sécables et les polypills (environ 29 %). Éviter les inhalateurs pressurisés.' }],
    alerts: [], rx: [] });

  /* ---------- Directives anticipées ---------- */
  C.fiche({ id: 'directives-anticipees', label: 'Directives anticipées', lib: R + 'directives-anticipees',
    match: [/directives? anticipee/, /personne de confiance/, /fin de vie/, /dernieres volontes/],
    steps: [{ phase: 'suivi', title: 'Directives anticipées', key: 'da', text: 'Déclaration écrite des souhaits de soins en cas d\'impossibilité de s\'exprimer, sans limite de durée de validité, modifiable à tout moment. Modèle officiel ou papier libre. Sans directives, la personne de confiance guide les soins. Informer la personne de confiance et les proches, déposer un double dans le dossier hospitalier ou sur Mon espace santé. En cas de tutelle, autorisation du juge ou du conseil de famille.' }],
    alerts: [], rx: [] });
  C.addRule({
    id: 'directives-proposer', lib: R + 'directives-anticipees', libLabel: 'Directives anticipées',
    run: function (ctx, K) {
      const p = ctx.patient || {};
      if (!ctx.adult || !(ctx.years >= 75 || ctx.has('cancer') || ctx.has('ic') || ctx.has('demence') || ctx.has('bpco'))) return;
      if (JSON.stringify(p.social || p.legal || '').toLowerCase().indexOf('directives') >= 0) return;
      K.due('Directives anticipées et personne de confiance', 'Proposer de rédiger des directives anticipées et de désigner une personne de confiance (grand âge ou maladie chronique grave). Les inscrire dans le dossier et sur Mon espace santé.', { key: 'directives', severity: 'info', because: ctx.years >= 75 ? 'âge de 75 ans ou plus' : 'maladie chronique grave', lib: R + 'directives-anticipees', libLabel: 'Directives anticipées' });
    },
  });

  /* ---------- Certificats médicaux des mineurs ---------- */
  C.fiche({ id: 'certificats-mineurs', label: 'Certificats médicaux des mineurs', lib: R + 'certificats-medicaux-mineurs',
    match: [/certificat.*(creche|ecole|college|lycee|enfant|mineur)/, /certificat de non contre.indication/, /\bcnci\b/],
    when: function (c) { return c.child || c.infant || c.neonate; },
    alerts: [alert('info', 'Certificats : peu sont exigibles', 'Seuls quelques certificats ont une base légale (vaccination et certificats de santé de l\'enfant, adoption, asile, certaines situations de sport). L\'entrée en collectivité s\'appuie sur le carnet de santé, sans certificat médical. Le médecin peut refuser un certificat non prévu par un texte (CNOM 2025).')],
    steps: [], rx: [] });

  return C;
});
