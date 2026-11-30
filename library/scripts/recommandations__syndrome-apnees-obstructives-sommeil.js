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
  
}catch(e){console.error("Script de la fiche recommandations/syndrome-apnees-obstructives-sommeil",e);}})();
(function(){try{

  window.addEventListener('DOMContentLoaded', () => {
    const scoreStop = document.getElementById('stopScore');
    const textStop = document.getElementById('stopText');
    const stopInputs = document.querySelectorAll('#score-stop input[type="checkbox"]');
    const calcStop = () => {
      const elemsChecked = document.querySelectorAll('#score-stop input[type="checkbox"]:checked');
      const score = Array.from(elemsChecked).reduce(
        (sum, elem) => sum + (parseInt(elem.value, 10) || 0),
        0
      );
      scoreStop.textContent = score;
      if (score >= 2) {
        textStop.innerHTML = '<strong>Haut risque</strong> de SAOS';
      } else {
        textStop.innerHTML = '<strong>Bas risque</strong> de SAOS';
      }
    };
    stopInputs.forEach(input => input.addEventListener('change', calcStop));
  })
  
}catch(e){console.error("Script de la fiche recommandations/syndrome-apnees-obstructives-sommeil",e);}})();
(function(){try{

  window.addEventListener('DOMContentLoaded', () => {
    const scoreSaosDiabete = document.getElementById('saosDiabeteScore');
    const textSaosDiabete = document.getElementById('saosDiabeteText');
    const container = document.getElementById('score-saos-diabete');
    const calcSaosDiabete = () => {
      const checkedElems = container.querySelectorAll('input[type="checkbox"]:checked');
      let score = 0;
      checkedElems.forEach(elem => score += parseInt(elem.value, 10) || 0);
      scoreSaosDiabete.textContent = score;
      if (score >= 3) {
        textSaosDiabete.textContent = 'Enregistrement du sommeil nécessaire';
      } else {
        textSaosDiabete.textContent = 'Pas de recherche de SAOS';
      }
    };
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="checkbox"]')) {
        calcSaosDiabete();
      }
    });
  })
  
}catch(e){console.error("Script de la fiche recommandations/syndrome-apnees-obstructives-sommeil",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreEPWORTH = document.getElementById('epworthScore');
  const textEPWORTH = document.getElementById('epworthText');
  const radioButtons = document.querySelectorAll('#score-epworth input[type="radio"]');
  function calcEpworth() {
    let score = 0;
    const elemsChecked = document.querySelectorAll('#score-epworth input[type="radio"]:checked');
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scoreEPWORTH.textContent = score;
    if (score <= 10) {
      textEPWORTH.textContent = "Niveau normal de somnolence";
    } else if (score <= 15) {
      textEPWORTH.textContent = "Somnolence faible à modérée";
    } else {
      textEPWORTH.textContent = "Somnolence modérée à sévère";
    }
  }
  radioButtons.forEach(radio => radio.addEventListener('change', calcEpworth));
});

}catch(e){console.error("Script de la fiche recommandations/syndrome-apnees-obstructives-sommeil",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/syndrome-apnees-obstructives-sommeil",e);}})();