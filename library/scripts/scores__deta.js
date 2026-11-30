(function(){try{

window.__dmReady( () => {
  const scoreDeta = document.getElementById('detaScore');
  const textDeta = document.getElementById('detaText');
  const container = document.getElementById('score-deta');
  const calcDeta = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 4) {
      scoreDeta.textContent = '-';
      textDeta.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreDeta.textContent = score;
    if (score >= 2) {
      textDeta.textContent = 'Problème de consommation d’alcool';
    } else {
      textDeta.textContent = 'Pas de problème évident';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcDeta();
    }
  });
});

}catch(e){console.error("Script de la fiche scores/deta",e);}})();