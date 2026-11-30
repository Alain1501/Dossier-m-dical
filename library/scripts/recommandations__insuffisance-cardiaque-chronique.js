(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq4 = document.getElementById('phq4Score');
  const textphq4 = document.getElementById('phq4Text');
  const container = document.getElementById('score-phq4');
  const calcphq4 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 4) return;
    let score = 0;
    let anxietyValue = 0;
    let depressionValue = 0;
    checkedElems.forEach(elem => {
      const val = parseInt(elem.value, 10) || 0;
      score += val;
      if (elem.name === 'radio-anxiety-1' || elem.name === 'radio-anxiety-2') {
        anxietyValue += val;
      } else if (elem.name === 'radio-depression-1' || elem.name === 'radio-depression-2') {
        depressionValue += val;
      }
    });
    let anxietyText = anxietyValue >= 3 ? '<br>Anxiété probable' : '';
    let depressionText = depressionValue >= 3 ? '<br>Dépression probable' : '';
    scorephq4.textContent = score;
    let severityText = '';
    if (score <= 2) {
      severityText = 'Pas de détresse psychologique';
      anxietyText = '';
      depressionText = '';
    } else if (score <= 5) {
      severityText = 'Détresse psychologique légère';
    } else if (score <= 8) {
      severityText = '<strong>Détresse psychologique modérée</strong>';
    } else {
      severityText = '<strong>Détresse psychologique grave</strong>';
    }
    textphq4.innerHTML = severityText + anxietyText + depressionText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcphq4();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/insuffisance-cardiaque-chronique",e);}})();
(function(){try{

  // Depistage BPCO GOLD 2014 by djibe
  window.__dmReady( event => {
    const scoreDepBPCO = document.getElementById('depistageBPCOScore')
    const textDepBPCO = document.getElementById('depistageBpcoText')
    const depBPCOEls = document.querySelectorAll('#depistage-bpco-gold input[type=\"radio\"]')
    depBPCOEls.forEach((depBPCOEl) => { depBPCOEl.addEventListener('click', () => {
      depBpcoGold()
    }) })
    const depBpcoGold = () => {
      let score = 0
      const depBPCOElsChecked = document.querySelectorAll('#depistage-bpco-gold input[type=\"radio\"]:checked')
      const fumeur = document.getElementById('depBpco-51')
      depBPCOElsChecked.forEach(depBPCOElChecked => {
        score += parseInt(depBPCOElChecked.value, 10)
        if (depBPCOElsChecked.length === 5) {
          scoreDepBPCO.innerHTML = score
          if (score >= 3) {
            textDepBPCO.innerHTML = 'Il est important de réaliser une mesure de votre souffle'
          } else if (score === 2) {
            textDepBPCO.innerHTML = 'Il est important de parler de votre souffle à votre médecin'
          } else if (fumeur.checked) {
            textDepBPCO.innerHTML = 'Vous ne présentez pas de signe de BPCO mais il est important de stopper le tabac pour votre santé. Parlez-en à votre médecin'
          } else {
            textDepBPCO.innerHTML = 'Vous ne présentez pas de signe de BPCO'
          }
        }
      })
    }
  })
}catch(e){console.error("Script de la fiche recommandations/insuffisance-cardiaque-chronique",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreObservance = document.getElementById('observanceScore');
  const textObservance = document.getElementById('observanceText');
  const container = document.getElementById('score-observance');
  const calcObservanceScore = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length !== 6) {
      scoreObservance.textContent = '-';
      textObservance.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(observanceElemChecked => score += parseInt(observanceElemChecked.value, 10) || 0);
    scoreObservance.textContent = score;
    if (score === 0) {
      textObservance.textContent = 'Bonne observance';
    } else if (score <= 2) {
      textObservance.textContent = 'Non observant mineur';
    } else {
      textObservance.textContent = 'Non observant';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcObservanceScore();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/insuffisance-cardiaque-chronique",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/insuffisance-cardiaque-chronique",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/insuffisance-cardiaque-chronique",e);}})();