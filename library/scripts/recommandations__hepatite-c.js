(function(){try{

window.__dmReady( () => {
  const scoreAuditc = document.getElementById('auditcScore');
  const textAuditc = document.getElementById('auditcText');
  const container = document.getElementById('score-auditc');
  const calcAuditc = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    const sexe = document.querySelector('input[name="auditc-sexe"]:checked');
    if (elemsChecked.length < 4) {
      scoreAuditc.textContent = '-';
      textAuditc.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => score += parseInt(elem.value, 10) || 0);
    scoreAuditc.textContent = score;
    const isHomme = sexe && sexe.id === 'auditc-homme';
    const isFemme = sexe && sexe.id === 'auditc-femme';
    if (score >= 10) {
      textAuditc.innerHTML = '<strong>Dépendance probable</strong><br>Proposer une consultation d’addictologie';
    } else if ((isHomme && score >= 4) || (isFemme && score >= 3)) {
      textAuditc.innerHTML = '<strong>Mésusage probable</strong><br>Intervention brève';
    } else {
      textAuditc.innerHTML = '<strong>Risque faible ou nul de mésusage</strong><br>Renforcement des conduites favorables à la santé';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcAuditc();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/hepatite-c",e);}})();
(function(){try{

window.__dmReady( () => {
  const scoreDeta = document.getElementById('detaScore');
  const textDeta = document.getElementById('detaText');
  const container = document.getElementById('score-deta');
  const calcDeta = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 4) {
      scoreDeta.textContent = '-';
      textDeta.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreDeta.textContent = score;
    if (score >= 2) {
      textDeta.textContent = 'Problème de consommation d’alcool';
    } else {
      textDeta.textContent = 'Pas de problème évident';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcDeta();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/hepatite-c",e);}})();
(function(){try{

window.__dmReady( () => {
  const ageEl = document.getElementById('gfr-age');
  const creatinineEl = document.getElementById('gfr-creatinine');
  const gfrEl = document.getElementById('input-gfr');
  const container = document.getElementById('form-gfr');
  const calcGFR = () => {
    const unitEl = container.querySelector('input[name="gfr-unit"]:checked');
    const sexEl = container.querySelector('input[name="gfr-sex"]:checked');
    const ageVal = parseInt(ageEl.value, 10);
    let creatinineVal = parseFloat(creatinineEl.value);
    if (!unitEl || !sexEl || isNaN(ageVal) || isNaN(creatinineVal) || ageVal <= 0 || creatinineVal <= 0) {
      gfrEl.value = '';
      return;
    }
  const creatinine = unitEl.value === 'mol' ? creatinineVal / 88.4 : creatinineVal / 10; 
  let alpha, beta, kappa;
    if (sexEl.value === 'man') {
      alpha = -0.411;
      beta = 1.0;
      kappa = 0.9;
    } else {
      alpha = -0.329;
      beta = 1.018;
      kappa = 0.7;
    }
    const scrOverKappa = creatinine / kappa;
    const minPart = Math.pow(Math.min(scrOverKappa, 1), alpha);
    const maxPart = Math.pow(Math.max(scrOverKappa, 1), -1.209);
    const agePart = Math.pow(0.9938, ageVal);
    const gfr = 141 * minPart * maxPart * agePart * beta;
    gfrEl.value = Math.round(gfr);
  };
  container.addEventListener('input', calcGFR);
  container.addEventListener('change', calcGFR);
});

}catch(e){console.error("Script de la fiche recommandations/hepatite-c",e);}})();