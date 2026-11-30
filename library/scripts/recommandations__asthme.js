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
}catch(e){console.error("Script de la fiche recommandations/asthme",e);}})();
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
}catch(e){console.error("Script de la fiche recommandations/asthme",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreObservance = document.getElementById('observanceScore');
  const textObservance = document.getElementById('observanceText');
  const container = document.getElementById('score-observance');
  const calcObservanceScore = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length !== 6) {
      scoreObservance.textContent = '-';
      textObservance.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(observanceElemChecked => score += parseInt(observanceElemChecked.value, 10) || 0);
    scoreObservance.textContent = score;
    if (score === 0) {
      textObservance.textContent = 'Bonne observance';
    } else if (score <= 2) {
      textObservance.textContent = 'Non observant mineur';
    } else {
      textObservance.textContent = 'Non observant';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcObservanceScore();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/asthme",e);}})();