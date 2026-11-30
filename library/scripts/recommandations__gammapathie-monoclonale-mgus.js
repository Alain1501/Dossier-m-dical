(function(){try{

  // Outil de calcul de la calcémie corrigée by djibe
  window.__dmReady( () => {
    const calcemia = document.getElementById('input-calcemia')
    const albumine = document.getElementById('input-albumine')
    const corrected = document.getElementById('input-corrected');
    [calcemia, albumine].forEach(elem => elem.addEventListener('input', () => { calcCorrected() }))
    const calcCorrected = () => {
    if (calcemia.value > 0 && albumine.value > 0) {
      let calc = (0.025 * (40 - parseFloat(albumine.value)) + parseFloat(calcemia.value)).toFixed(2);
      corrected.value = calc + ' mmol/L';

      if (calc < 2.2 || calc > 2.6) {
        corrected.classList.add('text-danger');
      } else {
        corrected.classList.remove('text-danger');
      }
    }
    }
  })
}catch(e){console.error("Script de la fiche recommandations/gammapathie-monoclonale-mgus",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/gammapathie-monoclonale-mgus",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregrio = document.getElementById('grioScore');
  const textgrio = document.getElementById('grioText');
  const container = document.getElementById('score-grio');
  const baseText = 'Apports couverts si:<br><br>- 10-18 ans ou ménopause ou homme +65 ans: 15 pts<br>- Grossesse: 12 pts<br>- Autres adultes: 10 pts';
  const calcgrio = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === 0) return;
    let score = 0;
    checkedElems.forEach(checkedElem => {
      score += parseInt(checkedElem.value, 10) || 0;
    });
    scoregrio.textContent = score;
    let extraText = '';
    if (score < 10) {
      extraText = ' <br><p>Score &lt; 10: risque de carence chez l’adolescente<br>ou la femme ménopausée.</p>';
    }
    textgrio.innerHTML = baseText + extraText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcgrio();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/gammapathie-monoclonale-mgus",e);}})();