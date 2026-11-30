(function(){try{

  // Score Asthma Control Test adapted by djibe
window.__dmReady( () => {
  const scoreAct = document.getElementById('actScore');
  const textAct = document.getElementById('actText');
  const container = document.getElementById('score-act');

  const calcAct = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');

    if (elemsChecked.length < 5) {
      scoreAct.textContent = '-';
      textAct.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }

    let score = 0;
    elemsChecked.forEach( elem => score += parseInt(elem.value, 10) || 0 );

    scoreAct.textContent = score;

    if (score >= 20) {
      textAct.textContent = 'Asthme contrôlé';
    } else {
      textAct.innerHTML = 'Asthme non contrôlé<br><span class="text-muted">Intensifier le traitement (augmenter le CSI ± LABA)</span>';
    }
  };

  // Event delegation: dynamic and memory-efficient
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcAct();
    }
  });
});
}catch(e){console.error("Script de la fiche scores/asthma-control-test-act",e);}})();