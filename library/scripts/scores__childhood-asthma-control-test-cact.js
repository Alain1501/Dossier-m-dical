(function(){try{

  // Score Childhood Asthma Control Test adapted by djibe
window.__dmReady( () => {
  const scoreAct = document.getElementById('cactScore');
  const textAct = document.getElementById('cactText');
  const container = document.getElementById('score-cact');

  const calcCAct = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');

    if (elemsChecked.length < 7) {
      scoreAct.textContent = '-';
      textAct.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }

    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });

    scoreAct.textContent = score;

    if (score > 19) {
      textAct.textContent = 'Asthme contrôlé';
    } else {
      textAct.innerHTML = 'Asthme non contrôlé<br><span class="text-muted">Intensifier le traitement (augmenter le CSI ± LABA)</span><br>Avis pneumopédiatrique si besoin';
    }
  };

  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcCAct();
    }
  });
});
}catch(e){console.error("Script de la fiche scores/childhood-asthma-control-test-cact",e);}})();