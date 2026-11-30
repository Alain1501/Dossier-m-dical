(function(){try{

window.__dmReady( () => {
  const scoreDLQI = document.getElementById('DLQIScore');
  const textDLQI = document.getElementById('DLQIText');
  const container = document.getElementById('score-DLQI');
  const calcDLQI = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 11) {
      if (scoreDLQI) scoreDLQI.textContent = '0';
      if (textDLQI) textDLQI.textContent = 'Veuillez répondre à toutes les questions.';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    if (scoreDLQI) scoreDLQI.textContent = score;
    if (score <= 1) {
      textDLQI.textContent = 'Absence d’impact sur la vie quotidienne';
    } else if (score <= 10) {
      textDLQI.textContent = 'Effet faible à modéré sur la vie du patient';
    } else {
      textDLQI.textContent = 'Effet important ou extrêmement important';
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcDLQI();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche recommandations/psoriasis",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/psoriasis",e);}})();