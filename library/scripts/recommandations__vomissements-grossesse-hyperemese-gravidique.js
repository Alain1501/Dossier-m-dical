(function(){try{

  // Outil de calcul de la variation de poids by djibe
  window.__dmReady( () => {
    const initial = document.getElementById('poids-initial')
    const final = document.getElementById('poids-actuel')
    const variation = document.getElementById('variation');
    [initial, final].forEach(elem => elem.addEventListener('input', () => { calcWeightVar() }))
    const calcWeightVar = () => { if (initial.value > 0 && final.value > 0) { variation.value = parseFloat(((final.value - initial.value) / initial.value * 100)).toFixed(1) + ' %' }}
  })
}catch(e){console.error("Script de la fiche recommandations/vomissements-grossesse-hyperemese-gravidique",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorePuqe = document.getElementById('puqeScore');
  const textPuqe = document.getElementById('puqeText');
  const container = document.getElementById('score-puqe');
  const calcPuqe = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 3) return;
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scorePuqe.textContent = score;
    let text = '';
    if (score <= 6) {
      text = 'Vomissements légers';
    } else if (score <= 12) {
      text = 'Vomissements modérés<br>= hyperémèse gravidique';
    } else {
      text = 'Vomissements sévères<br>Hospitalisation indiquée';
    }
    textPuqe.innerHTML = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcPuqe();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/vomissements-grossesse-hyperemese-gravidique",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreScoff = document.getElementById('scoffScore');
  const textScoff = document.getElementById('scoffText');
  const scoffInputs = document.querySelectorAll('#score-scoff input[type="radio"]');
  const calcScoff = () => {
    const scoffElemsChecked = document.querySelectorAll('#score-scoff input[type="radio"]:checked');
    if (scoffElemsChecked.length < 5) {
      return;
    }
    const score = Array.from(scoffElemsChecked).reduce(
      (sum, elem) => sum + parseInt(elem.value, 10),
      0
    );
    scoreScoff.textContent = score;
    textScoff.textContent = score >= 2 ? 'TCA possible' : 'Pas de TCA';
  };
  scoffInputs.forEach(input => input.addEventListener('change', calcScoff));
})

}catch(e){console.error("Script de la fiche recommandations/vomissements-grossesse-hyperemese-gravidique",e);}})();