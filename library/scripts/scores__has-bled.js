(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreBled = document.getElementById('bledScore');
  const textBled = document.getElementById('bledText');
  const container = document.getElementById('score-has-bled');
  const calcBled = () => {
    let score = 0;
    const checkedElems = container.querySelectorAll('input:checked');
    checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
    scoreBled.textContent = score;
    if (score < 3) {
      textBled.innerHTML = 'Risque hémorragique <strong>faible</strong>';
    } else {
      textBled.innerHTML = 'Risque hémorragique <strong>élevé</strong>';
    }
  };
  container.addEventListener('change', calcBled);
});

}catch(e){console.error("Script de la fiche scores/has-bled",e);}})();