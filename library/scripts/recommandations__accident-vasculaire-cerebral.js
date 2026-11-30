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

}catch(e){console.error("Script de la fiche recommandations/accident-vasculaire-cerebral",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/accident-vasculaire-cerebral",e);}})();