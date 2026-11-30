/*
 * Intelligence biologique : plausibilité physiologique, correction prudente des virgules perdues, valeurs de référence
 * usuelles de l'adulte quand le document n'en donne pas, contrôles de cohérence entre examens.
 * Les valeurs usuelles ne viennent pas du document : elles sont marquées « usuelle » et sont à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMBioIntel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* code : [min plausible, max plausible, réf. homme, réf. femme] ; une réf. est [bas|null, haut|null] ou null. Unités canoniques du dictionnaire. */
  function S(min, max, m, f) { return { min: min, max: max, M: m, F: f === undefined ? m : f }; }
  const SPEC = {
    hb: S(3, 25, [13, 17.5], [12, 16]), ht: S(10, 70, [40, 52], [36, 47]), hematies: S(1, 9, [4.5, 5.9], [4.0, 5.2]),
    vgm: S(50, 140, [80, 100]), tcmh: S(15, 45, [27, 32]), ccmh: S(25, 40, [32, 36]), idr: S(8, 30, [11.5, 15]),
    gb: S(0.2, 300, [4, 10]), pnn: S(0, 200, [1.8, 7.0]), pne: S(0, 30, [0, 0.5]), pnb: S(0, 5, [0, 0.2]),
    lymph: S(0, 200, [1.0, 4.0]), mono: S(0, 30, [0.2, 1.0]), plq: S(5, 1500, [150, 400]), reti: S(0, 600, [25, 120]),
    glyc: S(0.2, 10, [0.70, 1.10]), hba1c: S(3, 20, [4.0, 6.0]), uree: S(0.05, 5, [0.15, 0.45]),
    creat: S(15, 2500, [59, 104], [45, 84]), dfg: S(2, 200, [60, null]),
    na: S(100, 180, [135, 145]), k: S(1.5, 9, [3.5, 5.0]), cl: S(70, 140, [98, 107]), bicar: S(5, 50, [22, 29]),
    ca: S(1.0, 4.5, [2.20, 2.60]), caic: S(1.0, 4.5, [2.20, 2.60]), phos: S(0.2, 5, [0.80, 1.50]), mg: S(0.2, 3, [0.70, 1.00]),
    urate: S(50, 1200, [200, 420], [140, 360]), prot: S(20, 120, [60, 80]), alb: S(10, 60, [35, 50]),
    chol: S(0.3, 10, [null, 2.0]), hdl: S(0.05, 3, [0.40, null], [0.50, null]), ldl: S(0.05, 8, [null, 1.6]), nonhdl: S(0.1, 9, null),
    tg: S(0.1, 30, [null, 1.5]),
    asat: S(3, 10000, [null, 40], [null, 35]), alat: S(3, 10000, [null, 41], [null, 33]), ggt: S(2, 5000, [8, 61], [5, 36]),
    pal: S(20, 3000, [40, 129]), bilit: S(1, 1000, [null, 21]), bilic: S(0, 800, [null, 5]), ldh: S(50, 20000, [135, 225]),
    cpk: S(10, 200000, [null, 190], [null, 170]), lipase: S(3, 20000, [null, 60]), amyl: S(5, 10000, [28, 100]),
    crp: S(0, 600, [null, 5]), vs: S(0, 150, null), fib: S(0.5, 12, [2, 4]),
    ferr: S(1, 20000, [30, 400], [15, 150]), fer: S(1, 80, [10.6, 28.3], [6.6, 26]), cst: S(1, 100, [20, 45]), transf: S(0.5, 6, [2, 3.6]),
    b12: S(30, 3000, [140, 700]), b9: S(1, 80, [7, 45]), vitd: S(1, 250, [30, 100]),
    tsh: S(0.01, 150, [0.4, 4.0]), t4l: S(3, 80, [10, 22]), t3l: S(1, 30, [3.1, 6.8]), psa: S(0, 2000, [null, 4]),
    testo: S(0.1, 100, [9.9, 27.8], [0.3, 2.4]), e2: S(5, 20000, null), fsh: S(0.1, 300, null), lh: S(0.1, 300, null),
    prl: S(0.5, 1000, [4, 15], [4, 25]), cort: S(10, 3000, null), pth: S(1, 3000, [15, 65]), bhcg: S(0, 1000000, null),
    tp: S(5, 150, [70, 100]), inr: S(0.5, 12, null), tca: S(15, 300, null), dd: S(10, 100000, [null, 500]),
    bnp: S(5, 100000, [null, 125]), tropo: S(0, 100000, null), homoc: S(2, 300, [5, 15]), ins: S(0.5, 500, [2, 25]),
    acr: S(0, 3000, [null, 3]), upcr: S(0, 3000, [null, 15]),
  };

  const fmt = function (v) { return String(Math.round(v * 1000) / 1000).replace('.', ','); };
  const base = function (code) { return String(code).replace(/#\d+$/, ''); };

  function usualRef(spec, sex) {
    const m = spec.M, f = spec.F;
    if (sex === 'Masculin') return m;
    if (sex === 'Féminin') return f;
    if (!m || !f) return m || f;
    // sexe inconnu : l'intervalle qui couvre les deux
    const lo = (m[0] == null || f[0] == null) ? (m[0] != null ? m[0] : f[0]) : Math.min(m[0], f[0]);
    const hi = (m[1] == null || f[1] == null) ? (m[1] != null ? m[1] : f[1]) : Math.max(m[1], f[1]);
    return [lo, hi];
  }
  function distToRef(v, ref) {
    if (!ref) return 0;
    const lo = ref[0] != null ? ref[0] : 0, hi = ref[1] != null ? ref[1] : Infinity;
    if (v >= lo && v <= hi) return 0;
    const x = v < lo ? (lo > 0 ? lo / Math.max(v, 1e-9) : 1) : v / hi;
    return x;
  }

  function refine(results, opt) {
    const o = opt || {};
    const sex = o.sex || '';
    const adult = o.age == null || o.age >= 18;
    const warnings = [];
    const by = {};
    results.forEach(function (r) {
      const c = base(r.code);
      if (!by[c]) by[c] = r;
      const spec = SPEC[c];
      if (!spec || r.qual || r.value == null || !isFinite(r.value)) return;
      const ref = usualRef(spec, sex);

      // 1. unité absente : unité du dictionnaire
      if (!r.unit && r.canon && r.canon.unit) { r.unit = r.canon.unit; r.unitInferred = true; }

      // 2. plausibilité et virgule perdue
      if (r.value < spec.min || r.value > spec.max) {
        const cands = [10, 100, 1000, 0.1, 0.01, 0.001].map(function (k) { return { k: k, v: Math.round(r.value / k * 1e6) / 1e6 }; })
          .filter(function (x) { return x.v >= spec.min && x.v <= spec.max; })
          .map(function (x) { x.d = distToRef(x.v, ref); return x; }).sort(function (a, b) { return (a.d - b.d) || (Math.abs(Math.log10(a.k)) - Math.abs(Math.log10(b.k))); });
        if (cands.length && (cands.length === 1 || cands[0].d < cands[1].d || Math.abs(Math.log10(cands[0].k)) < Math.abs(Math.log10(cands[1].k))) && cands[0].d <= 3 && (cands[0].k === 10 || cands[0].k === 100 || cands[0].k === 1000)) {
          const raw = r.value;
          r.corrected = fmt(raw) + ' lu, ' + fmt(cands[0].v) + ' retenu (virgule probablement perdue). À vérifier sur le document.';
          r.rawValue = r.rawValue != null ? r.rawValue : raw;
          r.value = cands[0].v; r.approx = true;
          if (r.canon) r.canon.value = r.value;
        } else {
          r.suspect = 'Valeur physiologiquement improbable (' + fmt(r.value) + (r.unit ? ' ' + r.unit : '') + '). À vérifier sur le document.';
          r.approx = true;
        }
      }

      // 3. référence du document incohérente avec l'ordre de grandeur usuel
      const hasDoc = r.refLow != null || r.refHigh != null;
      if (hasDoc && ref) {
        const refMid = ((ref[0] != null ? ref[0] : 0) + (ref[1] != null ? ref[1] : (ref[0] || 1) * 2)) / 2;
        const docMid = ((r.refLow != null ? r.refLow : 0) + (r.refHigh != null ? r.refHigh : (r.refLow || 1) * 2)) / 2;
        if (refMid > 0 && docMid > 0 && (docMid / refMid > 5 || refMid / docMid > 5)) {
          r.refDocIgnored = (r.refText || '') || 'incohérent';
          r.refLow = null; r.refHigh = null; r.refText = '';
          r.suspect = (r.suspect ? r.suspect + ' ' : '') + 'Intervalle de référence du document incohérent (' + r.refDocIgnored + '), valeurs usuelles utilisées.';
        }
      }

      // 4. référence usuelle quand le document n'en donne pas
      if (r.refLow == null && r.refHigh == null && ref && adult && !r.suspect) {
        if (ref[0] != null) r.refLow = ref[0];
        if (ref[1] != null) r.refHigh = ref[1];
        r.refText = ref[0] != null && ref[1] != null ? fmt(ref[0]) + ' - ' + fmt(ref[1]) : ref[1] != null ? '< ' + fmt(ref[1]) : '> ' + fmt(ref[0]);
        r.refSource = 'usuelle';
      } else if (r.refLow == null && r.refHigh == null && ref && adult && r.suspect && r.refSource == null) {
        if (ref[0] != null) r.refLow = ref[0];
        if (ref[1] != null) r.refHigh = ref[1];
        r.refText = ref[0] != null && ref[1] != null ? fmt(ref[0]) + ' - ' + fmt(ref[1]) : ref[1] != null ? '< ' + fmt(ref[1]) : '> ' + fmt(ref[0]);
        r.refSource = 'usuelle';
      } else if (hasDoc) r.refSource = r.refSource || 'document';
    });

    // 5. cohérences entre examens
    function mark(codes, text) {
      codes.forEach(function (c) { const r = by[c]; if (r && !r.suspect) { r.suspect = text; r.approx = true; } });
      warnings.push(text);
    }
    const v = function (c) { return by[c] && by[c].value != null && !by[c].qual && isFinite(by[c].value) ? by[c].value : null; };
    if (v('hb') != null && v('ht') != null) {
      const q = v('ht') / v('hb');
      if (q < 2.4 || q > 4.0) mark(['hb', 'ht'], 'Hémoglobine et hématocrite incohérents entre eux (hématocrite ≈ 3 × hémoglobine) : relire le document.');
    }
    if (v('vgm') != null && v('ht') != null && v('hematies') != null && v('hematies') > 0) {
      const calc = v('ht') / v('hematies') * 10;
      if (Math.abs(calc - v('vgm')) / calc > 0.1) mark(['vgm', 'ht', 'hematies'], 'VGM incohérent avec hématocrite et hématies (VGM calculé ' + fmt(calc) + ' fL) : relire le document.');
    }
    if (v('chol') != null && v('hdl') != null && v('tg') != null && v('ldl') != null && v('tg') < 3.4) {
      const calc = v('chol') - v('hdl') - v('tg') / 5;
      if (Math.abs(calc - v('ldl')) > 0.3 && !(by.ldl.method && /direct/i.test(by.ldl.method))) mark(['ldl'], 'LDL différent du calcul de Friedewald (' + fmt(calc) + ' g/L) : vérifier, ou méthode de dosage direct.');
    }
    if (v('creat') != null && o.age != null && (sex === 'Masculin' || sex === 'Féminin') && v('dfg') != null && o.age >= 18) {
      const k = sex === 'Féminin' ? 0.7 : 0.9, a = sex === 'Féminin' ? -0.241 : -0.302;
      const scr = v('creat') / 88.4;
      const calc = 142 * Math.pow(Math.min(scr / k, 1), a) * Math.pow(Math.max(scr / k, 1), -1.2) * Math.pow(0.9938, o.age) * (sex === 'Féminin' ? 1.012 : 1);
      if (v('dfg') < calc * 0.7 || v('dfg') > calc * 1.3) mark(['dfg', 'creat'], 'DFG incohérent avec la créatinine (CKD-EPI 2021 : ' + Math.round(calc) + ' mL/min/1,73 m²) : relire le document, ou autre formule utilisée.');
    }
    const diff = ['pnn', 'pne', 'pnb', 'lymph', 'mono'].filter(function (c) { return v(c) != null; });
    if (diff.length === 5 && v('gb') != null) {
      const sum = diff.reduce(function (n, c) { return n + v(c); }, 0);
      if (sum > v('gb') * 1.15 || sum < v('gb') * 0.85) mark(['gb'].concat(diff), 'La somme des leucocytes différenciés (' + fmt(sum) + ') ne correspond pas au total (' + fmt(v('gb')) + ') : relire le document.');
    }
    return warnings;
  }

  return { SPEC: SPEC, refine: refine, usualRef: usualRef };
});
