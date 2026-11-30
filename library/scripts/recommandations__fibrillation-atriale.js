(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreStopBang = document.getElementById('stopbangScore');
  const textStopBang = document.getElementById('stopbangText');
  const checkboxHomme = document.getElementById('stopbang7');
  const checkboxObesite = document.getElementById('stopbang5');
  const checkboxTourCou = document.getElementById('stopbang8');
  const messageTourCou = document.getElementById('message-tour-cou');
  const checkboxes = document.querySelectorAll('#score-stop-bang input[type="checkbox"]');
  const updateNeckMessage = () => {
    messageTourCou.textContent = checkboxHomme.checked ? '43' : '41';
  };
  const calculateStopBang = () => {
    const elemsChecked = document.querySelectorAll('#score-stop-bang input[type="checkbox"]:checked');
    let score = 0;
    let majeur = 0;    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
      if (elem.classList.contains('stopbang-majeur')) {
        majeur += 1;
      }
    });
    scoreStopBang.textContent = score;
    const hasHighRiskFactors = checkboxHomme.checked || checkboxObesite.checked || checkboxTourCou.checked;
    if (score >= 5 || (majeur >= 2 && hasHighRiskFactors)) {
      textStopBang.innerHTML = '<strong>Risque élevé</strong> de SAOS';
    } else if (score >= 3) {
      textStopBang.innerHTML = '<strong>Risque moyen</strong> de SAOS';
    } else {
      textStopBang.innerHTML = '<strong>Faible risque</strong> de SAOS';
    }
  };
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      updateNeckMessage();
      calculateStopBang();
    });
  });
  updateNeckMessage();
  calculateStopBang();
})

}catch(e){console.error("Script de la fiche recommandations/fibrillation-atriale",e);}})();
(function(){try{

window.__dmReady( () => {
  const textChads = document.getElementById('chadsText');
  const scoreChads = document.getElementById('chadsScore');
  const container = document.getElementById('score-cha2ds2va');
  const checkAge75 = document.getElementById('check-age75');
  const checkAge65 = document.getElementById('check-age65');
  const calcChads = () => {
    const elemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreChads.textContent = score;
    if (score > 1) {
      textChads.innerHTML = 'Anticoagulation recommandée<br>(Évaluer le risque hémorragique)';
    } else if (score === 1) {
      textChads.innerHTML = 'Anticoagulation à considérer<br>Évaluer le risque hémorragique';
    } else {
      textChads.innerHTML = 'Risque d’AVC faible<br>Pas d’anticoagulation';
    }
  };
  container.addEventListener('change', event => {
    const target = event.target;
    if (target.matches('input[type="checkbox"]')) {
      if (target === checkAge75 && checkAge75.checked) {
        checkAge65.checked = false;
      } else if (target === checkAge65 && checkAge65.checked) {
        checkAge75.checked = false;
      }
      calcChads();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/fibrillation-atriale",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreBled = document.getElementById('bledScore');
  const textBled = document.getElementById('bledText');
  const container = document.getElementById('score-has-bled');
  const calcBled = () => {
    let score = 0;
    const checkedElems = container.querySelectorAll('input:checked');
    checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
    scoreBled.textContent = score;
    if (score < 3) {
      textBled.innerHTML = 'Risque hémorragique <strong>faible</strong>';
    } else {
      textBled.innerHTML = 'Risque hémorragique <strong>élevé</strong>';
    }
  };
  container.addEventListener('change', calcBled);
});

}catch(e){console.error("Script de la fiche recommandations/fibrillation-atriale",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/fibrillation-atriale",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/fibrillation-atriale",e);}})();