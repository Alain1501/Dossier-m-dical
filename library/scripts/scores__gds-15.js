(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregds15 = document.getElementById('gds15Score');
  const textgds15 = document.getElementById('gds15Text');
  const container = document.getElementById('score-gds15');
  const TOTAL_QUESTIONS = 15;
  const calcgds15 = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length === TOTAL_QUESTIONS) {
      let score = 0;
      elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
      scoregds15.textContent = score;
      if (score <= 3) {
        textgds15.textContent = 'Humeur normale';
      } else if (score <= 10) {
        textgds15.textContent = 'Dépression légère';
      } else {
        textgds15.textContent = 'Dépression sévère';
      }
    }
  };
  container.addEventListener('change', calcgds15);
});

}catch(e){console.error("Script de la fiche scores/gds-15",e);}})();