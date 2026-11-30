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

}catch(e){console.error("Script de la fiche recommandations/boulimie-hyperphagie",e);}})();