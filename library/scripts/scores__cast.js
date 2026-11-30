(function(){try{

window.__dmReady( () => {
  const scoreCast = document.getElementById('castScore');
  const textCast = document.getElementById('castText');
  const container = document.getElementById('score-cast');
  const calcCast = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 6) {
      scoreCast.textContent = '-';
      textCast.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreCast.textContent = score;
    if (score >= 3) {
      textCast.innerHTML = 'Risque élevé d’usage problématique<br>Proposer un accompagnement pour l’arrêt';
    } else if (score === 2) {
      textCast.textContent = 'Risque élevé d’usage problématique';
    } else {
      textCast.textContent = 'Risque faible d’usage problématique';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcCast();
    }
  });
});

}catch(e){console.error("Script de la fiche scores/cast",e);}})();