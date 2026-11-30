(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('score-g8');
  const scoreElement = document.getElementById('g8Score');
  const textElement = document.getElementById('g8Text');
  const calcG8 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 8) return;
    let score = 0;
    checkedElems.forEach(radio => score += parseInt(radio.value, 10));
    scoreElement.textContent = score;
    if (score <= 14) {
      textElement.textContent = "Fragilité. Nécessité d’une évaluation gériatrique";
    } else {
      textElement.textContent = "Pas d’évaluation complémentaire nécessaire";
    }
  };
  container.addEventListener('change', calcG8);
});

}catch(e){console.error("Script de la fiche recommandations/lymphomes-non-hodgkiniens",e);}})();