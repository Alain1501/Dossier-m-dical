/*
 * Règles de prescription.
 *
 * Chaque règle est un objet { id, label, check(ctx) } où ctx contient
 *   patient : le dossier du patient
 *   rx      : l'ordonnance en cours
 *   line    : la ligne examinée
 *   lines   : toutes les lignes de l'ordonnance
 * et renvoie une liste d'alertes { id, severity, title, detail }.
 *
 * severity : 'danger' (bloque la validation tant que le médecin ne l'a pas justifiée),
 *            'warning' (à lire), 'info'.
 *
 * Pour ajouter une règle : écrire un objet de ce type et l'ajouter dans RULES.
 * Les règles travaillent uniquement sur les données copiées dans la ligne
 * (nom, substances, conditionnement...), pas sur la base en ligne : le résultat est
 * donc identique à l'écran et lors de la validation.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMRules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function norm(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function lineName(line) {
    if (line.drug && line.drug.name) return line.drug.name;
    return line.label || 'Médicament';
  }

  /* Noms normalisés des substances actives de la ligne. */
  function substanceKeys(line) {
    const keys = [];
    const d = line.drug;
    if (d && Array.isArray(d.s)) {
      d.s.forEach(function (s) {
        if (s.n) keys.push(norm(s.n));
        (s.alt || []).forEach(function (a) { if (a) keys.push(norm(a)); });
      });
    }
    return keys.filter(function (k, i, a) { return k && a.indexOf(k) === i; });
  }

  function mainSubstanceNames(line) {
    const d = line.drug;
    if (!d || !Array.isArray(d.s)) return [];
    return d.s.map(function (s) { return s.n; }).filter(Boolean);
  }

  function shares(a, b) {
    return a.some(function (x) { return b.indexOf(x) >= 0; });
  }

  /* Un traitement habituel est « en cours » s'il n'est pas arrêté et pas terminé. */
  function activeTreatments(patient, today) {
    const t = today || new Date().toISOString().slice(0, 10);
    return (patient.treatments || []).filter(function (x) {
      if (x.stopped) return false;
      if (x.end && x.end < t) return false;
      return !!(x.drug || (x.substances && x.substances.length));
    });
  }

  function treatmentKeys(t) {
    if (Array.isArray(t.substances) && t.substances.length) return t.substances.map(norm).filter(Boolean);
    return [];
  }

  const RULES = [
    {
      id: 'allergy',
      label: 'Allergie ou intolérance déclarée',
      check: function (ctx) {
        const out = [];
        const subs = substanceKeys(ctx.line);
        const nameN = norm(lineName(ctx.line));
        const items = (ctx.patient.allergies && ctx.patient.allergies.items) || [];
        items.forEach(function (a, i) {
          const aN = norm(a.substance);
          if (aN.length < 3) return;
          let hit = null;
          subs.forEach(function (k) {
            if (hit) return;
            if (k.length >= 4 && (k.indexOf(aN) >= 0 || (aN.length >= 5 && aN.indexOf(k) >= 0))) hit = k;
          });
          if (!hit && nameN.indexOf(aN) >= 0) hit = nameN;
          if (hit) {
            out.push({
              id: String(i),
              severity: 'danger',
              title: (a.type || 'Allergie') + ' déclarée : ' + a.substance,
              detail: 'Le patient a une ' + String(a.type || 'allergie').toLowerCase() + ' notée pour « ' + a.substance + ' »' +
                (a.reaction ? ' (' + a.reaction + ')' : '') + (a.severity ? ', gravité ' + a.severity.toLowerCase() : '') +
                '. Ce médicament contient ' + (subs.length ? mainSubstanceNames(ctx.line).join(', ') : lineName(ctx.line)) + '.',
            });
          }
        });
        return out;
      },
    },
    {
      id: 'duplicate-rx',
      label: 'Même substance deux fois dans l\'ordonnance',
      check: function (ctx) {
        const mine = substanceKeys(ctx.line);
        if (!mine.length) return [];
        const out = [];
        ctx.lines.forEach(function (o) {
          if (o.id === ctx.line.id) return;
          if (o.id < ctx.line.id) return; // une seule alerte par paire
          if (shares(mine, substanceKeys(o))) {
            const common = mine.filter(function (k) { return substanceKeys(o).indexOf(k) >= 0; });
            out.push({
              id: o.id,
              severity: 'warning',
              title: 'Même substance sur deux lignes',
              detail: common.join(', ') + ' figure dans « ' + lineName(ctx.line) + ' » et dans « ' + lineName(o) + ' ».',
            });
          }
        });
        return out;
      },
    },
    {
      id: 'duplicate-habitual',
      label: 'Substance déjà dans le traitement habituel',
      check: function (ctx) {
        const mine = substanceKeys(ctx.line);
        if (!mine.length) return [];
        const out = [];
        activeTreatments(ctx.patient, ctx.today).forEach(function (t, i) {
          const tk = treatmentKeys(t);
          let common = mine.filter(function (k) { return tk.indexOf(k) >= 0; });
          if (!common.length && !tk.length) {
            const dn = norm(t.drug);
            common = mine.filter(function (k) { return k.length >= 5 && dn.indexOf(k) >= 0; });
          }
          if (common.length) {
            out.push({
              id: String(i),
              severity: 'warning',
              title: 'Déjà dans le traitement habituel',
              detail: common.join(', ') + ' est déjà présent dans le traitement habituel (« ' + (t.drug || 'sans nom') + ' »' +
                (t.dosage ? ', ' + t.dosage : '') + '). Vérifiez qu\'il ne s\'agit pas d\'un doublon.',
            });
          }
        });
        return out;
      },
    },
    {
      id: 'supply',
      label: 'Rupture ou tension d\'approvisionnement',
      check: function (ctx) {
        const d = ctx.line.drug;
        if (!d || !Array.isArray(d.rup) || !d.rup.length) return [];
        const cip = d.pres && d.pres.cip13;
        const rel = d.rup.filter(function (r) {
          const st = norm(r.st);
          return (st.indexOf('rupture') >= 0 || st.indexOf('tension') >= 0) && (!cip || !r.cip13 || r.cip13 === cip);
        });
        if (!rel.length) return [];
        return [{
          id: '',
          severity: 'warning',
          title: rel[0].st || 'Difficulté d\'approvisionnement',
          detail: 'Signalé dans la base de l\'ANSM' + (rel[0].since ? ' depuis le ' + rel[0].since : '') +
            (rel[0].until ? ', remise à disposition prévue le ' + rel[0].until : '') + '.',
        }];
      },
    },
    {
      id: 'conditions',
      label: 'Condition de prescription particulière',
      check: function (ctx) {
        const d = ctx.line.drug;
        if (!d || !Array.isArray(d.cpd) || !d.cpd.length) return [];
        const notable = d.cpd.filter(function (c) { return /stup[eé]fiant|hospitali|r[eé]serv|restreinte|exception|surveillance/i.test(c); });
        if (!notable.length) return [];
        return [{
          id: '',
          severity: 'warning',
          title: 'Condition de prescription ou de délivrance',
          detail: 'Selon la base de l\'ANSM : ' + notable.join(' ; ') + '.',
        }];
      },
    },
    {
      id: 'dose-conversion',
      label: 'Dose non réalisable avec cette présentation',
      check: function (ctx) {
        const w = ctx.line.dispenseWarnings;
        if (!Array.isArray(w) || !w.length) return [];
        return [{ id: '', severity: 'warning', title: 'Dose à vérifier', detail: w.join(' ') }];
      },
    },
    {
      id: 'quantity',
      label: 'Quantité à délivrer non précisée',
      check: function (ctx) {
        const s = ctx.line.schedule;
        if (!s) return [];
        const hasBoxes = ctx.line.boxes != null && ctx.line.boxes > 0;
        if (s.durationDays || hasBoxes) return [];
        if (ctx.line.kind === 'free') return [];
        return [{ id: '', severity: 'warning', title: 'Durée ou quantité non précisée', detail: 'Ni durée de traitement ni nombre de boîtes n\'est indiqué sur cette ligne.' }];
      },
    },
  ];

  function register(rule) {
    if (!rule || !rule.id || typeof rule.check !== 'function') throw new Error('Règle invalide');
    if (RULES.some(function (r) { return r.id === rule.id; })) throw new Error('Règle déjà enregistrée : ' + rule.id);
    RULES.push(rule);
  }

  const ORDER = { danger: 0, warning: 1, info: 2 };

  /* Toutes les alertes d'une ordonnance. */
  function evaluate(patient, rx, opts) {
    const lines = (rx && rx.lines) || [];
    const alerts = [];
    const ctxBase = { patient: patient || {}, rx: rx || {}, lines: lines, today: opts && opts.today };
    lines.forEach(function (line) {
      RULES.forEach(function (rule) {
        let res = [];
        try { res = rule.check(Object.assign({ line: line }, ctxBase)) || []; } catch (e) { res = []; }
        res.forEach(function (a) {
          const key = rule.id + ':' + line.id + ':' + (a.id || '');
          const ov = line.overrides && line.overrides[key];
          alerts.push(Object.assign({}, a, {
            ruleId: rule.id, ruleLabel: rule.label, lineId: line.id, key: key,
            override: ov && ov.reason ? ov : null,
          }));
        });
      });
    });
    alerts.sort(function (a, b) { return (ORDER[a.severity] - ORDER[b.severity]); });
    return {
      alerts: alerts,
      blocking: alerts.filter(function (a) { return a.severity === 'danger' && !a.override; }),
    };
  }

  /* Contrôles de forme avant validation. */
  function validate(rx) {
    const errors = [];
    const lines = (rx && rx.lines) || [];
    if (!lines.length) errors.push('L\'ordonnance ne contient aucune ligne.');
    lines.forEach(function (l, i) {
      const name = lineName(l);
      if (l.kind === 'free') {
        if (!String(l.label || '').trim()) errors.push('Ligne ' + (i + 1) + ' : nom du médicament manquant.');
        if (!String(l.posoText || l.instructions || '').trim()) errors.push('Ligne ' + (i + 1) + ' (' + name + ') : posologie manquante.');
      } else if (!l.schedule) {
        errors.push('Ligne ' + (i + 1) + ' (' + name + ') : posologie manquante ou non comprise.');
      }
    });
    return errors;
  }

  return { RULES: RULES, register: register, evaluate: evaluate, validate: validate, norm: norm, lineName: lineName, substanceKeys: substanceKeys, activeTreatments: activeTreatments };
});
