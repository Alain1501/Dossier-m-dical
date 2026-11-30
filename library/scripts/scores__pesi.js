(function(){try{

  
  window.__dmReady( function() {
const scoreContainer = document.getElementById('score-pesi');
const ageInput = document.getElementById('pesi-age');
const scoreOutput = document.getElementById('pesiScore');
const textOutput = document.getElementById('pesiText');
const checkboxes = scoreContainer.querySelectorAll('input[type="checkbox"]');

function calculatePESI() {
    const ageValue = ageInput.value;

    if (!ageValue || ageValue === '') {
        scoreOutput.textContent = '-';
        textOutput.textContent = 'Veuillez compléter l’âge';
        return;
    }

    let totalScore = parseInt(ageValue, 10);

    checkboxes.forEach(function(checkbox) {
        if (checkbox.checked) {
            totalScore += parseInt(checkbox.value, 10);
        }
    });

    scoreOutput.textContent = totalScore;

    let riskCategory = '';

    if (totalScore <= 65) {
        riskCategory = 'Classe I (risque le plus faible)';
    } else if (totalScore >= 66 && totalScore <= 85) {
        riskCategory = 'Classe II';
    } else if (totalScore >= 86 && totalScore <= 105) {
        riskCategory = 'Classe III';
    } else if (totalScore >= 106 && totalScore <= 125) {
        riskCategory = 'Classe IV';
    } else if (totalScore >= 126) {
        riskCategory = 'Classe V (risque le plus élevé)';
    }

    textOutput.textContent = riskCategory;
}

scoreContainer.addEventListener('input', calculatePESI);

});

}catch(e){console.error("Script de la fiche scores/pesi",e);}})();