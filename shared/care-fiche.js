/*
 * Format déclaratif des fiches : une fiche de la bibliothèque devient une situation (motif de consultation)
 * avec étapes, alertes et propositions de prescription conditionnées par le dossier du patient.
 *
 * C.fiche({
 *   id, label, lib: 'recommandations/<slug>', match: [/regex/], when: ctx => bool,
 *   steps:  [{ phase, title, text, when, exam, key, bio: {code, months, label}, rx }],
 *   alerts: [{ sev: 'danger'|'warning'|'info', title, text, when, key }],
 *   rx:     [{ label, text, sub, strength, posoInput, note, when, kind }],
 * })
 * title, text, note peuvent être des fonctions (ctx) => texte. Une erreur dans une règle n'arrête pas les autres.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./lib-titles'));
  else factory(root.DMCare, root.DMLibTitles);
})(typeof self !== 'undefined' ? self : this, function (C, TITLES) {
  'use strict';
  if (!C || C.fiche) return C;

  const fmt = function (n) { return String(Math.round(n * 100) / 100).replace('.', ','); };
  const val = function (v, ctx) { return typeof v === 'function' ? v(ctx) : v; };
  const lab = function (ctx, code, months) { const r = ctx.bio(code); return r && r.value != null && r.months != null && r.months < (months || 12) ? r : null; };
  const dfg = function (ctx) { return ctx.egfr && ctx.egfr.months < 12 ? ctx.egfr.value : null; };
  const any = function (ctx, tags) { return tags.some(function (t) { return ctx.has(t); }); };
  const takesAny = function (ctx, cls) { return cls.some(function (c) { return ctx.takes(c); }); };

  /* Classes médicamenteuses supplémentaires utilisées par les fiches */
  [
    ['amiodarone', 'amiodarone', /amiodarone|cordarone/],
    ['colchicine', 'colchicine', /colchicine|colchimax/],
    ['vitd', 'vitamine D', /cholecalciferol|colecalciferol|vitamine d|uvedose|zymad|adrigyl|uvesterol|sterogyl|dedrogyl|uvimag/],
    ['fer', 'fer', /\bfer\b|tardyferon|fumafer|timoferol|ferrostrane|ferograd|fero-grad|ferrous|ferro/],
    ['antiarythmique-ci', 'antiarythmique ou inhibiteur calcique bradycardisant', /sotalol|flecainide|diltiazem|verapamil|propafenone|tildiem|isoptine/],
    ['bronchodilatateur', 'bronchodilatateur', /salbutamol|ventoline|terbutaline|bricanyl|formoterol|salmeterol|indacaterol|tiotropium|spiriva|glycopyrronium|umeclidinium|vilanterol|seretide|symbicort|foster|trimbow|ultibro|anoro|bretaris|onbrez|seebri|incruse|relvar|bufomix|gibiter|innovair|atrovent|ipratropium/],
    ['antihistaminique', 'antihistaminique H1', /cetirizine|loratadine|desloratadine|levocetirizine|fexofenadine|bilastine|rupatadine|aerius|zyrtec|xyzall|clarityne|kestin/],
    ['corticonasal', 'corticoïde nasal', /beclometasone.*nasal|fluticasone.*nasal|mometasone|rhinomaxil|beconase|nasonex|flixonase|avamys|rhinocort|dymista|nasacort|triamcinolone nasal/],
    ['anticonvulsivant-inducteur', 'inducteur enzymatique', /carbamazepine|phenytoine|phenobarbital|rifampicine|millepertuis|primidone/],
  ].forEach(function (d) { if (!C._registry.DRUGS[d[0]]) C.defineDrug(d[0], d[1], d[2]); });

  /* Aides disponibles pour les fiches */
  C.fh = { fmt: fmt, lab: lab, dfg: dfg, any: any, takesAny: takesAny };

  function ok(cond, ctx) { return !cond || cond(ctx); }

  /* Le titre et les synonymes de la page de la bibliothèque reliée servent aussi de motif de déclenchement */
  function titleMatches(lib) {
    const slug = String(lib || '').replace(/^recommandations\//, '');
    const names = (TITLES && TITLES[slug]) || [];
    return names.map(function (n) { return new RegExp('(^| )' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[- ]') + '( |$)'); });
  }

  C.fiche = function (f) {
    const sit = {
      id: f.id, label: f.label, lib: f.lib, libLabel: f.libLabel, match: (f.match || []).concat(f.noTitle ? [] : titleMatches(f.lib)), when: f.when,
      run: function (ctx, K) {
        (f.alerts || []).forEach(function (a, i) {
          if (!ok(a.when, ctx)) return;
          K.alert(a.sev || 'warning', val(a.title, ctx), val(a.text, ctx) || '', { key: a.key || 'a' + i, dedupe: a.dedupe, because: a.because || 'dossier du patient' });
        });
        (f.steps || []).forEach(function (s, i) {
          if (!ok(s.when, ctx)) return;
          const key = s.key || 's' + i;
          if (s.bio) {
            const r = lab(ctx, s.bio.code, s.bio.months || 12);
            if (r) { K.step('examens', val(s.bio.label || s.title, ctx) + ' : déjà fait, inutile à refaire', ctx.describeBio(s.bio.code) + '. ' + (val(s.text, ctx) || ''), { key: 'skip-' + key, skipped: true }); return; }
          }
          const opt = { key: key };
          if (s.exam) opt.exam = Array.isArray(s.exam) ? s.exam : [s.exam];
          if (s.rx) opt.rx = s.rx;
          K.step(s.phase || 'conseils', val(s.title, ctx), val(s.text, ctx) || '', opt);
        });
      },
    };
    C.addSituation(sit);
    if (f.rx && f.rx.length) {
      C.addSuggestion(f.id, function (ctx) {
        const out = [];
        f.rx.forEach(function (r) {
          if (!ok(r.when, ctx)) return;
          const x = { label: val(r.label, ctx), text: val(r.text, ctx) || '', note: val(r.note, ctx) || '' };
          ['sub', 'strength', 'posoInput', 'kind'].forEach(function (k) { const v = val(r[k], ctx); if (v) x[k] = v; });
          out.push(x);
        });
        return out;
      });
    }
    return sit;
  };

  /* Propositions tirées du dossier quel que soit le motif (id '*') */
  C.dossierRx = function (fn) { C.addSuggestion('*', function (ctx) { return (fn(ctx) || []).map(function (x) { return Object.assign({ scope: 'dossier' }, x); }); }); };

  return C;
});
