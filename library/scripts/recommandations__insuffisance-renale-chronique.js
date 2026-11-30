(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoremna = document.getElementById('mnaScore');
  const textmna = document.getElementById('mnaText');
  const container = document.getElementById('score-mna');
  const calcMna = () => {
    const checkedBoxes = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedBoxes.length !== 6) return;
    let score = 0;
    checkedBoxes.forEach(radio => score += parseInt(radio.value, 10) || 0);
    scoremna.textContent = score;
    if (score <= 7) {
      textmna.textContent = 'Dénutrition avérée';
    } else if (score <= 11) {
      textmna.textContent = 'À risque de dénutrition';
    } else {
      textmna.textContent = 'État nutritionnel normal';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcMna();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/insuffisance-renale-chronique",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/insuffisance-renale-chronique",e);}})();