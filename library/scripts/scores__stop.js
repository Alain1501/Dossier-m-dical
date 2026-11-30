(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreStop = document.getElementById('stopScore');
  const textStop = document.getElementById('stopText');
  const stopInputs = document.querySelectorAll('#score-stop input[type="checkbox"]');
  const calcStop = () => {
    const elemsChecked = document.querySelectorAll('#score-stop input[type="checkbox"]:checked');
    const score = Array.from(elemsChecked).reduce(
      (sum, elem) => sum + (parseInt(elem.value, 10) || 0),
      0
    );
    scoreStop.textContent = score;
    if (score >= 2) {
      textStop.innerHTML = '<strong>Haut risque</strong> de SAOS';
    } else {
      textStop.innerHTML = '<strong>Bas risque</strong> de SAOS';
    }
  };
  stopInputs.forEach(input => input.addEventListener('change', calcStop));
})

}catch(e){console.error("Script de la fiche scores/stop",e);}})();