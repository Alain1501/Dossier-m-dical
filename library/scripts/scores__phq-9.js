(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq9 = document.getElementById('phq9Score');
  const textphq9 = document.getElementById('phq9Text');
  const container = document.getElementById('score-phq9');
  const calcPhq9 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 9) return;
    let score = 0;
    checkedElems.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scorephq9.textContent = score;
    let text = '';
    if (score <= 4) {
      text = 'Absence de dépression';
    } else if (score <= 9) {
      text = 'Dépression légère';
    } else if (score <= 14) {
      text = 'Dépression modérée';
    } else if (score <= 19) {
      text = 'Dépression modérément sévère';
    } else {
      text = 'Dépression sévère';
    }
    textphq9.textContent = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcPhq9();
    }
  });
})

}catch(e){console.error("Script de la fiche scores/phq-9",e);}})();