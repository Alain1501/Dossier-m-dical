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

}catch(e){console.error("Script de la fiche scores/epworth",e);}})();