(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoremna = document.getElementById('mnaScore');
  const textmna = document.getElementById('mnaText');
  const container = document.getElementById('score-mna');
  const calcMna = () => {
    const checkedBoxes = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedBoxes.length !== 6) return;
    let score = 0;
    checkedBoxes.forEach(radio => score += parseInt(radio.value, 10) || 0);
    scoremna.textContent = score;
    if (score <= 7) {
      textmna.textContent = 'Dénutrition avérée';
    } else if (score <= 11) {
      textmna.textContent = 'À risque de dénutrition';
    } else {
      textmna.textContent = 'État nutritionnel normal';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcMna();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/cancer-colorectal",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/cancer-colorectal",e);}})();