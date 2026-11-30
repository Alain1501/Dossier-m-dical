(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorehhies = document.getElementById('hhiesScore');
  const texthhies = document.getElementById('hhiesText');
  const container = document.getElementById('score-hhies');
  const TOTAL_QUESTIONS = 10;
  const calchhies = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length === TOTAL_QUESTIONS) {
      let score = 0;
      elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
      scorehhies.textContent = score;
      if (score <= 8) {
        texthhies.textContent = 'Pas de déficience auditive';
      } else if (score <= 16) {
        texthhies.innerHTML = 'Proposer un bilan auditif<br>Risque de déficience: 74,5 %<br>61 % de risque qu’il soit appareillable';
      } else {
        texthhies.innerHTML = 'Proposer une consultation ORL sans délai<br>Risque de déficience: 94 %<br>88 % de risque qu’il soit appareillable';
      }
    }
  };
  container.addEventListener('change', calchhies);
});

}catch(e){console.error("Script de la fiche scores/hhies",e);}})();