(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreqsofa = document.getElementById('qsofaScore');
  const textqsofa = document.getElementById('qsofaText');
  const container = document.getElementById('score-qsofa');
  const calcqsofa = () => {
    const elemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scoreqsofa.textContent = score;
    if (score <= 1) {
      textqsofa.textContent = 'Pas de haut risque';
    } else {
      textqsofa.innerHTML = 'Sepsis à haut risque<br>Mortalité ≥ 10%';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="checkbox"]')) {
      calcqsofa();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/infection-urinaire-cystite-pyelonephrite",e);}})();