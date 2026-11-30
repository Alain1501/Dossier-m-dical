(function(){try{

window.__dmReady( () => {
  const scoreChild = document.getElementById('childScore');
  const textChild = document.getElementById('childText');
  const container = document.getElementById('score-child');
  const calcChild = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 5) {
      scoreChild.textContent = '-';
      textChild.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreChild.textContent = score;
    if (score <= 6) {
      textChild.textContent = 'Child A';
    } else if (score <= 9) {
      textChild.textContent = 'Child B';
    } else {
      textChild.textContent = 'Child C';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcChild();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/cholangite-sclerosante-primitive",e);}})();