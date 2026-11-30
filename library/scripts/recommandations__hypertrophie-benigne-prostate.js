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

}catch(e){console.error("Script de la fiche recommandations/hypertrophie-benigne-prostate",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreiief5 = document.getElementById('iief5Score');
  const textiief5 = document.getElementById('iief5Text');
  const container = document.getElementById('score-iief5');
  const TOTAL_QUESTIONS = 5;
  const calcIief5 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === TOTAL_QUESTIONS) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
      scoreiief5.textContent = score;
      if (score <= 4) {
        textiief5.textContent = 'Non interprétable';
      } else if (score <= 10) {
        textiief5.textContent = "Trouble de l'érection sévère";
      } else if (score <= 15) {
        textiief5.textContent = "Trouble de l'érection modéré";
      } else if (score <= 20) {
        textiief5.textContent = "Trouble de l'érection léger";
      } else {
        textiief5.textContent = 'Fonction érectile normale';
      }
    }
  };
  container.addEventListener('change', calcIief5);
});

}catch(e){console.error("Script de la fiche recommandations/hypertrophie-benigne-prostate",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreIpss = document.getElementById('ipssScore');
  const textIpss = document.getElementById('ipssText');
  const container = document.getElementById('score-ipss');
  const TOTAL_QUESTIONS = 7;
  const calcIpss = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === TOTAL_QUESTIONS) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
      scoreIpss.textContent = score;
      if (score <= 7) {
        textIpss.textContent = 'Symptômes légers';
      } else if (score <= 19) {
        textIpss.textContent = 'Symptômes modérés';
      } else {
        textIpss.textContent = 'Symptômes sévères';
      }
    }
  };
  container.addEventListener('change', calcIpss);
});

}catch(e){console.error("Script de la fiche recommandations/hypertrophie-benigne-prostate",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/hypertrophie-benigne-prostate",e);}})();