(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('score-fager6');
  const scoreElement = document.getElementById('fager6Score');
  const textElement = document.getElementById('fager6Text');
  const calcFager6 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
      if (checkedElems.length === 6) {
        let score = 0;
        checkedElems.forEach(elem => score += parseInt(elem.value, 10));
        scoreElement.textContent = score;
        if (score <= 2) {
            textElement.textContent = 'Pas de dépendance';
        } else if (score <= 4) {
            textElement.textContent = 'Dépendance faible';
        } else if (score <= 6) {
            textElement.textContent = 'Dépendance moyenne';
        } else {
            textElement.textContent = 'Dépendance forte ou très forte';
        }
      }
    };
    container.addEventListener('change', (event) => {
        if (event.target.type === 'radio') { calcFager6() }
    });
});

}catch(e){console.error("Script de la fiche scores/fagerstrom-6",e);}})();