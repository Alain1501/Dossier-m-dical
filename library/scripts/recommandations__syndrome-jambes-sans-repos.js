(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreIRLS = document.getElementById('irlsScore');
  const textIRLS = document.getElementById('irlsText');
  const radios = document.querySelectorAll('#score-irls input[type="radio"]');
  const calcIrls = () => {
    const irlsElemsChecked = document.querySelectorAll('#score-irls input[type="radio"]:checked');
    if (irlsElemsChecked.length < 10) {
      textIRLS.textContent = 'Veuillez répondre à toutes les questions';
      scoreIRLS.textContent = '-';
      return;
    }
    let score = 0;
    irlsElemsChecked.forEach(irlsElemChecked => score += parseInt(irlsElemChecked.value, 10) || 0);
    scoreIRLS.textContent = score;
    if (score <= 10) {
      textIRLS.innerHTML = '<strong>SJSR léger</strong><br>Règles d’hygiène<br>et traitement opiacé à la demande';
    } else if (score <= 20) {
      textIRLS.innerHTML = '<strong>SJSR modéré</strong><br>Règles d’hygiène<br>et avis du médecin du sommeil';
    } else if (score <= 30) {
      textIRLS.innerHTML = '<strong>SJSR sévère</strong><br>Règles d’hygiène<br>et avis du médecin du sommeil';
    } else {
      textIRLS.innerHTML = '<strong>SJSR très sévère</strong><br>Règles d’hygiène<br>et avis du médecin du sommeil';
    }
  };
  radios.forEach(elem => {
    elem.addEventListener('change', calcIrls);
  });
});

}catch(e){console.error("Script de la fiche recommandations/syndrome-jambes-sans-repos",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/syndrome-jambes-sans-repos",e);}})();