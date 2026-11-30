(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreEcab = document.getElementById('ecabScore');
  const textEcab = document.getElementById('ecabText');
  const checkboxes = document.querySelectorAll('#score-ecab input[type="checkbox"]');
  function calcEcab() {
    let score = 0;
    const checkedElems = document.querySelectorAll('#score-ecab input[type="checkbox"]:checked');
    checkedElems.forEach(elem => score += parseInt(elem.value, 10) || 0);
    scoreEcab.textContent = score;
    textEcab.textContent = score >= 6
      ? 'Dépendance aux benzodiazépines (Se 94%, Spe 81%)'
      : 'Pas de dépendance';
  }
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', calcEcab);
  });
});

}catch(e){console.error("Script de la fiche recommandations/benzodiazepines",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/benzodiazepines",e);}})();